import crypto from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import { ThinkingLevel, Type } from '@google/genai';
import type { GenerateContentParameters, GenerateContentResponse, GoogleGenAI } from '@google/genai';
import JSZip from 'jszip';

export interface ResearchStudioDeps {
  getGeminiClient: (timeoutMs?: number) => GoogleGenAI | null;
  getTtsClient: () => GoogleGenAI | null;
  generateContentResilient: (
    ai: GoogleGenAI,
    params: GenerateContentParameters,
    allowFallbackModel?: boolean,
    preferredThinkingLevel?: ThinkingLevel,
    aiEngine?: 'auto' | 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen',
    timeoutOverrideMs?: { primary: number; fallback: number }
  ) => Promise<GenerateContentResponse>;
  extractJsonObject: <T>(rawText: string | undefined) => T;
  handleGeminiError: (err: unknown, res: Response, fallbackMessage: string) => void;
  aiRateLimiter: (req: Request, res: Response, next: NextFunction) => void;
  ensurePlayableAudioPayload: (base64Audio: string, rawMime?: string) => { audioBase64: string; mimeType: string };
  cleanText: (val: unknown, maxLen?: number) => string;
  resolveAiEngine: (raw: unknown) => 'auto' | 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen';
}

interface IncomingSourceInput {
  id: string;
  kind?: string;
  origin?: 'official_syllabus' | 'supplementary_upload' | 'personal_note';
  title: string;
  textContent: string;
  textbookRef?: string;
  url?: string;
  enabled?: boolean;
}

interface SourceChunk {
  chunkId: string;
  sourceId: string;
  sourceLabel: string;
  origin: 'official_syllabus' | 'supplementary_upload' | 'personal_note';
  section: string;
  pageOrRef: string;
  text: string;
}

const embeddingCache = new Map<string, number[]>();

function chunkTextSmart(text: string, maxChars = 700): string[] {
  const normalized = (text || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];
  const paragraphs = normalized.split(/\n{2,}/);
  const chunks: string[] = [];
  let buffer = '';

  for (const para of paragraphs) {
    const cleanP = para.trim();
    if (!cleanP) continue;
    if ((buffer + '\n\n' + cleanP).length <= maxChars) {
      buffer = buffer ? `${buffer}\n\n${cleanP}` : cleanP;
    } else {
      if (buffer) chunks.push(buffer);
      if (cleanP.length <= maxChars) {
        buffer = cleanP;
      } else {
        for (let i = 0; i < cleanP.length; i += maxChars - 80) {
          chunks.push(cleanP.slice(i, i + maxChars));
        }
        buffer = '';
      }
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks.slice(0, 48);
}

function buildSourceChunks(sources: IncomingSourceInput[]): SourceChunk[] {
  const all: SourceChunk[] = [];
  for (const src of sources) {
    if (src.enabled === false) continue;
    const origin =
      src.origin === 'official_syllabus' || src.origin === 'personal_note'
        ? src.origin
        : 'supplementary_upload';
    const pieces = chunkTextSmart(src.textContent || '', 720);
    pieces.forEach((piece, idx) => {
      const pageMatch = piece.match(/\[Page\s+(\d+)\]|\[Slide\s+(\d+)\]/i);
      const pageOrRef = pageMatch
        ? pageMatch[0].replace(/^\[|\]$/g, '')
        : src.textbookRef?.trim() || (origin === 'official_syllabus' ? 'Official Syllabus' : `Part ${idx + 1}`);
      all.push({
        chunkId: `${src.id}_c${idx + 1}`,
        sourceId: src.id,
        sourceLabel: src.title.slice(0, 100),
        origin,
        section: src.title.slice(0, 80),
        pageOrRef,
        text: piece,
      });
    });
  }
  return all.slice(0, 72);
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

function lexicalScore(queryText: string, docText: string): number {
  const qTokens = new Set(tokenize(queryText));
  if (qTokens.size === 0) return 0;
  const dTokens = tokenize(docText);
  if (dTokens.length === 0) return 0;
  let hits = 0;
  for (const tok of dTokens) {
    if (qTokens.has(tok)) hits += 1;
  }
  return hits / Math.sqrt(dTokens.length + 4);
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

async function retrieveTopChunks(
  ai: GoogleGenAI | null,
  queryText: string,
  chunks: SourceChunk[],
  topK = 8
): Promise<SourceChunk[]> {
  if (chunks.length <= topK) return chunks;

  const lexicalRanked = chunks
    .map((chunk) => ({
      chunk,
      lex: lexicalScore(queryText, `${chunk.sourceLabel} ${chunk.text}`),
    }))
    .sort((a, b) => b.lex - a.lex);

  if (!ai) {
    return lexicalRanked.slice(0, topK).map((r) => r.chunk);
  }

  try {
    const candidateChunks = lexicalRanked.slice(0, Math.min(18, lexicalRanked.length)).map((r) => r.chunk);
    const missingTexts: Array<{ key: string; text: string }> = [];
    const qHash = crypto.createHash('sha1').update(`Q:${queryText}`).digest('hex');
    if (!embeddingCache.has(qHash)) {
      missingTexts.push({ key: qHash, text: queryText.slice(0, 600) });
    }
    for (const ch of candidateChunks) {
      const h = crypto.createHash('sha1').update(`${ch.sourceLabel}:${ch.text}`).digest('hex');
      if (!embeddingCache.has(h) && missingTexts.length < 16) {
        missingTexts.push({ key: h, text: `${ch.sourceLabel}\n${ch.text}`.slice(0, 800) });
      }
    }

    if (missingTexts.length > 0) {
      const embedPromise = ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: missingTexts.map((m) => m.text),
      });
      const embedRes = await Promise.race([
        embedPromise,
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 4200)),
      ]);
      const vectors = embedRes?.embeddings;
      if (Array.isArray(vectors)) {
        vectors.forEach((vec, idx) => {
          const item = missingTexts[idx];
          if (item && Array.isArray(vec?.values) && vec.values.length > 0) {
            if (embeddingCache.size > 400) {
              const oldest = embeddingCache.keys().next().value;
              if (oldest) embeddingCache.delete(oldest);
            }
            embeddingCache.set(item.key, vec.values);
          }
        });
      }
    }

    const qVec = embeddingCache.get(qHash);
    if (!qVec) {
      return lexicalRanked.slice(0, topK).map((r) => r.chunk);
    }

    const hybridRanked = candidateChunks
      .map((chunk) => {
        const h = crypto.createHash('sha1').update(`${chunk.sourceLabel}:${chunk.text}`).digest('hex');
        const vec = embeddingCache.get(h);
        const sem = vec ? cosineSimilarity(qVec, vec) : 0;
        const lex = lexicalScore(queryText, chunk.text);
        const syllabusBoost = chunk.origin === 'official_syllabus' ? 0.08 : 0;
        return { chunk, score: sem * 0.72 + Math.min(1, lex) * 0.28 + syllabusBoost };
      })
      .sort((a, b) => b.score - a.score);

    return hybridRanked.slice(0, topK).map((r) => r.chunk);
  } catch {
    return lexicalRanked.slice(0, topK).map((r) => r.chunk);
  }
}

function formatGroundingContext(chunks: SourceChunk[], maxTotalChars = 14_000): string {
  const blocks: string[] = [];
  let total = 0;
  for (const ch of chunks) {
    const tag =
      ch.origin === 'official_syllabus'
        ? 'OFFICIAL TEXTBOOK SYLLABUS'
        : ch.origin === 'personal_note'
          ? 'PERSONAL NOTE'
          : 'SUPPLEMENTARY UPLOADED SOURCE';
    const entry = `[SOURCE_ID=${ch.sourceId} | ORIGIN=${tag} | TITLE=${ch.sourceLabel} | SECTION=${ch.section} | REF=${ch.pageOrRef}]\n${ch.text}`;
    if (total + entry.length > maxTotalChars) break;
    blocks.push(entry);
    total += entry.length;
  }
  return blocks.join('\n\n---\n\n');
}

function isSafePublicUrl(rawUrl: string): { ok: boolean; parsed?: URL; reason?: string } {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { ok: false, reason: 'Please enter a valid http:// or https:// website URL.' };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, reason: 'Only http:// and https:// website URLs are supported.' };
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    /^fc00:|^fe80:|^::ffff:/i.test(host)
  ) {
    return { ok: false, reason: 'Private or internal network URLs cannot be fetched for security reasons.' };
  }
  return { ok: true, parsed };
}

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n) || 32));
}

async function extractDocxText(base64Data: string): Promise<string> {
  const buf = Buffer.from(base64Data, 'base64');
  const zip = await JSZip.loadAsync(buf);
  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    throw new Error('Could not locate word/document.xml inside this DOCX file.');
  }
  const xml = await docFile.async('text');
  const paragraphs = xml
    .replace(/<\/w:p>/g, '\n\n')
    .replace(/<w:tab\/>/g, ' ')
    .replace(/<w:br\/>/g, '\n')
    .replace(/<[^>]+>/g, ' ');
  return decodeXmlEntities(paragraphs)
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function extractPptxText(base64Data: string): Promise<{ text: string; slideCount: number }> {
  const buf = Buffer.from(base64Data, 'base64');
  const zip = await JSZip.loadAsync(buf);
  const slideEntries = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
    .sort((a, b) => {
      const na = Number(a.match(/slide(\d+)\.xml/i)?.[1] || 0);
      const nb = Number(b.match(/slide(\d+)\.xml/i)?.[1] || 0);
      return na - nb;
    });

  if (slideEntries.length === 0) {
    throw new Error('No slides found inside this PPTX deck. If using legacy binary .ppt, please save as .pptx or PDF.');
  }

  const sections: string[] = [];
  for (let i = 0; i < slideEntries.length; i++) {
    const file = zip.file(slideEntries[i]);
    if (!file) continue;
    const xml = await file.async('text');
    const clean = decodeXmlEntities(
      xml
        .replace(/<\/a:p>/g, '\n')
        .replace(/<[^>]+>/g, ' ')
    )
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{2,}/g, '\n')
      .trim();
    if (clean) {
      sections.push(`[Slide ${i + 1}]\n${clean}`);
    }
  }
  return { text: sections.join('\n\n').trim(), slideCount: slideEntries.length };
}

function stitchWavBuffers(wavBuffers: Buffer[]): Buffer {
  if (wavBuffers.length === 0) return Buffer.alloc(0);
  if (wavBuffers.length === 1) return wavBuffers[0];

  const valid = wavBuffers.filter((b) => b.length > 44 && b.subarray(0, 4).toString('ascii') === 'RIFF');
  if (valid.length === 0) return wavBuffers[0];
  if (valid.length === 1) return valid[0];

  const header = Buffer.from(valid[0].subarray(0, 44));
  const pcmParts = valid.map((b) => b.subarray(44));
  const totalPcmLen = pcmParts.reduce((s, p) => s + p.length, 0);
  const out = Buffer.alloc(44 + totalPcmLen);
  header.copy(out, 0);
  out.writeUInt32LE(36 + totalPcmLen, 4);
  out.writeUInt32LE(totalPcmLen, 40);

  let offset = 44;
  for (const part of pcmParts) {
    part.copy(out, offset);
    offset += part.length;
  }
  return out;
}

export function registerResearchStudioRoutes(app: Express, deps: ResearchStudioDeps): void {
  const {
    getGeminiClient,
    getTtsClient,
    generateContentResilient,
    extractJsonObject,
    handleGeminiError,
    aiRateLimiter,
    ensurePlayableAudioPayload,
    cleanText,
    resolveAiEngine,
  } = deps;

  // 1. Extract uploaded source documents (PDF, DOCX, PPTX, TXT, URL)
  app.post('/api/studio/extract-source', aiRateLimiter, async (req: Request, res: Response) => {
    const kind = cleanText(req.body?.kind, 16);
    const title = cleanText(req.body?.title, 140) || 'Uploaded Study Material';

    try {
      if (kind === 'url') {
        const rawUrl = cleanText(req.body?.url, 1000);
        const check = isSafePublicUrl(rawUrl);
        if (!check.ok || !check.parsed) {
          res.status(400).json({ error: check.reason || 'Invalid URL.' });
          return;
        }
        let extractedText = '';
        let detectedTitle = title;
        try {
          const resp = await fetch(check.parsed.toString(), {
            signal: AbortSignal.timeout(9000),
            headers: {
              'User-Agent': 'StudySphereBot/1.0 (+Educational Research)',
              Accept: 'text/html,text/plain;q=0.9,*/*;q=0.8',
            },
          });
          if (!resp.ok) {
            throw new Error(`HTTP ${resp.status}`);
          }
          const html = await resp.text();
          const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
          if (titleMatch?.[1]) {
            detectedTitle = decodeXmlEntities(titleMatch[1]).trim().slice(0, 140) || detectedTitle;
          }
          extractedText = decodeXmlEntities(
            html
              .replace(/<script[\s\S]*?<\/script>/gi, ' ')
              .replace(/<style[\s\S]*?<\/style>/gi, ' ')
              .replace(/<(h1|h2|h3|p|li|div|section|br|tr)[^>]*>/gi, '\n')
              .replace(/<[^>]+>/g, ' ')
          )
            .replace(/[ \t]{2,}/g, ' ')
            .replace(/\n{3,}/g, '\n\n')
            .trim()
            .slice(0, 28_000);
        } catch {
          const ai = getGeminiClient();
          if (ai) {
            const urlResp = await generateContentResilient(
              ai,
              {
                model: 'gemini-3.5-flash-lite',
                contents: `Read the educational content at ${check.parsed.toString()} and extract structured study notes verbatim without inventing facts.`,
                config: {
                  tools: [{ urlContext: {} }],
                },
              },
              false,
              ThinkingLevel.LOW,
              'auto',
              { primary: 14_000, fallback: 14_000 }
            );
            extractedText = (urlResp.text || '').trim().slice(0, 24_000);
          }
        }
        if (!extractedText || extractedText.length < 25) {
          res.status(422).json({
            error: 'Could not extract readable educational text from this URL. Try copying the article text directly as a Text source.',
          });
          return;
        }
        res.json({ title: detectedTitle, textContent: extractedText, url: check.parsed.toString() });
        return;
      }

      if (kind === 'text' || kind === 'note') {
        const text = cleanText(req.body?.textContent, 30_000);
        if (!text) {
          res.status(400).json({ error: 'Text content is required.' });
          return;
        }
        res.json({ title, textContent: text });
        return;
      }

      const fileBase64 = typeof req.body?.base64Data === 'string' ? req.body.base64Data.trim() : '';
      if (!fileBase64 || fileBase64.length > 16_000_000) {
        res.status(400).json({ error: 'Uploaded file is missing or exceeds the 12 MB Studio limit.' });
        return;
      }

      if (kind === 'docx') {
        const textContent = (await extractDocxText(fileBase64)).slice(0, 32_000);
        if (!textContent) {
          res.status(422).json({ error: 'No readable text found inside this DOCX file.' });
          return;
        }
        res.json({ title, textContent });
        return;
      }

      if (kind === 'pptx') {
        const { text, slideCount } = await extractPptxText(fileBase64);
        if (!text) {
          res.status(422).json({ error: 'No slide text found inside this presentation file.' });
          return;
        }
        res.json({ title, textContent: text.slice(0, 32_000), pageCount: slideCount });
        return;
      }

      if (kind === 'pdf') {
        const ai = getGeminiClient(24_000);
        if (!ai) {
          res.status(503).json({ error: 'Gemini API key required to extract structured PDF pages.' });
          return;
        }
        const pdfResp = await generateContentResilient(
          ai,
          {
            model: 'gemini-3.5-flash-lite',
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    inlineData: {
                      mimeType: 'application/pdf',
                      data: fileBase64,
                    },
                  },
                  {
                    text: 'Extract all readable textbook/study text from this PDF faithfully, preserving headings, formulas, and marking each page as [Page 1], [Page 2], etc. Do NOT summarize away definitions or invent content not in the PDF.',
                  },
                ],
              },
            ],
          },
          true,
          ThinkingLevel.LOW,
          'auto',
          { primary: 20_000, fallback: 22_000 }
        );
        const textContent = (pdfResp.text || '').trim().slice(0, 34_000);
        if (!textContent) {
          res.status(422).json({ error: 'Could not extract text from this PDF.' });
          return;
        }
        const pageNums = textContent.match(/\[Page\s+\d+\]/gi) || [];
        res.json({ title, textContent, pageCount: pageNums.length || 1 });
        return;
      }

      res.status(400).json({ error: 'Unsupported source type. Upload PDF, DOCX, PPTX, TXT, Note, or URL.' });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to process uploaded source right now.');
    }
  });

  // 2. Ask Your Syllabus — RAG Chat
  app.post('/api/studio/rag-chat', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const question = cleanText(req.body?.question, 2500);
    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 8) || '10';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapterTitle = cleanText(req.body?.chapterTitle, 160) || 'Chapter';
    const language = cleanText(req.body?.language, 32) || 'English';
    const depth = req.body?.depth === 'beginner' || req.body?.depth === 'advanced' ? req.body.depth : 'intermediate';
    const detailLevel = req.body?.detailLevel === 'short' ? 'short' : 'detailed';
    const aiEngine = resolveAiEngine(req.body?.aiEngine);
    const sources: IncomingSourceInput[] = Array.isArray(req.body?.sources) ? req.body.sources : [];
    const history: Array<{ role: string; text: string }> = Array.isArray(req.body?.history)
      ? req.body.history.slice(-8)
      : [];

    if (!question) {
      res.status(400).json({ error: 'Question is required.' });
      return;
    }

    const chunks = buildSourceChunks(sources);
    const topChunks = await retrieveTopChunks(ai, question, chunks, 10);
    const contextBlock = formatGroundingContext(topChunks, 13_500);
    const recentHistoryText = history
      .map((h) => `${h.role === 'user' ? 'Student' : 'Tutor'}: ${cleanText(h.text, 600)}`)
      .join('\n');

    const prompt = `You are Study Sphere AI Research Notebook Tutor for ${board} Class ${classLevel} ${subject}, Chapter "${chapterTitle}".
Language requested: ${language} (write naturally in ${language}, keeping standard scientific/mathematical notation clear).
Explanation Depth: ${depth.toUpperCase()} (${
      depth === 'beginner'
        ? 'simple everyday language, crystal-clear step-by-step intuition, relatable real-life examples'
        : depth === 'advanced'
          ? 'rigorous board/competitive depth, formal derivations, nuances, edge cases, diagrams/formulas breakdown'
          : 'balanced clarity, board exam accuracy, step-by-step reasoning, and real-life example'
    }).
Length preference: ${detailLevel === 'short' ? 'CONCISE (focused high-yield points under ~160 words)' : 'DETAILED (thorough step-by-step breakdown with formulas/diagram steps & real-life example)'}.

GROUNDING SOURCES (Official Syllabus vs Supplementary Uploads vs Personal Notes):
${contextBlock || 'No source chunks provided.'}

RECENT CONVERSATION:
${recentHistoryText || '(New conversation)'}

STUDENT QUESTION:
${question}

STRICT GROUNDING RULES:
1. Ground your explanation primarily in the Official Textbook Syllabus sources above.
2. When using a Supplementary Uploaded Source or Personal Note, explicitly state that it is from supplementary notes/uploads vs the official syllabus.
3. NEVER invent textbook page numbers! Cite page numbers ONLY if an explicit [Page N] or [Slide N] marker exists in the source chunks above; otherwise cite the exact section/topic/textbookRef provided.
4. If the provided sources do NOT cover a detail asked by the student, honestly state what is missing in the current notebook sources before offering brief helpful context or asking them to attach the textbook PDF/notes.
5. Include 3 smart follow-up questions the student could ask next.`;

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
                reply: { type: Type.STRING },
                citations: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      sourceId: { type: Type.STRING },
                      sourceLabel: { type: Type.STRING },
                      origin: { type: Type.STRING },
                      section: { type: Type.STRING },
                      pageOrRef: { type: Type.STRING },
                      excerpt: { type: Type.STRING },
                    },
                    required: ['sourceLabel', 'origin', 'section', 'pageOrRef', 'excerpt'],
                  },
                },
                followUpSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['reply', 'citations', 'followUpSuggestions'],
            },
          },
        },
        true,
        depth === 'advanced' ? ThinkingLevel.MEDIUM : ThinkingLevel.LOW,
        aiEngine
      );

      const parsed = extractJsonObject<{
        reply: string;
        citations: Array<{
          sourceId?: string;
          sourceLabel: string;
          origin: string;
          section: string;
          pageOrRef: string;
          excerpt: string;
        }>;
        followUpSuggestions: string[];
      }>(response.text);

      const sanitizedCitations = (parsed.citations || []).slice(0, 6).map((c, idx) => {
        const matchedChunk =
          topChunks.find((ch) => Boolean(c.sourceId) && ch.sourceId === c.sourceId) || topChunks[idx];
        const rawOrigin = String(c.origin || '').toLowerCase();
        const resolvedOrigin: 'official_syllabus' | 'personal_note' | 'supplementary_upload' =
          matchedChunk?.origin ||
          (rawOrigin === 'official_syllabus' || rawOrigin.includes('official') || rawOrigin.includes('textbook')
            ? 'official_syllabus'
            : rawOrigin === 'personal_note' || rawOrigin.includes('personal')
              ? 'personal_note'
              : 'supplementary_upload');
        return {
          sourceId: c.sourceId || matchedChunk?.sourceId || 'syllabus',
          sourceLabel: matchedChunk?.sourceLabel || c.sourceLabel,
          origin: resolvedOrigin,
          section: c.section || matchedChunk?.section || chapterTitle,
          pageOrRef: c.pageOrRef || matchedChunk?.pageOrRef || 'Syllabus Ref',
          excerpt: (c.excerpt || '').slice(0, 220),
        };
      });

      res.json({
        reply: parsed.reply,
        citations: sanitizedCitations,
        followUpSuggestions: (parsed.followUpSuggestions || []).slice(0, 3),
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to answer syllabus question right now.');
    }
  });

  // 3. AI Study Guide Generator
  app.post('/api/studio/study-guide', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 8) || '10';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapterTitle = cleanText(req.body?.chapterTitle, 160) || 'Chapter';
    const language = cleanText(req.body?.language, 32) || 'English';
    const aiEngine = resolveAiEngine(req.body?.aiEngine);
    const sources: IncomingSourceInput[] = Array.isArray(req.body?.sources) ? req.body.sources : [];
    const contextBlock = formatGroundingContext(buildSourceChunks(sources), 14_000);

    const prompt = `Build a complete, exam-ready Study Guide in ${language} for ${board} Class ${classLevel} ${subject} — Chapter "${chapterTitle}".
Keep strictly aligned with the student's actual syllabus and uploaded sources below (distinguish textbook vs supplementary; never invent fake page numbers):
${contextBlock}

Include:
1. Complete chapter summary
2. 4-6 important concepts with clear explanations & sourceRef
3. 5-8 key definitions
4. Important formulas (if subject has equations/laws/identities, otherwise key rules/grammar patterns)
5. Important dates & events (for History/Social/Literature timelines, or historical milestones of discoveries if Science/Math)
6. 5 important Questions & Answers with marks hint (2-mark / 3-mark / 5-mark)
7. Short-answer revision bullets
8. Structured long-answer notes (2-3 multi-point topics)
9. Last-minute 5-minute revision sheet
10. Exam preparation guide (high-weightage topics, common traps, checklist).`;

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
                importantConcepts: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                      sourceRef: { type: Type.STRING },
                    },
                    required: ['title', 'explanation', 'sourceRef'],
                  },
                },
                keyDefinitions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      term: { type: Type.STRING },
                      definition: { type: Type.STRING },
                      sourceRef: { type: Type.STRING },
                    },
                    required: ['term', 'definition', 'sourceRef'],
                  },
                },
                importantFormulas: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      formula: { type: Type.STRING },
                      variables: { type: Type.STRING },
                      unit: { type: Type.STRING },
                      sourceRef: { type: Type.STRING },
                    },
                    required: ['name', 'formula', 'variables', 'sourceRef'],
                  },
                },
                datesAndEvents: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      dateOrPeriod: { type: Type.STRING },
                      event: { type: Type.STRING },
                      significance: { type: Type.STRING },
                      sourceRef: { type: Type.STRING },
                    },
                    required: ['dateOrPeriod', 'event', 'significance', 'sourceRef'],
                  },
                },
                importantQAs: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      answer: { type: Type.STRING },
                      marksHint: { type: Type.STRING },
                      sourceRef: { type: Type.STRING },
                    },
                    required: ['question', 'answer', 'marksHint', 'sourceRef'],
                  },
                },
                shortNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
                longNotes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      heading: { type: Type.STRING },
                      points: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ['heading', 'points'],
                  },
                },
                lastMinuteRevision: { type: Type.ARRAY, items: { type: Type.STRING } },
                examPrepGuide: {
                  type: Type.OBJECT,
                  properties: {
                    highWeightageTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
                    commonTraps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    checklist: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['highWeightageTopics', 'commonTraps', 'checklist'],
                },
              },
              required: [
                'summary',
                'importantConcepts',
                'keyDefinitions',
                'importantFormulas',
                'datesAndEvents',
                'importantQAs',
                'shortNotes',
                'longNotes',
                'lastMinuteRevision',
                'examPrepGuide',
              ],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        { primary: 16_000, fallback: 20_000 }
      );
      const parsed = extractJsonObject<Record<string, unknown>>(response.text);
      res.json({ ...parsed, generatedAtMs: Date.now() });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate AI Study Guide right now.');
    }
  });

  // 4. AI Audio Overview — Real Two-Host Podcast Synthesis (Gemini 3.8 Flash TTS)
  app.post('/api/studio/audio-overview', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    const ttsAi = getTtsClient();
    if (!ai || !ttsAi) {
      res.status(503).json({ error: 'Gemini API key is required to generate AI Audio Overview.' });
      return;
    }

    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 8) || '10';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapterTitle = cleanText(req.body?.chapterTitle, 160) || 'Chapter';
    const language = cleanText(req.body?.language, 32) || 'English';
    const aiEngine = resolveAiEngine(req.body?.aiEngine);
    const sources: IncomingSourceInput[] = Array.isArray(req.body?.sources) ? req.body.sources : [];
    const contextBlock = formatGroundingContext(buildSourceChunks(sources), 11_000);

    try {
      const scriptResp = await generateContentResilient(
        ai,
        {
          model: 'gemini-3.5-flash-lite',
          contents: `Write an engaging 2-host educational podcast dialogue (8 to 10 conversational turns, total ~45-70 seconds spoken) in ${language} explaining ${board} Class ${classLevel} ${subject} — "${chapterTitle}".
Hosts:
- "Aarav": energetic curious co-host who asks real student questions and shares everyday analogies.
- "Meera": warm master teacher who clarifies concepts, gives memorable facts/formulas, and recaps exam takeaways.
Ground strictly in these chapter sources:
${contextBlock}

Keep each turn crisp (1-3 spoken sentences), natural, and easy to pronounce aloud.`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                estimatedDurationSec: { type: Type.INTEGER },
                highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
                turns: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      speaker: { type: Type.STRING },
                      text: { type: Type.STRING },
                    },
                    required: ['speaker', 'text'],
                  },
                },
              },
              required: ['title', 'estimatedDurationSec', 'highlights', 'turns'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        { primary: 14_000, fallback: 18_000 }
      );

      const script = extractJsonObject<{
        title: string;
        estimatedDurationSec: number;
        highlights: string[];
        turns: Array<{ speaker: string; text: string }>;
      }>(scriptResp.text);

      const safeTurns = (script.turns || [])
        .filter((t) => t?.text?.trim())
        .slice(0, 10)
        .map((t, i) => ({
          speaker: t.speaker?.toLowerCase().includes('meera') ? 'Meera' : t.speaker?.toLowerCase().includes('aarav') ? 'Aarav' : i % 2 === 0 ? 'Aarav' : 'Meera',
          text: t.text.trim().slice(0, 420),
        }));

      if (safeTurns.length === 0) {
        res.status(502).json({ error: 'Podcast script returned empty.' });
        return;
      }

      let audioBase64 = '';
      let mimeType = 'audio/wav';

      // Primary: Dual-speaker gemini-3.8-flash-tts podcast synthesis
      try {
        const ttsParts = safeTurns.map((t) => ({
          text: `${t.speaker}: ${t.text}`,
          speechMetadata: {
            speaker: t.speaker,
            style:
              t.speaker === 'Aarav'
                ? `Curious, upbeat educational podcast co-host speaking clearly in ${language}`
                : `Warm, articulate school teacher host explaining concepts naturally in ${language}`,
          },
        }));

        const dualResp = await ttsAi.models.generateContent({
          model: 'gemini-3.8-flash-tts',
          contents: [{ role: 'user', parts: ttsParts }],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              multiSpeakerVoiceConfig: {
                speakerVoiceConfigs: [
                  { speaker: 'Aarav', voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } },
                  { speaker: 'Meera', voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
                ],
              },
            },
          },
        });

        const part = dualResp.candidates?.[0]?.content?.parts?.find((p) => Boolean(p?.inlineData?.data));
        if (part?.inlineData?.data) {
          const playable = ensurePlayableAudioPayload(part.inlineData.data, part.inlineData.mimeType);
          audioBase64 = playable.audioBase64;
          mimeType = playable.mimeType;
        }
      } catch {
        // Fallback: Stitch single-speaker turn-by-turn WAV clips using gemini-3.8-flash-lite-tts
        const wavParts: Buffer[] = [];
        for (const t of safeTurns.slice(0, 8)) {
          try {
            const voiceName = t.speaker === 'Aarav' ? 'Puck' : 'Kore';
            const singleResp = await ttsAi.models.generateContent({
              model: 'gemini-3.8-flash-lite-tts',
              contents: [{ role: 'user', parts: [{ text: t.text }] }],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: { prebuiltVoiceConfig: { voiceName } },
                },
              },
            });
            const data = singleResp.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            const mType = singleResp.candidates?.[0]?.content?.parts?.[0]?.inlineData?.mimeType;
            if (data) {
              const wav = ensurePlayableAudioPayload(data, mType);
              wavParts.push(Buffer.from(wav.audioBase64, 'base64'));
            }
          } catch {
            // Continue synthesizing remaining turns if a single turn fails
          }
        }
        if (wavParts.length > 0) {
          audioBase64 = stitchWavBuffers(wavParts).toString('base64');
          mimeType = 'audio/wav';
        }
      }

      if (!audioBase64) {
        res.status(502).json({ error: 'Audio synthesis service did not return playable audio.' });
        return;
      }

      res.json({
        title: script.title || `${chapterTitle} — Audio Overview`,
        language,
        hostAName: 'Aarav',
        hostBName: 'Meera',
        estimatedDurationSec: Math.max(25, Math.min(240, Number(script.estimatedDurationSec) || safeTurns.length * 7)),
        highlights: (script.highlights || []).slice(0, 5),
        turns: safeTurns,
        audioBase64,
        mimeType,
        generatedAtMs: Date.now(),
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate AI Audio Overview right now.');
    }
  });

  // 5. AI Mind Map Generator
  app.post('/api/studio/mind-map', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 8) || '10';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapterTitle = cleanText(req.body?.chapterTitle, 160) || 'Chapter';
    const language = cleanText(req.body?.language, 32) || 'English';
    const aiEngine = resolveAiEngine(req.body?.aiEngine);
    const sources: IncomingSourceInput[] = Array.isArray(req.body?.sources) ? req.body.sources : [];
    const contextBlock = formatGroundingContext(buildSourceChunks(sources), 12_000);

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: 'gemini-3.5-flash-lite',
          contents: `Convert ${board} Class ${classLevel} ${subject} Chapter "${chapterTitle}" into an interactive hierarchical Mind Map in ${language}, grounded strictly in these sources:
${contextBlock}

Return a JSON object { title, root } where every node has:
- id (unique string)
- label (short 2-6 word node label)
- nodeType ("root" | "concept" | "subtopic" | "definition" | "formula" | "example")
- summary (clear 1-2 sentence explanation)
- formula (optional string)
- example (optional string)
- relationshipLabel (how it connects to parent, e.g. "defined as", "governed by", "applied in")
- sourceRef (short ref)
- children (up to 4-5 main branches on root, each with 2-4 subtopic/formula/example children; max depth 3).`,
          config: {
            responseMimeType: 'application/json',
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine
      );
      const parsed = extractJsonObject<{ title?: string; root: Record<string, unknown> }>(response.text);
      res.json({
        title: parsed.title || `${chapterTitle} — Concept Mind Map`,
        root: parsed.root,
        generatedAtMs: Date.now(),
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate interactive Mind Map right now.');
    }
  });

  // 6. AI Flashcard Generator (Easy / Medium / Difficult)
  app.post('/api/studio/flashcards', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 8) || '10';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapterTitle = cleanText(req.body?.chapterTitle, 160) || 'Chapter';
    const language = cleanText(req.body?.language, 32) || 'English';
    const count = Math.max(6, Math.min(20, Number(req.body?.count) || 12));
    const aiEngine = resolveAiEngine(req.body?.aiEngine);
    const sources: IncomingSourceInput[] = Array.isArray(req.body?.sources) ? req.body.sources : [];
    const contextBlock = formatGroundingContext(buildSourceChunks(sources), 12_000);

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: 'gemini-3.5-flash-lite',
          contents: `Create ${count} active-recall flashcards in ${language} for ${board} Class ${classLevel} ${subject} Chapter "${chapterTitle}".
Include an even mix of "easy" (core definitions), "medium" (applications/formulas), and "difficult" (board exam reasoning/edge cases).
Ground strictly in:
${contextBlock}`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                flashcards: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      front: { type: Type.STRING },
                      back: { type: Type.STRING },
                      difficulty: { type: Type.STRING },
                      conceptTag: { type: Type.STRING },
                      sourceRef: { type: Type.STRING },
                      hint: { type: Type.STRING },
                    },
                    required: ['id', 'front', 'back', 'difficulty', 'conceptTag', 'sourceRef'],
                  },
                },
              },
              required: ['flashcards'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine
      );
      const parsed = extractJsonObject<{ flashcards: Array<Record<string, unknown>> }>(response.text);
      const cards = (parsed.flashcards || []).slice(0, count).map((c, idx) => ({
        id: String(c.id || `fc_${Date.now()}_${idx}`),
        front: String(c.front || ''),
        back: String(c.back || ''),
        difficulty: c.difficulty === 'easy' || c.difficulty === 'difficult' ? c.difficulty : 'medium',
        conceptTag: String(c.conceptTag || chapterTitle),
        sourceRef: String(c.sourceRef || 'Official Syllabus'),
        hint: c.hint ? String(c.hint) : undefined,
        mastered: false,
      }));
      res.json({ flashcards: cards });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate Studio flashcards right now.');
    }
  });

  // 7. AI Quiz Generator (All 7 Formats: MCQ, True/False, Fill Blanks, Match Following, Short, Application, HOTS)
  app.post('/api/studio/quiz', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 8) || '10';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapterTitle = cleanText(req.body?.chapterTitle, 160) || 'Chapter';
    const language = cleanText(req.body?.language, 32) || 'English';
    const difficulty = req.body?.difficulty === 'easy' || req.body?.difficulty === 'difficult' ? req.body.difficulty : 'medium';
    const requestedTypes: string[] = Array.isArray(req.body?.questionTypes) && req.body.questionTypes.length > 0
      ? req.body.questionTypes.map((x: unknown) => String(x)).slice(0, 7)
      : ['mcq', 'true_false', 'fill_blank', 'match_following', 'short', 'application', 'hots'];
    const count = Math.max(5, Math.min(15, Number(req.body?.count) || 8));
    const aiEngine = resolveAiEngine(req.body?.aiEngine);
    const sources: IncomingSourceInput[] = Array.isArray(req.body?.sources) ? req.body.sources : [];
    const contextBlock = formatGroundingContext(buildSourceChunks(sources), 13_000);

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: 'gemini-3.5-flash-lite',
          contents: `Generate a ${difficulty.toUpperCase()} syllabus quiz of ${count} questions in ${language} for ${board} Class ${classLevel} ${subject} Chapter "${chapterTitle}".
Include ONLY these requested types distributed fairly: ${requestedTypes.join(', ')}.
Format rules:
- "mcq": include 4 options array, correctAnswer must exactly match one option string.
- "true_false": options ["True", "False"], correctAnswer "True" or "False".
- "fill_blank": prompt has "_____" blank, correctAnswer is exact short phrase.
- "match_following": include matchPairs array of 4 items [{ left, right }] where each left matches its right, and set correctAnswer as "Left1->Right1 | Left2->Right2 | ...".
- "short", "application", "hots": include clear model correctAnswer and marking points in explanation.
Ground strictly in:
${contextBlock}`,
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
                      type: { type: Type.STRING },
                      difficulty: { type: Type.STRING },
                      prompt: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      matchPairs: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            left: { type: Type.STRING },
                            right: { type: Type.STRING },
                          },
                          required: ['left', 'right'],
                        },
                      },
                      correctAnswer: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                      conceptTag: { type: Type.STRING },
                      sourceRef: { type: Type.STRING },
                    },
                    required: ['id', 'type', 'difficulty', 'prompt', 'correctAnswer', 'explanation', 'conceptTag', 'sourceRef'],
                  },
                },
              },
              required: ['questions'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine,
        { primary: 15_000, fallback: 20_000 }
      );
      const parsed = extractJsonObject<{ questions: Array<Record<string, unknown>> }>(response.text);
      res.json({ questions: (parsed.questions || []).slice(0, count) });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate Studio Quiz right now.');
    }
  });

  // 8. Evaluate Studio Quiz (Auto-grading objective + AI-grading open answers + Weak Topics)
  app.post('/api/studio/evaluate-quiz', aiRateLimiter, async (req: Request, res: Response) => {
    const questions = Array.isArray(req.body?.questions) ? req.body.questions : [];
    const answers: Record<string, string> =
      req.body?.answers && typeof req.body.answers === 'object' ? req.body.answers : {};
    const language = cleanText(req.body?.language, 32) || 'English';

    if (questions.length === 0) {
      res.status(400).json({ error: 'Quiz questions are required for evaluation.' });
      return;
    }

    const openItems: Array<{ id: string; prompt: string; modelAnswer: string; studentAnswer: string; conceptTag: string }> = [];
    const breakdownMap = new Map<
      string,
      { questionId: string; isCorrect: boolean; studentAnswer: string; correctAnswer: string; explanation: string; conceptTag: string }
    >();

    for (const q of questions) {
      const qId = String(q.id || '');
      const studentRaw = String(answers[qId] || '').trim();
      const correctRaw = String(q.correctAnswer || '').trim();
      const type = String(q.type || 'mcq');

      if (type === 'mcq' || type === 'true_false') {
        const isCorrect = studentRaw.toLowerCase() === correctRaw.toLowerCase();
        breakdownMap.set(qId, {
          questionId: qId,
          isCorrect,
          studentAnswer: studentRaw || '(Not answered)',
          correctAnswer: correctRaw,
          explanation: String(q.explanation || ''),
          conceptTag: String(q.conceptTag || 'Core Concept'),
        });
      } else if (type === 'fill_blank') {
        const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\u0900-\u0DFF]+/g, ' ').trim();
        const isCorrect = norm(studentRaw) !== '' && (norm(studentRaw) === norm(correctRaw) || norm(correctRaw).includes(norm(studentRaw)));
        breakdownMap.set(qId, {
          questionId: qId,
          isCorrect,
          studentAnswer: studentRaw || '(Not answered)',
          correctAnswer: correctRaw,
          explanation: String(q.explanation || ''),
          conceptTag: String(q.conceptTag || 'Core Concept'),
        });
      } else if (type === 'match_following' && Array.isArray(q.matchPairs)) {
        const expectedPairs = q.matchPairs as Array<{ left: string; right: string }>;
        let studentObj: Record<string, string> = {};
        try {
          studentObj = JSON.parse(studentRaw || '{}');
        } catch {
          studentObj = {};
        }
        const matchedAll =
          expectedPairs.length > 0 &&
          expectedPairs.every((p) => (studentObj[p.left] || '').trim().toLowerCase() === p.right.trim().toLowerCase());
        breakdownMap.set(qId, {
          questionId: qId,
          isCorrect: matchedAll,
          studentAnswer: expectedPairs.map((p) => `${p.left} → ${studentObj[p.left] || '?'}`).join('; '),
          correctAnswer: expectedPairs.map((p) => `${p.left} → ${p.right}`).join('; '),
          explanation: String(q.explanation || ''),
          conceptTag: String(q.conceptTag || 'Core Concept'),
        });
      } else {
        openItems.push({
          id: qId,
          prompt: String(q.prompt || ''),
          modelAnswer: correctRaw,
          studentAnswer: studentRaw,
          conceptTag: String(q.conceptTag || 'Core Concept'),
        });
      }
    }

    if (openItems.length > 0) {
      const ai = getGeminiClient();
      if (ai) {
        try {
          const evalResp = await generateContentResilient(
            ai,
            {
              model: 'gemini-3.5-flash-lite',
              contents: `Evaluate these student answers in ${language} fairly against the syllabus model answers. Return JSON { results: [{ id, isCorrect, feedback }] }.
Items:
${JSON.stringify(openItems)}`,
              config: {
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    results: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          isCorrect: { type: Type.BOOLEAN },
                          feedback: { type: Type.STRING },
                        },
                        required: ['id', 'isCorrect', 'feedback'],
                      },
                    },
                  },
                  required: ['results'],
                },
              },
            },
            true,
            ThinkingLevel.LOW,
            'auto'
          );
          const parsed = extractJsonObject<{ results: Array<{ id: string; isCorrect: boolean; feedback: string }> }>(evalResp.text);
          const feedbackMap = new Map((parsed.results || []).map((r) => [r.id, r]));
          for (const item of openItems) {
            const graded = feedbackMap.get(item.id);
            const origQ = questions.find((q: Record<string, unknown>) => String(q.id) === item.id);
            breakdownMap.set(item.id, {
              questionId: item.id,
              isCorrect: Boolean(item.studentAnswer && graded?.isCorrect),
              studentAnswer: item.studentAnswer || '(Not answered)',
              correctAnswer: item.modelAnswer,
              explanation: graded?.feedback ? `${graded.feedback} (${String(origQ?.explanation || '')})` : String(origQ?.explanation || ''),
              conceptTag: item.conceptTag,
            });
          }
        } catch {
          // Graceful fallback keyword match if AI busy
        }
      }
      for (const item of openItems) {
        if (!breakdownMap.has(item.id)) {
          const origQ = questions.find((q: Record<string, unknown>) => String(q.id) === item.id);
          const ansWords = tokenize(item.studentAnswer);
          const refWords = new Set(tokenize(item.modelAnswer));
          const overlap = ansWords.filter((w) => refWords.has(w)).length;
          breakdownMap.set(item.id, {
            questionId: item.id,
            isCorrect: overlap >= Math.min(3, Math.max(1, Math.floor(refWords.size / 3))),
            studentAnswer: item.studentAnswer || '(Not answered)',
            correctAnswer: item.modelAnswer,
            explanation: String(origQ?.explanation || ''),
            conceptTag: item.conceptTag,
          });
        }
      }
    }

    interface EvalBreakdownItem {
      questionId: string;
      isCorrect: boolean;
      studentAnswer: string;
      correctAnswer: string;
      explanation: string;
      conceptTag: string;
    }
    const breakdown: EvalBreakdownItem[] = (questions as Array<Record<string, unknown>>)
      .map((q) => breakdownMap.get(String(q.id || '')) as EvalBreakdownItem | undefined)
      .filter((item): item is EvalBreakdownItem => Boolean(item));
    const score = breakdown.filter((b) => b.isCorrect).length;
    const total = breakdown.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const weakTopics = Array.from(new Set(breakdown.filter((b) => !b.isCorrect).map((b) => b.conceptTag))).slice(0, 8);

    res.json({
      score,
      total,
      percentage,
      weakTopics,
      breakdown,
      completedAtMs: Date.now(),
    });
  });

  // 9. AI Presentation Generator
  app.post('/api/studio/presentation', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 8) || '10';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapterTitle = cleanText(req.body?.chapterTitle, 160) || 'Chapter';
    const language = cleanText(req.body?.language, 32) || 'English';
    const aiEngine = resolveAiEngine(req.body?.aiEngine);
    const sources: IncomingSourceInput[] = Array.isArray(req.body?.sources) ? req.body.sources : [];
    const contextBlock = formatGroundingContext(buildSourceChunks(sources), 12_500);

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: 'gemini-3.5-flash-lite',
          contents: `Create a 6-to-8 slide educational presentation deck in ${language} for ${board} Class ${classLevel} ${subject} Chapter "${chapterTitle}".
Include slide types across: "intro", "concept", "diagram", "example", and "summary".
For "diagram" slides, populate visualDiagramSpec { diagramTitle, elements, relationship }.
For "example" slides, populate exampleBox with a concrete worked or real-life example.
Ground strictly in:
${contextBlock}`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                subtitle: { type: Type.STRING },
                slides: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      slideNumber: { type: Type.INTEGER },
                      slideType: { type: Type.STRING },
                      title: { type: Type.STRING },
                      bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                      visualDiagramSpec: {
                        type: Type.OBJECT,
                        properties: {
                          diagramTitle: { type: Type.STRING },
                          elements: { type: Type.ARRAY, items: { type: Type.STRING } },
                          relationship: { type: Type.STRING },
                        },
                      },
                      exampleBox: { type: Type.STRING },
                      speakerNotes: { type: Type.STRING },
                      sourceRef: { type: Type.STRING },
                    },
                    required: ['slideNumber', 'slideType', 'title', 'bullets', 'speakerNotes', 'sourceRef'],
                  },
                },
              },
              required: ['title', 'subtitle', 'slides'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine
      );
      const parsed = extractJsonObject<Record<string, unknown>>(response.text);
      res.json({ ...parsed, generatedAtMs: Date.now() });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate presentation slides right now.');
    }
  });

  // 10. Advanced AI Research Tools (Compare Chapters, Concept Diff, Formulas, Timeline, Confused Concepts, Real-world Apps, Revision Schedule, Practice Worksheet)
  app.post('/api/studio/research-tool', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const toolType = cleanText(req.body?.toolType, 40) || 'confused_concepts';
    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 8) || '10';
    const subject = cleanText(req.body?.subject, 64) || 'Science';
    const chapterTitle = cleanText(req.body?.chapterTitle, 160) || 'Chapter';
    const secondaryChapterTitle = cleanText(req.body?.secondaryChapterTitle, 160);
    const secondaryContext = cleanText(req.body?.secondaryContext, 6000);
    const conceptA = cleanText(req.body?.conceptA, 160);
    const conceptB = cleanText(req.body?.conceptB, 160);
    const language = cleanText(req.body?.language, 32) || 'English';
    const aiEngine = resolveAiEngine(req.body?.aiEngine);
    const sources: IncomingSourceInput[] = Array.isArray(req.body?.sources) ? req.body.sources : [];
    const contextBlock = formatGroundingContext(buildSourceChunks(sources), 11_000);

    const toolInstructions: Record<string, string> = {
      compare_chapters: `Compare Chapter A ("${chapterTitle}") with Chapter B ("${secondaryChapterTitle || 'Next Chapter'}"):\nChapter B Syllabus Context:\n${secondaryContext}\nProvide side-by-side comparisonRows (Aspect | ${chapterTitle} | ${secondaryChapterTitle || 'Chapter B'}), overlapping ideas, prerequisite links, and exam contrast points.`,
      concept_diff: `Explain the exact differences between "${conceptA || 'Concept A'}" and "${conceptB || 'Concept B'}" from this chapter with side-by-side comparisonRows, common exam mix-ups, and memory hooks.`,
      extract_formulas: `Extract every key formula, law, theorem, equation, symbol meaning, SI unit, and condition of validity present in this chapter.`,
      timeline: `Extract a clear chronological timeline / process sequence of historical events, discoveries, or multi-step biological/physical/chemical stages from this chapter.`,
      confused_concepts: `Identify the 5 most frequently confused concepts or traps in board exams for this chapter, show side-by-side "Common Misconception" vs "Correct Concept", and give a quick check question for each.`,
      real_world_apps: `Generate 5 vivid real-world engineering, medical, environmental, or daily-life applications grounded in the concepts of this chapter.`,
      revision_schedule: `Create a practical 7-day spaced-repetition chapter revision schedule (scheduleBlocks with dayOffset 0..6, focusTopic, durationMinutes 20-45, taskType "learn"|"practice"|"revision"|"exam_prep").`,
      practice_worksheet: `Generate a structured printable practice worksheet (worksheetQuestions with number, section, prompt, marks, answerHint) mixing 1-mark objective, 2-mark short, 3-mark application, and 5-mark long/case questions.`,
    };

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: 'gemini-3.5-flash-lite',
          contents: `Run Advanced Study Research Tool "${toolType}" in ${language} for ${board} Class ${classLevel} ${subject} — "${chapterTitle}".
Primary Chapter Sources:
${contextBlock}

Task:
${toolInstructions[toolType] || toolInstructions.confused_concepts}`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                sections: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      heading: { type: Type.STRING },
                      items: { type: Type.ARRAY, items: { type: Type.STRING } },
                      comparisonRows: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            aspect: { type: Type.STRING },
                            itemA: { type: Type.STRING },
                            itemB: { type: Type.STRING },
                          },
                          required: ['aspect', 'itemA', 'itemB'],
                        },
                      },
                    },
                    required: ['heading', 'items'],
                  },
                },
                worksheetQuestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      number: { type: Type.INTEGER },
                      section: { type: Type.STRING },
                      prompt: { type: Type.STRING },
                      marks: { type: Type.INTEGER },
                      answerHint: { type: Type.STRING },
                    },
                    required: ['number', 'section', 'prompt', 'marks', 'answerHint'],
                  },
                },
                scheduleBlocks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      dayOffset: { type: Type.INTEGER },
                      focusTopic: { type: Type.STRING },
                      durationMinutes: { type: Type.INTEGER },
                      taskType: { type: Type.STRING },
                    },
                    required: ['dayOffset', 'focusTopic', 'durationMinutes', 'taskType'],
                  },
                },
              },
              required: ['title', 'summary', 'sections'],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        aiEngine
      );
      const parsed = extractJsonObject<Record<string, unknown>>(response.text);
      res.json({
        toolType,
        ...parsed,
        generatedAtMs: Date.now(),
      });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to run Research Studio tool right now.');
    }
  });

  // 11. Stage 1 Personal AI Learning Twin & Adaptive Teacher Coach
  app.post('/api/studio/learning-twin-insight', aiRateLimiter, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const board = cleanText(req.body?.board, 48) || 'CBSE';
    const classLevel = cleanText(req.body?.classLevel, 8) || '10';
    const language = cleanText(req.body?.language, 32) || 'English';
    const targetPct = Number(req.body?.targetPct) || 95;
    const subjectStats = Array.isArray(req.body?.subjectStats) ? req.body.subjectStats.slice(0, 12) : [];
    const weakTopics = Array.isArray(req.body?.weakTopics) ? req.body.weakTopics.slice(0, 15) : [];
    const activeMistakes = Array.isArray(req.body?.activeMistakes) ? req.body.activeMistakes.slice(0, 15) : [];

    try {
      const response = await generateContentResilient(
        ai,
        {
          model: 'gemini-3.5-flash-lite',
          contents: `Analyze this ${board} Class ${classLevel} student's Learning Twin telemetry in ${language} (Target Goal: ${targetPct}%):
Subject Stats: ${JSON.stringify(subjectStats)}
Weak Topics: ${JSON.stringify(weakTopics)}
Active Mistake Patterns: ${JSON.stringify(activeMistakes)}

Produce a deeply practical, encouraging Personal AI Learning Twin Coaching Plan:
1. overallDiagnosis (2-3 sentences highlighting real strengths + highest-leverage improvement path)
2. adaptiveDifficulty ("foundation" | "board_standard" | "challenge")
3. priorityFocus (3 concrete next actions naming subject & chapter)
4. adaptiveTeacherLesson (a concise personalized mini-repair explanation targeting the #1 weak topic/mistake pattern)
5. weeklyHabitTargets (3 specific habits for the next 7 days).`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                overallDiagnosis: { type: Type.STRING },
                adaptiveDifficulty: { type: Type.STRING },
                priorityFocus: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      subject: { type: Type.STRING },
                      topic: { type: Type.STRING },
                      reason: { type: Type.STRING },
                      recommendedAction: { type: Type.STRING },
                    },
                    required: ['subject', 'topic', 'reason', 'recommendedAction'],
                  },
                },
                adaptiveTeacherLesson: { type: Type.STRING },
                weeklyHabitTargets: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: [
                'overallDiagnosis',
                'adaptiveDifficulty',
                'priorityFocus',
                'adaptiveTeacherLesson',
                'weeklyHabitTargets',
              ],
            },
          },
        },
        true,
        ThinkingLevel.LOW,
        'auto'
      );
      const parsed = extractJsonObject<Record<string, unknown>>(response.text);
      res.json({ ...parsed, generatedAtMs: Date.now() });
    } catch (err) {
      handleGeminiError(err, res, 'Unable to generate Learning Twin analysis right now.');
    }
  });
}
