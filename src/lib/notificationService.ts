import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import type {
  AppNotification,
  NavSectionId,
  NotificationCategory,
  NotificationPreferences,
  UserProfile,
} from '../types/studySphere';

export function defaultNotificationPreferences(uid: string): NotificationPreferences {
  return {
    uid,
    directChat: true,
    sectionChat: true,
    classChat: true,
    announcements: true,
    materials: true,
    videos: true,
    exams: true,
    evaluations: true,
    planner: true,
    gamingRewards: true,
    showMessagePreview: true,
    soundEnabled: true,
    pushEnabled: false,
  };
}

export function isCategoryEnabledInPrefs(
  prefs: NotificationPreferences,
  category: NotificationCategory
): boolean {
  switch (category) {
    case 'direct_chat':
      return prefs.directChat;
    case 'section_chat':
      return prefs.sectionChat;
    case 'class_chat':
      return prefs.classChat;
    case 'announcement':
      return prefs.announcements;
    case 'material':
      return prefs.materials;
    case 'video':
      return prefs.videos;
    case 'exam':
      return prefs.exams;
    case 'evaluation':
      return prefs.evaluations;
    case 'planner':
      return prefs.planner;
    case 'badge':
    case 'level_up':
    case 'daily_mission':
    case 'coin_reward':
    case 'friend_battle':
    case 'squad_challenge':
    case 'tournament':
      return prefs.gamingRewards !== false;
    case 'mistake_report':
    case 'system':
    default:
      return true;
  }
}

export function getDisplayNotificationPreview(
  notif: AppNotification,
  prefs: NotificationPreferences
): string {
  const isChat =
    notif.category === 'direct_chat' ||
    notif.category === 'section_chat' ||
    notif.category === 'class_chat';
  if (isChat && !prefs.showMessagePreview) {
    return 'New message received (preview hidden by privacy settings)';
  }
  return notif.bodyPreview;
}

const BASE_TITLE = 'Study Sphere — Free AI Study Companion for Classes 6–12';
let originalFaviconHref: string | null = null;

export function syncAppBadgeAndFavicon(unreadCount: number): void {
  if (typeof document === 'undefined') return;

  const safeCount = Math.max(0, Math.floor(unreadCount));
  const badgeText = safeCount > 99 ? '99+' : String(safeCount);
  document.title = safeCount > 0 ? `(${badgeText}) ${BASE_TITLE}` : BASE_TITLE;

  if (typeof navigator !== 'undefined') {
    const navWithBadge = navigator as Navigator & {
      setAppBadge?: (contents?: number) => Promise<void>;
      clearAppBadge?: () => Promise<void>;
    };
    try {
      if (safeCount > 0 && typeof navWithBadge.setAppBadge === 'function') {
        void navWithBadge.setAppBadge(safeCount).catch(() => undefined);
      } else if (safeCount === 0 && typeof navWithBadge.clearAppBadge === 'function') {
        void navWithBadge.clearAppBadge().catch(() => undefined);
      }
    } catch {
      // App Badging API unsupported in current context
    }
  }

  try {
    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!iconLink) return;
    if (!originalFaviconHref) {
      originalFaviconHref = iconLink.getAttribute('href') || '/pwa-192x192.png';
    }
    if (safeCount === 0) {
      iconLink.href = originalFaviconHref;
      return;
    }

    const label = safeCount > 9 ? '9+' : String(safeCount);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#4f46e5"/>
          <stop offset="100%" stop-color="#0ea5e9"/>
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#g)"/>
      <text x="27" y="42" text-anchor="middle" font-family="system-ui,sans-serif" font-size="26" font-weight="800" fill="#ffffff">S</text>
      <circle cx="48" cy="16" r="14" fill="#ef4444" stroke="#ffffff" stroke-width="3"/>
      <text x="48" y="21" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="800" fill="#ffffff">${label}</text>
    </svg>`;
    iconLink.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  } catch {
    // Ignore favicon manipulation errors
  }
}

export function triggerNotificationChime(prefs: NotificationPreferences): void {
  if (!prefs.soundEnabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(784, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1046.5, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.23);
  } catch {
    // Ignore audio context autoplay restrictions
  }
}

export const STUDY_SPHERE_TOAST_EVENT = 'ss-app-notification-toast';

export interface StudySphereNoticePayload {
  id?: string;
  title: string;
  body: string;
  categoryLabel?: string;
  senderName?: string;
  targetSection?: NavSectionId;
  notif?: AppNotification;
}

export function emitStudySphereNotice(payload: StudySphereNoticePayload): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<StudySphereNoticePayload>(STUDY_SPHERE_TOAST_EVENT, { detail: payload }));
}

export function dispatchBrowserPushNotice(
  title: string,
  body: string,
  prefs: NotificationPreferences
): void {
  if (!prefs.pushEnabled || typeof window === 'undefined' || !('Notification' in window)) return;
  if (window.Notification.permission !== 'granted') return;
  const brandedTitle = title.startsWith('Study Sphere') ? title : `Study Sphere · ${title}`;
  void (async () => {
    try {
      if ('serviceWorker' in navigator) {
        const reg = await Promise.race([
          navigator.serviceWorker.ready,
          new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 900)),
        ]);
        if (reg && 'showNotification' in reg) {
          await reg.showNotification(brandedTitle, {
            body,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            tag: 'study-sphere-alert',
          });
          return;
        }
      }
      new window.Notification(brandedTitle, {
        body,
        icon: '/pwa-192x192.png',
      });
    } catch {
      // Ignore push notification errors
    }
  })();
}

export function makeNotificationId(prefix = 'ntf'): string {
  const invTs = String(Math.max(0, 9999999999999 - Date.now())).padStart(13, '0');
  return `${prefix}_${invTs}_${Math.random().toString(36).slice(2, 7)}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

// Demo localStorage persistence helpers
const DEMO_NOTIF_KEY = (uid: string) => `ss_demo_notifications_${uid}`;
const DEMO_PREFS_KEY = (uid: string) => `ss_demo_notif_prefs_${uid}`;

export function loadDemoNotifications(uid: string): AppNotification[] {
  try {
    const raw = localStorage.getItem(DEMO_NOTIF_KEY(uid));
    if (raw) {
      const parsed = JSON.parse(raw) as AppNotification[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fallback to seed
  }
  const now = Date.now();
  const seeded: AppNotification[] = [
    {
      id: 'demo_ntf_1',
      uid,
      senderUid: 'demo-peer-1',
      senderName: 'OrbitAce',
      category: 'direct_chat',
      title: '1-to-1 message from OrbitAce',
      bodyPreview: 'Hey! Have you revised the mirror formula sign convention numericals for today’s test?',
      sourceScope: 'direct',
      peerUid: 'demo-peer-1',
      targetSection: 'community',
      isRead: false,
      createdAtMs: now - 4 * 60_000,
    },
    {
      id: 'demo_ntf_2',
      uid,
      senderUid: 'demo-peer-3',
      senderName: 'PrismMind',
      category: 'section_chat',
      title: 'Section A Group · PrismMind',
      bodyPreview: 'Shared a quick ray diagram tip in Section A chat — check concave mirror focus cases!',
      sourceScope: 'section',
      roomId: 'demo-section-a',
      targetSection: 'community',
      isRead: false,
      createdAtMs: now - 14 * 60_000,
    },
    {
      id: 'demo_ntf_3',
      uid,
      senderUid: 'demo-teacher',
      senderName: 'Mrs. Kavitha Rao',
      category: 'announcement',
      title: 'School Assignment · Optics & Quadratics',
      bodyPreview: 'Complete both daily 2-chapter practice papers before Friday 6:00 PM with handwritten uploads.',
      sourceScope: 'school',
      targetSection: 'community',
      isRead: false,
      createdAtMs: now - 42 * 60_000,
    },
    {
      id: 'demo_ntf_4',
      uid,
      category: 'planner',
      title: 'Study Goal Reminder · Balance Weak Subject',
      bodyPreview: 'Light — Reflection and Refraction has a 52% score. Watch a 2-min animated explainer video to boost to 95%+.',
      sourceScope: 'study',
      targetSection: 'videos',
      isRead: true,
      createdAtMs: now - 3 * 3600_000,
      readAtMs: now - 2 * 3600_000,
    },
  ];
  saveDemoNotifications(uid, seeded);
  return seeded;
}

export function saveDemoNotifications(uid: string, list: AppNotification[]): void {
  try {
    localStorage.setItem(DEMO_NOTIF_KEY(uid), JSON.stringify(list.slice(0, 120)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDemoNotificationPrefs(uid: string): NotificationPreferences {
  try {
    const raw = localStorage.getItem(DEMO_PREFS_KEY(uid));
    if (raw) {
      return { ...defaultNotificationPreferences(uid), ...(JSON.parse(raw) as Partial<NotificationPreferences>) };
    }
  } catch {
    // ignore
  }
  return defaultNotificationPreferences(uid);
}

export function saveDemoNotificationPrefs(uid: string, prefs: NotificationPreferences): void {
  try {
    localStorage.setItem(DEMO_PREFS_KEY(uid), JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export function subscribeToNotifications(
  uid: string,
  onList: (items: AppNotification[]) => void
): () => void {
  const q = query(
    collection(db, 'users', uid, 'notifications'),
    where('uid', '==', uid),
    limit(120)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AppNotification, 'id'>),
        }))
        .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
      onList(list);
    },
    () => {
      // Keep UI responsive on transient permission or network interruptions
    }
  );
}

export function subscribeToNotificationPreferences(
  uid: string,
  onPrefs: (prefs: NotificationPreferences) => void
): () => void {
  const ref = doc(db, 'users', uid, 'notificationSettings', 'default');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        onPrefs({
          ...defaultNotificationPreferences(uid),
          ...(snap.data() as Partial<NotificationPreferences>),
          uid,
        });
      } else {
        onPrefs(defaultNotificationPreferences(uid));
      }
    },
    () => {
      onPrefs(defaultNotificationPreferences(uid));
    }
  );
}

export async function saveNotificationPreferences(
  uid: string,
  prefs: NotificationPreferences,
  isDemoMode: boolean
): Promise<void> {
  const payload: NotificationPreferences = {
    uid,
    directChat: Boolean(prefs.directChat),
    sectionChat: Boolean(prefs.sectionChat),
    classChat: Boolean(prefs.classChat),
    announcements: Boolean(prefs.announcements),
    materials: Boolean(prefs.materials),
    videos: Boolean(prefs.videos),
    exams: Boolean(prefs.exams),
    evaluations: Boolean(prefs.evaluations),
    planner: Boolean(prefs.planner),
    gamingRewards: prefs.gamingRewards !== false,
    showMessagePreview: Boolean(prefs.showMessagePreview),
    soundEnabled: Boolean(prefs.soundEnabled),
    pushEnabled: Boolean(prefs.pushEnabled),
  };
  if (isDemoMode) {
    saveDemoNotificationPrefs(uid, payload);
    return;
  }
  await setDoc(doc(db, 'users', uid, 'notificationSettings', 'default'), {
    ...payload,
    updatedAt: serverTimestamp(),
  });
}

export async function markNotificationReadInStore(
  uid: string,
  notifId: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid, 'notifications', notifId), {
      isRead: true,
      readAtMs: Date.now(),
    });
  } catch {
    // Ignore transient failures
  }
}

export async function markAllNotificationsReadInStore(
  uid: string,
  unreadIds: string[]
): Promise<void> {
  if (unreadIds.length === 0) return;
  const now = Date.now();
  try {
    for (let i = 0; i < unreadIds.length; i += 350) {
      const batch = writeBatch(db);
      for (const id of unreadIds.slice(i, i + 350)) {
        batch.update(doc(db, 'users', uid, 'notifications', id), {
          isRead: true,
          readAtMs: now,
        });
      }
      await batch.commit();
    }
  } catch {
    // Ignore transient failures
  }
}

export async function clearNotificationHistoryInStore(
  uid: string,
  notifIds: string[]
): Promise<void> {
  if (notifIds.length === 0) return;
  try {
    for (let i = 0; i < notifIds.length; i += 350) {
      const batch = writeBatch(db);
      for (const id of notifIds.slice(i, i + 350)) {
        batch.delete(doc(db, 'users', uid, 'notifications', id));
      }
      await batch.commit();
    }
  } catch {
    for (const id of notifIds) {
      await deleteDoc(doc(db, 'users', uid, 'notifications', id)).catch(() => undefined);
    }
  }
}

export async function dispatchDirectChatNotification(params: {
  sender: UserProfile;
  recipientUid: string;
  previewText: string;
  chatId: string;
}): Promise<void> {
  const { sender, recipientUid, previewText, chatId } = params;
  // Never notify the sender of their own message
  if (!recipientUid || recipientUid === sender.uid || recipientUid.startsWith('demo-')) return;
  const senderName = (sender.nickname || sender.displayName).trim().slice(0, 80) || 'Classmate';
  const id = makeNotificationId('dm');
  try {
    await setDoc(doc(db, 'users', recipientUid, 'notifications', id), {
      id,
      uid: recipientUid,
      senderUid: sender.uid,
      senderName,
      category: 'direct_chat',
      title: `1-to-1 message from ${senderName}`,
      bodyPreview: previewText.trim().slice(0, 220) || 'Sent a new message',
      sourceScope: 'direct',
      sourceId: chatId.slice(0, 128),
      peerUid: sender.uid,
      targetSection: 'community',
      isRead: false,
      createdAtMs: Date.now(),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Best-effort delivery; do not block chat sending
  }
}

export async function dispatchGroupChatNotifications(params: {
  sender: UserProfile;
  scope: 'section' | 'class';
  roomId: string;
  roomLabel: string;
  eligibleRecipientUids: string[];
  previewText: string;
}): Promise<void> {
  const { sender, scope, roomId, roomLabel, eligibleRecipientUids, previewText } = params;
  const senderName = (sender.nickname || sender.displayName).trim().slice(0, 80) || 'Classmate';
  const category: NotificationCategory = scope === 'section' ? 'section_chat' : 'class_chat';
  // Strictly notify eligible members ONLY and NEVER the sender
  const targets = Array.from(
    new Set(
      eligibleRecipientUids.filter(
        (u) => Boolean(u) && u !== sender.uid && !u.startsWith('demo-')
      )
    )
  ).slice(0, 80);
  if (targets.length === 0) return;

  const title = `${roomLabel} · ${senderName}`.slice(0, 160);
  const body = previewText.trim().slice(0, 220) || 'Sent a group message';
  const now = Date.now();

  await Promise.allSettled(
    targets.map((recipientUid) => {
      const id = makeNotificationId(scope === 'section' ? 'sec' : 'cls');
      return setDoc(doc(db, 'users', recipientUid, 'notifications', id), {
        id,
        uid: recipientUid,
        senderUid: sender.uid,
        senderName,
        category,
        title,
        bodyPreview: body,
        sourceScope: scope,
        sourceId: roomId.slice(0, 128),
        roomId: roomId.slice(0, 128),
        targetSection: 'community',
        isRead: false,
        createdAtMs: now,
        createdAt: serverTimestamp(),
      });
    })
  );
}

export async function dispatchSchoolAnnouncementNotifications(params: {
  sender: UserProfile;
  recipientUids: string[];
  announcementTitle: string;
  announcementBody: string;
  announcementType: 'announcement' | 'assignment' | 'assessment';
}): Promise<void> {
  const { sender, recipientUids, announcementTitle, announcementBody, announcementType } = params;
  const senderName = (sender.displayName || sender.nickname || 'Faculty').trim().slice(0, 80);
  const targets = Array.from(
    new Set(recipientUids.filter((u) => Boolean(u) && u !== sender.uid && !u.startsWith('demo-')))
  ).slice(0, 100);
  if (targets.length === 0) return;

  const prefix =
    announcementType === 'assignment'
      ? 'New Assignment'
      : announcementType === 'assessment'
        ? 'New Assessment'
        : 'School Announcement';
  const now = Date.now();
  await Promise.allSettled(
    targets.map((recipientUid) => {
      const id = makeNotificationId('ann');
      return setDoc(doc(db, 'users', recipientUid, 'notifications', id), {
        id,
        uid: recipientUid,
        senderUid: sender.uid,
        senderName,
        category: 'announcement',
        title: `${prefix}: ${announcementTitle}`.slice(0, 160),
        bodyPreview: announcementBody.trim().slice(0, 220),
        sourceScope: 'school',
        targetSection: 'community',
        isRead: false,
        createdAtMs: now,
        createdAt: serverTimestamp(),
      });
    })
  );
}

export async function createSelfStudyNotification(params: {
  uid: string;
  category: NotificationCategory;
  title: string;
  bodyPreview: string;
  targetSection: NavSectionId;
  sourceId?: string;
  prefs: NotificationPreferences;
  isDemoMode: boolean;
}): Promise<AppNotification | null> {
  const { uid, category, title, bodyPreview, targetSection, sourceId, prefs, isDemoMode } = params;
  if (category === 'direct_chat' || category === 'section_chat' || category === 'class_chat') {
    return null;
  }
  if (!isCategoryEnabledInPrefs(prefs, category)) {
    return null;
  }
  const id = makeNotificationId('evt');
  const now = Date.now();
  const isGamingCat =
    category === 'badge' ||
    category === 'level_up' ||
    category === 'daily_mission' ||
    category === 'coin_reward' ||
    category === 'friend_battle' ||
    category === 'squad_challenge' ||
    category === 'tournament';
  const notif: AppNotification = {
    id,
    uid,
    category,
    title: title.slice(0, 160),
    bodyPreview: bodyPreview.slice(0, 220),
    sourceScope: category === 'announcement' ? 'school' : isGamingCat ? 'rewards' : 'study',
    ...(sourceId ? { sourceId: sourceId.slice(0, 128) } : {}),
    targetSection,
    isRead: false,
    createdAtMs: now,
  };
  if (isDemoMode) {
    const existing = loadDemoNotifications(uid);
    saveDemoNotifications(uid, [notif, ...existing]);
    const isReminderEngineEvent = Boolean(
      sourceId &&
        (sourceId.startsWith('exam_due_') ||
          sourceId.startsWith('plan_') ||
          sourceId.startsWith('daily_') ||
          sourceId.startsWith('rem_'))
    );
    if (!isReminderEngineEvent) {
      triggerNotificationChime(prefs);
      emitStudySphereNotice({
        id: notif.sourceId || notif.id,
        title: notif.title,
        body: notif.bodyPreview,
        categoryLabel: notif.category.replace(/_/g, ' '),
        targetSection: notif.targetSection,
        notif,
      });
    }
    return notif;
  }
  try {
    await setDoc(doc(db, 'users', uid, 'notifications', id), {
      ...notif,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Best-effort notification creation
  }
  return notif;
}

export async function dispatchQuizBattleNotification(params: {
  sender: UserProfile;
  recipientUid: string;
  battleId: string;
  roomCode: string;
  subject: string;
}): Promise<void> {
  const { sender, recipientUid, battleId, roomCode, subject } = params;
  if (!recipientUid || recipientUid === sender.uid || recipientUid.startsWith('demo-')) return;
  const senderName = (sender.nickname || sender.displayName).trim().slice(0, 80) || 'Classmate';
  const id = makeNotificationId('bat');
  try {
    await setDoc(doc(db, 'users', recipientUid, 'notifications', id), {
      id,
      uid: recipientUid,
      senderUid: sender.uid,
      senderName,
      category: 'friend_battle',
      title: `Quiz Battle Challenge from ${senderName}`,
      bodyPreview: `${subject} live duel ready! Use room code ${roomCode} in Rewards & Quests to join.`,
      sourceScope: 'rewards',
      sourceId: roomCode.slice(0, 24),
      roomId: battleId.slice(0, 128),
      targetSection: 'rewards',
      isRead: false,
      createdAtMs: Date.now(),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Best-effort notification invite
  }
}

export async function dispatchOwnerMistakeNotification(params: {
  ownerUid: string;
  sender: UserProfile;
  report: {
    id: string;
    category: string;
    severity: string;
    section: string;
    subject?: string;
    title: string;
    description: string;
  };
}): Promise<void> {
  const { ownerUid, sender, report } = params;
  if (!ownerUid || ownerUid.startsWith('demo-')) return;
  const senderName = (sender.displayName || sender.nickname || 'User').trim().slice(0, 80);
  const notifId = `err_${report.id}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const severityTag = report.severity === 'high' ? '[URGENT] ' : report.severity === 'medium' ? '[Check] ' : '';
  const subjectPart = report.subject ? ` (${report.subject})` : '';
  const title = `${severityTag}Mistake in ${report.section}${subjectPart}: ${report.title}`.slice(0, 160);
  const bodyPreview = `${senderName} (${sender.role}): ${report.description}`.slice(0, 220);

  try {
    await setDoc(doc(db, 'users', ownerUid, 'notifications', notifId), {
      id: notifId,
      uid: ownerUid,
      ...(sender.uid !== ownerUid ? { senderUid: sender.uid } : {}),
      senderName,
      category: 'mistake_report',
      title,
      bodyPreview,
      sourceScope: 'system',
      sourceId: report.id.slice(0, 128),
      targetSection: 'notifications',
      isRead: false,
      createdAtMs: Date.now(),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Best-effort delivery; Owner Console live listener also picks up open reports
  }
}


