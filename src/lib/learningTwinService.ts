import { computeSubjectMasteryAnalysis } from './masteryEngine';
import { getLocalDateStr } from './studyReminders';
import type {
  ChapterNotebookRecord,
  ChapterProgress,
  ExamRecord,
  MistakeVaultItem,
  StudyNote,
  StudyPlanItem,
  SubjectSyllabus,
  UpcomingExamSchedule,
  UserProfile,
} from '../types/studySphere';

export interface LearningTwinSubjectInsight {
  subject: string;
  masteryScore: number;
  status: 'strong' | 'steady' | 'needs_boost';
  recommendedDepth: 'beginner' | 'intermediate' | 'advanced';
  strongConcepts: string[];
  weakConcepts: string[];
  activeMistakesCount: number;
  suggestedNextChapter?: {
    chapterId: string;
    chapterTitle: string;
    unitTitle: string;
    reason: string;
  };
}

export interface SmartRevisionCalendarItem {
  id: string;
  date: string;
  subject: string;
  chapterTitle: string;
  chapterId?: string;
  reason: string;
  priority: 'high' | 'medium' | 'normal';
  durationMinutes: number;
  intervalLabel: string;
  examProximityDays?: number;
}

export interface LearningTwinSnapshot {
  overallMasteryPct: number;
  learningVelocityLabel: string;
  recommendedDepth: 'beginner' | 'intermediate' | 'advanced';
  strongConcepts: string[];
  weakConcepts: string[];
  activeMistakeCount: number;
  clearedMistakeCount: number;
  notebooksActiveCount: number;
  subjectInsights: LearningTwinSubjectInsight[];
  smartRevisionCalendar: SmartRevisionCalendarItem[];
  adaptiveTeacherBrief: string;
}

function addDaysToIso(baseIso: string, offsetDays: number): string {
  const d = new Date(`${baseIso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export function computeLearningTwinSnapshot(params: {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  exams: ExamRecord[];
  upcomingExams: UpcomingExamSchedule[];
  studyPlans: StudyPlanItem[];
  notes: StudyNote[];
  mistakeVault: MistakeVaultItem[];
  notebooks: ChapterNotebookRecord[];
}): LearningTwinSnapshot {
  const {
    profile,
    syllabi,
    progressMap,
    exams,
    upcomingExams,
    studyPlans,
    notes,
    mistakeVault,
    notebooks,
  } = params;

  const targetPct = profile.targetPercentage || 95;
  const masteryAnalysis = computeSubjectMasteryAnalysis(
    syllabi,
    progressMap,
    exams,
    studyPlans,
    notes,
    targetPct
  );

  const todayIso = getLocalDateStr();
  const activeMistakes = mistakeVault.filter((m) => m.status === 'active');
  const clearedMistakes = mistakeVault.filter((m) => m.status === 'cleared');

  const globalStrong: string[] = [];
  const globalWeak: string[] = [];
  const calendarItems: SmartRevisionCalendarItem[] = [];

  const subjectInsights: LearningTwinSubjectInsight[] = syllabi.map((syl) => {
    const subjMastery = masteryAnalysis.subjects.find((s) => s.subject === syl.subject);
    const subjMistakes = activeMistakes.filter(
      (m) => m.subject.toLowerCase() === syl.subject.toLowerCase()
    );
    const allChapters = syl.units.flatMap((u) =>
      u.chapters.map((ch) => ({ unitTitle: u.title, ch }))
    );

    const strongConcepts: string[] = [];
    const weakConcepts: string[] = [];

    for (const { ch } of allChapters) {
      const p = progressMap[ch.id];
      if (p?.isWeak || (p && p.understandingScore < 60)) {
        weakConcepts.push(ch.title);
        if (globalWeak.length < 10) globalWeak.push(`${syl.subject}: ${ch.title}`);
      } else if (p?.completed && (p.understandingScore ?? 0) >= 75) {
        strongConcepts.push(ch.title);
        if (globalStrong.length < 10) globalStrong.push(`${syl.subject}: ${ch.title}`);
      }
    }

    for (const m of subjMistakes.slice(0, 4)) {
      const label = `${m.chapter}`;
      if (!weakConcepts.includes(label)) weakConcepts.push(label);
      if (globalWeak.length < 10 && !globalWeak.includes(`${syl.subject}: ${label}`)) {
        globalWeak.push(`${syl.subject}: ${label}`);
      }
    }

    const masteryScore = subjMastery?.readinessPct ?? 0;
    const status: LearningTwinSubjectInsight['status'] =
      masteryScore >= 75 && subjMistakes.length === 0
        ? 'strong'
        : masteryScore < 55 || subjMistakes.length >= 2
          ? 'needs_boost'
          : 'steady';

    const recommendedDepth: LearningTwinSubjectInsight['recommendedDepth'] =
      masteryScore >= 78 ? 'advanced' : masteryScore >= 48 ? 'intermediate' : 'beginner';

    // Pick highest-leverage chapter to study next
    const prioritizedChapter = [...allChapters].sort((a, b) => {
      const ap = progressMap[a.ch.id];
      const bp = progressMap[b.ch.id];
      const aScore = (ap?.isWeak ? -30 : 0) + (ap?.completed ? 25 : 0) + (ap?.understandingScore ?? 50);
      const bScore = (bp?.isWeak ? -30 : 0) + (bp?.completed ? 25 : 0) + (bp?.understandingScore ?? 50);
      return aScore - bScore;
    })[0];

    const nearestExam = upcomingExams
      .filter((e) => e.subject.toLowerCase() === syl.subject.toLowerCase())
      .sort((a, b) => a.examDate.localeCompare(b.examDate))[0];

    const daysUntilExam = nearestExam
      ? Math.max(
          0,
          Math.round(
            (Date.parse(`${nearestExam.examDate}T00:00:00Z`) - Date.parse(`${todayIso}T00:00:00Z`)) /
              86_400_000
          )
        )
      : undefined;

    // Schedule spaced repetition slots for weak / active-mistake / exam-bound chapters
    const targetRevChapters = allChapters
      .filter(({ ch }) => {
        const p = progressMap[ch.id];
        return (
          p?.isWeak ||
          (p && p.understandingScore < 70) ||
          subjMistakes.some((m) => m.chapter.toLowerCase() === ch.title.toLowerCase()) ||
          nearestExam?.syllabusChapters.includes(ch.title)
        );
      })
      .slice(0, 2);

    const candidateChapters =
      targetRevChapters.length > 0 ? targetRevChapters : prioritizedChapter ? [prioritizedChapter] : [];

    candidateChapters.forEach(({ ch }, idx) => {
      const hasMistake = subjMistakes.some(
        (m) => m.chapter.toLowerCase() === ch.title.toLowerCase()
      );
      const isUrgentExam = typeof daysUntilExam === 'number' && daysUntilExam <= 10;
      const offsetDays = hasMistake || isUrgentExam ? idx : idx * 2 + 1;
      const intervalLabel = hasMistake
        ? '24h Error Reset'
        : isUrgentExam
          ? 'Exam Countdown'
          : idx === 0
            ? '3-Day Spaced Recall'
            : '7-Day Retention';
      calendarItems.push({
        id: `rev_${syl.subject}_${ch.id}_${offsetDays}`.replace(/[^a-zA-Z0-9_-]/g, '_'),
        date: addDaysToIso(todayIso, offsetDays),
        subject: syl.subject,
        chapterTitle: ch.title,
        chapterId: ch.id,
        reason: hasMistake
          ? 'Recurring mistake in quiz/exam — quick AI Notebook recap + practice recommended'
          : isUrgentExam
            ? `Upcoming ${nearestExam?.examName || 'exam'} in ${daysUntilExam}d`
            : 'Spaced repetition review to lock long-term retention',
        priority: hasMistake || isUrgentExam ? 'high' : status === 'needs_boost' ? 'medium' : 'normal',
        durationMinutes: hasMistake || status === 'needs_boost' ? 35 : 25,
        intervalLabel,
        examProximityDays: daysUntilExam,
      });
    });

    return {
      subject: syl.subject,
      masteryScore,
      status,
      recommendedDepth,
      strongConcepts: strongConcepts.slice(0, 5),
      weakConcepts: weakConcepts.slice(0, 5),
      activeMistakesCount: subjMistakes.length,
      suggestedNextChapter: prioritizedChapter
        ? {
            chapterId: prioritizedChapter.ch.id,
            chapterTitle: prioritizedChapter.ch.title,
            unitTitle: prioritizedChapter.unitTitle,
            reason:
              subjMistakes.length > 0
                ? 'Active mistakes need concept fix'
                : progressMap[prioritizedChapter.ch.id]?.isWeak
                  ? 'Marked as weak chapter'
                  : 'Next uncompleted syllabus priority',
          }
        : undefined,
    };
  });

  const overallMasteryPct =
    subjectInsights.length > 0
      ? Math.round(
          subjectInsights.reduce((acc, s) => acc + s.masteryScore, 0) / subjectInsights.length
        )
      : 0;

  const recommendedDepth: LearningTwinSnapshot['recommendedDepth'] =
    overallMasteryPct >= 78 ? 'advanced' : overallMasteryPct >= 48 ? 'intermediate' : 'beginner';

  const evaluatedCount = exams.filter((e) => typeof e.percentage === 'number').length;
  const learningVelocityLabel =
    (profile.streakDays || 0) >= 7 && evaluatedCount >= 3
      ? 'High Momentum Scholar'
      : (profile.streakDays || 0) >= 2 || notebooks.length >= 2
        ? 'Consistent Builder'
        : 'Getting Started';

  const topWeakSubj = [...subjectInsights].sort((a, b) => a.masteryScore - b.masteryScore)[0];
  const adaptiveTeacherBrief =
    activeMistakes.length > 0
      ? `Focus first on clearing ${activeMistakes.length} active mistake${activeMistakes.length > 1 ? 's' : ''}${topWeakSubj ? ` starting with ${topWeakSubj.subject}` : ''}. Your AI explanations are tuned to ${recommendedDepth} clarity.`
      : topWeakSubj && topWeakSubj.suggestedNextChapter
        ? `Your fastest score gain right now is mastering "${topWeakSubj.suggestedNextChapter.chapterTitle}" in ${topWeakSubj.subject} at ${topWeakSubj.recommendedDepth} depth.`
        : `You are pacing smoothly at ${overallMasteryPct}% overall syllabus readiness towards your ${targetPct}% board target.`;

  calendarItems.sort((a, b) => {
    const pOrder = { high: 0, medium: 1, normal: 2 };
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return pOrder[a.priority] - pOrder[b.priority];
  });

  return {
    overallMasteryPct,
    learningVelocityLabel,
    recommendedDepth,
    strongConcepts: globalStrong,
    weakConcepts: globalWeak,
    activeMistakeCount: activeMistakes.length,
    clearedMistakeCount: clearedMistakes.length,
    notebooksActiveCount: notebooks.filter(
      (n) =>
        n.chatMessages.length > 0 ||
        n.personalNotes.length > 0 ||
        n.additionalSources.length > 0 ||
        Boolean(n.studyGuide) ||
        Boolean(n.mindMap) ||
        Boolean(n.flashcards?.length) ||
        Boolean(n.presentation)
    ).length,
    subjectInsights,
    smartRevisionCalendar: calendarItems.slice(0, 14),
    adaptiveTeacherBrief,
  };
}
