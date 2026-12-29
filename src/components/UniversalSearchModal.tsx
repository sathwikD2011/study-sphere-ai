import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Clock,
  FileText,
  FlaskConical,
  MessageSquare,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { EXTRA_STUDIO_CATALOG } from './studios/extraStudioCatalog';
import { EDUCATION_PROGRAMMES, UNIVERSAL_STUDIOS } from '../data/universalEducationCatalog';
import type {
  ExamRecord,
  NavSectionId,
  StudyNote,
  SubjectSyllabus,
  TutorSession,
} from '../types/studySphere';

interface SearchResultItem {
  id: string;
  category: 'Subject' | 'Chapter' | 'Note' | 'Conversation' | 'Studio' | 'Paper';
  title: string;
  subtitle: string;
  section: NavSectionId;
  action?: () => void;
}

interface UniversalSearchModalProps {
  open: boolean;
  onClose: () => void;
  syllabi: SubjectSyllabus[];
  notes: StudyNote[];
  tutorSessions: TutorSession[];
  exams: ExamRecord[];
  onNavigate: (section: NavSectionId) => void;
  onOpenExam?: (subject: string, chapters: string[]) => void;
  onOpenTutorPrompt?: (subject: string, prompt: string) => void;
}

const CORE_STUDIOS: Array<{ id: string; title: string; subtitle: string; section: NavSectionId }> = [
  { id: 'st_ai_teacher', title: 'Universal AI Teacher', subtitle: 'Step-by-step adaptive AI tutoring & voice', section: 'tutor' },
  { id: 'st_content_centre', title: 'AI Content Generation Centre', subtitle: 'Notes, MCQs, papers, mind maps, scripts (19 formats)', section: 'notes' },
  { id: 'st_library', title: 'Personal Library', subtitle: 'Folders, saved notes, papers, flashcards & exports', section: 'notes' },
  { id: 'st_exam_prep', title: 'AI Exam & Preparation Centre', subtitle: 'Question paper generator, paper analyser, handwritten evaluator, smart question bank, analytics & teacher tools', section: 'exam_prep' },
  { id: 'st_exam_centre', title: 'Exam Preparation Centre', subtitle: 'Board papers, timed exams & AI grader', section: 'exams' },
  { id: 'st_pyqs', title: 'PYQ Archive', subtitle: 'Previous-year question papers & trends', section: 'pyqs' },

  { id: 'st_comics', title: 'Comics Learning Studio', subtitle: 'Visual story comics for chapters', section: 'comics' },
  { id: 'st_videos', title: 'Interactive Learning Studio', subtitle: '3D models, simulations, diagrams & visual explanations', section: 'videos' },
  { id: 'st_ecosystem', title: '3D, Lab, Whiteboard & Career Studios', subtitle: 'Interactive simulations & 39 studios', section: 'ecosystem' },
  { id: 'st_labverse', title: 'LABVERSE — AI Virtual Laboratory', subtitle: 'Physics, Chemistry, Biology, Math & Computer 3D labs, textbook activities, exams & PDF notebook', section: 'labverse' },
  { id: 'st_education', title: 'Universal Education & All-Degrees Hub', subtitle: 'Pre-K to Ph.D., B.Tech, MBBS, MBA, LLB, CA/CFA, JEE/NEET/UPSC, Thesis & Higher-Ed Labs', section: 'education' },
  { id: 'st_innovation', title: 'Virtual Field Trips, Maker Studio & Portfolio', subtitle: 'AI tours, prototype blueprints, digital portfolio PDF & platform audit', section: 'innovation' },
  { id: 'st_discovery', title: 'Discovery Universe', subtitle: 'Explore Physics, Chemistry, Biology, Math, Geography, History & Tech in real life with AI photo scanner & 3D models', section: 'discovery' },
  { id: 'st_intelligence', title: 'AI Personal Learning Intelligence', subtitle: 'Personalised 8-step paths, hint-first coach, spaced revision & performance analytics', section: 'intelligence' },
  { id: 'st_arena', title: 'Game Arena', subtitle: 'Play educational games for instant XP', section: 'arena' },
];

export const UniversalSearchModal: React.FC<UniversalSearchModalProps> = ({
  open,
  onClose,
  syllabi,
  notes,
  tutorSessions,
  exams,
  onNavigate,
  onOpenExam,
  onOpenTutorPrompt,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [catFilter, setCatFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'relevance' | 'title' | 'category'>('relevance');
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const parsed = JSON.parse(localStorage.getItem('ss_recent_searches_v1') || '[]');
      return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string').slice(0, 6) : [];
    } catch {
      return [];
    }
  });
  const inputRef = useRef<HTMLInputElement | null>(null);

  const saveRecentSearch = (term: string) => {
    const cleaned = term.trim();
    if (cleaned.length < 2) return;
    setRecentSearches((prev) => {
      const next = [cleaned, ...prev.filter((t) => t.toLowerCase() !== cleaned.toLowerCase())].slice(0, 6);
      try {
        localStorage.setItem('ss_recent_searches_v1', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem('ss_recent_searches_v1');
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setCatFilter('All');
      setSortBy('relevance');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const allItems = useMemo<SearchResultItem[]>(() => {
    const out: SearchResultItem[] = [];

    for (const s of CORE_STUDIOS) {
      out.push({
        id: s.id,
        category: 'Studio',
        title: s.title,
        subtitle: s.subtitle,
        section: s.section,
      });
    }

    for (const es of EXTRA_STUDIO_CATALOG) {
      out.push({
        id: `extra_${es.id}`,
        category: 'Studio',
        title: es.title,
        subtitle: `${es.category} · ${es.subtitle}`,
        section: 'ecosystem',
      });
    }

    for (const prog of EDUCATION_PROGRAMMES) {
      out.push({
        id: `prog_${prog.id}`,
        category: 'Subject',
        title: prog.title,
        subtitle: `${prog.category} · ${prog.branches.slice(0, 4).join(', ')}`,
        section: 'education',
      });
    }

    for (const ust of UNIVERSAL_STUDIOS) {
      out.push({
        id: `ust_${ust.id}`,
        category: 'Studio',
        title: ust.title,
        subtitle: `Universal Studio ${ust.number} · ${ust.description}`,
        section: ust.targetSection,
      });
    }

    for (const syl of syllabi) {
      out.push({
        id: `sub_${syl.subject}`,
        category: 'Subject',
        title: syl.subject,
        subtitle: `${syl.board} Class ${syl.classLevel} · ${syl.units.length} units`,
        section: 'syllabus',
      });
      for (const u of syl.units) {
        for (const ch of u.chapters) {
          out.push({
            id: `ch_${syl.subject}_${ch.id}`,
            category: 'Chapter',
            title: ch.title,
            subtitle: `${syl.subject} · ${u.title}`,
            section: 'tutor',
            action: onOpenTutorPrompt
              ? () => onOpenTutorPrompt(syl.subject, `Explain "${ch.title}" step by step with a real-life example.`)
              : undefined,
          });
        }
      }
    }

    for (const n of notes) {
      out.push({
        id: `note_${n.id}`,
        category: 'Note',
        title: n.title,
        subtitle: `${n.subject} · ${n.type.replace('_', ' ')}`,
        section: 'notes',
      });
    }

    for (const ses of tutorSessions) {
      out.push({
        id: `chat_${ses.id}`,
        category: 'Conversation',
        title: ses.title || `${ses.subject} Chat`,
        subtitle: `${ses.subject} · ${ses.messages?.length || 0} messages`,
        section: 'tutor',
      });
    }

    for (const ex of exams) {
      out.push({
        id: `exam_${ex.id}`,
        category: 'Paper',
        title: ex.paperTitle || `${ex.subject} Paper`,
        subtitle: `${ex.subject} · ${ex.totalMarks} marks · ${ex.status}`,
        section: ex.status === 'evaluated' ? 'results' : 'exams',
        action: onOpenExam
          ? () => onOpenExam(ex.subject, ex.chapters || [])
          : undefined,
      });
    }

    return out;
  }, [syllabi, notes, tutorSessions, exams, onOpenExam, onOpenTutorPrompt]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = allItems.filter((item) => {
      if (catFilter !== 'All' && item.category !== catFilter) return false;
      if (!q) return true;
      return `${item.title} ${item.subtitle} ${item.category}`.toLowerCase().includes(q);
    });
    if (sortBy === 'title') {
      matches.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'category') {
      matches.sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title));
    } else if (q) {
      matches.sort((a, b) => {
        const aStarts = a.title.toLowerCase().startsWith(q) ? 0 : 1;
        const bStarts = b.title.toLowerCase().startsWith(q) ? 0 : 1;
        if (aStarts !== bStarts) return aStarts - bStarts;
        const aInTitle = a.title.toLowerCase().includes(q) ? 0 : 1;
        const bInTitle = b.title.toLowerCase().includes(q) ? 0 : 1;
        return aInTitle - bInTitle;
      });
    }
    return matches.slice(0, 40);
  }, [allItems, query, catFilter, sortBy]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, catFilter, sortBy]);

  const handleSelect = (item: SearchResultItem) => {
    if (query.trim().length >= 2) {
      saveRecentSearch(query);
    }
    onClose();
    if (item.action) {
      item.action();
    } else {
      onNavigate(item.section);
    }
  };

  if (!open) return null;

  const categories = ['All', 'Studio', 'Subject', 'Chapter', 'Note', 'Conversation', 'Paper'];

  const renderIcon = (cat: SearchResultItem['category']) => {
    switch (cat) {
      case 'Subject':
      case 'Chapter':
        return <BookOpen className="w-4 h-4 text-sky-500" />;
      case 'Note':
        return <FileText className="w-4 h-4 text-emerald-500" />;
      case 'Conversation':
        return <MessageSquare className="w-4 h-4 text-violet-500" />;
      case 'Paper':
        return <ClipboardCheck className="w-4 h-4 text-amber-500" />;
      case 'Studio':
      default:
        return <FlaskConical className="w-4 h-4 text-indigo-500" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/70 backdrop-blur-sm flex items-start justify-center p-3 sm:pt-16"
      role="dialog"
      aria-modal="true"
      aria-label="Universal Search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 shadow-2xl overflow-hidden flex flex-col max-h-[82vh]">
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-indigo-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((prev) => Math.min(filtered.length - 1, prev + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((prev) => Math.max(0, prev - 1));
              } else if (e.key === 'Enter' && filtered[activeIndex]) {
                e.preventDefault();
                handleSelect(filtered[activeIndex]);
              }
            }}
            placeholder="Search subjects, chapters, notes, chats, papers, or any studio..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <span className="hidden sm:inline text-[10px] font-mono px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-400">
            ESC
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Universal Search"
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                  catFilter === cat
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
            <span>Sort</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'relevance' | 'title' | 'category')}
              aria-label="Sort search results"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 cursor-pointer focus:outline-none"
            >
              <option value="relevance">Relevance</option>
              <option value="title">Title A–Z</option>
              <option value="category">Category</option>
            </select>
          </label>
        </div>

        {!query.trim() && recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-slate-100 dark:border-slate-800/70 bg-white dark:bg-slate-950">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 mr-1">
                <Clock className="w-3 h-3" />
                Recent
              </span>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    setQuery(term);
                    inputRef.current?.focus();
                  }}
                  className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer truncate max-w-[160px]"
                >
                  {term}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={clearRecentSearches}
              className="text-[11px] text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
            >
              Clear
            </button>
          </div>
        )}

        <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              <Sparkles className="w-5 h-5 mx-auto mb-2 text-slate-400" />
              No matches found for &ldquo;{query}&rdquo;. Try searching a chapter name, subject, note, or studio.
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item)}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  idx === activeIndex
                    ? 'bg-indigo-500/12 dark:bg-indigo-500/20'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-900 flex items-center justify-center shrink-0">
                    {renderIcon(item.category)}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="hidden sm:inline text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {item.category}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Use ↑ ↓ arrows and Enter to jump directly</span>
          <span>{filtered.length} results</span>
        </div>
      </div>
    </div>
  );
};
