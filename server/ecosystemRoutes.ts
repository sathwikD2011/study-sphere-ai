import type { Express, Request, Response, NextFunction } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { GenerateContentParameters, GenerateContentResponse } from '@google/genai';
import type { AiEngineId } from '../server.ts';

export interface EcosystemRouteDeps {
  getGeminiClient: (timeoutMs?: number) => GoogleGenAI | null;
  getTtsClient: () => GoogleGenAI | null;
  generateContentResilient: (
    ai: GoogleGenAI,
    params: GenerateContentParameters,
    allowFallback?: boolean,
    thinkingLevel?: ThinkingLevel,
    aiEngine?: AiEngineId,
    timeoutOverrideMs?: { primary: number; fallback: number }
  ) => Promise<GenerateContentResponse>;
  extractJsonObject: (raw: string | undefined) => Record<string, unknown>;
  handleGeminiError: (err: unknown, res: Response, fallbackMessage: string) => void;
  aiRateLimiter: (req: Request, res: Response, next: NextFunction) => void;
  cleanText: (val: unknown, maxLen?: number) => string;
  resolveAiEngine: (raw: unknown) => AiEngineId;
}

export function registerEcosystemRoutes(app: Express, deps: EcosystemRouteDeps): void {
  const {
    getGeminiClient,
    getTtsClient,
    generateContentResilient,
    extractJsonObject,
    handleGeminiError,
    aiRateLimiter,
    cleanText,
    resolveAiEngine,
  } = deps;

  // 1. Live Platform Service Readiness & Safeguard Diagnostics (Real server telemetry only)
  app.get('/api/ecosystem/platform-status', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(getGeminiClient()),
      ttsConfigured: Boolean(getTtsClient()),
      uptimeSec: Math.round(process.uptime()),
      models: [
        'gemini-3.5-flash-lite',
        'gemini-4-hydrogen',
        'gemini-3.8-flash-lite-tts',
        'gemini-3.8-flash-tts',
      ],
      safeguards: [
        'API keys isolated strictly on backend server',
        'SSRF-safe domain & private-IP guard on external URL imports',
        'Owner-scoped and school-RBAC Firestore security rules enforced',
        '100% free core learning ecosystem with parent/teacher consent gates',
      ],
    });
  });

  // 2. AI Smart Whiteboard Analyzer (Multimodal canvas PNG handwriting/diagram check)
  app.post('/api/ecosystem/whiteboard-analyze', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient(30_000);
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured in Settings > Secrets.',
      });
      return;
    }

    const rawDataUrl = typeof req.body?.imageDataUrl === 'string' ? req.body.imageDataUrl.trim() : '';
    const match = rawDataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({ error: 'Please draw or sketch on the whiteboard before requesting AI feedback.' });
      return;
    }
    const mimeType = match[1];
    const base64Data = match[2];
    if (base64Data.length > 3_500_000) {
      res.status(400).json({ error: 'Whiteboard snapshot exceeds the 2.5MB analysis limit.' });
      return;
    }

    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const subject = cleanText(req.body?.subject, 64) || 'Mathematics';
    const language = cleanText(req.body?.language, 32) || 'English';
    const studentGoal =
      cleanText(req.body?.prompt, 600) ||
      'Check my whiteboard equation steps, geometry sketch, or diagram labels carefully.';
    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    const promptText = [
      `You are Study Sphere's AI Smart Whiteboard Tutor for Class ${classLevel} (${board} board), Subject: ${subject}.`,
      `Respond in ${language}.`,
      `Student Note/Question about their whiteboard: ${studentGoal}`,
      `Carefully inspect the whiteboard drawing/handwriting:`,
      `- Read all handwritten equations, numbers, symbols, shapes, rays, circuits, or biological labels.`,
      `- If the drawing is blank or unreadable, honestly set verdict="needs_fix" and explain what to draw more clearly.`,
      `- Never invent details not present on the canvas. Give constructive, step-by-step hints before the final correction.`,
      `- Avoid formal logic symbols (∀, ∃, ∧, ∨) or broken nested LaTeX macros; keep math simple inside $...$.`,
    ].join('\n');

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: 'gemini-3.5-flash-lite',
          contents: {
            parts: [
              { inlineData: { mimeType, data: base64Data } },
              { text: promptText },
            ],
          },
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                detectedWork: { type: Type.STRING },
                verdict: { type: Type.STRING },
                summary: { type: Type.STRING },
                stepFeedback: { type: Type.ARRAY, items: { type: Type.STRING } },
                hints: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctedSolution: { type: Type.STRING },
              },
              required: ['detectedWork', 'verdict', 'summary', 'stepFeedback', 'hints', 'correctedSolution'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        { primary: 18_000, fallback: 22_000 }
      );
      const parsed = extractJsonObject(response.text);
      res.json({
        detectedWork: String(parsed.detectedWork || 'Whiteboard sketch reviewed'),
        verdict: ['correct', 'partial', 'needs_fix', 'diagram_review'].includes(String(parsed.verdict))
          ? String(parsed.verdict)
          : 'diagram_review',
        summary: String(parsed.summary || ''),
        stepFeedback: Array.isArray(parsed.stepFeedback) ? parsed.stepFeedback.map(String).slice(0, 8) : [],
        hints: Array.isArray(parsed.hints) ? parsed.hints.map(String).slice(0, 5) : [],
        correctedSolution: String(parsed.correctedSolution || ''),
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to analyze whiteboard sketch right now.');
    }
  });

  // 3. Concept Storytelling & Memory Studio
  app.post('/api/ecosystem/concept-story', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapter = cleanText(req.body?.chapter, 160);
    const topic = cleanText(req.body?.topic, 200);
    const language = cleanText(req.body?.language, 32) || 'English';
    const storyTone = cleanText(req.body?.storyTone, 32) || 'everyday';
    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    if (!chapter) {
      res.status(400).json({ error: 'Please choose a chapter to create a concept story.' });
      return;
    }

    const prompt = [
      `Create a scientifically accurate, age-appropriate educational story & memory lesson for Class ${classLevel} (${board}), Subject: ${subject}.`,
      `Chapter: "${chapter}". ${topic ? `Focus Topic: "${topic}".` : ''}`,
      `Language: ${language}. Tone: ${storyTone} (everyday life / mystery detective / adventure / friendly dialogue).`,
      `STRICT INTEGRITY: Keep every scientific law, historical date, or math formula 100% true to the school syllabus—never sacrifice factual accuracy for fiction.`,
    ].join('\n');

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: 'gemini-3.5-flash-lite',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                hook: { type: Type.STRING },
                storyBody: { type: Type.STRING },
                syllabiFactsLocked: { type: Type.ARRAY, items: { type: Type.STRING } },
                mnemonic: { type: Type.STRING },
                storyboardBeats: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      beatNumber: { type: Type.INTEGER },
                      sceneTitle: { type: Type.STRING },
                      visualCue: { type: Type.STRING },
                      conceptTakeaway: { type: Type.STRING },
                    },
                    required: ['beatNumber', 'sceneTitle', 'visualCue', 'conceptTakeaway'],
                  },
                },
                quickRecapQuestion: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    answer: { type: Type.STRING },
                  },
                  required: ['question', 'answer'],
                },
              },
              required: ['title', 'hook', 'storyBody', 'syllabiFactsLocked', 'mnemonic', 'storyboardBeats', 'quickRecapQuestion'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine
      );
      res.json(extractJsonObject(response.text));
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate concept story right now.');
    }
  });

  // 4. AI Career & Skill Navigator (Honest pathway exploration, no guarantees)
  app.post('/api/ecosystem/career-navigator', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const language = cleanText(req.body?.language, 32) || 'English';
    const subjects = Array.isArray(req.body?.subjects)
      ? req.body.subjects.map((s: unknown) => cleanText(s, 48)).filter(Boolean).slice(0, 10)
      : [];
    const interests = Array.isArray(req.body?.interests)
      ? req.body.interests.map((i: unknown) => cleanText(i, 48)).filter(Boolean).slice(0, 8)
      : [];
    const strengths = cleanText(req.body?.strengths, 400);
    const dreamGoal = cleanText(req.body?.dreamGoal, 240);
    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    if (interests.length === 0 && !strengths && !dreamGoal) {
      res.status(400).json({ error: 'Select at least one interest or enter a strength/goal to explore career pathways.' });
      return;
    }

    const prompt = [
      `You are Study Sphere's Career Guidance Advisor helping a Class ${classLevel} (${board}) student in India & globally.`,
      `Respond in ${language}.`,
      `Current Subjects: ${subjects.join(', ') || 'General'}.`,
      `Student Interests: ${interests.join(', ') || 'Not specified'}.`,
      `Self-reported Strengths: ${strengths || 'Exploring'}.`,
      `Dream / Curiosity: ${dreamGoal || 'Open to STEM, Commerce, Humanities, Design, or Skilled Trades'}.`,
      `Provide 3 realistic, diverse career pathways (include modern fields like AI/Robotics/Clean Energy/Healthcare/Design/Finance/Civil/Skilled Vocations as appropriate for their profile).`,
      `For each pathway, highlight Class 11-12 stream fit, entrance exams or portfolio paths, honest skill gaps to work on, and a concrete school-level mini project.`,
      `Keep advice realistic—NEVER promise guaranteed admission or salaries, and remind students to verify exam dates/eligibility with official boards, teachers, and parents.`,
    ].join('\n');

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: 'gemini-3.5-flash-lite',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                overview: { type: Type.STRING },
                pathways: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      streamFit: { type: Type.STRING },
                      whyItFitsYou: { type: Type.STRING },
                      keySubjectsNeeded: { type: Type.ARRAY, items: { type: Type.STRING } },
                      entranceExamsOrPaths: { type: Type.ARRAY, items: { type: Type.STRING } },
                      skillGapsToBuild: { type: Type.ARRAY, items: { type: Type.STRING } },
                      miniProjectForSchool: { type: Type.STRING },
                      timeline12Months: { type: Type.STRING },
                    },
                    required: [
                      'title',
                      'streamFit',
                      'whyItFitsYou',
                      'keySubjectsNeeded',
                      'entranceExamsOrPaths',
                      'skillGapsToBuild',
                      'miniProjectForSchool',
                      'timeline12Months',
                    ],
                  },
                },
                next7DaysAction: { type: Type.ARRAY, items: { type: Type.STRING } },
                honestyDisclaimer: { type: Type.STRING },
              },
              required: ['overview', 'pathways', 'next7DaysAction', 'honestyDisclaimer'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine
      );
      res.json(extractJsonObject(response.text));
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate career roadmap right now.');
    }
  });

  // 5. Mistake Targeted Repair Drill (Part 14: Root-cause fix + parallel mini check)
  app.post('/api/ecosystem/mistake-repair', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const language = cleanText(req.body?.language, 32) || 'English';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapter = cleanText(req.body?.chapter, 160) || 'Core Concept';
    const errorCategory = cleanText(req.body?.errorCategory, 32) || 'conceptual';
    const questionPrompt = cleanText(req.body?.questionPrompt, 1200);
    const studentAnswer = cleanText(req.body?.studentAnswer, 800);
    const correctAnswer = cleanText(req.body?.correctAnswer, 800);
    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    if (!questionPrompt || !correctAnswer) {
      res.status(400).json({ error: 'Question prompt and expected answer are required for targeted repair.' });
      return;
    }

    const prompt = [
      `Diagnose and repair a specific student mistake for Class ${classLevel} (${board}), Subject: ${subject}, Chapter: ${chapter}.`,
      `Respond in ${language}. Error Category: ${errorCategory}.`,
      `Original Question: ${questionPrompt}`,
      `Student Answer: ${studentAnswer || '(Skipped)'}`,
      `Expected Correct Answer: ${correctAnswer}`,
      `Provide:`,
      `1. Exact diagnosis of why the mistake happened.`,
      `2. The core textbook rule/formula to remember.`,
      `3. One short parallel worked example with different numbers/context.`,
      `4. One fresh 4-option MCQ check question to verify mastery.`,
    ].join('\n');

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: 'gemini-3.5-flash-lite',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                whyMistakeHappened: { type: Type.STRING },
                rootRule: { type: Type.STRING },
                workedParallelExample: { type: Type.STRING },
                repairCheckQuestion: {
                  type: Type.OBJECT,
                  properties: {
                    prompt: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctAnswer: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ['prompt', 'options', 'correctAnswer', 'explanation'],
                },
              },
              required: ['whyMistakeHappened', 'rootRule', 'workedParallelExample', 'repairCheckQuestion'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine
      );
      res.json(extractJsonObject(response.text));
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate targeted mistake repair right now.');
    }
  });
}
