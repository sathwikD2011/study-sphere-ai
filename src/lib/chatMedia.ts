import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { storage } from './firebase';
import type { ChatAttachmentMeta, ChatLinkPreview } from '../types/studySphere';

export const MAX_IMAGE_RAW_BYTES = 5 * 1024 * 1024;
export const MAX_DOCUMENT_RAW_BYTES = 5 * 1024 * 1024;
export const MAX_VOICE_RAW_BYTES = 3 * 1024 * 1024;
export const MAX_INLINE_DATAURL_CHARS = 260_000;

export const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const ALLOWED_DOC_MIMES = new Set([
  'application/pdf',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);

export const ALLOWED_DOC_EXTENSIONS = new Set([
  '.pdf',
  '.txt',
  '.doc',
  '.docx',
  '.ppt',
  '.pptx',
  '.xls',
  '.xlsx',
]);

export const ALLOWED_VOICE_MIMES = new Set([
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'audio/x-m4a',
  'audio/aac',
]);

/**
 * Canonical YYYY-MM-DD session date derived from explicit sessionDate or Firestore/ISO timestamp.
 * Uses local calendar date consistently so daily refreshes align with the student's day.
 */
export function getChatSessionDate(rawCreatedAt?: unknown, explicitSessionDate?: string): string {
  if (explicitSessionDate && /^\d{4}-\d{2}-\d{2}$/.test(explicitSessionDate)) {
    return explicitSessionDate;
  }
  const toLocalDateStr = (d: Date): string => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  if (
    rawCreatedAt &&
    typeof rawCreatedAt === 'object' &&
    'toDate' in rawCreatedAt &&
    typeof (rawCreatedAt as { toDate: () => Date }).toDate === 'function'
  ) {
    return toLocalDateStr((rawCreatedAt as { toDate: () => Date }).toDate());
  }
  if (typeof rawCreatedAt === 'string' || typeof rawCreatedAt === 'number') {
    const parsed = new Date(rawCreatedAt);
    if (!Number.isNaN(parsed.getTime())) {
      return toLocalDateStr(parsed);
    }
  }
  return toLocalDateStr(new Date());
}

export function formatSessionDateHeading(sessionDate: string, todayDate: string): string {
  if (sessionDate === todayDate) {
    return `Today · ${sessionDate}`;
  }
  const parsed = new Date(`${sessionDate}T12:00:00`);
  if (!Number.isNaN(parsed.getTime())) {
    const label = parsed.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    return `${label} (${sessionDate})`;
  }
  return sessionDate;
}

/**
 * Validates URLs strictly to http: or https:, blocking javascript:, data:, vbscript:, file:, etc.
 */
export function validateSafeExternalUrl(rawUrl: string): { valid: boolean; normalized?: string; hostname?: string; reason?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { valid: false, reason: 'Empty URL' };
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:') ||
    lower.startsWith('blob:')
  ) {
    return { valid: false, reason: 'Unsafe link protocol blocked for student safety.' };
  }
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const urlObj = new URL(candidate);
    if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
      return { valid: false, reason: 'Only http:// and https:// website links are supported.' };
    }
    if (!urlObj.hostname || !urlObj.hostname.includes('.')) {
      return { valid: false, reason: 'Enter a complete website domain (e.g. https://ncert.nic.in).' };
    }
    return {
      valid: true,
      normalized: urlObj.toString(),
      hostname: urlObj.hostname.replace(/^www\./i, ''),
    };
  } catch {
    return { valid: false, reason: 'Invalid URL format.' };
  }
}

export function extractSafeLinks(text: string): ChatLinkPreview[] {
  if (!text) return [];
  const matches = text.match(/\bhttps?:\/\/[^\s<>()"'`]+/gi) || [];
  const seen = new Set<string>();
  const previews: ChatLinkPreview[] = [];
  for (const raw of matches) {
    const cleaned = raw.replace(/[.,;!?]+$/, '');
    const checked = validateSafeExternalUrl(cleaned);
    if (checked.valid && checked.normalized && checked.hostname && !seen.has(checked.normalized)) {
      seen.add(checked.normalized);
      previews.push({
        url: checked.normalized,
        hostname: checked.hostname,
        title: checked.hostname,
      });
    }
  }
  return previews;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDurationSeconds(sec?: number): string {
  const s = Math.max(0, Math.round(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function validateChatFile(
  file: Pick<File, 'name' | 'type' | 'size'>,
  kind: 'image' | 'document' | 'voice'
): { valid: boolean; error?: string } {
  const nameLower = (file.name || '').toLowerCase();
  const mimeLower = (file.type || '').toLowerCase().split(';')[0].trim();

  if (kind === 'image') {
    if (file.size > MAX_IMAGE_RAW_BYTES) {
      return { valid: false, error: `Image exceeds ${formatBytes(MAX_IMAGE_RAW_BYTES)} limit.` };
    }
    if (mimeLower && !ALLOWED_IMAGE_MIMES.has(mimeLower)) {
      return { valid: false, error: 'Unsupported image format. Use JPEG, PNG, WebP, or GIF.' };
    }
    return { valid: true };
  }

  if (kind === 'document') {
    if (file.size > MAX_DOCUMENT_RAW_BYTES) {
      return { valid: false, error: `Document exceeds ${formatBytes(MAX_DOCUMENT_RAW_BYTES)} limit.` };
    }
    const extMatch = Array.from(ALLOWED_DOC_EXTENSIONS).some((ext) => nameLower.endsWith(ext));
    const mimeMatch = Boolean(mimeLower && ALLOWED_DOC_MIMES.has(mimeLower));
    if (!extMatch && !mimeMatch) {
      return { valid: false, error: 'Unsupported file type. Allowed: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, TXT.' };
    }
    return { valid: true };
  }

  if (file.size > MAX_VOICE_RAW_BYTES) {
    return { valid: false, error: `Voice recording exceeds ${formatBytes(MAX_VOICE_RAW_BYTES)} limit.` };
  }
  if (mimeLower && !ALLOWED_VOICE_MIMES.has(mimeLower) && !mimeLower.startsWith('audio/')) {
    return { valid: false, error: 'Unsupported audio recording format.' };
  }
  return { valid: true };
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read attachment bytes.'));
    reader.readAsDataURL(blob);
  });
}

async function compressChatImageBlob(file: File): Promise<Blob> {
  if (file.type === 'image/gif' && file.size <= 160_000) {
    return file;
  }
  const srcUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unable to decode image file.'));
      el.src = srcUrl;
    });
    const maxDim = 960;
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const w = Math.max(1, Math.round((img.width || 640) * scale));
    const h = Math.max(1, Math.round((img.height || 480) * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, w, h);

    let quality = 0.78;
    for (let attempt = 0; attempt < 4; attempt++) {
      const out = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', quality));
      if (out && out.size <= 145_000) return out;
      quality -= 0.16;
    }
    const finalBlob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.45));
    return finalBlob || file;
  } finally {
    URL.revokeObjectURL(srcUrl);
  }
}

export async function prepareAndUploadChatMedia(params: {
  file: File;
  uid: string;
  scopeId: string;
  kind: 'image' | 'document' | 'voice';
  isDemoMode: boolean;
  durationSec?: number;
  onProgress?: (pct: number) => void;
}): Promise<ChatAttachmentMeta> {
  const { file, uid, scopeId, kind, isDemoMode, durationSec, onProgress } = params;
  const check = validateChatFile(file, kind);
  if (!check.valid) {
    throw new Error(check.error || 'Invalid attachment.');
  }

  onProgress?.(10);
  const uploadBlob = kind === 'image' ? await compressChatImageBlob(file) : file;
  const cleanName = (file.name || `${kind}_${Date.now()}`).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 96);
  const attId = `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const mimeType = (uploadBlob.type || file.type || (kind === 'voice' ? 'audio/webm' : 'application/octet-stream')).split(';')[0];

  if (isDemoMode) {
    onProgress?.(60);
    const dataUrl = await blobToDataUrl(uploadBlob);
    onProgress?.(100);
    return {
      id: attId,
      name: cleanName,
      mimeType,
      sizeBytes: uploadBlob.size,
      inlineDataUrl: dataUrl,
      ...(typeof durationSec === 'number' ? { durationSec: Math.max(1, Math.round(durationSec)) } : {}),
    };
  }

  const safeScope = scopeId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
  const storagePath = `chatMedia/${uid}/${safeScope}/${attId}_${cleanName}`;
  const storageRef = ref(storage, storagePath);

  try {
    const downloadUrl = await new Promise<string>((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, uploadBlob, { contentType: mimeType });
      const timeoutId = window.setTimeout(() => {
        try {
          task.cancel();
        } catch {
          // ignore
        }
        reject(new Error('Storage upload timed out.'));
      }, 15_000);

      task.on(
        'state_changed',
        (snapshot) => {
          if (snapshot.totalBytes > 0) {
            const pct = Math.min(95, Math.max(15, Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 90) + 10));
            onProgress?.(pct);
          }
        },
        (err) => {
          window.clearTimeout(timeoutId);
          reject(err);
        },
        async () => {
          window.clearTimeout(timeoutId);
          try {
            const url = await getDownloadURL(task.snapshot.ref);
            resolve(url);
          } catch (urlErr) {
            reject(urlErr);
          }
        }
      );
    });
    onProgress?.(100);
    return {
      id: attId,
      name: cleanName,
      mimeType,
      sizeBytes: uploadBlob.size,
      storageUrl: downloadUrl,
      storagePath,
      ...(typeof durationSec === 'number' ? { durationSec: Math.max(1, Math.round(durationSec)) } : {}),
    };
  } catch {
    // Free-tier / Spark fallback: store compact media inline when <= 260 KB data URL
    const dataUrl = await blobToDataUrl(uploadBlob);
    if (dataUrl.length <= MAX_INLINE_DATAURL_CHARS) {
      onProgress?.(100);
      return {
        id: attId,
        name: cleanName,
        mimeType,
        sizeBytes: uploadBlob.size,
        inlineDataUrl: dataUrl,
        ...(typeof durationSec === 'number' ? { durationSec: Math.max(1, Math.round(durationSec)) } : {}),
      };
    }
    throw new Error(
      `File "${cleanName}" (${formatBytes(uploadBlob.size)}) requires Firebase Cloud Storage (Blaze plan) or must be under 190 KB on the free Spark tier.`
    );
  }
}
