import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Bot,
  Brain,
  CheckCircle2,
  Clock,
  FilePlus2,
  FileText,
  FolderOpen,
  Globe,
  Layers,
  Link2,
  Loader2,
  MessageSquare,
  Plus,
  Search,
  Send,
  Sparkles,
  StickyNote,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { postAiJson } from '../../lib/aiClient';
import {
  buildChapterNotebookId,
  buildInitialChapterNotebook,
  buildSourcesPayloadForNotebook,
  loadLocalNotebooks,
  loadUserNotebooksFromStore,
  saveLocalNotebooks,
  saveUserNotebookToStore,
} from '../../lib/notebookService';
import { isFirestoreOfflineOrNetworkError } from '../../lib/offlineSyncQueue';
import { applyPitchPreservation, fetchStudioTtsEntry } from '../../lib/studioAudio';
import { FormattedStudyText } from '../FormattedStudyText';
import { LearningTwinPanel } from '../studio/LearningTwinPanel';
import { StudioOutputsPanel, type StudioOutputTab } from '../studio/StudioOutputsPanel';
import type {
  ChapterNotebookRecord,
  ChapterProgress,
  ExamRecord,
  MistakeVaultItem,
  NavSectionId,
  NotebookChatMessage,
  NotebookPersonalNote,
  NotebookSourceDocument,
  StudioExplanationDepth,
  StudioResponseLength,
  StudioSourceCitation,
  StudyNote,
  StudyPlanItem,
  SubjectSyllabus,
  SyllabusChapter,
  UpcomingExamSchedule,
  UserProfile,
} from '../../types/studySphere';

interface ResearchStudioViewProps {
  profile: UserProfile;
  isDemoMode: boolean;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  exams: ExamRecord[];
  upcomingExams: UpcomingExamSchedule[];
  studyPlans: StudyPlanItem[];
  notes: StudyNote[];
  mistakeVault: MistakeVaultItem[];
  preselectedChapter?: { subject: string; chapterId?: string; chapterTitle?: string } | null;
  onClearPreselectedChapter?: () => void;
  onSaveToNotes: (note: StudyNote) => Promise<void>;
  onSavePlanBatch: (tasks: StudyPlanItem[]) => Promise<void>;
  onCaptureMistake: (item: MistakeVaultItem) => Promise<void>;
  onNavigate: (section: NavSectionId) => void;
}

type StudioMainTab = 'notebooks' | 'workspace' | 'learning_twin';
type MobileWorkspacePane = 'sources' | 'chat' | 'studio';

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export const ResearchStudioView: React.FC<ResearchStudioViewProps> = ({
  profile,
  isDemoMode,
  syllabi,
  progressMap,
  exams,
  upcomingExams,
  studyPlans,
  notes,
  mistakeVault,
  preselectedChapter,
  onClearPreselectedChapter,
  onSaveToNotes,
  onSavePlanBatch,
  onCaptureMistake,
  onNavigate,
}) => {
  const [mainTab, setMainTab] = useState<StudioMainTab>('notebooks');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Persisted notebooks dictionary keyed by notebook.id
  const [notebooksById, setNotebooksById] = useState<Record<string, ChapterNotebookRecord>>(() => {
    const local = loadLocalNotebooks(profile.uid);
    return Object.fromEntries(local.map((n) => [n.id, n]));
  });
  const [activeNotebookId, setActiveNotebookId] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<MobileWorkspacePane>('chat');
  const [studioOutputTab, setStudioOutputTab] = useState<StudioOutputTab>('study_guide');

  // Chat controls
  const [chatInput, setChatInput] = useState('');
  const [chatDepth, setChatDepth] = useState<StudioExplanationDepth>('intermediate');
  const [chatLength, setChatLength] = useState<StudioResponseLength>('detailed');
  const [sendingChat, setSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const msgAudioRef = useRef<HTMLAudioElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Additional Sources & Personal Notes composer state
  const [sourceAddMode, setSourceAddMode] = useState<'none' | 'url' | 'text' | 'note'>('none');
  const [urlInput, setUrlInput] = useState('');
  const [textTitleInput, setTextTitleInput] = useState('');
  const [textBodyInput, setTextBodyInput] = useState('');
  const [noteTitleInput, setNoteTitleInput] = useState('');
  const [noteBodyInput, setNoteBodyInput] = useState('');
  const [extractingSource, setExtractingSource] = useState(false);
  const [sourceMsg, setSourceMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load Firestore notebooks once per signed-in user
  useEffect(() => {
    const local = loadLocalNotebooks(profile.uid);
    setNotebooksById(Object.fromEntries(local.map((n) => [n.id, n])));
    if (isDemoMode || !profile.uid) return;

    let cancelled = false;
    void loadUserNotebooksFromStore(profile.uid)
      .then((remote) => {
        if (cancelled || remote.length === 0) return;
        setNotebooksById((prev) => {
          const merged: Record<string, ChapterNotebookRecord> = { ...prev };
          for (const r of remote) {
            const cur = merged[r.id];
            if (!cur || (r.updatedAtMs || 0) >= (cur.updatedAtMs || 0)) {
              merged[r.id] = r;
            }
          }
          saveLocalNotebooks(profile.uid, Object.values(merged));
          return merged;
        });
      })
      .catch(() => {
        // Keep cached local notebooks silently if offline
      });
    return () => {
      cancelled = true;
    };
  }, [profile.uid, isDemoMode]);

  // Flatten all existing Study Sphere syllabus chapters (never duplicating syllabus storage!)
  const catalogEntries = useMemo(() => {
    const list: Array<{
      notebookId: string;
      syllabus: SubjectSyllabus;
      unitTitle: string;
      chapter: SyllabusChapter;
      progress?: ChapterProgress;
    }> = [];
    for (const syl of syllabi) {
      for (const unit of syl.units) {
        for (const chapter of unit.chapters) {
          const notebookId = buildChapterNotebookId(
            syl.board || profile.board,
            syl.classLevel || profile.classLevel,
            syl.subject,
            chapter.id
          );
          list.push({
            notebookId,
            syllabus: syl,
            unitTitle: unit.title,
            chapter,
            progress: progressMap[chapter.id],
          });
        }
      }
    }
    return list;
  }, [syllabi, profile.board, profile.classLevel, progressMap]);

  const persistNotebook = (nextNotebook: ChapterNotebookRecord) => {
    setNotebooksById((prev) => {
      const nextMap = { ...prev, [nextNotebook.id]: nextNotebook };
      saveLocalNotebooks(profile.uid, Object.values(nextMap));
      return nextMap;
    });
    if (!isDemoMode && profile.uid) {
      void saveUserNotebookToStore(profile.uid, nextNotebook).catch((err) => {
        if (!isFirestoreOfflineOrNetworkError(err)) {
          // Local copy remains safe; non-blocking UI behavior
        }
      });
    }
  };

  const openChapterNotebook = (
    syllabus: SubjectSyllabus,
    unitTitle: string,
    chapter: SyllabusChapter
  ) => {
    const nbId = buildChapterNotebookId(
      syllabus.board || profile.board,
      syllabus.classLevel || profile.classLevel,
      syllabus.subject,
      chapter.id
    );
    const initialized = buildInitialChapterNotebook(
      profile,
      syllabus,
      unitTitle,
      chapter,
      notebooksById[nbId]
    );
    persistNotebook(initialized);
    setActiveNotebookId(initialized.id);
    setMainTab('workspace');
    setMobilePane('chat');
    setChatError(null);
    setSourceMsg(null);
  };

  // Support deep-link open from Syllabus / Learning Twin / Dashboard
  useEffect(() => {
    if (!preselectedChapter) return;
    const match = catalogEntries.find((entry) => {
      const subjOk =
        entry.syllabus.subject.toLowerCase() === preselectedChapter.subject.toLowerCase();
      if (!subjOk) return false;
      if (preselectedChapter.chapterId && entry.chapter.id === preselectedChapter.chapterId) {
        return true;
      }
      if (
        preselectedChapter.chapterTitle &&
        entry.chapter.title.toLowerCase() === preselectedChapter.chapterTitle.toLowerCase()
      ) {
        return true;
      }
      return false;
    });
    const fallbackSubj =
      match ||
      catalogEntries.find(
        (e) => e.syllabus.subject.toLowerCase() === preselectedChapter.subject.toLowerCase()
      );
    if (fallbackSubj) {
      openChapterNotebook(fallbackSubj.syllabus, fallbackSubj.unitTitle, fallbackSubj.chapter);
    }
    onClearPreselectedChapter?.();
  }, [preselectedChapter, catalogEntries]);

  const activeEntry = useMemo(
    () => catalogEntries.find((e) => e.notebookId === activeNotebookId),
    [catalogEntries, activeNotebookId]
  );

  const activeNotebook = activeNotebookId ? notebooksById[activeNotebookId] : undefined;

  const updateActiveNotebook = (
    updater: (prev: ChapterNotebookRecord) => ChapterNotebookRecord
  ) => {
    if (!activeNotebook) return;
    const updated = updater(activeNotebook);
    persistNotebook(updated);
  };

  // Recent & Generated Materials Dashboard lists
  const allSavedNotebooks = useMemo(
    () =>
      Object.values(notebooksById).sort(
        (a, b) => (b.lastOpenedAtMs || 0) - (a.lastOpenedAtMs || 0)
      ),
    [notebooksById]
  );

  const recentNotebooks = useMemo(() => allSavedNotebooks.slice(0, 6), [allSavedNotebooks]);

  const continueLearningNotebook = useMemo(
    () =>
      allSavedNotebooks.find(
        (n) =>
          n.chatMessages.length > 0 ||
          n.personalNotes.length > 0 ||
          Boolean(n.studyGuide) ||
          Boolean(n.mindMap)
      ) || recentNotebooks[0],
    [allSavedNotebooks, recentNotebooks]
  );

  const recentGeneratedAssets = useMemo(() => {
    const items: Array<{
      id: string;
      notebookId: string;
      subject: string;
      chapterTitle: string;
      assetType: string;
      tab: StudioOutputTab;
      atMs: number;
    }> = [];
    for (const nb of allSavedNotebooks) {
      if (nb.studyGuide) {
        items.push({
          id: `${nb.id}_sg`,
          notebookId: nb.id,
          subject: nb.subject,
          chapterTitle: nb.chapterTitle,
          assetType: 'Study Guide',
          tab: 'study_guide',
          atMs: nb.studyGuide.generatedAtMs || nb.updatedAtMs,
        });
      }
      if (nb.audioOverviewMeta) {
        items.push({
          id: `${nb.id}_ao`,
          notebookId: nb.id,
          subject: nb.subject,
          chapterTitle: nb.chapterTitle,
          assetType: 'Audio Podcast',
          tab: 'audio_overview',
          atMs: nb.audioOverviewMeta.generatedAtMs || nb.updatedAtMs,
        });
      }
      if (nb.mindMap) {
        items.push({
          id: `${nb.id}_mm`,
          notebookId: nb.id,
          subject: nb.subject,
          chapterTitle: nb.chapterTitle,
          assetType: 'Mind Map',
          tab: 'mind_map',
          atMs: nb.mindMap.generatedAtMs || nb.updatedAtMs,
        });
      }
      if (nb.flashcards?.length) {
        items.push({
          id: `${nb.id}_fc`,
          notebookId: nb.id,
          subject: nb.subject,
          chapterTitle: nb.chapterTitle,
          assetType: `${nb.flashcards.length} Flashcards`,
          tab: 'flashcards',
          atMs: nb.updatedAtMs,
        });
      }
      if (nb.presentation) {
        items.push({
          id: `${nb.id}_pr`,
          notebookId: nb.id,
          subject: nb.subject,
          chapterTitle: nb.chapterTitle,
          assetType: `${nb.presentation.slides.length}-Slide Deck`,
          tab: 'presentation',
          atMs: nb.presentation.generatedAtMs || nb.updatedAtMs,
        });
      }
    }
    return items.sort((a, b) => b.atMs - a.atMs).slice(0, 8);
  }, [allSavedNotebooks]);

  // Cross-chapter semantic & keyword search across all syllabus chapters + personal notes
  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogEntries.filter((entry) => {
      if (selectedSubjectFilter !== 'All' && entry.syllabus.subject !== selectedSubjectFilter) {
        return false;
      }
      if (!q) return true;
      const nb = notebooksById[entry.notebookId];
      const hay = [
        entry.syllabus.subject,
        entry.unitTitle,
        entry.chapter.title,
        entry.chapter.textbookRef || '',
        ...entry.chapter.topics.flatMap((t) => [t.title, ...t.concepts]),
        ...(nb?.personalNotes.map((pn) => `${pn.title} ${pn.content}`) || []),
        ...(nb?.additionalSources.map((src) => `${src.title} ${src.textContent.slice(0, 600)}`) || []),
      ]
        .join(' ')
        .toLowerCase();
      return q.split(/\s+/).every((word) => hay.includes(word));
    });
  }, [catalogEntries, selectedSubjectFilter, searchQuery, notebooksById]);

  // Ask Your Syllabus AI Chat handler
  const handleSendChat = async (overridePrompt?: string) => {
    if (!activeNotebook) return;
    const question = (overridePrompt ?? chatInput).trim();
    if (!question || sendingChat) return;

    setSendingChat(true);
    setChatError(null);
    if (!overridePrompt) setChatInput('');

    const userMsg: NotebookChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: question,
      depth: chatDepth,
      detailLevel: chatLength,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...activeNotebook.chatMessages, userMsg];
    updateActiveNotebook((prev) => ({
      ...prev,
      chatMessages: nextHistory,
      updatedAtMs: Date.now(),
    }));

    try {
      const sources = buildSourcesPayloadForNotebook(
        activeNotebook,
        activeEntry?.syllabus,
        activeEntry?.chapter
      );
      const result = await postAiJson<{
        answer: string;
        citations: StudioSourceCitation[];
        followUpSuggestions: string[];
        groundedInOfficialSyllabus: boolean;
      }>('/api/studio/rag-chat', {
        question,
        board: activeNotebook.board,
        classLevel: activeNotebook.classLevel,
        subject: activeNotebook.subject,
        chapter: activeNotebook.chapterTitle,
        language: profile.preferredLanguage,
        depth: chatDepth,
        detailLevel: chatLength,
        sources,
        history: nextHistory.slice(-10).map((m) => ({ role: m.role, text: m.text })),
      });

      const modelMsg: NotebookChatMessage = {
        id: `m_${Date.now()}`,
        role: 'model',
        text: result.answer,
        depth: chatDepth,
        detailLevel: chatLength,
        citations: result.citations || [],
        followUpSuggestions: result.followUpSuggestions || [],
        bookmarked: false,
        timestamp: new Date().toISOString(),
      };

      updateActiveNotebook((prev) => ({
        ...prev,
        chatMessages: [...prev.chatMessages, modelMsg],
        updatedAtMs: Date.now(),
      }));
      window.setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    } catch (e) {
      setChatError(e instanceof Error ? e.message : 'Unable to answer question right now.');
    } finally {
      setSendingChat(false);
    }
  };

  // Upload additional PDF / DOCX / PPTX / TXT / MD
  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !activeNotebook) return;
    const file = files[0];
    setExtractingSource(true);
    setSourceMsg(null);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const kind =
        ext === 'pdf'
          ? 'pdf'
          : ext === 'docx' || ext === 'doc'
            ? 'docx'
            : ext === 'pptx' || ext === 'ppt'
              ? 'pptx'
              : 'text';

      const base64 = kind === 'text' ? undefined : await fileToBase64(file);
      const rawText = kind === 'text' ? await file.text() : undefined;

      const extracted = await postAiJson<{
        title: string;
        kind: NotebookSourceDocument['kind'];
        textContent: string;
        pageCount?: number;
      }>('/api/studio/extract-source', {
        kind,
        title: file.name,
        mimeType: file.type,
        dataBase64: base64,
        textContent: rawText,
      });

      const newDoc: NotebookSourceDocument = {
        id: `src_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        kind: extracted.kind || kind,
        origin: 'supplementary_upload',
        title: extracted.title || file.name,
        textContent: extracted.textContent,
        pageCount: extracted.pageCount,
        enabled: true,
        addedAtMs: Date.now(),
      };

      updateActiveNotebook((prev) => ({
        ...prev,
        additionalSources: [...prev.additionalSources, newDoc],
        updatedAtMs: Date.now(),
      }));
      setSourceMsg(`Added supplementary source "${newDoc.title}" (${newDoc.textContent.length} chars indexed).`);
    } catch (e) {
      setSourceMsg(e instanceof Error ? e.message : 'Could not extract file content.');
    } finally {
      setExtractingSource(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddUrlSource = async () => {
    if (!activeNotebook || !urlInput.trim()) return;
    setExtractingSource(true);
    setSourceMsg(null);
    try {
      const extracted = await postAiJson<{
        title: string;
        textContent: string;
        url?: string;
      }>('/api/studio/extract-source', {
        kind: 'url',
        url: urlInput.trim(),
      });
      const newDoc: NotebookSourceDocument = {
        id: `url_${Date.now()}`,
        kind: 'url',
        origin: 'supplementary_upload',
        title: extracted.title || urlInput.trim(),
        textContent: extracted.textContent,
        url: extracted.url || urlInput.trim(),
        enabled: true,
        addedAtMs: Date.now(),
      };
      updateActiveNotebook((prev) => ({
        ...prev,
        additionalSources: [...prev.additionalSources, newDoc],
        updatedAtMs: Date.now(),
      }));
      setUrlInput('');
      setSourceAddMode('none');
      setSourceMsg(`Indexed website reference "${newDoc.title}".`);
    } catch (e) {
      setSourceMsg(e instanceof Error ? e.message : 'Could not fetch URL content.');
    } finally {
      setExtractingSource(false);
    }
  };

  const handleAddTextSource = () => {
    if (!activeNotebook || !textBodyInput.trim()) return;
    const newDoc: NotebookSourceDocument = {
      id: `txt_${Date.now()}`,
      kind: 'text',
      origin: 'supplementary_upload',
      title: textTitleInput.trim() || 'Pasted Study Material',
      textContent: textBodyInput.trim().slice(0, 22000),
      enabled: true,
      addedAtMs: Date.now(),
    };
    updateActiveNotebook((prev) => ({
      ...prev,
      additionalSources: [...prev.additionalSources, newDoc],
      updatedAtMs: Date.now(),
    }));
    setTextTitleInput('');
    setTextBodyInput('');
    setSourceAddMode('none');
    setSourceMsg(`Added supplementary text source "${newDoc.title}".`);
  };

  const handleSavePersonalNote = async () => {
    if (!activeNotebook || !noteBodyInput.trim()) return;
    const noteObj: NotebookPersonalNote = {
      id: `pn_${Date.now()}`,
      title: noteTitleInput.trim() || `${activeNotebook.chapterTitle} Note`,
      content: noteBodyInput.trim().slice(0, 8000),
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    };
    updateActiveNotebook((prev) => ({
      ...prev,
      personalNotes: [noteObj, ...prev.personalNotes],
      updatedAtMs: Date.now(),
    }));
    setNoteTitleInput('');
    setNoteBodyInput('');
    setSourceAddMode('none');
    setSourceMsg('Saved personal note into this chapter notebook & AI context.');
  };

  const handlePlayMessageTts = async (msg: NotebookChatMessage) => {
    if (msgAudioRef.current) {
      msgAudioRef.current.pause();
      msgAudioRef.current = null;
    }
    if (playingMessageId === msg.id) {
      setPlayingMessageId(null);
      return;
    }
    setPlayingMessageId(msg.id);
    const entry = await fetchStudioTtsEntry(msg.text.slice(0, 1000), profile.preferredLanguage, 11_000, 'Kore');
    if (!entry) {
      setPlayingMessageId(null);
      return;
    }
    const audio = new Audio(entry.blobUrl);
    applyPitchPreservation(audio);
    msgAudioRef.current = audio;
    audio.onended = () => setPlayingMessageId(null);
    void audio.play().catch(() => setPlayingMessageId(null));
  };

  return (
    <div className="space-y-5">
      {/* Studio Top Header + Sub-Navigation */}
      <header className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-600/12 via-sky-500/8 to-violet-500/10 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Study Sphere – AI Research Studio &amp; Personal Learning Intelligence
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {mainTab === 'workspace' && activeNotebook
              ? `${activeNotebook.subject} · ${activeNotebook.chapterTitle}`
              : mainTab === 'learning_twin'
                ? 'Personal AI Learning Twin & Smart Revision Engine'
                : `Class ${profile.classLevel} (${profile.board}) Chapter AI Notebooks`}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Powered directly by your verified Study Sphere syllabus, supplementary sources, and personal notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {mainTab === 'workspace' && activeNotebook && (
            <button
              type="button"
              onClick={() => setMainTab('notebooks')}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Notebooks
            </button>
          )}
          <button
            type="button"
            onClick={() => setMainTab('notebooks')}
            className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              mainTab === 'notebooks'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            My AI Notebooks ({catalogEntries.length})
          </button>
          {activeNotebook && (
            <button
              type="button"
              onClick={() => setMainTab('workspace')}
              className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                mainTab === 'workspace'
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Active Workspace
            </button>
          )}
          <button
            type="button"
            onClick={() => setMainTab('learning_twin')}
            className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              mainTab === 'learning_twin'
                ? 'bg-emerald-600 text-white'
                : 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            AI Learning Twin
          </button>
        </div>
      </header>

      {/* VIEW 1: STUDIO DASHBOARD (My Notebooks, Recent, Continue Learning, Subject-wise, Cross-Chapter Search) */}
      {mainTab === 'notebooks' && (
        <div className="space-y-6">
          {/* Continue Learning + Recently Generated Materials */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/75 p-4 sm:p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Continue Learning &amp; Recent Notebooks
              </div>

              {continueLearningNotebook ? (
                <div className="rounded-xl border border-indigo-500/40 bg-indigo-500/8 p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                        {continueLearningNotebook.subject} · {continueLearningNotebook.unitTitle}
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {continueLearningNotebook.chapterTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {continueLearningNotebook.chatMessages.length} chat messages ·{' '}
                        {continueLearningNotebook.personalNotes.length} notes ·{' '}
                        {continueLearningNotebook.additionalSources.length} uploads
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNotebookId(continueLearningNotebook.id);
                        setMainTab('workspace');
                      }}
                      className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer shrink-0"
                    >
                      Resume
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pick any syllabus chapter below to open its instant AI Research Notebook.
                </p>
              )}

              {recentNotebooks.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Recent Chapters</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {recentNotebooks.slice(0, 4).map((nb) => (
                      <button
                        key={nb.id}
                        type="button"
                        onClick={() => {
                          setActiveNotebookId(nb.id);
                          setMainTab('workspace');
                        }}
                        className="text-left rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-2 hover:border-indigo-400 text-xs cursor-pointer"
                      >
                        <div className="font-semibold text-slate-900 dark:text-white truncate">{nb.chapterTitle}</div>
                        <div className="text-[10px] text-slate-500 truncate">{nb.subject}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/75 p-4 sm:p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                Recently Generated Studio Materials
              </div>

              {recentGeneratedAssets.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-5 text-center text-xs text-slate-500 dark:text-slate-400">
                  Study Guides, Audio Podcasts, Mind Maps, Flashcards, Presentations, and Quizzes generated in any chapter appear here for 1-click revision.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {recentGeneratedAssets.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveNotebookId(item.notebookId);
                        setStudioOutputTab(item.tab);
                        setMainTab('workspace');
                        setMobilePane('studio');
                      }}
                      className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 hover:border-indigo-400 cursor-pointer flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-300">
                          {item.assetType} · {item.subject}
                        </div>
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {item.chapterTitle}
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
                        Open →
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Search Across All Chapters + Subject Filters */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/75 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cross-chapter search: search any concept, formula, chapter, or personal note..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['All', ...syllabi.map((s) => s.subject)].map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => setSelectedSubjectFilter(subj)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      selectedSubjectFilter === subj
                        ? 'bg-indigo-600 text-white'
                        : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {subj}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredCatalog.map((entry) => {
                const nb = notebooksById[entry.notebookId];
                const isWeak = Boolean(entry.progress?.isWeak);
                const isDone = Boolean(entry.progress?.completed);
                return (
                  <div
                    key={entry.notebookId}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 flex flex-col justify-between gap-3 hover:border-indigo-400 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wide">
                        <span className="text-indigo-600 dark:text-indigo-300 truncate">
                          {entry.syllabus.subject} · Class {entry.syllabus.classLevel}
                        </span>
                        {isDone ? (
                          <span className="text-emerald-600 dark:text-emerald-300 flex items-center gap-0.5 shrink-0">
                            <CheckCircle2 className="w-3 h-3" /> Done
                          </span>
                        ) : isWeak ? (
                          <span className="text-amber-600 dark:text-amber-300 shrink-0">Weak Focus</span>
                        ) : null}
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {entry.chapter.title}
                      </h3>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {entry.unitTitle} · {entry.chapter.textbookRef || entry.syllabus.textbookName}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">
                        {entry.chapter.topics.map((t) => t.title).join(' · ')}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {nb
                          ? `${nb.chatMessages.length} chats · ${nb.personalNotes.length} notes · ${nb.additionalSources.length} files`
                          : `${entry.chapter.topics.length} syllabus topics ready`}
                      </div>
                      <button
                        type="button"
                        onClick={() => openChapterNotebook(entry.syllabus, entry.unitTitle, entry.chapter)}
                        className="rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer shrink-0"
                      >
                        Open Notebook
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* VIEW 2: STAGE 1 PERSONAL AI LEARNING TWIN */}
      {mainTab === 'learning_twin' && (
        <LearningTwinPanel
          profile={profile}
          syllabi={syllabi}
          progressMap={progressMap}
          exams={exams}
          upcomingExams={upcomingExams}
          studyPlans={studyPlans}
          notes={notes}
          mistakeVault={mistakeVault}
          notebooks={allSavedNotebooks}
          onOpenChapterNotebook={(subject, chapterId) => {
            const found = catalogEntries.find(
              (e) => e.syllabus.subject === subject && e.chapter.id === chapterId
            );
            if (found) openChapterNotebook(found.syllabus, found.unitTitle, found.chapter);
          }}
          onSyncRevisionCalendarToPlanner={onSavePlanBatch}
          onNavigate={onNavigate}
        />
      )}

      {/* VIEW 3: 3-PANEL AI NOTEBOOK WORKSPACE */}
      {mainTab === 'workspace' && activeNotebook && (
        <div className="space-y-3">
          {/* Tablet & Mobile Clean 3-Panel Switcher */}
          <div className="xl:hidden flex gap-1.5 p-1 rounded-xl bg-slate-200/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(
              [
                { id: 'sources', label: '1. Sources & Notes', icon: FileText },
                { id: 'chat', label: '2. Ask Syllabus AI', icon: MessageSquare },
                { id: 'studio', label: '3. Studio Outputs', icon: Sparkles },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setMobilePane(id)}
                className={`flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  mobilePane === id
                    ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>

          {/* 3-Column Desktop Layout (Sources | AI Chat | Studio Suite) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch xl:min-h-[720px]">
            {/* LEFT PANEL: Chapter Sources, Additional Uploads & Personal Notes */}
            <aside
              className={`xl:col-span-3 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/80 overflow-hidden xl:max-h-[760px] ${
                mobilePane === 'sources' ? 'block' : 'hidden xl:flex'
              }`}
            >
              <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-indigo-500" />
                  Sources &amp; Saved Notes
                </div>
                <span className="text-[10px] font-semibold text-slate-500">
                  {1 + activeNotebook.additionalSources.filter((s) => s.enabled).length} active
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 text-xs">
                {/* Official Syllabus Primary Source */}
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/8 p-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold uppercase">
                      Official Syllabus
                    </span>
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold">
                      Primary Truth
                    </span>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {activeNotebook.chapterTitle}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300">
                    {activeNotebook.textbookName} · {activeNotebook.textbookRef || activeNotebook.unitTitle}
                  </div>
                  <div className="pt-1 space-y-1">
                    {activeNotebook.topics.map((t) => (
                      <div key={t.id} className="text-[11px] text-slate-700 dark:text-slate-200">
                        • <strong>{t.title}</strong>
                        {t.concepts.length > 0 ? `: ${t.concepts.slice(0, 4).join(', ')}` : ''}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add Supplementary Materials */}
                <div className="space-y-2">
                  <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                    <span>Add Supplementary Material</span>
                    {extractingSource && <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.pptx,.ppt,.txt,.md"
                    className="hidden"
                    onChange={(e) => void handleFileUpload(e.target.files)}
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      disabled={extractingSource}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200 px-2 py-1.5 text-[11px] font-semibold cursor-pointer"
                    >
                      <Upload className="w-3 h-3" />
                      PDF/DOCX/PPTX
                    </button>
                    <button
                      type="button"
                      onClick={() => setSourceAddMode((m) => (m === 'url' ? 'none' : 'url'))}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1.5 text-[11px] font-semibold cursor-pointer"
                    >
                      <Globe className="w-3 h-3" />
                      Website URL
                    </button>
                    <button
                      type="button"
                      onClick={() => setSourceAddMode((m) => (m === 'text' ? 'none' : 'text'))}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1.5 text-[11px] font-semibold cursor-pointer"
                    >
                      <FilePlus2 className="w-3 h-3" />
                      Paste Text
                    </button>
                    <button
                      type="button"
                      onClick={() => setSourceAddMode((m) => (m === 'note' ? 'none' : 'note'))}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200 px-2 py-1.5 text-[11px] font-semibold cursor-pointer"
                    >
                      <StickyNote className="w-3 h-3" />
                      Write Note
                    </button>
                  </div>

                  {sourceMsg && (
                    <div className="rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-1.5 text-[11px] text-sky-700 dark:text-sky-200">
                      {sourceMsg}
                    </div>
                  )}

                  {sourceAddMode === 'url' && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 space-y-2">
                      <input
                        type="url"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        placeholder="https://ncert.nic.in/..."
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        disabled={extractingSource || !urlInput.trim()}
                        onClick={() => void handleAddUrlSource()}
                        className="w-full rounded-lg bg-indigo-600 text-white py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        Fetch &amp; Index Page
                      </button>
                    </div>
                  )}

                  {sourceAddMode === 'text' && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 space-y-2">
                      <input
                        type="text"
                        value={textTitleInput}
                        onChange={(e) => setTextTitleInput(e.target.value)}
                        placeholder="Source Title (e.g. Teacher Handout)"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                      />
                      <textarea
                        rows={4}
                        value={textBodyInput}
                        onChange={(e) => setTextBodyInput(e.target.value)}
                        placeholder="Paste chapter extract, coaching notes, or derivation..."
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        disabled={!textBodyInput.trim()}
                        onClick={handleAddTextSource}
                        className="w-full rounded-lg bg-indigo-600 text-white py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        Add Supplementary Source
                      </button>
                    </div>
                  )}

                  {sourceAddMode === 'note' && (
                    <div className="rounded-xl border border-amber-500/40 p-2.5 space-y-2">
                      <input
                        type="text"
                        value={noteTitleInput}
                        onChange={(e) => setNoteTitleInput(e.target.value)}
                        placeholder="Note Heading"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                      />
                      <textarea
                        rows={3}
                        value={noteBodyInput}
                        onChange={(e) => setNoteBodyInput(e.target.value)}
                        placeholder="Write your personal study summary or doubt..."
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        disabled={!noteBodyInput.trim()}
                        onClick={() => void handleSavePersonalNote()}
                        className="w-full rounded-lg bg-amber-600 text-white py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        Save Note to Notebook
                      </button>
                    </div>
                  )}
                </div>

                {/* Uploaded Sources List */}
                {activeNotebook.additionalSources.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="font-bold text-slate-900 dark:text-white">
                      Uploaded Sources ({activeNotebook.additionalSources.length})
                    </div>
                    {activeNotebook.additionalSources.map((src) => (
                      <div
                        key={src.id}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 flex items-start justify-between gap-2"
                      >
                        <label className="flex items-start gap-2 min-w-0 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={src.enabled}
                            onChange={() =>
                              updateActiveNotebook((prev) => ({
                                ...prev,
                                additionalSources: prev.additionalSources.map((s) =>
                                  s.id === src.id ? { ...s, enabled: !s.enabled } : s
                                ),
                                updatedAtMs: Date.now(),
                              }))
                            }
                            className="mt-0.5"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 dark:text-white truncate">
                              {src.title}
                            </div>
                            <div className="text-[10px] text-sky-600 dark:text-sky-300 uppercase">
                              Supplementary · {src.kind}
                            </div>
                          </div>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            updateActiveNotebook((prev) => ({
                              ...prev,
                              additionalSources: prev.additionalSources.filter((s) => s.id !== src.id),
                              updatedAtMs: Date.now(),
                            }))
                          }
                          aria-label={`Remove ${src.title}`}
                          className="text-slate-400 hover:text-rose-500 p-0.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Saved Personal Notes & Bookmarked Explanations */}
                <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                    <span>Saved Notebook Notes ({activeNotebook.personalNotes.length})</span>
                    <button
                      type="button"
                      onClick={() => setSourceAddMode('note')}
                      className="text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-0.5"
                    >
                      <Plus className="w-3 h-3" /> Add
                    </button>
                  </div>
                  {activeNotebook.personalNotes.length === 0 ? (
                    <p className="text-[11px] text-slate-500">
                      Bookmark any AI explanation or write quick notes to keep them attached to this chapter.
                    </p>
                  ) : (
                    activeNotebook.personalNotes.map((pn) => (
                      <div
                        key={pn.id}
                        className="rounded-lg border border-amber-500/30 bg-amber-500/6 p-2.5 space-y-1"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <div className="font-semibold text-slate-900 dark:text-white truncate">
                            {pn.bookmarkedExplanation ? '🔖 ' : ''}
                            {pn.title}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveNotebook((prev) => ({
                                ...prev,
                                personalNotes: prev.personalNotes.filter((x) => x.id !== pn.id),
                                updatedAtMs: Date.now(),
                              }))
                            }
                            className="text-slate-400 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-3">
                          {pn.content}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </aside>

            {/* CENTER PANEL: ASK YOUR SYLLABUS – GROUNDED RAG CHAT */}
            <section
              className={`xl:col-span-4 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/80 overflow-hidden xl:max-h-[760px] ${
                mobilePane === 'chat' ? 'flex' : 'hidden xl:flex'
              }`}
            >
              {/* Chat Header & Explanation Controls */}
              <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 space-y-2 bg-slate-50/80 dark:bg-slate-950/60">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Bot className="w-4 h-4 text-indigo-500" />
                    Ask Your Syllabus AI
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                    {profile.preferredLanguage}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-1">
                    {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setChatDepth(lvl)}
                        className={`px-2 py-1 rounded-lg capitalize font-semibold cursor-pointer ${
                          chatDepth === lvl
                            ? 'bg-indigo-600 text-white'
                            : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    {(['short', 'detailed'] as const).map((len) => (
                      <button
                        key={len}
                        type="button"
                        onClick={() => setChatLength(len)}
                        className={`px-2 py-1 rounded-lg capitalize font-semibold cursor-pointer ${
                          chatLength === len
                            ? 'bg-emerald-600 text-white'
                            : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {len}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Conversation Messages */}
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3 min-h-[340px]">
                {activeNotebook.chatMessages.length === 0 && (
                  <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/5 p-4 space-y-3 text-xs">
                    <div className="font-bold text-slate-900 dark:text-white">
                      Grounded in {activeNotebook.chapterTitle}
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">
                      Ask any concept question, derivation, real-life example, diagram explanation, or numerical step. Citations show exact syllabus vs uploaded sources without ever inventing page numbers.
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        `Explain the main ideas of ${activeNotebook.chapterTitle} step-by-step`,
                        `Give real-life examples for ${activeNotebook.topics[0]?.title || activeNotebook.chapterTitle}`,
                        `What are the key formulas or rules here?`,
                      ].map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void handleSendChat(prompt)}
                          className="text-left rounded-lg border border-indigo-500/35 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/10 cursor-pointer"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeNotebook.chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl p-3 text-xs space-y-2 ${
                      msg.role === 'user'
                        ? 'ml-6 bg-indigo-600 text-white'
                        : 'mr-2 border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    <div className="leading-relaxed">
                      {msg.role === 'user' ? msg.text : <FormattedStudyText content={msg.text} />}
                    </div>

                    {/* Source Citations */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-1">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Grounded Sources
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {msg.citations.map((cit, i) => (
                            <span
                              key={i}
                              title={cit.excerpt}
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                                cit.origin === 'official_syllabus'
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : cit.origin === 'personal_note'
                                    ? 'bg-amber-500/15 text-amber-800 dark:text-amber-200'
                                    : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                              }`}
                            >
                              <Link2 className="w-2.5 h-2.5 shrink-0" />
                              {cit.sourceLabel} ({cit.pageOrRef})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Bar for Model Responses */}
                    {msg.role === 'model' && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handlePlayMessageTts(msg)}
                            className="inline-flex items-center gap-1 hover:text-indigo-500 cursor-pointer"
                          >
                            <Volume2 className="w-3 h-3" />
                            {playingMessageId === msg.id ? 'Stop Audio' : 'Listen'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const already = Boolean(msg.bookmarked);
                              updateActiveNotebook((prev) => ({
                                ...prev,
                                chatMessages: prev.chatMessages.map((m) =>
                                  m.id === msg.id ? { ...m, bookmarked: !already } : m
                                ),
                                personalNotes: !already
                                  ? [
                                      {
                                        id: `bm_${msg.id}`,
                                        title: `Bookmarked: ${activeNotebook.chapterTitle}`,
                                        content: msg.text.slice(0, 5000),
                                        sourceMessageId: msg.id,
                                        bookmarkedExplanation: true,
                                        createdAtMs: Date.now(),
                                        updatedAtMs: Date.now(),
                                      },
                                      ...prev.personalNotes.filter((n) => n.sourceMessageId !== msg.id),
                                    ]
                                  : prev.personalNotes,
                                updatedAtMs: Date.now(),
                              }));
                            }}
                            className={`inline-flex items-center gap-1 cursor-pointer ${
                              msg.bookmarked ? 'text-amber-600 dark:text-amber-300 font-bold' : 'hover:text-amber-500'
                            }`}
                          >
                            <Bookmark className="w-3 h-3" />
                            {msg.bookmarked ? 'Bookmarked' : 'Bookmark'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void onSaveToNotes({
                                id: `chatnote_${Date.now()}`,
                                uid: profile.uid,
                                title: `${activeNotebook.chapterTitle} Explanation`,
                                subject: activeNotebook.subject,
                                chapter: activeNotebook.chapterTitle,
                                type: 'note',
                                content: msg.text.slice(0, 8000),
                              })
                            }
                            className="hover:text-emerald-500 cursor-pointer"
                          >
                            + My Notes
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Dynamic Follow-Up Question Chips */}
                    {msg.role === 'model' && msg.followUpSuggestions && msg.followUpSuggestions.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {msg.followUpSuggestions.map((fup, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => void handleSendChat(fup)}
                            className="text-left rounded-lg border border-indigo-500/30 bg-indigo-500/8 px-2 py-1 text-[10px] text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/15 cursor-pointer"
                          >
                            ↳ {fup}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {sendingChat && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 text-xs text-slate-500 flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                    Searching textbook &amp; uploaded sources...
                  </div>
                )}

                {chatError && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300">
                    {chatError}
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSendChat();
                }}
                className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={`Ask about ${activeNotebook.chapterTitle}...`}
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={sendingChat || !chatInput.trim()}
                  className="min-h-[36px] min-w-[36px] rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white flex items-center justify-center px-3 cursor-pointer"
                  aria-label="Send question"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </section>

            {/* RIGHT PANEL: 8 STUDIO OUTPUT GENERATORS */}
            <aside
              className={`xl:col-span-5 xl:max-h-[760px] ${
                mobilePane === 'studio' ? 'block' : 'hidden xl:block'
              }`}
            >
              <StudioOutputsPanel
                profile={profile}
                notebook={activeNotebook}
                syllabi={syllabi}
                currentSyllabus={activeEntry?.syllabus}
                currentChapter={activeEntry?.chapter}
                activeTab={studioOutputTab}
                onTabChange={setStudioOutputTab}
                onUpdateNotebook={updateActiveNotebook}
                onSaveToNotes={onSaveToNotes}
                onSavePlanBatch={onSavePlanBatch}
                onCaptureMistake={onCaptureMistake}
              />
            </aside>
          </div>
        </div>
      )}
    </div>
  );
};
