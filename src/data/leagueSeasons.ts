import type { PublicProfile, UserProfile } from '../types/studySphere';

export type LeagueDivisionTier = 'Bronze' | 'Silver' | 'Gold' | 'Diamond' | 'Grandmaster';

export interface LeagueSeasonInfo {
  seasonNumber: number;
  title: string;
  subtitle: string;
  weekLabel: string;
  daysRemaining: number;
  qualifierXpBonus: number;
}

export interface SchoolLeagueStanding {
  id: string;
  schoolName: string;
  board: string;
  scholarsCount: number;
  totalXp: number;
  weeklyXp: number;
  avgLevel: number;
  leaguePoints: number;
  division: LeagueDivisionTier;
  isUserSchool: boolean;
  isBenchmark?: boolean;
}

export interface ClassLeagueStanding {
  id: string;
  classLabel: string;
  schoolLabel: string;
  scholarsCount: number;
  totalXp: number;
  weeklyXp: number;
  avgLevel: number;
  leaguePoints: number;
  division: LeagueDivisionTier;
  isUserClass: boolean;
  isBenchmark?: boolean;
}

export const DIVISION_THRESHOLDS: Array<{ tier: LeagueDivisionTier; minPoints: number; nextTier?: LeagueDivisionTier; nextMin?: number }> = [
  { tier: 'Bronze', minPoints: 0, nextTier: 'Silver', nextMin: 500 },
  { tier: 'Silver', minPoints: 500, nextTier: 'Gold', nextMin: 1200 },
  { tier: 'Gold', minPoints: 1200, nextTier: 'Diamond', nextMin: 2500 },
  { tier: 'Diamond', minPoints: 2500, nextTier: 'Grandmaster', nextMin: 4500 },
  { tier: 'Grandmaster', minPoints: 4500 },
];

export function resolveLeagueDivision(points: number): LeagueDivisionTier {
  if (points >= 4500) return 'Grandmaster';
  if (points >= 2500) return 'Diamond';
  if (points >= 1200) return 'Gold';
  if (points >= 500) return 'Silver';
  return 'Bronze';
}

export function getDivisionProgress(points: number): {
  currentTier: LeagueDivisionTier;
  nextTier: LeagueDivisionTier | null;
  pointsToNext: number;
  progressPct: number;
} {
  const tier = resolveLeagueDivision(points);
  const meta = DIVISION_THRESHOLDS.find((d) => d.tier === tier) || DIVISION_THRESHOLDS[0];
  if (!meta.nextTier || meta.nextMin === undefined) {
    return {
      currentTier: tier,
      nextTier: null,
      pointsToNext: 0,
      progressPct: 100,
    };
  }
  const span = Math.max(1, meta.nextMin - meta.minPoints);
  const earnedInTier = Math.max(0, points - meta.minPoints);
  return {
    currentTier: tier,
    nextTier: meta.nextTier,
    pointsToNext: Math.max(0, meta.nextMin - points),
    progressPct: Math.min(100, Math.round((earnedInTier / span) * 100)),
  };
}

export function getCurrentLeagueSeason(now = new Date()): LeagueSeasonInfo {
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  const weekOfYear = Math.max(1, Math.ceil(dayOfYear / 7));
  const dayOfWeek = now.getDay(); // 0=Sun..6=Sat
  const daysRemaining = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  const monthLabel = monthNames[now.getMonth()] || 'Current';

  return {
    seasonNumber: Math.max(1, now.getMonth() + 1),
    title: `Season ${now.getMonth() + 1} · ${monthLabel} Scholars Premier League`,
    subtitle: 'Weekly inter-school & inter-section championship powered by XP, streaks, and Arena Qualifier matches.',
    weekLabel: `Week ${weekOfYear} Matchday`,
    daysRemaining,
    qualifierXpBonus: 80,
  };
}

function formatSchoolDisplayName(schoolId: string | undefined, fallbackName?: string): string {
  if (fallbackName && fallbackName.trim()) return fallbackName.trim();
  const raw = (schoolId || '').trim();
  if (!raw || raw === 'independent' || raw === 'demo-school') {
    return raw === 'demo-school' ? 'Study Sphere Demo Academy' : 'Independent Scholars Guild';
  }
  return raw
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function buildCombinedScholarPool(leaderboard: PublicProfile[], profile: UserProfile): PublicProfile[] {
  const seen = new Set<string>();
  const list: PublicProfile[] = [];
  for (const peer of leaderboard) {
    if (!peer?.uid || seen.has(peer.uid)) continue;
    seen.add(peer.uid);
    list.push(peer);
  }
  if (!seen.has(profile.uid)) {
    list.push({
      uid: profile.uid,
      displayName: profile.displayName,
      nickname: profile.nickname,
      avatarDataUrl: profile.avatarDataUrl,
      avatarConfig: profile.avatarConfig,
      board: profile.board,
      classLevel: profile.classLevel,
      academicYear: profile.academicYear,
      schoolId: profile.schoolId,
      section: profile.section || 'A',
      xp: profile.xp || 0,
      weeklyXp: profile.weeklyXp || 0,
      monthlyXp: profile.monthlyXp || 0,
      level: profile.level || 1,
      streakDays: profile.streakDays || 0,
      improvementScore: profile.improvementScore || 0,
      leaderboardVisible: profile.leaderboardVisible !== false,
    });
  }
  return list;
}

export function computeSchoolLeagueStandings(
  leaderboard: PublicProfile[],
  profile: UserProfile
): SchoolLeagueStanding[] {
  const pool = buildCombinedScholarPool(leaderboard, profile);
  const mySchoolKey = (profile.schoolId || '').trim() || 'independent';

  interface Acc {
    id: string;
    schoolName: string;
    board: string;
    totalXp: number;
    weeklyXp: number;
    levelSum: number;
    count: number;
  }

  const bySchool = new Map<string, Acc>();
  for (const scholar of pool) {
    const key = (scholar.schoolId || '').trim() || 'independent';
    const existing = bySchool.get(key) || {
      id: key,
      schoolName: formatSchoolDisplayName(
        key,
        key === mySchoolKey ? profile.schoolName : undefined
      ),
      board: scholar.board || profile.board,
      totalXp: 0,
      weeklyXp: 0,
      levelSum: 0,
      count: 0,
    };
    existing.totalXp += scholar.xp || 0;
    existing.weeklyXp += scholar.weeklyXp || 0;
    existing.levelSum += scholar.level || 1;
    existing.count += 1;
    bySchool.set(key, existing);
  }

  const realStandings: SchoolLeagueStanding[] = Array.from(bySchool.values()).map((entry) => {
    const avgLevel = Number((entry.levelSum / Math.max(1, entry.count)).toFixed(1));
    const leaguePoints = Math.round(
      entry.weeklyXp + entry.totalXp * 0.15 + entry.count * 45
    );
    return {
      id: entry.id,
      schoolName: entry.schoolName,
      board: entry.board,
      scholarsCount: entry.count,
      totalXp: entry.totalXp,
      weeklyXp: entry.weeklyXp,
      avgLevel,
      leaguePoints,
      division: resolveLeagueDivision(leaguePoints),
      isUserSchool: entry.id === mySchoolKey,
    };
  });

  if (realStandings.length < 4) {
    const userPoints = realStandings.find((s) => s.isUserSchool)?.leaguePoints || 400;
    const rivals: Array<{ id: string; name: string; factor: number; scholars: number; board: string }> = [
      { id: 'rival_nalanda', name: 'Nalanda STEM Academy', factor: 1.28, scholars: 18, board: profile.board },
      { id: 'rival_ramanujan', name: 'Ramanujan Science High', factor: 1.06, scholars: 15, board: profile.board },
      { id: 'rival_vikramshila', name: 'Vikramshila Scholars Guild', factor: 0.88, scholars: 12, board: 'CBSE' },
      { id: 'rival_aryabhatta', name: 'Aryabhatta Public School', factor: 0.72, scholars: 10, board: 'ICSE' },
    ];
    for (const r of rivals) {
      if (realStandings.length >= 5) break;
      const pts = Math.max(360, Math.round(userPoints * r.factor + 280));
      const weekly = Math.round(pts * 0.58);
      const total = Math.round((pts - weekly) / 0.15);
      realStandings.push({
        id: r.id,
        schoolName: r.name,
        board: r.board,
        scholarsCount: r.scholars,
        totalXp: total,
        weeklyXp: weekly,
        avgLevel: Math.max(2, Math.min(18, Math.round(pts / 260))),
        leaguePoints: pts,
        division: resolveLeagueDivision(pts),
        isUserSchool: false,
        isBenchmark: true,
      });
    }
  }

  return realStandings.sort((a, b) => b.leaguePoints - a.leaguePoints);
}

export function computeClassLeagueStandings(
  leaderboard: PublicProfile[],
  profile: UserProfile
): ClassLeagueStanding[] {
  const pool = buildCombinedScholarPool(leaderboard, profile);
  const mySection = (profile.section || 'A').trim().toUpperCase();
  const myClassKey = `${profile.classLevel}::${mySection}`;

  const sameSchoolPool = profile.schoolId
    ? pool.filter((p) => !p.schoolId || p.schoolId === profile.schoolId)
    : pool;
  const activePool = sameSchoolPool.length > 0 ? sameSchoolPool : pool;

  interface ClassAcc {
    id: string;
    classLabel: string;
    schoolLabel: string;
    totalXp: number;
    weeklyXp: number;
    levelSum: number;
    count: number;
  }

  const byClass = new Map<string, ClassAcc>();
  for (const scholar of activePool) {
    const sec = (scholar.section || 'A').trim().toUpperCase();
    const key = `${scholar.classLevel || profile.classLevel}::${sec}`;
    const existing = byClass.get(key) || {
      id: key,
      classLabel: `Class ${scholar.classLevel || profile.classLevel} · Section ${sec}`,
      schoolLabel: profile.schoolName || formatSchoolDisplayName(scholar.schoolId),
      totalXp: 0,
      weeklyXp: 0,
      levelSum: 0,
      count: 0,
    };
    existing.totalXp += scholar.xp || 0;
    existing.weeklyXp += scholar.weeklyXp || 0;
    existing.levelSum += scholar.level || 1;
    existing.count += 1;
    byClass.set(key, existing);
  }

  const standings: ClassLeagueStanding[] = Array.from(byClass.values()).map((entry) => {
    const avgLevel = Number((entry.levelSum / Math.max(1, entry.count)).toFixed(1));
    const leaguePoints = Math.round(
      entry.weeklyXp + entry.totalXp * 0.15 + entry.count * 40
    );
    return {
      id: entry.id,
      classLabel: entry.classLabel,
      schoolLabel: entry.schoolLabel,
      scholarsCount: entry.count,
      totalXp: entry.totalXp,
      weeklyXp: entry.weeklyXp,
      avgLevel,
      leaguePoints,
      division: resolveLeagueDivision(leaguePoints),
      isUserClass: entry.id === myClassKey,
    };
  });

  if (standings.length < 3) {
    const basePts = standings.find((s) => s.isUserClass)?.leaguePoints || 320;
    const candidateSections = ['A', 'B', 'C', 'D'].filter((s) => s !== mySection);
    candidateSections.slice(0, 3 - standings.length + 1).forEach((sec, idx) => {
      const factor = idx === 0 ? 1.15 : idx === 1 ? 0.92 : 0.78;
      const pts = Math.max(240, Math.round(basePts * factor + 140));
      const weekly = Math.round(pts * 0.55);
      standings.push({
        id: `${profile.classLevel}::${sec}::bench`,
        classLabel: `Class ${profile.classLevel} · Section ${sec}`,
        schoolLabel: profile.schoolName || formatSchoolDisplayName(profile.schoolId),
        scholarsCount: 8 + (3 - idx) * 2,
        totalXp: Math.round((pts - weekly) / 0.15),
        weeklyXp: weekly,
        avgLevel: Math.max(2, Math.round(pts / 250)),
        leaguePoints: pts,
        division: resolveLeagueDivision(pts),
        isUserClass: false,
        isBenchmark: true,
      });
    });
  }

  return standings.sort((a, b) => b.leaguePoints - a.leaguePoints);
}
