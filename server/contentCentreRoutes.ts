import type { Express, Request, Response, NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';

const FAST_MODEL = 'gemini-3.5-flash-lite';
const DEEP_MODEL = 'gemini-4-hydrogen';

export const CONTENT_FORMATS = [
  'complete_chapter_notes',
  'short_notes',
  'detailed_notes',
  'question_bank',
  'mcqs',
  'very_short_answers',
  'short_answers',
  'long_answers',
  'important_questions',
  'revision_sheet',
  'flashcards',
  'mind_map',
  'formula_sheet',
  'model_paper',
  'mock_examination',
  'practice_worksheet',
  'presentation',
  'comic_script',
  'video_script',
] as const;

export type ContentFormatId = (typeof CONTENT_FORMATS)[number];

const FORMAT_INSTRUCTIONS: Record<ContentFormatId, { label: string; promptGuide: string }> = {
  complete_chapter_notes: {
    label: 'Complete Chapter Notes',
    promptGuide:
      'Produce structured complete chapter notes with: Overview, Key Concepts (simple explanation + real-life example), Important Definitions, Core Formulas/Rules (with units), Step-by-Step Worked Examples, Common Mistakes, and Quick Recap.',
  },
  short_notes: {
    label: 'Short Notes',
    promptGuide:
      'Produce crisp bullet-point short notes ideal for fast revision (3–5 minute read). Group by subtopic with bold key terms and short takeaways.',
  },
  detailed_notes: {
    label: 'Detailed Notes',
    promptGuide:
      'Produce in-depth, textbook-grade notes covering foundations, derivations/reasoning, real-life applications, edge cases, comparisons in a table, and practice checkpoints.',
  },
  question_bank: {
    label: 'Question Bank',
    promptGuide:
      'Generate a balanced Question Bank grouped into: 1-mark Objective/MCQ, 2-mark Very Short, 3-mark Short, and 5-mark Long Answer questions with concise Answer Keys and Marking Points.',
  },
  mcqs: {
    label: 'MCQs',
    promptGuide:
      'Generate 12 curriculum-aligned MCQs with 4 distinct options (A–D), clearly separated Answer Key with 1-sentence justification for every question, verifying all calculations.',
  },
  very_short_answers: {
    label: 'Very Short Answers',
    promptGuide:
      'Generate 12 Very Short Answer (1–2 mark) questions with crisp 1–2 sentence model answers highlighting exact keywords.',
  },
  short_answers: {
    label: 'Short Answers',
    promptGuide:
      'Generate 8 Short Answer (3-mark) questions with structured 3-point model answers and marking breakdown.',
  },
  long_answers: {
    label: 'Long Answers',
    promptGuide:
      'Generate 5 Long Answer (5-mark) exam questions with full step-by-step model answers, key terms, diagram prompts (text description), and marking rubric.',
  },
  important_questions: {
    label: 'Important Questions',
    promptGuide:
      'Generate high-yield exam-style important questions based on core syllabus concepts (without inventing fake board leak claims or fabricated past-paper years), each with brief solution hints.',
  },
  revision_sheet: {
    label: 'Revision Sheet',
    promptGuide:
      'Produce a compact 1-page Revision Sheet containing Must-Know Facts, Top Formulas/Dates/Laws, Quick Comparison Table, Common Exam Traps, and 5 Rapid Self-Check Questions.',
  },
  flashcards: {
    label: 'Flashcards',
    promptGuide:
      'Generate 15 Question/Answer flashcards formatted cleanly as "### Card N\n**Q:** ...\n**A:** ...\n**Hint:** ..." ready for active recall.',
  },
  mind_map: {
    label: 'Mind Map',
    promptGuide:
      'Generate a clear hierarchical Markdown Mind Map outline showing the Central Topic, 4–6 Main Branches, Sub-branches, Key Links, and Real-Life Examples.',
  },
  formula_sheet: {
    label: 'Formula Sheet',
    promptGuide:
      'Generate a clean Formula & Rule Sheet with: Formula, Meaning of every variable, SI/Standard Units, When to Use, and 1 quick double-checked numerical example per major formula.',
  },
  model_paper: {
    label: 'Model Paper',
    promptGuide:
      'Generate a realistic Board-Style Model Question Paper with Sections A–D, explicit marks per question, verified total marks matching the sum of all sections exactly, general instructions, and a concise Marking Scheme at the end.',
  },
  mock_examination: {
    label: 'Mock Examination',
    promptGuide:
      'Generate a timed Mock Examination Paper (with suggested duration, balanced difficulty mix, exact verified total marks matching section totals) plus an Answer Key & Step-Marking Rubric.',
  },
  practice_worksheet: {
    label: 'Practice Worksheet',
    promptGuide:
      'Generate a student-friendly Practice Worksheet with Warm-Up Fill-in-the-Blanks, Concept Matching, Numerical/Reasoning Practice, Challenge Question, and detachable Answer Key.',
  },
  presentation: {
    label: 'Educational Presentation',
    promptGuide:
      'Generate an 8–10 Slide Educational Presentation outline. For each slide include: Slide Title, 3–4 Crisp Bullet Points, Suggested Visual/Diagram description, and concise Speaker Notes.',
  },
  comic_script: {
    label: 'Educational Comic',
    promptGuide:
      'Generate a 6–8 Panel Educational Comic Script teaching the concept through relatable student characters. Include Visual Scene, Character Dialogue, Concept Box, and Recap Punchline while keeping every fact accurate.',
  },
  video_script: {
    label: 'Educational Video Script',
    promptGuide:
      'Generate a 3–5 minute Educational Explainer Video Script with Hook, Visual Cue / B-roll descriptions, Natural Narration, Real-Life Analogy, Worked Example, and Recap Quiz Question.',
  },
};

function cleanStr(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey === 'YOUR_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 40_000,
      retryOptions: { attempts: 1 },
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

export function registerContentCentreRoutes(
  app: Express,
  aiRateLimiter: (req: Request, res: Response, next: NextFunction) => void
): void {
  app.get('/api/ai/content-studio/formats', (_req: Request, res: Response) => {
    res.json({
      formats: CONTENT_FORMATS.map((id) => ({
        id,
        label: FORMAT_INSTRUCTIONS[id].label,
      })),
    });
  });

  app.post('/api/ai/content-studio', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to generate AI study content.',
      });
      return;
    }

    const rawFormat = cleanStr(req.body?.format, 48) as ContentFormatId;
    if (!CONTENT_FORMATS.includes(rawFormat)) {
      res.status(400).json({ error: 'Please select a valid content generation format.' });
      return;
    }

    const board = cleanStr(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanStr(req.body?.classLevel, 16) || '10';
    const subject = cleanStr(req.body?.subject, 80) || 'General Studies';
    const chapter = cleanStr(req.body?.chapter, 140);
    const topic = cleanStr(req.body?.topic, 400);
    const language = cleanStr(req.body?.language, 40) || 'English';
    const difficulty = ['beginner', 'standard', 'advanced'].includes(cleanStr(req.body?.difficulty, 24))
      ? cleanStr(req.body?.difficulty, 24)
      : 'standard';
    const simpleEnglish = Boolean(req.body?.simpleEnglish);
    const customInstructions = cleanStr(req.body?.customInstructions, 600);

    if (!chapter && !topic) {
      res.status(400).json({ error: 'Please enter a chapter or topic to generate content.' });
      return;
    }

    const fmt = FORMAT_INSTRUCTIONS[rawFormat];
    const systemInstruction = [
      `You are the Study Sphere AI Content Generation Centre creating verified, syllabus-aligned educational material for Class ${classLevel} (${board} board) students.`,
      `Output language: ${language}. Keep standard scientific symbols, formulas, and equations clear.`,
      simpleEnglish
        ? `SIMPLE ENGLISH MODE: Explain difficult textbook phrasing in short, friendly, everyday sentences while preserving exact core definitions.`
        : '',
      `DIFFICULTY LEVEL: ${difficulty.toUpperCase()} (${
        difficulty === 'beginner'
          ? 'assume zero prior mastery, focus on intuition and easy examples'
          : difficulty === 'advanced'
            ? 'include deeper reasoning, analytical links, and challenging application questions'
            : 'aligned squarely with standard board examination expectations'
      }).`,
      `STRICT AI QUALITY CONTROL RULES:`,
      `1. Stay strictly relevant to ${board} Class ${classLevel} ${subject}.`,
      `2. Double-check every mathematical calculation, unit conversion, formula, chemical equation balance, and scientific claim before finalizing.`,
      `3. For papers/worksheets/question banks, ensure every question mark total adds up EXACTLY to the stated Total Marks.`,
      `4. NEVER fabricate textbook page numbers, chapter numbers you are unsure about, fake paper years, or fake URLs/citations.`,
      `5. If a specific board detail is uncertain or varies by state/edition, explicitly state: "Note: Confirm exact wording/edition with your prescribed textbook."`,
      `6. Avoid duplicate questions or filler text. Keep formatting crisp in clean Markdown (headings, bullets, numbered steps, tables).`,
      `7. Keep math readable (clean $...$ or plain symbols); avoid broken nested LaTeX macros.`,
      `8. End with a short "Quality Check Summary" (2–3 bullets verifying syllabus scope, calculation/marking check, and any uncertainty notes).`,
    ]
      .filter(Boolean)
      .join('\n');

    const userPrompt = [
      `Format: ${fmt.label}`,
      `Board: ${board} | Class: ${classLevel} | Subject: ${subject}`,
      chapter ? `Chapter: ${chapter}` : '',
      topic ? `Topic / Focus: ${topic}` : '',
      customInstructions ? `Student Preferences: ${customInstructions}` : '',
      `Instructions: ${fmt.promptGuide}`,
    ]
      .filter(Boolean)
      .join('\n');

    const models = [FAST_MODEL, DEEP_MODEL];
    let lastErr: unknown = null;

    for (const model of models) {
      try {
        const interaction = await ai.interactions.create({
          model,
          input: userPrompt,
          system_instruction: systemInstruction,
          generation_config: { thinking_level: model === FAST_MODEL ? 'minimal' : 'low' },
          store: false,
        });
        const content = (interaction.output_text || '').trim();
        if (!content) {
          throw new Error('Model returned empty content.');
        }
        res.json({
          title: `${fmt.label}: ${chapter || topic}`.slice(0, 140),
          format: rawFormat,
          formatLabel: fmt.label,
          subject,
          chapter: chapter || topic.slice(0, 100),
          board,
          classLevel,
          language,
          difficulty,
          modelUsed: model,
          content,
        });
        return;
      } catch (err) {
        lastErr = err;
      }
    }

    const msg = lastErr instanceof Error ? lastErr.message : 'Unable to generate study content right now.';
    const status = /RESOURCE_EXHAUSTED|\b429\b/i.test(msg)
      ? 429
      : /API_KEY_INVALID|PERMISSION_DENIED|\b403\b/i.test(msg)
        ? 403
        : 502;
    res.status(status).json({
      error: status === 429
        ? 'AI rate/quota limit reached. Please try again shortly or check your API plan in Settings > Secrets.'
        : status === 403
          ? 'Gemini API key permission issue. Please check Settings > Secrets.'
          : `Unable to generate study content right now. (${msg.slice(0, 160)})`,
    });
  });
}
