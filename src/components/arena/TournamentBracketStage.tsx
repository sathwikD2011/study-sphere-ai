import React from 'react';
import { CheckCircle2, Flame, Play, RotateCcw, Sparkles, Swords, Trophy, XCircle } from 'lucide-react';
import type { ArenaSportKey, TournamentMatchup } from '../../data/sportsRoster';
import { findSportStar, findSportTeam } from '../../data/sportsRoster';
import { SportStarAvatar, TeamCrestBadge } from './ArenaBattleVisuals';

export interface TournamentRoundOutcome {
  roundIndex: number;
  won: boolean;
  userScoreText: string;
  rivalScoreText: string;
  xpEarned?: number;
  coinsEarned?: number;
}

interface TournamentBracketStageProps {
  sport: ArenaSportKey;
  userStarId: string;
  userTeamId: string;
  rounds: TournamentMatchup[];
  currentRoundIdx: number;
  outcomes: TournamentRoundOutcome[];
  eliminated: boolean;
  champion: boolean;
  loadingAi: boolean;
  onStartRound: (useAi: boolean) => void;
  onRestartTournament: () => void;
  onExitTournament: () => void;
}

const SPORT_LABELS: Record<ArenaSportKey, string> = {
  cricket: 'Cricket Super Over Cup',
  football: 'Football Champions Shootout Cup',
  basketball: 'Basketball Hoops Trophy',
  badminton: 'Badminton Smash Open',
  track: 'Track & Field Grand Prix',
};

export const TournamentBracketStage: React.FC<TournamentBracketStageProps> = ({
  sport,
  userStarId,
  userTeamId,
  rounds,
  currentRoundIdx,
  outcomes,
  eliminated,
  champion,
  loadingAi,
  onStartRound,
  onRestartTournament,
  onExitTournament,
}) => {
  const userStar = findSportStar(sport, userStarId);
  const userTeam = findSportTeam(sport, userTeamId);
  const activeMatch = rounds[currentRoundIdx];

  return (
    <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-b from-[#0E142B] via-[#0A1022] to-[#050814] text-white p-5 sm:p-7 space-y-6 shadow-2xl">
      {/* Cup Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-amber-500/20">
        <div className="flex items-center gap-3.5">
          <div className={`w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/45 flex items-center justify-center shrink-0 ${champion ? 'ss-trophy-glow' : ''}`}>
            <Trophy className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Study Sphere Knockout Tournament
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              {SPORT_LABELS[sport]}
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Representing <span className="font-semibold text-white">{userTeam.name}</span> with{' '}
              <span className="font-semibold text-amber-300">{userStar.name}</span> · 3 Knockout Rounds
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl bg-slate-900/90 border border-slate-700/80 px-3.5 py-2 self-start md:self-auto">
          <TeamCrestBadge sport={sport} teamId={userTeam.id} size={30} />
          <SportStarAvatar sport={sport} starId={userStar.id} teamId={userTeam.id} size={36} />
          <div className="text-xs">
            <div className="font-bold text-white">{userStar.shortLabel}</div>
            <div className="text-[11px] text-slate-400">{userTeam.shortCode} Captain</div>
          </div>
        </div>
      </div>

      {/* 3-Round Visual Bracket */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {rounds.map((match, idx) => {
          const outcome = outcomes.find((o) => o.roundIndex === idx);
          const isCurrent = !champion && !eliminated && idx === currentRoundIdx;
          const isFuture = !outcome && idx > currentRoundIdx;
          const diffTone =
            match.difficulty === 'Hard'
              ? 'text-rose-300 bg-rose-500/15 border-rose-400/35'
              : match.difficulty === 'Medium'
                ? 'text-amber-300 bg-amber-500/15 border-amber-400/35'
                : 'text-emerald-300 bg-emerald-500/15 border-emerald-400/35';

          return (
            <div
              key={match.roundName}
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                outcome?.won
                  ? 'border-emerald-400/60 bg-emerald-950/30'
                  : outcome && !outcome.won
                    ? 'border-rose-500/50 bg-rose-950/30'
                    : isCurrent
                      ? 'border-amber-400 bg-amber-500/10 ring-2 ring-amber-400/30 shadow-[0_0_24px_-6px_rgba(251,191,36,0.45)]'
                      : 'border-slate-800 bg-slate-900/60 opacity-70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
                  {idx + 1}. {match.roundName}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${diffTone}`}>
                  {match.difficulty} · {match.difficulty === 'Hard' ? '45s' : match.difficulty === 'Medium' ? '30s' : '20s'}/Q
                </span>
              </div>

              {/* Head-to-head Teams */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-950/80 border border-slate-800 px-3 py-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <TeamCrestBadge sport={sport} teamId={userTeam.id} size={22} />
                    <SportStarAvatar sport={sport} starId={userStar.id} teamId={userTeam.id} size={26} />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{userTeam.shortCode} · {userStar.shortLabel}</div>
                      <div className="text-[10px] text-sky-300">Your Squad</div>
                    </div>
                  </div>
                  {outcome && (
                    <span className="text-xs font-extrabold tabular-nums text-white">{outcome.userScoreText}</span>
                  )}
                </div>

                <div className="flex items-center justify-center text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  VS
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-950/80 border border-slate-800 px-3 py-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <TeamCrestBadge sport={sport} teamId={match.rivalTeam.id} size={22} />
                    <SportStarAvatar sport={sport} starId={match.rivalStar.id} teamId={match.rivalTeam.id} size={26} />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-100 truncate">
                        {match.rivalTeam.shortCode} · {match.rivalStar.shortLabel}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">{match.rivalTeam.name}</div>
                    </div>
                  </div>
                  {outcome && (
                    <span className="text-xs font-extrabold tabular-nums text-slate-300">{outcome.rivalScoreText}</span>
                  )}
                </div>
              </div>

              {/* Footer Status */}
              <div className="pt-1 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                {outcome ? (
                  outcome.won ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Qualified!{outcome.xpEarned ? ` (+${outcome.xpEarned} XP)` : ''}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-bold text-rose-300">
                      <XCircle className="w-3.5 h-3.5" />
                      Knocked Out{outcome.xpEarned ? ` (+${outcome.xpEarned} XP)` : ''}
                    </span>
                  )
                ) : isCurrent ? (
                  <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                    <Flame className="w-3.5 h-3.5" />
                    Ready to Kick Off
                  </span>
                ) : isFuture ? (
                  <span className="text-slate-400">Awaiting previous round</span>
                ) : (
                  <span className="text-slate-500">Locked</span>
                )}
                <span className="text-slate-400 tabular-nums">{match.questionsPerMatch} Qs</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Champion Celebration or Active Match Launch */}
      {champion ? (
        <div className="rounded-2xl border border-amber-400/60 bg-gradient-to-r from-amber-500/20 via-emerald-500/15 to-sky-500/20 p-5 text-center space-y-3 ss-pop">
          <div className="w-16 h-16 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center mx-auto ss-trophy-glow">
            <Trophy className="w-9 h-9" />
          </div>
          <h3 className="font-display text-2xl font-extrabold text-amber-200">
            {userTeam.name} Are Champions!
          </h3>
          <p className="text-xs sm:text-sm text-slate-200 max-w-xl mx-auto">
            {userStar.name} led {userTeam.shortCode} past Quarterfinal, Semifinal, and Grand Final victories (+60 XP &amp; +50 Sphere Coins awarded)!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onRestartTournament}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-5 py-2.5 text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Play New Tournament Cup
            </button>
            <button
              type="button"
              onClick={onExitTournament}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-600 px-5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              Back to Arena Lobby
            </button>
          </div>
        </div>
      ) : eliminated ? (
        <div className="rounded-2xl border border-rose-500/45 bg-rose-950/35 p-5 text-center space-y-3">
          <h3 className="font-display text-lg font-bold text-rose-200">
            Eliminated in {rounds[currentRoundIdx]?.roundName || 'Tournament'}
          </h3>
          <p className="text-xs text-slate-300">
            Great battle by {userStar.shortLabel} &amp; {userTeam.name}! Regroup and start a fresh knockout bracket.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onRestartTournament}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white px-5 py-2.5 text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Restart Knockout Cup
            </button>
            <button
              type="button"
              onClick={onExitTournament}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-600 px-5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              Back to Arena Lobby
            </button>
          </div>
        </div>
      ) : activeMatch ? (
        <div className="rounded-2xl border border-slate-700/80 bg-slate-900/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Swords className="w-6 h-6 text-amber-400 shrink-0" />
            <div>
              <div className="text-sm font-bold text-white">
                Up Next: {activeMatch.roundName} vs {activeMatch.rivalTeam.name} ({activeMatch.rivalStar.shortLabel})
              </div>
              <div className="text-xs text-slate-300 mt-0.5">
                Difficulty: <span className="font-semibold text-amber-300">{activeMatch.difficulty}</span> ·{' '}
                {activeMatch.questionsPerMatch} questions with{' '}
                <span className="tabular-nums font-semibold">
                  {activeMatch.difficulty === 'Hard' ? '45s' : activeMatch.difficulty === 'Medium' ? '30s' : '20s'}
                </span>{' '}
                per question timer.
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={loadingAi}
              onClick={() => onStartRound(false)}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-5 py-2.5 text-xs font-extrabold cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-current" />
              Start {activeMatch.roundName}
            </button>
            <button
              type="button"
              disabled={loadingAi}
              onClick={() => onStartRound(true)}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 px-4 py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {loadingAi ? 'Loading AI...' : 'AI Questions'}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
