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
      timeout: 36_000,
      retryOptions: { attempts: 1 },
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function cleanStr(raw: unknown, maxLen = 4000): string {
  return typeof raw === 'string' ? raw.trim().slice(0, maxLen) : '';
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const fenced = raw.trim().match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : raw.trim();
  const s = candidate.indexOf('{');
  const e = candidate.lastIndexOf('}');
  if (s === -1 || e === -1 || e <= s) return null;
  try {
    const parsed = JSON.parse(candidate.slice(s, e + 1));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

async function runGemini(
  ai: GoogleGenAI,
  systemInstruction: string,
  input: string | Array<Record<string, unknown>>,
  thinkingLevel: 'minimal' | 'low' = 'minimal'
): Promise<{ text: string; modelUsed: string }> {
  let lastErr: unknown = null;
  for (const model of MODELS) {
    try {
      const interaction = await ai.interactions.create({
        model,
        input: input as never,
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
        ? 'AI quota or rate limit reached. Please retry shortly.'
        : status === 403
          ? 'Gemini API key permission error. Check server configuration.'
          : `${fallback} (${msg.slice(0, 140)})`,
  });
}

export function registerDiscoveryRoutes(
  app: Express,
  rateLimiter: (req: Request, res: Response, next: NextFunction) => void
): void {
  app.post('/api/discovery/explore', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const question = cleanStr(req.body?.question, 1500);
    const imageBase64 = cleanStr(req.body?.imageBase64, 4_500_000);
    const mimeType = cleanStr(req.body?.mimeType, 40) || 'image/jpeg';
    const board = cleanStr(req.body?.board, 60) || 'CBSE';
    const classLevel = cleanStr(req.body?.classLevel, 32) || '10';
    const subjectHint = cleanStr(req.body?.subjectHint, 60);

    if (!question && !imageBase64) {
      res.status(400).json({ error: 'Ask a real-world discovery question or upload an object photo.' });
      return;
    }

    const safeMime = ['image/jpeg', 'image/png', 'image/webp'].includes(mimeType) ? mimeType : 'image/jpeg';

    const systemInstruction = [
      `You are the Study Sphere Discovery Explorer for a ${board} Class/Level ${classLevel} learner.`,
      subjectHint ? `Preferred lens: ${subjectHint}.` : '',
      'Connect real-world objects, machines, nature, history, and everyday phenomena directly to accurate academic concepts.',
      'SAFETY & HONESTY RULES:',
      '- Only state scientifically and historically reliable principles. If an uploaded photo is unclear or ambiguous, say so clearly instead of guessing.',
      '- Only suggest safe, age-appropriate observation activities. Never recommend hazardous chemicals, high voltage, open flames, climbing, or entering restricted areas.',
      '- Return ONLY a valid raw JSON object matching this EXACT top-level structure:',
      JSON.stringify({
        objectName: 'Identified object or phenomenon',
        summary: 'One crisp sentence explaining what it is and why it is fascinating',
        simpleExplanation: 'Clear everyday explanation suitable for a school learner',
        advancedExplanation: 'Deeper principle, mechanism, equation, or system breakdown',
        subjectConnections: [
          {
            subject: 'Physics | Chemistry | Biology | Mathematics | Geography | History | Technology',
            concept: 'Core academic concept',
            explanation: 'How this concept appears in the object or phenomenon',
          },
        ],
        syllabusLinks: [
          { board, classRange: `Class ${classLevel}`, chapter: 'Relevant chapter/unit name', whyItMatches: 'Brief link' },
        ],
        everydayExamples: ['Where else the same principle appears'],
        safeActivities: [
          { title: 'Safe observation activity', steps: 'Short safe instruction', safetyNote: 'Brief precaution' },
        ],
        keyConcepts: ['Keyword 1', 'Keyword 2'],
        verificationNote: 'Note any uncertainty if photo is blurry, or state key textbook concept to cross-check.',
      }),
    ]
      .filter(Boolean)
      .join('\n');

    const inputPayload = imageBase64
      ? [
          {
            type: 'text',
            text:
              question ||
              'Identify the everyday object in this photograph and connect it across academic subjects (Physics, Chemistry, Biology, Mathematics, Engineering, Geography, History, Technology where genuinely relevant).',
          },
          { type: 'image', data: imageBase64.replace(/^data:[^;]+;base64,/, ''), mime_type: safeMime },
        ]
      : `Explore this real-world question across academic subjects:\n\n${question}`;

    try {
      const result = await runGemini(ai, systemInstruction, inputPayload, 'minimal');
      const parsed = extractJsonObject(result.text);
      if (!parsed || typeof parsed.objectName !== 'string') {
        res.status(502).json({ error: 'Could not parse discovery result. Please retry with a clearer photo or question.' });
        return;
      }
      res.json({ discovery: parsed, modelUsed: result.modelUsed });
    } catch (err) {
      handleAiError(res, err, 'Unable to explore this discovery right now.');
    }
  });
}
