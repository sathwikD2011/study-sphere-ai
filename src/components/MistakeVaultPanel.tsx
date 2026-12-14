import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wrench,
  XCircle,
} from 'lucide-react';
import { postAiJson } from '../lib/aiClient';
import { playClickSound, playCorrectSound, playVictorySound, playWrongSound } from '../lib/gameAudio';
import { classifyMistakeCategory, MISTAKE_CATEGORY_LABELS } from '../lib/mistakeVaultService';
import type { MistakeErrorCategory, MistakeVaultItem, UserProfile } from '../types/studySphere';
import { FormattedStudyText } from './FormattedStudyText';

interface MistakeRepairPayload {
  whyMistakeHappened: string;
  rootRule: string;
  workedParallelExample: string;
  repairCheckQuestion: {
    prompt: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  };
}

interface MistakeVaultPanelProps {
  profile: UserProfile;
  mistakes: MistakeVaultItem[];
  onSaveMistake: (item: MistakeVaultItem, isNew: boolean) => Promise<void>;
  onDeleteMistake: (id: string) => Promise<void>;
  onAwardRetestXp?: (claimKey: string, xpAmount: number, subjectName?: string) => Promise<void>;
}

export const MistakeVaultPanel: React.FC<MistakeVaultPanelProps> = ({
  profile,
  mistakes,
  onSaveMistake,
  onDeleteMistake,
  onAwardRetestXp,
}) => {
  const [filterSubject, setFilterSubject] = useState<string>('ALL');
  const [filterCategory, setFilterCategory] = useState<'ALL' | MistakeErrorCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<'active' | 'cleared' | 'all'>('active');

  // Interactive Retest state
  const [retestQueue, setRetestQueue] = useState<MistakeVaultItem[]>([]);
  const [retestIndex, setRetestIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState('');
  const [typedRecall, setTypedRecall] = useState('');
  const [checkedState, setCheckedState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [clearedInRun, setClearedInRun] = useState(0);
  const [retestDone, setRetestDone] = useState(false);

  // AI Targeted Repair Drill state
  const [repairItem, setRepairItem] = useState<MistakeVaultItem | null>(null);
  const [repairLoading, setRepairLoading] = useState(false);
  const [repairError, setRepairError] = useState<string | null>(null);
  const [repairData, setRepairData] = useState<MistakeRepairPayload | null>(null);
  const [repairChoice, setRepairChoice] = useState('');
  const [repairChecked, setRepairChecked] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const getCategory = (item: MistakeVaultItem): MistakeErrorCategory =>
    item.errorCategory ||
    classifyMistakeCategory({
      subject: item.subject,
      questionPrompt: item.questionPrompt,
      studentAnswer: item.studentAnswer,
      correctAnswer: item.correctAnswer,
      explanation: item.explanation,
    });

  const activeCount = useMemo(() => mistakes.filter((m) => m.status === 'active').length, [mistakes]);
  const clearedCount = useMemo(() => mistakes.filter((m) => m.status === 'cleared').length, [mistakes]);

  const subjectOptions = useMemo(
    () => Array.from(new Set(mistakes.map((m) => m.subject))).sort(),
    [mistakes]
  );

  const visibleMistakes = useMemo(
    () =>
      mistakes
        .filter((m) => (statusFilter === 'all' ? true : m.status === statusFilter))
        .filter((m) => (filterSubject === 'ALL' ? true : m.subject === filterSubject))
        .filter((m) => (filterCategory === 'ALL' ? true : getCategory(m) === filterCategory))
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs),
    [mistakes, statusFilter, filterSubject, filterCategory]
  );

  const startRepairDrill = async (item: MistakeVaultItem) => {
    playClickSound();
    const cat = getCategory(item);
    setRepairItem(item);
    setRepairData(null);
    setRepairError(null);
    setRepairChoice('');
    setRepairChecked('idle');
    setRepairLoading(true);
    try {
      const result = await postAiJson<MistakeRepairPayload>('/api/ecosystem/mistake-repair', {
        board: profile.board,
        classLevel: profile.classLevel,
        language: profile.preferredLanguage,
        subject: item.subject,
        chapter: item.chapter,
        errorCategory: cat,
        questionPrompt: item.questionPrompt,
        studentAnswer: item.studentAnswer,
        correctAnswer: item.correctAnswer,
      });
      setRepairData(result);
    } catch (err) {
      setRepairError(err instanceof Error ? err.message : 'Unable to generate repair drill right now.');
    } finally {
      setRepairLoading(false);
    }
  };

  const handleCheckRepairMcq = async () => {
    if (!repairItem || !repairData?.repairCheckQuestion || !repairChoice) return;
    const chosen = repairChoice.trim().toLowerCase();
    const expected = repairData.repairCheckQuestion.correctAnswer.trim().toLowerCase();
    const isRight = chosen === expected || (chosen.length > 2 && expected.includes(chosen));
    if (isRight) {
      playCorrectSound();
      setRepairChecked('correct');
      await onSaveMistake(
        {
          ...repairItem,
          errorCategory: getCategory(repairItem),
          clearedCount: (repairItem.clearedCount || 0) + 1,
          status: 'cleared',
          updatedAtMs: Date.now(),
        },
        false
      );
      if (onAwardRetestXp) {
        await onAwardRetestXp(
          `mistake_repair_${profile.uid}_${repairItem.id}_${Date.now()}`,
          10,
          repairItem.subject
        );
      }
    } else {
      playWrongSound();
      setRepairChecked('wrong');
    }
  };

  const startRetest = (items: MistakeVaultItem[]) => {
    const target = items.filter((m) => m.status === 'active').slice(0, 12);
    const pool = target.length > 0 ? target : items.slice(0, 12);
    if (pool.length === 0) return;
    playClickSound();
    setRetestQueue(pool);
    setRetestIndex(0);
    setSelectedChoice('');
    setTypedRecall('');
    setCheckedState('idle');
    setClearedInRun(0);
    setRetestDone(false);
  };

  const currentItem = retestQueue[retestIndex] || null;

  const handleVerifyAnswer = async (selfMarkedRight?: boolean) => {
    if (!currentItem) return;
    const hasOptions = Array.isArray(currentItem.options) && currentItem.options.length >= 2;
    let isRight = Boolean(selfMarkedRight);

    if (hasOptions) {
      const normalizedChosen = selectedChoice.trim().toLowerCase();
      const normalizedExpected = currentItem.correctAnswer.trim().toLowerCase();
      isRight =
        normalizedChosen === normalizedExpected ||
        normalizedExpected.includes(normalizedChosen) && normalizedChosen.length > 2;
    } else if (selfMarkedRight === undefined) {
      setCheckedState('wrong');
      return;
    }

    if (isRight) {
      playCorrectSound();
      setCheckedState('correct');
      setClearedInRun((c) => c + 1);
      const updated: MistakeVaultItem = {
        ...currentItem,
        errorCategory: getCategory(currentItem),
        clearedCount: (currentItem.clearedCount || 0) + 1,
        status: 'cleared',
        updatedAtMs: Date.now(),
      };
      await onSaveMistake(updated, false);
    } else {
      playWrongSound();
      setCheckedState('wrong');
      const updated: MistakeVaultItem = {
        ...currentItem,
        errorCategory: getCategory(currentItem),
        mistakeCount: (currentItem.mistakeCount || 1) + 1,
        status: 'active',
        updatedAtMs: Date.now(),
      };
      await onSaveMistake(updated, false);
    }
  };

  const handleNextRetest = async () => {
    playClickSound();
    if (retestIndex + 1 >= retestQueue.length) {
      setRetestDone(true);
      playVictorySound();
      if (clearedInRun > 0 && onAwardRetestXp) {
        await onAwardRetestXp(
          `mistake_retest_${profile.uid}_${Date.now()}`,
          Math.min(40, clearedInRun * 8),
          retestQueue[0]?.subject
        );
      }
      return;
    }
    setRetestIndex((i) => i + 1);
    setSelectedChoice('');
    setTypedRecall('');
    setCheckedState('idle');
  };

  return (
    <section className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-500" />
            Mistake Bank &amp; Auto-Retest Vault
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Every wrong answer is classified by error type and backed by AI Targeted Repair drills until mastery hits 100%.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            {activeCount} to fix · {clearedCount} cleared
          </span>
          {visibleMistakes.length > 0 && retestQueue.length === 0 && (
            <button
              type="button"
              onClick={() => startRetest(visibleMistakes)}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Start Auto-Retest ({Math.min(12, visibleMistakes.filter((m) => m.status === 'active').length || visibleMistakes.length)})
            </button>
          )}
        </div>
      </div>

      {/* AI Targeted Repair Drill Drawer */}
      {repairItem && (
        <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/5 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                AI Targeted Repair Drill · {repairItem.subject} · {MISTAKE_CATEGORY_LABELS[getCategory(repairItem)]}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-1">
                {repairItem.chapter}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRepairItem(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              Close Drill
            </button>
          </div>

          {repairLoading && (
            <div className="flex items-center gap-2 py-4 text-xs text-slate-600 dark:text-slate-300">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
              Diagnosing root cause and preparing a parallel check question...
            </div>
          )}

          {repairError && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200 flex items-center justify-between gap-3">
              <span>{repairError}</span>
              <button
                type="button"
                onClick={() => void startRepairDrill(repairItem)}
                className="rounded-lg bg-rose-600 hover:bg-rose-500 text-white px-3 py-1 font-semibold cursor-pointer shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {repairData && !repairLoading && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 p-3.5 space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-white">Why the Mistake Happened</div>
                  <div className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    <FormattedStudyText content={repairData.whyMistakeHappened} />
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 p-3.5 space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-white">Core Textbook Rule / Formula</div>
                  <div className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    <FormattedStudyText content={repairData.rootRule} />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 p-3.5 space-y-1">
                <div className="font-semibold text-slate-900 dark:text-white">Parallel Worked Example</div>
                <div className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  <FormattedStudyText content={repairData.workedParallelExample} />
                </div>
              </div>

              {repairData.repairCheckQuestion && (
                <div className="rounded-xl border border-indigo-500/30 bg-white/90 dark:bg-slate-950/80 p-4 space-y-3">
                  <div className="font-semibold text-indigo-700 dark:text-indigo-300">
                    Fresh Parallel Check (+10 XP &amp; Clear Mistake)
                  </div>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    <FormattedStudyText content={repairData.repairCheckQuestion.prompt} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(repairData.repairCheckQuestion.options || []).map((opt) => {
                      const picked = repairChoice === opt;
                      const isRightOpt =
                        opt.trim().toLowerCase() === repairData.repairCheckQuestion.correctAnswer.trim().toLowerCase();
                      let style = 'border-slate-300 dark:border-slate-700 hover:border-indigo-500';
                      if (repairChecked !== 'idle') {
                        if (isRightOpt) style = 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
                        else if (picked) style = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
                      } else if (picked) {
                        style = 'border-indigo-600 bg-indigo-500/15 text-indigo-800 dark:text-indigo-200';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={repairChecked !== 'idle'}
                          onClick={() => setRepairChoice(opt)}
                          className={`min-h-[40px] rounded-xl border px-3 py-2 text-left text-xs font-medium cursor-pointer ${style}`}
                        >
                          <FormattedStudyText inline content={opt} />
                        </button>
                      );
                    })}
                  </div>
                  {repairChecked === 'idle' ? (
                    <button
                      type="button"
                      disabled={!repairChoice}
                      onClick={() => void handleCheckRepairMcq()}
                      className="min-h-[36px] rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      Verify Repair Check
                    </button>
                  ) : (
                    <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed pt-1">
                      <span className="font-bold mr-1">
                        {repairChecked === 'correct' ? 'Mastered & Cleared (+10 XP)!' : 'Review Explanation:'}
                      </span>
                      <FormattedStudyText inline content={repairData.repairCheckQuestion.explanation} />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Interactive Auto-Retest Runner */}
      {retestQueue.length > 0 && (
        <div className="rounded-2xl border border-indigo-500/35 bg-indigo-500/5 p-5 space-y-4">
          {retestDone ? (
            <div className="text-center space-y-3 py-4">
              <Sparkles className="w-8 h-8 text-emerald-500 mx-auto" />
              <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Auto-Retest Complete!
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                You cleared <strong>{clearedInRun}</strong> out of {retestQueue.length} saved mistakes
                {clearedInRun > 0 ? ` (+${Math.min(40, clearedInRun * 8)} XP earned!)` : '.'}
              </p>
              <button
                type="button"
                onClick={() => setRetestQueue([])}
                className="min-h-[38px] rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Back to Mistake Bank
              </button>
            </div>
          ) : currentItem ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-indigo-600 dark:text-indigo-300">
                  Retest Question {retestIndex + 1} of {retestQueue.length} · {currentItem.subject} · {currentItem.chapter}
                </span>
                <button
                  type="button"
                  onClick={() => setRetestQueue([])}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  Exit Retest
                </button>
              </div>

              <div className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                <FormattedStudyText content={currentItem.questionPrompt} />
              </div>

              {Array.isArray(currentItem.options) && currentItem.options.length >= 2 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentItem.options.map((opt) => {
                    const isPicked = selectedChoice === opt;
                    const isCorrectOpt = opt.trim().toLowerCase() === currentItem.correctAnswer.trim().toLowerCase();
                    let style = 'border-slate-300 dark:border-slate-700 hover:border-indigo-500';
                    if (checkedState !== 'idle') {
                      if (isCorrectOpt) style = 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
                      else if (isPicked) style = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
                    } else if (isPicked) {
                      style = 'border-indigo-600 bg-indigo-500/15 text-indigo-800 dark:text-indigo-200';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={checkedState !== 'idle'}
                        onClick={() => setSelectedChoice(opt)}
                        className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${style}`}
                      >
                        <FormattedStudyText inline content={opt} />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  <textarea
                    rows={3}
                    value={typedRecall}
                    onChange={(e) => setTypedRecall(e.target.value)}
                    disabled={checkedState !== 'idle'}
                    placeholder="Write your corrected answer from memory before checking..."
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                  />
                </div>
              )}

              {checkedState === 'idle' ? (
                <div className="flex flex-wrap items-center gap-2">
                  {Array.isArray(currentItem.options) && currentItem.options.length >= 2 ? (
                    <button
                      type="button"
                      disabled={!selectedChoice}
                      onClick={() => void handleVerifyAnswer()}
                      className="min-h-[38px] rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      Check Answer
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleVerifyAnswer(true)}
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        I Got It Right Now (Clear Mistake)
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleVerifyAnswer(false)}
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        Show Correct Answer &amp; Keep Active
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div
                  className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
                    checkedState === 'correct'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                      : 'border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-100'
                  }`}
                >
                  <div className="font-bold flex items-center gap-1.5">
                    {checkedState === 'correct' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        Cleared! Moved out of active mistakes.
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-500" />
                        Correct Answer: <FormattedStudyText inline content={currentItem.correctAnswer} />
                      </>
                    )}
                  </div>
                  <div className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    <FormattedStudyText inline content={currentItem.explanation} />
                  </div>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => void handleNextRetest()}
                      className="min-h-[36px] rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      {retestIndex + 1 >= retestQueue.length ? 'Finish Retest' : 'Next Mistake →'}
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
          {(['active', 'cleared', 'all'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer whitespace-nowrap ${
                statusFilter === tab
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab === 'active' ? `To Fix (${activeCount})` : tab === 'cleared' ? `Cleared (${clearedCount})` : `All (${mistakes.length})`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter mistakes by error category"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as 'ALL' | MistakeErrorCategory)}
            className="min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium"
          >
            <option value="ALL">All Error Types</option>
            {(Object.keys(MISTAKE_CATEGORY_LABELS) as MistakeErrorCategory[]).map((cat) => (
              <option key={cat} value={cat}>{MISTAKE_CATEGORY_LABELS[cat]}</option>
            ))}
          </select>

          <select
            aria-label="Filter mistakes by subject"
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
            className="min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium"
          >
            <option value="ALL">All Subjects</option>
            {subjectOptions.map((sub) => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabulated Mistake List */}
      {visibleMistakes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
          {mistakes.length === 0
            ? 'Your Mistake Bank is currently empty! Any wrong answers from Daily Exams, Arena Quizzes, or Oral Vivas are saved here automatically for targeted re-practice.'
            : 'No mistakes match this filter — great work clearing your weak spots!'}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-3">Subject &amp; Classification</th>
                <th className="py-2.5 px-3">Question</th>
                <th className="py-2.5 px-3">Your Answer vs Correct Fix</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Source</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {visibleMistakes.map((item) => {
                const categoryLabel = MISTAKE_CATEGORY_LABELS[getCategory(item)];
                return (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 align-top">
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-semibold text-indigo-600 dark:text-indigo-300">{item.subject}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 max-w-[160px] truncate" title={item.chapter}>
                        {item.chapter}
                      </div>
                      <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
                        {categoryLabel} · {item.status === 'cleared' ? 'Cleared' : `Missed ${item.mistakeCount}x`}
                      </div>
                    </td>
                    <td className="py-3 px-3 max-w-[260px] text-slate-800 dark:text-slate-100">
                      <FormattedStudyText content={item.questionPrompt} />
                    </td>
                    <td className="py-3 px-3 max-w-[260px] space-y-1">
                      <div className="text-rose-600 dark:text-rose-400 flex items-start gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{item.studentAnswer}</span>
                      </div>
                      <div className="text-emerald-700 dark:text-emerald-300 font-medium">
                        Fix: <FormattedStudyText inline content={item.correctAnswer} />
                      </div>
                      {item.explanation && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          <FormattedStudyText inline content={item.explanation} />
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-slate-500 dark:text-slate-400 capitalize">
                      {item.source}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void startRepairDrill(item)}
                          title="AI Targeted Repair Drill"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                        >
                          <Wrench className="w-3 h-3" />
                          Repair
                        </button>
                        <button
                          type="button"
                          onClick={() => startRetest([item])}
                          className="rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                        >
                          Retest
                        </button>
                        {item.status === 'cleared' && (
                          <button
                            type="button"
                            onClick={() => void onSaveMistake({ ...item, status: 'active', updatedAtMs: Date.now() }, false)}
                            title="Reactivate for practice"
                            className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void onDeleteMistake(item.id)}
                          title="Remove from Mistake Bank"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
