import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Brain,
  Calendar,
  CheckCircle2,
  FlaskConical,
  Lightbulb,
  Microscope,
  RefreshCw,
  Send,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import type {
  ChapterProgress,
  ExamRecord,
  MistakeVaultItem,
  NavSectionId,
  StudyNote,
  SubjectSyllabus,
  UserProfile,
} from '../../types/studySphere';
import {
  EmptyState,
  MetricTile,
  PageHeader,
  SectionHeading,
  SurfaceCard,
  WorkspaceTabs,
} from '../ui/DesignSystem';

interface LearningIntelligenceViewProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  exams: ExamRecord[];
  mistakeVault: MistakeVaultItem[];
  notes: StudyNote[];
  onNavigate: (section: NavSectionId) => void;
}

type IntelTab = 'profile' | 'path' | 'revision' | 'performance';
type CoachMode = 'hint_first' | 'simple' | 'misconception' | 'diagram';

interface LearningPathStep {
  order: number;
  phase: string;
  title: string;
  detail: string;
  targetStudio: string;
  estimatedMins: number;
}

interface LearningPathPlan {
  topic: string;
  subject: string;
  summary: string;
  prerequisites: string[];
  steps: LearningPathStep[];
  nextUnlockTopic: string;
  cautionNote: string;
  doneStepOrders: number[];
}

interface RevisionState {
  dueDates: Record<string, string>; // key -> ISO date string
  academicGoal: string;
  preferredStyle: 'Visual & Diagrams' | 'Step-by-Step Examples' | 'Hands-On Labs' | 'Practice & Tests';
  savedPaths: LearningPathPlan[];
}

function getIntelKey(uid: string): string {
  return `ss_learning_intel_v1_${uid || 'guest'}`;
}

function loadLabverseSummary(uid: string): { completed: number; revisionIds: string[]; exams: number } {
  try {
    const raw = localStorage.getItem(`ss_labverse_v1_${uid || 'guest'}`);
    if (!raw) return { completed: 0, revisionIds: [], exams: 0 };
    const p = JSON.parse(raw);
    return {
      completed: Array.isArray(p.completedActivityIds) ? p.completedActivityIds.length : 0,
      revisionIds: Array.isArray(p.revisionActivityIds) ? p.revisionActivityIds : [],
      exams: Array.isArray(p.examHistory) ? p.examHistory.length : 0,
    };
  } catch {
    return { completed: 0, revisionIds: [], exams: 0 };
  }
}

function loadIntelState(uid: string): RevisionState {
  try {
    const raw = localStorage.getItem(getIntelKey(uid));
    if (!raw) {
      return { dueDates: {}, academicGoal: '', preferredStyle: 'Step-by-Step Examples', savedPaths: [] };
    }
    const p = JSON.parse(raw) as Partial<RevisionState>;
    return {
      dueDates: p.dueDates && typeof p.dueDates === 'object' ? p.dueDates : {},
      academicGoal: typeof p.academicGoal === 'string' ? p.academicGoal : '',
      preferredStyle:
        p.preferredStyle === 'Visual & Diagrams' ||
        p.preferredStyle === 'Hands-On Labs' ||
        p.preferredStyle === 'Practice & Tests'
          ? p.preferredStyle
          : 'Step-by-Step Examples',
      savedPaths: Array.isArray(p.savedPaths) ? p.savedPaths : [],
    };
  } catch {
    return { dueDates: {}, academicGoal: '', preferredStyle: 'Step-by-Step Examples', savedPaths: [] };
  }
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

function mapStudioToSection(studio: string): NavSectionId {
  const s = (studio || '').toLowerCase();
  if (s.includes('lab')) return 'labverse';
  if (s.includes('exam')) return 'exams';
  if (s.includes('note')) return 'notes';
  if (s.includes('rev')) return 'revision';
  return 'tutor';
}

export const LearningIntelligenceView: React.FC<LearningIntelligenceViewProps> = ({
  profile,
  syllabi,
  progressMap,
  exams,
  mistakeVault,
  notes,
  onNavigate,
}) => {
  const [state, setState] = useState<RevisionState>(() => loadIntelState(profile.uid));
  const [activeTab, setActiveTab] = useState<IntelTab>('profile');
  const [toast, setToast] = useState<string | null>(null);

  // Adaptive Coach
  const [coachMode, setCoachMode] = useState<CoachMode>('hint_first');
  const [coachQ, setCoachQ] = useState('');
  const [coachReply, setCoachReply] = useState<string | null>(null);
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);

  // Learning Path Builder
  const [pathSubject, setPathSubject] = useState(profile.subjects?.[0] || 'Science');
  const [pathTopic, setPathTopic] = useState('');
  const [pathLoading, setPathLoading] = useState(false);
  const [pathError, setPathError] = useState<string | null>(null);

  useEffect(() => {
    setState(loadIntelState(profile.uid));
  }, [profile.uid]);

  useEffect(() => {
    try {
      localStorage.setItem(getIntelKey(profile.uid), JSON.stringify(state));
    } catch {
      // Ignore quota
    }
  }, [profile.uid, state]);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const labSummary = useMemo(() => loadLabverseSummary(profile.uid), [profile.uid]);

  const progressEntries = useMemo(() => Object.values(progressMap), [progressMap]);
  const strongTopics = useMemo(
    () => progressEntries.filter((p) => (p.understandingScore ?? 0) >= 80 || p.completed).slice(0, 8),
    [progressEntries]
  );
  const weakTopics = useMemo(
    () => progressEntries.filter((p) => p.isWeak || ((p.understandingScore ?? 0) > 0 && (p.understandingScore ?? 0) < 60)).slice(0, 8),
    [progressEntries]
  );

  const openMistakes = useMemo(
    () => mistakeVault.filter((m) => m.status !== 'cleared'),
    [mistakeVault]
  );

  const evaluatedExams = useMemo(
    () => exams.filter((e) => typeof e.evaluation?.percentage === 'number'),
    [exams]
  );

  const avgExamScore = useMemo(() => {
    if (evaluatedExams.length === 0) return null;
    return Math.round(
      evaluatedExams.reduce((acc, e) => acc + (e.evaluation?.percentage || 0), 0) /
        evaluatedExams.length
    );
  }, [evaluatedExams]);

  // Subject-wise breakdown computed honestly from real records
  const subjectStats = useMemo(() => {
    const map = new Map<string, { subject: string; chaptersDone: number; totalChapters: number; avgScore: number | null; scoreSum: number; scoreCnt: number; mistakes: number }>();
    for (const s of syllabi) {
      const total = s.units.reduce((a, u) => a + u.chapters.length, 0);
      map.set(s.subject, { subject: s.subject, chaptersDone: 0, totalChapters: total, avgScore: null, scoreSum: 0, scoreCnt: 0, mistakes: 0 });
    }
    for (const p of progressEntries) {
      const cur = map.get(p.subject) || { subject: p.subject, chaptersDone: 0, totalChapters: 0, avgScore: null, scoreSum: 0, scoreCnt: 0, mistakes: 0 };
      if (p.completed) cur.chaptersDone += 1;
      if ((p.understandingScore ?? 0) > 0) {
        cur.scoreSum += p.understandingScore;
        cur.scoreCnt += 1;
      }
      map.set(p.subject, cur);
    }
    for (const m of openMistakes) {
      const cur = map.get(m.subject) || { subject: m.subject, chaptersDone: 0, totalChapters: 0, avgScore: null, scoreSum: 0, scoreCnt: 0, mistakes: 0 };
      cur.mistakes += 1;
      map.set(m.subject, cur);
    }
    return Array.from(map.values()).map((row) => ({
      ...row,
      avgScore: row.scoreCnt > 0 ? Math.round(row.scoreSum / row.scoreCnt) : null,
    }));
  }, [syllabi, progressEntries, openMistakes]);

  // Spaced Repetition Queue (weak chapters + open mistakes + LABVERSE revision flags)
  const revisionQueue = useMemo(() => {
    const list: Array<{ id: string; title: string; subject: string; source: string; target: NavSectionId }> = [];
    weakTopics.forEach((w) =>
      list.push({ id: `wk_${w.chapterId}`, title: w.chapterTitle, subject: w.subject, source: 'Weak Topic', target: 'tutor' })
    );
    openMistakes.slice(0, 10).forEach((m) =>
      list.push({ id: `mk_${m.id}`, title: m.chapter || m.questionPrompt.slice(0, 60), subject: m.subject, source: 'Mistake Notebook', target: 'revision' })
    );
    labSummary.revisionIds.forEach((lid) =>
      list.push({ id: `lv_${lid}`, title: lid.replace(/_/g, ' '), subject: 'LABVERSE Practical', source: 'Lab Needs Revision', target: 'labverse' })
    );
    return list;
  }, [weakTopics, openMistakes, labSummary.revisionIds]);

  const profileContextString = useMemo(() => {
    return [
      `Board: ${profile.board}, Class/Level: ${profile.classLevel}, Preferred Style: ${state.preferredStyle}`,
      state.academicGoal ? `Goal: ${state.academicGoal}` : '',
      strongTopics.length > 0 ? `Strong Topics: ${strongTopics.map((t) => t.chapterTitle).slice(0, 5).join(', ')}` : '',
      weakTopics.length > 0 ? `Needs Help: ${weakTopics.map((t) => t.chapterTitle).slice(0, 5).join(', ')}` : '',
      `Open Mistakes: ${openMistakes.length}, Evaluated Exams: ${evaluatedExams.length}, LABVERSE Practicals Done: ${labSummary.completed}`,
    ]
      .filter(Boolean)
      .join('\n');
  }, [profile.board, profile.classLevel, state.preferredStyle, state.academicGoal, strongTopics, weakTopics, openMistakes.length, evaluatedExams.length, labSummary.completed]);

  const handleAskCoach = async () => {
    if (!coachQ.trim()) {
      setCoachError('Ask a question or paste a confusing concept.');
      return;
    }
    setCoachLoading(true);
    setCoachError(null);
    try {
      const res = await fetch('/api/intelligence/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: coachQ.trim(),
          mode: coachMode,
          profileContext: profileContextString,
          language: profile.preferredLanguage || 'English',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
      setCoachReply(data.reply);
    } catch (err) {
      setCoachError(err instanceof Error ? err.message : 'Unable to reach AI Teacher.');
    } finally {
      setCoachLoading(false);
    }
  };

  const handleGeneratePath = async (topicOverride?: string, subjectOverride?: string) => {
    const t = (topicOverride ?? pathTopic).trim();
    const s = (subjectOverride ?? pathSubject).trim() || 'Science';
    if (!t) {
      setPathError('Enter or select a topic to build an 8-step learning path.');
      return;
    }
    setPathLoading(true);
    setPathError(null);
    try {
      const res = await fetch('/api/intelligence/learning-path', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: t,
          subject: s,
          board: profile.board,
          classLevel: profile.classLevel,
          language: profile.preferredLanguage || 'English',
          profileContext: profileContextString,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
      const plan: LearningPathPlan = {
        topic: t,
        subject: s,
        summary: data.path.summary || '',
        prerequisites: Array.isArray(data.path.prerequisites) ? data.path.prerequisites : [],
        steps: Array.isArray(data.path.steps) ? data.path.steps : [],
        nextUnlockTopic: data.path.nextUnlockTopic || '',
        cautionNote: data.path.cautionNote || '',
        doneStepOrders: [],
      };
      setState((prev) => ({ ...prev, savedPaths: [plan, ...prev.savedPaths].slice(0, 10) }));
      setPathTopic('');
      setActiveTab('path');
      flash(`Created personalised 8-step path for "${t}".`);
    } catch (err) {
      setPathError(err instanceof Error ? err.message : 'Failed to build learning path.');
    } finally {
      setPathLoading(false);
    }
  };

  const togglePathStep = (pathIdx: number, stepOrder: number) => {
    setState((prev) => ({
      ...prev,
      savedPaths: prev.savedPaths.map((pl, i) => {
        if (i !== pathIdx) return pl;
        const done = pl.doneStepOrders.includes(stepOrder);
        return {
          ...pl,
          doneStepOrders: done
            ? pl.doneStepOrders.filter((x) => x !== stepOrder)
            : [...pl.doneStepOrders, stepOrder],
        };
      }),
    }));
  };

  const scheduleRevision = (itemId: string, days: number, label: string) => {
    setState((prev) => ({
      ...prev,
      dueDates: { ...prev.dueDates, [itemId]: addDaysIso(days) },
    }));
    flash(`Scheduled "${label}" for review in ${days} day(s).`);
  };

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        meta={`${profile.board} · Class ${profile.classLevel} · Personalised AI Profile`}
        title="AI Personal Learning Intelligence"
        description="Your individual learning profile, adaptive hint-first AI teacher, 8-step personalised remediation paths, spaced-repetition revision engine, and multi-source performance analytics linked directly to LABVERSE and your exams."
        actions={
          <button
            type="button"
            onClick={() => onNavigate('labverse')}
            className="min-h-[38px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Microscope className="w-3.5 h-3.5 text-indigo-500" /> Open LABVERSE
          </button>
        }
      />

      {toast && (
        <div role="status" className="rounded-xl border border-emerald-300/60 dark:border-emerald-700/60 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricTile label="Chapters Completed" value={strongTopics.length} helper={`${weakTopics.length} flagged weak`} icon={Target} onClick={() => setActiveTab('performance')} />
        <MetricTile label="LABVERSE Practicals" value={labSummary.completed} helper={`${labSummary.exams} practical exam(s)`} icon={FlaskConical} onClick={() => onNavigate('labverse')} />
        <MetricTile label="Open Mistakes" value={openMistakes.length} helper={`${notes.length} saved notes`} icon={AlertCircle} onClick={() => setActiveTab('revision')} />
        <MetricTile label="Exam Average" value={avgExamScore !== null ? `${avgExamScore}%` : '—'} helper={evaluatedExams.length < 3 ? `${evaluatedExams.length} test(s) — take more for trend` : `${evaluatedExams.length} tests analysed`} icon={TrendingUp} onClick={() => setActiveTab('performance')} />
      </div>

      <WorkspaceTabs<IntelTab>
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel="AI Learning Intelligence tabs"
        tabs={[
          { id: 'profile', label: 'AI Profile & Teacher', icon: Brain },
          { id: 'path', label: 'Learning Path', icon: Sparkles, count: state.savedPaths.length || undefined },
          { id: 'revision', label: 'Spaced Revision', icon: RefreshCw, count: revisionQueue.length || undefined },
          { id: 'performance', label: 'Performance Intel', icon: TrendingUp },
        ]}
      />

      {/* ==================== TAB 1: PROFILE & ADAPTIVE TEACHER ==================== */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <SurfaceCard className="space-y-4">
            <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
              Your Learning Preferences & Academic Goals
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Academic Goal</span>
                <input
                  type="text"
                  value={state.academicGoal}
                  onChange={(e) => setState((prev) => ({ ...prev, academicGoal: e.target.value }))}
                  placeholder="e.g., Master Electricity & achieve strong conceptual clarity"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Preferred Teaching Style</span>
                <select
                  value={state.preferredStyle}
                  onChange={(e) => setState((prev) => ({ ...prev, preferredStyle: e.target.value as RevisionState['preferredStyle'] }))}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <option>Step-by-Step Examples</option>
                  <option>Visual & Diagrams</option>
                  <option>Hands-On Labs</option>
                  <option>Practice & Tests</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs">
              <div>
                <p className="font-semibold text-emerald-700 dark:text-emerald-300 mb-1">Strong / Completed Topics ({strongTopics.length})</p>
                {strongTopics.length > 0 ? (
                  <p className="text-slate-600 dark:text-slate-300">{strongTopics.map((t) => t.chapterTitle).join(' · ')}</p>
                ) : (
                  <p className="text-slate-500">Complete chapters or quizzes to surface strengths.</p>
                )}
              </div>
              <div>
                <p className="font-semibold text-amber-700 dark:text-amber-300 mb-1">Focus Topics ({weakTopics.length})</p>
                {weakTopics.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {weakTopics.map((w) => (
                      <button
                        key={w.chapterId}
                        type="button"
                        onClick={() => handleGeneratePath(w.chapterTitle, w.subject)}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/12 text-amber-800 dark:text-amber-200 hover:underline cursor-pointer"
                      >
                        Build Path: {w.chapterTitle}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500">No weak chapters flagged yet — try any topic in Learning Path.</p>
                )}
              </div>
            </div>
          </SurfaceCard>

          {/* Adaptive Teacher with Hint-First / Simple / Misconception / Diagram */}
          <SurfaceCard className="space-y-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-indigo-500" />
              <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                Adaptive AI Teacher (Uses Your Profile)
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'hint_first', label: 'Hint Before Answer' },
                  { id: 'simple', label: 'Simpler Language' },
                  { id: 'misconception', label: 'Find Misconception' },
                  { id: 'diagram', label: 'Visual Diagram' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setCoachMode(m.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    coachMode === m.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={coachQ}
                onChange={(e) => setCoachQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAskCoach();
                }}
                placeholder="Ask any tricky concept (e.g., Why does current stay same in series circuits?)..."
                className="flex-1 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleAskCoach}
                disabled={coachLoading}
                className="min-h-[40px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-4 h-4" /> Ask
              </button>
            </div>
            {coachLoading && <p className="text-xs text-slate-500">Adapting explanation to your profile...</p>}
            {coachError && <p className="text-xs text-rose-600 dark:text-rose-400">{coachError}</p>}
            {coachReply && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed font-mono sm:font-sans">
                {coachReply}
              </div>
            )}
          </SurfaceCard>
        </div>
      )}

      {/* ==================== TAB 2: INTELLIGENT LEARNING PATH ==================== */}
      {activeTab === 'path' && (
        <div className="space-y-5">
          <SurfaceCard className="space-y-3">
            <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
              Build an 8-Step Personalised Learning Path
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Struggling with a chapter (e.g., Electricity, Quadratic Equations, Organic Chemistry)? Generate a step-by-step path from missing fundamentals → interactive demo → textbook activity → practice → mastery unlock.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs sm:text-sm">
              <input
                type="text"
                value={pathSubject}
                onChange={(e) => setPathSubject(e.target.value)}
                placeholder="Subject"
                className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={pathTopic}
                onChange={(e) => setPathTopic(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleGeneratePath();
                }}
                placeholder="Topic (e.g., Electricity & Ohm's Law)"
                className="sm:col-span-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => handleGeneratePath()}
                disabled={pathLoading}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {pathLoading ? 'Planning...' : 'Generate Path'}
              </button>
            </div>
            {pathError && <p className="text-xs text-rose-600 dark:text-rose-400">{pathError}</p>}
          </SurfaceCard>

          {state.savedPaths.length === 0 ? (
            <EmptyState
              title="No personalised paths yet"
              description="Enter a topic above (like Electricity, Trigonometry, or Cell Division) to generate your step-by-step mastery path."
              icon={Sparkles}
            />
          ) : (
            <div className="space-y-4">
              {state.savedPaths.map((plan, pIdx) => (
                <SurfaceCard key={`${plan.topic}_${pIdx}`} className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">{plan.subject}</p>
                      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">{plan.topic}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{plan.summary}</p>
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-slate-500">
                      {plan.doneStepOrders.length}/{plan.steps.length} done
                    </span>
                  </div>
                  {plan.prerequisites.length > 0 && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <strong>Fundamentals first:</strong> {plan.prerequisites.join(' · ')}
                    </p>
                  )}
                  <div className="space-y-2">
                    {plan.steps.map((st) => {
                      const done = plan.doneStepOrders.includes(st.order);
                      return (
                        <div key={st.order} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <label className="flex items-start gap-2.5 flex-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={done}
                              onChange={() => togglePathStep(pIdx, st.order)}
                              className="mt-1"
                            />
                            <div className="space-y-0.5 text-xs">
                              <p className={`font-semibold text-sm ${done ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                                {st.order}. [{st.phase}] {st.title}
                              </p>
                              <p className="text-slate-600 dark:text-slate-300">{st.detail}</p>
                              <p className="text-[11px] text-slate-500">~{st.estimatedMins || 10} min</p>
                            </div>
                          </label>
                          <button
                            type="button"
                            onClick={() => onNavigate(mapStudioToSection(st.targetStudio))}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-indigo-600 dark:text-indigo-300 inline-flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            Launch <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  {plan.nextUnlockTopic && (
                    <p className="text-xs text-emerald-700 dark:text-emerald-300">
                      <strong>Next Unlock:</strong> {plan.nextUnlockTopic}
                    </p>
                  )}
                </SurfaceCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: SPACED REVISION ENGINE ==================== */}
      {activeTab === 'revision' && (
        <section className="space-y-4">
          <SectionHeading
            title="Spaced-Repetition Revision Queue"
            subtitle="Automatically pulls weak chapters, open mistakes, and LABVERSE activities flagged Needs Revision."
          />
          {revisionQueue.length === 0 ? (
            <EmptyState
              title="Revision queue is clear"
              description="Flag chapters for revision, record mistakes from exams, or flag practicals inside LABVERSE to schedule spaced repetition here."
              icon={Calendar}
            />
          ) : (
            <div className="space-y-2.5">
              {revisionQueue.map((item) => {
                const due = state.dueDates[item.id];
                return (
                  <SurfaceCard key={item.id} padded="sm" className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-0.5 text-xs">
                      <p className="text-slate-500 dark:text-slate-400">
                        {item.subject} · {item.source}
                        {due ? ` · Next review: ${new Date(due).toLocaleDateString()}` : ''}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0 text-xs">
                      <button type="button" onClick={() => scheduleRevision(item.id, 1, item.title)} className="px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 cursor-pointer">Again (1d)</button>
                      <button type="button" onClick={() => scheduleRevision(item.id, 3, item.title)} className="px-2.5 py-1 rounded-lg border border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300 cursor-pointer">Good (3d)</button>
                      <button type="button" onClick={() => scheduleRevision(item.id, 14, item.title)} className="px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 cursor-pointer">Mastered (14d)</button>
                      <button type="button" onClick={() => onNavigate(item.target)} className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-semibold cursor-pointer">Open</button>
                    </div>
                  </SurfaceCard>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ==================== TAB 4: AI PERFORMANCE INTELLIGENCE ==================== */}
      {activeTab === 'performance' && (
        <div className="space-y-5">
          <SurfaceCard padded="sm" className="border-indigo-300/40 dark:border-indigo-700/40 bg-indigo-50/60 dark:bg-indigo-950/20 text-xs sm:text-sm text-indigo-900 dark:text-indigo-100">
            <strong>Fair Assessment Principle:</strong> Study Sphere never judges your ability from a single test. Insights combine chapter understanding, repeated exam evaluations, mistake recovery, and LABVERSE hands-on practicals.
          </SurfaceCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {subjectStats.length === 0 ? (
              <EmptyState
                title="No subject analytics recorded yet"
                description="Start tracking chapters in Syllabus or complete an exam to see multi-source subject mastery here."
                icon={TrendingUp}
              />
            ) : (
              subjectStats.map((st) => {
                const pct = st.totalChapters > 0 ? Math.round((st.chaptersDone / st.totalChapters) * 100) : 0;
                return (
                  <SurfaceCard key={st.subject} padded="sm" className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{st.subject}</h3>
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        {st.chaptersDone}/{st.totalChapters || '?'} chapters
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-indigo-600 dark:bg-indigo-400 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>Understanding avg: {st.avgScore !== null ? `${st.avgScore}%` : 'Insufficient data'}</span>
                      <span>Open mistakes: {st.mistakes}</span>
                    </div>
                  </SurfaceCard>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
