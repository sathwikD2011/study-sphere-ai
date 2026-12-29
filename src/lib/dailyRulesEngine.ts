import { getLocalDateStr } from './studyReminders';
import type { ExamQuestion, ExamRecord, UserProfile } from '../types/studySphere';

export interface StudySphereRule {
  id: string;
  badge: string;
  title: string;
  description: string;
  penaltyOrGoal: string;
  tone: 'amber' | 'rose' | 'indigo' | 'emerald';
}

export const DAILY_LONG_ANSWER_MINIMUM = 2;
export const MISSED_LONG_ANSWER_XP_PENALTY = 0;
export const MISSED_STREAK_XP_PENALTY = 0;

export const STUDY_SPHERE_RULES: StudySphereRule[] = [
  {
    id: 'daily-long-answers',
    badge: 'Optional',
    title: 'Practice at your own pace — nothing is compulsory',
    description:
      'There are no mandatory daily questions, forced study targets, or penalties for missing days. Practice long answers, quizzes, or reading whenever it fits your schedule.',
    penaltyOrGoal: 'Self-Paced Learning · Zero Compulsory Targets',
    tone: 'emerald',
  },
  {
    id: 'daily-streak',
    badge: 'XP Protected',
    title: 'Your earned XP is always safe',
    description:
      'Study reminders and streaks are completely optional motivational tools. Your earned XP points are never deducted if you take a break or miss a day.',
    penaltyOrGoal: 'Zero XP Penalties · Break-Friendly',
    tone: 'amber',
  },
  {
    id: 'exam-focus-lock',
    badge: 'Focus Guard',
    title: 'Optional Focus Mode during timed mock exams',
    description:
      'During active timed exams, Focus Guard helps keep your practice realistic by reminding you to stay inside the exam screen until you submit.',
    penaltyOrGoal: 'Distraction-Free Mock Testing',
    tone: 'indigo',
  },
  {
    id: 'equal-subject-95',
    badge: 'Smart Goal',
    title: 'Set personal goals across subjects when ready',
    description:
      'Choose your own exam dates, weak chapters, and revision schedules freely whenever you want extra structure—no fixed daily routine required.',
    penaltyOrGoal: 'Personal Choice · Board-Aligned',
    tone: 'emerald',
  },
];

const LONG_ANSWERS_KEY_PREFIX = 'ss_long_answers_v1_';
const LONG_PENALTY_APPLIED_PREFIX = 'ss_long_penalty_done_v1_';
const LONG_TRACKER_START_PREFIX = 'ss_long_tracker_start_v1_';

function toLocalDateStrOffset(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return getLocalDateStr(d);
}

export function isLongAnswerQuestion(q: Pick<ExamQuestion, 'type' | 'marks'>): boolean {
  const type = String(q.type || '').toLowerCase();
  return (
    type === 'long' ||
    type === 'application' ||
    type === 'critical_thinking' ||
    (Number(q.marks) || 0) >= 4
  );
}

function loadLongAnswerMap(uid: string): Record<string, number> {
  if (!uid || typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(`${LONG_ANSWERS_KEY_PREFIX}${uid}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: Record<string, number> = {};
    if (parsed && typeof parsed === 'object') {
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
          clean[k] = v;
        }
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function ensureLongAnswerTrackerInitialized(uid: string): string {
  const today = getLocalDateStr();
  if (!uid || typeof window === 'undefined') return today;
  try {
    const existing = window.localStorage.getItem(`${LONG_TRACKER_START_PREFIX}${uid}`);
    if (existing && /^\d{4}-\d{2}-\d{2}$/.test(existing)) {
      return existing;
    }
    window.localStorage.setItem(`${LONG_TRACKER_START_PREFIX}${uid}`, today);
  } catch {
    // Ignore storage errors
  }
  return today;
}

export function recordCompletedLongAnswers(
  uid: string,
  count: number,
  dateStr: string = getLocalDateStr()
): number {
  if (!uid || count <= 0 || typeof window === 'undefined') return 0;
  ensureLongAnswerTrackerInitialized(uid);
  const map = loadLongAnswerMap(uid);
  const nextVal = (map[dateStr] || 0) + count;
  map[dateStr] = nextVal;

  // Keep recent 30 days cleanly
  const trimmedEntries = Object.entries(map)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 30);
  const trimmed = Object.fromEntries(trimmedEntries);

  try {
    window.localStorage.setItem(`${LONG_ANSWERS_KEY_PREFIX}${uid}`, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
  return nextVal;
}

export function countAttemptedLongAnswersInExam(exam: ExamRecord): number {
  const answeredNumbers = new Set(
    Object.entries(exam.studentAnswers || {})
      .filter(([, ans]) => Boolean(String(ans || '').trim()))
      .map(([num]) => String(num))
  );

  const evalByNum = new Map(
    (exam.evaluation?.questionResults || []).map((qr) => [String(qr.questionNumber), qr])
  );

  let count = 0;
  for (const q of exam.questions || []) {
    if (!isLongAnswerQuestion(q)) continue;
    const qNumStr = String(q.number);
    const hasTyped = answeredNumbers.has(qNumStr);
    const evalItem = evalByNum.get(qNumStr);
    const summary = String(evalItem?.detectedAnswerSummary || '').toLowerCase();
    const hasEvaluatedWork =
      Boolean(evalItem) &&
      summary !== 'unattempted' &&
      summary !== 'not attempted' &&
      Boolean(summary.trim() || (evalItem?.marksAwarded || 0) > 0);
    if (hasTyped || hasEvaluatedWork) {
      count += 1;
    }
  }
  return count;
}

function examDateIso(exam: ExamRecord): string {
  const raw = exam.evaluation?.evaluatedAt || exam.createdAt;
  if (!raw) return '';
  if (typeof raw === 'string') {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) return getLocalDateStr(parsed);
    return raw.slice(0, 10);
  }
  const maybeObj = raw as { toDate?: () => Date; seconds?: number };
  if (typeof maybeObj.toDate === 'function') {
    return getLocalDateStr(maybeObj.toDate());
  }
  if (typeof maybeObj.seconds === 'number') {
    return getLocalDateStr(new Date(maybeObj.seconds * 1000));
  }
  return '';
}

export function getDailyLongAnswerCount(
  uid: string,
  exams: ExamRecord[],
  dateStr: string = getLocalDateStr()
): number {
  const localMap = loadLongAnswerMap(uid);
  const localCount = localMap[dateStr] || 0;

  let examCount = 0;
  for (const ex of exams) {
    if (ex.status !== 'evaluated') continue;
    if (examDateIso(ex) === dateStr) {
      examCount += countAttemptedLongAnswersInExam(ex);
    }
  }
  return Math.max(localCount, examCount);
}

function loadAppliedLongPenaltyDates(uid: string): Record<string, boolean> {
  if (!uid || typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(`${LONG_PENALTY_APPLIED_PREFIX}${uid}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function markLongAnswerPenaltyApplied(uid: string, checkedDate: string): void {
  if (!uid || typeof window === 'undefined') return;
  const map = loadAppliedLongPenaltyDates(uid);
  map[checkedDate] = true;
  try {
    window.localStorage.setItem(`${LONG_PENALTY_APPLIED_PREFIX}${uid}`, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function computeMissedLongAnswerPenalty(
  uid: string,
  profile: UserProfile,
  exams: ExamRecord[]
): {
  shouldPenalize: boolean;
  checkedDate: string;
  completedYesterday: number;
  penaltyXp: number;
  newXp: number;
  newWeeklyXp: number;
  newMonthlyXp: number;
  newLevel: number;
} {
  const today = getLocalDateStr();
  const yesterday = toLocalDateStrOffset(-1);
  const trackerStart = ensureLongAnswerTrackerInitialized(uid);
  const applied = loadAppliedLongPenaltyDates(uid);

  // Only enforce on days strictly after the student initialized this rule tracker
  if (!uid || trackerStart >= today || applied[yesterday]) {
    return {
      shouldPenalize: false,
      checkedDate: yesterday,
      completedYesterday: 0,
      penaltyXp: 0,
      newXp: profile.xp,
      newWeeklyXp: profile.weeklyXp,
      newMonthlyXp: profile.monthlyXp,
      newLevel: profile.level,
    };
  }

  const completedYesterday = getDailyLongAnswerCount(uid, exams, yesterday);
  if (completedYesterday >= DAILY_LONG_ANSWER_MINIMUM) {
    markLongAnswerPenaltyApplied(uid, yesterday);
    return {
      shouldPenalize: false,
      checkedDate: yesterday,
      completedYesterday,
      penaltyXp: 0,
      newXp: profile.xp,
      newWeeklyXp: profile.weeklyXp,
      newMonthlyXp: profile.monthlyXp,
      newLevel: profile.level,
    };
  }

  const currentXp = Math.max(0, Math.round(Number(profile.xp) || 0));
  const currentWeekly = Math.max(0, Math.round(Number(profile.weeklyXp) || 0));
  const currentMonthly = Math.max(0, Math.round(Number(profile.monthlyXp) || 0));
  const currentLevel = Math.max(1, Math.floor(currentXp / 100) + 1);

  // Never decrease student XP points
  return {
    shouldPenalize: false,
    checkedDate: yesterday,
    completedYesterday,
    penaltyXp: 0,
    newXp: currentXp,
    newWeeklyXp: currentWeekly,
    newMonthlyXp: currentMonthly,
    newLevel: currentLevel,
  };
}
