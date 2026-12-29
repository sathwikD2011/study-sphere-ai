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

export function registerExamPrepRoutes(
  app: Express,
  rateLimiter: (req: Request, res: Response, next: NextFunction) => void
): void {
  // 1. Question Paper Generator with SEPARATE Answer Key & Marking Scheme
  app.post('/api/exam-prep/generate-paper', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const board = cleanStr(req.body?.board, 60) || 'CBSE';
    const classLevel = cleanStr(req.body?.classLevel, 32) || '10';
    const subject = cleanStr(req.body?.subject, 80) || 'Science';
    const scope = cleanStr(req.body?.scope, 60) || 'Chapter-wise';
    const chapter = cleanStr(req.body?.chapter, 200) || 'Full Syllabus';
    const difficulty = cleanStr(req.body?.difficulty, 32) || 'Standard';
    const totalMarks = Number(req.body?.totalMarks) || 40;
    const language = cleanStr(req.body?.language, 40) || 'English';

    const mcqCount = Math.min(15, Math.max(0, Number(req.body?.mcqCount ?? 5)));
    const shortCount = Math.min(10, Math.max(0, Number(req.body?.shortCount ?? 4)));
    const longCount = Math.min(6, Math.max(0, Number(req.body?.longCount ?? 2)));
    const numericalCount = Math.min(6, Math.max(0, Number(req.body?.numericalCount ?? 2)));
    const competencyCount = Math.min(6, Math.max(0, Number(req.body?.competencyCount ?? 2)));

    const systemInstruction = [
      `You are an expert ${board} Class/Level ${classLevel} (${subject}) Question Paper Setter.`,
      `Language: ${language}. Use curriculum-appropriate rigor for ${board}.`,
      'Do NOT fabricate official board paper codes or claim this is an actual leaked/official future board paper.',
      'Return ONLY a valid raw JSON object matching this EXACT top-level structure (keep answerKey as a separate top-level array, NOT inside sections):',
      JSON.stringify({
        title: 'Question Paper Title',
        board,
        subject,
        scope,
        difficulty,
        totalMarks,
        durationMins: Math.max(20, Math.round(totalMarks * 1.5)),
        instructions: ['Read all questions carefully.', 'Marks are indicated against each section.'],
        sections: [
          {
            name: 'Section A — Multiple Choice',
            questions: [
              {
                number: '1',
                type: 'MCQ | Short | Long | Numerical | Competency',
                chapter: 'Chapter name',
                marks: 1,
                prompt: 'Clear question text',
                options: ['A', 'B', 'C', 'D'],
              },
            ],
          },
        ],
        answerKey: [
          {
            number: '1',
            answer: 'Accurate solution / model answer',
            markingScheme: 'Exact mark split (e.g., 1m formula + 1m substitution + 1m final unit)',
            commonMistake: 'Frequent student mistake to avoid',
          },
        ],
      }),
      `Requested counts: ${mcqCount} MCQ, ${shortCount} Short, ${longCount} Long, ${numericalCount} Numerical, ${competencyCount} Competency/Case-based. Target ~${totalMarks} marks total.`,
    ].join('\n');

    try {
      const result = await runGemini(
        ai,
        systemInstruction,
        `Generate a ${difficulty} ${scope} question paper for ${board} Class ${classLevel} ${subject} — Focus: ${chapter}.`,
        'minimal'
      );
      const rawParsed = extractJsonObject(result.text);
      const nestedPaper =
        rawParsed && rawParsed.questionPaper && typeof rawParsed.questionPaper === 'object' && !Array.isArray(rawParsed.questionPaper)
          ? (rawParsed.questionPaper as Record<string, unknown>)
          : null;
      const paper = nestedPaper
        ? {
            ...nestedPaper,
            answerKey: Array.isArray(rawParsed?.answerKey)
              ? rawParsed.answerKey
              : Array.isArray(nestedPaper.answerKey)
                ? nestedPaper.answerKey
                : [],
          }
        : rawParsed;
      if (!paper || !Array.isArray(paper.sections) || paper.sections.length === 0) {
        res.status(502).json({ error: 'AI returned an incomplete paper structure. Please retry.' });
        return;
      }
      if (!Array.isArray(paper.answerKey)) {
        paper.answerKey = [];
      }
      res.json({ paper, modelUsed: result.modelUsed });
    } catch (err) {
      handleAiError(res, err, 'Unable to generate question paper.');
    }
  });

  // 2. AI Exam Paper Analyser (Upload Paper Photo or Paste Text)
  app.post('/api/exam-prep/analyze-paper', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const paperText = cleanStr(req.body?.paperText, 7000);
    const imageBase64 = cleanStr(req.body?.imageBase64, 4_500_000);
    const mimeType = cleanStr(req.body?.mimeType, 40) || 'image/jpeg';
    const board = cleanStr(req.body?.board, 60) || 'CBSE';
    const classLevel = cleanStr(req.body?.classLevel, 32) || '10';
    const subject = cleanStr(req.body?.subject, 80) || 'Science';

    if (!paperText && !imageBase64) {
      res.status(400).json({ error: 'Upload an exam paper photo or paste the paper text to analyse.' });
      return;
    }

    const safeMime = ['image/jpeg', 'image/png', 'image/webp'].includes(mimeType) ? mimeType : 'image/jpeg';

    const systemInstruction = [
      `You analyse uploaded school/board/university exam papers for ${board} Class/Level ${classLevel} (${subject}).`,
      'HONESTY RULE: Base importance strictly on evidence from the provided paper ONLY. NEVER predict or guarantee future examination questions.',
      'Return ONLY valid JSON:',
      JSON.stringify({
        summary: 'High-level summary of the uploaded paper',
        disclaimer: 'Analysis reflects this uploaded paper only and does not guarantee future exam questions.',
        detectedQuestions: [
          { number: '1', snippet: 'Short question text', chapter: 'Likely chapter', topic: 'Topic', type: 'MCQ | Short | Long | Numerical | Competency', marks: 2 },
        ],
        topicBreakdown: [
          { chapter: 'Chapter name', questionCount: 2, estimatedWeightagePct: 20, evidenceNote: 'Observed in Q1, Q4' },
        ],
        recurringPatterns: ['Pattern observed strictly inside the uploaded paper'],
        similarPracticeQuestions: [
          { prompt: 'Original practice question inspired by the pattern', type: 'Short', marks: 3, hint: 'Key concept to apply' },
        ],
      }),
    ].join('\n');

    const inputPayload = imageBase64
      ? [
          { type: 'text', text: paperText || 'Analyse this uploaded examination paper carefully and return JSON.' },
          { type: 'image', data: imageBase64.replace(/^data:[^;]+;base64,/, ''), mime_type: safeMime },
        ]
      : `Analyse this examination paper:\n\n${paperText}`;

    try {
      const result = await runGemini(ai, systemInstruction, inputPayload, 'low');
      const parsed = extractJsonObject(result.text);
      if (!parsed) {
        res.status(502).json({ error: 'Could not parse paper analysis. Please try a clearer image or pasted text.' });
        return;
      }
      res.json({ analysis: parsed, modelUsed: result.modelUsed });
    } catch (err) {
      handleAiError(res, err, 'Unable to analyse examination paper.');
    }
  });

  // 3. Standalone Handwritten Answer Evaluator + Re-Evaluation
  app.post('/api/exam-prep/evaluate-handwritten', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const question = cleanStr(req.body?.question, 1000);
    const markingScheme = cleanStr(req.body?.markingScheme, 1200);
    const maxMarks = Math.min(20, Math.max(1, Number(req.body?.maxMarks || 5)));
    const answerText = cleanStr(req.body?.answerText, 3000);
    const imageBase64 = cleanStr(req.body?.imageBase64, 4_500_000);
    const mimeType = cleanStr(req.body?.mimeType, 40) || 'image/jpeg';
    const reevalNote = cleanStr(req.body?.reevalNote, 600);
    const board = cleanStr(req.body?.board, 60) || 'CBSE';
    const classLevel = cleanStr(req.body?.classLevel, 32) || '10';

    if (!answerText && !imageBase64) {
      res.status(400).json({ error: 'Upload a handwritten answer photo or type your answer.' });
      return;
    }

    const safeMime = ['image/jpeg', 'image/png', 'image/webp'].includes(mimeType) ? mimeType : 'image/jpeg';

    const systemInstruction = [
      `You are a fair, transparent provisional examiner evaluating a student answer for ${board} Class/Level ${classLevel} (max ${maxMarks} marks).`,
      reevalNote
        ? `RE-EVALUATION REQUEST: Carefully reconsider the previous evaluation in light of the student's note: "${reevalNote}". Award partial credit where justified.`
        : '',
      'OCR HONESTY RULE: If any handwritten words or equations are unclear, explicitly flag them in unclearParts — NEVER invent unreadable text.',
      'DISCLAIMER: Always remind that AI marks are provisional educational feedback, NOT official board evaluation.',
      'Return ONLY valid JSON:',
      JSON.stringify({
        recognizedText: 'Best-effort OCR / typed answer read',
        unclearParts: 'Any blurry/unclear parts or None',
        suggestedMarks: 0,
        maxMarks,
        rubricBreakdown: [{ criterion: 'Concept / Step', awarded: 1, outOf: 2, comment: 'Why' }],
        missingPoints: ['Key point omitted'],
        mistakesFound: ['Error or misconception'],
        improvementTips: ['How to score higher'],
        modelAnswer: 'Concise well-structured model answer',
        provisionalNote: 'Provisional AI evaluation for practice only — not an official board mark.',
      }),
    ]
      .filter(Boolean)
      .join('\n');

    const textPrompt = [
      question ? `Question: ${question}` : 'Question: Infer question if clearly written in the image, otherwise evaluate overall clarity.',
      markingScheme ? `Marking Scheme / Rubric:\n${markingScheme}` : '',
      answerText ? `Student Typed/Supplemented Answer:\n${answerText}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const inputPayload = imageBase64
      ? [
          { type: 'text', text: textPrompt },
          { type: 'image', data: imageBase64.replace(/^data:[^;]+;base64,/, ''), mime_type: safeMime },
        ]
      : textPrompt;

    try {
      const result = await runGemini(ai, systemInstruction, inputPayload, 'low');
      const parsed = extractJsonObject(result.text);
      if (!parsed) {
        res.status(502).json({ error: 'Could not parse evaluation result. Please retry.' });
        return;
      }
      res.json({ evaluation: parsed, modelUsed: result.modelUsed });
    } catch (err) {
      handleAiError(res, err, 'Unable to evaluate handwritten answer.');
    }
  });
}
