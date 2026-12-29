import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Atom,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Cpu,
  Download,
  Eraser,
  FileUp,
  FlaskConical,
  HelpCircle,
  ImagePlus,
  Layers,
  Microscope,
  NotebookPen,
  Play,
  Plus,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sigma,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  Wrench,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import type { NavSectionId, SubjectSyllabus, UserProfile } from '../../types/studySphere';
import type {
  ActivityCategory,
  LabActivity,
  LabAssessmentBundle,
  LabDomainId,
  LabNotebookEntry,
  LabverseStoredState,
  PracticalExamAttempt,
} from '../../types/labverse';
import {
  LABVERSE_ACTIVITIES,
  LAB_DOMAINS,
  LAB_EQUIPMENT_CATALOG,
  LAB_SAFETY_CHECKLIST,
  TEXTBOOK_COVERAGE_NOTES,
  getActivitiesForStudent,
  getLabDomainMeta,
} from '../../data/labverseCatalog';
import {
  EmptyState,
  MetricTile,
  PageHeader,
  SectionHeading,
  SurfaceCard,
  WorkspaceTabs,
} from '../ui/DesignSystem';
import { Labverse3DViewport } from '../labverse/Labverse3DViewport';
import { LabverseSimulators } from '../labverse/LabverseSimulators';
import { LabBuilderPanel } from '../labverse/LabBuilderPanel';

interface LabverseViewProps {
  profile: UserProfile;
  syllabi?: SubjectSyllabus[];
  onNavigate?: (section: NavSectionId) => void;
}

type LabverseTab = 'dashboard' | 'workbench' | 'builder' | 'textbook' | 'exam' | 'notebook';
type AssistantMode = 'explain' | 'hint' | 'diagnose' | 'why_material' | 'summary';
type ExplainLevel = 'beginner' | 'standard' | 'advanced';

interface ActiveExamQuestion {
  id: string;
  q: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  activityTitle: string;
}

interface ActiveVivaPrompt {
  activityTitle: string;
  question: string;
  expectedAnswer: string;
}

interface VivaEvalResult {
  score: number;
  verdict: string;
  feedback: string;
  mistakeNote?: string;
  idealAnswer?: string;
}

const LAB_ICONS: Record<LabDomainId, React.ComponentType<{ className?: string }>> = {
  physics: Atom,
  chemistry: FlaskConical,
  biology: Microscope,
  math: Sigma,
  computer: Cpu,
};

const SOURCE_LABELS: Record<LabActivity['sourceType'], string> = {
  textbook_aligned: 'Textbook-Aligned',
  advanced_enrichment: 'Enrichment',
  ai_generated: 'AI-Generated',
  uploaded_textbook: 'Uploaded Textbook',
};

const DEFAULT_STATE: LabverseStoredState = {
  version: 1,
  completedActivityIds: [],
  revisionActivityIds: [],
  customActivities: [],
  notebookEntries: [],
  examHistory: [],
  preferred3D: true,
  explanationLevel: 'standard',
};

function getStorageKey(uid: string): string {
  return `ss_labverse_v1_${uid || 'guest'}`;
}

function loadLabverseState(uid: string): LabverseStoredState {
  try {
    const raw = localStorage.getItem(getStorageKey(uid));
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<LabverseStoredState>;
    return {
      version: 1,
      completedActivityIds: Array.isArray(parsed.completedActivityIds) ? parsed.completedActivityIds : [],
      revisionActivityIds: Array.isArray(parsed.revisionActivityIds) ? parsed.revisionActivityIds : [],
      customActivities: Array.isArray(parsed.customActivities) ? parsed.customActivities : [],
      notebookEntries: Array.isArray(parsed.notebookEntries) ? parsed.notebookEntries : [],
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      preferred3D: typeof parsed.preferred3D === 'boolean' ? parsed.preferred3D : true,
      explanationLevel:
        parsed.explanationLevel === 'beginner' ||
        parsed.explanationLevel === 'standard' ||
        parsed.explanationLevel === 'advanced'
          ? parsed.explanationLevel
          : 'standard',
    };
  } catch {
    return DEFAULT_STATE;
  }
}

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function formatTimer(sec: number): string {
  const clamped = Math.max(0, sec);
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function buildRowsFromActivity(activity: LabActivity): string[][] {
  if (activity.sampleRows && activity.sampleRows.length > 0) {
    return activity.sampleRows.map((row) => [...row]);
  }
  return [activity.observationColumns.map((_, i) => (i === 0 ? '1' : ''))];
}

function readImageAsDataUrl(file: File, maxBytes = 2_500_000): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      reject(new Error('Please select a JPEG, PNG, or WebP image.'));
      return;
    }
    if (file.size > maxBytes) {
      reject(new Error('Image is too large. Please keep it under 2.5 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Image data was empty.'));
        return;
      }
      resolve({ dataUrl: result, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  });
}

function exportNotebookPdf(entry: LabNotebookEntry, profile: UserProfile): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 44;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const writeHeading = (text: string) => {
    ensureSpace(26);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.text(text, margin, y);
    y += 16;
  };

  const writeBody = (text: string) => {
    const clean = (text || '—').trim();
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(clean, maxWidth) as string[];
    lines.forEach((line) => {
      ensureSpace(14);
      doc.text(line, margin, y);
      y += 13;
    });
    y += 6;
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text('LABVERSE Digital Practical Record', margin, y);
  y += 20;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `${profile.displayName || 'Student'}  |  ${profile.board} Class ${profile.classLevel}  |  ${new Date(entry.dateIso).toLocaleDateString()}`,
    margin,
    y
  );
  y += 18;
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 18;

  writeHeading(entry.activityTitle);
  writeBody(`Subject: ${entry.subject}  |  Chapter: ${entry.chapter}  |  Status: ${entry.completed ? 'Completed' : entry.needsRevision ? 'Needs Revision' : 'In Progress'}`);

  writeHeading('Observation Table');
  writeBody(entry.observationColumns.join('  |  '));
  entry.observationRows.forEach((row) => {
    writeBody(row.map((c) => c || '—').join('  |  '));
  });

  writeHeading('Student Observations & Notes');
  writeBody(entry.studentNotes);

  writeHeading('Result');
  writeBody(entry.studentResult);

  writeHeading('Conclusion');
  writeBody(entry.studentConclusion);

  if (entry.diagramDataUrl && entry.diagramDataUrl.startsWith('data:image/')) {
    ensureSpace(190);
    writeHeading('Digital Lab Sketch');
    try {
      doc.addImage(entry.diagramDataUrl, 'PNG', margin, y, 280, 150);
      y += 164;
    } catch {
      writeBody('[Sketch image could not be embedded.]');
    }
  }

  ensureSpace(24);
  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'Generated by Study Sphere LABVERSE. Simulated values are for educational study only — verify real readings in school practical labs.',
    margin,
    pageHeight - 24
  );

  const safeFile = entry.activityTitle.replace(/[^a-z0-9]+/gi, '_').slice(0, 48) || 'lab_report';
  doc.save(`LABVERSE_${safeFile}.pdf`);
}

function buildLocalExam(
  activities: LabActivity[],
  labFilter: LabDomainId | 'mixed'
): { mcqs: ActiveExamQuestion[]; viva: ActiveVivaPrompt[] } {
  const pool = labFilter === 'mixed' ? activities : activities.filter((a) => a.lab === labFilter);
  const source = pool.length >= 2 ? pool : activities;
  const mcqs: ActiveExamQuestion[] = [];
  const viva: ActiveVivaPrompt[] = [];

  const distractors = [
    'It stops the chemical or physical process completely.',
    'It has no effect on the measured reading or outcome.',
    'It always reverses the polarity and cancels the result.',
    'It replaces the need for careful observation and units.',
  ];

  source.forEach((act, idx) => {
    const qText =
      idx % 2 === 0
        ? `What is the main purpose of "${act.title}"?`
        : `Which formula or relationship matches "${act.title}"?`;
    const correct = idx % 2 === 0 ? act.purpose : act.formula !== 'N/A' ? act.formula : act.result;
    const otherActs = source.filter((a) => a.id !== act.id);
    const wrong = otherActs
      .slice(0, 3)
      .map((o) => (idx % 2 === 0 ? o.purpose : o.formula !== 'N/A' ? o.formula : o.result));
    while (wrong.length < 3) wrong.push(distractors[wrong.length % distractors.length]);
    const options = [correct, ...wrong.slice(0, 3)];
    const shift = (idx + 1) % 4;
    const rotated = [...options.slice(shift), ...options.slice(0, shift)];
    const answerIndex = rotated.indexOf(correct);

    if (mcqs.length < 8) {
      mcqs.push({
        id: `exam_mcq_${act.id}_${idx}`,
        q: qText,
        options: rotated,
        answerIndex,
        explanation: act.explanationLevels.standard,
        activityTitle: act.title,
      });
    }

    if (act.vivaQuestions[0] && viva.length < 2) {
      viva.push({
        activityTitle: act.title,
        question: act.vivaQuestions[0].q,
        expectedAnswer: act.vivaQuestions[0].a,
      });
    }
  });

  return { mcqs, viva };
}

export const LabverseView: React.FC<LabverseViewProps> = ({
  profile,
  syllabi = [],
  onNavigate,
}) => {
  const [store, setStore] = useState<LabverseStoredState>(() => loadLabverseState(profile.uid));
  const [activeTab, setActiveTab] = useState<LabverseTab>('dashboard');
  const [selectedActivityId, setSelectedActivityId] = useState<string>(LABVERSE_ACTIVITIES[0].id);
  const [toast, setToast] = useState<string | null>(null);
  const [safetyExpanded, setSafetyExpanded] = useState(false);

  // Dashboard filters & AI generator
  const [equipmentFilter, setEquipmentFilter] = useState<LabDomainId | 'shared' | 'all'>('all');
  const [genPrompt, setGenPrompt] = useState('');
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Workbench state
  const [simSummary, setSimSummary] = useState('');
  const [obsRows, setObsRows] = useState<string[][]>(() => buildRowsFromActivity(LABVERSE_ACTIVITIES[0]));
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    overview: true,
    materials: true,
    procedure: true,
    observations: true,
    result: false,
    applications: false,
    viva: false,
  });
  const [aiMode, setAiMode] = useState<AssistantMode>('explain');
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [assessment, setAssessment] = useState<LabAssessmentBundle | null>(null);
  const [assessLoading, setAssessLoading] = useState(false);
  const [assessError, setAssessError] = useState<string | null>(null);
  const [assessAnswers, setAssessAnswers] = useState<Record<string, number>>({});

  // Textbook filters & extractor
  const [tbLabFilter, setTbLabFilter] = useState<LabDomainId | 'all'>('all');
  const [tbTypeFilter, setTbTypeFilter] = useState<ActivityCategory | 'all'>('all');
  const [tbSearch, setTbSearch] = useState('');
  const [tbText, setTbText] = useState('');
  const [tbSubject, setTbSubject] = useState('Science');
  const [tbImage, setTbImage] = useState<{ dataUrl: string; mimeType: string } | null>(null);
  const [tbLoading, setTbLoading] = useState(false);
  const [tbError, setTbError] = useState<string | null>(null);

  // Practical Exam state
  const [examLab, setExamLab] = useState<LabDomainId | 'mixed'>('mixed');
  const [examStarted, setExamStarted] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examMcqs, setExamMcqs] = useState<ActiveExamQuestion[]>([]);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examViva, setExamViva] = useState<ActiveVivaPrompt[]>([]);
  const [vivaText, setVivaText] = useState<Record<number, string>>({});
  const [vivaEvals, setVivaEvals] = useState<Record<number, VivaEvalResult>>({});
  const [vivaLoadingIdx, setVivaLoadingIdx] = useState<number | null>(null);
  const [examSecondsLeft, setExamSecondsLeft] = useState(600);

  // Notebook state
  const [nbLabFilter, setNbLabFilter] = useState<LabDomainId | 'all'>('all');
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [nbDraft, setNbDraft] = useState<LabNotebookEntry | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  // Reload per-user localStorage if uid switches
  useEffect(() => {
    setStore(loadLabverseState(profile.uid));
  }, [profile.uid]);

  // Persist LABVERSE state safely per uid
  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(profile.uid), JSON.stringify(store));
    } catch {
      // Storage quota exceeded — ignore gracefully
    }
  }, [profile.uid, store]);

  // Countdown timer during active exam
  useEffect(() => {
    if (!examStarted || examSubmitted) return;
    if (examSecondsLeft <= 0) {
      finishExam();
      return;
    }
    const id = window.setInterval(() => setExamSecondsLeft((s) => s - 1), 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examStarted, examSubmitted, examSecondsLeft]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const allActivities = useMemo(
    () => [...store.customActivities, ...LABVERSE_ACTIVITIES],
    [store.customActivities]
  );

  const studentActivities = useMemo(
    () => getActivitiesForStudent(allActivities, profile.board, profile.classLevel),
    [allActivities, profile.board, profile.classLevel]
  );

  const selectedActivity = useMemo(
    () => allActivities.find((a) => a.id === selectedActivityId) || allActivities[0],
    [allActivities, selectedActivityId]
  );

  useEffect(() => {
    setObsRows(buildRowsFromActivity(selectedActivity));
    setAssessment(null);
    setAssessAnswers({});
    setAssessError(null);
    setAiReply(null);
    setAiError(null);
    setSimSummary('');
  }, [selectedActivity.id]);

  const completedCount = store.completedActivityIds.filter((id) =>
    allActivities.some((a) => a.id === id)
  ).length;
  const revisionCount = store.revisionActivityIds.filter((id) =>
    allActivities.some((a) => a.id === id)
  ).length;
  const readinessPct = useMemo(() => {
    if (allActivities.length === 0) return 0;
    const avgExam =
      store.examHistory.length > 0
        ? store.examHistory.reduce((acc, e) => acc + (e.total > 0 ? e.score / e.total : 0), 0) /
          store.examHistory.length
        : 0;
    const completionRatio = completedCount / allActivities.length;
    return Math.round((completionRatio * 0.65 + avgExam * 0.35) * 100);
  }, [allActivities.length, completedCount, store.examHistory]);

  const coverageNote =
    TEXTBOOK_COVERAGE_NOTES[profile.board] || TEXTBOOK_COVERAGE_NOTES.default;

  const filteredEquipment = useMemo(() => {
    if (equipmentFilter === 'all') return LAB_EQUIPMENT_CATALOG;
    return LAB_EQUIPMENT_CATALOG.filter((e) => e.lab === equipmentFilter);
  }, [equipmentFilter]);

  const filteredTextbookActivities = useMemo(() => {
    const q = tbSearch.trim().toLowerCase();
    return allActivities.filter((a) => {
      if (tbLabFilter !== 'all' && a.lab !== tbLabFilter) return false;
      if (tbTypeFilter !== 'all' && a.activityType !== tbTypeFilter) return false;
      if (q) {
        const hay = `${a.title} ${a.chapter} ${a.topic} ${a.textbookRef}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allActivities, tbLabFilter, tbTypeFilter, tbSearch]);

  const chapterSummary = useMemo(() => {
    const map = new Map<string, { chapter: string; lab: LabDomainId; total: number; done: number; rev: number }>();
    filteredTextbookActivities.forEach((act) => {
      const key = `${act.lab}::${act.chapter}`;
      const existing = map.get(key) || {
        chapter: act.chapter,
        lab: act.lab,
        total: 0,
        done: 0,
        rev: 0,
      };
      existing.total += 1;
      if (store.completedActivityIds.includes(act.id)) existing.done += 1;
      if (store.revisionActivityIds.includes(act.id)) existing.rev += 1;
      map.set(key, existing);
    });
    return Array.from(map.values());
  }, [filteredTextbookActivities, store.completedActivityIds, store.revisionActivityIds]);

  const filteredNotebookEntries = useMemo(() => {
    if (nbLabFilter === 'all') return store.notebookEntries;
    return store.notebookEntries.filter((e) => e.lab === nbLabFilter);
  }, [store.notebookEntries, nbLabFilter]);

  const openActivity = (act: LabActivity) => {
    setSelectedActivityId(act.id);
    setActiveTab('workbench');
  };

  const toggleCompleted = (actId: string) => {
    setStore((prev) => {
      const exists = prev.completedActivityIds.includes(actId);
      return {
        ...prev,
        completedActivityIds: exists
          ? prev.completedActivityIds.filter((id) => id !== actId)
          : [...prev.completedActivityIds, actId],
      };
    });
  };

  const toggleRevision = (actId: string) => {
    setStore((prev) => {
      const exists = prev.revisionActivityIds.includes(actId);
      return {
        ...prev,
        revisionActivityIds: exists
          ? prev.revisionActivityIds.filter((id) => id !== actId)
          : [...prev.revisionActivityIds, actId],
      };
    });
  };

  const saveCurrentToNotebook = () => {
    const entry: LabNotebookEntry = {
      id: `nb_${Date.now().toString(36)}`,
      activityId: selectedActivity.id,
      activityTitle: selectedActivity.title,
      lab: selectedActivity.lab,
      subject: getLabDomainMeta(selectedActivity.lab).subjectLabel,
      chapter: selectedActivity.chapter,
      dateIso: new Date().toISOString(),
      studentNotes: `Simulated reading summary: ${simSummary || selectedActivity.expectedObservations[0] || ''}`,
      studentResult: selectedActivity.result,
      studentConclusion: selectedActivity.conclusion,
      observationColumns: [...selectedActivity.observationColumns],
      observationRows: obsRows.map((r) => [...r]),
      completed: store.completedActivityIds.includes(selectedActivity.id),
      needsRevision: store.revisionActivityIds.includes(selectedActivity.id),
    };
    setStore((prev) => ({
      ...prev,
      notebookEntries: [entry, ...prev.notebookEntries],
    }));
    setEditingEntryId(entry.id);
    setNbDraft(entry);
    showToast('Saved experiment observation to Lab Notebook.');
  };

  const handleGenerateExperiment = async () => {
    if (!genPrompt.trim()) {
      setGenError('Describe the experiment or science question you want to explore.');
      return;
    }
    setGenLoading(true);
    setGenError(null);
    try {
      const data = await postJson<{ experiment: LabActivity }>('/api/labverse/generate-experiment', {
        prompt: genPrompt.trim(),
        board: profile.board,
        classLevel: profile.classLevel,
        subject: syllabi[0]?.subject || 'Science',
        language: profile.preferredLanguage || 'English',
      });
      const exp = data.experiment;
      setStore((prev) => ({
        ...prev,
        customActivities: [exp, ...prev.customActivities],
      }));
      setGenPrompt('');
      setSelectedActivityId(exp.id);
      setActiveTab('workbench');
      showToast(`Generated "${exp.title}" and opened in Workbench.`);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate custom experiment.');
    } finally {
      setGenLoading(false);
    }
  };

  const handleAskAssistant = async (overrideMode?: AssistantMode, overrideQ?: string) => {
    const modeToUse = overrideMode || aiMode;
    const questionToUse = (overrideQ ?? aiQuestion).trim();
    if (!questionToUse && modeToUse !== 'summary') {
      setAiError('Type a question about this experiment first.');
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const obsContext = [
        simSummary ? `Live simulator state: ${simSummary}` : '',
        obsRows.length > 0
          ? `Observation table rows: ${obsRows
              .slice(0, 4)
              .map((r) => r.join(' | '))
              .join(' ; ')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n');

      const data = await postJson<{ reply: string }>('/api/labverse/assistant', {
        question: questionToUse,
        experimentTitle: selectedActivity.title,
        labDomain: getLabDomainMeta(selectedActivity.lab).title,
        board: profile.board,
        classLevel: profile.classLevel,
        language: profile.preferredLanguage || 'English',
        level: store.explanationLevel,
        mode: modeToUse,
        observationContext: obsContext,
        chapter: selectedActivity.chapter,
      });
      setAiReply(data.reply);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI Lab Assistant.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateAssessment = async () => {
    setAssessLoading(true);
    setAssessError(null);
    try {
      const data = await postJson<{ assessment: LabAssessmentBundle }>('/api/labverse/assessment', {
        action: 'generate',
        experimentTitle: selectedActivity.title,
        board: profile.board,
        classLevel: profile.classLevel,
        labDomain: getLabDomainMeta(selectedActivity.lab).title,
        language: profile.preferredLanguage || 'English',
        context: `${selectedActivity.purpose} | Formula: ${selectedActivity.formula} | Concept: ${selectedActivity.scientificConcept}`,
      });
      setAssessment(data.assessment);
      setAssessAnswers({});
    } catch (err) {
      setAssessError(err instanceof Error ? err.message : 'Unable to generate assessment.');
    } finally {
      setAssessLoading(false);
    }
  };

  const handleExtractTextbook = async () => {
    if (!tbText.trim() && !tbImage) {
      setTbError('Upload a textbook activity photo or paste the activity text.');
      return;
    }
    setTbLoading(true);
    setTbError(null);
    try {
      const data = await postJson<{ activity: LabActivity }>('/api/labverse/extract-textbook', {
        text: tbText.trim(),
        imageBase64: tbImage?.dataUrl || '',
        mimeType: tbImage?.mimeType || 'image/jpeg',
        board: profile.board,
        classLevel: profile.classLevel,
        subject: tbSubject,
      });
      const extracted = data.activity;
      setStore((prev) => ({
        ...prev,
        customActivities: [extracted, ...prev.customActivities],
      }));
      setTbText('');
      setTbImage(null);
      setSelectedActivityId(extracted.id);
      setActiveTab('workbench');
      showToast(`Extracted "${extracted.title}" and saved to your Textbook Activities.`);
    } catch (err) {
      setTbError(err instanceof Error ? err.message : 'Could not extract textbook activity.');
    } finally {
      setTbLoading(false);
    }
  };

  const startPracticalExam = () => {
    const built = buildLocalExam(allActivities, examLab);
    setExamMcqs(built.mcqs);
    setExamViva(built.viva);
    setExamAnswers({});
    setVivaText({});
    setVivaEvals({});
    setExamSecondsLeft(600);
    setExamSubmitted(false);
    setExamStarted(true);
  };

  const finishExam = () => {
    if (examSubmitted) return;
    const correct = examMcqs.filter((m) => examAnswers[m.id] === m.answerIndex).length;
    const attempt: PracticalExamAttempt = {
      id: `pexam_${Date.now().toString(36)}`,
      dateIso: new Date().toISOString(),
      lab: examLab,
      score: correct,
      total: examMcqs.length,
      durationSec: Math.max(1, 600 - examSecondsLeft),
      feedbackSummary:
        correct >= Math.ceil(examMcqs.length * 0.75)
          ? 'Strong practical concept & formula mastery.'
          : 'Review observation tables and textbook procedures for missed items.',
    };
    setStore((prev) => ({
      ...prev,
      examHistory: [attempt, ...prev.examHistory].slice(0, 25),
    }));
    setExamSubmitted(true);
  };

  const handleEvaluateViva = async (idx: number) => {
    const prompt = examViva[idx];
    const studentAnswer = (vivaText[idx] || '').trim();
    if (!prompt || !studentAnswer) return;
    setVivaLoadingIdx(idx);
    try {
      const data = await postJson<{ evaluation: VivaEvalResult }>('/api/labverse/assessment', {
        action: 'evaluate',
        experimentTitle: prompt.activityTitle,
        question: prompt.question,
        studentAnswer,
        expectedAnswer: prompt.expectedAnswer,
        board: profile.board,
        classLevel: profile.classLevel,
        labDomain: examLab === 'mixed' ? 'Science' : getLabDomainMeta(examLab).title,
        language: profile.preferredLanguage || 'English',
      });
      setVivaEvals((prev) => ({ ...prev, [idx]: data.evaluation }));
    } catch (err) {
      setVivaEvals((prev) => ({
        ...prev,
        [idx]: {
          score: 0,
          verdict: 'Unavailable',
          feedback: err instanceof Error ? err.message : 'Could not evaluate answer right now.',
        },
      }));
    } finally {
      setVivaLoadingIdx(null);
    }
  };

  // Notebook sketch pad drawing handlers
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleCanvasDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const pt = getCanvasPoint(e);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handleCanvasUp = () => {
    drawingRef.current = false;
  };

  const clearSketch = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const saveSketchToDraft = () => {
    if (!nbDraft || !canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    setNbDraft({ ...nbDraft, diagramDataUrl: dataUrl });
    showToast('Sketch attached to notebook draft.');
  };

  const saveNotebookDraft = () => {
    if (!nbDraft) return;
    setStore((prev) => {
      const exists = prev.notebookEntries.some((e) => e.id === nbDraft.id);
      return {
        ...prev,
        notebookEntries: exists
          ? prev.notebookEntries.map((e) => (e.id === nbDraft.id ? nbDraft : e))
          : [nbDraft, ...prev.notebookEntries],
      };
    });
    showToast('Notebook entry updated.');
  };

  const deleteNotebookEntry = (id: string) => {
    setStore((prev) => ({
      ...prev,
      notebookEntries: prev.notebookEntries.filter((e) => e.id !== id),
    }));
    if (editingEntryId === id) {
      setEditingEntryId(null);
      setNbDraft(null);
    }
  };

  const createBlankNotebookEntry = () => {
    const entry: LabNotebookEntry = {
      id: `nb_${Date.now().toString(36)}`,
      activityId: selectedActivity.id,
      activityTitle: selectedActivity.title,
      lab: selectedActivity.lab,
      subject: getLabDomainMeta(selectedActivity.lab).subjectLabel,
      chapter: selectedActivity.chapter,
      dateIso: new Date().toISOString(),
      studentNotes: '',
      studentResult: '',
      studentConclusion: '',
      observationColumns: [...selectedActivity.observationColumns],
      observationRows: buildRowsFromActivity(selectedActivity),
      completed: false,
      needsRevision: false,
    };
    setStore((prev) => ({ ...prev, notebookEntries: [entry, ...prev.notebookEntries] }));
    setEditingEntryId(entry.id);
    setNbDraft(entry);
  };

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isCompleted = store.completedActivityIds.includes(selectedActivity.id);
  const needsRevision = store.revisionActivityIds.includes(selectedActivity.id);
  const selectedMeta = getLabDomainMeta(selectedActivity.lab);

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        meta={`${profile.board} · Class ${profile.classLevel} · 5 Interactive Labs`}
        title="LABVERSE — AI Virtual Laboratory"
        description="Perform curriculum-aligned Physics, Chemistry, Biology, Mathematics & Computer experiments in interactive 3D/2D environments with guided textbook activities, practical exams, and a printable digital lab notebook."
        actions={
          onNavigate ? (
            <button
              type="button"
              onClick={() => onNavigate('ecosystem')}
              className="min-h-[38px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              Whiteboard & Career Studio
            </button>
          ) : null
        }
      />

      {toast && (
        <div
          role="status"
          className="rounded-xl border border-emerald-300/60 dark:border-emerald-700/60 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-200 flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <WorkspaceTabs<LabverseTab>
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel="LABVERSE workspace tabs"
        tabs={[
          { id: 'dashboard', label: 'Labs Dashboard', icon: Layers },
          { id: 'workbench', label: 'Workbench & 3D Lab', icon: FlaskConical },
          { id: 'builder', label: 'Build Your Lab', icon: Wrench },
          { id: 'textbook', label: 'Textbook Activities', icon: BookOpen, count: allActivities.length },
          { id: 'exam', label: 'Practical Exam', icon: ClipboardCheck, count: store.examHistory.length || undefined },
          { id: 'notebook', label: 'Lab Notebook', icon: NotebookPen, count: store.notebookEntries.length || undefined },
        ]}
      />

      {/* ==================== TAB 1: DASHBOARD ==================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Safety Checklist Banner */}
          <SurfaceCard padded="sm" className="border-amber-300/50 dark:border-amber-700/40 bg-amber-50/70 dark:bg-amber-950/25">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span className="text-xs sm:text-sm font-semibold">
                  Safe Virtual Simulation — Hazardous experiments are simulated for study only, never instructions for home practice.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSafetyExpanded((v) => !v)}
                className="text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                {safetyExpanded ? 'Hide checklist' : 'Safety checklist'}
                {safetyExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
            {safetyExpanded && (
              <ul className="mt-3 pt-3 border-t border-amber-300/40 dark:border-amber-700/40 space-y-1.5 text-xs text-amber-900/90 dark:text-amber-100/90 list-disc pl-5">
                {LAB_SAFETY_CHECKLIST.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </SurfaceCard>

          {/* Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <MetricTile
              label="Total Activities"
              value={allActivities.length}
              helper={`${studentActivities.length} matched to ${profile.board} Cl. ${profile.classLevel}`}
              icon={BookOpen}
              onClick={() => setActiveTab('textbook')}
            />
            <MetricTile
              label="Completed"
              value={completedCount}
              helper="Explicitly marked done"
              icon={CheckCircle2}
              onClick={() => setActiveTab('textbook')}
            />
            <MetricTile
              label="Needs Revision"
              value={revisionCount}
              helper="Flagged for practice"
              icon={RotateCcw}
              onClick={() => setActiveTab('textbook')}
            />
            <MetricTile
              label="Exam Readiness"
              value={`${readinessPct}%`}
              helper={store.examHistory.length > 0 ? `${store.examHistory.length} exam attempt(s)` : 'Take a practical exam'}
              icon={ClipboardCheck}
              onClick={() => setActiveTab('exam')}
            />
          </div>

          {/* 5 Laboratories */}
          <section className="space-y-3">
            <SectionHeading
              title="Choose a Virtual Laboratory"
              subtitle="Physics, Chemistry, Biology, Mathematics & Computer labs — each with interactive 3D scenes and live simulators."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {LAB_DOMAINS.map((domain) => {
                const Icon = LAB_ICONS[domain.id];
                const acts = allActivities.filter((a) => a.lab === domain.id);
                const done = acts.filter((a) => store.completedActivityIds.includes(a.id)).length;
                return (
                  <SurfaceCard
                    key={domain.id}
                    interactive
                    onClick={() => {
                      if (acts[0]) openActivity(acts[0]);
                    }}
                    className="space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${domain.badgeColor}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                        {done}/{acts.length} done
                      </span>
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                        {domain.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {domain.description}
                      </p>
                    </div>
                    <div className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                      Open {domain.shortTitle} →
                    </div>
                  </SurfaceCard>
                );
              })}
            </div>
          </section>

          {/* Natural-Language AI Experiment Generator */}
          <SurfaceCard className="space-y-3">
            <div className="flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-indigo-500" />
              <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                AI Experiment Generator
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Describe any concept or school experiment in plain language (for example: &ldquo;Investigate how wire resistance changes with length&rdquo; or &ldquo;Compare plant vs animal cell organelles&rdquo;). LABVERSE builds a full 22-section guide and links it to a working simulator.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={genPrompt}
                onChange={(e) => setGenPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleGenerateExperiment();
                }}
                placeholder="Type an experiment idea or textbook topic..."
                className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
              <button
                type="button"
                onClick={handleGenerateExperiment}
                disabled={genLoading}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                {genLoading ? 'Generating...' : 'Generate Experiment'}
              </button>
            </div>
            {genError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{genError}</p>
            )}
          </SurfaceCard>

          {/* Curriculum-matched quick launch */}
          <section className="space-y-3">
            <SectionHeading
              title={`Recommended for ${profile.board} Class ${profile.classLevel}`}
              subtitle="Click any experiment to launch the 3D workbench and interactive simulator."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {studentActivities.slice(0, 6).map((act) => {
                const done = store.completedActivityIds.includes(act.id);
                return (
                  <SurfaceCard
                    key={act.id}
                    padded="sm"
                    interactive
                    onClick={() => openActivity(act)}
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium">{getLabDomainMeta(act.lab).shortTitle}</span>
                      <span>{done ? 'Completed' : SOURCE_LABELS[act.sourceType]}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
                      {act.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {act.chapter} · {act.activityType}
                    </p>
                  </SurfaceCard>
                );
              })}
            </div>
          </section>

          {/* Equipment Rack Browser */}
          <section className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <SectionHeading
                title="Virtual Equipment Rack"
                subtitle="Explore 11 standard school instruments, their least counts, and safe usage guidelines."
              />
              <select
                value={equipmentFilter}
                onChange={(e) => setEquipmentFilter(e.target.value as LabDomainId | 'shared' | 'all')}
                aria-label="Filter laboratory equipment"
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                <option value="all">All Equipment ({LAB_EQUIPMENT_CATALOG.length})</option>
                <option value="physics">Physics</option>
                <option value="chemistry">Chemistry</option>
                <option value="biology">Biology</option>
                <option value="shared">Shared Instruments</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredEquipment.map((eq) => (
                <SurfaceCard key={eq.id} padded="sm" className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Wrench className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{eq.name}</h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{eq.use}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Range / Scale: {eq.measurement}
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-1.5 pt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{eq.safetyTip}</span>
                  </p>
                </SurfaceCard>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 2: WORKBENCH & 3D LAB ==================== */}
      {activeTab === 'workbench' && (
        <div className="space-y-5">
          {/* Selector & Explicit Completion Controls */}
          <SurfaceCard padded="sm" className="space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex-1 min-w-0 space-y-1">
                <label
                  htmlFor="labverse-activity-picker"
                  className="text-xs font-medium text-slate-500 dark:text-slate-400 block"
                >
                  Active Experiment / Textbook Activity
                </label>
                <select
                  id="labverse-activity-picker"
                  value={selectedActivity.id}
                  onChange={(e) => setSelectedActivityId(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-900 dark:text-white"
                >
                  {LAB_DOMAINS.map((dom) => {
                    const domActs = allActivities.filter((a) => a.lab === dom.id);
                    if (domActs.length === 0) return null;
                    return (
                      <optgroup key={dom.id} label={dom.title}>
                        {domActs.map((act) => (
                          <option key={act.id} value={act.id}>
                            {act.title} ({SOURCE_LABELS[act.sourceType]})
                          </option>
                        ))}
                      </optgroup>
                    );
                  })}
                </select>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleCompleted(selectedActivity.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition border ${
                    isCompleted
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-400'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isCompleted ? 'Completed' : 'Mark Completed'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleRevision(selectedActivity.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition border ${
                    needsRevision
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-amber-400'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {needsRevision ? 'Needs Revision' : 'Flag Revision'}
                </button>
                <button
                  type="button"
                  onClick={saveCurrentToNotebook}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition"
                >
                  <NotebookPen className="w-3.5 h-3.5" />
                  Save to Notebook
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {selectedMeta.title} · {selectedActivity.chapter} · {selectedActivity.activityType} · {SOURCE_LABELS[selectedActivity.sourceType]} · Ref: {selectedActivity.textbookRef}
            </p>
          </SurfaceCard>

          {/* 3D Viewport + Live Interactive Simulator */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="xl:col-span-5 space-y-4">
              <Labverse3DViewport
                lab={selectedActivity.lab}
                title={selectedActivity.title}
                prefer3D={store.preferred3D}
                onToggleMode={(use3D) => setStore((prev) => ({ ...prev, preferred3D: use3D }))}
              />

              {/* Explanation Level Switcher */}
              <SurfaceCard padded="sm" className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    Explanation Level
                  </span>
                  <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                    {(['beginner', 'standard', 'advanced'] as ExplainLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setStore((prev) => ({ ...prev, explanationLevel: lvl }))}
                        className={`px-2.5 py-1 text-xs font-medium capitalize cursor-pointer transition ${
                          store.explanationLevel === lvl
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {selectedActivity.explanationLevels[store.explanationLevel]}
                </p>
              </SurfaceCard>

              {/* AI Lab Assistant */}
              <SurfaceCard padded="sm" className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-500" />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      AI Lab Assistant
                    </h3>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                    {store.explanationLevel} mode
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'explain', label: 'Explain Step' },
                      { id: 'hint', label: 'Hint' },
                      { id: 'diagnose', label: 'Diagnose Mistake' },
                      { id: 'why_material', label: 'Why Material?' },
                      { id: 'summary', label: 'Summary' },
                    ] as Array<{ id: AssistantMode; label: string }>
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setAiMode(m.id);
                        if (m.id === 'summary') handleAskAssistant('summary', '');
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer border transition ${
                        aiMode === m.id
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAskAssistant();
                    }}
                    placeholder="Ask why something happened or paste your reading..."
                    className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleAskAssistant()}
                    disabled={aiLoading}
                    aria-label="Send to AI Lab Assistant"
                    className="min-h-[38px] px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>

                {aiLoading && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">Thinking through your observation...</p>
                )}
                {aiError && <p className="text-xs text-rose-600 dark:text-rose-400">{aiError}</p>}
                {aiReply && (
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
                    {aiReply}
                  </div>
                )}
              </SurfaceCard>
            </div>

            <div className="xl:col-span-7 space-y-4">
              {/* Interactive Simulator */}
              <SurfaceCard padded="sm" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Interactive Simulation
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Simulated educational output
                  </span>
                </div>
                <LabverseSimulators
                  simulatorId={selectedActivity.simulatorId}
                  onStateSummary={setSimSummary}
                />
                {simSummary && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-800/70">
                    Live reading: {simSummary}
                  </p>
                )}
              </SurfaceCard>

              {/* Original Uploaded Excerpt Notice if applicable */}
              {selectedActivity.originalExcerpt && (
                <SurfaceCard padded="sm" className="border-sky-300/60 dark:border-sky-700/50 bg-sky-50/70 dark:bg-sky-950/20 space-y-1.5">
                  <h3 className="text-xs font-semibold text-sky-900 dark:text-sky-200">
                    Original Uploaded Textbook Excerpt
                  </h3>
                  <p className="text-xs text-sky-900/90 dark:text-sky-100/90 whitespace-pre-wrap leading-relaxed">
                    {selectedActivity.originalExcerpt}
                  </p>
                  {selectedActivity.missingInfoNote && (
                    <p className="text-xs text-amber-800 dark:text-amber-300">
                      Verify: {selectedActivity.missingInfoNote}
                    </p>
                  )}
                </SurfaceCard>
              )}

              {/* All 22 Textbook Activity Sections (Clean Collapsible Accordion) */}
              <div className="space-y-2.5">
                {[
                  {
                    key: 'overview',
                    title: '1. Purpose, Learning Objective & Scientific Concept',
                    content: (
                      <div className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        <p><strong>Purpose:</strong> {selectedActivity.purpose}</p>
                        <p><strong>Learning Objective:</strong> {selectedActivity.learningObjective}</p>
                        <p><strong>Scientific Concept:</strong> {selectedActivity.scientificConcept}</p>
                        <p><strong>Topic:</strong> {selectedActivity.topic}</p>
                      </div>
                    ),
                  },
                  {
                    key: 'materials',
                    title: `2. Materials & Apparatus (${selectedActivity.materials.length}) — Why Each Matters`,
                    content: (
                      <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        {selectedActivity.materials.map((m, idx) => (
                          <li key={`${m.name}_${idx}`} className="flex flex-col sm:flex-row sm:gap-2">
                            <span className="font-semibold text-slate-900 dark:text-white shrink-0">{m.name}:</span>
                            <span>{m.purpose}</span>
                          </li>
                        ))}
                      </ul>
                    ),
                  },
                  {
                    key: 'procedure',
                    title: `3. Step-by-Step Procedure (${selectedActivity.procedure.length} steps)`,
                    content: (
                      <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 list-decimal pl-5">
                        {selectedActivity.procedure.map((p, idx) => (
                          <li key={idx} className="space-y-0.5">
                            <p className="font-medium text-slate-900 dark:text-white">{p.step}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{p.explanation}</p>
                          </li>
                        ))}
                      </ol>
                    ),
                  },
                  {
                    key: 'observations',
                    title: '4. Expected Observations & Editable Observation Table',
                    content: (
                      <div className="space-y-3">
                        <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                          {selectedActivity.expectedObservations.map((o, idx) => (
                            <li key={idx}>{o}</li>
                          ))}
                        </ul>
                        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                          <table className="w-full text-xs text-left border-collapse">
                            <thead className="bg-slate-100 dark:bg-slate-800/80">
                              <tr>
                                {selectedActivity.observationColumns.map((col, ci) => (
                                  <th key={ci} className="px-2.5 py-2 font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                                    {col}
                                  </th>
                                ))}
                                <th className="w-9" />
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                              {obsRows.map((row, ri) => (
                                <tr key={ri}>
                                  {selectedActivity.observationColumns.map((_, ci) => (
                                    <td key={ci} className="p-1.5">
                                      <input
                                        type="text"
                                        value={row[ci] ?? ''}
                                        onChange={(e) => {
                                          const val = e.target.value;
                                          setObsRows((prev) =>
                                            prev.map((r, idx) =>
                                              idx === ri ? r.map((c, cidx) => (cidx === ci ? val : c)) : r
                                            )
                                          );
                                        }}
                                        className="w-full min-w-[70px] px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                                      />
                                    </td>
                                  ))}
                                  <td className="p-1 text-center">
                                    <button
                                      type="button"
                                      aria-label="Remove row"
                                      onClick={() => setObsRows((prev) => prev.filter((_, idx) => idx !== ri))}
                                      className="text-slate-400 hover:text-rose-500 cursor-pointer p-1"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setObsRows((prev) => [
                              ...prev,
                              selectedActivity.observationColumns.map((_, ci) =>
                                ci === 0 ? String(prev.length + 1) : ''
                              ),
                            ])
                          }
                          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1 cursor-pointer hover:underline"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Observation Row
                        </button>
                      </div>
                    ),
                  },
                  {
                    key: 'result',
                    title: '5. Formula, Result & Conclusion',
                    content: (
                      <div className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        <p><strong>Formula / Key Relation:</strong> <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">{selectedActivity.formula}</code></p>
                        <p><strong>Result:</strong> {selectedActivity.result}</p>
                        <p><strong>Conclusion:</strong> {selectedActivity.conclusion}</p>
                      </div>
                    ),
                  },
                  {
                    key: 'applications',
                    title: '6. Real-Life Applications, Exam Points & Safety Notes',
                    content: (
                      <div className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        <div>
                          <strong className="block mb-1">Real-Life Applications</strong>
                          <ul className="list-disc pl-5 space-y-0.5">
                            {selectedActivity.realLifeApplications.map((r, i) => <li key={i}>{r}</li>)}
                          </ul>
                        </div>
                        <div>
                          <strong className="block mb-1">Important Exam Points</strong>
                          <ul className="list-disc pl-5 space-y-0.5">
                            {selectedActivity.examPoints.map((e, i) => <li key={i}>{e}</li>)}
                          </ul>
                        </div>
                        <div className="rounded-lg bg-amber-500/10 border border-amber-400/30 p-2.5 text-amber-900 dark:text-amber-200">
                          <strong className="block mb-1 text-xs">Safety Notes</strong>
                          <ul className="list-disc pl-5 space-y-0.5 text-xs">
                            {selectedActivity.safetyNotes.map((s, i) => <li key={i}>{s}</li>)}
                          </ul>
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: 'viva',
                    title: `7. Viva Questions (${selectedActivity.vivaQuestions.length}) & FAQs (${selectedActivity.faqs.length})`,
                    content: (
                      <div className="space-y-3 text-xs sm:text-sm">
                        <div className="space-y-2">
                          <strong className="text-slate-900 dark:text-white flex items-center gap-1.5">
                            <HelpCircle className="w-3.5 h-3.5 text-indigo-500" /> Viva Q&A
                          </strong>
                          {selectedActivity.vivaQuestions.map((v, i) => (
                            <div key={i} className="rounded-lg bg-slate-50 dark:bg-slate-900/60 p-2.5 border border-slate-200/70 dark:border-slate-800">
                              <p className="font-semibold text-slate-900 dark:text-white">Q: {v.q}</p>
                              <p className="text-slate-600 dark:text-slate-300 mt-0.5">A: {v.a}</p>
                            </div>
                          ))}
                        </div>
                        <div className="space-y-2">
                          <strong className="text-slate-900 dark:text-white block">Frequently Asked Questions</strong>
                          {selectedActivity.faqs.map((f, i) => (
                            <div key={i} className="rounded-lg bg-slate-50 dark:bg-slate-900/60 p-2.5 border border-slate-200/70 dark:border-slate-800">
                              <p className="font-semibold text-slate-900 dark:text-white">{f.q}</p>
                              <p className="text-slate-600 dark:text-slate-300 mt-0.5">{f.a}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ),
                  },
                ].map((sec) => {
                  const open = Boolean(openSections[sec.key]);
                  return (
                    <SurfaceCard key={sec.key} padded="none" className="overflow-hidden">
                      <button
                        type="button"
                        onClick={() => toggleSection(sec.key)}
                        className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left text-xs sm:text-sm font-semibold text-slate-900 dark:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50 transition cursor-pointer"
                      >
                        <span>{sec.title}</span>
                        {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                      </button>
                      {open && (
                        <div className="px-4 pb-4 pt-1 border-t border-slate-200/70 dark:border-slate-800/70">
                          {sec.content}
                        </div>
                      )}
                    </SurfaceCard>
                  );
                })}
              </div>

              {/* 5+5+5 Activity Assessment Generator */}
              <SurfaceCard padded="sm" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Activity-Based Assessment (5 + 5 + 5 + Viva)
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Generate 5 conceptual, 5 observation, 5 application MCQs & 4 viva questions for this activity.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleGenerateAssessment}
                    disabled={assessLoading}
                    className="min-h-[38px] px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                  >
                    {assessLoading ? 'Generating...' : 'Generate Assessment'}
                  </button>
                </div>
                {assessError && <p className="text-xs text-rose-600 dark:text-rose-400">{assessError}</p>}
                {assessment && (
                  <div className="space-y-4 pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                    {(
                      [
                        { label: 'Conceptual Questions', key: 'conceptual' as const },
                        { label: 'Observation Questions', key: 'observation' as const },
                        { label: 'Application Questions', key: 'application' as const },
                      ]
                    ).map((group) => {
                      const items = assessment[group.key] || [];
                      if (items.length === 0) return null;
                      return (
                        <div key={group.key} className="space-y-2.5">
                          <h4 className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                            {group.label} ({items.length})
                          </h4>
                          {items.map((item, qi) => {
                            const aid = `${group.key}_${qi}`;
                            const picked = assessAnswers[aid];
                            const revealed = typeof picked === 'number';
                            return (
                              <div key={aid} className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-3 space-y-2 text-xs">
                                <p className="font-medium text-slate-900 dark:text-white">
                                  {qi + 1}. {item.q}
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                  {(item.options || []).map((opt, oi) => {
                                    const isCorrect = oi === item.answerIndex;
                                    const isPicked = oi === picked;
                                    return (
                                      <button
                                        key={oi}
                                        type="button"
                                        onClick={() => setAssessAnswers((prev) => ({ ...prev, [aid]: oi }))}
                                        className={`text-left px-2.5 py-1.5 rounded-lg border cursor-pointer transition ${
                                          revealed && isCorrect
                                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200'
                                            : revealed && isPicked && !isCorrect
                                              ? 'border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-200'
                                              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                                        }`}
                                      >
                                        {opt}
                                      </button>
                                    );
                                  })}
                                </div>
                                {revealed && (
                                  <p className="text-slate-600 dark:text-slate-300 pt-0.5">
                                    {item.explanation}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                    {(assessment.viva || []).length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                          Viva Questions ({assessment.viva.length})
                        </h4>
                        {assessment.viva.map((v, i) => (
                          <div key={i} className="rounded-lg bg-slate-50 dark:bg-slate-900/60 p-2.5 text-xs">
                            <p className="font-semibold text-slate-900 dark:text-white">Q: {v.q}</p>
                            <p className="text-slate-600 dark:text-slate-300 mt-0.5">A: {v.a}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </SurfaceCard>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: TEXTBOOK ACTIVITIES ==================== */}
      {activeTab === 'textbook' && (
        <div className="space-y-6">
          {/* Honest Coverage Notice */}
          <SurfaceCard padded="sm" className="border-indigo-300/50 dark:border-indigo-700/40 bg-indigo-50/60 dark:bg-indigo-950/20 text-xs sm:text-sm text-indigo-900 dark:text-indigo-100 leading-relaxed">
            <strong>Coverage Note ({profile.board}):</strong> {coverageNote}
          </SurfaceCard>

          {/* Upload Textbook Photo or Paste Text Extractor */}
          <SurfaceCard className="space-y-3">
            <div className="flex items-center gap-2">
              <FileUp className="w-4 h-4 text-indigo-500" />
              <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                Upload Textbook Activity Photo or Paste Text
              </h2>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Missing an edition-specific activity from your printed textbook? Upload a clear photo or paste the text. Original instructions are separated clearly from AI explanations.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={tbSubject}
                onChange={(e) => setTbSubject(e.target.value)}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
              >
                <option>Science</option>
                <option>Physics</option>
                <option>Chemistry</option>
                <option>Biology</option>
                <option>Mathematics</option>
                <option>Computer Science</option>
              </select>
              <label className="sm:col-span-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50/70 dark:bg-slate-900/50 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 cursor-pointer hover:border-indigo-400">
                <ImagePlus className="w-4 h-4 text-indigo-500" />
                <span>{tbImage ? 'Textbook photo selected (click to change)' : 'Upload textbook activity photo (JPEG / PNG / WebP)'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const img = await readImageAsDataUrl(file);
                      setTbImage(img);
                      setTbError(null);
                    } catch (err) {
                      setTbError(err instanceof Error ? err.message : 'Invalid image.');
                    }
                  }}
                />
              </label>
            </div>
            <textarea
              value={tbText}
              onChange={(e) => setTbText(e.target.value)}
              rows={3}
              placeholder="Or paste textbook activity instructions, materials, and questions here..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExtractTextbook}
                disabled={tbLoading}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                {tbLoading ? 'Extracting...' : 'Extract & Build Interactive Guide'}
              </button>
              {tbImage && (
                <button
                  type="button"
                  onClick={() => setTbImage(null)}
                  className="text-xs text-slate-500 hover:text-rose-500 cursor-pointer"
                >
                  Remove photo
                </button>
              )}
            </div>
            {tbError && <p className="text-xs text-rose-600 dark:text-rose-400">{tbError}</p>}
          </SurfaceCard>

          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={tbSearch}
              onChange={(e) => setTbSearch(e.target.value)}
              placeholder="Search title, chapter, or topic..."
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <select
              value={tbLabFilter}
              onChange={(e) => setTbLabFilter(e.target.value as LabDomainId | 'all')}
              className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
            >
              <option value="all">All Subjects / Labs</option>
              {LAB_DOMAINS.map((d) => (
                <option key={d.id} value={d.id}>{d.title}</option>
              ))}
            </select>
            <select
              value={tbTypeFilter}
              onChange={(e) => setTbTypeFilter(e.target.value as ActivityCategory | 'all')}
              className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
            >
              <option value="all">All Activity Types</option>
              <option value="Textbook Activity">Textbook Activity</option>
              <option value="Practical Experiment">Practical Experiment</option>
              <option value="Classroom Demonstration">Classroom Demonstration</option>
              <option value="Observation Activity">Observation Activity</option>
              <option value="Model / Diagram">Model / Diagram</option>
              <option value="Math Activity">Math Activity</option>
              <option value="Investigation / Project">Investigation / Project</option>
              <option value="Computing Lab">Computing Lab</option>
            </select>
          </div>

          {/* Chapter-wise Completeness Tracker */}
          {chapterSummary.length > 0 && (
            <section className="space-y-2.5">
              <SectionHeading
                title="Chapter-Wise Completeness Tracker"
                subtitle="Activities are only marked Completed when you explicitly click Mark Completed inside the Workbench."
              />
              <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/75 dark:bg-slate-900/60">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100/80 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Chapter</th>
                      <th className="px-3 py-2.5 font-semibold">Lab</th>
                      <th className="px-3 py-2.5 font-semibold text-right">Total</th>
                      <th className="px-3 py-2.5 font-semibold text-right">Completed</th>
                      <th className="px-3 py-2.5 font-semibold text-right">Remaining</th>
                      <th className="px-3 py-2.5 font-semibold text-right">Needs Revision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                    {chapterSummary.map((row) => (
                      <tr key={`${row.lab}_${row.chapter}`}>
                        <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{row.chapter}</td>
                        <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">{getLabDomainMeta(row.lab).shortTitle}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums">{row.total}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">{row.done}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums">{row.total - row.done}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums text-amber-600 dark:text-amber-400">{row.rev}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Full Activity List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredTextbookActivities.map((act) => {
              const done = store.completedActivityIds.includes(act.id);
              const rev = store.revisionActivityIds.includes(act.id);
              return (
                <SurfaceCard key={act.id} padded="sm" className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {getLabDomainMeta(act.lab).shortTitle} · {act.chapter} · {SOURCE_LABELS[act.sourceType]}
                    </div>
                    <span className={`text-xs font-semibold shrink-0 ${done ? 'text-emerald-600 dark:text-emerald-400' : rev ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
                      {done ? 'Completed' : rev ? 'Revision' : 'Not done'}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{act.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{act.purpose}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{act.textbookRef}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openActivity(act)}
                      className="min-h-[34px] px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      Open in Workbench
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCompleted(act.id)}
                      className="min-h-[34px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-400 cursor-pointer"
                    >
                      {done ? 'Unmark Done' : 'Mark Done'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleRevision(act.id)}
                      className="min-h-[34px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-amber-400 cursor-pointer"
                    >
                      {rev ? 'Clear Revision' : 'Needs Revision'}
                    </button>
                  </div>
                </SurfaceCard>
              );
            })}
          </div>
          {filteredTextbookActivities.length === 0 && (
            <EmptyState
              title="No matching activities found"
              description="Try clearing your search or lab filter, or upload a textbook photo above."
              icon={BookOpen}
            />
          )}
        </div>
      )}

      {/* ==================== TAB 4: PRACTICAL EXAM SIMULATOR ==================== */}
      {activeTab === 'exam' && (
        <div className="space-y-6">
          <SurfaceCard className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  AI Practical Examination Simulator
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Timed practical exam combining randomized MCQs with AI-evaluated oral viva answers.
                </p>
              </div>
              {examStarted && !examSubmitted && (
                <div className="inline-flex items-center gap-1.5 text-sm font-bold tabular-nums text-indigo-600 dark:text-indigo-300">
                  <Clock className="w-4 h-4" />
                  {formatTimer(examSecondsLeft)}
                </div>
              )}
            </div>

            {!examStarted && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <select
                  value={examLab}
                  onChange={(e) => setExamLab(e.target.value as LabDomainId | 'mixed')}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                >
                  <option value="mixed">All Labs (Mixed Practical Exam)</option>
                  {LAB_DOMAINS.map((d) => (
                    <option key={d.id} value={d.id}>{d.title}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={startPracticalExam}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Start 10-Min Practical Exam
                </button>
              </div>
            )}

            {examStarted && (
              <div className="space-y-5">
                {examMcqs.map((q, idx) => {
                  const picked = examAnswers[q.id];
                  return (
                    <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Question {idx + 1} of {examMcqs.length} · {q.activityTitle}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.q}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oi) => {
                          const isSelected = picked === oi;
                          const isRight = oi === q.answerIndex;
                          return (
                            <button
                              key={oi}
                              type="button"
                              disabled={examSubmitted}
                              onClick={() => setExamAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                              className={`text-left px-3 py-2 rounded-lg border text-xs sm:text-sm cursor-pointer transition ${
                                examSubmitted && isRight
                                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200'
                                  : examSubmitted && isSelected && !isRight
                                    ? 'border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-200'
                                    : isSelected
                                      ? 'border-indigo-500 bg-indigo-500/12 text-indigo-900 dark:text-indigo-200 font-medium'
                                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {examSubmitted && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                          <strong>Explanation:</strong> {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}

                {examViva.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Viva Voce Section (AI Examiner Rubric Evaluation)
                    </h3>
                    {examViva.map((v, idx) => {
                      const ev = vivaEvals[idx];
                      return (
                        <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
                          <p className="text-xs text-slate-500 dark:text-slate-400">{v.activityTitle}</p>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{v.question}</p>
                          <textarea
                            rows={2}
                            value={vivaText[idx] || ''}
                            onChange={(e) => setVivaText((prev) => ({ ...prev, [idx]: e.target.value }))}
                            placeholder="Write your viva answer concisely in your own words..."
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => handleEvaluateViva(idx)}
                            disabled={vivaLoadingIdx === idx || !(vivaText[idx] || '').trim()}
                            className="min-h-[34px] px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            {vivaLoadingIdx === idx ? 'Evaluating...' : 'AI Evaluate Viva Answer'}
                          </button>
                          {ev && (
                            <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1">
                              <p className="font-semibold text-slate-900 dark:text-white">
                                Score: {ev.score}/10 · {ev.verdict}
                              </p>
                              <p className="text-slate-700 dark:text-slate-200">{ev.feedback}</p>
                              {ev.mistakeNote && (
                                <p className="text-amber-700 dark:text-amber-300">Fix: {ev.mistakeNote}</p>
                              )}
                              {ev.idealAnswer && (
                                <p className="text-emerald-700 dark:text-emerald-300">Ideal: {ev.idealAnswer}</p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  {!examSubmitted ? (
                    <button
                      type="button"
                      onClick={finishExam}
                      className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
                    >
                      Submit Practical Exam
                    </button>
                  ) : (
                    <>
                      <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                        MCQ Score: {examMcqs.filter((m) => examAnswers[m.id] === m.answerIndex).length}/{examMcqs.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => setExamStarted(false)}
                        className="min-h-[38px] px-4 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        New Exam
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </SurfaceCard>

          {/* Past Attempts */}
          <section className="space-y-3">
            <SectionHeading
              title="Practical Exam History"
              subtitle="Stored locally on this device for your account."
            />
            {store.examHistory.length === 0 ? (
              <EmptyState
                title="No practical exam attempts yet"
                description="Start a timed practical exam above to track your score and readiness."
                icon={ClipboardCheck}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {store.examHistory.map((h) => (
                  <SurfaceCard key={h.id} padded="sm" className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{h.lab === 'mixed' ? 'Mixed Labs' : getLabDomainMeta(h.lab).title}</span>
                      <span>{new Date(h.dateIso).toLocaleDateString()}</span>
                    </div>
                    <p className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                      {h.score}/{h.total} ({Math.round((h.score / Math.max(1, h.total)) * 100)}%)
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{h.feedbackSummary}</p>
                  </SurfaceCard>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== BUILD YOUR OWN LAB ==================== */}
      {activeTab === 'builder' && (
        <LabBuilderPanel uid={profile.uid} />
      )}

      {/* ==================== TAB 5: DIGITAL LAB NOTEBOOK ==================== */}
      {activeTab === 'notebook' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <select
              value={nbLabFilter}
              onChange={(e) => setNbLabFilter(e.target.value as LabDomainId | 'all')}
              className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
            >
              <option value="all">All Subjects ({store.notebookEntries.length})</option>
              {LAB_DOMAINS.map((d) => (
                <option key={d.id} value={d.id}>{d.title}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={createBlankNotebookEntry}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> New Notebook Record
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-2.5">
              {filteredNotebookEntries.length === 0 ? (
                <EmptyState
                  title="Notebook is empty"
                  description="Save an observation from the Workbench or click New Notebook Record to begin."
                  icon={NotebookPen}
                />
              ) : (
                filteredNotebookEntries.map((entry) => (
                  <SurfaceCard
                    key={entry.id}
                    padded="sm"
                    interactive
                    onClick={() => {
                      setEditingEntryId(entry.id);
                      setNbDraft({ ...entry, observationRows: entry.observationRows.map((r) => [...r]) });
                    }}
                    className={
                      editingEntryId === entry.id
                        ? 'ring-2 ring-indigo-500/60 space-y-1'
                        : 'space-y-1'
                    }
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{getLabDomainMeta(entry.lab).shortTitle}</span>
                      <span>{new Date(entry.dateIso).toLocaleDateString()}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {entry.activityTitle}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {entry.chapter} · {entry.completed ? 'Completed' : entry.needsRevision ? 'Needs Revision' : 'In Progress'}
                    </p>
                  </SurfaceCard>
                ))
              )}
            </div>

            <div className="lg:col-span-7">
              {!nbDraft ? (
                <SurfaceCard className="text-center py-12 text-sm text-slate-500 dark:text-slate-400">
                  Select a notebook record on the left or create a new one to edit notes, sketch diagrams, upload handwritten photos, or export a PDF report.
                </SurfaceCard>
              ) : (
                <SurfaceCard className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                        {nbDraft.activityTitle}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {nbDraft.subject} · {nbDraft.chapter}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => exportNotebookPdf(nbDraft, profile)}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Export PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteNotebookEntry(nbDraft.id)}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-300 text-xs font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={nbDraft.completed}
                        onChange={(e) => setNbDraft({ ...nbDraft, completed: e.target.checked })}
                      />
                      <span>Completed</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={nbDraft.needsRevision}
                        onChange={(e) => setNbDraft({ ...nbDraft, needsRevision: e.target.checked })}
                      />
                      <span>Needs Revision</span>
                    </label>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">
                      Observation Notes
                    </label>
                    <textarea
                      rows={3}
                      value={nbDraft.studentNotes}
                      onChange={(e) => setNbDraft({ ...nbDraft, studentNotes: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">
                        Result
                      </label>
                      <textarea
                        rows={2}
                        value={nbDraft.studentResult}
                        onChange={(e) => setNbDraft({ ...nbDraft, studentResult: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">
                        Conclusion
                      </label>
                      <textarea
                        rows={2}
                        value={nbDraft.studentConclusion}
                        onChange={(e) => setNbDraft({ ...nbDraft, studentConclusion: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Sketch Pad */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Digital Lab Sketch Pad
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={clearSketch}
                          className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eraser className="w-3.5 h-3.5" /> Clear
                        </button>
                        <button
                          type="button"
                          onClick={saveSketchToDraft}
                          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 cursor-pointer hover:underline"
                        >
                          Attach Sketch
                        </button>
                      </div>
                    </div>
                    <canvas
                      ref={canvasRef}
                      width={600}
                      height={220}
                      onPointerDown={handleCanvasDown}
                      onPointerMove={handleCanvasMove}
                      onPointerUp={handleCanvasUp}
                      onPointerLeave={handleCanvasUp}
                      className="w-full h-40 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-950 touch-none cursor-crosshair"
                    />
                    {nbDraft.diagramDataUrl && (
                      <img
                        src={nbDraft.diagramDataUrl}
                        alt="Attached lab sketch"
                        className="max-h-28 rounded-lg border border-slate-200 dark:border-slate-700"
                      />
                    )}
                  </div>

                  {/* Optional Handwritten Photo Upload */}
                  <div className="space-y-2">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer hover:border-indigo-400">
                      <ImagePlus className="w-4 h-4 text-indigo-500" />
                      <span>Upload Handwritten Lab Page Photo (optional)</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const img = await readImageAsDataUrl(file, 1_500_000);
                            setNbDraft({ ...nbDraft, photoDataUrl: img.dataUrl });
                          } catch (err) {
                            showToast(err instanceof Error ? err.message : 'Could not attach photo.');
                          }
                        }}
                      />
                    </label>
                    {nbDraft.photoDataUrl && (
                      <img
                        src={nbDraft.photoDataUrl}
                        alt="Uploaded handwritten notebook page"
                        className="max-h-40 rounded-lg border border-slate-200 dark:border-slate-700"
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={saveNotebookDraft}
                    className="min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold cursor-pointer"
                  >
                    Save Changes
                  </button>
                </SurfaceCard>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
