export type LabDomainId = 'physics' | 'chemistry' | 'biology' | 'math' | 'computer';

export type SimulatorId =
  | 'ohms_law'
  | 'circuits_series_parallel'
  | 'optics_lens_mirror'
  | 'refraction_snell'
  | 'pendulum_gravity'
  | 'wave_sound'
  | 'magnet_field'
  | 'vernier_calipers'
  | 'screw_gauge'
  | 'ph_indicators'
  | 'chem_mixing'
  | 'chem_separation'
  | 'chem_reactivity'
  | 'equation_balancer'
  | 'periodic_table'
  | 'human_body'
  | 'cell_explorer'
  | 'microscope_lab'
  | 'photosynthesis'
  | 'genetics_punnett'
  | 'ecosystem_web'
  | 'geometry_3d'
  | 'graph_plotter'
  | 'trig_unit_circle'
  | 'probability_sim'
  | 'coord_geometry'
  | 'logic_gates'
  | 'binary_lab'
  | 'sorting_algo'
  | 'hardware_explorer'
  | 'code_network_cyber';

export type ActivityCategory =
  | 'Textbook Activity'
  | 'Practical Experiment'
  | 'Classroom Demonstration'
  | 'Observation Activity'
  | 'Model / Diagram'
  | 'Math Activity'
  | 'Investigation / Project'
  | 'Computing Lab';

export interface LabMaterialItem {
  name: string;
  purpose: string;
}

export interface LabProcedureStep {
  step: string;
  explanation: string;
}

export interface LabActivity {
  id: string;
  title: string;
  lab: LabDomainId;
  simulatorId: SimulatorId;
  mode: 'interactive_simulation' | 'guided_demonstration';
  sourceType: 'textbook_aligned' | 'advanced_enrichment' | 'ai_generated' | 'uploaded_textbook';
  boards: string[];
  classes: string[];
  chapter: string;
  topic: string;
  textbookRef: string;
  activityType: ActivityCategory;
  purpose: string;
  learningObjective: string;
  scientificConcept: string;
  materials: LabMaterialItem[];
  procedure: LabProcedureStep[];
  expectedObservations: string[];
  observationColumns: string[];
  sampleRows?: string[][];
  formula: string;
  result: string;
  conclusion: string;
  realLifeApplications: string[];
  examPoints: string[];
  safetyNotes: string[];
  vivaQuestions: Array<{ q: string; a: string }>;
  faqs: Array<{ q: string; a: string }>;
  explanationLevels: {
    beginner: string;
    standard: string;
    advanced: string;
  };
  originalExcerpt?: string;
  missingInfoNote?: string;
  isAiGenerated?: boolean;
}

export interface LabEquipmentItem {
  id: string;
  name: string;
  lab: LabDomainId | 'shared';
  use: string;
  measurement: string;
  safetyTip: string;
}

export interface LabObservationRow {
  cells: string[];
}

export interface LabNotebookEntry {
  id: string;
  activityId: string;
  activityTitle: string;
  lab: LabDomainId;
  subject: string;
  chapter: string;
  dateIso: string;
  studentNotes: string;
  studentResult: string;
  studentConclusion: string;
  observationColumns: string[];
  observationRows: string[][];
  diagramDataUrl?: string;
  photoDataUrl?: string;
  completed: boolean;
  needsRevision: boolean;
}

export interface PracticalExamAttempt {
  id: string;
  dateIso: string;
  lab: LabDomainId | 'mixed';
  score: number;
  total: number;
  durationSec: number;
  feedbackSummary: string;
}

export interface LabverseStoredState {
  version: 1;
  completedActivityIds: string[];
  revisionActivityIds: string[];
  customActivities: LabActivity[];
  notebookEntries: LabNotebookEntry[];
  examHistory: PracticalExamAttempt[];
  preferred3D: boolean;
  explanationLevel: 'beginner' | 'standard' | 'advanced';
}

export interface LabMcqQuestion {
  q: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface LabAssessmentBundle {
  conceptual: LabMcqQuestion[];
  observation: LabMcqQuestion[];
  application: LabMcqQuestion[];
  viva: Array<{ q: string; a: string }>;
}
