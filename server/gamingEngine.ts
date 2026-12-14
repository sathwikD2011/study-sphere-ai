import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Express, Request, Response } from 'express';
import {
  ADVENTURE_WORLDS,
  GAMING_BADGES,
  MULTIPLAYER_BATTLE_DECKS,
  SHOP_CATALOG,
} from '../src/data/gamingRewards.ts';
import type {
  AvatarConfig,
  CertificateRecord,
  CoinTransaction,
  QuizBattleQuestion,
  QuizBattleRoom,
  StudySquad,
} from '../src/types/studySphere.ts';

const SIGNING_SECRET =
  process.env.REWARD_SIGNING_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), '.data');
const LEDGER_FILE = path.join(DATA_DIR, 'gaming-ledger.json');

interface UserLedgerState {
  uid: string;
  coins: number;
  lifetimeCoinsEarned: number;
  xp: number;
  level: number;
  claimedKeys: string[];
  unlockedItemIds: string[];
  transactions: CoinTransaction[];
  completedStageIds: string[];
  certificateIds: string[];
  squadId?: string;
}

interface PersistedGamingStore {
  users: Record<string, UserLedgerState>;
  squads: Record<string, StudySquad>;
  certificates: Record<string, CertificateRecord>;
}

const SHOP_PRICE_MAP = new Map(SHOP_CATALOG.map((item) => [item.id, item]));
const BADGE_MAP = new Map(GAMING_BADGES.map((b) => [b.id, b]));
const STAGE_MAP = new Map(
  ADVENTURE_WORLDS.flatMap((w) => w.stages.map((s) => [s.id, s]))
);

const ACTIVITY_LIMITS: Record<string, { maxXp: number; defaultXp: number; defaultCoins: number }> = {
  daily_exam: { maxXp: 100, defaultXp: 10, defaultCoins: 10 },
  score_80: { maxXp: 100, defaultXp: 20, defaultCoins: 15 },
  score_90: { maxXp: 100, defaultXp: 30, defaultCoins: 25 },
  improvement: { maxXp: 100, defaultXp: 15, defaultCoins: 15 },
  revision: { maxXp: 100, defaultXp: 10, defaultCoins: 10 },
  chapter_complete: { maxXp: 100, defaultXp: 30, defaultCoins: 20 },
  challenge: { maxXp: 100, defaultXp: 25, defaultCoins: 20 },
  daily_mission: { maxXp: 100, defaultXp: 25, defaultCoins: 20 },
  adventure_stage: { maxXp: 100, defaultXp: 35, defaultCoins: 30 },
  quiz_battle: { maxXp: 100, defaultXp: 30, defaultCoins: 25 },
  squad_challenge: { maxXp: 100, defaultXp: 25, defaultCoins: 20 },
  level_bonus: { maxXp: 0, defaultXp: 0, defaultCoins: 25 },
};

function cleanText(raw: unknown, maxLen = 120): string {
  return typeof raw === 'string' ? raw.trim().slice(0, maxLen) : '';
}

function makeHmac(payload: string): string {
  return crypto.createHmac('sha256', SIGNING_SECRET).update(payload).digest('hex').slice(0, 32);
}

function ensureDefaultSquads(store: PersistedGamingStore): void {
  if (Object.keys(store.squads).length > 0) return;
  const now = Date.now();
  const s1: StudySquad = {
    squadId: 'squad_newton_novas',
    name: 'Newton Novas',
    motto: 'Understand first, score full.',
    badgeIcon: 'atom',
    schoolId: 'demo_school',
    board: 'CBSE',
    classLevel: '10',
    section: 'A',
    leaderUid: 'demo-peer-1',
    leaderName: 'OrbitAce',
    weeklyScore: 420,
    totalScore: 1680,
    challengesCompleted: 14,
    teamBadges: ['Squad Initiators', 'Weekly Century'],
    members: [
      { uid: 'demo-peer-1', displayName: 'OrbitAce', xpContributed: 190, missionsDone: 6, joinedAtMs: now - 86400_000 * 4 },
      { uid: 'demo-peer-3', displayName: 'PrismMind', xpContributed: 155, missionsDone: 5, joinedAtMs: now - 86400_000 * 3 },
      { uid: 'demo-student-uid', displayName: 'Scholar Explorer', xpContributed: 75, missionsDone: 3, joinedAtMs: now - 86400_000 * 2 },
    ],
    weeklyGoalTitle: 'Reach 600 Combined Study Points this week',
    weeklyGoalTarget: 600,
    weeklyGoalProgress: 420,
    createdAtMs: now - 86400_000 * 6,
  };
  const s2: StudySquad = {
    squadId: 'squad_ramanujan_rays',
    name: 'Ramanujan Rays',
    motto: 'Precision in every theorem.',
    badgeIcon: 'compass',
    schoolId: 'demo_school',
    board: 'CBSE',
    classLevel: '10',
    section: 'B',
    leaderUid: 'demo-peer-2',
    leaderName: 'VectorVani',
    weeklyScore: 365,
    totalScore: 1490,
    challengesCompleted: 11,
    teamBadges: ['Squad Initiators', 'Weekly Century'],
    members: [
      { uid: 'demo-peer-2', displayName: 'VectorVani', xpContributed: 210, missionsDone: 7, joinedAtMs: now - 86400_000 * 5 },
      { uid: 'demo-peer-4', displayName: 'QuantumKiran', xpContributed: 155, missionsDone: 4, joinedAtMs: now - 86400_000 * 3 },
    ],
    weeklyGoalTitle: 'Reach 500 Combined Study Points this week',
    weeklyGoalTarget: 500,
    weeklyGoalProgress: 365,
    createdAtMs: now - 86400_000 * 5,
  };
  store.squads[s1.squadId] = s1;
  store.squads[s2.squadId] = s2;
}

function loadStore(): PersistedGamingStore {
  try {
    if (fs.existsSync(LEDGER_FILE)) {
      const raw = fs.readFileSync(LEDGER_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedGamingStore>;
      const store: PersistedGamingStore = {
        users: parsed.users || {},
        squads: parsed.squads || {},
        certificates: parsed.certificates || {},
      };
      ensureDefaultSquads(store);
      return store;
    }
  } catch {
    // Re-create clean store if corrupted
  }
  const fresh: PersistedGamingStore = { users: {}, squads: {}, certificates: {} };
  ensureDefaultSquads(fresh);
  return fresh;
}

let storeCache: PersistedGamingStore = loadStore();

function saveStore(): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmpFile = `${LEDGER_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(storeCache, null, 2), 'utf8');
    fs.renameSync(tmpFile, LEDGER_FILE);
  } catch {
    // Best-effort persistence on disk
  }
}

function getOrCreateUser(uid: string, seedXp = 0): UserLedgerState {
  const cleanUid = cleanText(uid, 128);
  const existing = storeCache.users[cleanUid];
  if (existing) {
    return existing;
  }
  const safeSeedXp = Math.max(0, Math.min(50_000, Math.floor(seedXp || 0)));
  const isDemo = cleanUid.startsWith('demo-');
  const starterCoins = isDemo ? 160 : safeSeedXp > 0 ? Math.min(200, Math.floor(safeSeedXp / 3)) : 50;
  const now = Date.now();
  const initialTx: CoinTransaction[] = [
    {
      id: `tx_welcome_${now}`,
      uid: cleanUid,
      delta: starterCoins,
      balanceAfter: starterCoins,
      reason: isDemo ? 'Demo Classroom Starter Coin Balance' : 'Study Sphere Welcome Scholar Bonus',
      kind: 'earn',
      claimKey: `welcome_${cleanUid}`,
      createdAtMs: now - 3600_000,
    },
  ];
  const created: UserLedgerState = {
    uid: cleanUid,
    coins: starterCoins,
    lifetimeCoinsEarned: starterCoins,
    xp: safeSeedXp,
    level: Math.floor(safeSeedXp / 100) + 1,
    claimedKeys: [`welcome_${cleanUid}`],
    unlockedItemIds: isDemo ? ['acc_headphones', 'bg_nebula_glow'] : [],
    transactions: initialTx,
    completedStageIds: isDemo ? ['maths_stage_1'] : [],
    certificateIds: [],
    squadId: isDemo ? 'squad_newton_novas' : undefined,
  };
  storeCache.users[cleanUid] = created;
  saveStore();
  return created;
}

// =========================================================================
// LIVE QUIZ BATTLES (In-memory SSE rooms with blind answer collection)
// =========================================================================
interface InternalBattleState {
  room: QuizBattleRoom;
  questions: QuizBattleQuestion[];
  answersByQuestion: Record<number, Record<string, { choice: string; answeredAtMs: number }>>;
}

const battleRooms = new Map<string, InternalBattleState>();
const battleStreams = new Map<string, Set<Response>>();

function pickQuestionsForSubject(subject: string): QuizBattleQuestion[] {
  const key = Object.keys(MULTIPLAYER_BATTLE_DECKS).find(
    (k) => k.toLowerCase() === subject.toLowerCase() || subject.toLowerCase().includes(k.toLowerCase())
  );
  return (key ? MULTIPLAYER_BATTLE_DECKS[key] : MULTIPLAYER_BATTLE_DECKS.Mathematics).slice(0, 5);
}

function advanceBattleTimers(state: InternalBattleState): boolean {
  const now = Date.now();
  const r = state.room;
  r.serverNowMs = now;
  if (r.status === 'active' && r.questionEndsAtMs !== null) {
    const qIdx = r.currentQuestionIndex;
    const answers = state.answersByQuestion[qIdx] || {};
    const allAnswered = r.players.length > 0 && r.players.every((p) => Boolean(answers[p.uid]));
    if (allAnswered || now >= r.questionEndsAtMs) {
      const q = state.questions[qIdx];
      const revealMap: Record<string, { choice: string; isCorrect: boolean; pointsEarned: number }> = {};
      for (const p of r.players) {
        const sub = answers[p.uid];
        const isCorrect = Boolean(sub && q && sub.choice === q.correctAnswer);
        let pts = 0;
        if (isCorrect) {
          const secsLeft = Math.max(0, Math.ceil(((r.questionEndsAtMs || now) - sub.answeredAtMs) / 1000));
          pts = 100 + Math.min(50, secsLeft * 2);
          p.score += pts;
          p.correctCount += 1;
          p.streak += 1;
        } else {
          p.streak = 0;
        }
        p.lastAnswerCorrect = isCorrect;
        revealMap[p.uid] = {
          choice: sub?.choice || '(Timed out)',
          isCorrect,
          pointsEarned: pts,
        };
      }
      r.lastReveal = {
        correctAnswer: q?.correctAnswer || '',
        explanation: q?.explanation || '',
        playerAnswers: revealMap,
      };
      r.status = 'revealing';
      r.questionEndsAtMs = null;
      return true;
    }
  }
  return false;
}

function serializeBattleForClient(state: InternalBattleState): QuizBattleRoom {
  advanceBattleTimers(state);
  const r = state.room;
  const q = state.questions[r.currentQuestionIndex] || null;
  const safeQuestion: QuizBattleQuestion | null = q
    ? {
        id: q.id,
        prompt: q.prompt,
        options: q.options,
        conceptTag: q.conceptTag,
        ...(r.status === 'revealing' || r.status === 'finished'
          ? { correctAnswer: q.correctAnswer, explanation: q.explanation }
          : {}),
      }
    : null;
  return {
    ...r,
    serverNowMs: Date.now(),
    currentQuestion: safeQuestion,
  };
}

function broadcastBattle(battleId: string): void {
  const state = battleRooms.get(battleId);
  const clients = battleStreams.get(battleId);
  if (!state || !clients || clients.size === 0) return;
  const payload = `data: ${JSON.stringify(serializeBattleForClient(state))}\n\n`;
  for (const res of clients) {
    try {
      res.write(payload);
    } catch {
      clients.delete(res);
    }
  }
}

export function registerGamingAndRewardsRoutes(app: Express): void {
  // 1. Rewards Ledger & Transaction History
  app.get('/api/rewards/ledger', (req: Request, res: Response) => {
    const uid = cleanText(req.query.uid, 128);
    if (!uid) {
      res.status(400).json({ error: 'Student uid is required.' });
      return;
    }
    const seedXp = Number(req.query.seedXp || 0);
    const user = getOrCreateUser(uid, seedXp);
    if (Number.isFinite(seedXp) && seedXp > user.xp && seedXp <= 50_000) {
      user.xp = Math.floor(seedXp);
      user.level = Math.floor(user.xp / 100) + 1;
      saveStore();
    }
    const userCerts = user.certificateIds
      .map((id) => Object.values(storeCache.certificates).find((c) => c.id === id))
      .filter(Boolean);
    res.json({
      uid: user.uid,
      coins: user.coins,
      lifetimeCoinsEarned: user.lifetimeCoinsEarned,
      xp: user.xp,
      level: user.level,
      claimedKeys: user.claimedKeys,
      unlockedItemIds: user.unlockedItemIds,
      transactions: user.transactions.slice(0, 60),
      completedStageIds: user.completedStageIds,
      certificates: userCerts,
      squadId: user.squadId || null,
    });
  });

  // 2. Idempotent Server-Validated XP & Coin Claim
  app.post('/api/rewards/claim', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const uid = cleanText(body.uid, 128);
    const claimKey = cleanText(body.claimKey, 160);
    const activityType = cleanText(body.activityType, 40) || 'challenge';
    const badgeId = cleanText(body.badgeId, 60);
    const stageId = cleanText(body.stageId, 60);
    const reason = cleanText(body.reason, 160);
    const seedXp = Number(body.currentXp || 0);

    if (!uid || !claimKey) {
      res.status(400).json({ error: 'uid and claimKey are required.' });
      return;
    }

    const user = getOrCreateUser(uid, seedXp);
    if (Number.isFinite(seedXp) && seedXp > user.xp && seedXp <= 50_000) {
      // Preserve higher existing profile XP safely when syncing accounts
      user.xp = Math.floor(seedXp);
      user.level = Math.floor(user.xp / 100) + 1;
    }

    if (user.claimedKeys.includes(claimKey)) {
      res.json({
        awarded: false,
        duplicate: true,
        xpDelta: 0,
        coinsAwarded: 0,
        newCoinsBalance: user.coins,
        newXp: user.xp,
        previousLevel: user.level,
        newLevel: user.level,
        leveledUp: false,
        levelUpBonusCoins: 0,
        unlockedItemIds: user.unlockedItemIds,
      });
      return;
    }

    const rule = ACTIVITY_LIMITS[activityType] || ACTIVITY_LIMITS.challenge;
    const requestedXp = Number(body.xpRequested);
    const xpDelta = Number.isFinite(requestedXp) && requestedXp >= 0
      ? Math.min(rule.maxXp, Math.floor(requestedXp))
      : rule.defaultXp;

    let coinsAwarded = rule.defaultCoins;
    if (stageId && STAGE_MAP.has(stageId)) {
      const stage = STAGE_MAP.get(stageId)!;
      coinsAwarded = stage.coinReward;
      if (!user.completedStageIds.includes(stageId)) {
        user.completedStageIds.push(stageId);
      }
    } else if (badgeId && BADGE_MAP.has(badgeId)) {
      coinsAwarded = BADGE_MAP.get(badgeId)!.coinBonus;
    } else if (Number.isFinite(Number(body.coinsRequested))) {
      coinsAwarded = Math.max(0, Math.min(60, Math.floor(Number(body.coinsRequested))));
    }

    const previousLevel = user.level;
    user.xp += xpDelta;
    const newLevel = Math.floor(user.xp / 100) + 1;
    user.level = newLevel;
    const leveledUp = newLevel > previousLevel;
    const levelUpBonusCoins = leveledUp ? (newLevel - previousLevel) * 25 : 0;

    const totalCoinsEarnedNow = coinsAwarded + levelUpBonusCoins;
    user.coins += totalCoinsEarnedNow;
    user.lifetimeCoinsEarned += totalCoinsEarnedNow;
    user.claimedKeys.push(claimKey);

    const now = Date.now();
    const tx: CoinTransaction = {
      id: `tx_${now}_${Math.random().toString(36).slice(2, 6)}`,
      uid: user.uid,
      delta: totalCoinsEarnedNow,
      balanceAfter: user.coins,
      reason:
        reason ||
        (badgeId && BADGE_MAP.has(badgeId)
          ? `Badge Unlocked: ${BADGE_MAP.get(badgeId)!.title}`
          : `Activity Reward (${activityType.replace(/_/g, ' ')})`),
      kind: 'earn',
      claimKey,
      createdAtMs: now,
    };
    if (totalCoinsEarnedNow > 0) {
      user.transactions.unshift(tx);
      user.transactions = user.transactions.slice(0, 120);
    }

    const receiptSignature = makeHmac(`${user.uid}:${claimKey}:${xpDelta}:${totalCoinsEarnedNow}`);
    saveStore();

    res.json({
      awarded: true,
      duplicate: false,
      xpDelta,
      coinsAwarded: totalCoinsEarnedNow,
      newCoinsBalance: user.coins,
      lifetimeCoinsEarned: user.lifetimeCoinsEarned,
      newXp: user.xp,
      previousLevel,
      newLevel,
      leveledUp,
      levelUpBonusCoins,
      unlockedItemIds: user.unlockedItemIds,
      completedStageIds: user.completedStageIds,
      transaction: totalCoinsEarnedNow > 0 ? tx : null,
      receiptSignature,
    });
  });

  // 3. Reward Shop Purchase (Strict negative-balance & canonical price enforcement)
  app.post('/api/rewards/shop-buy', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const uid = cleanText(body.uid, 128);
    const itemId = cleanText(body.itemId, 80);

    if (!uid || !itemId) {
      res.status(400).json({ error: 'uid and itemId are required.' });
      return;
    }

    const item = SHOP_PRICE_MAP.get(itemId);
    if (!item) {
      res.status(404).json({ error: 'Shop item not found in Study Sphere catalog.' });
      return;
    }

    const user = getOrCreateUser(uid);
    if (user.unlockedItemIds.includes(item.id)) {
      res.status(409).json({ error: 'Item already unlocked in your wardrobe.', unlockedItemIds: user.unlockedItemIds });
      return;
    }

    if (item.minLevel && user.level < item.minLevel) {
      res.status(403).json({ error: `Requires Level ${item.minLevel} to unlock this item.` });
      return;
    }

    if (user.coins < item.price || user.coins - item.price < 0) {
      res.status(400).json({
        error: `Insufficient Sphere Coins. Need ${item.price} coins, you have ${user.coins}.`,
        coins: user.coins,
      });
      return;
    }

    user.coins -= item.price;
    user.unlockedItemIds.push(item.id);
    const now = Date.now();
    const tx: CoinTransaction = {
      id: `tx_buy_${now}_${Math.random().toString(36).slice(2, 6)}`,
      uid: user.uid,
      delta: -item.price,
      balanceAfter: user.coins,
      reason: `Unlocked Shop Item: ${item.name}`,
      kind: 'spend',
      claimKey: `shop_buy_${item.id}`,
      createdAtMs: now,
    };
    user.transactions.unshift(tx);
    user.transactions = user.transactions.slice(0, 120);
    saveStore();

    res.json({
      purchased: true,
      itemId: item.id,
      newBalance: user.coins,
      unlockedItemIds: user.unlockedItemIds,
      transaction: tx,
    });
  });

  // 4. Live Quiz Battles
  app.get('/api/battles/list', (req: Request, res: Response) => {
    const uid = cleanText(req.query.uid, 128);
    const classLevel = cleanText(req.query.classLevel, 8);
    const list: QuizBattleRoom[] = [];
    for (const state of battleRooms.values()) {
      const r = state.room;
      const isParticipant = uid && r.players.some((p) => p.uid === uid);
      const isSameClass = !classLevel || r.classLevel === classLevel;
      if (isParticipant || (r.status === 'waiting' && isSameClass)) {
        list.push(serializeBattleForClient(state));
      }
    }
    list.sort((a, b) => b.serverNowMs - a.serverNowMs);
    res.json({ battles: list.slice(0, 20) });
  });

  app.get('/api/battles/stream', (req: Request, res: Response) => {
    const battleId = cleanText(req.query.battleId, 80);
    const state = battleRooms.get(battleId);
    if (!state) {
      res.status(404).json({ error: 'Quiz battle room not found.' });
      return;
    }
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    if (!battleStreams.has(battleId)) {
      battleStreams.set(battleId, new Set());
    }
    battleStreams.get(battleId)!.add(res);
    res.write(`data: ${JSON.stringify(serializeBattleForClient(state))}\n\n`);

    const timer = setInterval(() => {
      if (advanceBattleTimers(state)) {
        broadcastBattle(battleId);
      } else {
        try {
          res.write(': keepalive\n\n');
        } catch {
          clearInterval(timer);
        }
      }
    }, 1000);

    req.on('close', () => {
      clearInterval(timer);
      battleStreams.get(battleId)?.delete(res);
    });
  });

  app.post('/api/battles/create', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const hostUid = cleanText(body.hostUid, 128);
    const hostName = cleanText(body.hostName, 80) || 'Scholar Host';
    const subject = cleanText(body.subject, 60) || 'Mathematics';
    const classLevel = cleanText(body.classLevel, 8) || '10';
    const invitedUid = cleanText(body.invitedUid, 128);
    const duration = Math.min(35, Math.max(12, Number(body.questionDurationSec) || 20));

    if (!hostUid) {
      res.status(400).json({ error: 'hostUid is required.' });
      return;
    }

    const battleId = `bat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const roomCode = crypto.randomBytes(3).toString('hex').toUpperCase();
    const questions = pickQuestionsForSubject(subject);
    const now = Date.now();

    const room: QuizBattleRoom = {
      battleId,
      roomCode,
      subject,
      classLevel,
      hostUid,
      hostName,
      ...(invitedUid ? { invitedUid } : {}),
      status: 'waiting',
      currentQuestionIndex: 0,
      totalQuestions: questions.length,
      questionDurationSec: duration,
      questionEndsAtMs: null,
      serverNowMs: now,
      currentQuestion: null,
      lastReveal: null,
      players: [
        {
          uid: hostUid,
          displayName: hostName,
          avatarDataUrl: typeof body.avatarDataUrl === 'string' ? body.avatarDataUrl.slice(0, 65_000) : undefined,
          avatarConfig: body.avatarConfig as AvatarConfig | undefined,
          score: 0,
          correctCount: 0,
          streak: 0,
          answeredCurrent: false,
          ready: true,
          joinedAtMs: now,
        },
      ],
      winnerUid: null,
      rewardClaimedBy: [],
    };

    const internal: InternalBattleState = { room, questions, answersByQuestion: {} };
    battleRooms.set(battleId, internal);
    res.json({ battle: serializeBattleForClient(internal) });
  });

  app.post('/api/battles/join', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const battleId = cleanText(body.battleId, 80);
    const roomCode = cleanText(body.roomCode, 16).toUpperCase();
    const uid = cleanText(body.uid, 128);
    const displayName = cleanText(body.displayName, 80) || 'Classmate';

    if (!uid) {
      res.status(400).json({ error: 'uid is required.' });
      return;
    }

    let state = battleId ? battleRooms.get(battleId) : undefined;
    if (!state && roomCode) {
      for (const candidate of battleRooms.values()) {
        if (candidate.room.roomCode === roomCode) {
          state = candidate;
          break;
        }
      }
    }

    if (!state) {
      res.status(404).json({ error: 'Battle room not found. Check room code and try again.' });
      return;
    }

    const r = state.room;
    if (!r.players.some((p) => p.uid === uid)) {
      if (r.players.length >= 6) {
        res.status(409).json({ error: 'Battle room already has 6 players.' });
        return;
      }
      r.players.push({
        uid,
        displayName,
        avatarDataUrl: typeof body.avatarDataUrl === 'string' ? body.avatarDataUrl.slice(0, 65_000) : undefined,
        avatarConfig: body.avatarConfig as AvatarConfig | undefined,
        score: 0,
        correctCount: 0,
        streak: 0,
        answeredCurrent: false,
        ready: true,
        joinedAtMs: Date.now(),
      });
    }

    broadcastBattle(r.battleId);
    res.json({ battle: serializeBattleForClient(state) });
  });

  app.post('/api/battles/action', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const battleId = cleanText(body.battleId, 80);
    const uid = cleanText(body.uid, 128);
    const action = cleanText(body.action, 32);

    const state = battleRooms.get(battleId);
    if (!state) {
      res.status(404).json({ error: 'Battle room not found.' });
      return;
    }

    const r = state.room;
    const player = r.players.find((p) => p.uid === uid);
    if (!player) {
      res.status(403).json({ error: 'You are not a participant in this battle room.' });
      return;
    }

    const now = Date.now();
    if (action === 'ready') {
      player.ready = true;
    } else if (action === 'start') {
      if (r.status === 'waiting') {
        r.status = 'active';
        r.currentQuestionIndex = 0;
        r.questionEndsAtMs = now + r.questionDurationSec * 1000;
        r.lastReveal = null;
        for (const p of r.players) p.answeredCurrent = false;
      }
    } else if (action === 'answer') {
      advanceBattleTimers(state);
      if (r.status !== 'active') {
        res.status(409).json({ error: 'Question timer is not active.', battle: serializeBattleForClient(state) });
        return;
      }
      const qIdx = r.currentQuestionIndex;
      if (!state.answersByQuestion[qIdx]) {
        state.answersByQuestion[qIdx] = {};
      }
      if (!state.answersByQuestion[qIdx][uid]) {
        state.answersByQuestion[qIdx][uid] = {
          choice: cleanText(body.choice, 300),
          answeredAtMs: now,
        };
        player.answeredCurrent = true;
      }
      advanceBattleTimers(state);
    } else if (action === 'next') {
      if (r.status === 'revealing' || r.status === 'active') {
        const nextIdx = r.currentQuestionIndex + 1;
        if (nextIdx >= state.questions.length) {
          r.status = 'finished';
          r.questionEndsAtMs = null;
          const ranked = [...r.players].sort((a, b) => b.score - a.score);
          r.winnerUid = ranked[0]?.uid || null;
        } else {
          r.currentQuestionIndex = nextIdx;
          r.status = 'active';
          r.questionEndsAtMs = now + r.questionDurationSec * 1000;
          r.lastReveal = null;
          for (const p of r.players) {
            p.answeredCurrent = false;
            p.lastAnswerCorrect = undefined;
          }
        }
      }
    } else if (action === 'claim_reward') {
      if (r.status !== 'finished') {
        res.status(409).json({ error: 'Finish the Quiz Battle before claiming rewards.' });
        return;
      }
      if (!r.rewardClaimedBy) r.rewardClaimedBy = [];
      const rawCurrentXp = Number(body.currentXp);
      const seedXp = Number.isFinite(rawCurrentXp) && rawCurrentXp >= 0 ? Math.round(rawCurrentXp) : 0;
      const isWinner = r.winnerUid === uid || (r.players.length === 1 && player.correctCount >= 3);
      const xpEarned = isWinner ? 35 : 20;
      const coinsEarned = isWinner ? 30 : 15;
      const user = getOrCreateUser(uid, seedXp);
      if (r.rewardClaimedBy.includes(uid)) {
        res.json({
          awarded: false,
          duplicate: true,
          isWinner,
          xpDelta: xpEarned,
          coinsAwarded: coinsEarned,
          newCoinsBalance: user.coins,
          newXp: user.xp,
          newLevel: user.level,
          battle: serializeBattleForClient(state),
        });
        return;
      }
      r.rewardClaimedBy.push(uid);
      const claimKey = `quiz_battle_${r.battleId}_${uid}`;
      if (!user.claimedKeys.includes(claimKey)) {
        user.claimedKeys.push(claimKey);
        user.xp += xpEarned;
        user.level = Math.floor(user.xp / 100) + 1;
        user.coins += coinsEarned;
        user.lifetimeCoinsEarned += coinsEarned;
        const tx: CoinTransaction = {
          id: `tx_bat_${now}_${Math.random().toString(36).slice(2, 6)}`,
          uid,
          delta: coinsEarned,
          balanceAfter: user.coins,
          reason: isWinner ? `Won Live Quiz Battle (${r.subject})` : `Completed Live Quiz Battle (${r.subject})`,
          kind: 'earn',
          claimKey,
          createdAtMs: now,
        };
        user.transactions.unshift(tx);
        saveStore();
      }
      broadcastBattle(battleId);
      res.json({
        awarded: true,
        duplicate: false,
        isWinner,
        xpDelta: xpEarned,
        coinsAwarded: coinsEarned,
        newCoinsBalance: user.coins,
        newXp: user.xp,
        newLevel: user.level,
        battle: serializeBattleForClient(state),
      });
      return;
    }

    broadcastBattle(battleId);
    res.json({ battle: serializeBattleForClient(state) });
  });

  // 5. Squad Challenges
  app.get('/api/squads/list', (req: Request, res: Response) => {
    const schoolId = cleanText(req.query.schoolId, 128);
    const classLevel = cleanText(req.query.classLevel, 8);
    const list = Object.values(storeCache.squads)
      .filter((s) => (!schoolId || s.schoolId === schoolId || s.schoolId === 'demo_school') && (!classLevel || s.classLevel === classLevel))
      .sort((a, b) => b.weeklyScore - a.weeklyScore);
    res.json({ squads: list });
  });

  app.post('/api/squads/create', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const uid = cleanText(body.uid, 128);
    const displayName = cleanText(body.displayName, 80) || 'Squad Leader';
    const name = cleanText(body.name, 48);
    const motto = cleanText(body.motto, 100) || 'Learn together, grow faster.';
    const board = cleanText(body.board, 40) || 'CBSE';
    const classLevel = cleanText(body.classLevel, 8) || '10';
    const section = cleanText(body.section, 16) || 'A';
    const schoolId = cleanText(body.schoolId, 128) || 'demo_school';

    if (!uid || !name) {
      res.status(400).json({ error: 'uid and squad name are required.' });
      return;
    }

    const now = Date.now();
    const squadId = `sq_${now}_${Math.random().toString(36).slice(2, 6)}`;
    const squad: StudySquad = {
      squadId,
      name,
      motto,
      badgeIcon: cleanText(body.badgeIcon, 24) || 'shield',
      schoolId,
      board,
      classLevel,
      section,
      leaderUid: uid,
      leaderName: displayName,
      weeklyScore: 25,
      totalScore: 25,
      challengesCompleted: 0,
      teamBadges: ['Squad Initiators'],
      members: [
        {
          uid,
          displayName,
          avatarDataUrl: typeof body.avatarDataUrl === 'string' ? body.avatarDataUrl.slice(0, 65_000) : undefined,
          avatarConfig: body.avatarConfig as AvatarConfig | undefined,
          xpContributed: 25,
          missionsDone: 1,
          joinedAtMs: now,
        },
      ],
      weeklyGoalTitle: cleanText(body.weeklyGoalTitle, 100) || 'Reach 500 Combined Study Points this week',
      weeklyGoalTarget: 500,
      weeklyGoalProgress: 25,
      createdAtMs: now,
    };

    storeCache.squads[squadId] = squad;
    const user = getOrCreateUser(uid);
    user.squadId = squadId;
    saveStore();
    res.json({ squad });
  });

  app.post('/api/squads/join', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const uid = cleanText(body.uid, 128);
    const displayName = cleanText(body.displayName, 80) || 'Scholar';
    const squadId = cleanText(body.squadId, 80);

    const squad = storeCache.squads[squadId];
    if (!uid || !squad) {
      res.status(404).json({ error: 'Squad not found.' });
      return;
    }
    if (!squad.members.some((m) => m.uid === uid)) {
      if (squad.members.length >= 12) {
        res.status(409).json({ error: 'Squad is full (max 12 members).' });
        return;
      }
      squad.members.push({
        uid,
        displayName,
        avatarDataUrl: typeof body.avatarDataUrl === 'string' ? body.avatarDataUrl.slice(0, 65_000) : undefined,
        avatarConfig: body.avatarConfig as AvatarConfig | undefined,
        xpContributed: 0,
        missionsDone: 0,
        joinedAtMs: Date.now(),
      });
    }
    const user = getOrCreateUser(uid);
    user.squadId = squadId;
    saveStore();
    res.json({ squad });
  });

  app.post('/api/squads/leave', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const uid = cleanText(body.uid, 128);
    const squadId = cleanText(body.squadId, 80);
    const squad = storeCache.squads[squadId];
    if (squad && uid) {
      squad.members = squad.members.filter((m) => m.uid !== uid);
      const user = getOrCreateUser(uid);
      if (user.squadId === squadId) user.squadId = undefined;
      saveStore();
    }
    res.json({ left: true });
  });

  app.post('/api/squads/contribute', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const uid = cleanText(body.uid, 128);
    const squadId = cleanText(body.squadId, 80);
    const pts = Math.max(5, Math.min(60, Math.floor(Number(body.pointsEarned) || 20)));
    const squad = storeCache.squads[squadId];
    if (!uid || !squad) {
      res.status(404).json({ error: 'Squad not found.' });
      return;
    }
    const member = squad.members.find((m) => m.uid === uid);
    if (!member) {
      res.status(403).json({ error: 'Join this squad before contributing points.' });
      return;
    }
    member.xpContributed += pts;
    member.missionsDone += 1;
    squad.weeklyScore += pts;
    squad.totalScore += pts;
    squad.challengesCompleted += 1;
    squad.weeklyGoalProgress = Math.min(squad.weeklyGoalTarget, squad.weeklyGoalProgress + pts);
    if (squad.weeklyScore >= 100 && !squad.teamBadges.includes('Weekly Century')) {
      squad.teamBadges.push('Weekly Century');
    }
    if (squad.weeklyGoalProgress >= squad.weeklyGoalTarget && !squad.teamBadges.includes('Team Champions')) {
      squad.teamBadges.push('Team Champions');
    }
    saveStore();
    res.json({ squad });
  });

  // 6. Verifiable Certificate Centre
  app.get('/api/certificates/user', (req: Request, res: Response) => {
    const uid = cleanText(req.query.uid, 128);
    if (!uid) {
      res.status(400).json({ error: 'uid is required.' });
      return;
    }
    const certs = Object.values(storeCache.certificates)
      .filter((c) => c.uid === uid)
      .sort((a, b) => b.issuedAtMs - a.issuedAtMs);
    res.json({ certificates: certs });
  });

  app.post('/api/certificates/issue', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const uid = cleanText(body.uid, 128);
    const studentName = cleanText(body.studentName, 100);
    const board = cleanText(body.board, 48) || 'CBSE';
    const classLevel = cleanText(body.classLevel, 8) || '10';
    const achievementTitle = cleanText(body.achievementTitle, 140);
    const categoryRaw = cleanText(body.category, 24);
    const category = (['badge', 'level', 'adventure', 'tournament', 'exam'].includes(categoryRaw)
      ? categoryRaw
      : 'badge') as CertificateRecord['category'];
    const scoreDetail = cleanText(body.scoreDetail, 80);

    if (!uid || !studentName || !achievementTitle) {
      res.status(400).json({ error: 'uid, studentName and achievementTitle are required.' });
      return;
    }

    const existing = Object.values(storeCache.certificates).find(
      (c) => c.uid === uid && c.category === category && c.achievementTitle === achievementTitle
    );
    if (existing) {
      res.json({ certificate: existing, alreadyIssued: true });
      return;
    }

    const now = Date.now();
    const year = new Date(now).getFullYear();
    const blockA = crypto.randomBytes(2).toString('hex').toUpperCase();
    const blockB = crypto.randomBytes(2).toString('hex').toUpperCase();
    const certificateCode = `SS-${year}-${blockA}-${blockB}`;
    const verificationHash = makeHmac(`${certificateCode}:${uid}:${achievementTitle}`);
    const id = `cert_${now}_${blockA.toLowerCase()}`;

    const cert: CertificateRecord = {
      id,
      certificateCode,
      uid,
      studentName,
      board,
      classLevel,
      achievementTitle,
      category,
      ...(scoreDetail ? { scoreDetail } : {}),
      issuedAtMs: now,
      verificationHash,
    };

    storeCache.certificates[certificateCode] = cert;
    const user = getOrCreateUser(uid);
    if (!user.certificateIds.includes(id)) {
      user.certificateIds.push(id);
    }
    saveStore();
    res.json({ certificate: cert, alreadyIssued: false });
  });

  app.get('/api/certificates/verify/:code', (req: Request, res: Response) => {
    const code = cleanText(req.params.code, 40).toUpperCase();
    const cert = storeCache.certificates[code];
    if (!cert) {
      res.status(404).json({ valid: false, error: 'Certificate ID not found in Study Sphere registry.' });
      return;
    }
    const expectedHash = makeHmac(`${cert.certificateCode}:${cert.uid}:${cert.achievementTitle}`);
    if (cert.verificationHash !== expectedHash) {
      res.status(400).json({ valid: false, error: 'Verification signature mismatch.' });
      return;
    }
    res.json({
      valid: true,
      certificate: {
        certificateCode: cert.certificateCode,
        studentName: cert.studentName,
        board: cert.board,
        classLevel: cert.classLevel,
        achievementTitle: cert.achievementTitle,
        category: cert.category,
        scoreDetail: cert.scoreDetail,
        issuedAtMs: cert.issuedAtMs,
        verificationHash: cert.verificationHash,
      },
    });
  });
}
