import type {
  AchievementClaim,
  ClassLevel,
  CompetitiveMode,
  EducationBoard,
  ExamRecord,
  PublicProfile,
  School,
  SchoolAnnouncement,
  SchoolMember,
  SchoolSubmission,
  StudentProgressSummary,
  StudyNote,
  StudyPlanItem,
  SubjectSyllabus,
  UserProfile,
} from '../types/studySphere';
import {
  STATE_AND_NCERT_SYLLABI,
  getBoardSpecificSubjects,
  getStateBoardFallbackAttribution,
} from './stateSyllabi';
import {
  ACADEMIC_YEAR_OPTIONS,
  buildUpdatedCurriculumSyllabus,
  getCurrentAcademicYear,
  getPreviousAcademicYear,
} from './languageAndBoardSyllabi';
import { getVerifiedSubjectMetadata } from './boardRegistry';

export { ACADEMIC_YEAR_OPTIONS, getCurrentAcademicYear, getPreviousAcademicYear };

export const XP_REWARD_TABLE = [
  { activity: 'Complete daily examination', xp: 10, key: 'daily_exam' },
  { activity: 'Score 80% or above', xp: 20, key: 'score_80' },
  { activity: 'Score 90% or above', xp: 30, key: 'score_90' },
  { activity: 'Improve previous performance', xp: 15, key: 'improvement' },
  { activity: 'Complete revision task', xp: 10, key: 'revision' },
  { activity: 'Complete a chapter', xp: 30, key: 'chapter_complete' },
] as const;

export interface EducationBoardOption {
  id: EducationBoard;
  label: string;
  group: 'Andhra Pradesh & Telangana' | 'National & International' | 'Indian State Boards';
}

export const EDUCATION_BOARDS: EducationBoardOption[] = [
  // Andhra Pradesh & Telangana
  { id: 'AP SSC', label: 'AP SSC (BSEAP — Andhra Pradesh Class 6–10)', group: 'Andhra Pradesh & Telangana' },
  { id: 'AP Inter (BIEAP)', label: 'AP Inter (BIEAP — Andhra Pradesh Class 11–12)', group: 'Andhra Pradesh & Telangana' },
  { id: 'TS SSC', label: 'TS SSC (BSE Telangana — Class 6–10)', group: 'Andhra Pradesh & Telangana' },
  { id: 'TS Inter (TSBIE)', label: 'TS Inter (TSBIE — Telangana Class 11–12)', group: 'Andhra Pradesh & Telangana' },

  // National & International
  { id: 'CBSE', label: 'CBSE (Central Board of Secondary Education)', group: 'National & International' },
  { id: 'ICSE', label: 'ICSE (CISCE — Class 6–10)', group: 'National & International' },
  { id: 'ISC', label: 'ISC (CISCE — Class 11–12)', group: 'National & International' },
  { id: 'NIOS', label: 'NIOS (National Institute of Open Schooling)', group: 'National & International' },
  { id: 'IB', label: 'IB (International Baccalaureate)', group: 'National & International' },
  { id: 'Cambridge', label: 'Cambridge (IGCSE / A-Level)', group: 'National & International' },

  // All Other Indian State Boards
  { id: 'Maharashtra (MSBSHSE)', label: 'Maharashtra (MSBSHSE — SSC / HSC)', group: 'Indian State Boards' },
  { id: 'Tamil Nadu (TNBSE)', label: 'Tamil Nadu (TNBSE — SSLC / HSC)', group: 'Indian State Boards' },
  { id: 'Karnataka (KSEAB)', label: 'Karnataka (KSEAB — SSLC / PUC)', group: 'Indian State Boards' },
  { id: 'Kerala (KBPE / DHSE)', label: 'Kerala (KBPE / DHSE — SSLC / +2)', group: 'Indian State Boards' },
  { id: 'Uttar Pradesh (UPMSP)', label: 'Uttar Pradesh (UPMSP — High School / Inter)', group: 'Indian State Boards' },
  { id: 'Rajasthan (RBSE)', label: 'Rajasthan (RBSE — Ajmer)', group: 'Indian State Boards' },
  { id: 'West Bengal (WBBSE / WBCHSE)', label: 'West Bengal (WBBSE / WBCHSE)', group: 'Indian State Boards' },
  { id: 'Gujarat (GSEB)', label: 'Gujarat (GSEB — SSC / HSC)', group: 'Indian State Boards' },
  { id: 'Bihar (BSEB)', label: 'Bihar (BSEB — Matric / Inter)', group: 'Indian State Boards' },
  { id: 'Madhya Pradesh (MPBSE)', label: 'Madhya Pradesh (MPBSE — Bhopal)', group: 'Indian State Boards' },
  { id: 'Punjab (PSEB)', label: 'Punjab (PSEB — Mohali)', group: 'Indian State Boards' },
  { id: 'Haryana (HBSE)', label: 'Haryana (HBSE / BSEH — Bhiwani)', group: 'Indian State Boards' },
  { id: 'Odisha (BSE / CHSE)', label: 'Odisha (BSE / CHSE — HSC / +2)', group: 'Indian State Boards' },
  { id: 'Assam (SEBA / AHSEC)', label: 'Assam (SEBA / AHSEC)', group: 'Indian State Boards' },
  { id: 'Jharkhand (JAC)', label: 'Jharkhand (JAC — Ranchi)', group: 'Indian State Boards' },
  { id: 'Chhattisgarh (CGBSE)', label: 'Chhattisgarh (CGBSE — Raipur)', group: 'Indian State Boards' },
  { id: 'Uttarakhand (UBSE)', label: 'Uttarakhand (UBSE — Ramnagar)', group: 'Indian State Boards' },
  { id: 'Jammu & Kashmir (JKBOSE)', label: 'Jammu & Kashmir (JKBOSE)', group: 'Indian State Boards' },
  { id: 'Himachal Pradesh (HPBOSE)', label: 'Himachal Pradesh (HPBOSE — Dharamshala)', group: 'Indian State Boards' },
  { id: 'Goa (GBSHSE)', label: 'Goa (GBSHSE — Porvorim)', group: 'Indian State Boards' },
  { id: 'Tripura (TBSE)', label: 'Tripura (TBSE — Agartala)', group: 'Indian State Boards' },
  { id: 'Manipur (BOSEM / COHSEM)', label: 'Manipur (BOSEM / COHSEM)', group: 'Indian State Boards' },
  { id: 'Meghalaya (MBOSE)', label: 'Meghalaya (MBOSE — Tura)', group: 'Indian State Boards' },
  { id: 'Nagaland (NBSE)', label: 'Nagaland (NBSE — Kohima)', group: 'Indian State Boards' },
  { id: 'Mizoram (MBSE)', label: 'Mizoram (MBSE — Aizawl)', group: 'Indian State Boards' },
  { id: 'Arunachal Pradesh (SCERT)', label: 'Arunachal Pradesh (SCERT)', group: 'Indian State Boards' },
  { id: 'Sikkim (SBSE)', label: 'Sikkim (SBSE)', group: 'Indian State Boards' },
  { id: 'State Board', label: 'Other State Board (General)', group: 'Indian State Boards' },
  { id: 'Other', label: 'Other / International Board', group: 'National & International' },
];

export const LANGUAGE_OPTIONS = [
  { id: 'English', label: 'English', nativeLabel: 'English' },
  { id: 'Telugu', label: 'Telugu (తెలుగు)', nativeLabel: 'తెలుగు' },
  { id: 'Hindi', label: 'Hindi (हिन्दी)', nativeLabel: 'हिन्दी' },
  { id: 'Tamil', label: 'Tamil (தமிழ்)', nativeLabel: 'தமிழ்' },
  { id: 'Kannada', label: 'Kannada (ಕನ್ನಡ)', nativeLabel: 'ಕನ್ನಡ' },
  { id: 'Marathi', label: 'Marathi (मराठी)', nativeLabel: 'मराठी' },
  { id: 'Bengali', label: 'Bengali (বাংলা)', nativeLabel: 'বাংলা' },
  { id: 'Gujarati', label: 'Gujarati (ગુજરાતી)', nativeLabel: 'ગુજરાતી' },
  { id: 'Malayalam', label: 'Malayalam (മലയാളം)', nativeLabel: 'മലയാളം' },
  { id: 'Punjabi', label: 'Punjabi (ਪੰਜਾਬੀ)', nativeLabel: 'ਪੰਜਾਬੀ' },
  { id: 'Odia', label: 'Odia (ଓଡ଼ିଆ)', nativeLabel: 'ଓଡ଼ିଆ' },
] as const;

export const AVAILABLE_SUBJECTS_BY_CLASS: Record<ClassLevel, string[]> = {
  '6': ['Mathematics', 'Science', 'English', 'Social Science', 'Reasoning', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Marathi', 'Bengali', 'Gujarati', 'Malayalam', 'Punjabi', 'Odia'],
  '7': ['Mathematics', 'Science', 'English', 'Social Science', 'Reasoning', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Marathi', 'Bengali', 'Gujarati', 'Malayalam', 'Punjabi', 'Odia'],
  '8': ['Mathematics', 'Science', 'Physical Science', 'Biological Science', 'English', 'Social Science', 'Reasoning', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Marathi', 'Bengali', 'Gujarati', 'Malayalam', 'Punjabi', 'Odia'],
  '9': ['Mathematics', 'Science', 'Science and Technology', 'Physical Science', 'Biological Science', 'Life Science', 'English', 'Social Science', 'Social Studies', 'Reasoning', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Marathi', 'Bengali', 'Gujarati', 'Malayalam', 'Punjabi', 'Odia', 'Computer Applications'],
  '10': ['Mathematics', 'Science', 'Science and Technology', 'Physical Science', 'Biological Science', 'Life Science', 'English', 'Social Studies', 'Social Science', 'Social Sciences', 'History & Civics', 'Geography', 'Reasoning', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Marathi', 'Bengali', 'Gujarati', 'Malayalam', 'Punjabi', 'Odia', 'Information Technology'],
  '11': ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'Botany', 'Zoology', 'English', 'Reasoning', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Marathi', 'Bengali', 'Gujarati', 'Malayalam', 'Punjabi', 'Odia', 'Sanskrit', 'Computer Science', 'Economics', 'Accountancy'],
  '12': ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'Botany', 'Zoology', 'English', 'Reasoning', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Marathi', 'Bengali', 'Gujarati', 'Malayalam', 'Punjabi', 'Odia', 'Sanskrit', 'Computer Science', 'Economics', 'Accountancy'],
};

export function getSubjectsForBoardAndClass(board: EducationBoard, classLevel: ClassLevel): string[] {
  return getBoardSpecificSubjects(board, classLevel);
}

export function getInvalidSubjectsForBoardAndClass(
  board: EducationBoard,
  classLevel: ClassLevel,
  currentSubjects: string[]
): string[] {
  const allowed = new Set(getBoardSpecificSubjects(board, classLevel));
  return currentSubjects.filter((s) => !allowed.has(s));
}

export function sanitizeSubjectsForBoardAndClass(
  board: EducationBoard,
  classLevel: ClassLevel,
  currentSubjects: string[]
): string[] {
  const allowedList = getBoardSpecificSubjects(board, classLevel);
  const allowed = new Set(allowedList);
  const kept = Array.from(new Set(currentSubjects.filter((s) => allowed.has(s))));
  if (kept.length > 0) {
    return kept.slice(0, 10);
  }
  const limit = classLevel === '11' || classLevel === '12' ? 6 : 10;
  return allowedList.slice(0, Math.min(limit, allowedList.length));
}

const CORE_SYLLABI: SubjectSyllabus[] = [
  {
    subject: 'Mathematics',
    board: 'CBSE',
    classLevel: '10',
    academicYear: '2026-27',
    sourceAttribution: 'Verified: NCERT / CBSE Rationalised Curriculum (2026–27)',
    textbookName: 'NCERT Mathematics Class X',
    units: [
      {
        id: 'math10-u1',
        title: 'Unit I: Number Systems',
        chapters: [
          {
            id: 'math10-ch1',
            title: 'Real Numbers',
            textbookRef: 'Ch. 1',
            estimatedHours: 6,
            topics: [
              {
                id: 'math10-ch1-t1',
                title: 'Fundamental Theorem of Arithmetic & Irrationality Proofs',
                concepts: ['Prime factorisation uniqueness', 'HCF and LCM via prime powers', 'Proof by contradiction for √2, √3, √5'],
              },
            ],
          },
        ],
      },
      {
        id: 'math10-u2',
        title: 'Unit II: Algebra',
        chapters: [
          {
            id: 'math10-ch2',
            title: 'Polynomials',
            textbookRef: 'Ch. 2',
            estimatedHours: 6,
            topics: [
              {
                id: 'math10-ch2-t1',
                title: 'Geometrical Meaning & Zeroes-Coefficients Relation',
                concepts: ['x-intercepts of polynomial graphs', 'Sum and product of quadratic zeroes', 'Constructing quadratic polynomials'],
              },
            ],
          },
          {
            id: 'math10-ch3',
            title: 'Pair of Linear Equations in Two Variables',
            textbookRef: 'Ch. 3',
            estimatedHours: 8,
            topics: [
              {
                id: 'math10-ch3-t1',
                title: 'Graphical, Substitution & Elimination Methods',
                concepts: ['Intersecting, parallel, coincident lines', 'Substitution & elimination methods', 'Word problem modelling'],
              },
            ],
          },
          {
            id: 'math10-ch4',
            title: 'Quadratic Equations',
            textbookRef: 'Ch. 4',
            estimatedHours: 8,
            topics: [
              {
                id: 'math10-ch4-t1',
                title: 'Roots, Factorisation & Discriminant',
                concepts: ['Factorisation method', 'Quadratic formula', 'Nature of roots via b² - 4ac'],
              },
            ],
          },
          {
            id: 'math10-ch5',
            title: 'Arithmetic Progressions',
            textbookRef: 'Ch. 5',
            estimatedHours: 7,
            topics: [
              {
                id: 'math10-ch5-t1',
                title: 'nth Term and Sum of n Terms',
                concepts: ['Common difference d', 'an = a + (n-1)d', 'Sn = n/2 [2a + (n-1)d]'],
              },
            ],
          },
        ],
      },
      {
        id: 'math10-u3',
        title: 'Unit III: Geometry & Coordinate Geometry',
        chapters: [
          {
            id: 'math10-ch6',
            title: 'Triangles',
            textbookRef: 'Ch. 6',
            estimatedHours: 8,
            topics: [
              {
                id: 'math10-ch6-t1',
                title: 'Basic Proportionality Theorem & Similarity Criteria',
                concepts: ['Thales theorem (BPT)', 'AAA, SSS, SAS similarity proofs', 'Corresponding sides & perimeter ratios'],
              },
            ],
          },
          {
            id: 'math10-ch7',
            title: 'Coordinate Geometry',
            textbookRef: 'Ch. 7',
            estimatedHours: 6,
            topics: [
              {
                id: 'math10-ch7-t1',
                title: 'Distance & Section Formulae',
                concepts: ['Euclidean distance in 2D', 'Internal section ratio m1:m2', 'Midpoint property'],
              },
            ],
          },
          {
            id: 'math10-ch10',
            title: 'Circles',
            textbookRef: 'Ch. 10',
            estimatedHours: 6,
            topics: [
              {
                id: 'math10-ch10-t1',
                title: 'Tangents from an External Point',
                concepts: ['Tangent perpendicular to radius', 'Equal lengths of tangents from external point'],
              },
            ],
          },
        ],
      },
      {
        id: 'math10-u4',
        title: 'Unit IV: Trigonometry, Mensuration, Statistics & Probability',
        chapters: [
          {
            id: 'math10-ch8',
            title: 'Introduction to Trigonometry',
            textbookRef: 'Ch. 8',
            estimatedHours: 7,
            topics: [
              {
                id: 'math10-ch8-t1',
                title: 'Trigonometric Ratios & Identities',
                concepts: ['sin, cos, tan, cosec, sec, cot', 'Standard angles 0°–90°', 'sin²θ + cos²θ = 1'],
              },
            ],
          },
          {
            id: 'math10-ch9',
            title: 'Some Applications of Trigonometry',
            textbookRef: 'Ch. 9',
            estimatedHours: 6,
            topics: [
              {
                id: 'math10-ch9-t1',
                title: 'Heights and Distances',
                concepts: ['Line of sight', 'Angle of elevation & angle of depression word problems'],
              },
            ],
          },
          {
            id: 'math10-ch11',
            title: 'Areas Related to Circles',
            textbookRef: 'Ch. 11',
            estimatedHours: 5,
            topics: [
              {
                id: 'math10-ch11-t1',
                title: 'Sectors and Segments of a Circle',
                concepts: ['Arc length θ/360° × 2πr', 'Area of major & minor sector/segment'],
              },
            ],
          },
          {
            id: 'math10-ch12',
            title: 'Surface Areas and Volumes',
            textbookRef: 'Ch. 12',
            estimatedHours: 6,
            topics: [
              {
                id: 'math10-ch12-t1',
                title: 'Combinations of Solid Shapes',
                concepts: ['Cylinder, cone, sphere, hemisphere combinations', 'Total TSA and combined volume'],
              },
            ],
          },
          {
            id: 'math10-ch13',
            title: 'Statistics',
            textbookRef: 'Ch. 13',
            estimatedHours: 6,
            topics: [
              {
                id: 'math10-ch13-t1',
                title: 'Mean, Median & Mode of Grouped Data',
                concepts: ['Assumed mean & step-deviation', 'Cumulative frequency median', '3 Median = Mode + 2 Mean'],
              },
            ],
          },
          {
            id: 'math10-ch14',
            title: 'Probability',
            textbookRef: 'Ch. 14',
            estimatedHours: 4,
            topics: [
              {
                id: 'math10-ch14-t1',
                title: 'Classical Definition of Probability',
                concepts: ['Sure vs impossible event', 'Complementary events P(E) + P(not E) = 1', 'Dice, coins & playing cards'],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    subject: 'Science',
    board: 'CBSE',
    classLevel: '10',
    academicYear: '2026-27',
    sourceAttribution: 'Verified: NCERT / CBSE Rationalised Curriculum (2026–27)',
    textbookName: 'NCERT Science Class X',
    units: [
      {
        id: 'sci10-u1',
        title: 'Unit I: Chemical Substances — Nature and Behaviour',
        chapters: [
          {
            id: 'sci10-ch1',
            title: 'Chemical Reactions and Equations',
            textbookRef: 'Ch. 1',
            estimatedHours: 6,
            topics: [
              {
                id: 'sci10-ch1-t1',
                title: 'Balanced Equations & Types of Reactions',
                concepts: ['Conservation of mass', 'Combination, decomposition, displacement, redox', 'Corrosion and rancidity'],
              },
            ],
          },
          {
            id: 'sci10-ch2',
            title: 'Acids, Bases and Salts',
            textbookRef: 'Ch. 2',
            estimatedHours: 7,
            topics: [
              {
                id: 'sci10-ch2-t1',
                title: 'pH Scale & Everyday Salts',
                concepts: ['H+ / OH- ion concentration', 'pH in digestion and soil', 'Baking soda, washing soda, Plaster of Paris'],
              },
            ],
          },
          {
            id: 'sci10-ch3',
            title: 'Metals and Non-metals',
            textbookRef: 'Ch. 3',
            estimatedHours: 7,
            topics: [
              {
                id: 'sci10-ch3-t1',
                title: 'Reactivity Series, Ionic Bonding & Metallurgy',
                concepts: ['Amphoteric oxides', 'Electron transfer ionic compounds', 'Roasting, calcination & electrolytic refining'],
              },
            ],
          },
          {
            id: 'sci10-ch4',
            title: 'Carbon and its Compounds',
            textbookRef: 'Ch. 4',
            estimatedHours: 9,
            topics: [
              {
                id: 'sci10-ch4-t1',
                title: 'Covalent Bonding & Versatile Carbon',
                concepts: ['Catenation and tetravalency', 'Homologous series', 'IUPAC functional groups', 'Esterification & saponification'],
              },
            ],
          },
        ],
      },
      {
        id: 'sci10-u2',
        title: 'Unit II: World of Living',
        chapters: [
          {
            id: 'sci10-ch5',
            title: 'Life Processes',
            textbookRef: 'Ch. 5',
            estimatedHours: 8,
            topics: [
              {
                id: 'sci10-ch5-t1',
                title: 'Nutrition, Respiration, Transport & Excretion',
                concepts: ['Autotrophic photosynthesis', 'Aerobic vs anaerobic respiration', 'Double circulation & nephron filtration'],
              },
            ],
          },
          {
            id: 'sci10-ch6',
            title: 'Control and Coordination',
            textbookRef: 'Ch. 6',
            estimatedHours: 6,
            topics: [
              {
                id: 'sci10-ch6-t1',
                title: 'Nervous System, Plant Tropisms & Endocrine Hormones',
                concepts: ['Reflex arc & brain parts', 'Auxins, gibberellins & cytokinins', 'Adrenaline, insulin & thyroxin'],
              },
            ],
          },
          {
            id: 'sci10-ch7',
            title: 'How do Organisms Reproduce?',
            textbookRef: 'Ch. 7',
            estimatedHours: 7,
            topics: [
              {
                id: 'sci10-ch7-t1',
                title: 'Asexual Fission, Flowering Plants & Human Reproduction',
                concepts: ['Budding, regeneration & vegetative propagation', 'Double fertilisation', 'Reproductive health'],
              },
            ],
          },
          {
            id: 'sci10-ch8',
            title: 'Heredity',
            textbookRef: 'Ch. 8',
            estimatedHours: 5,
            topics: [
              {
                id: 'sci10-ch8-t1',
                title: 'Mendel’s Laws & Sex Determination',
                concepts: ['Monohybrid & dihybrid crosses', 'Dominant vs recessive traits', 'XX / XY sex determination'],
              },
            ],
          },
        ],
      },
      {
        id: 'sci10-u3',
        title: 'Unit III: Natural Phenomena, Current & Environment',
        chapters: [
          {
            id: 'sci10-ch9',
            title: 'Light — Reflection and Refraction',
            textbookRef: 'Ch. 9',
            estimatedHours: 9,
            topics: [
              {
                id: 'sci10-ch9-t1',
                title: 'Spherical Mirrors & Lenses',
                concepts: ['Mirror formula 1/v + 1/u = 1/f', 'Snell’s law of refraction', 'Refractive index & power of lens'],
              },
            ],
          },
          {
            id: 'sci10-ch10',
            title: 'The Human Eye and the Colourful World',
            textbookRef: 'Ch. 10',
            estimatedHours: 5,
            topics: [
              {
                id: 'sci10-ch10-t1',
                title: 'Defects of Vision, Prism Dispersion & Scattering',
                concepts: ['Myopia, hypermetropia & presbyopia', 'Rainbow dispersion & Tyndall effect'],
              },
            ],
          },
          {
            id: 'sci10-ch11',
            title: 'Electricity',
            textbookRef: 'Ch. 11',
            estimatedHours: 8,
            topics: [
              {
                id: 'sci10-ch11-t1',
                title: 'Ohm’s Law, Circuits & Heating Effect',
                concepts: ['V = IR and resistivity', 'Series vs parallel equivalence', 'Joule’s law H = I²Rt and power'],
              },
            ],
          },
          {
            id: 'sci10-ch12',
            title: 'Magnetic Effects of Electric Current',
            textbookRef: 'Ch. 12',
            estimatedHours: 6,
            topics: [
              {
                id: 'sci10-ch12-t1',
                title: 'Solenoid, Fleming’s Left-Hand Rule & Domestic Circuits',
                concepts: ['Right-hand thumb rule', 'Force on current-carrying conductor', 'Fuse, MCB & earthing'],
              },
            ],
          },
          {
            id: 'sci10-ch13',
            title: 'Our Environment',
            textbookRef: 'Ch. 13',
            estimatedHours: 4,
            topics: [
              {
                id: 'sci10-ch13-t1',
                title: 'Food Webs, 10% Law & Ozone Layer',
                concepts: ['Biological magnification', 'Biodegradable vs non-biodegradable waste'],
              },
            ],
          },
          {
            id: 'sci10-ch14',
            title: 'Natural Resources',
            textbookRef: 'Ch. 14',
            estimatedHours: 4,
            topics: [
              {
                id: 'sci10-ch14-t1',
                title: 'Sustainable Management of Forests, Water & 4Rs Conservation',
                concepts: ['Watershed & Kulhs harvesting', 'Chipko movement & biodiversity stakeholders', 'Reduce, Reuse, Recycle & Recover for coal and petroleum'],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    subject: 'English',
    board: 'CBSE',
    classLevel: '10',
    academicYear: '2026-27',
    sourceAttribution: 'Verified: CBSE Language & Literature Syllabus (2026–27)',
    textbookName: 'First Flight & Footprints Without Feet',
    units: [
      {
        id: 'eng10-u1',
        title: 'Reading & Analytical Writing',
        chapters: [
          {
            id: 'eng10-ch1',
            title: 'Unseen Comprehension & Analytical Paragraphs',
            textbookRef: 'Writing Skills',
            estimatedHours: 5,
            topics: [
              {
                id: 'eng10-ch1-t1',
                title: 'Discursive & Case-Based Passages',
                concepts: ['Inference vs literal facts', 'Data-driven paragraph synthesis', 'Formal letter tone'],
              },
            ],
          },
        ],
      },
      {
        id: 'eng10-u2',
        title: 'Grammar & Literature',
        chapters: [
          {
            id: 'eng10-ch2',
            title: 'Tenses, Modals, Subject-Verb Concord & Reported Speech',
            textbookRef: 'Grammar Core',
            estimatedHours: 6,
            topics: [
              {
                id: 'eng10-ch2-t1',
                title: 'Applied Accuracy',
                concepts: ['Sequence of tenses', 'Direct to indirect speech transformations', 'Determiners'],
              },
            ],
          },
          {
            id: 'eng10-ch3',
            title: 'A Letter to God & Nelson Mandela: Long Walk to Freedom',
            textbookRef: 'First Flight Ch. 1–2',
            estimatedHours: 5,
            topics: [
              {
                id: 'eng10-ch3-t1',
                title: 'Themes, Irony & Character Analysis',
                concepts: ['Situational irony in Lencho’s faith', 'Courage and twin obligations'],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    subject: 'Social Science',
    board: 'CBSE',
    classLevel: '10',
    academicYear: '2026-27',
    sourceAttribution: 'Verified: NCERT / CBSE Social Science Rationalised Curriculum (2026–27)',
    textbookName: 'NCERT Class X: Contemporary World II, Contemporary India II, Democratic Politics II & Economic Development',
    units: [
      {
        id: 'sst10-u1',
        title: 'History — India and the Contemporary World – II',
        chapters: [
          {
            id: 'sst10-ch1',
            title: 'The Rise of Nationalism in Europe & Nationalism in India',
            textbookRef: 'History Ch. 1–2',
            estimatedHours: 9,
            topics: [
              {
                id: 'sst10-ch1-t1',
                title: 'European Nation-States & Indian Freedom Struggle',
                concepts: ['French Revolution, Mazzini & Unification of Germany/Italy', 'Non-Cooperation, Dandi Salt March & Civil Disobedience'],
              },
            ],
          },
          {
            id: 'sst10-ch2',
            title: 'The Making of a Global World, Age of Industrialisation & Print Culture',
            textbookRef: 'History Ch. 3–5',
            estimatedHours: 8,
            topics: [
              {
                id: 'sst10-ch2-t1',
                title: 'Silk Routes, Proto-Industrialisation & Modern Print',
                concepts: ['Pre-modern trade & colonial exchange', 'Gutenberg press, vernacular newspapers & social reform'],
              },
            ],
          },
        ],
      },
      {
        id: 'sst10-u2',
        title: 'Geography — Contemporary India – II',
        chapters: [
          {
            id: 'sst10-ch3',
            title: 'Resources and Development, Forest & Wildlife Resources & Water Resources',
            textbookRef: 'Geo Ch. 1–3',
            estimatedHours: 8,
            topics: [
              {
                id: 'sst10-ch3-t1',
                title: 'Soil Types, Biodiversity & Multi-Purpose River Projects',
                concepts: ['Alluvial, black, laterite soils & conservation', 'Joint Forest Management & rainwater harvesting'],
              },
            ],
          },
          {
            id: 'sst10-ch4',
            title: 'Agriculture, Minerals & Energy, Manufacturing Industries & Lifelines',
            textbookRef: 'Geo Ch. 4–7',
            estimatedHours: 9,
            topics: [
              {
                id: 'sst10-ch4-t1',
                title: 'Cropping Patterns, Conventional/Non-Conventional Energy & Transport',
                concepts: ['Kharif, Rabi, Zaid crops', 'Iron-steel, IT hubs, Golden Quadrilateral & ports'],
              },
            ],
          },
        ],
      },
      {
        id: 'sst10-u3',
        title: 'Political Science & Economics (Democratic Politics II & Economic Development)',
        chapters: [
          {
            id: 'sst10-ch5',
            title: 'Power-sharing, Federalism, Gender-Religion-Caste, Political Parties & Outcomes of Democracy',
            textbookRef: 'Civics Ch. 1–5',
            estimatedHours: 9,
            topics: [
              {
                id: 'sst10-ch5-t1',
                title: 'Federal Constitution, Party Systems & Democratic Accountability',
                concepts: ['Horizontal vs vertical power sharing', 'Three-tier federalism & Union/State/Concurrent lists', 'National & regional parties'],
              },
            ],
          },
          {
            id: 'sst10-ch6',
            title: 'Development, Sectors of Indian Economy, Money & Credit, Globalisation & Consumer Rights',
            textbookRef: 'Econ Ch. 1–5',
            estimatedHours: 9,
            topics: [
              {
                id: 'sst10-ch6-t1',
                title: 'GDP, RBI Formal Credit, MNCs & Consumer Protection',
                concepts: ['HDI & primary/secondary/tertiary GDP', 'SHGs, collateral & fair globalisation (WTO)'],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    subject: 'Physics',
    board: 'CBSE',
    classLevel: '11',
    academicYear: '2026-27',
    sourceAttribution: 'Verified: NCERT Class XI Physics + NTA JEE/NEET Core (2026–27)',
    textbookName: 'NCERT Physics Part I & II',
    competitiveTag: 'JEE',
    units: [
      {
        id: 'phy11-u1',
        title: 'Kinematics & Laws of Motion',
        chapters: [
          {
            id: 'phy11-ch1',
            title: 'Units and Measurements',
            textbookRef: 'Ch. 1',
            estimatedHours: 5,
            topics: [
              {
                id: 'phy11-ch1-t1',
                title: 'Dimensional Analysis & Significant Figures',
                concepts: ['Homogeneity of dimensions', 'SI fundamental units', 'Error propagation principles'],
              },
            ],
          },
          {
            id: 'phy11-ch2',
            title: 'Motion in a Straight Line & Plane',
            textbookRef: 'Ch. 2–3',
            estimatedHours: 10,
            topics: [
              {
                id: 'phy11-ch2-t1',
                title: 'Calculus Kinematics & Projectiles',
                concepts: ['v-t area & slope', 'Projectile trajectory & range', 'Relative velocity vectors'],
              },
            ],
          },
          {
            id: 'phy11-ch3',
            title: 'Laws of Motion',
            textbookRef: 'Ch. 4',
            estimatedHours: 9,
            topics: [
              {
                id: 'phy11-ch3-t1',
                title: 'Newtonian Dynamics & Friction',
                concepts: ['Free body diagrams', 'Conservation of linear momentum', 'Banking of curved roads'],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    subject: 'Chemistry',
    board: 'CBSE',
    classLevel: '12',
    academicYear: '2026-27',
    sourceAttribution: 'Verified: NCERT Class XII Chemistry + NTA JEE/NEET Core (2026–27)',
    textbookName: 'NCERT Chemistry Part I & II',
    competitiveTag: 'NEET',
    units: [
      {
        id: 'chem12-u1',
        title: 'Physical & Electrochemistry',
        chapters: [
          {
            id: 'chem12-ch1',
            title: 'Solutions',
            textbookRef: 'Ch. 1',
            estimatedHours: 7,
            topics: [
              {
                id: 'chem12-ch1-t1',
                title: 'Raoult’s Law & Colligative Properties',
                concepts: ['Molarity vs molality', 'Osmotic pressure', 'Van’t Hoff factor anomalies'],
              },
            ],
          },
          {
            id: 'chem12-ch2',
            title: 'Electrochemistry',
            textbookRef: 'Ch. 2',
            estimatedHours: 8,
            topics: [
              {
                id: 'chem12-ch2-t1',
                title: 'Nernst Equation & Conductance',
                concepts: ['Galvanic vs electrolytic cells', 'Kohlrausch’s law', 'Faraday’s laws of electrolysis'],
              },
            ],
          },
        ],
      },
    ],
  },
  // Verified AP SSC (SCERT Andhra Pradesh / BSEAP) Class 10 Curriculum — NCERT-Upgraded 2026–27 Syllabus
  {
    subject: 'Mathematics',
    board: 'AP SSC',
    classLevel: '10',
    academicYear: '2026-27',
    sourceAttribution: 'Verified: SCERT Andhra Pradesh / BSEAP NCERT-Aligned Textbook (AP SSC Class X)',
    textbookName: 'AP SCERT / NCERT Mathematics Class X (Sets & Euclid Division Lemma Removed)',
    units: [
      {
        id: 'ap-math10-u1',
        title: 'Unit I: Number Systems',
        chapters: [
          {
            id: 'ap-math10-ch1',
            title: 'Real Numbers',
            textbookRef: 'Ch. 1',
            estimatedHours: 6,
            topics: [
              {
                id: 'ap-math10-ch1-t1',
                title: 'Fundamental Theorem of Arithmetic & Irrationality Proofs',
                concepts: ['Prime factorisation uniqueness & HCF × LCM = a × b', 'Terminating vs non-terminating decimal forms', 'Proof by contradiction for √2, √3, √5'],
              },
            ],
          },
        ],
      },
      {
        id: 'ap-math10-u2',
        title: 'Unit II: Algebra & Progressions',
        chapters: [
          {
            id: 'ap-math10-ch3',
            title: 'Polynomials',
            textbookRef: 'Ch. 2',
            estimatedHours: 6,
            topics: [
              { id: 'ap-math10-ch3-t1', title: 'Zeroes, Geometrical Meaning & Coefficients', concepts: ['Zeroes of linear & quadratic polynomials from graphs', 'Sum (α + β = -b/a) and product (αβ = c/a) of zeroes'] },
            ],
          },
          {
            id: 'ap-math10-ch4',
            title: 'Pair of Linear Equations in Two Variables',
            textbookRef: 'Ch. 3',
            estimatedHours: 8,
            topics: [
              { id: 'ap-math10-ch4-t1', title: 'Graphical, Substitution & Elimination Methods', concepts: ['Consistent, inconsistent & dependent line pairs', 'Algebraic word problem modelling'] },
            ],
          },
          {
            id: 'ap-math10-ch5',
            title: 'Quadratic Equations',
            textbookRef: 'Ch. 4',
            estimatedHours: 7,
            topics: [
              { id: 'ap-math10-ch5-t1', title: 'Factorisation, Quadratic Formula & Discriminant', concepts: ['Standard form ax² + bx + c = 0', 'Nature of roots using D = b² - 4ac'] },
            ],
          },
          {
            id: 'ap-math10-ch6',
            title: 'Arithmetic Progressions',
            textbookRef: 'Ch. 5',
            estimatedHours: 7,
            topics: [
              { id: 'ap-math10-ch6-t1', title: 'nth Term and Sum of First n Terms', concepts: ['Common difference d & aₙ = a + (n - 1)d', 'Sₙ = (n/2)[2a + (n - 1)d] word problems'] },
            ],
          },
        ],
      },
      {
        id: 'ap-math10-u3',
        title: 'Unit III: Coordinate Geometry, Geometry & Mensuration',
        chapters: [
          {
            id: 'ap-math10-ch7',
            title: 'Coordinate Geometry',
            textbookRef: 'Ch. 7',
            estimatedHours: 6,
            topics: [
              { id: 'ap-math10-ch7-t1', title: 'Distance & Section Formulae', concepts: ['Distance formula in 2D', 'Internal division m₁:m₂ & midpoint coordinates'] },
            ],
          },
          {
            id: 'ap-math10-ch8',
            title: 'Triangles',
            textbookRef: 'Ch. 6',
            estimatedHours: 8,
            topics: [
              { id: 'ap-math10-ch8-t1', title: 'Basic Proportionality Theorem (Thales) & Similarity', concepts: ['AAA, SSS, SAS criteria for similarity', 'Proportional sides in similar triangles'] },
            ],
          },
          {
            id: 'ap-math10-ch9',
            title: 'Circles',
            textbookRef: 'Ch. 10',
            estimatedHours: 5,
            topics: [
              { id: 'ap-math10-ch9-t1', title: 'Tangents from an External Point & Perpendicularity', concepts: ['Tangent perpendicular to radius at contact', 'Equal tangent lengths from an external point'] },
            ],
          },
          {
            id: 'ap-math10-ch10a',
            title: 'Areas Related to Circles',
            textbookRef: 'Ch. 11',
            estimatedHours: 5,
            topics: [
              { id: 'ap-math10-ch10a-t1', title: 'Area of Sector and Segment of a Circle', concepts: ['Arc length = (θ/360°) × 2πr & Sector area = (θ/360°) × πr²', 'Area of segment = Area of sector − Area of corresponding triangle'] },
            ],
          },
          {
            id: 'ap-math10-ch10',
            title: 'Surface Areas and Volumes',
            textbookRef: 'Ch. 12',
            estimatedHours: 7,
            topics: [
              { id: 'ap-math10-ch10-t1', title: 'Surface Areas & Volumes of Combined Solids', concepts: ['Cylinder, cone, sphere, hemisphere combinations', 'Total TSA and combined volumes'] },
            ],
          },
        ],
      },
      {
        id: 'ap-math10-u4',
        title: 'Unit IV: Trigonometry, Probability & Statistics',
        chapters: [
          {
            id: 'ap-math10-ch11',
            title: 'Introduction to Trigonometry',
            textbookRef: 'Ch. 8',
            estimatedHours: 6,
            topics: [
              { id: 'ap-math10-ch11-t1', title: 'Trigonometric Ratios, Values & Identities', concepts: ['Standard angles 0°–90°', 'sin²θ + cos²θ = 1, 1 + tan²θ = sec²θ, 1 + cot²θ = cosec²θ'] },
            ],
          },
          {
            id: 'ap-math10-ch12',
            title: 'Some Applications of Trigonometry',
            textbookRef: 'Ch. 9',
            estimatedHours: 5,
            topics: [
              { id: 'ap-math10-ch12-t1', title: 'Heights and Distances', concepts: ['Line of sight & horizontal level', 'Angle of elevation & angle of depression word problems'] },
            ],
          },
          {
            id: 'ap-math10-ch13',
            title: 'Probability',
            textbookRef: 'Ch. 14',
            estimatedHours: 4,
            topics: [
              { id: 'ap-math10-ch13-t1', title: 'Classical Probability & Complementary Events', concepts: ['P(E) + P(not E) = 1', 'Deck of cards, coins & dice probability'] },
            ],
          },
          {
            id: 'ap-math10-ch14',
            title: 'Statistics',
            textbookRef: 'Ch. 13',
            estimatedHours: 5,
            topics: [
              { id: 'ap-math10-ch14-t1', title: 'Mean, Median & Mode of Grouped Data', concepts: ['Direct, assumed mean & step-deviation mean', 'Median formula & modal class empirical relation'] },
            ],
          },
        ],
      },
    ],
  },
  {
    subject: 'Physical Science',
    board: 'AP SSC',
    classLevel: '10',
    academicYear: '2026-27',
    sourceAttribution: 'Verified: SCERT Andhra Pradesh / BSEAP NCERT-Aligned Physical Science Class X',
    textbookName: 'AP SCERT / NCERT Physical Science Class X (Incl. Metals and Non-metals)',
    units: [
      {
        id: 'ap-ps10-u1',
        title: 'Unit I: Chemical Reactions, Acids-Bases, Metals & Carbon Compounds',
        chapters: [
          {
            id: 'ap-ps10-ch2b',
            title: 'Chemical Reactions and Equations',
            textbookRef: 'Ch. 1',
            estimatedHours: 6,
            topics: [
              { id: 'ap-ps10-ch2b-t1', title: 'Balancing Chemical Equations & Reaction Types', concepts: ['Combination, decomposition, displacement & double displacement', 'Oxidation, reduction (redox), corrosion & rancidity'] },
            ],
          },
          {
            id: 'ap-ps10-ch2',
            title: 'Acids, Bases and Salts',
            textbookRef: 'Ch. 2',
            estimatedHours: 6,
            topics: [
              { id: 'ap-ps10-ch2-t1', title: 'Indicators, pH Scale & Industrial Salts', concepts: ['H⁺ / OH⁻ strength & neutralisation', 'pH in daily life', 'Sodium hydroxide, bleaching powder, baking soda, washing soda & Plaster of Paris'] },
            ],
          },
          {
            id: 'ap-ps10-ch3m',
            title: 'Metals and Non-metals',
            textbookRef: 'Ch. 3',
            estimatedHours: 7,
            topics: [
              { id: 'ap-ps10-ch3m-t1', title: 'Physical/Chemical Properties, Reactivity Series & Ionic Compounds', concepts: ['Amphoteric oxides & reactions with water, oxygen and acids', 'Electron-transfer ionic compounds & properties', 'Occurrence, roasting, calcination, electrolytic refining & corrosion prevention'] },
            ],
          },
          {
            id: 'ap-ps10-ch12',
            title: 'Carbon and its Compounds',
            textbookRef: 'Ch. 4',
            estimatedHours: 7,
            topics: [
              { id: 'ap-ps10-ch12-t1', title: 'Covalent Bonding, Homologous Series, IUPAC & Soaps', concepts: ['Catenation & tetravalency of carbon', 'Saturated/unsaturated hydrocarbons, functional groups & isomerism', 'Ethanol, ethanoic acid, esterification, saponification & micelle cleansing'] },
            ],
          },
        ],
      },
      {
        id: 'ap-ps10-u2',
        title: 'Unit II: Light — Reflection, Refraction & The Human Eye',
        chapters: [
          {
            id: 'ap-ps10-ch3',
            title: 'Light — Reflection and Refraction',
            textbookRef: 'Ch. 9',
            estimatedHours: 8,
            topics: [
              { id: 'ap-ps10-ch3-t1', title: 'Spherical Mirrors, Lenses & Snell’s Law', concepts: ['Mirror formula 1/v + 1/u = 1/f & sign convention', 'Snell’s law n₁ sin i = n₂ sin r & refractive index', 'Lens formula 1/v - 1/u = 1/f & power of lens in Dioptres'] },
            ],
          },
          {
            id: 'ap-ps10-ch5',
            title: 'The Human Eye and the Colourful World',
            textbookRef: 'Ch. 10',
            estimatedHours: 5,
            topics: [
              { id: 'ap-ps10-ch5-t1', title: 'Power of Accommodation, Vision Defects & Scattering', concepts: ['Myopia, hypermetropia & presbyopia correction', 'Prism dispersion, rainbow formation, atmospheric refraction & Tyndall scattering'] },
            ],
          },
        ],
      },
      {
        id: 'ap-ps10-u3',
        title: 'Unit III: Electricity & Magnetic Effects of Electric Current',
        chapters: [
          {
            id: 'ap-ps10-ch9',
            title: 'Electricity',
            textbookRef: 'Ch. 11',
            estimatedHours: 7,
            topics: [
              { id: 'ap-ps10-ch9-t1', title: 'Ohm’s Law, Resistance, Circuits & Heating Effect', concepts: ['V = IR & resistivity ρ', 'Series vs parallel resistor combinations', 'Joule’s law H = I²Rt, electric power P = VI & kWh'] },
            ],
          },
          {
            id: 'ap-ps10-ch10',
            title: 'Magnetic Effects of Electric Current',
            textbookRef: 'Ch. 12',
            estimatedHours: 5,
            topics: [
              { id: 'ap-ps10-ch10-t1', title: 'Magnetic Field, Solenoid, Fleming’s Left-Hand Rule & Domestic Circuits', concepts: ['Right-hand thumb rule & field due to current-carrying coil/solenoid', 'Force on conductor in magnetic field & domestic fuse/MCB safety'] },
            ],
          },
        ],
      },
    ],
  },
  {
    subject: 'Biological Science',
    board: 'AP SSC',
    classLevel: '10',
    academicYear: '2026-27',
    sourceAttribution: 'Verified: SCERT Andhra Pradesh / BSEAP Official Textbook (AP SSC Biology)',
    textbookName: 'SCERT AP Biological Science Class X (10 Official Chapters)',
    units: [
      {
        id: 'ap-bs10-u1',
        title: 'Unit I: Nutrition, Respiration, Transport & Excretion',
        chapters: [
          {
            id: 'ap-bs10-ch1',
            title: 'Nutrition — Food Supplying System',
            textbookRef: 'Ch. 1',
            estimatedHours: 5,
            topics: [
              { id: 'ap-bs10-ch1-t1', title: 'Photosynthesis & Human Digestive System', concepts: ['Chloroplast light & dark reactions', 'Peristalsis, digestive enzymes, vitamins & malnutrition'] },
            ],
          },
          {
            id: 'ap-bs10-ch2',
            title: 'Respiration — The Energy Releasing System',
            textbookRef: 'Ch. 2',
            estimatedHours: 5,
            topics: [
              { id: 'ap-bs10-ch2-t1', title: 'Cellular Respiration & Gaseous Exchange', concepts: ['Alveoli gas exchange & epiglottis', 'ATP synthesis, aerobic vs anaerobic fermentation'] },
            ],
          },
          {
            id: 'ap-bs10-ch3',
            title: 'Transportation — The Circulatory System',
            textbookRef: 'Ch. 3',
            estimatedHours: 5,
            topics: [
              { id: 'ap-bs10-ch3-t1', title: 'Heart Structure, Blood Vessels & Xylem/Phloem', concepts: ['Cardiac cycle, systolic/diastolic BP & coagulation', 'Double circulation, root pressure & transpiration'] },
            ],
          },
          {
            id: 'ap-bs10-ch4',
            title: 'Excretion — The Wastage Disposing System',
            textbookRef: 'Ch. 4',
            estimatedHours: 5,
            topics: [
              { id: 'ap-bs10-ch4-t1', title: 'Human Nephron, Dialysis & Plant Alkaloids', concepts: ['Ultrafiltration, tubular reabsorption & secretion', 'Haemodialysis, kidney transplantation & secondary metabolites'] },
            ],
          },
        ],
      },
      {
        id: 'ap-bs10-u2',
        title: 'Unit II: Coordination, Reproduction & Life Processes',
        chapters: [
          {
            id: 'ap-bs10-ch5',
            title: 'Coordination — The Linking System',
            textbookRef: 'Ch. 5',
            estimatedHours: 5,
            topics: [
              { id: 'ap-bs10-ch5-t1', title: 'Neurons, Brain Parts, Hormones & Plant Tropisms', concepts: ['Synapse & reflex arc', 'Endocrine feedback (insulin, adrenaline)', 'Auxins, gibberellins & phototropism'] },
            ],
          },
          {
            id: 'ap-bs10-ch6',
            title: 'Reproduction — The Generating System',
            textbookRef: 'Ch. 6',
            estimatedHours: 6,
            topics: [
              { id: 'ap-bs10-ch6-t1', title: 'Asexual, Flowering Plant & Human Reproduction', concepts: ['Fission, budding, vegetative propagation & double fertilisation', 'Mitosis vs meiosis cell division & reproductive health'] },
            ],
          },
          {
            id: 'ap-bs10-ch7',
            title: 'Coordination in Life Processes',
            textbookRef: 'Ch. 7',
            estimatedHours: 4,
            topics: [
              { id: 'ap-bs10-ch7-t1', title: 'Hunger Pangs, Taste-Smell & Stomach Peristalsis', concepts: ['Ghrelin & leptin hormonal hunger signals', 'Vagus nerve & enteric coordination during digestion'] },
            ],
          },
        ],
      },
      {
        id: 'ap-bs10-u3',
        title: 'Unit III: Heredity, Environment & Natural Resources',
        chapters: [
          {
            id: 'ap-bs10-ch8',
            title: 'Heredity — From Parent to Progeny',
            textbookRef: 'Ch. 8',
            estimatedHours: 5,
            topics: [
              { id: 'ap-bs10-ch8-t1', title: 'Mendel’s Laws, Evolution & Fossils', concepts: ['Monohybrid & dihybrid ratios', 'Lamarck, Darwin natural selection & homologous organs'] },
            ],
          },
          {
            id: 'ap-bs10-ch9',
            title: 'Our Environment — Our Concern',
            textbookRef: 'Ch. 9',
            estimatedHours: 4,
            topics: [
              { id: 'ap-bs10-ch9-t1', title: 'Food Chains, Ecological Pyramids & Bioaccumulation', concepts: ['Pyramid of numbers, biomass & energy', 'Biomagnification & eco-friendly pest control'] },
            ],
          },
          {
            id: 'ap-bs10-ch10',
            title: 'Natural Resources',
            textbookRef: 'Ch. 10',
            estimatedHours: 4,
            topics: [
              { id: 'ap-bs10-ch10-t1', title: 'Watershed Management & 4Rs Conservation', concepts: ['Percolation tanks & contour trenches', 'Reduce, Reuse, Recycle & Recover for soil, forests & fossil fuels'] },
            ],
          },
        ],
      },
    ],
  },
  {
    subject: 'Social Studies',
    board: 'AP SSC',
    classLevel: '10',
    academicYear: '2026-27',
    sourceAttribution: 'Verified: SCERT Andhra Pradesh / BSEAP — Upgraded NCERT Class X Social Science Textbooks',
    textbookName: 'NCERT / AP SCERT Social Science Class X (History, Geography, Democratic Politics & Economics)',
    units: [
      {
        id: 'ap-ss10-u1',
        title: 'Unit I: History — India and the Contemporary World – II',
        chapters: [
          {
            id: 'ap-ss10-h1',
            title: 'The Rise of Nationalism in Europe',
            textbookRef: 'History Ch. 1',
            estimatedHours: 5,
            topics: [
              { id: 'ap-ss10-h1-t1', title: 'French Revolution, Liberal Nationalism & Unification', concepts: ['Frederic Sorrieu vision & Napoleonic Code', 'Mazzini, Cavour, Bismarck & Unification of Italy and Germany', 'Balkan nationalism & allegory (Marianne & Germania)'] },
            ],
          },
          {
            id: 'ap-ss10-h2',
            title: 'Nationalism in India',
            textbookRef: 'History Ch. 2',
            estimatedHours: 5,
            topics: [
              { id: 'ap-ss10-h2-t1', title: 'Non-Cooperation to Civil Disobedience Movement', concepts: ['Satyagraha, Rowlatt Act, Jallianwala Bagh & Khilafat', 'Dandi Salt March, Gandhi–Irwin Pact & Poona Pact', 'Sense of collective belonging & Vande Mataram'] },
            ],
          },
          {
            id: 'ap-ss10-h3',
            title: 'The Making of a Global World',
            textbookRef: 'History Ch. 3',
            estimatedHours: 4,
            topics: [
              { id: 'ap-ss10-h3-t1', title: 'Silk Routes, Conquest, Disease & Global Trade', concepts: ['Pre-modern cultural and food exchanges (potato, maize)', 'Rinderpest, indentured labour & Bretton Woods institutions'] },
            ],
          },
          {
            id: 'ap-ss10-h4',
            title: 'The Age of Industrialisation',
            textbookRef: 'History Ch. 4',
            estimatedHours: 4,
            topics: [
              { id: 'ap-ss10-h4-t1', title: 'Proto-Industrialisation, Colonies & Indian Weavers', concepts: ['Spinning Jenny, gomasthas & Manchester imports', 'Swadeshi advertisements & early Indian factories'] },
            ],
          },
          {
            id: 'ap-ss10-h5',
            title: 'Print Culture and the Modern World',
            textbookRef: 'History Ch. 5',
            estimatedHours: 4,
            topics: [
              { id: 'ap-ss10-h5-t1', title: 'Gutenberg Press to Indian Print Reformers', concepts: ['Woodblock print in China/Japan & Reformation', 'Vernacular Press Act, Raja Rammohun Roy & women writers'] },
            ],
          },
        ],
      },
      {
        id: 'ap-ss10-u2',
        title: 'Unit II: Geography — Contemporary India – II',
        chapters: [
          {
            id: 'ap-ss10-g1',
            title: 'Resources and Development',
            textbookRef: 'Geography Ch. 1',
            estimatedHours: 4,
            topics: [
              { id: 'ap-ss10-g1-t1', title: 'Resource Planning, Land Use & Soil Classification', concepts: ['Agenda 21 & Rio Earth Summit', 'Alluvial, black (regur), red-yellow, laterite, arid & forest soils', 'Contour ploughing & terrace farming'] },
            ],
          },
          {
            id: 'ap-ss10-g2',
            title: 'Forest and Wildlife Resources',
            textbookRef: 'Geography Ch. 2',
            estimatedHours: 3,
            topics: [
              { id: 'ap-ss10-g2-t1', title: 'Biodiversity Conservation & Community Movements', concepts: ['Reserved, protected & unclassed forests', 'Project Tiger, Chipko, Beej Bachao Andolan & sacred groves'] },
            ],
          },
          {
            id: 'ap-ss10-g3',
            title: 'Water Resources',
            textbookRef: 'Geography Ch. 3',
            estimatedHours: 3,
            topics: [
              { id: 'ap-ss10-g3-t1', title: 'Multi-Purpose River Projects & Rainwater Harvesting', concepts: ['Bhakra-Nangal, Hirakud, Nagarjuna Sagar dams', 'Bamboo drip irrigation, tankas & rooftop harvesting'] },
            ],
          },
          {
            id: 'ap-ss10-g4',
            title: 'Agriculture',
            textbookRef: 'Geography Ch. 4',
            estimatedHours: 4,
            topics: [
              { id: 'ap-ss10-g4-t1', title: 'Farming Types, Cropping Seasons & Major Crops', concepts: ['Primitive subsistence, intensive & commercial farming', 'Rabi, Kharif & Zaid; rice, wheat, millets, cotton, jute & tea'] },
            ],
          },
          {
            id: 'ap-ss10-g5',
            title: 'Minerals and Energy Resources',
            textbookRef: 'Geography Ch. 5',
            estimatedHours: 4,
            topics: [
              { id: 'ap-ss10-g5-t1', title: 'Ferrous, Non-Ferrous Minerals & Clean Energy', concepts: ['Iron ore, bauxite, mica & limestone conservation', 'Coal/petroleum vs solar, wind, biogas & geothermal'] },
            ],
          },
          {
            id: 'ap-ss10-g6',
            title: 'Manufacturing Industries',
            textbookRef: 'Geography Ch. 6',
            estimatedHours: 4,
            topics: [
              { id: 'ap-ss10-g6-t1', title: 'Industrial Location, Agro & Mineral Industries', concepts: ['Cotton textile, jute, iron-steel, aluminium, IT & electronics', 'Controlling industrial thermal & water pollution'] },
            ],
          },
          {
            id: 'ap-ss10-g7',
            title: 'Lifelines of National Economy',
            textbookRef: 'Geography Ch. 7',
            estimatedHours: 4,
            topics: [
              { id: 'ap-ss10-g7-t1', title: 'Roadways, Railways, Pipelines, Waterways, Airways & Trade', concepts: ['Golden Quadrilateral & Border Roads', 'Major ports (Visakhapatnam, Kandla, Mumbai) & international trade'] },
            ],
          },
        ],
      },
      {
        id: 'ap-ss10-u3',
        title: 'Unit III: Political Science (Civics) — Democratic Politics – II',
        chapters: [
          {
            id: 'ap-ss10-c1',
            title: 'Power-sharing',
            textbookRef: 'Civics Ch. 1',
            estimatedHours: 4,
            topics: [
              { id: 'ap-ss10-c1-t1', title: 'Belgium vs Sri Lanka & Forms of Power-Sharing', concepts: ['Majoritarianism vs accommodation', 'Horizontal, vertical, community & coalition power sharing'] },
            ],
          },
          {
            id: 'ap-ss10-c2',
            title: 'Federalism',
            textbookRef: 'Civics Ch. 2',
            estimatedHours: 4,
            topics: [
              { id: 'ap-ss10-c2-t1', title: 'Indian Federal Structure & Decentralisation', concepts: ['Union, State & Concurrent Lists', 'Linguistic states, language policy & 1992 Panchayati Raj amendment'] },
            ],
          },
          {
            id: 'ap-ss10-c3',
            title: 'Gender, Religion and Caste',
            textbookRef: 'Civics Ch. 3',
            estimatedHours: 3,
            topics: [
              { id: 'ap-ss10-c3-t1', title: 'Secularism, Equal Representation & Social Diversity', concepts: ['Women’s political representation & Nari Shakti Vandan Adhiniyam', 'Constitutional secular state & caste reform'] },
            ],
          },
          {
            id: 'ap-ss10-c4',
            title: 'Political Parties',
            textbookRef: 'Civics Ch. 4',
            estimatedHours: 4,
            topics: [
              { id: 'ap-ss10-c4-t1', title: 'Party Systems, National & State Parties & Reforms', concepts: ['Functions of parties in democracy', 'ECI recognition criteria, challenges & anti-defection reforms'] },
            ],
          },
          {
            id: 'ap-ss10-c5',
            title: 'Outcomes of Democracy',
            textbookRef: 'Civics Ch. 5',
            estimatedHours: 3,
            topics: [
              { id: 'ap-ss10-c5-t1', title: 'Accountable, Responsive & Legitimate Government', concepts: ['Transparency (RTI), economic growth vs inequality reduction', 'Dignity and freedom of citizens'] },
            ],
          },
        ],
      },
      {
        id: 'ap-ss10-u4',
        title: 'Unit IV: Economics — Understanding Economic Development',
        chapters: [
          {
            id: 'ap-ss10-e1',
            title: 'Development',
            textbookRef: 'Economics Ch. 1',
            estimatedHours: 3,
            topics: [
              { id: 'ap-ss10-e1-t1', title: 'Income, Public Facilities & Sustainability (HDI)', concepts: ['Per capita income comparisons vs IMR, literacy & BMI', 'UNDP Human Development Report & groundwater sustainability'] },
            ],
          },
          {
            id: 'ap-ss10-e2',
            title: 'Sectors of the Indian Economy',
            textbookRef: 'Economics Ch. 2',
            estimatedHours: 4,
            topics: [
              { id: 'ap-ss10-e2-t1', title: 'Primary, Secondary, Tertiary, Organised & Unorganised Sectors', concepts: ['GDP calculation & disguised unemployment', 'MGNREGA 2005 & public vs private sector roles'] },
            ],
          },
          {
            id: 'ap-ss10-e3',
            title: 'Money and Credit',
            textbookRef: 'Economics Ch. 3',
            estimatedHours: 4,
            topics: [
              { id: 'ap-ss10-e3-t1', title: 'Modern Money, RBI, Terms of Credit & Self-Help Groups', concepts: ['Double coincidence of wants, demand deposits & cheques', 'Formal (bank/RBI) vs informal lenders, collateral & SHGs'] },
            ],
          },
          {
            id: 'ap-ss10-e4',
            title: 'Globalisation and the Indian Economy',
            textbookRef: 'Economics Ch. 4',
            estimatedHours: 4,
            topics: [
              { id: 'ap-ss10-e4-t1', title: 'MNCs, Liberalisation, WTO & Impact on India', concepts: ['Interlinking production across countries & FDI', 'Trade barriers, liberalisation (1991) & fair globalisation'] },
            ],
          },
          {
            id: 'ap-ss10-e5',
            title: 'Consumer Rights',
            textbookRef: 'Economics Ch. 5',
            estimatedHours: 3,
            topics: [
              { id: 'ap-ss10-e5-t1', title: 'COPRA, Consumer Forums & Quality Marks', concepts: ['Right to safety, information, choice & redressal', 'ISI, Agmark & Hallmark standards + three-tier consumer courts'] },
            ],
          },
        ],
      },
    ],
  },
  {
    subject: 'Telugu',
    board: 'AP SSC',
    classLevel: '10',
    academicYear: '2026-27',
    sourceAttribution: 'Verified: SCERT Andhra Pradesh / BSEAP 2026–27 (తెలుగు పరిమళం & రామాయణం)',
    textbookName: 'తెలుగు పరిమళం (ప్రథమ భాష) & రామాయణం ఉపవాచకం — AP SCERT Class X',
    units: [
      {
        id: 'ap-te10-u1',
        title: 'మొదటి విభాగం: పాఠ్యాంశాలు 1–6 (తెలుగు పరిమళం)',
        chapters: [
          {
            id: 'ap-te10-l1',
            title: '1. ప్రత్యక్ష దైవాలు & 2. బతుకు గంప',
            textbookRef: 'పాఠాలు 1–2',
            estimatedHours: 5,
            topics: [
              { id: 'ap-te10-l1-t1', title: 'ఇతిహాస పద్యం & కథానిక విశ్లేషణ', concepts: ['ఎఱ్ఱన రచనా శైలి — తల్లిదండ్రుల పట్ల భక్తి, గౌరవం', 'మూలింటి చంద్రకళ కథానిక — శ్రమ జీవన విలువలు'] },
              { id: 'ap-te10-l1-t2', title: 'పాఠ్యపుస్తక అభ్యాసాలు & సంధులు', concepts: ['సవర్ణదీర్ఘ, గుణ, యణాదేశ, త్రిక సంధులు', 'అవగాహన–ప్రతిస్పందన ప్రశ్నలు'] },
            ],
          },
          {
            id: 'ap-te10-l2',
            title: '3. శతక మాధుర్యం & 4. ఉపన్యాస కళ',
            textbookRef: 'పాఠాలు 3–4',
            estimatedHours: 5,
            topics: [
              { id: 'ap-te10-l2-t1', title: 'శతక పద్యాలు & వక్తృత్వ నైపుణ్యం', concepts: ['వివిధ శతక కవుల నైతిక పద్యాలు — ప్రతిపదార్థం, భావం', 'వాసిరెడ్డి సీతాదేవి వ్యాసం — ఉపన్యాస లక్షణాలు'] },
              { id: 'ap-te10-l2-t2', title: 'ఛందస్సు & సమాసాలు', concepts: ['ఉత్పలమాల, చంపకమాల, శార్దూలం, మత్తేభం పద్య లక్షణాలు', 'ద్వంద్వ, ద్విగు, తత్పురుష సమాసాలు'] },
            ],
          },
          {
            id: 'ap-te10-l3',
            title: '5. జలియన్ వాలాబాగ్ & 6. ప్రకృతి సందేశం',
            textbookRef: 'పాఠాలు 5–6',
            estimatedHours: 5,
            topics: [
              { id: 'ap-te10-l3-t1', title: 'ఖండకావ్యం & గేయ ప్రక్రియ', concepts: ['ఉమర్ అలీషా దేశభక్తి ఖండకావ్యం', 'వై.సి.వి. రెడ్డి ప్రకృతి సందేశం — పర్యావరణ స్పృహ'] },
              { id: 'ap-te10-l3-t2', title: 'అలంకారాలు & పర్యాయపదాలు', concepts: ['ఉపమ, ఉత్ప్రేక్ష, రూపక, అతిశయోక్తి అలంకారాలు', 'ప్రకృతి–వికృతులు, నానార్థాలు'] },
            ],
          },
        ],
      },
      {
        id: 'ap-te10-u2',
        title: 'రెండవ విభాగం: పాఠ్యాంశాలు 7–12 (తెలుగు పరిమళం)',
        chapters: [
          {
            id: 'ap-te10-l4',
            title: '7. చేజారిన బాల్యం & 8. జీవని',
            textbookRef: 'పాఠాలు 7–8',
            estimatedHours: 5,
            topics: [
              { id: 'ap-te10-l4-t1', title: 'వ్యాసం & కథా విశ్లేషణ', concepts: ['శీలా వీర్రాజు వ్యాసం — బాల్య అనుభూతులు', 'వి. చంద్రశేఖరరావు జీవని కథ — మానవీయ విలువలు'] },
              { id: 'ap-te10-l4-t2', title: 'వాక్య భేదాలు & వ్యుత్పత్త్యర్థాలు', concepts: ['కర్తరి–కర్మణి వాక్యాలు, ప్రత్యక్ష–పరోక్ష కథనం', 'జాతీయాలు మరియు సామెతలు'] },
            ],
          },
          {
            id: 'ap-te10-l5',
            title: '9. రాజధర్మం & 10. కన్యాశుల్కం',
            textbookRef: 'పాఠాలు 9–10',
            estimatedHours: 6,
            topics: [
              { id: 'ap-te10-l5-t1', title: 'ప్రబంధం & నాటక ప్రక్రియ', concepts: ['శ్రీకృష్ణదేవరాయల ఆముక్తమాల్యద రాజధర్మం', 'గురజాడ అప్పారావు కన్యాశుల్కం సామాజిక నాటకం'] },
              { id: 'ap-te10-l5-t2', title: 'కావ్య భాషా ప్రయోగాలు', concepts: ['సంధి విచ్ఛేదం, కందం–తేటగీతి–ఆటవెలది ఛందస్సు', 'సందర్భ సహిత వ్యాఖ్యలు'] },
            ],
          },
          {
            id: 'ap-te10-l6',
            title: '11. యుద్ధ విజేత & 12. సూక్తి సుధ',
            textbookRef: 'పాఠాలు 11–12',
            estimatedHours: 5,
            topics: [
              { id: 'ap-te10-l6-t1', title: 'వచన కవిత & సాహిత్య వ్యాసం', concepts: ['నేతల ప్రతాప్ కుమార్ యుద్ధ విజేత — శాంతి సందేశం', 'ఎస్. గంగప్ప సూక్తి సుధ — సుభాషిత విశ్లేషణ'] },
              { id: 'ap-te10-l6-t2', title: 'పాఠ్యపుస్తక అభ్యాసాలు', concepts: ['సృజనాత్మక వ్యక్తీకరణ, పదజాలం మరియు వ్యాకరణ అభ్యాసాలు'] },
            ],
          },
        ],
      },
      {
        id: 'ap-te10-u3',
        title: 'మూడవ విభాగం: ఉపవాచకం (రామాయణం), వ్యాకరణం & రచనా నైపుణ్యాలు',
        chapters: [
          {
            id: 'ap-te10-upavachakam',
            title: 'ఉపవాచకం: రామాయణం (బాల, అయోధ్య, అరణ్య, కిష్కింధ, సుందర, యుద్ధ కాండలు)',
            textbookRef: 'రామాయణం 6 కాండలు',
            estimatedHours: 7,
            topics: [
              { id: 'ap-te10-up1', title: 'బాల, అయోధ్య & అరణ్య కాండలు', concepts: ['రామజననం, విశ్వామిత్ర యాగరక్షణ, పితృవాక్య పరిపాలన', 'పంచవటి నివాసం, శూర్పణఖ వృత్తాంతం & సీతాపహరణం'] },
              { id: 'ap-te10-up2', title: 'కిష్కింధ, సుందర & యుద్ధ కాండలు', concepts: ['సుగ్రీవ మైత్రి, హనుమంతుని లంకా ప్రయాణం & సీతాన్వేషణ', 'రామరావణ యుద్ధం, ధర్మ విజయం, పాత్ర చిత్రణలు'] },
            ],
          },
          {
            id: 'ap-te10-grammar-writing',
            title: 'సంపూర్ణ వ్యాకరణం, అపరిచిత గద్యం–పద్యం & సృజనాత్మక రచన',
            textbookRef: 'వ్యాకరణం & రచన',
            estimatedHours: 6,
            topics: [
              { id: 'ap-te10-gw1', title: 'అపరిచిత గద్యం, పద్యం & వ్యక్తీకరణ', concepts: ['అపరిచిత గద్య/పద్య అవగాహన ప్రశ్నలు', 'లేఖా రచన (వ్యక్తిగత/అధికారిక), కరపత్రం, నినాదాలు, సంభాషణ, వ్యాసం'] },
            ],
          },
        ],
      },
    ],
  },
  {
    subject: 'Hindi',
    board: 'AP SSC',
    classLevel: '10',
    academicYear: '2026-27',
    sourceAttribution: 'Verified: SCERT Andhra Pradesh / BSEAP 2026–27 (सुगंध – 2 द्वितीय भाषा)',
    textbookName: 'सुगंध – 2 (द्वितीय भाषा) एवं उपवाचक — AP SCERT Class X',
    units: [
      {
        id: 'ap-hi10-u1',
        title: 'इकाई I और II (पाठ 1–6 — सुगंध-2)',
        chapters: [
          {
            id: 'ap-hi10-ch1',
            title: '1. बरसते बादल (कविता) & 2. ईदगाह (कहानी)',
            textbookRef: 'सुगंध-2 पाठ 1–2',
            estimatedHours: 5,
            topics: [
              { id: 'ap-hi10-ch1-t1', title: 'प्रकृति-चित्रण व बाल मनोविज्ञान', concepts: ['सुमित्रानंदन पंत — बरसते बादल का भावार्थ व प्रश्नोत्तर', 'प्रेमचंद — ईदगाह: हामिद का त्याग, चरित्र-चित्रण व अभ्यास'] },
            ],
          },
          {
            id: 'ap-hi10-ch2',
            title: '3. हम भारतवासी (कविता) & 4. कण-कण का अधिकारी (कविता)',
            textbookRef: 'सुगंध-2 पाठ 3–4',
            estimatedHours: 5,
            topics: [
              { id: 'ap-hi10-ch2-t1', title: 'विश्व-बंधुत्व एवं श्रम का महत्व', concepts: ['डॉ. आर. पी. निशंक — हम भारतवासी (शांति व एकता)', 'रामधारी सिंह दिनकर — कण-कण का अधिकारी (परिश्रम व न्याय)'] },
            ],
          },
          {
            id: 'ap-hi10-ch3',
            title: '5. लोकगीत (निबंध) & 6. अंतर्राष्ट्रीय स्तर पर हिंदी (पत्र)',
            textbookRef: 'सुगंध-2 पाठ 5–6',
            estimatedHours: 5,
            topics: [
              { id: 'ap-hi10-ch3-t1', title: 'भारतीय संस्कृति व हिंदी भाषा का प्रसार', concepts: ['भगवतशरण उपाध्याय — लोकगीतों के प्रकार व सांस्कृतिक महत्व', 'राजभाषा व विश्व भाषा के रूप में हिंदी का विकास, पत्र-शैली'] },
            ],
          },
        ],
      },
      {
        id: 'ap-hi10-u2',
        title: 'इकाई III और IV (पाठ 7–12 — सुगंध-2)',
        chapters: [
          {
            id: 'ap-hi10-ch4',
            title: '7. भक्ति पद (कविता) & 8. स्वराज्य की नींव (एकांकी)',
            textbookRef: 'सुगंध-2 पाठ 7–8',
            estimatedHours: 5,
            topics: [
              { id: 'ap-hi10-ch4-t1', title: 'भक्ति-काव्य व स्वतंत्रता-संग्राम एकांकी', concepts: ['रैदास एवं मीराबाई के भक्ति पद — भावार्थ व शब्दार्थ', 'विष्णु प्रभाकर — स्वराज्य की नींव: रानी लक्ष्मीबाई, जूही, मुंदर की देशभक्ति'] },
            ],
          },
          {
            id: 'ap-hi10-ch5',
            title: '9. दक्षिणी गंगा गोदावरी (यात्रा-वृत्तांत) & 10. नीति दोहे',
            textbookRef: 'सुगंध-2 पाठ 9–10',
            estimatedHours: 5,
            topics: [
              { id: 'ap-hi10-ch5-t1', title: 'गोदावरी वर्णन एवं नैतिक दोहे', concepts: ['काका कालेलकर — गोदावरी नदी का प्राकृतिक व ऐतिहासिक सौंदर्य', 'रहीम व बिहारी के नीति दोहे — जीवन-मूल्य एवं व्याख्या'] },
            ],
          },
          {
            id: 'ap-hi10-ch6',
            title: '11. जल ही जीवन है & 12. धरती के सवाल, अंतरिक्ष के जवाब',
            textbookRef: 'सुगंध-2 पाठ 11–12',
            estimatedHours: 5,
            topics: [
              { id: 'ap-hi10-ch6-t1', title: 'पर्यावरण संरक्षण एवं अंतरिक्ष विज्ञान', concepts: ['जल संरक्षण का महत्व व वैज्ञानिक जागरूकता', 'अंतरिक्ष अनुसंधान व डॉ. ए.पी.जे. अब्दुल कलाम से संवाद'] },
            ],
          },
        ],
      },
      {
        id: 'ap-hi10-u3',
        title: 'उपवाचक, पठन हेतु, व्याकरण एवं रचनात्मक लेखन',
        chapters: [
          {
            id: 'ap-hi10-upavachak',
            title: 'उपवाचक एवं पठन हेतु (शांति की राह में, दो कलाकार, यह रास्ता कहाँ जाता है?, उलझन)',
            textbookRef: 'उपवाचक व पठन हेतु',
            estimatedHours: 5,
            topics: [
              { id: 'ap-hi10-up1', title: 'पूरक पाठ सारांश व चरित्र-चित्रण', concepts: ['मन्नू भंडारी — दो कलाकार (चित्रा और अरुणा)', 'शांति की राह में (नेल्सन मंडेला, मदर टेरेसा)', 'यह रास्ता कहाँ जाता है? एवं उलझन अभ्यास प्रश्न'] },
            ],
          },
          {
            id: 'ap-hi10-grammar-writing',
            title: 'हिन्दी व्याकरण, अपठित गद्यांश, पत्र व निबंध-लेखन',
            textbookRef: 'व्याकरण व रचना',
            estimatedHours: 6,
            topics: [
              { id: 'ap-hi10-gw1', title: 'व्याकरण एवं लेखन कौशल', concepts: ['संधि, समास, उपसर्ग-प्रत्यय, काल, कारक, वाच्य, पर्यायवाची-विलोम, मुहावरे', 'अपठित गद्यांश/पद्यांश, औपचारिक-अनौपचारिक पत्र व निबंध-लेखन'] },
            ],
          },
        ],
      },
    ],
  },
  {
    subject: 'English',
    board: 'AP SSC',
    classLevel: '10',
    academicYear: '2026-27',
    sourceAttribution: 'Verified: SCERT Andhra Pradesh / BSEAP (AP SSC English 2026–27)',
    textbookName: 'First Flight, Footprints Without Feet & Words and Expressions – II (AP SCERT 2026–27)',
    units: [
      {
        id: 'ap-eng10-prose',
        title: 'Part I — First Flight: Prose Lessons (Chapters 1–9)',
        chapters: [
          {
            id: 'ap-eng10-p1',
            title: 'Prose Ch. 1–2: A Letter to God & Nelson Mandela: Long Walk to Freedom',
            textbookRef: 'First Flight Ch. 1–2',
            estimatedHours: 5,
            topics: [
              { id: 'ap-eng10-p1-t1', title: 'A Letter to God (G.L. Fuentes)', concepts: ['Faith, situational irony & character sketch of Lencho and Postmaster', 'Thinking about the Text & Metaphor exercises'] },
              { id: 'ap-eng10-p1-t2', title: 'Nelson Mandela: Long Walk to Freedom', concepts: ['Apartheid, twin obligations & courage over fear', 'Idioms, collocations & noun modifiers from textbook exercises'] },
            ],
          },
          {
            id: 'ap-eng10-p2',
            title: 'Prose Ch. 3–4: Two Stories about Flying & From the Diary of Anne Frank',
            textbookRef: 'First Flight Ch. 3–4',
            estimatedHours: 5,
            topics: [
              { id: 'ap-eng10-p2-t1', title: 'His First Flight & The Black Aeroplane', concepts: ['Overcoming fear (Liam O’Flaherty) & mystery rescue (Frederick Forsyth)', 'Descriptive expressions for flight and weather'] },
              { id: 'ap-eng10-p2-t2', title: 'From the Diary of Anne Frank', concepts: ['Anne’s bond with Kitty, Mr. Keesing’s essays & WWII diary context', 'Compound words, phrasal verbs & diary format'] },
            ],
          },
          {
            id: 'ap-eng10-p3',
            title: 'Prose Ch. 5–6: Glimpses of India & Mijbil the Otter',
            textbookRef: 'First Flight Ch. 5–6',
            estimatedHours: 5,
            topics: [
              { id: 'ap-eng10-p3-t1', title: 'Glimpses of India (Baker from Goa, Coorg & Tea from Assam)', concepts: ['Portuguese bakery heritage, Kodava bravery & tea legends', 'Travelogue comprehension & cultural vocabulary'] },
              { id: 'ap-eng10-p3-t2', title: 'Mijbil the Otter (Gavin Maxwell)', concepts: ['Human–animal companionship & Camusfearna observations', 'Phrasal verbs & noun-verb usage in textbook exercises'] },
            ],
          },
          {
            id: 'ap-eng10-p4',
            title: 'Prose Ch. 7–9: Madam Rides the Bus, The Sermon at Benares & The Proposal',
            textbookRef: 'First Flight Ch. 7–9',
            estimatedHours: 6,
            topics: [
              { id: 'ap-eng10-p4-t1', title: 'Madam Rides the Bus & The Sermon at Benares', concepts: ['Valli’s independence & first encounter with mortality', 'Kisa Gotami, Buddha’s mustard-seed parable & detachment'] },
              { id: 'ap-eng10-p4-t2', title: 'The Proposal (Anton Chekhov — Play)', concepts: ['Farce, Lomov–Natalya–Chubukov quarrels over Oxen Meadows & dogs', 'Reported speech & stage-dialogue exercises'] },
            ],
          },
        ],
      },
      {
        id: 'ap-eng10-poetry',
        title: 'Part II — First Flight: Poetry (All 10 Poems)',
        chapters: [
          {
            id: 'ap-eng10-poem1',
            title: 'Poems 1–5: Dust of Snow, Fire and Ice, A Tiger in the Zoo, How to Tell Wild Animals & The Ball Poem',
            textbookRef: 'First Flight Poems 1–5',
            estimatedHours: 5,
            topics: [
              { id: 'ap-eng10-poem1-t1', title: 'Symbolism, Irony & Poetic Devices (Poems 1–3)', concepts: ['Robert Frost: Dust of Snow & Fire and Ice (symbolism, rhyme scheme)', 'Leslie Norris: A Tiger in the Zoo (confinement vs wild contrast)'] },
              { id: 'ap-eng10-poem1-t2', title: 'Humour & Metaphor of Loss (Poems 4–5)', concepts: ['Carolyn Wells: How to Tell Wild Animals (humorous poetic license)', 'John Berryman: The Ball Poem (epistemology of loss & responsibility)'] },
            ],
          },
          {
            id: 'ap-eng10-poem2',
            title: 'Poems 6–10: Amanda!, The Trees, Fog, The Tale of Custard the Dragon & For Anne Gregory',
            textbookRef: 'First Flight Poems 6–10',
            estimatedHours: 5,
            topics: [
              { id: 'ap-eng10-poem2-t1', title: 'Parenting, Nature & Imagery (Poems 6–8)', concepts: ['Robin Klein: Amanda! (parental nagging vs freedom)', 'Adrienne Rich: The Trees (extended metaphor) & Carl Sandburg: Fog (haiku-like imagery)'] },
              { id: 'ap-eng10-poem2-t2', title: 'Ballad & Inner Beauty (Poems 9–10)', concepts: ['Ogden Nash: The Tale of Custard the Dragon (ballad, irony, alliteration)', 'W.B. Yeats: For Anne Gregory (inner character vs outward appearance)'] },
            ],
          },
        ],
      },
      {
        id: 'ap-eng10-supp',
        title: 'Part III — Footprints Without Feet: Supplementary Reader (Chapters 1–9)',
        chapters: [
          {
            id: 'ap-eng10-s1',
            title: 'Supplementary Ch. 1–4: A Triumph of Surgery, The Thief’s Story, The Midnight Visitor & A Question of Trust',
            textbookRef: 'Footprints Without Feet Ch. 1–4',
            estimatedHours: 5,
            topics: [
              { id: 'ap-eng10-s1-t1', title: 'Character & Plot Twists (Ch. 1–2)', concepts: ['Tricki’s recovery under Dr. Herriot (over-indulgence vs discipline)', 'Hari Singh & Anil’s trust in Ruskin Bond’s The Thief’s Story'] },
              { id: 'ap-eng10-s1-t2', title: 'Presence of Mind & Irony (Ch. 3–4)', concepts: ['Ausable outwitting Max with the imaginary balcony (The Midnight Visitor)', 'Horace Danby outsmarted by the lady in red (A Question of Trust)'] },
            ],
          },
          {
            id: 'ap-eng10-s2',
            title: 'Supplementary Ch. 5–9: Footprints Without Feet, The Making of a Scientist, The Necklace, Bholi & The Book That Saved the Earth',
            textbookRef: 'Footprints Without Feet Ch. 5–9',
            estimatedHours: 6,
            topics: [
              { id: 'ap-eng10-s2-t1', title: 'Science Ethics & Pride (Ch. 5–7)', concepts: ['Griffin’s misuse of invisibility (H.G. Wells)', 'Richard Ebright’s scientific curiosity & Matilda Loisel’s borrowed necklace'] },
              { id: 'ap-eng10-s2-t2', title: 'Empowerment & Satire (Ch. 8–9)', concepts: ['Bholi’s transformation through education (K.A. Abbas)', 'Think-Tank, Noodle & Mother Goose in The Book That Saved the Earth'] },
            ],
          },
        ],
      },
      {
        id: 'ap-eng10-grammar',
        title: 'Part IV — AP SSC Grammar & Vocabulary (Section B & Words and Expressions – II)',
        chapters: [
          {
            id: 'ap-eng10-g1',
            title: 'Tenses, Subject-Verb Concord, Modals & Determiners',
            textbookRef: 'AP SSC Grammar Core',
            estimatedHours: 5,
            topics: [
              { id: 'ap-eng10-g1-t1', title: 'Verb Forms & Agreement Accuracy', concepts: ['Sequence of tenses & conditional sentences', 'Subject-verb concord, modals (obligation/probability) & determiners'] },
            ],
          },
          {
            id: 'ap-eng10-g2',
            title: 'Reported Speech, Active–Passive Voice, Clauses & Editing',
            textbookRef: 'AP SSC Section B Grammar',
            estimatedHours: 6,
            topics: [
              { id: 'ap-eng10-g2-t1', title: 'Sentence Transformation & Error Correction', concepts: ['Direct to indirect speech (statements, questions, commands)', 'Active & passive voice, relative/noun/adverbial clauses, question tags & prepositions'] },
              { id: 'ap-eng10-g2-t2', title: 'Contextual Vocabulary & Textbook Exercises', concepts: ['Synonyms, antonyms, phrasal verbs, idioms, one-word substitutions, prefixes/suffixes & editing passages'] },
            ],
          },
        ],
      },
      {
        id: 'ap-eng10-writing',
        title: 'Part V — Writing Skills, Reading Comprehension & Composition (AP SSC Sections A & C)',
        chapters: [
          {
            id: 'ap-eng10-w1',
            title: 'Reading Comprehension, Note-Making & Data Interpretation',
            textbookRef: 'AP SSC Section A & Workbook',
            estimatedHours: 5,
            topics: [
              { id: 'ap-eng10-w1-t1', title: 'Unseen Passages, Poem Stanzas & Visual Data', concepts: ['Prose, poetry & supplementary reading comprehension extracts', 'Interpreting pie charts, bar graphs, tables, tree diagrams & note-making summaries'] },
            ],
          },
          {
            id: 'ap-eng10-w2',
            title: 'Creative Expression: Letters, Conversation, Diary, Speech, Description & Analytical Writing',
            textbookRef: 'AP SSC Section C & Writing Skills',
            estimatedHours: 6,
            topics: [
              { id: 'ap-eng10-w2-t1', title: 'Discourses & Functional Composition', concepts: ['Conversation/dialogue writing & character diary entries', 'Formal letters (Editor, complaint, inquiry, order), informal letters & speech scripts'] },
              { id: 'ap-eng10-w2-t2', title: 'Descriptions, Biographical Sketches & Paragraphs', concepts: ['Descriptive writing, biographical sketches, story writing & 100–120 word analytical paragraphs'] },
            ],
          },
        ],
      },
    ],
  },
];

const ALL_SYLLABI: SubjectSyllabus[] = [...CORE_SYLLABI, ...STATE_AND_NCERT_SYLLABI];

function mapSubjectAlias(subject: string): string {
  const lower = subject.toLowerCase();
  if (lower === 'science and technology') return 'Science';
  if (lower === 'social studies' || lower === 'social sciences') return 'Social Science';
  if (lower === 'life science' || lower === 'botany' || lower === 'zoology') return 'Biology';
  if (lower === 'english core') return 'English';
  return subject;
}

export function getSyllabiForStudent(
  board: EducationBoard,
  classLevel: ClassLevel,
  selectedSubjects: string[],
  competitiveMode: CompetitiveMode,
  academicYear = getCurrentAcademicYear()
): SubjectSyllabus[] {
  const subjects = selectedSubjects.length > 0 ? selectedSubjects : ['Mathematics', 'Science'];
  return subjects.map((subject) => {
    const meta = getVerifiedSubjectMetadata(board, classLevel, subject);
    const exactMatch = ALL_SYLLABI.find(
      (s) =>
        s.board.toLowerCase() === board.toLowerCase() &&
        s.subject.toLowerCase() === subject.toLowerCase() &&
        s.classLevel === classLevel
    );
    if (exactMatch) {
      return {
        ...exactMatch,
        academicYear,
        competitiveTag: competitiveMode !== 'None' ? competitiveMode : exactMatch.competitiveTag,
        ...meta,
      };
    }

    // Never invent or copy another board's chapters if the 2026-27 syllabus for this board/class/subject is unverified
    if (meta.verificationStatus === 'unverified') {
      return {
        subject,
        board,
        classLevel,
        academicYear,
        sourceAttribution: `${meta.officialAuthority} (${meta.officialSourceUrl})`,
        textbookName: `${board} Class ${classLevel} ${subject}`,
        competitiveTag: competitiveMode !== 'None' ? competitiveMode : undefined,
        ...meta,
        unverifiedMessage: '2026–27 syllabus not yet officially verified.',
        units: [],
      };
    }

    // Build board- and class-specific updated curriculum (never mix with another board's state syllabus)
    const builtUpdated = buildUpdatedCurriculumSyllabus({
      board,
      classLevel,
      subject,
      academicYear,
      competitiveMode,
    });

    // Only reuse canonical CBSE NCERT rich pack when the selected board IS CBSE or NIOS (NCERT-based)
    const mappedSubject = mapSubjectAlias(subject);
    if (board === 'CBSE' || board === 'NIOS') {
      const sameClassMatch = ALL_SYLLABI.find(
        (s) =>
          s.classLevel === classLevel &&
          s.board === 'CBSE' &&
          (s.subject.toLowerCase() === subject.toLowerCase() || s.subject.toLowerCase() === mappedSubject.toLowerCase())
      );
      if (
        sameClassMatch &&
        builtUpdated.units.reduce((n, u) => n + u.chapters.length, 0) <
          sameClassMatch.units.reduce((n, u) => n + u.chapters.length, 0)
      ) {
        return {
          ...sameClassMatch,
          subject,
          board,
          academicYear,
          sourceAttribution:
            board === 'CBSE'
              ? sameClassMatch.sourceAttribution
              : getStateBoardFallbackAttribution(board, classLevel, academicYear),
          textbookName: board === 'CBSE' ? sameClassMatch.textbookName : `${board} ${subject} Class ${classLevel}`,
          competitiveTag: competitiveMode !== 'None' ? competitiveMode : sameClassMatch.competitiveTag,
          ...meta,
        };
      }
    }

    return {
      ...builtUpdated,
      ...meta,
    };
  });
}

// Explicitly labeled Demonstration Mode datasets (never presented as real user data)
export const DEMO_SCHOOL: School = {
  id: 'demo-sunrise-public-school',
  name: 'Sunrise Public Academy (Demo School)',
  city: 'Hyderabad',
  state: 'Telangana',
  country: 'India',
  board: 'CBSE',
  verificationCode: 'SUNRISE-10A',
  createdBy: 'demo-teacher',
  verified: true,
};

export const DEMO_PROFILE: UserProfile = {
  uid: 'demo-student-uid',
  email: 'demo.student@studysphere.local',
  displayName: 'Aarav Sharma (Demo)',
  nickname: 'CosmicScholar',
  role: 'student',
  country: 'India',
  board: 'CBSE',
  classLevel: '10',
  academicYear: '2026-27',
  schoolId: DEMO_SCHOOL.id,
  schoolName: DEMO_SCHOOL.name,
  section: 'A',
  preferredLanguage: 'English',
  subjects: ['Mathematics', 'Science', 'Social Science', 'English', 'Hindi', 'Reasoning'],
  competitiveMode: 'Foundation',
  avatarConfig: {
    hairstyle: 'classic',
    hairColor: '#1e293b',
    skinTone: '#f1c27d',
    outfit: 'blazer',
    outfitColor: '#4f46e5',
    accessory: 'headphones',
    background: 'nebula_glow',
    frame: 'standard',
  },
  themePreferences: {
    mode: 'dark',
    preset: 'cosmic',
    accent: 'indigo',
    fontSize: 'base',
    showStreakWidget: true,
    showRankWidget: true,
    showGardenWidget: true,
  },
  parentConsent: true,
  parentLinkCode: 'SSAARV26',
  linkedChildrenUids: ['demo-student-uid'],
  teachingClasses: ['9', '10'],
  teachingSections: ['A', 'B'],
  teachingSubjects: ['Mathematics', 'Science'],
  xp: 0,
  weeklyXp: 0,
  monthlyXp: 0,
  level: 1,
  sphereCoins: 160,
  lifetimeCoinsEarned: 160,
  unlockedItemIds: ['acc_headphones', 'bg_nebula_glow'],
  leaderboardVisible: true,
  improvementScore: 30,
  squadId: 'squad_newton_novas',
  squadName: 'Newton Novas',
  streakDays: 6,
  lastStudyDate: new Date().toISOString().slice(0, 10),
  targetExamDate: new Date(Date.now() + 45 * 86_400_000).toISOString().slice(0, 10),
  targetExamName: 'Class 10 Final Board Exams',
  targetPercentage: 95,
  syllabusConfirmed: false,
  customSyllabusTopicsNote: 'Focusing on 95%+ across all 6 subjects: balancing Social Science, Hindi & Reasoning alongside Mathematics and Science.',
};

export const DEMO_LEADERBOARD: PublicProfile[] = [
  {
    uid: 'demo-peer-1',
    displayName: 'Ananya Verma',
    nickname: 'OrbitAce',
    avatarConfig: {
      hairstyle: 'ponytail',
      hairColor: '#3b2416',
      skinTone: '#e0ac69',
      outfit: 'lab_coat',
      outfitColor: '#0ea5e9',
      accessory: 'glasses',
      background: 'aurora_sky',
      frame: 'emerald_orbit',
    },
    board: 'CBSE',
    classLevel: '10',
    academicYear: '2026-27',
    schoolId: DEMO_SCHOOL.id,
    section: 'A',
    xp: 0,
    weeklyXp: 0,
    monthlyXp: 0,
    level: 1,
    streakDays: 9,
    subjectXp: { Mathematics: 0, Science: 0, 'Social Science': 0, English: 0, Hindi: 0, Reasoning: 0 },
    badgesCount: 7,
    improvementScore: 45,
    squadId: 'squad_newton_novas',
    squadName: 'Newton Novas',
    leaderboardVisible: true,
    isOnline: true,
    lastActiveMs: Date.now(),
  },
  {
    uid: 'demo-student-uid',
    displayName: 'Aarav Sharma (Demo)',
    nickname: 'CosmicScholar',
    avatarConfig: {
      hairstyle: 'classic',
      hairColor: '#1e293b',
      skinTone: '#f1c27d',
      outfit: 'blazer',
      outfitColor: '#4f46e5',
      accessory: 'headphones',
      background: 'nebula_glow',
      frame: 'standard',
    },
    board: 'CBSE',
    classLevel: '10',
    academicYear: '2026-27',
    schoolId: DEMO_SCHOOL.id,
    section: 'A',
    xp: 0,
    weeklyXp: 0,
    monthlyXp: 0,
    level: 1,
    streakDays: 6,
    subjectXp: { Mathematics: 0, Science: 0, 'Social Science': 0, English: 0, Hindi: 0, Reasoning: 0 },
    badgesCount: 5,
    improvementScore: 30,
    squadId: 'squad_newton_novas',
    squadName: 'Newton Novas',
    leaderboardVisible: true,
    isOnline: true,
    lastActiveMs: Date.now(),
  },
  {
    uid: 'demo-peer-2',
    displayName: 'Rohan Kulkarni',
    nickname: 'NewtonPulse',
    avatarConfig: {
      hairstyle: 'spiky',
      hairColor: '#1e293b',
      skinTone: '#c68642',
      outfit: 'hoodie',
      outfitColor: '#10b981',
      accessory: 'star_pin',
      background: 'indigo_grid',
      frame: 'silver_spark',
    },
    board: 'CBSE',
    classLevel: '10',
    academicYear: '2026-27',
    schoolId: DEMO_SCHOOL.id,
    section: 'B',
    xp: 0,
    weeklyXp: 0,
    monthlyXp: 0,
    level: 1,
    streakDays: 5,
    subjectXp: { Mathematics: 0, Science: 0, 'Social Science': 0, English: 0, Hindi: 0, Reasoning: 0 },
    badgesCount: 6,
    improvementScore: 35,
    squadId: 'squad_ramanujan_rays',
    squadName: 'Ramanujan Rays',
    leaderboardVisible: true,
    isOnline: true,
    lastActiveMs: Date.now(),
  },
  {
    uid: 'demo-peer-3',
    displayName: 'Meera Nair',
    nickname: 'PrismMind',
    avatarConfig: {
      hairstyle: 'bob',
      hairColor: '#3b2416',
      skinTone: '#8d5524',
      outfit: 'cricket_jersey',
      outfitColor: '#e11d48',
      accessory: 'none',
      background: 'sunset_campus',
      frame: 'standard',
    },
    board: 'CBSE',
    classLevel: '10',
    academicYear: '2026-27',
    schoolId: DEMO_SCHOOL.id,
    section: 'A',
    xp: 0,
    weeklyXp: 0,
    monthlyXp: 0,
    level: 1,
    streakDays: 4,
    subjectXp: { Mathematics: 0, Science: 0, 'Social Science': 0, English: 0, Hindi: 0, Reasoning: 0 },
    badgesCount: 4,
    improvementScore: 25,
    squadId: 'squad_newton_novas',
    squadName: 'Newton Novas',
    leaderboardVisible: true,
    isOnline: false,
    lastActiveMs: Date.now() - 24 * 60_000,
  },
];

export const DEMO_ANNOUNCEMENTS: SchoolAnnouncement[] = [
  {
    id: 'demo-ann-1',
    schoolId: DEMO_SCHOOL.id,
    title: 'Class 10A Weekly Optics & Quadratic Practice Assessment',
    body: 'Complete both daily chapter tests for Light — Reflection and Refraction and Quadratic Equations before Friday 6:00 PM. Handwritten solution uploads are encouraged for step-marking practice.',
    type: 'assignment',
    subject: 'Science',
    classLevel: '10',
    section: 'A',
    dueDate: '2026-12-06',
    authorId: 'demo-teacher',
    authorName: 'Mrs. Kavitha Rao (Faculty)',
  },
];

export const FORMULA_LIBRARY: Array<{ subject: string; topic: string; formula: string; meaning: string }> = [
  { subject: 'Mathematics', topic: 'Quadratic Equations', formula: 'x = (-b ± √(b² - 4ac)) / 2a', meaning: 'Roots of ax² + bx + c = 0; discriminant D = b² - 4ac determines real roots.' },
  { subject: 'Mathematics', topic: 'Arithmetic Progressions', formula: 'Sn = (n/2) × [2a + (n - 1)d]', meaning: 'Sum of first n terms with first term a and common difference d.' },
  { subject: 'Mathematics', topic: 'Trigonometry', formula: 'sin²θ + cos²θ = 1', meaning: 'Pythagorean trigonometric identity valid for all real angles θ.' },
  { subject: 'Science', topic: 'Light (Optics)', formula: '1/f = 1/v + 1/u', meaning: 'Mirror formula relating focal length f, image distance v, and object distance u.' },
  { subject: 'Science', topic: 'Electricity', formula: 'V = I × R  |  H = I²Rt', meaning: 'Ohm’s law and Joule’s law of heating in a resistor of resistance R.' },
  { subject: 'Physics', topic: 'Kinematics', formula: 's = ut + ½at²', meaning: 'Displacement under uniform acceleration a over time t.' },
  { subject: 'Chemistry', topic: 'Electrochemistry', formula: 'E_cell = E°_cell - (0.059/n) log Q', meaning: 'Nernst equation at 298 K relating cell potential to reaction quotient Q.' },
];

export const DEMO_NOTES: StudyNote[] = [
  {
    id: 'demo-note-1',
    uid: 'demo-student-uid',
    title: 'Snell’s Law & Sign Convention Quick Summary',
    subject: 'Science',
    chapter: 'Light — Reflection and Refraction',
    type: 'summary',
    content:
      'Always measure distances from the pole (mirror) or optical centre (lens). Distances along incident light are positive; opposite to incident light are negative. Concave mirror focal length is negative; convex mirror focal length is positive.',
  },
  {
    id: 'demo-note-2',
    uid: 'demo-student-uid',
    title: 'Quadratic Discriminant Flashcards',
    subject: 'Mathematics',
    chapter: 'Quadratic Equations',
    type: 'flashcard',
    content: 'Key root nature rules for board numericals.',
    flashcards: [
      { front: 'When D = b² - 4ac > 0', back: 'Two distinct real roots exist.' },
      { front: 'When D = b² - 4ac = 0', back: 'Two equal real roots (x = -b / 2a).' },
      { front: 'When D = b² - 4ac < 0', back: 'No real roots (complex conjugate roots).' },
    ],
  },
];

export const BADGE_CATALOG = [
  { id: 'first_exam', title: 'First Exam Explorer', description: 'Complete your first daily chapter examination.' },
  { id: 'deep_thinker', title: 'Understand, Don’t Memorise', description: 'Score 75%+ on a Teach-Back conceptual mastery check.' },
  { id: 'sharp_shooter', title: '90% Mastery Scholar', description: 'Score 90% or higher on an evaluated examination.' },
  { id: 'consistent_orbit', title: 'Steady Orbit', description: 'Maintain a 5-day learning streak without cramming.' },
  { id: 'revision_hero', title: 'Weakness Conqueror', description: 'Complete 3 targeted revision tasks from the Weakness Detector.' },
  { id: 'handwritten_pro', title: 'Paper-to-AI Pioneer', description: 'Submit and evaluate a handwritten answer sheet photograph.' },
  { id: 'maths_master', title: 'Maths Master', description: 'Score 85%+ in Mathematics or clear Maths World Stage 3.' },
  { id: 'science_star', title: 'Science Star', description: 'Score 80%+ in Science or clear Science World Stage 3.' },
  { id: 'reading_champion', title: 'Reading Champion', description: 'Build 3+ study notes or master English World.' },
  { id: 'quiz_champion', title: 'Quiz Champion', description: 'Win a Live Quiz Battle or finish 3+ evaluated exams.' },
  { id: 'consistency_champion', title: 'Consistency Champion', description: 'Maintain a 5+ day streak with 3+ completed planner tasks.' },
  { id: 'perfect_score', title: 'Perfect Score', description: 'Score 95%+ in an evaluated exam or 3/3 in an Adventure Stage.' },
  { id: 'fast_learner', title: 'Fast Learner', description: 'Complete 2+ syllabus chapters or 3+ Learning Adventure stages.' },
  { id: 'improvement_star', title: 'Improvement Star', description: 'Boost earlier scores and turn weak chapters into strengths.' },
  { id: 'study_legend', title: 'Study Legend', description: 'Reach Level 5+ with at least 4 distinct achievement badges.' },
];

function demoDateOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const DEMO_STUDY_PLANS: StudyPlanItem[] = [
  {
    id: 'demo-plan-1',
    uid: DEMO_PROFILE.uid,
    date: demoDateOffset(0),
    startTime: '17:00',
    durationMinutes: 45,
    subject: 'Science',
    chapterTitle: 'Light — Reflection and Refraction (Sign Convention)',
    taskType: 'revision',
    completed: false,
    source: 'ai',
  },
  {
    id: 'demo-plan-2',
    uid: DEMO_PROFILE.uid,
    date: demoDateOffset(0),
    startTime: '18:00',
    durationMinutes: 35,
    subject: 'Mathematics',
    chapterTitle: 'Quadratic Equations Daily Chapter Test',
    taskType: 'daily_exam',
    completed: true,
    source: 'ai',
  },
  {
    id: 'demo-plan-3',
    uid: DEMO_PROFILE.uid,
    date: demoDateOffset(1),
    startTime: '16:30',
    durationMinutes: 50,
    subject: 'Mathematics',
    chapterTitle: 'Real Numbers — Fundamental Theorem Practice',
    taskType: 'practice',
    completed: true,
    source: 'ai',
  },
  {
    id: 'demo-plan-4',
    uid: DEMO_PROFILE.uid,
    date: demoDateOffset(2),
    startTime: '17:30',
    durationMinutes: 40,
    subject: 'English',
    chapterTitle: 'Reported Speech & Analytical Paragraph',
    taskType: 'learn',
    completed: true,
    source: 'ai',
  },
  {
    id: 'demo-plan-5',
    uid: DEMO_PROFILE.uid,
    date: demoDateOffset(3),
    startTime: '18:00',
    durationMinutes: 45,
    subject: 'Social Science',
    chapterTitle: 'Nationalism in India Timeline Map',
    taskType: 'revision',
    completed: true,
    source: 'ai',
  },
  {
    id: 'demo-plan-6',
    uid: DEMO_PROFILE.uid,
    date: demoDateOffset(4),
    startTime: '17:00',
    durationMinutes: 60,
    subject: 'Science',
    chapterTitle: 'Chemical Reactions & Balancing Practice',
    taskType: 'exam_prep',
    completed: true,
    source: 'ai',
  },
  {
    id: 'demo-plan-7',
    uid: DEMO_PROFILE.uid,
    date: demoDateOffset(5),
    startTime: '19:00',
    durationMinutes: 35,
    subject: 'Mathematics',
    chapterTitle: 'Polynomials Zeroes & Graph Analysis',
    taskType: 'daily_exam',
    completed: true,
    source: 'ai',
  },
];

export const DEMO_EXAMS: ExamRecord[] = [
  {
    id: 'demo-exam-1',
    uid: DEMO_PROFILE.uid,
    subject: 'Mathematics',
    chapters: ['Real Numbers', 'Polynomials'],
    mode: 'online',
    difficulty: 'Board Standard',
    totalMarks: 25,
    durationMinutes: 30,
    paperTitle: 'Class 10 Mathematics — Real Numbers & Polynomials Assessment',
    instructions: 'Show clear step-by-step reasoning for all derivations.',
    questions: [
      {
        id: 'q1',
        number: 1,
        type: 'mcq',
        prompt: 'If HCF(306, 657) = 9, what is LCM(306, 657)?',
        marks: 2,
        options: ['22338', '22330', '18540', '20106'],
        correctAnswer: '22338',
        markingScheme: 'HCF × LCM = a × b => LCM = (306 × 657)/9 = 22338.',
        conceptTag: 'HCF and LCM via prime powers',
      },
      {
        id: 'q2',
        number: 2,
        type: 'short',
        prompt: 'Find the zeroes of x² - 7x + 12 and verify the relation with coefficients.',
        marks: 5,
        correctAnswer: 'Zeroes are 3 and 4; sum = 7 = -b/a, product = 12 = c/a.',
        markingScheme: '2 marks factorisation, 3 marks verification.',
        conceptTag: 'Zeroes and Coefficients',
      },
    ],
    provisionalMarks: 22,
    percentage: 88,
    status: 'evaluated',
    createdAt: demoDateOffset(2),
    evaluation: {
      totalMarks: 25,
      marksObtained: 22,
      percentage: 88,
      overallFeedback: 'Strong conceptual grasp of prime factorisation and polynomial identities. Minor arithmetic slip on the final verification step.',
      handwritingFlagged: false,
      improvementSuggestions: [
        'Double-check signs when comparing -b/a in quadratic coefficient verification.',
        'Attempt one proof-by-contradiction irrationality problem daily.',
      ],
      chapterPerformance: [
        { chapterOrConcept: 'Real Numbers', marksObtained: 12, totalMarks: 13, masteryStatus: 'Strong' },
        { chapterOrConcept: 'Polynomials', marksObtained: 10, totalMarks: 12, masteryStatus: 'Strong' },
      ],
      questionResults: [
        {
          questionNumber: 1,
          status: 'correct',
          marksAwarded: 2,
          maxMarks: 2,
          detectedAnswerSummary: '22338',
          feedback: 'Exact application of HCF × LCM product identity.',
          handwritingUnclear: false,
        },
        {
          questionNumber: 2,
          status: 'partial',
          marksAwarded: 4,
          maxMarks: 5,
          detectedAnswerSummary: 'Zeroes 3 and 4; sum 7',
          feedback: 'Factorisation is clean; remember to explicitly show product c/a = 12/1.',
          conceptualMistake: 'Incomplete coefficient verification',
          handwritingUnclear: false,
        },
      ],
      isProvisional: true,
      evaluatedAt: demoDateOffset(2),
    },
  },
  {
    id: 'demo-exam-2',
    uid: DEMO_PROFILE.uid,
    subject: 'Science',
    chapters: ['Light — Reflection and Refraction', 'Electricity'],
    mode: 'written',
    difficulty: 'Board Standard',
    totalMarks: 25,
    durationMinutes: 35,
    paperTitle: 'Class 10 Science — Optics & Ohm’s Law Written Practice',
    instructions: 'Include ray diagrams and SI units with every numerical.',
    questions: [
      {
        id: 'q1',
        number: 1,
        type: 'numerical',
        prompt: 'An object is placed 20 cm in front of a concave mirror of focal length 15 cm. Find image distance v.',
        marks: 5,
        correctAnswer: 'v = -60 cm (real and inverted)',
        markingScheme: '1/v = 1/f - 1/u = -1/15 + 1/20 = -1/60.',
        conceptTag: 'Mirror formula sign convention',
      },
    ],
    provisionalMarks: 15,
    percentage: 60,
    status: 'evaluated',
    createdAt: demoDateOffset(1),
    evaluation: {
      totalMarks: 25,
      marksObtained: 15,
      percentage: 60,
      overallFeedback: 'Good Ohm’s law numerical accuracy, but mirror formula sign convention (negative u and negative f for concave mirrors) needs revision.',
      handwritingFlagged: false,
      improvementSuggestions: [
        'Draw the Cartesian sign diagram before substituting u and f into 1/v + 1/u = 1/f.',
        'Always write SI units (Ω, A, cm, D) in final numerical answers.',
      ],
      chapterPerformance: [
        { chapterOrConcept: 'Light — Reflection & Refraction', marksObtained: 6, totalMarks: 13, masteryStatus: 'Needs Revision' },
        { chapterOrConcept: 'Electricity', marksObtained: 9, totalMarks: 12, masteryStatus: 'Developing' },
      ],
      questionResults: [
        {
          questionNumber: 1,
          status: 'partial',
          marksAwarded: 3,
          maxMarks: 5,
          detectedAnswerSummary: 'Used f = +15 instead of -15',
          feedback: 'Formula setup is right, but concave mirror focal length must be negative (-15 cm).',
          conceptualMistake: 'Sign convention inversion for concave mirror focal length',
          handwritingUnclear: false,
        },
      ],
      isProvisional: true,
      evaluatedAt: demoDateOffset(1),
    },
  },
  {
    id: 'demo-exam-3',
    uid: DEMO_PROFILE.uid,
    subject: 'English',
    chapters: ['Unseen Comprehension & Analytical Paragraphs', 'Tenses, Modals & Reported Speech'],
    mode: 'online',
    difficulty: 'Medium',
    totalMarks: 20,
    durationMinutes: 25,
    paperTitle: 'Class 10 English — Grammar & Analytical Writing Check',
    instructions: 'Write concise, well-structured responses.',
    questions: [],
    provisionalMarks: 17,
    percentage: 85,
    status: 'evaluated',
    createdAt: demoDateOffset(3),
    evaluation: {
      totalMarks: 20,
      marksObtained: 17,
      percentage: 85,
      overallFeedback: 'Clear analytical paragraph structure and accurate tense consistency.',
      handwritingFlagged: false,
      improvementSuggestions: ['Vary transition phrases between data comparisons.'],
      chapterPerformance: [
        { chapterOrConcept: 'Analytical Writing', marksObtained: 9, totalMarks: 10, masteryStatus: 'Strong' },
        { chapterOrConcept: 'Reported Speech & Modals', marksObtained: 8, totalMarks: 10, masteryStatus: 'Strong' },
      ],
      questionResults: [
        {
          questionNumber: 1,
          status: 'correct',
          marksAwarded: 10,
          maxMarks: 10,
          detectedAnswerSummary: 'Structured data summary',
          feedback: 'Effective topic sentence and accurate figures.',
          handwritingUnclear: false,
        },
        {
          questionNumber: 2,
          status: 'partial',
          marksAwarded: 7,
          maxMarks: 10,
          detectedAnswerSummary: 'Indirect speech transformations',
          feedback: 'Watch tense backshift with universal truths.',
          handwritingUnclear: false,
        },
      ],
      isProvisional: true,
      evaluatedAt: demoDateOffset(3),
    },
  },
  {
    id: 'demo-exam-4',
    uid: DEMO_PROFILE.uid,
    subject: 'Mathematics',
    chapters: ['Quadratic Equations', 'Arithmetic Progressions'],
    mode: 'online',
    difficulty: 'Board Standard',
    totalMarks: 25,
    durationMinutes: 30,
    paperTitle: 'Class 10 Mathematics — Quadratic Roots & AP Progressions',
    instructions: 'Show discriminant checks cleanly.',
    questions: [],
    provisionalMarks: 23,
    percentage: 92,
    status: 'teacher_reviewed',
    createdAt: demoDateOffset(0),
    evaluation: {
      totalMarks: 25,
      marksObtained: 23,
      percentage: 92,
      overallFeedback: 'Excellent mastery of discriminant cases and arithmetic sum derivations.',
      handwritingFlagged: false,
      improvementSuggestions: ['Try multi-step word problems combining AP sums with quadratic equations.'],
      chapterPerformance: [
        { chapterOrConcept: 'Quadratic Equations', marksObtained: 12, totalMarks: 13, masteryStatus: 'Strong' },
        { chapterOrConcept: 'Arithmetic Progressions', marksObtained: 11, totalMarks: 12, masteryStatus: 'Strong' },
      ],
      questionResults: [
        {
          questionNumber: 1,
          status: 'correct',
          marksAwarded: 12,
          maxMarks: 12,
          detectedAnswerSummary: 'D = b² - 4ac solved accurately',
          feedback: 'Full marks awarded for clear case analysis.',
          handwritingUnclear: false,
        },
        {
          questionNumber: 2,
          status: 'correct',
          marksAwarded: 11,
          maxMarks: 13,
          detectedAnswerSummary: 'Sn derivation and n=15 result',
          feedback: 'Spot-on logic and clean arithmetic.',
          handwritingUnclear: false,
        },
      ],
      isProvisional: false,
      evaluatedAt: demoDateOffset(0),
    },
  },
];

export const DEMO_CLAIMS: AchievementClaim[] = [
  { id: 'demo-c1', uid: DEMO_PROFILE.uid, claimKey: 'exam_done_demo-exam-1', activityType: 'daily_exam', xpAwarded: 10, badgeId: 'first_exam', createdAt: demoDateOffset(2) },
  { id: 'demo-c2', uid: DEMO_PROFILE.uid, claimKey: 'exam_80_demo-exam-1', activityType: 'score_80', xpAwarded: 20, createdAt: demoDateOffset(2) },
  { id: 'demo-c3', uid: DEMO_PROFILE.uid, claimKey: 'ch_math10-ch1', activityType: 'chapter_complete', xpAwarded: 30, createdAt: demoDateOffset(3) },
  { id: 'demo-c4', uid: DEMO_PROFILE.uid, claimKey: 'exam_done_demo-exam-2', activityType: 'daily_exam', xpAwarded: 10, badgeId: 'handwritten_pro', createdAt: demoDateOffset(1) },
  { id: 'demo-c5', uid: DEMO_PROFILE.uid, claimKey: 'plan_demo-plan-2', activityType: 'revision', xpAwarded: 10, badgeId: 'consistent_orbit', createdAt: demoDateOffset(0) },
  { id: 'demo-c6', uid: DEMO_PROFILE.uid, claimKey: 'exam_90_demo-exam-4', activityType: 'score_90', xpAwarded: 30, badgeId: 'sharp_shooter', createdAt: demoDateOffset(0) },
  { id: 'demo-c7', uid: DEMO_PROFILE.uid, claimKey: 'exam_imp_demo-exam-4', activityType: 'improvement', xpAwarded: 15, createdAt: demoDateOffset(0) },
];

export const DEMO_STUDENT_SUMMARIES: StudentProgressSummary[] = [
  {
    uid: 'demo-student-uid',
    displayName: 'Aarav Sharma (Demo)',
    nickname: 'CosmicScholar',
    avatarConfig: DEMO_PROFILE.avatarConfig,
    schoolId: DEMO_SCHOOL.id,
    schoolName: DEMO_SCHOOL.name,
    board: 'CBSE',
    classLevel: '10',
    section: 'A',
    academicYear: '2026-27',
    xp: 480,
    level: 5,
    streakDays: 6,
    syllabusCompletedCount: 18,
    syllabusTotalCount: 30,
    syllabusPct: 60,
    completedGoalsCount: 11,
    totalGoalsCount: 14,
    examsEvaluatedCount: 4,
    avgExamPercentage: 84.5,
    recentExams: [
      { examId: 'demo-exam-4', subject: 'Mathematics', paperTitle: 'Quadratic Equations & AP Mastery', percentage: 92, provisionalMarks: 23, totalMarks: 25, date: demoDateOffset(0) },
      { examId: 'demo-exam-1', subject: 'Mathematics', paperTitle: 'Real Numbers Checkpoint', percentage: 85, provisionalMarks: 17, totalMarks: 20, date: demoDateOffset(2) },
      { examId: 'demo-exam-2', subject: 'Science', paperTitle: 'Optics Sign Convention Quiz', percentage: 76, provisionalMarks: 15, totalMarks: 20, date: demoDateOffset(1) },
    ],
    subjectMastery: [
      { subject: 'Mathematics', completedChapters: 6, totalChapters: 8, masteryPct: 86, examsCount: 2, avgExamPct: 89, status: 'strong' },
      { subject: 'Science', completedChapters: 4, totalChapters: 8, masteryPct: 54, examsCount: 1, avgExamPct: 76, status: 'needs_attention' },
      { subject: 'Social Science', completedChapters: 4, totalChapters: 6, masteryPct: 72, examsCount: 1, avgExamPct: 79, status: 'on_track' },
      { subject: 'English', completedChapters: 4, totalChapters: 8, masteryPct: 68, examsCount: 0, avgExamPct: 0, status: 'on_track' },
    ],
    weakSubjects: ['Science'],
    weakConcepts: ['Science: Light — Reflection and Refraction', 'Lens Formula Sign Convention'],
    badgesCount: 5,
    parentConsent: true,
    teacherShareEnabled: true,
  },
  {
    uid: 'demo-peer-1',
    displayName: 'Ananya Verma',
    nickname: 'OrbitAce',
    avatarConfig: DEMO_LEADERBOARD[0].avatarConfig,
    schoolId: DEMO_SCHOOL.id,
    schoolName: DEMO_SCHOOL.name,
    board: 'CBSE',
    classLevel: '10',
    section: 'A',
    academicYear: '2026-27',
    xp: 620,
    level: 7,
    streakDays: 9,
    syllabusCompletedCount: 24,
    syllabusTotalCount: 30,
    syllabusPct: 80,
    completedGoalsCount: 16,
    totalGoalsCount: 18,
    examsEvaluatedCount: 5,
    avgExamPercentage: 91.2,
    recentExams: [
      { examId: 'an-e1', subject: 'Science', paperTitle: 'Electricity & Magnetism Full Test', percentage: 94, provisionalMarks: 47, totalMarks: 50, date: demoDateOffset(0) },
      { examId: 'an-e2', subject: 'Mathematics', paperTitle: 'Triangles & Trigonometry Paper', percentage: 89, provisionalMarks: 22, totalMarks: 25, date: demoDateOffset(2) },
    ],
    subjectMastery: [
      { subject: 'Mathematics', completedChapters: 7, totalChapters: 8, masteryPct: 89, examsCount: 2, avgExamPct: 89, status: 'strong' },
      { subject: 'Science', completedChapters: 7, totalChapters: 8, masteryPct: 92, examsCount: 2, avgExamPct: 94, status: 'strong' },
      { subject: 'English', completedChapters: 5, totalChapters: 8, masteryPct: 84, examsCount: 1, avgExamPct: 90, status: 'strong' },
    ],
    weakSubjects: [],
    weakConcepts: [],
    badgesCount: 7,
    parentConsent: true,
    teacherShareEnabled: true,
  },
  {
    uid: 'demo-peer-2',
    displayName: 'Rohan Kulkarni',
    nickname: 'NewtonPulse',
    avatarConfig: DEMO_LEADERBOARD[2].avatarConfig,
    schoolId: DEMO_SCHOOL.id,
    schoolName: DEMO_SCHOOL.name,
    board: 'CBSE',
    classLevel: '10',
    section: 'B',
    academicYear: '2026-27',
    xp: 310,
    level: 4,
    streakDays: 4,
    syllabusCompletedCount: 12,
    syllabusTotalCount: 30,
    syllabusPct: 40,
    completedGoalsCount: 7,
    totalGoalsCount: 14,
    examsEvaluatedCount: 3,
    avgExamPercentage: 58.0,
    recentExams: [
      { examId: 'rk-e1', subject: 'Mathematics', paperTitle: 'Trigonometry Ratios Drill', percentage: 52, provisionalMarks: 13, totalMarks: 25, date: demoDateOffset(1) },
      { examId: 'rk-e2', subject: 'Science', paperTitle: 'Chemical Equations Assessment', percentage: 64, provisionalMarks: 16, totalMarks: 25, date: demoDateOffset(3) },
    ],
    subjectMastery: [
      { subject: 'Mathematics', completedChapters: 3, totalChapters: 8, masteryPct: 48, examsCount: 2, avgExamPct: 52, status: 'needs_attention' },
      { subject: 'Science', completedChapters: 4, totalChapters: 8, masteryPct: 60, examsCount: 1, avgExamPct: 64, status: 'on_track' },
    ],
    weakSubjects: ['Mathematics'],
    weakConcepts: ['Mathematics: Introduction to Trigonometry', 'Balancing Redox Reactions'],
    badgesCount: 3,
    parentConsent: true,
    teacherShareEnabled: true,
  },
  {
    uid: 'demo-peer-c9-1',
    displayName: 'Karthik Reddy',
    nickname: 'VectorSpark',
    schoolId: DEMO_SCHOOL.id,
    schoolName: DEMO_SCHOOL.name,
    board: 'CBSE',
    classLevel: '9',
    section: 'A',
    academicYear: '2026-27',
    xp: 390,
    level: 4,
    streakDays: 5,
    syllabusCompletedCount: 15,
    syllabusTotalCount: 26,
    syllabusPct: 58,
    completedGoalsCount: 9,
    totalGoalsCount: 12,
    examsEvaluatedCount: 3,
    avgExamPercentage: 78.0,
    recentExams: [
      { examId: 'kr-e1', subject: 'Mathematics', paperTitle: 'Polynomials & Heron Formula', percentage: 81, provisionalMarks: 20, totalMarks: 25, date: demoDateOffset(1) },
    ],
    subjectMastery: [
      { subject: 'Mathematics', completedChapters: 5, totalChapters: 8, masteryPct: 79, examsCount: 2, avgExamPct: 81, status: 'strong' },
      { subject: 'Science', completedChapters: 4, totalChapters: 8, masteryPct: 66, examsCount: 1, avgExamPct: 72, status: 'on_track' },
    ],
    weakSubjects: [],
    weakConcepts: ['Newton Second Law Numericals'],
    badgesCount: 4,
    parentConsent: true,
    teacherShareEnabled: true,
  },
  {
    uid: 'demo-peer-c8-1',
    displayName: 'Divya Joshi',
    nickname: 'CurieQuest',
    schoolId: DEMO_SCHOOL.id,
    schoolName: DEMO_SCHOOL.name,
    board: 'CBSE',
    classLevel: '8',
    section: 'A',
    academicYear: '2026-27',
    xp: 270,
    level: 3,
    streakDays: 3,
    syllabusCompletedCount: 10,
    syllabusTotalCount: 24,
    syllabusPct: 42,
    completedGoalsCount: 6,
    totalGoalsCount: 10,
    examsEvaluatedCount: 2,
    avgExamPercentage: 69.5,
    recentExams: [
      { examId: 'dj-e1', subject: 'Science', paperTitle: 'Force & Pressure Weekly Test', percentage: 69, provisionalMarks: 14, totalMarks: 20, date: demoDateOffset(1) },
    ],
    subjectMastery: [
      { subject: 'Mathematics', completedChapters: 4, totalChapters: 8, masteryPct: 70, examsCount: 1, avgExamPct: 70, status: 'on_track' },
      { subject: 'Science', completedChapters: 3, totalChapters: 8, masteryPct: 58, examsCount: 1, avgExamPct: 69, status: 'on_track' },
    ],
    weakSubjects: [],
    weakConcepts: ['Square Roots & Cube Roots'],
    badgesCount: 3,
    parentConsent: true,
    teacherShareEnabled: true,
  },
];

export const DEMO_PENDING_MEMBERS: SchoolMember[] = [
  {
    uid: 'demo-pending-stu-1',
    schoolId: DEMO_SCHOOL.id,
    displayName: 'Vikramaditya Rao',
    role: 'student',
    classLevel: '10',
    section: 'A',
    academicYear: '2026-27',
    status: 'pending',
    requestedAt: demoDateOffset(0),
  },
  {
    uid: 'demo-pending-stu-2',
    schoolId: DEMO_SCHOOL.id,
    displayName: 'Sneha Patel',
    role: 'student',
    classLevel: '9',
    section: 'B',
    academicYear: '2026-27',
    status: 'pending',
    requestedAt: demoDateOffset(1),
  },
];

export const DEMO_SCHOOL_SUBMISSIONS: SchoolSubmission[] = [
  {
    id: 'demo-sub-1',
    schoolId: DEMO_SCHOOL.id,
    studentUid: 'demo-student-uid',
    studentName: 'Aarav Sharma (Demo)',
    classLevel: '10',
    section: 'A',
    examId: 'demo-exam-2',
    subject: 'Science',
    chapters: ['Light — Reflection and Refraction'],
    provisionalMarks: 15,
    totalMarks: 20,
    status: 'pending_review',
    createdAt: demoDateOffset(1),
  },
  {
    id: 'demo-sub-2',
    schoolId: DEMO_SCHOOL.id,
    studentUid: 'demo-peer-2',
    studentName: 'Rohan Kulkarni',
    classLevel: '10',
    section: 'B',
    examId: 'rk-e1',
    subject: 'Mathematics',
    chapters: ['Introduction to Trigonometry'],
    provisionalMarks: 13,
    totalMarks: 25,
    status: 'pending_review',
    createdAt: demoDateOffset(1),
  },
];


