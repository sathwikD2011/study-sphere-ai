import React, { useEffect, useState } from 'react';
import { ArrowRight, Bell, X } from 'lucide-react';
import type { AppNotification, NavSectionId } from '../types/studySphere';
import { StudySphereLogoMark } from './StudySphereLogo';

export interface StudySphereToastItem {
  id: string;
  title: string;
  body: string;
  categoryLabel?: string;
  senderName?: string;
  targetSection?: NavSectionId;
  notif?: AppNotification;
  createdAtMs: number;
}

interface StudySphereNotificationDockProps {
  toasts: StudySphereToastItem[];
  onDismiss: (id: string) => void;
  onOpenToast: (toast: StudySphereToastItem) => void;
}

export const StudySphereNotificationDock: React.FC<StudySphereNotificationDockProps> = ({
  toasts,
  onDismiss,
  onOpenToast,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((toast) => {
      if (hoveredId === toast.id) return null;
      return window.setTimeout(() => {
        onDismiss(toast.id);
      }, 8500);
    });
    return () => {
      timers.forEach((t) => {
        if (t !== null) window.clearTimeout(t);
      });
    };
  }, [toasts, hoveredId, onDismiss]);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Study Sphere App Notifications"
      className="fixed top-16 right-3 sm:right-5 z-50 w-[calc(100vw-1.5rem)] max-w-sm space-y-2.5 pointer-events-none"
    >
      {toasts.slice(0, 3).map((toast) => (
        <div
          key={toast.id}
          onMouseEnter={() => setHoveredId(toast.id)}
          onMouseLeave={() => setHoveredId((prev) => (prev === toast.id ? null : prev))}
          role="status"
          className="pointer-events-auto rounded-2xl border border-indigo-500/45 bg-white/95 dark:bg-[#081028]/95 backdrop-blur-xl shadow-[0_18px_42px_-12px_rgba(15,23,42,0.55)] p-3.5 text-slate-900 dark:text-slate-100 ss-pop"
        >
          <div className="flex items-start gap-3">
            <StudySphereLogoMark size={36} className="shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-600 dark:text-sky-300 truncate">
                  <span>Study Sphere</span>
                  {toast.categoryLabel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate text-slate-500 dark:text-slate-400">
                        {toast.categoryLabel}
                      </span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onDismiss(toast.id)}
                  aria-label="Dismiss notification"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                {toast.title}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                {toast.senderName ? `${toast.senderName}: ${toast.body}` : toast.body}
              </p>

              <div className="flex items-center justify-between gap-2 pt-1.5">
                <button
                  type="button"
                  onClick={() => onOpenToast(toast)}
                  className="inline-flex items-center gap-1.5 rounded-lg ss-btn-primary px-3 py-1.5 text-[11px] font-semibold cursor-pointer"
                >
                  <Bell className="w-3 h-3" />
                  Open
                  <ArrowRight className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onDismiss(toast.id)}
                  className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
