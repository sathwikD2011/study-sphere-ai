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
  if (!rawCheck(apiKey)) return null;
  return new GoogleGenAI({
    apiKey: apiKey!,
    httpOptions: {
      timeout: 32_000,
      retryOptions: { attempts: 1 },
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function rawCheck(k: string | null): boolean {
  return Boolean(k && k.length > 8);
}

function cleanStr(raw: unknown, maxLen = 1200): string {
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
  userPrompt: string
): Promise<{ text: string; modelUsed: string }> {
  let lastErr: unknown = null;
  for (const model of MODELS) {
    try {
      const interaction = await ai.interactions.create({
        model,
        input: userPrompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: model === MODELS[0] ? 'minimal' : 'low' },
        store: false,
      });
      const text = (interaction.output_text || '').trim();
      if (!text) throw new Error('Empty model response');
      return { text, modelUsed: model };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Unable to reach AI service.');
}

export function registerLearningIntelligenceRoutes(
  app: Express,
  rateLimiter: (req: Request, res: Response, next: NextFunction) => void
): void {
  app.post('/api/intelligence/learning-path', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const topic = cleanStr(req.body?.topic, 200);
    const subject = cleanStr(req.body?.subject, 100) || 'Science';
    const board = cleanStr(req.body?.board, 60) || 'CBSE';
    const classLevel = cleanStr(req.body?.classLevel, 24) || '10';
    const language = cleanStr(req.body?.language, 40) || 'English';
    const profileContext = cleanStr(req.body?.profileContext, 1200);

    if (!topic) {
      res.status(400).json({ error: 'Select or enter a topic to build your learning path.' });
      return;
    }

    const systemInstruction = [
      `You are the Study Sphere Personal AI Learning Intelligence Architect for ${board} Class/Level ${classLevel} (${subject}).`,
      `Respond in ${language}.`,
      'Build an 8-step adaptive remediation & mastery path. NEVER judge overall ability from a single test.',
      'Return ONLY valid JSON:',
      JSON.stringify({
        summary: 'Honest encouraging overview of why this sequence helps',
        prerequisites: ['Missing fundamental 1', 'Missing fundamental 2'],
        steps: [
          {
            order: 1,
            phase: 'Fundamentals | Concept | Interactive Demo | Textbook Activity | Practice | Quick Check | Recheck | Unlock Advanced',
            title: 'Actionable step title',
            detail: 'Exact everyday explanation, hint, or practice instruction',
            targetStudio: 'tutor | labverse | exams | notes | revision',
            estimatedMins: 10,
          },
        ],
        nextUnlockTopic: 'Recommended topic after mastery',
        cautionNote: 'Balanced reminder about verifying understanding across multiple attempts',
      }),
      'Provide EXACTLY 8 steps covering all 8 phases in order.',
    ].join('\n');

    try {
      const result = await runGemini(
        ai,
        systemInstruction,
        `Target Topic: ${topic}\nLearner Profile Summary:\n${profileContext || 'Building foundational understanding.'}`
      );
      const parsed = extractJsonObject(result.text);
      if (!parsed || !Array.isArray(parsed.steps)) {
        res.status(502).json({ error: 'Could not generate a structured learning path. Please retry.' });
        return;
      }
      res.json({ path: parsed, modelUsed: result.modelUsed });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI service.';
      res.status(502).json({ error: `Learning path generation failed (${msg.slice(0, 140)})` });
    }
  });

  app.post('/api/intelligence/coach', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const question = cleanStr(req.body?.question, 1000);
    const mode = cleanStr(req.body?.mode, 32) || 'hint_first';
    const profileContext = cleanStr(req.body?.profileContext, 1200);
    const language = cleanStr(req.body?.language, 40) || 'English';

    if (!question) {
      res.status(400).json({ error: 'Ask a concept question or describe what feels confusing.' });
      return;
    }

    const modeGuide =
      mode === 'simple'
        ? 'EXPLAIN SIMPLY: Use everyday analogies, short sentences, and clear visual wording.'
        : mode === 'misconception'
          ? 'MISCONCEPTION CHECK: Spot the likely misunderstanding, explain clearly why it happens, and contrast wrong vs right thinking.'
          : mode === 'diagram'
            ? 'VISUAL DIAGRAM: Draw a clean ASCII/text diagram plus short labels explaining the mechanism.'
            : 'HINT FIRST: Give 2 progressive hints before revealing the full step-by-step solution so the learner thinks actively.';

    const systemInstruction = [
      `You are the Study Sphere Adaptive AI Teacher inside the Personal Learning Intelligence hub.`,
      `Respond in ${language}.`,
      modeGuide,
      'Be encouraging, precise, and never judge a learner harshly from one mistake or test.',
    ].join('\n');

    try {
      const result = await runGemini(
        ai,
        systemInstruction,
        `Learner Context:\n${profileContext}\n\nRequest: ${question}`
      );
      res.json({ reply: result.text, modelUsed: result.modelUsed });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI Teacher.';
      res.status(502).json({ error: `AI Teacher error (${msg.slice(0, 140)})` });
    }
  });
}
