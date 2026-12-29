import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Compass,
  Download,
  FlaskConical,
  GraduationCap,
  History,
  Languages,
  Layers,
  Microscope,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { NavSectionId, UserProfile } from '../../types/studySphere';
import type {
  ActiveEducationProfile,
  AssignmentDraftRecord,
  EducationContinuityRecord,
  EducationProgramme,
  EducationStageId,
  LiteratureSourceEntry,
  ResearchProjectRecord,
  SupportStatus,
  UniversalEducationStoredState,
  UniversalSyllabusRecord,
} from '../../types/universalEducation';
import {
  COUNTRIES_AND_SYSTEMS,
  EDUCATION_PROGRAMMES,
  EDUCATION_STAGES,
  HIGHER_ED_PRACTICAL_MODULES,
  MULTILINGUAL_OPTIONS,
  UNIVERSAL_STUDIOS,
  getStageMeta,
} from '../../data/universalEducationCatalog';
import {
  EmptyState,
  MetricTile,
  PageHeader,
  SectionHeading,
  SurfaceCard,
  WorkspaceTabs,
} from '../ui/DesignSystem';

interface UniversalEducationViewProps {
  profile: UserProfile;
  onNavigate: (section: NavSectionId) => void;
}

type EduTab = 'pathway' | 'syllabus' | 'studios' | 'practicals' | 'research';

const SUPPORT_BADGES: Record<SupportStatus, { label: string; cls: string }> = {
  core_ready: { label: 'Core Ready', cls: 'text-emerald-700 dark:text-emerald-300' },
  partial_support: { label: 'Partially Supported', cls: 'text-amber-700 dark:text-amber-300' },
  custom_ready: { label: 'Custom Syllabus Ready', cls: 'text-sky-700 dark:text-sky-300' },
};

const DEFAULT_STORE: UniversalEducationStoredState = {
  version: 1,
  active: null,
  history: [],
  customProgrammes: [],
  customBoardsOrUniversities: [],
  syllabi: [],
  assignments: [],
  researchProjects: [],
  completedHigherEdIds: [],
  learningHoursLogged: 0,
};

function storageKey(uid: string): string {
  return `ss_universal_edu_v1_${uid || 'guest'}`;
}

function loadState(uid: string, profile: UserProfile): UniversalEducationStoredState {
  try {
    const raw = localStorage.getItem(storageKey(uid));
    if (raw) {
      const p = JSON.parse(raw) as Partial<UniversalEducationStoredState>;
      return {
        version: 1,
        active: p.active ?? null,
        history: Array.isArray(p.history) ? p.history : [],
        customProgrammes: Array.isArray(p.customProgrammes) ? p.customProgrammes : [],
        customBoardsOrUniversities: Array.isArray(p.customBoardsOrUniversities)
          ? p.customBoardsOrUniversities
          : [],
        syllabi: Array.isArray(p.syllabi) ? p.syllabi : [],
        assignments: Array.isArray(p.assignments) ? p.assignments : [],
        researchProjects: Array.isArray(p.researchProjects) ? p.researchProjects : [],
        completedHigherEdIds: Array.isArray(p.completedHigherEdIds) ? p.completedHigherEdIds : [],
        learningHoursLogged: typeof p.learningHoursLogged === 'number' ? p.learningHoursLogged : 0,
      };
    }
  } catch {
    // Fallback below
  }

  // Seed default active profile cleanly from existing Study Sphere account without altering account records
  const classNum = Number(profile.classLevel);
  const initialProgId =
    classNum >= 11 ? 'sch_11_12' : classNum >= 9 ? 'sch_9_10' : classNum >= 6 ? 'sch_6_8' : 'sch_1_5';
  const initialProg = EDUCATION_PROGRAMMES.find((x) => x.id === initialProgId) || EDUCATION_PROGRAMMES[3];

  return {
    ...DEFAULT_STORE,
    active: {
      country: profile.country || 'India',
      system: 'CBSE / NCERT',
      stage: 'school',
      boardOrUniversity: profile.board || 'CBSE',
      programmeId: initialProg.id,
      programmeTitle: initialProg.title,
      yearOrSemester: `Class ${profile.classLevel || '10'}`,
      branch: initialProg.branches[0] || 'General',
      subjects: profile.subjects?.length ? [...profile.subjects] : [...initialProg.sampleSubjects],
      language: profile.preferredLanguage || 'English',
      preserveTerminology: true,
      updatedAtIso: new Date().toISOString(),
    },
  };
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

export const UniversalEducationView: React.FC<UniversalEducationViewProps> = ({
  profile,
  onNavigate,
}) => {
  const [store, setStore] = useState<UniversalEducationStoredState>(() => loadState(profile.uid, profile));
  const [activeTab, setActiveTab] = useState<EduTab>('pathway');
  const [toast, setToast] = useState<string | null>(null);

  // Progressive 9-step Onboarding Form state
  const activeProgDefault = store.active?.programmeId || 'sch_9_10';
  const [onbCountry, setOnbCountry] = useState(store.active?.country || 'India');
  const [onbSystem, setOnbSystem] = useState(store.active?.system || 'CBSE / NCERT');
  const [onbStage, setOnbStage] = useState<EducationStageId>(store.active?.stage || 'school');
  const [onbBoard, setOnbBoard] = useState(store.active?.boardOrUniversity || profile.board || 'CBSE');
  const [onbProgId, setOnbProgId] = useState(activeProgDefault);
  const [onbYear, setOnbYear] = useState(store.active?.yearOrSemester || `Class ${profile.classLevel}`);
  const [onbBranch, setOnbBranch] = useState(store.active?.branch || '');
  const [onbSubjectsText, setOnbSubjectsText] = useState((store.active?.subjects || []).join(', '));
  const [onbLang, setOnbLang] = useState(store.active?.language || profile.preferredLanguage || 'English');
  const [onbPreserveTerms, setOnbPreserveTerms] = useState(store.active?.preserveTerminology ?? true);
  const [onbCompExamId, setOnbCompExamId] = useState(store.active?.separateCompetitiveExamId || '');
  const [catalogSearch, setCatalogSearch] = useState('');

  // Syllabus & Custom Course Builder state
  const [newSylSubject, setNewSylSubject] = useState('');
  const [newSylTerm, setNewSylTerm] = useState('');
  const [newSylSource, setNewSylSource] = useState<UniversalSyllabusRecord['sourceLabel']>('Starter Framework (Verify Edition)');
  const [newUnitTitle, setNewUnitTitle] = useState('');
  const [newUnitTopics, setNewUnitTopics] = useState('');
  const [newUnitObj, setNewUnitObj] = useState('');
  const [activeSylId, setActiveSylId] = useState<string>('');

  const [ccStage, setCcStage] = useState<EducationStageId>('ug');
  const [ccTitle, setCcTitle] = useState('');
  const [ccBoard, setCcBoard] = useState('');
  const [ccBranch, setCcBranch] = useState('');
  const [ccSubjects, setCcSubjects] = useState('');

  // Adaptive AI Teacher state
  const [teacherQ, setTeacherQ] = useState('');
  const [teacherSubject, setTeacherSubject] = useState('');
  const [teacherReply, setTeacherReply] = useState<string | null>(null);
  const [teacherLoading, setTeacherLoading] = useState(false);
  const [teacherError, setTeacherError] = useState<string | null>(null);
  const [studioFilterStage, setStudioFilterStage] = useState<EducationStageId | 'all'>('all');

  // Higher-Ed Practicals state
  const [heDisciplineFilter, setHeDisciplineFilter] = useState<string>('All');
  const [heSelectedId, setHeSelectedId] = useState(HIGHER_ED_PRACTICAL_MODULES[0].id);
  const [heInput, setHeInput] = useState('');
  const [heReply, setHeReply] = useState<string | null>(null);
  const [heLoading, setHeLoading] = useState(false);
  const [heError, setHeError] = useState<string | null>(null);

  // Assignment & Research state
  const [workMode, setWorkMode] = useState<'assignment' | 'research'>('assignment');
  const [asgTitle, setAsgTitle] = useState('');
  const [asgType, setAsgType] = useState<AssignmentDraftRecord['type']>('Assignment');
  const [asgAction, setAsgAction] = useState<'plan' | 'feedback' | 'dataset' | 'diagram'>('plan');
  const [asgBrief, setAsgBrief] = useState('');
  const [asgLoading, setAsgLoading] = useState(false);
  const [asgError, setAsgError] = useState<string | null>(null);

  const [resTopic, setResTopic] = useState('');
  const [resQuestion, setResQuestion] = useState('');
  const [resAction, setResAction] = useState<'question' | 'methodology' | 'stats' | 'literature' | 'thesis'>('question');
  const [resContext, setResContext] = useState('');
  const [resReply, setResReply] = useState<string | null>(null);
  const [resLoading, setResLoading] = useState(false);
  const [resError, setResError] = useState<string | null>(null);

  // Verified Literature Entry
  const [litTitle, setLitTitle] = useState('');
  const [litAuthors, setLitAuthors] = useState('');
  const [litYear, setLitYear] = useState('');
  const [litFinding, setLitFinding] = useState('');
  const [activeResearchId, setActiveResearchId] = useState('');

  useEffect(() => {
    setStore(loadState(profile.uid, profile));
  }, [profile.uid]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey(profile.uid), JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile.uid, store]);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const allProgrammes = useMemo(
    () => [...store.customProgrammes, ...EDUCATION_PROGRAMMES],
    [store.customProgrammes]
  );

  const degreeProgrammes = useMemo(
    () => allProgrammes.filter((p) => !p.isCompetitiveExam),
    [allProgrammes]
  );

  const competitiveExamProgrammes = useMemo(
    () => allProgrammes.filter((p) => p.isCompetitiveExam),
    [allProgrammes]
  );

  const stageProgrammes = useMemo(
    () => allProgrammes.filter((p) => p.stage === onbStage),
    [allProgrammes, onbStage]
  );

  const selectedProg = useMemo(
    () => stageProgrammes.find((p) => p.id === onbProgId) || stageProgrammes[0] || allProgrammes[0],
    [stageProgrammes, onbProgId, allProgrammes]
  );

  const countrySystems = useMemo(() => {
    return COUNTRIES_AND_SYSTEMS.find((c) => c.country === onbCountry)?.systems || COUNTRIES_AND_SYSTEMS[0].systems;
  }, [onbCountry]);

  // Keep cascading dropdowns synced when user moves across levels/programmes
  useEffect(() => {
    if (!stageProgrammes.some((p) => p.id === onbProgId) && stageProgrammes[0]) {
      const next = stageProgrammes[0];
      setOnbProgId(next.id);
      setOnbBoard(next.boardsOrUniversities[0] || '');
      setOnbYear(next.yearsOrSemesters[0] || '');
      setOnbBranch(next.branches[0] || '');
      setOnbSubjectsText(next.sampleSubjects.join(', '));
    }
  }, [onbStage, stageProgrammes, onbProgId]);

  const activeStageMeta = getStageMeta(store.active?.stage || 'school');

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return [];
    return allProgrammes.filter((p) =>
      `${p.title} ${p.shortCode} ${p.category} ${p.branches.join(' ')} ${p.sampleSubjects.join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [allProgrammes, catalogSearch]);

  const saveEducationProfile = () => {
    const parsedSubjects = onbSubjectsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const compExam = competitiveExamProgrammes.find((c) => c.id === onbCompExamId);
    const nextActive: ActiveEducationProfile = {
      country: onbCountry,
      system: onbSystem,
      stage: onbStage,
      boardOrUniversity: onbBoard.trim() || selectedProg.boardsOrUniversities[0] || 'Custom',
      programmeId: selectedProg.id,
      programmeTitle: selectedProg.title,
      yearOrSemester: onbYear.trim() || selectedProg.yearsOrSemesters[0] || 'Year 1',
      branch: onbBranch.trim() || selectedProg.branches[0] || 'General',
      subjects: parsedSubjects.length > 0 ? parsedSubjects : [...selectedProg.sampleSubjects],
      language: onbLang,
      preserveTerminology: onbPreserveTerms,
      separateCompetitiveExamId: compExam?.id,
      separateCompetitiveExamTitle: compExam?.title,
      updatedAtIso: new Date().toISOString(),
    };

    setStore((prev) => {
      const nextHistory = [...prev.history];
      if (
        prev.active &&
        (prev.active.programmeId !== nextActive.programmeId ||
          prev.active.yearOrSemester !== nextActive.yearOrSemester ||
          prev.active.stage !== nextActive.stage)
      ) {
        const archived: EducationContinuityRecord = {
          id: `hist_${Date.now().toString(36)}`,
          stage: prev.active.stage,
          country: prev.active.country,
          system: prev.active.system,
          boardOrUniversity: prev.active.boardOrUniversity,
          programmeId: prev.active.programmeId,
          programmeTitle: prev.active.programmeTitle,
          yearOrSemester: prev.active.yearOrSemester,
          branch: prev.active.branch,
          subjects: prev.active.subjects,
          language: prev.active.language,
          startedAtIso: prev.active.updatedAtIso,
          archivedAtIso: new Date().toISOString(),
          note: 'Preserved automatically when advancing / switching programme.',
        };
        nextHistory.unshift(archived);
      }
      return {
        ...prev,
        active: nextActive,
        history: nextHistory.slice(0, 30),
      };
    });

    flash(`Saved pathway: ${nextActive.programmeTitle} (${nextActive.yearOrSemester}). Previous records preserved.`);
  };

  const handleCreateCustomProgramme = () => {
    if (!ccTitle.trim()) return;
    const prog: EducationProgramme = {
      id: `custom_prog_${Date.now().toString(36)}`,
      stage: ccStage,
      category: 'Custom Institution Programme',
      title: ccTitle.trim(),
      shortCode: ccTitle.trim().slice(0, 14),
      boardsOrUniversities: [ccBoard.trim() || 'Custom University / Board'],
      termMode: ccStage === 'school' ? 'annual' : 'semester',
      yearsOrSemesters: ['Year 1 / Sem 1', 'Year 1 / Sem 2', 'Year 2 / Sem 3', 'Year 2 / Sem 4'],
      branches: ccBranch
        .split(',')
        .map((b) => b.trim())
        .filter(Boolean)
        .concat(ccBranch.trim() ? [] : ['General']),
      sampleSubjects: ccSubjects
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      supportStatus: 'custom_ready',
      verificationNote: 'Added via Educator/Learner Custom Course Engine. Verify with your official handbook.',
      isCustom: true,
    };
    setStore((prev) => ({
      ...prev,
      customProgrammes: [prog, ...prev.customProgrammes],
      customBoardsOrUniversities: ccBoard.trim()
        ? Array.from(new Set([ccBoard.trim(), ...prev.customBoardsOrUniversities]))
        : prev.customBoardsOrUniversities,
    }));
    setCcTitle('');
    setCcBoard('');
    setCcBranch('');
    setCcSubjects('');
    flash(`Added custom course "${prog.title}" to catalogue.`);
  };

  const handleAddSyllabus = () => {
    if (!newSylSubject.trim()) return;
    const active = store.active;
    const syl: UniversalSyllabusRecord = {
      id: `syl_${Date.now().toString(36)}`,
      programmeId: active?.programmeId || selectedProg.id,
      programmeTitle: active?.programmeTitle || selectedProg.title,
      boardOrUniversity: active?.boardOrUniversity || onbBoard,
      termLabel: newSylTerm.trim() || active?.yearOrSemester || 'Current Term',
      subject: newSylSubject.trim(),
      academicYear: profile.academicYear || String(new Date().getFullYear()),
      sourceLabel: newSylSource,
      units: [],
      updatedAtIso: new Date().toISOString(),
    };
    setStore((prev) => ({ ...prev, syllabi: [syl, ...prev.syllabi] }));
    setActiveSylId(syl.id);
    setNewSylSubject('');
    setNewSylTerm('');
    flash(`Created syllabus tracker for ${syl.subject}.`);
  };

  const handleAddUnit = (sylId: string) => {
    if (!newUnitTitle.trim()) return;
    setStore((prev) => ({
      ...prev,
      syllabi: prev.syllabi.map((s) =>
        s.id === sylId
          ? {
              ...s,
              updatedAtIso: new Date().toISOString(),
              units: [
                ...s.units,
                {
                  id: `u_${Date.now().toString(36)}`,
                  title: newUnitTitle.trim(),
                  topics: newUnitTopics
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean),
                  learningObjective: newUnitObj.trim() || 'Master core concepts and applied exercises.',
                  completed: false,
                },
              ],
            }
          : s
      ),
    }));
    setNewUnitTitle('');
    setNewUnitTopics('');
    setNewUnitObj('');
  };

  const toggleUnitDone = (sylId: string, unitId: string) => {
    setStore((prev) => ({
      ...prev,
      syllabi: prev.syllabi.map((s) =>
        s.id === sylId
          ? {
              ...s,
              units: s.units.map((u) => (u.id === unitId ? { ...u, completed: !u.completed } : u)),
            }
          : s
      ),
    }));
  };

  const exportSyllabiJson = () => {
    const blob = new Blob([JSON.stringify(store.syllabi, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'studysphere_syllabi.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAskAdaptiveTeacher = async () => {
    if (!teacherQ.trim()) {
      setTeacherError('Enter a concept, problem, or research question.');
      return;
    }
    setTeacherLoading(true);
    setTeacherError(null);
    try {
      const active = store.active;
      const data = await postJson<{ reply: string }>('/api/education/adaptive-teach', {
        question: teacherQ.trim(),
        stage: active?.stage || 'school',
        programme: active?.programmeTitle || 'General Studies',
        branch: active?.branch || '',
        subject: teacherSubject || active?.subjects[0] || '',
        boardOrUniversity: active?.boardOrUniversity || profile.board,
        yearOrSemester: active?.yearOrSemester || `Class ${profile.classLevel}`,
        language: active?.language || profile.preferredLanguage || 'English',
        preserveTerminology: active?.preserveTerminology ?? true,
      });
      setTeacherReply(data.reply);
    } catch (err) {
      setTeacherError(err instanceof Error ? err.message : 'Unable to reach AI Teacher.');
    } finally {
      setTeacherLoading(false);
    }
  };

  const selectedHigherEd = useMemo(
    () => HIGHER_ED_PRACTICAL_MODULES.find((m) => m.id === heSelectedId) || HIGHER_ED_PRACTICAL_MODULES[0],
    [heSelectedId]
  );

  const handleRunHigherEdLab = async () => {
    const prompt = heInput.trim() || selectedHigherEd.sampleScenarioPrompt;
    setHeLoading(true);
    setHeError(null);
    try {
      const data = await postJson<{ reply: string }>('/api/education/higher-ed-lab', {
        discipline: selectedHigherEd.discipline,
        moduleTitle: selectedHigherEd.title,
        studentInput: prompt,
        stage: store.active?.stage || 'ug',
        language: store.active?.language || profile.preferredLanguage || 'English',
      });
      setHeReply(data.reply);
      if (!store.completedHigherEdIds.includes(selectedHigherEd.id)) {
        setStore((prev) => ({
          ...prev,
          learningHoursLogged: Number((prev.learningHoursLogged + 0.5).toFixed(1)),
        }));
      }
    } catch (err) {
      setHeError(err instanceof Error ? err.message : 'Unable to run higher-ed simulation.');
    } finally {
      setHeLoading(false);
    }
  };

  const handleRunAssignment = async () => {
    if (!asgTitle.trim() && !asgBrief.trim()) {
      setAsgError('Enter a title or paste your assignment/project brief.');
      return;
    }
    setAsgLoading(true);
    setAsgError(null);
    try {
      const data = await postJson<{ guidance: string }>('/api/education/assignment-project', {
        action: asgAction,
        type: asgType,
        title: asgTitle.trim(),
        brief: asgBrief.trim(),
        courseContext: `${store.active?.programmeTitle || 'Course'} (${store.active?.yearOrSemester || ''})`,
        language: store.active?.language || profile.preferredLanguage || 'English',
      });
      const rec: AssignmentDraftRecord = {
        id: `asg_${Date.now().toString(36)}`,
        title: asgTitle.trim() || `${asgType} Plan`,
        type: asgType,
        courseContext: store.active?.programmeTitle || 'General',
        brief: asgBrief.trim(),
        aiGuidance: data.guidance,
        integrityConfirmed: true,
        createdAtIso: new Date().toISOString(),
      };
      setStore((prev) => ({ ...prev, assignments: [rec, ...prev.assignments] }));
      flash('Saved assignment mentor plan (original work required).');
    } catch (err) {
      setAsgError(err instanceof Error ? err.message : 'Unable to reach Assignment Mentor.');
    } finally {
      setAsgLoading(false);
    }
  };

  const handleRunResearch = async () => {
    if (!resTopic.trim() && !resQuestion.trim() && !resContext.trim()) {
      setResError('Enter a research topic, question, or thesis outline.');
      return;
    }
    setResLoading(true);
    setResError(null);
    try {
      const data = await postJson<{ guidance: string }>('/api/education/research-thesis', {
        action: resAction,
        topic: resTopic.trim(),
        researchQuestion: resQuestion.trim(),
        context: resContext.trim(),
        discipline: store.active?.branch || store.active?.programmeTitle || 'Interdisciplinary Research',
        language: store.active?.language || profile.preferredLanguage || 'English',
      });
      setResReply(data.guidance);
      if (!activeResearchId && resTopic.trim()) {
        const proj: ResearchProjectRecord = {
          id: `res_${Date.now().toString(36)}`,
          topic: resTopic.trim(),
          researchQuestion: resQuestion.trim(),
          methodology: resAction,
          sources: [],
          thesisChapters: [
            { title: '1. Abstract & Introduction', status: 'Planned' },
            { title: '2. Literature Review', status: 'Planned' },
            { title: '3. Research Methodology', status: 'Planned' },
            { title: '4. Results & Analysis', status: 'Planned' },
            { title: '5. Discussion & Conclusion', status: 'Planned' },
          ],
          aiNotes: data.guidance,
          updatedAtIso: new Date().toISOString(),
        };
        setStore((prev) => ({ ...prev, researchProjects: [proj, ...prev.researchProjects] }));
        setActiveResearchId(proj.id);
      } else if (activeResearchId) {
        setStore((prev) => ({
          ...prev,
          researchProjects: prev.researchProjects.map((r) =>
            r.id === activeResearchId ? { ...r, aiNotes: data.guidance, updatedAtIso: new Date().toISOString() } : r
          ),
        }));
      }
    } catch (err) {
      setResError(err instanceof Error ? err.message : 'Unable to reach Research & Thesis Studio.');
    } finally {
      setResLoading(false);
    }
  };

  const handleAddVerifiedSource = () => {
    if (!litTitle.trim()) return;
    let targetId = activeResearchId || store.researchProjects[0]?.id;
    const entry: LiteratureSourceEntry = {
      id: `lit_${Date.now().toString(36)}`,
      title: litTitle.trim(),
      authors: litAuthors.trim() || 'Unspecified',
      year: litYear.trim() || 'Verify Year',
      venueOrPublisher: 'Learner-verified source',
      keyFinding: litFinding.trim(),
      verifiedByLearner: true,
    };

    if (!targetId) {
      const proj: ResearchProjectRecord = {
        id: `res_${Date.now().toString(36)}`,
        topic: resTopic.trim() || 'My Research Project',
        researchQuestion: resQuestion.trim(),
        methodology: 'Mixed / To Define',
        sources: [entry],
        thesisChapters: [
          { title: '1. Abstract & Introduction', status: 'Planned' },
          { title: '2. Literature Review', status: 'Drafting' },
          { title: '3. Research Methodology', status: 'Planned' },
          { title: '4. Results & Analysis', status: 'Planned' },
          { title: '5. Discussion & Conclusion', status: 'Planned' },
        ],
        aiNotes: '',
        updatedAtIso: new Date().toISOString(),
      };
      setStore((prev) => ({ ...prev, researchProjects: [proj, ...prev.researchProjects] }));
      setActiveResearchId(proj.id);
    } else {
      setStore((prev) => ({
        ...prev,
        researchProjects: prev.researchProjects.map((r) =>
          r.id === targetId ? { ...r, sources: [entry, ...r.sources], updatedAtIso: new Date().toISOString() } : r
        ),
      }));
    }
    setLitTitle('');
    setLitAuthors('');
    setLitYear('');
    setLitFinding('');
    flash('Added learner-verified reference to literature matrix.');
  };

  const totalUnits = store.syllabi.reduce((acc, s) => acc + s.units.length, 0);
  const doneUnits = store.syllabi.reduce((acc, s) => acc + s.units.filter((u) => u.completed).length, 0);
  const activeSyl = store.syllabi.find((s) => s.id === activeSylId) || store.syllabi[0] || null;
  const activeResearch = store.researchProjects.find((r) => r.id === activeResearchId) || store.researchProjects[0] || null;

  const filteredStudios = useMemo(() => {
    if (studioFilterStage === 'all') return UNIVERSAL_STUDIOS;
    return UNIVERSAL_STUDIOS.filter((s) => s.recommendedStages.includes(studioFilterStage));
  }, [studioFilterStage]);

  const filteredHigherEd = useMemo(() => {
    if (heDisciplineFilter === 'All') return HIGHER_ED_PRACTICAL_MODULES;
    return HIGHER_ED_PRACTICAL_MODULES.filter((m) => m.discipline === heDisciplineFilter);
  }, [heDisciplineFilter]);

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        meta={`${activeStageMeta.shortTitle} · ${store.active?.programmeTitle || 'Universal Ecosystem'} · ${store.active?.language || 'English'}`}
        title="Universal Education & All-Degrees Hub"
        description="One scalable learning ecosystem from early childhood & school boards through diplomas, undergraduate & postgraduate degrees, doctoral research, professional qualifications, and separate competitive exam preparation."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('labverse')}
              className="min-h-[38px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Microscope className="w-3.5 h-3.5 text-indigo-500" /> Open LABVERSE
            </button>
          </div>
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

      {/* Personal Programme Summary Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricTile
          label="Active Programme"
          value={store.active?.yearOrSemester || 'Setup'}
          helper={store.active?.programmeTitle || 'Configure pathway'}
          icon={GraduationCap}
          onClick={() => setActiveTab('pathway')}
        />
        <MetricTile
          label="Syllabus Modules"
          value={`${doneUnits}/${totalUnits}`}
          helper={`${store.syllabi.length} tracked subject(s)`}
          icon={BookOpen}
          onClick={() => setActiveTab('syllabus')}
        />
        <MetricTile
          label="Higher-Ed Labs"
          value={`${store.completedHigherEdIds.length}/${HIGHER_ED_PRACTICAL_MODULES.length}`}
          helper={`${store.learningHoursLogged}h session estimate`}
          icon={FlaskConical}
          onClick={() => setActiveTab('practicals')}
        />
        <MetricTile
          label="History Preserved"
          value={store.history.length}
          helper={store.active?.separateCompetitiveExamTitle ? `Exam: ${store.active.separateCompetitiveExamTitle.slice(0, 18)}` : 'Zero data loss on upgrade'}
          icon={History}
          onClick={() => setActiveTab('pathway')}
        />
      </div>

      <WorkspaceTabs<EduTab>
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel="Universal Education workspace"
        tabs={[
          { id: 'pathway', label: 'Pathway & Onboarding', icon: Compass },
          { id: 'syllabus', label: 'Syllabus & Courses', icon: BookOpen, count: store.syllabi.length || undefined },
          { id: 'studios', label: 'AI Teacher & 20 Studios', icon: Sparkles },
          { id: 'practicals', label: 'Higher-Ed Practicals', icon: FlaskConical },
          { id: 'research', label: 'Projects & Thesis', icon: ClipboardList },
        ]}
      />

      {/* ==================== TAB 1: PATHWAY & ONBOARDING ==================== */}
      {activeTab === 'pathway' && (
        <div className="space-y-6">
          {/* Quick Global Course Search */}
          <SurfaceCard padded="sm" className="space-y-3">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-indigo-500 shrink-0" />
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Search any degree, branch, exam, or level (e.g. MBBS, B.Tech, CA, Ph.D., LLB, MBA, NEET, ITI)..."
                className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
            {filteredCatalog.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                {filteredCatalog.slice(0, 9).map((p) => {
                  const badge = SUPPORT_BADGES[p.supportStatus];
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setOnbStage(p.stage);
                        setOnbProgId(p.id);
                        setOnbBoard(p.boardsOrUniversities[0] || '');
                        setOnbYear(p.yearsOrSemesters[0] || '');
                        setOnbBranch(p.branches[0] || '');
                        setOnbSubjectsText(p.sampleSubjects.join(', '));
                        setCatalogSearch('');
                        flash(`Loaded "${p.title}" into the selector below.`);
                      }}
                      className="text-left p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 transition cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-slate-500 dark:text-slate-400">{p.category}</span>
                        <span className={`font-semibold ${badge.cls}`}>{badge.label}</span>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">{p.title}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </SurfaceCard>

          {/* Smart 7 Education Categories (Progressive, never dumps 100s of degrees) */}
          <section className="space-y-3">
            <SectionHeading
              title="1. Choose Your Education Level"
              subtitle="Only relevant boards, universities, degrees, years, and subjects appear below. Competitive exam prep stays separate from degrees."
            />
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-2.5">
              {EDUCATION_STAGES.map((st) => {
                const selected = onbStage === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setOnbStage(st.id)}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer space-y-1 ${
                      selected
                        ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/40'
                        : 'border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/50 hover:border-indigo-300'
                    }`}
                  >
                    <p className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                      {st.shortTitle}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                      {st.aiPersona}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Progressive 9-Step Selector */}
          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                  Smart Education Onboarding & Pathway Selector
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Switching your course or academic year archives your current stage safely — notes, XP & history are preserved.
                </p>
              </div>
              <span className={`text-xs font-semibold ${SUPPORT_BADGES[selectedProg.supportStatus].cls}`}>
                {SUPPORT_BADGES[selectedProg.supportStatus].label}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs sm:text-sm">
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">1. Country</span>
                <select
                  value={onbCountry}
                  onChange={(e) => {
                    const nextC = e.target.value;
                    setOnbCountry(nextC);
                    const sys = COUNTRIES_AND_SYSTEMS.find((c) => c.country === nextC)?.systems[0];
                    if (sys) setOnbSystem(sys);
                  }}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {COUNTRIES_AND_SYSTEMS.map((c) => (
                    <option key={c.country} value={c.country}>{c.country}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">2. Education System</span>
                <select
                  value={onbSystem}
                  onChange={(e) => setOnbSystem(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {countrySystems.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">3. Course / Degree / Track</span>
                <select
                  value={selectedProg.id}
                  onChange={(e) => {
                    const p = stageProgrammes.find((x) => x.id === e.target.value);
                    if (!p) return;
                    setOnbProgId(p.id);
                    setOnbBoard(p.boardsOrUniversities[0] || '');
                    setOnbYear(p.yearsOrSemesters[0] || '');
                    setOnbBranch(p.branches[0] || '');
                    setOnbSubjectsText(p.sampleSubjects.join(', '));
                  }}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {stageProgrammes.map((p) => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">4. Board / University / Institute</span>
                <input
                  list="ue-boards-list"
                  value={onbBoard}
                  onChange={(e) => setOnbBoard(e.target.value)}
                  placeholder="Type or select board / university"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
                <datalist id="ue-boards-list">
                  {[...selectedProg.boardsOrUniversities, ...store.customBoardsOrUniversities].map((b) => (
                    <option key={b} value={b} />
                  ))}
                </datalist>
              </label>

              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">5. Academic Year / Semester ({selectedProg.termMode})</span>
                <select
                  value={onbYear}
                  onChange={(e) => setOnbYear(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {selectedProg.yearsOrSemesters.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">6. Branch / Stream / Specialisation</span>
                <input
                  list="ue-branch-list"
                  value={onbBranch}
                  onChange={(e) => setOnbBranch(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
                <datalist id="ue-branch-list">
                  {selectedProg.branches.map((b) => (
                    <option key={b} value={b} />
                  ))}
                </datalist>
              </label>

              <label className="space-y-1 block md:col-span-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">7. Subjects / Papers (comma separated)</span>
                <input
                  type="text"
                  value={onbSubjectsText}
                  onChange={(e) => setOnbSubjectsText(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">8. Preferred Explanation Language</span>
                <select
                  value={onbLang}
                  onChange={(e) => setOnbLang(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {MULTILINGUAL_OPTIONS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800">
              <div className="space-y-2">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onbPreserveTerms}
                    onChange={(e) => setOnbPreserveTerms(e.target.checked)}
                  />
                  <Languages className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Keep official subject terminology unchanged while translating explanations</span>
                </label>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Optional Separate Competitive Exam Track:</span>
                  <select
                    value={onbCompExamId}
                    onChange={(e) => setOnbCompExamId(e.target.value)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="">None (Degree / Course only)</option>
                    {competitiveExamProgrammes.map((c) => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                type="button"
                onClick={saveEducationProfile}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold cursor-pointer shrink-0"
              >
                Save Active Pathway
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              <strong>Transparency Note:</strong> {selectedProg.verificationNote}
            </p>
          </SurfaceCard>

          {/* Education Continuity Timeline */}
          <section className="space-y-3">
            <SectionHeading
              title="Education Continuity Timeline"
              subtitle="Progress smoothly across stages (e.g., Class 10 → Class 12 → B.Tech → M.Tech → Ph.D.) with all prior records preserved."
            />
            {store.history.length === 0 ? (
              <EmptyState
                title="Your current programme is your first saved milestone"
                description="Whenever you advance to the next class, entrance exam, or degree above, your completed stage is archived here automatically."
                icon={History}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {store.history.map((h) => (
                  <SurfaceCard key={h.id} padded="sm" className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{getStageMeta(h.stage).shortTitle}</span>
                      <span>{new Date(h.archivedAtIso || h.startedAtIso).toLocaleDateString()}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{h.programmeTitle}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {h.yearOrSemester} · {h.branch} · {h.boardOrUniversity}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Subjects: {h.subjects.slice(0, 4).join(', ')}
                    </p>
                  </SurfaceCard>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== TAB 2: SYLLABUS & COURSE ENGINE ==================== */}
      {activeTab === 'syllabus' && (
        <div className="space-y-6">
          <SurfaceCard padded="sm" className="border-indigo-300/40 dark:border-indigo-700/40 bg-indigo-50/60 dark:bg-indigo-950/20 text-xs sm:text-sm text-indigo-900 dark:text-indigo-100">
            <strong>Accuracy Policy:</strong> Study Sphere never claims an entire university or board syllabus is verified unless you import or confirm your official regulation/edition below.
          </SurfaceCard>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Syllabus Creator & List */}
            <div className="lg:col-span-5 space-y-4">
              <SurfaceCard padded="sm" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Add Subject / Course Syllabus</h3>
                  {store.syllabi.length > 0 && (
                    <button
                      type="button"
                      onClick={exportSyllabiJson}
                      className="text-xs font-medium text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Export JSON
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={newSylSubject}
                  onChange={(e) => setNewSylSubject(e.target.value)}
                  placeholder="Subject / Paper name (e.g., Data Structures, Anatomy)"
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newSylTerm}
                    onChange={(e) => setNewSylTerm(e.target.value)}
                    placeholder="Sem / Year"
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                  />
                  <select
                    value={newSylSource}
                    onChange={(e) => setNewSylSource(e.target.value as UniversalSyllabusRecord['sourceLabel'])}
                    className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="Starter Framework (Verify Edition)">Starter (Verify)</option>
                    <option value="Official Curriculum Verified by Learner">Official Verified</option>
                    <option value="Custom Educator Syllabus">Custom Educator</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleAddSyllabus}
                  className="w-full min-h-[38px] px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Create Subject Syllabus
                </button>
              </SurfaceCard>

              <div className="space-y-2.5">
                {store.syllabi.map((s) => {
                  const done = s.units.filter((u) => u.completed).length;
                  return (
                    <SurfaceCard
                      key={s.id}
                      padded="sm"
                      interactive
                      onClick={() => setActiveSylId(s.id)}
                      className={activeSyl?.id === s.id ? 'ring-2 ring-indigo-500/60 space-y-1' : 'space-y-1'}
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>{s.termLabel}</span>
                        <span className="tabular-nums">{done}/{s.units.length} units</span>
                      </div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{s.subject}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{s.sourceLabel}</p>
                    </SurfaceCard>
                  );
                })}
              </div>
            </div>

            {/* Active Syllabus Units Editor */}
            <div className="lg:col-span-7 space-y-4">
              {!activeSyl ? (
                <EmptyState
                  title="No custom syllabus added yet"
                  description="Add any school, diploma, university semester, or professional qualification subject on the left to organize units, topics, learning objectives, and completion."
                  icon={BookOpen}
                />
              ) : (
                <SurfaceCard className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                        {activeSyl.subject}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {activeSyl.programmeTitle} · {activeSyl.boardOrUniversity} · {activeSyl.termLabel} · {activeSyl.sourceLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Delete syllabus"
                      onClick={() => {
                        setStore((prev) => ({
                          ...prev,
                          syllabi: prev.syllabi.filter((x) => x.id !== activeSyl.id),
                        }));
                        setActiveSylId('');
                      }}
                      className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    {activeSyl.units.map((u) => (
                      <div key={u.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={u.completed}
                          onChange={() => toggleUnitDone(activeSyl.id, u.id)}
                          className="mt-1 cursor-pointer"
                        />
                        <div className="min-w-0 flex-1 space-y-0.5 text-xs">
                          <p className={`font-semibold text-sm ${u.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                            {u.title}
                          </p>
                          <p className="text-slate-600 dark:text-slate-300">Objective: {u.learningObjective}</p>
                          {u.topics.length > 0 && (
                            <p className="text-slate-500 dark:text-slate-400">Topics: {u.topics.join(' · ')}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 space-y-2.5">
                    <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-200">Add Unit / Module</h4>
                    <input
                      type="text"
                      value={newUnitTitle}
                      onChange={(e) => setNewUnitTitle(e.target.value)}
                      placeholder="Unit title (e.g., Unit 1: Trees & Graphs)"
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={newUnitTopics}
                      onChange={(e) => setNewUnitTopics(e.target.value)}
                      placeholder="Topics (comma separated)"
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={newUnitObj}
                      onChange={(e) => setNewUnitObj(e.target.value)}
                      placeholder="Learning objective"
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddUnit(activeSyl.id)}
                      className="min-h-[36px] px-4 py-1.5 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Add Unit
                    </button>
                  </div>
                </SurfaceCard>
              )}

              {/* Universal Custom Course Creation Engine */}
              <SurfaceCard className="space-y-3">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-500" />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Expandable Course Engine (Add Custom Degree / Branch / University)
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <select
                    value={ccStage}
                    onChange={(e) => setCcStage(e.target.value as EducationStageId)}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  >
                    {EDUCATION_STAGES.map((s) => (
                      <option key={s.id} value={s.id}>{s.title}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={ccTitle}
                    onChange={(e) => setCcTitle(e.target.value)}
                    placeholder="Degree / Course title (e.g., B.Sc. Forensic Science)"
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={ccBoard}
                    onChange={(e) => setCcBoard(e.target.value)}
                    placeholder="Board / University / Institute"
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={ccBranch}
                    onChange={(e) => setCcBranch(e.target.value)}
                    placeholder="Branches / Specialisations (comma separated)"
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={ccSubjects}
                    onChange={(e) => setCcSubjects(e.target.value)}
                    placeholder="Starter subjects (comma separated)"
                    className="sm:col-span-2 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleCreateCustomProgramme}
                  className="min-h-[38px] px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
                >
                  Add to Universal Catalogue ({store.customProgrammes.length} custom added)
                </button>
              </SurfaceCard>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: ADAPTIVE AI TEACHER & 20 STUDIOS ==================== */}
      {activeTab === 'studios' && (
        <div className="space-y-6">
          <SurfaceCard className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                  Adaptive AI Teacher — {activeStageMeta.aiPersona}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {activeStageMeta.teachingStyle} Active language: <strong>{store.active?.language || 'English'}</strong>
                  {store.active?.preserveTerminology ? ' (official academic terms preserved)' : ''}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tutor')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1 cursor-pointer hover:underline"
              >
                Full Chat Tutor <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="text"
                value={teacherSubject}
                onChange={(e) => setTeacherSubject(e.target.value)}
                placeholder="Subject (optional)"
                className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={teacherQ}
                onChange={(e) => setTeacherQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAskAdaptiveTeacher();
                }}
                placeholder="Ask any topic tailored to your education level..."
                className="sm:col-span-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleAskAdaptiveTeacher}
                disabled={teacherLoading}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {teacherLoading ? 'Teaching...' : 'Explain'}
              </button>
            </div>
            {teacherError && <p className="text-xs text-rose-600 dark:text-rose-400">{teacherError}</p>}
            {teacherReply && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                {teacherReply}
              </div>
            )}
          </SurfaceCard>

          <section className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <SectionHeading
                title="20 Universal Learning Studios"
                subtitle="Every studio launches an active Study Sphere environment and adapts guidance to your level."
              />
              <select
                value={studioFilterStage}
                onChange={(e) => setStudioFilterStage(e.target.value as EducationStageId | 'all')}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-200"
              >
                <option value="all">All Levels (20 Studios)</option>
                {EDUCATION_STAGES.map((s) => (
                  <option key={s.id} value={s.id}>{s.title}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {filteredStudios.map((st) => {
                const adaptText =
                  st.levelAdaptation?.[store.active?.stage || 'ug'] || st.description;
                return (
                  <SurfaceCard
                    key={st.id}
                    padded="sm"
                    interactive
                    onClick={() => {
                      if (st.targetSection === 'education') {
                        setActiveTab(st.id === 'u_project' ? 'research' : 'practicals');
                      } else {
                        onNavigate(st.targetSection);
                      }
                    }}
                    className="space-y-1.5"
                  >
                    <div className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 tabular-nums">
                      Studio {st.number}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                      {st.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {adaptText}
                    </p>
                  </SurfaceCard>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 4: HIGHER-ED PRACTICALS ==================== */}
      {activeTab === 'practicals' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={heDisciplineFilter}
              onChange={(e) => setHeDisciplineFilter(e.target.value)}
              className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
            >
              <option value="All">All Disciplines ({HIGHER_ED_PRACTICAL_MODULES.length})</option>
              <option value="Engineering">Engineering</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Medical & Healthcare">Medical & Healthcare</option>
              <option value="Business & Finance">Business & Finance</option>
              <option value="Law">Law</option>
              <option value="Advanced Science">Advanced Science</option>
            </select>
            <button
              type="button"
              onClick={() => onNavigate('labverse')}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Microscope className="w-4 h-4 text-indigo-500" /> Open 3D School & Core Science Labs (LABVERSE)
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-2.5">
              {filteredHigherEd.map((m) => {
                const done = store.completedHigherEdIds.includes(m.id);
                return (
                  <SurfaceCard
                    key={m.id}
                    padded="sm"
                    interactive
                    onClick={() => {
                      setHeSelectedId(m.id);
                      setHeInput(m.sampleScenarioPrompt);
                      setHeReply(null);
                      setHeError(null);
                    }}
                    className={heSelectedId === m.id ? 'ring-2 ring-indigo-500/60 space-y-1' : 'space-y-1'}
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{m.discipline}</span>
                      <span>{done ? 'Completed' : m.levelTag}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{m.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{m.summary}</p>
                  </SurfaceCard>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <SurfaceCard className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                      {selectedHigherEd.discipline} · {selectedHigherEd.levelTag}
                    </p>
                    <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                      {selectedHigherEd.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setStore((prev) => ({
                        ...prev,
                        completedHigherEdIds: prev.completedHigherEdIds.includes(selectedHigherEd.id)
                          ? prev.completedHigherEdIds.filter((x) => x !== selectedHigherEd.id)
                          : [...prev.completedHigherEdIds, selectedHigherEd.id],
                      }))
                    }
                    className="min-h-[34px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer text-slate-700 dark:text-slate-200"
                  >
                    {store.completedHigherEdIds.includes(selectedHigherEd.id) ? 'Completed' : 'Mark Completed'}
                  </button>
                </div>

                <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{selectedHigherEd.simulationDisclaimer}</span>
                </div>

                <textarea
                  rows={4}
                  value={heInput}
                  onChange={(e) => setHeInput(e.target.value)}
                  placeholder={selectedHigherEd.sampleScenarioPrompt}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleRunHigherEdLab}
                    disabled={heLoading}
                    className="min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    {heLoading ? 'Running Simulation...' : 'Run Interactive Scenario'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeInput(selectedHigherEd.sampleScenarioPrompt)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    Load Sample Case
                  </button>
                </div>

                {heError && <p className="text-xs text-rose-600 dark:text-rose-400">{heError}</p>}
                {heReply && (
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                    {heReply}
                  </div>
                )}
              </SurfaceCard>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 5: ASSIGNMENTS, PROJECTS & RESEARCH/THESIS ==================== */}
      {activeTab === 'research' && (
        <div className="space-y-5">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <button
              type="button"
              onClick={() => setWorkMode('assignment')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer inline-flex items-center gap-1.5 ${
                workMode === 'assignment'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" /> Assignment & Project Studio
            </button>
            <button
              type="button"
              onClick={() => setWorkMode('research')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer inline-flex items-center gap-1.5 ${
                workMode === 'research'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" /> Research & Thesis Studio
            </button>
          </div>

          {workMode === 'assignment' ? (
            <div className="space-y-5">
              <SurfaceCard className="space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  <strong>Academic Integrity Policy:</strong> This mentor helps break down requirements, plan milestones, analyze datasets, and review your drafts. Write and cite your own original submission.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm">
                  <input
                    type="text"
                    value={asgTitle}
                    onChange={(e) => setAsgTitle(e.target.value)}
                    placeholder="Assignment / Project title"
                    className="sm:col-span-2 min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <select
                    value={asgType}
                    onChange={(e) => setAsgType(e.target.value as AssignmentDraftRecord['type'])}
                    className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  >
                    <option>Assignment</option>
                    <option>Project</option>
                    <option>Presentation</option>
                    <option>Case Study</option>
                    <option>Lab Report</option>
                  </select>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'plan', label: 'Break Down & Plan' },
                      { id: 'feedback', label: 'Draft Feedback' },
                      { id: 'dataset', label: 'Data Analysis Guide' },
                      { id: 'diagram', label: 'Diagram & Slide Outline' },
                    ] as const
                  ).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setAsgAction(a.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                        asgAction === a.id
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={4}
                  value={asgBrief}
                  onChange={(e) => setAsgBrief(e.target.value)}
                  placeholder="Paste assignment rubric, project problem statement, or draft section for constructive feedback..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleRunAssignment}
                  disabled={asgLoading}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  {asgLoading ? 'Generating Guidance...' : 'Generate Mentor Plan'}
                </button>
                {asgError && <p className="text-xs text-rose-600 dark:text-rose-400">{asgError}</p>}
              </SurfaceCard>

              <div className="space-y-3">
                {store.assignments.map((item) => (
                  <SurfaceCard key={item.id} padded="sm" className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{item.type} · {item.courseContext}</span>
                      <span>{new Date(item.createdAtIso).toLocaleDateString()}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</h4>
                    <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
                      {item.aiGuidance}
                    </div>
                  </SurfaceCard>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <SurfaceCard className="space-y-3">
                <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 text-xs text-amber-900 dark:text-amber-200">
                  <strong>Strict Anti-Fabrication Policy:</strong> This Research & Thesis Studio NEVER invents papers, authors, DOIs, datasets, or citations. Log only verified sources you actually read in the Literature Matrix below.
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                  <input
                    type="text"
                    value={resTopic}
                    onChange={(e) => setResTopic(e.target.value)}
                    placeholder="Research topic"
                    className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={resQuestion}
                    onChange={(e) => setResQuestion(e.target.value)}
                    placeholder="Working research question (optional)"
                    className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'question', label: 'Research Questions' },
                      { id: 'methodology', label: 'Methodology Design' },
                      { id: 'stats', label: 'Statistical Tests' },
                      { id: 'literature', label: 'Literature Matrix Guide' },
                      { id: 'thesis', label: 'Thesis Blueprint' },
                    ] as const
                  ).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setResAction(a.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                        resAction === a.id
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={resContext}
                  onChange={(e) => setResContext(e.target.value)}
                  placeholder="Optional: describe your variables, sample type, or paste notes from verified papers you have read..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleRunResearch}
                  disabled={resLoading}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  {resLoading ? 'Analyzing...' : 'Get Research Guidance'}
                </button>
                {resError && <p className="text-xs text-rose-600 dark:text-rose-400">{resError}</p>}
                {resReply && (
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                    {resReply}
                  </div>
                )}
              </SurfaceCard>

              {/* Learner-Verified Literature Matrix */}
              <SurfaceCard className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Verified Literature Matrix (Manual Citation Log)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                  <input
                    type="text"
                    value={litTitle}
                    onChange={(e) => setLitTitle(e.target.value)}
                    placeholder="Paper / Book title"
                    className="sm:col-span-2 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={litAuthors}
                    onChange={(e) => setLitAuthors(e.target.value)}
                    placeholder="Authors"
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={litYear}
                    onChange={(e) => setLitYear(e.target.value)}
                    placeholder="Year"
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={litFinding}
                    onChange={(e) => setLitFinding(e.target.value)}
                    placeholder="Key finding / gap observed by you"
                    className="sm:col-span-3 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddVerifiedSource}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white font-semibold cursor-pointer"
                  >
                    Log Source
                  </button>
                </div>

                {activeResearch && activeResearch.sources.length > 0 && (
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-100 dark:bg-slate-800/70">
                        <tr>
                          <th className="px-3 py-2 font-semibold">Title</th>
                          <th className="px-3 py-2 font-semibold">Authors</th>
                          <th className="px-3 py-2 font-semibold">Year</th>
                          <th className="px-3 py-2 font-semibold">Key Finding</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                        {activeResearch.sources.map((src) => (
                          <tr key={src.id}>
                            <td className="px-3 py-2 font-medium text-slate-900 dark:text-white">{src.title}</td>
                            <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{src.authors}</td>
                            <td className="px-3 py-2 tabular-nums">{src.year}</td>
                            <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{src.keyFinding || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </SurfaceCard>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
