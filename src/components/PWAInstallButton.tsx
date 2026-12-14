import React, { useState } from 'react';
import { CheckCircle2, Download, RefreshCw, WifiOff } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOfflineSyncStatus } from '../lib/offlineSyncQueue';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showBrowserGuide, setShowBrowserGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[40px] inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        {compact ? 'Install App' : 'Install App'}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Install on iOS
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                Install Study Sphere on iPhone / iPad
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                1. Tap the <strong>Share</strong> icon in the Safari toolbar.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[42px] w-full rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-500 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowBrowserGuide(true)}
        className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        {compact ? 'Install App' : 'Install Android / Desktop App'}
      </button>

      {showBrowserGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Install Study Sphere App (Android &amp; Desktop)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              1. Open Study Sphere in <strong>Chrome</strong> directly (outside an embedded preview frame if applicable).
              <br />
              2. Tap the Chrome <strong>⋮ Menu</strong> button (top-right on Android) or the install icon in the address bar.
              <br />
              3. Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.
            </p>
            <button
              type="button"
              onClick={() => setShowBrowserGuide(false)}
              className="min-h-[42px] w-full rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC<{
  uid?: string;
  onSyncCompleted?: () => void;
}> = ({ uid, onSyncCompleted }) => {
  const {
    isOnline,
    pendingCount,
    quarantinedCount,
    isSyncing,
    lastSyncedCount,
    lastSyncError,
    syncNow,
    dismissIssues,
    clearAllPending,
  } = useOfflineSyncStatus(uid, () => onSyncCompleted?.());

  if (isOnline && !isSyncing && pendingCount === 0 && lastSyncedCount === 0 && !lastSyncError && quarantinedCount === 0) {
    return null;
  }

  if (!isOnline) {
    return (
      <div
        role="status"
        className="fixed bottom-20 left-3 right-3 sm:right-auto sm:left-4 lg:bottom-4 z-50 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg"
      >
        <WifiOff className="w-3.5 h-3.5 shrink-0" />
        <span>
          {pendingCount > 0
            ? `Offline Mode — ${pendingCount} ${pendingCount === 1 ? 'action' : 'actions'} saved locally for auto-sync.`
            : 'Offline Mode — Progress and study materials save locally.'}
        </span>
      </div>
    );
  }

  if (isSyncing || pendingCount > 0) {
    return (
      <div
        role="status"
        className="fixed bottom-20 left-3 right-3 sm:right-auto sm:left-4 lg:bottom-4 z-50 flex flex-wrap items-center gap-2 rounded-lg border border-indigo-500/40 bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg"
      >
        <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
        <span>
          {isSyncing
            ? `Syncing ${pendingCount} offline ${pendingCount === 1 ? 'change' : 'changes'} with Firestore...`
            : lastSyncError || `${pendingCount} offline ${pendingCount === 1 ? 'change' : 'changes'} waiting to sync.`}
        </span>
        {!isSyncing && (
          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              onClick={() => void syncNow()}
              className="rounded bg-white/20 px-2.5 py-1 text-[11px] font-semibold hover:bg-white/30 cursor-pointer shrink-0"
            >
              Sync Now
            </button>
            {lastSyncError && (
              <button
                type="button"
                onClick={() => void clearAllPending()}
                className="rounded bg-black/25 px-2 py-1 text-[11px] font-medium hover:bg-black/40 cursor-pointer shrink-0"
              >
                Clear Stuck
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  if (lastSyncError || quarantinedCount > 0) {
    return (
      <div
        role="status"
        className="fixed bottom-20 left-3 right-3 sm:right-auto sm:left-4 lg:bottom-4 z-50 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-700 px-3.5 py-2 text-xs font-medium text-white shadow-lg"
      >
        <span>
          {lastSyncError || `Skipped ${quarantinedCount} invalid offline item(s); active workspace is synced.`}
        </span>
        <button
          type="button"
          onClick={dismissIssues}
          className="rounded bg-white/20 px-2 py-1 text-[11px] font-semibold hover:bg-white/30 cursor-pointer shrink-0"
        >
          Dismiss
        </button>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="fixed bottom-20 left-3 right-3 sm:right-auto sm:left-4 lg:bottom-4 z-50 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg"
    >
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      <span>
        Back online — Synced {lastSyncedCount} offline {lastSyncedCount === 1 ? 'action' : 'actions'} with Firestore.
      </span>
    </div>
  );
};
