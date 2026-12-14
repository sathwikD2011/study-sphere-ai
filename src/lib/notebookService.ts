import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { FORMULA_LIBRARY } from '../data/verifiedSyllabi';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  ChapterNotebookRecord,
  NotebookSourceDocument,
  SubjectSyllabus,
  SyllabusChapter,
  UserProfile,
} from '../types/studySphere';

const NOTEBOOKS_STORAGE_PREFIX = 'ss_ai_notebooks_v1_';
const AUDIO_CACHE_DB_NAME = 'StudySphereStudioAudioDB';
const AUDIO_CACHE_STORE = 'audio_overviews';

function safeSlug(raw: string, maxLen = 36): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, maxLen) || 'item';
}

export function buildChapterNotebookId(
  board: string,
  classLevel: string,
  subject: string,
  chapterId: string
): string {
  const b = safeSlug(board, 16);
  const c = safeSlug(classLevel, 6);
  const s = safeSlug(subject, 24);
  const ch = safeSlug(chapterId, 48);
  return `nb_${b}_${c}_${s}_${ch}`.slice(0, 120);
}

export function buildOfficialSyllabusSourceText(
  syllabus: SubjectSyllabus,
  unitTitle: string,
  chapter: SyllabusChapter
): string {
  const lines: string[] = [
    `Official Syllabus & Textbook Record`,
    `Board: ${syllabus.board} | Class: ${syllabus.classLevel} | Academic Year: ${syllabus.academicYear}`,
    `Subject: ${syllabus.subject}${syllabus.subjectCode ? ` (${syllabus.subjectCode})` : ''}`,
    `Textbook: ${syllabus.textbookName}`,
    `Attribution: ${syllabus.sourceAttribution}`,
    `Unit: ${unitTitle}`,
    `Chapter: ${chapter.title}${chapter.textbookRef ? ` (${chapter.textbookRef})` : ''}`,
    '',
    'Topics & Core Concepts:',
  ];

  chapter.topics.forEach((topic, idx) => {
    lines.push(`${idx + 1}. ${topic.title}`);
    if (topic.concepts && topic.concepts.length > 0) {
      lines.push(`   Key Concepts: ${topic.concepts.join('; ')}`);
    }
  });

  // Match relevant board formulas already stored in verifiedSyllabi
  const chLower = `${chapter.title} ${chapter.topics.map((t) => `${t.title} ${t.concepts.join(' ')}`).join(' ')}`.toLowerCase();
  const matchingFormulas = FORMULA_LIBRARY.filter((f) => {
    const subjMatch =
      f.subject.toLowerCase() === syllabus.subject.toLowerCase() ||
      (syllabus.subject.toLowerCase().includes('science') &&
        ['science', 'physics', 'chemistry', 'biology'].includes(f.subject.toLowerCase()));
    if (!subjMatch) return false;
    const topicWords = f.topic.toLowerCase().split(/\W+/).filter((w) => w.length >= 4);
    return topicWords.some((w) => chLower.includes(w));
  });

  if (matchingFormulas.length > 0) {
    lines.push('', 'Verified Core Formulas & Principles:');
    matchingFormulas.forEach((f) => {
      lines.push(`- ${f.topic}: ${f.formula} — ${f.meaning}`);
    });
  }

  return lines.join('\n');
}

export function buildInitialChapterNotebook(
  profile: UserProfile,
  syllabus: SubjectSyllabus,
  unitTitle: string,
  chapter: SyllabusChapter,
  existing?: ChapterNotebookRecord
): ChapterNotebookRecord {
  const id = buildChapterNotebookId(
    syllabus.board || profile.board,
    syllabus.classLevel || profile.classLevel,
    syllabus.subject,
    chapter.id
  );
  const now = Date.now();
  if (existing) {
    return {
      ...existing,
      topics: chapter.topics,
      textbookRef: chapter.textbookRef || existing.textbookRef,
      textbookName: syllabus.textbookName || existing.textbookName,
      sourceAttribution: syllabus.sourceAttribution || existing.sourceAttribution,
      lastOpenedAtMs: now,
    };
  }
  return {
    id,
    uid: profile.uid,
    board: syllabus.board || profile.board,
    classLevel: syllabus.classLevel || profile.classLevel,
    subject: syllabus.subject,
    unitTitle,
    chapterId: chapter.id,
    chapterTitle: chapter.title,
    textbookRef: chapter.textbookRef,
    textbookName: syllabus.textbookName,
    sourceAttribution: syllabus.sourceAttribution,
    topics: chapter.topics,
    additionalSources: [],
    personalNotes: [],
    chatMessages: [],
    lastOpenedAtMs: now,
    createdAtMs: now,
    updatedAtMs: now,
  };
}

export function buildSourcesPayloadForNotebook(
  notebook: ChapterNotebookRecord,
  syllabus?: SubjectSyllabus,
  chapter?: SyllabusChapter
): Array<{
  id: string;
  kind: string;
  origin: 'official_syllabus' | 'supplementary_upload' | 'personal_note';
  title: string;
  textContent: string;
  textbookRef?: string;
  url?: string;
  enabled: boolean;
}> {
  const officialText =
    syllabus && chapter
      ? buildOfficialSyllabusSourceText(syllabus, notebook.unitTitle, chapter)
      : [
          `Subject: ${notebook.subject} | Class ${notebook.classLevel} (${notebook.board})`,
          `Textbook: ${notebook.textbookName}`,
          `Unit: ${notebook.unitTitle} | Chapter: ${notebook.chapterTitle} (${notebook.textbookRef || 'Official Chapter'})`,
          ...notebook.topics.map(
            (t, idx) => `${idx + 1}. ${t.title}: ${(t.concepts || []).join(', ')}`
          ),
        ].join('\n');

  const sources: Array<{
    id: string;
    kind: string;
    origin: 'official_syllabus' | 'supplementary_upload' | 'personal_note';
    title: string;
    textContent: string;
    textbookRef?: string;
    url?: string;
    enabled: boolean;
  }> = [
    {
      id: `official_${notebook.chapterId}`,
      kind: 'textbook',
      origin: 'official_syllabus',
      title: `${notebook.chapterTitle} (${notebook.textbookName})`,
      textContent: officialText,
      textbookRef: notebook.textbookRef || notebook.unitTitle,
      enabled: true,
    },
  ];

  for (const src of notebook.additionalSources) {
    if (!src.enabled || !src.textContent.trim()) continue;
    sources.push({
      id: src.id,
      kind: src.kind,
      origin: src.origin || 'supplementary_upload',
      title: src.title,
      textContent: src.textContent,
      textbookRef: src.textbookRef || src.url || 'Uploaded Source',
      url: src.url,
      enabled: true,
    });
  }

  for (const note of notebook.personalNotes) {
    if (!note.content.trim()) continue;
    sources.push({
      id: `pnote_${note.id}`,
      kind: 'note',
      origin: 'personal_note',
      title: note.title || 'Personal Study Note',
      textContent: note.content,
      textbookRef: 'Personal Note',
      enabled: true,
    });
  }

  return sources;
}

export function loadLocalNotebooks(uid?: string): ChapterNotebookRecord[] {
  if (!uid || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${NOTEBOOKS_STORAGE_PREFIX}${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ChapterNotebookRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalNotebooks(uid: string | undefined, list: ChapterNotebookRecord[]): void {
  if (!uid || typeof localStorage === 'undefined') return;
  try {
    // Keep additionalSources capped smoothly in localStorage fallback
    const trimmed = [...list]
      .sort((a, b) => (b.lastOpenedAtMs || 0) - (a.lastOpenedAtMs || 0))
      .slice(0, 60);
    localStorage.setItem(`${NOTEBOOKS_STORAGE_PREFIX}${uid}`, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota exceptions
  }
}

function sanitizeNotebookForFirestore(nb: ChapterNotebookRecord, uid: string): Record<string, unknown> {
  const safeSources: NotebookSourceDocument[] = (nb.additionalSources || []).slice(0, 16).map((s) => ({
    id: String(s.id).slice(0, 80),
    kind: s.kind,
    origin: s.origin === 'official_syllabus' || s.origin === 'personal_note' ? s.origin : 'supplementary_upload',
    title: String(s.title || 'Source').slice(0, 160),
    textContent: String(s.textContent || '').slice(0, 20000),
    ...(s.url ? { url: String(s.url).slice(0, 500) } : {}),
    ...(s.textbookRef ? { textbookRef: String(s.textbookRef).slice(0, 120) } : {}),
    ...(typeof s.pageCount === 'number' ? { pageCount: Math.max(0, Math.round(s.pageCount)) } : {}),
    enabled: Boolean(s.enabled),
    addedAtMs: Math.max(0, Math.round(s.addedAtMs || Date.now())),
  }));

  const safeNotes = (nb.personalNotes || []).slice(0, 50).map((n) => ({
    id: String(n.id).slice(0, 80),
    title: String(n.title || 'Note').slice(0, 160),
    content: String(n.content || '').slice(0, 8000),
    ...(n.sourceMessageId ? { sourceMessageId: String(n.sourceMessageId).slice(0, 80) } : {}),
    ...(n.bookmarkedExplanation !== undefined ? { bookmarkedExplanation: Boolean(n.bookmarkedExplanation) } : {}),
    createdAtMs: Math.max(0, Math.round(n.createdAtMs || Date.now())),
    updatedAtMs: Math.max(0, Math.round(n.updatedAtMs || Date.now())),
  }));

  const safeMessages = (nb.chatMessages || []).slice(-60).map((m) => ({
    id: String(m.id).slice(0, 80),
    role: m.role === 'user' ? 'user' : 'model',
    text: String(m.text || '').slice(0, 8000),
    ...(m.depth ? { depth: m.depth } : {}),
    ...(m.detailLevel ? { detailLevel: m.detailLevel } : {}),
    ...(Array.isArray(m.citations) ? { citations: m.citations.slice(0, 6) } : {}),
    ...(Array.isArray(m.followUpSuggestions)
      ? { followUpSuggestions: m.followUpSuggestions.slice(0, 4).map((x) => String(x).slice(0, 220)) }
      : {}),
    ...(m.bookmarked !== undefined ? { bookmarked: Boolean(m.bookmarked) } : {}),
    timestamp: String(m.timestamp || new Date().toISOString()).slice(0, 40),
  }));

  const payload: Record<string, unknown> = {
    id: nb.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120),
    uid,
    board: String(nb.board || 'CBSE').slice(0, 48),
    classLevel: nb.classLevel,
    subject: String(nb.subject || 'Science').slice(0, 64),
    unitTitle: String(nb.unitTitle || 'Unit').slice(0, 160),
    chapterId: String(nb.chapterId || 'ch').slice(0, 80),
    chapterTitle: String(nb.chapterTitle || 'Chapter').slice(0, 180),
    ...(nb.textbookRef ? { textbookRef: String(nb.textbookRef).slice(0, 120) } : {}),
    textbookName: String(nb.textbookName || 'NCERT').slice(0, 160),
    sourceAttribution: String(nb.sourceAttribution || 'Official Curriculum').slice(0, 220),
    topics: (nb.topics || []).slice(0, 25),
    additionalSources: safeSources,
    personalNotes: safeNotes,
    chatMessages: safeMessages,
    lastOpenedAtMs: Math.max(0, Math.round(nb.lastOpenedAtMs || Date.now())),
    createdAtMs: Math.max(0, Math.round(nb.createdAtMs || Date.now())),
    updatedAtMs: Math.max(0, Math.round(nb.updatedAtMs || Date.now())),
    updatedAt: serverTimestamp(),
  };

  if (nb.studyGuide) payload.studyGuide = nb.studyGuide;
  if (nb.audioOverviewMeta) payload.audioOverviewMeta = nb.audioOverviewMeta;
  if (nb.mindMap) payload.mindMap = nb.mindMap;
  if (nb.flashcards) payload.flashcards = nb.flashcards.slice(0, 35);
  if (nb.lastQuizQuestions) payload.lastQuizQuestions = nb.lastQuizQuestions.slice(0, 25);
  if (nb.lastQuizAttempt) payload.lastQuizAttempt = nb.lastQuizAttempt;
  if (nb.presentation) payload.presentation = nb.presentation;
  if (nb.researchTools) payload.researchTools = nb.researchTools;

  return payload;
}

export async function loadUserNotebooksFromStore(uid: string): Promise<ChapterNotebookRecord[]> {
  const path = `users/${uid}/aiNotebooks`;
  try {
    const q = query(collection(db, 'users', uid, 'aiNotebooks'), where('uid', '==', uid));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as ChapterNotebookRecord)
      .sort((a, b) => (b.lastOpenedAtMs || 0) - (a.lastOpenedAtMs || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserNotebookToStore(
  uid: string,
  notebook: ChapterNotebookRecord
): Promise<void> {
  const safeId = notebook.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `users/${uid}/aiNotebooks/${safeId}`;
  const docRef = doc(db, 'users', uid, 'aiNotebooks', safeId);
  try {
    const cleanPayload = sanitizeNotebookForFirestore(notebook, uid);
    // Keep immutable creation fields separate on update so Firestore rule checks stay exact
    const {
      id: _id,
      uid: _uid,
      board: _board,
      classLevel: _classLevel,
      subject: _subject,
      unitTitle: _unitTitle,
      chapterId: _chapterId,
      chapterTitle: _chapterTitle,
      createdAtMs: _createdAtMs,
      ...mutableFields
    } = cleanPayload;

    try {
      await updateDoc(docRef, mutableFields);
    } catch (updateErr) {
      const msg = updateErr instanceof Error ? updateErr.message.toLowerCase() : '';
      if (msg.includes('not-found') || msg.includes('no document to update')) {
        await setDoc(docRef, {
          ...cleanPayload,
          createdAt: serverTimestamp(),
        });
        return;
      }
      throw updateErr;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserNotebookFromStore(uid: string, notebookId: string): Promise<void> {
  const safeId = notebookId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `users/${uid}/aiNotebooks/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'aiNotebooks', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Local IndexedDB cache for generated podcast audio blobs (keeps Firestore documents small & fast)
function openAudioDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(AUDIO_CACHE_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const dbInst = req.result;
        if (!dbInst.objectStoreNames.contains(AUDIO_CACHE_STORE)) {
          dbInst.createObjectStore(AUDIO_CACHE_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveCachedPodcastAudio(
  cacheKey: string,
  audioBase64: string,
  mimeType: string
): Promise<void> {
  const dbInst = await openAudioDb();
  if (!dbInst) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = dbInst.transaction(AUDIO_CACHE_STORE, 'readwrite');
      tx.objectStore(AUDIO_CACHE_STORE).put({
        id: cacheKey,
        audioBase64,
        mimeType,
        savedAtMs: Date.now(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore IDB quota errors
  }
}

export async function loadCachedPodcastAudio(
  cacheKey: string
): Promise<{ audioBase64: string; mimeType: string } | null> {
  const dbInst = await openAudioDb();
  if (!dbInst) return null;
  try {
    return await new Promise((resolve) => {
      const tx = dbInst.transaction(AUDIO_CACHE_STORE, 'readonly');
      const req = tx.objectStore(AUDIO_CACHE_STORE).get(cacheKey);
      req.onsuccess = () => {
        const val = req.result as { audioBase64?: string; mimeType?: string } | undefined;
        if (val?.audioBase64) {
          resolve({ audioBase64: val.audioBase64, mimeType: val.mimeType || 'audio/wav' });
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}
