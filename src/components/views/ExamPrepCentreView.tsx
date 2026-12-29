import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileSearch,
  FileText,
  ImagePlus,
  Plus,
  Printer,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import type {
  ChapterProgress,
  ExamRecord,
  MistakeVaultItem,
  NavSectionId,
  SubjectSyllabus,
  UserProfile,
} from '../../types/studySphere';
import {
  EmptyState,
  MetricTile,
  PageHeader,
  SectionHeading,
  SurfaceCard,
  WorkspaceTabs,
} from '../ui/DesignSystem';

interface ExamPrepCentreViewProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  exams: ExamRecord[];
  progressMap: Record<string, ChapterProgress>;
  mistakeVault: MistakeVaultItem[];
  onNavigate: (section: NavSectionId) => void;
}

type PrepTab = 'generator' | 'analyser' | 'handwritten' | 'bank' | 'analytics' | 'teacher';

interface GeneratedQuestion {
  number: string;
  type: string;
  chapter: string;
  marks: number;
  prompt: string;
  options?: string[];
}

interface GeneratedPaper {
  title: string;
  board: string;
  subject: string;
  scope: string;
  difficulty: string;
  totalMarks: number;
  durationMins: number;
  instructions: string[];
  sections: Array<{ name: string; questions: GeneratedQuestion[] }>;
  answerKey: Array<{
    number: string;
    answer: string;
    markingScheme: string;
    commonMistake?: string;
  }>;
}

interface PaperAnalysisResult {
  summary: string;
  disclaimer: string;
  detectedQuestions: Array<{ number: string; snippet: string; chapter: string; topic: string; type: string; marks: number }>;
  topicBreakdown: Array<{ chapter: string; questionCount: number; estimatedWeightagePct: number; evidenceNote: string }>;
  recurringPatterns: string[];
  similarPracticeQuestions: Array<{ prompt: string; type: string; marks: number; hint: string }>;
}

interface HandwrittenEvalResult {
  recognizedText: string;
  unclearParts: string;
  suggestedMarks: number;
  maxMarks: number;
  rubricBreakdown: Array<{ criterion: string; awarded: number; outOf: number; comment: string }>;
  missingPoints: string[];
  mistakesFound: string[];
  improvementTips: string[];
  modelAnswer: string;
  provisionalNote: string;
}

interface BankQuestion {
  id: string;
  board: string;
  grade: string;
  subject: string;
  chapter: string;
  topic: string;
  type: 'MCQ' | 'Short' | 'Long' | 'Numerical' | 'Competency';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  sourceTag: 'Important' | 'PYQ Pattern' | 'Common Misconception' | 'Custom';
  prompt: string;
  answer: string;
}

interface TeacherAssignedExam {
  id: string;
  title: string;
  board: string;
  classLevel: string;
  section: string;
  subject: string;
  totalMarks: number;
  durationMins: number;
  status: 'Draft' | 'Assigned' | 'Published';
  submissionsCount: number;
  createdAtIso: string;
}

interface PrepStore {
  bookmarkedBankIds: string[];
  customBankQuestions: BankQuestion[];
  revisionPlans: Array<{ id: string; topic: string; subject: string; targetDate: string; done: boolean }>;
  teacherExams: TeacherAssignedExam[];
}

const BOARDS = ['AP SSC', 'Telangana SSC', 'CBSE', 'ICSE', 'State Board', 'IB / Cambridge'];

const STARTER_BANK: BankQuestion[] = [
  { id: 'bk_1', board: 'CBSE', grade: '10', subject: 'Physics', chapter: 'Electricity', topic: "Ohm's Law", type: 'Numerical', difficulty: 'Medium', sourceTag: 'Important', prompt: 'A conductor draws 0.4 A when connected to a 12 V supply. Find its resistance and the current if voltage drops to 6 V.', answer: 'R = V/I = 12/0.4 = 30 Ω. At 6 V, I = 6/30 = 0.2 A.' },
  { id: 'bk_2', board: 'AP SSC', grade: '10', subject: 'Physics', chapter: 'Reflection & Refraction', topic: 'Lens Formula', type: 'Short', difficulty: 'Medium', sourceTag: 'PYQ Pattern', prompt: 'Distinguish between real and virtual images formed by a convex lens with one ray-position condition for each.', answer: 'Real image forms on screen when object is beyond F; virtual erect magnified image forms when object is between F and optic centre O.' },
  { id: 'bk_3', board: 'Telangana SSC', grade: '10', subject: 'Chemistry', chapter: 'Acids, Bases & Salts', topic: 'pH Scale', type: 'Competency', difficulty: 'Easy', sourceTag: 'Common Misconception', prompt: 'Two solutions A (pH 2) and B (pH 5) are compared. Which has higher H+ ion concentration and by roughly how many times?', answer: 'Solution A is stronger acid; each pH step is 10×, so 10^(5−2) = 1000× more H+ ions.' },
  { id: 'bk_4', board: 'CBSE', grade: '10', subject: 'Biology', chapter: 'Life Processes', topic: 'Photosynthesis', type: 'MCQ', difficulty: 'Easy', sourceTag: 'Important', prompt: 'During photosynthesis, oxygen gas is released primarily from the splitting of:', answer: 'Water (H₂O) during the light-dependent photolysis reaction.' },
  { id: 'bk_5', board: 'ICSE', grade: '10', subject: 'Mathematics', chapter: 'Quadratic Equations', topic: 'Discriminant', type: 'Short', difficulty: 'Medium', sourceTag: 'Common Misconception', prompt: 'Find the nature of roots of 2x² − 4x + 3 = 0 without solving completely.', answer: 'D = b² − 4ac = (−4)² − 4(2)(3) = 16 − 24 = −8 < 0, so no real roots.' },
  { id: 'bk_6', board: 'CBSE', grade: '12', subject: 'Physics', chapter: 'Electrostatics', topic: 'Gauss Law', type: 'Long', difficulty: 'Hard', sourceTag: 'PYQ Pattern', prompt: 'State Gauss’s Law and derive the electric field due to an infinitely long uniformly charged straight wire.', answer: '∮E·dA = q_enc/ε₀. Using a cylindrical Gaussian surface of radius r and length L: E = λ / (2πε₀r).' },
  { id: 'bk_7', board: 'CBSE', grade: '11', subject: 'Chemistry', chapter: 'Chemical Bonding', topic: 'Hybridization', type: 'Short', difficulty: 'Medium', sourceTag: 'Important', prompt: 'Explain why water (H₂O) has a bent shape (~104.5°) while methane (CH₄) is tetrahedral (~109.5°).', answer: 'Both are sp³ hybridized, but H₂O has 2 lone pairs causing greater lone-pair–lone-pair repulsion, compressing bond angle.' },
  { id: 'bk_8', board: 'State Board', grade: '9', subject: 'Mathematics', chapter: 'Triangles', topic: 'Congruence', type: 'Competency', difficulty: 'Easy', sourceTag: 'Common Misconception', prompt: 'Why is SSA (Side-Side-Angle) NOT a valid general congruence criterion for triangles?', answer: 'Two sides and a non-included angle can sometimes form two distinct triangles (the ambiguous case).' },
];

function getPrepKey(uid: string): string {
  return `ss_exam_prep_v1_${uid || 'guest'}`;
}

function loadStore(uid: string): PrepStore {
  try {
    const raw = localStorage.getItem(getPrepKey(uid));
    if (!raw) return { bookmarkedBankIds: [], customBankQuestions: [], revisionPlans: [], teacherExams: [] };
    const p = JSON.parse(raw) as Partial<PrepStore>;
    return {
      bookmarkedBankIds: Array.isArray(p.bookmarkedBankIds) ? p.bookmarkedBankIds : [],
      customBankQuestions: Array.isArray(p.customBankQuestions) ? p.customBankQuestions : [],
      revisionPlans: Array.isArray(p.revisionPlans) ? p.revisionPlans : [],
      teacherExams: Array.isArray(p.teacherExams) ? p.teacherExams : [],
    };
  } catch {
    return { bookmarkedBankIds: [], customBankQuestions: [], revisionPlans: [], teacherExams: [] };
  }
}

function readImage(file: File): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      reject(new Error('Upload a JPEG, PNG, or WebP photograph.'));
      return;
    }
    if (file.size > 2_800_000) {
      reject(new Error('Image must be under 2.8 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.onload = () => resolve({ dataUrl: String(reader.result || ''), mimeType: file.type });
    reader.readAsDataURL(file);
  });
}

function exportPdfDocument(title: string, meta: string, blocks: Array<{ heading?: string; body: string }>, filename: string) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 44;
  const maxW = doc.internal.pageSize.getWidth() - margin * 2;
  const maxH = doc.internal.pageSize.getHeight() - margin;
  let y = margin;
  const ensure = (needed: number) => {
    if (y + needed > maxH) {
      doc.addPage();
      y = margin;
    }
  };
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(title, margin, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(meta, margin, y);
  y += 16;
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, margin + maxW, y);
  y += 18;
  doc.setTextColor(30, 41, 59);

  blocks.forEach((b) => {
    if (b.heading) {
      ensure(22);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(b.heading, margin, y);
      y += 15;
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(b.body || '', maxW) as string[];
    lines.forEach((ln) => {
      ensure(14);
      doc.text(ln, margin, y);
      y += 13;
    });
    y += 8;
  });

  doc.save(filename);
}

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const ExamPrepCentreView: React.FC<ExamPrepCentreViewProps> = ({
  profile,
  syllabi,
  exams,
  progressMap,
  mistakeVault,
  onNavigate,
}) => {
  const [store, setStore] = useState<PrepStore>(() => loadStore(profile.uid));
  const [activeTab, setActiveTab] = useState<PrepTab>('generator');
  const [toast, setToast] = useState<string | null>(null);

  // Paper Generator state
  const [genBoard, setGenBoard] = useState<string>(profile.board || 'CBSE');
  const [genGrade, setGenGrade] = useState<string>(profile.classLevel || '10');
  const [genSubject, setGenSubject] = useState<string>(profile.subjects?.[0] || 'Science');
  const [genScope, setGenScope] = useState('Chapter-wise');
  const [genChapter, setGenChapter] = useState('');
  const [genDiff, setGenDiff] = useState('Standard');
  const [genTotalMarks, setGenTotalMarks] = useState(40);
  const [mcqCnt, setMcqCnt] = useState(5);
  const [shortCnt, setShortCnt] = useState(4);
  const [longCnt, setLongCnt] = useState(2);
  const [numCnt, setNumCnt] = useState(2);
  const [compCnt, setCompCnt] = useState(2);
  const [genPaper, setGenPaper] = useState<GeneratedPaper | null>(null);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Paper Analyser state
  const [anSubject, setAnSubject] = useState(profile.subjects?.[0] || 'Science');
  const [anText, setAnText] = useState('');
  const [anImg, setAnImg] = useState<{ dataUrl: string; mimeType: string } | null>(null);
  const [anResult, setAnResult] = useState<PaperAnalysisResult | null>(null);
  const [anLoading, setAnLoading] = useState(false);
  const [anError, setAnError] = useState<string | null>(null);

  // Handwritten Evaluator state
  const [hwQuestion, setHwQuestion] = useState('');
  const [hwScheme, setHwScheme] = useState('');
  const [hwMaxMarks, setHwMaxMarks] = useState(5);
  const [hwAnswerText, setHwAnswerText] = useState('');
  const [hwImg, setHwImg] = useState<{ dataUrl: string; mimeType: string } | null>(null);
  const [hwEval, setHwEval] = useState<HandwrittenEvalResult | null>(null);
  const [hwReevalNote, setHwReevalNote] = useState('');
  const [hwLoading, setHwLoading] = useState(false);
  const [hwError, setHwError] = useState<string | null>(null);

  // Smart Question Bank state
  const [bkSearch, setBkSearch] = useState('');
  const [bkBoard, setBkBoard] = useState('All');
  const [bkDiff, setBkDiff] = useState('All');
  const [bkType, setBkType] = useState('All');
  const [bkOnlySaved, setBkOnlySaved] = useState(false);
  const [newQPrompt, setNewQPrompt] = useState('');
  const [newQAnswer, setNewQAnswer] = useState('');
  const [newQChapter, setNewQChapter] = useState('');

  // Voluntary Revision Planner
  const [revTopic, setRevTopic] = useState('');
  const [revSubject, setRevSubject] = useState(profile.subjects?.[0] || 'Science');
  const [revDate, setRevDate] = useState('');

  // Teacher Exam Manager
  const [tTitle, setTTitle] = useState('');
  const [tClass, setTClass] = useState<string>(profile.classLevel || '10');
  const [tSection, setTSection] = useState('A');
  const [tSubject, setTSubject] = useState(profile.subjects?.[0] || 'Science');
  const [tMarks, setTMarks] = useState(40);
  const [tMins, setTMins] = useState(60);

  useEffect(() => {
    setStore(loadStore(profile.uid));
  }, [profile.uid]);

  useEffect(() => {
    try {
      localStorage.setItem(getPrepKey(profile.uid), JSON.stringify(store));
    } catch {
      // Ignore quota
    }
  }, [profile.uid, store]);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const allBankQuestions = useMemo(
    () => [...store.customBankQuestions, ...STARTER_BANK],
    [store.customBankQuestions]
  );

  const filteredBank = useMemo(() => {
    const q = bkSearch.trim().toLowerCase();
    return allBankQuestions.filter((item) => {
      if (bkBoard !== 'All' && item.board !== bkBoard) return false;
      if (bkDiff !== 'All' && item.difficulty !== bkDiff) return false;
      if (bkType !== 'All' && item.type !== bkType) return false;
      if (bkOnlySaved && !store.bookmarkedBankIds.includes(item.id)) return false;
      if (q && !`${item.prompt} ${item.chapter} ${item.topic} ${item.subject}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allBankQuestions, bkSearch, bkBoard, bkDiff, bkType, bkOnlySaved, store.bookmarkedBankIds]);

  const evaluatedExams = useMemo(
    () => exams.filter((e) => typeof e.evaluation?.percentage === 'number'),
    [exams]
  );

  const subjectPerf = useMemo(() => {
    const map = new Map<string, { subject: string; sum: number; count: number; mistakes: number }>();
    evaluatedExams.forEach((ex) => {
      const sub = ex.subject || 'General';
      const cur = map.get(sub) || { subject: sub, sum: 0, count: 0, mistakes: 0 };
      cur.sum += ex.evaluation?.percentage || 0;
      cur.count += 1;
      map.set(sub, cur);
    });
    mistakeVault.filter((m) => m.status !== 'cleared').forEach((m) => {
      const cur = map.get(m.subject) || { subject: m.subject, sum: 0, count: 0, mistakes: 0 };
      cur.mistakes += 1;
      map.set(m.subject, cur);
    });
    return Array.from(map.values()).map((r) => ({
      ...r,
      avg: r.count > 0 ? Math.round(r.sum / r.count) : null,
    }));
  }, [evaluatedExams, mistakeVault]);

  const weakChapters = useMemo(
    () => Object.values(progressMap).filter((p) => p.isWeak || (p.understandingScore > 0 && p.understandingScore < 65)).slice(0, 6),
    [progressMap]
  );

  const handleGeneratePaper = async () => {
    setGenLoading(true);
    setGenError(null);
    setShowAnswerKey(false);
    try {
      const data = await postJson<{ paper: GeneratedPaper }>('/api/exam-prep/generate-paper', {
        board: genBoard,
        classLevel: genGrade,
        subject: genSubject,
        scope: genScope,
        chapter: genChapter.trim() || 'Full Syllabus',
        difficulty: genDiff,
        totalMarks: genTotalMarks,
        mcqCount: mcqCnt,
        shortCount: shortCnt,
        longCount: longCnt,
        numericalCount: numCnt,
        competencyCount: compCnt,
        language: profile.preferredLanguage || 'English',
      });
      setGenPaper(data.paper);
      flash('Question paper & separate answer key generated.');
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate question paper.');
    } finally {
      setGenLoading(false);
    }
  };

  const downloadPaperPdf = () => {
    if (!genPaper) return;
    const blocks = [
      { heading: 'General Instructions', body: (genPaper.instructions || []).map((i, idx) => `${idx + 1}. ${i}`).join('\n') },
      ...genPaper.sections.map((sec) => ({
        heading: sec.name,
        body: sec.questions
          .map((q) => `Q${q.number} [${q.marks}m · ${q.type}]: ${q.prompt}${q.options?.length ? `\n   ${q.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('   ')}` : ''}`)
          .join('\n\n'),
      })),
    ];
    exportPdfDocument(
      genPaper.title || `${genPaper.subject} Question Paper`,
      `${genPaper.board} · Class ${genGrade} · ${genPaper.totalMarks} Marks · ${genPaper.durationMins} mins`,
      blocks,
      `QuestionPaper_${genPaper.subject.replace(/\s+/g, '_')}.pdf`
    );
  };

  const downloadAnswerKeyPdf = () => {
    if (!genPaper) return;
    const blocks = (genPaper.answerKey || []).map((a) => ({
      heading: `Q${a.number} — Answer & Marking Scheme`,
      body: `Answer: ${a.answer}\nMarking Scheme: ${a.markingScheme}${a.commonMistake ? `\nCommon Mistake: ${a.commonMistake}` : ''}`,
    }));
    exportPdfDocument(
      `${genPaper.title} — Answer Key & Rubric`,
      `${genPaper.board} · ${genPaper.subject} · Separate Evaluation Key`,
      blocks,
      `AnswerKey_${genPaper.subject.replace(/\s+/g, '_')}.pdf`
    );
  };

  const handleAnalyzePaper = async () => {
    if (!anText.trim() && !anImg) {
      setAnError('Upload an exam paper photo or paste paper text.');
      return;
    }
    setAnLoading(true);
    setAnError(null);
    try {
      const data = await postJson<{ analysis: PaperAnalysisResult }>('/api/exam-prep/analyze-paper', {
        paperText: anText.trim(),
        imageBase64: anImg?.dataUrl || '',
        mimeType: anImg?.mimeType || 'image/jpeg',
        board: profile.board,
        classLevel: profile.classLevel,
        subject: anSubject,
      });
      setAnResult(data.analysis);
      flash('Exam paper analysis complete.');
    } catch (err) {
      setAnError(err instanceof Error ? err.message : 'Unable to analyse paper.');
    } finally {
      setAnLoading(false);
    }
  };

  const handleEvaluateHandwritten = async (isReeval = false) => {
    if (!hwAnswerText.trim() && !hwImg) {
      setHwError('Upload a handwritten answer photo or type your answer.');
      return;
    }
    setHwLoading(true);
    setHwError(null);
    try {
      const data = await postJson<{ evaluation: HandwrittenEvalResult }>('/api/exam-prep/evaluate-handwritten', {
        question: hwQuestion.trim(),
        markingScheme: hwScheme.trim(),
        maxMarks: hwMaxMarks,
        answerText: hwAnswerText.trim(),
        imageBase64: hwImg?.dataUrl || '',
        mimeType: hwImg?.mimeType || 'image/jpeg',
        reevalNote: isReeval ? hwReevalNote.trim() : '',
        board: profile.board,
        classLevel: profile.classLevel,
      });
      setHwEval(data.evaluation);
      flash(isReeval ? 'Re-evaluation completed (provisional AI feedback).' : 'Answer evaluated (provisional AI marks).');
    } catch (err) {
      setHwError(err instanceof Error ? err.message : 'Unable to evaluate answer.');
    } finally {
      setHwLoading(false);
    }
  };

  const toggleBookmark = (id: string) => {
    setStore((prev) => ({
      ...prev,
      bookmarkedBankIds: prev.bookmarkedBankIds.includes(id)
        ? prev.bookmarkedBankIds.filter((x) => x !== id)
        : [...prev.bookmarkedBankIds, id],
    }));
  };

  const handleAddBankQuestion = () => {
    if (!newQPrompt.trim()) return;
    const q: BankQuestion = {
      id: `cbk_${Date.now().toString(36)}`,
      board: profile.board || 'CBSE',
      grade: profile.classLevel || '10',
      subject: genSubject,
      chapter: newQChapter.trim() || 'General',
      topic: newQChapter.trim() || 'Custom',
      type: 'Short',
      difficulty: 'Medium',
      sourceTag: 'Custom',
      prompt: newQPrompt.trim(),
      answer: newQAnswer.trim() || 'Add model answer when ready.',
    };
    setStore((prev) => ({
      ...prev,
      customBankQuestions: [q, ...prev.customBankQuestions],
      bookmarkedBankIds: [q.id, ...prev.bookmarkedBankIds],
    }));
    setNewQPrompt('');
    setNewQAnswer('');
    setNewQChapter('');
    flash('Added & bookmarked question in your Smart Bank.');
  };

  const handleAddRevision = () => {
    if (!revTopic.trim()) return;
    setStore((prev) => ({
      ...prev,
      revisionPlans: [
        { id: `rev_${Date.now().toString(36)}`, topic: revTopic.trim(), subject: revSubject, targetDate: revDate || 'Flexible', done: false },
        ...prev.revisionPlans,
      ],
    }));
    setRevTopic('');
    setRevDate('');
  };

  const handleCreateTeacherExam = () => {
    if (!tTitle.trim()) return;
    const ex: TeacherAssignedExam = {
      id: `tex_${Date.now().toString(36)}`,
      title: tTitle.trim(),
      board: profile.board || 'CBSE',
      classLevel: tClass,
      section: tSection,
      subject: tSubject,
      totalMarks: tMarks,
      durationMins: tMins,
      status: 'Assigned',
      submissionsCount: 0,
      createdAtIso: new Date().toISOString(),
    };
    setStore((prev) => ({ ...prev, teacherExams: [ex, ...prev.teacherExams] }));
    setTTitle('');
    flash(`Assigned "${ex.title}" to Class ${tClass}-${tSection}.`);
  };

  const isTeacher = profile.role === 'teacher' || profile.role === 'school_admin';

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        meta={`${profile.board} · Class ${profile.classLevel} · Phase 5 Preparation Suite`}
        title="AI Exam & Preparation Centre"
        description="Generate question papers with separate answer keys & PDFs, analyse uploaded exam papers, evaluate handwritten answers with re-evaluation, manage your smart question bank, track performance trends, and plan voluntary revision."
        actions={
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => onNavigate('exams')} className="min-h-[38px] px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer">
              Timed Mock Exam
            </button>
            <button type="button" onClick={() => onNavigate('pyqs')} className="min-h-[38px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              PYQ Archive
            </button>
          </div>
        }
      />

      {toast && (
        <div role="status" className="rounded-xl border border-emerald-300/60 dark:border-emerald-700/60 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricTile label="Evaluated Exams" value={evaluatedExams.length} helper={evaluatedExams.length ? `Latest: ${evaluatedExams[0].evaluation?.percentage ?? 0}%` : 'Start a mock exam'} icon={ClipboardCheck} onClick={() => onNavigate('exams')} />
        <MetricTile label="Question Bank" value={allBankQuestions.length} helper={`${store.bookmarkedBankIds.length} bookmarked`} icon={BookmarkCheck} onClick={() => setActiveTab('bank')} />
        <MetricTile label="Weak Chapters" value={weakChapters.length} helper={`${mistakeVault.filter((m) => m.status !== 'cleared').length} open mistakes`} icon={RefreshCw} onClick={() => setActiveTab('analytics')} />
        <MetricTile label="Revision Tasks" value={store.revisionPlans.filter((r) => !r.done).length} helper="Self-paced (no forced daily rule)" icon={Calendar} onClick={() => setActiveTab('analytics')} />
      </div>

      <WorkspaceTabs<PrepTab>
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel="AI Exam and Preparation tabs"
        tabs={[
          { id: 'generator', label: 'Paper Generator', icon: FileText },
          { id: 'analyser', label: 'Paper Analyser', icon: FileSearch },
          { id: 'handwritten', label: 'Handwritten Evaluator', icon: ImagePlus },
          { id: 'bank', label: 'Question Bank', icon: Bookmark, count: allBankQuestions.length },
          { id: 'analytics', label: 'Analytics & Revision', icon: BarChart3 },
          { id: 'teacher', label: 'Teacher Exams', icon: Users },
        ]}
      />

      {/* ==================== TAB 1: QUESTION PAPER + SEPARATE ANSWER KEY ==================== */}
      {activeTab === 'generator' && (
        <div className="space-y-5">
          <SurfaceCard className="space-y-4">
            <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
              Custom Question Paper & Separate Marking Scheme
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm">
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Board</span>
                <select value={genBoard} onChange={(e) => setGenBoard(e.target.value)} className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  {BOARDS.map((b) => <option key={b}>{b}</option>)}
                </select>
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Grade / Level</span>
                <select value={genGrade} onChange={(e) => setGenGrade(e.target.value)} className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  {['7', '8', '9', '10', '11', '12', 'UG / Higher Ed'].map((g) => <option key={g}>{g}</option>)}
                </select>
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Subject</span>
                <input type="text" value={genSubject} onChange={(e) => setGenSubject(e.target.value)} className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white" />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Scope</span>
                <select value={genScope} onChange={(e) => setGenScope(e.target.value)} className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  <option>Chapter-wise</option>
                  <option>Unit-wise</option>
                  <option>Full Syllabus</option>
                </select>
              </label>
              <label className="space-y-1 block sm:col-span-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Chapter / Unit Focus</span>
                <input type="text" value={genChapter} onChange={(e) => setGenChapter(e.target.value)} placeholder="Leave blank for full syllabus (or e.g., Electricity & Optics)" className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white" />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Difficulty</span>
                <select value={genDiff} onChange={(e) => setGenDiff(e.target.value)} className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  <option>Foundation</option>
                  <option>Standard</option>
                  <option>Challenge / HOTS</option>
                </select>
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Target Marks</span>
                <input type="number" min={10} max={100} value={genTotalMarks} onChange={(e) => setGenTotalMarks(Number(e.target.value))} className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white" />
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              <label className="block space-y-1"><span>MCQs</span><input type="number" min={0} max={15} value={mcqCnt} onChange={(e) => setMcqCnt(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" /></label>
              <label className="block space-y-1"><span>Short Ans</span><input type="number" min={0} max={10} value={shortCnt} onChange={(e) => setShortCnt(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" /></label>
              <label className="block space-y-1"><span>Long Ans</span><input type="number" min={0} max={6} value={longCnt} onChange={(e) => setLongCnt(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" /></label>
              <label className="block space-y-1"><span>Numericals</span><input type="number" min={0} max={6} value={numCnt} onChange={(e) => setNumCnt(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" /></label>
              <label className="block space-y-1"><span>Competency</span><input type="number" min={0} max={6} value={compCnt} onChange={(e) => setCompCnt(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" /></label>
            </div>

            <button type="button" onClick={handleGeneratePaper} disabled={genLoading} className="min-h-[42px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
              <Sparkles className="w-4 h-4" />
              {genLoading ? 'Generating Paper & Answer Key...' : 'Generate Paper + Separate Key'}
            </button>
            {genError && <p className="text-xs text-rose-600 dark:text-rose-400">{genError}</p>}
          </SurfaceCard>

          {genPaper && (
            <SurfaceCard className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">{genPaper.title}</h3>
                  <p className="text-xs text-slate-500">{genPaper.board} · {genPaper.subject} · {genPaper.totalMarks} Marks · {genPaper.durationMins} mins</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={downloadPaperPdf} className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                    <Download className="w-3.5 h-3.5" /> Paper PDF
                  </button>
                  <button type="button" onClick={downloadAnswerKeyPdf} className="min-h-[36px] px-3 py-1.5 rounded-lg border border-indigo-400 text-indigo-600 dark:text-indigo-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                    <Download className="w-3.5 h-3.5" /> Answer Key PDF
                  </button>
                  <button type="button" onClick={() => window.print()} className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                </div>
              </div>

              {genPaper.sections.map((sec) => (
                <div key={sec.name} className="space-y-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                  <h4 className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">{sec.name}</h4>
                  {sec.questions.map((q) => (
                    <div key={q.number} className="text-xs sm:text-sm space-y-1">
                      <p className="font-medium text-slate-900 dark:text-white">
                        Q{q.number}. {q.prompt} <span className="text-xs text-slate-500">[{q.marks}m · {q.chapter}]</span>
                      </p>
                      {q.options && q.options.length > 0 && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 pl-4">
                          {q.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('   ·   ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ))}

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <button type="button" onClick={() => setShowAnswerKey((v) => !v)} className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">
                  {showAnswerKey ? 'Hide Separate Answer Key & Marking Scheme' : `Reveal Separate Answer Key & Marking Scheme (${genPaper.answerKey?.length || 0} items)`}
                </button>
                {showAnswerKey && (
                  <div className="space-y-2">
                    {(genPaper.answerKey || []).map((a) => (
                      <div key={a.number} className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1">
                        <p className="font-semibold text-slate-900 dark:text-white">Q{a.number}: {a.answer}</p>
                        <p className="text-emerald-700 dark:text-emerald-300">Marking Scheme: {a.markingScheme}</p>
                        {a.commonMistake && <p className="text-amber-700 dark:text-amber-300">Avoid: {a.commonMistake}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </SurfaceCard>
          )}
        </div>
      )}

      {/* ==================== TAB 2: AI EXAM PAPER ANALYSER ==================== */}
      {activeTab === 'analyser' && (
        <div className="space-y-5">
          <SurfaceCard className="space-y-3">
            <div className="flex items-start gap-2 rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 text-xs text-amber-900 dark:text-amber-200">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Analysis is strictly evidence-based from the paper you upload. Study Sphere never predicts or guarantees future exam questions.</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm">
              <input type="text" value={anSubject} onChange={(e) => setAnSubject(e.target.value)} placeholder="Subject" className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <label className="sm:col-span-2 min-h-[40px] px-3 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center gap-2 text-xs font-medium cursor-pointer hover:border-indigo-400">
                <ImagePlus className="w-4 h-4 text-indigo-500" />
                <span>{anImg ? 'Exam paper photo attached (click to change)' : 'Upload exam paper photo (JPEG / PNG / WebP)'}</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  try { setAnImg(await readImage(f)); setAnError(null); } catch (err) { setAnError(err instanceof Error ? err.message : 'Invalid file'); }
                }} />
              </label>
            </div>
            <textarea rows={4} value={anText} onChange={(e) => setAnText(e.target.value)} placeholder="Or paste exam paper questions here..." className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm" />
            <button type="button" onClick={handleAnalyzePaper} disabled={anLoading} className="min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer">
              {anLoading ? 'Analysing Paper...' : 'Analyse Exam Paper'}
            </button>
            {anError && <p className="text-xs text-rose-600 dark:text-rose-400">{anError}</p>}
          </SurfaceCard>

          {anResult && (
            <div className="space-y-4">
              <SurfaceCard className="space-y-2 text-xs sm:text-sm">
                <h3 className="font-semibold text-base text-slate-900 dark:text-white">Analysis Summary</h3>
                <p className="text-slate-700 dark:text-slate-200">{anResult.summary}</p>
                <p className="text-xs text-amber-700 dark:text-amber-300">{anResult.disclaimer}</p>
              </SurfaceCard>
              <SurfaceCard className="space-y-2.5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Evidence-Based Chapter Weightage</h3>
                {anResult.topicBreakdown.map((t) => (
                  <div key={t.chapter} className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="font-medium text-slate-900 dark:text-white">{t.chapter} ({t.questionCount} Q)</span>
                      <span className="tabular-nums font-semibold">{t.estimatedWeightagePct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-indigo-600 dark:bg-indigo-400" style={{ width: `${Math.min(100, t.estimatedWeightagePct)}%` }} />
                    </div>
                    <p className="text-[11px] text-slate-500">{t.evidenceNote}</p>
                  </div>
                ))}
              </SurfaceCard>
              <SurfaceCard className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Similar Practice Questions</h3>
                {anResult.similarPracticeQuestions.map((sq, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1">
                    <p className="font-medium text-slate-900 dark:text-white">{i + 1}. {sq.prompt} <span className="text-slate-500">[{sq.type} · {sq.marks}m]</span></p>
                    <p className="text-slate-500">Hint: {sq.hint}</p>
                  </div>
                ))}
              </SurfaceCard>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: HANDWRITTEN ANSWER EVALUATOR ==================== */}
      {activeTab === 'handwritten' && (
        <div className="space-y-5">
          <SurfaceCard className="space-y-3">
            <p className="text-xs text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              Provisional AI evaluation only — never an official board mark. Unclear handwriting is flagged instead of guessed.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs sm:text-sm">
              <input type="text" value={hwQuestion} onChange={(e) => setHwQuestion(e.target.value)} placeholder="Question prompt" className="sm:col-span-3 min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="number" min={1} max={20} value={hwMaxMarks} onChange={(e) => setHwMaxMarks(Number(e.target.value))} aria-label="Maximum marks" className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
            </div>
            <label className="min-h-[42px] px-3.5 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center gap-2 text-xs font-medium cursor-pointer hover:border-indigo-400">
              <ImagePlus className="w-4 h-4 text-indigo-500" />
              <span>{hwImg ? 'Handwritten photo selected (click to change)' : 'Upload handwritten answer photo (JPEG / PNG / WebP)'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try { setHwImg(await readImage(f)); setHwError(null); } catch (err) { setHwError(err instanceof Error ? err.message : 'Invalid file'); }
              }} />
            </label>
            <textarea rows={2} value={hwScheme} onChange={(e) => setHwScheme(e.target.value)} placeholder="Optional marking scheme / key points to check..." className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm" />
            <textarea rows={3} value={hwAnswerText} onChange={(e) => setHwAnswerText(e.target.value)} placeholder="Optional: type your answer if not uploading a photo..." className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm" />
            <button type="button" onClick={() => handleEvaluateHandwritten(false)} disabled={hwLoading} className="min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer">
              {hwLoading ? 'Evaluating...' : 'Evaluate Answer'}
            </button>
            {hwError && <p className="text-xs text-rose-600 dark:text-rose-400">{hwError}</p>}
          </SurfaceCard>

          {hwEval && (
            <SurfaceCard className="space-y-3 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Suggested Marks: {hwEval.suggestedMarks} / {hwEval.maxMarks}
                </h3>
                <span className="text-xs text-amber-700 dark:text-amber-300 font-semibold">Provisional AI Feedback</span>
              </div>
              <p><strong>OCR / Read Text:</strong> {hwEval.recognizedText}</p>
              {hwEval.unclearParts && hwEval.unclearParts !== 'None' && (
                <p className="text-amber-700 dark:text-amber-300"><strong>Unclear Parts Flagged:</strong> {hwEval.unclearParts}</p>
              )}
              {hwEval.rubricBreakdown?.length > 0 && (
                <div className="space-y-1">
                  <strong>Rubric Breakdown:</strong>
                  {hwEval.rubricBreakdown.map((r, i) => (
                    <p key={i} className="text-xs text-slate-600 dark:text-slate-300">• {r.criterion}: {r.awarded}/{r.outOf} — {r.comment}</p>
                  ))}
                </div>
              )}
              {hwEval.missingPoints?.length > 0 && <p><strong>Missing Points:</strong> {hwEval.missingPoints.join(' · ')}</p>}
              {hwEval.improvementTips?.length > 0 && <p><strong>How to Improve:</strong> {hwEval.improvementTips.join(' · ')}</p>}
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 p-3 border border-slate-200 dark:border-slate-800 text-xs">
                <strong>Model Answer:</strong> {hwEval.modelAnswer}
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-2">
                <input type="text" value={hwReevalNote} onChange={(e) => setHwReevalNote(e.target.value)} placeholder="Explain why you'd like a re-evaluation (optional note)..." className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <button type="button" onClick={() => handleEvaluateHandwritten(true)} disabled={hwLoading} className="px-4 py-1.5 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer">
                  Request Re-Evaluation
                </button>
              </div>
            </SurfaceCard>
          )}
        </div>
      )}

      {/* ==================== TAB 4: SMART QUESTION BANK ==================== */}
      {activeTab === 'bank' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
            <div className="lg:col-span-2 flex items-center gap-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input type="text" value={bkSearch} onChange={(e) => setBkSearch(e.target.value)} placeholder="Search topic, chapter, question..." className="flex-1 py-2 bg-transparent focus:outline-none" />
            </div>
            <select value={bkBoard} onChange={(e) => setBkBoard(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              <option value="All">All Boards</option>
              {BOARDS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
            <select value={bkDiff} onChange={(e) => setBkDiff(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              <option value="All">All Difficulty</option>
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
            <select value={bkType} onChange={(e) => setBkType(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              <option value="All">All Types</option>
              <option>MCQ</option>
              <option>Short</option>
              <option>Long</option>
              <option>Numerical</option>
              <option>Competency</option>
            </select>
          </div>
          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
            <input type="checkbox" checked={bkOnlySaved} onChange={(e) => setBkOnlySaved(e.target.checked)} />
            <span>Show Bookmarked Questions Only ({store.bookmarkedBankIds.length})</span>
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredBank.map((q) => {
              const saved = store.bookmarkedBankIds.includes(q.id);
              return (
                <SurfaceCard key={q.id} padded="sm" className="space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-500">{q.board} · Cl. {q.grade} · {q.subject} · {q.chapter} · {q.difficulty} · {q.sourceTag}</span>
                    <button type="button" onClick={() => toggleBookmark(q.id)} aria-label="Bookmark question" className="cursor-pointer shrink-0">
                      {saved ? <BookmarkCheck className="w-4 h-4 text-indigo-500" /> : <Bookmark className="w-4 h-4 text-slate-400" />}
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.prompt}</p>
                  <p className="text-slate-600 dark:text-slate-300"><strong>Answer:</strong> {q.answer}</p>
                </SurfaceCard>
              );
            })}
          </div>

          <SurfaceCard padded="sm" className="space-y-2.5 text-xs">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Add Question to Personal Bank</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input type="text" value={newQChapter} onChange={(e) => setNewQChapter(e.target.value)} placeholder="Chapter / Topic" className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="text" value={newQPrompt} onChange={(e) => setNewQPrompt(e.target.value)} placeholder="Question text" className="sm:col-span-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="text" value={newQAnswer} onChange={(e) => setNewQAnswer(e.target.value)} placeholder="Model answer / hint" className="sm:col-span-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <button type="button" onClick={handleAddBankQuestion} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold inline-flex items-center justify-center gap-1 cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> Save Question
              </button>
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* ==================== TAB 5: ANALYTICS & VOLUNTARY REVISION PLANNER ==================== */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <section className="space-y-3">
            <SectionHeading title="Subject-Wise Examination Performance" subtitle="Computed strictly from your evaluated attempts and open mistakes — no fabricated scores." />
            {subjectPerf.length === 0 ? (
              <EmptyState title="No evaluated exams yet" description="Complete a mock exam or upload an answer sheet to see real performance analytics." icon={BarChart3} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {subjectPerf.map((s) => (
                  <SurfaceCard key={s.subject} padded="sm" className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">{s.subject}</span>
                      <span className="tabular-nums font-bold">{s.avg !== null ? `${s.avg}%` : '—'}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-indigo-600 dark:bg-indigo-400" style={{ width: `${s.avg ?? 0}%` }} />
                    </div>
                    <p className="text-slate-500">{s.count} exam(s) · {s.mistakes} open mistake(s)</p>
                  </SurfaceCard>
                ))}
              </div>
            )}
          </section>

          <SurfaceCard className="space-y-3">
            <SectionHeading title="Voluntary Revision Planner" subtitle="You control your own schedule — zero forced daily-practice requirement." />
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
              <input type="text" value={revSubject} onChange={(e) => setRevSubject(e.target.value)} placeholder="Subject" className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="text" value={revTopic} onChange={(e) => setRevTopic(e.target.value)} placeholder="Topic / formula sheet to revise" className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <div className="flex gap-2">
                <input type="date" value={revDate} onChange={(e) => setRevDate(e.target.value)} className="flex-1 px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
                <button type="button" onClick={handleAddRevision} className="px-3 rounded-xl bg-indigo-600 text-white font-semibold cursor-pointer">Add</button>
              </div>
            </div>
            <div className="space-y-1.5">
              {store.revisionPlans.map((rp) => (
                <div key={rp.id} className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={rp.done} onChange={() => setStore((prev) => ({ ...prev, revisionPlans: prev.revisionPlans.map((x) => (x.id === rp.id ? { ...x, done: !x.done } : x)) }))} />
                    <span className={rp.done ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white font-medium'}>{rp.subject} · {rp.topic}</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">{rp.targetDate}</span>
                    <button type="button" onClick={() => setStore((prev) => ({ ...prev, revisionPlans: prev.revisionPlans.filter((x) => x.id !== rp.id) }))} className="text-slate-400 hover:text-rose-500 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* ==================== TAB 6: TEACHER EXAM MANAGEMENT ==================== */}
      {activeTab === 'teacher' && (
        <div className="space-y-5">
          {!isTeacher && (
            <SurfaceCard padded="sm" className="border-sky-300/50 dark:border-sky-700/50 bg-sky-50/70 dark:bg-sky-950/20 text-xs text-sky-900 dark:text-sky-200">
              Showing local teacher preview mode. Sign in with a verified Teacher / School Admin account to manage live classroom rosters inside Settings → Community Portals.
            </SurfaceCard>
          )}
          <SurfaceCard className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Create & Assign Class Examination</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
              <input type="text" value={tTitle} onChange={(e) => setTTitle(e.target.value)} placeholder="Exam title" className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="text" value={tSubject} onChange={(e) => setTSubject(e.target.value)} placeholder="Subject" className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="text" value={tClass} onChange={(e) => setTClass(e.target.value)} placeholder="Class" className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input type="text" value={tSection} onChange={(e) => setTSection(e.target.value)} placeholder="Section" className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <button type="button" onClick={handleCreateTeacherExam} className="px-3 py-2 rounded-xl bg-indigo-600 text-white font-semibold cursor-pointer">Assign Exam</button>
            </div>
            <div className="flex flex-wrap gap-3 text-xs text-slate-500">
              <label className="inline-flex items-center gap-1.5">Marks: <input type="number" min={10} max={100} value={tMarks} onChange={(e) => setTMarks(Number(e.target.value))} className="w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" /></label>
              <label className="inline-flex items-center gap-1.5">Duration (min): <input type="number" min={15} max={180} value={tMins} onChange={(e) => setTMins(Number(e.target.value))} className="w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" /></label>
            </div>
          </SurfaceCard>
          <div className="space-y-2.5">
            {store.teacherExams.map((ex) => (
              <SurfaceCard key={ex.id} padded="sm" className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{ex.title}</p>
                  <p className="text-slate-500">Class {ex.classLevel}-{ex.section} · {ex.subject} · {ex.totalMarks}m · {ex.durationMins} min · Status: {ex.status}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStore((prev) => ({
                      ...prev,
                      teacherExams: prev.teacherExams.map((x) => x.id === ex.id ? { ...x, status: x.status === 'Published' ? 'Assigned' : 'Published' } : x),
                    }))}
                    className="px-3 py-1 rounded-lg border border-indigo-400 text-indigo-600 dark:text-indigo-300 font-semibold cursor-pointer"
                  >
                    {ex.status === 'Published' ? 'Unpublish' : 'Publish Results'}
                  </button>
                  <button type="button" onClick={() => setStore((prev) => ({ ...prev, teacherExams: prev.teacherExams.filter((x) => x.id !== ex.id) }))} className="text-slate-400 hover:text-rose-500 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </SurfaceCard>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
