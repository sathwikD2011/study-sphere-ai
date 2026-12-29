import type { Express, Request, Response, NextFunction } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { GenerateContentParameters, GenerateContentResponse } from '@google/genai';
import type { AiEngineId } from '../server.ts';

export interface ComicsRouteDeps {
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

const VALID_THEMES = [
  'lab_day',
  'space_cosmos',
  'city_dusk',
  'library_warm',
  'forest_bright',
  'ancient_temple',
  'ocean_deep',
  'stage_spotlight',
  'notebook_grid',
] as const;

const VALID_LAYOUTS = ['2x2', 'strip_3', 'hero_plus_2', 'splash_1', 'split_2'] as const;
const VALID_MOODS = ['curious', 'excited', 'dramatic', 'calm', 'triumphant', 'surprised'] as const;
const VALID_BUBBLE_KINDS = ['speech', 'thought', 'shout', 'whisper'] as const;
const VALID_SFX_SOUNDS = ['none', 'pop', 'whoosh', 'chime', 'zap', 'thunder', 'sparkle'] as const;
const VALID_TRANSITIONS = ['cut', 'fade', 'slide_left', 'zoom_in'] as const;
const VALID_MOTIONS = ['none', 'ken_burns', 'pan_right', 'pulse', 'shake'] as const;
const VALID_GENRES = [
  'sci_fi',
  'mystery',
  'historical',
  'fantasy',
  'everyday_school',
  'superhero_edu',
  'adventure',
] as const;

function pickFrom<T extends readonly string[]>(value: unknown, allowed: T, fallback: T[number]): T[number] {
  const s = String(value || '').trim().toLowerCase();
  return (allowed as readonly string[]).includes(s) ? (s as T[number]) : fallback;
}

function makeShortId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function sanitizeUniverseContext(raw: unknown, cleanText: (v: unknown, m?: number) => string): string {
  if (!raw || typeof raw !== 'object') return '';
  const u = raw as Record<string, unknown>;
  const name = cleanText(u.name, 80);
  if (!name) return '';
  const rules = Array.isArray(u.storyRules) ? u.storyRules.map((r) => cleanText(r, 120)).filter(Boolean).slice(0, 6) : [];
  const chars = Array.isArray(u.characters)
    ? u.characters
        .slice(0, 6)
        .map((c) => {
          const obj = c as Record<string, unknown>;
          return `${cleanText(obj.name, 40)} (${cleanText(obj.role, 40)}: ${cleanText(obj.backstory, 120)})`;
        })
        .filter(Boolean)
    : [];
  const locs = Array.isArray(u.locations)
    ? u.locations
        .slice(0, 5)
        .map((l) => {
          const obj = l as Record<string, unknown>;
          return `${cleanText(obj.name, 40)} [${cleanText(obj.backgroundTheme, 24)}]`;
        })
        .filter(Boolean)
    : [];
  return [
    `Attach strictly to Story Universe "${name}".`,
    rules.length ? `World Rules: ${rules.join('; ')}` : '',
    chars.length ? `Consistent Characters: ${chars.join(' | ')}` : '',
    locs.length ? `Consistent Locations: ${locs.join(' | ')}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function registerComicsRoutes(app: Express, deps: ComicsRouteDeps): void {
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

  // 1. Honest live capability status (never fake paid image-gen or Veo cloud video services)
  app.get('/api/comics/capabilities', (_req: Request, res: Response) => {
    const aiTextAvailable = Boolean(getGeminiClient());
    const ttsAvailable = Boolean(getTtsClient());
    res.json({
      ok: true,
      aiTextAvailable,
      ttsAvailable,
      clientAnimationExportAvailable: true,
      serverRasterImageGenAvailable: false,
      serverCloudVideoGenAvailable: false,
      textModel: 'gemini-3.5-flash-lite',
      notes: [
        aiTextAvailable
          ? 'Live AI comic scripting, universe building, branching paths, translation, learning conversion & quality audits are active.'
          : 'Configure GEMINI_API_KEY in server secrets to enable AI comic generation.',
        ttsAvailable
          ? 'Read-aloud narration & character voices use Gemini TTS with browser voice fallback.'
          : 'Browser speech synthesis read-aloud is active.',
        'Comic artwork renders as crisp, editable SVG/Canvas illustrated panels plus custom image uploads (stored locally in IndexedDB). Server-side raster AI image generation and cloud Veo video rendering require a paid API tier and are intentionally disabled here.',
        'Comic-to-Animation Studio exports real animated WebM videos with transitions, sound effects & optional narration directly in your browser.',
      ],
    });
  });

  // 2. AI Story Universe Builder
  app.post('/api/comics/generate-universe', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const concept = cleanText(req.body?.concept, 240);
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const genre = pickFrom(req.body?.genre, VALID_GENRES, 'sci_fi');
    const language = cleanText(req.body?.language, 32) || 'English';
    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    if (!concept) {
      res.status(400).json({ error: 'Please describe the world concept or theme.' });
      return;
    }

    const prompt = [
      `Design an original, age-appropriate educational Comic Story Universe for Class ${classLevel} students studying ${subject}.`,
      `World idea: "${concept}". Genre: ${genre}. Language: ${language}.`,
      `Include 4 distinct recurring characters with visual traits (valid hex colors for hairColor, skinTone, outfitColor, accentColor), relationships, and accessories from [none, glasses, cape, lab_goggles, scarf, headband, crown], and voices from [Kore, Puck, Charon, Fenrir, Zephyr].`,
      `Include 3 consistent locations using backgroundTheme from [${VALID_THEMES.join(', ')}].`,
      `Include 4 timeline milestones and 4 clear story rules so multiple comic books maintain continuity.`,
      `Keep content safe, positive, and curriculum-friendly.`,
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
                name: { type: Type.STRING },
                tagline: { type: Type.STRING },
                worldDescription: { type: Type.STRING },
                storyRules: { type: Type.ARRAY, items: { type: Type.STRING } },
                locations: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      description: { type: Type.STRING },
                      backgroundTheme: { type: Type.STRING },
                    },
                    required: ['name', 'description', 'backgroundTheme'],
                  },
                },
                timeline: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      eraOrStep: { type: Type.STRING },
                      title: { type: Type.STRING },
                      detail: { type: Type.STRING },
                    },
                    required: ['eraOrStep', 'title', 'detail'],
                  },
                },
                characters: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      role: { type: Type.STRING },
                      backstory: { type: Type.STRING },
                      relationships: { type: Type.STRING },
                      hairColor: { type: Type.STRING },
                      skinTone: { type: Type.STRING },
                      outfitColor: { type: Type.STRING },
                      accentColor: { type: Type.STRING },
                      accessory: { type: Type.STRING },
                      personalityVoice: { type: Type.STRING },
                    },
                    required: ['name', 'role', 'backstory', 'relationships', 'hairColor', 'skinTone', 'outfitColor', 'accentColor', 'accessory', 'personalityVoice'],
                  },
                },
              },
              required: ['name', 'tagline', 'worldDescription', 'storyRules', 'locations', 'timeline', 'characters'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        { primary: 20_000, fallback: 22_000 }
      );

      const parsed = extractJsonObject(response.text);
      const safeHex = (val: unknown, fb: string) =>
        typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim()) ? val.trim() : fb;
      const validAcc = ['none', 'glasses', 'cape', 'lab_goggles', 'scarf', 'headband', 'crown'] as const;
      const validVoices = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'] as const;

      res.json({
        name: cleanText(parsed.name, 80) || 'Horizon Academy',
        tagline: cleanText(parsed.tagline, 140) || 'Where curiosity powers every chapter.',
        worldDescription: cleanText(parsed.worldDescription, 800),
        genre,
        storyRules: Array.isArray(parsed.storyRules) ? parsed.storyRules.map((s) => cleanText(s, 180)).filter(Boolean).slice(0, 6) : [],
        locations: Array.isArray(parsed.locations)
          ? parsed.locations.slice(0, 6).map((l) => {
              const obj = l as Record<string, unknown>;
              return {
                id: makeShortId('loc'),
                name: cleanText(obj.name, 60) || 'Main Lab',
                description: cleanText(obj.description, 220),
                backgroundTheme: pickFrom(obj.backgroundTheme, VALID_THEMES, 'lab_day'),
              };
            })
          : [],
        timeline: Array.isArray(parsed.timeline)
          ? parsed.timeline.slice(0, 8).map((t) => {
              const obj = t as Record<string, unknown>;
              return {
                id: makeShortId('tl'),
                eraOrStep: cleanText(obj.eraOrStep, 32) || 'Arc 1',
                title: cleanText(obj.title, 80) || 'Discovery',
                detail: cleanText(obj.detail, 240),
              };
            })
          : [],
        characters: Array.isArray(parsed.characters)
          ? parsed.characters.slice(0, 6).map((c) => {
              const obj = c as Record<string, unknown>;
              return {
                id: makeShortId('chr'),
                name: cleanText(obj.name, 40) || 'Nova',
                role: cleanText(obj.role, 50) || 'Explorer',
                backstory: cleanText(obj.backstory, 260),
                relationships: cleanText(obj.relationships, 180),
                hairColor: safeHex(obj.hairColor, '#1E293B'),
                skinTone: safeHex(obj.skinTone, '#D9A077'),
                outfitColor: safeHex(obj.outfitColor, '#2563EB'),
                accentColor: safeHex(obj.accentColor, '#F59E0B'),
                accessory: pickFrom(obj.accessory, validAcc, 'none'),
                personalityVoice: pickFrom(obj.personalityVoice, validVoices, 'Kore'),
              };
            })
          : [],
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate Story Universe right now.');
    }
  });

  // 3. AI Multi-Chapter Comic Book Creator
  app.post('/api/comics/generate-book', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient(35_000);
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapterTitle = cleanText(req.body?.chapterTitle, 160);
    const topicFocus = cleanText(req.body?.topicFocus, 200);
    const syllabusTopics = Array.isArray(req.body?.syllabusTopics)
      ? req.body.syllabusTopics.map((t: unknown) => cleanText(t, 120)).filter(Boolean).slice(0, 12)
      : [];
    const genre = pickFrom(req.body?.genre, VALID_GENRES, 'adventure');
    const language = cleanText(req.body?.language, 32) || 'English';
    const chapterCount = Math.min(3, Math.max(1, Number(req.body?.chapterCount) || 2));
    const universeCtx = sanitizeUniverseContext(req.body?.universe, cleanText);
    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    if (!chapterTitle) {
      res.status(400).json({ error: 'Please select a syllabus chapter to create a comic book.' });
      return;
    }

    const prompt = [
      `Create a complete, scientifically accurate multi-chapter educational comic book for Class ${classLevel} (${board}), Subject: ${subject}.`,
      `Chapter: "${chapterTitle}". ${topicFocus ? `Focus Topic: "${topicFocus}".` : ''}`,
      syllabusTopics.length ? `Syllabus Topics to weave accurately into the plot: ${syllabusTopics.join(', ')}.` : '',
      `Genre: ${genre}. Language: ${language}.`,
      `Produce exactly ${chapterCount} chapters, with 1 richly structured page per chapter and 3 crisp panels per page (total ${chapterCount * 3} panels).`,
      universeCtx,
      `STRICT RULES:`,
      `- Every scientific law, historical date, formula, or definition must be 100% accurate to the school curriculum. Add a short factCheckNote on every panel.`,
      `- Use backgroundTheme strictly from [${VALID_THEMES.join(', ')}].`,
      `- Use layout strictly from [${VALID_LAYOUTS.join(', ')}].`,
      `- Use sfxSound strictly from [${VALID_SFX_SOUNDS.join(', ')}], transition from [${VALID_TRANSITIONS.join(', ')}], motion from [${VALID_MOTIONS.join(', ')}].`,
      `- Keep speech bubbles punchy (under 18 words each) so panels read crisply like a published graphic novel.`,
      `- Include an inspiring coverDescription, introduction, and endingNote.`,
    ]
      .filter(Boolean)
      .join('\n');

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
                subtitle: { type: Type.STRING },
                coverTheme: { type: Type.STRING },
                coverDescription: { type: Type.STRING },
                introduction: { type: Type.STRING },
                endingNote: { type: Type.STRING },
                chapters: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      chapterNumber: { type: Type.INTEGER },
                      title: { type: Type.STRING },
                      summary: { type: Type.STRING },
                      learningObjective: { type: Type.STRING },
                      layout: { type: Type.STRING },
                      panels: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            sceneDescription: { type: Type.STRING },
                            backgroundTheme: { type: Type.STRING },
                            characterNames: { type: Type.ARRAY, items: { type: Type.STRING } },
                            mood: { type: Type.STRING },
                            caption: { type: Type.STRING },
                            sfxText: { type: Type.STRING },
                            sfxSound: { type: Type.STRING },
                            narrationText: { type: Type.STRING },
                            durationSec: { type: Type.INTEGER },
                            transition: { type: Type.STRING },
                            motion: { type: Type.STRING },
                            factCheckNote: { type: Type.STRING },
                            bubbles: {
                              type: Type.ARRAY,
                              items: {
                                type: Type.OBJECT,
                                properties: {
                                  speaker: { type: Type.STRING },
                                  text: { type: Type.STRING },
                                  kind: { type: Type.STRING },
                                },
                                required: ['speaker', 'text', 'kind'],
                              },
                            },
                          },
                          required: [
                            'title',
                            'sceneDescription',
                            'backgroundTheme',
                            'characterNames',
                            'mood',
                            'caption',
                            'sfxText',
                            'sfxSound',
                            'narrationText',
                            'durationSec',
                            'transition',
                            'motion',
                            'factCheckNote',
                            'bubbles',
                          ],
                        },
                      },
                    },
                    required: ['chapterNumber', 'title', 'summary', 'learningObjective', 'layout', 'panels'],
                  },
                },
              },
              required: ['title', 'subtitle', 'coverTheme', 'coverDescription', 'introduction', 'endingNote', 'chapters'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        { primary: 26_000, fallback: 28_000 }
      );

      const parsed = extractJsonObject(response.text);
      const rawChapters = Array.isArray(parsed.chapters) ? parsed.chapters.slice(0, 4) : [];

      const chapters: Array<{
        chapterNumber: number;
        title: string;
        summary: string;
        learningObjective: string;
      }> = [];
      const pages: Array<Record<string, unknown>> = [];
      const tableOfContents: Array<{ chapterNumber: number; title: string; startPage: number }> = [];

      rawChapters.forEach((chRaw, cIdx) => {
        const ch = chRaw as Record<string, unknown>;
        const chapterNumber = cIdx + 1;
        const chTitle = cleanText(ch.title, 100) || `Chapter ${chapterNumber}`;
        const pageNumber = cIdx + 1;
        chapters.push({
          chapterNumber,
          title: chTitle,
          summary: cleanText(ch.summary, 280),
          learningObjective: cleanText(ch.learningObjective, 220),
        });
        tableOfContents.push({ chapterNumber, title: chTitle, startPage: pageNumber });

        const rawPanels = Array.isArray(ch.panels) ? ch.panels.slice(0, 4) : [];
        const panels = rawPanels.map((pRaw, pIdx) => {
          const p = pRaw as Record<string, unknown>;
          const rawBubbles = Array.isArray(p.bubbles) ? p.bubbles.slice(0, 3) : [];
          return {
            id: makeShortId('pnl'),
            slotIndex: pIdx,
            title: cleanText(p.title, 80) || `Scene ${pIdx + 1}`,
            sceneDescription: cleanText(p.sceneDescription, 320),
            backgroundTheme: pickFrom(p.backgroundTheme, VALID_THEMES, 'lab_day'),
            characterNames: Array.isArray(p.characterNames)
              ? p.characterNames.map((n) => cleanText(n, 36)).filter(Boolean).slice(0, 3)
              : ['Aarav'],
            mood: pickFrom(p.mood, VALID_MOODS, 'curious'),
            caption: cleanText(p.caption, 200),
            sfxText: cleanText(p.sfxText, 24),
            sfxSound: pickFrom(p.sfxSound, VALID_SFX_SOUNDS, 'pop'),
            narrationText: cleanText(p.narrationText, 380),
            durationSec: Math.min(12, Math.max(3, Number(p.durationSec) || 5)),
            transition: pickFrom(p.transition, VALID_TRANSITIONS, 'fade'),
            motion: pickFrom(p.motion, VALID_MOTIONS, 'ken_burns'),
            factCheckNote: cleanText(p.factCheckNote, 200),
            bubbles: rawBubbles.map((bRaw, bIdx) => {
              const b = bRaw as Record<string, unknown>;
              return {
                id: makeShortId('bub'),
                speaker: cleanText(b.speaker, 36) || 'Narrator',
                text: cleanText(b.text, 180),
                kind: pickFrom(b.kind, VALID_BUBBLE_KINDS, 'speech'),
                xPct: bIdx === 0 ? 28 : bIdx === 1 ? 72 : 50,
                yPct: bIdx === 2 ? 42 : 24,
                tailDir: bIdx === 0 ? 'left' : bIdx === 1 ? 'right' : 'center',
              };
            }),
          };
        });

        pages.push({
          id: makeShortId('pg'),
          pageNumber,
          chapterNumber,
          chapterTitle: chTitle,
          layout: pickFrom(ch.layout, VALID_LAYOUTS, panels.length === 3 ? 'hero_plus_2' : panels.length === 2 ? 'split_2' : '2x2'),
          panels,
        });
      });

      res.json({
        title: cleanText(parsed.title, 120) || `${chapterTitle}: Graphic Guide`,
        subtitle: cleanText(parsed.subtitle, 160) || `Class ${classLevel} ${subject} Comic Edition`,
        coverTheme: pickFrom(parsed.coverTheme, VALID_THEMES, 'space_cosmos'),
        coverDescription: cleanText(parsed.coverDescription, 340),
        introduction: cleanText(parsed.introduction, 600),
        endingNote: cleanText(parsed.endingNote, 500),
        genre,
        language,
        chapters,
        tableOfContents,
        pages,
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate comic book right now.');
    }
  });

  // 4. AI Dialogue & Script Studio
  app.post('/api/comics/script-assistant', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const mode = cleanText(req.body?.mode, 32) || 'improve_dialogue';
    const currentScript = cleanText(req.body?.currentScript, 2400);
    const context = cleanText(req.body?.context, 500);
    const genre = pickFrom(req.body?.genre, VALID_GENRES, 'adventure');
    const language = cleanText(req.body?.language, 32) || 'English';
    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    const modeDirectives: Record<string, string> = {
      generate_dialogue: 'Write a lively, crisp 4-line educational character conversation explaining the concept clearly.',
      improve_dialogue: 'Sharpen the dialogue to sound natural, expressive, age-appropriate, and comic-ready while keeping all facts accurate.',
      narration: 'Write vivid narrator voice-over lines and concise top-of-panel captions.',
      scene_description: 'Describe rich visual staging, camera angles, lighting, and character expressions for a comic artist.',
      genre_rewrite: `Rewrite the script in the "${genre}" genre while preserving 100% of the educational meaning.`,
    };

    const prompt = [
      `You are Study Sphere's Comic Dialogue & Script Editor. Language: ${language}. Genre: ${genre}.`,
      modeDirectives[mode] || modeDirectives.improve_dialogue,
      context ? `Syllabus/Scene Context: ${context}` : '',
      currentScript ? `Current Draft:\n${currentScript}` : '',
      `Keep every dialogue line under 20 words.`,
    ]
      .filter(Boolean)
      .join('\n');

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
                revisedCaption: { type: Type.STRING },
                revisedNarration: { type: Type.STRING },
                sceneDescription: { type: Type.STRING },
                dialogueLines: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      speaker: { type: Type.STRING },
                      text: { type: Type.STRING },
                      kind: { type: Type.STRING },
                    },
                    required: ['speaker', 'text', 'kind'],
                  },
                },
                editorNote: { type: Type.STRING },
              },
              required: ['revisedCaption', 'revisedNarration', 'sceneDescription', 'dialogueLines', 'editorNote'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        { primary: 16_000, fallback: 18_000 }
      );
      const parsed = extractJsonObject(response.text);
      res.json({
        revisedCaption: cleanText(parsed.revisedCaption, 220),
        revisedNarration: cleanText(parsed.revisedNarration, 400),
        sceneDescription: cleanText(parsed.sceneDescription, 380),
        dialogueLines: Array.isArray(parsed.dialogueLines)
          ? parsed.dialogueLines.slice(0, 6).map((l) => {
              const obj = l as Record<string, unknown>;
              return {
                speaker: cleanText(obj.speaker, 36) || 'Narrator',
                text: cleanText(obj.text, 180),
                kind: pickFrom(obj.kind, VALID_BUBBLE_KINDS, 'speech'),
              };
            })
          : [],
        editorNote: cleanText(parsed.editorNote, 260),
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to run Script Studio assistant right now.');
    }
  });

  // 5. Interactive Choose-Your-Story Branching Comics
  app.post('/api/comics/branching-story', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const chapterTitle = cleanText(req.body?.chapterTitle, 160);
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const genre = pickFrom(req.body?.genre, VALID_GENRES, 'mystery');
    const language = cleanText(req.body?.language, 32) || 'English';
    const bookTitle = cleanText(req.body?.bookTitle, 120);
    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    if (!chapterTitle) {
      res.status(400).json({ error: 'Please specify a chapter or comic first.' });
      return;
    }

    const prompt = [
      `Create an interactive Choose-Your-Story educational comic adventure for Class ${classLevel} ${subject}, chapter "${chapterTitle}".`,
      bookTitle ? `Comic Book Title: "${bookTitle}".` : '',
      `Genre: ${genre}. Language: ${language}.`,
      `Build a clean DAG of exactly 6 nodes with IDs: "start", "node_a", "node_b", "end_mastery", "end_alt", "end_retry".`,
      `- "start" has 2 choices leading to "node_a" and "node_b" (one is an educational decision-making question).`,
      `- "node_a" has 2 choices leading to "end_mastery" (optimal scientific/concept choice) and "end_alt".`,
      `- "node_b" has 2 choices leading to "end_mastery" and "end_retry".`,
      `- Ending nodes have isEnding=true and empty choices=[], with clear learningTakeaway.`,
      `Use backgroundTheme from [${VALID_THEMES.join(', ')}].`,
    ]
      .filter(Boolean)
      .join('\n');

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
                nodes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      sceneText: { type: Type.STRING },
                      backgroundTheme: { type: Type.STRING },
                      speaker: { type: Type.STRING },
                      dialogue: { type: Type.STRING },
                      questionPrompt: { type: Type.STRING },
                      isEnding: { type: Type.BOOLEAN },
                      endingKind: { type: Type.STRING },
                      learningTakeaway: { type: Type.STRING },
                      choices: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            label: { type: Type.STRING },
                            nextNodeId: { type: Type.STRING },
                            isConceptCheckpoint: { type: Type.BOOLEAN },
                            educationalFeedback: { type: Type.STRING },
                            isOptimal: { type: Type.BOOLEAN },
                          },
                          required: ['label', 'nextNodeId', 'educationalFeedback', 'isOptimal'],
                        },
                      },
                    },
                    required: ['id', 'title', 'sceneText', 'backgroundTheme', 'speaker', 'dialogue', 'choices', 'isEnding'],
                  },
                },
              },
              required: ['title', 'nodes'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        { primary: 22_000, fallback: 24_000 }
      );

      const parsed = extractJsonObject(response.text);
      const rawNodes = Array.isArray(parsed.nodes) ? parsed.nodes.slice(0, 8) : [];
      const nodes = rawNodes.map((nRaw) => {
        const n = nRaw as Record<string, unknown>;
        const id = cleanText(n.id, 32) || makeShortId('node');
        const endKind = String(n.endingKind || '');
        return {
          id,
          title: cleanText(n.title, 80) || 'Scene',
          sceneText: cleanText(n.sceneText, 380),
          backgroundTheme: pickFrom(n.backgroundTheme, VALID_THEMES, 'city_dusk'),
          speaker: cleanText(n.speaker, 40) || 'Guide',
          dialogue: cleanText(n.dialogue, 220),
          questionPrompt: cleanText(n.questionPrompt, 200),
          isEnding: Boolean(n.isEnding),
          endingKind: (['mastery', 'alternate', 'retry'].includes(endKind) ? endKind : 'alternate') as
            | 'mastery'
            | 'alternate'
            | 'retry',
          learningTakeaway: cleanText(n.learningTakeaway, 260),
          choices: Array.isArray(n.choices)
            ? n.choices.slice(0, 3).map((cRaw) => {
                const c = cRaw as Record<string, unknown>;
                return {
                  id: makeShortId('ch'),
                  label: cleanText(c.label, 120) || 'Continue',
                  nextNodeId: cleanText(c.nextNodeId, 32) || 'end_mastery',
                  isConceptCheckpoint: Boolean(c.isConceptCheckpoint),
                  educationalFeedback: cleanText(c.educationalFeedback, 220),
                  isOptimal: Boolean(c.isOptimal),
                };
              })
            : [],
        };
      });

      const nodeIds = new Set(nodes.map((n) => n.id));
      // Guarantee all nextNodeIds point to an existing node
      const fallbackEnd = nodes.find((n) => n.isEnding)?.id || nodes[nodes.length - 1]?.id || 'start';
      nodes.forEach((n) => {
        n.choices.forEach((c) => {
          if (!nodeIds.has(c.nextNodeId)) c.nextNodeId = fallbackEnd;
        });
      });

      res.json({
        title: cleanText(parsed.title, 120) || `${chapterTitle}: Choose Your Path`,
        startNodeId: nodeIds.has('start') ? 'start' : nodes[0]?.id || 'start',
        nodes,
        generatedAtMs: Date.now(),
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate branching story right now.');
    }
  });

  // 6. Comic Translation & Bilingual Glossary Studio
  app.post('/api/comics/translate', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const targetLanguage = cleanText(req.body?.targetLanguage, 32) || 'Telugu';
    const title = cleanText(req.body?.title, 120);
    const intro = cleanText(req.body?.introduction, 600);
    const ending = cleanText(req.body?.endingNote, 500);
    const rawPanels = Array.isArray(req.body?.panels) ? req.body.panels.slice(0, 12) : [];
    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    if (!rawPanels.length) {
      res.status(400).json({ error: 'No comic panels provided for translation.' });
      return;
    }

    const compactPanels = rawPanels.map((pRaw: Record<string, unknown>) => ({
      id: cleanText(pRaw.id, 48),
      caption: cleanText(pRaw.caption, 200),
      narrationText: cleanText(pRaw.narrationText, 320),
      sfxText: cleanText(pRaw.sfxText, 24),
      bubbles: Array.isArray(pRaw.bubbles)
        ? pRaw.bubbles.slice(0, 3).map((b: Record<string, unknown>) => ({
            id: cleanText(b.id, 48),
            text: cleanText(b.text, 180),
          }))
        : [],
    }));

    const prompt = [
      `Translate this educational comic book into natural, student-friendly ${targetLanguage}.`,
      `CRITICAL: Preserve exact scientific/academic terminology (optionally keeping standard symbols/formulas in Latin script) and educational meaning.`,
      `Also extract 6 key vocabulary terms with their ${targetLanguage} translation and short explanation.`,
      `Keep every panel id and bubble id unchanged in your output.`,
      `Source JSON:\n${JSON.stringify({ title, intro, ending, panels: compactPanels })}`,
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
                translatedTitle: { type: Type.STRING },
                translatedIntro: { type: Type.STRING },
                translatedEnding: { type: Type.STRING },
                panels: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      caption: { type: Type.STRING },
                      narrationText: { type: Type.STRING },
                      sfxText: { type: Type.STRING },
                      bubbles: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            id: { type: Type.STRING },
                            text: { type: Type.STRING },
                          },
                          required: ['id', 'text'],
                        },
                      },
                    },
                    required: ['id', 'caption', 'narrationText', 'sfxText', 'bubbles'],
                  },
                },
                vocabulary: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      term: { type: Type.STRING },
                      translation: { type: Type.STRING },
                      meaning: { type: Type.STRING },
                    },
                    required: ['term', 'translation', 'meaning'],
                  },
                },
              },
              required: ['translatedTitle', 'translatedIntro', 'translatedEnding', 'panels', 'vocabulary'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        { primary: 24_000, fallback: 26_000 }
      );

      const parsed = extractJsonObject(response.text);
      const panelTranslations: Record<
        string,
        { caption: string; narrationText: string; sfxText: string; bubbles: Array<{ id: string; text: string }> }
      > = {};
      if (Array.isArray(parsed.panels)) {
        parsed.panels.forEach((pRaw) => {
          const p = pRaw as Record<string, unknown>;
          const id = cleanText(p.id, 48);
          if (!id) return;
          panelTranslations[id] = {
            caption: cleanText(p.caption, 260),
            narrationText: cleanText(p.narrationText, 420),
            sfxText: cleanText(p.sfxText, 32),
            bubbles: Array.isArray(p.bubbles)
              ? p.bubbles.slice(0, 4).map((bRaw) => {
                  const b = bRaw as Record<string, unknown>;
                  return { id: cleanText(b.id, 48), text: cleanText(b.text, 240) };
                })
              : [],
          };
        });
      }

      res.json({
        language: targetLanguage,
        translatedTitle: cleanText(parsed.translatedTitle, 160) || title,
        translatedIntro: cleanText(parsed.translatedIntro, 800) || intro,
        translatedEnding: cleanText(parsed.translatedEnding, 650) || ending,
        panelTranslations,
        vocabulary: Array.isArray(parsed.vocabulary)
          ? parsed.vocabulary.slice(0, 10).map((vRaw) => {
              const v = vRaw as Record<string, unknown>;
              return {
                term: cleanText(v.term, 60),
                translation: cleanText(v.translation, 80),
                meaning: cleanText(v.meaning, 200),
              };
            })
          : [],
        generatedAtMs: Date.now(),
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to translate comic right now.');
    }
  });

  // 7. Single-Panel Regeneration (Quality Fix & Panel Revision)
  app.post('/api/comics/regenerate-panel', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const panel = (req.body?.panel || {}) as Record<string, unknown>;
    const instruction = cleanText(req.body?.instruction, 400) || 'Improve educational clarity, dialogue pacing, and visual staging.';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapterTitle = cleanText(req.body?.chapterTitle, 140);
    const language = cleanText(req.body?.language, 32) || 'English';
    const universeCtx = sanitizeUniverseContext(req.body?.universe, cleanText);
    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    const prompt = [
      `Revise this single educational comic panel for ${subject} ("${chapterTitle}"). Language: ${language}.`,
      `Revision Goal: ${instruction}`,
      universeCtx,
      `Existing panel: ${JSON.stringify({
        title: cleanText(panel.title, 80),
        sceneDescription: cleanText(panel.sceneDescription, 300),
        caption: cleanText(panel.caption, 200),
        bubbles: panel.bubbles,
      })}`,
      `Return valid backgroundTheme from [${VALID_THEMES.join(', ')}], mood from [${VALID_MOODS.join(', ')}], sfxSound from [${VALID_SFX_SOUNDS.join(', ')}].`,
    ]
      .filter(Boolean)
      .join('\n');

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
                sceneDescription: { type: Type.STRING },
                backgroundTheme: { type: Type.STRING },
                mood: { type: Type.STRING },
                caption: { type: Type.STRING },
                sfxText: { type: Type.STRING },
                sfxSound: { type: Type.STRING },
                narrationText: { type: Type.STRING },
                factCheckNote: { type: Type.STRING },
                characterNames: { type: Type.ARRAY, items: { type: Type.STRING } },
                bubbles: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      speaker: { type: Type.STRING },
                      text: { type: Type.STRING },
                      kind: { type: Type.STRING },
                    },
                    required: ['speaker', 'text', 'kind'],
                  },
                },
              },
              required: ['title', 'sceneDescription', 'backgroundTheme', 'mood', 'caption', 'sfxText', 'sfxSound', 'narrationText', 'factCheckNote', 'characterNames', 'bubbles'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        { primary: 16_000, fallback: 18_000 }
      );
      const parsed = extractJsonObject(response.text);
      const rawBubbles = Array.isArray(parsed.bubbles) ? parsed.bubbles.slice(0, 3) : [];
      res.json({
        title: cleanText(parsed.title, 80),
        sceneDescription: cleanText(parsed.sceneDescription, 320),
        backgroundTheme: pickFrom(parsed.backgroundTheme, VALID_THEMES, 'lab_day'),
        mood: pickFrom(parsed.mood, VALID_MOODS, 'curious'),
        caption: cleanText(parsed.caption, 200),
        sfxText: cleanText(parsed.sfxText, 24),
        sfxSound: pickFrom(parsed.sfxSound, VALID_SFX_SOUNDS, 'pop'),
        narrationText: cleanText(parsed.narrationText, 380),
        factCheckNote: cleanText(parsed.factCheckNote, 200),
        characterNames: Array.isArray(parsed.characterNames)
          ? parsed.characterNames.map((n) => cleanText(n, 36)).filter(Boolean).slice(0, 3)
          : ['Aarav'],
        bubbles: rawBubbles.map((bRaw, bIdx) => {
          const b = bRaw as Record<string, unknown>;
          return {
            id: makeShortId('bub'),
            speaker: cleanText(b.speaker, 36) || 'Narrator',
            text: cleanText(b.text, 180),
            kind: pickFrom(b.kind, VALID_BUBBLE_KINDS, 'speech'),
            xPct: bIdx === 0 ? 28 : bIdx === 1 ? 72 : 50,
            yPct: bIdx === 2 ? 42 : 24,
            tailDir: bIdx === 0 ? 'left' : bIdx === 1 ? 'right' : 'center',
          };
        }),
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to regenerate panel right now.');
    }
  });

  // 8. Comic-to-Learning Converter (Notes, Mind Map, Flashcards, Quiz, Slides, Summary, Revision Sheet)
  app.post('/api/comics/convert-learning', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const title = cleanText(req.body?.title, 120);
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapterTitle = cleanText(req.body?.chapterTitle, 140);
    const language = cleanText(req.body?.language, 32) || 'English';
    const digest = cleanText(req.body?.storyDigest, 4000);
    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    if (!digest) {
      res.status(400).json({ error: 'Comic content is empty.' });
      return;
    }

    const prompt = [
      `Convert this educational comic book into a complete exam-ready Study Pack in ${language}.`,
      `Comic: "${title}" | Subject: ${subject} | Chapter: "${chapterTitle}".`,
      `Comic Digest:\n${digest}`,
      `Include: concise summary, 6 bullet studyNotes, 5 quick revisionSheet takeaways, a mindMapRoot (3–4 branches with 2–3 subItems each), 6 flashcards, 5 MCQ quiz items (4 options, exact correctAnswer matching one option), and 5 presentationSlides.`,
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
                summary: { type: Type.STRING },
                studyNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
                revisionSheet: { type: Type.ARRAY, items: { type: Type.STRING } },
                mindMapRoot: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    children: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          label: { type: Type.STRING },
                          detail: { type: Type.STRING },
                          subItems: { type: Type.ARRAY, items: { type: Type.STRING } },
                        },
                        required: ['label', 'detail', 'subItems'],
                      },
                    },
                  },
                  required: ['label', 'children'],
                },
                flashcards: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      front: { type: Type.STRING },
                      back: { type: Type.STRING },
                      tag: { type: Type.STRING },
                    },
                    required: ['front', 'back', 'tag'],
                  },
                },
                quiz: {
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
                presentationSlides: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      slideNumber: { type: Type.INTEGER },
                      title: { type: Type.STRING },
                      bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                      speakerNote: { type: Type.STRING },
                    },
                    required: ['slideNumber', 'title', 'bullets', 'speakerNote'],
                  },
                },
              },
              required: ['summary', 'studyNotes', 'revisionSheet', 'mindMapRoot', 'flashcards', 'quiz', 'presentationSlides'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        { primary: 24_000, fallback: 26_000 }
      );

      const parsed = extractJsonObject(response.text);
      const mm = (parsed.mindMapRoot || {}) as Record<string, unknown>;
      res.json({
        summary: cleanText(parsed.summary, 700),
        studyNotes: Array.isArray(parsed.studyNotes) ? parsed.studyNotes.map((s) => cleanText(s, 260)).filter(Boolean).slice(0, 10) : [],
        revisionSheet: Array.isArray(parsed.revisionSheet) ? parsed.revisionSheet.map((s) => cleanText(s, 240)).filter(Boolean).slice(0, 10) : [],
        mindMapRoot: {
          label: cleanText(mm.label, 80) || chapterTitle || title,
          children: Array.isArray(mm.children)
            ? mm.children.slice(0, 5).map((cRaw) => {
                const c = cRaw as Record<string, unknown>;
                return {
                  label: cleanText(c.label, 70),
                  detail: cleanText(c.detail, 200),
                  subItems: Array.isArray(c.subItems) ? c.subItems.map((s) => cleanText(s, 100)).slice(0, 5) : [],
                };
              })
            : [],
        },
        flashcards: Array.isArray(parsed.flashcards)
          ? parsed.flashcards.slice(0, 8).map((fRaw) => {
              const f = fRaw as Record<string, unknown>;
              return { front: cleanText(f.front, 200), back: cleanText(f.back, 300), tag: cleanText(f.tag, 40) || subject };
            })
          : [],
        quiz: Array.isArray(parsed.quiz)
          ? parsed.quiz.slice(0, 6).map((qRaw, i) => {
              const q = qRaw as Record<string, unknown>;
              return {
                id: `cq_${i + 1}`,
                question: cleanText(q.question, 240),
                options: Array.isArray(q.options) ? q.options.map((o) => cleanText(o, 140)).slice(0, 4) : [],
                correctAnswer: cleanText(q.correctAnswer, 140),
                explanation: cleanText(q.explanation, 280),
              };
            })
          : [],
        presentationSlides: Array.isArray(parsed.presentationSlides)
          ? parsed.presentationSlides.slice(0, 6).map((sRaw, i) => {
              const s = sRaw as Record<string, unknown>;
              return {
                slideNumber: Number(s.slideNumber) || i + 1,
                title: cleanText(s.title, 100),
                bullets: Array.isArray(s.bullets) ? s.bullets.map((b) => cleanText(b, 180)).slice(0, 5) : [],
                speakerNote: cleanText(s.speakerNote, 260),
              };
            })
          : [],
        generatedAtMs: Date.now(),
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to convert comic into learning materials right now.');
    }
  });

  // 9. Comic Generation Quality System (consistency, continuity, proofreading, facts, readability)
  app.post('/api/comics/quality-check', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const classLevel = cleanText(req.body?.classLevel, 16) || '10';
    const chapterTitle = cleanText(req.body?.chapterTitle, 140);
    const digest = cleanText(req.body?.storyDigest, 4500);
    const aiEngine = resolveAiEngine(req.body?.aiEngine);

    if (!digest) {
      res.status(400).json({ error: 'No comic panels to audit.' });
      return;
    }

    const prompt = [
      `Audit this educational comic book for Class ${classLevel} ${subject}, chapter "${chapterTitle}".`,
      `Evaluate ALL 5 required categories: character_consistency, continuity, proofreading, fact_accuracy, visual_readability.`,
      `Comic Digest:\n${digest}`,
      `Give honest scores (0–100), concrete findings, suggestedFix, and panelId if a specific panel needs regeneration.`,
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
                overallScore: { type: Type.INTEGER },
                summary: { type: Type.STRING },
                checks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      category: { type: Type.STRING },
                      label: { type: Type.STRING },
                      status: { type: Type.STRING },
                      score: { type: Type.INTEGER },
                      finding: { type: Type.STRING },
                      suggestedFix: { type: Type.STRING },
                      panelId: { type: Type.STRING },
                    },
                    required: ['category', 'label', 'status', 'score', 'finding', 'suggestedFix'],
                  },
                },
              },
              required: ['overallScore', 'summary', 'checks'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        { primary: 18_000, fallback: 20_000 }
      );
      const parsed = extractJsonObject(response.text);
      const validCats = ['character_consistency', 'continuity', 'proofreading', 'fact_accuracy', 'visual_readability'] as const;
      const validStatuses = ['pass', 'warning', 'issue'] as const;

      res.json({
        overallScore: Math.min(100, Math.max(0, Number(parsed.overallScore) || 75)),
        summary: cleanText(parsed.summary, 400),
        checks: Array.isArray(parsed.checks)
          ? parsed.checks.slice(0, 8).map((cRaw) => {
              const c = cRaw as Record<string, unknown>;
              return {
                category: pickFrom(c.category, validCats, 'fact_accuracy'),
                label: cleanText(c.label, 60) || 'Quality Check',
                status: pickFrom(c.status, validStatuses, 'pass'),
                score: Math.min(100, Math.max(0, Number(c.score) || 80)),
                finding: cleanText(c.finding, 260),
                suggestedFix: cleanText(c.suggestedFix, 260),
                panelId: cleanText(c.panelId, 48) || undefined,
              };
            })
          : [],
        checkedAtMs: Date.now(),
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to run quality audit right now.');
    }
  });
}
