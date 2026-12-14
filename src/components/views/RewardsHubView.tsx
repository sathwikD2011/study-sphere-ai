import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Compass,
  Download,
  FileCheck2,
  Lock,
  Play,
  Plus,
  Search,
  Shield,
  ShoppingBag,
  Sparkles,
  Star,
  Swords,
  Target,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  ADVENTURE_WORLDS,
  DEFAULT_AVATAR_CONFIG,
  GAMING_BADGES,
  SHOP_CATALOG,
  computeDailyMissionsStatus,
  getLocalDateKey,
  getProfileThemeMeta,
} from '../../data/gamingRewards';
import { downloadCertificatePdf } from '../../lib/certificatePdf';
import { playClickSound, playVictorySound, playWrongSound } from '../../lib/gameAudio';
import type {
  AchievementClaim,
  AdventureStage,
  AdventureWorld,
  AvatarConfig,
  CertificateRecord,
  ChapterProgress,
  CoinTransaction,
  ExamRecord,
  NavSectionId,
  PublicProfile,
  QuizBattleRoom,
  ShopCatalogItem,
  ShopItemCategory,
  StudyNote,
  StudyPlanItem,
  StudySquad,
  UserProfile,
} from '../../types/studySphere';
import { AvatarCustomizerPanel } from '../AvatarCustomizerPanel';
import { DailySpinWheel } from '../DailySpinWheel';
import { UserAvatar } from '../UserAvatar';
import { BossSpriteAvatar, type BossEmblemKind } from '../arena/ArenaBattleVisuals';

export type RewardsTabId =
  | 'missions'
  | 'adventure'
  | 'battles'
  | 'squads'
  | 'avatar'
  | 'shop'
  | 'certificates';

interface RewardsHubViewProps {
  profile: UserProfile;
  isDemoMode: boolean;
  exams: ExamRecord[];
  studyPlans: StudyPlanItem[];
  progressMap: Record<string, ChapterProgress>;
  claims: AchievementClaim[];
  notes: StudyNote[];
  leaderboard: PublicProfile[];
  coinsBalance: number;
  lifetimeCoins: number;
  unlockedItemIds: string[];
  transactions: CoinTransaction[];
  completedStageIds: string[];
  starsByStage: Record<string, number>;
  certificates: CertificateRecord[];
  initialTab?: RewardsTabId;
  initialBattleCode?: string;
  initialInviteUid?: string;
  onClaimReward: (params: {
    claimKey: string;
    activityType: AchievementClaim['activityType'];
    xpAmount: number;
    coinsRequested?: number;
    badgeId?: string;
    stageId?: string;
    reason: string;
    subjectName?: string;
  }) => Promise<{ awarded: boolean }>;
  onShopPurchaseComplete: (result: {
    itemId: string;
    newBalance: number;
    unlockedItemIds: string[];
    transaction: CoinTransaction;
  }) => Promise<void> | void;
  onSaveAvatarConfig: (config: AvatarConfig) => Promise<void>;
  onEquipProfileTheme?: (themeKey: string) => Promise<void>;
  onStageCompleted: (stage: AdventureStage, stars: number) => Promise<void>;
  onBattleRewardClaimed: (payload: {
    battleId: string;
    subject: string;
    isWinner: boolean;
    xpDelta: number;
    coinsAwarded: number;
    newCoinsBalance: number;
    newXp: number;
    newLevel: number;
  }) => Promise<void>;
  onSquadChanged: (squadId: string | undefined, squadName: string | undefined) => Promise<void>;
  onCertificateIssued: (cert: CertificateRecord) => Promise<void>;
  onInviteFriendToBattle: (
    recipientUid: string,
    battleId: string,
    roomCode: string,
    subject: string
  ) => Promise<void>;
  onNavigate: (section: NavSectionId) => void;
}

const SHOP_FILTERS: Array<{ id: 'all' | ShopItemCategory; label: string }> = [
  { id: 'all', label: 'All Items' },
  { id: 'outfit', label: 'Outfits' },
  { id: 'hairstyle', label: 'Hairstyles' },
  { id: 'accessory', label: 'Accessories' },
  { id: 'background', label: 'Backgrounds' },
  { id: 'frame', label: 'Frames' },
  { id: 'theme', label: 'Themes' },
];

export const RewardsHubView: React.FC<RewardsHubViewProps> = ({
  profile,
  exams,
  studyPlans,
  progressMap,
  claims,
  notes,
  leaderboard,
  coinsBalance,
  lifetimeCoins,
  unlockedItemIds,
  transactions,
  completedStageIds,
  starsByStage,
  certificates,
  initialTab = 'missions',
  initialBattleCode = '',
  initialInviteUid = '',
  onClaimReward,
  onShopPurchaseComplete,
  onSaveAvatarConfig,
  onEquipProfileTheme,
  onStageCompleted,
  onBattleRewardClaimed,
  onSquadChanged,
  onCertificateIssued,
  onInviteFriendToBattle,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<RewardsTabId>(initialTab);
  const [feedbackBanner, setFeedbackBanner] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // ------------------ 1. DAILY MISSIONS ------------------
  const todayKey = getLocalDateKey();
  const dailyMetrics = useMemo(() => {
    const completedChaptersToday = Object.values(progressMap).filter((c) => c.completed).length;
    const completedStagesToday = completedStageIds.length;
    return {
      quizOrExamCount: claims.some((c) => c.claimKey.startsWith('quiz_battle_') || c.claimKey.startsWith('adv_stage_')) ? 1 : 0,
      studyMinutes: completedStagesToday * 15,
      lessonsCompleted: completedChaptersToday + completedStagesToday + (notes.length > 0 ? 1 : 0),
      revisionsDone: claims.filter((c) => c.activityType === 'revision').length,
      mathQuestionsSolved: completedStageIds.some((id) => id.startsWith('maths_')) ? 5 : 0,
    };
  }, [progressMap, completedStageIds, claims, notes.length]);

  const dailyMissions = useMemo(
    () =>
      computeDailyMissionsStatus({
        dateKey: todayKey,
        studyPlans,
        exams,
        claims,
        dailyMetrics,
      }),
    [todayKey, studyPlans, exams, claims, dailyMetrics]
  );

  const [claimingMissionId, setClaimingMissionId] = useState<string | null>(null);

  const handleClaimMission = async (mission: (typeof dailyMissions)[number]) => {
    if (!mission.completed || mission.claimed) return;
    setClaimingMissionId(mission.id);
    setFeedbackBanner(null);
    try {
      const claimKey = `daily_mission_${todayKey}_${mission.id}`;
      const res = await onClaimReward({
        claimKey,
        activityType: 'challenge',
        xpAmount: mission.xpReward,
        coinsRequested: mission.coinReward,
        reason: `Daily Mission: ${mission.title}`,
      });
      if (res.awarded) {
        playVictorySound();
        setFeedbackBanner({
          kind: 'success',
          text: `Completed "${mission.title}" — +${mission.xpReward} XP & +${mission.coinReward} Sphere Coins added!`,
        });
      }
    } catch (err) {
      setFeedbackBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to claim daily mission reward.',
      });
    } finally {
      setClaimingMissionId(null);
    }
  };

  // ------------------ 2. LEARNING ADVENTURE ------------------
  const [selectedWorldId, setSelectedWorldId] = useState<string>(ADVENTURE_WORLDS[0].id);
  const selectedWorld: AdventureWorld = useMemo(
    () => ADVENTURE_WORLDS.find((w) => w.id === selectedWorldId) || ADVENTURE_WORLDS[0],
    [selectedWorldId]
  );
  const [activeStage, setActiveStage] = useState<AdventureStage | null>(null);
  const [stageAnswers, setStageAnswers] = useState<Record<string, string>>({});
  const [stageSubmitted, setStageSubmitted] = useState(false);
  const [submittingStage, setSubmittingStage] = useState(false);

  const isStageUnlocked = (world: AdventureWorld, stageIdx: number): boolean => {
    if (stageIdx === 0) return true;
    const prevStage = world.stages[stageIdx - 1];
    return prevStage ? completedStageIds.includes(prevStage.id) : true;
  };

  const handleStartStage = (stage: AdventureStage) => {
    playClickSound();
    setActiveStage(stage);
    setStageAnswers({});
    setStageSubmitted(false);
  };

  const getWorldBossEmblem = (worldId: string): BossEmblemKind => {
    if (worldId === 'world_maths') return 'numerion';
    if (worldId === 'world_science') return 'solaris';
    if (worldId === 'world_english') return 'astraea';
    if (worldId === 'world_history') return 'sentinel';
    return 'alchemist';
  };

  const handleSubmitStageQuiz = async () => {
    if (!activeStage) return;
    const totalQ = activeStage.questions.length;
    const correctCount = activeStage.questions.filter(
      (q) => (stageAnswers[q.id] || '').trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()
    ).length;
    setStageSubmitted(true);
    if (correctCount >= Math.ceil(totalQ * 0.66)) {
      setSubmittingStage(true);
      try {
        await onStageCompleted(activeStage, correctCount);
        playVictorySound();
        setFeedbackBanner({
          kind: 'success',
          text: activeStage.bossName
            ? `World Boss ${activeStage.bossName} Defeated (${correctCount}/${totalQ})! Claimed +${activeStage.xpReward} XP & +${activeStage.coinReward} Coins!`
            : `Stage Cleared (${correctCount}/${totalQ})! Unlocked next stage in ${selectedWorld.title}.`,
        });
      } catch (err) {
        setFeedbackBanner({
          kind: 'error',
          text: err instanceof Error ? err.message : 'Could not save stage completion.',
        });
      } finally {
        setSubmittingStage(false);
      }
    } else {
      playWrongSound();
      setFeedbackBanner({
        kind: 'error',
        text: `Scored ${correctCount}/${totalQ}. Score at least ${Math.ceil(totalQ * 0.66)}/${totalQ} to defeat this stage!`,
      });
    }
  };

  // ------------------ 3. LIVE QUIZ BATTLES ------------------
  const [battlesList, setBattlesList] = useState<QuizBattleRoom[]>([]);
  const [activeBattle, setActiveBattle] = useState<QuizBattleRoom | null>(null);
  const [battleSubject, setBattleSubject] = useState<string>('Mathematics');
  const [battleDurationSec, setBattleDurationSec] = useState<number>(20);
  const [inviteFriendUid, setInviteFriendUid] = useState<string>(initialInviteUid);
  const [joinCodeInput, setJoinCodeInput] = useState<string>(initialBattleCode);
  const [battleBusy, setBattleBusy] = useState<boolean>(false);
  const [selectedChoice, setSelectedChoice] = useState<string>('');
  const [countdownSec, setCountdownSec] = useState<number>(0);
  const battleEventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (initialBattleCode) {
      setJoinCodeInput(initialBattleCode);
    }
  }, [initialBattleCode]);

  useEffect(() => {
    if (initialInviteUid) {
      setInviteFriendUid(initialInviteUid);
    }
  }, [initialInviteUid]);

  const loadBattlesList = async () => {
    try {
      const res = await fetch(
        `/api/battles/list?uid=${encodeURIComponent(profile.uid)}&classLevel=${encodeURIComponent(profile.classLevel)}`
      );
      if (res.ok) {
        const data = (await res.json()) as { battles?: QuizBattleRoom[] };
        if (Array.isArray(data.battles)) setBattlesList(data.battles);
      }
    } catch {
      // Ignore network hiccup
    }
  };

  useEffect(() => {
    if (activeTab === 'battles') {
      void loadBattlesList();
    }
  }, [activeTab, profile.uid]);

  useEffect(() => {
    if (!activeBattle?.battleId) {
      battleEventSourceRef.current?.close();
      battleEventSourceRef.current = null;
      return;
    }
    const es = new EventSource(`/api/battles/stream?battleId=${encodeURIComponent(activeBattle.battleId)}`);
    battleEventSourceRef.current = es;
    es.onmessage = (evt) => {
      try {
        const updated = JSON.parse(evt.data) as QuizBattleRoom;
        setActiveBattle((prev) => {
          if (prev && prev.currentQuestionIndex !== updated.currentQuestionIndex) {
            setSelectedChoice('');
          }
          return updated;
        });
      } catch {
        // Ignore parse failures
      }
    };
    return () => {
      es.close();
      battleEventSourceRef.current = null;
    };
  }, [activeBattle?.battleId]);

  useEffect(() => {
    if (!activeBattle || activeBattle.status !== 'active' || !activeBattle.questionEndsAtMs) {
      setCountdownSec(0);
      return;
    }
    const updateTimer = () => {
      const rem = Math.max(0, Math.ceil(((activeBattle.questionEndsAtMs || Date.now()) - Date.now()) / 1000));
      setCountdownSec(rem);
    };
    updateTimer();
    const timer = window.setInterval(updateTimer, 300);
    return () => window.clearInterval(timer);
  }, [activeBattle?.battleId, activeBattle?.status, activeBattle?.questionEndsAtMs]);

  const peersForInvite = useMemo(
    () => leaderboard.filter((p) => p.uid !== profile.uid),
    [leaderboard, profile.uid]
  );

  const handleCreateBattle = async () => {
    setBattleBusy(true);
    setFeedbackBanner(null);
    try {
      const res = await fetch('/api/battles/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostUid: profile.uid,
          hostName: profile.nickname || profile.displayName,
          avatarDataUrl: profile.avatarDataUrl,
          avatarConfig: profile.avatarConfig,
          subject: battleSubject,
          classLevel: profile.classLevel,
          questionDurationSec: battleDurationSec,
          invitedUid: inviteFriendUid || undefined,
        }),
      });
      const data = (await res.json()) as { battle?: QuizBattleRoom; error?: string };
      if (!res.ok || !data.battle) throw new Error(data.error || 'Failed to create Quiz Battle.');
      setActiveBattle(data.battle);
      setSelectedChoice('');
      if (inviteFriendUid) {
        await onInviteFriendToBattle(
          inviteFriendUid,
          data.battle.battleId,
          data.battle.roomCode,
          battleSubject
        );
      }
      setFeedbackBanner({
        kind: 'success',
        text: `Live Quiz Battle created! Share code ${data.battle.roomCode} or start when ready.`,
      });
      void loadBattlesList();
    } catch (err) {
      setFeedbackBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to host Quiz Battle.',
      });
    } finally {
      setBattleBusy(false);
    }
  };

  const handleJoinBattle = async (battleIdOrCode: { battleId?: string; roomCode?: string }) => {
    setBattleBusy(true);
    setFeedbackBanner(null);
    try {
      const res = await fetch('/api/battles/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...battleIdOrCode,
          uid: profile.uid,
          displayName: profile.nickname || profile.displayName,
          avatarDataUrl: profile.avatarDataUrl,
          avatarConfig: profile.avatarConfig,
        }),
      });
      const data = (await res.json()) as { battle?: QuizBattleRoom; error?: string };
      if (!res.ok || !data.battle) throw new Error(data.error || 'Could not join Battle room.');
      setActiveBattle(data.battle);
      setSelectedChoice('');
    } catch (err) {
      setFeedbackBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to join Battle room.',
      });
    } finally {
      setBattleBusy(false);
    }
  };

  const handleBattleAction = async (action: 'start' | 'answer' | 'next' | 'claim_reward', choice?: string) => {
    if (!activeBattle) return;
    setBattleBusy(true);
    try {
      const res = await fetch('/api/battles/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          battleId: activeBattle.battleId,
          uid: profile.uid,
          action,
          ...(action === 'claim_reward' ? { currentXp: profile.xp } : {}),
          ...(choice !== undefined ? { choice } : {}),
        }),
      });
      const data = (await res.json()) as {
        battle?: QuizBattleRoom;
        awarded?: boolean;
        duplicate?: boolean;
        isWinner?: boolean;
        xpDelta?: number;
        coinsAwarded?: number;
        newCoinsBalance?: number;
        newXp?: number;
        newLevel?: number;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Battle action failed.');
      if (data.battle) setActiveBattle(data.battle);
      const battleClaimKey = `quiz_battle_${activeBattle.battleId}_${profile.uid}`;
      const missingInClaims = !claims.some((c) => c.claimKey === battleClaimKey);
      if (action === 'claim_reward' && (data.awarded || (data.duplicate && missingInClaims))) {
        playVictorySound();
        const xpDelta = data.xpDelta || (data.isWinner ? 35 : 20);
        const coinsAwarded = data.coinsAwarded || (data.isWinner ? 30 : 15);
        await onBattleRewardClaimed({
          battleId: activeBattle.battleId,
          subject: activeBattle.subject,
          isWinner: Boolean(data.isWinner),
          xpDelta,
          coinsAwarded,
          newCoinsBalance: data.newCoinsBalance ?? coinsBalance + coinsAwarded,
          newXp: data.newXp ?? profile.xp + xpDelta,
          newLevel: data.newLevel ?? profile.level,
        });
        setFeedbackBanner({
          kind: 'success',
          text: `${data.isWinner ? 'Victory Bonus!' : 'Duel Completed!'} +${xpDelta} XP & +${coinsAwarded} Sphere Coins.`,
        });
      }
    } catch (err) {
      setFeedbackBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Quiz battle error.',
      });
    } finally {
      setBattleBusy(false);
    }
  };

  // ------------------ 4. SQUAD CHALLENGES ------------------
  const [squads, setSquads] = useState<StudySquad[]>([]);
  const [squadNameDraft, setSquadNameDraft] = useState('');
  const [squadMottoDraft, setSquadMottoDraft] = useState('');
  const [squadBusy, setSquadBusy] = useState(false);

  const loadSquads = async () => {
    try {
      const res = await fetch(
        `/api/squads/list?schoolId=${encodeURIComponent(profile.schoolId || '')}&classLevel=${encodeURIComponent(profile.classLevel)}`
      );
      if (res.ok) {
        const data = (await res.json()) as { squads?: StudySquad[] };
        if (Array.isArray(data.squads)) setSquads(data.squads);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (activeTab === 'squads') {
      void loadSquads();
    }
  }, [activeTab, profile.schoolId, profile.classLevel]);

  const mySquad = useMemo(
    () => squads.find((s) => s.members.some((m) => m.uid === profile.uid)),
    [squads, profile.uid]
  );

  const handleCreateSquad = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!squadNameDraft.trim()) return;
    setSquadBusy(true);
    try {
      const res = await fetch('/api/squads/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: profile.uid,
          displayName: profile.nickname || profile.displayName,
          avatarDataUrl: profile.avatarDataUrl,
          avatarConfig: profile.avatarConfig,
          name: squadNameDraft.trim(),
          motto: squadMottoDraft.trim() || 'Aim Full, Get Full Together',
          board: profile.board,
          classLevel: profile.classLevel,
          section: profile.section || 'A',
          schoolId: profile.schoolId || 'demo_school',
        }),
      });
      const data = (await res.json()) as { squad?: StudySquad; error?: string };
      if (!res.ok || !data.squad) throw new Error(data.error || 'Could not create squad.');
      setSquadNameDraft('');
      setSquadMottoDraft('');
      await onSquadChanged(data.squad.squadId, data.squad.name);
      await loadSquads();
      setFeedbackBanner({ kind: 'success', text: `Squad "${data.squad.name}" created and joined!` });
    } catch (err) {
      setFeedbackBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to create squad.',
      });
    } finally {
      setSquadBusy(false);
    }
  };

  const handleJoinSquad = async (squad: StudySquad) => {
    setSquadBusy(true);
    try {
      const res = await fetch('/api/squads/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: profile.uid,
          displayName: profile.nickname || profile.displayName,
          avatarDataUrl: profile.avatarDataUrl,
          avatarConfig: profile.avatarConfig,
          squadId: squad.squadId,
        }),
      });
      const data = (await res.json()) as { squad?: StudySquad; error?: string };
      if (!res.ok || !data.squad) throw new Error(data.error || 'Could not join squad.');
      await onSquadChanged(data.squad.squadId, data.squad.name);
      await loadSquads();
      setFeedbackBanner({ kind: 'success', text: `Joined squad "${data.squad.name}"!` });
    } catch (err) {
      setFeedbackBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to join squad.',
      });
    } finally {
      setSquadBusy(false);
    }
  };

  const handleLeaveSquad = async (squadId: string) => {
    setSquadBusy(true);
    try {
      await fetch('/api/squads/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: profile.uid, squadId }),
      });
      await onSquadChanged(undefined, undefined);
      await loadSquads();
      setFeedbackBanner({ kind: 'success', text: 'Left squad cleanly.' });
    } finally {
      setSquadBusy(false);
    }
  };

  const handleContributeSquad = async (squad: StudySquad) => {
    setSquadBusy(true);
    try {
      const res = await fetch('/api/squads/contribute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: profile.uid, squadId: squad.squadId, pointsEarned: 25 }),
      });
      const data = (await res.json()) as { squad?: StudySquad; error?: string };
      if (!res.ok || !data.squad) throw new Error(data.error || 'Contribution failed.');
      await onClaimReward({
        claimKey: `squad_contrib_${todayKey}_${squad.squadId}`,
        activityType: 'challenge',
        xpAmount: 15,
        coinsRequested: 15,
        reason: `Daily Squad Study Check-in (${squad.name})`,
      });
      await loadSquads();
      playVictorySound();
      setFeedbackBanner({
        kind: 'success',
        text: `Contributed +25 Team Study Points to ${squad.name}!`,
      });
    } catch (err) {
      setFeedbackBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not contribute points.',
      });
    } finally {
      setSquadBusy(false);
    }
  };

  // ------------------ 5. REWARD SHOP & EQUIP HELPERS ------------------
  const [shopFilter, setShopFilter] = useState<'all' | ShopItemCategory>('all');
  const [buyingItemId, setBuyingItemId] = useState<string | null>(null);
  const [equippingItemId, setEquippingItemId] = useState<string | null>(null);

  const filteredShopItems = useMemo(
    () =>
      SHOP_CATALOG.filter((item) => shopFilter === 'all' || item.category === shopFilter),
    [shopFilter]
  );

  const isShopItemEquipped = (item: ShopCatalogItem): boolean => {
    const cfg = profile.avatarConfig || DEFAULT_AVATAR_CONFIG;
    if (item.category === 'hairstyle') return cfg.hairstyle === item.unlockKey;
    if (item.category === 'outfit') return cfg.outfit === item.unlockKey;
    if (item.category === 'accessory') return cfg.accessory === item.unlockKey;
    if (item.category === 'background') return cfg.background === item.unlockKey;
    if (item.category === 'frame') return cfg.frame === item.unlockKey;
    if (item.category === 'theme') return profile.profileTheme === item.unlockKey;
    return false;
  };

  const handleEquipShopItem = async (item: ShopCatalogItem) => {
    setEquippingItemId(item.id);
    setFeedbackBanner(null);
    try {
      if (item.category === 'theme') {
        if (onEquipProfileTheme) {
          await onEquipProfileTheme(item.unlockKey);
        }
      } else {
        const baseCfg = profile.avatarConfig || DEFAULT_AVATAR_CONFIG;
        const patch: Partial<AvatarConfig> = {};
        if (item.category === 'hairstyle') patch.hairstyle = item.unlockKey as AvatarConfig['hairstyle'];
        if (item.category === 'outfit') patch.outfit = item.unlockKey as AvatarConfig['outfit'];
        if (item.category === 'accessory') patch.accessory = item.unlockKey as AvatarConfig['accessory'];
        if (item.category === 'background') patch.background = item.unlockKey as AvatarConfig['background'];
        if (item.category === 'frame') patch.frame = item.unlockKey as AvatarConfig['frame'];
        await onSaveAvatarConfig({ ...baseCfg, ...patch });
      }
      playClickSound();
      setFeedbackBanner({
        kind: 'success',
        text: `Equipped "${item.name}" across your Study Sphere profile!`,
      });
    } catch (err) {
      setFeedbackBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to apply item right now.',
      });
    } finally {
      setEquippingItemId(null);
    }
  };

  const handleBuyShopItem = async (itemId: string) => {
    setBuyingItemId(itemId);
    setFeedbackBanner(null);
    try {
      const res = await fetch('/api/rewards/shop-buy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: profile.uid, itemId }),
      });
      const data = (await res.json()) as {
        purchased?: boolean;
        itemId?: string;
        newBalance?: number;
        unlockedItemIds?: string[];
        transaction?: CoinTransaction;
        error?: string;
      };
      if (!res.ok || !data.purchased || !data.transaction) {
        throw new Error(data.error || 'Purchase could not be completed.');
      }
      await onShopPurchaseComplete({
        itemId: data.itemId || itemId,
        newBalance: data.newBalance ?? coinsBalance,
        unlockedItemIds: data.unlockedItemIds || unlockedItemIds,
        transaction: data.transaction,
      });
      playVictorySound();
      setFeedbackBanner({
        kind: 'success',
        text: `Unlocked item! Click "Equip" below or customize anytime in Avatar Studio.`,
      });
    } catch (err) {
      setFeedbackBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to purchase item.',
      });
    } finally {
      setBuyingItemId(null);
    }
  };

  // ------------------ 6. CERTIFICATE CENTRE ------------------
  const [verifyCodeInput, setVerifyCodeInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<{
    valid: boolean;
    message: string;
    cert?: CertificateRecord;
  } | null>(null);
  const [issuingKey, setIssuingKey] = useState<string | null>(null);

  const eligibleCertificateMilestones = useMemo(() => {
    const unlockedBadgeIds = new Set(claims.map((c) => c.badgeId).filter(Boolean) as string[]);
    const list: Array<{
      key: string;
      title: string;
      category: CertificateRecord['category'];
      scoreDetail: string;
      unlocked: boolean;
    }> = [
      {
        key: 'cert_level_2',
        title: 'Study Sphere Rising Scholar (Level 2+)',
        category: 'level',
        scoreDetail: `${profile.xp} Verified Academic XP`,
        unlocked: profile.level >= 2 || profile.xp >= 100,
      },
      {
        key: 'cert_adventure_explorer',
        title: 'Learning Adventure Explorer',
        category: 'adventure',
        scoreDetail: `${completedStageIds.length} Stages Completed`,
        unlocked: completedStageIds.length >= 2,
      },
      {
        key: 'cert_badge_maths',
        title: 'Maths Master Distinction',
        category: 'badge',
        scoreDetail: '85%+ Mastery or Mathematics World Summit',
        unlocked: unlockedBadgeIds.has('maths_master'),
      },
      {
        key: 'cert_badge_science',
        title: 'Science Star Distinction',
        category: 'badge',
        scoreDetail: '80%+ Science Evaluation or Science World Clear',
        unlocked: unlockedBadgeIds.has('science_star'),
      },
      {
        key: 'cert_perfect_score',
        title: 'Perfect Score Academic Honour',
        category: 'exam',
        scoreDetail: '95%+ Verified Examination Score',
        unlocked:
          unlockedBadgeIds.has('perfect_score') ||
          exams.some((e) => (e.percentage || 0) >= 95),
      },
      {
        key: 'cert_weekly_tournament',
        title: `Class ${profile.classLevel} Weekly Tournament Contender`,
        category: 'tournament',
        scoreDetail: 'Completed a Live Quiz Battle or reached 100+ Weekly XP',
        unlocked:
          claims.some((c) => c.claimKey.startsWith('quiz_battle_')) ||
          (profile.weeklyXp || 0) >= 100,
      },
    ];
    return list;
  }, [claims, profile.level, profile.xp, profile.classLevel, profile.weeklyXp, completedStageIds.length, exams]);

  const handleIssueCertificate = async (milestone: (typeof eligibleCertificateMilestones)[number]) => {
    setIssuingKey(milestone.key);
    setFeedbackBanner(null);
    try {
      const res = await fetch('/api/certificates/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: profile.uid,
          studentName: profile.displayName,
          board: profile.board,
          classLevel: profile.classLevel,
          achievementTitle: milestone.title,
          category: milestone.category,
          scoreDetail: milestone.scoreDetail,
        }),
      });
      const data = (await res.json()) as {
        certificate?: CertificateRecord;
        alreadyIssued?: boolean;
        error?: string;
      };
      if (!res.ok || !data.certificate) throw new Error(data.error || 'Could not issue certificate.');
      await onCertificateIssued(data.certificate);
      playVictorySound();
      setFeedbackBanner({
        kind: 'success',
        text: data.alreadyIssued
          ? `Certificate ${data.certificate.certificateCode} is already in your vault.`
          : `Issued verifiable Certificate ${data.certificate.certificateCode}!`,
      });
    } catch (err) {
      setFeedbackBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to issue certificate.',
      });
    } finally {
      setIssuingKey(null);
    }
  };

  const handleVerifyCertificateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = verifyCodeInput.trim().toUpperCase();
    if (!cleaned) return;
    setVerifyResult(null);
    try {
      const res = await fetch(`/api/certificates/verify/${encodeURIComponent(cleaned)}`);
      const data = (await res.json()) as {
        valid: boolean;
        certificate?: CertificateRecord;
        error?: string;
      };
      if (!res.ok || !data.valid || !data.certificate) {
        setVerifyResult({
          valid: false,
          message: data.error || 'Certificate code could not be verified.',
        });
      } else {
        setVerifyResult({
          valid: true,
          message: `Authentic Certificate verified for ${data.certificate.studentName} (${data.certificate.board} Class ${data.certificate.classLevel})`,
          cert: data.certificate,
        });
      }
    } catch {
      setVerifyResult({ valid: false, message: 'Network error while verifying Certificate ID.' });
    }
  };

  // ------------------ TAB NAVIGATION ------------------
  const TABS: Array<{ id: RewardsTabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'missions', label: 'Daily Missions', icon: Target },
    { id: 'adventure', label: 'Learning Adventure', icon: Compass },
    { id: 'battles', label: 'Live Quiz Battles', icon: Swords },
    { id: 'squads', label: 'Squads', icon: Users },
    { id: 'avatar', label: 'Avatar Studio', icon: Sparkles },
    { id: 'shop', label: 'Reward Shop', icon: ShoppingBag },
    { id: 'certificates', label: 'Certificates', icon: FileCheck2 },
  ];

  const xpIntoLevel = profile.xp % 100;
  const activeProfileTheme = getProfileThemeMeta(profile.profileTheme);
  const classTournamentContenders = useMemo(
    () =>
      [...leaderboard]
        .filter((p) => p.classLevel === profile.classLevel)
        .sort((a, b) => (b.weeklyXp || 0) - (a.weeklyXp || 0))
        .slice(0, 3),
    [leaderboard, profile.classLevel]
  );

  return (
    <div className="space-y-6">
      {/* Top Status Strip */}
      <section
        className={`ss-glass-panel rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5 ${
          activeProfileTheme ? activeProfileTheme.panelClasses : ''
        }`}
      >
        <div className="flex items-center gap-4 min-w-0">
          <UserAvatar
            name={profile.nickname || profile.displayName}
            avatarDataUrl={profile.avatarDataUrl}
            avatarConfig={profile.avatarConfig}
            hue={profile.themePreferences?.accent}
            size="lg"
          />
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <span>Lv.{profile.level} Scholar</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{profile.xp} Total XP</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{profile.streakDays}d Streak</span>
              {activeProfileTheme && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className={activeProfileTheme.accentLabelClass}>{activeProfileTheme.label}</span>
                </>
              )}
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white truncate">
              Rewards, Quests &amp; Learning Adventure
            </h1>
            <div className="w-full max-w-xs space-y-1">
              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full ss-beam transition-all duration-300"
                  style={{ width: `${Math.max(8, xpIntoLevel)}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {xpIntoLevel}/100 XP toward Level {profile.level + 1} · 100% Free Forever ($0)
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-2.5 flex items-center gap-2.5">
            <Coins className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <div className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                Sphere Coins (Non-Cash)
              </div>
              <div className="text-lg font-extrabold tabular-nums text-amber-600 dark:text-amber-400 leading-tight">
                {coinsBalance}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('achievements')}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer whitespace-nowrap"
          >
            <Award className="w-4 h-4 text-indigo-500" />
            View All Badges ({GAMING_BADGES.length})
          </button>
        </div>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                playClickSound();
                setActiveTab(id);
                setFeedbackBanner(null);
              }}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
                active
                  ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {feedbackBanner && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs font-semibold flex items-center justify-between gap-2 ${
            feedbackBanner.kind === 'success'
              ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
              : 'border-rose-500/40 bg-rose-500/12 text-rose-700 dark:text-rose-300'
          }`}
        >
          <span>{feedbackBanner.text}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: DAILY MISSIONS */}
      {activeTab === 'missions' && (
        <section className="space-y-6">
          <DailySpinWheel
            dateKey={todayKey}
            claims={claims}
            onClaimReward={onClaimReward}
            onRewardClaimedMessage={(msg) => setFeedbackBanner({ kind: 'success', text: msg })}
          />

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Today’s Study Missions ({todayKey})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Resets automatically at midnight local time while preserving all earned XP, coins &amp; historical badges.
                </p>
              </div>
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {dailyMissions.filter((m) => m.claimed).length} / {dailyMissions.length} Claimed Today
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dailyMissions.map((m) => {
              const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
              return (
                <div
                  key={m.id}
                  className="ss-glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {m.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                          {m.description}
                        </p>
                      </div>
                      <div className="text-right shrink-0 text-xs font-bold tabular-nums">
                        <div className="text-indigo-600 dark:text-indigo-400">+{m.xpReward} XP</div>
                        <div className="text-amber-600 dark:text-amber-400">+{m.coinReward} Coins</div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        <span>Progress</span>
                        <span>
                          {m.progress} / {m.target}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            m.claimed || m.completed ? 'bg-emerald-500' : 'ss-beam'
                          }`}
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    {m.claimed ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        Reward Claimed Today
                      </span>
                    ) : m.completed ? (
                      <button
                        type="button"
                        disabled={claimingMissionId === m.id}
                        onClick={() => void handleClaimMission(m)}
                        className="w-full min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2 cursor-pointer transition-colors disabled:opacity-60 whitespace-nowrap"
                      >
                        {claimingMissionId === m.id ? 'Claiming...' : `Claim +${m.xpReward} XP & +${m.coinReward} Coins`}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (m.actionSection === 'rewards') {
                            setActiveTab('adventure');
                          } else {
                            onNavigate(m.actionSection);
                          }
                        }}
                        className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-indigo-500 text-xs font-semibold text-slate-800 dark:text-slate-200 px-4 py-2 cursor-pointer whitespace-nowrap"
                      >
                        <span>Go Complete Mission</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: LEARNING ADVENTURE */}
      {activeTab === 'adventure' && (
        <section className="space-y-5">
          {/* World Selector Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {ADVENTURE_WORLDS.map((world) => {
              const clearedInWorld = world.stages.filter((s) => completedStageIds.includes(s.id)).length;
              const selected = world.id === selectedWorld.id;
              return (
                <button
                  key={world.id}
                  type="button"
                  onClick={() => {
                    setSelectedWorldId(world.id);
                    setActiveStage(null);
                  }}
                  className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-indigo-500 bg-indigo-500/10 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 hover:border-indigo-400'
                  }`}
                >
                  <div className={`h-1.5 w-12 rounded-full bg-gradient-to-r ${world.accentGradient} mb-2.5`} />
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {world.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {clearedInWorld}/{world.stages.length} Stages Cleared
                  </div>
                </button>
              );
            })}
          </div>

          {/* World Stages Path or Active Stage Player */}
          {!activeStage ? (
            <div className="ss-glass-panel rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {selectedWorld.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {selectedWorld.tagline}
                  </p>
                </div>
                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Subject: {selectedWorld.subject}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {selectedWorld.stages.map((stage, idx) => {
                  const unlocked = isStageUnlocked(selectedWorld, idx);
                  const completed = completedStageIds.includes(stage.id);
                  const stars = starsByStage[stage.id] || (completed ? 3 : 0);
                  const isBossStage = Boolean(stage.bossName);
                  return (
                    <div
                      key={stage.id}
                      className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-transform duration-200 hover:-translate-y-0.5 ${
                        completed
                          ? 'border-emerald-500/45 bg-emerald-500/5'
                          : isBossStage && unlocked
                            ? 'border-rose-500/45 bg-gradient-to-br from-rose-500/10 via-white to-amber-500/5 dark:from-rose-950/40 dark:via-slate-900/90 dark:to-amber-950/20'
                            : unlocked
                              ? 'border-indigo-500/40 bg-white dark:bg-slate-900/80'
                              : 'border-slate-200 dark:border-slate-800 opacity-65'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className={`font-bold flex items-center gap-1 ${isBossStage ? 'text-rose-600 dark:text-rose-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                            {isBossStage && <Swords className="w-3.5 h-3.5" />}
                            Stage {stage.stageNumber}{isBossStage ? ' · World Boss' : ''}
                          </span>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3].map((n) => (
                              <Star
                                key={n}
                                className={`w-3.5 h-3.5 ${
                                  n <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {stage.title}
                        </h3>
                        {isBossStage && (
                          <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-300">
                            Boss: {stage.bossName}
                          </div>
                        )}
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {stage.conceptFocus}
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        <div className="text-[11px] font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                          Reward: +{stage.xpReward} XP · +{stage.coinReward} Coins
                        </div>
                        {unlocked ? (
                          <button
                            type="button"
                            onClick={() => handleStartStage(stage)}
                            className={`w-full min-h-[40px] rounded-xl text-xs font-semibold px-3 py-2 inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                              completed
                                ? 'border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10'
                                : isBossStage
                                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                                  : 'ss-btn-primary'
                            }`}
                          >
                            {isBossStage ? <Swords className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                            {completed
                              ? isBossStage
                                ? 'Rematch World Boss'
                                : 'Replay Stage Lesson'
                              : isBossStage
                                ? 'Battle World Boss'
                                : 'Start Stage & Quiz'}
                          </button>
                        ) : (
                          <div className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 flex items-center justify-center gap-1.5">
                            <Lock className="w-3.5 h-3.5" />
                            Complete Stage {stage.stageNumber - 1} First
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="ss-glass-panel rounded-2xl p-6 space-y-6 ss-pop">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {selectedWorld.title} · Stage {activeStage.stageNumber}
                    {activeStage.bossName ? ` · Boss: ${activeStage.bossName}` : ''}
                  </span>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {activeStage.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveStage(null)}
                  className="min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  Back to World Map
                </button>
              </div>

              {activeStage.bossName && (() => {
                const answeredRight = stageSubmitted
                  ? activeStage.questions.filter(
                      (q) => (stageAnswers[q.id] || '').trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()
                    ).length
                  : 0;
                const bossRemainingPct = stageSubmitted
                  ? Math.max(0, Math.round(((activeStage.questions.length - answeredRight) / activeStage.questions.length) * 100))
                  : 100;
                const bossDefeated = stageSubmitted && answeredRight >= Math.ceil(activeStage.questions.length * 0.66);
                return (
                  <div className="rounded-2xl border border-rose-500/35 bg-[#090F24] text-white p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <BossSpriteAvatar
                        emblemType={getWorldBossEmblem(selectedWorld.id)}
                        size={64}
                        enraged={!bossDefeated}
                        hitReact={bossDefeated}
                        idleAnimate={!stageSubmitted}
                      />
                      <div>
                        <div className="text-xs font-bold text-rose-300 uppercase tracking-wider">
                          {activeStage.bossSubtitle || 'Final World Boss'}
                        </div>
                        <div className="font-display text-lg font-bold text-white">
                          {activeStage.bossName}
                        </div>
                        <div className="text-xs text-slate-300">
                          {bossDefeated
                            ? 'Victory! Boss barrier shattered!'
                            : 'Answer 2/3+ Boss Questions accurately to conquer this world.'}
                        </div>
                      </div>
                    </div>
                    <div className="w-full sm:w-48 space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold tabular-nums">
                        <span className="text-rose-300">Boss HP</span>
                        <span>{bossDefeated ? '0%' : `${bossRemainingPct}%`}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${bossDefeated ? 'bg-emerald-500' : 'bg-rose-500'}`}
                          style={{ width: `${bossDefeated ? 0 : bossRemainingPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Concept Lesson Box */}
              <div className="rounded-2xl border border-indigo-500/25 bg-indigo-500/5 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                  <BookOpen className="w-4 h-4" />
                  Concept Briefing: {activeStage.conceptFocus}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeStage.lessonSummary}
                </p>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-5">
                  {activeStage.keyTakeaways.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>

              {/* Stage Verification Quiz */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {activeStage.bossName ? 'World Boss Battle Questions' : 'Stage Challenge Quiz'} (Score {Math.ceil(activeStage.questions.length * 0.66)}/{activeStage.questions.length}+ to Clear)
                </h3>
                {activeStage.questions.map((q, qIdx) => {
                  const chosen = stageAnswers[q.id];
                  const isCorrect = (chosen || '').trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4 space-y-3 ${
                        stageSubmitted ? (isCorrect ? 'ss-pop' : 'ss-shake') : ''
                      }`}
                    >
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        Q{qIdx + 1}. {q.prompt}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt) => {
                          const selected = chosen === opt;
                          let styleCls =
                            'border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-slate-700 dark:text-slate-200';
                          if (stageSubmitted) {
                            if (opt === q.correctAnswer) {
                              styleCls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold';
                            } else if (selected && opt !== q.correctAnswer) {
                              styleCls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
                            }
                          } else if (selected) {
                            styleCls = 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 font-semibold';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={stageSubmitted}
                              onClick={() => setStageAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                              className={`min-h-[40px] rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${styleCls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {stageSubmitted && (
                        <p className={`text-xs ${isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-300'}`}>
                          {isCorrect ? 'Correct! ' : 'Explanation: '}
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3">
                {stageSubmitted ? (
                  <button
                    type="button"
                    onClick={() => setActiveStage(null)}
                    className="min-h-[42px] rounded-xl ss-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer"
                  >
                    Return to {selectedWorld.title}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={
                      submittingStage ||
                      Object.keys(stageAnswers).length < activeStage.questions.length
                    }
                    onClick={() => void handleSubmitStageQuiz()}
                    className="min-h-[42px] rounded-xl ss-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {submittingStage ? 'Validating Stage...' : 'Submit Stage Quiz'}
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: LIVE QUIZ BATTLES */}
      {activeTab === 'battles' && (
        <section className="space-y-5">
          {!activeBattle ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Host Battle */}
              <div className="lg:col-span-6 ss-glass-panel rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <Swords className="w-4 h-4 text-indigo-500" />
                  Host Real-Time Friend Quiz Battle
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Invite a classmate or compete head-to-head with live question countdown timers and blind-submit scoring.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-500 mb-1">Subject Deck</label>
                    <select
                      value={battleSubject}
                      onChange={(e) => setBattleSubject(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
                    >
                      <option value="Mathematics">Mathematics</option>
                      <option value="Science">Science</option>
                      <option value="English">English</option>
                      <option value="Social Science">Social Science</option>
                      <option value="Geography">Geography</option>
                      <option value="Reasoning">Reasoning &amp; Logic</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Seconds / Question</label>
                    <select
                      value={battleDurationSec}
                      onChange={(e) => setBattleDurationSec(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
                    >
                      <option value={15}>15 seconds (Blitz)</option>
                      <option value={20}>20 seconds (Standard)</option>
                      <option value={30}>30 seconds (Deep Solve)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Notify &amp; Challenge Classmate (Optional)
                  </label>
                  <select
                    value={inviteFriendUid}
                    onChange={(e) => setInviteFriendUid(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                  >
                    <option value="">Open Room (Anyone in Class {profile.classLevel})</option>
                    {peersForInvite.map((p) => (
                      <option key={p.uid} value={p.uid}>
                        {p.nickname || p.displayName} (Class {p.classLevel}{p.section || 'A'})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  disabled={battleBusy}
                  onClick={() => void handleCreateBattle()}
                  className="w-full min-h-[42px] rounded-xl ss-btn-primary text-xs font-semibold px-4 py-2 cursor-pointer disabled:opacity-60"
                >
                  {battleBusy ? 'Creating Arena...' : 'Create Quiz Battle Room'}
                </button>
              </div>

              {/* Join Room by Code + Open Rooms */}
              <div className="lg:col-span-6 ss-glass-panel rounded-2xl p-5 space-y-4">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Join Room Code or Open Class Battles
                </h2>

                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={8}
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                    placeholder="Enter 6-char room code (e.g. A3F91C)"
                    className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono uppercase"
                  />
                  <button
                    type="button"
                    disabled={battleBusy || !joinCodeInput.trim()}
                    onClick={() => void handleJoinBattle({ roomCode: joinCodeInput.trim() })}
                    className="min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    Join Room
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Waiting Rooms in Class {profile.classLevel} ({battlesList.length})
                  </div>
                  {battlesList.length === 0 ? (
                    <p className="text-xs text-slate-500 py-3">
                      No open quiz battles waiting right now. Create a room on the left and share the code!
                    </p>
                  ) : (
                    battlesList.map((room) => (
                      <div
                        key={room.battleId}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">
                            {room.subject} · Code <span className="font-mono">{room.roomCode}</span>
                          </div>
                          <div className="text-slate-500 dark:text-slate-400">
                            Host: {room.hostName} · {room.players.length}/6 players
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleJoinBattle({ battleId: room.battleId })}
                          className="rounded-lg bg-indigo-600 text-white px-3 py-1.5 font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Enter
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Weekly Class Championship Tournament Strip */}
              <div className="lg:col-span-12 ss-glass-panel rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-300">
                    <Trophy className="w-4 h-4 shrink-0" />
                    <span>Class {profile.classLevel} Weekly Championship Tournament</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Top weekly duelists unlock the Tournament Contender Certificate in Certificate Centre. Current podium:
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                    {classTournamentContenders.length === 0 ? (
                      <span className="text-slate-500">Be the first in Class {profile.classLevel} to score weekly tournament points!</span>
                    ) : (
                      classTournamentContenders.map((c, idx) => (
                        <div key={c.uid} className="inline-flex items-center gap-2 text-slate-800 dark:text-slate-100">
                          <span className="font-bold tabular-nums text-amber-600 dark:text-amber-400">#{idx + 1}</span>
                          <UserAvatar
                            name={c.nickname || c.displayName}
                            avatarDataUrl={c.avatarDataUrl}
                            avatarConfig={c.avatarConfig}
                            size="xs"
                          />
                          <span className="font-semibold">{c.nickname || c.displayName}</span>
                          <span className="text-slate-500 tabular-nums">({c.weeklyXp || 0} wk XP)</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={battleBusy}
                    onClick={() => {
                      setBattleSubject('Reasoning');
                      setInviteFriendUid('');
                      void (async () => {
                        setBattleBusy(true);
                        setFeedbackBanner(null);
                        try {
                          const res = await fetch('/api/battles/create', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              hostUid: profile.uid,
                              hostName: profile.nickname || profile.displayName,
                              avatarDataUrl: profile.avatarDataUrl,
                              avatarConfig: profile.avatarConfig,
                              subject: 'Reasoning',
                              classLevel: profile.classLevel,
                              questionDurationSec: 20,
                            }),
                          });
                          const data = (await res.json()) as { battle?: QuizBattleRoom; error?: string };
                          if (!res.ok || !data.battle) throw new Error(data.error || 'Could not launch tournament duel.');
                          setActiveBattle(data.battle);
                          setSelectedChoice('');
                          void loadBattlesList();
                        } catch (err) {
                          setFeedbackBanner({
                            kind: 'error',
                            text: err instanceof Error ? err.message : 'Unable to start tournament duel.',
                          });
                        } finally {
                          setBattleBusy(false);
                        }
                      })();
                    }}
                    className="min-h-[40px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2 cursor-pointer whitespace-nowrap"
                  >
                    Start Reasoning Tournament Match
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('certificates')}
                    className="min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer whitespace-nowrap"
                  >
                    Tournament Certificates
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="ss-glass-panel rounded-2xl p-6 space-y-5">
              {/* Battle Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    Live Quiz Battle · {activeBattle.subject} · Room Code{' '}
                    <span className="font-mono font-bold">{activeBattle.roomCode}</span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {activeBattle.status === 'waiting'
                      ? 'Waiting Lobby — Ready Players'
                      : activeBattle.status === 'finished'
                        ? 'Final Battle Results'
                        : `Question ${activeBattle.currentQuestionIndex + 1} of ${activeBattle.totalQuestions}`}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  {activeBattle.status === 'active' && (
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/12 px-3 py-1.5 text-xs font-bold tabular-nums text-amber-600 dark:text-amber-300">
                      <Clock className="w-3.5 h-3.5" />
                      {countdownSec}s
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveBattle(null)}
                    className="rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    Leave Lobby View
                  </button>
                </div>
              </div>

              {/* Players Scoreboard */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[...activeBattle.players]
                  .sort((a, b) => b.score - a.score)
                  .map((p, idx) => (
                    <div
                      key={p.uid}
                      className={`rounded-xl border p-3 flex items-center justify-between gap-2 ${
                        p.uid === profile.uid
                          ? 'border-indigo-500 bg-indigo-500/10'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xs font-bold tabular-nums text-slate-400">#{idx + 1}</span>
                        <UserAvatar
                          name={p.displayName}
                          avatarDataUrl={p.avatarDataUrl}
                          avatarConfig={p.avatarConfig}
                          size="xs"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {p.displayName}
                          </div>
                          <div className="text-[11px] text-slate-500 tabular-nums">
                            {p.correctCount} correct · streak {p.streak}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-extrabold tabular-nums text-indigo-600 dark:text-indigo-400">
                          {p.score}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {p.answeredCurrent ? 'Submitted' : 'Thinking'}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Lobby Waiting State */}
              {activeBattle.status === 'waiting' && (
                <div className="rounded-2xl border border-dashed border-indigo-400/50 p-6 text-center space-y-3">
                  <p className="text-sm font-semibold text-slate-800 dark:text-white">
                    Share code <span className="font-mono text-indigo-600 dark:text-indigo-400">{activeBattle.roomCode}</span> with a classmate or launch solo practice duel right away.
                  </p>
                  {activeBattle.hostUid === profile.uid && (
                    <button
                      type="button"
                      disabled={battleBusy}
                      onClick={() => void handleBattleAction('start')}
                      className="min-h-[42px] rounded-xl ss-btn-primary px-6 py-2 text-xs font-bold cursor-pointer"
                    >
                      Launch Question 1 Now
                    </button>
                  )}
                </div>
              )}

              {/* Active Question */}
              {(activeBattle.status === 'active' || activeBattle.status === 'revealing') &&
                activeBattle.currentQuestion && (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/70 p-5 space-y-4">
                      <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        Topic: {activeBattle.currentQuestion.conceptTag}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {activeBattle.currentQuestion.prompt}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {activeBattle.currentQuestion.options.map((opt) => {
                          const myAlreadySubmitted = activeBattle.players.find(
                            (p) => p.uid === profile.uid
                          )?.answeredCurrent;
                          const isReveal = activeBattle.status === 'revealing';
                          let cls =
                            'border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-slate-800 dark:text-slate-100';
                          if (isReveal && activeBattle.lastReveal) {
                            if (opt === activeBattle.lastReveal.correctAnswer) {
                              cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold';
                            } else if (selectedChoice === opt) {
                              cls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
                            }
                          } else if (selectedChoice === opt) {
                            cls = 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 font-semibold';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={isReveal || myAlreadySubmitted || battleBusy}
                              onClick={() => {
                                setSelectedChoice(opt);
                                void handleBattleAction('answer', opt);
                              }}
                              className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {activeBattle.status === 'revealing' && activeBattle.lastReveal && (
                        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-slate-800 dark:text-slate-200 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <strong>Answer: {activeBattle.lastReveal.correctAnswer}</strong> —{' '}
                            {activeBattle.lastReveal.explanation}
                          </div>
                          {activeBattle.hostUid === profile.uid && (
                            <button
                              type="button"
                              disabled={battleBusy}
                              onClick={() => void handleBattleAction('next')}
                              className="rounded-lg ss-btn-primary px-4 py-1.5 font-semibold cursor-pointer whitespace-nowrap"
                            >
                              {activeBattle.currentQuestionIndex + 1 >= activeBattle.totalQuestions
                                ? 'Finish & View Podium'
                                : 'Next Question'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

              {/* Finished Podium */}
              {activeBattle.status === 'finished' && (
                <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-5 text-center space-y-3">
                  <Trophy className="w-8 h-8 text-amber-500 mx-auto" />
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    Quiz Battle Complete!
                  </h3>
                  {activeBattle.rewardClaimedBy?.includes(profile.uid) ? (
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      Battle XP &amp; Sphere Coins already claimed!
                    </p>
                  ) : (
                    <button
                      type="button"
                      disabled={battleBusy}
                      onClick={() => void handleBattleAction('claim_reward')}
                      className="min-h-[42px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-6 py-2 cursor-pointer"
                    >
                      Claim Battle XP &amp; Sphere Coins
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: SQUAD CHALLENGES */}
      {activeTab === 'squads' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Study Squads · Class {profile.classLevel}
            </h2>
            {squads.length === 0 ? (
              <div className="ss-glass-panel rounded-2xl p-6 text-xs text-slate-500">
                Loading classroom squads...
              </div>
            ) : (
              squads.map((sq, idx) => {
                const isMember = sq.members.some((m) => m.uid === profile.uid);
                const goalPct = Math.min(100, Math.round((sq.weeklyGoalProgress / sq.weeklyGoalTarget) * 100));
                return (
                  <div
                    key={sq.squadId}
                    className={`ss-glass-panel rounded-2xl p-5 space-y-4 ${
                      isMember ? 'border-indigo-500/50' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          <Shield className="w-4 h-4" />
                          <span>#{idx + 1} Squad Rank</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{sq.weeklyScore} Weekly Pts</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                          {sq.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{sq.motto}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {isMember ? (
                          <>
                            <button
                              type="button"
                              disabled={squadBusy}
                              onClick={() => void handleContributeSquad(sq)}
                              className="min-h-[36px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                            >
                              +25 Team Check-In
                            </button>
                            <button
                              type="button"
                              disabled={squadBusy}
                              onClick={() => void handleLeaveSquad(sq.squadId)}
                              className="min-h-[36px] rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                            >
                              Leave
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={squadBusy}
                            onClick={() => void handleJoinSquad(sq)}
                            className="min-h-[36px] rounded-xl ss-btn-primary px-4 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                          >
                            Join Squad
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Weekly Goal Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300">
                        <span>{sq.weeklyGoalTitle}</span>
                        <span className="tabular-nums font-semibold">
                          {sq.weeklyGoalProgress}/{sq.weeklyGoalTarget}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full ss-beam transition-all duration-300"
                          style={{ width: `${Math.max(4, goalPct)}%` }}
                        />
                      </div>
                    </div>

                    {/* Team Badges & Members */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                      <div className="flex flex-wrap gap-1.5">
                        {sq.teamBadges.map((b) => (
                          <span
                            key={b}
                            className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center -space-x-2">
                        {sq.members.slice(0, 5).map((m) => (
                          <UserAvatar
                            key={m.uid}
                            name={m.displayName}
                            avatarDataUrl={m.avatarDataUrl}
                            avatarConfig={m.avatarConfig}
                            size="xs"
                          />
                        ))}
                        <span className="pl-3 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {sq.members.length} members
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Create New Squad Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleCreateSquad}
              className="ss-glass-panel rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Plus className="w-4 h-4 text-indigo-500" />
                Create a Class {profile.classLevel} Study Squad
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Form a focused team with friends to tackle weekly study targets and climb the Squad Leaderboard.
              </p>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Squad Name</label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={squadNameDraft}
                  onChange={(e) => setSquadNameDraft(e.target.value)}
                  placeholder="e.g., Euler Eagles or Quantum Quants"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Team Motto</label>
                <input
                  type="text"
                  maxLength={80}
                  value={squadMottoDraft}
                  onChange={(e) => setSquadMottoDraft(e.target.value)}
                  placeholder="e.g., 95%+ mastery every exam"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={squadBusy || !squadNameDraft.trim()}
                className="w-full min-h-[42px] rounded-xl ss-btn-primary text-xs font-semibold px-4 py-2 cursor-pointer disabled:opacity-50"
              >
                {squadBusy ? 'Saving...' : mySquad ? 'Create & Switch Squad' : 'Create Study Squad'}
              </button>
            </form>
          </div>
        </section>
      )}

      {/* TAB 5: AVATAR STUDIO */}
      {activeTab === 'avatar' && (
        <AvatarCustomizerPanel
          currentConfig={profile.avatarConfig}
          unlockedItemIds={unlockedItemIds}
          displayName={profile.nickname || profile.displayName}
          onSave={onSaveAvatarConfig}
          onGoToShop={() => setActiveTab('shop')}
        />
      )}

      {/* TAB 6: SPHERE COIN REWARD SHOP */}
      {activeTab === 'shop' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {SHOP_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setShopFilter(f.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    shopFilter === f.id
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {profile.profileTheme && profile.profileTheme !== 'default' && onEquipProfileTheme && (
                <button
                  type="button"
                  onClick={() => void onEquipProfileTheme('default')}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white underline cursor-pointer"
                >
                  Reset Profile Theme
                </button>
              )}
              <div className="text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                Balance: {coinsBalance} Coins · Lifetime Earned: {lifetimeCoins}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredShopItems.map((item) => {
              const owned = unlockedItemIds.includes(item.id);
              const equipped = owned && isShopItemEquipped(item);
              const levelOk = !item.minLevel || profile.level >= item.minLevel;
              const affordable = coinsBalance >= item.price;
              return (
                <div
                  key={item.id}
                  className={`ss-glass-panel rounded-2xl p-4 flex flex-col justify-between gap-4 ${
                    equipped ? 'ring-1 ring-emerald-500/50' : ''
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span
                        className="uppercase tracking-wider"
                        style={{ color: item.previewColor }}
                      >
                        {item.rarity} · {item.category}
                      </span>
                      {item.minLevel && (
                        <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                          Lv.{item.minLevel}+
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
                    <span className="inline-flex items-center gap-1 text-sm font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
                      <Coins className="w-4 h-4" />
                      {item.price}
                    </span>
                    {equipped ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <Check className="w-4 h-4" />
                        Equipped
                      </span>
                    ) : owned ? (
                      <button
                        type="button"
                        disabled={equippingItemId === item.id}
                        onClick={() => void handleEquipShopItem(item)}
                        className="min-h-[34px] rounded-xl border border-emerald-500/45 bg-emerald-500/12 hover:bg-emerald-500/22 text-emerald-700 dark:text-emerald-300 px-3.5 py-1 text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        {equippingItemId === item.id ? 'Applying...' : 'Equip'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!levelOk || !affordable || buyingItemId === item.id}
                        onClick={() => void handleBuyShopItem(item.id)}
                        className="min-h-[36px] rounded-xl ss-btn-primary px-4 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-45 whitespace-nowrap"
                      >
                        {buyingItemId === item.id
                          ? 'Unlocking...'
                          : !levelOk
                            ? `Need Lv.${item.minLevel}`
                            : !affordable
                              ? 'Low Coins'
                              : 'Unlock Now'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Transaction Ledger */}
          <div className="ss-glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Sphere Coin Transaction Ledger (Immutable Non-Cash History)
            </h3>
            {transactions.length === 0 ? (
              <p className="text-xs text-slate-500">No transactions yet — complete a mission or lesson to earn coins!</p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs max-h-72 overflow-y-auto">
                {transactions.map((tx) => (
                  <div key={tx.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {tx.reason}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {new Date(tx.createdAtMs).toLocaleString()}
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <div
                        className={`font-bold ${
                          tx.kind === 'earn'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {tx.delta >= 0 ? `+${tx.delta}` : tx.delta} Coins
                      </div>
                      <div className="text-[11px] text-slate-500">Bal: {tx.balanceAfter}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 7: CERTIFICATE CENTRE */}
      {activeTab === 'certificates' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-5">
            {/* Eligible Milestones */}
            <div className="ss-glass-panel rounded-2xl p-5 space-y-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Claim Academic Achievement Certificates
              </h2>
              <div className="space-y-2.5">
                {eligibleCertificateMilestones.map((m) => {
                  const already = certificates.find(
                    (c) => c.achievementTitle === m.title && c.category === m.category
                  );
                  return (
                    <div
                      key={m.key}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {m.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {m.scoreDetail}
                        </div>
                      </div>
                      {already ? (
                        <button
                          type="button"
                          onClick={() => downloadCertificatePdf(already)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download PDF
                        </button>
                      ) : m.unlocked ? (
                        <button
                          type="button"
                          disabled={issuingKey === m.key}
                          onClick={() => void handleIssueCertificate(m)}
                          className="rounded-xl ss-btn-primary px-3.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          {issuingKey === m.key ? 'Issuing...' : 'Issue Certificate'}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                          <Lock className="w-3 h-3" />
                          In Progress
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Issued Certificates Vault */}
            <div className="ss-glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                My Verified Certificates ({certificates.length})
              </h3>
              {certificates.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Issue an unlocked milestone certificate above to get a unique Verification ID and printable PDF.
                </p>
              ) : (
                <div className="space-y-3">
                  {certificates.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-indigo-500/35 bg-indigo-500/5 p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                          {c.certificateCode}
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {c.achievementTitle}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          Issued {new Date(c.issuedAtMs).toLocaleDateString()} · Sig: {c.verificationHash}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => downloadCertificatePdf(c)}
                        className="inline-flex items-center gap-1.5 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download PDF
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Live Certificate Verification Tool */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleVerifyCertificateCode}
              className="ss-glass-panel rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Search className="w-4 h-4 text-indigo-500" />
                Verify Certificate Authenticity
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Teachers, parents, or classmates can enter any Study Sphere Certificate ID (e.g. SS-2026-XXXX-XXXX) to verify authenticity against the cryptographic registry.
              </p>
              <input
                type="text"
                required
                value={verifyCodeInput}
                onChange={(e) => setVerifyCodeInput(e.target.value.toUpperCase())}
                placeholder="SS-2026-XXXX-XXXX"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono uppercase"
              />
              <button
                type="submit"
                className="w-full min-h-[40px] rounded-xl ss-btn-primary text-xs font-semibold px-4 py-2 cursor-pointer"
              >
                Verify Certificate ID
              </button>

              {verifyResult && (
                <div
                  className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                    verifyResult.valid
                      ? 'border-emerald-500/45 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                      : 'border-rose-500/45 bg-rose-500/12 text-rose-700 dark:text-rose-200'
                  }`}
                >
                  <div className="font-bold flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4" />
                    {verifyResult.valid ? 'VERIFIED AUTHENTIC CREDENTIAL' : 'VERIFICATION FAILED'}
                  </div>
                  <p>{verifyResult.message}</p>
                  {verifyResult.cert && (
                    <p className="font-semibold">
                      Distinction: {verifyResult.cert.achievementTitle}
                    </p>
                  )}
                </div>
              )}
            </form>
          </div>
        </section>
      )}
    </div>
  );
};
