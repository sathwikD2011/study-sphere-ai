import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookImage,
  BookOpen,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  Film,
  GitBranch,
  Globe2,
  Heart,
  History,
  ImagePlus,
  Languages,
  Layers,
  Loader2,
  Plus,
  Printer,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Volume2,
  Wand2,
} from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../../data/verifiedSyllabi';
import { COMIC_THEME_PALETTES } from '../../lib/comicVideoExporter';
import {
  buildComicStoryDigest,
  clearComicAutosaveDraft,
  compressImageFileToDataUrl,
  createComicChallenge,
  deleteComicBook,
  deleteComicUniverse,
  exportComicJsonDownload,
  loadComicAutosaveDraft,
  loadComicBooks,
  loadComicChallengeEntries,
  loadComicChallenges,
  loadComicCollectionState,
  loadComicUniverses,
  loadComicVersionSnapshots,
  loadPanelImageLocal,
  loadPublishedComics,
  printComicEdition,
  reviewPublishedComic,
  saveComicAutosaveDraft,
  saveComicBook,
  saveComicCollectionState,
  saveComicUniverse,
  saveComicVersionSnapshot,
  savePanelImageLocal,
  submitComicChallengeEntry,
  submitComicForPublishing,
} from '../../lib/comicsStorageService';
import { fetchStudioTtsEntry, selectNaturalBrowserVoice, STUDIO_SPEECH_LANG_MAP } from '../../lib/studioAudio';
import { ComicAnimationStudio, ComicLearningConverter } from '../comics/ComicAnimationAndLearning';
import { ComicPanelRenderer } from '../comics/ComicPanelRenderer';
import { ComicChooseYourStory, ComicPublishingAndChallenges, ComicUniverseBuilder } from '../comics/ComicUniverseAndPublishing';
import type {
  ComicBackgroundTheme,
  ComicBookRecord,
  ComicBubbleKind,
  ComicCapabilitiesResponse,
  ComicChallengeEntry,
  ComicChallengeRecord,
  ComicCollectionState,
  ComicGenerationLogEntry,
  ComicGenre,
  ComicPageLayout,
  ComicPanel,
  ComicQualityReport,
  ComicSfxKind,
  ComicTranslationPack,
  ComicUniverse,
  ComicVersionSnapshot,
  PublishedComicRecord,
  StudyNote,
  SubjectSyllabus,
  SupportedLanguage,
  UserProfile,
} from '../../types/studySphere';

type ComicsTabId =
  | 'create'
  | 'editor'
  | 'animate'
  | 'universe'
  | 'branch'
  | 'translate'
  | 'learn'
  | 'quality'
  | 'collection'
  | 'publish';

const TABS: Array<{ id: ComicsTabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'create', label: 'Create & Read', icon: BookImage },
  { id: 'editor', label: 'Panel & Script', icon: Edit3 },
  { id: 'animate', label: 'Animation', icon: Film },
  { id: 'universe', label: 'Story Universe', icon: Globe2 },
  { id: 'branch', label: 'Choose-Story', icon: GitBranch },
  { id: 'translate', label: 'Translate', icon: Languages },
  { id: 'learn', label: 'Learning Pack', icon: BookOpen },
  { id: 'quality', label: 'Quality Audit', icon: CheckCircle2 },
  { id: 'collection', label: 'Collection', icon: Layers },
  { id: 'publish', label: 'Publish & Contests', icon: ShieldCheck },
];

interface ComicsStudioViewProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  isDemoMode: boolean;
  onSaveToNotes: (note: Omit<StudyNote, 'id' | 'uid' | 'createdAt' | 'updatedAt'>) => void;
}

export const ComicsStudioView: React.FC<ComicsStudioViewProps> = ({
  profile,
  syllabi,
  isDemoMode,
  onSaveToNotes,
}) => {
  const [tab, setTab] = useState<ComicsTabId>('create');
  const [caps, setCaps] = useState<ComicCapabilitiesResponse | null>(null);

  // Catalog / syllabus selector state
  const [subject, setSubject] = useState<string>(syllabi[0]?.subject || profile.subjects[0] || 'Science');
  const availableChapters = useMemo(() => {
    const sy = syllabi.find((s) => s.subject === subject) || syllabi[0];
    if (!sy) return [];
    return sy.units.flatMap((u) => u.chapters);
  }, [syllabi, subject]);
  const [chapterId, setChapterId] = useState<string>('');
  const selectedChapter = useMemo(
    () => availableChapters.find((c) => c.id === chapterId) || availableChapters[0] || null,
    [availableChapters, chapterId]
  );
  const [genre, setGenre] = useState<ComicGenre>('adventure');
  const [chapterCount, setChapterCount] = useState<number>(2);
  const [comicLang, setComicLang] = useState<SupportedLanguage>(profile.preferredLanguage || 'English');
  const [selectedUniverseId, setSelectedUniverseId] = useState<string | undefined>(undefined);

  // Data state
  const [books, setBooks] = useState<ComicBookRecord[]>([]);
  const [activeBook, setActiveBook] = useState<ComicBookRecord | null>(null);
  const [activePageIdx, setActivePageIdx] = useState(0);
  const [selectedPanelId, setSelectedPanelId] = useState<string | null>(null);
  const [universes, setUniverses] = useState<ComicUniverse[]>([]);
  const [collectionState, setCollectionState] = useState<ComicCollectionState>({
    uid: profile.uid,
    favoriteBookIds: [],
    readingHistory: [],
    folders: [],
    updatedAtMs: Date.now(),
  });
  const [versions, setVersions] = useState<ComicVersionSnapshot[]>([]);
  const [customImages, setCustomImages] = useState<Record<string, string>>({});
  const [publishedList, setPublishedList] = useState<PublishedComicRecord[]>([]);
  const [challenges, setChallenges] = useState<ComicChallengeRecord[]>([]);
  const [entriesByChallenge, setEntriesByChallenge] = useState<Record<string, ComicChallengeEntry[]>>({});

  // Recovery & autosave
  const [recoverableDraft, setRecoverableDraft] = useState<{ savedAtMs: number; book: ComicBookRecord } | null>(null);
  const [autosaveStatus, setAutosaveStatus] = useState<string>('Ready');

  // Accessibility state
  const [textScale, setTextScale] = useState(1);
  const [highContrast, setHighContrast] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  // Translation state
  const [targetLang, setTargetLang] = useState<SupportedLanguage>(profile.preferredLanguage === 'Telugu' ? 'English' : 'Telugu');
  const [bilingualMode, setBilingualMode] = useState(true);

  // Editor & Script Assistant state
  const [scriptMode, setScriptMode] = useState<'generate_dialogue' | 'improve_dialogue' | 'narration' | 'scene_description' | 'genre_rewrite'>('improve_dialogue');
  const [regenInstruction, setRegenInstruction] = useState('');
  const [newFolderName, setNewFolderName] = useState('');

  // Status / busy / error logs
  const [busyOp, setBusyOp] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorLog, setErrorLog] = useState<ComicGenerationLogEntry[]>([]);
  const [showLogs, setShowLogs] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const logEvent = useCallback((operation: string, status: ComicGenerationLogEntry['status'], message: string) => {
    setErrorLog((prev) => [
      { id: `log_${Date.now().toString(36)}`, operation, status, message, timestampMs: Date.now() },
      ...prev.slice(0, 24),
    ]);
  }, []);

  // Load capabilities & persisted state
  useEffect(() => {
    fetch('/api/comics/capabilities')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: ComicCapabilitiesResponse | null) => {
        if (d) setCaps(d);
      })
      .catch(() => undefined);

    void Promise.all([
      loadComicBooks(profile.uid, isDemoMode),
      loadComicUniverses(profile.uid, isDemoMode),
      loadComicCollectionState(profile.uid, isDemoMode),
      loadPublishedComics(isDemoMode),
      loadComicChallenges(isDemoMode),
    ]).then(([loadedBooks, loadedUnivs, loadedColl, loadedPub, loadedCh]) => {
      setBooks(loadedBooks);
      setUniverses(loadedUnivs);
      setCollectionState(loadedColl);
      setPublishedList(loadedPub);
      setChallenges(loadedCh);
      if (loadedBooks.length > 0) {
        setActiveBook(loadedBooks[0]);
      }
      const draft = loadComicAutosaveDraft(profile.uid);
      if (draft) setRecoverableDraft(draft);
    });
  }, [profile.uid, isDemoMode]);

  // Load custom IndexedDB panel images for active book
  useEffect(() => {
    if (!activeBook) return;
    const keys = activeBook.pages.flatMap((p) => p.panels.map((pl) => pl.customImageKey).filter(Boolean) as string[]);
    if (!keys.length) return;
    void Promise.all(keys.map(async (k) => [k, await loadPanelImageLocal(k)] as const)).then((pairs) => {
      setCustomImages((prev) => {
        const next = { ...prev };
        pairs.forEach(([k, v]) => {
          if (v) next[k] = v;
        });
        return next;
      });
    });
  }, [activeBook]);

  // Load version history when active book changes
  useEffect(() => {
    if (!activeBook) return;
    void loadComicVersionSnapshots(activeBook.id).then(setVersions);
  }, [activeBook?.id]);

  // Debounced autosave
  useEffect(() => {
    if (!activeBook) return;
    setAutosaveStatus('Autosaving...');
    const t = window.setTimeout(() => {
      saveComicAutosaveDraft(profile.uid, activeBook);
      void saveComicBook(profile.uid, activeBook, isDemoMode);
      setBooks((prev) => [activeBook, ...prev.filter((b) => b.id !== activeBook.id)].slice(0, 25));
      setAutosaveStatus(`Saved ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
    }, 1200);
    return () => window.clearTimeout(t);
  }, [activeBook, profile.uid, isDemoMode]);

  // Track reading history & progress
  const markPageRead = useCallback(
    (book: ComicBookRecord, pageNum: number) => {
      setCollectionState((prev) => {
        const entry = {
          bookId: book.id,
          title: book.title,
          lastPage: pageNum,
          totalPages: Math.max(1, book.pages.length),
          readAtMs: Date.now(),
        };
        const next: ComicCollectionState = {
          ...prev,
          readingHistory: [entry, ...prev.readingHistory.filter((h) => h.bookId !== book.id)].slice(0, 25),
          updatedAtMs: Date.now(),
        };
        void saveComicCollectionState(profile.uid, next, isDemoMode);
        return next;
      });
    },
    [profile.uid, isDemoMode]
  );

  // Read-aloud TTS helper reusing Study Sphere's /api/ai/tts + browser fallback
  const speakText = useCallback(
    async (text: string, voiceName: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr' = 'Kore') => {
      if (!text.trim()) return;
      try {
        audioRef.current?.pause();
        const entry = await fetchStudioTtsEntry(text, comicLang, 9_000, voiceName);
        if (entry) {
          const aud = new Audio(entry.blobUrl);
          audioRef.current = aud;
          await aud.play();
          return;
        }
      } catch {
        // fall through to browser speech
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(text);
        const langCode = STUDIO_SPEECH_LANG_MAP[comicLang] || 'en-IN';
        utt.lang = langCode;
        const voice = selectNaturalBrowserVoice(window.speechSynthesis.getVoices(), langCode, voiceName);
        if (voice) utt.voice = voice;
        window.speechSynthesis.speak(utt);
      }
    },
    [comicLang]
  );

  // Keyboard navigation (←/→ pages)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!activeBook || tab !== 'create') return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        setActivePageIdx((p) => {
          const next = Math.min(activeBook.pages.length - 1, p + 1);
          markPageRead(activeBook, next + 1);
          return next;
        });
      } else if (e.key === 'ArrowLeft') {
        setActivePageIdx((p) => Math.max(0, p - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeBook, tab, markPageRead]);

  const activeUniverse = useMemo(
    () => universes.find((u) => u.id === (activeBook?.universeId || selectedUniverseId)),
    [universes, activeBook?.universeId, selectedUniverseId]
  );

  const activePage = activeBook?.pages[activePageIdx] || activeBook?.pages[0];
  const selectedPanel: ComicPanel | null = useMemo(() => {
    if (!activeBook) return null;
    for (const pg of activeBook.pages) {
      const f = pg.panels.find((p) => p.id === selectedPanelId);
      if (f) return f;
    }
    return activePage?.panels[0] || null;
  }, [activeBook, activePage, selectedPanelId]);

  const updatePanel = useCallback(
    (panelId: string, updater: (p: ComicPanel) => ComicPanel) => {
      setActiveBook((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          updatedAtMs: Date.now(),
          pages: prev.pages.map((pg) => ({
            ...pg,
            panels: pg.panels.map((p) => (p.id === panelId ? updater(p) : p)),
          })),
        };
      });
    },
    []
  );

  const callJsonApi = async (url: string, body: Record<string, unknown>, opLabel: string) => {
    setBusyOp(opLabel);
    setStatusMsg(null);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = String(data?.error || `Request failed (${res.status})`);
        logEvent(opLabel, res.status === 429 ? 'rate_limited' : 'error', msg);
        setStatusMsg(msg);
        return null;
      }
      logEvent(opLabel, 'ok', 'Completed successfully.');
      return data;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error';
      logEvent(opLabel, 'error', msg);
      setStatusMsg(msg);
      return null;
    } finally {
      setBusyOp(null);
    }
  };

  // --- Handlers ---
  const handleGenerateBook = async () => {
    if (!selectedChapter) {
      setStatusMsg('Please choose a syllabus chapter first.');
      return;
    }
    const attachU = universes.find((u) => u.id === selectedUniverseId);
    const data = await callJsonApi(
      '/api/comics/generate-book',
      {
        board: profile.board,
        classLevel: profile.classLevel,
        subject,
        chapterTitle: selectedChapter.title,
        syllabusTopics: selectedChapter.topics.map((t) => t.title),
        genre,
        language: comicLang,
        chapterCount,
        universe: attachU,
      },
      'generate_book'
    );
    if (!data) return;
    const now = Date.now();
    const book: ComicBookRecord = {
      id: `comic_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      uid: profile.uid,
      authorName: profile.displayName || profile.nickname || 'Student Creator',
      schoolId: profile.schoolId,
      board: profile.board,
      classLevel: profile.classLevel,
      subject,
      chapterTitle: selectedChapter.title,
      title: data.title,
      subtitle: data.subtitle,
      coverTheme: data.coverTheme,
      coverDescription: data.coverDescription,
      genre: data.genre,
      language: data.language,
      universeId: attachU?.id,
      universeName: attachU?.name,
      introduction: data.introduction,
      endingNote: data.endingNote,
      tableOfContents: data.tableOfContents || [],
      chapters: data.chapters || [],
      pages: data.pages || [],
      shareVisibility: 'private',
      publishStatus: 'draft',
      copyrightNotice: `© ${new Date().getFullYear()} ${profile.displayName || 'Student Author'} — Created on Study Sphere.`,
      ownershipDeclaration: 'Author retains full creative ownership; Study Sphere holds an educational display license only.',
      createdAtMs: now,
      updatedAtMs: now,
    };
    setActiveBook(book);
    setActivePageIdx(0);
    setSelectedPanelId(book.pages[0]?.panels[0]?.id || null);
    setRecoverableDraft(null);
    await saveComicVersionSnapshot(book, 'Initial AI Generation');
    setVersions(await loadComicVersionSnapshots(book.id));
    markPageRead(book, 1);
    setStatusMsg(`Created "${book.title}" with ${book.pages.length} chapter pages.`);
  };

  const handleGenerateUniverse = async (concept: string, uGenre: ComicGenre) => {
    const data = await callJsonApi(
      '/api/comics/generate-universe',
      { concept, subject, classLevel: profile.classLevel, genre: uGenre, language: comicLang },
      'generate_universe'
    );
    if (!data) return;
    const u: ComicUniverse = {
      id: `univ_${Date.now().toString(36)}`,
      uid: profile.uid,
      name: data.name,
      tagline: data.tagline,
      worldDescription: data.worldDescription,
      genre: data.genre,
      storyRules: data.storyRules || [],
      locations: data.locations || [],
      timeline: data.timeline || [],
      characters: data.characters || [],
      linkedBookIds: [],
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    };
    await saveComicUniverse(profile.uid, u, isDemoMode);
    setUniverses((prev) => [u, ...prev]);
    setSelectedUniverseId(u.id);
    setStatusMsg(`Universe "${u.name}" created and attached.`);
  };

  const handleScriptAssist = async () => {
    if (!selectedPanel || !activeBook) return;
    const currentScript = selectedPanel.bubbles.map((b) => `${b.speaker}: ${b.text}`).join('\n');
    const data = await callJsonApi(
      '/api/comics/script-assistant',
      {
        mode: scriptMode,
        currentScript,
        context: `${activeBook.subject} — ${activeBook.chapterTitle}. Scene: ${selectedPanel.sceneDescription}`,
        genre: activeBook.genre,
        language: activeBook.language,
      },
      'script_assistant'
    );
    if (!data) return;
    await saveComicVersionSnapshot(activeBook, `Before script edit (${selectedPanel.title})`);
    updatePanel(selectedPanel.id, (p) => ({
      ...p,
      caption: data.revisedCaption || p.caption,
      narrationText: data.revisedNarration || p.narrationText,
      sceneDescription: data.sceneDescription || p.sceneDescription,
      bubbles:
        Array.isArray(data.dialogueLines) && data.dialogueLines.length
          ? data.dialogueLines.map((l: { speaker: string; text: string; kind: ComicBubbleKind }, i: number) => ({
              id: `bub_${Date.now().toString(36)}_${i}`,
              speaker: l.speaker,
              text: l.text,
              kind: l.kind,
              xPct: i === 0 ? 28 : i === 1 ? 72 : 50,
              yPct: i === 2 ? 42 : 24,
              tailDir: i === 0 ? 'left' : 'right',
            }))
          : p.bubbles,
    }));
    setStatusMsg(data.editorNote || 'Script updated.');
  };

  const handleRegeneratePanel = async (panel: ComicPanel, customPrompt?: string) => {
    if (!activeBook) return;
    const data = await callJsonApi(
      '/api/comics/regenerate-panel',
      {
        panel,
        instruction: customPrompt || regenInstruction || 'Boost clarity, dialogue energy, and scientific accuracy.',
        subject: activeBook.subject,
        chapterTitle: activeBook.chapterTitle,
        language: activeBook.language,
        universe: activeUniverse,
      },
      'regenerate_panel'
    );
    if (!data) return;
    await saveComicVersionSnapshot(activeBook, `Before regenerating ${panel.title}`);
    updatePanel(panel.id, (p) => ({
      ...p,
      title: data.title || p.title,
      sceneDescription: data.sceneDescription || p.sceneDescription,
      backgroundTheme: data.backgroundTheme || p.backgroundTheme,
      mood: data.mood || p.mood,
      caption: data.caption || p.caption,
      sfxText: data.sfxText || p.sfxText,
      sfxSound: data.sfxSound || p.sfxSound,
      narrationText: data.narrationText || p.narrationText,
      factCheckNote: data.factCheckNote || p.factCheckNote,
      characterNames: data.characterNames?.length ? data.characterNames : p.characterNames,
      bubbles: data.bubbles?.length ? data.bubbles : p.bubbles,
    }));
    setStatusMsg(`Regenerated panel "${panel.title}".`);
  };

  const handleBranching = async () => {
    if (!activeBook) return;
    const data = await callJsonApi(
      '/api/comics/branching-story',
      {
        chapterTitle: activeBook.chapterTitle,
        subject: activeBook.subject,
        classLevel: activeBook.classLevel,
        genre: activeBook.genre,
        language: activeBook.language,
        bookTitle: activeBook.title,
      },
      'branching_story'
    );
    if (!data) return;
    setActiveBook((prev) => (prev ? { ...prev, branchingStory: data } : prev));
    setStatusMsg('Interactive Choose-Your-Story paths generated.');
  };

  const handleTranslate = async () => {
    if (!activeBook) return;
    const panels = activeBook.pages.flatMap((p) => p.panels);
    const data = await callJsonApi(
      '/api/comics/translate',
      {
        targetLanguage: targetLang,
        title: activeBook.title,
        introduction: activeBook.introduction,
        endingNote: activeBook.endingNote,
        panels,
      },
      'translate_comic'
    );
    if (!data) return;
    setActiveBook((prev) =>
      prev
        ? {
            ...prev,
            translations: { ...(prev.translations || {}), [targetLang]: data as ComicTranslationPack },
          }
        : prev
    );
    setStatusMsg(`Translated comic into ${targetLang} with bilingual vocabulary.`);
  };

  const handleConvertLearning = async () => {
    if (!activeBook) return;
    const data = await callJsonApi(
      '/api/comics/convert-learning',
      {
        title: activeBook.title,
        subject: activeBook.subject,
        chapterTitle: activeBook.chapterTitle,
        language: activeBook.language,
        storyDigest: buildComicStoryDigest(activeBook),
      },
      'convert_learning'
    );
    if (!data) return;
    setActiveBook((prev) => (prev ? { ...prev, learningBundle: data } : prev));
    setStatusMsg('Comic converted into full Study Pack (Notes, Mind Map, Flashcards, Quiz, Slides, Revision).');
  };

  const handleQualityAudit = async () => {
    if (!activeBook) return;
    const data = await callJsonApi(
      '/api/comics/quality-check',
      {
        subject: activeBook.subject,
        classLevel: activeBook.classLevel,
        chapterTitle: activeBook.chapterTitle,
        storyDigest: buildComicStoryDigest(activeBook),
      },
      'quality_check'
    );
    if (!data) return;
    setActiveBook((prev) => (prev ? { ...prev, qualityReport: data as ComicQualityReport } : prev));
    setStatusMsg(`Quality Audit complete — Score ${data.overallScore}/100.`);
  };

  const handleUploadPanelImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedPanel) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      const imageKey = `img_${selectedPanel.id}_${Date.now().toString(36)}`;
      await savePanelImageLocal(imageKey, dataUrl);
      setCustomImages((prev) => ({ ...prev, [imageKey]: dataUrl }));
      updatePanel(selectedPanel.id, (p) => ({ ...p, customImageKey: imageKey }));
      setStatusMsg('Custom panel artwork uploaded & saved locally.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const toggleFavorite = (bookId: string) => {
    setCollectionState((prev) => {
      const has = prev.favoriteBookIds.includes(bookId);
      const next: ComicCollectionState = {
        ...prev,
        favoriteBookIds: has ? prev.favoriteBookIds.filter((id) => id !== bookId) : [bookId, ...prev.favoriteBookIds],
        updatedAtMs: Date.now(),
      };
      void saveComicCollectionState(profile.uid, next, isDemoMode);
      return next;
    });
  };

  const activeTranslation = activeBook?.translations?.[targetLang];

  return (
    <div className="space-y-4">
      {/* Header & Honest Capabilities Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <BookImage className="w-5 h-5 text-indigo-500" /> AI Comics &amp; Digital Storytelling Studio
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Syllabus-grounded comic books, reusable Story Universes, browser WebM animations, Choose-Your-Story branches, bilingual translations &amp; learning packs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 tabular-nums">{autosaveStatus}</span>
            <button
              type="button"
              onClick={() => setShowLogs((v) => !v)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold"
            >
              Logs ({errorLog.length})
            </button>
            <button
              type="button"
              onClick={() => setHighContrast((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg border font-semibold inline-flex items-center gap-1 ${
                highContrast
                  ? 'border-yellow-400 bg-black text-yellow-200'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Eye className="w-3.5 h-3.5" /> Contrast
            </button>
            <select
              aria-label="Comic text size"
              value={String(textScale)}
              onChange={(e) => setTextScale(Number(e.target.value))}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5 text-xs"
            >
              <option value="0.95">Text S</option>
              <option value="1">Text M</option>
              <option value="1.2">Text L</option>
              <option value="1.38">Text XL</option>
            </select>
            {activeBook && (
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold"
              >
                Transcript
              </button>
            )}
          </div>
        </div>

        {/* Service honesty banner */}
        {caps && (
          <div className="text-[11px] text-slate-600 dark:text-slate-400 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 dark:border-slate-800 pt-2">
            <span>AI Scripting: <strong className={caps.aiTextAvailable ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}>{caps.aiTextAvailable ? 'Active' : 'Offline'}</strong></span>
            <span>Read-Aloud TTS: <strong className="text-emerald-600 dark:text-emerald-400">{caps.ttsAvailable ? 'Gemini + Browser' : 'Browser'}</strong></span>
            <span>Animation Export: <strong className="text-emerald-600 dark:text-emerald-400">Browser WebM</strong></span>
            <span>Panel Art: <strong className="text-slate-800 dark:text-slate-200">Editable SVG/Canvas + Image Upload</strong> (paid cloud image-gen &amp; Veo disabled)</span>
          </div>
        )}

        {/* Recovery banner */}
        {recoverableDraft && recoverableDraft.book.id !== activeBook?.id && (
          <div className="rounded-xl border border-amber-400 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
            <span className="inline-flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Unfinished draft found: <strong>{recoverableDraft.book.title}</strong> ({new Date(recoverableDraft.savedAtMs).toLocaleString()})
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveBook(recoverableDraft.book);
                  setRecoverableDraft(null);
                  setStatusMsg('Recovered unfinished draft.');
                }}
                className="px-2.5 py-1 rounded bg-amber-600 text-white font-semibold"
              >
                Restore
              </button>
              <button
                type="button"
                onClick={() => {
                  clearComicAutosaveDraft(profile.uid);
                  setRecoverableDraft(null);
                }}
                className="px-2.5 py-1 rounded border border-amber-600/40 font-semibold"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {statusMsg && (
          <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 px-3 py-2 text-xs text-indigo-900 dark:text-indigo-200 flex items-center justify-between gap-2">
            <span>{statusMsg}</span>
            <button type="button" onClick={() => setStatusMsg(null)} className="underline">Dismiss</button>
          </div>
        )}

        {showLogs && (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 max-h-40 overflow-y-auto text-[11px] space-y-1">
            <div className="font-bold text-slate-700 dark:text-slate-300">Generation &amp; Export Event Log</div>
            {errorLog.length === 0 ? (
              <div className="text-slate-500">No operations recorded yet this session.</div>
            ) : (
              errorLog.map((l) => (
                <div key={l.id} className="flex items-center justify-between gap-2">
                  <span>
                    <strong className={l.status === 'ok' ? 'text-emerald-600' : 'text-rose-500'}>[{l.status}]</strong> {l.operation}: {l.message}
                  </span>
                  <span className="text-slate-400 tabular-nums shrink-0">{new Date(l.timestampMs).toLocaleTimeString()}</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex gap-1 overflow-x-auto pb-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`shrink-0 whitespace-nowrap px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                  tab === t.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Accessible Transcript Drawer */}
      {showTranscript && activeBook && (
        <div className="rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white">Accessible Screen-Reader Transcript</h3>
            <button
              type="button"
              onClick={() => speakText(buildComicStoryDigest(activeBook).slice(0, 950))}
              className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-semibold inline-flex items-center gap-1"
            >
              <Volume2 className="w-3.5 h-3.5" /> Read Full Summary
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-sans leading-relaxed text-slate-700 dark:text-slate-300 max-h-60 overflow-y-auto">
            {buildComicStoryDigest(activeBook)}
          </pre>
        </div>
      )}

      {/* TAB 1: CREATE & READ MULTI-CHAPTER COMIC BOOK */}
      {tab === 'create' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
              <select
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setChapterId('');
                }}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
              >
                {syllabi.map((s) => (
                  <option key={s.subject} value={s.subject}>{s.subject}</option>
                ))}
              </select>
              <select
                value={selectedChapter?.id || ''}
                onChange={(e) => setChapterId(e.target.value)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs lg:col-span-2"
              >
                {availableChapters.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value as ComicGenre)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
              >
                <option value="adventure">Adventure</option>
                <option value="sci_fi">Sci-Fi</option>
                <option value="mystery">Mystery</option>
                <option value="historical">Historical</option>
                <option value="fantasy">Fantasy</option>
                <option value="superhero_edu">Superhero Edu</option>
                <option value="everyday_school">School Life</option>
              </select>
              <select
                value={comicLang}
                onChange={(e) => setComicLang(e.target.value as SupportedLanguage)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
              >
                {LANGUAGE_OPTIONS.map((l) => (
                  <option key={l.id} value={l.id}>{l.label}</option>
                ))}
              </select>
              <select
                value={String(chapterCount)}
                onChange={(e) => setChapterCount(Number(e.target.value))}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
              >
                <option value="1">1 Chapter</option>
                <option value="2">2 Chapters</option>
                <option value="3">3 Chapters</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <select
                  value={selectedUniverseId || ''}
                  onChange={(e) => setSelectedUniverseId(e.target.value || undefined)}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                >
                  <option value="">No Attached Universe (Fresh Cast)</option>
                  {universes.map((u) => (
                    <option key={u.id} value={u.id}>Universe: {u.name}</option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                disabled={Boolean(busyOp)}
                onClick={handleGenerateBook}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                {busyOp === 'generate_book' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {busyOp === 'generate_book' ? 'Creating Comic Book...' : 'Generate Multi-Chapter Comic'}
              </button>
            </div>
          </div>

          {activeBook ? (
            <div className="space-y-4">
              {/* Cover + TOC */}
              <div
                className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 p-5 text-slate-900 shadow-sm"
                style={{
                  background: `linear-gradient(135deg, ${(COMIC_THEME_PALETTES[activeBook.coverTheme] || COMIC_THEME_PALETTES.space_cosmos).skyTop}, ${(COMIC_THEME_PALETTES[activeBook.coverTheme] || COMIC_THEME_PALETTES.space_cosmos).skyBottom})`,
                }}
              >
                <div className="bg-white/92 backdrop-blur-sm rounded-xl p-4 border border-slate-900/20 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                        Class {activeBook.classLevel} {activeBook.subject} · {activeBook.board} · {activeBook.genre.replace('_', ' ')}
                      </div>
                      <h3 className="text-2xl font-black text-slate-900">{activeBook.title}</h3>
                      <p className="text-sm font-medium text-slate-700">{activeBook.subtitle}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleFavorite(activeBook.id)}
                        className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-rose-50"
                        aria-label="Toggle favorite"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            collectionState.favoriteBookIds.includes(activeBook.id)
                              ? 'fill-rose-500 text-rose-500'
                              : 'text-slate-600'
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => printComicEdition(activeBook, activeTranslation ? targetLang : undefined)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Printer className="w-3.5 h-3.5" /> Print Edition
                      </button>
                      <button
                        type="button"
                        onClick={() => exportComicJsonDownload(activeBook)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" /> Digital JSON
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{activeBook.introduction}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activeBook.tableOfContents.map((t) => (
                      <button
                        key={t.chapterNumber}
                        type="button"
                        onClick={() => {
                          setActivePageIdx(Math.max(0, t.startPage - 1));
                          markPageRead(activeBook, t.startPage);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold tabular-nums hover:bg-indigo-700"
                      >
                        Ch.{t.chapterNumber}: {t.title} (p.{t.startPage})
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Active Page Panels */}
              {activePage && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      Chapter {activePage.chapterNumber}: {activePage.chapterTitle}
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        disabled={activePageIdx <= 0}
                        onClick={() => setActivePageIdx((p) => Math.max(0, p - 1))}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40"
                      >
                        Prev Page
                      </button>
                      <span className="font-bold tabular-nums">
                        Page {activePage.pageNumber} / {activeBook.pages.length}
                      </span>
                      <button
                        type="button"
                        disabled={activePageIdx >= activeBook.pages.length - 1}
                        onClick={() => {
                          const next = Math.min(activeBook.pages.length - 1, activePageIdx + 1);
                          setActivePageIdx(next);
                          markPageRead(activeBook, next + 1);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40"
                      >
                        Next Page
                      </button>
                    </div>
                  </div>

                  <div
                    className={`grid gap-3 ${
                      activePage.layout === 'splash_1'
                        ? 'grid-cols-1'
                        : activePage.layout === 'strip_3'
                          ? 'grid-cols-1 md:grid-cols-3'
                          : 'grid-cols-1 md:grid-cols-2'
                    }`}
                  >
                    {activePage.panels.map((pnl, idx) => (
                      <div
                        key={pnl.id}
                        className={activePage.layout === 'hero_plus_2' && idx === 0 ? 'md:col-span-2' : ''}
                      >
                        <ComicPanelRenderer
                          panel={pnl}
                          characters={activeUniverse?.characters}
                          customImageUrl={pnl.customImageKey ? customImages[pnl.customImageKey] : undefined}
                          translation={activeTranslation?.panelTranslations?.[pnl.id]}
                          bilingualMode={bilingualMode && Boolean(activeTranslation)}
                          highContrast={highContrast}
                          textScale={textScale}
                          selected={selectedPanel?.id === pnl.id}
                          onSelect={() => setSelectedPanelId(pnl.id)}
                          onSpeakPanel={(p) =>
                            speakText(p.narrationText || p.bubbles.map((b) => `${b.speaker}: ${b.text}`).join('. '))
                          }
                        />
                      </div>
                    ))}
                  </div>

                  {activePageIdx === activeBook.pages.length - 1 && (
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs text-slate-700 dark:text-slate-300">
                      <strong>Ending Note:</strong> {activeBook.endingNote}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-2 text-slate-600 dark:text-slate-400">
              <BookImage className="w-8 h-8 mx-auto text-indigo-400" />
              <div className="text-sm font-semibold text-slate-900 dark:text-white">Pick a syllabus chapter and generate your first multi-chapter comic book.</div>
              <p className="text-xs">Every comic saves automatically, works with Story Universes, and converts into animations and study packs.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DRAWING, PANEL LAYOUT & SCRIPT EDITOR */}
      {tab === 'editor' && (
        activeBook && selectedPanel && activePage ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">Live Panel Preview</span>
                  <select
                    value={activePage.layout}
                    onChange={(e) => {
                      const lay = e.target.value as ComicPageLayout;
                      setActiveBook((prev) =>
                        prev
                          ? {
                              ...prev,
                              pages: prev.pages.map((pg) => (pg.id === activePage.id ? { ...pg, layout: lay } : pg)),
                            }
                          : prev
                      );
                    }}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-xs"
                  >
                    <option value="hero_plus_2">Layout: Hero + 2</option>
                    <option value="2x2">Layout: 2×2 Grid</option>
                    <option value="strip_3">Layout: 3-Panel Strip</option>
                    <option value="split_2">Layout: Split 2</option>
                    <option value="splash_1">Layout: Full Splash</option>
                  </select>
                </div>

                <ComicPanelRenderer
                  panel={selectedPanel}
                  characters={activeUniverse?.characters}
                  customImageUrl={selectedPanel.customImageKey ? customImages[selectedPanel.customImageKey] : undefined}
                  highContrast={highContrast}
                  textScale={textScale}
                  onSpeakPanel={(p) => speakText(p.narrationText || p.caption)}
                />

                <div className="flex flex-wrap gap-1.5">
                  {activePage.panels.map((p, i) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPanelId(p.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        selectedPanel.id === p.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Panel {i + 1}
                    </button>
                  ))}
                  <label className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800">
                    <ImagePlus className="w-3.5 h-3.5" /> Upload Art
                    <input type="file" accept="image/*" className="hidden" onChange={handleUploadPanelImage} />
                  </label>
                </div>

                {/* Single-panel AI regeneration */}
                <div className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <input
                    value={regenInstruction}
                    onChange={(e) => setRegenInstruction(e.target.value)}
                    placeholder="Revise this panel (e.g. add Ohm's Law formula)..."
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    disabled={Boolean(busyOp)}
                    onClick={() => handleRegeneratePanel(selectedPanel)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${busyOp === 'regenerate_panel' ? 'animate-spin' : ''}`} /> Revise
                  </button>
                </div>
              </div>

              {/* Script Studio AI Helper */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
                <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Wand2 className="w-4 h-4 text-indigo-500" /> AI Dialogue &amp; Script Studio
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={scriptMode}
                    onChange={(e) => setScriptMode(e.target.value as typeof scriptMode)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                  >
                    <option value="improve_dialogue">Improve Dialogue</option>
                    <option value="generate_dialogue">Generate New Conversation</option>
                    <option value="narration">Write Narration &amp; Caption</option>
                    <option value="scene_description">Enhance Scene Direction</option>
                    <option value="genre_rewrite">Rewrite for Genre</option>
                  </select>
                  <button
                    type="button"
                    disabled={Boolean(busyOp)}
                    onClick={handleScriptAssist}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    {busyOp === 'script_assistant' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    Apply AI Script Edit
                  </button>
                </div>
              </div>
            </div>

            {/* Manual Drawing & Text Controls */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="font-semibold">Background Theme</span>
                  <select
                    value={selectedPanel.backgroundTheme}
                    onChange={(e) => updatePanel(selectedPanel.id, (p) => ({ ...p, backgroundTheme: e.target.value as ComicBackgroundTheme }))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5"
                  >
                    {Object.entries(COMIC_THEME_PALETTES).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">SFX Sound</span>
                  <select
                    value={selectedPanel.sfxSound}
                    onChange={(e) => updatePanel(selectedPanel.id, (p) => ({ ...p, sfxSound: e.target.value as ComicSfxKind }))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5"
                  >
                    {['none', 'pop', 'whoosh', 'chime', 'zap', 'thunder', 'sparkle'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="font-semibold">SFX Lettering</span>
                  <input
                    value={selectedPanel.sfxText}
                    onChange={(e) => updatePanel(selectedPanel.id, (p) => ({ ...p, sfxText: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">Panel Caption</span>
                  <input
                    value={selectedPanel.caption}
                    onChange={(e) => updatePanel(selectedPanel.id, (p) => ({ ...p, caption: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5"
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-semibold">Narration Voice-Over</span>
                <textarea
                  rows={2}
                  value={selectedPanel.narrationText}
                  onChange={(e) => updatePanel(selectedPanel.id, (p) => ({ ...p, narrationText: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5"
                />
              </label>

              {/* Speech Bubbles */}
              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="font-bold">Speech Bubbles ({selectedPanel.bubbles.length})</span>
                  <button
                    type="button"
                    onClick={() =>
                      updatePanel(selectedPanel.id, (p) => ({
                        ...p,
                        bubbles: [
                          ...p.bubbles,
                          {
                            id: `bub_${Date.now().toString(36)}`,
                            speaker: p.characterNames[0] || 'Hero',
                            text: 'New dialogue line!',
                            kind: 'speech',
                            xPct: 50,
                            yPct: 48,
                            tailDir: 'left',
                          },
                        ],
                      }))
                    }
                    className="px-2 py-1 rounded bg-slate-900 dark:bg-indigo-600 text-white font-semibold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Bubble
                  </button>
                </div>
                {selectedPanel.bubbles.map((b) => (
                  <div key={b.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 space-y-2 bg-slate-50 dark:bg-slate-800/40">
                    <div className="flex gap-2">
                      <input
                        value={b.speaker}
                        onChange={(e) =>
                          updatePanel(selectedPanel.id, (p) => ({
                            ...p,
                            bubbles: p.bubbles.map((x) => (x.id === b.id ? { ...x, speaker: e.target.value } : x)),
                          }))
                        }
                        className="w-28 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1"
                      />
                      <select
                        value={b.kind}
                        onChange={(e) =>
                          updatePanel(selectedPanel.id, (p) => ({
                            ...p,
                            bubbles: p.bubbles.map((x) => (x.id === b.id ? { ...x, kind: e.target.value as ComicBubbleKind } : x)),
                          }))
                        }
                        className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1"
                      >
                        <option value="speech">Speech</option>
                        <option value="thought">Thought</option>
                        <option value="shout">Shout</option>
                        <option value="whisper">Whisper</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          updatePanel(selectedPanel.id, (p) => ({
                            ...p,
                            bubbles: p.bubbles.filter((x) => x.id !== b.id),
                          }))
                        }
                        className="ml-auto p-1 text-rose-500"
                        aria-label="Remove bubble"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      value={b.text}
                      onChange={(e) =>
                        updatePanel(selectedPanel.id, (p) => ({
                          ...p,
                          bubbles: p.bubbles.map((x) => (x.id === b.id ? { ...x, text: e.target.value } : x)),
                        }))
                      }
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1"
                    />
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <label className="flex items-center gap-2">
                        X:
                        <input
                          type="range"
                          min={18}
                          max={82}
                          value={b.xPct}
                          onChange={(e) =>
                            updatePanel(selectedPanel.id, (p) => ({
                              ...p,
                              bubbles: p.bubbles.map((x) => (x.id === b.id ? { ...x, xPct: Number(e.target.value) } : x)),
                            }))
                          }
                          className="flex-1"
                        />
                      </label>
                      <label className="flex items-center gap-2">
                        Y:
                        <input
                          type="range"
                          min={26}
                          max={72}
                          value={b.yPct}
                          onChange={(e) =>
                            updatePanel(selectedPanel.id, (p) => ({
                              ...p,
                              bubbles: p.bubbles.map((x) => (x.id === b.id ? { ...x, yPct: Number(e.target.value) } : x)),
                            }))
                          }
                          className="flex-1"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={async () => {
                  const snap = await saveComicVersionSnapshot(activeBook, 'Manual Checkpoint');
                  setVersions((prev) => [snap, ...prev]);
                  setStatusMsg('Saved version checkpoint.');
                }}
                className="w-full py-2 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" /> Save Version Checkpoint
              </button>
            </div>
          </div>
        ) : (
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500">
            Generate or open a comic book first to edit panels, bubbles, backgrounds, and dialogue scripts.
          </div>
        )
      )}

      {/* TAB 3: ANIMATION STUDIO */}
      {tab === 'animate' &&
        (activeBook ? (
          <ComicAnimationStudio
            book={activeBook}
            characters={activeUniverse?.characters || []}
            customImages={customImages}
            language={comicLang}
            onSpeakText={speakText}
            onLogEvent={logEvent}
          />
        ) : (
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500">
            Generate or open a comic book first to animate scenes and export WebM video.
          </div>
        ))}

      {/* TAB 4: STORY UNIVERSE BUILDER */}
      {tab === 'universe' && (
        <ComicUniverseBuilder
          universes={universes}
          selectedUniverseId={selectedUniverseId}
          busy={busyOp === 'generate_universe'}
          defaultSubject={subject}
          defaultGenre={genre}
          onSelectUniverse={setSelectedUniverseId}
          onGenerateUniverse={handleGenerateUniverse}
          onDeleteUniverse={async (id) => {
            await deleteComicUniverse(profile.uid, id, isDemoMode);
            setUniverses((prev) => prev.filter((u) => u.id !== id));
            if (selectedUniverseId === id) setSelectedUniverseId(undefined);
          }}
        />
      )}

      {/* TAB 5: CHOOSE-YOUR-STORY */}
      {tab === 'branch' &&
        (activeBook ? (
          <ComicChooseYourStory book={activeBook} busy={busyOp === 'branching_story'} onGenerateBranching={handleBranching} />
        ) : (
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500">
            Open a comic book first to generate interactive branching paths.
          </div>
        ))}

      {/* TAB 6: TRANSLATION & BILINGUAL STUDIO */}
      {tab === 'translate' &&
        (activeBook ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Languages className="w-4 h-4 text-indigo-500" /> Comic Translation &amp; Bilingual Studio
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Preserve educational meaning across all 11 supported languages with bilingual reading &amp; glossary.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value as SupportedLanguage)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs"
                >
                  {LANGUAGE_OPTIONS.map((l) => (
                    <option key={l.id} value={l.id}>{l.label}</option>
                  ))}
                </select>
                <label className="text-xs flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={bilingualMode} onChange={(e) => setBilingualMode(e.target.checked)} />
                  Bilingual View
                </label>
                <button
                  type="button"
                  disabled={busyOp === 'translate_comic'}
                  onClick={handleTranslate}
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  {busyOp === 'translate_comic' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Languages className="w-3.5 h-3.5" />}
                  Translate to {targetLang}
                </button>
              </div>
            </div>

            {activeTranslation ? (
              <div className="space-y-4">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs space-y-1">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{activeTranslation.translatedTitle}</div>
                  <p className="text-slate-700 dark:text-slate-300">{activeTranslation.translatedIntro}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeBook.pages.flatMap((p) => p.panels).slice(0, 6).map((pnl) => (
                    <ComicPanelRenderer
                      key={pnl.id}
                      panel={pnl}
                      characters={activeUniverse?.characters}
                      translation={activeTranslation.panelTranslations[pnl.id]}
                      bilingualMode={bilingualMode}
                      highContrast={highContrast}
                      textScale={textScale}
                      compact
                    />
                  ))}
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Bilingual Vocabulary Glossary</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                    {activeTranslation.vocabulary.map((v, i) => (
                      <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 text-xs">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {v.term} → <span className="text-indigo-600 dark:text-indigo-400">{v.translation}</span>
                        </div>
                        <div className="text-slate-600 dark:text-slate-400 mt-0.5">{v.meaning}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-slate-500">
                Choose a target language and click &ldquo;Translate&rdquo; to generate bilingual panels and vocabulary.
              </div>
            )}
          </div>
        ) : (
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500">
            Open a comic book first to translate dialogue and captions.
          </div>
        ))}

      {/* TAB 7: COMIC-TO-LEARNING CONVERTER */}
      {tab === 'learn' &&
        (activeBook ? (
          <ComicLearningConverter
            book={activeBook}
            busy={busyOp === 'convert_learning'}
            onConvert={handleConvertLearning}
            onSaveToNotes={onSaveToNotes}
          />
        ) : (
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500">
            Open a comic book first to convert it into study notes, flashcards, mind maps, quizzes &amp; slides.
          </div>
        ))}

      {/* TAB 8: QUALITY AUDIT SYSTEM */}
      {tab === 'quality' &&
        (activeBook ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Comic Quality &amp; Continuity Audit
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Checks character consistency, story continuity, dialogue proofreading, educational fact accuracy, and readability.
                </p>
              </div>
              <button
                type="button"
                disabled={busyOp === 'quality_check'}
                onClick={handleQualityAudit}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                {busyOp === 'quality_check' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                Run Full Quality Audit
              </button>
            </div>
            {activeBook.qualityReport ? (
              <div className="space-y-3">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-700 dark:text-slate-300">{activeBook.qualityReport.summary}</p>
                  <div className="text-2xl font-black tabular-nums text-indigo-600 dark:text-indigo-400 shrink-0">
                    {activeBook.qualityReport.overallScore}/100
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeBook.qualityReport.checks.map((ck, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 dark:text-white">{ck.label}</span>
                        <span
                          className={`font-bold tabular-nums ${
                            ck.status === 'pass'
                              ? 'text-emerald-600'
                              : ck.status === 'warning'
                                ? 'text-amber-600'
                                : 'text-rose-600'
                          }`}
                        >
                          {ck.score}/100 · {ck.status}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400">{ck.finding}</p>
                      <p className="text-indigo-700 dark:text-indigo-300"><strong>Fix:</strong> {ck.suggestedFix}</p>
                      {ck.panelId && (
                        <button
                          type="button"
                          onClick={() => {
                            const target = activeBook.pages.flatMap((p) => p.panels).find((pl) => pl.id === ck.panelId);
                            if (target) void handleRegeneratePanel(target, ck.suggestedFix);
                          }}
                          className="text-[11px] font-semibold underline text-indigo-600 dark:text-indigo-400"
                        >
                          Auto-Regenerate Flagged Panel
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-slate-500">Run an audit to verify facts, continuity, dialogue, and readability.</div>
            )}
          </div>
        ) : (
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500">
            Open a comic book first to run quality checks.
          </div>
        ))}

      {/* TAB 9: PERSONAL COLLECTION, READING HISTORY, SHARING & VERSION HISTORY */}
      {tab === 'collection' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-500" /> Personal Comic Collection ({books.length})
              </h3>
              <div className="flex gap-2">
                <input
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="New folder name..."
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs"
                />
                <button
                  type="button"
                  disabled={!newFolderName.trim()}
                  onClick={() => {
                    const next: ComicCollectionState = {
                      ...collectionState,
                      folders: [
                        ...collectionState.folders,
                        { id: `fld_${Date.now().toString(36)}`, name: newFolderName.trim(), bookIds: activeBook ? [activeBook.id] : [] },
                      ],
                      updatedAtMs: Date.now(),
                    };
                    setCollectionState(next);
                    void saveComicCollectionState(profile.uid, next, isDemoMode);
                    setNewFolderName('');
                  }}
                  className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                >
                  Add Folder
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {books.map((bk) => {
                const fav = collectionState.favoriteBookIds.includes(bk.id);
                const hist = collectionState.readingHistory.find((h) => h.bookId === bk.id);
                return (
                  <div key={bk.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{bk.title}</div>
                        <div className="text-[11px] text-slate-500">
                          {bk.subject} · {bk.pages.length} pages · {bk.shareVisibility}
                        </div>
                      </div>
                      <button type="button" onClick={() => toggleFavorite(bk.id)} aria-label="Favorite">
                        <Heart className={`w-4 h-4 ${fav ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
                      </button>
                    </div>
                    {hist && (
                      <div className="text-[11px] text-emerald-600 dark:text-emerald-400 tabular-nums">
                        Reading progress: Page {hist.lastPage}/{hist.totalPages}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveBook(bk);
                          setActivePageIdx(Math.max(0, (hist?.lastPage || 1) - 1));
                          setTab('create');
                        }}
                        className="px-2.5 py-1 rounded bg-indigo-600 text-white font-semibold"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => exportComicJsonDownload(bk)}
                        className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700"
                      >
                        Download
                      </button>
                      <select
                        value={bk.shareVisibility}
                        onChange={(e) => {
                          const vis = e.target.value as ComicBookRecord['shareVisibility'];
                          const updated = { ...bk, shareVisibility: vis, updatedAtMs: Date.now() };
                          void saveComicBook(profile.uid, updated, isDemoMode);
                          setBooks((prev) => prev.map((x) => (x.id === bk.id ? updated : x)));
                          if (activeBook?.id === bk.id) setActiveBook(updated);
                        }}
                        className="rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 text-[11px]"
                      >
                        <option value="private">Private</option>
                        <option value="school">School Only</option>
                        <option value="public_reviewed">Public (Reviewed)</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteComicBook(profile.uid, bk.id, isDemoMode);
                          setBooks((prev) => prev.filter((x) => x.id !== bk.id));
                          if (activeBook?.id === bk.id) setActiveBook(null);
                        }}
                        className="ml-auto p-1 text-rose-500"
                        aria-label="Delete comic"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {activeBook && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-500" /> Version History — {activeBook.title}
              </h4>
              {versions.length === 0 ? (
                <p className="text-xs text-slate-500">No saved checkpoints yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {versions.map((v) => (
                    <div key={v.versionId} className="flex items-center justify-between text-xs border-b border-slate-100 dark:border-slate-800 pb-1.5">
                      <span>
                        <strong>{v.label}</strong> · {v.pageCount} pages · {new Date(v.savedAtMs).toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          try {
                            const restored = JSON.parse(v.snapshotJson) as ComicBookRecord;
                            setActiveBook(restored);
                            setStatusMsg(`Restored version "${v.label}".`);
                          } catch {
                            setStatusMsg('Could not restore version snapshot.');
                          }
                        }}
                        className="text-indigo-600 dark:text-indigo-400 font-semibold underline"
                      >
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 10: PUBLISHING STUDIO & CHALLENGES */}
      {tab === 'publish' && (
        <ComicPublishingAndChallenges
          profile={profile}
          activeBook={activeBook}
          publishedList={publishedList}
          challenges={challenges}
          entriesByChallenge={entriesByChallenge}
          onSubmitForReview={async () => {
            if (!activeBook) return;
            const rec: PublishedComicRecord = {
              id: `pub_${activeBook.id}`,
              bookId: activeBook.id,
              authorUid: profile.uid,
              authorName: activeBook.authorName,
              schoolId: profile.schoolId,
              board: activeBook.board,
              classLevel: activeBook.classLevel,
              subject: activeBook.subject,
              chapterTitle: activeBook.chapterTitle,
              title: activeBook.title,
              subtitle: activeBook.subtitle,
              coverTheme: activeBook.coverTheme,
              coverDescription: activeBook.coverDescription,
              genre: activeBook.genre,
              language: activeBook.language,
              pageCount: activeBook.pages.length,
              copyrightNotice: activeBook.copyrightNotice,
              status: 'pending_review',
              previewJson: JSON.stringify(activeBook.pages.slice(0, 1)).slice(0, 8000),
              createdAtMs: Date.now(),
              updatedAtMs: Date.now(),
            };
            await submitComicForPublishing(rec, isDemoMode);
            setPublishedList((prev) => [rec, ...prev.filter((r) => r.id !== rec.id)]);
            setActiveBook((prev) => (prev ? { ...prev, publishStatus: 'pending_review' } : prev));
            setStatusMsg('Submitted comic for teacher review.');
          }}
          onReviewPublished={async (id, status, note) => {
            await reviewPublishedComic(id, status, note, profile.displayName || 'Teacher', ['Verified'], isDemoMode);
            setPublishedList((prev) =>
              prev.map((p) => (p.id === id ? { ...p, status, teacherFeedback: note, reviewedBy: profile.displayName } : p))
            );
            setStatusMsg(`Updated submission status to ${status}.`);
          }}
          onCreateChallenge={async (title, theme, desc, subj) => {
            const ch: ComicChallengeRecord = {
              id: `chl_${Date.now().toString(36)}`,
              title,
              theme,
              description: desc,
              subjectFocus: subj,
              monthLabel: new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
              status: 'active',
              createdBy: profile.uid,
              createdAtMs: Date.now(),
            };
            await createComicChallenge(ch, isDemoMode);
            setChallenges((prev) => [ch, ...prev]);
            setStatusMsg(`Launched challenge "${title}".`);
          }}
          onSubmitChallengeEntry={async (challengeId) => {
            if (!activeBook) return;
            const en: ComicChallengeEntry = {
              id: `ent_${challengeId}_${profile.uid}`,
              challengeId,
              bookId: activeBook.id,
              bookTitle: activeBook.title,
              studentUid: profile.uid,
              studentName: profile.displayName || 'Student',
              schoolId: profile.schoolId,
              classLevel: profile.classLevel,
              subject: activeBook.subject,
              status: 'submitted',
              submittedAtMs: Date.now(),
            };
            await submitComicChallengeEntry(en, isDemoMode);
            setEntriesByChallenge((prev) => ({
              ...prev,
              [challengeId]: [en, ...(prev[challengeId] || []).filter((e) => e.id !== en.id)],
            }));
            setStatusMsg('Entered active comic into the challenge!');
          }}
          onLoadChallengeEntries={async (challengeId) => {
            const list = await loadComicChallengeEntries(challengeId, isDemoMode);
            setEntriesByChallenge((prev) => ({ ...prev, [challengeId]: list }));
          }}
        />
      )}
    </div>
  );
};
