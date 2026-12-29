import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  History,
  Lightbulb,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  ChapterProgress,
  ExamRecord,
  MistakeVaultItem,
  SubjectSyllabus,
  UserProfile,
} from '../types/studySphere';

interface PersonalLearningPanelProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  exams: ExamRecord[];
  progressMap: Record<string, ChapterProgress>;
  mistakes?: MistakeVaultItem[];
  onStartTopicTutor?: (subject: string, prompt: string) => void;
}

export const PersonalLearningPanel: React.FC<PersonalLearningPanelProps> = ({
  profile,
  syllabi,
  exams,
  progressMap,
  mistakes = [],
  onStartTopicTutor,
}) => {
  const storageKey = `ss_personal_level_v1_${profile.uid}`;
  const [preferredLevel, setPreferredLevel] = useState<'beginner' | 'standard' | 'advanced'>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw === 'beginner' || raw === 'standard' || raw === 'advanced') return raw;
    } catch {
      // Ignore storage errors
    }
    return 'standard';
  });

  const handleLevelChange = (next: 'beginner' | 'standard' | 'advanced') => {
    setPreferredLevel(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // Ignore
    }
  };

  const subjectAnalytics = useMemo(() => {
    const subjects = Array.from(
      new Set([
        ...(profile.subjects || []),
        ...syllabi.map((s) => s.subject),
        ...exams.map((e) => e.subject),
      ])
    ).filter(Boolean);

    return subjects.map((sub) => {
      const subExams = exams.filter((e) => e.subject === sub && e.status === 'evaluated');
      const avgPct =
        subExams.length > 0
          ? Math.round(
              subExams.reduce((sum, e) => {
                if (typeof e.percentage === 'number' && Number.isFinite(e.percentage)) {
                  return sum + Math.min(100, Math.max(0, e.percentage));
                }
                const marks = Number(e.totalMarks) || 1;
                const scored = Number(e.evaluation?.marksObtained ?? e.provisionalMarks ?? 0);
                return sum + Math.min(100, Math.max(0, (scored / marks) * 100));
              }, 0) / subExams.length
            )
          : null;

      const syl = syllabi.find((s) => s.subject === sub);
      const totalChapters = syl ? syl.units.reduce((sum, u) => sum + u.chapters.length, 0) : 0;
      const completedChapters = syl
        ? syl.units.reduce(
            (sum, u) =>
              sum + u.chapters.filter((ch) => Boolean(progressMap[`${sub}::${ch.id}`]?.completed)).length,
            0
          )
        : 0;

      const subMistakes = mistakes.filter((m) => m.subject === sub).length;

      let band: 'Strong' | 'Building' | 'Needs Focus' | 'Not Tested Yet' = 'Not Tested Yet';
      if (avgPct !== null) {
        if (avgPct >= 80) band = 'Strong';
        else if (avgPct >= 55) band = 'Building';
        else band = 'Needs Focus';
      }

      return {
        subject: sub,
        examsCount: subExams.length,
        avgPct,
        totalChapters,
        completedChapters,
        subMistakes,
        band,
      };
    });
  }, [profile.subjects, syllabi, exams, progressMap, mistakes]);

  const recommendations = useMemo(() => {
    const list: Array<{ title: string; reason: string; subject: string; prompt: string }> = [];

    for (const s of subjectAnalytics) {
      if (s.band === 'Needs Focus') {
        list.push({
          title: `Review core basics in ${s.subject}`,
          reason: `Recent average is ${s.avgPct}% (${s.subMistakes} saved mistake${s.subMistakes === 1 ? '' : 's'}). Optional foundational recap can help.`,
          subject: s.subject,
          prompt: `Explain the core foundational concepts of ${s.subject} for Class ${profile.classLevel} (${profile.board}) at ${preferredLevel} level with real-life examples.`,
        });
      } else if (s.subMistakes >= 2) {
        list.push({
          title: `Revisit ${s.subMistakes} saved mistakes in ${s.subject}`,
          reason: 'Clarifying recurring gaps turns mistakes into easy marks whenever you are ready.',
          subject: s.subject,
          prompt: `Help me understand common mistakes and easy memory tricks in ${s.subject} for Class ${profile.classLevel}.`,
        });
      }
    }

    if (list.length === 0 && subjectAnalytics[0]) {
      const first = subjectAnalytics[0];
      list.push({
        title: `Explore an optional deep-dive in ${first.subject}`,
        reason: 'Learn at your own pace—no daily targets or compulsory tasks.',
        subject: first.subject,
        prompt: `Give me an engaging ${preferredLevel}-level overview of an important topic in ${first.subject} with a real-life example.`,
      });
    }

    return list.slice(0, 5);
  }, [subjectAnalytics, profile.board, profile.classLevel, preferredLevel]);

  const recentHistory = useMemo(() => {
    return [...exams]
      .slice(0, 8)
      .map((e) => ({
        id: e.id,
        label: e.paperTitle || `${e.subject} Paper`,
        subject: e.subject,
        detail:
          e.status === 'evaluated'
            ? `Scored ${e.evaluation?.marksObtained ?? e.provisionalMarks ?? 0}/${e.totalMarks}`
            : e.status === 'in_progress'
              ? 'In progress'
              : 'Saved paper',
      }));
  }, [exams]);

  return (
    <div className="space-y-5">
      <div className="ss-glass-panel rounded-2xl p-4 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-500" />
            Personal Learning Insights (Optional &amp; Self-Paced)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Topic understanding analytics, optional difficulty tuning, and concept-based suggestions derived from your own Study Sphere history—zero compulsory daily activities.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-400" />
          <label className="text-xs text-slate-500">Preferred depth:</label>
          <select
            value={preferredLevel}
            onChange={(e) => handleLevelChange(e.target.value as 'beginner' | 'standard' | 'advanced')}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold"
          >
            <option value="beginner">Beginner</option>
            <option value="standard">Standard</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Subject Analytics */}
        <div className="ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-500" />
            Subject-Wise Understanding
          </h3>
          {subjectAnalytics.length === 0 ? (
            <p className="text-xs text-slate-500">Complete an optional quiz or exam to see subject analytics here.</p>
          ) : (
            <div className="space-y-3">
              {subjectAnalytics.map((s) => (
                <div key={s.subject} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">{s.subject}</span>
                    <span className="text-[11px] text-slate-500">
                      {s.avgPct !== null ? `${s.avgPct}% avg (${s.examsCount} test${s.examsCount === 1 ? '' : 's'})` : 'No tests yet'}
                      {s.totalChapters > 0 ? ` · ${s.completedChapters}/${s.totalChapters} ch` : ''}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        s.band === 'Strong'
                          ? 'bg-emerald-500'
                          : s.band === 'Building'
                            ? 'bg-amber-500'
                            : s.band === 'Needs Focus'
                              ? 'bg-rose-500'
                              : 'bg-indigo-400/50'
                      }`}
                      style={{ width: `${s.avgPct !== null ? Math.max(6, s.avgPct) : s.totalChapters > 0 ? Math.round((s.completedChapters / s.totalChapters) * 100) : 4}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Concept-Based Optional Recommendations */}
        <div className="ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            Optional Concept Recommendations
          </h3>
          <div className="space-y-2.5">
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/60 p-3 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">{rec.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{rec.reason}</div>
                </div>
                {onStartTopicTutor && (
                  <button
                    type="button"
                    onClick={() => onStartTopicTutor(rec.subject, rec.prompt)}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-500 cursor-pointer shrink-0"
                  >
                    <BookOpen className="w-3 h-3" />
                    Ask AI Teacher
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Personal Learning History */}
      <div className="ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <History className="w-4 h-4 text-sky-500" />
          Personal Learning History
        </h3>
        {recentHistory.length === 0 ? (
          <p className="text-xs text-slate-500">Your papers, quizzes, and optional revisions will appear here as you study.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {recentHistory.map((h) => (
              <div
                key={h.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/50 p-3"
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">{h.label}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{h.subject} · {h.detail}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
