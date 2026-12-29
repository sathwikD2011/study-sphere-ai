import type { NavSectionId } from './studySphere';

export type EducationStageId =
  | 'school'
  | 'diploma'
  | 'ug'
  | 'pg'
  | 'doctoral'
  | 'professional'
  | 'competitive';

export type AcademicTermMode = 'annual' | 'semester' | 'trimester' | 'modular';

export type SupportStatus = 'core_ready' | 'partial_support' | 'custom_ready';

export interface EducationStageMeta {
  id: EducationStageId;
  title: string;
  shortTitle: string;
  summary: string;
  aiPersona: string;
  teachingStyle: string;
  defaultTermMode: AcademicTermMode;
  accentClass: string;
}

export interface EducationProgramme {
  id: string;
  stage: EducationStageId;
  category: string;
  title: string;
  shortCode: string;
  boardsOrUniversities: string[];
  termMode: AcademicTermMode;
  yearsOrSemesters: string[];
  branches: string[];
  sampleSubjects: string[];
  supportStatus: SupportStatus;
  verificationNote: string;
  isCompetitiveExam?: boolean;
  isCustom?: boolean;
}

export interface EducationContinuityRecord {
  id: string;
  stage: EducationStageId;
  country: string;
  system: string;
  boardOrUniversity: string;
  programmeId: string;
  programmeTitle: string;
  yearOrSemester: string;
  branch: string;
  subjects: string[];
  language: string;
  startedAtIso: string;
  archivedAtIso?: string;
  note?: string;
}

export interface ActiveEducationProfile {
  country: string;
  system: string;
  stage: EducationStageId;
  boardOrUniversity: string;
  programmeId: string;
  programmeTitle: string;
  yearOrSemester: string;
  branch: string;
  subjects: string[];
  language: string;
  preserveTerminology: boolean;
  separateCompetitiveExamId?: string;
  separateCompetitiveExamTitle?: string;
  updatedAtIso: string;
}

export interface SyllabusUnitItem {
  id: string;
  title: string;
  topics: string[];
  learningObjective: string;
  practicalLink?: string;
  referenceNote?: string;
  completed: boolean;
}

export interface UniversalSyllabusRecord {
  id: string;
  programmeId: string;
  programmeTitle: string;
  boardOrUniversity: string;
  termLabel: string;
  subject: string;
  academicYear: string;
  sourceLabel: 'Official Curriculum Verified by Learner' | 'Starter Framework (Verify Edition)' | 'Custom Educator Syllabus';
  units: SyllabusUnitItem[];
  updatedAtIso: string;
}

export interface UniversalStudioDefinition {
  id: string;
  number: number;
  title: string;
  description: string;
  targetSection: NavSectionId;
  recommendedStages: EducationStageId[];
  levelAdaptation?: Partial<Record<EducationStageId, string>>;
}

export interface HigherEdPracticalModule {
  id: string;
  discipline: 'Engineering' | 'Computer Science' | 'Medical & Healthcare' | 'Business & Finance' | 'Law' | 'Advanced Science';
  title: string;
  levelTag: string;
  summary: string;
  sampleScenarioPrompt: string;
  simulationDisclaimer: string;
  linkedLabSection?: NavSectionId;
}

export interface AssignmentDraftRecord {
  id: string;
  title: string;
  type: 'Assignment' | 'Project' | 'Presentation' | 'Case Study' | 'Lab Report';
  courseContext: string;
  brief: string;
  aiGuidance: string;
  integrityConfirmed: boolean;
  createdAtIso: string;
}

export interface LiteratureSourceEntry {
  id: string;
  title: string;
  authors: string;
  year: string;
  venueOrPublisher: string;
  keyFinding: string;
  verifiedByLearner: boolean;
}

export interface ResearchProjectRecord {
  id: string;
  topic: string;
  researchQuestion: string;
  methodology: string;
  sources: LiteratureSourceEntry[];
  thesisChapters: Array<{ title: string; status: 'Planned' | 'Drafting' | 'Reviewed' }>;
  aiNotes: string;
  updatedAtIso: string;
}

export interface UniversalEducationStoredState {
  version: 1;
  active: ActiveEducationProfile | null;
  history: EducationContinuityRecord[];
  customProgrammes: EducationProgramme[];
  customBoardsOrUniversities: string[];
  syllabi: UniversalSyllabusRecord[];
  assignments: AssignmentDraftRecord[];
  researchProjects: ResearchProjectRecord[];
  completedHigherEdIds: string[];
  learningHoursLogged: number;
}
