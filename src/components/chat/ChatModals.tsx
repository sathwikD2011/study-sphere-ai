import React, { useState } from 'react';
import { AlertTriangle, Ban, Download, ExternalLink, Flag, ShieldCheck, X } from 'lucide-react';
import type { BlockedPeerRecord, ChatReportRecord } from '../../types/studySphere';

export const ExternalLinkModal: React.FC<{
  url: string | null;
  onClose: () => void;
}> = ({ url, onClose }) => {
  if (!url) return null;
  let hostname = url;
  try {
    hostname = new URL(url).hostname;
  } catch {
    // keep raw
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Leaving Study Sphere
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close warning"
            className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          You are opening an external website shared in chat. Study Sphere is not responsible for third-party content on{' '}
          <strong className="text-slate-900 dark:text-white">{hostname}</strong>. Never share passwords or personal details externally.
        </p>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-[11px] font-mono break-all text-slate-700 dark:text-slate-300">
          {url}
        </div>
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            Open Website
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};

export const ImageLightboxModal: React.FC<{
  image: { url: string; title: string } | null;
  onClose: () => void;
}> = ({ image, onClose }) => {
  if (!image) return null;
  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-slate-950/90 p-4">
      <div className="flex items-center justify-between gap-3 text-white pb-3">
        <span className="text-xs font-semibold truncate">{image.title}</span>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={image.url}
            download={image.title || 'study-sphere-photo.jpg'}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center overflow-hidden">
        <img src={image.url} alt={image.title} className="max-w-full max-h-full object-contain rounded-xl" />
      </div>
    </div>
  );
};

export const ReportMessageModal: React.FC<{
  target: {
    messageId: string;
    reportedUid: string;
    reportedName: string;
    excerpt: string;
  } | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (reason: ChatReportRecord['reason'], details: string) => Promise<void>;
}> = ({ target, submitting, onClose, onSubmit }) => {
  const [reason, setReason] = useState<ChatReportRecord['reason']>('inappropriate_media');
  const [details, setDetails] = useState('');

  if (!target) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void onSubmit(reason, details);
        }}
        className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-sm">
            <Flag className="w-4 h-4 shrink-0" />
            Report Message from {target.reportedName}
          </div>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
          “{target.excerpt}”
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200">Reason</label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value as ChatReportRecord['reason'])}
            className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
          >
            <option value="spam">Spam or unrelated advertising</option>
            <option value="harassment">Harassment, bullying, or disrespectful language</option>
            <option value="inappropriate_media">Inappropriate photo, audio, link, or file</option>
            <option value="academic_dishonesty">Cheating / exam leak / unsafe link</option>
            <option value="other">Other safety concern</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200">
            Optional note for safety review
          </label>
          <textarea
            rows={3}
            maxLength={500}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Describe why this message should be reviewed..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
          />
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </form>
    </div>
  );
};

export const BlockedPeersModal: React.FC<{
  open: boolean;
  blockedPeers: BlockedPeerRecord[];
  onClose: () => void;
  onUnblock: (peerUid: string) => Promise<void>;
}> = ({ open, blockedPeers, onClose, onUnblock }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold text-sm">
            <Ban className="w-4 h-4 text-rose-500" />
            Blocked Users ({blockedPeers.length})
          </div>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        {blockedPeers.length === 0 ? (
          <div className="py-6 text-center space-y-1.5">
            <ShieldCheck className="w-7 h-7 text-emerald-500 mx-auto" />
            <p className="text-xs text-slate-600 dark:text-slate-300">You have not blocked any classmates.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-72 overflow-y-auto">
            {blockedPeers.map((b) => (
              <div key={b.peerUid} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <span className="font-medium text-slate-800 dark:text-slate-100">{b.peerName}</span>
                <button
                  type="button"
                  onClick={() => void onUnblock(b.peerUid)}
                  className="min-h-[34px] px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
                >
                  Unblock
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
