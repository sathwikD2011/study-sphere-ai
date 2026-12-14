import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Coins, Gift, Sparkles, Trophy } from 'lucide-react';
import {
  playClickSound,
  playVictorySound,
  playWheelTickSound,
} from '../lib/gameAudio';
import type { AchievementClaim } from '../types/studySphere';

export interface SpinSlice {
  id: string;
  label: string;
  shortLabel: string;
  xp: number;
  coins: number;
  fill: string;
  textFill: string;
}

const WHEEL_SLICES: SpinSlice[] = [
  { id: 'jackpot_50', label: '+50 Sphere Coins Jackpot', shortLabel: '+50 Coins', xp: 10, coins: 50, fill: '#f59e0b', textFill: '#0f172a' },
  { id: 'xp_25', label: '+25 Academic XP', shortLabel: '+25 XP', xp: 25, coins: 10, fill: '#4f46e5', textFill: '#ffffff' },
  { id: 'coins_30', label: '+30 Sphere Coins', shortLabel: '+30 Coins', xp: 5, coins: 30, fill: '#0284c7', textFill: '#ffffff' },
  { id: 'xp_40', label: '+40 Scholar Boost XP', shortLabel: '+40 XP', xp: 40, coins: 15, fill: '#7c3aed', textFill: '#ffffff' },
  { id: 'coins_20', label: '+20 Sphere Coins', shortLabel: '+20 Coins', xp: 10, coins: 20, fill: '#059669', textFill: '#ffffff' },
  { id: 'combo_bundle', label: '+25 XP & +25 Coins', shortLabel: '25 XP + 25C', xp: 25, coins: 25, fill: '#db2777', textFill: '#ffffff' },
  { id: 'coins_40', label: '+40 Sphere Coins', shortLabel: '+40 Coins', xp: 10, coins: 40, fill: '#0ea5e9', textFill: '#0f172a' },
  { id: 'xp_35', label: '+35 Focus Streak XP', shortLabel: '+35 XP', xp: 35, coins: 15, fill: '#6366f1', textFill: '#ffffff' },
];

interface DailySpinWheelProps {
  dateKey: string;
  claims: AchievementClaim[];
  onClaimReward: (params: {
    claimKey: string;
    activityType: AchievementClaim['activityType'];
    xpAmount: number;
    coinsRequested?: number;
    reason: string;
  }) => Promise<{ awarded: boolean }>;
  onRewardClaimedMessage?: (msg: string) => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDegFromTop: number) {
  const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function sliceArcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export const DailySpinWheel: React.FC<DailySpinWheelProps> = ({
  dateKey,
  claims,
  onClaimReward,
  onRewardClaimedMessage,
}) => {
  const dailySpinClaimKey = `daily_spin_${dateKey}`;
  const todaySpinClaim = useMemo(
    () => claims.find((c) => c.claimKey === dailySpinClaimKey),
    [claims, dailySpinClaimKey]
  );

  const [spinning, setSpinning] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [landedSlice, setLandedSlice] = useState<SpinSlice | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const tickTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      tickTimersRef.current.forEach((id) => window.clearTimeout(id));
      tickTimersRef.current = [];
    };
  }, []);

  const alreadySpunToday = Boolean(todaySpinClaim);

  const handleSpin = () => {
    if (spinning || alreadySpunToday) return;
    playClickSound();
    setErrorText(null);
    setLandedSlice(null);
    setSpinning(true);

    const chosenIndex = Math.floor(Math.random() * WHEEL_SLICES.length);
    const chosenSlice = WHEEL_SLICES[chosenIndex];

    // Slice i center sits at i * 45 deg; rotating wheel clockwise by (360 - i*45) brings it to top 0 deg
    const sliceAngle = 360 / WHEEL_SLICES.length;
    const baseAlignment = (360 - chosenIndex * sliceAngle) % 360;
    const jitter = Math.round((Math.random() - 0.5) * 20);
    const nextRotation = rotationDeg - (rotationDeg % 360) + 360 * 6 + baseAlignment + jitter;
    setRotationDeg(nextRotation);

    // Clear previous audio timers and schedule realistic decelerating wheel ticks
    tickTimersRef.current.forEach((id) => window.clearTimeout(id));
    tickTimersRef.current = [];
    const tickScheduleMs = [
      90, 180, 280, 390, 510, 640, 790, 960, 1150, 1360, 1600, 1870, 2180, 2520, 2900, 3300,
    ];
    tickScheduleMs.forEach((ms, i) => {
      const id = window.setTimeout(() => {
        playWheelTickSound(1 - i / tickScheduleMs.length);
      }, ms);
      tickTimersRef.current.push(id);
    });

    const settleTimer = window.setTimeout(async () => {
      try {
        const res = await onClaimReward({
          claimKey: dailySpinClaimKey,
          activityType: 'challenge',
          xpAmount: chosenSlice.xp,
          coinsRequested: chosenSlice.coins,
          reason: `Daily Lucky Spin: ${chosenSlice.label}`,
        });
        setLandedSlice(chosenSlice);
        if (res.awarded) {
          playVictorySound();
          onRewardClaimedMessage?.(
            `Daily Lucky Spin landed on ${chosenSlice.label} (+${chosenSlice.xp} XP & +${chosenSlice.coins} Coins)!`
          );
        }
      } catch (err) {
        setErrorText(err instanceof Error ? err.message : 'Unable to save daily spin reward right now.');
      } finally {
        setSpinning(false);
      }
    }, 3650);
    tickTimersRef.current.push(settleTimer);
  };

  return (
    <div className="ss-glass-panel rounded-2xl p-5 sm:p-6 border border-amber-500/30 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      {/* Interactive SVG Roulette Wheel */}
      <div className="lg:col-span-5 flex flex-col items-center justify-center relative py-2">
        {/* Top Pointer Pin */}
        <div className="relative z-20 -mb-3" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 28 28" className="drop-shadow-md">
            <polygon points="14,26 4,4 24,4" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.5" />
          </svg>
        </div>

        <div className="relative w-60 h-60 sm:w-64 sm:h-64 flex items-center justify-center">
          <div
            className="w-full h-full will-change-transform"
            style={{
              transform: `rotate(${rotationDeg}deg)`,
              transition: spinning ? 'transform 3.6s cubic-bezier(0.15, 0.85, 0.25, 1)' : undefined,
            }}
          >
            <svg viewBox="0 0 240 240" className="w-full h-full drop-shadow-xl" role="img" aria-label="Daily Lucky Spin Reward Wheel">
              <circle cx="120" cy="120" r="116" fill="#0f172a" stroke="#fbbf24" strokeWidth="4" />
              {WHEEL_SLICES.map((slice, idx) => {
                const sliceAngle = 360 / WHEEL_SLICES.length;
                const startAngle = idx * sliceAngle - sliceAngle / 2;
                const endAngle = startAngle + sliceAngle;
                const midAngle = idx * sliceAngle;
                return (
                  <g key={slice.id}>
                    <path
                      d={sliceArcPath(120, 120, 110, startAngle, endAngle)}
                      fill={slice.fill}
                      stroke="#0f172a"
                      strokeWidth="2"
                    />
                    <text
                      x="120"
                      y="44"
                      textAnchor="middle"
                      fill={slice.textFill}
                      fontSize="10"
                      fontWeight="700"
                      transform={`rotate(${midAngle} 120 120)`}
                    >
                      {slice.shortLabel}
                    </text>
                  </g>
                );
              })}

              {/* Rim Pegs */}
              {WHEEL_SLICES.map((s, idx) => {
                const pos = polarToCartesian(120, 120, 108, idx * 45 - 22.5);
                return <circle key={`peg_${s.id}`} cx={pos.x} cy={pos.y} r="3.5" fill="#fef08a" stroke="#0f172a" strokeWidth="1" />;
              })}

              {/* Center Hub */}
              <circle cx="120" cy="120" r="24" fill="#0f172a" stroke="#fbbf24" strokeWidth="3.5" />
              <text x="120" y="124" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="800">
                SPIN
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* Spin Action & Details */}
      <div className="lg:col-span-7 space-y-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <Gift className="w-4 h-4" />
            Free Daily Scholar Spin · Zero Cost ($0)
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Daily Lucky Study Wheel
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Spin once every day for guaranteed Sphere Coins and bonus XP — including a chance at the{' '}
            <strong className="text-amber-600 dark:text-amber-300">+50 Coins Jackpot</strong> to unlock new outfits, frames, and themes!
          </p>
        </div>

        {alreadySpunToday && !spinning && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <div className="text-xs text-emerald-800 dark:text-emerald-200 space-y-0.5">
              <div className="font-bold">Today’s Free Spin Claimed!</div>
              <div>
                {landedSlice
                  ? `Won ${landedSlice.label} (+${landedSlice.xp} XP & +${landedSlice.coins} Sphere Coins).`
                  : `Today’s reward (+${todaySpinClaim?.xpAwarded ?? 15} XP & Sphere Coins) has been credited to your balance. Come back tomorrow for your next free spin!`}
              </div>
            </div>
          </div>
        )}

        {errorText && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200">
            {errorText}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={spinning || alreadySpunToday}
            onClick={handleSpin}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-sm px-6 py-3 shadow-lg cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed transition-transform active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            {spinning ? 'Spinning Wheel...' : alreadySpunToday ? 'Daily Spin Claimed' : 'Spin Today’s Wheel'}
          </button>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
              <Coins className="w-3.5 h-3.5" />
              10–50 Coins
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400">
              <Trophy className="w-3.5 h-3.5" />
              Up to +40 XP
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
