import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clapperboard,
  Crown,
  Eye,
  Film,
  Flame,
  Gamepad2,
  Heart,
  HelpCircle,
  KeyRound,
  RefreshCw,
  Rocket,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Swords,
  Target,
  Timer,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  BOSS_ENCOUNTERS,
  CINEMA_SHOWTIME_POOL,
  MEMORY_DECKS,
  SCRAMBLE_TERMS_BANK,
  SPORTS_KNOWLEDGE_POOL,
  SPRINT_STATEMENTS,
  VAULT_CLUES_BANK,
  buildDynamicSyllabusQuestions,
  getScholarRank,
  readBossMastery,
  recordBossVictory,
  selectFreshQuestions,
  shuffleArenaArray,
  type ArenaBattleQuestion,
  type BossEncounter,
  type BossMasteryEntry,
  type CinemaShowtimeQuestion,
  type MemoryPairDeck,
  type ScrambleItem,
  type SprintStatement,
  type VaultClue,
} from '../../data/arenaQuests';
import { postAiJson } from '../../lib/aiClient';
import {
  isSoundMuted,
  playCinemaFanfareSound,
  playClickSound,
  playCorrectSound,
  playCrowdCheerSound,
  playPowerupSound,
  playVaultDialSound,
  playVaultUnlockSound,
  playVictorySound,
  playWrongSound,
  setSoundMuted,
} from '../../lib/gameAudio';
import {
  buildTournamentBracket,
  findSportStar,
  findSportTeam,
  getStarsForSport,
  getTeamsForSport,
  type ArenaSportKey,
  type TournamentMatchup,
} from '../../data/sportsRoster';
import {
  getArenaDifficultyLabel,
  getArenaQuestionSeconds,
  type QuestionDifficultyTier,
} from '../../lib/questionTimer';
import { createMistakeVaultEntry } from '../../lib/mistakeVaultService';
import type { ExamQuestion, MistakeVaultItem, SubjectSyllabus, UserProfile } from '../../types/studySphere';
import { AiEngineSelector } from '../AiEngineSelector';
import { FormattedStudyText } from '../FormattedStudyText';
import { ViggiMascot } from '../ViggiMascot';
import {
  BadmintonCourtStage,
  BasketballCourtStage,
  BossBattleArenaStage,
  BossSpriteAvatar,
  CinemaReelVisualizer,
  CricketPitchStage,
  type CricketStarId,
  EscapeVaultStage,
  FootballGoalStage,
  type FootballStarId,
  HOTSEAT_LADDER_RUNGS,
  MillionaireHotSeatStage,
  ScrambleRocketStage,
  SportStarAvatar,
  TeamCrestBadge,
  TrackRaceStage,
} from '../arena/ArenaBattleVisuals';
import {
  TournamentBracketStage,
  type TournamentRoundOutcome,
} from '../arena/TournamentBracketStage';

type ArenaMode =
  | 'boss'
  | 'sprint'
  | 'memory'
  | 'cricket'
  | 'football'
  | 'track'
  | 'basketball'
  | 'badminton'
  | 'cinema'
  | 'vault'
  | 'scramble'
  | 'hotseat'
  | 'tournament';
type ArenaScreenState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY';
type CricketShotChoice = 2 | 4 | 6;
type PenaltyZone = 'left' | 'center' | 'right';
type BasketballShotChoice = 2 | 3;
type BadmintonShotChoice = 2 | 3 | 4;

interface GameArenaViewProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  onAwardArenaXp: (
    claimKey: string,
    xpAmount: number,
    badgeId?: string,
    subjectName?: string,
    coinsAmount?: number
  ) => Promise<{ awarded?: boolean; xpDelta?: number; coinsAwarded?: number } | void>;
  onOpenExamQuiz20: (subject: string, chapters: string[]) => void;
  initialArenaMode?: { mode: 'tournament' | 'boss'; nonce: number } | null;
  onCaptureMistake?: (item: MistakeVaultItem) => Promise<void>;
}

interface MemoryCardTile {
  uid: string;
  pairId: string;
  text: string;
  kind: 'term' | 'match';
  matched: boolean;
}

const BEST_SCORE_KEY = 'ss_arena_best_score';

function readBestScore(): number {
  try {
    return Number(localStorage.getItem(BEST_SCORE_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number): number {
  const next = Math.max(readBestScore(), score);
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(next));
  } catch {
    // Ignore storage issues
  }
  return next;
}

export const GameArenaView: React.FC<GameArenaViewProps> = ({
  profile,
  syllabi,
  onAwardArenaXp,
  onOpenExamQuiz20,
  initialArenaMode,
  onCaptureMistake,
}) => {
  const [screen, setScreen] = useState<ArenaScreenState>('TITLE_MENU');
  const [selectedMode, setSelectedMode] = useState<ArenaMode>('boss');
  const [muted, setMuted] = useState<boolean>(() => isSoundMuted());
  const [bestScore, setBestScore] = useState<number>(() => readBestScore());
  const [arenaRewardNotice, setArenaRewardNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const roundAwardedRef = useRef<boolean>(false);

  // Session-wide anti-repeat trackers across ALL games & rematches
  const sessionSeenQuestionIdsRef = useRef<Set<string>>(new Set());
  const sessionSeenSprintIdsRef = useRef<Set<string>>(new Set());
  const sessionSeenMemoryPairIdsRef = useRef<Set<string>>(new Set());
  const aiChapterCursorRef = useRef<number>(0);

  // Boss Battle State
  const [activeBoss, setActiveBoss] = useState<BossEncounter>(BOSS_ENCOUNTERS[0]);
  const [bossSourceMeta, setBossSourceMeta] = useState<{ template: BossEncounter; isAi: boolean }>({
    template: BOSS_ENCOUNTERS[0],
    isAi: false,
  });
  const [bossIndex, setBossIndex] = useState(0);
  const [heroHp, setHeroHp] = useState(4);
  const [maxHeroHp] = useState(4);
  const [bossHp, setBossHp] = useState(100);
  const [bossCombo, setBossCombo] = useState(0);
  const [bossScore, setBossScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [fiftyCharges, setFiftyCharges] = useState(2);
  const [hintCharges, setHintCharges] = useState(2);
  const [shieldCharges, setShieldCharges] = useState(1);
  const [shieldActive, setShieldActive] = useState(false);
  const [eliminatedOptions, setEliminatedOptions] = useState<string[]>([]);
  const [hintVisible, setHintVisible] = useState(false);
  const [bossFeedback, setBossFeedback] = useState<{
    chosen: string;
    isCorrect: boolean;
    message: string;
  } | null>(null);
  const [hitFlash, setHitFlash] = useState<'none' | 'good' | 'bad'>('none');
  const [bossMastery, setBossMastery] = useState<Record<string, BossMasteryEntry>>(() => readBossMastery());
  const [animTick, setAnimTick] = useState(0);
  const [bossFloatingText, setBossFloatingText] = useState<string | null>(null);
  const [trackHopping, setTrackHopping] = useState(false);

  // AI Summon State (for both AI Boss & AI Sports Matches)
  const [aiSubject, setAiSubject] = useState(profile.subjects[0] || 'Science');
  const [sportsSubject, setSportsSubject] = useState<string>('All Subjects');
  const [summoningAiBoss, setSummoningAiBoss] = useState(false);
  const [summoningSportAi, setSummoningSportAi] = useState<ArenaMode | null>(null);
  const [aiBossError, setAiBossError] = useState<string | null>(null);

  // Flash Sprint State
  const [sprintDeck, setSprintDeck] = useState<SprintStatement[]>(() => shuffleArenaArray(SPRINT_STATEMENTS));
  const [sprintIdx, setSprintIdx] = useState(0);
  const [sprintSeconds, setSprintSeconds] = useState(60);
  const [sprintScore, setSprintScore] = useState(0);
  const [sprintCombo, setSprintCombo] = useState(0);
  const [sprintBestCombo, setSprintBestCombo] = useState(0);
  const [sprintAnswered, setSprintAnswered] = useState(0);
  const [sprintRight, setSprintRight] = useState(0);
  const [sprintFlash, setSprintFlash] = useState<{ ok: boolean; reason: string } | null>(null);

  // Memory Grid State
  const [selectedMemoryDeck, setSelectedMemoryDeck] = useState<MemoryPairDeck>(MEMORY_DECKS[0]);
  const [memoryCards, setMemoryCards] = useState<MemoryCardTile[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [memoryMoves, setMemoryMoves] = useState(0);
  const [memorySeconds, setMemorySeconds] = useState(0);
  const [memoryLocked, setMemoryLocked] = useState(false);

  // Sports Stadium Shared Question Queue
  const [sportsQuestions, setSportsQuestions] = useState<ArenaBattleQuestion[]>([]);
  const [sportsIdx, setSportsIdx] = useState(0);
  const [sportsFeedback, setSportsFeedback] = useState<{
    chosen: string;
    isCorrect: boolean;
    headline: string;
    explanation: string;
  } | null>(null);

  // Sport 1: Cricket Super Over
  const [cricketRuns, setCricketRuns] = useState(0);
  const [cricketWickets, setCricketWickets] = useState(0);
  const [cricketTarget, setCricketTarget] = useState(20);
  const [cricketTotalBalls, setCricketTotalBalls] = useState(6);
  const [cricketBallsBowled, setCricketBallsBowled] = useState(0);
  const [cricketShot, setCricketShot] = useState<CricketShotChoice>(4);
  const [cricketBallLog, setCricketBallLog] = useState<string[]>([]);
  const [cricketLastShotFx, setCricketLastShotFx] = useState<'idle' | 'hit4' | 'hit6' | 'hit2' | 'out'>('idle');
  const [cricketStar, setCricketStar] = useState<CricketStarId>('msd');
  const [cricketTeam, setCricketTeam] = useState<string>('csk');

  // Sport 2: Football Penalty Shootout
  const [footballUserGoals, setFootballUserGoals] = useState(0);
  const [footballRivalGoals, setFootballRivalGoals] = useState(0);
  const [footballKickNum, setFootballKickNum] = useState(0);
  const [footballMaxKicks, setFootballMaxKicks] = useState(5);
  const [footballZone, setFootballZone] = useState<PenaltyZone>('right');
  const [footballKeeperDive, setFootballKeeperDive] = useState<PenaltyZone>('center');
  const [footballKickLog, setFootballKickLog] = useState<Array<'goal' | 'save'>>([]);
  const [footballBallState, setFootballBallState] = useState<'ready' | 'goal' | 'saved'>('ready');
  const [footballStar, setFootballStar] = useState<FootballStarId>('ronaldo');
  const [footballTeam, setFootballTeam] = useState<string>('portugal');

  // Sport 3: 100m Track Sprint Hurdles
  const [trackDistance, setTrackDistance] = useState(0);
  const [trackRival1, setTrackRival1] = useState(0);
  const [trackRival2, setTrackRival2] = useState(0);
  const [trackHurdle, setTrackHurdle] = useState(0);
  const [trackMaxHurdles, setTrackMaxHurdles] = useState(8);
  const [trackStreak, setTrackStreak] = useState(0);
  const [trackStar, setTrackStar] = useState<string>('neeraj');
  const [trackTeam, setTrackTeam] = useState<string>('ind_track');

  // Sport 4: Basketball 3-Pointer Shootout
  const [bballScore, setBballScore] = useState(0);
  const [bballRivalScore, setBballRivalScore] = useState(0);
  const [bballShotNum, setBballShotNum] = useState(0);
  const [bballMaxShots, setBballMaxShots] = useState(6);
  const [bballShotChoice, setBballShotChoice] = useState<BasketballShotChoice>(3);
  const [bballArcState, setBballArcState] = useState<'ready' | 'swish' | 'rimout'>('ready');
  const [bballShotLog, setBballShotLog] = useState<string[]>([]);
  const [bballStar, setBballStar] = useState<string>('curry');
  const [bballTeam, setBballTeam] = useState<string>('warriors');

  // Sport 5: Badminton Championship Smash
  const [badminScore, setBadminScore] = useState(0);
  const [badminRivalScore, setBadminRivalScore] = useState(0);
  const [badminTarget, setBadminTarget] = useState(15);
  const [badminShot, setBadminShot] = useState<BadmintonShotChoice>(3);
  const [badminShuttleFx, setBadminShuttleFx] = useState<'ready' | 'winner' | 'fault'>('ready');
  const [badminStar, setBadminStar] = useState<string>('sindhu');
  const [badminTeam, setBadminTeam] = useState<string>('ind_badmin');

  // Tournament Cup State (Quarterfinal -> Semifinal -> Grand Final)
  const [sportsDifficulty, setSportsDifficulty] = useState<QuestionDifficultyTier>('Medium');
  const [tournamentSport, setTournamentSport] = useState<ArenaSportKey>('cricket');
  const [tournamentActive, setTournamentActive] = useState(false);
  const [tournamentRounds, setTournamentRounds] = useState<TournamentMatchup[]>([]);
  const [tournamentRoundIdx, setTournamentRoundIdx] = useState(0);
  const [tournamentOutcomes, setTournamentOutcomes] = useState<TournamentRoundOutcome[]>([]);
  const [tournamentEliminated, setTournamentEliminated] = useState(false);
  const [tournamentChampion, setTournamentChampion] = useState(false);

  // Per-Question Difficulty Countdown Timer
  const [questionSecondsLeft, setQuestionSecondsLeft] = useState(30);
  const [questionTotalSeconds, setQuestionTotalSeconds] = useState(30);

  // Cinema Blockbuster Showtime Arena
  const [cinemaGenre, setCinemaGenre] = useState<string>(() => {
    const pref = (profile.favoriteFilmIndustry || '').toLowerCase();
    if (pref.includes('tol')) return 'Tollywood';
    if (pref.includes('bol')) return 'Bollywood';
    if (pref.includes('kol')) return 'Kollywood';
    if (pref.includes('mol')) return 'Mollywood';
    if (pref.includes('sci') || pref.includes('holly')) return 'Sci-Fi & Hollywood';
    return 'All Cinema Mix';
  });
  const [cinemaBoxOfficeCr, setCinemaBoxOfficeCr] = useState(0);
  const [cinemaTargetCr] = useState(120);
  const [cinemaReelNum, setCinemaReelNum] = useState(0);
  const [cinemaTotalReels] = useState(6);
  const [cinemaAudienceRating, setCinemaAudienceRating] = useState(3);
  const [cinemaMovieLabels, setCinemaMovieLabels] = useState<Record<string, string>>({});

  // Tactical 2x Score Booster for Sports & Cinema
  const [doubleBoosterCharges, setDoubleBoosterCharges] = useState(2);
  const [doubleBoosterActive, setDoubleBoosterActive] = useState(false);

  // Puzzle Mode 1: Classroom Escape Vault (4-Digit Lock-Cracker)
  const [vaultClues, setVaultClues] = useState<VaultClue[]>([]);
  const [vaultDigits, setVaultDigits] = useState<Array<number | null>>([null, null, null, null]);
  const [vaultDialIdx, setVaultDialIdx] = useState(0);
  const [vaultStrikes, setVaultStrikes] = useState(0);
  const [vaultHintVisible, setVaultHintVisible] = useState(false);
  const [vaultFeedback, setVaultFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Puzzle Mode 2: Rocket Term Scramble Blitz
  const [scrambleDeck, setScrambleDeck] = useState<ScrambleItem[]>([]);
  const [scrambleIdx, setScrambleIdx] = useState(0);
  const [scramblePoolTiles, setScramblePoolTiles] = useState<Array<{ uid: string; char: string; used: boolean }>>([]);
  const [scramblePickedTiles, setScramblePickedTiles] = useState<Array<{ uid: string; char: string }>>([]);
  const [scrambleSeconds, setScrambleSeconds] = useState(60);
  const [scrambleSolved, setScrambleSolved] = useState(0);
  const [scrambleCombo, setScrambleCombo] = useState(0);
  const [scrambleScore, setScrambleScore] = useState(0);
  const [scrambleHintShown, setScrambleHintShown] = useState(false);
  const [scrambleBoostFx, setScrambleBoostFx] = useState(false);
  const [scrambleFlash, setScrambleFlash] = useState<{ ok: boolean; text: string } | null>(null);

  // Puzzle Mode 3: Scholar Millionaire Hot-Seat
  const [hotseatSubject, setHotseatSubject] = useState<string>('All Subjects');
  const [hotseatQuestions, setHotseatQuestions] = useState<ArenaBattleQuestion[]>([]);
  const [hotseatReserveQ, setHotseatReserveQ] = useState<ArenaBattleQuestion | null>(null);
  const [hotseatRungIdx, setHotseatRungIdx] = useState(0);
  const [hotseatEliminated, setHotseatEliminated] = useState<string[]>([]);
  const [hotseatPoll, setHotseatPoll] = useState<Array<{ option: string; pct: number }> | null>(null);
  const [hotseatLifelines, setHotseatLifelines] = useState({ fifty: true, poll: true, flip: true });
  const [hotseatStatus, setHotseatStatus] = useState<'thinking' | 'locked_good' | 'locked_bad' | 'won'>('thinking');
  const [hotseatFeedback, setHotseatFeedback] = useState<{ chosen: string; isCorrect: boolean; message: string } | null>(null);

  // Summary State
  const [summaryData, setSummaryData] = useState<{
    won: boolean;
    title: string;
    subtitle: string;
    score: number;
    xpEarned: number;
    coinsEarned?: number;
    nextBoss?: BossEncounter;
    statLines: Array<{ label: string; value: string }>;
  } | null>(null);

  const rank = useMemo(() => getScholarRank(profile.level), [profile.level]);

  const dispatchArenaReward = useCallback(
    async (
      claimKey: string,
      xpAmount: number,
      badgeId?: string,
      subjectName?: string,
      coinsAmount?: number
    ) => {
      const effectiveCoins = coinsAmount ?? Math.max(10, Math.round(xpAmount * 0.65));
      try {
        const res = await onAwardArenaXp(claimKey, xpAmount, badgeId, subjectName, effectiveCoins);
        if (res && typeof res === 'object' && res.awarded === false) {
          setArenaRewardNotice({
            kind: 'error',
            text: 'Could not save reward right now — please check your connection or reload once.',
          });
        } else {
          const gainedXp = (res && typeof res === 'object' && typeof res.xpDelta === 'number' ? res.xpDelta : xpAmount) || xpAmount;
          const gainedCoins = (res && typeof res === 'object' && typeof res.coinsAwarded === 'number' ? res.coinsAwarded : effectiveCoins) || effectiveCoins;
          setArenaRewardNotice({
            kind: 'success',
            text: `+${gainedXp} XP & +${gainedCoins} Sphere Coins added to your Scholar profile!`,
          });
        }
      } catch (err) {
        setArenaRewardNotice({
          kind: 'error',
          text: err instanceof Error ? err.message : 'Unable to save Arena XP right now.',
        });
      }
    },
    [onAwardArenaXp]
  );

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) playClickSound();
  };

  // Build fresh non-repeating question deck for any Boss or Sport mode
  const buildFreshDeck = useCallback(
    (basePool: ArenaBattleQuestion[], subjectFilter: string | undefined, count: number): ArenaBattleQuestion[] => {
      const dynamicPool = buildDynamicSyllabusQuestions(syllabi, subjectFilter);
      const matchesSubjectFilter = (q: ArenaBattleQuestion) => {
        if (!subjectFilter || subjectFilter === 'All Subjects') return true;
        const target = subjectFilter.toLowerCase();
        const qSubj = (q.subject || '').toLowerCase();
        if (qSubj.includes(target) || target.includes(qSubj)) return true;
        if (target.includes('science') && ['physics', 'chemistry', 'biology'].some((k) => qSubj.includes(k))) {
          return true;
        }
        return false;
      };
      const subjectMatchedStatic = basePool.filter(matchesSubjectFilter);
      const subjectMatchedDynamic = dynamicPool.filter(matchesSubjectFilter);
      const combined = [
        ...(subjectMatchedStatic.length > 0 ? subjectMatchedStatic : basePool),
        ...subjectMatchedDynamic,
      ];
      const dedupedByPrompt = Array.from(
        new Map(combined.map((item) => [item.prompt.trim().toLowerCase(), item])).values()
      );
      const fresh = selectFreshQuestions(dedupedByPrompt, count, sessionSeenQuestionIdsRef.current);
      fresh.forEach((q) => {
        sessionSeenQuestionIdsRef.current.add(q.id);
        sessionSeenQuestionIdsRef.current.add(q.prompt);
      });
      return fresh;
    },
    [syllabi]
  );

  // Helper to fetch rotated chapters & fresh Gemini questions so AI games NEVER repeat
  const fetchFreshAiQuestions = async (targetSubject: string, desiredCount = 12): Promise<ArenaBattleQuestion[]> => {
    const syl = syllabi.find((s) => s.subject === targetSubject) || syllabi[0];
    const allChapters = syl ? syl.units.flatMap((u) => u.chapters.map((c) => c.title)) : ['Core Concepts'];
    const cursor = aiChapterCursorRef.current;
    aiChapterCursorRef.current += 2;
    const rotatedChapters = [
      allChapters[cursor % allChapters.length],
      allChapters[(cursor + 1) % allChapters.length],
    ].filter(Boolean);

    const avoidPrompts = Array.from(sessionSeenQuestionIdsRef.current)
      .filter((s) => s.length > 15)
      .slice(-24);

    const data = await postAiJson<{ paperTitle?: string; questions?: ExamQuestion[] }>('/api/ai/generate-exam', {
      classLevel: profile.classLevel,
      board: profile.board,
      subject: targetSubject,
      chapters: rotatedChapters.length ? rotatedChapters : ['Core Concepts'],
      difficulty: 'Board Standard',
      quizMode: desiredCount >= 18,
      totalMarks: desiredCount,
      questionCount: desiredCount,
      questionTypes: ['mcq', 'true_false'],
      language: profile.preferredLanguage,
      avoidPrompts,
      varietySeed: `${Date.now()}_${cursor}`,
      favoriteFilmIndustry: profile.favoriteFilmIndustry,
      favoriteMovieCharacter: profile.favoriteMovieCharacter,
    });

    if (!Array.isArray(data.questions) || data.questions.length === 0) {
      throw new Error('Could not generate fresh AI questions right now. Please retry.');
    }

    const parsed: ArenaBattleQuestion[] = data.questions
      .filter((q) => Array.isArray(q.options) && q.options.length >= 2)
      .map((q, idx) => {
        const opts = shuffleArenaArray(q.options || ['True', 'False']);
        const uniqueId = `ai_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`;
        sessionSeenQuestionIdsRef.current.add(uniqueId);
        sessionSeenQuestionIdsRef.current.add(q.prompt);
        return {
          id: uniqueId,
          subject: targetSubject,
          prompt: q.prompt,
          options: opts,
          correctAnswer: q.correctAnswer || opts[0],
          explanation: q.markingScheme || 'Review this chapter concept carefully.',
          hint: `Focus on ${q.conceptTag || targetSubject}.`,
          conceptTag: q.conceptTag || targetSubject,
        };
      });

    return parsed;
  };

  // Sprint Countdown Timer
  useEffect(() => {
    if (screen !== 'PLAYING' || selectedMode !== 'sprint') return;
    if (sprintSeconds <= 0) {
      playVictorySound();
      roundAwardedRef.current = true;
      const updatedBest = saveBestScore(sprintScore);
      setBestScore(updatedBest);
      const xpEarned = Math.min(35, 10 + Math.floor(sprintRight * 2));
      const coinsEarned = Math.max(10, Math.round(xpEarned * 0.65));
      void dispatchArenaReward(
        `arena_sprint_${new Date().toISOString().slice(0, 10)}_${sprintRight}_${Date.now()}`,
        xpEarned,
        'sharp_shooter',
        undefined,
        coinsEarned
      );
      setSummaryData({
        won: sprintRight >= 4,
        title: '60-Second Sprint Complete',
        subtitle: `Peak Combo Chain: x${Math.min(5, 1 + Math.floor(sprintBestCombo / 2))}`,
        score: sprintScore,
        xpEarned,
        coinsEarned,
        statLines: [
          { label: 'Correct Calls', value: `${sprintRight} / ${sprintAnswered}` },
          { label: 'Best Streak', value: `${sprintBestCombo}` },
          { label: 'Rewards Earned', value: `+${xpEarned} XP · +${coinsEarned} Coins` },
        ],
      });
      setScreen('ROUND_SUMMARY');
      return;
    }
    const timer = window.setInterval(() => {
      setSprintSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [
    screen,
    selectedMode,
    sprintSeconds,
    sprintScore,
    sprintRight,
    sprintAnswered,
    sprintBestCombo,
    dispatchArenaReward,
  ]);

  // Memory Elapsed Timer
  useEffect(() => {
    if (screen !== 'PLAYING' || selectedMode !== 'memory') return;
    const timer = window.setInterval(() => {
      setMemorySeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screen, selectedMode]);

  // Rocket Scramble Countdown Timer
  useEffect(() => {
    if (screen !== 'PLAYING' || selectedMode !== 'scramble') return;
    if (scrambleSeconds <= 0) {
      const won = scrambleSolved >= 2;
      if (won) playVictorySound();
      else playWrongSound();
      roundAwardedRef.current = true;
      const updatedBest = saveBestScore(scrambleScore);
      setBestScore(updatedBest);
      const xpEarned = Math.min(40, 10 + scrambleSolved * 6);
      const coinsEarned = won ? 20 : 8;
      void dispatchArenaReward(
        `arena_scramble_${new Date().toISOString().slice(0, 10)}_${scrambleSolved}_${Date.now()}`,
        xpEarned,
        'speed_learner',
        undefined,
        coinsEarned
      );
      setSummaryData({
        won,
        title: won ? 'Rocket Reached Upper Atmosphere!' : 'Time Up — Countdown Ended',
        subtitle: `Unscrambled ${scrambleSolved} core STEM terms in 60 seconds.`,
        score: scrambleScore,
        xpEarned,
        coinsEarned,
        statLines: [
          { label: 'Terms Solved', value: `${scrambleSolved} / 5` },
          { label: 'Altitude Reached', value: `${scrambleSolved * 400}m` },
          { label: 'Score', value: `${scrambleScore}` },
        ],
      });
      setScreen('ROUND_SUMMARY');
      return;
    }
    const timer = window.setInterval(() => {
      setScrambleSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screen, selectedMode, scrambleSeconds, scrambleSolved, scrambleScore, dispatchArenaReward]);

  // Helper to get star + team selection for any ArenaSportKey
  const getSelectionForSport = useCallback(
    (sport: ArenaSportKey): { starId: string; teamId: string } => {
      if (sport === 'cricket') return { starId: cricketStar, teamId: cricketTeam };
      if (sport === 'football') return { starId: footballStar, teamId: footballTeam };
      if (sport === 'basketball') return { starId: bballStar, teamId: bballTeam };
      if (sport === 'badminton') return { starId: badminStar, teamId: badminTeam };
      return { starId: trackStar, teamId: trackTeam };
    },
    [cricketStar, cricketTeam, footballStar, footballTeam, bballStar, bballTeam, badminStar, badminTeam, trackStar, trackTeam]
  );

  // Determine active question difficulty label & timer budget
  const activeQuestionDifficulty: QuestionDifficultyTier = useMemo(() => {
    if (selectedMode === 'boss') {
      return getArenaDifficultyLabel(activeBoss.difficulty);
    }
    if (selectedMode === 'hotseat') {
      return HOTSEAT_LADDER_RUNGS[Math.min(hotseatRungIdx, HOTSEAT_LADDER_RUNGS.length - 1)]?.tier || 'Medium';
    }
    if (tournamentActive && tournamentRounds[tournamentRoundIdx]) {
      return tournamentRounds[tournamentRoundIdx].difficulty;
    }
    return sportsDifficulty;
  }, [selectedMode, activeBoss.difficulty, hotseatRungIdx, tournamentActive, tournamentRounds, tournamentRoundIdx, sportsDifficulty]);

  const activeHotSeatQuestionId = hotseatQuestions[hotseatRungIdx]?.id || '';

  // Reset per-question timer when starting or moving to a new question
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    const timedModes: ArenaMode[] = ['boss', 'cricket', 'football', 'track', 'basketball', 'badminton', 'cinema', 'hotseat'];
    if (!timedModes.includes(selectedMode)) return;
    const budget = getArenaQuestionSeconds(activeQuestionDifficulty);
    setQuestionTotalSeconds(budget);
    setQuestionSecondsLeft(budget);
  }, [screen, selectedMode, bossIndex, sportsIdx, hotseatRungIdx, activeHotSeatQuestionId, activeQuestionDifficulty]);

  // Start Boss Match (always samples fresh unseen rotated questions!)
  const startBossMatch = useCallback(
    (encounter: BossEncounter, customQuestions?: ArenaBattleQuestion[], isAiRun = false) => {
      playPowerupSound();
      roundAwardedRef.current = false;
      setArenaRewardNotice(null);
      const roundQuestions =
        customQuestions && customQuestions.length > 0
          ? customQuestions
          : buildFreshDeck(encounter.questions, encounter.subject, 8);

      setTournamentActive(false);
      setSelectedMode('boss');
      setBossSourceMeta({ template: encounter, isAi: isAiRun });
      setActiveBoss({ ...encounter, questions: roundQuestions });
      setBossIndex(0);
      setHeroHp(4);
      setBossHp(100);
      setBossCombo(0);
      setBossScore(0);
      setCorrectCount(0);
      setFiftyCharges(2);
      setHintCharges(2);
      setShieldCharges(1);
      setShieldActive(false);
      setEliminatedOptions([]);
      setHintVisible(false);
      setBossFeedback(null);
      setBossFloatingText(null);
      setHitFlash('none');
      setAnimTick((t) => t + 1);
      setScreen('PLAYING');
    },
    [buildFreshDeck]
  );

  const handleSummonAiBoss = async () => {
    setSummoningAiBoss(true);
    setAiBossError(null);
    try {
      const battleQuestions = await fetchFreshAiQuestions(aiSubject, 20);
      const customBoss: BossEncounter = {
        id: `ai-boss-${Date.now()}`,
        bossName: `${aiSubject} Titan`,
        bossTitle: `Live 20-Question Gemini AI Encounter`,
        subject: aiSubject,
        difficulty: 'Legend',
        xpReward: 50,
        coinReward: 40,
        emblemType: 'omniscience',
        questions: battleQuestions,
      };
      startBossMatch(customBoss, battleQuestions, true);
    } catch (err) {
      setAiBossError(err instanceof Error ? err.message : 'Unable to summon AI Boss right now.');
    } finally {
      setSummoningAiBoss(false);
    }
  };

  // Start Sports Stadium or Cinema Showtime Game with guaranteed fresh non-repeating questions
  const startSportGame = useCallback(
    (
      sport: 'cricket' | 'football' | 'track' | 'basketball' | 'badminton' | 'cinema',
      customQuestions?: ArenaBattleQuestion[],
      tournamentOverride?: { count: number }
    ) => {
      if (sport === 'cinema') {
        playCinemaFanfareSound();
      } else {
        playPowerupSound();
      }
      roundAwardedRef.current = false;
      setArenaRewardNotice(null);

      if (!tournamentOverride) {
        setTournamentActive(false);
      }

      const defaultNeeded = sport === 'track' ? 8 : sport === 'badminton' ? 8 : sport === 'football' ? 5 : 6;
      const needed = tournamentOverride ? tournamentOverride.count : defaultNeeded;
      let deck: ArenaBattleQuestion[];

      if (customQuestions && customQuestions.length >= needed) {
        deck = customQuestions.slice(0, needed);
      } else if (sport === 'cinema') {
        const filteredCinema: CinemaShowtimeQuestion[] =
          cinemaGenre === 'All Cinema Mix'
            ? CINEMA_SHOWTIME_POOL
            : CINEMA_SHOWTIME_POOL.filter((q) => q.industry === cinemaGenre || q.industry === 'Pan-India Cinema');
        const pool = [...filteredCinema, ...CINEMA_SHOWTIME_POOL];
        const fresh = selectFreshQuestions(pool, needed, sessionSeenQuestionIdsRef.current);
        fresh.forEach((q) => {
          sessionSeenQuestionIdsRef.current.add(q.id);
          sessionSeenQuestionIdsRef.current.add(q.prompt);
        });
        const labelMap: Record<string, string> = {};
        filteredCinema.forEach((c) => {
          labelMap[c.id] = `${c.industry} · ${c.movieContext}`;
        });
        CINEMA_SHOWTIME_POOL.forEach((c) => {
          if (!labelMap[c.id]) labelMap[c.id] = `${c.industry} · ${c.movieContext}`;
        });
        setCinemaMovieLabels(labelMap);
        deck = fresh;
      } else {
        const subjectArg = sportsSubject === 'All Subjects' ? undefined : sportsSubject;
        deck = buildFreshDeck(SPORTS_KNOWLEDGE_POOL, subjectArg, needed);
      }

      setSportsQuestions(deck);
      setSportsIdx(0);
      setSportsFeedback(null);
      setDoubleBoosterCharges(2);
      setDoubleBoosterActive(false);
      setSelectedMode(sport);

      if (sport === 'cricket') {
        setCricketTotalBalls(needed);
        setCricketTarget(tournamentOverride ? needed * 3 + 2 : 20);
        setCricketRuns(0);
        setCricketWickets(0);
        setCricketBallsBowled(0);
        setCricketShot(4);
        setCricketBallLog([]);
        setCricketLastShotFx('idle');
      } else if (sport === 'football') {
        setFootballMaxKicks(needed);
        setFootballUserGoals(0);
        setFootballRivalGoals(0);
        setFootballKickNum(0);
        setFootballZone('right');
        setFootballKeeperDive('center');
        setFootballKickLog([]);
        setFootballBallState('ready');
      } else if (sport === 'basketball') {
        setBballMaxShots(needed);
        setBballScore(0);
        setBballRivalScore(0);
        setBballShotNum(0);
        setBballShotChoice(3);
        setBballArcState('ready');
        setBballShotLog([]);
      } else if (sport === 'badminton') {
        setBadminTarget(tournamentOverride ? needed * 2 + 1 : 15);
        setBadminScore(0);
        setBadminRivalScore(0);
        setBadminShot(3);
        setBadminShuttleFx('ready');
      } else if (sport === 'cinema') {
        setCinemaBoxOfficeCr(0);
        setCinemaReelNum(0);
        setCinemaAudienceRating(3);
      } else {
        setTrackMaxHurdles(needed);
        setTrackDistance(0);
        setTrackRival1(0);
        setTrackRival2(0);
        setTrackHurdle(0);
        setTrackStreak(0);
      }

      setScreen('PLAYING');
    },
    [buildFreshDeck, cinemaGenre, sportsSubject]
  );

  // Open / Initialize a Knockout Cup Tournament
  const handleStartTournament = useCallback(
    (sport: ArenaSportKey) => {
      playPowerupSound();
      roundAwardedRef.current = false;
      setArenaRewardNotice(null);
      const sel = getSelectionForSport(sport);
      const bracket = buildTournamentBracket(sport, sel.teamId, sel.starId);
      setTournamentSport(sport);
      setTournamentRounds(bracket);
      setTournamentRoundIdx(0);
      setTournamentOutcomes([]);
      setTournamentEliminated(false);
      setTournamentChampion(false);
      setTournamentActive(true);
      setSelectedMode('tournament');
      setScreen('PLAYING');
    },
    [getSelectionForSport]
  );

  const lastLaunchNonceRef = useRef<number>(0);
  useEffect(() => {
    if (!initialArenaMode || initialArenaMode.nonce === lastLaunchNonceRef.current) return;
    lastLaunchNonceRef.current = initialArenaMode.nonce;
    if (initialArenaMode.mode === 'tournament') {
      handleStartTournament('cricket');
    } else {
      startBossMatch(BOSS_ENCOUNTERS[0]);
    }
  }, [initialArenaMode, handleStartTournament, startBossMatch]);

  const handleLaunchTournamentRound = useCallback(
    async (useAi: boolean) => {
      const match = tournamentRounds[tournamentRoundIdx];
      if (!match) return;
      if (useAi) {
        setSummoningSportAi(tournamentSport);
        setAiBossError(null);
        const chosenSubj =
          sportsSubject === 'All Subjects'
            ? profile.subjects[aiChapterCursorRef.current % Math.max(1, profile.subjects.length)] || 'Science'
            : sportsSubject;
        try {
          const qs = await fetchFreshAiQuestions(chosenSubj, Math.max(6, match.questionsPerMatch + 2));
          startSportGame(tournamentSport, qs, { count: match.questionsPerMatch });
        } catch (err) {
          setAiBossError(err instanceof Error ? err.message : 'Using fresh tournament deck.');
          startSportGame(tournamentSport, undefined, { count: match.questionsPerMatch });
        } finally {
          setSummoningSportAi(null);
        }
      } else {
        startSportGame(tournamentSport, undefined, { count: match.questionsPerMatch });
      }
    },
    [tournamentRounds, tournamentRoundIdx, tournamentSport, sportsSubject, profile.subjects, startSportGame]
  );

  const completeTournamentMatch = useCallback(
    (won: boolean, userScoreText: string, rivalScoreText: string) => {
      roundAwardedRef.current = true;
      const todayKey = new Date().toISOString().slice(0, 10);
      const xpEarned = won ? (tournamentRoundIdx >= 2 ? 60 : tournamentRoundIdx === 1 ? 30 : 25) : 20;
      const coinsEarned = won ? (tournamentRoundIdx >= 2 ? 50 : tournamentRoundIdx === 1 ? 20 : 15) : 10;

      setTournamentOutcomes((prev) => [
        ...prev.filter((o) => o.roundIndex !== tournamentRoundIdx),
        { roundIndex: tournamentRoundIdx, won, userScoreText, rivalScoreText, xpEarned, coinsEarned },
      ]);

      if (won) {
        if (tournamentRoundIdx >= 2) {
          playVictorySound();
          setTournamentChampion(true);
          void dispatchArenaReward(
            `arena_cup_${tournamentSport}_final_${todayKey}_${Date.now()}`,
            xpEarned,
            'sharp_shooter',
            undefined,
            coinsEarned
          );
        } else {
          playCrowdCheerSound();
          void dispatchArenaReward(
            `arena_cup_${tournamentSport}_r${tournamentRoundIdx}_${todayKey}_${Date.now()}`,
            xpEarned,
            undefined,
            undefined,
            coinsEarned
          );
          setTournamentRoundIdx((r) => r + 1);
        }
      } else {
        playWrongSound();
        setTournamentEliminated(true);
        void dispatchArenaReward(
          `arena_cup_try_${tournamentSport}_r${tournamentRoundIdx}_${todayKey}_${Date.now()}`,
          xpEarned,
          undefined,
          undefined,
          coinsEarned
        );
      }
      setSelectedMode('tournament');
      setScreen('PLAYING');
    },
    [tournamentRoundIdx, tournamentSport, dispatchArenaReward]
  );

  const handleLaunchAiSport = async (
    sport: 'cricket' | 'football' | 'track' | 'basketball' | 'badminton' | 'cinema'
  ) => {
    setSummoningSportAi(sport);
    setAiBossError(null);
    const chosenSubj =
      sportsSubject === 'All Subjects'
        ? profile.subjects[aiChapterCursorRef.current % Math.max(1, profile.subjects.length)] || 'Science'
        : sportsSubject;
    try {
      const qs = await fetchFreshAiQuestions(chosenSubj, 10);
      if (sport === 'cinema') {
        const labelMap: Record<string, string> = {};
        qs.forEach((q) => {
          labelMap[q.id] = `${cinemaGenre === 'All Cinema Mix' ? 'AI Film Studio' : cinemaGenre} · Live Gemini Reel`;
        });
        setCinemaMovieLabels(labelMap);
      }
      startSportGame(sport, qs);
    } catch (err) {
      setAiBossError(err instanceof Error ? err.message : 'Could not load AI questions; using fresh offline deck.');
      startSportGame(sport);
    } finally {
      setSummoningSportAi(null);
    }
  };

  const finishBossMatch = useCallback(
    (won: boolean, finalScore: number, rightAnswers: number, totalAsked: number) => {
      if (won) playVictorySound();
      else playWrongSound();
      roundAwardedRef.current = true;

      const updatedBest = saveBestScore(finalScore);
      setBestScore(updatedBest);
      const xpEarned = won ? activeBoss.xpReward : Math.max(10, rightAnswers * 3);
      const coinsEarned = won ? (activeBoss.coinReward ?? 30) : Math.max(8, rightAnswers * 2);
      const stars = won ? (heroHp >= 4 ? 3 : heroHp >= 2 ? 2 : 1) : 0;

      if (won) {
        setBossMastery(recordBossVictory(activeBoss.id, stars, finalScore));
      }

      const currentBossIdx = BOSS_ENCOUNTERS.findIndex((b) => b.id === activeBoss.id);
      const nextBoss =
        currentBossIdx >= 0 && currentBossIdx < BOSS_ENCOUNTERS.length - 1
          ? BOSS_ENCOUNTERS[currentBossIdx + 1]
          : BOSS_ENCOUNTERS[0];

      void dispatchArenaReward(
        `arena_boss_${activeBoss.id}_${new Date().toISOString().slice(0, 10)}_${Date.now()}`,
        xpEarned,
        won ? 'sharp_shooter' : undefined,
        activeBoss.subject,
        coinsEarned
      );
      setSummaryData({
        won,
        title: won ? `${activeBoss.bossName} Defeated!` : 'Retreated for Revision',
        subtitle: won
          ? `Victory in ${activeBoss.subject} · +${xpEarned} XP & +${coinsEarned} Coins awarded`
          : 'You earned partial XP and revealed key concepts to review.',
        score: finalScore,
        xpEarned,
        coinsEarned,
        nextBoss: won ? nextBoss : undefined,
        statLines: [
          { label: 'Questions Cleared', value: `${rightAnswers} / ${totalAsked}` },
          { label: 'Battle Score', value: `${finalScore}` },
          { label: 'Rewards Earned', value: `+${xpEarned} XP · +${coinsEarned} Coins` },
        ],
      });
      setScreen('ROUND_SUMMARY');
    },
    [activeBoss, heroHp, dispatchArenaReward]
  );

  const handleBossOptionPick = (option: string) => {
    if (bossFeedback) return;
    const currentQ = activeBoss.questions[bossIndex];
    if (!currentQ) return;

    const isCorrect = option.trim().toLowerCase() === currentQ.correctAnswer.trim().toLowerCase();
    const damagePerHit = Math.ceil(100 / Math.max(1, activeBoss.questions.length));
    setAnimTick((t) => t + 1);

    if (isCorrect) {
      const nextCombo = bossCombo + 1;
      const multiplier = Math.min(4, 1 + Math.floor(nextCombo / 2));
      const dmg = Math.min(bossHp, damagePerHit + (nextCombo >= 3 ? 6 : 0));
      const nextBossHp = Math.max(0, bossHp - dmg);
      const gained = 100 * multiplier;
      const nextScore = bossScore + gained;
      const nextCorrect = correctCount + 1;

      playCorrectSound(nextCombo);
      setHitFlash('good');
      setBossFloatingText(`-${dmg} HP · +${gained}`);
      setBossCombo(nextCombo);
      setBossHp(nextBossHp);
      setBossScore(nextScore);
      setCorrectCount(nextCorrect);
      setBossFeedback({
        chosen: option,
        isCorrect: true,
        message: `Critical Strike (-${dmg} Boss HP · +${gained} pts)! ${currentQ.explanation}`,
      });
    } else {
      playWrongSound();
      setHitFlash('bad');
      const blocked = shieldActive;
      const nextHp = blocked ? heroHp : Math.max(0, heroHp - 1);
      setBossFloatingText(blocked ? 'SHIELD BLOCKED!' : '-1 HEART HIT!');
      if (blocked) {
        setShieldActive(false);
      } else {
        setHeroHp(nextHp);
      }
      setBossCombo(0);
      setBossFeedback({
        chosen: option,
        isCorrect: false,
        message: blocked
          ? `${option === '__TIMEOUT__' ? 'Time expired — ' : ''}Shield absorbed the hit! Correct answer: ${currentQ.correctAnswer}. ${currentQ.explanation}`
          : `${option === '__TIMEOUT__' ? 'Time expired! ' : ''}Took 1 Heart damage! Correct answer: ${currentQ.correctAnswer}. ${currentQ.explanation}`,
      });
      if (onCaptureMistake) {
        void onCaptureMistake(
          createMistakeVaultEntry({
            uid: profile.uid,
            subject: currentQ.subject || activeBoss.subject,
            chapter: activeBoss.bossName,
            source: 'arena',
            questionPrompt: currentQ.prompt,
            studentAnswer: option === '__TIMEOUT__' ? 'Timed out' : option,
            correctAnswer: currentQ.correctAnswer,
            options: currentQ.options,
            explanation: currentQ.explanation,
          })
        );
      }
    }
  };

  const handleBossNext = () => {
    playClickSound();
    setHitFlash('none');
    setBossFloatingText(null);
    if (heroHp <= 0 || bossHp <= 0 || bossIndex >= activeBoss.questions.length - 1) {
      const won = heroHp > 0 && (bossHp <= 0 || correctCount >= Math.ceil(activeBoss.questions.length * 0.5));
      finishBossMatch(won, bossScore, correctCount, bossIndex + 1);
      return;
    }
    setBossIndex((i) => i + 1);
    setEliminatedOptions([]);
    setHintVisible(false);
    setBossFeedback(null);
  };

  const useFiftyFifty = () => {
    if (fiftyCharges <= 0 || bossFeedback || eliminatedOptions.length > 0) return;
    const currentQ = activeBoss.questions[bossIndex];
    const wrongOpts = currentQ.options.filter(
      (o) => o.trim().toLowerCase() !== currentQ.correctAnswer.trim().toLowerCase()
    );
    if (wrongOpts.length < 2) return;
    playPowerupSound();
    setFiftyCharges((c) => c - 1);
    setEliminatedOptions(shuffleArenaArray(wrongOpts).slice(0, 2));
  };

  const useHintPower = () => {
    if (hintCharges <= 0 || hintVisible) return;
    playPowerupSound();
    setHintCharges((c) => c - 1);
    setHintVisible(true);
  };

  const useShieldPower = () => {
    if (shieldCharges <= 0 || shieldActive || bossFeedback) return;
    playPowerupSound();
    setShieldCharges((c) => c - 1);
    setShieldActive(true);
  };

  // Cricket Delivery Handler
  const handleCricketAnswer = (option: string) => {
    if (sportsFeedback) return;
    const q = sportsQuestions[sportsIdx];
    if (!q) return;

    const starProfile = findSportStar('cricket', cricketStar);
    const isCorrect = option.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
    const nextBalls = cricketBallsBowled + 1;
    setCricketBallsBowled(nextBalls);
    setAnimTick((t) => t + 1);

    if (isCorrect) {
      const scored = cricketShot * (doubleBoosterActive ? 2 : 1);
      const nextRuns = cricketRuns + scored;
      setCricketRuns(nextRuns);
      setCricketBallLog((prev) => [...prev, String(scored)]);
      setCricketLastShotFx(cricketShot === 6 ? 'hit6' : cricketShot === 4 ? 'hit4' : 'hit2');
      if (cricketShot === 6 || doubleBoosterActive) {
        playCrowdCheerSound();
      } else {
        playCorrectSound(cricketShot === 4 ? 2 : 1);
      }
      setDoubleBoosterActive(false);
      setSportsFeedback({
        chosen: option,
        isCorrect: true,
        headline: `${
          cricketShot === 6
            ? starProfile.celebrationShout
            : cricketShot === 4
              ? `${starProfile.shortLabel} ${starProfile.signatureMove.toUpperCase()}!`
              : `${starProfile.shortLabel} CLEAN RUNS!`
        } +${scored} Runs`,
        explanation: q.explanation,
      });
    } else {
      const nextWickets = cricketWickets + 1;
      setCricketWickets(nextWickets);
      setCricketBallLog((prev) => [...prev, 'W']);
      setCricketLastShotFx('out');
      setDoubleBoosterActive(false);
      playWrongSound();
      setSportsFeedback({
        chosen: option,
        isCorrect: false,
        headline:
          option === '__TIMEOUT__'
            ? `TIME UP — CLEAN BOWLED! Answer: ${q.correctAnswer}`
            : `WICKET DOWN! Correct answer: ${q.correctAnswer}`,
        explanation: q.explanation,
      });
    }
  };

  const handleCricketNextBall = () => {
    playClickSound();
    const wonChase = cricketRuns >= cricketTarget;
    const allOut = cricketWickets >= 3;
    const overDone = cricketBallsBowled >= cricketTotalBalls || sportsIdx >= sportsQuestions.length - 1;

    if (wonChase || allOut || overDone) {
      if (tournamentActive) {
        completeTournamentMatch(wonChase, `${cricketRuns}/${cricketWickets}`, `${cricketTarget - 1} Target`);
        return;
      }
      roundAwardedRef.current = true;
      const finalScore = cricketRuns * 55 + (wonChase ? 250 : 0) + (3 - cricketWickets) * 40;
      const updatedBest = saveBestScore(finalScore);
      setBestScore(updatedBest);
      if (wonChase) playVictorySound();
      const xpEarned = wonChase ? 45 : Math.max(12, cricketRuns * 2);
      const coinsEarned = wonChase ? 30 : Math.max(10, Math.round(xpEarned * 0.65));
      const starProfile = findSportStar('cricket', cricketStar);
      const teamProfile = findSportTeam('cricket', cricketTeam);
      void dispatchArenaReward(
        `arena_cricket_${new Date().toISOString().slice(0, 10)}_${Date.now()}`,
        xpEarned,
        wonChase ? 'sharp_shooter' : undefined,
        undefined,
        coinsEarned
      );
      setSummaryData({
        won: wonChase,
        title: wonChase ? `${teamProfile.name} Super Over Victory!` : `${teamProfile.shortCode} Innings Complete`,
        subtitle: wonChase
          ? `${starProfile.name} (${teamProfile.shortCode}) chased ${cricketTarget} runs in ${cricketBallsBowled} balls!`
          : `${starProfile.shortLabel} scored ${cricketRuns}/${cricketWickets} chasing ${cricketTarget}.`,
        score: finalScore,
        xpEarned,
        coinsEarned,
        statLines: [
          { label: 'Final Score', value: `${cricketRuns}/${cricketWickets} (${cricketBallsBowled} balls)` },
          { label: 'Target', value: `${cricketTarget} Runs` },
          { label: 'Rewards Earned', value: `+${xpEarned} XP · +${coinsEarned} Coins` },
        ],
      });
      setScreen('ROUND_SUMMARY');
      return;
    }

    setCricketLastShotFx('idle');
    setSportsFeedback(null);
    setSportsIdx((i) => i + 1);
  };

  // Football Penalty Kick Handler
  const handleFootballKick = (option: string) => {
    if (sportsFeedback) return;
    const q = sportsQuestions[sportsIdx];
    if (!q) return;

    const starProfile = findSportStar('football', footballStar);
    const isCorrect = option.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
    const nextKick = footballKickNum + 1;
    setFootballKickNum(nextKick);
    setAnimTick((t) => t + 1);

    const zones: PenaltyZone[] = ['left', 'center', 'right'];
    if (isCorrect) {
      const otherZones = zones.filter((z) => z !== footballZone);
      const keeperJump = otherZones[Math.floor(Math.random() * otherZones.length)];
      setFootballKeeperDive(keeperJump);
      setFootballUserGoals((g) => g + 1);
      setFootballKickLog((prev) => [...prev, 'goal']);
      setFootballBallState('goal');
      playCorrectSound(3);
      setSportsFeedback({
        chosen: option,
        isCorrect: true,
        headline: `${starProfile.celebrationShout} (${footballZone.toUpperCase()} corner)`,
        explanation: q.explanation,
      });
    } else {
      setFootballKeeperDive(footballZone);
      setFootballRivalGoals((g) => g + 1);
      setFootballKickLog((prev) => [...prev, 'save']);
      setFootballBallState('saved');
      playWrongSound();
      setSportsFeedback({
        chosen: option,
        isCorrect: false,
        headline:
          option === '__TIMEOUT__'
            ? `TIME UP — KEEPER SAVED! Answer: ${q.correctAnswer}`
            : `SAVED BY KEEPER! Rival takes a point. Answer: ${q.correctAnswer}`,
        explanation: q.explanation,
      });
    }
  };

  const handleFootballNextKick = () => {
    playClickSound();
    const teamProfile = findSportTeam('football', footballTeam);
    const rivalName =
      tournamentActive && tournamentRounds[tournamentRoundIdx]
        ? tournamentRounds[tournamentRoundIdx].rivalTeam.name
        : 'Cosmic United';

    if (footballKickNum >= footballMaxKicks || sportsIdx >= sportsQuestions.length - 1) {
      const won = footballUserGoals > footballRivalGoals;
      if (tournamentActive) {
        completeTournamentMatch(won, `${footballUserGoals} Goals`, `${footballRivalGoals} Goals`);
        return;
      }
      roundAwardedRef.current = true;
      const finalScore = footballUserGoals * 180 + (won ? 240 : 0);
      const updatedBest = saveBestScore(finalScore);
      setBestScore(updatedBest);
      if (won) playVictorySound();
      const xpEarned = won ? 45 : Math.max(15, footballUserGoals * 7);
      const coinsEarned = won ? 30 : Math.max(10, Math.round(xpEarned * 0.65));
      const starProfile = findSportStar('football', footballStar);
      void dispatchArenaReward(
        `arena_football_${new Date().toISOString().slice(0, 10)}_${Date.now()}`,
        xpEarned,
        won ? 'sharp_shooter' : undefined,
        undefined,
        coinsEarned
      );
      setSummaryData({
        won,
        title: won ? `${teamProfile.name} Shootout Champions!` : `${teamProfile.shortCode} Shootout Complete`,
        subtitle: `Final Tally: ${starProfile.shortLabel} (${teamProfile.shortCode}) ${footballUserGoals} – ${footballRivalGoals} ${rivalName}`,
        score: finalScore,
        xpEarned,
        coinsEarned,
        statLines: [
          { label: 'Goals Scored', value: `${footballUserGoals} / ${footballMaxKicks}` },
          { label: 'Rival Score', value: `${footballRivalGoals}` },
          { label: 'Rewards Earned', value: `+${xpEarned} XP · +${coinsEarned} Coins` },
        ],
      });
      setScreen('ROUND_SUMMARY');
      return;
    }

    setFootballBallState('ready');
    setSportsFeedback(null);
    setSportsIdx((i) => i + 1);
  };

  // 100m Track Sprint Hurdles Handler
  const handleTrackAnswer = (option: string) => {
    if (sportsFeedback) return;
    const q = sportsQuestions[sportsIdx];
    if (!q) return;

    const starProfile = findSportStar('track', trackStar);
    const isCorrect = option.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
    const nextHurdle = trackHurdle + 1;
    setTrackHurdle(nextHurdle);
    setAnimTick((t) => t + 1);

    if (isCorrect) {
      const nextStreak = trackStreak + 1;
      const stepBase = tournamentActive ? 25 : 13;
      const boost = nextStreak >= 3 ? stepBase + 3 : stepBase;
      setTrackStreak(nextStreak);
      setTrackHopping(true);
      window.setTimeout(() => setTrackHopping(false), 460);
      setTrackDistance((d) => Math.min(100, d + boost));
      setTrackRival1((r) => Math.min(96, r + (tournamentActive ? 18 : 9) + Math.floor(Math.random() * 4)));
      setTrackRival2((r) => Math.min(94, r + (tournamentActive ? 16 : 8) + Math.floor(Math.random() * 5)));
      playCorrectSound(nextStreak);
      setSportsFeedback({
        chosen: option,
        isCorrect: true,
        headline: `${starProfile.celebrationShout} +${boost}m Sprint Boost (Streak ${nextStreak})`,
        explanation: q.explanation,
      });
    } else {
      setTrackStreak(0);
      setTrackDistance((d) => Math.min(100, d + 6));
      setTrackRival1((r) => Math.min(100, r + (tournamentActive ? 26 : 14)));
      setTrackRival2((r) => Math.min(100, r + (tournamentActive ? 24 : 12)));
      playWrongSound();
      setSportsFeedback({
        chosen: option,
        isCorrect: false,
        headline:
          option === '__TIMEOUT__'
            ? `TIME UP — LOST STRIDE! Answer: ${q.correctAnswer}`
            : `CLIPPED HURDLE! Correct answer: ${q.correctAnswer}`,
        explanation: q.explanation,
      });
    }
  };

  const handleTrackNextHurdle = () => {
    playClickSound();
    if (trackDistance >= 100 || trackHurdle >= trackMaxHurdles || sportsIdx >= sportsQuestions.length - 1) {
      const won = trackDistance >= trackRival1 && trackDistance >= trackRival2;
      if (tournamentActive) {
        completeTournamentMatch(won, `${trackDistance}m`, `${Math.max(trackRival1, trackRival2)}m`);
        return;
      }
      roundAwardedRef.current = true;
      const finalScore = trackDistance * 10 + (won ? 300 : 0);
      const updatedBest = saveBestScore(finalScore);
      setBestScore(updatedBest);
      if (won) playVictorySound();
      const xpEarned = won ? 45 : Math.max(15, Math.round(trackDistance * 0.3));
      const coinsEarned = won ? 30 : Math.max(10, Math.round(xpEarned * 0.65));
      const starProfile = findSportStar('track', trackStar);
      const teamProfile = findSportTeam('track', trackTeam);
      void dispatchArenaReward(
        `arena_track_${new Date().toISOString().slice(0, 10)}_${Date.now()}`,
        xpEarned,
        won ? 'sharp_shooter' : undefined,
        undefined,
        coinsEarned
      );
      setSummaryData({
        won,
        title: won ? `${teamProfile.name} Gold Medal 100m Finish!` : 'Track Heat Complete',
        subtitle: won
          ? `${starProfile.name} & Viggi crossed the finish tape first (${trackDistance}m)!`
          : `Distance reached: ${trackDistance}m vs Rival Lead ${Math.max(trackRival1, trackRival2)}m`,
        score: finalScore,
        xpEarned,
        coinsEarned,
        statLines: [
          { label: 'Your Distance', value: `${trackDistance}m` },
          { label: 'Rival Best', value: `${Math.max(trackRival1, trackRival2)}m` },
          { label: 'Rewards Earned', value: `+${xpEarned} XP · +${coinsEarned} Coins` },
        ],
      });
      setScreen('ROUND_SUMMARY');
      return;
    }

    setSportsFeedback(null);
    setSportsIdx((i) => i + 1);
  };

  // Basketball 3-Pointer Shootout Handlers
  const handleBasketballShot = (option: string) => {
    if (sportsFeedback) return;
    const q = sportsQuestions[sportsIdx];
    if (!q) return;

    const starProfile = findSportStar('basketball', bballStar);
    const isCorrect = option.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
    const nextNum = bballShotNum + 1;
    setBballShotNum(nextNum);
    setAnimTick((t) => t + 1);

    if (isCorrect) {
      const pts = bballShotChoice * (doubleBoosterActive ? 2 : 1);
      setBballScore((s) => s + pts);
      setBballShotLog((prev) => [...prev, `+${pts}`]);
      setBballArcState('swish');
      setDoubleBoosterActive(false);
      if (bballShotChoice === 3 || doubleBoosterActive) playCrowdCheerSound();
      else playCorrectSound(2);
      setSportsFeedback({
        chosen: option,
        isCorrect: true,
        headline: `${starProfile.celebrationShout} +${pts} pts Swish!`,
        explanation: q.explanation,
      });
    } else {
      setBballRivalScore((s) => s + 2);
      setBballShotLog((prev) => [...prev, '0']);
      setBballArcState('rimout');
      setDoubleBoosterActive(false);
      playWrongSound();
      setSportsFeedback({
        chosen: option,
        isCorrect: false,
        headline:
          option === '__TIMEOUT__'
            ? `SHOT CLOCK VIOLATION! Answer: ${q.correctAnswer}`
            : `RIMMED OUT! Correct answer: ${q.correctAnswer}`,
        explanation: q.explanation,
      });
    }
  };

  const handleBasketballNext = () => {
    playClickSound();
    const starProfile = findSportStar('basketball', bballStar);
    const teamProfile = findSportTeam('basketball', bballTeam);
    if (bballShotNum >= bballMaxShots || sportsIdx >= sportsQuestions.length - 1) {
      const won = bballScore >= bballRivalScore && bballScore >= (tournamentActive ? 5 : 8);
      if (tournamentActive) {
        completeTournamentMatch(won, `${bballScore} pts`, `${bballRivalScore} pts`);
        return;
      }
      roundAwardedRef.current = true;
      const finalScore = bballScore * 90 + (won ? 240 : 0);
      const updatedBest = saveBestScore(finalScore);
      setBestScore(updatedBest);
      if (won) playVictorySound();
      const xpEarned = won ? 45 : Math.max(15, bballScore * 2);
      const coinsEarned = won ? 30 : Math.max(10, Math.round(xpEarned * 0.65));
      void dispatchArenaReward(
        `arena_bball_${new Date().toISOString().slice(0, 10)}_${Date.now()}`,
        xpEarned,
        won ? 'sharp_shooter' : undefined,
        undefined,
        coinsEarned
      );
      setSummaryData({
        won,
        title: won ? `${teamProfile.name} Buzzer-Beater Win!` : 'Shootout Complete',
        subtitle: `Final Court Score: ${starProfile.shortLabel} (${teamProfile.shortCode}) ${bballScore} – ${bballRivalScore} Nebula Hoops`,
        score: finalScore,
        xpEarned,
        coinsEarned,
        statLines: [
          { label: 'Your Points', value: `${bballScore}` },
          { label: 'Rival Points', value: `${bballRivalScore}` },
          { label: 'Rewards Earned', value: `+${xpEarned} XP · +${coinsEarned} Coins` },
        ],
      });
      setScreen('ROUND_SUMMARY');
      return;
    }
    setBballArcState('ready');
    setSportsFeedback(null);
    setSportsIdx((i) => i + 1);
  };

  // Badminton Championship Smash Handlers
  const handleBadmintonRally = (option: string) => {
    if (sportsFeedback) return;
    const q = sportsQuestions[sportsIdx];
    if (!q) return;
    const starProfile = findSportStar('badminton', badminStar);
    const isCorrect = option.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
    setAnimTick((t) => t + 1);

    if (isCorrect) {
      const pts = badminShot * (doubleBoosterActive ? 2 : 1);
      setBadminScore((s) => Math.min(badminTarget, s + pts));
      setBadminShuttleFx('winner');
      setDoubleBoosterActive(false);
      if (badminShot >= 4 || doubleBoosterActive) playCrowdCheerSound();
      else playCorrectSound(3);
      setSportsFeedback({
        chosen: option,
        isCorrect: true,
        headline: `${starProfile.celebrationShout} +${pts} Court Points`,
        explanation: q.explanation,
      });
    } else {
      setBadminRivalScore((s) => Math.min(badminTarget, s + 3));
      setBadminShuttleFx('fault');
      setDoubleBoosterActive(false);
      playWrongSound();
      setSportsFeedback({
        chosen: option,
        isCorrect: false,
        headline:
          option === '__TIMEOUT__'
            ? `TIME UP — FAULT! Answer: ${q.correctAnswer}`
            : `NET FAULT! Rival scores 3 pts. Answer: ${q.correctAnswer}`,
        explanation: q.explanation,
      });
    }
  };

  const handleBadmintonNext = () => {
    playClickSound();
    const starProfile = findSportStar('badminton', badminStar);
    const teamProfile = findSportTeam('badminton', badminTeam);
    if (
      badminScore >= badminTarget ||
      badminRivalScore >= badminTarget ||
      sportsIdx >= sportsQuestions.length - 1
    ) {
      const won = badminScore >= badminRivalScore;
      if (tournamentActive) {
        completeTournamentMatch(won, `${badminScore} pts`, `${badminRivalScore} pts`);
        return;
      }
      roundAwardedRef.current = true;
      const finalScore = badminScore * 85 + (won ? 260 : 0);
      const updatedBest = saveBestScore(finalScore);
      setBestScore(updatedBest);
      if (won) playVictorySound();
      const xpEarned = won ? 45 : Math.max(15, badminScore * 2);
      const coinsEarned = won ? 30 : Math.max(10, Math.round(xpEarned * 0.65));
      void dispatchArenaReward(
        `arena_badminton_${new Date().toISOString().slice(0, 10)}_${Date.now()}`,
        xpEarned,
        won ? 'sharp_shooter' : undefined,
        undefined,
        coinsEarned
      );
      setSummaryData({
        won,
        title: won ? `${teamProfile.name} Badminton Champion!` : 'Match Complete',
        subtitle: `Set Score: ${starProfile.shortLabel} (${teamProfile.shortCode}) ${badminScore} – ${badminRivalScore} Cosmic Shuttler`,
        score: finalScore,
        xpEarned,
        coinsEarned,
        statLines: [
          { label: 'Your Points', value: `${badminScore} / ${badminTarget}` },
          { label: 'Opponent', value: `${badminRivalScore}` },
          { label: 'Rewards Earned', value: `+${xpEarned} XP · +${coinsEarned} Coins` },
        ],
      });
      setScreen('ROUND_SUMMARY');
      return;
    }
    setBadminShuttleFx('ready');
    setSportsFeedback(null);
    setSportsIdx((i) => i + 1);
  };

  // Cinema Blockbuster Showtime Handlers
  const handleCinemaAnswer = (option: string) => {
    if (sportsFeedback) return;
    const q = sportsQuestions[sportsIdx];
    if (!q) return;

    const isCorrect = option.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
    const nextReel = cinemaReelNum + 1;
    setCinemaReelNum(nextReel);

    if (isCorrect) {
      const gainedCr = (doubleBoosterActive ? 45 : 25);
      setCinemaBoxOfficeCr((c) => c + gainedCr);
      setCinemaAudienceRating((r) => Math.min(5, +(r + 0.4).toFixed(1)));
      setDoubleBoosterActive(false);
      playCrowdCheerSound();
      setSportsFeedback({
        chosen: option,
        isCorrect: true,
        headline: `HOUSEFULL HIT! +₹${gainedCr} Cr Box Office!`,
        explanation: q.explanation,
      });
    } else {
      setCinemaAudienceRating((r) => Math.max(1, +(r - 0.5).toFixed(1)));
      setDoubleBoosterActive(false);
      playWrongSound();
      setSportsFeedback({
        chosen: option,
        isCorrect: false,
        headline:
          option === '__TIMEOUT__'
            ? `REEL TIME UP! Correct answer: ${q.correctAnswer}`
            : `CRITICS PAUSED SCENE! Correct answer: ${q.correctAnswer}`,
        explanation: q.explanation,
      });
    }
  };

  const handleCinemaNextReel = () => {
    playClickSound();
    if (cinemaReelNum >= cinemaTotalReels || sportsIdx >= sportsQuestions.length - 1) {
      const won = cinemaBoxOfficeCr >= cinemaTargetCr;
      roundAwardedRef.current = true;
      const finalScore = cinemaBoxOfficeCr * 12 + Math.round(cinemaAudienceRating * 80);
      const updatedBest = saveBestScore(finalScore);
      setBestScore(updatedBest);
      if (won) playCinemaFanfareSound();
      const xpEarned = won ? 50 : Math.max(15, Math.round(cinemaBoxOfficeCr / 3));
      const coinsEarned = won ? 35 : Math.max(10, Math.round(xpEarned * 0.65));
      void dispatchArenaReward(
        `arena_cinema_${new Date().toISOString().slice(0, 10)}_${Date.now()}`,
        xpEarned,
        won ? 'deep_thinker' : undefined,
        undefined,
        coinsEarned
      );
      setSummaryData({
        won,
        title: won ? 'All-Time Blockbuster Premiere!' : 'Box Office Screening Complete',
        subtitle: won
          ? `Collected ₹${cinemaBoxOfficeCr} Cr across ${cinemaGenre} reels with ${cinemaAudienceRating}★ reviews!`
          : `Box Office reached ₹${cinemaBoxOfficeCr} Cr (Target: ₹${cinemaTargetCr} Cr).`,
        score: finalScore,
        xpEarned,
        coinsEarned,
        statLines: [
          { label: 'Box Office', value: `₹${cinemaBoxOfficeCr} Cr` },
          { label: 'Audience Rating', value: `${cinemaAudienceRating} ★ / 5` },
          { label: 'Rewards Earned', value: `+${xpEarned} XP · +${coinsEarned} Coins` },
        ],
      });
      setScreen('ROUND_SUMMARY');
      return;
    }
    setSportsFeedback(null);
    setSportsIdx((i) => i + 1);
  };

  // Per-Question Timeout Ref & Interval (runs across Boss, Hot-Seat & all Sports/Cinema stages)
  const questionTimeoutHandlerRef = useRef<() => void>(() => {});
  questionTimeoutHandlerRef.current = () => {
    if (selectedMode === 'boss') handleBossOptionPick('__TIMEOUT__');
    else if (selectedMode === 'hotseat') handleHotSeatPick('__TIMEOUT__');
    else if (selectedMode === 'cricket') handleCricketAnswer('__TIMEOUT__');
    else if (selectedMode === 'football') handleFootballKick('__TIMEOUT__');
    else if (selectedMode === 'track') handleTrackAnswer('__TIMEOUT__');
    else if (selectedMode === 'basketball') handleBasketballShot('__TIMEOUT__');
    else if (selectedMode === 'badminton') handleBadmintonRally('__TIMEOUT__');
    else if (selectedMode === 'cinema') handleCinemaAnswer('__TIMEOUT__');
  };

  useEffect(() => {
    if (screen !== 'PLAYING') return;
    const timedModes: ArenaMode[] = ['boss', 'cricket', 'football', 'track', 'basketball', 'badminton', 'cinema', 'hotseat'];
    if (!timedModes.includes(selectedMode)) return;
    if (selectedMode === 'boss' && bossFeedback) return;
    if (selectedMode === 'hotseat' && hotseatFeedback) return;
    if (selectedMode !== 'boss' && selectedMode !== 'hotseat' && sportsFeedback) return;
    if (questionSecondsLeft <= 0) {
      questionTimeoutHandlerRef.current();
      return;
    }
    const timer = window.setInterval(() => {
      setQuestionSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screen, selectedMode, bossFeedback, hotseatFeedback, sportsFeedback, questionSecondsLeft]);

  const activateDoubleBooster = () => {
    if (doubleBoosterCharges <= 0 || doubleBoosterActive || sportsFeedback) return;
    playPowerupSound();
    setDoubleBoosterCharges((c) => c - 1);
    setDoubleBoosterActive(true);
  };

  // Start Flash Sprint (prioritize unseen statements every game!)
  const startSprintGame = useCallback(() => {
    playPowerupSound();
    roundAwardedRef.current = false;
    setArenaRewardNotice(null);
    setSelectedMode('sprint');
    const unseen = shuffleArenaArray(
      SPRINT_STATEMENTS.filter((s) => !sessionSeenSprintIdsRef.current.has(s.id))
    );
    let ordered = unseen;
    if (unseen.length < 10) {
      sessionSeenSprintIdsRef.current.clear();
      ordered = [...unseen, ...shuffleArenaArray(SPRINT_STATEMENTS.filter((s) => !unseen.some((u) => u.id === s.id)))];
    } else {
      const rest = shuffleArenaArray(SPRINT_STATEMENTS.filter((s) => !unseen.some((u) => u.id === s.id)));
      ordered = [...unseen, ...rest];
    }
    setSprintDeck(ordered);
    setSprintIdx(0);
    setSprintSeconds(60);
    setSprintScore(0);
    setSprintCombo(0);
    setSprintBestCombo(0);
    setSprintAnswered(0);
    setSprintRight(0);
    setSprintFlash(null);
    setScreen('PLAYING');
  }, []);

  const answerSprint = useCallback(
    (guessTrue: boolean) => {
      if (screen !== 'PLAYING' || selectedMode !== 'sprint') return;
      const card = sprintDeck[sprintIdx % sprintDeck.length];
      if (!card) return;
      sessionSeenSprintIdsRef.current.add(card.id);
      const ok = card.isTrue === guessTrue;
      setSprintAnswered((n) => n + 1);
      if (ok) {
        const nextCombo = sprintCombo + 1;
        const mult = Math.min(5, 1 + Math.floor(nextCombo / 2));
        playCorrectSound(nextCombo);
        setSprintCombo(nextCombo);
        setSprintBestCombo((b) => Math.max(b, nextCombo));
        setSprintRight((r) => r + 1);
        setSprintScore((s) => s + 80 * mult);
        setSprintFlash({ ok: true, reason: `+${80 * mult} pts! ${card.reason}` });
      } else {
        playWrongSound();
        setSprintCombo(0);
        setSprintFlash({ ok: false, reason: card.reason });
      }
      setSprintIdx((i) => i + 1);
    },
    [screen, selectedMode, sprintDeck, sprintIdx, sprintCombo]
  );

  useEffect(() => {
    if (screen !== 'PLAYING' || selectedMode !== 'sprint') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1' || e.key === 'ArrowLeft') {
        e.preventDefault();
        answerSprint(true);
      } else if (e.key === '2' || e.key === 'ArrowRight') {
        e.preventDefault();
        answerSprint(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, selectedMode, answerSprint]);

  // Start Memory Pair Challenge (picks fresh 6-pair slice out of 10+ pairs on every play!)
  const startMemoryGame = useCallback((deck: MemoryPairDeck) => {
    playPowerupSound();
    roundAwardedRef.current = false;
    setArenaRewardNotice(null);
    setSelectedMode('memory');
    setSelectedMemoryDeck(deck);

    const unseenPairs = shuffleArenaArray(
      deck.pairs.filter((p) => !sessionSeenMemoryPairIdsRef.current.has(`${deck.id}_${p.id}`))
    );
    const seenPairs = shuffleArenaArray(
      deck.pairs.filter((p) => sessionSeenMemoryPairIdsRef.current.has(`${deck.id}_${p.id}`))
    );
    const chosenPairs = [...unseenPairs, ...seenPairs].slice(0, 6);
    if (unseenPairs.length < 4) {
      deck.pairs.forEach((p) => sessionSeenMemoryPairIdsRef.current.delete(`${deck.id}_${p.id}`));
    }
    chosenPairs.forEach((p) => sessionSeenMemoryPairIdsRef.current.add(`${deck.id}_${p.id}`));

    const rawTiles: MemoryCardTile[] = chosenPairs.flatMap((pair) => [
      { uid: `${pair.id}_t`, pairId: pair.id, text: pair.term, kind: 'term', matched: false },
      { uid: `${pair.id}_m`, pairId: pair.id, text: pair.match, kind: 'match', matched: false },
    ]);
    setMemoryCards(shuffleArenaArray(rawTiles));
    setFlippedIndices([]);
    setMemoryMoves(0);
    setMemorySeconds(0);
    setMemoryLocked(false);
    setScreen('PLAYING');
  }, []);

  const handleMemoryFlip = (idx: number) => {
    if (memoryLocked || flippedIndices.includes(idx) || memoryCards[idx]?.matched) return;
    playClickSound();
    const nextFlipped = [...flippedIndices, idx];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      const [firstIdx, secondIdx] = nextFlipped;
      const firstCard = memoryCards[firstIdx];
      const secondCard = memoryCards[secondIdx];
      const nextMoves = memoryMoves + 1;
      setMemoryMoves(nextMoves);

      if (firstCard && secondCard && firstCard.pairId === secondCard.pairId) {
        playCorrectSound(2);
        const updated = memoryCards.map((c, i) =>
          i === firstIdx || i === secondIdx ? { ...c, matched: true } : c
        );
        setMemoryCards(updated);
        setFlippedIndices([]);

        if (updated.every((c) => c.matched)) {
          playVictorySound();
          roundAwardedRef.current = true;
          const memScore = Math.max(200, 1200 - nextMoves * 40 - memorySeconds * 4);
          const updatedBest = saveBestScore(memScore);
          setBestScore(updatedBest);
          const xpEarned = 30;
          const coinsEarned = 20;
          void dispatchArenaReward(
            `arena_mem_${selectedMemoryDeck.id}_${new Date().toISOString().slice(0, 10)}_${Date.now()}`,
            xpEarned,
            'deep_thinker',
            selectedMemoryDeck.subject,
            coinsEarned
          );
          setSummaryData({
            won: true,
            title: `${selectedMemoryDeck.title} Cleared!`,
            subtitle: `Matched all 6 fresh formula pairs in ${nextMoves} moves (${memorySeconds}s)`,
            score: memScore,
            xpEarned,
            coinsEarned,
            statLines: [
              { label: 'Total Moves', value: `${nextMoves}` },
              { label: 'Time Taken', value: `${memorySeconds}s` },
              { label: 'Rewards Earned', value: `+${xpEarned} XP · +${coinsEarned} Coins` },
            ],
          });
          setScreen('ROUND_SUMMARY');
        }
      } else {
        setMemoryLocked(true);
        window.setTimeout(() => {
          setFlippedIndices([]);
          setMemoryLocked(false);
        }, 650);
      }
    }
  };

  // Start Classroom Escape Vault (4-Digit Stem Lock-Cracker)
  const startVaultGame = useCallback(() => {
    playPowerupSound();
    roundAwardedRef.current = false;
    setArenaRewardNotice(null);
    const picked = shuffleArenaArray(VAULT_CLUES_BANK).slice(0, 4);
    setSelectedMode('vault');
    setVaultClues(picked);
    setVaultDigits([null, null, null, null]);
    setVaultDialIdx(0);
    setVaultStrikes(0);
    setVaultHintVisible(false);
    setVaultFeedback(null);
    setScreen('PLAYING');
  }, []);

  const handleVaultDigitPick = (digit: number) => {
    const clue = vaultClues[vaultDialIdx];
    if (!clue) return;
    if (digit === clue.digit) {
      const nextDigits = [...vaultDigits];
      nextDigits[vaultDialIdx] = digit;
      setVaultDigits(nextDigits);
      setVaultHintVisible(false);

      if (vaultDialIdx === 3) {
        playVaultUnlockSound();
        roundAwardedRef.current = true;
        const scoreEarned = Math.max(450, 950 - vaultStrikes * 150);
        const updatedBest = saveBestScore(scoreEarned);
        setBestScore(updatedBest);
        const xpEarned = 35;
        const coinsEarned = 25;
        void dispatchArenaReward(
          `arena_vault_${new Date().toISOString().slice(0, 10)}_${Date.now()}`,
          xpEarned,
          'deep_thinker',
          clue.subject,
          coinsEarned
        );
        setSummaryData({
          won: true,
          title: 'Titanium Study Vault Cracked!',
          subtitle: `Unlocked all 4 security dials with ${vaultStrikes} alarm strike${vaultStrikes === 1 ? '' : 's'}.`,
          score: scoreEarned,
          xpEarned,
          coinsEarned,
          statLines: [
            { label: 'Vault Code', value: nextDigits.join(' - ') },
            { label: 'Alarm Strikes', value: `${vaultStrikes} / 3` },
            { label: 'Vault Score', value: `${scoreEarned}` },
          ],
        });
        setScreen('ROUND_SUMMARY');
      } else {
        playVaultDialSound();
        setVaultFeedback({
          ok: true,
          text: `Dial ${vaultDialIdx + 1} unlocked (${digit})! ${clue.explanation}`,
        });
        setVaultDialIdx((i) => i + 1);
      }
    } else {
      playWrongSound();
      const nextStrikes = vaultStrikes + 1;
      setVaultStrikes(nextStrikes);
      if (nextStrikes >= 3) {
        roundAwardedRef.current = true;
        const solvedCount = vaultDigits.filter((d) => d !== null).length;
        const partialXp = 10;
        const partialCoins = 5;
        void dispatchArenaReward(
          `arena_vault_try_${new Date().toISOString().slice(0, 10)}_${Date.now()}`,
          partialXp,
          undefined,
          clue.subject,
          partialCoins
        );
        setSummaryData({
          won: false,
          title: 'Vault Security Alarm Triggered',
          subtitle: `You cracked ${solvedCount} of 4 dials cleanly before 3 strikes.`,
          score: solvedCount * 150,
          xpEarned: partialXp,
          coinsEarned: partialCoins,
          statLines: [
            { label: 'Dials Cracked', value: `${solvedCount} / 4` },
            { label: 'Alarm Strikes', value: '3 / 3' },
            { label: 'Last Clue Answer', value: String(clue.digit) },
          ],
        });
        setScreen('ROUND_SUMMARY');
      } else {
        setVaultFeedback({
          ok: false,
          text: `Digit ${digit} jammed the tumbler! Try using the Concept Hint (${3 - nextStrikes} tries left).`,
        });
      }
    }
  };

  // Start Rocket Term Scramble Blitz
  const prepareScrambleTiles = (word: string) => {
    const chars = word.toUpperCase().split('');
    let shuffled = shuffleArenaArray(chars);
    if (shuffled.join('') === chars.join('') && chars.length > 1) {
      shuffled = [...chars.slice(1), chars[0]];
    }
    setScramblePoolTiles(shuffled.map((ch, i) => ({ uid: `${word}_${i}_${Math.random().toString(36).slice(2, 5)}`, char: ch, used: false })));
    setScramblePickedTiles([]);
    setScrambleHintShown(false);
  };

  const startScrambleGame = useCallback(() => {
    playPowerupSound();
    roundAwardedRef.current = false;
    setArenaRewardNotice(null);
    const deck = shuffleArenaArray(SCRAMBLE_TERMS_BANK);
    setSelectedMode('scramble');
    setScrambleDeck(deck);
    setScrambleIdx(0);
    setScrambleSeconds(60);
    setScrambleSolved(0);
    setScrambleCombo(0);
    setScrambleScore(0);
    setScrambleBoostFx(false);
    setScrambleFlash(null);
    if (deck[0]) {
      prepareScrambleTiles(deck[0].answer);
    }
    setScreen('PLAYING');
  }, []);

  const handleScrambleTapTile = (tileIdx: number) => {
    const tile = scramblePoolTiles[tileIdx];
    const currentItem = scrambleDeck[scrambleIdx % Math.max(1, scrambleDeck.length)];
    if (!tile || tile.used || !currentItem) return;
    playClickSound();

    const updatedPool = scramblePoolTiles.map((t, i) => (i === tileIdx ? { ...t, used: true } : t));
    const nextPicked = [...scramblePickedTiles, { uid: tile.uid, char: tile.char }];
    setScramblePoolTiles(updatedPool);
    setScramblePickedTiles(nextPicked);

    const assembled = nextPicked.map((p) => p.char).join('');
    const target = currentItem.answer.toUpperCase();
    if (assembled.length === target.length) {
      if (assembled === target) {
        const nextCombo = scrambleCombo + 1;
        const nextSolved = scrambleSolved + 1;
        const gained = 160 + nextCombo * 40;
        const nextScore = scrambleScore + gained;
        playCorrectSound(nextCombo);
        setScrambleCombo(nextCombo);
        setScrambleSolved(nextSolved);
        setScrambleScore(nextScore);
        setScrambleBoostFx(true);
        window.setTimeout(() => setScrambleBoostFx(false), 550);
        setScrambleFlash({ ok: true, text: `Thrusters Fired! "${target}" unlocked (+${gained} pts)` });

        if (nextSolved >= 5) {
          playVictorySound();
          roundAwardedRef.current = true;
          const timeBonus = scrambleSeconds * 10;
          const totalScore = nextScore + timeBonus;
          const updatedBest = saveBestScore(totalScore);
          setBestScore(updatedBest);
          const xpEarned = 40;
          const coinsEarned = 30;
          void dispatchArenaReward(
            `arena_scramble_orb_${new Date().toISOString().slice(0, 10)}_${Date.now()}`,
            xpEarned,
            'speed_learner',
            currentItem.subject,
            coinsEarned
          );
          setSummaryData({
            won: true,
            title: 'Rocket Launched Into Full Orbit!',
            subtitle: `Unscrambled all 5 STEM terms with ${scrambleSeconds}s left on the countdown clock!`,
            score: totalScore,
            xpEarned,
            coinsEarned,
            statLines: [
              { label: 'Orbit Altitude', value: '2000m (Max)' },
              { label: 'Time Remaining', value: `${scrambleSeconds}s` },
              { label: 'Final Score', value: `${totalScore}` },
            ],
          });
          setScreen('ROUND_SUMMARY');
          return;
        }

        const nextIdx = scrambleIdx + 1;
        const nextWord = scrambleDeck[nextIdx % scrambleDeck.length];
        setScrambleIdx(nextIdx);
        if (nextWord) prepareScrambleTiles(nextWord.answer);
      } else {
        playWrongSound();
        setScrambleCombo(0);
        setScrambleFlash({ ok: false, text: `"${assembled}" didn't match — tiles reset! Use Hint if stuck.` });
        prepareScrambleTiles(target);
      }
    }
  };

  const handleScrambleUndoSlot = (slotIdx: number) => {
    const removed = scramblePickedTiles[slotIdx];
    if (!removed) return;
    playClickSound();
    setScramblePickedTiles((prev) => prev.filter((_, i) => i !== slotIdx));
    setScramblePoolTiles((prev) => prev.map((t) => (t.uid === removed.uid ? { ...t, used: false } : t)));
  };

  const handleScrambleSkip = () => {
    playClickSound();
    setScrambleCombo(0);
    const nextIdx = scrambleIdx + 1;
    const nextItem = scrambleDeck[nextIdx % Math.max(1, scrambleDeck.length)];
    setScrambleIdx(nextIdx);
    setScrambleFlash({ ok: false, text: 'Skipped to next rocket term.' });
    if (nextItem) prepareScrambleTiles(nextItem.answer);
  };

  // Start Scholar Millionaire Hot-Seat
  const startHotSeatGame = useCallback(() => {
    playPowerupSound();
    roundAwardedRef.current = false;
    setArenaRewardNotice(null);
    const combinedBase = [
      ...SPORTS_KNOWLEDGE_POOL,
      ...BOSS_ENCOUNTERS.flatMap((b) => b.questions),
    ];
    const deck = buildFreshDeck(combinedBase, hotseatSubject, 9);
    setSelectedMode('hotseat');
    setHotseatQuestions(deck.slice(0, 8));
    setHotseatReserveQ(deck[8] || deck[0] || null);
    setHotseatRungIdx(0);
    setHotseatEliminated([]);
    setHotseatPoll(null);
    setHotseatLifelines({ fifty: true, poll: true, flip: true });
    setHotseatStatus('thinking');
    setHotseatFeedback(null);
    setScreen('PLAYING');
  }, [buildFreshDeck, hotseatSubject]);

  const finishHotSeatRun = useCallback(
    (clearedRungs: number, outcome: 'won' | 'walked' | 'missed') => {
      roundAwardedRef.current = true;
      const rungMeta = clearedRungs > 0 ? HOTSEAT_LADDER_RUNGS[clearedRungs - 1] : null;
      const safeMeta = HOTSEAT_LADDER_RUNGS[3]; // Q4 Safe Haven
      let xpEarned = 0;
      let coinsEarned = 0;
      let finalPts = '0';

      if (outcome === 'won') {
        xpEarned = HOTSEAT_LADDER_RUNGS[HOTSEAT_LADDER_RUNGS.length - 1].xpTotal;
        coinsEarned = HOTSEAT_LADDER_RUNGS[HOTSEAT_LADDER_RUNGS.length - 1].coinsTotal;
        finalPts = '1,00,000';
      } else if (outcome === 'walked' && rungMeta) {
        xpEarned = rungMeta.xpTotal;
        coinsEarned = rungMeta.coinsTotal;
        finalPts = rungMeta.ptsLabel;
      } else if (clearedRungs >= 4) {
        xpEarned = safeMeta.xpTotal;
        coinsEarned = safeMeta.coinsTotal;
        finalPts = safeMeta.ptsLabel;
      } else if (clearedRungs > 0) {
        xpEarned = Math.min(18, 6 + clearedRungs * 4);
        coinsEarned = Math.max(6, Math.round(xpEarned * 0.65));
        finalPts = rungMeta?.ptsLabel || '0';
      }

      const numericScore = clearedRungs * 150 + (outcome === 'won' ? 400 : 0);
      const updatedBest = saveBestScore(numericScore);
      setBestScore(updatedBest);

      if (xpEarned > 0) {
        void dispatchArenaReward(
          `arena_hotseat_${new Date().toISOString().slice(0, 10)}_${clearedRungs}_${Date.now()}`,
          xpEarned,
          outcome === 'won' ? 'deep_thinker' : undefined,
          hotseatSubject !== 'All Subjects' ? hotseatSubject : undefined,
          coinsEarned
        );
      }

      const won = outcome === 'won' || outcome === 'walked' || clearedRungs >= 4;
      setSummaryData({
        won,
        title:
          outcome === 'won'
            ? 'Grand Scholar Crown Won! (1,00,000 Pts)'
            : outcome === 'walked'
              ? `Smart Banked Exit at ${finalPts} Pts!`
              : clearedRungs >= 4
                ? 'Safe Haven Reached — 10,000 Pts Banked!'
                : 'Hot-Seat Challenge Complete',
        subtitle:
          outcome === 'won'
            ? 'You conquered all 8 rungs of the Millionaire Knowledge Ladder!'
            : outcome === 'walked'
              ? `You safely locked in ${clearedRungs}/8 rungs and banked your winnings.`
              : clearedRungs >= 4
                ? 'Your Q4 Safe Haven milestone protected your XP and Sphere Coins!'
                : `Solved ${clearedRungs} of 8 rungs — reach Q4 to lock the Safe Haven floor!`,
        score: numericScore,
        xpEarned,
        coinsEarned,
        statLines: [
          { label: 'Rungs Cleared', value: `${clearedRungs} / 8` },
          { label: 'Banked Prize', value: `${finalPts} Pts` },
          { label: 'Rewards Earned', value: xpEarned > 0 ? `+${xpEarned} XP · +${coinsEarned} Coins` : '0 XP' },
        ],
      });
      setScreen('ROUND_SUMMARY');
    },
    [dispatchArenaReward, hotseatSubject]
  );

  const currentHotSeatQ = hotseatQuestions[hotseatRungIdx];

  const handleHotSeatPick = (chosen: string) => {
    if (!currentHotSeatQ || hotseatFeedback) return;
    const isTimeout = chosen === '__TIMEOUT__';
    const isCorrect = !isTimeout && chosen === currentHotSeatQ.correctAnswer;
    setAnimTick((t) => t + 1);

    if (isCorrect) {
      if (hotseatRungIdx >= 3) playCrowdCheerSound();
      else playCorrectSound(hotseatRungIdx + 1);
      setHotseatStatus(hotseatRungIdx >= HOTSEAT_LADDER_RUNGS.length - 1 ? 'won' : 'locked_good');
      setHotseatFeedback({
        chosen,
        isCorrect: true,
        message: `Locked In Correct! ${HOTSEAT_LADDER_RUNGS[hotseatRungIdx]?.ptsLabel || ''} Knowledge Points secured! ${currentHotSeatQ.explanation}`,
      });
    } else {
      playWrongSound();
      setHotseatStatus('locked_bad');
      if (!isTimeout && onCaptureMistake) {
        void onCaptureMistake(
          createMistakeVaultEntry({
            uid: profile.uid,
            subject: currentHotSeatQ.subject || 'Science',
            chapter: currentHotSeatQ.conceptTag || 'Hot-Seat Ladder',
            questionPrompt: currentHotSeatQ.prompt,
            studentAnswer: chosen,
            correctAnswer: currentHotSeatQ.correctAnswer,
            options: currentHotSeatQ.options,
            explanation: currentHotSeatQ.explanation,
            source: 'arena',
          })
        );
      }
      setHotseatFeedback({
        chosen: isTimeout ? '(Time Expired)' : chosen,
        isCorrect: false,
        message: `${isTimeout ? 'Time Up! ' : ''}Correct answer: "${currentHotSeatQ.correctAnswer}". ${currentHotSeatQ.explanation}`,
      });
    }
  };

  const handleHotSeatNext = () => {
    if (!hotseatFeedback) return;
    playClickSound();
    if (hotseatFeedback.isCorrect) {
      const cleared = hotseatRungIdx + 1;
      if (cleared >= HOTSEAT_LADDER_RUNGS.length) {
        playVictorySound();
        finishHotSeatRun(HOTSEAT_LADDER_RUNGS.length, 'won');
        return;
      }
      setHotseatFeedback(null);
      setHotseatEliminated([]);
      setHotseatPoll(null);
      setHotseatStatus('thinking');
      setHotseatRungIdx(cleared);
    } else {
      finishHotSeatRun(hotseatRungIdx, 'missed');
    }
  };

  const handleHotSeatWalkAway = () => {
    if (hotseatRungIdx <= 0 || hotseatFeedback) return;
    playVictorySound();
    finishHotSeatRun(hotseatRungIdx, 'walked');
  };

  const useHotSeatFifty = () => {
    if (!hotseatLifelines.fifty || !currentHotSeatQ || hotseatFeedback) return;
    playPowerupSound();
    const wrongs = shuffleArenaArray(
      currentHotSeatQ.options.filter((o) => o !== currentHotSeatQ.correctAnswer)
    ).slice(0, 2);
    setHotseatEliminated(wrongs);
    setHotseatLifelines((l) => ({ ...l, fifty: false }));
  };

  const useHotSeatPoll = () => {
    if (!hotseatLifelines.poll || !currentHotSeatQ || hotseatFeedback) return;
    playPowerupSound();
    const activeOpts = currentHotSeatQ.options.filter((o) => !hotseatEliminated.includes(o));
    const correctPct = 58 + (hotseatRungIdx < 4 ? 14 : 6);
    let remaining = 100 - correctPct;
    const wrongOpts = activeOpts.filter((o) => o !== currentHotSeatQ.correctAnswer);
    const pollRows = activeOpts.map((opt) => {
      if (opt === currentHotSeatQ.correctAnswer) {
        return { option: opt, pct: correctPct };
      }
      const isLastWrong = opt === wrongOpts[wrongOpts.length - 1];
      const share = isLastWrong ? remaining : Math.max(4, Math.floor(remaining / Math.max(1, wrongOpts.length)));
      remaining = Math.max(0, remaining - share);
      return { option: opt, pct: share };
    });
    setHotseatPoll(pollRows);
    setHotseatLifelines((l) => ({ ...l, poll: false }));
  };

  const useHotSeatFlip = () => {
    if (!hotseatLifelines.flip || !hotseatReserveQ || hotseatFeedback) return;
    playPowerupSound();
    setHotseatQuestions((prev) =>
      prev.map((q, idx) => (idx === hotseatRungIdx ? hotseatReserveQ : q))
    );
    setHotseatReserveQ(null);
    setHotseatEliminated([]);
    setHotseatPoll(null);
    setHotseatLifelines((l) => ({ ...l, flip: false }));
  };

  const currentBossQ = activeBoss.questions[bossIndex];
  const currentSprintCard = sprintDeck[sprintIdx % sprintDeck.length];
  const currentSportQ = sportsQuestions[sportsIdx];
  const currentVaultClue = vaultClues[vaultDialIdx];
  const currentScrambleItem = scrambleDeck[scrambleIdx % Math.max(1, scrambleDeck.length)];

  useEffect(() => {
    if (screen !== 'PLAYING' || selectedMode === 'sprint' || selectedMode === 'memory' || selectedMode === 'scramble') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (selectedMode === 'vault' && currentVaultClue) {
        if (e.key >= '0' && e.key <= '9') {
          e.preventDefault();
          handleVaultDigitPick(Number(e.key));
        }
        return;
      }

      if (selectedMode === 'boss' && currentBossQ) {
        if (e.key >= '1' && e.key <= '4' && !bossFeedback) {
          const opt = currentBossQ.options[Number(e.key) - 1];
          if (opt && !eliminatedOptions.includes(opt)) {
            e.preventDefault();
            handleBossOptionPick(opt);
          }
        } else if (e.key === 'Enter' && bossFeedback) {
          e.preventDefault();
          handleBossNext();
        }
        return;
      }

      if (selectedMode === 'hotseat' && currentHotSeatQ) {
        if (e.key >= '1' && e.key <= '4' && !hotseatFeedback) {
          const opt = currentHotSeatQ.options[Number(e.key) - 1];
          if (opt && !hotseatEliminated.includes(opt)) {
            e.preventDefault();
            handleHotSeatPick(opt);
          }
        } else if (e.key === 'Enter' && hotseatFeedback) {
          e.preventDefault();
          handleHotSeatNext();
        }
        return;
      }

      if (!currentSportQ) return;
      if (e.key >= '1' && e.key <= '4' && !sportsFeedback) {
        const opt = currentSportQ.options[Number(e.key) - 1];
        if (!opt) return;
        e.preventDefault();
        if (selectedMode === 'cricket') handleCricketAnswer(opt);
        else if (selectedMode === 'football') handleFootballKick(opt);
        else if (selectedMode === 'track') handleTrackAnswer(opt);
        else if (selectedMode === 'basketball') handleBasketballShot(opt);
        else if (selectedMode === 'badminton') handleBadmintonRally(opt);
        else if (selectedMode === 'cinema') handleCinemaAnswer(opt);
      } else if (e.key === 'Enter' && sportsFeedback) {
        e.preventDefault();
        if (selectedMode === 'cricket') handleCricketNextBall();
        else if (selectedMode === 'football') handleFootballNextKick();
        else if (selectedMode === 'track') handleTrackNextHurdle();
        else if (selectedMode === 'basketball') handleBasketballNext();
        else if (selectedMode === 'badminton') handleBadmintonNext();
        else if (selectedMode === 'cinema') handleCinemaNextReel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const timerPct = Math.max(0, Math.min(100, (questionSecondsLeft / Math.max(1, questionTotalSeconds)) * 100));
  const timerUrgent = questionSecondsLeft <= 5;
  const timerWarn = questionSecondsLeft > 5 && questionSecondsLeft <= 10;
  const questionTimerBar = (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          {tournamentActive && tournamentRounds[tournamentRoundIdx] && (
            <span className="font-bold text-amber-300">
              {tournamentRounds[tournamentRoundIdx].roundName}
            </span>
          )}
          <span
            className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase tracking-wider ${
              activeQuestionDifficulty === 'Hard'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-400/35'
                : activeQuestionDifficulty === 'Medium'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/35'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
            }`}
          >
            {activeQuestionDifficulty} · {questionTotalSeconds}s/Q
          </span>
        </div>
        <div
          className={`inline-flex items-center gap-1 font-bold tabular-nums ${
            timerUrgent ? 'text-rose-400 ss-combo-flare' : timerWarn ? 'text-amber-300' : 'text-sky-300'
          }`}
        >
          <Timer className="w-3.5 h-3.5" />
          <span>{questionSecondsLeft}s left</span>
        </div>
      </div>
      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            timerUrgent ? 'bg-rose-500' : timerWarn ? 'bg-amber-400' : 'bg-sky-400'
          }`}
          style={{ width: `${timerPct}%` }}
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Top Arena HUD Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Gamepad2 className="w-6 h-6 text-sky-500" />
            Competitive Academic &amp; Sports Arena
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Aim Full, Get Full — Non-repeating board challenges, Sports Telemetry Simulations &amp; Cinema Physics for Class {profile.classLevel}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <AiEngineSelector compact />
          <button
            type="button"
            onClick={toggleSound}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-slate-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-500" />}
            {muted ? 'Sound Off' : 'Sound On'}
          </button>
          {screen !== 'TITLE_MENU' && (
            <button
              type="button"
              onClick={() => {
                playClickSound();
                if (screen === 'PLAYING' && !roundAwardedRef.current) {
                  let partialXp = 0;
                  let badge: string | undefined;
                  let subj: string | undefined;
                  if (selectedMode === 'boss' && correctCount > 0) {
                    partialXp = Math.min(35, Math.max(8, correctCount * 5));
                    subj = activeBoss.subject;
                  } else if (selectedMode === 'cricket' && cricketRuns > 0) {
                    partialXp = Math.min(35, Math.max(8, cricketRuns * 2));
                  } else if (selectedMode === 'football' && footballUserGoals > 0) {
                    partialXp = Math.min(35, Math.max(8, footballUserGoals * 7));
                  } else if (selectedMode === 'track' && trackDistance > 8) {
                    partialXp = Math.min(35, Math.max(8, Math.round(trackDistance * 0.3)));
                  } else if (selectedMode === 'basketball' && bballScore > 0) {
                    partialXp = Math.min(35, Math.max(8, bballScore * 2));
                  } else if (selectedMode === 'badminton' && badminScore > 0) {
                    partialXp = Math.min(35, Math.max(8, badminScore * 2));
                  } else if (selectedMode === 'cinema' && cinemaBoxOfficeCr > 0) {
                    partialXp = Math.min(35, Math.max(8, Math.round(cinemaBoxOfficeCr / 3)));
                  } else if (selectedMode === 'sprint' && sprintRight > 0) {
                    partialXp = Math.min(35, 5 + sprintRight * 2);
                    badge = 'sharp_shooter';
                  } else if (selectedMode === 'memory') {
                    const matchedPairs = Math.floor(memoryCards.filter((c) => c.matched).length / 2);
                    if (matchedPairs > 0) partialXp = Math.min(25, matchedPairs * 4);
                    subj = selectedMemoryDeck.subject;
                  } else if (selectedMode === 'vault') {
                    const solvedDials = vaultDigits.filter((d) => d !== null).length;
                    if (solvedDials > 0) partialXp = Math.min(25, solvedDials * 6);
                  } else if (selectedMode === 'scramble' && scrambleSolved > 0) {
                    partialXp = Math.min(35, 5 + scrambleSolved * 6);
                    badge = 'speed_learner';
                  } else if (selectedMode === 'hotseat' && hotseatRungIdx > 0) {
                    partialXp = Math.min(35, HOTSEAT_LADDER_RUNGS[hotseatRungIdx - 1]?.xpTotal || 10);
                  }

                  if (partialXp > 0) {
                    roundAwardedRef.current = true;
                    const partialCoins = Math.max(8, Math.round(partialXp * 0.65));
                    void dispatchArenaReward(
                      `arena_exit_${selectedMode}_${new Date().toISOString().slice(0, 10)}_${Date.now()}`,
                      partialXp,
                      badge,
                      subj,
                      partialCoins
                    );
                  }
                }
                setTournamentActive(false);
                setScreen('TITLE_MENU');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Lobby
            </button>
          )}
        </div>
      </div>

      {arenaRewardNotice && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-semibold flex items-center justify-between gap-3 ${
            arenaRewardNotice.kind === 'error'
              ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200'
              : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {arenaRewardNotice.kind === 'error' ? (
              <XCircle className="w-4 h-4 shrink-0" />
            ) : (
              <Sparkles className="w-4 h-4 shrink-0" />
            )}
            <span>{arenaRewardNotice.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setArenaRewardNotice(null)}
            className="text-[11px] font-bold underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TITLE MENU / GAME LOBBY */}
      {screen === 'TITLE_MENU' && (
        <div className="space-y-6">
          {/* Player Telemetry Status Banner */}
          <div className="ss-glass-panel rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-4 relative min-h-[200px] bg-slate-950">
              <img
                src="/src/assets/images/arena_pro_stadium_scholar_1796733534887.jpg"
                alt="Study Sphere competitive telemetry arena deck"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050814]/95 via-[#050814]/25 to-transparent flex items-end p-5">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-sky-300">{rank.title}</div>
                  <div className="font-display text-lg font-bold text-white">{profile.displayName}</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 p-6 flex flex-col justify-between gap-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Scholar Level</div>
                  <div className="text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
                    Lv. {profile.level}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Total XP</div>
                  <div className="text-xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400 mt-0.5">
                    {profile.xp} XP
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Active Streak</div>
                  <div className="text-xl font-bold tabular-nums text-amber-600 dark:text-amber-400 mt-0.5 flex items-center gap-1">
                    <Flame className="w-4 h-4" />
                    {profile.streakDays}d
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">High Score</div>
                  <div className="text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center gap-1">
                    <Trophy className="w-4 h-4" />
                    {bestScore}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                  <span>Progress toward {rank.nextLevelTitle}</span>
                  <span className="tabular-nums font-semibold">{Math.round(rank.progressPct)}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full ss-beam transition-all duration-300"
                    style={{ width: `${rank.progressPct}%` }}
                  />
                </div>
              </div>

              {/* Summon Custom 20-Question AI Boss */}
              <div className="ss-glass-subtle rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                    Summon Custom 20-Question Gemini Boss Battle
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Generates 20 non-repeating questions across rotated chapters for {profile.board} Class {profile.classLevel}.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0 w-full sm:w-auto">
                  <select
                    aria-label="Choose subject for AI Boss Battle"
                    value={aiSubject}
                    onChange={(e) => setAiSubject(e.target.value)}
                    className="min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#050814] px-3 py-2 text-xs font-medium"
                  >
                    {profile.subjects.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={summoningAiBoss}
                    onClick={() => void handleSummonAiBoss()}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg ss-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    <Swords className="w-3.5 h-3.5" />
                    {summoningAiBoss ? 'Summoning Boss...' : 'Battle 20Q AI Boss'}
                  </button>
                </div>
              </div>

              {aiBossError && (
                <div className="text-xs text-rose-600 dark:text-rose-300">{aiBossError}</div>
              )}
            </div>
          </div>

          {/* COSMIC SPORTS STADIUM — All Stars, All Teams & Knockout Tournaments */}
          <section className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5 border border-emerald-500/30">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" />
                  Sports Interface Arena · All Legends, All Teams &amp; Timed Questions
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  Cosmic Sports Stadium
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Pair any sports icon with any club or national team across Cricket, Football, Basketball, Badminton &amp; Track — or conduct a 3-round Knockout Cup!
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  aria-label="Filter sports match subject"
                  value={sportsSubject}
                  onChange={(e) => setSportsSubject(e.target.value)}
                  className="min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#050814] px-3 py-2 text-xs font-medium"
                >
                  <option value="All Subjects">All Subjects Mix</option>
                  {profile.subjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
                <div className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/90 p-1">
                  {(['Easy', 'Medium', 'Hard'] as QuestionDifficultyTier[]).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setSportsDifficulty(tier);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer tabular-nums transition-colors ${
                        sportsDifficulty === tier
                          ? tier === 'Hard'
                            ? 'bg-rose-600 text-white'
                            : tier === 'Medium'
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-emerald-600 text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                      }`}
                    >
                      {tier} ({getArenaQuestionSeconds(tier)}s)
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Conduct 3-Round Knockout Tournament Strip */}
            <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-r from-amber-500/12 via-emerald-500/8 to-indigo-500/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
                  <Trophy className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                    Conduct Knockout Cup Tournament
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                    Compete in <strong>Quarterfinal (Easy · 20s/Q)</strong> → <strong>Semifinal (Medium · 30s/Q)</strong> → <strong>Grand Final (Hard · 45s/Q)</strong> with your chosen captain and team to lift the Cup Trophy (+60 XP &amp; +50 Coins).
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  aria-label="Choose tournament sport"
                  value={tournamentSport}
                  onChange={(e) => setTournamentSport(e.target.value as ArenaSportKey)}
                  className="min-h-[42px] rounded-xl border border-amber-500/40 bg-white dark:bg-[#050814] px-3 py-2 text-xs font-semibold"
                >
                  <option value="cricket">Cricket Super Over Cup</option>
                  <option value="football">Football Shootout Cup</option>
                  <option value="basketball">Basketball Hoops Cup</option>
                  <option value="badminton">Badminton Smash Cup</option>
                  <option value="track">100m Track Grand Prix</option>
                </select>
                <button
                  type="button"
                  onClick={() => handleStartTournament(tournamentSport)}
                  className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-5 py-2 text-xs font-extrabold cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <Trophy className="w-4 h-4" />
                  Start 3-Round Cup
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Sport 1: Cricket Super Over */}
              {(() => {
                const cStar = findSportStar('cricket', cricketStar);
                const cTeam = findSportTeam('cricket', cricketTeam);
                return (
                  <div className="ss-glass-subtle rounded-2xl p-4 flex flex-col justify-between gap-4 border border-emerald-500/25">
                    <div className="space-y-2.5">
                      <div className="h-24 rounded-xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 p-3 relative overflow-hidden flex items-center justify-between gap-2">
                        <div className="z-10 flex items-center gap-2 min-w-0">
                          <SportStarAvatar sport="cricket" starId={cStar.id} teamId={cTeam.id} size={46} className="ss-boss-idle" />
                          <div className="text-left min-w-0">
                            <div className="flex items-center gap-1">
                              <TeamCrestBadge sport="cricket" teamId={cTeam.id} size={16} />
                              <span className="text-[11px] font-bold text-amber-300 truncate">{cStar.shortLabel}</span>
                            </div>
                            <div className="text-[10px] text-emerald-200 truncate">{cTeam.name}</div>
                            <div className="text-[10px] text-white/75 truncate">{cStar.signatureMove}</div>
                          </div>
                        </div>
                        <svg viewBox="0 0 110 70" className="w-20 h-full shrink-0" aria-hidden="true">
                          <rect x="28" y="10" width="44" height="50" rx="6" fill="rgba(217,119,6,0.28)" stroke="rgba(251,191,36,0.5)" strokeWidth="1" />
                          <line x1="44" y1="54" x2="44" y2="42" stroke="#F8FAFC" strokeWidth="2.5" />
                          <line x1="50" y1="54" x2="50" y2="42" stroke="#F8FAFC" strokeWidth="2.5" />
                          <line x1="56" y1="54" x2="56" y2="42" stroke="#F8FAFC" strokeWidth="2.5" />
                          <path d="M 50 48 Q 76 6 102 20" stroke="#FBBF24" strokeWidth="2" strokeDasharray="4 4" fill="none" />
                          <circle cx="102" cy="20" r="5" fill="#F43F5E" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Cricket Super Over
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                          Pick any cricket legend &amp; team to chase 20 runs with live run-ups, shattered stumps &amp; lofted sixes!
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <select
                          aria-label="Choose cricket player"
                          value={cricketStar}
                          onChange={(e) => {
                            const nextStar = findSportStar('cricket', e.target.value);
                            setCricketStar(nextStar.id);
                            setCricketTeam(nextStar.defaultTeamId);
                          }}
                          className="min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold"
                        >
                          {getStarsForSport('cricket').map((s) => (
                            <option key={s.id} value={s.id}>{s.name} #{s.jerseyNumber}</option>
                          ))}
                        </select>
                        <select
                          aria-label="Choose cricket team"
                          value={cricketTeam}
                          onChange={(e) => setCricketTeam(e.target.value)}
                          className="min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold"
                        >
                          {getTeamsForSport('cricket').map((t) => (
                            <option key={t.id} value={t.id}>{t.shortCode} · {t.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => startSportGame('cricket')}
                        className="min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer px-3"
                      >
                        Play Match
                      </button>
                      <button
                        type="button"
                        disabled={summoningSportAi !== null}
                        onClick={() => void handleLaunchAiSport('cricket')}
                        className="min-h-[44px] rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-semibold cursor-pointer px-2 disabled:opacity-50"
                      >
                        {summoningSportAi === 'cricket' ? 'Loading AI...' : 'AI Questions'}
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Sport 2: Football Penalty Shootout */}
              {(() => {
                const fStar = findSportStar('football', footballStar);
                const fTeam = findSportTeam('football', footballTeam);
                return (
                  <div className="ss-glass-subtle rounded-2xl p-4 flex flex-col justify-between gap-4 border border-sky-500/25">
                    <div className="space-y-2.5">
                      <div className="h-24 rounded-xl bg-gradient-to-br from-sky-950 via-indigo-900 to-emerald-950 p-3 relative overflow-hidden flex items-center justify-between gap-2">
                        <div className="z-10 flex items-center gap-2 min-w-0">
                          <SportStarAvatar sport="football" starId={fStar.id} teamId={fTeam.id} size={46} className="ss-boss-idle" />
                          <div className="text-left min-w-0">
                            <div className="flex items-center gap-1">
                              <TeamCrestBadge sport="football" teamId={fTeam.id} size={16} />
                              <span className="text-[11px] font-bold text-amber-300 truncate">{fStar.shortLabel}</span>
                            </div>
                            <div className="text-[10px] text-sky-200 truncate">{fTeam.name}</div>
                            <div className="text-[10px] text-white/75 truncate">{fStar.signatureMove}</div>
                          </div>
                        </div>
                        <svg viewBox="0 0 110 70" className="w-20 h-full shrink-0" aria-hidden="true">
                          <rect x="14" y="10" width="84" height="36" fill="none" stroke="#E2E8F0" strokeWidth="2.5" />
                          <circle cx="56" cy="34" r="5.5" fill="#38BDF8" />
                          <path d="M 56 60 Q 74 34 90 18" stroke="#FBBF24" strokeWidth="2" strokeDasharray="4 3" fill="none" />
                          <circle cx="56" cy="60" r="5" fill="#FFFFFF" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Penalty Shootout
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                          Bend shots with Ronaldo, Messi, Mbappé, Haaland, Chhetri &amp; top world clubs with live net ripples!
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <select
                          aria-label="Choose football player"
                          value={footballStar}
                          onChange={(e) => {
                            const nextStar = findSportStar('football', e.target.value);
                            setFootballStar(nextStar.id);
                            setFootballTeam(nextStar.defaultTeamId);
                          }}
                          className="min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold"
                        >
                          {getStarsForSport('football').map((s) => (
                            <option key={s.id} value={s.id}>{s.name} #{s.jerseyNumber}</option>
                          ))}
                        </select>
                        <select
                          aria-label="Choose football team"
                          value={footballTeam}
                          onChange={(e) => setFootballTeam(e.target.value)}
                          className="min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold"
                        >
                          {getTeamsForSport('football').map((t) => (
                            <option key={t.id} value={t.id}>{t.shortCode} · {t.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => startSportGame('football')}
                        className="min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer px-3"
                      >
                        Kick Off
                      </button>
                      <button
                        type="button"
                        disabled={summoningSportAi !== null}
                        onClick={() => void handleLaunchAiSport('football')}
                        className="min-h-[44px] rounded-xl border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-semibold cursor-pointer px-2 disabled:opacity-50"
                      >
                        {summoningSportAi === 'football' ? 'Loading AI...' : 'AI Questions'}
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Sport 3: 100m Track Sprint Hurdles */}
              {(() => {
                const tStar = findSportStar('track', trackStar);
                const tTeam = findSportTeam('track', trackTeam);
                return (
                  <div className="ss-glass-subtle rounded-2xl p-4 flex flex-col justify-between gap-4 border border-amber-500/25">
                    <div className="space-y-2.5">
                      <div className="h-24 rounded-xl bg-gradient-to-br from-rose-950 via-amber-900/75 to-slate-900 p-3 relative overflow-hidden flex items-center justify-between gap-2">
                        <div className="z-10 flex items-center gap-2 min-w-0">
                          <SportStarAvatar sport="track" starId={tStar.id} teamId={tTeam.id} size={46} className="ss-boss-idle" />
                          <div className="text-left min-w-0">
                            <div className="flex items-center gap-1">
                              <TeamCrestBadge sport="track" teamId={tTeam.id} size={16} />
                              <span className="text-[11px] font-bold text-amber-300 truncate">{tStar.shortLabel}</span>
                            </div>
                            <div className="text-[10px] text-amber-200 truncate">{tTeam.name}</div>
                            <div className="text-[10px] text-white/75 truncate">{tStar.signatureMove}</div>
                          </div>
                        </div>
                        <svg viewBox="0 0 100 70" className="w-20 h-full shrink-0" aria-hidden="true">
                          <line x1="6" y1="24" x2="94" y2="24" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
                          <line x1="6" y1="42" x2="94" y2="42" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
                          <line x1="86" y1="10" x2="86" y2="62" stroke="#34D399" strokeWidth="2.5" strokeDasharray="3 3" />
                          <circle cx="58" cy="18" r="5" fill="#FBBF24" />
                          <circle cx="42" cy="36" r="4.5" fill="#38BDF8" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          100m Track Hurdles
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                          Sprint with Neeraj Chopra, Usain Bolt, Hima Das &amp; Noah Lyles clearing animated hurdles cleanly!
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <select
                          aria-label="Choose track athlete"
                          value={trackStar}
                          onChange={(e) => {
                            const nextStar = findSportStar('track', e.target.value);
                            setTrackStar(nextStar.id);
                            setTrackTeam(nextStar.defaultTeamId);
                          }}
                          className="min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold"
                        >
                          {getStarsForSport('track').map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                        <select
                          aria-label="Choose track team"
                          value={trackTeam}
                          onChange={(e) => setTrackTeam(e.target.value)}
                          className="min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold"
                        >
                          {getTeamsForSport('track').map((t) => (
                            <option key={t.id} value={t.id}>{t.shortCode} · {t.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => startSportGame('track')}
                        className="min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer px-3"
                      >
                        Start Race
                      </button>
                      <button
                        type="button"
                        disabled={summoningSportAi !== null}
                        onClick={() => void handleLaunchAiSport('track')}
                        className="min-h-[44px] rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-semibold cursor-pointer px-2 disabled:opacity-50"
                      >
                        {summoningSportAi === 'track' ? 'Loading AI...' : 'AI Questions'}
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Sport 4: Basketball 3-Pointer Shootout */}
              {(() => {
                const bStar = findSportStar('basketball', bballStar);
                const bTeam = findSportTeam('basketball', bballTeam);
                return (
                  <div className="ss-glass-subtle rounded-2xl p-4 flex flex-col justify-between gap-4 border border-orange-500/25">
                    <div className="space-y-2.5">
                      <div className="h-24 rounded-xl bg-gradient-to-br from-orange-950 via-slate-900 to-amber-950 p-3 relative overflow-hidden flex items-center justify-between gap-2">
                        <div className="z-10 flex items-center gap-2 min-w-0">
                          <SportStarAvatar sport="basketball" starId={bStar.id} teamId={bTeam.id} size={46} className="ss-boss-idle" />
                          <div className="text-left min-w-0">
                            <div className="flex items-center gap-1">
                              <TeamCrestBadge sport="basketball" teamId={bTeam.id} size={16} />
                              <span className="text-[11px] font-bold text-amber-300 truncate">{bStar.shortLabel}</span>
                            </div>
                            <div className="text-[10px] text-orange-200 truncate">{bTeam.name}</div>
                            <div className="text-[10px] text-white/75 truncate">{bStar.signatureMove}</div>
                          </div>
                        </div>
                        <svg viewBox="0 0 100 70" className="w-20 h-full shrink-0" aria-hidden="true">
                          <rect x="78" y="10" width="8" height="32" rx="2" fill="#F8FAFC" />
                          <line x1="60" y1="28" x2="78" y2="28" stroke="#FB923C" strokeWidth="3.5" />
                          <path d="M 14 54 Q 44 4 69 28" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="4 3" fill="none" />
                          <circle cx="14" cy="54" r="6" fill="#F97316" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Basketball 3-Pointer
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                          Sink parabolic dunks &amp; threes with Curry, LeBron, Giannis, KD &amp; Jokić for your chosen franchise!
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <select
                          aria-label="Choose basketball player"
                          value={bballStar}
                          onChange={(e) => {
                            const nextStar = findSportStar('basketball', e.target.value);
                            setBballStar(nextStar.id);
                            setBballTeam(nextStar.defaultTeamId);
                          }}
                          className="min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold"
                        >
                          {getStarsForSport('basketball').map((s) => (
                            <option key={s.id} value={s.id}>{s.name} #{s.jerseyNumber}</option>
                          ))}
                        </select>
                        <select
                          aria-label="Choose basketball team"
                          value={bballTeam}
                          onChange={(e) => setBballTeam(e.target.value)}
                          className="min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold"
                        >
                          {getTeamsForSport('basketball').map((t) => (
                            <option key={t.id} value={t.id}>{t.shortCode} · {t.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => startSportGame('basketball')}
                        className="min-h-[44px] rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold cursor-pointer px-3"
                      >
                        Tip Off
                      </button>
                      <button
                        type="button"
                        disabled={summoningSportAi !== null}
                        onClick={() => void handleLaunchAiSport('basketball')}
                        className="min-h-[44px] rounded-xl border border-orange-500/40 bg-orange-500/10 hover:bg-orange-500/20 text-orange-700 dark:text-orange-300 text-xs font-semibold cursor-pointer px-2 disabled:opacity-50"
                      >
                        {summoningSportAi === 'basketball' ? 'Loading AI...' : 'AI Questions'}
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Sport 5: Badminton Championship Smash */}
              {(() => {
                const bdStar = findSportStar('badminton', badminStar);
                const bdTeam = findSportTeam('badminton', badminTeam);
                return (
                  <div className="ss-glass-subtle rounded-2xl p-4 flex flex-col justify-between gap-4 border border-teal-500/25">
                    <div className="space-y-2.5">
                      <div className="h-24 rounded-xl bg-gradient-to-br from-teal-950 via-emerald-950 to-slate-900 p-3 relative overflow-hidden flex items-center justify-between gap-2">
                        <div className="z-10 flex items-center gap-2 min-w-0">
                          <SportStarAvatar sport="badminton" starId={bdStar.id} teamId={bdTeam.id} size={46} className="ss-boss-idle" />
                          <div className="text-left min-w-0">
                            <div className="flex items-center gap-1">
                              <TeamCrestBadge sport="badminton" teamId={bdTeam.id} size={16} />
                              <span className="text-[11px] font-bold text-amber-300 truncate">{bdStar.shortLabel}</span>
                            </div>
                            <div className="text-[10px] text-teal-200 truncate">{bdTeam.name}</div>
                            <div className="text-[10px] text-white/75 truncate">{bdStar.signatureMove}</div>
                          </div>
                        </div>
                        <svg viewBox="0 0 100 70" className="w-20 h-full shrink-0" aria-hidden="true">
                          <rect x="10" y="22" width="80" height="36" fill="none" stroke="rgba(45,212,191,0.55)" strokeWidth="1.5" />
                          <line x1="50" y1="16" x2="50" y2="58" stroke="#F8FAFC" strokeWidth="2.5" strokeDasharray="3 2" />
                          <path d="M 18 40 Q 50 8 84 38" stroke="#34D399" strokeWidth="2.5" strokeDasharray="4 3" fill="none" />
                          <circle cx="84" cy="38" r="4.5" fill="#FDE047" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Badminton Smash
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                          Smash with PV Sindhu, Lakshya Sen, Viktor Axelsen, Carolina Marín &amp; Tai Tzu-ying with leaping animations!
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <select
                          aria-label="Choose badminton player"
                          value={badminStar}
                          onChange={(e) => {
                            const nextStar = findSportStar('badminton', e.target.value);
                            setBadminStar(nextStar.id);
                            setBadminTeam(nextStar.defaultTeamId);
                          }}
                          className="min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold"
                        >
                          {getStarsForSport('badminton').map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                        <select
                          aria-label="Choose badminton team"
                          value={badminTeam}
                          onChange={(e) => setBadminTeam(e.target.value)}
                          className="min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold"
                        >
                          {getTeamsForSport('badminton').map((t) => (
                            <option key={t.id} value={t.id}>{t.shortCode} · {t.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => startSportGame('badminton')}
                        className="min-h-[44px] rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold cursor-pointer px-3"
                      >
                        Serve Rally
                      </button>
                      <button
                        type="button"
                        disabled={summoningSportAi !== null}
                        onClick={() => void handleLaunchAiSport('badminton')}
                        className="min-h-[44px] rounded-xl border border-teal-500/40 bg-teal-500/10 hover:bg-teal-500/20 text-teal-700 dark:text-teal-300 text-xs font-semibold cursor-pointer px-2 disabled:opacity-50"
                      >
                        {summoningSportAi === 'badminton' ? 'Loading AI...' : 'AI Questions'}
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </section>

          {/* CINEMA BLOCKBUSTER SHOWTIME ARENA */}
          <section className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4 border border-fuchsia-500/30">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-fuchsia-600 dark:text-fuchsia-400 flex items-center gap-1.5">
                  <Clapperboard className="w-4 h-4" />
                  Movies &amp; Science Showtime Arena · Non-Repeating Reels
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Cinema Blockbuster Showtime
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
                  Solve physics stunts, projector optics, soundtrack acoustics, and box-office percentage math inspired by Tollywood, Bollywood, Kollywood, Mollywood &amp; Sci-Fi hits to cross ₹120 Cr!
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startSportGame('cinema')}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                >
                  <Film className="w-4 h-4" />
                  Play Cinema Showtime
                </button>
                <button
                  type="button"
                  disabled={summoningSportAi !== null}
                  onClick={() => void handleLaunchAiSport('cinema')}
                  className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-fuchsia-500/40 bg-fuchsia-500/10 hover:bg-fuchsia-500/20 px-4 py-2.5 text-xs font-semibold text-fuchsia-700 dark:text-fuchsia-300 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {summoningSportAi === 'cinema' ? 'Generating AI...' : 'AI Cinema Questions'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                'All Cinema Mix',
                'Tollywood',
                'Bollywood',
                'Kollywood',
                'Mollywood',
                'Sci-Fi & Hollywood',
              ].map((genre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setCinemaGenre(genre)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    cinemaGenre === genre
                      ? 'bg-fuchsia-600 border-fuchsia-600 text-white'
                      : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </section>

          {/* PUZZLE LAB & CODE-BREAKER MISSIONS */}
          <section className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4 border border-amber-500/30">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4" />
                  Brain-Teaser Mini-Games · Instant Play
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  Escape Vault &amp; Rocket Scramble Lab
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Crack 4-digit security vaults with quick Science &amp; Maths clues or unscramble terms to launch your orbital rocket!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Mini-Game 1: Classroom Escape Vault */}
              <div className="ss-glass-subtle rounded-2xl p-4 flex flex-col justify-between gap-4 border border-amber-500/25">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                    <KeyRound className="w-6 h-6 text-amber-500" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Classroom Escape Vault
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Solve 4 rapid single-digit Science &amp; Maths puzzles to retract titanium vault bolts before 3 alarm strikes (+35 XP &amp; +25 Coins).
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={startVaultGame}
                  className="min-h-[44px] w-full rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer px-4 transition-colors"
                >
                  Crack 4-Digit Vault →
                </button>
              </div>

              {/* Mini-Game 2: Rocket Term Scramble Blitz */}
              <div className="ss-glass-subtle rounded-2xl p-4 flex flex-col justify-between gap-4 border border-indigo-500/25">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center shrink-0">
                    <Rocket className="w-6 h-6 text-indigo-500" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Rocket Term Scramble Blitz
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Tap scrambled letter tiles from your clue to unlock 5 key board terms in 60s and blast your rocket to 2000m Orbit (+40 XP &amp; +30 Coins)!
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={startScrambleGame}
                  className="min-h-[44px] w-full rounded-xl ss-btn-primary text-xs font-semibold cursor-pointer px-4"
                >
                  Launch Rocket Scramble →
                </button>
              </div>
            </div>

            {/* Featured Game Show Mode: Scholar Millionaire Hot-Seat */}
            <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-r from-[#0a0f2c]/95 via-[#0f172a] to-amber-950/50 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-white">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
                  <Crown className="w-6 h-6 text-amber-400" />
                </div>
                <div className="space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    New Quiz Show Mode · 3 Iconic Lifelines + Safe Haven
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Millionaire Scholar Hot-Seat (8-Rung Ladder)
                  </h3>
                  <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                    Climb from 1,000 to 1,00,000 Knowledge Points using <strong>50:50</strong>, <strong>Audience Poll</strong> &amp; <strong>Flip Question</strong>. Reach Q4 Safe Haven or walk away any time with your banked XP &amp; Coins (up to +65 XP &amp; +50 Coins)!
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  aria-label="Choose subject for Millionaire Hot-Seat"
                  value={hotseatSubject}
                  onChange={(e) => setHotseatSubject(e.target.value)}
                  className="min-h-[42px] rounded-xl border border-amber-400/40 bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
                >
                  <option value="All Subjects">All Subjects Mix</option>
                  {profile.subjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={startHotSeatGame}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-5 py-2 text-xs font-extrabold cursor-pointer whitespace-nowrap"
                >
                  <Crown className="w-4 h-4" />
                  Enter Hot-Seat →
                </button>
              </div>
            </div>
          </section>

          {/* 3 Classic Quest Game Modes Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Mode 1: Boss Duels */}
            <div className="ss-glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/src/assets/images/futuristic_book_devices_emblem_1796733533362.jpg"
                    alt="Subject Mastery Duel Emblem"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-sky-400/40"
                  />
                  <div>
                    <div className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">Boss Battle</div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Boss Concept Duel
                    </h2>
                  </div>
                </div>
                <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                  <li>Samples fresh unseen questions every duel so questions never repeat back-to-back.</li>
                  <li>Use tactical power-ups: <strong>50/50 Cut</strong>, <strong>Concept Hint</strong>, and <strong>Aegis Shield</strong>.</li>
                  <li>Pick a Subject Guardian below to start your quest duel:</li>
                </ol>

                <div className="space-y-2 pt-1 max-h-[420px] overflow-y-auto pr-1">
                  {BOSS_ENCOUNTERS.map((boss, idx) => {
                    const mastery = bossMastery[boss.id];
                    return (
                      <button
                        key={boss.id}
                        type="button"
                        onClick={() => startBossMatch(boss)}
                        className="w-full ss-glass-subtle ss-glass-interactive rounded-xl p-2.5 text-left cursor-pointer flex items-center justify-between gap-2.5 transition-transform hover:-translate-y-0.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <BossSpriteAvatar
                            emblemType={boss.emblemType}
                            size={44}
                            idleAnimate={false}
                            className="shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {idx + 1}. {boss.bossName}
                              </span>
                              <span
                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                  boss.difficulty === 'Legend'
                                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                                    : boss.difficulty === 'Challenger'
                                      ? 'bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300'
                                      : 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                                }`}
                              >
                                {boss.difficulty}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                              {boss.subject} · {boss.questions.length} Qs · +{boss.xpReward} XP · +{boss.coinReward ?? 25} Coins
                            </div>
                            {mastery && mastery.wins > 0 && (
                              <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums">
                                <CheckCircle2 className="w-3 h-3 shrink-0" />
                                <span>Defeated {mastery.wins}×</span>
                                <span aria-label={`${mastery.bestStars} of 3 stars`} className="text-amber-400 tracking-tight">
                                  {'★'.repeat(mastery.bestStars)}
                                  {'☆'.repeat(Math.max(0, 3 - mastery.bestStars))}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 shrink-0 px-2 py-1 rounded-lg bg-indigo-500/10">
                          {mastery ? 'Rematch' : 'Play'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Mode 2: 60-Second Rapid Flash Sprint */}
            <div className="ss-glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                    <Zap className="w-6 h-6 text-amber-500" />
                  </div>
                  <div>
                    <div className="text-xs text-amber-600 dark:text-amber-400 font-semibold">Timed Reflex</div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      60-Second Flash Sprint
                    </h2>
                  </div>
                </div>
                <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                  <li>Judge rotating unseen cards as a <strong>TRUE FACT</strong> or a <strong>MYTH</strong> from a {SPRINT_STATEMENTS.length}-card bank.</li>
                  <li>Chain fast correct streaks to unlock up to a <strong>x5 Combo Multiplier</strong> before 60s runs out.</li>
                  <li>Supports quick keyboard shortcuts (keys <strong>1 / 2</strong> or <strong>Left / Right</strong> arrows).</li>
                </ol>
                <div className="ss-glass-subtle rounded-xl p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  <div>• Controls: Tap TRUE / MYTH or press 1 / 2</div>
                  <div>• Rewards: +80 × Combo pts · Up to +35 XP</div>
                </div>
              </div>
              <button
                type="button"
                onClick={startSprintGame}
                className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                Start 60s Flash Sprint
              </button>
            </div>

            {/* Mode 3: Formula & Term Pair Matcher */}
            <div className="ss-glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-emerald-500" />
                  </div>
                  <div>
                    <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">Memory Grid</div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Formula Flip Matcher
                    </h2>
                  </div>
                </div>
                <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                  <li>Every play samples 6 fresh unseen pairs from each 10-pair subject deck.</li>
                  <li>Match all <strong>6 pairs</strong> in the fewest moves for bonus points and <strong>+30 XP</strong>.</li>
                  <li>Choose a Memory Quest Deck below:</li>
                </ol>
                <div className="space-y-2 pt-1">
                  {MEMORY_DECKS.map((deck, idx) => (
                    <button
                      key={deck.id}
                      type="button"
                      onClick={() => startMemoryGame(deck)}
                      className="w-full ss-glass-subtle ss-glass-interactive rounded-xl p-3 text-left cursor-pointer flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {idx + 1}. {deck.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {deck.subject} · 6 Fresh Pairs / {deck.pairs.length} · +30 XP
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                        Flip
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const firstSub = syllabi[0]?.subject || profile.subjects[0] || 'Mathematics';
                  const chs = syllabi[0]?.units?.[0]?.chapters?.slice(0, 2).map((c) => c.title) || [
                    'Real Numbers',
                  ];
                  onOpenExamQuiz20(firstSub, chs);
                }}
                className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer"
              >
                Or Launch Ranked 20-Question Chapter Quiz →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOURNAMENT KNOCKOUT BRACKET STAGE */}
      {screen === 'PLAYING' && selectedMode === 'tournament' && tournamentRounds.length > 0 && (
        <TournamentBracketStage
          sport={tournamentSport}
          userStarId={getSelectionForSport(tournamentSport).starId}
          userTeamId={getSelectionForSport(tournamentSport).teamId}
          rounds={tournamentRounds}
          currentRoundIdx={tournamentRoundIdx}
          outcomes={tournamentOutcomes}
          eliminated={tournamentEliminated}
          champion={tournamentChampion}
          loadingAi={summoningSportAi !== null}
          onStartRound={(useAi) => void handleLaunchTournamentRound(useAi)}
          onRestartTournament={() => handleStartTournament(tournamentSport)}
          onExitTournament={() => {
            setTournamentActive(false);
            setScreen('TITLE_MENU');
          }}
        />
      )}

      {/* SPORT 1 STAGE: CRICKET SUPER OVER */}
      {screen === 'PLAYING' && selectedMode === 'cricket' && currentSportQ && (
        <div className="rounded-2xl border border-emerald-500/35 overflow-hidden bg-gradient-to-b from-[#071B17] via-[#071526] to-[#050814] text-white shadow-2xl p-5 sm:p-7 space-y-5">
          {/* Stadium Scoreboard */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-4 border-b border-emerald-500/20">
            <div>
              <div className="text-[11px] text-emerald-300 uppercase tracking-wider font-semibold flex items-center gap-1.5">
                <TeamCrestBadge sport="cricket" teamId={cricketTeam} size={16} />
                {findSportTeam('cricket', cricketTeam).shortCode} Score
              </div>
              <div className="font-display text-2xl font-bold tabular-nums">
                {cricketRuns}/{cricketWickets}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-sky-300 uppercase tracking-wider font-semibold">Target Chase</div>
              <div className="font-display text-2xl font-bold tabular-nums">
                {cricketTarget} <span className="text-xs font-normal text-slate-300">({Math.max(0, cricketTarget - cricketRuns)} needed)</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-amber-300 uppercase tracking-wider font-semibold">Balls Left</div>
              <div className="font-display text-2xl font-bold tabular-nums">
                {cricketTotalBalls - cricketBallsBowled} / {cricketTotalBalls}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-300 uppercase tracking-wider font-semibold">Over Log</div>
              <div className="flex items-center gap-1.5 mt-1">
                {Array.from({ length: cricketTotalBalls }).map((_, i) => {
                  const ev = cricketBallLog[i];
                  return (
                    <span
                      key={i}
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums border ${
                        ev === '6'
                          ? 'bg-amber-500 text-slate-950 border-amber-300'
                          : ev === '4'
                            ? 'bg-sky-500 text-white border-sky-300'
                            : ev === 'W'
                              ? 'bg-rose-600 text-white border-rose-400'
                              : ev
                                ? 'bg-emerald-600 text-white border-emerald-400'
                                : 'bg-slate-900 text-slate-500 border-slate-700'
                      }`}
                    >
                      {ev || '·'}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Animated Pitch Visual */}
          <div className="rounded-2xl border border-emerald-500/25 bg-[#061813] p-4 relative overflow-hidden">
            <CricketPitchStage
              lastShotFx={cricketLastShotFx}
              animKey={animTick}
              selectedShot={cricketShot}
              star={cricketStar}
              teamId={cricketTeam}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-200 mt-2">
              <div className="flex flex-wrap items-center gap-2">
                <span>Topic: {currentSportQ.conceptTag}</span>
                <select
                  aria-label="Switch cricket batter"
                  disabled={Boolean(sportsFeedback)}
                  value={cricketStar}
                  onChange={(e) => {
                    playClickSound();
                    const s = findSportStar('cricket', e.target.value);
                    setCricketStar(s.id);
                    setCricketTeam(s.defaultTeamId);
                  }}
                  className="min-h-[30px] rounded-lg bg-slate-900 border border-emerald-500/35 px-2 text-[11px] font-semibold text-white"
                >
                  {getStarsForSport('cricket').map((s) => (
                    <option key={s.id} value={s.id}>{s.shortLabel}</option>
                  ))}
                </select>
                <select
                  aria-label="Switch cricket team"
                  disabled={Boolean(sportsFeedback)}
                  value={cricketTeam}
                  onChange={(e) => {
                    playClickSound();
                    setCricketTeam(e.target.value);
                  }}
                  className="min-h-[30px] rounded-lg bg-slate-900 border border-emerald-500/35 px-2 text-[11px] font-semibold text-white"
                >
                  {getTeamsForSport('cricket').map((t) => (
                    <option key={t.id} value={t.id}>{t.shortCode} · {t.name}</option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                disabled={doubleBoosterCharges <= 0 || doubleBoosterActive || Boolean(sportsFeedback)}
                onClick={activateDoubleBooster}
                className={`min-h-[34px] inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-semibold cursor-pointer disabled:opacity-45 ${
                  doubleBoosterActive
                    ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                    : 'border-emerald-400/40 bg-slate-900/80 text-emerald-200 hover:border-amber-400'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                {doubleBoosterActive ? '2× Runs Armed!' : `2× Runs Booster (${doubleBoosterCharges})`}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {([
                { val: 2 as CricketShotChoice, label: 'Safe 2 Runs' },
                { val: 4 as CricketShotChoice, label: 'Cover Drive 4' },
                { val: 6 as CricketShotChoice, label: 'Lofted Sixer 6' },
              ]).map((s) => (
                <button
                  key={s.val}
                  type="button"
                  disabled={Boolean(sportsFeedback)}
                  onClick={() => {
                    playClickSound();
                    setCricketShot(s.val);
                  }}
                  className={`min-h-[42px] rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                    cricketShot === s.val
                      ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                      : 'border-emerald-500/30 bg-slate-900/70 text-slate-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Question Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            {questionTimerBar}
            <h2 className="font-display text-lg font-bold text-white">
              Ball {cricketBallsBowled + (sportsFeedback ? 0 : 1)}: <FormattedStudyText inline content={currentSportQ.prompt} />
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentSportQ.options.map((opt, idx) => {
                const isAnswer = opt.trim().toLowerCase() === currentSportQ.correctAnswer.trim().toLowerCase();
                const isChosen = sportsFeedback?.chosen === opt;
                let style = 'border-slate-700 bg-slate-950/80 text-slate-100 hover:border-emerald-400';
                if (sportsFeedback) {
                  if (isAnswer) style = 'border-emerald-500 bg-emerald-500/20 text-emerald-100 font-semibold';
                  else if (isChosen) style = 'border-rose-500 bg-rose-500/20 text-rose-100';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(sportsFeedback)}
                    onClick={() => handleCricketAnswer(opt)}
                    className={`min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm cursor-pointer flex items-center gap-3 ${style}`}
                  >
                    <span className="w-6 h-6 rounded-md bg-slate-800 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1"><FormattedStudyText inline content={opt} /></span>
                  </button>
                );
              })}
            </div>

            {sportsFeedback && (
              <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs space-y-1">
                  <div className={`font-bold ${sportsFeedback.isCorrect ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {sportsFeedback.headline}
                  </div>
                  <div className="text-slate-300">
                    <FormattedStudyText inline content={sportsFeedback.explanation} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCricketNextBall}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  {cricketRuns >= cricketTarget || cricketWickets >= 3 || cricketBallsBowled >= cricketTotalBalls
                    ? 'View Match Result'
                    : 'Face Next Ball →'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SPORT 2 STAGE: FOOTBALL PENALTY SHOOTOUT */}
      {screen === 'PLAYING' && selectedMode === 'football' && currentSportQ && (
        <div className="rounded-2xl border border-sky-500/35 overflow-hidden bg-gradient-to-b from-[#07182E] via-[#091224] to-[#050814] text-white shadow-2xl p-5 sm:p-7 space-y-5">
          {/* Shootout Scoreboard */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-sky-500/20">
            <div>
              <div className="text-[11px] text-sky-300 uppercase tracking-wider font-semibold flex items-center gap-1.5">
                <TeamCrestBadge sport="football" teamId={footballTeam} size={16} />
                Penalty Shootout
              </div>
              <div className="font-display text-2xl font-bold tabular-nums">
                {findSportTeam('football', footballTeam).shortCode} {footballUserGoals} – {footballRivalGoals}{' '}
                {tournamentActive && tournamentRounds[tournamentRoundIdx]
                  ? tournamentRounds[tournamentRoundIdx].rivalTeam.shortCode
                  : 'COSMIC'}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {Array.from({ length: footballMaxKicks }).map((_, idx) => {
                const res = footballKickLog[idx];
                return (
                  <span
                    key={idx}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border ${
                      res === 'goal'
                        ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                        : res === 'save'
                          ? 'bg-rose-600 border-rose-400 text-white'
                          : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    {res === 'goal' ? 'G' : res === 'save' ? 'X' : idx + 1}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Interactive Goal Net & Target Zone Picker */}
          <div className="rounded-2xl border border-sky-500/25 bg-[#061E19] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sky-200">
              <span>Topic: {currentSportQ.conceptTag}</span>
              <div className="flex flex-wrap items-center gap-1.5">
                <select
                  aria-label="Switch football striker"
                  disabled={Boolean(sportsFeedback)}
                  value={footballStar}
                  onChange={(e) => {
                    playClickSound();
                    const s = findSportStar('football', e.target.value);
                    setFootballStar(s.id);
                    setFootballTeam(s.defaultTeamId);
                  }}
                  className="min-h-[30px] rounded-lg bg-slate-900 border border-sky-500/35 px-2 text-[11px] font-semibold text-white"
                >
                  {getStarsForSport('football').map((s) => (
                    <option key={s.id} value={s.id}>{s.shortLabel}</option>
                  ))}
                </select>
                <select
                  aria-label="Switch football team"
                  disabled={Boolean(sportsFeedback)}
                  value={footballTeam}
                  onChange={(e) => {
                    playClickSound();
                    setFootballTeam(e.target.value);
                  }}
                  className="min-h-[30px] rounded-lg bg-slate-900 border border-sky-500/35 px-2 text-[11px] font-semibold text-white"
                >
                  {getTeamsForSport('football').map((t) => (
                    <option key={t.id} value={t.id}>{t.shortCode} · {t.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <FootballGoalStage
              zone={footballZone}
              keeperDive={footballKeeperDive}
              ballState={footballBallState}
              animKey={animTick}
              star={footballStar}
              teamId={footballTeam}
            />

            <div className="grid grid-cols-3 gap-2">
              {([
                { z: 'left' as PenaltyZone, label: 'Aim Top Left' },
                { z: 'center' as PenaltyZone, label: 'Aim Top Center' },
                { z: 'right' as PenaltyZone, label: 'Aim Top Right' },
              ]).map((item) => (
                <button
                  key={item.z}
                  type="button"
                  disabled={Boolean(sportsFeedback)}
                  onClick={() => {
                    playClickSound();
                    setFootballZone(item.z);
                  }}
                  className={`min-h-[42px] rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    footballZone === item.z
                      ? 'border-sky-400 bg-sky-500/25 text-sky-100'
                      : 'border-slate-700 bg-slate-900/70 text-slate-300'
                  }`}
                >
                  <Target className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            {questionTimerBar}
            <h2 className="font-display text-lg font-bold text-white">
              Kick {footballKickNum + (sportsFeedback ? 0 : 1)}/{footballMaxKicks}: <FormattedStudyText inline content={currentSportQ.prompt} />
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentSportQ.options.map((opt, idx) => {
                const isAnswer = opt.trim().toLowerCase() === currentSportQ.correctAnswer.trim().toLowerCase();
                const isChosen = sportsFeedback?.chosen === opt;
                let style = 'border-slate-700 bg-slate-950/80 text-slate-100 hover:border-sky-400';
                if (sportsFeedback) {
                  if (isAnswer) style = 'border-emerald-500 bg-emerald-500/20 text-emerald-100 font-semibold';
                  else if (isChosen) style = 'border-rose-500 bg-rose-500/20 text-rose-100';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(sportsFeedback)}
                    onClick={() => handleFootballKick(opt)}
                    className={`min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm cursor-pointer flex items-center gap-3 ${style}`}
                  >
                    <span className="w-6 h-6 rounded-md bg-slate-800 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1"><FormattedStudyText inline content={opt} /></span>
                  </button>
                );
              })}
            </div>
            {sportsFeedback && (
              <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs space-y-1">
                  <div className={`font-bold ${sportsFeedback.isCorrect ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {sportsFeedback.headline}
                  </div>
                  <div className="text-slate-300">
                    <FormattedStudyText inline content={sportsFeedback.explanation} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleFootballNextKick}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  {footballKickNum >= footballMaxKicks ? 'View Trophy Result' : 'Next Penalty Kick →'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SPORT 3 STAGE: 100M TRACK SPRINT HURDLES */}
      {screen === 'PLAYING' && selectedMode === 'track' && currentSportQ && (
        <div className="rounded-2xl border border-amber-500/35 overflow-hidden bg-gradient-to-b from-[#1E1118] via-[#0B1024] to-[#050814] text-white shadow-2xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-amber-500/20">
            <div className="flex items-center gap-3">
              <SportStarAvatar sport="track" starId={trackStar} teamId={trackTeam} size={42} />
              <div>
                <div className="text-xs text-amber-300 font-semibold flex items-center gap-1.5">
                  <TeamCrestBadge sport="track" teamId={trackTeam} size={15} />
                  100m Track Sprint Hurdles · Hurdle {trackHurdle + (sportsFeedback ? 0 : 1)}/{trackMaxHurdles}
                </div>
                <div className="font-display text-xl font-bold tabular-nums">
                  Your Distance: {trackDistance}m / 100m · Streak x{Math.max(1, trackStreak)}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <select
                aria-label="Switch track athlete"
                disabled={Boolean(sportsFeedback)}
                value={trackStar}
                onChange={(e) => {
                  const s = findSportStar('track', e.target.value);
                  setTrackStar(s.id);
                  setTrackTeam(s.defaultTeamId);
                }}
                className="min-h-[30px] rounded-lg bg-slate-900 border border-amber-500/35 px-2 text-[11px] font-semibold text-white"
              >
                {getStarsForSport('track').map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <select
                aria-label="Switch track team"
                disabled={Boolean(sportsFeedback)}
                value={trackTeam}
                onChange={(e) => setTrackTeam(e.target.value)}
                className="min-h-[30px] rounded-lg bg-slate-900 border border-amber-500/35 px-2 text-[11px] font-semibold text-white"
              >
                {getTeamsForSport('track').map((t) => (
                  <option key={t.id} value={t.id}>{t.shortCode} · {t.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* 3-Lane Track Visualizer */}
          <TrackRaceStage
            heroLabel={`${profile.displayName} + Viggi`}
            trackDistance={trackDistance}
            rival1={trackRival1}
            rival2={trackRival2}
            isHopping={trackHopping}
            animKey={animTick}
            star={trackStar}
            teamId={trackTeam}
          />

          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            {questionTimerBar}
            <h2 className="font-display text-lg font-bold text-white">
              Hurdle {trackHurdle + (sportsFeedback ? 0 : 1)}: <FormattedStudyText inline content={currentSportQ.prompt} />
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentSportQ.options.map((opt, idx) => {
                const isAnswer = opt.trim().toLowerCase() === currentSportQ.correctAnswer.trim().toLowerCase();
                const isChosen = sportsFeedback?.chosen === opt;
                let style = 'border-slate-700 bg-slate-950/80 text-slate-100 hover:border-amber-400';
                if (sportsFeedback) {
                  if (isAnswer) style = 'border-emerald-500 bg-emerald-500/20 text-emerald-100 font-semibold';
                  else if (isChosen) style = 'border-rose-500 bg-rose-500/20 text-rose-100';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(sportsFeedback)}
                    onClick={() => handleTrackAnswer(opt)}
                    className={`min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm cursor-pointer flex items-center gap-3 ${style}`}
                  >
                    <span className="w-6 h-6 rounded-md bg-slate-800 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1"><FormattedStudyText inline content={opt} /></span>
                  </button>
                );
              })}
            </div>
            {sportsFeedback && (
              <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs space-y-1">
                  <div className={`font-bold ${sportsFeedback.isCorrect ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {sportsFeedback.headline}
                  </div>
                  <div className="text-slate-300">
                    <FormattedStudyText inline content={sportsFeedback.explanation} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleTrackNextHurdle}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  {trackDistance >= 100 || trackHurdle >= trackMaxHurdles ? 'Cross Finish Line' : 'Sprint Next Hurdle →'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SPORT 4 STAGE: BASKETBALL 3-POINTER SHOOTOUT */}
      {screen === 'PLAYING' && selectedMode === 'basketball' && currentSportQ && (
        <div className="rounded-2xl border border-orange-500/35 overflow-hidden bg-gradient-to-b from-[#231208] via-[#111222] to-[#050814] text-white shadow-2xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-orange-500/20">
            <div>
              <div className="text-[11px] text-orange-300 uppercase tracking-wider font-semibold flex items-center gap-1.5">
                <TeamCrestBadge sport="basketball" teamId={bballTeam} size={16} />
                Basketball 3-Point Shootout
              </div>
              <div className="font-display text-2xl font-bold tabular-nums">
                {findSportTeam('basketball', bballTeam).shortCode} {bballScore} – {bballRivalScore}{' '}
                {tournamentActive && tournamentRounds[tournamentRoundIdx]
                  ? tournamentRounds[tournamentRoundIdx].rivalTeam.shortCode
                  : 'Nebula Hoops'}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Switch basketball star"
                disabled={Boolean(sportsFeedback)}
                value={bballStar}
                onChange={(e) => {
                  const s = findSportStar('basketball', e.target.value);
                  setBballStar(s.id);
                  setBballTeam(s.defaultTeamId);
                }}
                className="min-h-[30px] rounded-lg bg-slate-900 border border-orange-500/35 px-2 text-[11px] font-semibold text-white"
              >
                {getStarsForSport('basketball').map((s) => (
                  <option key={s.id} value={s.id}>{s.shortLabel}</option>
                ))}
              </select>
              <select
                aria-label="Switch basketball team"
                disabled={Boolean(sportsFeedback)}
                value={bballTeam}
                onChange={(e) => setBballTeam(e.target.value)}
                className="min-h-[30px] rounded-lg bg-slate-900 border border-orange-500/35 px-2 text-[11px] font-semibold text-white"
              >
                {getTeamsForSport('basketball').map((t) => (
                  <option key={t.id} value={t.id}>{t.shortCode} · {t.name}</option>
                ))}
              </select>
              <button
                type="button"
                disabled={doubleBoosterCharges <= 0 || doubleBoosterActive || Boolean(sportsFeedback)}
                onClick={activateDoubleBooster}
                className={`min-h-[36px] inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-semibold cursor-pointer disabled:opacity-45 ${
                  doubleBoosterActive
                    ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                    : 'border-orange-400/40 bg-slate-900/80 text-orange-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                {doubleBoosterActive ? '2× Shot Armed!' : `2× Booster (${doubleBoosterCharges})`}
              </button>
              {Array.from({ length: bballMaxShots }).map((_, i) => (
                <span
                  key={i}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums border ${
                    bballShotLog[i] && bballShotLog[i] !== '0'
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : bballShotLog[i] === '0'
                        ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  {bballShotLog[i] || `S${i + 1}`}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-orange-500/25 bg-[#1B100A] p-4 space-y-3">
            <BasketballCourtStage
              arcState={bballArcState}
              shotChoice={bballShotChoice}
              animKey={animTick}
              star={bballStar}
              teamId={bballTeam}
            />
            <div className="grid grid-cols-2 gap-2">
              {([
                { val: 2 as BasketballShotChoice, label: 'Mid-Range Jumper (+2 pts)' },
                { val: 3 as BasketballShotChoice, label: 'Deep Three-Pointer (+3 pts)' },
              ]).map((s) => (
                <button
                  key={s.val}
                  type="button"
                  disabled={Boolean(sportsFeedback)}
                  onClick={() => {
                    playClickSound();
                    setBballShotChoice(s.val);
                  }}
                  className={`min-h-[42px] rounded-xl border text-xs font-semibold cursor-pointer ${
                    bballShotChoice === s.val
                      ? 'border-orange-400 bg-orange-500/25 text-orange-100'
                      : 'border-slate-700 bg-slate-900/70 text-slate-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            {questionTimerBar}
            <h2 className="font-display text-lg font-bold text-white">
              Shot {bballShotNum + (sportsFeedback ? 0 : 1)}/{bballMaxShots}: <FormattedStudyText inline content={currentSportQ.prompt} />
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentSportQ.options.map((opt, idx) => {
                const isAnswer = opt.trim().toLowerCase() === currentSportQ.correctAnswer.trim().toLowerCase();
                const isChosen = sportsFeedback?.chosen === opt;
                let style = 'border-slate-700 bg-slate-950/80 text-slate-100 hover:border-orange-400';
                if (sportsFeedback) {
                  if (isAnswer) style = 'border-emerald-500 bg-emerald-500/20 text-emerald-100 font-semibold';
                  else if (isChosen) style = 'border-rose-500 bg-rose-500/20 text-rose-100';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(sportsFeedback)}
                    onClick={() => handleBasketballShot(opt)}
                    className={`min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm cursor-pointer flex items-center gap-3 ${style}`}
                  >
                    <span className="w-6 h-6 rounded-md bg-slate-800 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1"><FormattedStudyText inline content={opt} /></span>
                  </button>
                );
              })}
            </div>
            {sportsFeedback && (
              <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs space-y-1">
                  <div className={`font-bold ${sportsFeedback.isCorrect ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {sportsFeedback.headline}
                  </div>
                  <div className="text-slate-300">
                    <FormattedStudyText inline content={sportsFeedback.explanation} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleBasketballNext}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  {bballShotNum >= bballMaxShots ? 'View Final Box Score' : 'Next Possession →'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SPORT 5 STAGE: BADMINTON CHAMPIONSHIP SMASH */}
      {screen === 'PLAYING' && selectedMode === 'badminton' && currentSportQ && (
        <div className="rounded-2xl border border-teal-500/35 overflow-hidden bg-gradient-to-b from-[#07201E] via-[#071324] to-[#050814] text-white shadow-2xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-teal-500/20">
            <div>
              <div className="text-[11px] text-teal-300 uppercase tracking-wider font-semibold flex items-center gap-1.5">
                <TeamCrestBadge sport="badminton" teamId={badminTeam} size={16} />
                Badminton Singles Smash (First to {badminTarget})
              </div>
              <div className="font-display text-2xl font-bold tabular-nums">
                {findSportTeam('badminton', badminTeam).shortCode} {badminScore} – {badminRivalScore}{' '}
                {tournamentActive && tournamentRounds[tournamentRoundIdx]
                  ? tournamentRounds[tournamentRoundIdx].rivalTeam.shortCode
                  : 'Cosmic Shuttler'}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Switch badminton player"
                disabled={Boolean(sportsFeedback)}
                value={badminStar}
                onChange={(e) => {
                  const s = findSportStar('badminton', e.target.value);
                  setBadminStar(s.id);
                  setBadminTeam(s.defaultTeamId);
                }}
                className="min-h-[30px] rounded-lg bg-slate-900 border border-teal-500/35 px-2 text-[11px] font-semibold text-white"
              >
                {getStarsForSport('badminton').map((s) => (
                  <option key={s.id} value={s.id}>{s.shortLabel}</option>
                ))}
              </select>
              <select
                aria-label="Switch badminton team"
                disabled={Boolean(sportsFeedback)}
                value={badminTeam}
                onChange={(e) => setBadminTeam(e.target.value)}
                className="min-h-[30px] rounded-lg bg-slate-900 border border-teal-500/35 px-2 text-[11px] font-semibold text-white"
              >
                {getTeamsForSport('badminton').map((t) => (
                  <option key={t.id} value={t.id}>{t.shortCode} · {t.name}</option>
                ))}
              </select>
              <button
                type="button"
                disabled={doubleBoosterCharges <= 0 || doubleBoosterActive || Boolean(sportsFeedback)}
                onClick={activateDoubleBooster}
                className={`min-h-[36px] inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-semibold cursor-pointer disabled:opacity-45 ${
                  doubleBoosterActive
                    ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                    : 'border-teal-400/40 bg-slate-900/80 text-teal-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                {doubleBoosterActive ? '2× Rally Armed!' : `2× Booster (${doubleBoosterCharges})`}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-teal-500/25 bg-[#051B18] p-4 space-y-3">
            <BadmintonCourtStage
              shuttleFx={badminShuttleFx}
              shotPts={badminShot}
              animKey={animTick}
              star={badminStar}
              teamId={badminTeam}
            />
            <div className="grid grid-cols-3 gap-2">
              {([
                { val: 2 as BadmintonShotChoice, label: 'Net Drop (+2)' },
                { val: 3 as BadmintonShotChoice, label: 'Cross Smash (+3)' },
                { val: 4 as BadmintonShotChoice, label: 'Jump Smash (+4)' },
              ]).map((s) => (
                <button
                  key={s.val}
                  type="button"
                  disabled={Boolean(sportsFeedback)}
                  onClick={() => {
                    playClickSound();
                    setBadminShot(s.val);
                  }}
                  className={`min-h-[42px] rounded-xl border text-xs font-semibold cursor-pointer ${
                    badminShot === s.val
                      ? 'border-teal-400 bg-teal-500/25 text-teal-100'
                      : 'border-slate-700 bg-slate-900/70 text-slate-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            {questionTimerBar}
            <h2 className="font-display text-lg font-bold text-white">
              Rally {sportsIdx + 1}: <FormattedStudyText inline content={currentSportQ.prompt} />
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentSportQ.options.map((opt, idx) => {
                const isAnswer = opt.trim().toLowerCase() === currentSportQ.correctAnswer.trim().toLowerCase();
                const isChosen = sportsFeedback?.chosen === opt;
                let style = 'border-slate-700 bg-slate-950/80 text-slate-100 hover:border-teal-400';
                if (sportsFeedback) {
                  if (isAnswer) style = 'border-emerald-500 bg-emerald-500/20 text-emerald-100 font-semibold';
                  else if (isChosen) style = 'border-rose-500 bg-rose-500/20 text-rose-100';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(sportsFeedback)}
                    onClick={() => handleBadmintonRally(opt)}
                    className={`min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm cursor-pointer flex items-center gap-3 ${style}`}
                  >
                    <span className="w-6 h-6 rounded-md bg-slate-800 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1"><FormattedStudyText inline content={opt} /></span>
                  </button>
                );
              })}
            </div>
            {sportsFeedback && (
              <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs space-y-1">
                  <div className={`font-bold ${sportsFeedback.isCorrect ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {sportsFeedback.headline}
                  </div>
                  <div className="text-slate-300">
                    <FormattedStudyText inline content={sportsFeedback.explanation} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleBadmintonNext}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  {badminScore >= badminTarget || badminRivalScore >= badminTarget || sportsIdx >= sportsQuestions.length - 1
                    ? 'View Championship Trophy'
                    : 'Next Rally Serve →'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CINEMA SHOWTIME STAGE */}
      {screen === 'PLAYING' && selectedMode === 'cinema' && currentSportQ && (
        <div className="rounded-2xl border border-fuchsia-500/35 overflow-hidden bg-gradient-to-b from-[#230926] via-[#0F1026] to-[#050814] text-white shadow-2xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-fuchsia-500/20">
            <div>
              <div className="text-[11px] text-fuchsia-300 uppercase tracking-wider font-semibold flex items-center gap-1.5">
                <Clapperboard className="w-3.5 h-3.5" />
                {cinemaMovieLabels[currentSportQ.id] || `${cinemaGenre} · Reel ${cinemaReelNum + 1}`}
              </div>
              <div className="font-display text-2xl font-bold tabular-nums mt-0.5">
                Box Office: ₹{cinemaBoxOfficeCr} Cr / ₹{cinemaTargetCr} Cr Target
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-1 text-sm font-bold text-amber-300 tabular-nums">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {cinemaAudienceRating} / 5
              </div>
              <button
                type="button"
                disabled={doubleBoosterCharges <= 0 || doubleBoosterActive || Boolean(sportsFeedback)}
                onClick={activateDoubleBooster}
                className={`min-h-[36px] inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-semibold cursor-pointer disabled:opacity-45 ${
                  doubleBoosterActive
                    ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                    : 'border-fuchsia-400/40 bg-slate-900/80 text-fuchsia-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                {doubleBoosterActive ? '₹45 Cr Premiere Armed!' : `Blockbuster 2× (${doubleBoosterCharges})`}
              </button>
            </div>
          </div>

          {/* Projector Beam & Box Office Meter */}
          <CinemaReelVisualizer
            reelNum={cinemaReelNum + (sportsFeedback ? 0 : 1)}
            totalReels={cinemaTotalReels}
            boxOfficeCr={cinemaBoxOfficeCr}
            targetCr={cinemaTargetCr}
            conceptTag={currentSportQ.conceptTag}
          />

          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            {questionTimerBar}
            <h2 className="font-display text-lg font-bold text-white">
              <FormattedStudyText inline content={currentSportQ.prompt} />
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentSportQ.options.map((opt, idx) => {
                const isAnswer = opt.trim().toLowerCase() === currentSportQ.correctAnswer.trim().toLowerCase();
                const isChosen = sportsFeedback?.chosen === opt;
                let style = 'border-slate-700 bg-slate-950/80 text-slate-100 hover:border-fuchsia-400';
                if (sportsFeedback) {
                  if (isAnswer) style = 'border-emerald-500 bg-emerald-500/20 text-emerald-100 font-semibold';
                  else if (isChosen) style = 'border-rose-500 bg-rose-500/20 text-rose-100';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(sportsFeedback)}
                    onClick={() => handleCinemaAnswer(opt)}
                    className={`min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm cursor-pointer flex items-center gap-3 ${style}`}
                  >
                    <span className="w-6 h-6 rounded-md bg-slate-800 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1"><FormattedStudyText inline content={opt} /></span>
                  </button>
                );
              })}
            </div>
            {sportsFeedback && (
              <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs space-y-1">
                  <div className={`font-bold ${sportsFeedback.isCorrect ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {sportsFeedback.headline}
                  </div>
                  <div className="text-slate-300">
                    <FormattedStudyText inline content={sportsFeedback.explanation} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCinemaNextReel}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  {cinemaReelNum >= cinemaTotalReels || sportsIdx >= sportsQuestions.length - 1
                    ? 'View Box Office Verdict'
                    : 'Next Scene Reel →'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ACTIVE BOSS DUEL STAGE */}
      {screen === 'PLAYING' && selectedMode === 'boss' && currentBossQ && (
        <div className="relative rounded-2xl border border-indigo-500/30 overflow-hidden bg-[#050814] text-white shadow-[0_24px_60px_-24px_rgba(99,102,241,0.45)]">
          <img
            src="/src/assets/images/arena_pro_stadium_scholar_1796733534887.jpg"
            alt="Study Sphere competitive telemetry arena stage"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <svg viewBox="0 0 800 400" className="pointer-events-none absolute inset-0 w-full h-full opacity-20" aria-hidden="true">
            <circle cx="400" cy="200" r="170" fill="none" stroke="#818cf8" strokeWidth="1" strokeDasharray="6 8" />
            <circle cx="400" cy="200" r="260" fill="none" stroke="#38bdf8" strokeWidth="0.8" />
          </svg>
          <div className="relative z-10 p-5 sm:p-7 space-y-5 bg-[#050814]/80 backdrop-blur-md">
            <BossBattleArenaStage
              heroName={profile.displayName}
              boss={activeBoss}
              bossHp={bossHp}
              heroHp={heroHp}
              maxHeroHp={maxHeroHp}
              bossCombo={bossCombo}
              hitFlash={hitFlash}
              shieldActive={shieldActive}
              lastFloatingText={bossFloatingText}
              lastDamageKey={animTick}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-1.5" aria-label={`Hero Health ${heroHp} of ${maxHeroHp}`}>
                {Array.from({ length: maxHeroHp }).map((_, i) => (
                  <Heart
                    key={i}
                    className={`w-4 h-4 transition-transform ${
                      i < heroHp ? 'text-rose-500 fill-rose-500' : 'text-slate-700'
                    }`}
                  />
                ))}
                <span className="text-xs text-slate-300 tabular-nums ml-1">
                  HP {heroHp}/{maxHeroHp}
                </span>
              </div>

              <div className="text-xs sm:text-sm font-semibold text-slate-200 tabular-nums">
                Strike {bossIndex + 1} / {activeBoss.questions.length} · Score {bossScore}
              </div>

              <div
                className={`text-xs font-bold tabular-nums ${
                  bossCombo >= 2 ? 'text-amber-400 ss-combo-flare' : 'text-slate-400'
                }`}
              >
                {bossCombo >= 2
                  ? `Combo x${Math.min(4, 1 + Math.floor(bossCombo / 2))} (${bossCombo} streak)`
                  : 'Build streak for Combo'}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-indigo-300 font-medium">
                Topic: {currentBossQ.conceptTag}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={fiftyCharges <= 0 || Boolean(bossFeedback) || eliminatedOptions.length > 0}
                  onClick={useFiftyFifty}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-indigo-400 disabled:opacity-40 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-sky-400" />
                  50/50 Cut ({fiftyCharges})
                </button>
                <button
                  type="button"
                  disabled={hintCharges <= 0 || hintVisible}
                  onClick={useHintPower}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400 disabled:opacity-40 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
                  Hint ({hintCharges})
                </button>
                <button
                  type="button"
                  disabled={shieldCharges <= 0 || shieldActive || Boolean(bossFeedback)}
                  onClick={useShieldPower}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-400 disabled:opacity-40 cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  Aegis Shield ({shieldCharges})
                </button>
              </div>
            </div>

            <div
              className={`rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6 space-y-5 ${
                hitFlash === 'good' ? 'ss-pop' : hitFlash === 'bad' ? 'ss-shake' : ''
              }`}
            >
              {questionTimerBar}
              <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                <FormattedStudyText inline content={currentBossQ.prompt} />
              </h2>

              {hintVisible && (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
                  Guardian Hint: <FormattedStudyText inline content={currentBossQ.hint} />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentBossQ.options.map((opt, idx) => {
                  const isEliminated = eliminatedOptions.includes(opt);
                  const isSelected = bossFeedback?.chosen === opt;
                  const isAnswer =
                    opt.trim().toLowerCase() === currentBossQ.correctAnswer.trim().toLowerCase();

                  let btnStyle =
                    'border-slate-700 bg-slate-950/80 text-slate-100 hover:border-indigo-400 hover:bg-indigo-500/15';
                  if (isEliminated) {
                    btnStyle = 'border-slate-800 bg-slate-950/30 text-slate-600 line-through opacity-40';
                  } else if (bossFeedback) {
                    if (isAnswer) {
                      btnStyle = 'border-emerald-500 bg-emerald-500/20 text-emerald-100 font-semibold';
                    } else if (isSelected) {
                      btnStyle = 'border-rose-500 bg-rose-500/20 text-rose-100';
                    } else {
                      btnStyle = 'border-slate-800 bg-slate-950/50 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isEliminated || Boolean(bossFeedback)}
                      onClick={() => handleBossOptionPick(opt)}
                      className={`min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm transition-all cursor-pointer flex items-center gap-3 ${btnStyle}`}
                    >
                      <span className="w-6 h-6 rounded-md bg-slate-800 text-slate-300 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1">
                        <FormattedStudyText inline content={opt} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {bossFeedback && (
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-800">
                  <div className="flex items-start gap-2.5 text-xs">
                    {bossFeedback.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <span className={bossFeedback.isCorrect ? 'text-emerald-200' : 'text-amber-200'}>
                      <FormattedStudyText inline content={bossFeedback.message} />
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleBossNext}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    {heroHp <= 0 || bossHp <= 0 || bossIndex >= activeBoss.questions.length - 1
                      ? 'View Battle Summary'
                      : 'Next Strike →'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE 60-SECOND FLASH SPRINT STAGE */}
      {screen === 'PLAYING' && selectedMode === 'sprint' && currentSprintCard && (
        <div className="ss-glass-panel rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
            <div className="flex items-center gap-4">
              <div
                className={`inline-flex items-center gap-1.5 text-lg font-bold tabular-nums ${
                  sprintSeconds <= 10
                    ? 'text-rose-500 ss-combo-flare'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                <Timer className="w-5 h-5" />
                {sprintSeconds}s
              </div>
              <div className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                Score: {sprintScore}
              </div>
            </div>
            <div
              key={sprintCombo}
              className={`text-xs font-semibold tabular-nums ${
                sprintCombo >= 2
                  ? 'text-amber-500 dark:text-amber-400 ss-combo-flare'
                  : 'text-indigo-600 dark:text-indigo-400'
              }`}
            >
              Streak: {sprintCombo} (Multiplier x{Math.min(5, 1 + Math.floor(sprintCombo / 2))})
            </div>
          </div>

          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-rose-500 transition-all duration-300"
              style={{ width: `${(sprintSeconds / 60) * 100}%` }}
            />
          </div>

          <div
            key={sprintIdx}
            className="ss-glass-subtle rounded-2xl p-4 sm:p-8 text-center space-y-5 ss-sprint-enter"
          >
            <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              {currentSprintCard.subject} · Fact or Myth?
            </div>
            <p className="font-display text-lg sm:text-2xl font-bold text-slate-900 dark:text-white max-w-2xl mx-auto leading-snug">
              “{currentSprintCard.statement}”
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 max-w-md mx-auto pt-2">
              <button
                type="button"
                onClick={() => answerSprint(true)}
                className="min-h-[52px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm px-3 sm:px-6 py-3 cursor-pointer transition-transform active:scale-95"
              >
                TRUE FACT
                <span className="hidden sm:inline"> (Key 1)</span>
              </button>
              <button
                type="button"
                onClick={() => answerSprint(false)}
                className="min-h-[52px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs sm:text-sm px-3 sm:px-6 py-3 cursor-pointer transition-transform active:scale-95"
              >
                MYTH / FALSE
                <span className="hidden sm:inline"> (Key 2)</span>
              </button>
            </div>
          </div>

          {sprintFlash && (
            <div
              className={`rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${
                sprintFlash.ok
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200'
              }`}
            >
              {sprintFlash.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{sprintFlash.reason}</span>
            </div>
          )}
        </div>
      )}

      {/* ACTIVE FORMULA FLIP MEMORY STAGE */}
      {screen === 'PLAYING' && selectedMode === 'memory' && (
        <div className="ss-glass-panel rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {selectedMemoryDeck.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Match each concept name with its formula or biological function.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold tabular-nums">
              <span>Moves: {memoryMoves}</span>
              <span>Time: {memorySeconds}s</span>
              <button
                type="button"
                onClick={() => startMemoryGame(selectedMemoryDeck)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                New Pairs
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {memoryCards.map((card, idx) => {
              const isOpen = card.matched || flippedIndices.includes(idx);
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleMemoryFlip(idx)}
                  disabled={card.matched}
                  aria-label={isOpen ? card.text : `Hidden formula card ${idx + 1}`}
                  className="ss-card-scene min-h-[104px] w-full text-center cursor-pointer disabled:cursor-default focus:outline-none"
                >
                  <div className={`ss-card-inner ${isOpen ? 'is-flipped' : ''}`}>
                    {/* Front (face-down) */}
                    <div className="ss-card-face rounded-xl border border-slate-300/80 dark:border-slate-700/80 ss-glass-subtle hover:border-indigo-400 flex flex-col items-center justify-center p-3 gap-1">
                      <Sparkles className="w-4 h-4 text-indigo-400" />
                      <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">?</span>
                    </div>
                    {/* Back (revealed concept / formula) */}
                    <div
                      className={`ss-card-face ss-card-face-back rounded-xl border p-3 flex items-center justify-center ${
                        card.matched
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200 font-semibold shadow-[0_0_20px_-6px_rgba(16,185,129,0.5)]'
                          : 'border-indigo-500 bg-indigo-500/15 text-slate-900 dark:text-white font-semibold shadow-[0_0_20px_-6px_rgba(99,102,241,0.45)]'
                      }`}
                    >
                      <span className="text-xs sm:text-sm leading-snug">{card.text}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ACTIVE ESCAPE VAULT STAGE */}
      {screen === 'PLAYING' && selectedMode === 'vault' && currentVaultClue && (
        <div className="ss-glass-panel rounded-2xl p-5 sm:p-7 space-y-5 border border-amber-500/35">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
            <div>
              <div className="text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <KeyRound className="w-4 h-4" />
                Classroom Escape Vault · {currentVaultClue.subject}
              </div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Decode Dial {vaultDialIdx + 1} of 4
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setVaultHintVisible(true);
              }}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 px-3.5 py-2 text-xs font-semibold text-amber-700 dark:text-amber-200 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              Show Concept Hint
            </button>
          </div>

          <EscapeVaultStage
            digits={vaultDigits}
            activeDialIdx={vaultDialIdx}
            alarmStrikes={vaultStrikes}
            maxStrikes={3}
            unlocked={vaultDigits.every((d) => d !== null)}
          />

          <div className="ss-glass-subtle rounded-2xl p-5 space-y-4">
            <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Vault Security Clue #{vaultDialIdx + 1}
            </div>
            <p className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {currentVaultClue.prompt}
            </p>
            {vaultHintVisible && (
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
                <strong>Hint:</strong> {currentVaultClue.hint}
              </div>
            )}

            <div className="grid grid-cols-5 gap-2 sm:gap-3 pt-1">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleVaultDigitPick(num)}
                  className="min-h-[52px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-amber-500 hover:bg-amber-500/10 font-display text-xl font-extrabold tabular-nums text-slate-900 dark:text-white cursor-pointer transition-transform active:scale-95"
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {vaultFeedback && (
            <div
              className={`rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${
                vaultFeedback.ok
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200'
              }`}
            >
              {vaultFeedback.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{vaultFeedback.text}</span>
            </div>
          )}
        </div>
      )}

      {/* ACTIVE ROCKET TERM SCRAMBLE STAGE */}
      {screen === 'PLAYING' && selectedMode === 'scramble' && currentScrambleItem && (
        <div className="ss-glass-panel rounded-2xl p-5 sm:p-7 space-y-5 border border-indigo-500/35">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
            <div className="flex items-center gap-4">
              <div
                className={`flex items-center gap-1.5 text-lg font-bold tabular-nums ${
                  scrambleSeconds <= 12 ? 'text-rose-500' : 'text-amber-500'
                }`}
              >
                <Timer className="w-5 h-5" />
                {scrambleSeconds}s
              </div>
              <div className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                Solved: {scrambleSolved} / 5
              </div>
              <div className="text-sm font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                Score: {scrambleScore}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setScrambleHintShown(true);
                }}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-200 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                Hint
              </button>
              <button
                type="button"
                onClick={handleScrambleSkip}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Skip Term
              </button>
            </div>
          </div>

          <ScrambleRocketStage
            solvedCount={scrambleSolved}
            targetSolved={5}
            combo={scrambleCombo}
            boostFx={scrambleBoostFx}
          />

          <div className="ss-glass-subtle rounded-2xl p-5 space-y-5 text-center">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                {currentScrambleItem.subject} · Unscramble the Key Concept
              </div>
              <p className="font-display text-base sm:text-xl font-bold text-slate-900 dark:text-white max-w-2xl mx-auto">
                “{currentScrambleItem.clue}”
              </p>
              {scrambleHintShown && (
                <p className="text-xs text-amber-600 dark:text-amber-300 pt-1">
                  Hint: Starts with <strong>{currentScrambleItem.answer[0]}</strong> · {currentScrambleItem.hint}
                </p>
              )}
            </div>

            {/* Answer Letter Slots */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {currentScrambleItem.answer.split('').map((_, slotIdx) => {
                const filled = scramblePickedTiles[slotIdx];
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    disabled={!filled}
                    onClick={() => handleScrambleUndoSlot(slotIdx)}
                    className={`w-10 h-11 sm:w-12 sm:h-12 rounded-xl border-2 font-display text-lg font-extrabold flex items-center justify-center transition-all ${
                      filled
                        ? 'border-indigo-500 bg-indigo-600 text-white cursor-pointer hover:bg-rose-600 hover:border-rose-500'
                        : 'border-dashed border-slate-400/60 dark:border-slate-600 bg-slate-100/60 dark:bg-slate-900/60 text-transparent'
                    }`}
                  >
                    {filled ? filled.char : '_'}
                  </button>
                );
              })}
            </div>

            {/* Scrambled Tile Keyboard */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {scramblePoolTiles.map((tile, idx) => (
                <button
                  key={tile.uid}
                  type="button"
                  disabled={tile.used}
                  onClick={() => handleScrambleTapTile(idx)}
                  className={`min-w-[44px] min-h-[46px] px-3 rounded-xl border font-display text-lg font-bold transition-transform ${
                    tile.used
                      ? 'opacity-25 border-slate-300 dark:border-slate-800 cursor-default'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-indigo-500 hover:-translate-y-0.5 text-slate-900 dark:text-white cursor-pointer active:scale-95 shadow-sm'
                  }`}
                >
                  {tile.char}
                </button>
              ))}
            </div>
          </div>

          {scrambleFlash && (
            <div
              className={`rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${
                scrambleFlash.ok
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200'
              }`}
            >
              {scrambleFlash.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{scrambleFlash.text}</span>
            </div>
          )}
        </div>
      )}

      {/* ACTIVE SCHOLAR MILLIONAIRE HOT-SEAT STAGE */}
      {screen === 'PLAYING' && selectedMode === 'hotseat' && currentHotSeatQ && (
        <div className="rounded-2xl border border-amber-500/40 overflow-hidden bg-gradient-to-b from-[#080d24] via-[#070f28] to-[#050814] text-white shadow-2xl p-5 sm:p-7 space-y-5">
          {/* Hot-Seat Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-500/25">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
                <Crown className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Millionaire Scholar Hot-Seat · Rung {hotseatRungIdx + 1} of {HOTSEAT_LADDER_RUNGS.length}
                </div>
                <div className="font-display text-lg font-bold text-white tabular-nums">
                  Playing for {HOTSEAT_LADDER_RUNGS[hotseatRungIdx]?.ptsLabel} Knowledge Points
                </div>
              </div>
            </div>

            {hotseatRungIdx >= 1 && !hotseatFeedback && (
              <button
                type="button"
                onClick={handleHotSeatWalkAway}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-bold cursor-pointer tabular-nums"
              >
                Bank {HOTSEAT_LADDER_RUNGS[hotseatRungIdx - 1]?.ptsLabel} Pts &amp; Walk Away (+{HOTSEAT_LADDER_RUNGS[hotseatRungIdx - 1]?.xpTotal} XP)
              </button>
            )}
          </div>

          {/* Animated Studio Spotlight & 8-Rung Ladder */}
          <MillionaireHotSeatStage
            currentRungIdx={hotseatRungIdx}
            status={hotseatStatus}
            animKey={animTick}
          />

          {/* 3 Iconic Lifelines */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!hotseatLifelines.fifty || Boolean(hotseatFeedback)}
                onClick={useHotSeatFifty}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-sky-400/45 bg-sky-500/15 hover:bg-sky-500/25 px-3.5 py-1.5 text-xs font-bold text-sky-200 cursor-pointer disabled:opacity-35"
              >
                50 : 50
              </button>
              <button
                type="button"
                disabled={!hotseatLifelines.poll || Boolean(hotseatFeedback)}
                onClick={useHotSeatPoll}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/15 hover:bg-emerald-500/25 px-3.5 py-1.5 text-xs font-bold text-emerald-200 cursor-pointer disabled:opacity-35"
              >
                <Users className="w-3.5 h-3.5" />
                Audience Poll
              </button>
              <button
                type="button"
                disabled={!hotseatLifelines.flip || !hotseatReserveQ || Boolean(hotseatFeedback)}
                onClick={useHotSeatFlip}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/25 px-3.5 py-1.5 text-xs font-bold text-amber-200 cursor-pointer disabled:opacity-35"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Flip Question
              </button>
            </div>
            <span className="text-xs text-slate-300">
              {currentHotSeatQ.subject} · {currentHotSeatQ.conceptTag}
            </span>
          </div>

          {questionTimerBar}

          {/* Question Card */}
          <div className="rounded-2xl border border-slate-700/80 bg-slate-900/75 p-5 space-y-4">
            <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
              <FormattedStudyText content={currentHotSeatQ.prompt} inline />
            </h2>

            {hotseatPoll && (
              <div className="rounded-xl border border-emerald-500/35 bg-slate-950/90 p-3.5 space-y-2">
                <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
                  Live Studio Audience Poll
                </div>
                <div className="space-y-1.5">
                  {hotseatPoll.map((row) => (
                    <div key={row.option} className="grid grid-cols-12 items-center gap-2 text-xs">
                      <span className="col-span-5 truncate text-slate-200">{row.option}</span>
                      <div className="col-span-5 h-2.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <span className="col-span-2 text-right font-bold tabular-nums text-emerald-300">
                        {row.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentHotSeatQ.options.map((opt, idx) => {
                const eliminated = hotseatEliminated.includes(opt);
                const isChosen = hotseatFeedback?.chosen === opt;
                const isRight = hotseatFeedback && opt === currentHotSeatQ.correctAnswer;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={eliminated || Boolean(hotseatFeedback)}
                    onClick={() => handleHotSeatPick(opt)}
                    className={`min-h-[52px] rounded-xl border p-3.5 text-left text-sm font-semibold transition-all cursor-pointer flex items-center gap-3 ${
                      eliminated
                        ? 'opacity-20 border-slate-800 bg-slate-950 cursor-not-allowed line-through'
                        : isRight
                          ? 'border-emerald-400 bg-emerald-500/25 text-white'
                          : isChosen && !hotseatFeedback?.isCorrect
                            ? 'border-rose-500 bg-rose-500/25 text-white'
                            : 'border-amber-500/30 bg-slate-950/80 hover:border-amber-400 hover:bg-amber-500/10 text-slate-100'
                    }`}
                  >
                    <span className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="leading-snug">
                      <FormattedStudyText content={opt} inline />
                    </span>
                  </button>
                );
              })}
            </div>

            {hotseatFeedback && (
              <div
                className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  hotseatFeedback.isCorrect
                    ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100'
                    : 'border-rose-400/50 bg-rose-500/15 text-rose-100'
                }`}
              >
                <div className="text-xs leading-relaxed">{hotseatFeedback.message}</div>
                <button
                  type="button"
                  onClick={handleHotSeatNext}
                  className="min-h-[40px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0"
                >
                  {hotseatFeedback.isCorrect
                    ? hotseatRungIdx + 1 >= HOTSEAT_LADDER_RUNGS.length
                      ? 'Claim Grand Crown →'
                      : `Climb to Q${hotseatRungIdx + 2} →`
                    : 'Finish Run →'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VICTORY / ROUND SUMMARY */}
      {screen === 'ROUND_SUMMARY' && summaryData && (
        <div className="relative overflow-hidden ss-glass-panel rounded-2xl p-8 text-center space-y-6 ss-pop">
          {summaryData.won && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden" aria-hidden="true">
              {['#FBBF24', '#34D399', '#38BDF8', '#A78BFA', '#FB7185', '#FDE047'].map((color, i) => (
                <span
                  key={color}
                  className="ss-confetti-drop absolute w-2.5 h-2.5 rounded-sm"
                  style={{
                    left: `${12 + i * 15}%`,
                    top: '-8px',
                    backgroundColor: color,
                    animationDelay: `${i * 0.14}s`,
                  }}
                />
              ))}
            </div>
          )}

          <div className="w-14 h-14 rounded-2xl ss-btn-primary flex items-center justify-center mx-auto relative z-10">
            <Trophy className="w-7 h-7 text-white" />
          </div>
          <div className="space-y-1.5 relative z-10">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {summaryData.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{summaryData.subtitle}</p>
            {summaryData.xpEarned > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 border border-amber-500/35 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-300 mt-1 tabular-nums">
                <Sparkles className="w-3.5 h-3.5" />
                +{summaryData.xpEarned} XP
                {typeof summaryData.coinsEarned === 'number' && summaryData.coinsEarned > 0
                  ? ` & +${summaryData.coinsEarned} Sphere Coins`
                  : ''}{' '}
                Claimed
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl mx-auto relative z-10">
            {summaryData.statLines.map((st) => (
              <div key={st.label} className="ss-glass-subtle rounded-xl p-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">{st.label}</div>
                <div className="text-lg font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
                  {st.value}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 relative z-10">
            {selectedMode === 'boss' && summaryData.nextBoss && (
              <button
                type="button"
                onClick={() => startBossMatch(summaryData.nextBoss!)}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-5 py-2.5 text-sm font-bold cursor-pointer whitespace-nowrap transition-colors"
              >
                <Zap className="w-4 h-4" />
                Challenge Next Boss: {summaryData.nextBoss.bossName} →
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (selectedMode === 'boss') {
                  if (bossSourceMeta.isAi) void handleSummonAiBoss();
                  else startBossMatch(bossSourceMeta.template);
                } else if (selectedMode === 'sprint') {
                  startSprintGame();
                } else if (selectedMode === 'memory') {
                  startMemoryGame(selectedMemoryDeck);
                } else if (selectedMode === 'vault') {
                  startVaultGame();
                } else if (selectedMode === 'scramble') {
                  startScrambleGame();
                } else if (selectedMode === 'hotseat') {
                  startHotSeatGame();
                } else if (selectedMode === 'tournament') {
                  handleStartTournament(tournamentSport);
                } else {
                  startSportGame(selectedMode);
                }
              }}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again (New Questions)
            </button>
            <button
              type="button"
              onClick={() => {
                setTournamentActive(false);
                setScreen('TITLE_MENU');
              }}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Arena Lobby
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
