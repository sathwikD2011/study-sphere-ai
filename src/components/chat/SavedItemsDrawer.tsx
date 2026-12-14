import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Link2,
  Mic,
  Navigation,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { formatBytes, formatDurationSeconds } from '../../lib/chatMedia';
import type { SavedChatCategory, SavedChatItem } from '../../types/studySphere';

interface SavedItemsDrawerProps {
  open: boolean;
  items: SavedChatItem[];
  onClose: () => void;
  onJumpToMessage: (item: SavedChatItem) => void;
  onRemoveItem: (itemId: string) => void;
  onOpenExternalUrl: (url: string) => void;
  onPreviewImage: (url: string, title: string) => void;
}

const CATEGORIES: Array<{
  id: SavedChatCategory;
  label: string;
  emptyText: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  {
    id: 'links',
    label: 'Saved Links',
    emptyText: 'No saved website links yet. Click Save on any chat message containing a study link.',
    Icon: Link2,
  },
  {
    id: 'photos',
    label: 'Saved Photos',
    emptyText: 'No saved photos yet. Bookmark diagrams, notes photos, or textbook snapshots from chat.',
    Icon: ImageIcon,
  },
  {
    id: 'documents',
    label: 'Saved Documents',
    emptyText: 'No saved PDFs or documents yet. Bookmark shared study sheets or question papers.',
    Icon: FileText,
  },
  {
    id: 'voice',
    label: 'Saved Voice Messages',
    emptyText: 'No saved voice messages yet. Bookmark helpful audio explanations from classmates.',
    Icon: Mic,
  },
];

export const SavedItemsDrawer: React.FC<SavedItemsDrawerProps> = ({
  open,
  items,
  onClose,
  onJumpToMessage,
  onRemoveItem,
  onOpenExternalUrl,
  onPreviewImage,
}) => {
  const [activeCategory, setActiveCategory] = useState<SavedChatCategory>('links');
  const [searchQuery, setSearchQuery] = useState('');

  const counts = useMemo(() => {
    const map: Record<SavedChatCategory, number> = {
      links: 0,
      photos: 0,
      documents: 0,
      voice: 0,
    };
    for (const item of items) {
      map[item.category] = (map[item.category] || 0) + 1;
    }
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.senderName.toLowerCase().includes(q) ||
        item.sessionDate.toLowerCase().includes(q) ||
        item.text.toLowerCase().includes(q) ||
        (item.linkUrl || '').toLowerCase().includes(q) ||
        (item.attachment?.name || '').toLowerCase().includes(q) ||
        (item.conceptTag || '').toLowerCase().includes(q)
      );
    });
  }, [items, activeCategory, searchQuery]);

  if (!open) return null;

  const activeMeta = CATEGORIES.find((c) => c.id === activeCategory) || CATEGORIES[0];

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-slate-950/60 backdrop-blur-xs">
      <div className="w-full max-w-xl h-[100dvh] bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-indigo-500" />
              Saved Chat Items ({items.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Persists across daily chat refreshes. Removing a bookmark keeps the original chat message intact.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Saved Items"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Category Tabs */}
        <div className="p-3 sm:px-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {CATEGORIES.map(({ id, label, Icon }) => {
              const active = activeCategory === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveCategory(id)}
                  className={`min-h-[42px] px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
                    active
                      ? 'border-indigo-500 bg-indigo-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{label.replace('Saved ', '')}</span>
                  <span className="tabular-nums opacity-80">({counts[id]})</span>
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeMeta.label.toLowerCase()} by sender, date, or title...`}
              className="w-full min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-xs"
            />
          </div>
        </div>

        {/* Category Item List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {filtered.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <activeMeta.Icon className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{activeMeta.label}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">{activeMeta.emptyText}</p>
            </div>
          ) : (
            filtered.map((item) => {
              const mediaUrl = item.attachment?.storageUrl || item.attachment?.inlineDataUrl;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <div>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">{item.senderName}</span>
                      <span> · {item.sessionDate}</span>
                      <span>
                        {' '}
                        ·{' '}
                        {item.sourceScope === 'direct'
                          ? `1-to-1${item.peerName ? ` (${item.peerName})` : ''}`
                          : item.sourceScope === 'class'
                            ? 'Class Group'
                            : 'Section Group'}
                      </span>
                      {item.conceptTag && <span> · {item.conceptTag}</span>}
                    </div>
                  </div>

                  {item.category === 'links' && item.linkUrl && (
                    <button
                      type="button"
                      onClick={() => onOpenExternalUrl(item.linkUrl!)}
                      className="w-full text-left rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/15 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="truncate font-medium">{item.linkUrl}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  )}

                  {item.category === 'photos' && mediaUrl && (
                    <button
                      type="button"
                      onClick={() => onPreviewImage(mediaUrl, item.attachment?.name || 'Saved photo')}
                      className="block w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                    >
                      <img
                        src={mediaUrl}
                        alt={item.attachment?.name || 'Saved chat photo'}
                        className="w-full max-h-48 object-cover"
                      />
                    </button>
                  )}

                  {item.category === 'documents' && item.attachment && (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {item.attachment.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.attachment.mimeType} · {formatBytes(item.attachment.sizeBytes)}
                        </div>
                      </div>
                      {mediaUrl && (
                        <a
                          href={mediaUrl}
                          download={item.attachment.name}
                          target="_blank"
                          rel="noreferrer"
                          className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
                        >
                          Open
                        </a>
                      )}
                    </div>
                  )}

                  {item.category === 'voice' && item.attachment && (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>Voice Note · {formatDurationSeconds(item.attachment.durationSec)}</span>
                        <span>{formatBytes(item.attachment.sizeBytes)}</span>
                      </div>
                      {mediaUrl && (
                        <audio controls preload="metadata" src={mediaUrl} className="w-full h-9" />
                      )}
                    </div>
                  )}

                  {item.text && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 break-words">{item.text}</p>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70 dark:border-slate-800/70">
                    <button
                      type="button"
                      onClick={() => onJumpToMessage(item)}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-indigo-500/25 cursor-pointer"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      Open Original Message
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove Bookmark
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
