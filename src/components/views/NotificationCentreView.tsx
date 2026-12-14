import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BellOff,
  BellRing,
  BookOpen,
  Calendar,
  CheckCheck,
  ClipboardCheck,
  Coins,
  Eye,
  EyeOff,
  Film,
  Inbox,
  Megaphone,
  MessageCircle,
  MessageSquare,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  emitStudySphereNotice,
  getDisplayNotificationPreview,
  triggerNotificationChime,
} from '../../lib/notificationService';
import { requestBrowserOsPushPermission } from '../../lib/studyReminders';
import type {
  AppNotification,
  NotificationCategory,
  NotificationPreferences,
} from '../../types/studySphere';

interface NotificationCentreViewProps {
  uid?: string;
  notifications: AppNotification[];
  preferences: NotificationPreferences;
  isOwner?: boolean;
  openHelpReportsCount?: number;
  onSendTestAlert?: () => void;
  onOpenOwnerInbox?: () => void;
  onMarkRead: (notifId: string) => Promise<void> | void;
  onMarkAllRead: () => Promise<void> | void;
  onClearHistory: () => Promise<void> | void;
  onUpdatePreferences: (patch: Partial<NotificationPreferences>) => Promise<void> | void;
  onOpenNotificationSource: (notif: AppNotification) => void;
}

type FilterTab =
  | 'all'
  | 'unread'
  | 'read'
  | 'mistake_reports'
  | 'direct_chat'
  | 'section_groups'
  | 'announcements'
  | 'study_exams'
  | 'rewards';

function formatNotifTimestamp(ms: number): string {
  if (!ms) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(ms).toLocaleDateString();
}

function getCategoryMeta(category: NotificationCategory): {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeCls: string;
} {
  switch (category) {
    case 'direct_chat':
      return {
        label: '1-to-1 Chat',
        icon: MessageCircle,
        badgeCls: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
      };
    case 'section_chat':
      return {
        label: 'Section Group',
        icon: MessageSquare,
        badgeCls: 'border-indigo-500/35 bg-indigo-500/12 text-indigo-700 dark:text-indigo-300',
      };
    case 'class_chat':
      return {
        label: 'Class Group',
        icon: MessageSquare,
        badgeCls: 'border-sky-500/35 bg-sky-500/12 text-sky-700 dark:text-sky-300',
      };
    case 'announcement':
      return {
        label: 'School Announcement',
        icon: Megaphone,
        badgeCls: 'border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300',
      };
    case 'material':
      return {
        label: 'Study Material',
        icon: BookOpen,
        badgeCls: 'border-violet-500/35 bg-violet-500/12 text-violet-700 dark:text-violet-300',
      };
    case 'video':
      return {
        label: 'AI Video Lesson',
        icon: Film,
        badgeCls: 'border-cyan-500/35 bg-cyan-500/12 text-cyan-700 dark:text-cyan-300',
      };
    case 'exam':
    case 'evaluation':
      return {
        label: category === 'evaluation' ? 'AI Evaluation' : 'Exam Alert',
        icon: ClipboardCheck,
        badgeCls: 'border-rose-500/35 bg-rose-500/12 text-rose-700 dark:text-rose-300',
      };
    case 'planner':
      return {
        label: 'Planner & Goals',
        icon: Calendar,
        badgeCls: 'border-teal-500/35 bg-teal-500/12 text-teal-700 dark:text-teal-300',
      };
    case 'friend_battle':
      return {
        label: 'Quiz Battle Invite',
        icon: Swords,
        badgeCls: 'border-rose-500/35 bg-rose-500/12 text-rose-700 dark:text-rose-300',
      };
    case 'squad_challenge':
    case 'tournament':
      return {
        label: category === 'tournament' ? 'Tournament' : 'Squad Challenge',
        icon: Users,
        badgeCls: 'border-indigo-500/35 bg-indigo-500/12 text-indigo-700 dark:text-indigo-300',
      };
    case 'badge':
    case 'level_up':
    case 'tournament' as never:
      return {
        label: category === 'level_up' ? 'Level Up' : 'Achievement Badge',
        icon: Trophy,
        badgeCls: 'border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300',
      };
    case 'daily_mission':
    case 'coin_reward':
      return {
        label: category === 'coin_reward' ? 'Sphere Coins' : 'Daily Mission',
        icon: Coins,
        badgeCls: 'border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300',
      };
    case 'mistake_report':
      return {
        label: 'Mistake Report',
        icon: AlertTriangle,
        badgeCls: 'border-rose-500/40 bg-rose-500/12 text-rose-700 dark:text-rose-300',
      };
    default:
      return {
        label: 'Update',
        icon: Sparkles,
        badgeCls: 'border-slate-400/35 bg-slate-500/10 text-slate-700 dark:text-slate-300',
      };
  }
}

export const NotificationCentreView: React.FC<NotificationCentreViewProps> = ({
  uid,
  notifications,
  preferences,
  isOwner = false,
  openHelpReportsCount = 0,
  onSendTestAlert,
  onOpenOwnerInbox,
  onMarkRead,
  onMarkAllRead,
  onClearHistory,
  onUpdatePreferences,
  onOpenNotificationSource,
}) => {
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [showPrefs, setShowPrefs] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const counts = useMemo(() => {
    const unread = notifications.filter((n) => !n.isRead).length;
    const read = notifications.filter((n) => n.isRead).length;
    const mistakeReports = notifications.filter((n) => n.category === 'mistake_report').length;
    const direct = notifications.filter((n) => n.category === 'direct_chat').length;
    const groups = notifications.filter(
      (n) => n.category === 'section_chat' || n.category === 'class_chat'
    ).length;
    const announcements = notifications.filter((n) => n.category === 'announcement').length;
    const studyExams = notifications.filter((n) =>
      ['material', 'video', 'exam', 'evaluation', 'planner', 'system'].includes(n.category)
    ).length;
    const rewards = notifications.filter((n) =>
      ['badge', 'level_up', 'daily_mission', 'coin_reward', 'friend_battle', 'squad_challenge', 'tournament'].includes(n.category)
    ).length;
    return {
      all: notifications.length,
      unread,
      read,
      mistakeReports,
      direct,
      groups,
      announcements,
      studyExams,
      rewards,
    };
  }, [notifications]);

  const filteredList = useMemo(() => {
    switch (filterTab) {
      case 'unread':
        return notifications.filter((n) => !n.isRead);
      case 'read':
        return notifications.filter((n) => n.isRead);
      case 'mistake_reports':
        return notifications.filter((n) => n.category === 'mistake_report');
      case 'direct_chat':
        return notifications.filter((n) => n.category === 'direct_chat');
      case 'section_groups':
        return notifications.filter(
          (n) => n.category === 'section_chat' || n.category === 'class_chat'
        );
      case 'announcements':
        return notifications.filter((n) => n.category === 'announcement');
      case 'study_exams':
        return notifications.filter((n) =>
          ['material', 'video', 'exam', 'evaluation', 'planner', 'system'].includes(n.category)
        );
      case 'rewards':
        return notifications.filter((n) =>
          ['badge', 'level_up', 'daily_mission', 'coin_reward', 'friend_battle', 'squad_challenge', 'tournament'].includes(n.category)
        );
      default:
        return notifications;
    }
  }, [notifications, filterTab]);

  const FILTER_TABS: Array<{ id: FilterTab; label: string; count: number; highlightUnread?: boolean }> = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'unread', label: 'Unread', count: counts.unread, highlightUnread: counts.unread > 0 },
    ...(isOwner || counts.mistakeReports > 0
      ? [{ id: 'mistake_reports' as const, label: 'Mistake Reports', count: counts.mistakeReports, highlightUnread: counts.mistakeReports > 0 }]
      : []),
    { id: 'read', label: 'Read', count: counts.read },
    { id: 'direct_chat', label: 'Individual Chats', count: counts.direct },
    { id: 'section_groups', label: 'Section & Class Groups', count: counts.groups },
    { id: 'announcements', label: 'School Announcements', count: counts.announcements },
    { id: 'study_exams', label: 'Study & Exams', count: counts.studyExams },
    { id: 'rewards', label: 'Rewards & Duels', count: counts.rewards },
  ];

  const handleToggleOptionalOsPush = async () => {
    if (preferences.pushEnabled) {
      await onUpdatePreferences({ pushEnabled: false });
      setStatusNotice('Optional Browser OS push turned off — Study Sphere in-app alert cards remain active.');
      return;
    }
    const res = await requestBrowserOsPushPermission(uid || preferences.uid || 'guest');
    await onUpdatePreferences({ pushEnabled: res.ok });
    setStatusNotice(res.message);
  };

  const handleTestAppAlert = () => {
    if (onSendTestAlert) {
      onSendTestAlert();
    } else {
      triggerNotificationChime(preferences);
      emitStudySphereNotice({
        id: `ss_test_${Date.now()}`,
        title: 'Study Sphere Alert Check',
        body: 'Alerts appear directly inside Study Sphere with sound & badges — no Google/Chrome popup needed.',
        categoryLabel: 'App Alerts',
        targetSection: 'notifications',
      });
    }
    setStatusNotice('Sent a live Study Sphere in-app alert to the top-right dock.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <BellRing className="w-6 h-6 text-indigo-500" />
            Notification Centre
            {counts.unread > 0 && (
              <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-full bg-red-600 text-white text-xs font-bold tabular-nums shadow-sm">
                {counts.unread} unread
              </span>
            )}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time alerts for 1-to-1 chats, section groups, announcements, exams, and AI evaluations. Badges clear only when you read them.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTestAppAlert}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/12 px-3 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            Test App Alert
          </button>
          {isOwner && onOpenOwnerInbox && (
            <button
              type="button"
              onClick={onOpenOwnerInbox}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/12 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-200 hover:bg-amber-500/20 cursor-pointer"
            >
              <Inbox className="w-4 h-4" />
              Owner Mistake Inbox
              {openHelpReportsCount > 0 && (
                <span className="rounded-full bg-red-600 text-white px-1.5 py-0.5 text-[10px] font-bold tabular-nums">
                  {openHelpReportsCount}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            disabled={counts.unread === 0 || busyAction}
            onClick={async () => {
              setBusyAction(true);
              try {
                await onMarkAllRead();
              } finally {
                setBusyAction(false);
              }
            }}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-45 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All Read
          </button>

          <button
            type="button"
            onClick={() => setShowPrefs((p) => !p)}
            className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
              showPrefs
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Preferences
          </button>

          <button
            type="button"
            disabled={notifications.length === 0 || busyAction}
            onClick={() => setConfirmClearOpen(true)}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 disabled:opacity-45 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear History
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="rounded-xl border border-indigo-500/35 bg-indigo-500/10 px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-indigo-800 dark:text-indigo-200">
          <span>{statusNotice}</span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="p-1 rounded hover:bg-indigo-500/15 cursor-pointer"
            aria-label="Dismiss status notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Notification Preferences Drawer */}
      {showPrefs && (
        <section className="ss-glass-panel rounded-2xl p-5 space-y-4 ss-pop">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Notification & Privacy Preferences
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Study Sphere sends branded in-app popups, sound chimes, and badge alerts directly inside the app — no Google or Chrome popups required.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPrefs(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              aria-label="Close preferences"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {(
              [
                { key: 'directChat', label: '1-to-1 Direct Chat Alerts' },
                { key: 'sectionChat', label: 'Section Group Alerts' },
                { key: 'classChat', label: 'Class Group Concept Alerts' },
                { key: 'announcements', label: 'School Announcements' },
                { key: 'materials', label: 'New Study Materials & Notes' },
                { key: 'videos', label: 'New Educational Videos' },
                { key: 'exams', label: 'Exam Schedule Reminders' },
                { key: 'evaluations', label: 'AI Evaluation Results' },
                { key: 'planner', label: 'Study Goals & Planner Alerts' },
                { key: 'gamingRewards', label: 'Badges, Level-Ups & Quiz Battles' },
                { key: 'soundEnabled', label: 'Notification Alert Chime' },
              ] as const
            ).map(({ key, label }) => {
              const enabled = key === 'gamingRewards' ? preferences[key] !== false : Boolean(preferences[key]);
              return (
                <label
                  key={key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/60 px-3 py-2.5 cursor-pointer"
                >
                  <span className="font-medium text-slate-800 dark:text-slate-200">{label}</span>
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => void onUpdatePreferences({ [key]: e.target.checked })}
                    className="h-4 w-4 accent-indigo-600 cursor-pointer"
                  />
                </label>
              );
            })}

            <label className="flex items-center justify-between gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2.5 cursor-pointer">
              <span className="font-semibold text-indigo-800 dark:text-indigo-200 flex items-center gap-1.5">
                {preferences.showMessagePreview ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                Show Chat Message Previews
              </span>
              <input
                type="checkbox"
                checked={preferences.showMessagePreview}
                onChange={(e) => void onUpdatePreferences({ showMessagePreview: e.target.checked })}
                className="h-4 w-4 accent-indigo-600 cursor-pointer"
              />
            </label>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/60 px-3 py-2.5">
              <div>
                <div className="font-medium text-slate-800 dark:text-slate-200">
                  Optional Browser OS Push
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  Off by default (in-app cards always active)
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleToggleOptionalOsPush()}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer shrink-0 ${
                  preferences.pushEnabled
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                {preferences.pushEnabled ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {FILTER_TABS.map((t) => {
          const active = filterTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilterTab(t.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold tabular-nums ${
                  t.highlightUnread
                    ? 'bg-red-600 text-white'
                    : active
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Notification List */}
      {filteredList.length === 0 ? (
        <div className="ss-glass-panel rounded-2xl p-10 text-center space-y-2">
          <BellOff className="w-9 h-9 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-800 dark:text-white">
            {filterTab === 'unread' ? 'You are all caught up — zero unread notifications!' : 'No notifications in this view'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            New 1-to-1 messages, section group updates, school announcements, and study reminders appear here in real time.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredList.map((notif) => {
            const meta = getCategoryMeta(notif.category);
            const Icon = meta.icon;
            const preview = getDisplayNotificationPreview(notif, preferences);
            return (
              <div
                key={notif.id}
                className={`ss-glass-panel rounded-2xl p-4 transition-all ${
                  !notif.isRead
                    ? 'border-red-500/45 bg-white/95 dark:bg-slate-900/90 shadow-md'
                    : 'opacity-85'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="relative mt-0.5 shrink-0">
                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${meta.badgeCls}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      {!notif.isRead && (
                        <span
                          aria-label="Unread notification"
                          className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-600 ring-2 ring-white dark:ring-slate-950"
                        />
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeCls}`}>
                          {meta.label}
                        </span>
                        {notif.senderName && (
                          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                            From {notif.senderName}
                          </span>
                        )}
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatNotifTimestamp(notif.createdAtMs)}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {notif.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {preview}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 sm:pl-3">
                    {!notif.isRead && (
                      <button
                        type="button"
                        onClick={() => void onMarkRead(notif.id)}
                        className="min-h-[36px] rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Mark as read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (!notif.isRead) void onMarkRead(notif.id);
                        onOpenNotificationSource(notif);
                      }}
                      className="min-h-[36px] rounded-xl ss-btn-primary px-3.5 py-1.5 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      Open Source
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* In-App Confirmation Modal for Clear Notification History */}
      {confirmClearOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="ss-glass-panel rounded-2xl max-w-md w-full p-5 space-y-4 bg-white dark:bg-slate-900 ss-pop">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Clear Notification History?
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              This removes all {notifications.length} notifications from your Notification Centre and resets unread red badges to zero. Your chat messages, assignments, and exam records remain untouched.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={async () => {
                  setBusyAction(true);
                  try {
                    await onClearHistory();
                    setConfirmClearOpen(false);
                  } finally {
                    setBusyAction(false);
                  }
                }}
                className="min-h-[38px] rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                Clear All Notifications
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
