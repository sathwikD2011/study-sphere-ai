import React from 'react';
import { BookOpenCheck, Flame, Lock, ShieldAlert, Target, X } from 'lucide-react';
import {
  DAILY_LONG_ANSWER_MINIMUM,
  STUDY_SPHERE_RULES,
  type StudySphereRule,
} from '../lib/dailyRulesEngine';

function ruleIcon(id: string) {
  switch (id) {
    case 'daily-long-answers':
      return <BookOpenCheck className="w-4 h-4 text-rose-500 shrink-0" />;
    case 'daily-streak':
      return <Flame className="w-4 h-4 text-amber-500 shrink-0" />;
    case 'exam-focus-lock':
      return <Lock className="w-4 h-4 text-indigo-500 shrink-0" />;
    default:
      return <Target className="w-4 h-4 text-emerald-500 shrink-0" />;
  }
}

function toneClasses(tone: StudySphereRule['tone']): string {
  switch (tone) {
    case 'rose':
      return 'border-rose-500/35 bg-rose-500/8';
    case 'amber':
      return 'border-amber-500/35 bg-amber-500/8';
    case 'indigo':
      return 'border-indigo-500/35 bg-indigo-500/8';
    case 'emerald':
      return 'border-emerald-500/35 bg-emerald-500/8';
  }
}

function badgeClasses(tone: StudySphereRule['tone']): string {
  switch (tone) {
    case 'rose':
      return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';
    case 'amber':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
    case 'indigo':
      return 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30';
    case 'emerald':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
  }
}

export const RulesBoardSection: React.FC<{
  todayLongCount?: number;
  onStartLongAnswers?: () => void;
  title?: string;
}> = ({ todayLongCount, onStartLongAnswers, title = 'Study Sphere Rules & Daily Discipline' }) => {
  const hasCount = typeof todayLongCount === 'number';
  const metToday = hasCount && todayLongCount >= DAILY_LONG_ANSWER_MINIMUM;

  return (
    <section
      id="study-sphere-rules"
      className="ss-glass-panel rounded-2xl p-4 sm:p-6 space-y-4 border border-rose-500/25"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" />
            Visible to All Students &amp; Visitors · Fair Play &amp; Daily Mastery Rules
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {hasCount && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold tabular-nums ${
                metToday
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300'
              }`}
            >
              Today&apos;s Long Answers: {todayLongCount} / {DAILY_LONG_ANSWER_MINIMUM}
            </span>
          )}
          {onStartLongAnswers && (
            <button
              type="button"
              onClick={onStartLongAnswers}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl ss-btn-primary px-3.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <BookOpenCheck className="w-3.5 h-3.5" />
              Practice 2 Long Answers
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {STUDY_SPHERE_RULES.map((rule, idx) => (
          <div
            key={rule.id}
            className={`rounded-xl border p-3.5 space-y-1.5 ${toneClasses(rule.tone)}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {ruleIcon(rule.id)}
                <span>
                  {idx + 1}. {rule.title}
                </span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-md border text-[10px] font-bold whitespace-nowrap shrink-0 ${badgeClasses(
                  rule.tone
                )}`}
              >
                {rule.badge}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {rule.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export const RulesBoardModal: React.FC<{
  open: boolean;
  onClose: () => void;
  todayLongCount?: number;
  onStartLongAnswers?: () => void;
}> = ({ open, onClose, todayLongCount, onStartLongAnswers }) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Study Sphere Rules"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4"
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070B16] p-4 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Official Study Sphere Student Rules
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rules modal"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <RulesBoardSection
          todayLongCount={todayLongCount}
          onStartLongAnswers={
            onStartLongAnswers
              ? () => {
                  onClose();
                  onStartLongAnswers();
                }
              : undefined
          }
          title="Every Student Follows These 4 Core Rules"
        />
      </div>
    </div>
  );
};
