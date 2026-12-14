import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import zlib from 'node:zlib';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { GenerateContentParameters, GenerateContentResponse } from '@google/genai';
import { registerGamingAndRewardsRoutes } from './server/gamingEngine.ts';
import { registerResearchStudioRoutes } from './server/researchStudio.ts';
import { registerEcosystemRoutes } from './server/ecosystemRoutes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const FAST_TEXT_MODEL = 'gemini-3.5-flash-lite';
const DEEP_TEXT_MODEL = 'gemini-4-hydrogen';
const FREE_TIER_MODELS = [
  FAST_TEXT_MODEL,
  DEEP_TEXT_MODEL,
] as const;
const PRIMARY_TEXT_MODEL = FAST_TEXT_MODEL;
const FALLBACK_TEXT_MODEL = DEEP_TEXT_MODEL;
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';

function getApiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY' || raw === 'YOUR_GEMINI_API_KEY') {
    return null;
  }
  return raw;
}

export type AiEngineId =
  | 'auto'
  | 'gemini-3.5-flash-lite'
  | 'gemini-4-hydrogen';

const cachedGeminiClients = new Map<number, { apiKey: string; client: GoogleGenAI }>();

function getGeminiClient(timeoutMs = 24_000): GoogleGenAI | null {
  const apiKey = getApiKey();
  if (!apiKey) {
    return null;
  }
  const existing = cachedGeminiClients.get(timeoutMs);
  if (existing && existing.apiKey === apiKey) {
    return existing.client;
  }
  const client = new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: timeoutMs,
      // Keep single HTTP attempt inside the SDK so our failover loop immediately
      // switches models instead of letting p-retry hammer an exhausted model 5x.
      retryOptions: {
        attempts: 1,
      },
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  cachedGeminiClients.set(timeoutMs, { apiKey, client });
  return client;
}

let cachedTtsClient: { apiKey: string; client: GoogleGenAI } | null = null;

function getTtsClient(): GoogleGenAI | null {
  const apiKey = getApiKey();
  if (!apiKey) {
    return null;
  }
  if (!cachedTtsClient || cachedTtsClient.apiKey !== apiKey) {
    cachedTtsClient = {
      apiKey,
      client: new GoogleGenAI({
        apiKey,
        apiVersion: 'v1beta',
        httpOptions: {
          timeout: 55_000,
          retryOptions: {
            attempts: 1,
          },
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      }),
    };
  }
  return cachedTtsClient.client;
}

function resolveAiEngine(raw: unknown): AiEngineId {
  if (raw === 'gemini-3.5-flash-lite' || raw === 'gemini-3.1-flash-lite') {
    return FAST_TEXT_MODEL;
  }
  if (raw === 'gemini-4-hydrogen' || raw === 'gemini-3.6-flash' || raw === 'gemini-3.5-flash') {
    return raw === 'gemini-4-hydrogen' ? DEEP_TEXT_MODEL : 'auto';
  }
  return 'auto';
}

// Track brief per-model cooldowns so requests fail over immediately to a healthy model
// instead of repeatedly stalling on a rate-limited, overloaded, or unavailable model.
const modelCooldownUntil = new Map<string, number>();

function isModelInCooldown(model: string): boolean {
  const until = modelCooldownUntil.get(model);
  if (!until) return false;
  if (Date.now() >= until) {
    modelCooldownUntil.delete(model);
    return false;
  }
  return true;
}

function markModelCooldown(model: string, durationMs: number): void {
  const nextUntil = Date.now() + durationMs;
  const prevUntil = modelCooldownUntil.get(model) || 0;
  if (nextUntil > prevUntil) {
    modelCooldownUntil.set(model, nextUntil);
  }
}

function pickNextHealthyFreeModel(excludeModel?: string): string {
  const healthy = FREE_TIER_MODELS.find((m) => m !== excludeModel && !isModelInCooldown(m));
  if (healthy) return healthy;
  return FREE_TIER_MODELS.find((m) => m !== excludeModel) || FAST_TEXT_MODEL;
}

function buildModelSequence(engine: AiEngineId): string[] {
  const ordered: string[] =
    engine === 'auto'
      ? [...FREE_TIER_MODELS]
      : [engine, ...FREE_TIER_MODELS.filter((m) => m !== engine)];

  const healthy = ordered.filter((m) => !isModelInCooldown(m));
  const cooled = ordered.filter((m) => isModelInCooldown(m));
  return [...healthy, ...cooled];
}

function withAbortableTimeout<T>(
  run: (signal: AbortSignal) => Promise<T>,
  ms: number,
  modelName: string
): Promise<T> {
  const controller = new AbortController();
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      controller.abort();
      reject(new Error(`DEADLINE_EXCEEDED: ${modelName} timed out after ${ms}ms`));
    }, ms);
    run(controller.signal).then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

// Simple per-IP sliding-window rate limiter for AI routes
const rateBuckets = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 90;

function aiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    res.status(429).json({ error: 'Rate limit exceeded. Please wait a minute before sending more AI requests.' });
    return;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  next();
}

function cleanText(val: unknown, maxLen = 4000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    return err.message || String(err);
  }
  if (err && typeof err === 'object') {
    try {
      return JSON.stringify(err);
    } catch {
      return String(err);
    }
  }
  return String(err);
}

function isQuotaError(msg: string): boolean {
  return msg.includes('RESOURCE_EXHAUSTED') || /\b429\b/.test(msg);
}

function isDailyQuotaError(msg: string): boolean {
  return /per_?day|perday|daily|requestsperday|limit:\s*0/i.test(msg);
}

function extractRetryAfterMs(msg: string): number | undefined {
  const match = msg.match(/retry(?:Delay|_after| in)["':\s]+(\d+(?:\.\d+)?)s/i);
  if (!match) return undefined;
  const seconds = Number(match[1]);
  if (!Number.isFinite(seconds) || seconds <= 0) return undefined;
  return Math.min(8_000, Math.max(800, Math.round(seconds * 1000)));
}

function isTransientError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    lower.includes('econnreset') ||
    lower.includes('etimedout') ||
    lower.includes('timeout') ||
    lower.includes('timed out') ||
    lower.includes('aborted') ||
    lower.includes('deadline_exceeded') ||
    lower.includes('fetch failed') ||
    lower.includes('socket hang up') ||
    lower.includes('unavailable') ||
    lower.includes('internal') ||
    /\b(500|502|503|504)\b/.test(msg)
  );
}

function isModelNotFoundError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    msg.includes('NOT_FOUND') ||
    /\b404\b/.test(msg) ||
    lower.includes('is not found') ||
    lower.includes('not supported for generatecontent')
  );
}

async function generateContentResilient(
  ai: GoogleGenAI,
  params: GenerateContentParameters,
  allowFallbackModel = true,
  preferredThinkingLevel: ThinkingLevel = ThinkingLevel.LOW,
  aiEngine: AiEngineId = 'auto',
  timeoutOverrideMs?: { primary: number; fallback: number }
): Promise<GenerateContentResponse> {
  const modelSequence = allowFallbackModel
    ? buildModelSequence(aiEngine)
    : [params.model, params.model];
  let extraSpikeRetryUsed = false;
  const startedAt = Date.now();
  let lastError: unknown;

  for (let attempt = 0; attempt < modelSequence.length; attempt++) {
    const activeModel = allowFallbackModel ? modelSequence[attempt] : params.model;
    const baseConfig = params.config ? { ...params.config } : {};
    const configWithThinking =
      activeModel === DEEP_TEXT_MODEL
        ? {
            ...baseConfig,
            thinkingConfig: {
              thinkingLevel:
                preferredThinkingLevel === ThinkingLevel.MINIMAL ? ThinkingLevel.LOW : preferredThinkingLevel,
            },
          }
        : baseConfig;
    const attemptTimeoutMs =
      activeModel === DEEP_TEXT_MODEL
        ? Math.min(36_000, timeoutOverrideMs?.fallback ?? 14_000)
        : Math.min(32_000, timeoutOverrideMs?.primary ?? 9_500);

    try {
      return await withAbortableTimeout(
        (abortSignal) =>
          ai.models.generateContent({
            ...params,
            model: activeModel,
            config: {
              ...configWithThinking,
              abortSignal,
            },
          }),
        attemptTimeoutMs,
        activeModel
      );
    } catch (err) {
      lastError = err;
      const msg = extractErrorMessage(err);
      const quotaHit = isQuotaError(msg);
      const dailyQuotaHit = quotaHit && isDailyQuotaError(msg);
      const transient = isTransientError(msg);
      const notFound = isModelNotFoundError(msg);
      const isTimeout = msg.includes('DEADLINE_EXCEEDED') || msg.toLowerCase().includes('timed out');

      if (dailyQuotaHit) {
        markModelCooldown(activeModel, 120_000);
      } else if (notFound) {
        markModelCooldown(activeModel, 300_000);
      } else if (quotaHit) {
        markModelCooldown(activeModel, 15_000);
      } else if (transient) {
        markModelCooldown(activeModel, isTimeout ? 30_000 : 60_000);
      }

      // If models hit a momentary 503 or per-minute 429 burst and we still have time budget (<36s elapsed),
      // add one brief backoff retry on a healthy free-tier model before surfacing an error.
      if (
        allowFallbackModel &&
        !extraSpikeRetryUsed &&
        attempt === modelSequence.length - 1 &&
        !dailyQuotaHit &&
        (transient || quotaHit) &&
        Date.now() - startedAt < 24_000
      ) {
        extraSpikeRetryUsed = true;
        modelSequence.push(pickNextHealthyFreeModel(activeModel));
      }

      const isInvalidArg = msg.includes('INVALID_ARGUMENT') || /\b400\b/.test(msg);
      const retryable = notFound || transient || quotaHit || isInvalidArg;
      if (retryable && attempt < modelSequence.length - 1 && Date.now() - startedAt < 28_000) {
        const nextModel = modelSequence[attempt + 1];
        const switchingModels = nextModel !== activeModel;
        const suggestedMs = extractRetryAfterMs(msg);
        const backoffMs = switchingModels
          ? 40
          : Math.min(1_200, suggestedMs ?? (quotaHit ? 800 : 500)) + Math.floor(Math.random() * 150);
        console.log(
          `[Study Sphere AI] Switching from ${activeModel} to ${nextModel} in ${backoffMs}ms (attempt ${attempt + 1})`
        );
        await sleep(backoffMs);
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

function extractJsonObject<T>(rawText: string | undefined): T {
  const cleaned = (rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (!cleaned) {
    throw new Error('Empty JSON response returned by AI model.');
  }

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
    }
    const firstBracket = cleaned.indexOf('[');
    const lastBracket = cleaned.lastIndexOf(']');
    if (firstBracket !== -1 && lastBracket > firstBracket) {
      return JSON.parse(cleaned.slice(firstBracket, lastBracket + 1)) as T;
    }
    throw new Error('AI response could not be parsed as structured JSON.');
  }
}

function handleGeminiError(err: unknown, res: Response, fallbackMessage: string): void {
  const msg = extractErrorMessage(err);
  const safeMsg = msg.replace(/AIza[0-9A-Za-z\-_]+/g, '[REDACTED_KEY]').slice(0, 400);
  if (isQuotaError(msg) || msg.includes('UNAVAILABLE') || /\b503\b/.test(msg)) {
    console.log('[Study Sphere AI Notice]', safeMsg);
  } else {
    console.error('[Study Sphere AI Error]', safeMsg);
  }

  if (
    msg.includes('API_KEY_INVALID') ||
    msg.includes('API key not valid') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('ACCESS_TOKEN_SCOPE_INSUFFICIENT') ||
    msg.includes('UNAUTHENTICATED') ||
    /\b(401|403)\b/.test(msg)
  ) {
    res.status(403).json({
      error: 'Gemini API key is missing, invalid, or lacks permissions. Please check GEMINI_API_KEY in Settings > Secrets.',
      errorCode: 'API_KEY_INVALID',
      retryable: false,
    });
    return;
  }

  if (isQuotaError(msg)) {
    const dailyQuota = isDailyQuotaError(msg);
    const retryAfterMs = extractRetryAfterMs(msg) ?? 2_000;
    if (dailyQuota) {
      res.status(429).json({
        error:
          'The free-tier Gemini API quota limit for this key is exhausted. Select or add a billing-enabled GEMINI_API_KEY in Settings > Secrets to continue with higher quota.',
        errorCode: 'QUOTA_DAILY',
        retryable: false,
      });
      return;
    }
    res.status(429).json({
      error:
        'Free-tier AI per-minute request limit was reached temporarily. Wait a few seconds before retrying, or add a billing-enabled GEMINI_API_KEY in Settings > Secrets for higher limits.',
      errorCode: 'RATE_LIMIT_BURST',
      retryable: true,
      retryAfterMs,
    });
    return;
  }

  if (msg.includes('UNAVAILABLE') || /\b503\b/.test(msg)) {
    res.status(503).json({
      error: 'Gemini AI servers are momentarily busy. Please wait a few seconds and tap Retry.',
      errorCode: 'MODEL_OVERLOADED',
      retryable: true,
      retryAfterMs: 1_800,
    });
    return;
  }

  if (
    msg.toLowerCase().includes('timeout') ||
    msg.toLowerCase().includes('timed out') ||
    msg.toLowerCase().includes('aborted') ||
    msg.includes('DEADLINE_EXCEEDED') ||
    /\b504\b/.test(msg)
  ) {
    res.status(504).json({
      error: 'The AI response took longer than expected. Please tap Retry — answers normally arrive in a few seconds.',
      errorCode: 'TIMEOUT',
      retryable: true,
      retryAfterMs: 1_000,
    });
    return;
  }

  if (isModelNotFoundError(msg)) {
    res.status(404).json({
      error: 'Configured Gemini model was not found for this API key. Please check model access.',
      errorCode: 'MODEL_NOT_FOUND',
      retryable: false,
    });
    return;
  }

  if (msg.includes('INVALID_ARGUMENT') || /\b400\b/.test(msg)) {
    res.status(400).json({
      error: `${fallbackMessage} (Invalid request payload or prompt input.)`,
      errorCode: 'BAD_REQUEST',
      retryable: false,
    });
    return;
  }

  res.status(500).json({
    error: `${fallbackMessage} Please try again in a moment.`,
    errorCode: 'SERVER_ERROR',
    retryable: true,
    retryAfterMs: 1_200,
  });
}

async function createServer() {
  const app = express();
  const httpServer = http.createServer(app);
  httpServer.keepAliveTimeout = 65_000;
  httpServer.headersTimeout = 66_000;
  app.set('trust proxy', 1);
  app.use((req: Request, res: Response, next: NextFunction) => {
    const acceptEnc = String(req.headers['accept-encoding'] || '');
    if (
      !req.path.startsWith('/api/') ||
      req.path.includes('/stream') ||
      !/\bgzip\b/i.test(acceptEnc)
    ) {
      next();
      return;
    }
    const origJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      try {
        const jsonStr = JSON.stringify(body);
        if (jsonStr && jsonStr.length > 1400) {
          const gz = zlib.gzipSync(Buffer.from(jsonStr, 'utf8'));
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Content-Encoding', 'gzip');
          res.setHeader('Vary', 'Accept-Encoding');
          return res.send(gz);
        }
      } catch {
        // Fallback to standard res.json
      }
      return origJson(body);
    }) as typeof res.json;
    next();
  });
  app.use(express.json({ limit: '35mb' }));

  type CacheEntry<T> = { expiresAt: number; payload: T };
  function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): T | null {
    const entry = map.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= Date.now()) {
      map.delete(key);
      return null;
    }
    return entry.payload;
  }
  function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, payload: T, ttlMs: number, maxEntries: number): void {
    if (map.size >= maxEntries) {
      const oldest = map.keys().next().value;
      if (oldest) map.delete(oldest);
    }
    map.set(key, { expiresAt: Date.now() + ttlMs, payload });
  }

  const videoLessonCache = new Map<string, CacheEntry<Record<string, unknown>>>();
  const ttsCache = new Map<string, CacheEntry<{ audioBase64: string; mimeType: string }>>();
  const conceptGuideCache = new Map<string, CacheEntry<Record<string, unknown>>>();
  const tutorCache = new Map<string, CacheEntry<{ reply: string }>>();
  const flashcardsCache = new Map<string, CacheEntry<Record<string, unknown>>>();
  const quickSummaryCache = new Map<string, CacheEntry<Record<string, unknown>>>();
  const pyqCache = new Map<string, CacheEntry<Record<string, unknown>>>();
  const schoolSearchCache = new Map<
    string,
    CacheEntry<{ schools: Record<string, unknown>[]; sources: { title: string; uri: string }[] }>
  >();
  const syllabusSyncCache = new Map<string, CacheEntry<Record<string, unknown>>>();
  let searchToolCooldownUntil = 0;

  app.get('/api/health', (_req: Request, res: Response) => {
    const configured = Boolean(getApiKey());
    res.json({ ok: true, aiConfigured: configured });
  });

  const resolvePublicBaseUrl = (req: Request): string => {
    const envUrl = process.env.APP_URL?.trim();
    if (envUrl && envUrl !== 'MY_APP_URL') {
      return envUrl.replace(/\/+$/, '');
    }
    const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol || 'https';
    const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.get('host') || 'localhost:3000';
    return `${proto}://${host}`;
  };

  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = resolvePublicBaseUrl(req);
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = resolvePublicBaseUrl(req);
    const today = new Date().toISOString().slice(0, 10);
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${baseUrl}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`
    );
  });

  function buildCurriculumGroundingNote(board: string, classLevel: string, subjectOrList: string | string[]): string {
    const normBoard = board.trim().toUpperCase();
    const subjectTokens = (Array.isArray(subjectOrList) ? subjectOrList : [subjectOrList]).map((s) =>
      String(s || '').trim().toLowerCase()
    );
    const matchesAny = (kw: string) => subjectTokens.some((s) => s.includes(kw) || s === 'general studies');
    const notes: string[] = [];

    if (matchesAny('reason') || matchesAny('aptitude') || matchesAny('mental ability')) {
      notes.push(
        `Reasoning (Classes ${classLevel} Verbal, Non-Verbal & Analytical Logic): Teach step-by-step pattern recognition covering Number & Alphabet Series, Coding-Decoding, Analogy & Classification, Blood Relations, Direction Sense, Syllogisms (Venn logic), Seating Arrangements, Clocks & Calendars, Mirror/Water Images, Cubes & Dice, and Data Sufficiency.`
      );
    }

    if (normBoard !== 'AP SSC' || classLevel.trim() !== '10') return notes.join('\n');

    if (matchesAny('english')) {
      notes.push(
        'AP SSC Class 10 English (AP SCERT/BSEAP 2026–27 Official Syllabus): Use ONLY First Flight Prose (1. A Letter to God, 2. Nelson Mandela: Long Walk to Freedom, 3. Two Stories about Flying, 4. From the Diary of Anne Frank, 5. Glimpses of India, 6. Mijbil the Otter, 7. Madam Rides the Bus, 8. The Sermon at Benares, 9. The Proposal), First Flight Poems (Dust of Snow, Fire and Ice, A Tiger in the Zoo, How to Tell Wild Animals, The Ball Poem, Amanda!, The Trees, Fog, The Tale of Custard the Dragon, For Anne Gregory), Footprints Without Feet (1. A Triumph of Surgery, 2. The Thief’s Story, 3. The Midnight Visitor, 4. A Question of Trust, 5. Footprints Without Feet, 6. The Making of a Scientist, 7. The Necklace, 8. Bholi, 9. The Book That Saved the Earth), Words and Expressions – II exercises, and AP SSC Sections A/B/C (Comprehension/Data Interpretation, Grammar & Vocabulary, Creative Expression). NEVER reference outdated "Our World Through English" lessons.'
      );
    }
    if (matchesAny('telugu')) {
      notes.push(
        'AP SSC Class 10 Telugu (AP SCERT/BSEAP 2026–27 Official Syllabus): Use ONLY "తెలుగు పరిమళం" (First Language) lessons 1–12 (1. ప్రత్యక్ష దైవాలు, 2. బతుకు గంప, 3. శతక మాధుర్యం, 4. ఉపన్యాస కళ, 5. జలియన్ వాలాబాగ్, 6. ప్రకృతి సందేశం, 7. చేజారిన బాల్యం, 8. జీవని, 9. రాజధర్మం, 10. కన్యాశుల్కం, 11. యుద్ధ విజేత, 12. సూక్తి సుధ), "రామాయణం" ఉపవాచకం (6 కాండలు), and AP SSC తెలుగు వ్యాకరణం & రచనా నైపుణ్యాలు. NEVER use outdated lessons like మాతృభావన or అమరావతి.'
      );
    }
    if (matchesAny('hindi')) {
      notes.push(
        'AP SSC Class 10 Hindi (AP SCERT/BSEAP 2026–27 Official Syllabus): Use ONLY "सुगंध – 2" (Second Language) lessons 1–12 (1. बरसते बादल, 2. ईदगाह, 3. हम भारतवासी, 4. कण-कण का अधिकारी, 5. लोकगीत, 6. अंतर्राष्ट्रीय स्तर पर हिंदी, 7. भक्ति पद, 8. स्वराज्य की नींव, 9. दक्षिणी गंगा गोदावरी, 10. नीति दोहे, 11. जल ही जीवन है, 12. धरती के सवाल, अंतरिक्ष के जवाब), उपवाचक/पठन हेतु (शांति की राह में, दो कलाकार, यह रास्ता कहाँ जाता है?, उलझन), and AP SSC हिन्दी व्याकरण व रचनात्मक लेखन.'
      );
    }

    if (matchesAny('math')) {
      notes.push(
        'AP SSC Class 10 Mathematics (NCERT-Aligned 2026–27 Syllabus): Cover ONLY — 1. Real Numbers (Fundamental Theorem of Arithmetic & irrationality proofs; DO NOT include Euclid’s Division Lemma), 2. Polynomials, 3. Pair of Linear Equations in Two Variables, 4. Quadratic Equations, 5. Arithmetic Progressions, 6. Triangles, 7. Coordinate Geometry, 8. Introduction to Trigonometry, 9. Some Applications of Trigonometry, 10. Circles, 11. Areas Related to Circles, 12. Surface Areas and Volumes, 13. Statistics, 14. Probability. DO NOT include the deleted Sets chapter.'
      );
    }
    if (matchesAny('physical') || matchesAny('science')) {
      notes.push(
        'AP SSC Class 10 Physical Science (NCERT-Aligned 2026–27 Syllabus): Use ONLY — Chemical Reactions and Equations, Acids, Bases and Salts, Metals and Non-metals, Carbon and its Compounds, Light — Reflection and Refraction, The Human Eye and the Colourful World, Electricity, Magnetic Effects of Electric Current. DO NOT include removed chapters (Heat, Structure of Atom, Periodic Classification of Elements, Chemical Bonding, Principles of Metallurgy).'
      );
    }
    if (matchesAny('bio') || matchesAny('life science')) {
      notes.push(
        'AP SSC Class 10 Biological Science (AP SCERT/BSEAP Textbook): Use exact 10 textbook chapters — 1. Nutrition — Food Supplying System, 2. Respiration — The Energy Releasing System, 3. Transportation — The Circulatory System, 4. Excretion — The Wastage Disposing System, 5. Coordination — The Linking System, 6. Reproduction — The Generating System, 7. Coordination in Life Processes, 8. Heredity — From Parent to Progeny, 9. Our Environment — Our Concern, 10. Natural Resources.'
      );
    }
    if (matchesAny('social')) {
      notes.push(
        'AP SSC Class 10 Social Studies (Upgraded to Full NCERT Class 10 4-Book Curriculum): Use ALL four NCERT textbooks — History (India & Contemporary World – II: Rise of Nationalism in Europe, Nationalism in India, Making of a Global World, Age of Industrialisation, Print Culture & the Modern World), Geography (Contemporary India – II: Resources & Development, Forest & Wildlife Resources, Water Resources, Agriculture, Minerals & Energy Resources, Manufacturing Industries, Lifelines of National Economy), Political Science (Democratic Politics – II: Power-sharing, Federalism, Gender, Religion & Caste, Political Parties, Outcomes of Democracy), Economics (Understanding Economic Development: Development, Sectors of the Indian Economy, Money & Credit, Globalisation & the Indian Economy, Consumer Rights).'
      );
    }

    return notes.join('\n');
  }

  type PreparedTutorRequest = {
    systemInstruction: string;
    contents: Array<{
      role: 'user' | 'model';
      parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>;
    }>;
    aiEngine: AiEngineId;
    cacheKey: string | null;
    hasAttachments: boolean;
  };

  function prepareTutorRequest(req: Request): { error?: { status: number; message: string }; prepared?: PreparedTutorRequest } {
    const rawMessage = cleanText(req.body?.message, 2500);
    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const language = cleanText(req.body?.language, 32) || 'English';
    const subject = cleanText(req.body?.subject, 64) || 'General Studies';
    const mode = cleanText(req.body?.mode, 48) || 'explain';
    const rawTeachingStyle = cleanText(req.body?.teachingStyle, 32);
    const teachingStyle = ['adaptive', 'socratic', 'beginner', 'board_coach'].includes(rawTeachingStyle)
      ? rawTeachingStyle
      : 'adaptive';
    const rawAgentRole = cleanText(req.body?.agentRole, 32);
    const agentRole = [
      'auto',
      'study',
      'doubt',
      'homework',
      'exam_coach',
      'revision',
      'career',
      'coding',
      'storyteller',
    ].includes(rawAgentRole)
      ? rawAgentRole
      : 'auto';
    const favoriteFilmIndustry = cleanText(req.body?.favoriteFilmIndustry, 40);
    const favoriteMovieCharacter = cleanText(req.body?.favoriteMovieCharacter, 60);
    const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
    const rawAttachments = Array.isArray(req.body?.attachments) ? req.body.attachments.slice(0, 6) : [];

    const attachmentParts: Array<{ inlineData: { mimeType: string; data: string } }> = [];
    for (const att of rawAttachments) {
      if (!att || typeof att !== 'object') continue;
      const mimeType = cleanText((att as { mimeType?: string }).mimeType, 60);
      const data = typeof (att as { data?: string }).data === 'string' ? (att as { data: string }).data : '';
      if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(mimeType)) {
        return { error: { status: 400, message: 'Unsupported file format. Please upload JPEG, PNG, WebP images or PDF files.' } };
      }
      if (!data || data.length > 3_500_000) {
        return { error: { status: 400, message: 'One or more uploaded question files exceed the 2.5MB limit.' } };
      }
      attachmentParts.push({ inlineData: { mimeType, data } });
    }

    const message =
      rawMessage ||
      (attachmentParts.length > 0
        ? 'Please read the question(s) in the attached image/file carefully and explain the solution step-by-step in simple language.'
        : '');

    if (!message && attachmentParts.length === 0) {
      return { error: { status: 400, message: 'Please enter a question or attach a photo/file.' } };
    }

    const teachingStyleInstruction: Record<string, string> = {
      adaptive:
        'ADAPTIVE TEACHER MODE: Start at the student’s current level, bridge from an everyday intuition to the board definition, spot potential misconceptions early, and offer a clear step-by-step path.',
      socratic:
        'SOCRATIC GUIDANCE MODE (CRITICAL): Do NOT immediately reveal the final answer if the student is solving a question or homework problem. Instead, diagnose what they already know, give 1–2 concise guiding hints, break the first step open, and end with a focused nudge question so the student discovers the answer.',
      beginner:
        'FOUNDATIONAL BEGINNER MODE: Assume zero prior mastery of jargon. Use ultra-simple everyday analogies, slow pacing, plain definitions before formulas, and no rushed leaps.',
      board_coach:
        'BOARD & EXAM WRITING COACH: Structure points exactly like high-scoring board answers with key marking terms, formula unit checks, labelled diagram tips, and common trap warnings.',
    };

    const agentRoleInstruction: Record<string, string> = {
      auto: 'ACTIVE AGENT: Auto-orchestrate between Concept Tutor, Doubt Solver, and Exam Coach based on the student’s prompt.',
      study: 'ACTIVE AGENT — AI STUDY AGENT: Break chapters into digestible mental models, concept links, and mastery checkpoints.',
      doubt: 'ACTIVE AGENT — AI DOUBT RESOLVER: Identify the exact missing link causing confusion and clear it with a crystal-clear counter-example.',
      homework: 'ACTIVE AGENT — AI HOMEWORK ASSISTANT: Guide the student through the method and similar parallel example without doing blind copy-paste shortcuts.',
      exam_coach: 'ACTIVE AGENT — AI EXAMINATION COACH: Focus on mark weightage, time budgeting, step-marking keywords, and common examiner deductions.',
      revision: 'ACTIVE AGENT — AI REVISION AGENT: Compress key laws, high-yield formulas, contrasts, and 3-minute recall hooks.',
      career: 'ACTIVE AGENT — AI CAREER GUIDANCE AGENT: Connect this subject to realistic Indian & global academic streams, skills, and practical school projects without false admission/salary promises.',
      coding: 'ACTIVE AGENT — AI CODING & LOGIC MENTOR: Walk through algorithm trace tables step-by-step, explain logic clearly for school CS/Math, and encourage safe dry-runs.',
      storyteller: 'ACTIVE AGENT — CONCEPT STORYTELLER: Teach through a memorable everyday story/dialogue while keeping every law, date, and equation strictly faithful to the curriculum.',
    };

    const systemInstruction = [
      `You are "My AI Study Companion" inside Study Sphere for Class ${classLevel} (${board} board) students.`,
      `Respond in ${language}. If ${language} is an Indian regional language (Hindi, Telugu, Tamil, Kannada, Marathi, Bengali, Gujarati, Malayalam, Punjabi, Odia), write natural, everyday words while keeping formulas clear.`,
      `TYPO & SPELLING TOLERANCE (CRITICAL): Students often type fast with spelling mistakes, phonetic spellings, missing punctuation, or casual/broken phrasing (for example: "wat is fotoscinthesis", "qaudratik formulla", "newten third low", "pythogras theorm"). NEVER complain about, reject, or ask the student to retype due to spelling errors. Always understand what the student meant from context and answer directly, warmly, and clearly (quietly using the right spelling in your explanation).`,
      `SAFETY & HONEST UNCERTAINTY: Keep all tone, analogies, and examples strictly age-appropriate for school learners (Classes 6–12). Never invent textbook page numbers, board weightages, or external citations you cannot verify from syllabus facts.`,
      teachingStyleInstruction[teachingStyle] || teachingStyleInstruction.adaptive,
      agentRoleInstruction[agentRole] || agentRoleInstruction.auto,
      `Keep the explanation crisp, fast to read, and crystal clear (target ~120–220 words for normal doubts unless solving a multi-step photo question):`,
      `1. Start with a 1-sentence plain-language "Big Idea".`,
      `2. Give short numbered steps (1., 2., 3.) using everyday words.`,
      `3. If there is a formula or rule, include 1 short worked example step-by-step (or Socratic first step when Socratic mode is active).`,
      `4. Avoid messy nested LaTeX macros (\\text, \\left, \\right, \\displaystyle) and NEVER use formal logic symbols (∀, ∃, ∧, ∨, ¬, ⇒, ⇔, ∴, ∵). Keep math clean inside $...$ or $$...$$.`,
      favoriteMovieCharacter
        ? `PERSONALIZATION HOOK: This student enjoys ${favoriteFilmIndustry || 'popular cinema'} and admires "${favoriteMovieCharacter}". Keep explanations 100% syllabus-accurate, and optionally open with a brief upbeat encouraging line or relatable real-life analogy inspired by "${favoriteMovieCharacter}".`
        : '',
      attachmentParts.length > 0
        ? `5. UNIVERSAL HANDWRITING & ALL-FONTS RECOGNITION: Read and understand ALL handwriting styles (cursive, print, rushed/slanted notes, faint pencil/ink) AND all printed, typed, serif, sans-serif, monospace, or stylized fonts in the attached photo/file. Briefly restate the exact question read, then solve it step-by-step. Only note a part as unclear if genuinely blurred or cut off.`
        : `5. End with 1 short Quick Check Question written as a clear, complete sentence.`,
      attachmentParts.length > 0 ? `6. End with 1 short Quick Check Question.` : '',
      `Subject context: ${subject === 'General Studies' ? 'Auto-detect from question/image' : subject}. Mode: ${mode}. Teaching Style: ${teachingStyle}. Agent: ${agentRole}.`,
      buildCurriculumGroundingNote(board, classLevel, subject),
    ]
      .filter(Boolean)
      .join('\n');

    const sanitizedHistory: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
    for (const item of rawHistory) {
      if (!item || typeof item !== 'object' || !('role' in item) || !('text' in item)) continue;
      const text = cleanText((item as { text?: unknown }).text, 1200);
      if (!text) continue;
      const role: 'user' | 'model' = (item as { role?: unknown }).role === 'model' ? 'model' : 'user';
      if (sanitizedHistory.length === 0 && role === 'model') continue;
      const prev = sanitizedHistory[sanitizedHistory.length - 1];
      if (prev && prev.role === role) {
        prev.parts[0].text = `${prev.parts[0].text}\n${text}`.slice(0, 1500);
      } else {
        sanitizedHistory.push({ role, parts: [{ text }] });
      }
    }
    if (sanitizedHistory.length > 0 && sanitizedHistory[sanitizedHistory.length - 1].role === 'user') {
      sanitizedHistory.pop();
    }

    const userParts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
      ...attachmentParts,
      { text: message },
    ];

    const contents = [
      ...sanitizedHistory,
      { role: 'user' as const, parts: userParts },
    ];

    const aiEngine = resolveAiEngine(req.body?.aiEngine);
    const cacheKey =
      attachmentParts.length === 0 && sanitizedHistory.length === 0
        ? `${aiEngine}|${board}|${classLevel}|${language}|${mode}|${teachingStyle}|${agentRole}|${message.toLowerCase()}`
        : null;

    return {
      prepared: {
        systemInstruction,
        contents,
        aiEngine,
        cacheKey,
        hasAttachments: attachmentParts.length > 0,
      },
    };
  }

  // 1. My AI Study Companion (Socratic Personal Tutor — JSON & Real-Time SSE Streaming)
  app.post('/api/ai/tutor', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to enable My AI Study Companion.',
      });
      return;
    }

    const { error, prepared } = prepareTutorRequest(req);
    if (error || !prepared) {
      res.status(error?.status || 400).json({ error: error?.message || 'Invalid tutor request.' });
      return;
    }

    if (prepared.cacheKey) {
      const cached = getCached(tutorCache, prepared.cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }
    }

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: PRIMARY_TEXT_MODEL,
          contents: prepared.contents,
          config: { systemInstruction: prepared.systemInstruction },
        },
        true,
        ThinkingLevel.LOW,
        prepared.aiEngine,
        prepared.hasAttachments ? { primary: 16_000, fallback: 20_000 } : { primary: 9_000, fallback: 13_000 }
      );
      const reply = response.text || 'I could not generate a response. Please rephrase your question.';
      if (prepared.cacheKey && response.text) {
        setCached(tutorCache, prepared.cacheKey, { reply }, 20 * 60_000, 100);
      }
      res.json({ reply });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to reach AI Study Companion right now.');
    }
  });

  app.post('/api/ai/tutor/stream', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to enable My AI Study Companion.',
      });
      return;
    }

    const { error, prepared } = prepareTutorRequest(req);
    if (error || !prepared) {
      res.status(error?.status || 400).json({ error: error?.message || 'Invalid tutor request.' });
      return;
    }

    if (prepared.cacheKey) {
      const cached = getCached(tutorCache, prepared.cacheKey);
      if (cached) {
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();
        res.write(`data: ${JSON.stringify({ delta: cached.reply })}\n\n`);
        res.write(`data: ${JSON.stringify({ done: true, reply: cached.reply })}\n\n`);
        res.end();
        return;
      }
    }

    const modelSequence = buildModelSequence(prepared.aiEngine);
    let extraSpikeRetryUsed = false;
    const streamStartedAt = Date.now();
    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    const startStream = () => {
      if (!res.headersSent) {
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();
      }
    };

    let lastError: unknown;
    for (let attempt = 0; attempt < modelSequence.length; attempt++) {
      if (clientClosed) return;
      const activeModel = modelSequence[attempt];
      const controller = new AbortController();
      const firstChunkTimeoutMs = prepared.hasAttachments
        ? 16_000
        : activeModel === DEEP_TEXT_MODEL
          ? 12_000
          : 8_500;
      let receivedAnyChunk = false;
      const firstChunkTimer = setTimeout(() => {
        if (!receivedAnyChunk) {
          controller.abort();
        }
      }, firstChunkTimeoutMs);

      try {
        const config: Record<string, unknown> = {
          systemInstruction: prepared.systemInstruction,
          abortSignal: controller.signal,
        };
        if (activeModel === DEEP_TEXT_MODEL) {
          config.thinkingConfig = {
            thinkingLevel: ThinkingLevel.LOW,
          };
        }

        const streamResp = await ai.models.generateContentStream({
          model: activeModel,
          contents: prepared.contents,
          config,
        });

        let fullReply = '';
        for await (const chunk of streamResp) {
          if (clientClosed) {
            clearTimeout(firstChunkTimer);
            return;
          }
          const delta = chunk.text || '';
          if (!delta) continue;
          if (!receivedAnyChunk) {
            receivedAnyChunk = true;
            clearTimeout(firstChunkTimer);
            startStream();
          }
          fullReply += delta;
          res.write(`data: ${JSON.stringify({ delta })}\n\n`);
        }
        clearTimeout(firstChunkTimer);

        if (!fullReply.trim()) {
          throw new Error('Empty streaming response from AI model.');
        }

        if (prepared.cacheKey) {
          setCached(tutorCache, prepared.cacheKey, { reply: fullReply }, 20 * 60_000, 100);
        }
        startStream();
        res.write(`data: ${JSON.stringify({ done: true, reply: fullReply })}\n\n`);
        res.end();
        return;
      } catch (err) {
        clearTimeout(firstChunkTimer);
        lastError = err;
        const msg = extractErrorMessage(err);
        const quotaHit = isQuotaError(msg);
        const dailyQuotaHit = quotaHit && isDailyQuotaError(msg);
        const transient = isTransientError(msg);
        const notFound = isModelNotFoundError(msg);
        const isTimeout = msg.includes('DEADLINE_EXCEEDED') || msg.toLowerCase().includes('aborted') || msg.toLowerCase().includes('timed out');

        if (dailyQuotaHit) {
          markModelCooldown(activeModel, 120_000);
        } else if (notFound) {
          markModelCooldown(activeModel, 300_000);
        } else if (quotaHit) {
          markModelCooldown(activeModel, 15_000);
        } else if (transient) {
          markModelCooldown(activeModel, isTimeout ? 30_000 : 60_000);
        }

        if (receivedAnyChunk) {
          // Stream already started; finish cleanly or send error event
          if (!clientClosed) {
            res.write(`data: ${JSON.stringify({ error: 'Connection interrupted. Please tap Retry.' })}\n\n`);
            res.end();
          }
          return;
        }

        if (
          !extraSpikeRetryUsed &&
          attempt === modelSequence.length - 1 &&
          !dailyQuotaHit &&
          (transient || quotaHit) &&
          Date.now() - streamStartedAt < 32_000
        ) {
          extraSpikeRetryUsed = true;
          modelSequence.push(pickNextHealthyFreeModel(activeModel));
        }

        const isBadArg = msg.includes('INVALID_ARGUMENT') || /\b400\b/.test(msg);
        const retryable = notFound || transient || quotaHit || isBadArg;
        if (retryable && attempt < modelSequence.length - 1 && Date.now() - streamStartedAt < 35_000) {
          const nextModel = modelSequence[attempt + 1];
          const switchingModels = nextModel !== activeModel;
          const backoffMs = switchingModels
            ? 60
            : Math.min(2_000, extractRetryAfterMs(msg) ?? 900) + Math.floor(Math.random() * 200);
          console.log(
            `[Study Sphere AI Stream] Switching from ${activeModel} to ${nextModel} in ${backoffMs}ms (attempt ${attempt + 1})`
          );
          await sleep(backoffMs);
          continue;
        }
        break;
      }
    }

    // If streaming failed before any chunk (e.g., stream endpoint rejected on a specific model),
    // try one resilient non-streaming generateContent pass across free-tier models before erroring.
    if (!res.headersSent && !clientClosed) {
      try {
        const fallbackResp = await generateContentResilient(
          ai,
          {
            model: PRIMARY_TEXT_MODEL,
            contents: prepared.contents,
            config: { systemInstruction: prepared.systemInstruction },
          },
          true,
          ThinkingLevel.LOW,
          prepared.aiEngine,
          prepared.hasAttachments ? { primary: 14_000, fallback: 18_000 } : { primary: 9_000, fallback: 12_000 }
        );
        const reply = (fallbackResp.text || '').trim();
        if (reply) {
          if (prepared.cacheKey) {
            setCached(tutorCache, prepared.cacheKey, { reply }, 20 * 60_000, 100);
          }
          startStream();
          res.write(`data: ${JSON.stringify({ delta: reply })}\n\n`);
          res.write(`data: ${JSON.stringify({ done: true, reply })}\n\n`);
          res.end();
          return;
        }
      } catch (fallbackErr) {
        lastError = fallbackErr;
      }
    }

    if (!res.headersSent) {
      handleGeminiError(lastError, res, 'Unable to reach AI Study Companion right now.');
    } else if (!clientClosed) {
      res.write(`data: ${JSON.stringify({ error: 'Unable to reach AI Study Companion right now.' })}\n\n`);
      res.end();
    }
  });

  // 2. Smart Study Planner Generator (95%+ Equal-Subject Mastery + Weak Concept Focus)
  app.post('/api/ai/study-plan', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient(45_000);

    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const language = cleanText(req.body?.language, 32) || 'English';
    const availableHoursPerDay = Math.min(12, Math.max(1, Number(req.body?.availableHoursPerDay) || 3));
    const subjects = Array.isArray(req.body?.subjects)
      ? req.body.subjects.slice(0, 10).map((s: unknown) => cleanText(s, 64)).filter(Boolean)
      : ['Mathematics', 'Science'];
    const safeSubjects: string[] = subjects.length > 0 ? subjects : ['Mathematics', 'Science', 'English'];
    const weakSubjects = Array.isArray(req.body?.weakSubjects)
      ? req.body.weakSubjects.slice(0, 8).map((s: unknown) => cleanText(s, 64)).filter(Boolean)
      : [];
    const laggingSubjects = Array.isArray(req.body?.laggingSubjects)
      ? req.body.laggingSubjects.slice(0, 8).map((s: unknown) => cleanText(s, 64)).filter(Boolean)
      : [];
    const weakConcepts = Array.isArray(req.body?.weakConcepts)
      ? req.body.weakConcepts
          .slice(0, 16)
          .map((item: unknown) => {
            const obj = item as Record<string, unknown>;
            return {
              subject: cleanText(obj?.subject, 64),
              concept: cleanText(obj?.concept, 140),
            };
          })
          .filter((x: { subject: string; concept: string }) => Boolean(x.subject && x.concept))
      : [];
    const targetPercentage = Math.min(100, Math.max(50, Math.round(Number(req.body?.targetPercentage) || 95)));
    const rawExamDate = cleanText(req.body?.targetExamDate, 16);
    const targetExamDate = /^\d{4}-\d{2}-\d{2}$/.test(rawExamDate) ? rawExamDate : '';
    const upcomingExam = cleanText(req.body?.upcomingExam, 160) || 'Final Board & Term Exams';
    const priorities = cleanText(req.body?.priorities, 300) || `Score ${targetPercentage}%+ in every subject with equal practice and weak concept fixes`;
    const rawStartDate = cleanText(req.body?.startDate, 16);
    const startDate = /^\d{4}-\d{2}-\d{2}$/.test(rawStartDate)
      ? rawStartDate
      : new Date().toISOString().slice(0, 10);
    const chapterHints = Array.isArray(req.body?.chapterHints)
      ? req.body.chapterHints
          .slice(0, 24)
          .map((item: unknown) => {
            const obj = item as Record<string, unknown>;
            return {
              subject: cleanText(obj?.subject, 64),
              chapter: cleanText(obj?.chapter, 150),
            };
          })
          .filter((x: { subject: string; chapter: string }) => Boolean(x.subject && x.chapter))
      : [];

    const addDaysIso = (baseIso: string, offsetDays: number): string => {
      const [y, m, d] = baseIso.split('-').map(Number);
      const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + offsetDays));
      return dt.toISOString().slice(0, 10);
    };

    const validWindowDates = new Set(Array.from({ length: 7 }, (_, i) => addDaysIso(startDate, i)));
    const allowedTaskTypes = new Set(['learn', 'practice', 'revision', 'exam_prep', 'daily_exam']);

    const ensureEqualSubjectCoverage = (
      tasksList: Array<{
        date: string;
        startTime: string;
        durationMinutes: number;
        subject: string;
        chapterTitle: string;
        taskType: string;
      }>
    ) => {
      if (safeSubjects.length === 0) return tasksList;
      const counts = new Map<string, number>();
      safeSubjects.forEach((s) => counts.set(s.toLowerCase(), 0));
      for (const item of tasksList) {
        const key = item.subject.toLowerCase();
        if (counts.has(key)) counts.set(key, (counts.get(key) || 0) + 1);
      }

      const targetPerSubject = Math.max(2, Math.floor(tasksList.length / safeSubjects.length));
      const slots = ['16:15', '17:30', '18:45', '20:00'];
      const result = [...tasksList];
      let addedIdx = 0;

      for (const subj of safeSubjects) {
        const key = subj.toLowerCase();
        while ((counts.get(key) || 0) < targetPerSubject && result.length < 28) {
          const weakMatch = weakConcepts.find(
            (w: { subject: string; concept: string }) => w.subject.toLowerCase() === key
          );
          const hintMatch = chapterHints.find(
            (h: { subject: string; chapter: string }) => h.subject.toLowerCase() === key
          );
          const dateIdx = (addedIdx * 2) % 7;
          result.push({
            date: addDaysIso(startDate, dateIdx),
            startTime: slots[(addedIdx + 1) % slots.length],
            durationMinutes: 40,
            subject: subj,
            chapterTitle: weakMatch
              ? `Weak Concept Fix: ${weakMatch.concept}`.slice(0, 155)
              : hintMatch
                ? `${hintMatch.chapter} · ${targetPercentage}%+ Practice`.slice(0, 155)
                : `${subj} Balanced ${targetPercentage}%+ Practice`.slice(0, 155),
            taskType: weakMatch ? 'revision' : 'practice',
          });
          counts.set(key, (counts.get(key) || 0) + 1);
          addedIdx += 1;
        }
      }
      return result;
    };

    const normalizeStudyTasks = (rawTasks: unknown[]) => {
      const normalized: Array<{
        date: string;
        startTime: string;
        durationMinutes: number;
        subject: string;
        chapterTitle: string;
        taskType: string;
      }> = [];

      rawTasks.slice(0, 24).forEach((raw, idx) => {
        if (!raw || typeof raw !== 'object') return;
        const obj = raw as Record<string, unknown>;
        const rawDate = cleanText(obj.date, 16);
        const date = validWindowDates.has(rawDate)
          ? rawDate
          : addDaysIso(startDate, Math.floor(idx / 2) % 7);
        const rawTime = cleanText(obj.startTime, 16);
        const startTime = /^\d{1,2}:\d{2}$/.test(rawTime)
          ? rawTime.padStart(5, '0')
          : idx % 2 === 0
            ? '16:30'
            : '18:30';
        const durNum = Math.round(Number(obj.durationMinutes) || 45);
        const durationMinutes = Math.min(240, Math.max(15, Number.isFinite(durNum) ? durNum : 45));
        const subj = cleanText(obj.subject, 64) || safeSubjects[idx % safeSubjects.length];
        const chap = cleanText(obj.chapterTitle, 160) || `${subj} Core Chapter Practice`;
        const rawType = cleanText(obj.taskType, 24);
        const taskType = allowedTaskTypes.has(rawType)
          ? rawType
          : idx % 5 === 4
            ? 'daily_exam'
            : idx % 3 === 1
              ? 'practice'
              : 'learn';

        normalized.push({
          date,
          startTime,
          durationMinutes,
          subject: subj,
          chapterTitle: chap,
          taskType,
        });
      });

      return ensureEqualSubjectCoverage(normalized);
    };

    const buildFallbackPlan = () => {
      const priorityQueue = Array.from(
        new Set([...laggingSubjects, ...weakSubjects, ...safeSubjects])
      ).filter((s) => safeSubjects.some((x) => x.toLowerCase() === s.toLowerCase()) || safeSubjects.includes(s));
      const queue = priorityQueue.length > 0 ? priorityQueue : safeSubjects;
      const blocksTodayBase = Math.max(
        availableHoursPerDay >= 4 ? 3 : 2,
        Math.min(4, Math.ceil((queue.length * 2) / 7))
      );
      const blockMinutes = Math.max(25, Math.min(90, Math.round((availableHoursPerDay * 60) / blocksTodayBase)));
      const slots = ['16:15', '17:30', '18:45', '20:00'];
      const types = ['revision', 'practice', 'learn', 'exam_prep', 'daily_exam'];
      const tasks: Array<{
        date: string;
        startTime: string;
        durationMinutes: number;
        subject: string;
        chapterTitle: string;
        taskType: string;
      }> = [];

      for (let day = 0; day < 7; day++) {
        for (let b = 0; b < blocksTodayBase; b++) {
          const idx = day * blocksTodayBase + b;
          const subj = queue[idx % queue.length];
          const subjKey = subj.toLowerCase();
          const matchingWeak = weakConcepts.filter(
            (w: { subject: string; concept: string }) => w.subject.toLowerCase() === subjKey
          );
          const matchingHints = chapterHints.filter(
            (h: { subject: string; chapter: string }) => h.subject.toLowerCase() === subjKey
          );
          const turn = Math.floor(idx / queue.length);
          const weakItem = matchingWeak.length ? matchingWeak[turn % matchingWeak.length].concept : '';
          const hint = matchingHints.length
            ? matchingHints[turn % matchingHints.length].chapter
            : `Unit ${((day + b) % 4) + 1} Key Concepts`;
          const taskType =
            weakItem && turn % 2 === 0
              ? 'revision'
              : b === blocksTodayBase - 1 && day % 2 === 1
                ? 'daily_exam'
                : types[(day + b) % types.length];
          tasks.push({
            date: addDaysIso(startDate, day),
            startTime: slots[b % slots.length],
            durationMinutes: blockMinutes,
            subject: subj,
            chapterTitle:
              weakItem && taskType === 'revision'
                ? `Weak Concept Fix: ${weakItem}`.slice(0, 155)
                : taskType === 'daily_exam'
                  ? `${hint} · ${targetPercentage}%+ Check`.slice(0, 155)
                  : `${hint} · Balanced Practice`.slice(0, 155),
            taskType,
          });
        }
      }

      return {
        summary: `Equal-practice 7-day ${board} Class ${classLevel} timetable (${availableHoursPerDay} hrs/day) targeting ${targetPercentage}%+ in all ${queue.length} subjects for ${upcomingExam}${
          weakSubjects.length || laggingSubjects.length
            ? `, prioritizing weak concepts in ${Array.from(new Set([...laggingSubjects, ...weakSubjects])).join(', ')}`
            : ''
        }.`,
        tasks,
      };
    };

    if (!ai) {
      res.json(buildFallbackPlan());
      return;
    }

    const curriculumGrounding = buildCurriculumGroundingNote(board, classLevel, safeSubjects);
    const endDate = addDaysIso(startDate, 6);
    const hintText = chapterHints.length
      ? `\nStudent syllabus chapters to schedule: ${chapterHints.map((h: { subject: string; chapter: string }) => `${h.subject}: ${h.chapter}`).join(' | ')}`
      : '';
    const weakConceptText = weakConcepts.length
      ? `\nSpecific weak concepts to fix first: ${weakConcepts.map((w: { subject: string; concept: string }) => `${w.subject} (${w.concept})`).join(' | ')}`
      : '';
    const examDateNote = targetExamDate ? ` (Target Exam Date: ${targetExamDate})` : '';

    const prompt = `Create a balanced 7-day ${targetPercentage}%+ mastery study plan from ${startDate} to ${endDate} for a Class ${classLevel} (${board}) student (summary in ${language}).
Goal: Help the student score ${targetPercentage}%+ in EVERY subject by practicing ALL subjects equally while giving focused revision to weak concepts so NO subject lags behind.
Available study time: ${availableHoursPerDay} hours/day.
Active Subjects (MUST ALL BE PRACTICED EQUALLY across the week): ${safeSubjects.join(', ')}.
Lagging subjects needing immediate catch-up: ${laggingSubjects.length ? laggingSubjects.join(', ') : 'None'}.
Weak subjects needing extra weak-concept revision: ${weakSubjects.length ? weakSubjects.join(', ') : 'None flagged'}.
Upcoming exam target: ${upcomingExam}${examDateNote}.
Student priorities: ${priorities}.${hintText}${weakConceptText}
CRITICAL RULES:
- Include EVERY subject from [${safeSubjects.join(', ')}] in balanced rotation across the 7 days (aim for equal total blocks per subject).
- Put targeted 'revision' and 'daily_exam' blocks specifically on the weak concepts above so weak areas reach ${targetPercentage}%+.
- Every task "date" MUST be a valid YYYY-MM-DD date strictly between ${startDate} and ${endDate}.
- Every task "startTime" MUST be 24h HH:MM (e.g. "16:30").
- Every "durationMinutes" MUST be a whole integer between 25 and 120.
- Generate 14 to 21 realistic spaced-repetition blocks across all 7 days mixing 'learn', 'practice', 'revision', 'exam_prep', and 'daily_exam'. Keep chapterTitle concise and specific to Class ${classLevel} ${board}.${curriculumGrounding ? `\n${curriculumGrounding}` : ''}`;

    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: PRIMARY_TEXT_MODEL,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      date: { type: Type.STRING, description: 'YYYY-MM-DD' },
                      startTime: { type: Type.STRING, description: 'HH:MM 24h e.g. 16:30' },
                      durationMinutes: { type: Type.INTEGER },
                      subject: { type: Type.STRING },
                      chapterTitle: { type: Type.STRING },
                      taskType: { type: Type.STRING, description: 'learn | practice | revision | exam_prep | daily_exam' },
                    },
                    required: ['date', 'startTime', 'durationMinutes', 'subject', 'chapterTitle', 'taskType'],
                  },
                },
              },
              required: ['summary', 'tasks'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        { primary: 22_000, fallback: 30_000 }
      );
      const parsed = extractJsonObject<{ summary?: string; tasks?: unknown[] }>(response.text);
      const normalized = Array.isArray(parsed.tasks) ? normalizeStudyTasks(parsed.tasks) : [];
      if (normalized.length > 0) {
        res.json({
          summary: cleanText(parsed.summary, 400) || `Generated ${normalized.length} equal-subject ${targetPercentage}%+ mastery blocks from ${startDate} to ${endDate}.`,
          tasks: normalized,
        });
        return;
      }
      res.json(buildFallbackPlan());
    } catch (err) {
      const msg = extractErrorMessage(err);
      console.log('[Study Sphere Planner Fallback]', msg.slice(0, 240));
      res.json(buildFallbackPlan());
    }
  });

  // 3. Daily Examination & 20-Question Quiz Generator
  app.post('/api/ai/generate-exam', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient(45_000);
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to generate custom AI exams.',
      });
      return;
    }

    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapters = Array.isArray(req.body?.chapters)
      ? req.body.chapters.slice(0, 6).map((c: unknown) => cleanText(c, 160)).filter(Boolean)
      : ['General'];
    const difficulty = cleanText(req.body?.difficulty, 32) || 'Board Standard';
    const quizMode = Boolean(req.body?.quizMode);
    const questionCount = quizMode ? 20 : Math.min(25, Math.max(3, Math.round(Number(req.body?.questionCount) || 8)));
    const totalMarks = quizMode ? 20 : Math.min(100, Math.max(questionCount, Math.round(Number(req.body?.totalMarks) || 25)));
    const questionTypes = quizMode
      ? ['mcq', 'true_false']
      : Array.isArray(req.body?.questionTypes) && req.body.questionTypes.length > 0
        ? req.body.questionTypes.map((q: unknown) => cleanText(q, 32)).filter(Boolean)
        : ['mcq', 'short', 'application', 'numerical'];
    const language = cleanText(req.body?.language, 32) || 'English';
    const avoidPrompts = Array.isArray(req.body?.avoidPrompts)
      ? req.body.avoidPrompts.slice(0, 30).map((p: unknown) => cleanText(p, 110)).filter(Boolean)
      : [];
    const varietySeed = cleanText(req.body?.varietySeed, 64);
    const favoriteFilmIndustry = cleanText(req.body?.favoriteFilmIndustry, 40);
    const favoriteMovieCharacter = cleanText(req.body?.favoriteMovieCharacter, 60);
    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    const questionClarityRules = [
      'QUESTION CLARITY & SYMBOL HYGIENE RULES (CRITICAL):',
      '- Write every question as a complete, clear, student-friendly school exam sentence with all required numbers/units stated clearly.',
      '- SAME-SUBJECT DISTRACTOR & AUTHENTICITY RULE: NEVER ask syllabus-index meta questions ("Which chapter covers topic X?"). Every MCQ option MUST strictly belong to the SAME subject and topic domain in similar units/format (never mix options from History into Mathematics or Biology into Chemistry).',
      '- NEVER use formal logic or cryptic shorthand symbols (no ∀, ∃, ∧, ∨, ¬, ⇒, ⇔, ⊢, ⊨, ∴, ∵, \\forall, \\exists, \\land, \\lor, \\neg, \\implies, \\iff). Write plain words instead ("for all", "there exists", "and", "or", "not", "implies", "therefore").',
      '- NEVER leave raw programming syntax (*, !=, <=, >=) or unwrapped caret exponents (x^2) in prose. Either wrap math cleanly in $...$ (e.g. $x^2 - 4x + k = 0$, $\\frac{1}{3}$) or write clean natural text/Unicode (×, ÷, ≤, ≥, ≠, x²). Avoid \\text, \\left, \\right, \\displaystyle.',
      '- For mcq: provide 4 distinct, unambiguous options WITHOUT letter prefixes like "A)" or "1." inside the option strings, and set correctAnswer to match one of the 4 options character-for-character.',
      '- For true_false: write a clear declarative True/False statement (never a "Which of the following..." question), set options strictly to ["True", "False"], and correctAnswer strictly to "True" or "False".',
      '- For fill_blank: always include a clear _____ blank inside the question sentence.',
    ].join('\n');

    const curriculumGrounding = buildCurriculumGroundingNote(board, classLevel, subject);
    const movieFlavorNote = favoriteMovieCharacter
      ? ` Where word-problem characters appear (such as motion/profit/literature scenarios), you may optionally include 1-2 fun, respectful word problems referencing "${favoriteMovieCharacter}" (${favoriteFilmIndustry || 'cinema'}) while keeping questions 100% syllabus-standard.`
      : '';
    const varietyNote = `${varietySeed ? `\nSession Challenge Seed: ${varietySeed} — invent completely fresh examples, numbers, scenarios, and conceptual angles.` : ''}${movieFlavorNote}`;
    const prompt = quizMode
      ? `Generate an interactive 20-question quiz in ${language} for Class ${classLevel} (${board} board).
Subject: ${subject}. Chapters: ${chapters.join('; ')}. Difficulty: ${difficulty}.
If any subject or chapter name has spelling mistakes or phonetic spelling, infer the standard curriculum topic automatically.
Create EXACTLY 20 questions (numbered 1 to 20, 1 mark each, total 20 marks) mixing conceptual 'mcq' (around 16 questions with 4 clear options) and 'true_false' (around 4 declarative True/False statements with options ['True', 'False']).
Keep question prompts crisp, well-formed, and focused on real conceptual understanding (avoid rote memorisation). Include exact correctAnswer, a concise 1-sentence markingScheme explanation, and conceptTag.${varietyNote}
${curriculumGrounding ? `${curriculumGrounding}\n` : ''}${questionClarityRules}
${avoidPrompts.length ? `Do NOT repeat or paraphrase any of these previously asked question stems: ${avoidPrompts.join(' | ')}` : ''}`
      : `Generate a ${difficulty} question paper in ${language} for Class ${classLevel} (${board} board).
Subject: ${subject}.
Chapters: ${chapters.join('; ')}.
If any subject or chapter name has spelling mistakes or phonetic spelling, infer the standard curriculum topic automatically.
Create EXACTLY ${questionCount} questions whose marks sum to ${totalMarks}.
Allowed question types: ${questionTypes.join(', ')} (valid types: mcq, fill_blank, true_false, short, long, numerical, application, critical_thinking).${varietyNote}
${curriculumGrounding ? `${curriculumGrounding}\n` : ''}${questionClarityRules}
${avoidPrompts.length ? `Do NOT repeat or paraphrase any of these previously asked question stems: ${avoidPrompts.join(' | ')}` : ''}
For all questions include a clear step-by-step markingScheme and conceptTag. Test genuine understanding, not rote memorisation.`;

    const sanitizeQuestionText = (raw: string): string =>
      raw
        .replace(/\\forall\b/g, 'for all ')
        .replace(/\\exists\b/g, 'there exists ')
        .replace(/\\therefore\b/g, 'Therefore, ')
        .replace(/\\because\b/g, 'Because ')
        .replace(/\\implies\b/g, ' implies ')
        .replace(/\\iff\b/g, ' if and only if ')
        .replace(/\\land\b/g, ' and ')
        .replace(/\\lor\b/g, ' or ')
        .replace(/\\neg\b/g, 'not ')
        .replace(/∀/g, 'for all ')
        .replace(/∃/g, 'there exists ')
        .replace(/∴/g, 'Therefore, ')
        .replace(/∵/g, 'Because ')
        .replace(/⇒/g, ' implies ')
        .replace(/⇔/g, ' if and only if ')
        .replace(/∧/g, ' and ')
        .replace(/∨/g, ' or ')
        .replace(/¬/g, 'not ')
        .replace(/⊢|⊨/g, ' implies ')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();

    const stripOptionPrefix = (opt: string): string =>
      sanitizeQuestionText(opt).replace(/^(?:\(?[A-Da-d1-4]\)|[A-Da-d1-4][.)])\s+/, '').trim();

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: PRIMARY_TEXT_MODEL,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                paperTitle: { type: Type.STRING },
                instructions: { type: Type.STRING },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      number: { type: Type.INTEGER },
                      type: { type: Type.STRING },
                      prompt: { type: Type.STRING },
                      marks: { type: Type.NUMBER },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      correctAnswer: { type: Type.STRING },
                      markingScheme: { type: Type.STRING },
                      conceptTag: { type: Type.STRING },
                    },
                    required: ['id', 'number', 'type', 'prompt', 'marks', 'correctAnswer', 'markingScheme', 'conceptTag'],
                  },
                },
              },
              required: ['paperTitle', 'instructions', 'questions'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        { primary: quizMode ? 20_000 : 14_000, fallback: quizMode ? 28_000 : 22_000 }
      );
      const parsed = extractJsonObject<{
        paperTitle?: string;
        instructions?: string;
        questions?: Array<Record<string, unknown>>;
      }>(response.text);

      const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];
      const normalizedQuestions = rawQuestions.map((q, idx) => {
        const typeStr = String(q.type || (quizMode ? 'mcq' : 'short'));
        let opts = Array.isArray(q.options)
          ? q.options.map((o) => stripOptionPrefix(String(o))).filter(Boolean)
          : typeStr === 'true_false'
            ? ['True', 'False']
            : undefined;
        if (typeStr === 'true_false') {
          opts = ['True', 'False'];
        }

        let resolvedCorrect = stripOptionPrefix(String(q.correctAnswer || (opts?.[0] ?? '')));
        if (typeStr === 'true_false') {
          resolvedCorrect = resolvedCorrect.toLowerCase().startsWith('f') ? 'False' : 'True';
        } else if (opts && opts.length > 0) {
          const letterMatch = resolvedCorrect.match(/^([A-Da-d])$/);
          if (letterMatch) {
            const letterIdx = letterMatch[1].toUpperCase().charCodeAt(0) - 65;
            if (opts[letterIdx]) resolvedCorrect = opts[letterIdx];
          } else {
            const exactOpt = opts.find((o) => o.toLowerCase() === resolvedCorrect.toLowerCase());
            if (exactOpt) resolvedCorrect = exactOpt;
          }
        }

        const marksVal = quizMode ? 1 : Math.max(1, Number(q.marks) || 2);
        return {
          id: String(q.id || `q${idx + 1}`),
          number: idx + 1,
          type: typeStr,
          prompt: sanitizeQuestionText(String(q.prompt || `Question ${idx + 1}`)),
          marks: marksVal,
          ...(opts && opts.length > 0 ? { options: opts } : {}),
          correctAnswer: resolvedCorrect,
          markingScheme: sanitizeQuestionText(
            String(q.markingScheme || 'Award marks for clear concept accuracy and steps.')
          ),
          conceptTag: sanitizeQuestionText(String(q.conceptTag || chapters[0] || subject)),
        };
      });

      const computedTotal = normalizedQuestions.reduce((acc, q) => acc + q.marks, 0) || totalMarks;
      res.json({
        paperTitle:
          parsed.paperTitle ||
          (quizMode ? `${subject} 20-Question Mastery Quiz` : `${subject} Chapter Question Paper`),
        instructions:
          parsed.instructions ||
          (quizMode
            ? 'Answer all 20 questions carefully. Each question carries 1 mark.'
            : 'Answer all questions clearly with step-by-step reasoning.'),
        computedTotalMarks: computedTotal,
        questions: normalizedQuestions,
      });
    } catch (err) {
      handleGeminiError(err, res, 'Could not generate examination paper.');
    }
  });

  // 4. AI Answer-Sheet Evaluation (Written Photos up to 25 pages/exam + Online Subjective + Recheck)
  app.post('/api/ai/evaluate-sheet', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient(65_000);
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to run AI evaluation.',
      });
      return;
    }

    const subject = cleanText(req.body?.subject, 64) || 'Subject';
    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const language = cleanText(req.body?.language, 32) || 'English';
    const questions = Array.isArray(req.body?.questions) ? req.body.questions.slice(0, 35) : [];
    const typedAnswers = req.body?.typedAnswers && typeof req.body.typedAnswers === 'object' ? req.body.typedAnswers : {};
    const images = Array.isArray(req.body?.images) ? req.body.images.slice(0, 25) : [];
    const recheckNote = cleanText(req.body?.recheckNote, 800);

    if (questions.length === 0) {
      res.status(400).json({ error: 'Question paper details are required for evaluation.' });
      return;
    }

    const imageParts: Array<{ inlineData: { mimeType: string; data: string } }> = [];
    for (const img of images) {
      if (!img || typeof img !== 'object') continue;
      const mimeType = cleanText((img as { mimeType?: string }).mimeType, 40);
      const data = typeof (img as { data?: string }).data === 'string' ? (img as { data: string }).data : '';
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
        res.status(400).json({ error: 'Unsupported answer sheet image format. Use JPEG, PNG, or WebP.' });
        return;
      }
      if (!data || data.length > 2_000_000) {
        res.status(400).json({ error: 'One or more answer sheet photos exceed the 1.5MB per-page limit.' });
        return;
      }
      imageParts.push({ inlineData: { mimeType, data } });
    }

    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    const evaluationSchema = {
      type: Type.OBJECT,
      properties: {
        totalMarks: { type: Type.NUMBER },
        marksObtained: { type: Type.NUMBER },
        percentage: { type: Type.NUMBER },
        overallFeedback: { type: Type.STRING },
        handwritingFlagged: { type: Type.BOOLEAN },
        handwritingNote: { type: Type.STRING },
        improvementSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
        chapterPerformance: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              chapterOrConcept: { type: Type.STRING },
              marksObtained: { type: Type.NUMBER },
              totalMarks: { type: Type.NUMBER },
              masteryStatus: { type: Type.STRING, description: 'Strong | Developing | Needs Revision' },
            },
            required: ['chapterOrConcept', 'marksObtained', 'totalMarks', 'masteryStatus'],
          },
        },
        questionResults: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              questionNumber: { type: Type.INTEGER },
              status: { type: Type.STRING, description: 'correct | partial | incorrect | unclear | not_on_pages' },
              marksAwarded: { type: Type.NUMBER },
              maxMarks: { type: Type.NUMBER },
              detectedAnswerSummary: { type: Type.STRING },
              feedback: { type: Type.STRING },
              conceptualMistake: { type: Type.STRING },
              handwritingUnclear: { type: Type.BOOLEAN },
            },
            required: ['questionNumber', 'status', 'marksAwarded', 'maxMarks', 'detectedAnswerSummary', 'feedback', 'handwritingUnclear'],
          },
        },
      },
      required: ['totalMarks', 'marksObtained', 'percentage', 'overallFeedback', 'handwritingFlagged', 'improvementSuggestions', 'chapterPerformance', 'questionResults'],
    };

    type EvalQuestionResult = {
      questionNumber: number;
      status: string;
      marksAwarded: number;
      maxMarks: number;
      detectedAnswerSummary: string;
      feedback: string;
      conceptualMistake?: string;
      handwritingUnclear: boolean;
    };

    type EvalBatchPayload = {
      totalMarks?: number;
      marksObtained?: number;
      percentage?: number;
      overallFeedback?: string;
      handwritingFlagged?: boolean;
      handwritingNote?: string;
      improvementSuggestions?: string[];
      chapterPerformance?: Array<{
        chapterOrConcept: string;
        marksObtained: number;
        totalMarks: number;
        masteryStatus: string;
      }>;
      questionResults?: EvalQuestionResult[];
    };

    const runEvalCall = async (
      parts: Array<{ inlineData: { mimeType: string; data: string } }>,
      batchLabel?: string
    ): Promise<EvalBatchPayload> => {
      const batchInstruction = batchLabel
        ? `BATCH SCOPE (${batchLabel}): Evaluate every question whose handwritten/printed answer appears in these ${parts.length} pages. For questions whose answers are NOT visible on these specific pages, set status="not_on_pages", marksAwarded=0, detectedAnswerSummary="Not present in this page batch", and handwritingUnclear=false.`
        : '';

      const hasTypedAnswers = Object.values(typedAnswers || {}).some((v) => String(v || '').trim().length > 0);
      const curriculumGrounding = buildCurriculumGroundingNote(board, classLevel, subject);
      const evaluationPrompt = `You are a fair, rigorous, encouraging board examiner for Class ${classLevel} (${board}) ${subject}.
Evaluate the student's submission in ${language}.
${curriculumGrounding ? `${curriculumGrounding}\n` : ''}${parts.length > 0 && hasTypedAnswers ? `HYBRID SUBMISSION (${batchLabel || 'full paper'}): Evaluate the student's typed objective/short answers below AND carefully read the ${parts.length} attached handwritten notebook page photograph(s) for all handwritten/long-answer questions by question number.` : parts.length > 0 ? `The student uploaded ${parts.length} ordered answer-sheet page photograph(s) (${batchLabel || 'full paper'}). Read all answers carefully by question number.` : 'Evaluate the student typed answers below.'}
${recheckNote ? `IMPORTANT RECHECK REQUEST FROM STUDENT: "${recheckNote}". Re-examine all steps, partial marks, and handwriting carefully.` : ''}
${batchInstruction}

UNIVERSAL HANDWRITING & ALL-FONTS RECOGNITION RULES (CRITICAL):
1. Read and understand EVERY handwriting style accurately — including fast/rushed cursive, neat or messy block letters, slanted or tilted lines, light pencil, blue/black/gel ink, crossed-out corrections with margin arrows, and regional scripts/mixed math notation.
2. Also read ALL printed, typed, or stylized fonts accurately (serif, sans-serif, monospace, handwritten-style display fonts, photocopied/scanned text, italic/bold equations, superscripts/subscripts).
3. Award partial marks for correct intermediate steps in numericals, formulas, diagrams, and derivations.
4. Only set handwritingUnclear=true if a crop is genuinely blurred, dark, or physically cut off; NEVER reject simply because handwriting is cursive, fast, or unusual. If a page is blank or contains no visible answer for a question, DO NOT invent text or confuse the question prompt for the student's answer — award marksAwarded=0.
5. All marks are PROVISIONAL AI marks subject to teacher review.
6. TYPO & SPELLING TOLERANCE: Unless specifically grading spelling/grammar, focus on conceptual accuracy — do not deduct marks for minor phonetic or spelling variations when the student's scientific or mathematical term is clear.

Question Paper & Marking Scheme:
${JSON.stringify(questions, null, 2)}

${hasTypedAnswers ? `Student Typed Answers:\n${JSON.stringify(typedAnswers, null, 2)}\n` : ''}${parts.length > 0 ? 'Analyze the attached ordered handwritten notebook page photographs carefully and grade every handwritten answer shown.' : ''}`;

      const response = await generateContentResilient(
        ai,
        {
          model: PRIMARY_TEXT_MODEL,
          contents: {
            parts: [...parts, { text: evaluationPrompt }],
          },
          config: {
            responseMimeType: 'application/json',
            responseSchema: evaluationSchema,
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        parts.length > 4 ? { primary: 42_000, fallback: 55_000 } : { primary: 26_000, fallback: 36_000 }
      );
      return extractJsonObject<EvalBatchPayload>(response.text);
    };

    try {
      if (imageParts.length <= 8) {
        const parsed = await runEvalCall(imageParts);
        res.json({ ...parsed, isProvisional: true, evaluatedAt: new Date().toISOString() });
        return;
      }

      // Chunk 9–25 photos into fast 6-page batches so large answer packets grade reliably in seconds
      const BATCH_SIZE = 6;
      const batches: Array<{ start: number; end: number; parts: typeof imageParts }> = [];
      for (let i = 0; i < imageParts.length; i += BATCH_SIZE) {
        batches.push({
          start: i + 1,
          end: Math.min(imageParts.length, i + BATCH_SIZE),
          parts: imageParts.slice(i, i + BATCH_SIZE),
        });
      }

      const batchResults: EvalBatchPayload[] = [];
      for (let i = 0; i < batches.length; i += 2) {
        const pair = batches.slice(i, i + 2);
        const resolved = await Promise.all(
          pair.map((b) => runEvalCall(b.parts, `Pages ${b.start}-${b.end} of ${imageParts.length}`))
        );
        batchResults.push(...resolved);
      }

      const bestByQ = new Map<number, EvalQuestionResult>();
      const rankStatus = (s: string) => {
        if (s === 'correct') return 4;
        if (s === 'partial') return 3;
        if (s === 'incorrect') return 2;
        if (s === 'unclear') return 1;
        return 0; // not_on_pages
      };

      for (const batch of batchResults) {
        for (const qr of batch.questionResults || []) {
          const prev = bestByQ.get(qr.questionNumber);
          if (!prev) {
            bestByQ.set(qr.questionNumber, qr);
            continue;
          }
          const prevRank = rankStatus(prev.status);
          const curRank = rankStatus(qr.status);
          if (curRank > prevRank || (curRank === prevRank && (qr.marksAwarded || 0) > (prev.marksAwarded || 0))) {
            bestByQ.set(qr.questionNumber, qr);
          }
        }
      }

      const mergedQuestions: EvalQuestionResult[] = questions.map((q: { number?: number; marks?: number; conceptTag?: string }, idx: number) => {
        const qNum = Number(q.number) || idx + 1;
        const found = bestByQ.get(qNum);
        const maxM = Number(q.marks) || found?.maxMarks || 1;
        if (!found || found.status === 'not_on_pages') {
          return {
            questionNumber: qNum,
            status: 'incorrect',
            marksAwarded: 0,
            maxMarks: maxM,
            detectedAnswerSummary: 'Answer not detected across uploaded pages',
            feedback: 'No written answer for this question number was found on the uploaded sheets.',
            handwritingUnclear: false,
          };
        }
        return {
          ...found,
          maxMarks: maxM,
          marksAwarded: Math.min(maxM, Math.max(0, Number(found.marksAwarded) || 0)),
        };
      });

      const computedTotalMarks = mergedQuestions.reduce((acc, q) => acc + (Number(q.maxMarks) || 0), 0) || 1;
      const computedMarksObtained = Number(
        mergedQuestions.reduce((acc, q) => acc + (Number(q.marksAwarded) || 0), 0).toFixed(2)
      );
      const computedPct = Math.round((computedMarksObtained / computedTotalMarks) * 100);

      const conceptMap = new Map<string, { marks: number; total: number }>();
      questions.forEach((q: { number?: number; marks?: number; conceptTag?: string; subject?: string }, idx: number) => {
        const qNum = Number(q.number) || idx + 1;
        const tag = (q.conceptTag || subject).trim() || subject;
        const qr = mergedQuestions.find((r) => r.questionNumber === qNum);
        const prev = conceptMap.get(tag) || { marks: 0, total: 0 };
        prev.marks += qr?.marksAwarded || 0;
        prev.total += qr?.maxMarks || Number(q.marks) || 1;
        conceptMap.set(tag, prev);
      });

      const chapterPerformance = Array.from(conceptMap.entries()).map(([chapterOrConcept, val]) => {
        const ratio = val.total > 0 ? val.marks / val.total : 0;
        return {
          chapterOrConcept,
          marksObtained: Number(val.marks.toFixed(2)),
          totalMarks: val.total,
          masteryStatus: ratio >= 0.8 ? 'Strong' : ratio >= 0.5 ? 'Developing' : 'Needs Revision',
        };
      });

      const suggestionSet = new Set<string>();
      for (const batch of batchResults) {
        for (const s of batch.improvementSuggestions || []) {
          if (s && s.trim()) suggestionSet.add(s.trim());
        }
      }

      const handwritingFlagged = mergedQuestions.some((q) => q.handwritingUnclear);
      const handwritingNotes = batchResults
        .map((b) => b.handwritingNote)
        .filter((n): n is string => Boolean(n && n.trim()))
        .join(' ');
      const batchFeedbacks = batchResults
        .map((b) => b.overallFeedback)
        .filter((f): f is string => Boolean(f && f.trim()));

      res.json({
        totalMarks: computedTotalMarks,
        marksObtained: computedMarksObtained,
        percentage: computedPct,
        overallFeedback:
          batchFeedbacks[0] ||
          `Evaluated all ${imageParts.length} answer-sheet pages cleanly. Provisional score: ${computedMarksObtained}/${computedTotalMarks} (${computedPct}%).`,
        handwritingFlagged,
        ...(handwritingNotes ? { handwritingNote: handwritingNotes.slice(0, 400) } : {}),
        improvementSuggestions:
          Array.from(suggestionSet).slice(0, 6).length > 0
            ? Array.from(suggestionSet).slice(0, 6)
            : ['Review highlighted steps and practice similar board-standard numericals.'],
        chapterPerformance,
        questionResults: mergedQuestions,
        isProvisional: true,
        evaluatedAt: new Date().toISOString(),
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to evaluate answer submission.');
    }
  });

  // Honest free-tier capability endpoint: Veo cinematic video API requires a paid billing key,
  // so Study Sphere powers animated character + creature lessons via the $0-free Studio HD + TTS pipeline.
  app.get('/api/ai/veo-status', (_req: Request, res: Response) => {
    res.json({
      freeStudioMode: true,
      veoAvailableOnFreeTier: false,
      engine: 'Studio HD Animated Character & Living Systems Engine + Gemini TTS',
      reason: 'Veo video generation models require a separate paid billing key; Study Sphere uses the $0-free animated character stage and studio voice pipeline so all students keep unlimited free access.',
    });
  });

  // 5. Learn with AI Videos (Interactive Storyboard + Animated Character Scenes + Narration Script)
  app.post('/api/ai/video-lesson', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient(45_000);
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to generate AI video lessons.',
      });
      return;
    }

    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const rawChapter = cleanText(req.body?.chapter || req.body?.topic, 180);
    const rawConcept = cleanText(req.body?.concept || req.body?.topic, 220);
    const typedLesson = cleanText(req.body?.typedLesson, 220);

    // Prevent stale default Optics values from overriding a typed Telugu/Hindi/English or other-subject lesson
    const isStaleOpticsStr = (s: string) =>
      /^(light\s*[—–-]\s*reflection and refraction|refraction and snell[’']?s law)$/i.test(s.trim());
    const subjectLooksOptics = /\b(science|physics)\b/i.test(subject);

    let chapter = rawChapter;
    let concept = rawConcept;
    if (!subjectLooksOptics) {
      if (isStaleOpticsStr(concept) && rawChapter && !isStaleOpticsStr(rawChapter)) {
        concept = rawChapter;
      }
      if (isStaleOpticsStr(chapter) && rawConcept && !isStaleOpticsStr(rawConcept)) {
        chapter = rawConcept;
      }
    }
    if (typedLesson) {
      concept = typedLesson;
      if (!chapter || (!subjectLooksOptics && isStaleOpticsStr(chapter))) {
        chapter = typedLesson;
      }
    }
    chapter = chapter || concept || 'Lesson Overview';
    concept = concept || chapter;

    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const language = cleanText(req.body?.language, 32) || 'English';
    const rawPreset = cleanText(req.body?.durationPreset, 12);
    const durationPreset = (['1min', '2min', '3min', '5min'].includes(rawPreset)
      ? rawPreset
      : '2min') as '1min' | '2min' | '3min' | '5min';
    const favoriteFilmIndustry = cleanText(req.body?.favoriteFilmIndustry, 40);
    const favoriteMovieCharacter = cleanText(req.body?.favoriteMovieCharacter, 60);
    const sourceContext = cleanText(req.body?.sourceContext, 6500);

    const presetConfig: Record<
      '1min' | '2min' | '3min' | '5min',
      { scenes: number; secondsEach: string; label: string; depthNote: string }
    > = {
      '1min': {
        scenes: 4,
        secondsEach: '14–18',
        label: '~1 min Quick Visual Brief',
        depthNote: 'Keep each scene concise, punchy, and focused on core formula/concept clarity.',
      },
      '2min': {
        scenes: 5,
        secondsEach: '22–28',
        label: '~2 min Balanced Lesson',
        depthNote: 'Cover context, visual mechanism, step-by-step derivation/rule, real life, and mistake check.',
      },
      '3min': {
        scenes: 6,
        secondsEach: '28–34',
        label: '~3 min Deep Walkthrough',
        depthNote: 'Include an extra worked numerical or textual example scene before the recap.',
      },
      '5min': {
        scenes: 8,
        secondsEach: '34–40',
        label: '~5 min Masterclass',
        depthNote: 'Provide thorough step-by-step mastery with multiple examples, edge cases, and exam board tips.',
      },
    };
    const preset = presetConfig[durationPreset];

    const languageRule =
      language.toLowerCase() === 'english'
        ? 'Write all explanations, headings, narrationScript, diagramLabels, teachingSteps, and followUpQuestions in clear, simple English (preserving any original Telugu/Hindi poem lines or literary terms when teaching a regional-language lesson, explained clearly in English).'
        : `CRITICAL LANGUAGE RULE: Write ALL student-facing JSON string fields ("title", "simpleSummary", "realLifeExample", every scene's "heading", "diagramLabels", "teachingSteps", "analogyNote", "narrationScript", "onScreenBullet", and every item in "followUpQuestions") in natural, everyday ${language} (using native ${language} script when ${language} is an Indian language like Hindi, Telugu, Tamil, Kannada, Marathi, Bengali, Gujarati, Malayalam, Punjabi, or Odia). Keep ONLY "visualType" ('wave' | 'orbit' | 'flow' | 'balance' | 'diagram'), "cameraShot" ('wide' | 'medium' | 'closeup' | 'orbit'), "actors", and math/chemical formulas in English identifiers/symbols.`;

    const movieThemeNote = favoriteMovieCharacter
      ? `OPTIONAL STUDY MOTIVATION HOOK: Keep ${favoriteMovieCharacter} strictly to at most ONE brief encouraging line in Scene 1 "analogyNote" — NEVER alter the real lesson topic, author, poem plot, characters, or factual content.`
      : '';

    const curriculumGrounding = buildCurriculumGroundingNote(board, classLevel, subject);
    const sameTopicText = concept.toLowerCase() === chapter.toLowerCase();
    const requestedLessonSpec = sameTopicText
      ? `"${concept}"`
      : `"${concept}" (Lesson / Chapter: "${chapter}")`;

    const prompt = `STRICT TOPIC LOCK — NON-NEGOTIABLE:
You MUST create this animated teaching video storyboard ONLY about the exact lesson requested by the student:
- Subject: ${subject}
- Exact Lesson / Chapter / Topic Typed: ${requestedLessonSpec}
- Student Class & Board: Class ${classLevel} (${board})

CRITICAL MULTILINGUAL LESSON ACCURACY RULES (ENGLISH / TELUGU / HINDI):
1. NEVER drift to a different chapter, NEVER pick an unrelated syllabus topic, and NEVER invent a science/math topic if the student typed a Telugu, Hindi, or English prose/poem/grammar lesson.
2. Whether the student typed the lesson in Telugu script (e.g. మాతృభూమి, ధన్యుడు, శతక మధురిమ, వెన్నెల), Hindi/Devanagari script (e.g. कबीर के दोहे, बड़े भाई साहब, ईदगाह, साखी), phonetic/Romanized spelling (e.g. "maathrubhumi", "dhanyudu", "kabir ke dohe", "bade bhai sahab"), or English (e.g. "A Letter to God", "Quadratic Equations", "Refraction"):
   - Teach THAT EXACT named lesson, poem, story, grammar rule, or scientific/math concept.
   - For language/literature lessons (Telugu, Hindi, English, Sanskrit), accurately cover the real poet/author, central theme, stanza/prose meaning, literary devices, and exam questions for THAT exact lesson title.
   - If the student typed minor spelling typos, stay strictly anchored to the literal lesson title typed — NEVER guess an unrelated chapter.
3. ${languageRule}
${curriculumGrounding ? `${curriculumGrounding}\n` : ''}${movieThemeNote ? `${movieThemeNote}\n` : ''}
Create a calm, crystal-clear lesson storyboard (${preset.label}) in ${language} teaching step by step:
${preset.depthNote}

SUBJECT-AUTHENTIC VISUAL & ANIMATED CHARACTER RULES:
- Set "subjectDomain" strictly to one of: 'history' | 'mathematics' | 'physics' | 'chemistry' | 'biology' | 'geography' | 'language' | 'general'. (For Telugu, Hindi, or English lessons, set "subjectDomain" to 'language'.)
- Set "durationPreset" strictly to "${durationPreset}".
- Set "visualEnvironment" to a concise 5-10 word scene backdrop tailored strictly to the real lesson.
- Include ${preset.scenes} sequential animated scenes (${preset.secondsEach} seconds each). For EVERY scene include:
  * "actors": 1 to 2 character/creature tags from ['teacher', 'student', 'scientist', 'historical', 'creature', 'bird', 'fish', 'butterfly'] fitting the real lesson (use teacher+student/historical/bird in Language/Literature; creatures/animals/plants in Biology or nature poems; scientist+student in STEM).
  * "characterAction": concise 4-8 word action relevant to THIS exact lesson.
  * "cameraShot": strictly one of 'wide' | 'medium' | 'closeup' | 'orbit'.
  * "settingBackdrop": short 3-6 word backdrop name matching THIS exact lesson.
  * "visualType": strictly one of 'wave' | 'orbit' | 'flow' | 'balance' | 'diagram' with 3 crisp diagramLabels in ${language} directly taken from THIS lesson.

CRITICAL CLARITY RULES FOR EVERY SCENE:
- Provide "teachingSteps": 3 concise numbered points in ${language} directly teaching THIS exact lesson.
- Provide "analogyNote": 1 short relevant memory hook grounded in THIS lesson in ${language}.
- Write "narrationScript" in ${language} as 2 to 3 crisp, natural spoken sentences (under 45 words per scene) so playback stays smooth and fast.
- Keep "onScreenBullet" under 12 words in ${language}.
- NEVER use formal logic symbols (∀, ∃, ∧, ∨, ¬, ⇒, ⇔, ∴, ∵) or messy LaTeX (\\text, \\left, \\right). Write plain words and clean math inside $...$.
Also include 3 follow-up conceptual check questions directly testing THIS exact lesson in ${language} (complete sentences, 4 clean options without "A)" prefixes, and a 1-sentence explanation in ${language}).`;

    const sourceContextBlock = sourceContext
      ? `\nGROUNDED CHAPTER & NOTEBOOK SOURCES (USE AS PRIMARY SOURCE OF TRUTH — DO NOT INVENT UNSUPPORTED FACTS):\n${sourceContext}\n`
      : '';
    const promptWithSources = sourceContextBlock ? `${prompt}\n${sourceContextBlock}` : prompt;

    const aiEngine = resolveAiEngine(req.body?.aiEngine);
    const sourceDigest = sourceContext ? `_${sourceContext.length}_${sourceContext.slice(0, 48)}` : '';
    const videoCacheKey = `v6|${board}|${classLevel}|${language}|${durationPreset}|${subject}|${chapter}|${concept}|${favoriteMovieCharacter}${sourceDigest}`.toLowerCase();
    const cachedVideo = getCached(videoLessonCache, videoCacheKey);
    if (cachedVideo) {
      res.json(cachedVideo);
      return;
    }

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: PRIMARY_TEXT_MODEL,
          contents: promptWithSources,
          config: {
            systemInstruction:
              language.toLowerCase() === 'english'
                ? `You are an expert school teacher creating subject-authentic video lesson storyboards. STRICTLY teach the exact lesson titled "${concept}" (${chapter}) in ${subject} — never substitute a different lesson or unrelated topic.`
                : `You are a native ${language}-speaking school teacher. STRICTLY teach the exact lesson titled "${concept}" (${chapter}) in ${subject} — never substitute another lesson. Every title, heading, teaching step, diagram label, spoken narrationScript, analogy, and quiz question MUST be written in ${language} (using native script for Indian languages).`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                durationLabel: { type: Type.STRING },
                durationPreset: { type: Type.STRING },
                simpleSummary: { type: Type.STRING },
                realLifeExample: { type: Type.STRING },
                subjectDomain: { type: Type.STRING },
                visualEnvironment: { type: Type.STRING },
                keyFigure: { type: Type.STRING },
                isAiReconstruction: { type: Type.BOOLEAN },
                movieThemeUsed: { type: Type.STRING },
                visualElements: { type: Type.ARRAY, items: { type: Type.STRING } },
                scenes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      sceneNumber: { type: Type.INTEGER },
                      heading: { type: Type.STRING },
                      durationSeconds: { type: Type.INTEGER },
                      visualType: { type: Type.STRING },
                      keyEquationOrRule: { type: Type.STRING },
                      diagramLabels: { type: Type.ARRAY, items: { type: Type.STRING } },
                      teachingSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                      analogyNote: { type: Type.STRING },
                      actors: { type: Type.ARRAY, items: { type: Type.STRING } },
                      characterAction: { type: Type.STRING },
                      cameraShot: { type: Type.STRING },
                      settingBackdrop: { type: Type.STRING },
                      narrationScript: { type: Type.STRING },
                      onScreenBullet: { type: Type.STRING },
                    },
                    required: [
                      'sceneNumber',
                      'heading',
                      'durationSeconds',
                      'visualType',
                      'diagramLabels',
                      'teachingSteps',
                      'analogyNote',
                      'actors',
                      'characterAction',
                      'cameraShot',
                      'narrationScript',
                      'onScreenBullet',
                    ],
                  },
                },
                followUpQuestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      correctAnswer: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                    },
                    required: ['question', 'options', 'correctAnswer', 'explanation'],
                  },
                },
              },
              required: ['title', 'durationLabel', 'simpleSummary', 'realLifeExample', 'subjectDomain', 'visualEnvironment', 'scenes', 'followUpQuestions'],
            },
          },
        },
        true,
        durationPreset === '5min' ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
        aiEngine,
        { primary: 28_000, fallback: 34_000 }
      );
      const parsed = extractJsonObject<Record<string, unknown>>(response.text);
      setCached(videoLessonCache, videoCacheKey, parsed, 30 * 60_000, 40);
      res.json(parsed);
    } catch (err) {
      handleGeminiError(err, res, 'Could not generate AI video storyboard.');
    }
  });

  // Helper: ensure Gemini TTS raw PCM output has a valid 44-byte RIFF/WAVE header so browsers play crisp studio audio
  const ensurePlayableAudioPayload = (
    base64Audio: string,
    rawMimeType?: string
  ): { audioBase64: string; mimeType: string } => {
    const rawBuf = Buffer.from(base64Audio, 'base64');
    const headAscii = rawBuf.subarray(0, 4).toString('ascii');
    const isAlreadyWav = headAscii === 'RIFF' && rawBuf.subarray(8, 12).toString('ascii') === 'WAVE';
    const isMp3 = headAscii.startsWith('ID3') || (rawBuf.length > 2 && rawBuf[0] === 0xff && (rawBuf[1] & 0xe0) === 0xe0);
    const isOgg = headAscii === 'OggS';
    const isFlac = headAscii === 'fLaC';

    if (isAlreadyWav || isMp3 || isOgg || isFlac) {
      return {
        audioBase64: base64Audio,
        mimeType: isAlreadyWav ? 'audio/wav' : isMp3 ? 'audio/mpeg' : isOgg ? 'audio/ogg' : 'audio/flac',
      };
    }

    // Wrap raw 16-bit signed PCM (e.g. audio/L16;codec=pcm;rate=24000 or audio/pcm) in a RIFF/WAVE header
    const rateMatch = rawMimeType?.match(/rate=(\d+)/i);
    const chanMatch = rawMimeType?.match(/channels=(\d+)/i);
    const sampleRate = rateMatch ? Math.min(48000, Math.max(8000, Number(rateMatch[1]))) : 24000;
    const channels = chanMatch ? Math.min(2, Math.max(1, Number(chanMatch[1]))) : 1;
    const bitsPerSample = 16;
    const blockAlign = (channels * bitsPerSample) / 8;
    const byteRate = sampleRate * blockAlign;
    const dataLength = rawBuf.length - (rawBuf.length % blockAlign);

    const header = Buffer.alloc(44);
    header.write('RIFF', 0, 'ascii');
    header.writeUInt32LE(36 + dataLength, 4);
    header.write('WAVE', 8, 'ascii');
    header.write('fmt ', 12, 'ascii');
    header.writeUInt32LE(16, 16); // PCM chunk size
    header.writeUInt16LE(1, 20);  // PCM format
    header.writeUInt16LE(channels, 22);
    header.writeUInt32LE(sampleRate, 24);
    header.writeUInt32LE(byteRate, 28);
    header.writeUInt16LE(blockAlign, 32);
    header.writeUInt16LE(bitsPerSample, 34);
    header.write('data', 36, 'ascii');
    header.writeUInt32LE(dataLength, 40);

    const wavBuffer = Buffer.concat([header, rawBuf.subarray(0, dataLength)]);
    return {
      audioBase64: wavBuffer.toString('base64'),
      mimeType: 'audio/wav',
    };
  };

  // 6. Gemini Text-to-Speech Narration for Learn with AI Videos
  app.post('/api/ai/tts', aiRateLimiter, async (req: Request, res: Response) => {
    const ttsAi = getTtsClient();
    if (!ttsAi) {
      res.status(503).json({ error: 'Gemini API key is not configured for TTS narration.' });
      return;
    }

    const text = cleanText(req.body?.text, 1200);
    const language = cleanText(req.body?.language, 32) || 'English';
    const rawVoice = cleanText(req.body?.voiceName, 24);
    const allowedVoices = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);
    const voiceName = allowedVoices.has(rawVoice) ? rawVoice : 'Kore';
    const voiceStyleMap: Record<string, string> = {
      Kore: `Warm, crystal-clear, articulate school teacher narrating calmly with clean pronunciation and natural pauses in ${language}`,
      Puck: `Cheerful, energetic, friendly alien study buddy Viggi explaining enthusiastically yet clearly in ${language}`,
      Charon: `Deep, calm, authoritative mentor explaining step by step with steady pacing in ${language}`,
      Fenrir: `Confident, motivating exam coach keeping focus crisp and inspiring in ${language}`,
      Zephyr: `Gentle, soothing storyteller using friendly natural rhythm and pauses in ${language}`,
    };

    if (!text) {
      res.status(400).json({ error: 'Narration text is required.' });
      return;
    }

    const ttsKey = `v3|${language}|${voiceName}|${text}`;
    const cachedTts = getCached(ttsCache, ttsKey);
    if (cachedTts) {
      res.json(cachedTts);
      return;
    }

    try {
      let response: GenerateContentResponse;
      try {
        response = await generateContentResilient(
          ttsAi,
          {
            model: TTS_MODEL,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text,
                    speechMetadata: {
                      style: voiceStyleMap[voiceName] || voiceStyleMap.Kore,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          },
          false,
          ThinkingLevel.MINIMAL,
          'auto',
          { primary: 11_000, fallback: 11_000 }
        );
      } catch (innerErr) {
        const innerMsg = extractErrorMessage(innerErr);
        if (innerMsg.includes('INVALID_ARGUMENT') || /\b400\b/.test(innerMsg)) {
          response = await generateContentResilient(
            ttsAi,
            {
              model: TTS_MODEL,
              contents: [{ role: 'user', parts: [{ text }] }],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName },
                  },
                },
              },
            },
            false,
            ThinkingLevel.MINIMAL,
            'auto',
            { primary: 11_000, fallback: 11_000 }
          );
        } else {
          throw innerErr;
        }
      }

      const audioPart = response.candidates?.[0]?.content?.parts?.find((p) => Boolean(p?.inlineData?.data));
      const base64Audio = audioPart?.inlineData?.data;
      const rawMime = audioPart?.inlineData?.mimeType;
      if (!base64Audio) {
        res.status(502).json({ error: 'No audio returned by TTS model.' });
        return;
      }
      const ttsPayload = ensurePlayableAudioPayload(base64Audio, rawMime);
      setCached(ttsCache, ttsKey, ttsPayload, 30 * 60_000, 60);
      res.json(ttsPayload);
    } catch (err) {
      handleGeminiError(err, res, 'TTS narration unavailable right now.');
    }
  });

  // 7. Understand, Don't Memorise (Concept Explorer & Teach-Back Evaluator)
  app.post('/api/ai/understand-concept', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const mode = cleanText(req.body?.mode, 32) || 'explore';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapter = cleanText(req.body?.chapter, 160) || 'Concept';
    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const language = cleanText(req.body?.language, 32) || 'English';
    const studentExplanation = cleanText(req.body?.studentExplanation, 2000);

    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    if (mode === 'teach_back') {
      if (!studentExplanation) {
        res.status(400).json({ error: 'Write your explanation of the concept first.' });
        return;
      }
      const curriculumGrounding = buildCurriculumGroundingNote(board, classLevel, subject);
      const prompt = `Evaluate this Class ${classLevel} (${board}) student's "Teach-Back" explanation for "${chapter}" (${subject}) in ${language}.
Student's explanation: "${studentExplanation}"
Determine whether the student genuinely understands the underlying cause-and-effect vs merely reciting a textbook definition (rote memorisation).
Do NOT penalise spelling mistakes, typos, phonetic spelling, or informal grammar—judge purely on whether the student understands the real idea behind their words. Be supportive and specific.${curriculumGrounding ? `\n${curriculumGrounding}` : ''}`;

      try {
        const response = await generateContentResilient(
          ai,
          {
            model: PRIMARY_TEXT_MODEL,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  understandingLevel: { type: Type.STRING, description: 'Deep Understanding | Partial Understanding | Rote Memorisation' },
                  masteryScore: { type: Type.INTEGER },
                  strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                  missingLinks: { type: Type.ARRAY, items: { type: Type.STRING } },
                  followUpWhyQuestion: { type: Type.STRING },
                  mentorTip: { type: Type.STRING },
                },
                required: ['understandingLevel', 'masteryScore', 'strengths', 'missingLinks', 'followUpWhyQuestion', 'mentorTip'],
              },
            },
          },
          true,
          ThinkingLevel.LOW,
          aiEngine
        );
        res.json(extractJsonObject<Record<string, unknown>>(response.text));
      } catch (err) {
        handleGeminiError(err, res, 'Could not evaluate Teach-Back response.');
      }
      return;
    }

    const guideCacheKey = `${board}|${classLevel}|${language}|${subject}|${chapter}`.toLowerCase();
    const cachedGuide = getCached(conceptGuideCache, guideCacheKey);
    if (cachedGuide) {
      res.json(cachedGuide);
      return;
    }

    const curriculumGrounding = buildCurriculumGroundingNote(board, classLevel, subject);
    const prompt = `Build an "Understand, Don't Memorise" learning guide in ${language} for Class ${classLevel} (${board}) ${subject}, topic: "${chapter}".
If the topic name contains spelling errors, typos, or phonetic spelling, infer the intended curriculum concept from context and explain it accurately using standard spelling.
Write "intuitiveExplanation" in crisp numbered point-wise steps (1., 2., 3., 4.) using simple, everyday beginner-friendly sentences (include a tiny worked example if there is a formula, keep equations clean inside $...$, and NEVER use formal logic symbols like ∀, ∃, ∧, ∨, ¬, ⇒, ⇔, ∴, ∵ or messy \\text / \\left / \\right macros). Include a real-life example, whyItMatters, a 4-node concept map, an application-based problem written as a clear complete sentence with hint, and a simple critical-thinking "What if?" question.${curriculumGrounding ? `\n${curriculumGrounding}` : ''}`;

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: PRIMARY_TEXT_MODEL,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                intuitiveExplanation: { type: Type.STRING },
                realLifeExample: { type: Type.STRING },
                whyItMatters: { type: Type.STRING },
                conceptMap: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      node: { type: Type.STRING },
                      connectsTo: { type: Type.STRING },
                      relationship: { type: Type.STRING },
                    },
                    required: ['node', 'connectsTo', 'relationship'],
                  },
                },
                applicationProblem: { type: Type.STRING },
                applicationHint: { type: Type.STRING },
                criticalThinkingQuestion: { type: Type.STRING },
              },
              required: ['intuitiveExplanation', 'realLifeExample', 'whyItMatters', 'conceptMap', 'applicationProblem', 'applicationHint', 'criticalThinkingQuestion'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine
      );
      const parsedGuide = extractJsonObject<Record<string, unknown>>(response.text);
      setCached(conceptGuideCache, guideCacheKey, parsedGuide, 30 * 60_000, 60);
      res.json(parsedGuide);
    } catch (err) {
      handleGeminiError(err, res, 'Could not generate concept exploration guide.');
    }
  });

  // 8. Live Pan-India 14.9L+ Schools Lookup (UDISE+ / State / CBSE / ICSE / Local Schools)

  function toSafeSchoolId(name: string, city: string): string {
    const slug = `${name}_${city}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 72);
    return `ind_live_${slug || Date.now()}`;
  }

  function toSafeVerificationCode(name: string, city: string): string {
    const letters = name
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 5) || 'SCH';
    const cityCode = city
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 4) || 'IND';
    return `${letters}-${cityCode}-26`.slice(0, 20);
  }

  app.post('/api/schools/search', aiRateLimiter, async (req: Request, res: Response) => {
    const queryText = cleanText(req.body?.query, 160);
    const stateFilter = cleanText(req.body?.state, 64);
    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    if (queryText.length < 2 && (!stateFilter || stateFilter === 'All')) {
      res.status(400).json({ error: 'Enter at least 2 characters (school name, town, mandal, district, or PIN code) to search India schools.' });
      return;
    }

    const cacheKey = `${queryText.toLowerCase()}|${(stateFilter || 'All').toLowerCase()}`;
    const cached = getCached(schoolSearchCache, cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Live All-India school search needs server AI configured.' });
      return;
    }

    const locationHint = stateFilter && stateFilter !== 'All' ? ` in ${stateFilter}, India` : ' in India';
    const prompt = `List up to 12 real, verified Indian schools (from UDISE+, CBSE, ICSE, State Board, KVS, JNV, ZPHS directories) matching "${queryText || stateFilter}"${locationHint}.
Account for minor spelling mistakes, phonetic town/school spellings, or common abbreviations (e.g. ZPHS, KVS, JNV, town/district spellings) by understanding what the user is looking for.
Return ONLY a valid JSON object:
{
  "schools": [
    {
      "name": "Exact school name",
      "city": "City/Town/Village",
      "district": "District",
      "state": "State/UT",
      "board": "AP SSC | TS SSC | CBSE | ICSE | State Board | etc.",
      "schoolType": "Private | State Govt (ZPHS) | Model School | KVS | JNV | etc.",
      "udiseCode": ""
    }
  ]
}
Be strictly factual and concise.`;

    try {
      const response: GenerateContentResponse = await generateContentResilient(
        ai,
        {
          model: PRIMARY_TEXT_MODEL,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                schools: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      city: { type: Type.STRING },
                      district: { type: Type.STRING },
                      state: { type: Type.STRING },
                      board: { type: Type.STRING },
                      schoolType: { type: Type.STRING },
                      udiseCode: { type: Type.STRING },
                    },
                    required: ['name', 'city', 'state', 'board'],
                  },
                },
              },
              required: ['schools'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine
      );

      const rawParsed = extractJsonObject<{ schools?: Record<string, unknown>[] }>(response.text);
      const rawList = Array.isArray(rawParsed?.schools) ? rawParsed.schools : [];

      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources: { title: string; uri: string }[] = [];
      for (const ch of groundingChunks) {
        const uri = ch?.web?.uri;
        if (typeof uri === 'string' && uri.startsWith('http')) {
          sources.push({
            title: cleanText(ch?.web?.title || uri, 80) || 'Directory Source',
            uri,
          });
        }
      }
      const primarySourceUrl = sources[0]?.uri;

      const seenIds = new Set<string>();
      const normalizedSchools: Record<string, unknown>[] = [];
      for (const item of rawList) {
        const name = cleanText(item?.name, 120);
        const city = cleanText(item?.city, 64) || queryText || 'India';
        const district = cleanText(item?.district, 64);
        const state = cleanText(item?.state, 64) || (stateFilter !== 'All' ? stateFilter : 'India');
        const board = cleanText(item?.board, 48) || 'State Board';
        const schoolType = cleanText(item?.schoolType, 48) || 'School';
        const udiseCode = cleanText(item?.udiseCode, 20).replace(/[^0-9]/g, '');

        if (name.length < 2) continue;
        const id = toSafeSchoolId(name, city);
        if (seenIds.has(id)) continue;
        seenIds.add(id);

        normalizedSchools.push({
          id,
          name,
          city,
          district,
          state,
          country: 'India',
          board,
          schoolType,
          ...(udiseCode.length >= 6 ? { udiseCode } : {}),
          ...(primarySourceUrl ? { sourceUrl: primarySourceUrl } : {}),
          verificationCode: toSafeVerificationCode(name, city),
          createdBy: 'pan_india_live_directory',
          verified: false,
        });
      }

      const payload = { schools: normalizedSchools, sources: sources.slice(0, 5) };
      setCached(schoolSearchCache, cacheKey, payload, 60 * 60_000, 200);
      res.json(payload);
    } catch (err) {
      handleGeminiError(err, res, 'Could not complete live India school lookup right now.');
    }
  });

  // 8. Year-to-Year Syllabus Change Checker & Official Curriculum Sync (All Boards, Classes, Subjects & Languages)
  app.post('/api/ai/syllabus-sync', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient(45_000);
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured for live syllabus sync. Using verified offline 2026-27 curriculum packs.',
      });
      return;
    }

    const board = cleanText(req.body?.board, 64) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 8) || '10';
    const academicYear = cleanText(req.body?.academicYear, 16) || '2026-27';
    const previousAcademicYear = cleanText(req.body?.previousAcademicYear, 16) || '2025-26';
    const preferredLanguage = cleanText(req.body?.preferredLanguage, 32) || 'English';
    const aiEngine = resolveAiEngine(req.body?.aiEngine);
    const rawSubjects = Array.isArray(req.body?.subjects) ? req.body.subjects : [];
    const subjects = rawSubjects
      .map((s: unknown) => cleanText(s, 64))
      .filter(Boolean)
      .slice(0, 10);

    if (subjects.length === 0) {
      res.status(400).json({ error: 'Please select at least 1 subject or language to check syllabus updates.' });
      return;
    }

    const cacheKey = `${board.toLowerCase()}::${classLevel}::${academicYear}::${subjects
      .map((s: string) => s.toLowerCase())
      .sort()
      .join(',')}`;
    const cached = getCached(syllabusSyncCache, cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const apSscNote = buildCurriculumGroundingNote(board, classLevel, subjects);
    const prompt = `You are a verified curriculum auditor for Indian & International school education.
Check the official latest syllabus updates and year-to-year changes between ${previousAcademicYear} and ${academicYear} for:
- Education Board: ${board}
- Class / Grade: Class ${classLevel}
- Active Subjects & Languages: ${subjects.join(', ')}
- Response summary language: ${preferredLanguage} (keep official textbook titles and chapter titles accurate to their subject language).
${apSscNote ? `\nMANDATORY OFFICIAL GROUNDING:\n${apSscNote}\n` : ''}
Reflect NEP 2020 / NCF-SE 2023 new NCERT textbooks (e.g. Poorvi English, Malhar Hindi, Deepakam Sanskrit, Ganita Prakash Math, Curiosity Science, Exploring Society Social Science for Classes 6–8; rationalised NCERT/SCERT/CISCE/State chapters for Classes 9–12) and any ${academicYear} board syllabus revisions.

Return ONLY valid JSON matching this exact structure:
{
  "overallYearDiffSummary": "2-sentence summary of what changed from ${previousAcademicYear} to ${academicYear} across these subjects (or confirmation if retained).",
  "subjects": [
    {
      "subject": "Exact subject name from the requested list",
      "textbookName": "Official textbook series name for ${board} Class ${classLevel} (${academicYear})",
      "sourceAttribution": "Official board/SCERT/NCERT source attribution (${academicYear})",
      "changesFromLastYear": "Concise 1-sentence note comparing ${previousAcademicYear} -> ${academicYear}",
      "addedTopics": ["Up to 4 newly added/updated chapters or units, empty array if unchanged"],
      "removedTopics": ["Up to 4 deleted/dropped chapters compared to prior syllabus, empty array if none"],
      "units": [
        {
          "title": "Unit title",
          "chapters": [
            {
              "title": "Official chapter title",
              "textbookRef": "Ch. / Unit ref",
              "estimatedHours": 6,
              "topicTitle": "Core learning focus",
              "concepts": ["Concept 1", "Concept 2", "Concept 3"]
            }
          ]
        }
      ]
    }
  ]
}
Include an entry for EVERY requested subject (${subjects.join(', ')}), with 1–3 concise accurate units/chapters per subject.`;

    try {
      let response: GenerateContentResponse | null = null;
      let usedLiveSearch = false;
      const shouldTryGoogleSearch = aiEngine === DEEP_TEXT_MODEL && Date.now() >= searchToolCooldownUntil;

      if (shouldTryGoogleSearch) {
        try {
          response = await withAbortableTimeout(
            (abortSignal) =>
              ai.models.generateContent({
                model: DEEP_TEXT_MODEL,
                contents: prompt,
                config: {
                  tools: [{ googleSearch: {} }],
                  thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
                  abortSignal,
                },
              }),
            7_500,
            `${DEEP_TEXT_MODEL}-syllabus-search`
          );
          usedLiveSearch = true;
        } catch {
          searchToolCooldownUntil = Date.now() + 30 * 60_000;
          console.log('[Study Sphere Syllabus Sync] googleSearch cooled 30m; falling back to structured model sync.');
        }
      }

      if (!response) {
        response = await generateContentResilient(
          ai,
          {
            model: PRIMARY_TEXT_MODEL,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  overallYearDiffSummary: { type: Type.STRING },
                  subjects: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        subject: { type: Type.STRING },
                        textbookName: { type: Type.STRING },
                        sourceAttribution: { type: Type.STRING },
                        changesFromLastYear: { type: Type.STRING },
                        addedTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
                        removedTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
                        units: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              title: { type: Type.STRING },
                              chapters: {
                                type: Type.ARRAY,
                                items: {
                                  type: Type.OBJECT,
                                  properties: {
                                    title: { type: Type.STRING },
                                    textbookRef: { type: Type.STRING },
                                    estimatedHours: { type: Type.INTEGER },
                                    topicTitle: { type: Type.STRING },
                                    concepts: { type: Type.ARRAY, items: { type: Type.STRING } },
                                  },
                                  required: ['title'],
                                },
                              },
                            },
                            required: ['title', 'chapters'],
                          },
                        },
                      },
                      required: ['subject', 'textbookName', 'changesFromLastYear', 'units'],
                    },
                  },
                },
                required: ['overallYearDiffSummary', 'subjects'],
              },
            },
          },
          true,
          ThinkingLevel.MINIMAL,
          aiEngine,
          { primary: 28_000, fallback: 36_000 }
        );
      }

      const rawParsed = extractJsonObject<{
        overallYearDiffSummary?: string;
        subjects?: Array<Record<string, unknown>>;
      }>(response.text);

      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sourceCitations: Array<{ title: string; uri: string }> = [];
      for (const ch of groundingChunks) {
        const uri = ch?.web?.uri;
        if (typeof uri === 'string' && uri.startsWith('http')) {
          sourceCitations.push({
            title: cleanText(ch?.web?.title || uri, 90) || 'Official Curriculum Source',
            uri,
          });
        }
      }

      const rawSubjectsOut = Array.isArray(rawParsed?.subjects) ? rawParsed.subjects : [];
      const normalizedSubjects = rawSubjectsOut
        .map((item, sIdx) => {
          const subjectName = cleanText(item?.subject, 64);
          if (!subjectName) return null;
          const slug = subjectName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          const rawUnits = Array.isArray(item?.units) ? item.units : [];
          const units = rawUnits
            .slice(0, 6)
            .map((u: unknown, uIdx: number) => {
              const uObj = (u && typeof u === 'object' ? u : {}) as Record<string, unknown>;
              const unitTitle = cleanText(uObj.title, 120) || `Unit ${uIdx + 1}`;
              const rawChapters = Array.isArray(uObj.chapters) ? uObj.chapters : [];
              const chapters = rawChapters
                .slice(0, 12)
                .map((c: unknown, cIdx: number) => {
                  const cObj = (c && typeof c === 'object' ? c : {}) as Record<string, unknown>;
                  const chTitle = cleanText(cObj.title, 140);
                  if (!chTitle) return null;
                  const chId = `sync_${academicYear}_${slug}_${sIdx}_u${uIdx}_c${cIdx}`;
                  const concepts = Array.isArray(cObj.concepts)
                    ? cObj.concepts.map((k: unknown) => cleanText(k, 120)).filter(Boolean).slice(0, 5)
                    : ['Core chapter concepts & exercises'];
                  return {
                    id: chId,
                    title: chTitle,
                    textbookRef: cleanText(cObj.textbookRef, 40) || `Ch. ${cIdx + 1}`,
                    estimatedHours: Math.min(25, Math.max(2, Math.round(Number(cObj.estimatedHours) || 6))),
                    topics: [
                      {
                        id: `${chId}_t1`,
                        title: cleanText(cObj.topicTitle, 110) || 'Key Concepts & Applications',
                        concepts: concepts.length > 0 ? concepts : ['Fundamental concepts & board questions'],
                      },
                    ],
                  };
                })
                .filter(Boolean);
              if (chapters.length === 0) return null;
              return {
                id: `sync_${academicYear}_${slug}_${sIdx}_u${uIdx}`,
                title: unitTitle,
                chapters,
              };
            })
            .filter(Boolean);

          if (units.length === 0) return null;
          return {
            subject: subjectName,
            textbookName: cleanText(item?.textbookName, 120) || `${board} ${subjectName} Class ${classLevel}`,
            sourceAttribution:
              cleanText(item?.sourceAttribution, 160) ||
              `Verified ${board} Class ${classLevel} (${academicYear})`,
            changesFromLastYear:
              cleanText(item?.changesFromLastYear, 240) ||
              `Updated for ${academicYear} academic curriculum.`,
            addedTopics: Array.isArray(item?.addedTopics)
              ? item.addedTopics.map((x: unknown) => cleanText(x, 100)).filter(Boolean).slice(0, 5)
              : [],
            removedTopics: Array.isArray(item?.removedTopics)
              ? item.removedTopics.map((x: unknown) => cleanText(x, 100)).filter(Boolean).slice(0, 5)
              : [],
            units,
          };
        })
        .filter(Boolean);

      if (normalizedSubjects.length === 0) {
        res.status(502).json({
          error: 'Syllabus sync returned incomplete units. Please try again or review built-in 2026-27 curriculum.',
        });
        return;
      }

      const payload = {
        academicYear,
        previousAcademicYear,
        board,
        classLevel,
        checkedAt: new Date().toISOString(),
        usedLiveSearch,
        overallYearDiffSummary:
          cleanText(rawParsed?.overallYearDiffSummary, 500) ||
          `Checked ${board} Class ${classLevel} updates for ${academicYear} vs ${previousAcademicYear}.`,
        sourceCitations: sourceCitations.slice(0, 6),
        subjects: normalizedSubjects,
      };

      setCached(syllabusSyncCache, cacheKey, payload, 6 * 60 * 60_000, 120);
      res.json(payload);
    } catch (err) {
      handleGeminiError(err, res, 'Could not sync year-to-year syllabus changes right now.');
    }
  });

  app.post('/api/ai/pyq-practice', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient(45_000);
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured for AI practice question generation.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const board = cleanText(body.board, 64) || 'AP SSC';
    const classLevel = cleanText(body.classLevel, 8) || '10';
    const subject = cleanText(body.subject, 64) || 'Mathematics';
    const chapterName = cleanText(body.chapterName, 140) || 'Core Concepts';
    const questionType = cleanText(body.questionType, 40) || 'Long Answer';
    const language = cleanText(body.preferredLanguage, 40) || 'English';
    const deletedTopics = Array.isArray(body.deletedTopics)
      ? body.deletedTopics.map((x: unknown) => cleanText(x, 100)).filter(Boolean).slice(0, 8)
      : [];

    const pyqCacheKey = `${board}|${classLevel}|${language}|${subject}|${chapterName}|${questionType}`.toLowerCase();
    const cachedPyq = getCached(pyqCache, pyqCacheKey);
    if (cachedPyq && !body.forceRefresh) {
      res.json(cachedPyq);
      return;
    }

    const prompt = `Generate 3 high-quality AI Practice Questions for ${board} Class ${classLevel} ${subject} (2026-27 Board Exams 2027 preparation).
Target chapter: ${chapterName}.
Preferred question type: ${questionType}.
Language: ${language} (for Telugu/Hindi literature chapters keep textbook literary terminology accurate).
${deletedTopics.length > 0 ? `CRITICAL EXCLUSION: Do NOT include any questions from deleted/rationalised topics: ${deletedTopics.join(', ')}.` : ''}
CRITICAL ACADEMIC HONESTY:
- These are NEW AI-generated practice questions for preparation.
- Do NOT claim they appeared in past board exams, do NOT invent repetition counts, years asked, or exam predictions.
- Keep prompt clear and board-level, and provide a concise marking-point outline.`;

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: PRIMARY_TEXT_MODEL,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      chapterName: { type: Type.STRING },
                      questionType: { type: Type.STRING },
                      prompt: { type: Type.STRING },
                      suggestedAnswerOutline: { type: Type.STRING },
                    },
                    required: ['chapterName', 'questionType', 'prompt', 'suggestedAnswerOutline'],
                  },
                },
              },
              required: ['questions'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        resolveAiEngine(body.aiEngine),
        { primary: 11_000, fallback: 16_000 }
      );

      const parsed = extractJsonObject<{ questions?: Array<Record<string, unknown>> }>(response.text);
      const rawList = Array.isArray(parsed?.questions) ? parsed.questions : [];
      const questions = rawList
        .slice(0, 5)
        .map((q, idx) => ({
          id: `aiprac_${Date.now()}_${idx}`,
          board,
          classLevel,
          subject,
          chapterName: cleanText(q.chapterName, 140) || chapterName,
          questionType: cleanText(q.questionType, 40) || questionType,
          prompt: cleanText(q.prompt, 480),
          suggestedAnswerOutline: cleanText(q.suggestedAnswerOutline, 600),
          isAiGeneratedPractice: true,
          generatedAt: new Date().toISOString(),
        }))
        .filter((q) => Boolean(q.prompt));

      if (questions.length === 0) {
        res.status(502).json({ error: 'AI practice generator returned empty questions. Please try again.' });
        return;
      }
      const pyqPayload = { questions };
      setCached(pyqCache, pyqCacheKey, pyqPayload, 25 * 60_000, 120);
      res.json(pyqPayload);
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate AI practice questions right now.');
    }
  });

  // 7b. Ultra-Fast AI Active-Recall Flashcard Generator
  app.post('/api/ai/flashcards', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient(30_000);
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured for AI flashcards.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const board = cleanText(body.board, 48) || 'CBSE';
    const classLevel = cleanText(body.classLevel, 16) || '10';
    const subject = cleanText(body.subject, 64) || 'Science';
    const topic = cleanText(body.topic || body.chapter, 160) || subject;
    const language = cleanText(body.language || body.preferredLanguage, 32) || 'English';
    const count = Math.min(10, Math.max(4, Math.round(Number(body.count) || 8)));
    const forceRefresh = Boolean(body.forceRefresh);

    const cacheKey = `fc|${board}|${classLevel}|${language}|${subject}|${topic}|${count}`.toLowerCase();
    if (!forceRefresh) {
      const cached = getCached(flashcardsCache, cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }
    }

    const curriculumGrounding = buildCurriculumGroundingNote(board, classLevel, subject);
    const prompt = `Create ${count} crisp active-recall study flashcards in ${language} for Class ${classLevel} (${board}) ${subject} on "${topic}".
If the topic has minor typos or phonetic spelling, infer the intended topic seamlessly.
Rules:
- Each "front" should be a short question, term, or formula prompt (max 140 chars).
- Each "back" should give a crystal-clear answer, exact formula, and a 1-line memory trick (max 240 chars). Clean $...$ math only; never formal logic symbols (∀, ∃, ∧, ∨, ¬, ⇒).
- Set "difficulty" to 'Easy' | 'Medium' | 'Exam Challenge'.
${curriculumGrounding ? `${curriculumGrounding}` : ''}`;

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: PRIMARY_TEXT_MODEL,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                deckTitle: { type: Type.STRING },
                cards: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      front: { type: Type.STRING },
                      back: { type: Type.STRING },
                      memoryHook: { type: Type.STRING },
                      difficulty: { type: Type.STRING },
                    },
                    required: ['front', 'back', 'difficulty'],
                  },
                },
              },
              required: ['deckTitle', 'cards'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        resolveAiEngine(body.aiEngine),
        { primary: 9_500, fallback: 14_000 }
      );

      const parsed = extractJsonObject<{ deckTitle?: string; cards?: Array<Record<string, unknown>> }>(response.text);
      const cards = (Array.isArray(parsed?.cards) ? parsed.cards : [])
        .slice(0, 10)
        .map((c, idx) => ({
          id: `aifc_${Date.now()}_${idx}`,
          subject,
          topic,
          front: cleanText(c.front, 240),
          back: cleanText(c.back, 360),
          memoryHook: cleanText(c.memoryHook, 180),
          difficulty:
            c.difficulty === 'Easy' || c.difficulty === 'Exam Challenge' ? c.difficulty : 'Medium',
          sourceLabel: 'AI Deck',
        }))
        .filter((c) => Boolean(c.front && c.back));

      if (cards.length === 0) {
        res.status(502).json({ error: 'Could not build flashcards for this topic. Please try again.' });
        return;
      }

      const payload = {
        deckTitle: cleanText(parsed?.deckTitle, 120) || `${topic} · Active Recall`,
        cards,
      };
      setCached(flashcardsCache, cacheKey, payload, 30 * 60_000, 120);
      res.json(payload);
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate flashcards right now.');
    }
  });

  // 7c. 1-Tap Chapter Cheat Sheet / 30s Exam Recap
  app.post('/api/ai/quick-summary', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient(30_000);
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured for AI Cheat Sheet generation.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const board = cleanText(body.board, 48) || 'CBSE';
    const classLevel = cleanText(body.classLevel, 16) || '10';
    const subject = cleanText(body.subject, 64) || 'Science';
    const topic = cleanText(body.topic || body.chapter, 160) || subject;
    const language = cleanText(body.language || body.preferredLanguage, 32) || 'English';

    const cacheKey = `qs|${board}|${classLevel}|${language}|${subject}|${topic}`.toLowerCase();
    const cached = getCached(quickSummaryCache, cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const curriculumGrounding = buildCurriculumGroundingNote(board, classLevel, subject);
    const prompt = `Build an ultra-concise 1-screen Exam Cheat Sheet in ${language} for Class ${classLevel} (${board}) ${subject}: "${topic}".
Infer intended topic automatically if there are typos. Clean $...$ math only; never formal logic symbols (∀, ∃, ∧, ∨, ¬, ⇒).
Return:
- "tldr": crisp 1-2 sentence big picture
- "threeBulletRecap": exactly 3 punchy exam takeaways
- "keyFormulasOrRules": 3-5 must-know formulas, dates, definitions, or rules
- "commonMistakes": 2-3 traps students lose board marks on
- "examTip": 1 high-scoring presentation/marking tip
${curriculumGrounding ? `${curriculumGrounding}` : ''}`;

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: PRIMARY_TEXT_MODEL,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                tldr: { type: Type.STRING },
                threeBulletRecap: { type: Type.ARRAY, items: { type: Type.STRING } },
                keyFormulasOrRules: { type: Type.ARRAY, items: { type: Type.STRING } },
                commonMistakes: { type: Type.ARRAY, items: { type: Type.STRING } },
                examTip: { type: Type.STRING },
              },
              required: ['tldr', 'threeBulletRecap', 'keyFormulasOrRules', 'commonMistakes', 'examTip'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        resolveAiEngine(body.aiEngine),
        { primary: 9_000, fallback: 13_500 }
      );

      const parsed = extractJsonObject<Record<string, unknown>>(response.text);
      const payload = {
        topic,
        subject,
        tldr: cleanText(parsed.tldr, 400),
        threeBulletRecap: Array.isArray(parsed.threeBulletRecap)
          ? parsed.threeBulletRecap.map((x) => cleanText(x, 220)).filter(Boolean).slice(0, 4)
          : [],
        keyFormulasOrRules: Array.isArray(parsed.keyFormulasOrRules)
          ? parsed.keyFormulasOrRules.map((x) => cleanText(x, 240)).filter(Boolean).slice(0, 6)
          : [],
        commonMistakes: Array.isArray(parsed.commonMistakes)
          ? parsed.commonMistakes.map((x) => cleanText(x, 220)).filter(Boolean).slice(0, 4)
          : [],
        examTip: cleanText(parsed.examTip, 260),
      };
      setCached(quickSummaryCache, cacheKey, payload, 30 * 60_000, 120);
      res.json(payload);
    } catch (err) {
      handleGeminiError(err, res, 'Unable to build quick cheat sheet right now.');
    }
  });

  // 8. Standalone Handwritten Notebook Photo Grader (single question/page step-marking)
  app.post('/api/ai/grade-notebook-photo', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient(45_000);
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to grade handwritten photos.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const board = cleanText(body.board, 64) || 'AP SSC';
    const classLevel = cleanText(body.classLevel, 16) || '10';
    const subject = cleanText(body.subject, 64) || 'Mathematics';
    const chapter = cleanText(body.chapter, 160) || 'Core Concepts';
    const questionPrompt = cleanText(body.questionPrompt, 500);
    const maxMarks = Math.min(12, Math.max(2, Number(body.maxMarks) || 4));
    const language = cleanText(body.preferredLanguage || body.language, 40) || 'English';
    const engine = resolveAiEngine(body.aiEngine);

    const rawPages = Array.isArray(body.pages) ? body.pages.slice(0, 4) : [];
    const imageParts = rawPages
      .map((p) => {
        const rec = p as Record<string, unknown>;
        const mimeType = typeof rec?.mimeType === 'string' && rec.mimeType.startsWith('image/')
          ? rec.mimeType
          : 'image/jpeg';
        const data = typeof rec?.data === 'string' ? rec.data.replace(/^data:image\/[^;]+;base64,/, '').trim() : '';
        if (!data || data.length > 6_000_000) return null;
        return { inlineData: { mimeType, data } };
      })
      .filter((x): x is { inlineData: { mimeType: string; data: string } } => x !== null);

    if (imageParts.length === 0) {
      res.status(400).json({ error: 'Please attach at least one readable handwritten notebook photo.' });
      return;
    }

    const rubricGivenMax = Math.max(0.5, Number((maxMarks * 0.2).toFixed(1)));
    const rubricFormulaMax = Math.max(0.5, Number((maxMarks * 0.25).toFixed(1)));
    const rubricStepsMax = Math.max(1, Number((maxMarks * 0.4).toFixed(1)));
    const rubricUnitsMax = Math.max(0.5, Number((maxMarks - rubricGivenMax - rubricFormulaMax - rubricStepsMax).toFixed(1)));

    const promptText = `You are a supportive yet strict Indian ${board} Class ${classLevel} board examiner grading a student's handwritten notebook answer photo for ${subject} (${chapter}).
${questionPrompt ? `Question / Topic Specified by Student: "${questionPrompt}"` : 'Detect the handwritten question or derivation directly from the notebook image.'}
Total Marks Scale: ${maxMarks} marks (break down strictly using board step-marking):
- Given Data / Statement / Diagram Setup: out of ${rubricGivenMax}
- Key Formula / Law / Definition Stated: out of ${rubricFormulaMax}
- Logical Derivation / Working Steps: out of ${rubricStepsMax}
- Final Answer, SI Units & Conclusion: out of ${rubricUnitsMax}
Language for feedback: ${language}.

Instructions:
1. Read the handwritten steps carefully without inventing steps not shown in the image. If any part of the handwriting is faint or cropped, mention it honestly.
2. Award partial step marks fairly per ${board} board rubric, ensuring sum = totalAwarded (capped at ${maxMarks}).
3. List exact missing-mark recovery tips ("Write units here", "State Ohm's Law formula before substituting", etc.) and provide a clean top-scorer model answer.`;

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: PRIMARY_TEXT_MODEL,
          contents: [
            {
              role: 'user',
              parts: [{ text: promptText }, ...imageParts],
            },
          ],
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                detectedQuestion: { type: Type.STRING },
                givenScore: { type: Type.NUMBER },
                formulaScore: { type: Type.NUMBER },
                stepsScore: { type: Type.NUMBER },
                unitsConclusionScore: { type: Type.NUMBER },
                totalAwarded: { type: Type.NUMBER },
                handwritingClarity: { type: Type.STRING },
                detectedStepsSummary: { type: Type.STRING },
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                missingMarksHints: { type: Type.ARRAY, items: { type: Type.STRING } },
                improvedModelAnswer: { type: Type.STRING },
              },
              required: [
                'detectedQuestion',
                'givenScore',
                'formulaScore',
                'stepsScore',
                'unitsConclusionScore',
                'totalAwarded',
                'handwritingClarity',
                'detectedStepsSummary',
                'strengths',
                'missingMarksHints',
                'improvedModelAnswer',
              ],
            },
          },
        },
        true,
        ThinkingLevel.MINIMAL,
        engine,
        { primary: 26_000, fallback: 34_000 }
      );

      const parsed = extractJsonObject<Record<string, unknown>>(response.text);
      if (!parsed) {
        res.status(502).json({ error: 'Could not parse notebook evaluation. Please capture a clearer lit photo and retry.' });
        return;
      }

      const givenScore = Math.min(rubricGivenMax, Math.max(0, Number(parsed.givenScore) || 0));
      const formulaScore = Math.min(rubricFormulaMax, Math.max(0, Number(parsed.formulaScore) || 0));
      const stepsScore = Math.min(rubricStepsMax, Math.max(0, Number(parsed.stepsScore) || 0));
      const unitsConclusionScore = Math.min(rubricUnitsMax, Math.max(0, Number(parsed.unitsConclusionScore) || 0));
      const sumParts = Number((givenScore + formulaScore + stepsScore + unitsConclusionScore).toFixed(1));
      const totalAwarded = Math.min(maxMarks, Math.max(0, sumParts || Number(parsed.totalAwarded) || 0));

      res.json({
        detectedQuestion: cleanText(parsed.detectedQuestion, 300) || questionPrompt || `${subject} — ${chapter}`,
        maxMarks,
        totalAwarded,
        rubricBreakdown: {
          given: { score: givenScore, max: rubricGivenMax },
          formula: { score: formulaScore, max: rubricFormulaMax },
          steps: { score: stepsScore, max: rubricStepsMax },
          unitsConclusion: { score: unitsConclusionScore, max: rubricUnitsMax },
        },
        handwritingClarity: cleanText(parsed.handwritingClarity, 120) || 'Readable',
        detectedStepsSummary: cleanText(parsed.detectedStepsSummary, 800),
        strengths: Array.isArray(parsed.strengths)
          ? parsed.strengths.map((s) => cleanText(s, 220)).filter(Boolean).slice(0, 5)
          : [],
        missingMarksHints: Array.isArray(parsed.missingMarksHints)
          ? parsed.missingMarksHints.map((s) => cleanText(s, 220)).filter(Boolean).slice(0, 5)
          : [],
        improvedModelAnswer: cleanText(parsed.improvedModelAnswer, 1400),
        evaluatedAt: new Date().toISOString(),
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to grade handwritten notebook photo right now.');
    }
  });

  // 8b. Oral Viva & Spoken Voice Examiner
  app.post('/api/ai/oral-viva', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const action = cleanText(req.body?.action, 24) || 'generate';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapter = cleanText(req.body?.chapter, 160) || 'Core Concept';
    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const language = cleanText(req.body?.language, 32) || 'English';
    const aiEngine = resolveAiEngine(req.body?.aiEngine);
    const curriculumGrounding = buildCurriculumGroundingNote(board, classLevel, subject);

    if (action === 'evaluate') {
      const question = cleanText(req.body?.question, 500);
      const expectedKeyPoints = cleanText(req.body?.expectedKeyPoints, 600);
      const spokenTranscript = cleanText(req.body?.spokenTranscript, 2500);

      if (!question || !spokenTranscript) {
        res.status(400).json({ error: 'Provide both the viva question and the spoken answer.' });
        return;
      }

      const evalPrompt = `Act as a warm, encouraging Indian Class ${classLevel} (${board}) Oral Viva Examiner evaluating a student's spoken answer in ${language}.
Subject: ${subject} | Chapter: ${chapter}
Viva Question: "${question}"
Expected Core Points: "${expectedKeyPoints || 'Conceptual definition, mechanism, formula/example'}"
Student's Spoken Transcript: "${spokenTranscript}"

CRITICAL FAIRNESS RULES:
- This was captured via voice/microphone speech-to-text, so NEVER deduct marks for speech-to-text homophones, punctuation omissions, spelling quirks, or natural spoken fillers ("uh", "like", "so").
- Grade purely on real conceptual understanding using a 10-point oral rubric:
  • clarityScore (0..3)
  • accuracyScore (0..4)
  • depthScore (0..3)
  • totalScore = clarityScore + accuracyScore + depthScore (0..10)
- Give 2 specific strengths, up to 3 missingKeywords/concepts, a crisp modelVivaAnswer (how a topper says it in 2-3 sentences), and 1 friendly followUpQuestion.${curriculumGrounding ? `\n${curriculumGrounding}` : ''}`;

      try {
        const response = await generateContentResilient(
          ai,
          {
            model: PRIMARY_TEXT_MODEL,
            contents: evalPrompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  clarityScore: { type: Type.INTEGER },
                  accuracyScore: { type: Type.INTEGER },
                  depthScore: { type: Type.INTEGER },
                  totalScore: { type: Type.INTEGER },
                  verdict: { type: Type.STRING, description: 'Excellent Viva | Good Understanding | Needs Clarity' },
                  strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                  missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                  modelVivaAnswer: { type: Type.STRING },
                  followUpQuestion: { type: Type.STRING },
                },
                required: [
                  'clarityScore',
                  'accuracyScore',
                  'depthScore',
                  'totalScore',
                  'verdict',
                  'strengths',
                  'missingKeywords',
                  'modelVivaAnswer',
                  'followUpQuestion',
                ],
              },
            },
          },
          true,
          ThinkingLevel.LOW,
          aiEngine
        );
        const parsed = extractJsonObject<Record<string, unknown>>(response.text);
        const clarity = Math.max(0, Math.min(3, Math.round(Number(parsed.clarityScore) || 0)));
        const accuracy = Math.max(0, Math.min(4, Math.round(Number(parsed.accuracyScore) || 0)));
        const depth = Math.max(0, Math.min(3, Math.round(Number(parsed.depthScore) || 0)));
        res.json({
          clarityScore: clarity,
          accuracyScore: accuracy,
          depthScore: depth,
          totalScore: clarity + accuracy + depth,
          verdict: cleanText(parsed.verdict, 48) || (clarity + accuracy + depth >= 8 ? 'Excellent Viva' : 'Good Understanding'),
          strengths: Array.isArray(parsed.strengths) ? parsed.strengths.map((s) => cleanText(s, 200)).filter(Boolean).slice(0, 4) : [],
          missingKeywords: Array.isArray(parsed.missingKeywords) ? parsed.missingKeywords.map((s) => cleanText(s, 120)).filter(Boolean).slice(0, 4) : [],
          modelVivaAnswer: cleanText(parsed.modelVivaAnswer, 800),
          followUpQuestion: cleanText(parsed.followUpQuestion, 300),
        });
      } catch (err) {
        handleGeminiError(err, res, 'Could not evaluate spoken viva response.');
      }
      return;
    }

    const genPrompt = `Generate 4 crisp Oral Viva board-style exam questions in ${language} for Class ${classLevel} (${board}) ${subject}, Chapter "${chapter}".
Questions should be short, natural to ask aloud, and test conceptual "why / how / what happens if" understanding (avoid long multi-part numericals). Include expectedKeyPoints and a short hint for each.${curriculumGrounding ? `\n${curriculumGrounding}` : ''}`;

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: PRIMARY_TEXT_MODEL,
          contents: genPrompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      prompt: { type: Type.STRING },
                      expectedKeyPoints: { type: Type.STRING },
                      hint: { type: Type.STRING },
                    },
                    required: ['id', 'prompt', 'expectedKeyPoints', 'hint'],
                  },
                },
              },
              required: ['questions'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine
      );
      res.json(extractJsonObject<Record<string, unknown>>(response.text));
    } catch (err) {
      handleGeminiError(err, res, 'Could not generate oral viva questions.');
    }
  });

  // 9. Live Classmate Co-Study Focus Room (Server-Authoritative State + SSE Stream)
  interface FocusPeer {
    uid: string;
    displayName: string;
    subject: string;
    chapter: string;
    avatarDataUrl?: string;
    status: 'studying' | 'break' | 'ready';
    lastSeenMs: number;
  }

  interface FocusCheerEvent {
    id: string;
    fromUid: string;
    fromName: string;
    badge: string;
    atMs: number;
  }

  interface FocusRoomState {
    roomId: string;
    hostName: string;
    timerStatus: 'idle' | 'running' | 'paused';
    presetMinutes: number;
    remainingSec: number;
    timerEndMs: number | null;
    completedBlocks: number;
    participants: Map<string, FocusPeer>;
    cheers: FocusCheerEvent[];
  }

  const focusRooms = new Map<string, FocusRoomState>();
  const focusRoomSubscribers = new Map<string, Set<Response>>();

  const getOrCreateFocusRoom = (roomId: string): FocusRoomState => {
    const cleanId = cleanText(roomId, 96) || 'global_class_10';
    let room = focusRooms.get(cleanId);
    if (!room) {
      room = {
        roomId: cleanId,
        hostName: 'Class Study Table',
        timerStatus: 'idle',
        presetMinutes: 25,
        remainingSec: 25 * 60,
        timerEndMs: null,
        completedBlocks: 0,
        participants: new Map(),
        cheers: [],
      };
      focusRooms.set(cleanId, room);
    }
    return room;
  };

  const syncFocusRoomClockAndPrune = (room: FocusRoomState) => {
    const now = Date.now();
    for (const [uid, peer] of room.participants.entries()) {
      if (now - peer.lastSeenMs > 45_000) {
        room.participants.delete(uid);
      }
    }
    if (room.timerStatus === 'running' && room.timerEndMs !== null) {
      const left = Math.max(0, Math.ceil((room.timerEndMs - now) / 1000));
      room.remainingSec = left;
      if (left <= 0) {
        room.timerStatus = 'idle';
        room.timerEndMs = null;
        room.remainingSec = room.presetMinutes * 60;
        room.completedBlocks += 1;
      }
    }
    room.cheers = room.cheers.filter((c) => now - c.atMs < 90_000).slice(-8);
  };

  const serializeFocusRoom = (room: FocusRoomState) => {
    syncFocusRoomClockAndPrune(room);
    return {
      roomId: room.roomId,
      hostName: room.hostName,
      timerStatus: room.timerStatus,
      presetMinutes: room.presetMinutes,
      remainingSec: room.remainingSec,
      timerEndMs: room.timerEndMs,
      completedBlocks: room.completedBlocks,
      serverNowMs: Date.now(),
      participants: Array.from(room.participants.values()),
      cheers: room.cheers,
    };
  };

  const broadcastFocusRoom = (roomId: string) => {
    const room = focusRooms.get(roomId);
    const subs = focusRoomSubscribers.get(roomId);
    if (!room || !subs || subs.size === 0) return;
    const payload = `data: ${JSON.stringify(serializeFocusRoom(room))}\n\n`;
    for (const clientRes of Array.from(subs)) {
      try {
        clientRes.write(payload);
      } catch {
        subs.delete(clientRes);
      }
    }
  };

  app.get('/api/focus-room/stream', (req: Request, res: Response) => {
    const roomId = cleanText(String(req.query.roomId || 'global_class_10'), 96) || 'global_class_10';
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const room = getOrCreateFocusRoom(roomId);
    let subs = focusRoomSubscribers.get(roomId);
    if (!subs) {
      subs = new Set();
      focusRoomSubscribers.set(roomId, subs);
    }
    subs.add(res);

    res.write(`data: ${JSON.stringify(serializeFocusRoom(room))}\n\n`);

    const keepAlive = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(keepAlive);
      }
    }, 20_000);

    req.on('close', () => {
      clearInterval(keepAlive);
      subs?.delete(res);
      if (subs && subs.size === 0) {
        focusRoomSubscribers.delete(roomId);
      }
    });
  });

  app.post('/api/focus-room/action', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const roomId = cleanText(body.roomId, 96) || 'global_class_10';
    const action = cleanText(body.action, 24);
    const uid = cleanText(body.uid, 80);
    const displayName = cleanText(body.displayName, 60) || 'Student';
    const subject = cleanText(body.subject, 64) || 'Self Study';
    const chapter = cleanText(body.chapter, 120) || 'Focused Revision';
    const avatarDataUrl = typeof body.avatarDataUrl === 'string' && body.avatarDataUrl.length < 150_000
      ? body.avatarDataUrl
      : undefined;

    if (!uid) {
      res.status(400).json({ error: 'Student uid is required.' });
      return;
    }

    const room = getOrCreateFocusRoom(roomId);
    syncFocusRoomClockAndPrune(room);
    const now = Date.now();

    if (action === 'leave') {
      room.participants.delete(uid);
      broadcastFocusRoom(roomId);
      res.json(serializeFocusRoom(room));
      return;
    }

    const peerStatus = body.status === 'break' || body.status === 'ready' ? body.status : 'studying';
    room.participants.set(uid, {
      uid,
      displayName,
      subject,
      chapter,
      avatarDataUrl,
      status: peerStatus,
      lastSeenMs: now,
    });

    if (action === 'start') {
      const secs = room.timerStatus === 'paused' && room.remainingSec > 0
        ? room.remainingSec
        : room.presetMinutes * 60;
      room.remainingSec = secs;
      room.timerStatus = 'running';
      room.timerEndMs = now + secs * 1000;
      room.hostName = displayName;
    } else if (action === 'pause') {
      if (room.timerStatus === 'running' && room.timerEndMs !== null) {
        room.remainingSec = Math.max(1, Math.ceil((room.timerEndMs - now) / 1000));
      }
      room.timerStatus = 'paused';
      room.timerEndMs = null;
    } else if (action === 'reset') {
      room.timerStatus = 'idle';
      room.timerEndMs = null;
      room.remainingSec = room.presetMinutes * 60;
    } else if (action === 'preset') {
      const mins = Math.min(60, Math.max(5, Number(body.minutes) || 25));
      room.presetMinutes = mins;
      room.timerStatus = 'idle';
      room.timerEndMs = null;
      room.remainingSec = mins * 60;
    } else if (action === 'cheer') {
      const allowedBadges = [
        'Stay Locked In',
        'Great Streak',
        'Halfway There',
        'Water Break Ready',
        'Topic Mastered',
      ];
      const rawBadge = cleanText(body.badge, 40);
      const badge = allowedBadges.includes(rawBadge) ? rawBadge : 'Stay Locked In';
      room.cheers.push({
        id: `ch_${now}_${Math.random().toString(36).slice(2, 6)}`,
        fromUid: uid,
        fromName: displayName,
        badge,
        atMs: now,
      });
    }

    broadcastFocusRoom(roomId);
    res.json(serializeFocusRoom(room));
  });

  registerGamingAndRewardsRoutes(app);
  registerResearchStudioRoutes(app, {
    getGeminiClient,
    getTtsClient,
    generateContentResilient,
    extractJsonObject,
    handleGeminiError,
    aiRateLimiter,
    ensurePlayableAudioPayload,
    cleanText,
    resolveAiEngine,
  });
  registerEcosystemRoutes(app, {
    getGeminiClient,
    getTtsClient,
    generateContentResilient,
    extractJsonObject,
    handleGeminiError,
    aiRateLimiter,
    cleanText,
    resolveAiEngine,
  });

  // Vite middleware in dev / static files in production
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Study Sphere server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start Study Sphere server:', err);
  process.exit(1);
});
