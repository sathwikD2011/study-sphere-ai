import React, { useMemo, useState } from 'react';
import { CheckCircle2, Coins, KeyRound, LockOpen, Sparkles, XCircle } from 'lucide-react';
import {
  BOSS_ENCOUNTERS,
  SPORTS_KNOWLEDGE_POOL,
  buildDynamicSyllabusQuestions,
  type ArenaBattleQuestion,
} from '../data/arenaQuests';
import { playClickSound, playVaultUnlockSound, playVictorySound, playWrongSound } from '../lib/gameAudio';
import type { AchievementClaim, SubjectSyllabus } from '../types/studySphere';
import { FormattedStudyText } from './FormattedStudyText';

interface DailyMysteryChestProps {
  todayStr: string;
  syllabi: SubjectSyllabus[];
  claims: AchievementClaim[];
  onClaimMysteryReward?: (
    claimKey: string,
    xpAmount: number,
    badgeId?: string,
    coinsAmount?: number
  ) => Promise<void | { awarded?: boolean; xpDelta?: number; coinsAwarded?: number }>;
  onOpenArenaHotSeat?: () => void;
}

const CHEST_XP = 25;
const CHEST_COINS = 20;

function hashDateSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export const DailyMysteryChest: React.FC<DailyMysteryChestProps> = ({
  todayStr,
  syllabi,
  claims,
  onClaimMysteryReward,
  onOpenArenaHotSeat,
}) => {
  const claimKey = `daily_mystery_chest_${todayStr}`;
  const alreadyClaimedInLedger = claims.some((c) => c.claimKey === claimKey);

  const [panelOpen, setPanelOpen] = useState(false);
  const [localClaimed, setLocalClaimed] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const isOpened = alreadyClaimedInLedger || localClaimed;

  const dailyRiddle: ArenaBattleQuestion = useMemo(() => {
    const dynamicPool = buildDynamicSyllabusQuestions(syllabi);
    const combined = [
      ...dynamicPool,
      ...SPORTS_KNOWLEDGE_POOL,
      ...BOSS_ENCOUNTERS.flatMap((b) => b.questions),
    ].filter((q) => Array.isArray(q.options) && q.options.length >= 2);
    const idx = hashDateSeed(`chest_${todayStr}`) % Math.max(1, combined.length);
    return (
      combined[idx] || {
        id: `chest_fallback_${todayStr}`,
        subject: 'Science',
        prompt: 'Which gas released during photosynthesis is essential for aerobic respiration?',
        options: ['Oxygen', 'Nitrogen', 'Carbon monoxide', 'Argon'],
        correctAnswer: 'Oxygen',
        explanation: 'Green plants release oxygen as a by-product during photosynthesis.',
        hint: 'Plants release this gas during daylight.',
        conceptTag: 'Life Processes',
      }
    );
  }, [syllabi, todayStr]);

  const handlePickOption = async (chosen: string) => {
    if (claiming || isOpened) return;
    if (chosen === dailyRiddle.correctAnswer) {
      setClaiming(true);
      try {
        let saved = true;
        if (onClaimMysteryReward) {
          const res = await onClaimMysteryReward(claimKey, CHEST_XP, 'daily_challenger', CHEST_COINS);
          if (res && typeof res === 'object' && res.awarded === false) {
            saved = false;
          }
        }
        if (saved) {
          playVaultUnlockSound();
          playVictorySound();
          setLocalClaimed(true);
          setFeedback({
            ok: true,
            text: `Chest Unlocked! +${CHEST_XP} XP & +${CHEST_COINS} Sphere Coins claimed. ${dailyRiddle.explanation}`,
          });
        } else {
          setFeedback({
            ok: false,
            text: 'Could not verify your reward save right now — please retry in a moment.',
          });
        }
      } catch (err) {
        setFeedback({
          ok: false,
          text: err instanceof Error ? err.message : 'Unable to unlock the chest right now.',
        });
      } finally {
        setClaiming(false);
      }
    } else {
      playWrongSound();
      setFeedback({
        ok: false,
        text: `Locked tight! Clue: ${dailyRiddle.hint || 'Read the core keyword carefully and try another option.'}`,
      });
    }
  };

  return (
    <section className="ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-4 border border-amber-500/30">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {/* Custom Animated Treasure Chest SVG */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-950 via-slate-900 to-indigo-950 border border-amber-400/40 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 64 64" className={`w-12 h-12 ${isOpened ? '' : 'ss-boss-idle'}`} aria-hidden="true">
              {/* Chest Base */}
              <rect x="10" y="30" width="44" height="24" rx="5" fill="#92400e" stroke="#fbbf24" strokeWidth="2.5" />
              <rect x="28" y="30" width="8" height="24" fill="#fbbf24" opacity="0.85" />
              {/* Chest Lid */}
              {isOpened ? (
                <g transform="translate(0, -10) rotate(-14 14 26)">
                  <path d="M 10 28 C 10 14, 54 14, 54 28 Z" fill="#b45309" stroke="#fbbf24" strokeWidth="2.5" />
                  <circle cx="32" cy="24" r="4" fill="#34d399" />
                </g>
              ) : (
                <path d="M 10 30 C 10 16, 54 16, 54 30 Z" fill="#b45309" stroke="#fbbf24" strokeWidth="2.5" />
              )}
              {/* Golden Clasp / Gem Glow */}
              {isOpened ? (
                <>
                  <circle cx="24" cy="28" r="3.5" fill="#38bdf8" />
                  <circle cx="32" cy="26" r="4.5" fill="#fde047" />
                  <circle cx="40" cy="28" r="3.5" fill="#f472b6" />
                </>
              ) : (
                <rect x="27" y="26" width="10" height="11" rx="2.5" fill="#fde047" stroke="#78350f" strokeWidth="1.5" />
              )}
            </svg>
          </div>

          <div className="min-w-0 space-y-1">
            <div className="text-xs font-semibold text-amber-600 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Daily Mystery Treasure Chest</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">+{CHEST_XP} XP / +{CHEST_COINS} Coins</span>
            </div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
              {isOpened ? 'Today’s Treasure Chest Unlocked!' : 'Crack Today’s 1-Question Mystery Riddle'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {isOpened
                ? 'Bonus XP & Sphere Coins are banked in your Scholar profile. Come back tomorrow for a new mystery chest!'
                : `Solve a quick ${dailyRiddle.subject} brain-teaser to unlock today’s sealed reward chest.`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!isOpened ? (
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setPanelOpen((o) => !o);
              }}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 text-xs font-extrabold cursor-pointer whitespace-nowrap"
            >
              <KeyRound className="w-4 h-4" />
              {panelOpen ? 'Hide Riddle' : 'Unlock Mystery Chest →'}
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
              <LockOpen className="w-4 h-4" />
              <span>Claimed +{CHEST_XP} XP</span>
              <span aria-hidden="true">·</span>
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              <span>+{CHEST_COINS} Coins</span>
            </div>
          )}

          {onOpenArenaHotSeat && (
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onOpenArenaHotSeat();
              }}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap"
            >
              Play Arena Games →
            </button>
          )}
        </div>
      </div>

      {panelOpen && !isOpened && (
        <div className="ss-glass-subtle rounded-2xl p-4 sm:p-5 space-y-3.5 border border-amber-500/25">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-indigo-600 dark:text-indigo-300">
              {dailyRiddle.subject} · {dailyRiddle.conceptTag}
            </span>
            <span className="tabular-nums">Daily Chest · {todayStr}</span>
          </div>

          <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
            <FormattedStudyText content={dailyRiddle.prompt} inline />
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {dailyRiddle.options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                disabled={claiming}
                onClick={() => void handlePickOption(opt)}
                className="min-h-[44px] rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 hover:border-amber-500 hover:bg-amber-500/10 p-3 text-left text-xs font-semibold text-slate-900 dark:text-white transition-colors cursor-pointer flex items-center gap-2.5 disabled:opacity-50"
              >
                <span className="w-6 h-6 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[11px] font-bold flex items-center justify-center shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>
                  <FormattedStudyText content={opt} inline />
                </span>
              </button>
            ))}
          </div>

          {feedback && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                feedback.ok
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200'
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}
        </div>
      )}

      {isOpened && feedback?.ok && (
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}
    </section>
  );
};
