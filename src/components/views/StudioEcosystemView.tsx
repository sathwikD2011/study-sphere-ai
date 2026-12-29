import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Atom,
  BookImage,
  BookOpen,
  Box,
  Calculator,
  ClipboardCheck,
  Clock,
  Code2,
  Compass,
  FileText,
  Film,
  FlaskConical,
  GraduationCap,
  Languages,
  Layers,
  Network,
  Palette,
  PenTool,
  Presentation,
  Search,
  Sparkles,
  Star,
  Wifi,
  WifiOff,
  Wrench,
} from 'lucide-react';
import { CareerScholarshipStudio } from '../studios/CareerScholarshipStudio';
import { CodingStudio } from '../studios/CodingStudio';
import { DocumentStudio } from '../studios/DocumentStudio';
import { GraphicDesignStudio } from '../studios/GraphicDesignStudio';
import { MindMapStudio } from '../studios/MindMapStudio';
import { PresentationStudio } from '../studios/PresentationStudio';
import { UniversalAiStudio, type AiStudioPresetConfig } from '../studios/UniversalAiStudio';
import { EXTRA_STUDIO_CATALOG } from '../studios/extraStudioCatalog';
import { PageHeader } from '../ui/DesignSystem';
import { ResearchStudioView } from './ResearchStudioView';
import type {
  ChapterProgress,
  ExamRecord,
  MistakeVaultItem,
  NavSectionId,
  StudyNote,
  StudyPlanItem,
  SubjectSyllabus,
  UpcomingExamSchedule,
  UserProfile,
} from '../../types/studySphere';

type EmbeddedStudioId =
  | 'hub'
  | 'research'
  | 'presentation'
  | 'graphic'
  | 'document'
  | 'mindmap'
  | 'coding'
  | 'career'
  | 'preset';

type StudioCategory =
  | 'AI Learning'
  | 'Exams & Prep'
  | 'Create & Design'
  | 'STEM & Math'
  | 'Languages'
  | 'Coding & Tech'
  | 'Revision'
  | 'Creative'
  | 'Teacher & School'
  | 'Career & Future';

interface StudioCardMeta {
  id: string;
  title: string;
  subtitle: string;
  category: StudioCategory;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  offlineCapable?: boolean;
  action:
    | { kind: 'embed'; tab: EmbeddedStudioId }
    | { kind: 'nav'; target: NavSectionId }
    | { kind: 'preset'; preset: AiStudioPresetConfig };
  roles: Array<'student' | 'teacher' | 'parent' | 'school_admin' | 'platform_admin'>;
  tip: string;
}

const ALL_ROLES: StudioCardMeta['roles'] = [
  'student',
  'teacher',
  'parent',
  'school_admin',
  'platform_admin',
];

const STUDIO_CATALOG: StudioCardMeta[] = [
  {
    id: 'virtual-lab',
    title: 'AI Virtual Laboratory Studio',
    subtitle: 'Interactive physics, chemistry & biology simulations',
    category: 'STEM & Math',
    icon: FlaskConical,
    accent: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-500',
    action: { kind: 'nav', target: 'ecosystem' },
    roles: ALL_ROLES,
    tip: 'Experiment safely with pH, kinematics & science labs',
  },
  {
    id: 'studio-3d',
    title: '3D Learning Studio',
    subtitle: 'Interactive 3D geometry solids & atomic models',
    category: 'STEM & Math',
    icon: Box,
    accent: 'from-sky-500/20 to-cyan-500/10 border-sky-500/30 text-sky-500',
    action: { kind: 'nav', target: 'ecosystem' },
    roles: ALL_ROLES,
    tip: 'Rotate Euler solids and orbital shells',
  },
  {
    id: 'whiteboard',
    title: 'AI Smart Whiteboard Studio',
    subtitle: 'Draw equations, diagrams & get AI vision feedback',
    category: 'AI Learning',
    icon: PenTool,
    accent: 'from-indigo-500/20 to-violet-500/10 border-indigo-500/30 text-indigo-500',
    action: { kind: 'nav', target: 'ecosystem' },
    roles: ['student', 'teacher', 'school_admin', 'platform_admin'],
    tip: 'Sketch solutions & export PNG or save to Notes',
    offlineCapable: true,
  },
  {
    id: 'video-studio',
    title: 'Interactive Learning Studio',
    subtitle: '3D models, STEM simulations, diagrams & visual concept explorer',
    category: 'STEM & Math',
    icon: Film,
    accent: 'from-rose-500/20 to-orange-500/10 border-rose-500/30 text-rose-500',
    action: { kind: 'nav', target: 'videos' },
    roles: ALL_ROLES,
    tip: 'Explore 3D models, labs & interactive demonstrations',
  },
  {
    id: 'comic-studio',
    title: 'AI Comic Creation Studio',
    subtitle: 'Educational comics, scripts & story universes',
    category: 'Create & Design',
    icon: BookImage,
    accent: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-500',
    action: { kind: 'nav', target: 'comics' },
    roles: ALL_ROLES,
    tip: 'Turn tricky chapters into illustrated comic books',
  },
  {
    id: 'notes-studio',
    title: 'AI Notes & Research Studio',
    subtitle: 'Chapter notebooks, study guides & source-grounded chat',
    category: 'AI Learning',
    icon: BookOpen,
    accent: 'from-blue-500/20 to-indigo-500/10 border-blue-500/30 text-blue-500',
    action: { kind: 'embed', tab: 'research' },
    roles: ALL_ROLES,
    tip: 'Ask questions directly from your syllabus',
    offlineCapable: true,
  },
  {
    id: 'flashcard-studio',
    title: 'AI Flashcard & Revision Studio',
    subtitle: 'Spaced-repetition active recall decks & revision',
    category: 'Revision',
    icon: Layers,
    accent: 'from-purple-500/20 to-fuchsia-500/10 border-purple-500/30 text-purple-500',
    action: { kind: 'nav', target: 'revision' },
    roles: ALL_ROLES,
    tip: 'Drill definitions, formulas & dates daily',
    offlineCapable: true,
  },
  {
    id: 'presentation-studio',
    title: 'AI Presentation Studio',
    subtitle: 'AI slide deck builder, speaker notes & HTML export',
    category: 'Create & Design',
    icon: Presentation,
    accent: 'from-indigo-500/20 to-sky-500/10 border-indigo-500/30 text-indigo-400',
    action: { kind: 'embed', tab: 'presentation' },
    roles: ['student', 'teacher', 'school_admin', 'platform_admin'],
    tip: 'Present fullscreen or export standalone slides',
  },
  {
    id: 'graphic-studio',
    title: 'AI Graphic Design & Poster Studio',
    subtitle: 'Formula cards, infographics, posters & PNG export',
    category: 'Create & Design',
    icon: Palette,
    accent: 'from-pink-500/20 to-rose-500/10 border-pink-500/30 text-pink-500',
    action: { kind: 'embed', tab: 'graphic' },
    roles: ['student', 'teacher', 'school_admin', 'platform_admin'],
    tip: 'Design revision posters & export PNG',
    offlineCapable: true,
  },
  {
    id: 'document-studio',
    title: 'AI Document & PDF Studio',
    subtitle: 'Lab reports, essays, lesson plans & print-ready PDF',
    category: 'Create & Design',
    icon: FileText,
    accent: 'from-teal-500/20 to-emerald-500/10 border-teal-500/30 text-teal-500',
    action: { kind: 'embed', tab: 'document' },
    roles: ALL_ROLES,
    tip: 'Draft with AI & print to clean PDF',
  },
  {
    id: 'mindmap-studio',
    title: 'AI Mind Map Studio',
    subtitle: 'Interactive radial concept maps with SVG export',
    category: 'Revision',
    icon: Network,
    accent: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-500',
    action: { kind: 'embed', tab: 'mindmap' },
    roles: ALL_ROLES,
    tip: 'Map chapters visually & zoom subtopics',
    offlineCapable: true,
  },
  {
    id: 'coding-studio',
    title: 'AI Coding Studio',
    subtitle: 'Sandboxed HTML/CSS/JS runner & AI code mentor',
    category: 'Coding & Tech',
    icon: Code2,
    accent: 'from-emerald-500/20 to-lime-500/10 border-emerald-500/30 text-emerald-400',
    action: { kind: 'embed', tab: 'coding' },
    roles: ['student', 'teacher', 'school_admin', 'platform_admin'],
    tip: 'Run code safely & debug with AI',
    offlineCapable: true,
  },
  {
    id: 'career-studio',
    title: 'Career & Scholarship Studio',
    subtitle: 'Pathways, roadmaps & official scholarship portals',
    category: 'Career & Future',
    icon: Compass,
    accent: 'from-amber-500/20 to-yellow-500/10 border-amber-500/30 text-amber-500',
    action: { kind: 'embed', tab: 'career' },
    roles: ALL_ROLES,
    tip: 'Plan streams, exams & verified official portals',
  },
  {
    id: 'math-formula-studio',
    title: 'Mathematics & Formula Explorer',
    subtitle: 'Step-by-step proofs, algebra, geometry & numericals',
    category: 'STEM & Math',
    icon: Calculator,
    accent: 'from-blue-500/20 to-cyan-500/10 border-blue-500/30 text-blue-500',
    action: {
      kind: 'preset',
      preset: {
        id: 'math-formula',
        title: 'Mathematics & Formula Explorer',
        subtitle: 'Derive formulas, solve numericals step by step & practice similar board questions',
        placeholder: 'e.g., Quadratic Formula, Trigonometry Identities, Surface Areas & Volumes',
        defaultSubject: 'Mathematics',
        modeLabel: 'STEM & Math Studio',
        promptPrefix: 'Act as an expert Mathematics tutor. Show the core formula, variable meanings, derivation intuition, 2 worked numericals step-by-step, and 3 practice problems with answers.',
        quickTopics: ['Quadratic Formula', 'Trigonometric Identities', 'Arithmetic Progressions', 'Circle Theorems'],
      },
    },
    roles: ALL_ROLES,
    tip: 'Worked examples + practice problems in one sheet',
  },
  {
    id: 'science-experiment-studio',
    title: 'Science Experiment Planner',
    subtitle: 'Aim, apparatus, procedure, observations & viva prep',
    category: 'STEM & Math',
    icon: Wrench,
    accent: 'from-teal-500/20 to-green-500/10 border-teal-500/30 text-teal-500',
    action: {
      kind: 'preset',
      preset: {
        id: 'science-exp',
        title: 'Science Experiment Planner',
        subtitle: 'Structured Physics, Chemistry & Biology lab write-ups with safety checks and viva questions',
        placeholder: 'e.g., Ohm’s Law Verification, Acid-Base Indicators, Stomata Slide Observation',
        defaultSubject: 'Science',
        modeLabel: 'Science Lab Studio',
        promptPrefix: 'Act as a practical Science lab instructor. Produce a clean lab manual entry: Aim, Apparatus/Materials, Safety Precautions, Procedure, Observation Table template, Expected Conclusion, and 5 viva Q&As.',
        quickTopics: ['Ohm’s Law Circuit', 'Refraction via Glass Slab', 'pH of Household Solutions', 'Photosynthesis Leaf Test'],
      },
    },
    roles: ALL_ROLES,
    tip: 'Generate clean lab records & viva prep',
  },
  {
    id: 'language-writing-studio',
    title: 'Languages, Grammar & Writing Studio',
    subtitle: 'English, Telugu & Hindi essays, letters, grammar & translation',
    category: 'Languages',
    icon: Languages,
    accent: 'from-violet-500/20 to-purple-500/10 border-violet-500/30 text-violet-500',
    action: {
      kind: 'preset',
      preset: {
        id: 'language-writing',
        title: 'Languages, Grammar & Writing Studio',
        subtitle: 'Essays, formal/informal letters, grammar drills, vocabulary & bilingual translation',
        placeholder: 'e.g., Formal letter to Principal, Active vs Passive Voice, Translate paragraph to Telugu',
        defaultSubject: 'English',
        modeLabel: 'Language Studio',
        promptPrefix: 'Act as a multilingual Language & Writing coach. Give clear grammar rules, model writing/translation, key vocabulary meanings, and common mistakes to avoid.',
        quickTopics: ['Formal Letter Format', 'Essay on Renewable Energy', 'Tenses Quick Drill', 'Bilingual Vocabulary List'],
      },
    },
    roles: ALL_ROLES,
    tip: 'Supports English, Telugu, Hindi & more',
  },
  {
    id: 'worksheet-exam-studio',
    title: 'Worksheet & Question Paper Studio',
    subtitle: 'Structured MCQs, short/long answers & marking schemes',
    category: 'Exams & Prep',
    icon: ClipboardCheck,
    accent: 'from-rose-500/20 to-pink-500/10 border-rose-500/30 text-rose-500',
    action: {
      kind: 'preset',
      preset: {
        id: 'worksheet-maker',
        title: 'Worksheet & Question Paper Studio',
        subtitle: 'Generate chapter worksheets with answer keys and step-wise marking schemes',
        placeholder: 'e.g., Class 10 Electricity 25-mark worksheet with MCQs and numericals',
        defaultSubject: 'Science',
        modeLabel: 'Exam Prep Studio',
        promptPrefix: 'Create a balanced printable practice worksheet/question paper with Sections A (MCQ), B (Short Answer), C (Long Answer/Numerical), followed by a separate Answer Key and Marking Scheme.',
        quickTopics: ['Light Reflection 20-Mark Test', 'Real Numbers Practice Sheet', 'Chemical Equations Quiz', 'Nationalism in India Revision'],
      },
    },
    roles: ALL_ROLES,
    tip: 'Print to PDF or save straight to My Notes',
  },
  {
    id: 'exam-centre-studio',
    title: 'Mock Exam & AI Evaluator Centre',
    subtitle: 'Timed tests & handwritten answer-sheet grading',
    category: 'Exams & Prep',
    icon: ClipboardCheck,
    accent: 'from-orange-500/20 to-red-500/10 border-orange-500/30 text-orange-500',
    action: { kind: 'nav', target: 'exams' },
    roles: ALL_ROLES,
    tip: 'Practice under real exam timer & get feedback',
  },
  {
    id: 'python-logic-studio',
    title: 'Python, AI & Logic Builder Studio',
    subtitle: 'Beginner-to-pro Python programs, algorithms & AI concepts',
    category: 'Coding & Tech',
    icon: Code2,
    accent: 'from-sky-500/20 to-indigo-500/10 border-sky-500/30 text-sky-500',
    action: {
      kind: 'preset',
      preset: {
        id: 'python-logic',
        title: 'Python, AI & Logic Builder Studio',
        subtitle: 'Learn Python syntax, flowcharts, problem decomposition & beginner AI concepts',
        placeholder: 'e.g., Prime number checker in Python, Explain how Neural Networks work',
        defaultSubject: 'Computer Science',
        modeLabel: 'Coding & Tech Studio',
        promptPrefix: 'Act as a friendly Computer Science & Python mentor. Provide step-by-step logic, clean commented Python code, dry-run trace, time complexity intuition, and 2 mini challenges.',
        quickTopics: ['Python Loops & Lists', 'Binary Search Explained', 'How Machine Learning Works', 'Build a Calculator Logic'],
      },
    },
    roles: ['student', 'teacher', 'school_admin', 'platform_admin'],
    tip: 'Clear commented code + dry-run walkthroughs',
  },
  {
    id: 'teacher-lesson-studio',
    title: 'Teacher Lesson & Assignment Studio',
    subtitle: '45-minute lesson plans, rubrics & classroom quizzes',
    category: 'Teacher & School',
    icon: GraduationCap,
    accent: 'from-emerald-500/20 to-blue-500/10 border-emerald-500/30 text-emerald-600',
    action: {
      kind: 'preset',
      preset: {
        id: 'teacher-lesson',
        title: 'Teacher Lesson & Assignment Studio',
        subtitle: 'Structured lesson plans, board activities, homework prompts & grading rubrics',
        placeholder: 'e.g., 45-min lesson plan on Carbon and its Compounds for Class 10',
        defaultSubject: 'Science',
        modeLabel: 'Teacher Studio',
        promptPrefix: 'Act as an experienced curriculum designer. Create a practical 45-minute classroom lesson plan: Learning Objectives, Warm-Up (5m), Core Concept Teaching (20m), Activity/Board Work (10m), Quick Exit Quiz (5m), Homework & Rubric.',
        quickTopics: ['Class 10 Electricity Lesson Plan', 'Triangles Proof Activity', 'Democracy Case Study Debate', '5-Question Exit Ticket'],
      },
    },
    roles: ['teacher', 'school_admin', 'platform_admin'],
    tip: 'Save reusable lesson sheets & print PDFs',
  },
  {
    id: 'quick-revision-studio',
    title: 'Last-Minute Quick Revision Studio',
    subtitle: '1-page cheat sheets, key dates, definitions & traps',
    category: 'Revision',
    icon: Sparkles,
    accent: 'from-fuchsia-500/20 to-pink-500/10 border-fuchsia-500/30 text-fuchsia-500',
    action: {
      kind: 'preset',
      preset: {
        id: 'quick-revision',
        title: 'Last-Minute Quick Revision Studio',
        subtitle: 'High-yield 1-page summaries, formulas, common mistakes & rapid self-check',
        placeholder: 'e.g., Acids Bases and Salts 1-page exam revision sheet',
        defaultSubject: 'Science',
        modeLabel: 'Revision Studio',
        promptPrefix: 'Create a high-yield 1-page rapid revision sheet: Must-Know Definitions, Formulas/Key Dates, Top 5 Exam Traps to Avoid, Mnemonics/Memory Tricks, and 5 Rapid-Fire Check Questions with answers.',
        quickTopics: ['Life Processes Cheat Sheet', 'Quadratic Equations Summary', 'Metals & Non-Metals Key Points', 'Power Sharing Rapid Notes'],
      },
    },
    roles: ALL_ROLES,
    tip: 'High-yield summary before any class test',
  },
  {
    id: 'interview-skill-studio',
    title: 'Interview & Communication Studio',
    subtitle: 'Viva practice, presentations, debates & speech coaching',
    category: 'Career & Future',
    icon: GraduationCap,
    accent: 'from-indigo-500/20 to-purple-500/10 border-indigo-500/30 text-indigo-500',
    action: {
      kind: 'preset',
      preset: {
        id: 'interview-skills',
        title: 'Interview & Communication Studio',
        subtitle: 'Practice viva answers, scholarship interviews, debates & confident speech scripts',
        placeholder: 'e.g., Scholarship interview practice for Class 10 student, 2-min speech on AI',
        defaultSubject: 'English',
        modeLabel: 'Career & Communication Studio',
        promptPrefix: 'Act as a supportive communication & interview coach. Provide likely questions, strong sample answers, body-language/delivery tips, and a short practice drill.',
        quickTopics: ['Science Fair Viva Prep', 'Scholarship Interview Q&A', '2-Minute School Speech', 'Debate Opening Statement'],
      },
    },
    roles: ALL_ROLES,
    tip: 'Build confidence for vivas, speeches & interviews',
  },
];

const CATEGORY_TABS: Array<'All' | 'Favorites' | 'Recent' | StudioCategory> = [
  'All',
  'Favorites',
  'Recent',
  'AI Learning',
  'Exams & Prep',
  'Create & Design',
  'STEM & Math',
  'Languages',
  'Coding & Tech',
  'Revision',
  'Creative',
  'Teacher & School',
  'Career & Future',
];

function loadIdList(key: string): string[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

interface StudioEcosystemViewProps {
  profile: UserProfile;
  isDemoMode: boolean;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  exams: ExamRecord[];
  upcomingExams: UpcomingExamSchedule[];
  studyPlans: StudyPlanItem[];
  notes: StudyNote[];
  mistakeVault: MistakeVaultItem[];
  preselectedChapter: { subject: string; chapterId?: string; chapterTitle?: string } | null;
  onClearPreselectedChapter: () => void;
  onSaveToNotes: (note: StudyNote) => Promise<void>;
  onSavePlanBatch: (items: StudyPlanItem[]) => Promise<void>;
  onCaptureMistake: (item: MistakeVaultItem) => Promise<void>;
  onNavigate: (section: NavSectionId) => void;
}

export const StudioEcosystemView: React.FC<StudioEcosystemViewProps> = ({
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
  const favKey = `ss_studio_favs_v1_${profile.uid}`;
  const recentKey = `ss_studio_recent_v1_${profile.uid}`;

  const [activeStudio, setActiveStudio] = useState<EmbeddedStudioId>(
    preselectedChapter ? 'research' : 'hub'
  );
  const [activePreset, setActivePreset] = useState<AiStudioPresetConfig | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<(typeof CATEGORY_TABS)[number]>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>(() => loadIdList(favKey));
  const [recents, setRecents] = useState<string[]>(() => loadIdList(recentKey));
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  const accessibleStudios = useMemo(() => {
    const merged: StudioCardMeta[] = [
      ...STUDIO_CATALOG,
      ...EXTRA_STUDIO_CATALOG.map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.subtitle,
        category: item.category,
        icon: item.icon,
        accent: item.accent,
        action: { kind: 'preset' as const, preset: item.preset },
        roles: item.roles,
        tip: item.tip,
      })),
    ];
    return merged.filter((s) => s.roles.includes(profile.role));
  }, [profile.role]);

  const toggleFavorite = (studioId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(studioId)
        ? prev.filter((id) => id !== studioId)
        : [studioId, ...prev];
      try {
        window.localStorage.setItem(favKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota
      }
      return next;
    });
  };

  const openStudioCard = (studio: StudioCardMeta) => {
    setRecents((prev) => {
      const next = [studio.id, ...prev.filter((id) => id !== studio.id)].slice(0, 8);
      try {
        window.localStorage.setItem(recentKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota
      }
      return next;
    });
    if (studio.action.kind === 'embed') {
      setActivePreset(null);
      setActiveStudio(studio.action.tab);
    } else if (studio.action.kind === 'preset') {
      setActivePreset(studio.action.preset);
      setActiveStudio('preset');
    } else {
      onNavigate(studio.action.target);
    }
  };

  const filteredStudios = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accessibleStudios
      .filter((s) => {
        if (categoryFilter === 'Favorites') return favorites.includes(s.id);
        if (categoryFilter === 'Recent') return recents.includes(s.id);
        if (categoryFilter !== 'All' && s.category !== categoryFilter) return false;
        return true;
      })
      .filter((s) => {
        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.subtitle.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.tip.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (categoryFilter === 'Recent') {
          return recents.indexOf(a.id) - recents.indexOf(b.id);
        }
        return 0;
      });
  }, [accessibleStudios, categoryFilter, searchQuery, favorites, recents]);

  const renderEmbeddedHeader = (title: string, subtitle: string) => (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200/75 dark:border-slate-800/75">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => {
            setActiveStudio('hub');
            setActivePreset(null);
          }}
          className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Studios</span>
        </button>
        <div className="min-w-0">
          <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
            {subtitle}
          </p>
        </div>
      </div>
      <div className="shrink-0 flex items-center gap-2">
        <label htmlFor="ss-studio-switch" className="sr-only">
          Switch studio workspace
        </label>
        <select
          id="ss-studio-switch"
          value={activeStudio === 'preset' ? 'hub' : activeStudio}
          onChange={(e) => {
            const next = e.target.value as EmbeddedStudioId;
            setActivePreset(null);
            setActiveStudio(next);
          }}
          className="min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer"
        >
          <option value="hub">Switch Studio...</option>
          <option value="research">AI Notes &amp; Research</option>
          <option value="presentation">Presentation Studio</option>
          <option value="graphic">Graphic Design Studio</option>
          <option value="document">Document Studio</option>
          <option value="mindmap">Mind Map Studio</option>
          <option value="coding">Coding Studio</option>
          <option value="career">Career &amp; Scholarships</option>
        </select>
      </div>
    </div>
  );

  if (activeStudio === 'research') {
    return (
      <div className="space-y-4">
        {renderEmbeddedHeader('AI Notes & Research Studio', 'Source-grounded notebooks, study guides & syllabus chat')}
        <ResearchStudioView
          profile={profile}
          isDemoMode={isDemoMode}
          syllabi={syllabi}
          progressMap={progressMap}
          exams={exams}
          upcomingExams={upcomingExams}
          studyPlans={studyPlans}
          notes={notes}
          mistakeVault={mistakeVault}
          preselectedChapter={preselectedChapter}
          onClearPreselectedChapter={onClearPreselectedChapter}
          onSaveToNotes={onSaveToNotes}
          onSavePlanBatch={onSavePlanBatch}
          onCaptureMistake={onCaptureMistake}
          onNavigate={onNavigate}
        />
      </div>
    );
  }

  if (activeStudio === 'presentation') {
    return (
      <div>
        {renderEmbeddedHeader('AI Presentation Studio', 'Build, present fullscreen & export multi-slide decks')}
        <PresentationStudio profile={profile} onSaveToNotes={onSaveToNotes} />
      </div>
    );
  }

  if (activeStudio === 'graphic') {
    return (
      <div>
        {renderEmbeddedHeader('AI Graphic Design Studio', 'Create formula cards, study posters & download PNG')}
        <GraphicDesignStudio profile={profile} />
      </div>
    );
  }

  if (activeStudio === 'document') {
    return (
      <div>
        {renderEmbeddedHeader('AI Document Studio', 'Lab reports, essays, lesson plans & print-ready PDF')}
        <DocumentStudio profile={profile} onSaveToNotes={onSaveToNotes} />
      </div>
    );
  }

  if (activeStudio === 'mindmap') {
    return (
      <div>
        {renderEmbeddedHeader('AI Mind Map Studio', 'Interactive concept maps with zoom & SVG export')}
        <MindMapStudio profile={profile} onSaveNote={onSaveToNotes} />
      </div>
    );
  }

  if (activeStudio === 'coding') {
    return (
      <div>
        {renderEmbeddedHeader('AI Coding Studio', 'Sandboxed HTML/CSS/JS playground & AI code mentor')}
        <CodingStudio profile={profile} />
      </div>
    );
  }

  if (activeStudio === 'career') {
    return (
      <div>
        {renderEmbeddedHeader('Career & Scholarship Centre', 'Pathways, roadmaps & verified official portals')}
        <CareerScholarshipStudio profile={profile} onSaveToNotes={onSaveToNotes} />
      </div>
    );
  }

  if (activeStudio === 'preset' && activePreset) {
    return (
      <div>
        {renderEmbeddedHeader(activePreset.title, activePreset.subtitle)}
        <UniversalAiStudio
          profile={profile}
          preset={activePreset}
          onSaveToNotes={onSaveToNotes}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Study Studios"
        description={`${accessibleStudios.length} dedicated workspaces for ${profile.role.replace('_', ' ')} learning — search, favorite, and open any studio.`}
      />

      <div className="ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search studios (e.g., Math, Coding, Telugu, Worksheet, Career, Lesson Plan...)"
            aria-label="Search studios"
            className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_TABS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer touch-manipulation select-none active:scale-[0.98] transition-transform ${
                categoryFilter === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat === 'Favorites' && <Star className="w-3 h-3" />}
              {cat === 'Recent' && <Clock className="w-3 h-3" />}
              <span>{cat}</span>
            </button>
          ))}
        </div>
      </div>

      {filteredStudios.length === 0 ? (
        <div className="ss-glass-panel rounded-2xl p-8 text-center space-y-2">
          <p className="font-display text-base font-bold text-slate-900 dark:text-white">
            No studios match this filter
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tap &ldquo;All&rdquo; or clear your search to explore every available Study Sphere studio.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStudios.map((studio) => {
            const Icon = studio.icon;
            const isFav = favorites.includes(studio.id);
            return (
              <div key={studio.id} className="relative group">
                <button
                  type="button"
                  onClick={() => openStudioCard(studio)}
                  className="ss-glass-panel ss-glass-interactive w-full h-full rounded-2xl p-5 pr-12 text-left border border-slate-200/70 dark:border-slate-800 flex flex-col gap-3 cursor-pointer touch-manipulation select-none active:scale-[0.985]"
                >
                  <div className="flex items-center justify-between w-full gap-2">
                    <div className={`w-11 h-11 rounded-xl border bg-gradient-to-br flex items-center justify-center shrink-0 ${studio.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400 text-right">{studio.category}</span>
                  </div>
                  <div className="w-full">
                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {studio.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{studio.subtitle}</p>
                  </div>
                  <div className="w-full mt-auto pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-indigo-600 dark:text-indigo-300 font-semibold gap-2">
                    <span className="truncate">{studio.tip}</span>
                    {studio.offlineCapable ? (
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 shrink-0">Offline OK</span>
                    ) : (
                      <Atom className="w-3.5 h-3.5 shrink-0 opacity-70" />
                    )}
                  </div>
                </button>
                <button
                  type="button"
                  aria-label={isFav ? `Remove ${studio.title} from favorites` : `Save ${studio.title} to favorites`}
                  onClick={(e) => toggleFavorite(studio.id, e)}
                  className="absolute top-3.5 right-3.5 min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center text-slate-400 hover:text-amber-500 cursor-pointer touch-manipulation select-none"
                >
                  <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
