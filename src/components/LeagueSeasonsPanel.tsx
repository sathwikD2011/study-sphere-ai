import React, { useMemo, useState } from 'react';
import { Award, Building2, CalendarClock, Flame, Shield, Swords, Trophy, Users } from 'lucide-react';
import type { PublicProfile, UserProfile } from '../types/studySphere';
import {
  computeClassLeagueStandings,
  computeSchoolLeagueStandings,
  getCurrentLeagueSeason,
  getDivisionProgress,
  type LeagueDivisionTier,
} from '../data/leagueSeasons';

interface LeagueSeasonsPanelProps {
  profile: UserProfile;
  leaderboard: PublicProfile[];
  onPlayQualifier?: (mode: 'tournament' | 'boss') => void;
}

const DIVISION_STYLE: Record<LeagueDivisionTier, string> = {
  Bronze: 'text-amber-700 dark:text-amber-300',
  Silver: 'text-slate-600 dark:text-slate-300',
  Gold: 'text-yellow-600 dark:text-yellow-300',
  Diamond: 'text-sky-600 dark:text-sky-300',
  Grandmaster: 'text-fuchsia-600 dark:text-fuchsia-300',
};

export const LeagueSeasonsPanel: React.FC<LeagueSeasonsPanelProps> = ({
  profile,
  leaderboard,
  onPlayQualifier,
}) => {
  const [leagueTab, setLeagueTab] = useState<'schools' | 'classes'>('schools');

  const season = useMemo(() => getCurrentLeagueSeason(), []);
  const schoolStandings = useMemo(
    () => computeSchoolLeagueStandings(leaderboard, profile),
    [leaderboard, profile]
  );
  const classStandings = useMemo(
    () => computeClassLeagueStandings(leaderboard, profile),
    [leaderboard, profile]
  );

  const userSchoolStanding = schoolStandings.find((s) => s.isUserSchool) || schoolStandings[0];
  const userSchoolRank =
    schoolStandings.findIndex((s) => s.isUserSchool) >= 0
      ? schoolStandings.findIndex((s) => s.isUserSchool) + 1
      : 1;
  const userClassStanding = classStandings.find((c) => c.isUserClass) || classStandings[0];
  const userClassRank =
    classStandings.findIndex((c) => c.isUserClass) >= 0
      ? classStandings.findIndex((c) => c.isUserClass) + 1
      : 1;

  const activeStandingPoints =
    leagueTab === 'schools'
      ? userSchoolStanding?.leaguePoints || 0
      : userClassStanding?.leaguePoints || 0;
  const divisionProgress = useMemo(
    () => getDivisionProgress(activeStandingPoints),
    [activeStandingPoints]
  );

  return (
    <section className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
      {/* Season Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300 uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span>{season.title}</span>
            <span className="text-slate-400">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums text-slate-600 dark:text-slate-300">
              <CalendarClock className="w-3.5 h-3.5 text-sky-500" />
              {season.weekLabel} ({season.daysRemaining}d left)
            </span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            School-vs-School &amp; Class League Standings
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {season.subtitle}
          </p>
        </div>

        {onPlayQualifier && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onPlayQualifier('tournament')}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Swords className="w-4 h-4" />
              Play League Qualifier Match
            </button>
            <button
              type="button"
              onClick={() => onPlayQualifier('boss')}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              Boss Arena Qualifier
            </button>
          </div>
        )}
      </div>

      {/* Standing & Division Progress Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-indigo-500" />
            Your School Standing
          </div>
          <div className="text-base font-bold text-slate-900 dark:text-white truncate">
            #{userSchoolRank} · {userSchoolStanding?.schoolName}
          </div>
          <div className="text-xs font-semibold tabular-nums flex items-center gap-2">
            <span className={DIVISION_STYLE[userSchoolStanding?.division || 'Bronze']}>
              {userSchoolStanding?.division} Division
            </span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-600 dark:text-slate-300">
              {userSchoolStanding?.leaguePoints.toLocaleString()} LP
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-emerald-500" />
            Your Class Division
          </div>
          <div className="text-base font-bold text-slate-900 dark:text-white truncate">
            #{userClassRank} · {userClassStanding?.classLabel}
          </div>
          <div className="text-xs font-semibold tabular-nums flex items-center gap-2">
            <span className={DIVISION_STYLE[userClassStanding?.division || 'Bronze']}>
              {userClassStanding?.division} Division
            </span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-600 dark:text-slate-300">
              {userClassStanding?.weeklyXp.toLocaleString()} Weekly XP
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-sky-500" />
              Promotion Tracker
            </span>
            <span className={`font-bold ${DIVISION_STYLE[divisionProgress.currentTier]}`}>
              {divisionProgress.currentTier}
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 transition-all"
              style={{ width: `${divisionProgress.progressPct}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {divisionProgress.nextTier
              ? `${divisionProgress.pointsToNext.toLocaleString()} LP needed for ${divisionProgress.nextTier} Division`
              : 'Top Grandmaster Division unlocked!'}
          </div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setLeagueTab('schools')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              leagueTab === 'schools'
                ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            School-vs-School Premier League
          </button>
          <button
            type="button"
            onClick={() => setLeagueTab('classes')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              leagueTab === 'classes'
                ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Class-vs-Class Division
          </button>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Award className="w-3.5 h-3.5 text-amber-500" />
          Weekly League Points = Weekly XP + 15% Total XP + Active Scholars
        </div>
      </div>

      {/* Tabulated League Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        {leagueTab === 'schools' ? (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Rank</th>
                <th className="py-2.5 px-3 font-semibold">School &amp; Board</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Division</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Scholars</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Avg Level</th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">Weekly XP</th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">League Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {schoolStandings.map((row, idx) => (
                <tr
                  key={row.id}
                  className={
                    row.isUserSchool
                      ? 'bg-indigo-500/10 dark:bg-indigo-500/15 font-medium'
                      : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                  }
                >
                  <td className="py-3 px-3 font-bold tabular-nums text-slate-900 dark:text-white">
                    #{idx + 1}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900 dark:text-white flex flex-wrap items-center gap-1.5">
                      <span>{row.schoolName}</span>
                      {row.isUserSchool && (
                        <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                          · Your School
                        </span>
                      )}
                      {row.isBenchmark && (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          · Regional Rival
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {row.board}
                    </div>
                  </td>
                  <td className={`py-3 px-3 font-bold whitespace-nowrap ${DIVISION_STYLE[row.division]}`}>
                    {row.division}
                  </td>
                  <td className="py-3 px-3 tabular-nums text-slate-700 dark:text-slate-300">
                    {row.scholarsCount}
                  </td>
                  <td className="py-3 px-3 tabular-nums text-slate-700 dark:text-slate-300">
                    Lv.{row.avgLevel}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                    {row.weeklyXp.toLocaleString()} XP
                  </td>
                  <td className="py-3 px-3 text-right font-bold tabular-nums text-indigo-600 dark:text-indigo-300">
                    {row.leaguePoints.toLocaleString()} LP
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Rank</th>
                <th className="py-2.5 px-3 font-semibold">Class &amp; Section</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Division</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Scholars</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Avg Level</th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">Weekly XP</th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">League Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {classStandings.map((row, idx) => (
                <tr
                  key={row.id}
                  className={
                    row.isUserClass
                      ? 'bg-emerald-500/10 dark:bg-emerald-500/15 font-medium'
                      : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                  }
                >
                  <td className="py-3 px-3 font-bold tabular-nums text-slate-900 dark:text-white">
                    #{idx + 1}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900 dark:text-white flex flex-wrap items-center gap-1.5">
                      <span>{row.classLabel}</span>
                      {row.isUserClass && (
                        <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
                          · Your Class
                        </span>
                      )}
                      {row.isBenchmark && (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          · Peer Division
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {row.schoolLabel}
                    </div>
                  </td>
                  <td className={`py-3 px-3 font-bold whitespace-nowrap ${DIVISION_STYLE[row.division]}`}>
                    {row.division}
                  </td>
                  <td className="py-3 px-3 tabular-nums text-slate-700 dark:text-slate-300">
                    {row.scholarsCount}
                  </td>
                  <td className="py-3 px-3 tabular-nums text-slate-700 dark:text-slate-300">
                    Lv.{row.avgLevel}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                    {row.weeklyXp.toLocaleString()} XP
                  </td>
                  <td className="py-3 px-3 text-right font-bold tabular-nums text-emerald-600 dark:text-emerald-300">
                    {row.leaguePoints.toLocaleString()} LP
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
};
