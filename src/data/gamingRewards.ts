import type {
  AchievementClaim,
  AdventureProgressRecord,
  AdventureWorld,
  AvatarConfig,
  ChapterProgress,
  DailyMissionDefinition,
  DailyMissionStatus,
  ExamRecord,
  QuizBattleQuestion,
  ShopCatalogItem,
  StudyNote,
  StudyPlanItem,
  UserProfile,
} from '../types/studySphere';

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = {
  hairstyle: 'classic',
  hairColor: '#1e293b',
  skinTone: '#f1c27d',
  outfit: 'blazer',
  outfitColor: '#4f46e5',
  accessory: 'none',
  background: 'indigo_grid',
  frame: 'standard',
};

export interface AvatarOptionMeta<T extends string = string> {
  id: T;
  label: string;
  unlockKey: string; // 'free' or shop item id
  swatch?: string;
}

export const AVATAR_HAIRSTYLES: AvatarOptionMeta<AvatarConfig['hairstyle']>[] = [
  { id: 'classic', label: 'Classic Scholar', unlockKey: 'free' },
  { id: 'spiky', label: 'Comet Spikes', unlockKey: 'free' },
  { id: 'bob', label: 'Orbit Bob', unlockKey: 'free' },
  { id: 'ponytail', label: 'Starlight Ponytail', unlockKey: 'free' },
  { id: 'curls', label: 'Curly Nova', unlockKey: 'hair_curls' },
  { id: 'braids', label: 'Galaxy Braids', unlockKey: 'hair_braids' },
  { id: 'cyber_crest', label: 'Cyber Crest', unlockKey: 'hair_cyber_crest' },
  { id: 'scholar_crown', label: 'Laurel Crown Cut', unlockKey: 'hair_scholar_crown' },
];

export const AVATAR_HAIR_COLORS = [
  { id: '#1e293b', label: 'Midnight Ink' },
  { id: '#3b2416', label: 'Chestnut Brown' },
  { id: '#7c2d12', label: 'Copper Auburn' },
  { id: '#0f766e', label: 'Teal Aurora' },
  { id: '#4338ca', label: 'Cosmic Indigo' },
  { id: '#b45309', label: 'Solar Amber' },
];

export const AVATAR_SKIN_TONES = [
  { id: '#fde0c2', label: 'Porcelain Warm' },
  { id: '#f1c27d', label: 'Golden Honey' },
  { id: '#e0ac69', label: 'Sandstone' },
  { id: '#c68642', label: 'Caramel' },
  { id: '#8d5524', label: 'Espresso' },
  { id: '#5c3317', label: 'Deep Umber' },
];

export const AVATAR_OUTFITS: AvatarOptionMeta<AvatarConfig['outfit']>[] = [
  { id: 'blazer', label: 'Academy Blazer', unlockKey: 'free' },
  { id: 'hoodie', label: 'Study Sphere Hoodie', unlockKey: 'free' },
  { id: 'lab_coat', label: 'Discovery Lab Coat', unlockKey: 'outfit_lab_coat' },
  { id: 'cricket_jersey', label: 'Champions Jersey', unlockKey: 'outfit_cricket_jersey' },
  { id: 'astronaut', label: 'Orbit Explorer Suit', unlockKey: 'outfit_astronaut' },
  { id: 'cyber_jacket', label: 'Future Tech Jacket', unlockKey: 'outfit_cyber_jacket' },
  { id: 'royal_cape', label: 'Grand Scholar Cape', unlockKey: 'outfit_royal_cape' },
];

export const AVATAR_OUTFIT_COLORS = [
  { id: '#4f46e5', label: 'Royal Indigo' },
  { id: '#0ea5e9', label: 'Sky Cyan' },
  { id: '#10b981', label: 'Emerald Leaf' },
  { id: '#e11d48', label: 'Crimson Spark' },
  { id: '#f59e0b', label: 'Solar Gold' },
  { id: '#7c3aed', label: 'Nebula Violet' },
];

export const AVATAR_ACCESSORIES: AvatarOptionMeta<AvatarConfig['accessory']>[] = [
  { id: 'none', label: 'None', unlockKey: 'free' },
  { id: 'glasses', label: 'Scholar Frames', unlockKey: 'free' },
  { id: 'star_pin', label: 'Merit Star Pin', unlockKey: 'free' },
  { id: 'headphones', label: 'Focus Studio Pods', unlockKey: 'acc_headphones' },
  { id: 'visor', label: 'HUD Smart Visor', unlockKey: 'acc_visor' },
  { id: 'diploma_scroll', label: 'Honour Crest Badge', unlockKey: 'acc_diploma_scroll' },
  { id: 'halo_ring', label: 'Genius Orbit Ring', unlockKey: 'acc_halo_ring' },
];

export const AVATAR_BACKGROUNDS: AvatarOptionMeta<AvatarConfig['background']>[] = [
  { id: 'indigo_grid', label: 'Indigo Matrix', unlockKey: 'free', swatch: 'from-indigo-600 to-sky-500' },
  { id: 'aurora_sky', label: 'Northern Aurora', unlockKey: 'free', swatch: 'from-emerald-500 to-cyan-600' },
  { id: 'nebula_glow', label: 'Cosmic Nebula', unlockKey: 'bg_nebula_glow', swatch: 'from-purple-600 to-rose-500' },
  { id: 'golden_stadium', label: 'Victory Arena', unlockKey: 'bg_golden_stadium', swatch: 'from-amber-500 to-orange-600' },
  { id: 'cyber_matrix', label: 'Cyber Circuit', unlockKey: 'bg_cyber_matrix', swatch: 'from-cyan-500 to-blue-700' },
  { id: 'sunset_campus', label: 'Campus Dusk', unlockKey: 'bg_sunset_campus', swatch: 'from-rose-500 to-amber-500' },
];

export const AVATAR_FRAMES: AvatarOptionMeta<AvatarConfig['frame']>[] = [
  { id: 'standard', label: 'Clean Ring', unlockKey: 'free' },
  { id: 'silver_spark', label: 'Silver Spark', unlockKey: 'frame_silver_spark' },
  { id: 'emerald_orbit', label: 'Emerald Orbit', unlockKey: 'frame_emerald_orbit' },
  { id: 'gold_champion', label: 'Gold Champion', unlockKey: 'frame_gold_champion' },
  { id: 'cosmic_prism', label: 'Cosmic Prism', unlockKey: 'frame_cosmic_prism' },
];

export const SHOP_CATALOG: ShopCatalogItem[] = [
  {
    id: 'hair_curls',
    name: 'Curly Nova Hairstyle',
    category: 'hairstyle',
    price: 40,
    unlockKey: 'curls',
    description: 'Dynamic textured curls crafted for bold young problem solvers.',
    previewColor: '#6366f1',
    rarity: 'Common',
  },
  {
    id: 'hair_braids',
    name: 'Galaxy Braids',
    category: 'hairstyle',
    price: 60,
    unlockKey: 'braids',
    description: 'Precision braided style inspired by orbital constellations.',
    previewColor: '#8b5cf6',
    rarity: 'Rare',
  },
  {
    id: 'hair_cyber_crest',
    name: 'Cyber Crest Cut',
    category: 'hairstyle',
    price: 90,
    unlockKey: 'cyber_crest',
    minLevel: 2,
    description: 'Sleek futuristic crest unlocked through quiz consistency.',
    previewColor: '#06b6d4',
    rarity: 'Epic',
  },
  {
    id: 'hair_scholar_crown',
    name: 'Laurel Crown Hair',
    category: 'hairstyle',
    price: 150,
    unlockKey: 'scholar_crown',
    minLevel: 4,
    description: 'Golden laurel crown worn by board-topper champions.',
    previewColor: '#f59e0b',
    rarity: 'Legendary',
  },
  {
    id: 'outfit_lab_coat',
    name: 'Discovery Lab Coat',
    category: 'outfit',
    price: 55,
    unlockKey: 'lab_coat',
    description: 'Crisp science lab coat with pocket emblem for experiment stars.',
    previewColor: '#0ea5e9',
    rarity: 'Common',
  },
  {
    id: 'outfit_cricket_jersey',
    name: 'Champions Sports Jersey',
    category: 'outfit',
    price: 75,
    unlockKey: 'cricket_jersey',
    description: 'Match-ready tricolor academy jersey for squad tournaments.',
    previewColor: '#10b981',
    rarity: 'Rare',
  },
  {
    id: 'outfit_astronaut',
    name: 'Orbit Explorer Suit',
    category: 'outfit',
    price: 120,
    unlockKey: 'astronaut',
    minLevel: 2,
    description: 'Zero-gravity scholar flight suit built for cosmic explorers.',
    previewColor: '#6366f1',
    rarity: 'Epic',
  },
  {
    id: 'outfit_cyber_jacket',
    name: 'Future Tech Jacket',
    category: 'outfit',
    price: 140,
    unlockKey: 'cyber_jacket',
    minLevel: 3,
    description: 'Neon-lined smart collar jacket celebrating mastery.',
    previewColor: '#ec4899',
    rarity: 'Epic',
  },
  {
    id: 'outfit_royal_cape',
    name: 'Grand Scholar Cape',
    category: 'outfit',
    price: 220,
    unlockKey: 'royal_cape',
    minLevel: 5,
    description: 'Ceremonial merit cape awarded only to dedicated top learners.',
    previewColor: '#f59e0b',
    rarity: 'Legendary',
  },
  {
    id: 'acc_headphones',
    name: 'Focus Studio Headphones',
    category: 'accessory',
    price: 45,
    unlockKey: 'headphones',
    description: 'Noise-cancelling study pods for deep concept flow.',
    previewColor: '#4f46e5',
    rarity: 'Common',
  },
  {
    id: 'acc_visor',
    name: 'HUD Smart Visor',
    category: 'accessory',
    price: 95,
    unlockKey: 'visor',
    minLevel: 2,
    description: 'Futuristic holographic optics for rapid quiz duelists.',
    previewColor: '#06b6d4',
    rarity: 'Rare',
  },
  {
    id: 'acc_diploma_scroll',
    name: 'Honour Crest Pin',
    category: 'accessory',
    price: 110,
    unlockKey: 'diploma_scroll',
    description: 'Twin golden ribbon crest for leaderboard podium leaders.',
    previewColor: '#eab308',
    rarity: 'Epic',
  },
  {
    id: 'acc_halo_ring',
    name: 'Genius Orbit Ring',
    category: 'accessory',
    price: 190,
    unlockKey: 'halo_ring',
    minLevel: 4,
    description: 'Floating celestial telemetry ring for Study Legends.',
    previewColor: '#a855f7',
    rarity: 'Legendary',
  },
  {
    id: 'bg_nebula_glow',
    name: 'Cosmic Nebula Backdrop',
    category: 'background',
    price: 50,
    unlockKey: 'nebula_glow',
    description: 'Radiant deep-space gradient behind your scholar portrait.',
    previewColor: '#7c3aed',
    rarity: 'Common',
  },
  {
    id: 'bg_golden_stadium',
    name: 'Victory Arena Backdrop',
    category: 'background',
    price: 85,
    unlockKey: 'golden_stadium',
    description: 'Warm championship spotlights framing your avatar.',
    previewColor: '#f59e0b',
    rarity: 'Rare',
  },
  {
    id: 'bg_cyber_matrix',
    name: 'Cyber Circuit Backdrop',
    category: 'background',
    price: 100,
    unlockKey: 'cyber_matrix',
    description: 'Holographic grid skyline from Study Sphere Lab.',
    previewColor: '#0284c7',
    rarity: 'Epic',
  },
  {
    id: 'bg_sunset_campus',
    name: 'Campus Dusk Backdrop',
    category: 'background',
    price: 70,
    unlockKey: 'sunset_campus',
    description: 'Warm evening horizon gradient across library rooftops.',
    previewColor: '#f43f5e',
    rarity: 'Rare',
  },
  {
    id: 'frame_silver_spark',
    name: 'Silver Spark Frame',
    category: 'frame',
    price: 45,
    unlockKey: 'silver_spark',
    description: 'Metallic brushed border for rising stars.',
    previewColor: '#94a3b8',
    rarity: 'Common',
  },
  {
    id: 'frame_emerald_orbit',
    name: 'Emerald Orbit Frame',
    category: 'frame',
    price: 80,
    unlockKey: 'emerald_orbit',
    description: 'Vivid emerald ring for consistent daily scholars.',
    previewColor: '#10b981',
    rarity: 'Rare',
  },
  {
    id: 'frame_gold_champion',
    name: 'Gold Champion Frame',
    category: 'frame',
    price: 135,
    unlockKey: 'gold_champion',
    minLevel: 3,
    description: 'Radiant gold champion border for high scorers.',
    previewColor: '#f59e0b',
    rarity: 'Epic',
  },
  {
    id: 'frame_cosmic_prism',
    name: 'Cosmic Prism Frame',
    category: 'frame',
    price: 210,
    unlockKey: 'cosmic_prism',
    minLevel: 5,
    description: 'Prismatic aura frame showcasing elite mastery.',
    previewColor: '#8b5cf6',
    rarity: 'Legendary',
  },
  {
    id: 'theme_starlight_profile',
    name: 'Starlight Scholar Theme',
    category: 'theme',
    price: 90,
    unlockKey: 'theme_starlight',
    description: 'Custom radiant profile showcase banner with starlight shimmer.',
    previewColor: '#4f46e5',
    rarity: 'Rare',
  },
  {
    id: 'theme_auric_excellence',
    name: 'Auric Excellence Theme',
    category: 'theme',
    price: 160,
    unlockKey: 'theme_auric',
    minLevel: 4,
    description: 'Prestigious gold-and-slate profile banner frame.',
    previewColor: '#d97706',
    rarity: 'Legendary',
  },
];

export interface GamingBadgeDefinition {
  id: string;
  title: string;
  description: string;
  criteriaLabel: string;
  coinBonus: number;
  category: 'academic' | 'consistency' | 'mastery' | 'adventure';
}

export const GAMING_BADGES: GamingBadgeDefinition[] = [
  {
    id: 'maths_master',
    title: 'Maths Master',
    description: 'Demonstrate high precision in Mathematics exams, chapter work, or Maths World.',
    criteriaLabel: 'Score 85%+ in a Maths exam or complete Maths World Stage 3',
    coinBonus: 40,
    category: 'academic',
  },
  {
    id: 'science_star',
    title: 'Science Star',
    description: 'Excel in Science / Physics / Chemistry / Biology concepts without rote memorisation.',
    criteriaLabel: 'Score 80%+ in a Science exam or complete Science World Stage 3',
    coinBonus: 40,
    category: 'academic',
  },
  {
    id: 'reading_champion',
    title: 'Reading Champion',
    description: 'Build strong language comprehension, revision notes, and English mastery.',
    criteriaLabel: 'Complete 3+ study notes/summaries or English World Stage 2+',
    coinBonus: 35,
    category: 'academic',
  },
  {
    id: 'quiz_champion',
    title: 'Quiz Champion',
    description: 'Prove sharp recall in Daily Exams, Arena Quests, and Live Quiz Battles.',
    criteriaLabel: 'Complete 3+ evaluated quizzes/exams or win a Live Quiz Battle',
    coinBonus: 45,
    category: 'mastery',
  },
  {
    id: 'consistency_champion',
    title: 'Consistency Champion',
    description: 'Turn steady daily study habits into real momentum across the week.',
    criteriaLabel: 'Maintain a 5+ day streak and complete 3+ planned study tasks',
    coinBonus: 40,
    category: 'consistency',
  },
  {
    id: 'perfect_score',
    title: 'Perfect Score',
    description: 'Achieve near-flawless accuracy in a board exam, stage quiz, or duel.',
    criteriaLabel: 'Score 95%+ in an evaluated exam or 3/3 in an Adventure Stage',
    coinBonus: 60,
    category: 'mastery',
  },
  {
    id: 'fast_learner',
    title: 'Fast Learner',
    description: 'Rapidly master syllabus chapters and clear Learning Adventure stages.',
    criteriaLabel: 'Complete 2+ syllabus chapters or 3+ Learning Adventure stages',
    coinBonus: 35,
    category: 'adventure',
  },
  {
    id: 'improvement_star',
    title: 'Improvement Star',
    description: 'Rise above earlier scores by turning weak concepts into strengths.',
    criteriaLabel: 'Improve exam score by +5% or earn an improvement XP claim',
    coinBonus: 45,
    category: 'mastery',
  },
  {
    id: 'study_legend',
    title: 'Study Legend',
    description: 'Reach elite Scholar Rank through authentic exams, quests, and consistency.',
    criteriaLabel: 'Reach Level 5+ (400+ XP) with 4+ distinct badges earned',
    coinBonus: 100,
    category: 'mastery',
  },
];

export const DAILY_MISSIONS_POOL: DailyMissionDefinition[] = [
  {
    id: 'mission_chapter_quiz',
    title: 'Complete one chapter quiz',
    description: 'Finish any Daily Exam, Arena Quest, or Live Quiz Battle today.',
    target: 1,
    xpReward: 25,
    coinReward: 20,
    actionSection: 'exams',
    metricKey: 'quiz_or_exam',
  },
  {
    id: 'mission_study_30m',
    title: 'Study for 30 minutes',
    description: 'Complete 30+ minutes of scheduled planner sessions or active learning today.',
    target: 30,
    xpReward: 25,
    coinReward: 20,
    actionSection: 'planner',
    metricKey: 'study_minutes',
  },
  {
    id: 'mission_complete_lesson',
    title: 'Complete one lesson',
    description: 'Clear a syllabus chapter, Learning Adventure stage, or Study Note today.',
    target: 1,
    xpReward: 20,
    coinReward: 15,
    actionSection: 'rewards',
    metricKey: 'lesson_or_chapter',
  },
  {
    id: 'mission_revise_yesterday',
    title: "Revise yesterday's topic",
    description: 'Complete a revision/weakness check or flashcard review today.',
    target: 1,
    xpReward: 20,
    coinReward: 15,
    actionSection: 'revision',
    metricKey: 'revision_task',
  },
  {
    id: 'mission_solve_5_maths',
    title: 'Solve five mathematics questions',
    description: 'Practice 5+ Maths questions in Maths World, Arena, or Daily Exam.',
    target: 5,
    xpReward: 30,
    coinReward: 25,
    actionSection: 'rewards',
    metricKey: 'math_questions',
  },
];

export function getLocalDateKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getDailyMissionsForDate(dateKey: string): DailyMissionDefinition[] {
  // Deterministic daily selection of 4 missions based on the student's local date
  let seed = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    seed = (seed * 31 + dateKey.charCodeAt(i)) % 10000;
  }
  const rotated = DAILY_MISSIONS_POOL.map((_, idx) => DAILY_MISSIONS_POOL[(idx + seed) % DAILY_MISSIONS_POOL.length]);
  return rotated.slice(0, 4);
}

export function computeDailyMissionsStatus(params: {
  dateKey: string;
  studyPlans: StudyPlanItem[];
  exams: ExamRecord[];
  claims: AchievementClaim[];
  dailyMetrics?: {
    quizOrExamCount?: number;
    studyMinutes?: number;
    lessonsCompleted?: number;
    revisionsDone?: number;
    mathQuestionsSolved?: number;
  };
}): DailyMissionStatus[] {
  const { dateKey, studyPlans, exams, claims, dailyMetrics } = params;
  const missions = getDailyMissionsForDate(dateKey);

  const todaysCompletedPlans = studyPlans.filter((p) => p.date === dateKey && p.completed);
  const todaysStudyMinutesFromPlans = todaysCompletedPlans.reduce(
    (sum, p) => sum + (p.durationMinutes || 0),
    0
  );
  const todaysRevisionPlans = todaysCompletedPlans.filter(
    (p) => p.taskType === 'revision' || p.taskType === 'exam_prep'
  ).length;
  const todaysExams = exams.filter((e) => {
    const rawDate = typeof e.createdAt === 'string' ? e.createdAt : '';
    return (e.status === 'evaluated' || e.status === 'teacher_reviewed') && (!rawDate || rawDate === dateKey);
  }).length;

  const metricValues: Record<DailyMissionDefinition['metricKey'], number> = {
    quiz_or_exam: (dailyMetrics?.quizOrExamCount || 0) + (todaysExams > 0 ? 1 : 0),
    study_minutes: (dailyMetrics?.studyMinutes || 0) + todaysStudyMinutesFromPlans,
    lesson_or_chapter:
      (dailyMetrics?.lessonsCompleted || 0) +
      todaysCompletedPlans.filter((p) => p.taskType === 'learn' || p.taskType === 'practice').length,
    revision_task: (dailyMetrics?.revisionsDone || 0) + todaysRevisionPlans,
    math_questions:
      (dailyMetrics?.mathQuestionsSolved || 0) +
      (exams.some((e) => e.subject.toLowerCase().includes('math') && e.createdAt === dateKey) ? 5 : 0),
  };

  return missions.map((mission) => {
    const rawProgress = Math.max(0, metricValues[mission.metricKey] || 0);
    const claimKey = `daily_mission_${dateKey}_${mission.id}`;
    const claimed = claims.some((c) => c.claimKey === claimKey);
    const completed = claimed || rawProgress >= mission.target;
    return {
      ...mission,
      progress: claimed ? mission.target : Math.min(mission.target, rawProgress),
      completed,
      claimed,
    };
  });
}

export const ADVENTURE_WORLDS: AdventureWorld[] = [
  {
    id: 'world_maths',
    title: 'Mathematics World',
    subject: 'Mathematics',
    tagline: 'Decode numbers, algebraic patterns, triangles & trigonometry.',
    accentGradient: 'from-indigo-600 to-sky-500',
    stages: [
      {
        id: 'maths_stage_1',
        worldId: 'world_maths',
        stageNumber: 1,
        title: 'Prime Gateway — Real Numbers',
        conceptFocus: 'Fundamental Theorem of Arithmetic & HCF/LCM',
        lessonSummary:
          'Every composite number can be expressed uniquely as a product of prime powers. Remember: for any two positive integers a and b, HCF(a, b) × LCM(a, b) = a × b.',
        keyTakeaways: [
          'Prime factorisation order may differ, but prime powers remain unique.',
          'Use smallest common prime powers for HCF and highest prime powers for LCM.',
          '√p is irrational whenever p is a prime number.',
        ],
        xpReward: 30,
        coinReward: 25,
        questions: [
          {
            id: 'mw1_q1',
            prompt: 'If HCF(24, 36) = 12, what is LCM(24, 36)?',
            options: ['48', '72', '96', '108'],
            correctAnswer: '72',
            explanation: 'HCF × LCM = 24 × 36 = 864, so LCM = 864 / 12 = 72.',
          },
          {
            id: 'mw1_q2',
            prompt: 'Which number ends with digit 0 for natural number n?',
            options: ['2ⁿ', '6ⁿ', '(2 × 5)ⁿ', '3ⁿ × 5'],
            correctAnswer: '(2 × 5)ⁿ',
            explanation: 'A number ends with 0 only when both 2 and 5 appear as prime factors.',
          },
          {
            id: 'mw1_q3',
            prompt: 'The product of a non-zero rational number and an irrational number is:',
            options: ['Always rational', 'Always irrational', 'Either rational or zero', 'An integer'],
            correctAnswer: 'Always irrational',
            explanation: 'Multiplying a non-zero rational r by irrational i preserves irrationality.',
          },
        ],
      },
      {
        id: 'maths_stage_2',
        worldId: 'world_maths',
        stageNumber: 2,
        title: 'Parabola Peaks — Quadratics & Zeroes',
        conceptFocus: 'Discriminant & Roots Symmetry',
        lessonSummary:
          'For ax² + bx + c = 0 (a ≠ 0), the discriminant D = b² - 4ac reveals whether roots are real and distinct (D > 0), equal (D = 0), or non-real (D < 0).',
        keyTakeaways: [
          'Sum of roots α + β = -b/a and product αβ = c/a.',
          'Equal roots always mean D = b² - 4ac = 0.',
          'Constructing a quadratic: k[x² - (sum)x + (product)].',
        ],
        xpReward: 35,
        coinReward: 30,
        questions: [
          {
            id: 'mw2_q1',
            prompt: 'For x² - 5x + 6 = 0, what is the sum and product of its roots?',
            options: ['Sum 5, Product 6', 'Sum -5, Product 6', 'Sum 6, Product 5', 'Sum 5, Product -6'],
            correctAnswer: 'Sum 5, Product 6',
            explanation: '-b/a = -(-5)/1 = 5 and c/a = 6/1 = 6.',
          },
          {
            id: 'mw2_q2',
            prompt: 'If 2x² + kx + 8 = 0 has two equal real roots, find positive k:',
            options: ['4', '6', '8', '16'],
            correctAnswer: '8',
            explanation: 'D = k² - 4(2)(8) = 0 => k² = 64 => k = 8.',
          },
          {
            id: 'mw2_q3',
            prompt: 'When D < 0, a quadratic equation has:',
            options: ['Two distinct real roots', 'No real roots', 'Infinite roots', 'One rational root'],
            correctAnswer: 'No real roots',
            explanation: 'The square root of a negative discriminant is not a real number.',
          },
        ],
      },
      {
        id: 'maths_stage_3',
        worldId: 'world_maths',
        stageNumber: 3,
        title: 'Trigonometry Citadel — Heights & Identities',
        conceptFocus: 'Pythagorean Identities & Elevation Angles',
        lessonSummary:
          'Right-triangle ratios connect angles with real-world heights: sin²θ + cos²θ = 1, 1 + tan²θ = sec²θ, and tan θ = opposite / adjacent.',
        keyTakeaways: [
          'Always verify if angle is elevation (looking up) or depression (looking down).',
          'At 45°, opposite side equals adjacent side because tan 45° = 1.',
          'sin 30° = cos 60° = 1/2.',
        ],
        xpReward: 45,
        coinReward: 40,
        bossName: 'Trigon Sovereign Apex',
        bossSubtitle: 'Mathematics World Stage Boss',
        questions: [
          {
            id: 'mw3_q1',
            prompt: 'Evaluate: 9 sec²A - 9 tan²A =',
            options: ['1', '9', '8', '0'],
            correctAnswer: '9',
            explanation: '9(sec²A - tan²A) = 9(1) = 9.',
          },
          {
            id: 'mw3_q2',
            prompt: 'A 10 m tall pole casts a 10 m shadow. The Sun’s angle of elevation is:',
            options: ['30°', '45°', '60°', '90°'],
            correctAnswer: '45°',
            explanation: 'tan θ = 10 / 10 = 1, so θ = 45°.',
          },
          {
            id: 'mw3_q3',
            prompt: 'What is the value of sin² 35° + cos² 35°?',
            options: ['0', '1/2', '1', '√3/2'],
            correctAnswer: '1',
            explanation: 'sin²θ + cos²θ = 1 for every angle θ.',
          },
        ],
      },
    ],
  },
  {
    id: 'world_science',
    title: 'Science World',
    subject: 'Science',
    tagline: 'Explore light rays, electric circuits, pH chemistry & cellular life.',
    accentGradient: 'from-emerald-500 to-teal-600',
    stages: [
      {
        id: 'sci_stage_1',
        worldId: 'world_science',
        stageNumber: 1,
        title: 'Optics Observatory — Mirrors & Lenses',
        conceptFocus: 'Cartesian Sign Convention & Snell’s Law',
        lessonSummary:
          'Object distance u is always negative in standard ray diagrams. Concave mirrors have negative focal length f; convex mirrors have positive f. Lens power P = 1/f(m) is measured in Dioptres (D).',
        keyTakeaways: [
          'Mirror formula: 1/f = 1/v + 1/u; Lens formula: 1/f = 1/v - 1/u.',
          'Snell’s law: n₁ sin i = n₂ sin r.',
          'Convex lens acts as magnifying glass when object is within F.',
        ],
        xpReward: 30,
        coinReward: 25,
        questions: [
          {
            id: 'sw1_q1',
            prompt: 'Where should an object be placed before a concave mirror to get a real, inverted, same-size image?',
            options: ['At infinity', 'At focus F', 'At centre of curvature C', 'Between P and F'],
            correctAnswer: 'At centre of curvature C',
            explanation: 'An object at C forms a real, inverted image of the same size at C.',
          },
          {
            id: 'sw1_q2',
            prompt: 'Power of a convex lens of focal length +50 cm is:',
            options: ['+0.5 D', '+2.0 D', '-2.0 D', '+5.0 D'],
            correctAnswer: '+2.0 D',
            explanation: 'P = 1 / f(in m) = 1 / 0.50 = +2.0 D.',
          },
          {
            id: 'sw1_q3',
            prompt: 'Which lens corrects Myopia (short-sightedness)?',
            options: ['Convex lens', 'Concave lens', 'Cylindrical lens', 'Plano-convex mirror'],
            correctAnswer: 'Concave lens',
            explanation: 'A diverging (concave) lens moves the focused image back onto the retina.',
          },
        ],
      },
      {
        id: 'sci_stage_2',
        worldId: 'world_science',
        stageNumber: 2,
        title: 'Chemistry Vault — Acids, Bases & Reactions',
        conceptFocus: 'pH Scale, Redox & Ionic Metals',
        lessonSummary:
          'pH below 7 is acidic (higher H⁺), pH 7 is neutral, and pH above 7 is basic. During redox reactions, oxidation adds oxygen or loses electrons while reduction loses oxygen or gains electrons.',
        keyTakeaways: [
          'Tooth decay begins when mouth pH drops below 5.5.',
          'Bleaching powder formula: CaOCl₂; Plaster of Paris: CaSO₄·½H₂O.',
          'Amphoteric oxides (Al₂O₃, ZnO) react with both acids and bases.',
        ],
        xpReward: 35,
        coinReward: 30,
        questions: [
          {
            id: 'sw2_q1',
            prompt: 'Which oxide is amphoteric (reacts with both acids and alkalis)?',
            options: ['Na₂O', 'Al₂O₃', 'CO₂', 'CaO'],
            correctAnswer: 'Al₂O₃',
            explanation: 'Aluminium oxide reacts with HCl as well as NaOH to form salt and water.',
          },
          {
            id: 'sw2_q2',
            prompt: 'What happens when dilute HCl is added to iron filings?',
            options: [
              'Hydrogen gas and iron chloride are produced',
              'Chlorine gas and iron hydroxide form',
              'No reaction takes place',
              'Iron salt and water only',
            ],
            correctAnswer: 'Hydrogen gas and iron chloride are produced',
            explanation: 'Fe + 2HCl → FeCl₂ + H₂↑.',
          },
          {
            id: 'sw2_q3',
            prompt: 'A solution turns red litmus blue. Its pH is likely to be:',
            options: ['1', '4', '5', '10'],
            correctAnswer: '10',
            explanation: 'Basic solutions turn red litmus blue and have pH > 7.',
          },
        ],
      },
      {
        id: 'sci_stage_3',
        worldId: 'world_science',
        stageNumber: 3,
        title: 'Circuit Core — Electricity & Biology Flow',
        conceptFocus: 'Ohm’s Law, Parallel Resistors & Double Circulation',
        lessonSummary:
          'In parallel circuits, voltage stays equal across branches and 1/R_eq = 1/R₁ + 1/R₂. In living systems, human hearts run double circulation—pulmonary to lungs and systemic to body.',
        keyTakeaways: [
          'Electric energy in commercial billing: 1 kWh = 3.6 × 10⁶ Joules.',
          'Nephron is the structural filtration unit of the human kidney.',
          'Joule’s law of heating: H = I²Rt.',
        ],
        xpReward: 45,
        coinReward: 40,
        bossName: 'Volt & Pulse Warden',
        bossSubtitle: 'Science World Stage Boss',
        questions: [
          {
            id: 'sw3_q1',
            prompt: 'Two 4 Ω resistors connected in parallel give an equivalent resistance of:',
            options: ['8 Ω', '4 Ω', '2 Ω', '1 Ω'],
            correctAnswer: '2 Ω',
            explanation: '1/R_eq = 1/4 + 1/4 = 2/4 = 1/2 => R_eq = 2 Ω.',
          },
          {
            id: 'sw3_q2',
            prompt: 'Which blood vessel carries oxygenated blood from lungs back to the left atrium?',
            options: ['Pulmonary artery', 'Pulmonary vein', 'Vena cava', 'Hepatic vein'],
            correctAnswer: 'Pulmonary vein',
            explanation: 'Pulmonary vein is the only vein carrying oxygenated blood to the heart.',
          },
          {
            id: 'sw3_q3',
            prompt: 'SI unit of electrical resistivity is:',
            options: ['Ohm (Ω)', 'Volt (V)', 'Ohm-metre (Ω·m)', 'Watt (W)'],
            correctAnswer: 'Ohm-metre (Ω·m)',
            explanation: 'From R = ρL/A, ρ = RA/L, whose SI unit is Ω·m.',
          },
        ],
      },
    ],
  },
  {
    id: 'world_english',
    title: 'English World',
    subject: 'English',
    tagline: 'Master grammar, reported speech, literary tone & persuasive synthesis.',
    accentGradient: 'from-rose-500 to-amber-500',
    stages: [
      {
        id: 'eng_stage_1',
        worldId: 'world_english',
        stageNumber: 1,
        title: 'Grammar Bridge — Concord & Modals',
        conceptFocus: 'Subject-Verb Concord & Modal Precision',
        lessonSummary:
          'Collective and indefinite pronouns like "each", "everyone", and "neither" take singular verbs. Choose modals carefully for necessity (must), advice (should), and polite possibility (might).',
        keyTakeaways: [
          'In "Neither of the students ___ ready", the subject is singular "neither" → is.',
          'Use "would" for polite requests and past habitual actions.',
          '"Scarcely... when" and "No sooner... than" pair strictly.',
        ],
        xpReward: 30,
        coinReward: 25,
        questions: [
          {
            id: 'ew1_q1',
            prompt: 'Choose the correct verb: Neither of the two experiment reports ___ complete yet.',
            options: ['are', 'is', 'were', 'have'],
            correctAnswer: 'is',
            explanation: '"Neither" is singular and requires the singular present verb "is".',
          },
          {
            id: 'ew1_q2',
            prompt: 'Select the best modal: Candidates ___ carry their hall ticket inside the examination hall.',
            options: ['might', 'must', 'could', 'dare'],
            correctAnswer: 'must',
            explanation: '"Must" expresses mandatory rule or strict obligation.',
          },
          {
            id: 'ew1_q3',
            prompt: 'Ten kilometres ___ a long distance to walk without water.',
            options: ['are', 'were', 'is', 'have been'],
            correctAnswer: 'is',
            explanation: 'Distances, sums of money, and periods treated as a single unit take a singular verb.',
          },
        ],
      },
      {
        id: 'eng_stage_2',
        worldId: 'world_english',
        stageNumber: 2,
        title: 'Rhetoric Spire — Reported Speech & Literary Craft',
        conceptFocus: 'Narration Transformations & Poetic Devices',
        lessonSummary:
          'When reporting past speech, shift present tenses back one step ("is" → "was", "will" → "would"), except for universal scientific truths. Spot metaphor, alliteration, and situational irony.',
        keyTakeaways: [
          'Universal truths retain present simple tense even after "said that".',
          'In reported questions, drop question marks and put subject before verb.',
          'Situational irony occurs when outcomes contradict expectations.',
        ],
        xpReward: 40,
        coinReward: 35,
        questions: [
          {
            id: 'ew2_q1',
            prompt: 'Convert to reported speech: Riya said, "The Earth revolves around the Sun."',
            options: [
              'Riya said that the Earth revolved around the Sun.',
              'Riya said that the Earth revolves around the Sun.',
              'Riya told that the Earth is revolving around the Sun.',
              'Riya asked if the Earth revolves around the Sun.',
            ],
            correctAnswer: 'Riya said that the Earth revolves around the Sun.',
            explanation: 'Universal scientific facts keep the simple present tense.',
          },
          {
            id: 'ew2_q2',
            prompt: 'Which literary device appears in "The wind whispered warnings across the wheat"?',
            options: ['Oxymoron', 'Personification & Alliteration', 'Hyperbole', 'Pun'],
            correctAnswer: 'Personification & Alliteration',
            explanation: 'Wind is given human action ("whispered") and repeating /w/ sound creates alliteration.',
          },
          {
            id: 'ew2_q3',
            prompt: 'Choose the right reported form: Teacher said to Arjun, "Open your notebook."',
            options: [
              'Teacher said Arjun open your notebook.',
              'Teacher instructed Arjun to open his notebook.',
              'Teacher asked Arjun if he opened his notebook.',
              'Teacher requested that Arjun opens notebook.',
            ],
            correctAnswer: 'Teacher instructed Arjun to open his notebook.',
            explanation: 'Imperatives report using an infinitive clause: instructed + object + to + verb.',
          },
        ],
      },
      {
        id: 'eng_stage_3',
        worldId: 'world_english',
        stageNumber: 3,
        title: 'Critique Citadel — Voice, Conditionals & Prose Boss',
        conceptFocus: 'Passive Voice, Clauses & Formal Coherence',
        lessonSummary:
          'Clear formal expression combines accurate active-passive shifts, first/second conditionals, and precise connectors without redundancy.',
        keyTakeaways: [
          'In passive voice, match tense: simple past uses was/were + past participle.',
          '"No sooner had ... than" and "Hardly had ... when" require subject-auxiliary inversion.',
          'First conditional: If + Simple Present -> will + base verb.',
        ],
        xpReward: 45,
        coinReward: 40,
        bossName: 'Lexicon Empress Lyra',
        bossSubtitle: 'English World Stage Boss',
        questions: [
          {
            id: 'ew3_q1',
            prompt: 'Convert to passive voice: "The jury awarded Priya the gold medal."',
            options: [
              'Priya is awarded the gold medal by the jury.',
              'Priya was awarded the gold medal by the jury.',
              'Priya has awarded the gold medal to the jury.',
              'The jury was awarded by Priya.',
            ],
            correctAnswer: 'Priya was awarded the gold medal by the jury.',
            explanation: 'Simple past active ("awarded") transforms to "was awarded".',
          },
          {
            id: 'ew3_q2',
            prompt: 'Complete the sentence: "No sooner had the train arrived _____ the passengers boarded."',
            options: ['when', 'then', 'than', 'where'],
            correctAnswer: 'than',
            explanation: 'Correlative "No sooner ... than" strictly pairs with "than".',
          },
          {
            id: 'ew3_q3',
            prompt: 'Choose the correct conditional: "If it rains this evening, we _____ the telescope session indoors."',
            options: ['held', 'will hold', 'would holding', 'had held'],
            correctAnswer: 'will hold',
            explanation: 'Open future condition pairs present tense ("rains") with "will + base verb".',
          },
        ],
      },
    ],
  },
  {
    id: 'world_history',
    title: 'History World',
    subject: 'Social Science',
    tagline: 'Trace freedom movements, global trade & revolutions.',
    accentGradient: 'from-amber-500 to-orange-600',
    stages: [
      {
        id: 'his_stage_1',
        worldId: 'world_history',
        stageNumber: 1,
        title: 'Nationalism & Satyagraha Trail',
        conceptFocus: 'Modern Europe & Indian Freedom Struggle',
        lessonSummary:
          '19th-century Europe witnessed unification of Italy (Mazzini, Cavour, Garibaldi) and Germany (Bismarck). In India, Gandhiji united regions via Non-Cooperation (1920) and Dandi Salt March (1930).',
        keyTakeaways: [
          'Civil Code of 1804 (Napoleonic Code) ended birth privileges and established legal equality.',
          'Poona Pact (1932) between Gandhiji & Dr. B.R. Ambedkar reserved seats in general electorates.',
          'Printing press accelerated vernacular reform movements across India.',
        ],
        xpReward: 35,
        coinReward: 30,
        questions: [
          {
            id: 'hw1_q1',
            prompt: 'Who led the Dandi Salt March starting on 12 March 1930?',
            options: ['Subhas Chandra Bose', 'Mahatma Gandhi', 'Lala Lajpat Rai', 'Sardar Patel'],
            correctAnswer: 'Mahatma Gandhi',
            explanation: 'Gandhiji marched 240 miles from Sabarmati to Dandi to break the colonial salt law.',
          },
          {
            id: 'hw1_q2',
            prompt: 'Which leader was the chief architect of German unification through "blood and iron"?',
            options: ['Giuseppe Mazzini', 'Otto von Bismarck', 'Napoleon Bonaparte', 'Victor Emmanuel II'],
            correctAnswer: 'Otto von Bismarck',
            explanation: 'Prussian Chief Minister Bismarck led three wars completing German unification in 1871.',
          },
          {
            id: 'hw1_q3',
            prompt: 'Who invented the movable-type printing press in Europe (1440s)?',
            options: ['Johannes Gutenberg', 'Marco Polo', 'James Watt', 'Galileo Galilei'],
            correctAnswer: 'Johannes Gutenberg',
            explanation: 'Gutenberg adapted olive press technology with metal letter moulds in Strasbourg/Mainz.',
          },
        ],
      },
      {
        id: 'his_stage_2',
        worldId: 'world_history',
        stageNumber: 2,
        title: 'Constitutional & Global Horizons',
        conceptFocus: 'Federalism, Global Trade & Democratic Rights',
        lessonSummary:
          'Modern democracies thrive on power-sharing between Union, State, and Local Panchayati Raj tiers, backed by Constitutional division of Union, State, and Concurrent Lists.',
        keyTakeaways: [
          '73rd & 74th Constitutional Amendments strengthened third-tier local self-government.',
          'Silk Routes connected Asia, Europe, and Africa centuries before industrial capitalism.',
          'Reserve Bank of India supervises formal-sector bank credit and SHGs.',
        ],
        xpReward: 40,
        coinReward: 35,
        questions: [
          {
            id: 'hw2_q1',
            prompt: 'Subjects like Education, Forests & Marriage belong to which Constitutional list in India?',
            options: ['Union List', 'State List', 'Concurrent List', 'Residuary Only'],
            correctAnswer: 'Concurrent List',
            explanation: 'Both Parliament and State Legislatures can legislate on Concurrent List subjects.',
          },
          {
            id: 'hw2_q2',
            prompt: 'Which historical network linked Chinese silk, Indian textiles, and Mediterranean spices?',
            options: ['Golden Quadrilateral', 'Silk Routes', 'Suez Corridor', 'Trans-Siberian Rail'],
            correctAnswer: 'Silk Routes',
            explanation: 'Overland and maritime Silk Routes connected distant civilizations pre-1500.',
          },
          {
            id: 'hw2_q3',
            prompt: 'Formal-sector bank loans in India are supervised by:',
            options: ['NITI Aayog', 'SEBI', 'Reserve Bank of India (RBI)', 'Election Commission'],
            correctAnswer: 'Reserve Bank of India (RBI)',
            explanation: 'RBI monitors bank cash reserves and ensures fair credit access.',
          },
        ],
      },
      {
        id: 'his_stage_3',
        worldId: 'world_history',
        stageNumber: 3,
        title: 'Republic Summit — Freedom & Constitution Boss',
        conceptFocus: 'Civil Disobedience, Constituent Assembly & Globalisation',
        lessonSummary:
          'Constitutional democracy rests on Fundamental Rights, an independent judiciary, universal adult franchise, and transparent economic institutions connecting citizens worldwide.',
        keyTakeaways: [
          'Quit India resolution (August 1942) raised the call "Do or Die".',
          'Dr. B.R. Ambedkar chaired the Drafting Committee of the Indian Constitution.',
          'Universal Adult Franchise grants equal voting rights without discrimination.',
        ],
        xpReward: 45,
        coinReward: 40,
        bossName: 'Archivist Chronos',
        bossSubtitle: 'History World Stage Boss',
        questions: [
          {
            id: 'hw3_q1',
            prompt: 'Which movement launched in August 1942 demanded an immediate end to British rule in India?',
            options: ['Swadeshi Movement', 'Quit India Movement', 'Home Rule League', 'Champaran Satyagraha'],
            correctAnswer: 'Quit India Movement',
            explanation: 'Adopted in Bombay on 8 August 1942 with Mahatma Gandhi’s "Do or Die" speech.',
          },
          {
            id: 'hw3_q2',
            prompt: 'Who was elected the permanent President of the Constituent Assembly of India?',
            options: ['Dr. Rajendra Prasad', 'Jawaharlal Nehru', 'Dr. B.R. Ambedkar', 'Sardar Patel'],
            correctAnswer: 'Dr. Rajendra Prasad',
            explanation: 'Dr. Rajendra Prasad presided over the Constituent Assembly and became India’s first President.',
          },
          {
            id: 'hw3_q3',
            prompt: 'Which Constitutional Article safeguards the Right to Constitutional Remedies via court writs?',
            options: ['Article 14', 'Article 19', 'Article 21', 'Article 32'],
            correctAnswer: 'Article 32',
            explanation: 'Article 32 enables citizens to move the Supreme Court to enforce Fundamental Rights.',
          },
        ],
      },
    ],
  },
  {
    id: 'world_geography',
    title: 'Geography World',
    subject: 'Geography',
    tagline: 'Navigate soils, river basins, monsoons, agriculture & energy.',
    accentGradient: 'from-cyan-500 to-blue-600',
    stages: [
      {
        id: 'geo_stage_1',
        worldId: 'world_geography',
        stageNumber: 1,
        title: 'Terrain & Watershed Basin',
        conceptFocus: 'Indian Soils, Rainwater Harvesting & Crops',
        lessonSummary:
          'Alluvial soil dominates the fertile Indo-Gangetic plains, while Black (Regur) soil retains moisture ideally for cotton. India harvests Kharif crops (monsoon: rice, maize) and Rabi crops (winter: wheat, gram).',
        keyTakeaways: [
          'Black soil is also known as Regur soil and develops deep cracks in summer for aeration.',
          'Contour ploughing and terrace farming curb soil erosion on hills.',
          'Rooftop rainwater harvesting is mandatory in Tamil Nadu.',
        ],
        xpReward: 35,
        coinReward: 30,
        questions: [
          {
            id: 'gw1_q1',
            prompt: 'Which soil type is famous for cotton cultivation on the Deccan plateau?',
            options: ['Laterite soil', 'Black (Regur) soil', 'Arid sandy soil', 'Mountain podzol'],
            correctAnswer: 'Black (Regur) soil',
            explanation: 'Black soil holds moisture effectively and is rich in calcium carbonate & magnesium.',
          },
          {
            id: 'gw1_q2',
            prompt: 'Which crop pair belongs to the Rabi (winter) season?',
            options: ['Rice & Cotton', 'Wheat & Gram', 'Jute & Groundnut', 'Bajra & Maize'],
            correctAnswer: 'Wheat & Gram',
            explanation: 'Rabi crops are sown Oct–Dec and harvested Apr–Jun; wheat and gram lead India’s Rabi output.',
          },
          {
            id: 'gw1_q3',
            prompt: 'Which method slows water run-off down sloped Himalayan hillsides?',
            options: ['Slash and burn', 'Terrace farming', 'Over-irrigation', 'Strip mining'],
            correctAnswer: 'Terrace farming',
            explanation: 'Cutting flat steps on slopes slows rainwater velocity and preserves topsoil.',
          },
        ],
      },
      {
        id: 'geo_stage_2',
        worldId: 'world_geography',
        stageNumber: 2,
        title: 'Minerals, Corridors & Clean Energy',
        conceptFocus: 'Energy Conservation & National Lifelines',
        lessonSummary:
          'Shift from finite fossil fuels toward solar, wind, geothermal, and biogas energy. Industrial locations balance raw materials, power, skilled labour, and port connectivity like Visakhapatnam & Mumbai.',
        keyTakeaways: [
          'Chota Nagpur plateau holds India’s richest concentration of iron-ore and coal.',
          'Solar energy is abundant across Rajasthan, Gujarat, and Andhra Pradesh.',
          'Waterways are the most fuel-efficient and eco-friendly freight mode.',
        ],
        xpReward: 40,
        coinReward: 35,
        questions: [
          {
            id: 'gw2_q1',
            prompt: 'Which energy source is BOTH renewable and produces zero greenhouse combustion?',
            options: ['Lignite coal', 'Photovoltaic Solar Energy', 'Crude petroleum', 'Diesel generator'],
            correctAnswer: 'Photovoltaic Solar Energy',
            explanation: 'Solar cells convert sunlight directly into electricity without burning fossil fuel.',
          },
          {
            id: 'gw2_q2',
            prompt: 'Which plateau region is called the "Mineral Heartland" of India?',
            options: ['Malwa Plateau', 'Chota Nagpur Plateau', 'Ladakh Plateau', 'Shillong Basin'],
            correctAnswer: 'Chota Nagpur Plateau',
            explanation: 'Jharkhand-Odisha-West Bengal belt holds high-grade iron, coal, mica & bauxite.',
          },
          {
            id: 'gw2_q3',
            prompt: 'Which transport mode has the lowest per-tonne-km fuel cost for heavy bulk cargo?',
            options: ['Airways', 'Roadways', 'Inland & Coastal Waterways', 'Metro Rail'],
            correctAnswer: 'Inland & Coastal Waterways',
            explanation: 'Water transport carries bulky freight cleanly with minimal energy friction.',
          },
        ],
      },
      {
        id: 'geo_stage_3',
        worldId: 'world_geography',
        stageNumber: 3,
        title: 'Monsoon & Plate Citadel — Biosphere Boss',
        conceptFocus: 'Monsoon Dynamics, River Systems & Conservation',
        lessonSummary:
          'India’s monsoon winds reverse seasonally due to differential land-sea heating, feeding snow-fed Himalayan rivers and rain-fed peninsular rivers across diverse biosphere reserves.',
        keyTakeaways: [
          'The Tropic of Cancer (23°30′ N) crosses 8 Indian states.',
          'Godavari is the longest peninsular river, nicknamed Dakshin Ganga.',
          'Sundarbans hosts the world’s largest mangrove delta formed by Ganga-Brahmaputra.',
        ],
        xpReward: 45,
        coinReward: 40,
        bossName: 'Terra Colossus Gaia',
        bossSubtitle: 'Geography World Stage Boss',
        questions: [
          {
            id: 'gw3_q1',
            prompt: 'Which mangrove forest delta is jointly formed by the Ganga and Brahmaputra rivers?',
            options: ['Pitchavaram', 'Sundarbans', 'Bhitarkanika', 'Rann of Kutch'],
            correctAnswer: 'Sundarbans',
            explanation: 'Sundarbans spans West Bengal and Bangladesh and takes its name from Sundari trees.',
          },
          {
            id: 'gw3_q2',
            prompt: 'Which peninsular river flows westward into the Arabian Sea through a rift valley?',
            options: ['Godavari', 'Kaveri', 'Narmada', 'Mahanadi'],
            correctAnswer: 'Narmada',
            explanation: 'Both Narmada and Tapi flow westward through rift valleys into the Arabian Sea.',
          },
          {
            id: 'gw3_q3',
            prompt: 'Which wind system brings winter rainfall to Tamil Nadu’s Coromandel Coast?',
            options: ['Southwest Monsoon', 'Northeast (Retreating) Monsoon', 'Loo dry winds', 'Polar Easterlies'],
            correctAnswer: 'Northeast (Retreating) Monsoon',
            explanation: 'As Northeast winds cross the Bay of Bengal, they pick up moisture and rain over coastal Tamil Nadu.',
          },
        ],
      },
    ],
  },
];

export const MULTIPLAYER_BATTLE_DECKS: Record<string, QuizBattleQuestion[]> = {
  Mathematics: [
    {
      id: 'mb_math_1',
      prompt: 'If the roots of ax² + bx + c = 0 are equal in magnitude and opposite in sign, which is true?',
      options: ['a = 0', 'b = 0', 'c = 0', 'b = c'],
      correctAnswer: 'b = 0',
      explanation: 'Sum of roots = -b/a = 0 => b = 0.',
      conceptTag: 'Quadratic Equations',
    },
    {
      id: 'mb_math_2',
      prompt: 'What is the distance of point P(6, 8) from the origin O(0, 0)?',
      options: ['14 units', '10 units', '7 units', '12 units'],
      correctAnswer: '10 units',
      explanation: '√(6² + 8²) = √(36 + 64) = √100 = 10.',
      conceptTag: 'Coordinate Geometry',
    },
    {
      id: 'mb_math_3',
      prompt: 'Find the 10th term of the AP: 2, 7, 12, ...',
      options: ['45', '47', '52', '42'],
      correctAnswer: '47',
      explanation: 'a₁₀ = a + 9d = 2 + 9(5) = 47.',
      conceptTag: 'Arithmetic Progressions',
    },
    {
      id: 'mb_math_4',
      prompt: 'If sin A = 1/2 (0° < A < 90°), what is cos A?',
      options: ['1/2', '√3/2', '1/√2', '1'],
      correctAnswer: '√3/2',
      explanation: 'Since sin 30° = 1/2, A = 30° and cos 30° = √3/2.',
      conceptTag: 'Trigonometry',
    },
    {
      id: 'mb_math_5',
      prompt: 'Two fair coins are tossed simultaneously. What is P(at least one head)?',
      options: ['1/4', '1/2', '3/4', '1'],
      correctAnswer: '3/4',
      explanation: 'Outcomes with at least one head: {HH, HT, TH} out of 4 = 3/4.',
      conceptTag: 'Probability',
    },
  ],
  Science: [
    {
      id: 'mb_sci_1',
      prompt: 'Which salt is formed when baking soda (NaHCO₃) is heated strongly?',
      options: ['Bleaching powder', 'Sodium carbonate (washing soda base)', 'Plaster of Paris', 'Calcium oxide'],
      correctAnswer: 'Sodium carbonate (washing soda base)',
      explanation: '2NaHCO₃ → Na₂CO₃ + H₂O + CO₂↑.',
      conceptTag: 'Acids, Bases & Salts',
    },
    {
      id: 'mb_sci_2',
      prompt: 'An electric bulb is rated 220 V and 100 W. When operated on 110 V, power consumed is:',
      options: ['100 W', '50 W', '25 W', '75 W'],
      correctAnswer: '25 W',
      explanation: 'P ∝ V² (fixed R). Halving voltage quarters power: 100 / 4 = 25 W.',
      conceptTag: 'Electricity',
    },
    {
      id: 'mb_sci_3',
      prompt: 'Which hormone lowers blood sugar levels in humans?',
      options: ['Adrenaline', 'Thyroxin', 'Insulin', 'Auxin'],
      correctAnswer: 'Insulin',
      explanation: 'Pancreatic beta cells secrete insulin to regulate blood glucose.',
      conceptTag: 'Control & Coordination',
    },
    {
      id: 'mb_sci_4',
      prompt: 'Which mirror always forms a virtual, erect, and diminished image?',
      options: ['Concave mirror', 'Convex mirror', 'Parabolic mirror', 'Plane mirror'],
      correctAnswer: 'Convex mirror',
      explanation: 'Convex rear-view mirrors always form upright, smaller virtual images.',
      conceptTag: 'Optics',
    },
    {
      id: 'mb_sci_5',
      prompt: 'Only about what % of energy transfers from one trophic level to the next?',
      options: ['50%', '25%', '10%', '1%'],
      correctAnswer: '10%',
      explanation: 'Lindeman’s 10% law: ~90% is lost as heat/life processes at each trophic step.',
      conceptTag: 'Our Environment',
    },
  ],
  English: [
    {
      id: 'mb_eng_1',
      prompt: 'Fill in the blank: Each of the athletes ___ given a verification badge.',
      options: ['were', 'was', 'have', 'are'],
      correctAnswer: 'was',
      explanation: 'Distributive pronoun "Each" takes a singular verb ("was").',
      conceptTag: 'Subject-Verb Concord',
    },
    {
      id: 'mb_eng_2',
      prompt: 'Identify the figure of speech: "All the world’s a stage."',
      options: ['Simile', 'Metaphor', 'Alliteration', 'Onomatopoeia'],
      correctAnswer: 'Metaphor',
      explanation: 'Direct implied comparison without "like" or "as".',
      conceptTag: 'Poetic Devices',
    },
    {
      id: 'mb_eng_3',
      prompt: 'Select correct reported form: He asked me, "Where do you live?"',
      options: [
        'He asked me where did I live.',
        'He asked me where I lived.',
        'He told me where I live?',
        'He asked me that where I lived.',
      ],
      correctAnswer: 'He asked me where I lived.',
      explanation: 'Reported wh-questions drop auxiliary "did" and shift to statement word order.',
      conceptTag: 'Reported Speech',
    },
    {
      id: 'mb_eng_4',
      prompt: 'Which word is a synonym of "Concise"?',
      options: ['Verbose', 'Succinct', 'Ambiguous', 'Redundant'],
      correctAnswer: 'Succinct',
      explanation: 'Succinct means briefly and clearly expressed.',
      conceptTag: 'Vocabulary',
    },
    {
      id: 'mb_eng_5',
      prompt: 'Choose correct connector: ___ heavy rain, the science exhibition opened on schedule.',
      options: ['Because of', 'In spite of', 'Therefore', 'Although'],
      correctAnswer: 'In spite of',
      explanation: '"In spite of" followed by a noun phrase expresses contrast.',
      conceptTag: 'Grammar Connectors',
    },
  ],
  'Social Science': [
    {
      id: 'mb_sst_1',
      prompt: 'When was the Non-Cooperation-Khilafat Movement launched in India?',
      options: ['1915', '1921', '1930', '1942'],
      correctAnswer: '1921',
      explanation: 'Ratified at the Nagpur Congress session (Dec 1920) and launched in January 1921.',
      conceptTag: 'Nationalism in India',
    },
    {
      id: 'mb_sst_2',
      prompt: 'In India’s three-tier federalism, the third tier consists of:',
      options: ['Union Ministries', 'High Courts', 'Panchayats & Municipalities', 'Governors'],
      correctAnswer: 'Panchayats & Municipalities',
      explanation: 'Local self-government institutions form the third tier beneath Union & State.',
      conceptTag: 'Federalism',
    },
    {
      id: 'mb_sst_3',
      prompt: 'Which institution publishes the Human Development Report (HDI)?',
      options: ['World Bank', 'UNDP', 'WTO', 'IMF'],
      correctAnswer: 'UNDP',
      explanation: 'United Nations Development Programme (UNDP) ranks nations by health, education & income.',
      conceptTag: 'Development',
    },
    {
      id: 'mb_sst_4',
      prompt: 'Which river valley hosts the Hirakud Multipurpose Project?',
      options: ['Satluj', 'Mahanadi', 'Narmada', 'Krishna'],
      correctAnswer: 'Mahanadi',
      explanation: 'Hirakud Dam is constructed across the Mahanadi river in Odisha.',
      conceptTag: 'Water Resources',
    },
    {
      id: 'mb_sst_5',
      prompt: 'Who wrote "Gulamgiri" (1871) advocating social equality?',
      options: ['Jyotiba Phule', 'Raja Rammohun Roy', 'Bal Gangadhar Tilak', 'Subramania Bharati'],
      correctAnswer: 'Jyotiba Phule',
      explanation: 'Mahatma Jyotirao Phule authored Gulamgiri challenging caste discrimination.',
      conceptTag: 'Print Culture',
    },
  ],
  Geography: [
    {
      id: 'mb_geo_1',
      prompt: 'Which crop is a "golden fibre" grown widely in West Bengal’s delta?',
      options: ['Cotton', 'Silk', 'Jute', 'Rubber'],
      correctAnswer: 'Jute',
      explanation: 'Jute thrives in fertile floodplains and is called India’s golden fibre.',
      conceptTag: 'Agriculture',
    },
    {
      id: 'mb_geo_2',
      prompt: 'Which non-conventional energy station runs in Kutch / Gulf of Khambhat?',
      options: ['Nuclear', 'Tidal Energy', 'Bituminous Thermal', 'Hydel Dam'],
      correctAnswer: 'Tidal Energy',
      explanation: 'Gujarat’s Gulfs of Khambhat & Kutch provide ideal tidal range conditions.',
      conceptTag: 'Energy Resources',
    },
    {
      id: 'mb_geo_3',
      prompt: 'Which port is the deepest landlocked and well-protected east coast port?',
      options: ['Chennai', 'Visakhapatnam', 'Kochi', 'Marmagao'],
      correctAnswer: 'Visakhapatnam',
      explanation: 'Visakhapatnam is a natural deep landlocked port on Andhra Pradesh’s coast.',
      conceptTag: 'Lifelines of Economy',
    },
    {
      id: 'mb_geo_4',
      prompt: 'Intensive leaching due to heavy tropical rainfall forms which brick-red soil?',
      options: ['Alluvial', 'Laterite', 'Black', 'Peaty'],
      correctAnswer: 'Laterite',
      explanation: 'Laterite derives from Latin "later" (brick) under high temperature & rainfall.',
      conceptTag: 'Resources & Soil',
    },
    {
      id: 'mb_geo_5',
      prompt: 'Project Tiger was launched across India in which year?',
      options: ['1952', '1973', '1986', '1999'],
      correctAnswer: '1973',
      explanation: 'Project Tiger launched in 1973 at Corbett to protect Bengal tigers & habitats.',
      conceptTag: 'Forest & Wildlife',
    },
  ],
  Reasoning: [
    {
      id: 'mb_rsn_1',
      prompt: 'Find the next number in the pattern: 3, 9, 27, 81, ?',
      options: ['162', '216', '243', '324'],
      correctAnswer: '243',
      explanation: 'Each term multiplies by 3 (3ⁿ): 81 × 3 = 243.',
      conceptTag: 'Number Series',
    },
    {
      id: 'mb_rsn_2',
      prompt: 'If STUDY is coded as TUVEZ, how is BRAIN coded in the same rule?',
      options: ['CSBJO', 'CSBJM', 'CRBJO', 'ATZHM'],
      correctAnswer: 'CSBJO',
      explanation: 'Each letter shifts +1 forward in the alphabet: B→C, R→S, A→B, I→J, N→O.',
      conceptTag: 'Coding-Decoding',
    },
    {
      id: 'mb_rsn_3',
      prompt: 'A student walks 4 km North, turns right and walks 3 km East. How far is she from start?',
      options: ['7 km', '5 km', '1 km', '6 km'],
      correctAnswer: '5 km',
      explanation: 'By Pythagoras theorem: √(4² + 3²) = √25 = 5 km.',
      conceptTag: 'Direction Sense',
    },
    {
      id: 'mb_rsn_4',
      prompt: 'Choose the odd one out: Triangle, Circle, Cube, Rectangle',
      options: ['Triangle', 'Circle', 'Cube', 'Rectangle'],
      correctAnswer: 'Cube',
      explanation: 'Cube is a 3D solid figure whereas Triangle, Circle, and Rectangle are 2D plane figures.',
      conceptTag: 'Classification',
    },
    {
      id: 'mb_rsn_5',
      prompt: 'All physicists are scientists. Some scientists teach. Which conclusion MUST follow?',
      options: [
        'All physicists teach',
        'No physicist teaches',
        'Physicists belong to the group of scientists',
        'Everyone who teaches is a physicist',
      ],
      correctAnswer: 'Physicists belong to the group of scientists',
      explanation: 'Direct subset syllogism: since all physicists are scientists, every physicist is a scientist.',
      conceptTag: 'Syllogism & Logic',
    },
  ],
};

export interface ProfileThemeMeta {
  key: string;
  label: string;
  panelClasses: string;
  accentLabelClass: string;
}

export const PROFILE_BANNER_THEMES: Record<string, ProfileThemeMeta> = {
  theme_starlight: {
    key: 'theme_starlight',
    label: 'Starlight Scholar Theme',
    panelClasses:
      'ring-1 ring-indigo-500/45 bg-gradient-to-br from-indigo-50/90 via-white to-sky-50/80 dark:from-indigo-950/75 dark:via-slate-900/95 dark:to-sky-950/60',
    accentLabelClass: 'text-indigo-700 dark:text-indigo-300',
  },
  theme_auric: {
    key: 'theme_auric',
    label: 'Auric Excellence Theme',
    panelClasses:
      'ring-1 ring-amber-500/50 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/75 dark:from-amber-950/65 dark:via-slate-900/95 dark:to-slate-950/90',
    accentLabelClass: 'text-amber-700 dark:text-amber-300',
  },
};

export function getProfileThemeMeta(profileTheme?: string): ProfileThemeMeta | null {
  if (!profileTheme) return null;
  return PROFILE_BANNER_THEMES[profileTheme] || null;
}

export function evaluateEligibleBadges(params: {
  profile: UserProfile;
  exams: ExamRecord[];
  progressMap: Record<string, ChapterProgress>;
  claims: AchievementClaim[];
  notes: StudyNote[];
  studyPlans: StudyPlanItem[];
  completedStageIds?: string[];
  battlesWon?: number;
}): Array<{ badgeId: string; title: string; coinBonus: number }> {
  const { profile, exams, progressMap, claims, notes, studyPlans, completedStageIds = [], battlesWon = 0 } = params;
  const alreadyClaimed = new Set(claims.map((c) => c.badgeId).filter(Boolean) as string[]);
  const evaluatedExams = exams.filter((e) => e.status === 'evaluated' || e.status === 'teacher_reviewed');
  const completedChapters = Object.values(progressMap).filter((c) => c.completed);
  const completedPlans = studyPlans.filter((p) => p.completed);

  const earned: Array<{ badgeId: string; title: string; coinBonus: number }> = [];
  const check = (badgeId: string, cond: boolean) => {
    if (!cond || alreadyClaimed.has(badgeId)) return;
    const def = GAMING_BADGES.find((b) => b.id === badgeId);
    if (def) earned.push({ badgeId: def.id, title: def.title, coinBonus: def.coinBonus });
  };

  check(
    'maths_master',
    evaluatedExams.some((e) => e.subject.toLowerCase().includes('math') && (e.percentage || 0) >= 85) ||
      completedStageIds.includes('maths_stage_3')
  );
  check(
    'science_star',
    evaluatedExams.some(
      (e) =>
        ['science', 'physics', 'chemistry', 'biology'].some((k) => e.subject.toLowerCase().includes(k)) &&
        (e.percentage || 0) >= 80
    ) || completedStageIds.includes('sci_stage_3')
  );
  check(
    'reading_champion',
    notes.length >= 3 ||
      evaluatedExams.some((e) => e.subject.toLowerCase().includes('english') && (e.percentage || 0) >= 80) ||
      completedStageIds.includes('eng_stage_2')
  );
  check('quiz_champion', evaluatedExams.length >= 3 || battlesWon >= 1);
  check('consistency_champion', (profile.streakDays || 0) >= 5 && completedPlans.length >= 3);
  check(
    'perfect_score',
    evaluatedExams.some((e) => (e.percentage || 0) >= 95) ||
      claims.some((c) => c.claimKey.startsWith('adv_perfect_'))
  );
  check('fast_learner', completedChapters.length >= 2 || completedStageIds.length >= 3);
  check(
    'improvement_star',
    claims.some((c) => c.activityType === 'improvement') || (profile.improvementScore || 0) >= 5
  );

  const uniqueBadgesCount = new Set([...alreadyClaimed, ...earned.map((e) => e.badgeId)]).size;
  check('study_legend', (profile.level || 1) >= 5 && uniqueBadgesCount >= 4);

  return earned;
}
