import React from 'react';
import { CheckCircle2, Flame, Trophy } from 'lucide-react';
import type {
  AchievementClaim,
  ChapterProgress,
  ExamEvaluationReport,
  ExamRecord,
  StudyPlanItem,
  SubjectSyllabus,
} from '../types/studySphere';

function toLocalYmd(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function extractDateString(val: unknown): string | null {
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val)) {
    return val.slice(0, 10);
  }
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return toLocalYmd((val as { toDate: () => Date }).toDate());
  }
  return null;
}

export const SyllabusRingChart: React.FC<{
  percentage: number;
  label?: string;
  subtitle?: string;
}> = ({ percentage, label = 'Syllabus Complete', subtitle }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const r = 44;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div className="flex items-center gap-4">
      <div className="relative w-28 h-28 shrink-0">
        <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90" aria-label={`${clamped}% ${label}`}>
          <defs>
            <linearGradient id="ssRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--ss-accent, #6366f1)" />
              <stop offset="100%" stopColor="var(--ss-accent-2, #38bdf8)" />
            </linearGradient>
          </defs>
          <circle
            cx="56"
            cy="56"
            r="52"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="2 5"
            className="text-slate-300 dark:text-slate-700"
          />
          <circle
            cx="56"
            cy="56"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="9"
            className="text-slate-200 dark:text-slate-800/90"
          />
          <circle
            cx="56"
            cy="56"
            r={r}
            fill="none"
            stroke="url(#ssRingGrad)"
            strokeWidth="9"
            strokeDasharray={c}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold tabular-nums text-slate-900 dark:text-white">{clamped}%</span>
        </div>
      </div>
      <div>
        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{label}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {subtitle || 'Calculated from completed chapters & concept understanding checks.'}
        </div>
      </div>
    </div>
  );
};

export const StreakHeatmapCard: React.FC<{
  streakDays: number;
  lastStudyDate?: string;
  studyPlans: StudyPlanItem[];
  exams: ExamRecord[];
  claims: AchievementClaim[];
}> = ({ streakDays, lastStudyDate, studyPlans, exams, claims }) => {
  const today = new Date();
  const todayStr = toLocalYmd(today);

  // Build activity intensity map over last 28 days
  const activityCounts = new Map<string, number>();
  const bump = (dateStr: string | null, amount = 1) => {
    if (!dateStr) return;
    activityCounts.set(dateStr, (activityCounts.get(dateStr) || 0) + amount);
  };

  for (const p of studyPlans) {
    if (p.completed) bump(p.date, 1);
  }
  for (const e of exams) {
    bump(extractDateString(e.evaluation?.evaluatedAt) || extractDateString(e.createdAt), 2);
  }
  for (const c of claims) {
    bump(extractDateString(c.createdAt), 1);
  }

  // Reflect verified consecutive streak days ending on lastStudyDate (or today)
  const streakAnchor = (lastStudyDate && /^\d{4}-\d{2}-\d{2}/.test(lastStudyDate) ? lastStudyDate.slice(0, 10) : todayStr);
  const anchorDate = new Date(`${streakAnchor}T12:00:00`);
  for (let i = 0; i < Math.min(28, Math.max(0, streakDays)); i++) {
    const d = new Date(anchorDate);
    d.setDate(anchorDate.getDate() - i);
    const key = toLocalYmd(d);
    if (!activityCounts.has(key)) {
      activityCounts.set(key, 1);
    }
  }

  const days: Array<{ date: string; label: string; count: number; isToday: boolean }> = [];
  for (let offset = 27; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = toLocalYmd(d);
    days.push({
      date: key,
      label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      count: activityCounts.get(key) || 0,
      isToday: key === todayStr,
    });
  }

  const active28Count = days.filter((d) => d.count > 0).length;
  const studiedToday = (activityCounts.get(todayStr) || 0) > 0 || streakAnchor === todayStr;
  const nextMilestone = streakDays < 7 ? 7 : streakDays < 14 ? 14 : streakDays < 30 ? 30 : streakDays + 10;
  const milestonePct = Math.min(100, Math.round((streakDays / nextMilestone) * 100));

  return (
    <div className="ss-glass-panel rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-amber-500" />
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Consistency &amp; 28-Day Streak Heatmap
          </h3>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
            studiedToday
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          {studiedToday ? 'Studied Today' : 'Pending Today'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="ss-glass-subtle rounded-xl p-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Current Streak</div>
          <div className="text-xl font-bold tabular-nums text-amber-500 mt-0.5">{streakDays}d</div>
        </div>
        <div className="ss-glass-subtle rounded-xl p-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">28-Day Active</div>
          <div className="text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">{active28Count}/28</div>
        </div>
        <div className="ss-glass-subtle rounded-xl p-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Next Goal</div>
          <div className="text-xl font-bold tabular-nums text-indigo-500 dark:text-indigo-400 mt-0.5">{nextMilestone}d</div>
        </div>
      </div>

      {/* 4-week × 7-day heatmap */}
      <div className="space-y-2">
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((d) => {
            const tone =
              d.count >= 3
                ? 'bg-emerald-500 border-emerald-400'
                : d.count === 2
                ? 'bg-emerald-500/75 border-emerald-500/70'
                : d.count === 1
                ? 'bg-indigo-500/65 border-indigo-400/60'
                : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/60';
            return (
              <div
                key={d.date}
                title={`${d.label}: ${d.count} study ${d.count === 1 ? 'activity' : 'activities'}`}
                className={`h-6 rounded-md border flex items-center justify-center text-[10px] tabular-nums transition-colors ${tone} ${
                  d.isToday ? 'ring-2 ring-amber-400 ring-offset-1 ring-offset-white dark:ring-offset-slate-900' : ''
                }`}
              >
                <span className={d.count > 0 ? 'text-white font-semibold' : 'text-slate-400 dark:text-slate-500'}>
                  {d.date.slice(8)}
                </span>
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>28 days ago</span>
          <div className="flex items-center gap-1.5">
            <span>Rest</span>
            <span className="w-3 h-3 rounded-sm bg-slate-200 dark:bg-slate-800 inline-block" />
            <span className="w-3 h-3 rounded-sm bg-indigo-500/65 inline-block" />
            <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" />
            <span>Deep Focus</span>
          </div>
          <span>Today</span>
        </div>
      </div>

      {/* Milestone Bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            {nextMilestone}-Day Gentle Streak Milestone
          </span>
          <span>{milestonePct}%</span>
        </div>
        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${milestonePct}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export const SubjectProgressGroupedBars: React.FC<{
  items: Array<{
    subject: string;
    syllabusPct: number;
    clarityPct: number;
    examAvgPct: number | null;
    examCount: number;
  }>;
}> = ({ items }) => {
  if (items.length === 0) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
        Select your subjects to track syllabus completion, concept clarity, and exam mastery bars.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block" /> Syllabus %
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-sky-500 inline-block" /> Concept Clarity %
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> Exam Avg %
        </span>
      </div>

      <div className="space-y-3.5">
        {items.map((item) => {
          const syl = Math.max(0, Math.min(100, Math.round(item.syllabusPct)));
          const clar = Math.max(0, Math.min(100, Math.round(item.clarityPct)));
          const ex = item.examAvgPct !== null ? Math.max(0, Math.min(100, Math.round(item.examAvgPct))) : null;
          return (
            <div key={item.subject} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-100">{item.subject}</span>
                <span className="tabular-nums text-slate-500 dark:text-slate-400">
                  Syl {syl}% · Clarity {clar}% · {ex !== null ? `Exam ${ex}% (${item.examCount})` : 'No exam yet'}
                </span>
              </div>
              <div className="space-y-1">
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-indigo-500 transition-all duration-500" style={{ width: `${syl}%` }} />
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-sky-500 transition-all duration-500" style={{ width: `${clar}%` }} />
                </div>
                {ex !== null && (
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        ex >= 80 ? 'bg-emerald-500' : ex >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${ex}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const SubjectPerformanceBars: React.FC<{
  items: Array<{ subject: string; percentage: number; count: number }>;
}> = ({ items }) => {
  if (items.length === 0) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
        Complete at least one examination to chart your subject-wise mastery.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = Math.max(0, Math.min(100, Math.round(item.percentage)));
        const statusText = pct >= 80 ? 'Strong' : pct >= 60 ? 'Steady' : 'Needs Revision';
        const barColor =
          pct >= 80 ? 'bg-emerald-500' : pct >= 60 ? 'bg-indigo-500' : 'bg-amber-500';
        return (
          <div key={item.subject} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-800 dark:text-slate-200">{item.subject}</span>
              <span className="tabular-nums text-slate-500 dark:text-slate-400">
                {pct}% · {statusText} ({item.count} {item.count === 1 ? 'test' : 'tests'})
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const DailyStudyBarChart: React.FC<{
  studyPlans: StudyPlanItem[];
  exams: ExamRecord[];
}> = ({ studyPlans, exams }) => {
  const today = new Date();
  const buckets = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - idx));
    const dateKey = toLocalYmd(d);
    const dayLabel = d.toLocaleDateString(undefined, { weekday: 'short' });
    const dayPlans = studyPlans.filter((p) => p.date === dateKey);
    const completedMins = dayPlans
      .filter((p) => p.completed)
      .reduce((acc, p) => acc + (p.durationMinutes || 0), 0);
    const plannedMins = dayPlans.reduce((acc, p) => acc + (p.durationMinutes || 0), 0);
    const examMins = exams
      .filter((e) => (extractDateString(e.evaluation?.evaluatedAt) || extractDateString(e.createdAt)) === dateKey)
      .reduce((acc, e) => acc + (e.durationMinutes || 25), 0);

    return {
      dateKey,
      dayLabel,
      completedMins: completedMins + examMins,
      plannedMins: Math.max(plannedMins + examMins, completedMins + examMins),
    };
  });

  const maxMins = Math.max(90, ...buckets.map((b) => b.plannedMins));
  const totalWeekMins = buckets.reduce((acc, b) => acc + b.completedMins, 0);
  const width = 420;
  const height = 155;
  const padX = 28;
  const padTop = 18;
  const padBot = 24;
  const innerH = height - padTop - padBot;
  const barSlot = (width - padX * 2) / 7;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-500 dark:text-slate-400">
          7-Day Completed Focus: <strong className="text-slate-900 dark:text-white tabular-nums">{totalWeekMins} min</strong>
        </span>
        <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block" /> Completed
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 dark:bg-slate-700 inline-block" /> Planned
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40">
        <defs>
          <linearGradient id="ssBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--ss-accent-2, #38bdf8)" />
            <stop offset="100%" stopColor="var(--ss-accent, #6366f1)" />
          </linearGradient>
        </defs>
        {[60, Math.round(maxMins)].map((tick) => {
          const y = padTop + innerH - (tick / maxMins) * innerH;
          return (
            <g key={tick}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="currentColor"
                strokeDasharray="3 4"
                className="text-slate-200 dark:text-slate-800"
              />
              <text x={2} y={y + 3} fontSize="9" fill="currentColor" className="text-slate-400 font-mono">
                {tick}m
              </text>
            </g>
          );
        })}

        {buckets.map((b, i) => {
          const xCenter = padX + i * barSlot + barSlot / 2;
          const barW = Math.min(24, barSlot * 0.54);
          const plannedH = Math.max(4, (b.plannedMins / maxMins) * innerH);
          const completedH = b.completedMins > 0 ? Math.max(4, (b.completedMins / maxMins) * innerH) : 0;
          const plannedY = padTop + innerH - plannedH;
          const completedY = padTop + innerH - completedH;
          return (
            <g key={b.dateKey}>
              <rect
                x={xCenter - barW / 2}
                y={plannedY}
                width={barW}
                height={plannedH}
                rx="4"
                fill="currentColor"
                className="text-slate-200 dark:text-slate-800/80"
              />
              {completedH > 0 && (
                <rect
                  x={xCenter - barW / 2}
                  y={completedY}
                  width={barW}
                  height={completedH}
                  rx="4"
                  fill="url(#ssBarGrad)"
                />
              )}
              {b.completedMins > 0 && (
                <text
                  x={xCenter}
                  y={Math.max(10, completedY - 4)}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="600"
                  fill="currentColor"
                  className="text-slate-700 dark:text-slate-200 font-mono"
                >
                  {b.completedMins}
                </text>
              )}
              <text
                x={xCenter}
                y={height - 6}
                textAnchor="middle"
                fontSize="10"
                fill="currentColor"
                className="text-slate-500 dark:text-slate-400"
              >
                {b.dayLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const ScoreTrendChart: React.FC<{
  points: Array<{ label: string; score: number }>;
}> = ({ points }) => {
  if (points.length === 0) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400 py-6">
        Your recent examination score progression will appear here after your first evaluation.
      </p>
    );
  }

  const width = 460;
  const height = 160;
  const padX = 32;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = points.map((p, idx) => {
    const x = points.length === 1 ? padX + innerW / 2 : padX + (idx / (points.length - 1)) * innerW;
    const y = padY + ((100 - Math.max(0, Math.min(100, p.score))) / 100) * innerH;
    return { x, y, ...p };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const areaPoints =
    coords.length > 1
      ? `${coords[0].x},${padY + innerH} ${polylinePoints} ${coords[coords.length - 1].x},${padY + innerH}`
      : '';

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[300px] h-40">
        <defs>
          <linearGradient id="scoreTrendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--ss-accent, #6366f1)" stopOpacity="0.32" />
            <stop offset="100%" stopColor="var(--ss-accent, #6366f1)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[25, 50, 75, 100].map((tick) => {
          const y = padY + ((100 - tick) / 100) * innerH;
          return (
            <g key={tick}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="currentColor"
                strokeDasharray="3 4"
                className="text-slate-200 dark:text-slate-800"
              />
              <text x={2} y={y + 3} fontSize="9" fill="currentColor" className="text-slate-400 font-mono">
                {tick}%
              </text>
            </g>
          );
        })}
        {coords.length > 1 && <polygon points={areaPoints} fill="url(#scoreTrendFill)" />}
        {coords.length > 1 && (
          <polyline
            fill="none"
            stroke="var(--ss-accent, #6366f1)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}
        {coords.map((c, idx) => (
          <g key={`${c.label}-${idx}`}>
            <circle cx={c.x} cy={c.y} r="8" fill="var(--ss-accent, #6366f1)" opacity="0.2" />
            <circle cx={c.x} cy={c.y} r="4.2" fill="var(--ss-accent-2, #38bdf8)" stroke="var(--ss-accent, #6366f1)" strokeWidth="1.5" />
            <text
              x={c.x}
              y={c.y - 9}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="currentColor"
              className="text-slate-800 dark:text-slate-100 font-mono"
            >
              {Math.round(c.score)}%
            </text>
            <text
              x={c.x}
              y={height - 3}
              textAnchor="middle"
              fontSize="9"
              fill="currentColor"
              className="text-slate-500 dark:text-slate-400"
            >
              {c.label.slice(0, 10)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

export const ExamAccuracyInfographic: React.FC<{
  evaluation: ExamEvaluationReport;
}> = ({ evaluation }) => {
  const results = evaluation.questionResults || [];
  const correct = results.filter((q) => q.status === 'correct').length;
  const partial = results.filter((q) => q.status === 'partial').length;
  const weak = results.filter((q) => q.status === 'incorrect' || q.status === 'unclear').length;
  const totalQ = Math.max(1, results.length);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-900 dark:text-white">Question Accuracy & Chapter Mastery Infographic</span>
        <span className="tabular-nums text-slate-500 dark:text-slate-400">
          {correct} Correct · {partial} Partial · {weak} Needs Work
        </span>
      </div>

      {/* Stacked proportional accuracy bar */}
      <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
        {correct > 0 && <div className="bg-emerald-500 h-full" style={{ width: `${(correct / totalQ) * 100}%` }} />}
        {partial > 0 && <div className="bg-amber-500 h-full" style={{ width: `${(partial / totalQ) * 100}%` }} />}
        {weak > 0 && <div className="bg-rose-500 h-full" style={{ width: `${(weak / totalQ) * 100}%` }} />}
      </div>

      {/* Chapter / Concept Performance Bars */}
      {evaluation.chapterPerformance && evaluation.chapterPerformance.length > 0 && (
        <div className="space-y-2.5 pt-1">
          {evaluation.chapterPerformance.map((cp) => {
            const pct = cp.totalMarks > 0 ? Math.round((cp.marksObtained / cp.totalMarks) * 100) : 0;
            const color =
              cp.masteryStatus === 'Strong'
                ? 'bg-emerald-500'
                : cp.masteryStatus === 'Developing'
                ? 'bg-indigo-500'
                : 'bg-amber-500';
            return (
              <div key={cp.chapterOrConcept} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{cp.chapterOrConcept}</span>
                  <span className="tabular-nums text-slate-500 dark:text-slate-400">
                    {cp.marksObtained}/{cp.totalMarks} ({pct}%) · {cp.masteryStatus}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const XpBreakdownBarChart: React.FC<{
  claims: AchievementClaim[];
  subjectXp?: Record<string, number>;
  totalXp: number;
}> = ({ claims, subjectXp, totalXp }) => {
  const categories = [
    { key: 'daily_exam', label: 'Daily Exams', color: 'bg-indigo-500' },
    { key: 'score_80', label: '80%+ Score Bonus', color: 'bg-sky-500' },
    { key: 'score_90', label: '90%+ Mastery Bonus', color: 'bg-emerald-500' },
    { key: 'chapter_complete', label: 'Chapters Completed', color: 'bg-violet-500' },
    { key: 'revision', label: 'Revisions & Teach-Back', color: 'bg-amber-500' },
    { key: 'improvement', label: 'Score Improvements', color: 'bg-rose-500' },
  ];

  const rows = categories.map((cat) => {
    const xp = claims
      .filter((c) => c.activityType === cat.key)
      .reduce((acc, c) => acc + (c.xpAwarded || 0), 0);
    return { ...cat, xp };
  });
  const maxCatXp = Math.max(30, ...rows.map((r) => r.xp));
  const subjectEntries = Object.entries(subjectXp || {}).sort((a, b) => b[1] - a[1]);
  const maxSubXp = Math.max(30, ...subjectEntries.map(([, val]) => val));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="ss-glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            XP Earned by Learning Activity
          </h3>
          <span className="text-xs font-mono font-semibold text-indigo-500 dark:text-indigo-400 tabular-nums">{totalXp} XP Total</span>
        </div>
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.key} className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-700 dark:text-slate-300">{r.label}</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">+{r.xp} XP</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${r.color}`}
                  style={{ width: `${Math.round((r.xp / maxCatXp) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="ss-glass-panel rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Subject-Wise XP Distribution
        </h3>
        {subjectEntries.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
            Complete chapters or daily exams in any subject to build your subject-wise XP bars.
          </p>
        ) : (
          <div className="space-y-3">
            {subjectEntries.map(([subject, xp]) => (
              <div key={subject} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{subject}</span>
                  <span className="font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {xp} XP
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${Math.round((xp / maxSubXp) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const SyllabusUnitBars: React.FC<{
  syllabus: SubjectSyllabus;
  progressMap: Record<string, ChapterProgress>;
}> = ({ syllabus, progressMap }) => {
  const allChapters = syllabus.units.flatMap((u) => u.chapters);
  const completedCount = allChapters.filter((c) => progressMap[c.id]?.completed).length;
  const weakCount = allChapters.filter((c) => progressMap[c.id]?.isWeak).length;
  const avgClarity =
    allChapters.length > 0
      ? Math.round(
          allChapters.reduce((acc, c) => acc + (progressMap[c.id]?.understandingScore ?? 50), 0) /
            allChapters.length
        )
      : 0;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-900 dark:text-white">
          {syllabus.subject} Unit-Wise Progress & Concept Clarity
        </span>
        <span className="tabular-nums text-slate-500 dark:text-slate-400">
          {completedCount}/{allChapters.length} chapters done · Avg Clarity {avgClarity}% · {weakCount} flagged weak
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {syllabus.units.map((u) => {
          const done = u.chapters.filter((c) => progressMap[c.id]?.completed).length;
          const pct = u.chapters.length > 0 ? Math.round((done / u.chapters.length) * 100) : 0;
          const clarity =
            u.chapters.length > 0
              ? Math.round(
                  u.chapters.reduce((acc, c) => acc + (progressMap[c.id]?.understandingScore ?? 50), 0) /
                    u.chapters.length
                )
              : 0;
          return (
            <div key={u.id} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-800 dark:text-slate-100 truncate">{u.title}</span>
                <span className="tabular-nums text-slate-500 shrink-0">
                  {done}/{u.chapters.length} ({pct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div className="h-full rounded-full bg-indigo-500" style={{ width: `${pct}%` }} />
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                Concept Clarity Avg: {clarity}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
