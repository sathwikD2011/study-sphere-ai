import React, { useMemo, useState } from 'react';
import {
  Download,
  FolderPlus,
  Folder,
  Pencil,
  Printer,
  Search,
  Trash2,
  X,
  Check,
  MessageSquare,
  ClipboardCheck,
  FileText,
  LayoutGrid,
  List,
  Star,
} from 'lucide-react';
import { downloadCheatSheetPdf } from '../lib/pdfExport';
import { FormattedStudyText } from './FormattedStudyText';
import { MetricTile } from './ui/DesignSystem';
import { VoiceReadAloudBar } from './VoiceReadAloudBar';
import type {
  ExamRecord,
  StudyNote,
  TutorSession,
  UserProfile,
} from '../types/studySphere';

interface PersonalLibraryPanelProps {
  profile: UserProfile;
  notes: StudyNote[];
  exams?: ExamRecord[];
  tutorSessions?: TutorSession[];
  onSaveNote: (note: StudyNote, isNew: boolean) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  onOpenSection?: (section: 'exams' | 'tutor' | 'videos' | 'results') => void;
}

interface LibraryMeta {
  folders: string[];
  folderByNoteId: Record<string, string>;
  favoriteIds?: string[];
}

const DEFAULT_FOLDERS = ['General', 'Exam Prep', 'Revision', 'Important'];

function loadLibraryMeta(uid: string): LibraryMeta {
  try {
    const raw = localStorage.getItem(`ss_library_meta_v1_${uid}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LibraryMeta>;
      const folders = Array.isArray(parsed.folders) && parsed.folders.length > 0
        ? Array.from(new Set([...DEFAULT_FOLDERS, ...parsed.folders.filter((x) => typeof x === 'string' && x.trim())]))
        : DEFAULT_FOLDERS;
      const favoriteIds = Array.isArray(parsed.favoriteIds)
        ? parsed.favoriteIds.filter((x): x is string => typeof x === 'string')
        : [];
      return {
        folders,
        folderByNoteId: parsed.folderByNoteId && typeof parsed.folderByNoteId === 'object' ? parsed.folderByNoteId : {},
        favoriteIds,
      };
    }
  } catch {
    // Ignore storage failures
  }
  return { folders: DEFAULT_FOLDERS, folderByNoteId: {}, favoriteIds: [] };
}

function saveLibraryMeta(uid: string, meta: LibraryMeta): void {
  try {
    localStorage.setItem(`ss_library_meta_v1_${uid}`, JSON.stringify(meta));
  } catch {
    // Ignore
  }
}

export const PersonalLibraryPanel: React.FC<PersonalLibraryPanelProps> = ({
  profile,
  notes,
  exams = [],
  tutorSessions = [],
  onSaveNote,
  onDeleteNote,
  onOpenSection,
}) => {
  const [meta, setMeta] = useState<LibraryMeta>(() => loadLibraryMeta(profile.uid));
  const [activeFolder, setActiveFolder] = useState<string>('All');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [newFolderName, setNewFolderName] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title' | 'subject'>('newest');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'note' | 'summary' | 'formula' | 'flashcard' | 'paper'>('all');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const favoriteSet = useMemo(() => new Set(meta.favoriteIds || []), [meta.favoriteIds]);

  const updateMeta = (next: LibraryMeta) => {
    setMeta(next);
    saveLibraryMeta(profile.uid, next);
  };

  const handleToggleFavorite = (noteId: string) => {
    const current = meta.favoriteIds || [];
    const next = current.includes(noteId)
      ? current.filter((id) => id !== noteId)
      : [...current, noteId];
    updateMeta({ ...meta, favoriteIds: next });
  };

  const handleAddFolder = () => {
    const clean = newFolderName.trim().slice(0, 32);
    if (!clean || meta.folders.includes(clean)) return;
    updateMeta({ ...meta, folders: [...meta.folders, clean] });
    setNewFolderName('');
  };

  const handleAssignFolder = (noteId: string, folder: string) => {
    updateMeta({
      ...meta,
      folderByNoteId: { ...meta.folderByNoteId, [noteId]: folder },
    });
  };

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = notes.filter((n) => {
      if (showFavoritesOnly && !favoriteSet.has(n.id)) return false;
      if (categoryFilter !== 'all' && n.type !== categoryFilter) return false;
      const f = meta.folderByNoteId[n.id] || 'General';
      if (activeFolder !== 'All' && f !== activeFolder) return false;
      if (q && !`${n.title} ${n.subject} ${n.chapter || ''} ${n.content}`.toLowerCase().includes(q)) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'subject') return a.subject.localeCompare(b.subject);
      const aId = a.id || '';
      const bId = b.id || '';
      return sortBy === 'oldest' ? aId.localeCompare(bId) : bId.localeCompare(aId);
    });
  }, [notes, meta.folderByNoteId, activeFolder, search, sortBy, categoryFilter, showFavoritesOnly, favoriteSet]);

  const selectedNote = filteredNotes.find((n) => n.id === selectedNoteId) || filteredNotes[0] || null;

  const handleRenameConfirm = async (note: StudyNote) => {
    const nextTitle = renameDraft.trim().slice(0, 140);
    if (!nextTitle) {
      setRenamingId(null);
      return;
    }
    setStatusError(null);
    try {
      await onSaveNote({ ...note, title: nextTitle }, false);
      setRenamingId(null);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Unable to rename item.');
    }
  };

  const handleDeleteConfirmed = async (id: string) => {
    setStatusError(null);
    try {
      await onDeleteNote(id);
      setConfirmDeleteId(null);
      if (selectedNoteId === id) setSelectedNoteId(null);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Unable to delete item.');
    }
  };

  const handleExportMd = (note: StudyNote) => {
    const blob = new Blob([`# ${note.title}\n\nSubject: ${note.subject}\n\n${note.content}`], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.title.replace(/[^a-z0-9-_]+/gi, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 ss-surface-library p-2 sm:p-3">
      {/* Unified Quick Counts for Library Sources */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricTile label="Saved Materials" value={notes.length} icon={FileText} />
        <MetricTile label="Library Folders" value={meta.folders.length} icon={Folder} />
        <MetricTile
          label="Question Papers"
          value={exams.length}
          icon={ClipboardCheck}
          onClick={() => onOpenSection?.('exams')}
        />
        <MetricTile
          label="AI Conversations"
          value={tutorSessions.length}
          icon={MessageSquare}
          onClick={() => onOpenSection?.('tutor')}
        />
      </div>

      {/* Folders + Search + Sort Bar */}
      <div className="ss-glass-panel rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowFavoritesOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
              showFavoritesOnly
                ? 'bg-amber-500 text-slate-950'
                : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Star className={`w-3 h-3 ${showFavoritesOnly ? 'fill-current' : ''}`} />
            Favorites
          </button>
          {['All', ...meta.folders].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setActiveFolder(f)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                activeFolder === f
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Folder className="w-3 h-3" />
              {f}
            </button>
          ))}
          <div className="flex items-center gap-1 ml-auto">
            <input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddFolder()}
              placeholder="New folder..."
              className="w-28 sm:w-36 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-[11px]"
            />
            <button
              type="button"
              onClick={handleAddFolder}
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-2 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-200 cursor-pointer"
              aria-label="Create folder"
            >
              <FolderPlus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search library items..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
          <select
            aria-label="Filter by material type"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as typeof categoryFilter)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
          >
            <option value="all">All Material Types</option>
            <option value="note">Notes &amp; Mind Maps</option>
            <option value="summary">Summaries &amp; Revision Sheets</option>
            <option value="formula">Formula Sheets</option>
            <option value="flashcard">Flashcards</option>
            <option value="paper">Question Papers &amp; Banks</option>
          </select>
          <select
            aria-label="Sort library items"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="title">Sort: Title A–Z</option>
            <option value="subject">Sort: Subject</option>
          </select>
          <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden shrink-0" role="group" aria-label="View mode">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              title="List view"
              className={`p-1.5 cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              title="Grid view"
              className={`p-1.5 cursor-pointer border-l border-slate-300 dark:border-slate-700 ${
                viewMode === 'grid'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {statusError && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            {statusError}
          </div>
        )}
      </div>

      {/* Two-Column Library Browser */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div
          className={`lg:col-span-5 max-h-[540px] overflow-y-auto pr-1 ${
            viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start' : 'space-y-2'
          }`}
        >
          {filteredNotes.length === 0 ? (
            <div className={`ss-glass-panel rounded-2xl p-6 text-center text-xs text-slate-500 ${viewMode === 'grid' ? 'sm:col-span-2' : ''}`}>
              {showFavoritesOnly
                ? 'No favorited items match this filter yet. Click the star icon on any material to favorite it.'
                : 'No saved items match this filter yet. Generate materials in the AI Content Centre or create a note!'}
            </div>
          ) : (
            filteredNotes.map((note) => {
              const folder = meta.folderByNoteId[note.id] || 'General';
              const isSelected = selectedNote?.id === note.id;
              const isFav = favoriteSet.has(note.id);
              return (
                <div
                  key={note.id}
                  onClick={() => setSelectedNoteId(note.id)}
                  className={`rounded-xl border p-3 cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/15'
                      : 'border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      {renamingId === note.id ? (
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <input
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && void handleRenameConfirm(note)}
                            className="flex-1 rounded border border-indigo-500 bg-white dark:bg-slate-950 px-2 py-0.5 text-xs"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => void handleRenameConfirm(note)}
                            className="p-1 text-emerald-600 cursor-pointer"
                            aria-label="Confirm rename"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setRenamingId(null)}
                            className="p-1 text-slate-400 cursor-pointer"
                            aria-label="Cancel rename"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {note.title}
                        </div>
                      )}
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {note.subject} · {note.type} · {folder}
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(note.id)}
                        className="p-1 rounded hover:bg-amber-500/15 cursor-pointer"
                        aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                        title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        <Star className={`w-3 h-3 ${isFav ? 'text-amber-500 fill-amber-500' : 'text-slate-400'}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingId(note.id);
                          setRenameDraft(note.title);
                        }}
                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                        aria-label="Rename item"
                      >
                        <Pencil className="w-3 h-3 text-slate-500" />
                      </button>
                      {confirmDeleteId === note.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleDeleteConfirmed(note.id)}
                            className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold cursor-pointer"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-1 py-0.5 rounded border border-slate-300 dark:border-slate-600 text-[10px] cursor-pointer"
                          >
                            No
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(note.id)}
                          className="p-1 rounded hover:bg-rose-500/15 cursor-pointer"
                          aria-label="Delete item"
                        >
                          <Trash2 className="w-3 h-3 text-rose-500" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="lg:col-span-7">
          {selectedNote ? (
            <div className="ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white truncate">
                    {selectedNote.title}
                  </h3>
                  <div className="text-xs text-slate-500">
                    {selectedNote.subject} {selectedNote.chapter ? `· ${selectedNote.chapter}` : ''}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(selectedNote.id)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                      favoriteSet.has(selectedNote.id)
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                        : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Star className={`w-3 h-3 ${favoriteSet.has(selectedNote.id) ? 'fill-current' : ''}`} />
                    {favoriteSet.has(selectedNote.id) ? 'Starred' : 'Star'}
                  </button>
                  <select
                    aria-label="Move to folder"
                    value={meta.folderByNoteId[selectedNote.id] || 'General'}
                    onChange={(e) => handleAssignFolder(selectedNote.id, e.target.value)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-[11px]"
                  >
                    {meta.folders.map((f) => (
                      <option key={f} value={f}>
                        Folder: {f}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleExportMd(selectedNote)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Download className="w-3 h-3" /> .md
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const lines = selectedNote.content
                        .split('\n')
                        .map((l) => l.trim())
                        .filter(Boolean);
                      downloadCheatSheetPdf(
                        {
                          topic: selectedNote.title,
                          subject: selectedNote.subject,
                          tldr: lines.slice(0, 6).join(' ').slice(0, 600),
                          threeBulletRecap: lines.slice(0, 20),
                          keyFormulasOrRules: lines.filter((l) => l.includes('=') || l.includes('$')).slice(0, 12),
                          commonMistakes: lines.filter((l) => /mistake|note|confirm|trap/i.test(l)).slice(0, 8),
                          examTip: `${profile.board} · Class ${profile.classLevel} · Personal Library Export`,
                        },
                        profile
                      );
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Printer className="w-3 h-3" /> PDF
                  </button>
                </div>
              </div>

              <VoiceReadAloudBar
                text={selectedNote.content}
                defaultLanguage={profile.preferredLanguage}
                compact
              />

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4 max-h-[420px] overflow-y-auto text-sm leading-relaxed">
                <FormattedStudyText content={selectedNote.content} />
              </div>
            </div>
          ) : (
            <div className="ss-glass-panel rounded-2xl p-8 text-center text-xs text-slate-500">
              Select a saved item from your Personal Library to read, listen aloud, organize into folders, or export.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
