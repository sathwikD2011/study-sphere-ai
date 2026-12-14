import React, { useState } from 'react';
import {
  Ban,
  Bookmark,
  Check,
  CheckCheck,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Flag,
  Mic,
  Tag,
  Trash2,
} from 'lucide-react';
import { extractSafeLinks, formatBytes, formatDurationSeconds } from '../../lib/chatMedia';
import { inferSavedCategoryFromMessage } from '../../lib/savedItemsService';
import { UserAvatar } from '../UserAvatar';
import type {
  AvatarConfig,
  ChatAttachmentMeta,
  ChatDeliveryStatus,
  ChatLinkPreview,
  ChatMessageType,
} from '../../types/studySphere';

export interface UnifiedBubbleMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl?: string;
  senderAvatarConfig?: AvatarConfig;
  sectionLabel?: string;
  conceptTag?: string;
  messageType?: ChatMessageType;
  attachment?: ChatAttachmentMeta;
  linkPreview?: ChatLinkPreview;
  deliveryStatus?: ChatDeliveryStatus;
  text: string;
  timeLabel: string;
}

interface ChatMessageBubbleProps {
  message: UnifiedBubbleMessage;
  isMe: boolean;
  isOnline?: boolean;
  isDirect?: boolean;
  isSaved: boolean;
  isHighlighted: boolean;
  isDemoMode: boolean;
  onToggleSave: () => void;
  onDelete?: () => void;
  onReport?: () => void;
  onBlockPeer?: () => void;
  onOpenExternalUrl: (url: string) => void;
  onPreviewImage: (url: string, title: string) => void;
}

function renderTextWithSafeLinks(
  text: string,
  isMe: boolean,
  onOpenExternalUrl: (url: string) => void
): React.ReactNode {
  const links = extractSafeLinks(text);
  if (links.length === 0) return text;
  const regex = /(\bhttps?:\/\/[^\s<>()"'`]+)/gi;
  const parts = text.split(regex);
  return parts.map((part, idx) => {
    const matched = links.find((l) => part.startsWith(l.url) || part.replace(/[.,;!?]+$/, '') === l.url);
    if (matched) {
      return (
        <button
          key={idx}
          type="button"
          onClick={() => onOpenExternalUrl(matched.url)}
          className={`underline font-medium break-all text-left cursor-pointer ${
            isMe ? 'text-white hover:text-indigo-100' : 'text-indigo-600 dark:text-indigo-300 hover:text-indigo-500'
          }`}
        >
          {part}
        </button>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
  message,
  isMe,
  isOnline,
  isDirect,
  isSaved,
  isHighlighted,
  isDemoMode,
  onToggleSave,
  onDelete,
  onReport,
  onBlockPeer,
  onOpenExternalUrl,
  onPreviewImage,
}) => {
  const [copied, setCopied] = useState(false);

  const mediaUrl = message.attachment?.storageUrl || message.attachment?.inlineDataUrl;
  const detectedLinks = extractSafeLinks(message.text);
  const primaryLink = message.linkPreview || detectedLinks[0];
  const saveableCategory = inferSavedCategoryFromMessage({
    messageType: message.messageType,
    attachment: message.attachment,
    linkPreview: message.linkPreview,
    text: message.text,
  });

  const handleCopy = async () => {
    const payload = primaryLink?.url || message.text || message.attachment?.name || '';
    if (!payload || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard write unavailable
    }
  };

  const bubbleColors = isMe
    ? isDirect
      ? 'bg-emerald-600 text-white'
      : 'bg-indigo-600 text-white'
    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100';

  return (
    <div
      id={`chat-msg-${message.id}`}
      className={`flex items-end gap-2 sm:gap-2.5 rounded-2xl p-1 transition-colors ${
        isMe ? 'flex-row-reverse' : 'flex-row'
      } ${isHighlighted ? 'ring-2 ring-amber-400 bg-amber-400/15' : ''}`}
    >
      <UserAvatar
        name={message.senderName}
        avatarDataUrl={message.senderAvatarUrl}
        avatarConfig={message.senderAvatarConfig}
        size="sm"
        isOnline={isOnline}
      />

      <div className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-3.5 py-2.5 text-xs space-y-2 ${bubbleColors}`}>
        {/* Header */}
        <div
          className={`flex items-center justify-between gap-3 text-[10px] ${
            isMe ? (isDirect ? 'text-emerald-100' : 'text-indigo-100') : 'text-slate-400'
          }`}
        >
          <span className="font-semibold truncate">
            {isMe ? `${message.senderName} (You)` : message.senderName}
            {message.sectionLabel ? ` · Sec ${message.sectionLabel}` : ''}
          </span>
          <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
            {message.timeLabel}
            {isMe && (
              <>
                {message.deliveryStatus === 'sending' && <Clock className="w-3 h-3" />}
                {message.deliveryStatus === 'sent' && <Check className="w-3 h-3" />}
                {(!message.deliveryStatus || message.deliveryStatus === 'delivered') && (
                  <CheckCheck className="w-3 h-3" />
                )}
              </>
            )}
          </span>
        </div>

        {/* Concept tag */}
        {message.conceptTag && (
          <div
            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
              isMe
                ? isDirect
                  ? 'bg-emerald-700/80 text-white'
                  : 'bg-indigo-700/80 text-white'
                : 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
            }`}
          >
            <Tag className="w-2.5 h-2.5" />
            {message.conceptTag}
          </div>
        )}

        {/* Photo Attachment */}
        {(message.messageType === 'image' || message.attachment?.mimeType?.startsWith('image/')) && mediaUrl && (
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => onPreviewImage(mediaUrl, message.attachment?.name || 'Shared photo')}
              className="block w-full overflow-hidden rounded-xl border border-black/10 dark:border-white/15 cursor-pointer"
            >
              <img
                src={mediaUrl}
                alt={message.attachment?.name || 'Chat photo'}
                className="max-h-64 w-full object-cover"
              />
            </button>
            <div className="flex items-center justify-between text-[10px] opacity-85">
              <span className="truncate">{message.attachment?.name}</span>
              <a
                href={mediaUrl}
                download={message.attachment?.name || 'photo.jpg'}
                className="inline-flex items-center gap-1 font-semibold hover:underline shrink-0"
              >
                <Download className="w-3 h-3" />
                Download
              </a>
            </div>
          </div>
        )}

        {/* Voice Attachment */}
        {(message.messageType === 'voice' || message.attachment?.mimeType?.startsWith('audio/')) &&
          message.attachment && (
            <div
              className={`rounded-xl p-2.5 space-y-1.5 ${
                isMe ? 'bg-black/20' : 'bg-slate-100 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Mic className="w-3.5 h-3.5" />
                  Voice Message · {formatDurationSeconds(message.attachment.durationSec)}
                </span>
                <span className="opacity-80 tabular-nums">{formatBytes(message.attachment.sizeBytes)}</span>
              </div>
              {mediaUrl ? (
                <audio controls preload="metadata" src={mediaUrl} className="w-full h-9" />
              ) : (
                <p className="text-[11px] opacity-80">Audio stream unavailable.</p>
              )}
            </div>
          )}

        {/* PDF / Document Attachment */}
        {(message.messageType === 'pdf' ||
          message.messageType === 'document' ||
          (message.attachment &&
            !message.attachment.mimeType.startsWith('image/') &&
            !message.attachment.mimeType.startsWith('audio/'))) &&
          message.attachment && (
            <div
              className={`rounded-xl p-2.5 flex items-center justify-between gap-2.5 ${
                isMe ? 'bg-black/20' : 'bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-5 h-5 shrink-0" />
                <div className="min-w-0">
                  <div className="font-semibold truncate">{message.attachment.name}</div>
                  <div className="text-[10px] opacity-80">
                    {message.attachment.mimeType === 'application/pdf' ? 'PDF Document' : 'Document'} ·{' '}
                    {formatBytes(message.attachment.sizeBytes)}
                  </div>
                </div>
              </div>
              {mediaUrl && (
                <a
                  href={mediaUrl}
                  download={message.attachment.name}
                  target="_blank"
                  rel="noreferrer"
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 ${
                    isMe ? 'bg-white text-slate-900' : 'bg-indigo-600 text-white'
                  }`}
                >
                  <Download className="w-3 h-3" />
                  Open
                </a>
              )}
            </div>
          )}

        {/* Text & Safe Links */}
        {message.text && (
          <p className="text-xs leading-relaxed whitespace-pre-wrap break-words">
            {renderTextWithSafeLinks(message.text, isMe, onOpenExternalUrl)}
          </p>
        )}

        {/* Link Preview Card */}
        {primaryLink && (
          <button
            type="button"
            onClick={() => onOpenExternalUrl(primaryLink.url)}
            className={`w-full text-left rounded-xl p-2 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
              isMe
                ? 'bg-black/20 hover:bg-black/30 text-white'
                : 'bg-slate-100 dark:bg-slate-900 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <div className="min-w-0">
              <div className="text-[11px] font-semibold truncate">{primaryLink.hostname}</div>
              <div className="text-[10px] opacity-80 truncate">{primaryLink.url}</div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </button>
        )}

        {/* Footer Quick Actions (Save, Copy, Delete, Report, Block) */}
        <div
          className={`flex flex-wrap items-center gap-2 pt-1 text-[10px] border-t ${
            isMe ? 'border-white/20 text-white/90' : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
          }`}
        >
          {saveableCategory && (
            <button
              type="button"
              onClick={onToggleSave}
              className={`inline-flex items-center gap-1 font-semibold cursor-pointer hover:underline ${
                isSaved ? (isMe ? 'text-amber-200' : 'text-indigo-600 dark:text-indigo-300') : ''
              }`}
            >
              <Bookmark className={`w-3 h-3 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1 font-medium cursor-pointer hover:underline"
          >
            <Copy className="w-3 h-3" />
            {copied ? 'Copied' : 'Copy'}
          </button>

          {isMe && onDelete && !isDemoMode && (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center gap-1 font-medium cursor-pointer hover:underline ml-auto"
            >
              <Trash2 className="w-3 h-3" />
              Delete
            </button>
          )}

          {!isMe && (
            <div className="inline-flex items-center gap-2.5 ml-auto">
              {onReport && (
                <button
                  type="button"
                  onClick={onReport}
                  className="inline-flex items-center gap-1 font-medium hover:text-amber-600 dark:hover:text-amber-300 cursor-pointer"
                >
                  <Flag className="w-3 h-3" />
                  Report
                </button>
              )}
              {onBlockPeer && (
                <button
                  type="button"
                  onClick={onBlockPeer}
                  className="inline-flex items-center gap-1 font-medium hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                >
                  <Ban className="w-3 h-3" />
                  Block
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
