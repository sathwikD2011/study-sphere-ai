import { useCallback, useEffect, useState } from 'react';
import { isSoundMuted } from './gameAudio';
import { computeDaysLeftToExam } from './examScheduleService';
import { emitStudySphereNotice } from './notificationService';
import type { StudyPlanItem, UpcomingExamSchedule } from '../types/studySphere';

export type ReminderRepeat = 'once' | 'daily' | 'weekdays';

export interface StudyReminder {
  id: string;
  uid: string;
  title: string;
  subject?: string;
  date: string; // YYYY-MM-DD (used when repeat === 'once')
  time: string; // HH:MM (24h)
  repeat: ReminderRepeat;
  enabled: boolean;
  linkedPlanId?: string;
  createdAt: string;
}

export interface NotificationSettings {
  notificationsEnabled: boolean;
  dailyStudyReminderEnabled: boolean;
  dailyStudyReminderTime: string;
  planLeadMinutes: 0 | 5 | 10 | 15 | 30;
  soundChimeEnabled: boolean;
}

export interface ReminderAlert {
  id: string;
  title: string;
  body: string;
  subject?: string;
  firedAt: string;
  source: 'custom' | 'planner' | 'daily' | 'exam' | 'test';
}

export type BrowserPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

const REMINDERS_PREFIX = 'ss_study_reminders_v1_';
const SETTINGS_PREFIX = 'ss_notif_settings_v1_';
const FIRED_PREFIX = 'ss_notif_fired_v1_';
const CHANGE_EVENT = 'ss-study-reminders-updated';

const DEFAULT_SETTINGS: NotificationSettings = {
  notificationsEnabled: false,
  dailyStudyReminderEnabled: true,
  dailyStudyReminderTime: '18:00',
  planLeadMinutes: 10,
  soundChimeEnabled: true,
};

export function getLocalDateStr(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getMinutesOfDay(hhmm: string): number | null {
  const m = hhmm.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (!Number.isFinite(h) || !Number.isFinite(min) || h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

export function getNotificationPermissionState(): BrowserPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return window.Notification.permission;
}

export function loadStudyReminders(uid: string): StudyReminder[] {
  if (!uid || typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(`${REMINDERS_PREFIX}${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StudyReminder[]) : [];
  } catch {
    return [];
  }
}

export function saveStudyReminders(uid: string, list: StudyReminder[]): void {
  if (!uid || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${REMINDERS_PREFIX}${uid}`, JSON.stringify(list.slice(0, 120)));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { uid } }));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadNotificationSettings(uid: string): NotificationSettings {
  if (!uid || typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(`${SETTINGS_PREFIX}${uid}`);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<NotificationSettings>;
    const lead = parsed.planLeadMinutes;
    return {
      notificationsEnabled: Boolean(parsed.notificationsEnabled),
      dailyStudyReminderEnabled:
        typeof parsed.dailyStudyReminderEnabled === 'boolean' ? parsed.dailyStudyReminderEnabled : true,
      dailyStudyReminderTime:
        typeof parsed.dailyStudyReminderTime === 'string' && getMinutesOfDay(parsed.dailyStudyReminderTime) !== null
          ? parsed.dailyStudyReminderTime
          : '18:00',
      planLeadMinutes: lead === 0 || lead === 5 || lead === 10 || lead === 15 || lead === 30 ? lead : 10,
      soundChimeEnabled: typeof parsed.soundChimeEnabled === 'boolean' ? parsed.soundChimeEnabled : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveNotificationSettings(uid: string, settings: NotificationSettings): void {
  if (!uid || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${SETTINGS_PREFIX}${uid}`, JSON.stringify(settings));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { uid } }));
  } catch {
    // Ignore storage quota errors
  }
}

function loadFiredKeys(uid: string): Record<string, number> {
  if (!uid || typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(`${FIRED_PREFIX}${uid}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function markKeyFired(uid: string, key: string): void {
  if (!uid || typeof window === 'undefined') return;
  try {
    const existing = loadFiredKeys(uid);
    existing[key] = Date.now();
    const entries = Object.entries(existing)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 150);
    window.localStorage.setItem(`${FIRED_PREFIX}${uid}`, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Ignore storage errors
  }
}

export function playReminderChime(): void {
  if (typeof window === 'undefined' || isSoundMuted()) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [587.33, 880]; // gentle D5 -> A5 chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.38);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 900);
  } catch {
    // Ignore audio context restrictions
  }
}

export async function showBrowserStudyNotification(
  title: string,
  body: string,
  tag = 'study-sphere-reminder'
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (window.Notification.permission !== 'granted') return false;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 1200)),
      ]);
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(title, {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag,
        });
        return true;
      }
    }
  } catch {
    // Fall back to standard Notification API below
  }

  try {
    new window.Notification(title, {
      body,
      icon: '/pwa-192x192.png',
      tag,
    });
    return true;
  } catch {
    return false;
  }
}

export async function requestStudyNotificationPermission(
  uid: string
): Promise<{ ok: boolean; permission: BrowserPermissionState; message: string }> {
  const current = loadNotificationSettings(uid);
  saveNotificationSettings(uid, { ...current, notificationsEnabled: true });
  playReminderChime();
  emitStudySphereNotice({
    id: `ss_enabled_${Date.now()}`,
    title: 'Study Sphere Alerts Activated',
    body: 'Study Sphere will notify you directly inside the app for reminders, chats, exams, and rewards.',
    categoryLabel: 'App Alerts',
    targetSection: 'notifications',
  });
  return {
    ok: true,
    permission: getNotificationPermissionState(),
    message: 'Study Sphere app alerts enabled! Reminders and updates will appear directly inside the app.',
  };
}

export async function requestBrowserOsPushPermission(
  uid: string
): Promise<{ ok: boolean; permission: BrowserPermissionState; message: string }> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      ok: false,
      permission: 'unsupported',
      message: 'This browser does not support background OS push banners; Study Sphere in-app alerts remain active.',
    };
  }
  let perm: NotificationPermission = window.Notification.permission;
  if (perm === 'default') {
    try {
      perm = await window.Notification.requestPermission();
    } catch {
      perm = window.Notification.permission;
    }
  }
  const current = loadNotificationSettings(uid);
  saveNotificationSettings(uid, { ...current, notificationsEnabled: true });
  if (perm === 'granted') {
    await showBrowserStudyNotification(
      'Study Sphere Background Alerts Enabled',
      'Optional background alerts are now connected for minimized windows.',
      'ss-os-enabled'
    );
    return {
      ok: true,
      permission: 'granted',
      message: 'Optional browser OS push enabled.',
    };
  }
  return {
    ok: false,
    permission: perm,
    message: 'Browser OS push skipped — Study Sphere direct in-app alerts stay active.',
  };
}

export function useStudyReminders(uid?: string) {
  const [reminders, setReminders] = useState<StudyReminder[]>(() => (uid ? loadStudyReminders(uid) : []));
  const [settings, setSettings] = useState<NotificationSettings>(() =>
    uid ? loadNotificationSettings(uid) : DEFAULT_SETTINGS
  );
  const [permission, setPermission] = useState<BrowserPermissionState>(() => getNotificationPermissionState());

  const refresh = useCallback(() => {
    if (!uid) {
      setReminders([]);
      setSettings(DEFAULT_SETTINGS);
      return;
    }
    setReminders(loadStudyReminders(uid));
    setSettings(loadNotificationSettings(uid));
    setPermission(getNotificationPermissionState());
  }, [uid]);

  useEffect(() => {
    refresh();
    const onChange = () => refresh();
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener('storage', onChange);
    window.addEventListener('focus', onChange);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onChange);
      window.removeEventListener('storage', onChange);
      window.removeEventListener('focus', onChange);
    };
  }, [refresh]);

  const addReminder = useCallback(
    (input: Omit<StudyReminder, 'id' | 'uid' | 'createdAt'>) => {
      if (!uid) return null;
      const item: StudyReminder = {
        ...input,
        id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        uid,
        createdAt: new Date().toISOString(),
      };
      const next = [item, ...loadStudyReminders(uid)];
      saveStudyReminders(uid, next);
      setReminders(next);
      return item;
    },
    [uid]
  );

  const toggleReminder = useCallback(
    (id: string) => {
      if (!uid) return;
      const next = loadStudyReminders(uid).map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r));
      saveStudyReminders(uid, next);
      setReminders(next);
    },
    [uid]
  );

  const deleteReminder = useCallback(
    (id: string) => {
      if (!uid) return;
      const next = loadStudyReminders(uid).filter((r) => r.id !== id);
      saveStudyReminders(uid, next);
      setReminders(next);
    },
    [uid]
  );

  const updateSettings = useCallback(
    (patch: Partial<NotificationSettings>) => {
      if (!uid) return;
      const merged = { ...loadNotificationSettings(uid), ...patch };
      saveNotificationSettings(uid, merged);
      setSettings(merged);
    },
    [uid]
  );

  const enableNotifications = useCallback(async () => {
    if (!uid) {
      return {
        ok: false,
        permission: getNotificationPermissionState(),
        message: 'Sign in or enter Demo Mode first to save notification preferences.',
      };
    }
    const res = await requestStudyNotificationPermission(uid);
    refresh();
    return res;
  }, [uid, refresh]);

  const sendTestNotification = useCallback(
    async (onInAppToast?: (alert: ReminderAlert) => void) => {
      const title = 'Study Sphere Reminder Check';
      const body = 'Your Study Sphere alerts, exam countdowns, and daily chimes are running directly inside the app.';
      if (settings.soundChimeEnabled) {
        playReminderChime();
      }
      emitStudySphereNotice({
        id: `ss_test_${Date.now()}`,
        title,
        body,
        categoryLabel: 'App Alert',
        targetSection: 'notifications',
      });
      onInAppToast?.({
        id: `test_${Date.now()}`,
        title,
        body,
        firedAt: new Date().toISOString(),
        source: 'test',
      });
      return true;
    },
    [settings.soundChimeEnabled]
  );

  return {
    reminders,
    settings,
    permission,
    addReminder,
    toggleReminder,
    deleteReminder,
    updateSettings,
    enableNotifications,
    sendTestNotification,
  };
}

export function useStudyReminderEngine({
  uid,
  studyPlans,
  upcomingExams = [],
  onAlert,
}: {
  uid?: string;
  studyPlans: StudyPlanItem[];
  upcomingExams?: UpcomingExamSchedule[];
  onAlert: (alert: ReminderAlert) => void;
}) {
  useEffect(() => {
    if (!uid) return;

    const evaluate = () => {
      const now = new Date();
      const todayStr = getLocalDateStr(now);
      const dayOfWeek = now.getDay(); // 0=Sun..6=Sat
      const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;
      const nowMinutes = now.getHours() * 60 + now.getMinutes();

      const settings = loadNotificationSettings(uid);
      const reminders = loadStudyReminders(uid);
      const fired = loadFiredKeys(uid);

      const trigger = (
        dedupeKey: string,
        title: string,
        body: string,
        source: ReminderAlert['source'],
        subject?: string
      ) => {
        if (fired[dedupeKey]) return;
        markKeyFired(uid, dedupeKey);
        fired[dedupeKey] = Date.now();
        if (settings.soundChimeEnabled) {
          playReminderChime();
        }
        emitStudySphereNotice({
          id: dedupeKey,
          title,
          body,
          categoryLabel: source === 'exam' ? 'Exam Countdown' : source === 'planner' ? 'Study Schedule' : 'Study Reminder',
          targetSection: 'planner',
        });
        onAlert({
          id: dedupeKey,
          title,
          body,
          subject,
          firedAt: new Date().toISOString(),
          source,
        });
      };

      // 1. Custom student reminders
      for (const r of reminders) {
        if (!r.enabled) continue;
        const appliesToday =
          r.repeat === 'daily' ||
          (r.repeat === 'weekdays' && isWeekday) ||
          (r.repeat === 'once' && r.date === todayStr);
        if (!appliesToday) continue;

        const targetMins = getMinutesOfDay(r.time);
        if (targetMins === null) continue;
        if (nowMinutes >= targetMins && nowMinutes <= targetMins + 2) {
          const key = `rem_${r.id}_${todayStr}_${r.time}`;
          trigger(
            key,
            r.subject ? `${r.subject} Reminder` : 'Study Reminder',
            `${r.title} (Scheduled ${r.time})`,
            'custom',
            r.subject
          );
        }
      }

      // 2. Upcoming Exam Date Countdown Reminders (always active for exams with reminderEnabled)
      for (const ex of upcomingExams) {
        if (!ex.reminderEnabled) continue;
        const meta = computeDaysLeftToExam(ex.examDate, ex.examTime);
        if (meta.status === 'past') continue;
        const thresholds =
          Array.isArray(ex.reminderDaysBefore) && ex.reminderDaysBefore.length > 0
            ? ex.reminderDaysBefore
            : [14, 7, 3, 1, 0];
        if (!thresholds.includes(meta.daysLeft) && meta.daysLeft > 2) continue;

        const key = `exam_due_${ex.id}_${todayStr}_d${meta.daysLeft}`;
        const chCount = (ex.syllabusChapters || []).length;
        const chaptersSummary =
          chCount > 0 ? `${chCount} syllabus chapter${chCount === 1 ? '' : 's'}` : 'syllabus ready';
        const urgencyText =
          meta.daysLeft === 0
            ? `is TODAY at ${ex.examTime || '09:00'}! Do a quick formula scan.`
            : meta.daysLeft === 1
              ? `is TOMORROW (${ex.examDate})! Revise weak topics & attempt 1 timed chapter check.`
              : `is in ${meta.daysLeft} days (${ex.examDate}) — practice your ${chaptersSummary}.`;

        trigger(
          key,
          `Exam Reminder: ${ex.subject} · ${ex.examName}`,
          `${ex.subject} (${ex.examName}) ${urgencyText}`,
          'exam',
          ex.subject
        );
      }

      // 3. Scheduled Study Planner blocks (when notifications are enabled)
      if (settings.notificationsEnabled) {
        for (const task of studyPlans) {
          if (task.completed || task.date !== todayStr) continue;
          const startMins = getMinutesOfDay(task.startTime);
          if (startMins === null) continue;
          const notifyAtMins = Math.max(0, startMins - settings.planLeadMinutes);
          if (nowMinutes >= notifyAtMins && nowMinutes <= startMins + 1) {
            const key = `plan_${task.id}_${todayStr}_${task.startTime}`;
            const leadText =
              settings.planLeadMinutes > 0 && nowMinutes < startMins
                ? `Starts in ${startMins - nowMinutes} min (${task.startTime})`
                : `Scheduled now (${task.startTime})`;
            trigger(
              key,
              `Upcoming Study Block: ${task.subject}`,
              `${task.chapterTitle} — ${leadText}`,
              'planner',
              task.subject
            );
          }
        }

        // 4. Daily study habit reminder
        if (settings.dailyStudyReminderEnabled) {
          const dailyMins = getMinutesOfDay(settings.dailyStudyReminderTime);
          if (dailyMins !== null && nowMinutes >= dailyMins && nowMinutes <= dailyMins + 2) {
            const key = `daily_${todayStr}_${settings.dailyStudyReminderTime}`;
            trigger(
              key,
              'Daily Study Sphere Check-In',
              'Time for your daily revision, flashcards, or 2-chapter practice exam to grow your streak!',
              'daily'
            );
          }
        }
      }
    };

    evaluate();
    const interval = window.setInterval(evaluate, 15_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') evaluate();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [uid, studyPlans, upcomingExams, onAlert]);
}
