import type { Express, Request, Response, NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';

const MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'] as const;

function getApiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY' || raw === 'YOUR_GEMINI_API_KEY') return null;
  return raw;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = getApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 32_000,
      retryOptions: { attempts: 1 },
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function cleanStr(raw: unknown, maxLen = 1200): string {
  return typeof raw === 'string' ? raw.trim().slice(0, maxLen) : '';
}

async function runGemini(
  ai: GoogleGenAI,
  systemInstruction: string,
  userPrompt: string,
  thinkingLevel: 'minimal' | 'low' = 'minimal'
): Promise<{ text: string; modelUsed: string }> {
  let lastErr: unknown = null;
  for (const model of MODELS) {
    try {
      const interaction = await ai.interactions.create({
        model,
        input: userPrompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: model === MODELS[0] ? thinkingLevel : 'low' },
        store: false,
      });
      const text = (interaction.output_text || '').trim();
      if (!text) throw new Error('Model returned empty response.');
      return { text, modelUsed: model };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Unable to reach AI service.');
}

function handleAiError(res: Response, err: unknown, fallback: string): void {
  const msg = err instanceof Error ? err.message : fallback;
  const status = /RESOURCE_EXHAUSTED|\b429\b/i.test(msg)
    ? 429
    : /API_KEY_INVALID|PERMISSION_DENIED|\b403\b/i.test(msg)
      ? 403
      : 502;
  res.status(status).json({
    error:
      status === 429
        ? 'AI quota or rate limit reached. Please retry in a moment.'
        : status === 403
          ? 'Gemini API key permission error. Check your server configuration.'
          : `${fallback} (${msg.slice(0, 140)})`,
  });
}

export function registerInnovationRoutes(
  app: Express,
  rateLimiter: (req: Request, res: Response, next: NextFunction) => void
): void {
  // 1. AI Virtual Field Trip Interactive Guide
  app.post('/api/innovation/field-trip-guide', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const tripTitle = cleanStr(req.body?.tripTitle, 160);
    const stopTitle = cleanStr(req.body?.stopTitle, 160);
    const question = cleanStr(req.body?.question, 1000);
    const classLevel = cleanStr(req.body?.classLevel, 32) || '10';
    const language = cleanStr(req.body?.language, 40) || 'English';

    if (!tripTitle || !question) {
      res.status(400).json({ error: 'Choose a field trip stop and ask a question.' });
      return;
    }

    const systemInstruction = [
      `You are a vivid, accurate Virtual Field Trip Guide in Study Sphere leading a learner (level/class: ${classLevel}) through "${tripTitle}"${stopTitle ? `, currently at stop "${stopTitle}"` : ''}.`,
      `Respond in ${language}. Keep scientific, historical, and geographical facts accurate; never invent dates, statistics, or archaeological claims.`,
      'Give an engaging sensory description, connect it to school/college learning concepts, and end with one quick curiosity check question.',
    ].join('\n');

    try {
      const result = await runGemini(ai, systemInstruction, question, 'minimal');
      res.json({ reply: result.text, modelUsed: result.modelUsed });
    } catch (err) {
      handleAiError(res, err, 'Unable to reach Virtual Field Trip Guide.');
    }
  });

  // 2. Innovation & Maker Studio Project Planner
  app.post('/api/innovation/maker-plan', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const idea = cleanStr(req.body?.idea, 900);
    const category = cleanStr(req.body?.category, 80) || 'Science Fair / STEM';
    const skillLevel = cleanStr(req.body?.skillLevel, 40) || 'Intermediate';
    const language = cleanStr(req.body?.language, 40) || 'English';

    if (!idea) {
      res.status(400).json({ error: 'Describe your project or invention idea first.' });
      return;
    }

    const systemInstruction = [
      `You are the Study Sphere Innovation & Maker Mentor (${category} · ${skillLevel} level).`,
      `Respond in ${language}.`,
      'Produce a clear, practical build blueprint covering: (1) Problem Statement & Impact, (2) Simple Concept / Working Principle, (3) Suggested Materials / Components (low-cost & safe), (4) Prototype Milestones (Step 1–4), (5) Safety Precautions, (6) Testing & Evaluation Plan, (7) Presentation / Science Fair Pitch Tips.',
      'SAFETY RULE: Never suggest dangerous mains electricity, toxic chemicals, high-pressure vessels, or hazardous DIY hardware without certified adult/lab supervision.',
    ].join('\n');

    try {
      const result = await runGemini(ai, systemInstruction, `Project Idea: ${idea}`, 'low');
      res.json({ blueprint: result.text, modelUsed: result.modelUsed });
    } catch (err) {
      handleAiError(res, err, 'Unable to build project blueprint.');
    }
  });
}
