import type {
  ChapterProgress,
  ExamRecord,
  StudyPlanItem,
  StudyTaskType,
  SubjectSyllabus,
  UpcomingExamSchedule,
  UserProfile,
} from '../types/studySphere';
import { getLocalDateStr } from './studyReminders';

const EXAM_SCHEDULE_PREFIX = 'ss_exam_schedules_v1_';
const DAILY_ROUTINE_PREFIX = 'ss_daily_routine_prefs_v1_';

export interface ExamCountdownMeta {
  daysLeft: number;
  hoursLeft: number;
  status: 'today' | 'tomorrow' | 'urgent' | 'upcoming' | 'past';
  badgeLabel: string;
}

export interface DailyRoutinePreferences {
  wakeTime: string;
  morningEndTime: string;
  afternoonStartTime: string;
  eveningStartTime: string;
  nightRevisionTime: string;
}

export interface DailyScheduleRow {
  id: string;
  slotLabel: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  subject: string;
  chapterTitle: string;
  focusGoal: string;
  taskType: StudyTaskType;
  linkedExamName?: string;
  linkedExamDaysLeft?: number;
  completed: boolean;
  sourceTask?: StudyPlanItem;
  isSuggested: boolean;
}

export const DEFAULT_DAILY_ROUTINE: DailyRoutinePreferences = {
  wakeTime: '06:30',
  morningEndTime: '07:15',
  afternoonStartTime: '16:15',
  eveningStartTime: '18:00',
  nightRevisionTime: '20:15',
};

export function loadLocalExamSchedules(uid: string): UpcomingExamSchedule[] {
  if (!uid || typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(`${EXAM_SCHEDULE_PREFIX}${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UpcomingExamSchedule[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalExamSchedules(uid: string, list: UpcomingExamSchedule[]): void {
  if (!uid || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${EXAM_SCHEDULE_PREFIX}${uid}`, JSON.stringify(list.slice(0, 60)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDailyRoutinePrefs(uid: string): DailyRoutinePreferences {
  if (!uid || typeof window === 'undefined') return DEFAULT_DAILY_ROUTINE;
  try {
    const raw = window.localStorage.getItem(`${DAILY_ROUTINE_PREFIX}${uid}`);
    if (!raw) return DEFAULT_DAILY_ROUTINE;
    return { ...DEFAULT_DAILY_ROUTINE, ...(JSON.parse(raw) as Partial<DailyRoutinePreferences>) };
  } catch {
    return DEFAULT_DAILY_ROUTINE;
  }
}

export function saveDailyRoutinePrefs(uid: string, prefs: DailyRoutinePreferences): void {
  if (!uid || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${DAILY_ROUTINE_PREFIX}${uid}`, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function addMinutesToHHMM(hhmm: string, minutes: number): string {
  const m = (hhmm || '16:00').match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return hhmm;
  const totalMins = (Number(m[1]) * 60 + Number(m[2]) + minutes) % (24 * 60);
  const hh = Math.floor((totalMins + 24 * 60) % (24 * 60) / 60);
  const mm = ((totalMins % 60) + 60) % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function formatReadableDate(iso: string): { shortDate: string; dayName: string; relativeTag: string | null } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return { shortDate: iso, dayName: '', relativeTag: null };
  }
  const todayIso = getLocalDateStr();
  const [ty, tm, td] = todayIso.split('-').map(Number);
  const todayUtc = Date.UTC(ty, (tm || 1) - 1, td || 1);
  const [y, m, d] = iso.split('-').map(Number);
  const targetUtc = Date.UTC(y, (m || 1) - 1, d || 1);
  const diffDays = Math.round((targetUtc - todayUtc) / 86_400_000);

  const dt = new Date(y, (m || 1) - 1, d || 1);
  const dayName = dt.toLocaleDateString('en-US', { weekday: 'short' });
  const shortDate = dt.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });

  const relativeTag =
    diffDays === 0 ? 'Today' : diffDays === 1 ? 'Tomorrow' : diffDays === -1 ? 'Yesterday' : null;
  return { shortDate, dayName, relativeTag };
}

export function computeDaysLeftToExam(examDateIso: string, examTime = '09:00'): ExamCountdownMeta {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(examDateIso)) {
    return { daysLeft: 99, hoursLeft: 0, status: 'upcoming', badgeLabel: 'Date not set' };
  }
  const todayIso = getLocalDateStr();
  const [ty, tm, td] = todayIso.split('-').map(Number);
  const [ey, em, ed] = examDateIso.split('-').map(Number);
  const todayUtc = Date.UTC(ty, (tm || 1) - 1, td || 1);
  const examUtc = Date.UTC(ey, (em || 1) - 1, ed || 1);
  const calendarDays = Math.round((examUtc - todayUtc) / 86_400_000);

  const [hh, mm] = (examTime || '09:00').split(':').map(Number);
  const targetMs = new Date(ey, (em || 1) - 1, ed || 1, Number.isFinite(hh) ? hh : 9, Number.isFinite(mm) ? mm : 0).getTime();
  const diffMs = targetMs - Date.now();
  const hoursLeft = Math.max(0, Math.floor((diffMs % 86_400_000) / 3_600_000));

  if (calendarDays < 0) {
    return { daysLeft: calendarDays, hoursLeft: 0, status: 'past', badgeLabel: 'Completed / Past' };
  }
  if (calendarDays === 0) {
    return { daysLeft: 0, hoursLeft, status: 'today', badgeLabel: 'EXAM TODAY!' };
  }
  if (calendarDays === 1) {
    return { daysLeft: 1, hoursLeft, status: 'tomorrow', badgeLabel: 'Tomorrow!' };
  }
  if (calendarDays <= 5) {
    return { daysLeft: calendarDays, hoursLeft, status: 'urgent', badgeLabel: `${calendarDays} days left` };
  }
  return { daysLeft: calendarDays, hoursLeft, status: 'upcoming', badgeLabel: `${calendarDays} days left` };
}

export function sortExamSchedules(list: UpcomingExamSchedule[]): UpcomingExamSchedule[] {
  return [...list].sort((a, b) => a.examDate.localeCompare(b.examDate) || a.subject.localeCompare(b.subject));
}

export function getNearestUpcomingExam(list: UpcomingExamSchedule[]): UpcomingExamSchedule | null {
  const todayIso = getLocalDateStr();
  const upcoming = sortExamSchedules(list).filter((e) => e.examDate >= todayIso);
  return upcoming[0] || null;
}

export function parseCustomChaptersNote(note?: string): string[] {
  if (!note || !note.trim()) return [];
  return note
    .split(/[\n,;]+/)
    .map((x) => x.trim())
    .filter((x) => x.length >= 2)
    .slice(0, 20);
}

export function getExamAllChapters(exam: UpcomingExamSchedule, syllabi: SubjectSyllabus[]): string[] {
  const fromSelection = (exam.syllabusChapters || []).map((c) => c.trim()).filter(Boolean);
  const fromCustom = parseCustomChaptersNote(exam.customTopicsNote);
  const combined = Array.from(new Set([...fromSelection, ...fromCustom]));
  if (combined.length > 0) return combined;

  const matchedSyl = syllabi.find((s) => s.subject.toLowerCase() === exam.subject.toLowerCase());
  if (matchedSyl) {
    return matchedSyl.units.flatMap((u) => u.chapters.map((c) => c.title));
  }
  return [`${exam.subject} Core Revision`];
}

function addDaysIso(baseIso: string, days: number): string {
  const safeBase = /^\d{4}-\d{2}-\d{2}$/.test(baseIso) ? baseIso : getLocalDateStr();
  const [y, m, d] = safeBase.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + days));
  return dt.toISOString().slice(0, 10);
}

/**
 * Generates an exam-driven 7-day study timetable prioritizing nearest upcoming exam dates,
 * syllabus chapters specified for each exam, and weak/uncompleted chapters.
 */
export function generateExamFocusedTimetable(params: {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  upcomingExams: UpcomingExamSchedule[];
  startDate: string;
  hoursPerDay: number;
}): { tasks: StudyPlanItem[]; summary: string } {
  const { profile, syllabi, progressMap, upcomingExams, startDate, hoursPerDay } = params;
  const activeExams = sortExamSchedules(upcomingExams).filter((ex) => ex.examDate >= startDate);

  if (activeExams.length === 0) {
    return { tasks: [], summary: '' };
  }

  // Build weighted chapter queue: nearest exams get first priority, weak/incomplete chapters first
  interface QueueSlot {
    subject: string;
    chapter: string;
    examName: string;
    daysLeft: number;
    isWeak: boolean;
    isDone: boolean;
  }

  const chapterQueue: QueueSlot[] = [];
  for (const ex of activeExams) {
    const meta = computeDaysLeftToExam(ex.examDate, ex.examTime);
    const syl = syllabi.find((s) => s.subject.toLowerCase() === ex.subject.toLowerCase());
    const allSylChs = syl ? syl.units.flatMap((u) => u.chapters) : [];
    const examChapters = getExamAllChapters(ex, syllabi);

    const ranked = examChapters
      .map((title) => {
        const chObj = allSylChs.find((c) => c.title.toLowerCase() === title.toLowerCase());
        const prog = chObj ? progressMap[chObj.id] : undefined;
        const isWeak = Boolean(prog?.isWeak || (prog && prog.understandingScore < 65));
        const isDone = Boolean(prog?.completed);
        return {
          subject: ex.subject,
          chapter: title,
          examName: ex.examName,
          daysLeft: Math.max(0, meta.daysLeft),
          isWeak,
          isDone,
          priorityScore: (isWeak ? 0 : 10) + (isDone ? 20 : 0) + Math.min(30, meta.daysLeft),
        };
      })
      .sort((a, b) => a.priorityScore - b.priorityScore);

    ranked.forEach((r) => chapterQueue.push(r));
  }

  if (chapterQueue.length === 0) {
    return { tasks: [], summary: '' };
  }

  const slotsPerDay = Math.max(2, Math.min(4, Math.round(Math.max(2, hoursPerDay) / 1.2)));
  const blockMinutes = Math.max(30, Math.min(75, Math.round((Math.max(1.5, hoursPerDay) * 60) / slotsPerDay)));
  const dailyTimeSlots = ['06:45', '16:15', '17:30', '19:15', '20:30'];

  const tasks: StudyPlanItem[] = [];
  const totalSlots = 7 * slotsPerDay;

  for (let idx = 0; idx < totalSlots; idx++) {
    const dayIdx = Math.floor(idx / slotsPerDay);
    const slotIdx = idx % slotsPerDay;
    const dateIso = addDaysIso(startDate, dayIdx);

    // Filter queue for exams still on or after dateIso so we don't schedule after an exam passed
    const eligible = chapterQueue.filter((item) => {
      const ex = activeExams.find(
        (e) => e.subject === item.subject && e.examName === item.examName
      );
      return !ex || ex.examDate >= dateIso;
    });
    const pool = eligible.length > 0 ? eligible : chapterQueue;
    const pick = pool[idx % pool.length];

    let taskType: StudyTaskType = 'practice';
    if (pick.daysLeft <= 2) {
      taskType = idx % 2 === 0 ? 'revision' : 'exam_prep';
    } else if (pick.isWeak) {
      taskType = 'learn';
    } else if (slotIdx === slotsPerDay - 1) {
      taskType = 'daily_exam';
    }

    const chapterTitle = `${pick.chapter} [${pick.examName}]`.slice(0, 155);

    tasks.push({
      id: `explan_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      uid: profile.uid,
      date: dateIso,
      startTime: dailyTimeSlots[slotIdx % dailyTimeSlots.length],
      durationMinutes: blockMinutes,
      subject: pick.subject.slice(0, 64),
      chapterTitle,
      taskType,
      completed: false,
      source: 'ai',
    });
  }

  const examNames = Array.from(new Set(activeExams.map((e) => `${e.subject} (${e.examDate})`))).slice(0, 4);
  const summary = `Built ${tasks.length}-slot Exam Timetable targeting ${examNames.join(', ')} (${blockMinutes}m blocks across all exam syllabus chapters).`;

  return { tasks, summary };
}

/**
 * Builds Today's Daily Schedule Routine combining saved today blocks with structured exam-aligned slots.
 */
export function buildDailyScheduleRoutine(params: {
  todayStr: string;
  studyPlans: StudyPlanItem[];
  upcomingExams: UpcomingExamSchedule[];
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  routinePrefs: DailyRoutinePreferences;
  profileSubjects: string[];
}): DailyScheduleRow[] {
  const { todayStr, studyPlans, upcomingExams, syllabi, progressMap, routinePrefs, profileSubjects } = params;

  const todaysPlans = [...studyPlans]
    .filter((p) => p.date === todayStr)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const findExamForSubject = (subject: string) =>
    sortExamSchedules(upcomingExams).find(
      (ex) => ex.examDate >= todayStr && ex.subject.toLowerCase() === subject.toLowerCase()
    );

  if (todaysPlans.length > 0) {
    return todaysPlans.map((task, idx) => {
      const matchedExam = findExamForSubject(task.subject);
      const examMeta = matchedExam ? computeDaysLeftToExam(matchedExam.examDate, matchedExam.examTime) : undefined;
      const startHour = Number((task.startTime || '16:00').split(':')[0]);
      const slotLabel =
        startHour < 11
          ? `Morning Slot ${idx + 1}`
          : startHour < 16
            ? `Afternoon Slot ${idx + 1}`
            : startHour < 20
              ? `Evening Slot ${idx + 1}`
              : `Night Recall ${idx + 1}`;
      return {
        id: task.id,
        slotLabel,
        startTime: task.startTime,
        endTime: addMinutesToHHMM(task.startTime, task.durationMinutes),
        durationMinutes: task.durationMinutes,
        subject: task.subject,
        chapterTitle: task.chapterTitle,
        focusGoal:
          task.taskType === 'learn'
            ? 'Read core concepts & solve worked examples'
            : task.taskType === 'practice'
              ? 'Solve chapter questions & numericals'
              : task.taskType === 'revision'
                ? 'Active recall & weak-topic fixes'
                : 'Timed chapter test & error check',
        taskType: task.taskType,
        linkedExamName: matchedExam?.examName,
        linkedExamDaysLeft: examMeta?.daysLeft,
        completed: task.completed,
        sourceTask: task,
        isSuggested: false,
      };
    });
  }

  // Otherwise construct a smart, concrete Daily Schedule directly from upcoming exams or active syllabus
  const activeExams = sortExamSchedules(upcomingExams).filter((ex) => ex.examDate >= todayStr);
  const candidates: Array<{
    subject: string;
    chapter: string;
    examName?: string;
    daysLeft?: number;
  }> = [];

  if (activeExams.length > 0) {
    for (const ex of activeExams) {
      const chs = getExamAllChapters(ex, syllabi);
      const syl = syllabi.find((s) => s.subject.toLowerCase() === ex.subject.toLowerCase());
      const pending = chs.filter((title) => {
        const chObj = syl?.units.flatMap((u) => u.chapters).find((c) => c.title.toLowerCase() === title.toLowerCase());
        return !chObj || !progressMap[chObj.id]?.completed;
      });
      const meta = computeDaysLeftToExam(ex.examDate, ex.examTime);
      candidates.push({
        subject: ex.subject,
        chapter: (pending[0] || chs[0] || `${ex.subject} Syllabus Revision`),
        examName: ex.examName,
        daysLeft: meta.daysLeft,
      });
    }
  }

  for (const sub of profileSubjects) {
    if (candidates.length >= 4) break;
    if (candidates.some((c) => c.subject === sub)) continue;
    const syl = syllabi.find((s) => s.subject.toLowerCase() === sub.toLowerCase());
    const chs = syl ? syl.units.flatMap((u) => u.chapters) : [];
    const pick = chs.find((c) => !progressMap[c.id]?.completed) || chs[0];
    candidates.push({
      subject: sub,
      chapter: pick?.title || `${sub} Core Chapter`,
    });
  }

  if (candidates.length === 0) {
    candidates.push({ subject: 'Mathematics', chapter: 'Core Concepts Practice' });
  }

  const slotTemplates: Array<{
    slotLabel: string;
    startTime: string;
    durationMinutes: number;
    taskType: StudyTaskType;
    focusGoal: string;
  }> = [
    {
      slotLabel: 'Morning Flash Recall',
      startTime: routinePrefs.wakeTime,
      durationMinutes: 35,
      taskType: 'revision',
      focusGoal: 'Revise key formulas, definitions & yesterday’s weak points',
    },
    {
      slotLabel: 'Afternoon Concept Block',
      startTime: routinePrefs.afternoonStartTime,
      durationMinutes: 50,
      taskType: 'learn',
      focusGoal: 'Deep concept reading + textbook solved problems',
    },
    {
      slotLabel: 'Evening Chapter Practice',
      startTime: routinePrefs.eveningStartTime,
      durationMinutes: 45,
      taskType: 'practice',
      focusGoal: 'Practice full chapter questions + timed MCQs',
    },
    {
      slotLabel: 'Night Exam Sprint',
      startTime: routinePrefs.nightRevisionTime,
      durationMinutes: 30,
      taskType: 'daily_exam',
      focusGoal: 'Attempt 1 quick test + 2 long answers before sleep',
    },
  ];

  return slotTemplates.map((tpl, idx) => {
    const pick = candidates[idx % candidates.length];
    return {
      id: `suggested_daily_${todayStr}_${idx}`,
      slotLabel: tpl.slotLabel,
      startTime: tpl.startTime,
      endTime: addMinutesToHHMM(tpl.startTime, tpl.durationMinutes),
      durationMinutes: tpl.durationMinutes,
      subject: pick.subject,
      chapterTitle: pick.chapter,
      focusGoal: tpl.focusGoal,
      taskType: tpl.taskType,
      linkedExamName: pick.examName,
      linkedExamDaysLeft: pick.daysLeft,
      completed: false,
      isSuggested: true,
    };
  });
}

export function buildChapterPracticeDirectory(params: {
  upcomingExams: UpcomingExamSchedule[];
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  exams: ExamRecord[];
  filterSubject?: string;
}) {
  const { upcomingExams, syllabi, progressMap, exams, filterSubject } = params;
  const todayIso = getLocalDateStr();
  const activeExams = sortExamSchedules(upcomingExams).filter((ex) => ex.examDate >= todayIso);

  interface ChapterPracticeRow {
    id: string;
    subject: string;
    chapterTitle: string;
    topicsCount: number;
    completed: boolean;
    isWeak: boolean;
    understandingScore: number;
    examAttemptsCount: number;
    lastExamPct: number | null;
    linkedExam: UpcomingExamSchedule | null;
    daysLeft: number | null;
    isInUserExamSyllabus: boolean;
  }

  const rows: ChapterPracticeRow[] = [];
  const seenKey = new Set<string>();

  const computePastAttempts = (subject: string, chapterTitle: string) => {
    const matching = exams.filter(
      (ex) =>
        ex.subject.toLowerCase() === subject.toLowerCase() &&
        Array.isArray(ex.chapters) &&
        ex.chapters.some((c) => c.toLowerCase() === chapterTitle.toLowerCase())
    );
    const evaluated = matching.filter((e) => typeof e.percentage === 'number');
    return {
      count: matching.length,
      lastPct: evaluated.length > 0 ? Math.round(evaluated[0].percentage || 0) : null,
    };
  };

  // 1. Add chapters explicitly configured in Upcoming Exams first
  for (const ex of activeExams) {
    if (filterSubject && filterSubject !== 'All' && ex.subject !== filterSubject) continue;
    const syl = syllabi.find((s) => s.subject.toLowerCase() === ex.subject.toLowerCase());
    const allSylChapters = syl ? syl.units.flatMap((u) => u.chapters) : [];
    const examChapters = getExamAllChapters(ex, syllabi);
    const meta = computeDaysLeftToExam(ex.examDate, ex.examTime);

    for (const chTitle of examChapters) {
      const key = `${ex.subject.toLowerCase()}__${chTitle.toLowerCase()}`;
      if (seenKey.has(key)) continue;
      seenKey.add(key);
      const sylMatch = allSylChapters.find((c) => c.title.toLowerCase() === chTitle.toLowerCase());
      const prog = sylMatch ? progressMap[sylMatch.id] : undefined;
      const past = computePastAttempts(ex.subject, chTitle);

      rows.push({
        id: sylMatch?.id || `exam_ch_${ex.id}_${chTitle.slice(0, 20)}`,
        subject: ex.subject,
        chapterTitle: chTitle,
        topicsCount: sylMatch?.topics.length || 1,
        completed: Boolean(prog?.completed),
        isWeak: Boolean(prog?.isWeak),
        understandingScore: prog?.understandingScore ?? 50,
        examAttemptsCount: past.count,
        lastExamPct: past.lastPct,
        linkedExam: ex,
        daysLeft: meta.daysLeft,
        isInUserExamSyllabus: true,
      });
    }
  }

  // 2. Include all remaining chapters across active subject syllabi
  for (const syl of syllabi) {
    if (filterSubject && filterSubject !== 'All' && syl.subject !== filterSubject) continue;
    const matchedExam = activeExams.find((ex) => ex.subject.toLowerCase() === syl.subject.toLowerCase()) || null;
    const meta = matchedExam ? computeDaysLeftToExam(matchedExam.examDate, matchedExam.examTime) : null;

    for (const unit of syl.units) {
      for (const ch of unit.chapters) {
        const key = `${syl.subject.toLowerCase()}__${ch.title.toLowerCase()}`;
        if (seenKey.has(key)) continue;
        seenKey.add(key);
        const prog = progressMap[ch.id];
        const past = computePastAttempts(syl.subject, ch.title);
        rows.push({
          id: ch.id,
          subject: syl.subject,
          chapterTitle: ch.title,
          topicsCount: ch.topics.length,
          completed: Boolean(prog?.completed),
          isWeak: Boolean(prog?.isWeak),
          understandingScore: prog?.understandingScore ?? 50,
          examAttemptsCount: past.count,
          lastExamPct: past.lastPct,
          linkedExam: matchedExam,
          daysLeft: meta ? meta.daysLeft : null,
          isInUserExamSyllabus: false,
        });
      }
    }
  }

  return rows;
}
