import type {
  ChapterProgress,
  ExamRecord,
  StudyNote,
  StudyPlanItem,
  StudyTaskType,
  SubjectSyllabus,
  UserProfile,
} from '../types/studySphere';

export interface ExamCountdownInfo {
  examName: string;
  examDateIso: string;
  hasExamDate: boolean;
  daysLeft: number | null;
  hoursLeft: number | null;
  isPast: boolean;
  isCustomDate: boolean;
  urgency: 'unset' | 'calm' | 'focused' | 'sprint';
}

export interface SubjectMasteryReport {
  subject: string;
  completedChapters: number;
  totalChapters: number;
  syllabusPct: number;
  clarityAvgPct: number;
  examAvgPct: number | null;
  examCount: number;
  readinessPct: number;
  targetGap: number;
  practiceMinutes: number;
  practiceCount: number;
  practiceSharePct: number;
  equalTargetSharePct: number;
  isLaggingPractice: boolean;
  lagReason: string | null;
  weakChapters: Array<{
    id: string;
    title: string;
    understandingScore: number;
    isWeak: boolean;
  }>;
  weakConcepts: string[];
  nextPriorityChapters: string[];
  statusLabel: 'On Track 95%+' | 'Weak Concept Focus' | 'Lagging Practice';
  dailyFocusMinutesSuggested: number;
}

export interface MasteryAnalysisSummary {
  targetPct: number;
  overallReadinessPct: number;
  subjectsAtTargetCount: number;
  totalSubjects: number;
  equityScorePct: number;
  subjects: SubjectMasteryReport[];
  laggingSubjects: SubjectMasteryReport[];
  mostUrgentSubject: SubjectMasteryReport | null;
  topWeakConcepts: Array<{ subject: string; concept: string; chapter: string }>;
}

export function computeExamCountdown(
  targetExamDate?: string,
  targetExamName?: string
): ExamCountdownInfo {
  const hasExamDate = Boolean(targetExamDate && /^\d{4}-\d{2}-\d{2}$/.test(targetExamDate));
  const examName = (targetExamName || '').trim() || (hasExamDate ? 'Target Exam' : 'Exam Starting Date Not Set');

  if (!hasExamDate) {
    return {
      examName,
      examDateIso: '',
      hasExamDate: false,
      daysLeft: null,
      hoursLeft: null,
      isPast: false,
      isCustomDate: false,
      urgency: 'unset',
    };
  }

  const examDateIso = targetExamDate as string;
  const [y, m, d] = examDateIso.split('-').map(Number);
  const targetMs = new Date(y, (m || 1) - 1, d || 1, 9, 0, 0).getTime();
  const diffMs = targetMs - Date.now();
  const isPast = diffMs < 0;
  const totalHours = Math.max(0, Math.floor(diffMs / 3_600_000));
  const daysLeft = isPast ? 0 : Math.floor(totalHours / 24);
  const hoursLeft = isPast ? 0 : totalHours % 24;

  const urgency: ExamCountdownInfo['urgency'] =
    daysLeft <= 14 ? 'sprint' : daysLeft <= 35 ? 'focused' : 'calm';

  return {
    examName,
    examDateIso,
    hasExamDate: true,
    daysLeft,
    hoursLeft,
    isPast,
    isCustomDate: true,
    urgency,
  };
}

export function computeSubjectMasteryAnalysis(
  syllabi: SubjectSyllabus[],
  progressMap: Record<string, ChapterProgress>,
  exams: ExamRecord[],
  studyPlans: StudyPlanItem[],
  notes: StudyNote[],
  targetPct = 95
): MasteryAnalysisSummary {
  const safeTarget = Math.min(100, Math.max(50, Math.round(targetPct || 95)));
  const evaluatedExams = exams.filter((e) => typeof e.percentage === 'number');
  const subjectCount = Math.max(1, syllabi.length);
  const equalTargetSharePct = Math.round(100 / subjectCount);

  const rawReports = syllabi.map((syl) => {
    const chs = syl.units.flatMap((u) => u.chapters);
    const totalChapters = chs.length;
    const completedChapters = chs.filter((c) => progressMap[c.id]?.completed).length;
    const syllabusPct = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;

    const clarityAvgPct =
      totalChapters > 0
        ? Math.round(
            chs.reduce((acc, c) => acc + (progressMap[c.id]?.understandingScore ?? 50), 0) /
              totalChapters
          )
        : 50;

    const subExams = evaluatedExams.filter(
      (e) => e.subject.toLowerCase() === syl.subject.toLowerCase()
    );
    const examAvgPct =
      subExams.length > 0
        ? Math.round(
            subExams.reduce((acc, e) => acc + (e.percentage || 0), 0) / subExams.length
          )
        : null;

    // Honest 95%+ readiness blend: proven exam scores carry highest weight;
    // untouched subjects without exams cannot falsely hit 95%+ readiness.
    const readinessPct =
      examAvgPct !== null
        ? Math.round(examAvgPct * 0.5 + clarityAvgPct * 0.28 + syllabusPct * 0.22)
        : Math.min(82, Math.round(clarityAvgPct * 0.52 + syllabusPct * 0.35));

    const subPlans = studyPlans.filter(
      (p) => p.subject.toLowerCase() === syl.subject.toLowerCase()
    );
    const completedPlanMinutes = subPlans
      .filter((p) => p.completed)
      .reduce((acc, p) => acc + (p.durationMinutes || 30), 0);
    const plannedMinutes = subPlans.reduce((acc, p) => acc + (p.durationMinutes || 30), 0);
    const subNotesCount = notes.filter(
      (n) => n.subject.toLowerCase() === syl.subject.toLowerCase()
    ).length;

    const practiceMinutes =
      completedPlanMinutes +
      Math.round(plannedMinutes * 0.35) +
      subExams.length * 25 +
      completedChapters * 15 +
      subNotesCount * 10;

    const practiceCount = subExams.length + subPlans.filter((p) => p.completed).length + completedChapters;

    // Weak chapters from explicit flag, clarity < 75%, or syllabus topic gaps
    const weakChapters = chs
      .map((c) => {
        const prog = progressMap[c.id];
        const score = prog?.understandingScore ?? 50;
        const flagged = Boolean(prog?.isWeak);
        return {
          id: c.id,
          title: c.title,
          understandingScore: score,
          isWeak: flagged,
        };
      })
      .filter((c) => c.isWeak || c.understandingScore < 75)
      .sort((a, b) => {
        if (a.isWeak !== b.isWeak) return a.isWeak ? -1 : 1;
        return a.understandingScore - b.understandingScore;
      });

    // Weak concepts from exam mistakes + chapter performance + weak chapter topics
    const weakConceptSet = new Set<string>();
    for (const ex of subExams) {
      if (ex.evaluation?.questionResults) {
        for (const qr of ex.evaluation.questionResults) {
          if (qr.status !== 'correct') {
            const matchedQ = ex.questions?.find((q) => q.number === qr.questionNumber);
            const tag = qr.conceptualMistake || matchedQ?.conceptTag;
            if (tag && tag.trim()) weakConceptSet.add(tag.trim());
          }
        }
      }
      if (ex.evaluation?.chapterPerformance) {
        for (const cp of ex.evaluation.chapterPerformance) {
          const ratio = cp.totalMarks > 0 ? cp.marksObtained / cp.totalMarks : 1;
          if (ratio < 0.9 || cp.masteryStatus !== 'Strong') {
            if (cp.chapterOrConcept?.trim()) weakConceptSet.add(cp.chapterOrConcept.trim());
          }
        }
      }
    }
    for (const wc of weakChapters.slice(0, 4)) {
      const chObj = chs.find((c) => c.id === wc.id);
      const firstConcept = chObj?.topics?.[0]?.concepts?.[0] || chObj?.topics?.[0]?.title;
      if (firstConcept) {
        weakConceptSet.add(`${wc.title}: ${firstConcept}`);
      } else {
        weakConceptSet.add(wc.title);
      }
    }

    const prioritizedChapters = [...chs]
      .sort((a, b) => {
        const pa = progressMap[a.id];
        const pb = progressMap[b.id];
        const aScore = (pa?.isWeak ? -100 : 0) + (pa?.understandingScore ?? 50) + (pa?.completed ? 25 : 0);
        const bScore = (pb?.isWeak ? -100 : 0) + (pb?.understandingScore ?? 50) + (pb?.completed ? 25 : 0);
        return aScore - bScore;
      })
      .slice(0, 2)
      .map((c) => c.title);

    return {
      subject: syl.subject,
      completedChapters,
      totalChapters,
      syllabusPct,
      clarityAvgPct,
      examAvgPct,
      examCount: subExams.length,
      readinessPct,
      targetGap: Math.max(0, safeTarget - readinessPct),
      practiceMinutes,
      practiceCount,
      weakChapters,
      weakConcepts: Array.from(weakConceptSet).slice(0, 6),
      nextPriorityChapters: prioritizedChapters.length
        ? prioritizedChapters
        : [`${syl.subject} Core Concepts`],
    };
  });

  const totalPracticeMinutes = rawReports.reduce((acc, r) => acc + r.practiceMinutes, 0);
  const maxExamCount = Math.max(0, ...rawReports.map((r) => r.examCount));
  const avgReadiness =
    rawReports.length > 0
      ? rawReports.reduce((acc, r) => acc + r.readinessPct, 0) / rawReports.length
      : 0;

  const subjects: SubjectMasteryReport[] = rawReports.map((r) => {
    const practiceSharePct =
      totalPracticeMinutes > 0
        ? Math.round((r.practiceMinutes / totalPracticeMinutes) * 100)
        : equalTargetSharePct;

    let lagReason: string | null = null;
    if (r.examCount === 0 && maxExamCount > 0) {
      lagReason = 'No exam taken yet';
    } else if (totalPracticeMinutes > 0 && practiceSharePct < equalTargetSharePct * 0.72) {
      lagReason = `Practice share ${practiceSharePct}% vs ${equalTargetSharePct}% equal target`;
    } else if (r.readinessPct + 12 < avgReadiness) {
      lagReason = `Behind average (${r.readinessPct}% vs ${Math.round(avgReadiness)}%)`;
    } else if (r.examAvgPct !== null && r.examAvgPct < safeTarget - 12) {
      lagReason = `Exam avg ${r.examAvgPct}% needs weak-concept revision`;
    }

    const isLaggingPractice = Boolean(lagReason);
    const hasWeakFocus = r.weakChapters.length > 0 || (r.examAvgPct !== null && r.examAvgPct < safeTarget);

    const statusLabel: SubjectMasteryReport['statusLabel'] =
      r.readinessPct >= safeTarget && !isLaggingPractice
        ? 'On Track 95%+'
        : isLaggingPractice
          ? 'Lagging Practice'
          : hasWeakFocus
            ? 'Weak Concept Focus'
            : 'Weak Concept Focus';

    const dailyFocusMinutesSuggested =
      statusLabel === 'Lagging Practice'
        ? 50
        : statusLabel === 'Weak Concept Focus'
          ? 45
          : 35;

    return {
      ...r,
      practiceSharePct,
      equalTargetSharePct,
      isLaggingPractice,
      lagReason,
      statusLabel,
      dailyFocusMinutesSuggested,
    };
  });

  // Sort copy for most urgent first, while preserving user subject order in `.subjects`
  const prioritized = [...subjects].sort((a, b) => {
    if (a.isLaggingPractice !== b.isLaggingPractice) return a.isLaggingPractice ? -1 : 1;
    return a.readinessPct - b.readinessPct;
  });

  const overallReadinessPct =
    subjects.length > 0
      ? Math.round(subjects.reduce((acc, s) => acc + s.readinessPct, 0) / subjects.length)
      : 0;

  // Equity score: 100 minus average absolute deviation from equalTargetSharePct (scaled smoothly)
  const avgShareDeviation =
    subjects.length > 1
      ? subjects.reduce((acc, s) => acc + Math.abs(s.practiceSharePct - equalTargetSharePct), 0) /
        subjects.length
      : 0;
  const equityScorePct =
    totalPracticeMinutes === 0
      ? 100
      : Math.max(15, Math.min(100, Math.round(100 - avgShareDeviation * 2.2)));

  const topWeakConcepts = subjects
    .flatMap((s) =>
      s.weakConcepts.slice(0, 2).map((concept) => ({
        subject: s.subject,
        concept,
        chapter: s.nextPriorityChapters[0] || s.subject,
      }))
    )
    .slice(0, 8);

  return {
    targetPct: safeTarget,
    overallReadinessPct,
    subjectsAtTargetCount: subjects.filter((s) => s.readinessPct >= safeTarget).length,
    totalSubjects: subjects.length,
    equityScorePct,
    subjects,
    laggingSubjects: prioritized.filter((s) => s.isLaggingPractice),
    mostUrgentSubject: prioritized[0] || null,
    topWeakConcepts,
  };
}

function addDaysIso(baseIso: string, days: number): string {
  const safeBase = /^\d{4}-\d{2}-\d{2}$/.test(baseIso)
    ? baseIso
    : new Date().toISOString().slice(0, 10);
  const [y, m, d] = safeBase.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + days));
  return dt.toISOString().slice(0, 10);
}

/**
 * Generates an equal-practice + weak-concept 7-day timetable aiming for 95%+ in EVERY subject.
 * Guarantees every active subject receives balanced practice slots across the week while
 * targeting weak chapters and weak concepts first inside each subject's turn.
 */
export function generateBalanced95MasteryPlan(params: {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  exams: ExamRecord[];
  notes: StudyNote[];
  startDate: string;
  hoursPerDay: number;
}): { summary: string; tasks: StudyPlanItem[]; analysis: MasteryAnalysisSummary } {
  const { profile, syllabi, progressMap, exams, notes, startDate, hoursPerDay } = params;
  const targetPct = profile.targetPercentage || 95;
  const analysis = computeSubjectMasteryAnalysis(
    syllabi,
    progressMap,
    exams,
    [],
    notes,
    targetPct
  );

  // Build equal-rotation subject queue ordered from most urgent/lagging to strongest
  const subjectReports = [...analysis.subjects].sort((a, b) => a.readinessPct - b.readinessPct);
  const fallbackNames = profile.subjects.length > 0 ? profile.subjects : ['Mathematics', 'Science', 'English'];
  const queueSubjects =
    subjectReports.length > 0
      ? subjectReports.map((r) => r.subject)
      : fallbackNames;

  // Ensure enough daily slots so every subject gets repeated balanced turns across 7 days
  const slotsPerDay = Math.max(
    hoursPerDay >= 4 ? 3 : 2,
    Math.min(4, Math.ceil((queueSubjects.length * 2) / 7))
  );
  const totalSlots = 7 * slotsPerDay;
  const blockMinutes = Math.max(
    25,
    Math.min(90, Math.round((Math.max(1, hoursPerDay) * 60) / slotsPerDay))
  );
  const timeSlots = ['16:15', '17:30', '18:45', '20:00'];

  const tasks: StudyPlanItem[] = [];
  const subjectTurnCount: Record<string, number> = {};

  for (let i = 0; i < totalSlots; i++) {
    const dayIdx = Math.floor(i / slotsPerDay);
    const slotIdx = i % slotsPerDay;
    const subj = queueSubjects[i % queueSubjects.length];
    const turn = subjectTurnCount[subj] || 0;
    subjectTurnCount[subj] = turn + 1;

    const report = analysis.subjects.find((s) => s.subject === subj);
    const weakConcept = report?.weakConcepts[turn % Math.max(1, report.weakConcepts.length)];
    const priorityChapter =
      report?.nextPriorityChapters[turn % Math.max(1, report.nextPriorityChapters.length)] ||
      `${subj} Core Chapter`;

    let taskType: StudyTaskType = 'learn';
    let chapterLabel = priorityChapter;

    if (weakConcept && turn % 3 === 0) {
      taskType = 'revision';
      chapterLabel = `Weak Concept Fix: ${weakConcept}`.slice(0, 155);
    } else if (turn % 3 === 1) {
      taskType = 'practice';
      chapterLabel = `${priorityChapter} · 95%+ Drill`.slice(0, 155);
    } else if (report && (report.examCount === 0 || (report.examAvgPct ?? 0) < targetPct)) {
      taskType = 'daily_exam';
      chapterLabel = `${priorityChapter} · 95%+ Check`.slice(0, 155);
    } else {
      taskType = 'exam_prep';
      chapterLabel = `${priorityChapter} · Mock Prep`.slice(0, 155);
    }

    tasks.push({
      id: `plan95_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
      uid: profile.uid,
      date: addDaysIso(startDate, dayIdx),
      startTime: timeSlots[slotIdx % timeSlots.length],
      durationMinutes: blockMinutes,
      subject: subj.slice(0, 64),
      chapterTitle: chapterLabel,
      taskType,
      completed: false,
      source: 'ai',
    });
  }

  const laggingNames = analysis.laggingSubjects.map((l) => l.subject);
  const summary = `Balanced ${targetPct}%+ Mastery Plan: ${tasks.length} equal-rotation blocks across all ${queueSubjects.length} subjects (${blockMinutes}m/block)${
    laggingNames.length
      ? `, boosting lagging practice in ${laggingNames.join(', ')} and targeting weak concepts first.`
      : ', polishing weak concepts for 95%+ across every subject.'
  }`;

  return { summary, tasks, analysis };
}
