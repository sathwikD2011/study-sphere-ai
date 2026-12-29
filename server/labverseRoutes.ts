import type { Express, Request, Response, NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';

const MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'] as const;

const SIMULATOR_IDS = [
  'ohms_law',
  'circuits_series_parallel',
  'optics_lens_mirror',
  'refraction_snell',
  'pendulum_gravity',
  'wave_sound',
  'magnet_field',
  'ph_indicators',
  'chem_mixing',
  'chem_separation',
  'chem_reactivity',
  'equation_balancer',
  'periodic_table',
  'human_body',
  'cell_explorer',
  'microscope_lab',
  'photosynthesis',
  'genetics_punnett',
  'ecosystem_web',
  'geometry_3d',
  'graph_plotter',
  'trig_unit_circle',
  'probability_sim',
  'coord_geometry',
  'logic_gates',
  'binary_lab',
  'sorting_algo',
  'hardware_explorer',
  'code_network_cyber',
] as const;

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

function cleanStr(raw: unknown, maxLen = 400): string {
  return typeof raw === 'string' ? raw.trim().slice(0, maxLen) : '';
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(candidate.slice(start, end + 1));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

async function runGeminiText(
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
        ? 'AI quota or rate limit reached. Please retry in a moment.'
        : status === 403
          ? 'Gemini API key permission error. Check your server configuration.'
          : `${fallback} (${msg.slice(0, 140)})`,
  });
}

const SAFETY_GUARD = [
  'LAB SAFETY RULE: Never instruct students to perform hazardous chemical, high-voltage electrical, open-flame, sharp-blade, or biological pathogen procedures at home.',
  'Always frame risky reactions or experiments as safe simulated virtual procedures performed with protective equipment in school supervision.',
  'Clearly distinguish simulated educational results from real-world physical lab measurements.',
].join(' ');

export function registerLabverseRoutes(
  app: Express,
  rateLimiter: (req: Request, res: Response, next: NextFunction) => void
): void {
  // 1. AI Lab Assistant & Activity Teacher (Beginner / Standard / Advanced + Hint/Explain/Diagnose/Summary)
  app.post('/api/labverse/assistant', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const question = cleanStr(req.body?.question, 1200);
    const experimentTitle = cleanStr(req.body?.experimentTitle, 160);
    const labDomain = cleanStr(req.body?.labDomain, 40) || 'Science';
    const board = cleanStr(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanStr(req.body?.classLevel, 16) || '10';
    const language = cleanStr(req.body?.language, 40) || 'English';
    const level = ['beginner', 'standard', 'advanced'].includes(cleanStr(req.body?.level, 20))
      ? cleanStr(req.body?.level, 20)
      : 'standard';
    const mode = ['explain', 'hint', 'diagnose', 'summary', 'why_material'].includes(
      cleanStr(req.body?.mode, 24)
    )
      ? cleanStr(req.body?.mode, 24)
      : 'explain';
    const observationContext = cleanStr(req.body?.observationContext, 800);
    const chapter = cleanStr(req.body?.chapter, 140);

    if (!question && mode !== 'summary') {
      res.status(400).json({ error: 'Please ask a question about the experiment.' });
      return;
    }

    const levelGuide =
      level === 'beginner'
        ? 'BEGINNER LEVEL: Use very simple everyday language, short sentences, analogies, and zero intimidating jargon.'
        : level === 'advanced'
          ? 'ADVANCED LEVEL: Include deeper scientific reasoning, equations/derivations, limiting cases, and real-world engineering/research connections.'
          : 'STANDARD LEVEL: Match official school textbook rigor and board practical examination expectations.';

    const modeGuide =
      mode === 'hint'
        ? 'HINT MODE: Give 2–3 guiding clues that help the student figure out the answer on their own. Do NOT reveal the final numeric answer or conclusion directly.'
        : mode === 'diagnose'
          ? 'MISTAKE DIAGNOSIS MODE: Identify likely experimental/procedural/calculation errors, explain why the unexpected observation occurred, and give corrective steps safely.'
          : mode === 'summary'
            ? 'SUMMARY MODE: Generate a crisp structured Experiment Summary covering Objective, Scientific Principle, Key Observation, Result, Real-Life Link, and 3 Viva Takeaways.'
            : mode === 'why_material'
              ? 'MATERIALS EXPLANATION MODE: Explain why each key apparatus/material is selected and what would happen if it were omitted or swapped.'
              : 'STEP-BY-STEP TEACHER MODE: Explain what the student is doing, why the step matters, what happens scientifically, what to observe, and what changes if a variable is altered.';

    const systemInstruction = [
      `You are the LABVERSE AI Lab Assistant & Activity Teacher inside Study Sphere for ${board} Class ${classLevel} (${labDomain}).`,
      `Respond in ${language}. Keep scientific symbols, SI units, and formulas accurate.`,
      levelGuide,
      modeGuide,
      SAFETY_GUARD,
      'Never fabricate textbook page numbers or claim an unverified result is a real lab measurement. Keep formatting clean in Markdown.',
    ].join('\n');

    const userPrompt = [
      experimentTitle ? `Experiment / Activity: ${experimentTitle}` : '',
      chapter ? `Chapter: ${chapter}` : '',
      observationContext ? `Current Simulation State / Student Observations: ${observationContext}` : '',
      question ? `Student Request: ${question}` : 'Generate a concise experiment summary and viva tips.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const result = await runGeminiText(ai, systemInstruction, userPrompt, 'minimal');
      res.json({
        reply: result.text,
        level,
        mode,
        modelUsed: result.modelUsed,
      });
    } catch (err) {
      handleAiError(res, err, 'Unable to reach AI Lab Assistant.');
    }
  });

  // 2. AI Experiment Generator (Natural Language -> Interactive Activity + Simulator Link)
  app.post('/api/labverse/generate-experiment', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const prompt = cleanStr(req.body?.prompt, 500);
    const board = cleanStr(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanStr(req.body?.classLevel, 16) || '10';
    const subject = cleanStr(req.body?.subject, 60) || 'Science';
    const language = cleanStr(req.body?.language, 40) || 'English';

    if (!prompt) {
      res.status(400).json({ error: 'Describe the experiment or concept you want to explore.' });
      return;
    }

    const systemInstruction = [
      `You are the LABVERSE Experiment Designer for ${board} Class ${classLevel} (${subject}).`,
      `Language: ${language}.`,
      SAFETY_GUARD,
      `Pick the closest matching interactive simulatorId from EXACTLY this list: ${SIMULATOR_IDS.join(', ')}.`,
      'Return ONLY valid JSON matching this schema (no markdown commentary outside JSON):',
      JSON.stringify({
        title: 'Experiment title',
        lab: 'physics | chemistry | biology | math | computer',
        simulatorId: 'one of SIMULATOR_IDS',
        chapter: 'Relevant chapter name',
        topic: 'Core topic',
        textbookRef: 'AI-Generated Enrichment (Verify exact activity number in prescribed textbook)',
        activityType: 'Practical Experiment',
        purpose: 'Why this activity is done',
        learningObjective: 'What student will learn',
        scientificConcept: 'Core scientific principle',
        materials: [{ name: 'Apparatus', purpose: 'Why it is required' }],
        procedure: [{ step: 'Action to perform', explanation: 'What happens scientifically' }],
        expectedObservations: ['Observation 1', 'Observation 2'],
        observationColumns: ['Trial', 'Variable Changed', 'Measured Reading', 'Observation'],
        formula: 'Relevant equation or N/A',
        result: 'Expected result statement',
        conclusion: 'Scientific conclusion',
        realLifeApplications: ['App 1', 'App 2'],
        examPoints: ['Point 1', 'Point 2'],
        safetyNotes: ['Safety rule 1', 'Safety rule 2'],
        vivaQuestions: [{ q: 'Question?', a: 'Concise accurate answer' }],
        faqs: [{ q: 'FAQ?', a: 'Clear answer' }],
        explanationLevels: {
          beginner: 'Simple everyday explanation',
          standard: 'Textbook-level explanation',
          advanced: 'Deeper reasoning & extensions',
        },
        mode: 'interactive_simulation',
      }),
    ].join('\n');

    try {
      const result = await runGeminiText(
        ai,
        systemInstruction,
        `Create an interactive virtual lab experiment for: ${prompt}`,
        'low'
      );
      const parsed = extractJsonObject(result.text);
      if (!parsed || !parsed.title) {
        res.status(502).json({ error: 'AI returned an incomplete experiment structure. Please retry.' });
        return;
      }
      const simRaw = String(parsed.simulatorId || '');
      const validSim = (SIMULATOR_IDS as readonly string[]).includes(simRaw)
        ? simRaw
        : parsed.lab === 'chemistry'
          ? 'chem_mixing'
          : parsed.lab === 'biology'
            ? 'cell_explorer'
            : parsed.lab === 'math'
              ? 'geometry_3d'
              : parsed.lab === 'computer'
                ? 'logic_gates'
                : 'ohms_law';

      res.json({
        experiment: {
          ...parsed,
          id: `ai_exp_${Date.now()}`,
          simulatorId: validSim,
          sourceType: 'ai_generated',
          isAiGenerated: true,
        },
        modelUsed: result.modelUsed,
      });
    } catch (err) {
      handleAiError(res, err, 'Unable to generate custom experiment.');
    }
  });

  // 3. Activity-Based Assessment Generator & Practical Exam Evaluator
  app.post('/api/labverse/assessment', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const action = cleanStr(req.body?.action, 24) || 'generate';
    const experimentTitle = cleanStr(req.body?.experimentTitle, 160);
    const board = cleanStr(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanStr(req.body?.classLevel, 16) || '10';
    const labDomain = cleanStr(req.body?.labDomain, 40) || 'Science';
    const language = cleanStr(req.body?.language, 40) || 'English';

    if (action === 'evaluate') {
      const question = cleanStr(req.body?.question, 500);
      const studentAnswer = cleanStr(req.body?.studentAnswer, 1200);
      const expectedAnswer = cleanStr(req.body?.expectedAnswer, 600);
      if (!question || !studentAnswer) {
        res.status(400).json({ error: 'Question and student answer are required.' });
        return;
      }
      const systemInstruction = [
        `You are a fair, encouraging school practical examiner for ${board} Class ${classLevel} (${labDomain}).`,
        `Respond in ${language}. Return ONLY valid JSON:`,
        '{"score": 0-10, "verdict": "Correct | Partially Correct | Needs Review", "feedback": "Specific explanation", "mistakeNote": "What to fix", "idealAnswer": "Concise ideal viva answer"}',
      ].join('\n');
      try {
        const resAi = await runGeminiText(
          ai,
          systemInstruction,
          `Experiment: ${experimentTitle}\nQuestion: ${question}\nReference Answer: ${expectedAnswer}\nStudent Answer: ${studentAnswer}`,
          'minimal'
        );
        const parsed = extractJsonObject(resAi.text);
        if (!parsed) {
          res.json({
            evaluation: {
              score: 5,
              verdict: 'Needs Review',
              feedback: resAi.text.slice(0, 600),
              mistakeNote: '',
              idealAnswer: expectedAnswer,
            },
          });
          return;
        }
        res.json({ evaluation: parsed, modelUsed: resAi.modelUsed });
      } catch (err) {
        handleAiError(res, err, 'Unable to evaluate practical answer.');
      }
      return;
    }

    const systemInstruction = [
      `You are the LABVERSE Assessment Generator for ${board} Class ${classLevel} (${labDomain}).`,
      `Language: ${language}.`,
      SAFETY_GUARD,
      'Return ONLY valid JSON with EXACT counts:',
      JSON.stringify({
        conceptual: [{ q: '?', options: ['A', 'B', 'C', 'D'], answerIndex: 0, explanation: 'Why' }],
        observation: [{ q: '?', options: ['A', 'B', 'C', 'D'], answerIndex: 0, explanation: 'Why' }],
        application: [{ q: '?', options: ['A', 'B', 'C', 'D'], answerIndex: 0, explanation: 'Why' }],
        viva: [{ q: '?', a: 'Concise textbook-level answer' }],
      }),
      'Generate EXACTLY 5 conceptual MCQs, 5 observation MCQs, 5 application MCQs, and 4 viva Q&A pairs.',
    ].join('\n');

    try {
      const resAi = await runGeminiText(
        ai,
        systemInstruction,
        `Experiment / Activity: ${experimentTitle || 'School Practical Activity'}\nContext: ${cleanStr(req.body?.context, 800)}`,
        'low'
      );
      const parsed = extractJsonObject(resAi.text);
      if (!parsed) {
        res.status(502).json({ error: 'Unable to parse assessment questions. Please retry.' });
        return;
      }
      res.json({ assessment: parsed, modelUsed: resAi.modelUsed });
    } catch (err) {
      handleAiError(res, err, 'Unable to generate activity assessment.');
    }
  });

  // 4. Textbook Activity PDF/Text/Photo Extractor
  app.post('/api/labverse/extract-textbook', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const pastedText = cleanStr(req.body?.text, 5000);
    const imageBase64 = cleanStr(req.body?.imageBase64, 4_500_000);
    const mimeType = cleanStr(req.body?.mimeType, 40) || 'image/jpeg';
    const board = cleanStr(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanStr(req.body?.classLevel, 16) || '10';
    const subject = cleanStr(req.body?.subject, 60) || 'Science';

    if (!pastedText && !imageBase64) {
      res.status(400).json({ error: 'Upload a textbook activity photo or paste the activity text.' });
      return;
    }

    const allowedMime = ['image/jpeg', 'image/png', 'image/webp'];
    const safeMime = allowedMime.includes(mimeType) ? mimeType : 'image/jpeg';

    const systemInstruction = [
      `You extract school textbook activities accurately for ${board} Class ${classLevel} (${subject}).`,
      'IMPORTANT ACCURACY RULE: Never invent textbook activity numbers or claims not supported by the source. Explicitly separate extracted textbook text from AI-added explanations.',
      SAFETY_GUARD,
      `Pick the closest simulatorId from: ${SIMULATOR_IDS.join(', ')}.`,
      'Return ONLY valid JSON:',
      JSON.stringify({
        title: 'Extracted activity title',
        lab: 'physics | chemistry | biology | math | computer',
        simulatorId: 'closest simulator id',
        chapter: 'Chapter name or Unspecified Chapter',
        topic: 'Topic',
        textbookRef: 'Extracted from uploaded source (verify edition/year)',
        activityType: 'Textbook Activity',
        originalExcerpt: 'Key original instructions copied accurately from source',
        purpose: 'Purpose',
        learningObjective: 'Objective',
        scientificConcept: 'AI-expanded scientific concept',
        materials: [{ name: 'Item', purpose: 'Why needed' }],
        procedure: [{ step: 'Step', explanation: 'What happens scientifically' }],
        expectedObservations: ['Observation'],
        observationColumns: ['Trial', 'Condition', 'Observation'],
        formula: 'Formula or N/A',
        result: 'Expected result',
        conclusion: 'Conclusion',
        realLifeApplications: ['Application'],
        examPoints: ['Exam point'],
        safetyNotes: ['Safety note'],
        vivaQuestions: [{ q: 'Q?', a: 'A' }],
        faqs: [{ q: 'Q?', a: 'A' }],
        explanationLevels: {
          beginner: 'Simple explanation',
          standard: 'Textbook explanation',
          advanced: 'Advanced explanation',
        },
        missingInfoNote: 'Any missing details (e.g., edition year, figure) that student should confirm',
      }),
    ].join('\n');

    const inputPayload = imageBase64
      ? [
          { type: 'text', text: pastedText || 'Extract this textbook activity accurately into JSON.' },
          { type: 'image', data: imageBase64.replace(/^data:[^;]+;base64,/, ''), mime_type: safeMime },
        ]
      : `Extract this textbook activity accurately into JSON:\n\n${pastedText}`;

    try {
      const resAi = await runGeminiText(ai, systemInstruction, inputPayload, 'low');
      const parsed = extractJsonObject(resAi.text);
      if (!parsed || !parsed.title) {
        res.status(502).json({ error: 'Could not extract a structured activity from that source.' });
        return;
      }
      const simRaw = String(parsed.simulatorId || '');
      const validSim = (SIMULATOR_IDS as readonly string[]).includes(simRaw) ? simRaw : 'ohms_law';
      res.json({
        activity: {
          ...parsed,
          id: `tb_ext_${Date.now()}`,
          simulatorId: validSim,
          mode: 'guided_demonstration',
          sourceType: 'uploaded_textbook',
          isAiGenerated: true,
        },
        modelUsed: resAi.modelUsed,
      });
    } catch (err) {
      handleAiError(res, err, 'Unable to extract textbook activity.');
    }
  });
}
