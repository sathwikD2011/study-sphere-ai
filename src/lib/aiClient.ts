export type AiEnginePreference =
  | 'auto'
  | 'gemini-3.5-flash-lite'
  | 'gemini-4-hydrogen';

const ENGINE_STORAGE_KEY = 'ss_ai_engine_pref';

export const AI_ENGINE_OPTIONS: Array<{
  id: AiEnginePreference;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'auto',
    label: 'Gemini Free Instant — Smart Auto Failover',
    shortLabel: 'Gemini Free Auto',
    description:
      '100% Free Gemini AI: routes to ultra-fast 3.5 Flash Lite first with automatic Gemini 4 Flash failover (~1–2s replies).',
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash Lite (Free) — Fastest Mode',
    shortLabel: '3.5 Lite (Fast)',
    description: 'Ultra-fast free-tier Flash Lite model for instant explanations, flashcards, and quick doubts.',
  },
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Flash (Free) — Deep Reasoning',
    shortLabel: 'Gemini 4 (Smart)',
    description: 'Free-tier deeper step-by-step reasoning for tough board problems and multi-step proofs.',
  },
];

export function getSavedAiEngine(): AiEnginePreference {
  try {
    const val = localStorage.getItem(ENGINE_STORAGE_KEY);
    if (val === 'auto' || val === 'gemini-3.5-flash-lite' || val === 'gemini-4-hydrogen') {
      return val;
    }
    if (
      val === 'gemini-3.6-flash' ||
      val === 'gemini-3.5-flash' ||
      val === 'gemini-3.1-flash-lite'
    ) {
      localStorage.setItem(ENGINE_STORAGE_KEY, 'auto');
      return 'auto';
    }
  } catch {
    // Ignore storage read issues
  }
  return 'auto';
}

export function setSavedAiEngine(engine: AiEnginePreference): void {
  try {
    localStorage.setItem(ENGINE_STORAGE_KEY, engine);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('ss-ai-engine-change', { detail: engine }));
    }
  } catch {
    // Ignore storage write issues
  }
}

type AiErrorPayload = {
  error?: string;
  errorCode?: string;
  retryable?: boolean;
  retryAfterMs?: number;
};

class AiRequestError extends Error {
  readonly retryable: boolean;
  readonly retryAfterMs: number;
  readonly errorCode?: string;

  constructor(message: string, retryable = false, retryAfterMs = 900, errorCode?: string) {
    super(message);
    this.name = 'AiRequestError';
    this.retryable = retryable;
    this.retryAfterMs = retryAfterMs;
    this.errorCode = errorCode;
  }
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function clampRetryDelay(ms?: number): number {
  if (!ms || !Number.isFinite(ms)) return 900;
  return Math.min(1800, Math.max(500, Math.round(ms)));
}

const clientResponseCache = new Map<string, { expiresAt: number; data: unknown }>();
const CACHEABLE_AI_ROUTES = new Set([
  '/api/ai/flashcards',
  '/api/ai/quick-summary',
  '/api/ai/understand-concept',
]);

export async function postAiJson<T>(
  url: string,
  body: Record<string, unknown>,
  options?: { timeoutMs?: number; signal?: AbortSignal; skipCache?: boolean }
): Promise<T> {
  const aiEngine = getSavedAiEngine();
  const effectiveTimeout = options?.timeoutMs ?? 32_000;
  const cacheKey =
    !options?.skipCache && CACHEABLE_AI_ROUTES.has(url) && !body.forceRefresh && body.mode !== 'teach_back'
      ? `${url}|${aiEngine}|${JSON.stringify(body)}`
      : null;

  if (cacheKey) {
    const cached = clientResponseCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data as T;
    }
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), effectiveTimeout);
    const onExternalAbort = () => controller.abort();
    options?.signal?.addEventListener('abort', onExternalAbort, { once: true });

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, aiEngine }),
        signal: controller.signal,
      });

      const rawText = await res.text();
      let parsed: (T & AiErrorPayload) | null = null;
      try {
        parsed = rawText ? (JSON.parse(rawText) as T & AiErrorPayload) : null;
      } catch {
        if (!res.ok) {
          throw new AiRequestError(
            `AI service returned HTTP ${res.status}. Please tap Retry.`,
            res.status >= 500 || res.status === 429,
            900
          );
        }
        throw new AiRequestError('Received an unexpected non-JSON response from AI server. Please tap Retry.', false);
      }

      if (!res.ok) {
        const defaultRetryable = res.status === 503 || res.status === 504 || res.status === 500;
        throw new AiRequestError(
          parsed?.error || `AI request failed (HTTP ${res.status}). Please retry.`,
          parsed?.retryable ?? defaultRetryable,
          clampRetryDelay(parsed?.retryAfterMs),
          parsed?.errorCode
        );
      }
      if (!parsed) {
        throw new AiRequestError('Empty response received from AI service.', false);
      }
      if (cacheKey) {
        if (clientResponseCache.size > 40) {
          const oldest = clientResponseCache.keys().next().value;
          if (oldest) clientResponseCache.delete(oldest);
        }
        clientResponseCache.set(cacheKey, { expiresAt: Date.now() + 5 * 60_000, data: parsed });
      }
      return parsed as T;
    } catch (err) {
      clearTimeout(timer);
      options?.signal?.removeEventListener('abort', onExternalAbort);
      if (err instanceof DOMException && err.name === 'AbortError') {
        if (options?.signal?.aborted) {
          throw new Error('Request stopped.');
        }
        throw new Error('AI request took too long. Switch to "Gemini Free Auto" or tap Retry.');
      }
      const isRetryable = err instanceof AiRequestError && err.retryable;
      if (attempt === 0 && isRetryable && !options?.signal?.aborted) {
        await waitMs(err.retryAfterMs);
        continue;
      }
      throw err;
    } finally {
      clearTimeout(timer);
      options?.signal?.removeEventListener('abort', onExternalAbort);
    }
  }

  throw new Error('AI request failed after retry. Please tap Retry.');
}

function getTodayDevicePhotoKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `ss_device_photos_${y}-${m}-${d}`;
}

export function getDevicePhotosSentToday(): number {
  try {
    const raw = window.localStorage.getItem(getTodayDevicePhotoKey());
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
  } catch {
    return 0;
  }
}

export function recordDevicePhotosSent(count: number): number {
  const safeAdd = Math.max(0, Math.round(count));
  if (safeAdd === 0) return getDevicePhotosSentToday();
  try {
    const next = getDevicePhotosSentToday() + safeAdd;
    window.localStorage.setItem(getTodayDevicePhotoKey(), String(next));
    return next;
  } catch {
    return safeAdd;
  }
}

export async function streamAiTutor(
  body: Record<string, unknown>,
  onProgress: (partialReply: string) => void,
  options?: { signal?: AbortSignal }
): Promise<{ reply: string; stopped?: boolean }> {
  const aiEngine = getSavedAiEngine();

  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 32_000);
    const onExternalAbort = () => controller.abort();
    options?.signal?.addEventListener('abort', onExternalAbort, { once: true });
    let accumulated = '';

    try {
      const res = await fetch('/api/ai/tutor/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, aiEngine }),
        signal: controller.signal,
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        const raw = await res.text();
        let errMsg = `AI request failed (HTTP ${res.status}). Please retry.`;
        let retryable = res.status === 503 || res.status === 504 || res.status === 500;
        let retryAfterMs = 900;
        let errorCode: string | undefined;
        try {
          const parsed = JSON.parse(raw) as AiErrorPayload;
          if (parsed?.error) errMsg = parsed.error;
          if (typeof parsed?.retryable === 'boolean') retryable = parsed.retryable;
          if (parsed?.retryAfterMs) retryAfterMs = clampRetryDelay(parsed.retryAfterMs);
          if (parsed?.errorCode) errorCode = parsed.errorCode;
        } catch {
          // Ignore JSON parse fallback
        }
        throw new AiRequestError(errMsg, retryable, retryAfterMs, errorCode);
      }

      if (!contentType.includes('text/event-stream') || !res.body) {
        return await postAiJson<{ reply: string }>('/api/ai/tutor', body, { signal: options?.signal });
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let finalReply = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;
          try {
            const evt = JSON.parse(jsonStr) as { delta?: string; done?: boolean; reply?: string; error?: string };
            if (evt.error) {
              throw new AiRequestError(evt.error, !accumulated, 900);
            }
            if (evt.delta) {
              accumulated += evt.delta;
              onProgress(accumulated);
            }
            if (evt.done && evt.reply) {
              finalReply = evt.reply;
            }
          } catch (parseErr) {
            if (parseErr instanceof Error && !parseErr.message.includes('JSON')) {
              throw parseErr;
            }
          }
        }
      }

      const reply = (finalReply || accumulated).trim();
      if (!reply) {
        return await postAiJson<{ reply: string }>('/api/ai/tutor', body, { signal: options?.signal });
      }
      return { reply };
    } catch (err) {
      clearTimeout(timer);
      options?.signal?.removeEventListener('abort', onExternalAbort);
      if (err instanceof DOMException && err.name === 'AbortError') {
        if (options?.signal?.aborted) {
          if (accumulated.trim().length > 0) {
            return { reply: `${accumulated.trim()}\n\n*(Stopped early by student)*`, stopped: true };
          }
          throw new Error('Generation stopped.');
        }
        throw new Error('AI request took too long. Please tap Retry.');
      }
      const isRetryable = err instanceof AiRequestError && err.retryable;
      if (attempt === 0 && isRetryable && !options?.signal?.aborted) {
        await waitMs(err.retryAfterMs);
        continue;
      }
      throw err;
    } finally {
      clearTimeout(timer);
      options?.signal?.removeEventListener('abort', onExternalAbort);
    }
  }

  throw new Error('AI request failed after retry. Please tap Retry.');
}
