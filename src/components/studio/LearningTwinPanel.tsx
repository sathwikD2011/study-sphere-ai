import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Brain,
  Calendar,
  CheckCircle2,
  Compass,
  Download,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { computeLearningTwinSnapshot } from '../../lib/learningTwinService';
import { downloadLearningTwinReportPdf } from '../../lib/pdfExport';
import type {
  ChapterNotebookRecord,
  ChapterProgress,
  ExamRecord,
  MistakeVaultItem,
  NavSectionId,
  StudyNote,
  StudyPlanItem,
  SubjectSyllabus,
  UpcomingExamSchedule,
  UserProfile,
} from '../../types/studySphere';

interface LearningTwinPanelProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  exams: ExamRecord[];
  upcomingExams: UpcomingExamSchedule[];
  studyPlans: StudyPlanItem[];
  notes: StudyNote[];
  mistakeVault: MistakeVaultItem[];
  notebooks: ChapterNotebookRecord[];
  onOpenChapterNotebook: (subject: string, chapterId: string) => void;
  onSyncRevisionCalendarToPlanner: (tasks: StudyPlanItem[]) => Promise<void>;
  onNavigate: (section: NavSectionId) => void;
}

export const LearningTwinPanel: React.FC<LearningTwinPanelProps> = ({
  profile,
  syllabi,
  progressMap,
  exams,
  upcomingExams,
  studyPlans,
  notes,
  mistakeVault,
  notebooks,
  onOpenChapterNotebook,
  onSyncRevisionCalendarToPlanner,
  onNavigate,
}) => {
  const [syncingCalendar, setSyncingCalendar] = useState(false);
  const [calendarSyncedMsg, setCalendarSyncedMsg] = useState<string | null>(null);

  const twin = useMemo(
    () =>
      computeLearningTwinSnapshot({
        profile,
        syllabi,
        progressMap,
        exams,
        upcomingExams,
        studyPlans,
        notes,
        mistakeVault,
        notebooks,
      }),
    [profile, syllabi, progressMap, exams, upcomingExams, studyPlans, notes, mistakeVault, notebooks]
  );

  const handleSyncCalendar = async () => {
    if (twin.smartRevisionCalendar.length === 0) return;
    setSyncingCalendar(true);
    setCalendarSyncedMsg(null);
    try {
      const existingKeys = new Set(
        studyPlans.map((p) => `${p.date}|${p.subject}|${p.chapterTitle}`.toLowerCase())
      );
      const newTasks: StudyPlanItem[] = twin.smartRevisionCalendar
        .filter(
          (item) =>
            !existingKeys.has(`${item.date}|${item.subject}|${item.chapterTitle}`.toLowerCase())
        )
        .slice(0, 8)
        .map((item, idx) => ({
          id: `twin_rev_${Date.now()}_${idx}`,
          uid: profile.uid,
          date: item.date,
          startTime: idx % 2 === 0 ? '17:30' : '19:15',
          durationMinutes: item.durationMinutes,
          subject: item.subject,
          chapterTitle: `${item.chapterTitle} (${item.intervalLabel})`,
          taskType: 'revision',
          completed: false,
          source: 'ai',
        }));

      if (newTasks.length === 0) {
        setCalendarSyncedMsg('All Smart Revision slots are already scheduled in your Study Planner.');
      } else {
        await onSyncRevisionCalendarToPlanner(newTasks);
        setCalendarSyncedMsg(`Added ${newTasks.length} spaced-repetition revision sessions to your Study Planner.`);
      }
    } finally {
      setSyncingCalendar(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Banner: Personal AI Learning Twin & Adaptive AI Teacher */}
      <section className="rounded-2xl border border-indigo-500/35 bg-gradient-to-br from-indigo-600/12 via-sky-500/8 to-emerald-500/8 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
              <Brain className="w-4 h-4" />
              Personal AI Learning Twin · Adaptive Intelligence
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {profile.displayName}&apos;s Real-Time Learning Profile ({twin.overallMasteryPct}% Mastery)
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 max-w-3xl">
              {twin.adaptiveTeacherBrief}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                downloadLearningTwinReportPdf(
                  {
                    overallMasteryPct: twin.overallMasteryPct,
                    learningVelocityLabel: twin.learningVelocityLabel,
                    adaptiveTeacherBrief: twin.adaptiveTeacherBrief,
                    activeMistakeCount: twin.activeMistakeCount,
                    clearedMistakeCount: twin.clearedMistakeCount,
                    strongConcepts: twin.strongConcepts,
                    weakConcepts: twin.weakConcepts,
                    subjectInsights: twin.subjectInsights,
                    revisionSchedule: twin.smartRevisionCalendar,
                  },
                  profile
                )
              }
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3.5 py-2 text-xs font-semibold hover:opacity-90 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download Learning Report PDF
            </button>
            <button
              type="button"
              onClick={() => onNavigate('revision')}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200 px-3.5 py-2 text-xs font-semibold hover:bg-amber-500/20 cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Mistake Notebook ({twin.activeMistakeCount})
            </button>
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-3">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Overall Readiness</div>
            <div className="text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {twin.overallMasteryPct}%
            </div>
            <div className="text-[11px] text-indigo-600 dark:text-indigo-300 font-medium">
              Goal: {profile.targetPercentage || 95}%+
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-3">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Adaptive AI Depth</div>
            <div className="text-lg font-bold text-slate-900 dark:text-white capitalize mt-0.5">
              {twin.recommendedDepth}
            </div>
            <div className="text-[11px] text-emerald-600 dark:text-emerald-300 font-medium">
              Auto-tuned for your scores
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-3">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Mistake Resolution</div>
            <div className="text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {twin.clearedMistakeCount} Cleared · {twin.activeMistakeCount} Active
            </div>
            <div className="text-[11px] text-amber-600 dark:text-amber-300 font-medium">
              Synced across Exams & Studio
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-3">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Learning Velocity</div>
            <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5 truncate">
              {twin.learningVelocityLabel}
            </div>
            <div className="text-[11px] text-sky-600 dark:text-sky-300 font-medium">
              {twin.notebooksActiveCount} Active AI Notebooks
            </div>
          </div>
        </div>
      </section>

      {/* Subject-Wise Adaptive AI Teacher Diagnosis + Strong vs Weak Concepts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/75 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              Subject Mastery & Adaptive Recommendations
            </h4>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {twin.subjectInsights.length} subjects tracked
            </span>
          </div>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {twin.subjectInsights.map((sub) => (
              <div
                key={sub.subject}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                      {sub.subject}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                        sub.status === 'strong'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : sub.status === 'needs_boost'
                            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                      }`}
                    >
                      {sub.status === 'strong'
                        ? 'Strong'
                        : sub.status === 'needs_boost'
                          ? 'Needs Boost'
                          : 'Steady'}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">
                      Depth: {sub.recommendedDepth}
                    </span>
                  </div>
                  <div className="text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                    {sub.masteryScore}%
                  </div>
                </div>

                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      sub.status === 'strong'
                        ? 'bg-emerald-500'
                        : sub.status === 'needs_boost'
                          ? 'bg-amber-500'
                          : 'bg-indigo-500'
                    }`}
                    style={{ width: `${Math.max(4, sub.masteryScore)}%` }}
                  />
                </div>

                {sub.suggestedNextChapter && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <span className="text-slate-600 dark:text-slate-300">
                      <Compass className="w-3.5 h-3.5 inline mr-1 text-indigo-500" />
                      Next: <strong>{sub.suggestedNextChapter.chapterTitle}</strong> ({sub.suggestedNextChapter.reason})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenChapterNotebook(sub.subject, sub.suggestedNextChapter!.chapterId)
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                    >
                      <BookOpen className="w-3 h-3" />
                      Open Notebook
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Smart Spaced Revision Calendar + Concepts Summary */}
        <section className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/75 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-500" />
                Smart Spaced Revision Calendar
              </h4>
              <button
                type="button"
                disabled={syncingCalendar || twin.smartRevisionCalendar.length === 0}
                onClick={() => void handleSyncCalendar()}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${syncingCalendar ? 'animate-spin' : ''}`} />
                Sync to Study Planner
              </button>
            </div>

            {calendarSyncedMsg && (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-700 dark:text-emerald-300">
                {calendarSyncedMsg}
              </div>
            )}

            {twin.smartRevisionCalendar.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Complete a chapter quiz or add upcoming exams to populate automatic spaced revision dates.
              </p>
            ) : (
              <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                {twin.smartRevisionCalendar.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-2.5 flex items-start justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/12 text-indigo-700 dark:text-indigo-300">
                          {item.date}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                            item.priority === 'high'
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                          }`}
                        >
                          {item.intervalLabel}
                        </span>
                      </div>
                      <div className="font-semibold text-slate-900 dark:text-white truncate">
                        {item.subject}: {item.chapterTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.reason} ({item.durationMinutes} min)
                      </div>
                    </div>
                    {item.chapterId && (
                      <button
                        type="button"
                        onClick={() => onOpenChapterNotebook(item.subject, item.chapterId!)}
                        className="shrink-0 rounded-lg border border-indigo-500/40 px-2 py-1 text-[10px] font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/10 cursor-pointer"
                      >
                        Study
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/75 p-4 space-y-2.5 text-xs">
            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Target className="w-4 h-4 text-amber-500" />
              Concept Strengths vs Focus Priorities
            </div>
            <div>
              <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 mb-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Strong Mastered Chapters ({twin.strongConcepts.length})
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                {twin.strongConcepts.length > 0
                  ? twin.strongConcepts.join(' · ')
                  : 'Complete chapters with 75%+ clarity to highlight your strongest topics.'}
              </p>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-300 mb-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Priority Focus Concepts ({twin.weakConcepts.length})
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                {twin.weakConcepts.length > 0
                  ? twin.weakConcepts.join(' · ')
                  : 'No weak concepts flagged right now — keep challenging yourself with HOTS quizzes!'}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
