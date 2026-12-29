import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import type {
  ComicBookRecord,
  ComicChallengeEntry,
  ComicChallengeRecord,
  ComicCollectionState,
  ComicUniverse,
  ComicVersionSnapshot,
  PublishedComicRecord,
} from '../types/studySphere';

const IDB_NAME = 'studysphere_comics_v1';
const IDB_VERSION = 1;
const STORE_IMAGES = 'panel_images';
const STORE_VERSIONS = 'version_history';
const DRAFT_KEY_PREFIX = 'ss_comic_autosave_';
const LOCAL_BOOKS_PREFIX = 'ss_comic_books_';
const LOCAL_UNIVERSES_PREFIX = 'ss_comic_universes_';
const LOCAL_COLLECTION_PREFIX = 'ss_comic_collection_';
const LOCAL_PUBLISHED_KEY = 'ss_comic_published_demo';
const LOCAL_CHALLENGES_KEY = 'ss_comic_challenges_demo';

function openComicsDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const database = req.result;
        if (!database.objectStoreNames.contains(STORE_IMAGES)) {
          database.createObjectStore(STORE_IMAGES);
        }
        if (!database.objectStoreNames.contains(STORE_VERSIONS)) {
          database.createObjectStore(STORE_VERSIONS);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function savePanelImageLocal(imageKey: string, dataUrl: string): Promise<boolean> {
  const database = await openComicsDb();
  if (!database) return false;
  return new Promise((resolve) => {
    try {
      const tx = database.transaction(STORE_IMAGES, 'readwrite');
      tx.objectStore(STORE_IMAGES).put(dataUrl, imageKey);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function loadPanelImageLocal(imageKey: string): Promise<string | null> {
  const database = await openComicsDb();
  if (!database) return null;
  return new Promise((resolve) => {
    try {
      const tx = database.transaction(STORE_IMAGES, 'readonly');
      const req = tx.objectStore(STORE_IMAGES).get(imageKey);
      req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function deletePanelImageLocal(imageKey: string): Promise<void> {
  const database = await openComicsDb();
  if (!database) return;
  try {
    const tx = database.transaction(STORE_IMAGES, 'readwrite');
    tx.objectStore(STORE_IMAGES).delete(imageKey);
  } catch {
    // ignore
  }
}

export function compressImageFileToDataUrl(file: File, maxWidth = 760, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(1, img.width));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/webp', quality));
      };
      img.onerror = () => reject(new Error('Could not decode uploaded image'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Could not read uploaded image'));
    reader.readAsDataURL(file);
  });
}

export async function saveComicVersionSnapshot(book: ComicBookRecord, label: string): Promise<ComicVersionSnapshot> {
  const snap: ComicVersionSnapshot = {
    versionId: `ver_${Date.now().toString(36)}`,
    label: label.slice(0, 80),
    savedAtMs: Date.now(),
    title: book.title,
    pageCount: book.pages.length,
    snapshotJson: JSON.stringify(book),
  };
  const database = await openComicsDb();
  if (!database) return snap;
  const key = `versions_${book.id}`;
  return new Promise((resolve) => {
    try {
      const tx = database.transaction(STORE_VERSIONS, 'readwrite');
      const store = tx.objectStore(STORE_VERSIONS);
      const getReq = store.get(key);
      getReq.onsuccess = () => {
        const existing: ComicVersionSnapshot[] = Array.isArray(getReq.result) ? getReq.result : [];
        const next = [snap, ...existing].slice(0, 12);
        store.put(next, key);
      };
      tx.oncomplete = () => resolve(snap);
      tx.onerror = () => resolve(snap);
    } catch {
      resolve(snap);
    }
  });
}

export async function loadComicVersionSnapshots(bookId: string): Promise<ComicVersionSnapshot[]> {
  const database = await openComicsDb();
  if (!database) return [];
  return new Promise((resolve) => {
    try {
      const tx = database.transaction(STORE_VERSIONS, 'readonly');
      const req = tx.objectStore(STORE_VERSIONS).get(`versions_${bookId}`);
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

// Autosave & crash recovery for unfinished projects
export function saveComicAutosaveDraft(uid: string, book: ComicBookRecord): void {
  try {
    const payload = JSON.stringify({ savedAtMs: Date.now(), book });
    localStorage.setItem(`${DRAFT_KEY_PREFIX}${uid}`, payload);
  } catch {
    // ignore storage quota errors
  }
}

export function loadComicAutosaveDraft(uid: string): { savedAtMs: number; book: ComicBookRecord } | null {
  try {
    const raw = localStorage.getItem(`${DRAFT_KEY_PREFIX}${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { savedAtMs?: number; book?: ComicBookRecord };
    if (!parsed?.book?.id) return null;
    return { savedAtMs: Number(parsed.savedAtMs) || Date.now(), book: parsed.book };
  } catch {
    return null;
  }
}

export function clearComicAutosaveDraft(uid: string): void {
  try {
    localStorage.removeItem(`${DRAFT_KEY_PREFIX}${uid}`);
  } catch {
    // ignore
  }
}

export function buildComicStoryDigest(book: ComicBookRecord): string {
  const lines: string[] = [
    `Title: ${book.title}`,
    `Subject: ${book.subject} | Chapter: ${book.chapterTitle}`,
    `Intro: ${book.introduction}`,
  ];
  book.pages.forEach((pg) => {
    lines.push(`\n--- Page ${pg.pageNumber}: ${pg.chapterTitle} ---`);
    pg.panels.forEach((pnl) => {
      const bubs = pnl.bubbles.map((b) => `${b.speaker}: "${b.text}"`).join(' | ');
      lines.push(
        `[${pnl.id}] ${pnl.title} (Characters: ${pnl.characterNames.join(', ')}) | Caption: ${pnl.caption} | Dialogue: ${bubs} | Fact: ${pnl.factCheckNote || ''}`
      );
    });
  });
  lines.push(`\nEnding: ${book.endingNote}`);
  return lines.join('\n').slice(0, 4400);
}

export function exportComicJsonDownload(book: ComicBookRecord): void {
  const blob = new Blob([JSON.stringify(book, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = book.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 42) || 'comic-book';
  a.href = url;
  a.download = `${slug}.studysphere-comic.json`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function printComicEdition(book: ComicBookRecord, bilingualLang?: string): void {
  const trans = bilingualLang && book.translations ? book.translations[bilingualLang as keyof typeof book.translations] : undefined;
  const pagesHtml = book.pages
    .map((pg) => {
      const panelsHtml = pg.panels
        .map((pnl) => {
          const pt = trans?.panelTranslations?.[pnl.id];
          const bubHtml = pnl.bubbles
            .map((b) => {
              const bt = pt?.bubbles?.find((x) => x.id === b.id)?.text;
              return `<div class="bubble"><strong>${escapeHtml(b.speaker)}:</strong> ${escapeHtml(b.text)}${
                bt ? `<div class="trans">${escapeHtml(bt)}</div>` : ''
              }</div>`;
            })
            .join('');
          return `<div class="panel">
            <div class="panel-head">${escapeHtml(pnl.title)} ${pnl.sfxText ? `<span class="sfx">${escapeHtml(pnl.sfxText)}</span>` : ''}</div>
            <div class="caption">${escapeHtml(pnl.caption)}${pt?.caption ? `<div class="trans">${escapeHtml(pt.caption)}</div>` : ''}</div>
            <div class="scene">${escapeHtml(pnl.sceneDescription)}</div>
            ${bubHtml}
            ${pnl.factCheckNote ? `<div class="fact">Fact check: ${escapeHtml(pnl.factCheckNote)}</div>` : ''}
          </div>`;
        })
        .join('');
      return `<section class="page">
        <div class="pg-meta"><span>Chapter ${pg.chapterNumber}: ${escapeHtml(pg.chapterTitle)}</span><span>Page ${pg.pageNumber}</span></div>
        <div class="grid">${panelsHtml}</div>
      </section>`;
    })
    .join('');

  const tocHtml = book.tableOfContents
    .map((t) => `<li>Ch. ${t.chapterNumber}: ${escapeHtml(t.title)} — Page ${t.startPage}</li>`)
    .join('');

  const html = `<!doctype html><html><head><meta charset="utf-8"/><title>${escapeHtml(book.title)}</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;color:#111;margin:28px;line-height:1.45;}
    .cover{border:3px solid #111;padding:36px;margin-bottom:24px;page-break-after:always;text-align:center;}
    h1{margin:0 0 8px;font-size:32px;} h2{margin:8px 0 16px;font-size:18px;color:#334155;}
    .toc{text-align:left;max-width:460px;margin:24px auto;border-top:1px solid #cbd5e1;padding-top:16px;}
    .page{page-break-after:always;margin-bottom:28px;}
    .pg-meta{display:flex;justify-content:space-between;font-weight:700;border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:14px;}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
    .panel{border:2px solid #111;padding:12px;border-radius:8px;break-inside:avoid;}
    .panel-head{font-weight:700;display:flex;justify-content:space-between;margin-bottom:6px;}
    .sfx{font-style:italic;color:#b45309;}
    .caption{background:#fef3c7;border:1px solid #d97706;padding:6px 8px;font-size:13px;margin-bottom:8px;}
    .scene{font-size:12px;color:#475569;margin-bottom:8px;}
    .bubble{border:1px solid #1e293b;border-radius:10px;padding:6px 10px;margin:6px 0;font-size:13px;background:#f8fafc;}
    .trans{font-size:12px;color:#1d4ed8;margin-top:3px;}
    .fact{font-size:11px;color:#065f46;margin-top:8px;border-top:1px dashed #cbd5e1;padding-top:4px;}
    .footer{border-top:1px solid #cbd5e1;padding-top:12px;font-size:12px;color:#475569;}
    @media print { .no-print{display:none;} }
  </style></head><body>
    <div class="cover">
      <div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#4f46e5;">Study Sphere Printable Comic Edition</div>
      <h1>${escapeHtml(book.title)}</h1>
      <h2>${escapeHtml(book.subtitle)}</h2>
      <p>${escapeHtml(book.coverDescription)}</p>
      <p style="font-size:13px;"><strong>Author:</strong> ${escapeHtml(book.authorName)} · Class ${escapeHtml(book.classLevel)} ${escapeHtml(book.subject)} (${escapeHtml(book.board)})</p>
      <p style="margin-top:16px;text-align:left;max-width:540px;margin-inline:auto;">${escapeHtml(book.introduction)}</p>
      <div class="toc"><strong>Table of Contents</strong><ul>${tocHtml}</ul></div>
      <div class="footer">${escapeHtml(book.copyrightNotice)}<br/>${escapeHtml(book.ownershipDeclaration)}</div>
    </div>
    ${pagesHtml}
    <div class="footer"><strong>Ending Note:</strong> ${escapeHtml(book.endingNote)}<br/>${escapeHtml(book.copyrightNotice)}</div>
    <div class="no-print" style="margin-top:20px;text-align:center;"><button onclick="window.print()" style="padding:10px 20px;font-size:14px;cursor:pointer;">Print / Save as PDF</button></div>
  </body></html>`;

  const win = window.open('', '_blank', 'noopener,noreferrer');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  }
}

// Keep Firestore payloads strictly under 1MB and clean undefined keys
function stripUndefined<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

export async function loadComicBooks(uid: string, isDemo: boolean): Promise<ComicBookRecord[]> {
  if (isDemo) {
    try {
      const raw = localStorage.getItem(`${LOCAL_BOOKS_PREFIX}${uid}`);
      return raw ? (JSON.parse(raw) as ComicBookRecord[]) : [];
    } catch {
      return [];
    }
  }
  try {
    const q = query(
      collection(db, 'users', uid, 'comicProjects'),
      orderBy('updatedAtMs', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ComicBookRecord);
  } catch {
    try {
      const raw = localStorage.getItem(`${LOCAL_BOOKS_PREFIX}${uid}`);
      return raw ? (JSON.parse(raw) as ComicBookRecord[]) : [];
    } catch {
      return [];
    }
  }
}

export async function saveComicBook(uid: string, book: ComicBookRecord, isDemo: boolean): Promise<void> {
  const cleanBook = stripUndefined({ ...book, uid, updatedAtMs: Date.now() });
  // Always mirror compact copy to localStorage for offline recovery
  try {
    const raw = localStorage.getItem(`${LOCAL_BOOKS_PREFIX}${uid}`);
    const list: ComicBookRecord[] = raw ? (JSON.parse(raw) as ComicBookRecord[]) : [];
    const next = [cleanBook, ...list.filter((b) => b.id !== cleanBook.id)].slice(0, 25);
    localStorage.setItem(`${LOCAL_BOOKS_PREFIX}${uid}`, JSON.stringify(next));
  } catch {
    // ignore
  }
  if (isDemo) return;
  try {
    const ref = doc(db, 'users', uid, 'comicProjects', cleanBook.id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        ...cleanBook,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...cleanBook,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch {
    // Local cache preserves work; surface in caller if needed
  }
}

export async function deleteComicBook(uid: string, bookId: string, isDemo: boolean): Promise<void> {
  try {
    const raw = localStorage.getItem(`${LOCAL_BOOKS_PREFIX}${uid}`);
    const list: ComicBookRecord[] = raw ? (JSON.parse(raw) as ComicBookRecord[]) : [];
    localStorage.setItem(`${LOCAL_BOOKS_PREFIX}${uid}`, JSON.stringify(list.filter((b) => b.id !== bookId)));
  } catch {
    // ignore
  }
  if (isDemo) return;
  try {
    await deleteDoc(doc(db, 'users', uid, 'comicProjects', bookId));
  } catch {
    // ignore
  }
}

export async function loadComicUniverses(uid: string, isDemo: boolean): Promise<ComicUniverse[]> {
  if (isDemo) {
    try {
      const raw = localStorage.getItem(`${LOCAL_UNIVERSES_PREFIX}${uid}`);
      return raw ? (JSON.parse(raw) as ComicUniverse[]) : [];
    } catch {
      return [];
    }
  }
  try {
    const q = query(
      collection(db, 'users', uid, 'comicUniverses'),
      orderBy('updatedAtMs', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ComicUniverse);
  } catch {
    try {
      const raw = localStorage.getItem(`${LOCAL_UNIVERSES_PREFIX}${uid}`);
      return raw ? (JSON.parse(raw) as ComicUniverse[]) : [];
    } catch {
      return [];
    }
  }
}

export async function saveComicUniverse(uid: string, universe: ComicUniverse, isDemo: boolean): Promise<void> {
  const cleanU = stripUndefined({ ...universe, uid, updatedAtMs: Date.now() });
  try {
    const raw = localStorage.getItem(`${LOCAL_UNIVERSES_PREFIX}${uid}`);
    const list: ComicUniverse[] = raw ? (JSON.parse(raw) as ComicUniverse[]) : [];
    localStorage.setItem(`${LOCAL_UNIVERSES_PREFIX}${uid}`, JSON.stringify([cleanU, ...list.filter((u) => u.id !== cleanU.id)].slice(0, 15)));
  } catch {
    // ignore
  }
  if (isDemo) return;
  try {
    const ref = doc(db, 'users', uid, 'comicUniverses', cleanU.id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, { ...cleanU, updatedAt: serverTimestamp() });
    } else {
      await setDoc(ref, { ...cleanU, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    }
  } catch {
    // ignore
  }
}

export async function deleteComicUniverse(uid: string, universeId: string, isDemo: boolean): Promise<void> {
  try {
    const raw = localStorage.getItem(`${LOCAL_UNIVERSES_PREFIX}${uid}`);
    const list: ComicUniverse[] = raw ? (JSON.parse(raw) as ComicUniverse[]) : [];
    localStorage.setItem(`${LOCAL_UNIVERSES_PREFIX}${uid}`, JSON.stringify(list.filter((u) => u.id !== universeId)));
  } catch {
    // ignore
  }
  if (isDemo) return;
  try {
    await deleteDoc(doc(db, 'users', uid, 'comicUniverses', universeId));
  } catch {
    // ignore
  }
}

export async function loadComicCollectionState(uid: string, isDemo: boolean): Promise<ComicCollectionState> {
  const empty: ComicCollectionState = {
    uid,
    favoriteBookIds: [],
    readingHistory: [],
    folders: [],
    updatedAtMs: Date.now(),
  };
  if (isDemo) {
    try {
      const raw = localStorage.getItem(`${LOCAL_COLLECTION_PREFIX}${uid}`);
      return raw ? (JSON.parse(raw) as ComicCollectionState) : empty;
    } catch {
      return empty;
    }
  }
  try {
    const ref = doc(db, 'users', uid, 'comicCollection', 'state');
    const snap = await getDoc(ref);
    return snap.exists() ? (snap.data() as ComicCollectionState) : empty;
  } catch {
    return empty;
  }
}

export async function saveComicCollectionState(
  uid: string,
  state: ComicCollectionState,
  isDemo: boolean
): Promise<void> {
  const clean = stripUndefined({ ...state, uid, updatedAtMs: Date.now() });
  try {
    localStorage.setItem(`${LOCAL_COLLECTION_PREFIX}${uid}`, JSON.stringify(clean));
  } catch {
    // ignore
  }
  if (isDemo) return;
  try {
    await setDoc(doc(db, 'users', uid, 'comicCollection', 'state'), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // ignore
  }
}

// Published Comics (teacher review + platform gallery)
export async function submitComicForPublishing(
  record: PublishedComicRecord,
  isDemo: boolean
): Promise<void> {
  const clean = stripUndefined(record);
  if (isDemo) {
    try {
      const raw = localStorage.getItem(LOCAL_PUBLISHED_KEY);
      const list: PublishedComicRecord[] = raw ? (JSON.parse(raw) as PublishedComicRecord[]) : [];
      localStorage.setItem(LOCAL_PUBLISHED_KEY, JSON.stringify([clean, ...list.filter((r) => r.id !== clean.id)].slice(0, 30)));
    } catch {
      // ignore
    }
    return;
  }
  await setDoc(doc(db, 'publishedComics', clean.id), {
    ...clean,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function loadPublishedComics(isDemo: boolean): Promise<PublishedComicRecord[]> {
  if (isDemo) {
    try {
      const raw = localStorage.getItem(LOCAL_PUBLISHED_KEY);
      return raw ? (JSON.parse(raw) as PublishedComicRecord[]) : [];
    } catch {
      return [];
    }
  }
  try {
    const q = query(collection(db, 'publishedComics'), orderBy('updatedAtMs', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PublishedComicRecord);
  } catch {
    return [];
  }
}

export async function reviewPublishedComic(
  publishedId: string,
  status: 'approved' | 'needs_revision' | 'published',
  teacherFeedback: string,
  reviewedBy: string,
  recognitionTags: string[],
  isDemo: boolean
): Promise<void> {
  if (isDemo) {
    try {
      const raw = localStorage.getItem(LOCAL_PUBLISHED_KEY);
      const list: PublishedComicRecord[] = raw ? (JSON.parse(raw) as PublishedComicRecord[]) : [];
      const next = list.map((r) =>
        r.id === publishedId ? { ...r, status, teacherFeedback, reviewedBy, recognitionTags, updatedAtMs: Date.now() } : r
      );
      localStorage.setItem(LOCAL_PUBLISHED_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    return;
  }
  await updateDoc(doc(db, 'publishedComics', publishedId), {
    status,
    teacherFeedback: teacherFeedback.slice(0, 800),
    reviewedBy: reviewedBy.slice(0, 80),
    recognitionTags: recognitionTags.slice(0, 6),
    updatedAtMs: Date.now(),
    updatedAt: serverTimestamp(),
  });
}

// Monthly Challenges & Competitions
export async function loadComicChallenges(isDemo: boolean): Promise<ComicChallengeRecord[]> {
  if (isDemo) {
    try {
      const raw = localStorage.getItem(LOCAL_CHALLENGES_KEY);
      return raw ? (JSON.parse(raw) as ComicChallengeRecord[]) : [];
    } catch {
      return [];
    }
  }
  try {
    const q = query(collection(db, 'comicChallenges'), orderBy('createdAtMs', 'desc'), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ComicChallengeRecord);
  } catch {
    return [];
  }
}

export async function createComicChallenge(challenge: ComicChallengeRecord, isDemo: boolean): Promise<void> {
  const clean = stripUndefined(challenge);
  if (isDemo) {
    try {
      const raw = localStorage.getItem(LOCAL_CHALLENGES_KEY);
      const list: ComicChallengeRecord[] = raw ? (JSON.parse(raw) as ComicChallengeRecord[]) : [];
      localStorage.setItem(LOCAL_CHALLENGES_KEY, JSON.stringify([clean, ...list].slice(0, 20)));
    } catch {
      // ignore
    }
    return;
  }
  await setDoc(doc(db, 'comicChallenges', clean.id), {
    ...clean,
    createdAt: serverTimestamp(),
  });
}

export async function submitComicChallengeEntry(entry: ComicChallengeEntry, isDemo: boolean): Promise<void> {
  const clean = stripUndefined(entry);
  if (isDemo) {
    try {
      const key = `${LOCAL_CHALLENGES_KEY}_entries_${clean.challengeId}`;
      const raw = localStorage.getItem(key);
      const list: ComicChallengeEntry[] = raw ? (JSON.parse(raw) as ComicChallengeEntry[]) : [];
      localStorage.setItem(key, JSON.stringify([clean, ...list.filter((e) => e.id !== clean.id)].slice(0, 40)));
    } catch {
      // ignore
    }
    return;
  }
  await setDoc(doc(db, 'comicChallenges', clean.challengeId, 'entries', clean.id), {
    ...clean,
    createdAt: serverTimestamp(),
  });
}

export async function loadComicChallengeEntries(
  challengeId: string,
  isDemo: boolean
): Promise<ComicChallengeEntry[]> {
  if (isDemo) {
    try {
      const raw = localStorage.getItem(`${LOCAL_CHALLENGES_KEY}_entries_${challengeId}`);
      return raw ? (JSON.parse(raw) as ComicChallengeEntry[]) : [];
    } catch {
      return [];
    }
  }
  try {
    const q = query(
      collection(db, 'comicChallenges', challengeId, 'entries'),
      orderBy('submittedAtMs', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ComicChallengeEntry);
  } catch {
    return [];
  }
}
