import React from 'react';
import { Flame, Shield, Sparkles, Zap } from 'lucide-react';
import type { BossEncounter } from '../../data/arenaQuests';
import {
  findSportStar,
  findSportTeam,
  type ArenaSportKey,
} from '../../data/sportsRoster';
import { ViggiMascot } from '../ViggiMascot';

export type BossEmblemKind = NonNullable<BossEncounter['emblemType']>;

interface BossSpriteAvatarProps {
  emblemType?: BossEmblemKind;
  size?: number;
  enraged?: boolean;
  hitReact?: boolean;
  idleAnimate?: boolean;
  className?: string;
}

export const BossSpriteAvatar: React.FC<BossSpriteAvatarProps> = ({
  emblemType = 'numerion',
  size = 76,
  enraged = false,
  hitReact = false,
  idleAnimate = true,
  className = '',
}) => {
  const paletteMap: Record<BossEmblemKind, { primary: string; secondary: string; glow: string }> = {
    numerion: { primary: '#6366f1', secondary: '#38bdf8', glow: 'rgba(99, 102, 241, 0.45)' },
    solaris: { primary: '#f59e0b', secondary: '#fb7185', glow: 'rgba(245, 158, 11, 0.45)' },
    sentinel: { primary: '#10b981', secondary: '#22d3ee', glow: 'rgba(16, 185, 129, 0.45)' },
    astraea: { primary: '#d946ef', secondary: '#818cf8', glow: 'rgba(217, 70, 239, 0.45)' },
    syllogix: { primary: '#8b5cf6', secondary: '#38bdf8', glow: 'rgba(139, 92, 246, 0.45)' },
    alchemist: { primary: '#14b8a6', secondary: '#84cc16', glow: 'rgba(20, 184, 166, 0.45)' },
    omniscience: { primary: '#f43f5e', secondary: '#fbbf24', glow: 'rgba(244, 63, 94, 0.55)' },
  };
  const pal = paletteMap[emblemType] || paletteMap.numerion;
  const animClass = hitReact ? 'ss-boss-hit' : idleAnimate ? 'ss-boss-idle' : '';

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${animClass} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg" aria-hidden="true">
        <defs>
          <radialGradient id={`bossBg_${emblemType}`} cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor={enraged ? '#fb7185' : pal.secondary} stopOpacity="0.45" />
            <stop offset="100%" stopColor={pal.primary} stopOpacity="0.12" />
          </radialGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r="44"
          fill={`url(#bossBg_${emblemType})`}
          stroke={enraged ? '#f43f5e' : pal.secondary}
          strokeWidth={enraged ? '3' : '2'}
          strokeDasharray={enraged ? '8 4' : undefined}
        />

        {/* Guardian Inner Silhouette */}
        {emblemType === 'numerion' && (
          <g>
            <polygon points="50,14 82,34 82,68 50,86 18,68 18,34" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
            <circle cx="38" cy="48" r="5" fill="#38bdf8" />
            <circle cx="62" cy="48" r="5" fill="#38bdf8" />
            <path d="M 38 64 L 50 58 L 62 64" stroke="#818cf8" strokeWidth="3" fill="none" strokeLinecap="round" />
            <text x="50" y="33" textAnchor="middle" fill="#e0f2fe" fontSize="11" fontWeight="bold">π</text>
          </g>
        )}

        {emblemType === 'solaris' && (
          <g>
            <polygon points="50,12 84,74 16,74" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="2.5" />
            <polygon points="50,28 70,66 30,66" fill="#f59e0b" opacity="0.28" />
            <circle cx="42" cy="52" r="4.5" fill="#fde047" />
            <circle cx="58" cy="52" r="4.5" fill="#fde047" />
            <line x1="16" y1="44" x2="84" y2="44" stroke="#fb7185" strokeWidth="2" strokeDasharray="3 3" />
          </g>
        )}

        {emblemType === 'sentinel' && (
          <g>
            <path d="M50 14 L80 26 V52 C80 70 65 82 50 88 C35 82 20 70 20 52 V26 Z" fill="#064e3b" stroke="#34d399" strokeWidth="2.5" />
            <circle cx="50" cy="48" r="16" fill="none" stroke="#a7f3d0" strokeWidth="2" />
            <ellipse cx="50" cy="48" rx="7" ry="16" fill="none" stroke="#22d3ee" strokeWidth="1.5" />
            <line x1="34" y1="48" x2="66" y2="48" stroke="#22d3ee" strokeWidth="1.5" />
            <circle cx="44" cy="46" r="3" fill="#fef08a" />
            <circle cx="56" cy="46" r="3" fill="#fef08a" />
          </g>
        )}

        {emblemType === 'astraea' && (
          <g>
            <circle cx="50" cy="54" r="24" fill="#3b0764" stroke="#e879f9" strokeWidth="2.5" />
            <path d="M 32 32 L 50 14 L 68 32" fill="none" stroke="#f0abfc" strokeWidth="3" strokeLinecap="round" />
            <circle cx="41" cy="50" r="4.5" fill="#f5d0fe" />
            <circle cx="59" cy="50" r="4.5" fill="#f5d0fe" />
            <path d="M 40 64 Q 50 70 60 64" stroke="#818cf8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </g>
        )}

        {emblemType === 'syllogix' && (
          <g>
            <rect x="24" y="24" width="52" height="52" rx="14" transform="rotate(45 50 50)" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="2.5" />
            <ellipse cx="50" cy="50" rx="18" ry="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="50" cy="50" r="6" fill={enraged ? '#fb7185' : '#38bdf8'} />
            <circle cx="52" cy="48" r="2" fill="#ffffff" />
          </g>
        )}

        {emblemType === 'alchemist' && (
          <g>
            <circle cx="50" cy="54" r="24" fill="#042f2e" stroke="#2dd4bf" strokeWidth="2.5" />
            <ellipse cx="50" cy="54" rx="28" ry="10" transform="rotate(-24 50 54)" fill="none" stroke="#a3e635" strokeWidth="2" />
            <ellipse cx="50" cy="54" rx="28" ry="10" transform="rotate(24 50 54)" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="42" cy="50" r="4" fill="#d9f99d" />
            <circle cx="58" cy="50" r="4" fill="#d9f99d" />
          </g>
        )}

        {emblemType === 'omniscience' && (
          <g>
            <path d="M 22 36 L 32 14 L 50 28 L 68 14 L 78 36 L 74 74 L 50 86 L 26 74 Z" fill="#18181b" stroke="#fbbf24" strokeWidth="2.5" />
            <circle cx="40" cy="50" r="5" fill="#fb7185" />
            <circle cx="60" cy="50" r="5" fill="#fb7185" />
            <polygon points="50,36 55,44 50,52 45,44" fill="#fbbf24" />
            <path d="M 38 66 L 50 61 L 62 66" stroke="#fb7185" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </div>
  );
};

interface BossBattleArenaStageProps {
  heroName: string;
  boss: BossEncounter;
  bossHp: number;
  heroHp: number;
  maxHeroHp: number;
  bossCombo: number;
  hitFlash: 'none' | 'good' | 'bad';
  shieldActive: boolean;
  lastFloatingText: string | null;
  lastDamageKey: number;
}

export const BossBattleArenaStage: React.FC<BossBattleArenaStageProps> = ({
  heroName,
  boss,
  bossHp,
  heroHp,
  maxHeroHp,
  bossCombo,
  hitFlash,
  shieldActive,
  lastFloatingText,
  lastDamageKey,
}) => {
  const enraged = bossHp > 0 && bossHp <= 50;

  return (
    <div className="relative rounded-2xl border border-indigo-400/25 bg-[#090F24]/85 px-4 py-4 sm:px-6 overflow-hidden">
      <div className="grid grid-cols-3 items-center gap-3 relative z-10">
        {/* Hero Side */}
        <div className={`flex items-center gap-3 ${hitFlash === 'good' ? 'ss-hero-lunge' : hitFlash === 'bad' ? 'ss-shake' : ''}`}>
          <div className="relative shrink-0">
            <div
              className={`rounded-2xl p-1.5 bg-sky-500/15 border ${
                shieldActive ? 'border-sky-400 ring-2 ring-sky-400/50' : 'border-sky-400/35'
              }`}
            >
              <ViggiMascot
                size={52}
                mood={hitFlash === 'good' ? 'sprint' : bossCombo >= 2 ? 'competitive' : 'guiding'}
              />
            </div>
            {shieldActive && (
              <span
                title="Aegis Shield Active"
                className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-sky-500 text-white flex items-center justify-center shadow-md"
              >
                <Shield className="w-3.5 h-3.5" />
              </span>
            )}
          </div>
          <div className="hidden sm:block min-w-0">
            <div className="text-xs font-bold text-white truncate">{heroName} + Viggi</div>
            <div className="text-[11px] text-sky-300 tabular-nums">
              {heroHp}/{maxHeroHp} Hearts
            </div>
          </div>
        </div>

        {/* Center VS / Projectile Impact Beam */}
        <div className="relative flex flex-col items-center justify-center min-h-[56px]">
          {hitFlash === 'good' && (
            <div
              key={`slash_${lastDamageKey}`}
              className="ss-slash-wave pointer-events-none flex items-center gap-1 text-amber-300 font-bold text-xs"
            >
              <Zap className="w-4 h-4 fill-amber-300" />
              <span className="h-1 w-14 rounded-full bg-gradient-to-r from-sky-400 via-amber-300 to-rose-400" />
            </div>
          )}

          {enraged ? (
            <div className="inline-flex items-center gap-1 rounded-lg border border-rose-400/45 bg-rose-500/20 px-2.5 py-1 text-[11px] font-bold text-rose-200">
              <Flame className="w-3.5 h-3.5 text-rose-300" />
              Phase 2 Enraged
            </div>
          ) : (
            <div className="text-[11px] font-bold uppercase tracking-widest text-indigo-300">
              VS Arena Clash
            </div>
          )}

          {bossCombo >= 2 && (
            <div className="mt-1 inline-flex items-center gap-1 rounded-lg bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[11px] font-bold text-amber-200 tabular-nums ss-combo-flare">
              <Sparkles className="w-3 h-3" />
              Combo x{Math.min(4, 1 + Math.floor(bossCombo / 2))}
            </div>
          )}
        </div>

        {/* Boss Side */}
        <div className="relative flex items-center justify-end gap-3">
          {lastFloatingText && (
            <div
              key={`float_${lastDamageKey}`}
              className={`ss-float-popup pointer-events-none absolute -top-2 right-4 z-20 rounded-lg px-2.5 py-1 text-xs font-extrabold shadow-lg tabular-nums ${
                hitFlash === 'good'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-rose-600 text-white'
              }`}
            >
              {lastFloatingText}
            </div>
          )}
          <div className="hidden sm:block text-right min-w-0">
            <div className="text-xs font-bold text-white truncate">{boss.bossName}</div>
            <div className="text-[11px] text-rose-300 truncate">{boss.difficulty} Guardian</div>
          </div>
          <BossSpriteAvatar
            emblemType={boss.emblemType || 'numerion'}
            size={64}
            enraged={enraged}
            hitReact={hitFlash === 'good'}
            idleAnimate={hitFlash !== 'good'}
          />
        </div>
      </div>
    </div>
  );
};

/* ---------------- ALL SPORTS STARS & TEAM JERSEY SPRITES ---------------- */

export type CricketStarId = string;
export type FootballStarId = string;

const ConfettiBurstSvg: React.FC<{ active: boolean; yOffset?: number }> = ({ active, yOffset = 18 }) => {
  if (!active) return null;
  const sparks = [
    { x: 95, y: yOffset, c: '#FBBF24' },
    { x: 165, y: yOffset + 12, c: '#34D399' },
    { x: 245, y: yOffset - 4, c: '#38BDF8' },
    { x: 350, y: yOffset + 6, c: '#F472B6' },
    { x: 430, y: yOffset - 6, c: '#FDE047' },
    { x: 510, y: yOffset + 10, c: '#A78BFA' },
  ];
  return (
    <g className="ss-confetti-drop">
      {sparks.map((s, idx) => (
        <g key={idx}>
          <circle cx={s.x} cy={s.y} r="3.5" fill={s.c} />
          <rect x={s.x + 12} y={s.y + 8} width="5" height="5" rx="1" fill={s.c} transform={`rotate(30 ${s.x + 12} ${s.y + 8})`} />
        </g>
      ))}
    </g>
  );
};

export const TeamCrestBadge: React.FC<{
  sport: ArenaSportKey;
  teamId?: string;
  size?: number;
}> = ({ sport, teamId, size = 24 }) => {
  const team = findSportTeam(sport, teamId);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      className="shrink-0"
      aria-label={`${team.name} crest`}
    >
      <path
        d="M6 5 H30 V19 C30 26 24 31 18 33 C12 31 6 26 6 19 Z"
        fill={team.primaryColor}
        stroke={team.accentColor}
        strokeWidth="2.2"
      />
      <path d="M6 16 H30" stroke={team.secondaryColor} strokeWidth="4" strokeOpacity="0.65" />
      <text
        x="18"
        y="22"
        textAnchor="middle"
        fill={team.primaryColor === '#F8FAFC' || team.primaryColor === '#FACC15' || team.primaryColor === '#EAB308' ? '#0F172A' : '#FFFFFF'}
        fontSize="8.5"
        fontWeight="900"
        fontFamily="monospace"
      >
        {team.shortCode}
      </text>
    </svg>
  );
};

export const SportStarAvatar: React.FC<{
  sport: ArenaSportKey;
  starId: string;
  teamId?: string;
  size?: number;
  className?: string;
}> = ({ sport, starId, teamId, size = 40, className = '' }) => {
  const star = findSportStar(sport, starId);
  const team = findSportTeam(sport, teamId || star.defaultTeamId);
  const lightJersey = team.primaryColor === '#F8FAFC' || team.primaryColor === '#FACC15' || team.primaryColor === '#EAB308';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`shrink-0 ${className}`}
      role="img"
      aria-label={`${star.name} (${team.shortCode})`}
    >
      <circle
        cx="32"
        cy="32"
        r="29"
        fill="#0b1326"
        stroke={team.accentColor}
        strokeWidth="2.5"
      />
      {/* Team Jersey */}
      <path
        d="M15 56 C17 44 24 41 32 41 C40 41 47 44 49 56 Z"
        fill={team.primaryColor}
        stroke={team.accentColor}
        strokeWidth="1.5"
      />
      <text
        x="32"
        y="53"
        textAnchor="middle"
        fill={lightJersey ? '#0F172A' : '#FFFFFF'}
        fontSize="10"
        fontWeight="900"
        fontFamily="monospace"
      >
        {star.jerseyNumber}
      </text>
      {/* Head */}
      <circle cx="32" cy="27" r="10.5" fill={star.skinTone} />
      {sport === 'cricket' ? (
        <path
          d="M21 25 C21 15 43 15 43 25 Z"
          fill={team.primaryColor}
          stroke={team.accentColor}
          strokeWidth="1.4"
        />
      ) : (
        <path
          d={
            star.styleVariant === 'power'
              ? 'M21 24 L25 14 L30 18 L34 13 L39 18 L43 16 L42 25 C38 21 26 21 21 24 Z'
              : 'M21 25 C21 15 42 15 43 24 C38 20 26 20 21 25 Z'
          }
          fill={star.hairColor}
        />
      )}
      <circle cx="28.5" cy="26" r="1.4" fill="#0F172A" />
      <circle cx="35.5" cy="26" r="1.4" fill="#0F172A" />
    </svg>
  );
};

export const CricketStarAvatar: React.FC<{
  star: CricketStarId;
  teamId?: string;
  size?: number;
  className?: string;
}> = ({ star, teamId, size = 40, className = '' }) => (
  <SportStarAvatar sport="cricket" starId={star} teamId={teamId} size={size} className={className} />
);

export const FootballStarAvatar: React.FC<{
  star: FootballStarId;
  teamId?: string;
  size?: number;
  className?: string;
}> = ({ star, teamId, size = 40, className = '' }) => (
  <SportStarAvatar sport="football" starId={star} teamId={teamId} size={size} className={className} />
);

/* ---------------- ANIMATED SPORTS & CINEMA STADIUM VISUALIZERS ---------------- */

export const CricketPitchStage: React.FC<{
  lastShotFx: 'idle' | 'hit4' | 'hit6' | 'hit2' | 'out';
  animKey: number;
  selectedShot: 2 | 4 | 6;
  star: CricketStarId;
  teamId?: string;
}> = ({ lastShotFx, animKey, selectedShot, star, teamId }) => {
  const starProfile = findSportStar('cricket', star);
  const team = findSportTeam('cricket', teamId || starProfile.defaultTeamId);
  const isSix = lastShotFx === 'hit6';
  const isFour = lastShotFx === 'hit4';
  const isTwo = lastShotFx === 'hit2';
  const isOut = lastShotFx === 'out';
  const isHit = isSix || isFour || isTwo;
  const isPower = starProfile.styleVariant === 'power';
  const lightJersey = team.primaryColor === '#F8FAFC' || team.primaryColor === '#FACC15' || team.primaryColor === '#EAB308';

  const popHeadline = isSix
    ? `${starProfile.celebrationShout} +6!`
    : isFour
      ? `${starProfile.shortLabel} BOUNDARY +4!`
      : `${starProfile.shortLabel} +2 RUNS!`;

  return (
    <div className="relative overflow-hidden rounded-xl border border-emerald-500/25 bg-[#041410] p-2">
      {isHit && (
        <div
          key={`cric_pop_${animKey}`}
          className="ss-float-popup pointer-events-none absolute right-5 top-2.5 z-20 rounded-lg bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950 shadow-md tabular-nums"
        >
          {popHeadline}
        </div>
      )}
      {isOut && (
        <div
          key={`cric_out_${animKey}`}
          className="ss-float-popup pointer-events-none absolute left-1/2 -translate-x-1/2 top-2.5 z-20 rounded-lg bg-rose-600 px-3 py-1 text-xs font-extrabold text-white shadow-md"
        >
          TIMBER! CLEAN BOWLED!
        </div>
      )}
      <svg viewBox="0 0 600 154" className="w-full h-36 sm:h-40" aria-hidden="true">
        {/* Stadium Floodlight Cones */}
        <polygon points="40,0 190,145 0,145" fill="rgba(56, 189, 248, 0.08)" className="ss-floodlight-pulse" />
        <polygon points="560,0 600,145 410,145" fill="rgba(251, 191, 36, 0.08)" className="ss-floodlight-pulse" />

        {/* Outfield & Pitch */}
        <ellipse
          cx="300"
          cy="78"
          rx="286"
          ry="64"
          fill="rgba(16, 185, 129, 0.14)"
          stroke="rgba(52, 211, 153, 0.35)"
          strokeWidth="2"
          strokeDasharray="8 6"
        />
        <rect
          x="185"
          y="52"
          width="240"
          height="52"
          rx="6"
          fill="rgba(217, 119, 6, 0.25)"
          stroke="rgba(251, 191, 36, 0.45)"
          strokeWidth="1.5"
        />
        <line x1="226" y1="54" x2="226" y2="102" stroke="rgba(248,250,252,0.5)" strokeWidth="1.5" />
        <line x1="382" y1="54" x2="382" y2="102" stroke="rgba(248,250,252,0.5)" strokeWidth="1.5" />

        {/* Animated Bowler Running Up */}
        <g
          key={`bowler_${animKey}_${lastShotFx}`}
          transform="translate(170, 78)"
          className={lastShotFx === 'idle' ? 'ss-runner-stride' : 'ss-bowler-runup'}
        >
          <circle cx="0" cy="-20" r="6" fill="#E2E8F0" />
          <rect x="-6" y="-13" width="12" height="16" rx="4" fill="#F43F5E" />
          <line x1="-2" y1="3" x2="-6" y2="14" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
          <line x1="3" y1="3" x2="8" y2="14" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
          <line x1="5" y1="-10" x2="14" y2="-22" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
        </g>

        {/* Bowler Stumps */}
        <g stroke="#F8FAFC" strokeWidth="2.5">
          <line x1="196" y1="66" x2="196" y2="90" />
          <line x1="201" y1="66" x2="201" y2="90" />
          <line x1="206" y1="66" x2="206" y2="90" />
        </g>

        {/* Striker Stumps (shatter on out!) */}
        <g
          key={`stumps_${animKey}_${isOut}`}
          stroke={isOut ? '#FB7185' : '#F8FAFC'}
          strokeWidth="2.5"
          className={isOut ? 'ss-wicket-shatter' : ''}
        >
          <line x1="406" y1="66" x2={isOut ? 393 : 406} y2="90" />
          <line x1="411" y1="66" x2="411" y2="90" />
          <line x1="416" y1="66" x2={isOut ? 430 : 416} y2="90" />
          {isOut && (
            <>
              <line x1="396" y1="50" x2="408" y2="42" stroke="#FBBF24" strokeWidth="2.5" />
              <line x1="418" y1="44" x2="432" y2="52" stroke="#FBBF24" strokeWidth="2.5" />
            </>
          )}
        </g>

        {/* Animated Batsman Sprite with Team Colors */}
        <g
          key={`bat_${star}_${team.id}_${animKey}_${lastShotFx}`}
          transform="translate(364, 76)"
          className={
            isOut
              ? 'ss-shake'
              : isHit
                ? isPower
                  ? 'ss-helicopter-swing'
                  : 'ss-vk-coverdrive'
                : 'ss-boss-idle'
          }
        >
          <rect x="-8" y="8" width="6.5" height="16" rx="2.5" fill="#F8FAFC" stroke={team.primaryColor} strokeWidth="1" />
          <rect x="1.5" y="8" width="6.5" height="16" rx="2.5" fill="#F8FAFC" stroke={team.primaryColor} strokeWidth="1" />
          <rect
            x="-10"
            y="-12"
            width="20"
            height="22"
            rx="5"
            fill={team.primaryColor}
            stroke={team.accentColor}
            strokeWidth="1.5"
          />
          <text
            x="0"
            y="3"
            textAnchor="middle"
            fill={lightJersey ? '#0F172A' : '#FFFFFF'}
            fontSize="9.5"
            fontWeight="900"
            fontFamily="monospace"
          >
            {starProfile.jerseyNumber}
          </text>
          <circle cx="0" cy="-21" r="8" fill={team.primaryColor} stroke={team.accentColor} strokeWidth="1.3" />
          <path d="M-7 -20 H4" stroke="#E2E8F0" strokeWidth="1.6" strokeLinecap="round" />
          <g transform={isHit && isPower ? 'rotate(-118 -8 -4)' : isHit ? 'rotate(-55 -8 -4)' : 'rotate(18 -8 -4)'}>
            <rect x="-15" y="-26" width="5.5" height="22" rx="2" fill="#FDE68A" stroke="#B45309" strokeWidth="1.2" />
            <rect x="-13.5" y="-6" width="2.5" height="9" rx="1" fill="#0F172A" />
          </g>
          {isHit && (
            <path
              d={isPower ? 'M -28 -26 A 26 26 0 1 1 22 -24' : 'M -30 4 Q -14 -24 14 -26'}
              fill="none"
              stroke={team.accentColor}
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
          )}
          <rect x="-32" y="27" width="64" height="14" rx="4" fill="rgba(15,23,42,0.92)" stroke={team.accentColor} strokeWidth="1" />
          <text x="0" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">
            {team.shortCode} · {starProfile.shortLabel}
          </text>
        </g>

        {lastShotFx === 'idle' && (
          <g className="ss-boss-idle">
            <circle cx="242" cy="78" r="5.5" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="1" />
            <text x="284" y="34" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">
              {starProfile.name} ({team.shortCode}) · {selectedShot === 6 ? `${starProfile.signatureMove} Ready` : selectedShot === 4 ? 'Boundary Shot Ready' : 'Quick Sprint 2 Ready'}
            </text>
          </g>
        )}

        {isSix && (
          <g key={`hit6_${animKey}`} className="ss-ball-flight">
            <path d="M 350 72 Q 208 -14 58 24" stroke="#FBBF24" strokeWidth="3.5" fill="none" className="ss-path-draw" />
            <circle cx="58" cy="24" r="9" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        )}
        {isFour && (
          <g key={`hit4_${animKey}`} className="ss-ball-flight">
            <path d="M 350 72 Q 222 24 72 108" stroke="#38BDF8" strokeWidth="3.5" fill="none" className="ss-path-draw" />
            <circle cx="72" cy="108" r="8" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        )}
        {isTwo && (
          <g key={`hit2_${animKey}`} className="ss-ball-flight">
            <path d="M 350 72 Q 290 48 248 80" stroke="#34D399" strokeWidth="3" fill="none" className="ss-path-draw" />
            <circle cx="248" cy="80" r="7" fill="#34D399" />
          </g>
        )}
        <ConfettiBurstSvg active={isSix || isFour} />
      </svg>
    </div>
  );
};

export const FootballGoalStage: React.FC<{
  zone: 'left' | 'center' | 'right';
  keeperDive: 'left' | 'center' | 'right';
  ballState: 'ready' | 'goal' | 'saved';
  animKey: number;
  star: FootballStarId;
  teamId?: string;
}> = ({ zone, keeperDive, ballState, animKey, star, teamId }) => {
  const starProfile = findSportStar('football', star);
  const team = findSportTeam('football', teamId || starProfile.defaultTeamId);
  const activeDive = ballState === 'ready' ? 'center' : keeperDive;
  const keeperX = activeDive === 'left' ? 195 : activeDive === 'right' ? 405 : 300;
  const targetX = zone === 'left' ? 185 : zone === 'right' ? 415 : 300;
  const isPower = starProfile.styleVariant === 'power' || starProfile.styleVariant === 'acrobatic';
  const lightJersey = team.primaryColor === '#F8FAFC' || team.primaryColor === '#FACC15';

  return (
    <div className="relative overflow-hidden rounded-xl border border-sky-500/25 bg-[#041814] p-2">
      {ballState === 'goal' && (
        <div
          key={`fb_goal_${animKey}`}
          className="ss-float-popup pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-20 rounded-lg bg-emerald-400 px-3 py-1 text-xs font-extrabold text-slate-950 shadow-md"
        >
          {starProfile.celebrationShout}
        </div>
      )}
      {ballState === 'saved' && (
        <div
          key={`fb_save_${animKey}`}
          className="ss-float-popup pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-20 rounded-lg bg-rose-600 px-3 py-1 text-xs font-extrabold text-white shadow-md"
        >
          KEEPER SAVED!
        </div>
      )}
      <svg viewBox="0 0 600 168" className="w-full h-36 sm:h-40" aria-hidden="true">
        {/* Floodlights */}
        <polygon points="35,0 205,155 0,155" fill="rgba(56, 189, 248, 0.08)" className="ss-floodlight-pulse" />
        <polygon points="565,0 600,155 395,155" fill="rgba(52, 211, 153, 0.08)" className="ss-floodlight-pulse" />

        {/* Turf & Penalty Box */}
        <rect x="0" y="114" width="600" height="54" fill="rgba(16, 185, 129, 0.25)" />
        <ellipse cx="300" cy="142" rx="140" ry="18" fill="none" stroke="rgba(248,250,252,0.22)" strokeWidth="1.5" />

        {/* Goal Frame with Net Ripple on Goal */}
        <g className={ballState === 'goal' ? 'ss-net-ripple' : ''}>
          <rect
            x="140"
            y="14"
            width="320"
            height="100"
            fill="rgba(15, 23, 42, 0.5)"
            stroke="#F8FAFC"
            strokeWidth="4"
          />
          <line x1="204" y1="14" x2="204" y2="114" stroke="rgba(248, 250, 252, 0.16)" strokeDasharray="3 3" />
          <line x1="252" y1="14" x2="252" y2="114" stroke="rgba(248, 250, 252, 0.24)" strokeDasharray="4 4" />
          <line x1="348" y1="14" x2="348" y2="114" stroke="rgba(248, 250, 252, 0.24)" strokeDasharray="4 4" />
          <line x1="396" y1="14" x2="396" y2="114" stroke="rgba(248, 250, 252, 0.16)" strokeDasharray="3 3" />
          <line x1="140" y1="64" x2="460" y2="64" stroke="rgba(248, 250, 252, 0.14)" strokeDasharray="3 3" />
        </g>

        {ballState === 'ready' && (
          <circle
            cx={targetX}
            cy={38}
            r="14"
            fill="rgba(56, 189, 248, 0.22)"
            stroke="#38BDF8"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
        )}

        {/* Goalkeeper with Smooth Dive */}
        <g
          style={{
            transform: `translate(${keeperX}px, 78px) rotate(${
              activeDive === 'left' ? -24 : activeDive === 'right' ? 24 : 0
            }deg)`,
            transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <circle cx="0" cy="-16" r="10" fill="#FBBF24" />
          <rect x="-13" y="-4" width="26" height="27" rx="6" fill="#F43F5E" />
          <circle cx="-18" cy="-8" r="5" fill="#34D399" />
          <circle cx="18" cy="-8" r="5" fill="#34D399" />
        </g>

        {/* Animated Striker Sprite in Chosen Team Jersey */}
        <g
          key={`fb_star_${star}_${team.id}_${animKey}_${ballState}`}
          transform="translate(238, 126)"
          className={
            ballState === 'goal'
              ? isPower
                ? 'ss-siuuu-jump'
                : 'ss-messi-glide'
              : ballState === 'saved'
                ? 'ss-shake'
                : 'ss-boss-idle'
          }
        >
          <line x1="-5" y1="8" x2="-9" y2="23" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          <line
            x1="5"
            y1="8"
            x2={ballState === 'ready' ? 9 : 17}
            y2={ballState === 'ready' ? 23 : 16}
            stroke="#FFFFFF"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {ballState === 'goal' && isPower ? (
            <>
              <line x1="-10" y1="-8" x2="-24" y2="2" stroke={starProfile.skinTone} strokeWidth="4" strokeLinecap="round" />
              <line x1="10" y1="-8" x2="24" y2="2" stroke={starProfile.skinTone} strokeWidth="4" strokeLinecap="round" />
            </>
          ) : ballState === 'goal' ? (
            <>
              <line x1="-10" y1="-8" x2="-16" y2="-26" stroke={starProfile.skinTone} strokeWidth="4" strokeLinecap="round" />
              <line x1="10" y1="-8" x2="16" y2="-26" stroke={starProfile.skinTone} strokeWidth="4" strokeLinecap="round" />
            </>
          ) : (
            <>
              <line x1="-9" y1="-8" x2="-16" y2="2" stroke={starProfile.skinTone} strokeWidth="3.5" strokeLinecap="round" />
              <line x1="9" y1="-8" x2="16" y2="2" stroke={starProfile.skinTone} strokeWidth="3.5" strokeLinecap="round" />
            </>
          )}
          <rect
            x="-10"
            y="-12"
            width="20"
            height="22"
            rx="5"
            fill={team.primaryColor}
            stroke={team.accentColor}
            strokeWidth="1.5"
          />
          <text
            x="0"
            y="3"
            textAnchor="middle"
            fill={lightJersey ? '#0F172A' : '#FFFFFF'}
            fontSize="9.5"
            fontWeight="900"
            fontFamily="monospace"
          >
            {starProfile.jerseyNumber}
          </text>
          <circle cx="0" cy="-21" r="7.5" fill={starProfile.skinTone} />
          <path d="M-7 -23 L-4 -30 L0 -27 L4 -30 L7 -23 Z" fill={starProfile.hairColor} />
          <rect
            x="-38"
            y="24"
            width="76"
            height="13"
            rx="4"
            fill="rgba(15,23,42,0.92)"
            stroke={team.accentColor}
            strokeWidth="1"
          />
          <text x="0" y="33.5" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="bold">
            {team.shortCode} · {starProfile.shortLabel.toUpperCase()}
          </text>
        </g>

        {ballState === 'ready' ? (
          <circle cx="300" cy="136" r="10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" className="ss-boss-idle" />
        ) : (
          <g key={`fb_shot_${animKey}`} className="ss-ball-flight">
            <path
              d={`M 300 136 Q ${isPower ? 300 : zone === 'left' ? 355 : 245} 72 ${targetX} 36`}
              stroke={ballState === 'goal' ? team.accentColor : '#FB7185'}
              strokeWidth="3.5"
              fill="none"
              className="ss-path-draw"
            />
            <circle
              cx={targetX}
              cy={36}
              r="11"
              fill="#FFFFFF"
              stroke={ballState === 'goal' ? '#10B981' : '#E11D48'}
              strokeWidth="3"
            />
          </g>
        )}
        <ConfettiBurstSvg active={ballState === 'goal'} />
      </svg>
    </div>
  );
};

export const TrackRaceStage: React.FC<{
  heroLabel: string;
  trackDistance: number;
  rival1: number;
  rival2: number;
  isHopping: boolean;
  animKey: number;
  star?: string;
  teamId?: string;
}> = ({ heroLabel, trackDistance, rival1, rival2, isHopping, animKey, star = 'neeraj', teamId }) => {
  const starProfile = findSportStar('track', star);
  const team = findSportTeam('track', teamId || starProfile.defaultTeamId);
  return (
    <div className="rounded-2xl border border-amber-500/25 bg-[#2A1318]/85 p-4 space-y-3">
      {[
        { label: `${starProfile.shortLabel} (${team.shortCode}) · ${heroLabel}`, pct: trackDistance, bar: 'bg-amber-400', text: 'text-amber-300', isHero: true },
        { label: 'Orbit Pacer AI', pct: rival1, bar: 'bg-sky-400', text: 'text-sky-300', isHero: false },
        { label: 'Nebula Pacer AI', pct: rival2, bar: 'bg-violet-400', text: 'text-violet-300', isHero: false },
      ].map((lane) => (
        <div key={lane.label} className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className={`font-semibold ${lane.text}`}>{lane.label}</span>
            <span className="tabular-nums text-slate-300">{lane.pct}m / 100m</span>
          </div>
          <div className="h-7 rounded-full bg-slate-900/90 border border-slate-700/80 overflow-hidden relative flex items-center">
            <div
              className={`h-full rounded-full ${lane.bar} transition-all duration-300 opacity-85`}
              style={{ width: `${Math.max(6, Math.min(100, lane.pct))}%` }}
            />
            {[25, 50, 75].map((mark) => (
              <span
                key={mark}
                className="absolute top-0 bottom-0 w-0.5 bg-white/30"
                style={{ left: `${mark}%` }}
              />
            ))}
            {/* Animated Striding Sprinter Figure */}
            <div
              key={lane.isHero ? `hop_${animKey}` : undefined}
              className={`absolute flex items-center justify-center ${
                lane.isHero && isHopping ? 'ss-hurdle-hop' : 'ss-runner-stride'
              }`}
              style={{
                left: `calc(${Math.max(4, Math.min(93, lane.pct))}% - 12px)`,
                transition: 'left 320ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
                <circle cx="14" cy="5" r="3" fill={lane.isHero ? starProfile.skinTone : '#E2E8F0'} />
                <path d="M12 8 L9 14 L5 20 M12 10 L17 14 L19 20" stroke={lane.isHero ? team.primaryColor : '#38BDF8'} strokeWidth="2.5" strokeLinecap="round" fill="none" />
              </svg>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export const BasketballCourtStage: React.FC<{
  arcState: 'ready' | 'swish' | 'rimout';
  shotChoice: 2 | 3;
  animKey: number;
  star?: string;
  teamId?: string;
}> = ({ arcState, shotChoice, animKey, star = 'curry', teamId }) => {
  const starProfile = findSportStar('basketball', star);
  const team = findSportTeam('basketball', teamId || starProfile.defaultTeamId);
  return (
    <div className="relative overflow-hidden rounded-xl border border-orange-500/25 bg-[#1B100A] p-2">
      {arcState === 'swish' && (
        <div
          key={`bb_swish_${animKey}`}
          className="ss-float-popup pointer-events-none absolute right-8 top-3 z-20 rounded-lg bg-emerald-400 px-2.5 py-1 text-xs font-extrabold text-slate-950 shadow-md tabular-nums"
        >
          {starProfile.celebrationShout} +{shotChoice}!
        </div>
      )}
      {arcState === 'rimout' && (
        <div
          key={`bb_miss_${animKey}`}
          className="ss-float-popup pointer-events-none absolute right-8 top-3 z-20 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-extrabold text-white shadow-md"
        >
          RIMMED OUT!
        </div>
      )}
      <svg viewBox="0 0 600 148" className="w-full h-32 sm:h-36" aria-hidden="true">
        <rect x="20" y="118" width="560" height="10" rx="4" fill="rgba(251,146,60,0.3)" />
        {/* Hoop & Swaying Net */}
        <rect x="495" y="18" width="12" height="58" rx="2" fill="#F8FAFC" />
        <line x1="454" y1="50" x2="495" y2="50" stroke="#FB923C" strokeWidth="5" />
        <path
          d="M 458 50 L 464 74 L 486 74 L 491 50"
          fill="none"
          stroke="rgba(248,250,252,0.8)"
          strokeWidth="2"
          className={arcState === 'swish' ? 'ss-net-ripple' : ''}
        />

        {/* Animated Basketball Shooter */}
        <g
          key={`bb_player_${star}_${team.id}_${animKey}_${arcState}`}
          transform={`translate(${shotChoice === 3 ? 105 : 225}, 96)`}
          className={arcState === 'swish' ? 'ss-dunk-leap' : arcState === 'rimout' ? 'ss-shake' : 'ss-boss-idle'}
        >
          <line x1="-5" y1="8" x2="-8" y2="22" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <line x1="5" y1="8" x2="8" y2="22" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <rect x="-9" y="-12" width="18" height="21" rx="4" fill={team.primaryColor} stroke={team.accentColor} strokeWidth="1.5" />
          <text x="0" y="3" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900" fontFamily="monospace">
            {starProfile.jerseyNumber}
          </text>
          <circle cx="0" cy="-21" r="7.5" fill={starProfile.skinTone} />
          <rect x="-32" y="-36" width="64" height="12" rx="4" fill="rgba(15,23,42,0.88)" />
          <text x="0" y="-27" textAnchor="middle" fill="#FDE047" fontSize="7.5" fontWeight="bold">
            {team.shortCode} · {starProfile.shortLabel}
          </text>
        </g>

        {arcState === 'ready' && (
          <circle
            cx={shotChoice === 3 ? 132 : 252}
            cy="92"
            r="11"
            fill="#F97316"
            stroke="#7C2D12"
            strokeWidth="2"
            className="ss-boss-idle"
          />
        )}
        {arcState === 'swish' && (
          <g key={`swish_${animKey}`} className="ss-ball-flight">
            <path
              d={`M ${shotChoice === 3 ? 125 : 245} 78 Q 290 -8 474 54`}
              stroke="#34D399"
              strokeWidth="3.5"
              strokeDasharray="6 4"
              fill="none"
              className="ss-path-draw"
            />
            <circle cx="474" cy="58" r="11" fill="#F97316" stroke="#34D399" strokeWidth="3" />
          </g>
        )}
        {arcState === 'rimout' && (
          <g key={`rim_${animKey}`} className="ss-shake">
            <path d="M 140 86 Q 310 12 454 46" stroke="#FB7185" strokeWidth="3" strokeDasharray="5 4" fill="none" />
            <circle cx="430" cy="72" r="11" fill="#F97316" stroke="#FB7185" strokeWidth="3" />
          </g>
        )}
        <ConfettiBurstSvg active={arcState === 'swish'} />
      </svg>
    </div>
  );
};

export const BadmintonCourtStage: React.FC<{
  shuttleFx: 'ready' | 'winner' | 'fault';
  shotPts: 2 | 3 | 4;
  animKey: number;
  star?: string;
  teamId?: string;
}> = ({ shuttleFx, shotPts, animKey, star = 'sindhu', teamId }) => {
  const starProfile = findSportStar('badminton', star);
  const team = findSportTeam('badminton', teamId || starProfile.defaultTeamId);
  return (
    <div className="relative overflow-hidden rounded-xl border border-teal-500/25 bg-[#041815] p-2">
      {shuttleFx === 'winner' && (
        <div
          key={`bad_win_${animKey}`}
          className="ss-float-popup pointer-events-none absolute right-8 top-3 z-20 rounded-lg bg-teal-400 px-2.5 py-1 text-xs font-extrabold text-slate-950 shadow-md tabular-nums"
        >
          {starProfile.celebrationShout} +{shotPts}!
        </div>
      )}
      <svg viewBox="0 0 600 132" className="w-full h-28 sm:h-32" aria-hidden="true">
        <rect x="40" y="24" width="520" height="84" fill="rgba(20,184,166,0.12)" stroke="#2DD4BF" strokeWidth="2" />
        <line x1="300" y1="16" x2="300" y2="112" stroke="#F8FAFC" strokeWidth="3" strokeDasharray="4 3" />

        {/* Animated Shuttler with Racket */}
        <g
          key={`bad_player_${star}_${team.id}_${animKey}_${shuttleFx}`}
          transform="translate(125, 72)"
          className={shuttleFx === 'winner' ? 'ss-smash-leap' : shuttleFx === 'fault' ? 'ss-shake' : 'ss-boss-idle'}
        >
          <rect x="-8" y="-12" width="16" height="19" rx="4" fill={team.primaryColor} stroke={team.accentColor} strokeWidth="1.4" />
          <text x="0" y="1" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900" fontFamily="monospace">
            {starProfile.jerseyNumber}
          </text>
          <circle cx="0" cy="-19" r="6.5" fill={starProfile.skinTone} />
          {/* Racket */}
          <line x1="10" y1="-8" x2="24" y2="-24" stroke="#E2E8F0" strokeWidth="2" />
          <ellipse cx="28" cy="-28" rx="6" ry="9" transform="rotate(35 28 -28)" fill="none" stroke="#34D399" strokeWidth="2" />
          <text x="0" y="22" textAnchor="middle" fill="#99F6E4" fontSize="8" fontWeight="bold">
            {team.shortCode} · {starProfile.shortLabel}
          </text>
        </g>

        {shuttleFx === 'ready' && <circle cx="165" cy="52" r="7" fill="#FDE047" className="ss-boss-idle" />}
        {shuttleFx === 'winner' && (
          <g key={`bwin_${animKey}`} className="ss-ball-flight">
            <path d="M 155 44 Q 300 4 495 76" stroke="#34D399" strokeWidth="3.5" strokeDasharray="5 4" fill="none" className="ss-path-draw" />
            <polygon points="488,72 502,76 492,84" fill="#F8FAFC" />
            <circle cx="497" cy="76" r="5" fill="#FDE047" stroke="#34D399" strokeWidth="2" />
          </g>
        )}
        {shuttleFx === 'fault' && (
          <g key={`bflt_${animKey}`} className="ss-shake">
            <path d="M 155 56 Q 240 28 292 54" stroke="#FB7185" strokeWidth="3" strokeDasharray="4 4" fill="none" />
            <circle cx="292" cy="54" r="7" fill="#FB7185" />
          </g>
        )}
        <ConfettiBurstSvg active={shuttleFx === 'winner'} />
      </svg>
    </div>
  );
};

export const CinemaReelVisualizer: React.FC<{
  reelNum: number;
  totalReels: number;
  boxOfficeCr: number;
  targetCr: number;
  conceptTag: string;
}> = ({ reelNum, totalReels, boxOfficeCr, targetCr, conceptTag }) => (
  <div className="rounded-2xl border border-fuchsia-500/25 bg-[#16081D]/90 p-4 space-y-3">
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        {/* Spinning Projector Film Reels */}
        <svg viewBox="0 0 80 40" className="w-16 h-8 shrink-0" aria-hidden="true">
          <g className="ss-reel-spin" style={{ transformOrigin: '20px 20px' }}>
            <circle cx="20" cy="20" r="14" fill="#2e1065" stroke="#e879f9" strokeWidth="2" />
            <circle cx="20" cy="12" r="3" fill="#f0abfc" />
            <circle cx="20" cy="28" r="3" fill="#f0abfc" />
            <circle cx="12" cy="20" r="3" fill="#f0abfc" />
            <circle cx="28" cy="20" r="3" fill="#f0abfc" />
          </g>
          <g className="ss-reel-spin" style={{ transformOrigin: '54px 20px' }}>
            <circle cx="54" cy="20" r="14" fill="#2e1065" stroke="#f472b6" strokeWidth="2" />
            <circle cx="54" cy="12" r="3" fill="#fbcfe8" />
            <circle cx="54" cy="28" r="3" fill="#fbcfe8" />
            <circle cx="46" cy="20" r="3" fill="#fbcfe8" />
            <circle cx="62" cy="20" r="3" fill="#fbcfe8" />
          </g>
        </svg>
        <div className="text-xs text-fuchsia-200">
          <div className="font-bold">Scene Reel {reelNum} of {totalReels}</div>
          <div className="text-fuchsia-300/80">{conceptTag}</div>
        </div>
      </div>
      <span className="text-xs font-bold text-amber-300 tabular-nums">
        {Math.min(100, Math.round((boxOfficeCr / targetCr) * 100))}% Target
      </span>
    </div>
    <div className="h-3 rounded-full bg-slate-900 border border-slate-700 overflow-hidden">
      <div
        className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 via-pink-500 to-amber-400 transition-all duration-300"
        style={{ width: `${Math.min(100, (boxOfficeCr / targetCr) * 100)}%` }}
      />
    </div>
  </div>
);

export const EscapeVaultStage: React.FC<{
  digits: Array<number | null>;
  activeDialIdx: number;
  alarmStrikes: number;
  maxStrikes: number;
  unlocked: boolean;
}> = ({ digits, activeDialIdx, alarmStrikes, maxStrikes, unlocked }) => {
  const solvedCount = digits.filter((d) => d !== null).length;
  return (
    <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-slate-950 via-[#0f172a] to-[#1e1b4b] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-amber-300 tracking-wide uppercase">
          {unlocked ? 'Vault Steel Bolts Retracted — Unlocked!' : `Security Lock ${solvedCount} / 4 Digits Cracked`}
        </span>
        <span className="font-semibold text-rose-300 tabular-nums">
          Alarm Strikes: {alarmStrikes} / {maxStrikes}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Animated Titanium Vault Door SVG */}
        <div className="md:col-span-4 flex justify-center">
          <svg viewBox="0 0 140 140" className="w-28 h-28 sm:w-32 sm:h-32" aria-hidden="true">
            <rect x="12" y="12" width="116" height="116" rx="18" fill="#0f172a" stroke={unlocked ? '#34d399' : '#f59e0b'} strokeWidth="3.5" />
            {/* 4 Retractable Steel Bolts */}
            {[32, 54, 86, 108].map((yPos, i) => {
              const boltOpen = digits[i] !== null;
              return (
                <rect
                  key={yPos}
                  x={boltOpen ? 6 : 16}
                  y={yPos - 4}
                  width="18"
                  height="8"
                  rx="3"
                  fill={boltOpen ? '#34d399' : '#94a3b8'}
                  className="transition-all duration-300"
                />
              );
            })}
            {/* Central Combination Wheel */}
            <g
              className="transition-transform duration-500"
              style={{ transformOrigin: '76px 70px', transform: `rotate(${solvedCount * 90}deg)` }}
            >
              <circle cx="76" cy="70" r="34" fill="#1e293b" stroke={unlocked ? '#34d399' : '#fbbf24'} strokeWidth="3" />
              <line x1="76" y1="36" x2="76" y2="104" stroke="#64748b" strokeWidth="3" />
              <line x1="42" y1="70" x2="110" y2="70" stroke="#64748b" strokeWidth="3" />
              <circle cx="76" cy="70" r="11" fill={unlocked ? '#10b981' : '#f59e0b'} />
            </g>
          </svg>
        </div>

        {/* 4 Mechanical Tumbler Dials */}
        <div className="md:col-span-8 grid grid-cols-4 gap-2 sm:gap-3">
          {digits.map((val, idx) => {
            const isActive = idx === activeDialIdx && !unlocked;
            const isLocked = val !== null;
            return (
              <div
                key={idx}
                className={`rounded-xl border p-3 text-center transition-all ${
                  isLocked
                    ? 'border-emerald-400 bg-emerald-500/15 shadow-[0_0_16px_-4px_rgba(16,185,129,0.5)]'
                    : isActive
                      ? 'border-amber-400 bg-amber-500/15 ring-2 ring-amber-400/30'
                      : 'border-slate-700 bg-slate-900/80'
                }`}
              >
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Dial {idx + 1}
                </div>
                <div className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums mt-1 text-white">
                  {val !== null ? val : isActive ? '?' : '·'}
                </div>
                <div className="text-[10px] font-semibold mt-1 text-emerald-300">
                  {isLocked ? 'Cracked' : isActive ? 'Active' : 'Locked'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const ScrambleRocketStage: React.FC<{
  solvedCount: number;
  targetSolved: number;
  combo: number;
  boostFx: boolean;
}> = ({ solvedCount, targetSolved, combo, boostFx }) => {
  const pct = Math.min(100, Math.round((solvedCount / Math.max(1, targetSolved)) * 100));
  const altitudeMeters = solvedCount * 400;
  return (
    <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-[#060b1e] via-[#0f172a] to-[#1e1b4b] p-4 space-y-3 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-sky-300">
          Orbital Altitude: <span className="tabular-nums text-white">{altitudeMeters}m</span> / {targetSolved * 400}m
        </span>
        <span className="font-semibold text-amber-300 tabular-nums">
          Streak Boost: x{Math.max(1, combo)}
        </span>
      </div>

      {/* Horizontal Flight Corridor */}
      <div className="relative h-14 rounded-xl bg-slate-950/90 border border-slate-800 overflow-hidden flex items-center px-3">
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-600/25 via-sky-500/25 to-emerald-400/25 transition-all duration-500"
          style={{ width: `${Math.max(6, pct)}%` }}
        />
        <div
          className={`relative z-10 transition-all duration-500 flex items-center ${boostFx ? 'scale-110' : ''}`}
          style={{ marginLeft: `calc(${Math.min(86, Math.max(2, pct * 0.86))}%)` }}
        >
          <svg viewBox="0 0 60 32" className="w-12 h-7" aria-hidden="true">
            {/* Exhaust Flame */}
            <polygon points="4,16 16,11 16,21" fill={combo >= 2 ? '#fbbf24' : '#38bdf8'} />
            {/* Rocket Body */}
            <path d="M 16 10 H 42 L 56 16 L 42 22 H 16 Z" fill="#f8fafc" stroke="#38bdf8" strokeWidth="1.5" />
            <circle cx="34" cy="16" r="3.5" fill="#6366f1" />
          </svg>
        </div>
        <div className="ml-auto text-[10px] font-bold text-emerald-300 pr-1 z-10">ORBIT</div>
      </div>
    </div>
  );
};

export interface HotSeatRung {
  rung: number;
  ptsLabel: string;
  tier: 'Easy' | 'Medium' | 'Hard';
  safeHaven?: boolean;
  xpTotal: number;
  coinsTotal: number;
}

export const HOTSEAT_LADDER_RUNGS: HotSeatRung[] = [
  { rung: 1, ptsLabel: '1,000', tier: 'Easy', xpTotal: 10, coinsTotal: 8 },
  { rung: 2, ptsLabel: '2,500', tier: 'Easy', xpTotal: 14, coinsTotal: 10 },
  { rung: 3, ptsLabel: '5,000', tier: 'Easy', xpTotal: 18, coinsTotal: 14 },
  { rung: 4, ptsLabel: '10,000', tier: 'Medium', safeHaven: true, xpTotal: 25, coinsTotal: 18 },
  { rung: 5, ptsLabel: '25,000', tier: 'Medium', xpTotal: 32, coinsTotal: 24 },
  { rung: 6, ptsLabel: '50,000', tier: 'Medium', xpTotal: 42, coinsTotal: 32 },
  { rung: 7, ptsLabel: '75,000', tier: 'Hard', xpTotal: 52, coinsTotal: 40 },
  { rung: 8, ptsLabel: '1,00,000', tier: 'Hard', xpTotal: 65, coinsTotal: 50 },
];

export const MillionaireHotSeatStage: React.FC<{
  currentRungIdx: number;
  status: 'thinking' | 'locked_good' | 'locked_bad' | 'won';
  animKey: number;
}> = ({ currentRungIdx, status, animKey }) => {
  const activeRung = HOTSEAT_LADDER_RUNGS[Math.min(currentRungIdx, HOTSEAT_LADDER_RUNGS.length - 1)];
  const passedCount = status === 'won' ? HOTSEAT_LADDER_RUNGS.length : currentRungIdx;
  return (
    <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-b from-[#0a0f2c] via-[#091230] to-[#050814] p-4 space-y-3 relative overflow-hidden">
      {/* Spotlight Beams SVG */}
      <svg viewBox="0 0 600 96" className="w-full h-20 sm:h-24" aria-hidden="true">
        <defs>
          <linearGradient id="hotseatBeam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={status === 'locked_bad' ? '#fb7185' : '#fbbf24'} stopOpacity="0.34" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points="140,0 245,96 75,96" fill="url(#hotseatBeam)" />
        <polygon points="460,0 525,96 355,96" fill="url(#hotseatBeam)" />
        {/* Center Hot-Seat Spotlight */}
        <polygon points="300,0 385,96 215,96" fill="url(#hotseatBeam)" />
        <ellipse
          cx="300"
          cy="82"
          rx="125"
          ry="10"
          fill={status === 'locked_good' || status === 'won' ? 'rgba(52,211,153,0.28)' : 'rgba(251,191,36,0.22)'}
          stroke={status === 'locked_bad' ? '#fb7185' : '#fbbf24'}
          strokeWidth="1.5"
        />
        {/* Hot-Seat Podium Icon */}
        <g
          key={`hs_chair_${animKey}_${status}`}
          transform="translate(300, 52)"
          className={status === 'locked_good' || status === 'won' ? 'ss-pop' : status === 'locked_bad' ? 'ss-shake' : 'ss-boss-idle'}
        >
          <path d="M -22 18 L 22 18 L 16 0 L -16 0 Z" fill="#1e293b" stroke="#fbbf24" strokeWidth="2" />
          <circle cx="0" cy="-14" r="11" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2" />
          <text x="0" y="-10" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="900" fontFamily="monospace">
            #{activeRung.rung}
          </text>
        </g>
        <ConfettiBurstSvg active={status === 'locked_good' || status === 'won'} />
      </svg>

      {/* 8-Rung Compact Prize Ladder */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
        {HOTSEAT_LADDER_RUNGS.map((item, idx) => {
          const isCurrent = idx === currentRungIdx && status !== 'won';
          const isCleared = idx < passedCount;
          return (
            <div
              key={item.rung}
              className={`rounded-lg border px-2 py-1.5 text-center transition-all tabular-nums ${
                isCurrent
                  ? 'border-amber-400 bg-amber-500/25 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.35)]'
                  : isCleared
                    ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                    : item.safeHaven
                      ? 'border-sky-400/45 bg-sky-500/10 text-sky-200'
                      : 'border-slate-700/80 bg-slate-900/70 text-slate-400'
              }`}
            >
              <div className="text-[9px] font-semibold uppercase tracking-wide flex items-center justify-center gap-1">
                <span>Q{item.rung}</span>
                {item.safeHaven && <span className="text-sky-300">· Safe</span>}
              </div>
              <div className="text-xs font-extrabold text-white mt-0.5">{item.ptsLabel}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

