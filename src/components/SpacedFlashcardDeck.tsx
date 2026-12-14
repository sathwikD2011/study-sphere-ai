import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Flame,
  Layers,
  Loader2,
  RotateCcw,
  Save,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { FORMULA_LIBRARY } from '../data/verifiedSyllabi';
import { postAiJson } from '../lib/aiClient';
import { getLocalDateStr } from '../lib/studyReminders';
import { FormattedStudyText } from './FormattedStudyText';
import type { StudyNote, SubjectSyllabus, UserProfile } from '../types/studySphere';

interface FlashcardItem {
  id: string;
  subject: string;
  topic: string;
  front: string;
  back: string;
  memoryHook?: string;
  difficulty?: string;
  sourceLabel: string;
  isAi?: boolean;
}

interface CardScheduleState {
  box: 1 | 2 | 3;
  nextDueDate: string;
  reviews: number;
}

interface SpacedFlashcardDeckProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  onSaveToNotes?: (note: StudyNote) => Promise<void>;
  onClaimDeckXp?: (claimKey: string) => Promise<void>;
}

function addDays(baseIso: string, days: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, (d || 1) + days));
  return dt.toISOString().slice(0, 10);
}

export const SpacedFlashcardDeck: React.FC<SpacedFlashcardDeckProps> = ({
  profile,
  syllabi,
  onSaveToNotes,
  onClaimDeckXp,
}) => {
  const storageKey = `ss_spaced_flashcards_v1_${profile.uid}`;
  const aiDeckStorageKey = `ss_ai_flashcards_v1_${profile.uid}`;
  const today = getLocalDateStr();

  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [flipped, setFlipped] = useState(false);
  const [dueOnly, setDueOnly] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [aiTopicInput, setAiTopicInput] = useState('');
  const [aiGenSubject, setAiGenSubject] = useState(profile.subjects[0] || 'Science');
  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [aiCards, setAiCards] = useState<FlashcardItem[]>(() => {
    try {
      const raw = localStorage.getItem(aiDeckStorageKey);
      return raw ? (JSON.parse(raw) as FlashcardItem[]) : [];
    } catch {
      return [];
    }
  });

  const [scheduleMap, setScheduleMap] = useState<Record<string, CardScheduleState>>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as Record<string, CardScheduleState>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(scheduleMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [scheduleMap, storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(aiDeckStorageKey, JSON.stringify(aiCards.slice(0, 40)));
    } catch {
      // Ignore storage quota errors
    }
  }, [aiCards, aiDeckStorageKey]);

  const allCards = useMemo<FlashcardItem[]>(() => {
    const allowedSubjects = new Set(profile.subjects.map((s) => s.toLowerCase()));
    const cards: FlashcardItem[] = [...aiCards];
    const seenIds = new Set<string>(aiCards.map((c) => c.id));

    // 1. Verified Formula Library filtered to relevant subjects (or core Mathematics/Science)
    FORMULA_LIBRARY.forEach((f, idx) => {
      const matchSubj = profile.subjects.find(
        (ps) =>
          ps.toLowerCase() === f.subject.toLowerCase() ||
          ps.toLowerCase().includes(f.subject.toLowerCase()) ||
          (f.subject.toLowerCase() === 'physics' && ps.toLowerCase().includes('science')) ||
          (f.subject.toLowerCase() === 'chemistry' && ps.toLowerCase().includes('science'))
      );
      if (!matchSubj && allowedSubjects.size > 0) return;
      const id = `formula_${f.subject}_${idx}`;
      if (seenIds.has(id)) return;
      seenIds.add(id);
      cards.push({
        id,
        subject: matchSubj || f.subject,
        topic: f.topic,
        front: `${f.topic}\nWhat is the exact formula / principle?`,
        back: `${f.formula}\n\nMeaning: ${f.meaning}`,
        sourceLabel: 'Formula Vault',
      });
    });

    // 2. Syllabus chapter concepts from the student's active board
    syllabi.forEach((syl) => {
      syl.units.forEach((u) => {
        u.chapters.slice(0, 8).forEach((ch) => {
          const concepts = ch.topics.flatMap((t) => t.concepts).filter(Boolean).slice(0, 4);
          if (concepts.length === 0) return;
          const id = `syl_${syl.subject}_${ch.id}`;
          if (seenIds.has(id)) return;
          seenIds.add(id);
          cards.push({
            id,
            subject: syl.subject,
            topic: ch.title,
            front: `${ch.title}\nRecall the core board concepts and definitions in this chapter.`,
            back: concepts.map((c, i) => `${i + 1}. ${c}`).join('\n'),
            sourceLabel: `${profile.board} Ch.`,
          });
        });
      });
    });

    return cards;
  }, [aiCards, profile.board, profile.subjects, syllabi]);

  const subjectFiltered = useMemo(() => {
    const base =
      selectedSubject === 'All'
        ? allCards
        : selectedSubject === 'AI Generated'
          ? allCards.filter((c) => c.isAi)
          : allCards.filter((c) => c.subject.toLowerCase() === selectedSubject.toLowerCase());

    const list = dueOnly
      ? (() => {
          const due = base.filter((c) => {
            const st = scheduleMap[c.id];
            return !st || st.nextDueDate <= today;
          });
          return due.length > 0 ? due : base;
        })()
      : [...base];

    if (shuffleSeed > 0 && list.length > 1) {
      return [...list].sort((a, b) => {
        const ha = ((a.id.charCodeAt(0) + shuffleSeed * 31) % 97) - ((b.id.charCodeAt(0) + shuffleSeed * 17) % 97);
        return ha;
      });
    }
    return list;
  }, [allCards, dueOnly, scheduleMap, selectedSubject, shuffleSeed, today]);

  const safeIdx = subjectFiltered.length > 0 ? cursor % subjectFiltered.length : 0;
  const activeCard = subjectFiltered[safeIdx];

  const stats = useMemo(() => {
    let mastered = 0;
    let dueCount = 0;
    allCards.forEach((c) => {
      const st = scheduleMap[c.id];
      if (!st || st.nextDueDate <= today) dueCount += 1;
      if (st?.box === 3) mastered += 1;
    });
    return {
      total: allCards.length,
      mastered,
      dueCount,
    };
  }, [allCards, scheduleMap, today]);

  const handleGenerateAiDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    const topic = aiTopicInput.trim() || `${aiGenSubject} Key Concepts`;
    setGeneratingAi(true);
    setAiError(null);
    setSavedNotice(null);
    try {
      const data = await postAiJson<{
        deckTitle?: string;
        cards: Array<{
          id: string;
          subject: string;
          topic: string;
          front: string;
          back: string;
          memoryHook?: string;
          difficulty?: string;
          sourceLabel?: string;
        }>;
      }>('/api/ai/flashcards', {
        subject: aiGenSubject,
        topic,
        classLevel: profile.classLevel,
        board: profile.board,
        language: profile.preferredLanguage,
        count: 8,
      });

      const incoming: FlashcardItem[] = (data.cards || []).map((c, idx) => ({
        id: c.id || `aifc_${Date.now()}_${idx}`,
        subject: aiGenSubject,
        topic,
        front: c.front,
        back: c.back,
        memoryHook: c.memoryHook,
        difficulty: c.difficulty,
        sourceLabel: 'AI Deck',
        isAi: true,
      }));

      if (incoming.length > 0) {
        setAiCards((prev) => [...incoming, ...prev].slice(0, 40));
        setSelectedSubject('AI Generated');
        setCursor(0);
        setFlipped(false);
        setAiTopicInput('');
        setSavedNotice(`Created ${incoming.length} AI flashcards for "${topic}"!`);
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate AI flashcards right now.');
    } finally {
      setGeneratingAi(false);
    }
  };

  const rateCard = useCallback(
    (rating: 'again' | 'hard' | 'easy') => {
      if (!activeCard) return;
      const prev = scheduleMap[activeCard.id];
      const nextBox: 1 | 2 | 3 =
        rating === 'again' ? 1 : rating === 'hard' ? 2 : prev?.box === 2 || prev?.box === 3 ? 3 : 2;
      const daysWait = rating === 'again' ? 0 : rating === 'hard' ? 1 : nextBox === 3 ? 5 : 2;
      const nextDueDate = addDays(today, daysWait);
      const totalReviewsAfter = Object.values(scheduleMap).reduce((s, r) => s + r.reviews, 0) + 1;

      setScheduleMap((curr) => ({
        ...curr,
        [activeCard.id]: {
          box: nextBox,
          nextDueDate,
          reviews: (prev?.reviews || 0) + 1,
        },
      }));

      if (totalReviewsAfter % 5 === 0 && onClaimDeckXp) {
        void onClaimDeckXp(`flashcard_${today}_${Math.floor(totalReviewsAfter / 5)}`);
      }

      setFlipped(false);
      setSavedNotice(null);
      setCursor((c) => c + 1);
    },
    [activeCard, onClaimDeckXp, scheduleMap, today]
  );

  const handleSaveCardToNotes = async () => {
    if (!activeCard || !onSaveToNotes) return;
    await onSaveToNotes({
      id: `flash_${activeCard.id}_${Date.now()}`,
      uid: profile.uid,
      title: `${activeCard.topic} — Flashcard Note`,
      subject: activeCard.subject,
      type: 'flashcard',
      content: `${activeCard.front}\n\nAnswer:\n${activeCard.back}${
        activeCard.memoryHook ? `\n\nMemory Trick: ${activeCard.memoryHook}` : ''
      }`,
      updatedAt: new Date().toISOString(),
    });
    setSavedNotice('Saved card to My Notes.');
  };

  if (allCards.length === 0) return null;

  const activeSchedule = activeCard ? scheduleMap[activeCard.id] : undefined;

  return (
    <section className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            <Layers className="w-4 h-4" />
            Spaced-Repetition Active Recall
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
            AI &amp; Board Formula Flashcard Studio
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Generate instant AI flashcards on any topic or drill board formulas. Rate recall so due cards return automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
          <span className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-200">
            Due Today: {stats.dueCount}
          </span>
          <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Mastered: {stats.mastered}/{stats.total}
          </span>
        </div>
      </div>

      {/* Instant AI Flashcard Deck Generator */}
      <form
        onSubmit={handleGenerateAiDeck}
        className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
      >
        <select
          aria-label="Subject for AI flashcards"
          value={aiGenSubject}
          onChange={(e) => setAiGenSubject(e.target.value)}
          className="sm:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
        >
          {profile.subjects.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input
          type="text"
          value={aiTopicInput}
          onChange={(e) => setAiTopicInput(e.target.value)}
          placeholder="Type any topic for 8 instant AI flashcards (e.g. Quadratic Formula, Photosynthesis)..."
          className="sm:col-span-6 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
        />
        <button
          type="submit"
          disabled={generatingAi}
          className="sm:col-span-3 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg ss-btn-primary px-3.5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
        >
          {generatingAi ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          {generatingAi ? 'Generating...' : 'Generate 8 AI Cards'}
        </button>
      </form>

      {aiError && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
          {aiError}
        </div>
      )}

      {/* Filters & Shuffle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', ...(aiCards.length > 0 ? ['AI Generated'] : []), ...profile.subjects].map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => {
                setSelectedSubject(sub);
                setCursor(0);
                setFlipped(false);
              }}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                selectedSubject === sub
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {sub}
              {sub === 'AI Generated' ? ` (${aiCards.length})` : ''}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShuffleSeed((s) => s + 1);
              setCursor(0);
              setFlipped(false);
            }}
            className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Shuffle
          </button>
          {aiCards.length > 0 && selectedSubject === 'AI Generated' && (
            <button
              type="button"
              onClick={() => {
                setAiCards([]);
                setSelectedSubject('All');
                setCursor(0);
              }}
              className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-rose-400/40 px-2.5 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/10 cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear AI
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setDueOnly((d) => !d);
              setCursor(0);
              setFlipped(false);
            }}
            className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              dueOnly
                ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200'
                : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            {dueOnly ? 'Showing Due Cards' : 'Show Due Only'}
          </button>
        </div>
      </div>

      {/* Flip Card Stage */}
      {activeCard && (
        <div className="space-y-4">
          <div
            role="button"
            tabIndex={0}
            aria-label={flipped ? 'Show question prompt' : 'Flip card to reveal answer'}
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
            className={`rounded-2xl border p-6 sm:p-8 min-h-[220px] flex flex-col justify-between cursor-pointer transition-all select-none ${
              flipped
                ? 'border-emerald-500/50 bg-emerald-500/10'
                : 'border-indigo-500/35 ss-glass-subtle hover:border-indigo-500/70'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-indigo-600 dark:text-indigo-300 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                {activeCard.subject} · {activeCard.sourceLabel}
                {activeCard.difficulty ? ` · ${activeCard.difficulty}` : ''}
              </span>
              <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                Card {safeIdx + 1} / {subjectFiltered.length}
                {activeSchedule
                  ? ` · Box ${activeSchedule.box}`
                  : ' · New'}
              </span>
            </div>

            <div className="py-4 text-center max-w-2xl mx-auto space-y-2">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
                {flipped ? 'Model Answer & Key Facts' : 'Active Recall Prompt (Tap to Flip)'}
              </div>
              <div className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                <FormattedStudyText content={flipped ? activeCard.back : activeCard.front} />
              </div>
              {flipped && activeCard.memoryHook && (
                <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300 pt-1">
                  Memory Hook: {activeCard.memoryHook}
                </div>
              )}
            </div>

            <div className="flex items-center justify-center text-[11px] font-medium text-slate-500 dark:text-slate-400 gap-1.5">
              <RotateCcw className="w-3.5 h-3.5" />
              {flipped ? 'Tap card to flip back' : 'Press Space or tap card to reveal answer'}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid grid-cols-3 gap-2 flex-1 min-w-[260px]">
              <button
                type="button"
                onClick={() => rateCard('again')}
                className="min-h-[44px] rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-200 cursor-pointer"
              >
                Needs Practice
              </button>
              <button
                type="button"
                onClick={() => rateCard('hard')}
                className="min-h-[44px] rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-200 cursor-pointer"
              >
                Hard (1d)
              </button>
              <button
                type="button"
                onClick={() => rateCard('easy')}
                className="min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-xs font-semibold text-white cursor-pointer flex items-center justify-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Got It!
              </button>
            </div>

            {onSaveToNotes && (
              <button
                type="button"
                onClick={() => void handleSaveCardToNotes()}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                Save to Notes
              </button>
            )}
          </div>

          {savedNotice && (
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {savedNotice}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
