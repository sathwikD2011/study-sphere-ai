import { useCallback, useEffect, useState } from 'react';
import { auth } from './firebase';
import {
  claimXpReward,
  createOrUpdateUserProfile,
  fetchUserProfile,
  recordDailyStudyActivity,
  removeStudyNote,
  removeStudyPlanItem,
  saveChapterProgress,
  saveExamRecord,
  saveStudyNote,
  saveStudyPlanBatch,
  saveStudyPlanItem,
  saveTutorSession,
} from './firestoreService';
import type {
  AchievementClaim,
  ChapterProgress,
  ExamRecord,
  StudyNote,
  StudyPlanItem,
  TutorSession,
  UserProfile,
} from '../types/studySphere';

const DB_NAME = 'study_sphere_offline_v1';
const DB_VERSION = 1;
const SYNC_STORE = 'syncQueue';
const SNAPSHOT_STORE = 'workspaceSnapshot';
const SYNC_CHANNEL_NAME = 'study-sphere-offline-sync';

export type SyncActionType =
  | 'save_chapter_progress'
  | 'save_study_plan_item'
  | 'save_study_plan_batch'
  | 'delete_study_plan_item'
  | 'save_exam_record'
  | 'save_study_note'
  | 'delete_study_note'
  | 'save_tutor_session'
  | 'update_user_profile'
  | 'claim_xp_reward'
  | 'record_daily_streak';

export interface QueuedSyncAction {
  id: string;
  uid: string;
  type: SyncActionType;
  dedupeKey: string;
  payload: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
  attempts: number;
  lastError?: string;
}

export interface WorkspaceSnapshot {
  uid: string;
  profile: UserProfile;
  progressMap: Record<string, ChapterProgress>;
  studyPlans: StudyPlanItem[];
  exams: ExamRecord[];
  notes: StudyNote[];
  tutorSessions: TutorSession[];
  claims: AchievementClaim[];
  savedAt: number;
}

export interface SyncStatusState {
  isOnline: boolean;
  pendingCount: number;
  quarantinedCount: number;
  isSyncing: boolean;
  lastSyncedCount: number;
  lastSyncError: string | null;
}

export interface QuarantinedSyncIssue {
  id: string;
  type: SyncActionType;
  reason: string;
  failedAt: number;
}

const SYNC_ISSUES_PREFIX = 'study_sphere_sync_issues_v1_';

export function getQuarantinedSyncIssues(uid?: string): QuarantinedSyncIssue[] {
  if (!uid || typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(`${SYNC_ISSUES_PREFIX}${uid}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function clearQuarantinedSyncIssues(uid?: string): void {
  if (!uid || typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(`${SYNC_ISSUES_PREFIX}${uid}`);
    notifySyncChange(uid);
  } catch {
    // Ignore storage error
  }
}

function recordQuarantinedSyncIssue(uid: string, action: QueuedSyncAction, reason: string): void {
  if (typeof window === 'undefined') return;
  try {
    const prev = getQuarantinedSyncIssues(uid);
    const next: QuarantinedSyncIssue[] = [
      {
        id: action.id,
        type: action.type,
        reason: reason.slice(0, 180),
        failedAt: Date.now(),
      },
      ...prev.filter((item) => item.id !== action.id),
    ].slice(0, 15);
    window.localStorage.setItem(`${SYNC_ISSUES_PREFIX}${uid}`, JSON.stringify(next));
  } catch {
    // Ignore storage error
  }
}

export async function clearPendingQueueForUser(uid: string): Promise<void> {
  if (!uid) return;
  memoryFallbackQueue = memoryFallbackQueue.filter((item) => item.uid !== uid);
  clearQuarantinedSyncIssues(uid);
  const db = await openOfflineDb();
  if (db) {
    try {
      const tx = db.transaction(SYNC_STORE, 'readwrite');
      const store = tx.objectStore(SYNC_STORE);
      const idx = store.index('by_uid');
      const keys = await reqPromise(idx.getAllKeys(IDBKeyRange.only(uid)));
      for (const k of keys) store.delete(k);
      await txDone(tx);
    } catch {
      // Ignore IDB clear failure
    } finally {
      db.close();
    }
  }
  notifySyncChange(uid);
}

export async function clearPreResetOfflineActions(uid: string): Promise<void> {
  if (!uid) return;
  const resetTypes = new Set<SyncActionType>([
    'claim_xp_reward',
    'save_chapter_progress',
    'record_daily_streak',
  ]);
  memoryFallbackQueue = memoryFallbackQueue.filter(
    (item) => !(item.uid === uid && resetTypes.has(item.type))
  );
  const db = await openOfflineDb();
  if (db) {
    try {
      const tx = db.transaction(SYNC_STORE, 'readwrite');
      const store = tx.objectStore(SYNC_STORE);
      const idx = store.index('by_uid');
      const items = (await reqPromise(idx.getAll(IDBKeyRange.only(uid)))) as QueuedSyncAction[];
      for (const item of items) {
        if (resetTypes.has(item.type)) {
          store.delete(item.id);
        } else if (item.type === 'update_user_profile' && item.payload && typeof item.payload === 'object') {
          const patch = { ...(item.payload as Record<string, unknown>) };
          delete patch.xp;
          delete patch.weeklyXp;
          delete patch.monthlyXp;
          delete patch.level;
          delete patch.sphereCoins;
          delete patch.lifetimeCoinsEarned;
          delete patch.streakDays;
          delete patch.lastStudyDate;
          store.put({ ...item, payload: patch });
        }
      }
      await txDone(tx);
    } catch {
      // Ignore IDB delete failure
    } finally {
      db.close();
    }
  }
  notifySyncChange(uid);
}

type SyncListener = (uid: string) => void;

const listeners = new Set<SyncListener>();
let memoryFallbackQueue: QueuedSyncAction[] = [];
const memoryFallbackSnapshots = new Map<string, WorkspaceSnapshot>();
const activeFlushes = new Map<string, Promise<FlushResult>>();
let broadcastChannel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return null;
  }
  if (!broadcastChannel) {
    try {
      broadcastChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      broadcastChannel.onmessage = (event) => {
        const uid = typeof event.data?.uid === 'string' ? event.data.uid : '';
        if (uid) {
          listeners.forEach((fn) => fn(uid));
        }
      };
    } catch {
      return null;
    }
  }
  return broadcastChannel;
}

function notifySyncChange(uid: string): void {
  listeners.forEach((fn) => fn(uid));
  try {
    getChannel()?.postMessage({ uid, ts: Date.now() });
  } catch {
    // Ignore BroadcastChannel issues
  }
}

export function subscribeOfflineQueue(listener: SyncListener): () => void {
  getChannel();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function isFirestoreOfflineOrNetworkError(err: unknown): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return true;
  }
  const msg = (err instanceof Error ? err.message : String(err || '')).toLowerCase();
  if (
    msg.includes('permission-denied') ||
    msg.includes('missing or insufficient permissions') ||
    msg.includes('invalid-argument')
  ) {
    return false;
  }
  return (
    msg.includes('client is offline') ||
    msg.includes('unavailable') ||
    msg.includes('network') ||
    msg.includes('failed to fetch') ||
    msg.includes('transport errored') ||
    msg.includes('deadline-exceeded') ||
    msg.includes('aborted') ||
    msg.includes('offline') ||
    msg.includes('econnreset')
  );
}

function openOfflineDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(SYNC_STORE)) {
          const store = db.createObjectStore(SYNC_STORE, { keyPath: 'id' });
          store.createIndex('by_uid', 'uid', { unique: false });
          store.createIndex('by_dedupe', ['uid', 'dedupeKey'], { unique: false });
        }
        if (!db.objectStoreNames.contains(SNAPSHOT_STORE)) {
          db.createObjectStore(SNAPSHOT_STORE, { keyPath: 'uid' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed'));
    tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
  });
}

function reqPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB request failed'));
  });
}

export async function getQueuedActionsForUser(uid: string): Promise<QueuedSyncAction[]> {
  if (!uid) return [];
  const db = await openOfflineDb();
  if (!db) {
    return memoryFallbackQueue
      .filter((a) => a.uid === uid)
      .sort((a, b) => a.createdAt - b.createdAt);
  }
  try {
    const tx = db.transaction(SYNC_STORE, 'readonly');
    const store = tx.objectStore(SYNC_STORE);
    const index = store.index('by_uid');
    const items = await reqPromise(index.getAll(IDBKeyRange.only(uid)));
    await txDone(tx);
    return (items as QueuedSyncAction[]).sort((a, b) => a.createdAt - b.createdAt);
  } catch {
    return memoryFallbackQueue
      .filter((a) => a.uid === uid)
      .sort((a, b) => a.createdAt - b.createdAt);
  } finally {
    db.close();
  }
}

export async function getPendingActionCount(uid: string): Promise<number> {
  const items = await getQueuedActionsForUser(uid);
  return items.length;
}

function registerBackgroundSyncBestEffort(): void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  void navigator.serviceWorker.ready
    .then((reg) => {
      const syncCapable = reg as ServiceWorkerRegistration & {
        sync?: { register: (tag: string) => Promise<void> };
      };
      if (syncCapable.sync && typeof syncCapable.sync.register === 'function') {
        return syncCapable.sync.register('study-sphere-offline-sync');
      }
      return undefined;
    })
    .catch(() => {
      // Background Sync API is optional (e.g. Safari/Firefox rely on online listener)
    });
}

function coalesceActions(
  existingList: QueuedSyncAction[],
  incoming: QueuedSyncAction
): { nextList: QueuedSyncAction[]; skippedEnqueue: boolean } {
  // If deleting a study plan task or note that was created offline and not yet synced, cancel both.
  if (incoming.type === 'delete_study_plan_item') {
    const taskId = String(incoming.payload.id || '');
    const createdOfflineIdx = existingList.findIndex(
      (item) =>
        item.dedupeKey === `plan:${taskId}` &&
        item.type === 'save_study_plan_item' &&
        Boolean(item.payload.isNew)
    );
    if (createdOfflineIdx !== -1) {
      const filtered = existingList.filter((item) => item.dedupeKey !== `plan:${taskId}`);
      return { nextList: filtered, skippedEnqueue: true };
    }
    const filtered = existingList.filter((item) => item.dedupeKey !== `plan:${taskId}`);
    return { nextList: [...filtered, incoming], skippedEnqueue: false };
  }

  if (incoming.type === 'delete_study_note') {
    const noteId = String(incoming.payload.id || '');
    const createdOfflineIdx = existingList.findIndex(
      (item) =>
        item.dedupeKey === `note:${noteId}` &&
        item.type === 'save_study_note' &&
        Boolean(item.payload.isNew)
    );
    if (createdOfflineIdx !== -1) {
      const filtered = existingList.filter((item) => item.dedupeKey !== `note:${noteId}`);
      return { nextList: filtered, skippedEnqueue: true };
    }
    const filtered = existingList.filter((item) => item.dedupeKey !== `note:${noteId}`);
    return { nextList: [...filtered, incoming], skippedEnqueue: false };
  }

  const dupIdx = existingList.findIndex((item) => item.dedupeKey === incoming.dedupeKey);
  if (dupIdx === -1) {
    return { nextList: [...existingList, incoming], skippedEnqueue: false };
  }

  const prev = existingList[dupIdx];
  const mergedPayload: Record<string, unknown> = { ...incoming.payload };

  // Preserve isNew: true if the item was created offline and later toggled/updated while still offline
  if (
    prev.type === incoming.type &&
    ['save_study_plan_item', 'save_exam_record', 'save_study_note', 'save_tutor_session'].includes(incoming.type) &&
    Boolean(prev.payload.isNew)
  ) {
    mergedPayload.isNew = true;
  }

  if (incoming.type === 'update_user_profile' && prev.type === 'update_user_profile') {
    mergedPayload.patch = {
      ...((prev.payload.patch as Record<string, unknown>) || {}),
      ...((incoming.payload.patch as Record<string, unknown>) || {}),
    };
  }

  const updatedEntry: QueuedSyncAction = {
    ...prev,
    type: incoming.type,
    payload: mergedPayload,
    updatedAt: incoming.updatedAt,
    lastError: undefined,
  };

  const copy = [...existingList];
  copy[dupIdx] = updatedEntry;
  return { nextList: copy, skippedEnqueue: false };
}

export async function enqueueSyncAction(
  uid: string,
  type: SyncActionType,
  dedupeKey: string,
  payload: Record<string, unknown>
): Promise<void> {
  if (!uid) return;
  const now = Date.now();
  const action: QueuedSyncAction = {
    id: `${type}_${now}_${Math.random().toString(36).slice(2, 8)}`,
    uid,
    type,
    dedupeKey,
    payload,
    createdAt: now,
    updatedAt: now,
    attempts: 0,
  };

  const existing = await getQueuedActionsForUser(uid);
  const { nextList } = coalesceActions(existing, action);

  const db = await openOfflineDb();
  if (!db) {
    memoryFallbackQueue = [
      ...memoryFallbackQueue.filter((a) => a.uid !== uid),
      ...nextList,
    ];
    notifySyncChange(uid);
    return;
  }

  try {
    const tx = db.transaction(SYNC_STORE, 'readwrite');
    const store = tx.objectStore(SYNC_STORE);
    const idx = store.index('by_uid');
    const currentKeys = await reqPromise(idx.getAllKeys(IDBKeyRange.only(uid)));
    for (const key of currentKeys) {
      store.delete(key);
    }
    for (const entry of nextList) {
      store.put(entry);
    }
    await txDone(tx);
  } catch {
    memoryFallbackQueue = [
      ...memoryFallbackQueue.filter((a) => a.uid !== uid),
      ...nextList,
    ];
  } finally {
    db.close();
  }

  registerBackgroundSyncBestEffort();
  notifySyncChange(uid);
}

async function removeQueuedActionById(id: string, uid: string): Promise<void> {
  memoryFallbackQueue = memoryFallbackQueue.filter((item) => item.id !== id);
  const db = await openOfflineDb();
  if (!db) {
    notifySyncChange(uid);
    return;
  }
  try {
    const tx = db.transaction(SYNC_STORE, 'readwrite');
    tx.objectStore(SYNC_STORE).delete(id);
    await txDone(tx);
  } catch {
    // Ignore IDB delete error
  } finally {
    db.close();
  }
  notifySyncChange(uid);
}

async function markQueuedActionAttempt(action: QueuedSyncAction, errorMsg: string): Promise<void> {
  const updated: QueuedSyncAction = {
    ...action,
    attempts: action.attempts + 1,
    updatedAt: Date.now(),
    lastError: errorMsg.slice(0, 240),
  };
  memoryFallbackQueue = memoryFallbackQueue.map((item) => (item.id === action.id ? updated : item));

  const db = await openOfflineDb();
  if (!db) return;
  try {
    const tx = db.transaction(SYNC_STORE, 'readwrite');
    tx.objectStore(SYNC_STORE).put(updated);
    await txDone(tx);
  } catch {
    // Ignore IDB write error
  } finally {
    db.close();
  }
}

async function replaySingleAction(action: QueuedSyncAction): Promise<void> {
  const { uid, type, payload } = action;
  switch (type) {
    case 'save_chapter_progress': {
      await saveChapterProgress(uid, payload.progress as ChapterProgress);
      return;
    }
    case 'save_study_plan_item': {
      await saveStudyPlanItem(uid, payload.item as StudyPlanItem, Boolean(payload.isNew));
      return;
    }
    case 'save_study_plan_batch': {
      await saveStudyPlanBatch(uid, (payload.items as StudyPlanItem[]) || []);
      return;
    }
    case 'delete_study_plan_item': {
      await removeStudyPlanItem(uid, String(payload.id || ''));
      return;
    }
    case 'save_exam_record': {
      await saveExamRecord(uid, payload.exam as ExamRecord, Boolean(payload.isNew));
      return;
    }
    case 'save_study_note': {
      await saveStudyNote(uid, payload.note as StudyNote, Boolean(payload.isNew));
      return;
    }
    case 'delete_study_note': {
      await removeStudyNote(uid, String(payload.id || ''));
      return;
    }
    case 'save_tutor_session': {
      await saveTutorSession(uid, payload.session as TutorSession, Boolean(payload.isNew));
      return;
    }
    case 'update_user_profile': {
      const serverProfile = await fetchUserProfile(uid).catch(() => null);
      const base = serverProfile || (payload.fallbackProfile as UserProfile | undefined);
      if (!base) return;
      const rawPatch = ((payload.patch as Partial<UserProfile>) || {}) as Partial<UserProfile>;
      // Never allow stale offline profile patches to violate Firestore's <= +250 XP/Coins delta guards
      const safePatch: Partial<UserProfile> = { ...rawPatch };
      if (serverProfile) {
        delete safePatch.xp;
        delete safePatch.weeklyXp;
        delete safePatch.monthlyXp;
        delete safePatch.level;
        if (typeof safePatch.sphereCoins === 'number') {
          const curCoins = Math.max(0, Math.round(Number(serverProfile.sphereCoins ?? 0)));
          if (Math.abs(safePatch.sphereCoins - curCoins) > 250) {
            delete safePatch.sphereCoins;
          }
        }
      }
      await createOrUpdateUserProfile({ ...base, ...safePatch }, false);
      return;
    }
    case 'claim_xp_reward': {
      const serverProfile = await fetchUserProfile(uid).catch(() => null);
      const activeProfile = serverProfile || (payload.profile as UserProfile);
      if (!activeProfile) return;
      await claimXpReward(
        uid,
        activeProfile,
        String(payload.claimKey || ''),
        payload.activityType as AchievementClaim['activityType'],
        Number(payload.xpAmount || 0),
        payload.badgeId as string | undefined,
        payload.subjectName as string | undefined,
        payload.extras as
          | { coinsAwarded?: number; receiptSignature?: string; improvementIncrement?: number }
          | undefined
      );
      return;
    }
    case 'record_daily_streak': {
      const serverProfile = await fetchUserProfile(uid).catch(() => null);
      const activeProfile = serverProfile || (payload.profile as UserProfile);
      if (!activeProfile) return;
      await recordDailyStudyActivity(uid, activeProfile);
      return;
    }
    default:
      return;
  }
}

export interface FlushResult {
  syncedCount: number;
  remainingCount: number;
  errorMessage?: string;
}

export async function flushOfflineSyncQueue(uid: string): Promise<FlushResult> {
  if (!uid) {
    return { syncedCount: 0, remainingCount: 0 };
  }

  const existingFlush = activeFlushes.get(uid);
  if (existingFlush) {
    return existingFlush;
  }

  const runFlush = (async (): Promise<FlushResult> => {
    const queue = await getQueuedActionsForUser(uid);
    if (queue.length === 0) {
      return { syncedCount: 0, remainingCount: 0 };
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return { syncedCount: 0, remainingCount: queue.length };
    }

    if (!auth.currentUser || auth.currentUser.uid !== uid) {
      return { syncedCount: 0, remainingCount: queue.length };
    }

    let syncedCount = 0;
    let lastValidationError: string | undefined;
    for (let i = 0; i < queue.length; i++) {
      const action = queue[i];
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return { syncedCount, remainingCount: queue.length - i };
      }

      try {
        await replaySingleAction(action);
        await removeQueuedActionById(action.id, uid);
        syncedCount += 1;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (isFirestoreOfflineOrNetworkError(err)) {
          await markQueuedActionAttempt(action, 'Waiting for stable network connection.');
          return {
            syncedCount,
            remainingCount: queue.length - i,
            errorMessage: 'Connection still stabilizing. Remaining changes will retry automatically.',
          };
        }
        // Never let one invalid/stale item wedge healthy queued changes behind it
        if (action.attempts >= 1) {
          await removeQueuedActionById(action.id, uid);
          recordQuarantinedSyncIssue(
            uid,
            action,
            msg.startsWith('{') ? 'Schema or permission check rejected stale offline change.' : msg
          );
          lastValidationError = 'Skipped an outdated offline item that could not pass validation; synced remaining updates.';
          continue;
        }
        await markQueuedActionAttempt(action, msg);
        lastValidationError = msg.startsWith('{')
          ? 'Some offline changes could not be validated with Firestore.'
          : msg;
        continue;
      }
    }

    const remaining = await getPendingActionCount(uid);
    return {
      syncedCount,
      remainingCount: remaining,
      ...(lastValidationError ? { errorMessage: lastValidationError } : {}),
    };
  })();

  activeFlushes.set(uid, runFlush);
  try {
    return await runFlush;
  } finally {
    activeFlushes.delete(uid);
  }
}

export async function saveWorkspaceSnapshot(snapshot: WorkspaceSnapshot): Promise<void> {
  memoryFallbackSnapshots.set(snapshot.uid, snapshot);
  const db = await openOfflineDb();
  if (!db) return;
  try {
    const tx = db.transaction(SNAPSHOT_STORE, 'readwrite');
    tx.objectStore(SNAPSHOT_STORE).put(snapshot);
    await txDone(tx);
  } catch {
    // Ignore IDB snapshot save error
  } finally {
    db.close();
  }
}

export async function loadWorkspaceSnapshot(uid: string): Promise<WorkspaceSnapshot | null> {
  const db = await openOfflineDb();
  if (!db) {
    return memoryFallbackSnapshots.get(uid) || null;
  }
  try {
    const tx = db.transaction(SNAPSHOT_STORE, 'readonly');
    const res = await reqPromise(tx.objectStore(SNAPSHOT_STORE).get(uid));
    await txDone(tx);
    return (res as WorkspaceSnapshot | undefined) || memoryFallbackSnapshots.get(uid) || null;
  } catch {
    return memoryFallbackSnapshots.get(uid) || null;
  } finally {
    db.close();
  }
}

export async function applyPendingQueueToWorkspace(
  uid: string,
  snapshot: WorkspaceSnapshot
): Promise<WorkspaceSnapshot> {
  const pending = await getQueuedActionsForUser(uid);
  if (pending.length === 0) return snapshot;

  let nextProfile = { ...snapshot.profile };
  const nextProgress = { ...snapshot.progressMap };
  let nextPlans = [...snapshot.studyPlans];
  let nextExams = [...snapshot.exams];
  let nextNotes = [...snapshot.notes];
  let nextSessions = [...snapshot.tutorSessions];
  const nextClaims = [...snapshot.claims];

  for (const action of pending) {
    const p = action.payload;
    switch (action.type) {
      case 'save_chapter_progress': {
        const prog = p.progress as ChapterProgress;
        if (prog?.chapterId) nextProgress[prog.chapterId] = prog;
        break;
      }
      case 'save_study_plan_item': {
        const item = p.item as StudyPlanItem;
        if (!item?.id) break;
        const idx = nextPlans.findIndex((x) => x.id === item.id);
        if (idx === -1) nextPlans = [item, ...nextPlans];
        else nextPlans[idx] = item;
        break;
      }
      case 'save_study_plan_batch': {
        const items = (p.items as StudyPlanItem[]) || [];
        const ids = new Set(nextPlans.map((x) => x.id));
        const additions = items.filter((x) => x?.id && !ids.has(x.id));
        nextPlans = [...additions, ...nextPlans];
        break;
      }
      case 'delete_study_plan_item': {
        const id = String(p.id || '');
        nextPlans = nextPlans.filter((x) => x.id !== id);
        break;
      }
      case 'save_exam_record': {
        const exam = p.exam as ExamRecord;
        if (!exam?.id) break;
        const idx = nextExams.findIndex((x) => x.id === exam.id);
        if (idx === -1) nextExams = [exam, ...nextExams];
        else nextExams[idx] = exam;
        break;
      }
      case 'save_study_note': {
        const note = p.note as StudyNote;
        if (!note?.id) break;
        const idx = nextNotes.findIndex((x) => x.id === note.id);
        if (idx === -1) nextNotes = [note, ...nextNotes];
        else nextNotes[idx] = note;
        break;
      }
      case 'delete_study_note': {
        const id = String(p.id || '');
        nextNotes = nextNotes.filter((x) => x.id !== id);
        break;
      }
      case 'save_tutor_session': {
        const session = p.session as TutorSession;
        if (!session?.id) break;
        const idx = nextSessions.findIndex((x) => x.id === session.id);
        if (idx === -1) nextSessions = [session, ...nextSessions];
        else nextSessions[idx] = session;
        break;
      }
      case 'update_user_profile': {
        const patch = (p.patch as Partial<UserProfile>) || {};
        nextProfile = { ...nextProfile, ...patch };
        break;
      }
      case 'claim_xp_reward': {
        const claimKey = String(p.claimKey || '');
        const xpAmount = Math.max(0, Math.min(100, Math.round(Number(p.xpAmount || 0))));
        const extras = p.extras as
          | { coinsAwarded?: number; receiptSignature?: string; improvementIncrement?: number }
          | undefined;
        const coinsAmount = Math.max(0, Math.min(250, Math.round(Number(extras?.coinsAwarded || 0))));
        if (claimKey && !nextClaims.some((c) => c.claimKey === claimKey)) {
          nextClaims.push({
            id: claimKey,
            uid,
            claimKey,
            activityType: p.activityType as AchievementClaim['activityType'],
            xpAwarded: xpAmount,
            ...(coinsAmount > 0 ? { coinsAwarded: coinsAmount } : {}),
            badgeId: p.badgeId as string | undefined,
          });
          const nextXp = nextProfile.xp + xpAmount;
          nextProfile = {
            ...nextProfile,
            xp: nextXp,
            weeklyXp: (nextProfile.weeklyXp || 0) + xpAmount,
            monthlyXp: (nextProfile.monthlyXp || 0) + xpAmount,
            level: Math.max(1, Math.floor(nextXp / 100) + 1),
            ...(coinsAmount > 0
              ? {
                  sphereCoins: (nextProfile.sphereCoins || 0) + coinsAmount,
                  lifetimeCoinsEarned: (nextProfile.lifetimeCoinsEarned || 0) + coinsAmount,
                }
              : {}),
          };
        }
        break;
      }
      default:
        break;
    }
  }

  return {
    ...snapshot,
    profile: nextProfile,
    progressMap: nextProgress,
    studyPlans: nextPlans,
    exams: nextExams,
    notes: nextNotes,
    tutorSessions: nextSessions,
    claims: nextClaims,
  };
}

export function useOfflineSyncStatus(
  uid?: string,
  onSyncCompleted?: (result: FlushResult) => void
): SyncStatusState & { syncNow: () => Promise<void>; dismissIssues: () => void; clearAllPending: () => Promise<void> } {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [pendingCount, setPendingCount] = useState(0);
  const [quarantinedCount, setQuarantinedCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedCount, setLastSyncedCount] = useState(0);
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);

  const refreshCount = useCallback(async () => {
    if (!uid) {
      setPendingCount(0);
      setQuarantinedCount(0);
      return;
    }
    const [count, issues] = await Promise.all([
      getPendingActionCount(uid),
      Promise.resolve(getQuarantinedSyncIssues(uid)),
    ]);
    setPendingCount(count);
    setQuarantinedCount(issues.length);
  }, [uid]);

  const dismissIssues = useCallback(() => {
    setLastSyncError(null);
    if (uid) clearQuarantinedSyncIssues(uid);
  }, [uid]);

  const clearAllPending = useCallback(async () => {
    setLastSyncError(null);
    if (uid) await clearPendingQueueForUser(uid);
  }, [uid]);

  const syncNow = useCallback(async () => {
    if (!uid) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    const count = await getPendingActionCount(uid);
    if (count === 0) {
      setPendingCount(0);
      return;
    }

    setIsSyncing(true);
    setLastSyncError(null);
    try {
      const result = await flushOfflineSyncQueue(uid);
      setPendingCount(result.remainingCount);
      setQuarantinedCount(getQuarantinedSyncIssues(uid).length);
      if (result.syncedCount > 0) {
        setLastSyncedCount(result.syncedCount);
        onSyncCompleted?.(result);
        window.setTimeout(() => setLastSyncedCount(0), 4000);
      }
      if (result.errorMessage) {
        setLastSyncError(result.errorMessage);
      }
    } finally {
      setIsSyncing(false);
    }
  }, [uid, onSyncCompleted]);

  useEffect(() => {
    void refreshCount();
    const unsub = subscribeOfflineQueue((changedUid) => {
      if (!uid || changedUid === uid) {
        void refreshCount();
      }
    });
    return unsub;
  }, [uid, refreshCount]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      void syncNow();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        setIsOnline(true);
        void syncNow();
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [syncNow]);

  // If items remain pending while online, retry every 10 seconds until drained
  useEffect(() => {
    if (!uid || !isOnline || pendingCount === 0) return;
    const timer = window.setInterval(() => {
      void syncNow();
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [uid, isOnline, pendingCount, syncNow]);

  return {
    isOnline,
    pendingCount,
    quarantinedCount,
    isSyncing,
    lastSyncedCount,
    lastSyncError,
    syncNow,
    dismissIssues,
    clearAllPending,
  };
}
