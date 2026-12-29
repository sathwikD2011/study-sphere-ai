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
      timeout: 34_000,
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
  userInput: string,
  thinkingLevel: 'minimal' | 'low' = 'minimal'
): Promise<{ text: string; modelUsed: string }> {
  let lastErr: unknown = null;
  for (const model of MODELS) {
    try {
      const interaction = await ai.interactions.create({
        model,
        input: userInput,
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

const STAGE_STYLE_GUIDE: Record<string, string> = {
  school:
    'SCHOOL / EARLY LEARNER MODE: Use simple clear explanations, relatable everyday examples, gentle scaffolding, step-by-step diagrams/analogies, and encouraging checkpoints.',
  diploma:
    'DIPLOMA & VOCATIONAL MODE: Emphasize technical fundamentals, hands-on practical applications, workshop/lab safety, troubleshooting, and industry-ready skills.',
  ug:
    'UNDERGRADUATE DEGREE MODE: Provide structured academic rigor, first-principles derivations/frameworks, worked problem-solving, applied project connections, and exam-ready clarity.',
  pg:
    'POSTGRADUATE MODE: Use advanced domain theory, critical comparative analysis, trade-offs, scholarly reasoning, case synthesis, and specialised industry/policy applications.',
  doctoral:
    'DOCTORAL & RESEARCH MODE: Focus on research methodology, theoretical gaps, validity/reliability, statistical rigor, reproducible design, and peer-review level critique.',
  professional:
    'PROFESSIONAL QUALIFICATION MODE: Align strictly with structured standards, ethics, exam-case synthesis, risk/compliance thinking, and concise executive reasoning.',
  competitive:
    'COMPETITIVE EXAM MODE: Focus on speed, pattern recognition, elimination strategies, edge-case traps, high-yield conceptual mastery, and time-management cues.',
};

export function registerUniversalEducationRoutes(
  app: Express,
  rateLimiter: (req: Request, res: Response, next: NextFunction) => void
): void {
  // 1. Level-Adaptive AI Teacher (Pre-Primary -> Ph.D. -> Professional -> Competitive)
  app.post('/api/education/adaptive-teach', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const question = cleanStr(req.body?.question, 1600);
    const stage = cleanStr(req.body?.stage, 32) || 'ug';
    const programme = cleanStr(req.body?.programme, 160) || 'General Studies';
    const branch = cleanStr(req.body?.branch, 120);
    const subject = cleanStr(req.body?.subject, 120);
    const boardOrUniversity = cleanStr(req.body?.boardOrUniversity, 140);
    const yearOrSemester = cleanStr(req.body?.yearOrSemester, 60);
    const language = cleanStr(req.body?.language, 40) || 'English';
    const preserveTerminology = req.body?.preserveTerminology !== false;

    if (!question) {
      res.status(400).json({ error: 'Please ask a topic, question, or concept.' });
      return;
    }

    const styleRule = STAGE_STYLE_GUIDE[stage] || STAGE_STYLE_GUIDE.ug;
    const termRule = preserveTerminology
      ? `Explain in ${language}, while keeping official academic terminology, laws, formulas, drug/anatomical names, legal Latin terms, and standard symbols accurate in English/standard form inside parentheses where helpful.`
      : `Respond naturally in ${language} while preserving formulas and SI units accurately.`;

    const systemInstruction = [
      `You are the Study Sphere Adaptive AI Teacher for a learner enrolled in: ${programme}${branch ? ` (${branch})` : ''}.`,
      boardOrUniversity ? `Institution / Board: ${boardOrUniversity}.` : '',
      yearOrSemester ? `Level / Term: ${yearOrSemester}.` : '',
      subject ? `Subject Focus: ${subject}.` : '',
      styleRule,
      termRule,
      'Give step-by-step explanations. Never claim official university syllabus coverage that you cannot verify. Never fabricate citations, textbooks, or exam dates.',
      'End with 2 concise follow-up check questions or practical exploration prompts suited to this level.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const result = await runGemini(ai, systemInstruction, question, 'minimal');
      res.json({ reply: result.text, stage, modelUsed: result.modelUsed });
    } catch (err) {
      handleAiError(res, err, 'Unable to reach the Adaptive AI Teacher.');
    }
  });

  // 2. AI Assignment & Project Studio (Academic Integrity Enforced)
  app.post('/api/education/assignment-project', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const action = cleanStr(req.body?.action, 32) || 'plan';
    const type = cleanStr(req.body?.type, 40) || 'Assignment';
    const title = cleanStr(req.body?.title, 200);
    const brief = cleanStr(req.body?.brief, 2400);
    const courseContext = cleanStr(req.body?.courseContext, 200) || 'Higher Education';
    const language = cleanStr(req.body?.language, 40) || 'English';

    if (!brief && !title) {
      res.status(400).json({ error: 'Provide an assignment/project title or brief.' });
      return;
    }

    const actionGuide =
      action === 'feedback'
        ? 'MODE: CONSTRUCTIVE FEEDBACK. Critique clarity, structure, argument strength, evidence gaps, formatting, and citation readiness. Do NOT rewrite the entire submission for the student.'
        : action === 'dataset'
          ? 'MODE: DATA ANALYSIS & METHODOLOGY GUIDANCE. Explain suitable descriptive/inferential methods, charts, pitfalls, and assumptions to inspect.'
          : action === 'diagram'
            ? 'MODE: DIAGRAM & SLIDE BLUEPRINT. Produce a clean ASCII/structured diagram blueprint and slide-by-slide outline the learner can build themselves.'
            : 'MODE: REQUIREMENTS BREAKDOWN & MILESTONE PLAN. Decompose the prompt into requirements, rubric checklist, original research prompts, outline sections, timeline, and proper citation reminders.';

    const systemInstruction = [
      `You are the Study Sphere AI Assignment & Project Mentor (${courseContext} · ${type}).`,
      `Respond in ${language}.`,
      actionGuide,
      'ACADEMIC INTEGRITY RULE: Guide the student to think, research, and write their own original work. Never fabricate references, experimental data, or claim AI-generated text is the student’s independent submission.',
    ].join('\n');

    try {
      const result = await runGemini(
        ai,
        systemInstruction,
        `Title: ${title || 'Untitled'}\nBrief / Draft:\n${brief || title}`,
        'low'
      );
      res.json({ guidance: result.text, action, modelUsed: result.modelUsed });
    } catch (err) {
      handleAiError(res, err, 'Unable to generate assignment guidance.');
    }
  });

  // 3. AI Research & Thesis Studio (Zero Fabricated Papers/Citations Policy)
  app.post('/api/education/research-thesis', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const action = cleanStr(req.body?.action, 32) || 'question';
    const topic = cleanStr(req.body?.topic, 300);
    const researchQuestion = cleanStr(req.body?.researchQuestion, 600);
    const context = cleanStr(req.body?.context, 2200);
    const discipline = cleanStr(req.body?.discipline, 120) || 'Academic Research';
    const language = cleanStr(req.body?.language, 40) || 'English';

    if (!topic && !researchQuestion && !context) {
      res.status(400).json({ error: 'Enter a research topic, question, or thesis outline.' });
      return;
    }

    const actionGuide =
      action === 'methodology'
        ? 'Guide research design (qualitative / quantitative / mixed), sampling logic, variables, validity/reliability checks, ethical approval considerations, and analysis tools.'
        : action === 'stats'
          ? 'Explain which statistical tests or analytical frameworks match the data types/hypotheses, assumptions to check (normality, variance, power), and how to interpret results accurately.'
          : action === 'thesis'
            ? 'Build a structured Thesis / Dissertation chapter blueprint (Abstract, Introduction, Literature Review, Methodology, Results, Discussion, Conclusion, Limitations, Future Work) with milestones.'
            : action === 'literature'
              ? 'Show how to organize a systematic literature review matrix, identify themes/gaps/contradictions, formulate search keywords/Boolean queries, and evaluate source quality.'
              : 'Refine the research topic into 3–5 testable, narrow, feasible Research Questions (with scope, variables, and expected contribution).';

    const systemInstruction = [
      `You are the Study Sphere AI Research & Thesis Mentor (${discipline}).`,
      `Respond in ${language}.`,
      actionGuide,
      'STRICT ANTI-FABRICATION RULE: NEVER invent paper titles, authors, publication years, DOIs, journal names, datasets, p-values, or citations. If examples are needed, use generic placeholders like "[Your Verified Source, Year]" and instruct the learner to search Google Scholar, PubMed, IEEE Xplore, or institutional libraries.',
    ].join('\n');

    try {
      const result = await runGemini(
        ai,
        systemInstruction,
        [
          topic ? `Topic: ${topic}` : '',
          researchQuestion ? `Research Question: ${researchQuestion}` : '',
          context ? `Notes / Verified Sources Provided by Learner:\n${context}` : '',
        ]
          .filter(Boolean)
          .join('\n\n'),
        'low'
      );
      res.json({ guidance: result.text, action, modelUsed: result.modelUsed });
    } catch (err) {
      handleAiError(res, err, 'Unable to reach Research & Thesis Studio.');
    }
  });

  // 4. Higher-Education Practical Simulation Engine (Engineering / CS / Medical / Business / Law / Science)
  app.post('/api/education/higher-ed-lab', rateLimiter, async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini AI key is not configured on the server.' });
      return;
    }

    const discipline = cleanStr(req.body?.discipline, 60) || 'Engineering';
    const moduleTitle = cleanStr(req.body?.moduleTitle, 180) || 'Practical Simulation';
    const studentInput = cleanStr(req.body?.studentInput, 1800);
    const stage = cleanStr(req.body?.stage, 32) || 'ug';
    const language = cleanStr(req.body?.language, 40) || 'English';

    if (!studentInput) {
      res.status(400).json({ error: 'Describe your case response, design parameters, or question.' });
      return;
    }

    const systemInstruction = [
      `You are a Higher-Education Practical Lab Facilitator for ${discipline} (${stage.toUpperCase()} level) running the educational simulation: "${moduleTitle}".`,
      `Respond in ${language}.`,
      'STRUCTURE: (1) Simulated Scenario Evaluation / Key Variables, (2) Step-by-Step Technical / Clinical / Analytical / Legal Reasoning, (3) Trade-offs, Risks or Edge Cases, (4) One Challenging Follow-Up Prompt.',
      'SAFETY & PROFESSIONAL DISCLAIMER RULE: Always treat this strictly as an educational simulation — NOT real medical diagnosis/treatment, certified structural engineering sign-off, licensed legal counsel, or real financial/investment advice. Never fabricate citations, statutes, or lab readings.',
    ].join('\n');

    try {
      const result = await runGemini(ai, systemInstruction, studentInput, 'minimal');
      res.json({ reply: result.text, discipline, modelUsed: result.modelUsed });
    } catch (err) {
      handleAiError(res, err, 'Unable to run higher-education simulation.');
    }
  });
}
