import type { SubjectSyllabus } from '../types/studySphere';

export interface ArenaBattleQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  hint: string;
  conceptTag: string;
  subject?: string;
}

export interface BossEncounter {
  id: string;
  bossName: string;
  bossTitle: string;
  subject: string;
  difficulty: 'Scout' | 'Challenger' | 'Legend';
  xpReward: number;
  coinReward?: number;
  emblemType?: 'numerion' | 'solaris' | 'sentinel' | 'astraea' | 'syllogix' | 'alchemist' | 'omniscience';
  accentGradient?: string;
  tauntLine?: string;
  questions: ArenaBattleQuestion[];
}

export interface SprintStatement {
  id: string;
  subject: string;
  statement: string;
  isTrue: boolean;
  reason: string;
}

export interface MemoryPairDeck {
  id: string;
  title: string;
  subject: string;
  pairs: Array<{ id: string; term: string; match: string }>;
}

const SEEN_ARENA_STORAGE_KEY = 'ss_seen_arena_questions_v2';

export function readSeenArenaIds(): string[] {
  try {
    const raw = localStorage.getItem(SEEN_ARENA_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markSeenArenaIds(ids: string[]): void {
  if (!ids.length) return;
  try {
    const existing = readSeenArenaIds();
    const merged = Array.from(new Set([...existing, ...ids])).slice(-110);
    localStorage.setItem(SEEN_ARENA_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage issues
  }
}

export interface BossMasteryEntry {
  wins: number;
  bestStars: number;
  bestScore: number;
  lastClearedAtMs: number;
}

const BOSS_MASTERY_KEY = 'ss_arena_boss_mastery_v1';

export function readBossMastery(): Record<string, BossMasteryEntry> {
  try {
    const raw = localStorage.getItem(BOSS_MASTERY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, BossMasteryEntry>) : {};
  } catch {
    return {};
  }
}

export function recordBossVictory(
  bossId: string,
  stars: number,
  score: number
): Record<string, BossMasteryEntry> {
  const map = readBossMastery();
  const prev = map[bossId];
  map[bossId] = {
    wins: (prev?.wins || 0) + 1,
    bestStars: Math.max(prev?.bestStars || 0, Math.min(3, Math.max(1, stars))),
    bestScore: Math.max(prev?.bestScore || 0, score),
    lastClearedAtMs: Date.now(),
  };
  try {
    localStorage.setItem(BOSS_MASTERY_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
  return map;
}

export function shuffleArenaArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function selectFreshQuestions(
  pool: ArenaBattleQuestion[],
  count: number,
  extraExcludeIds: Set<string> = new Set()
): ArenaBattleQuestion[] {
  const persistedSeen = new Set(readSeenArenaIds());
  const isSeen = (q: ArenaBattleQuestion) =>
    extraExcludeIds.has(q.id) ||
    extraExcludeIds.has(q.prompt) ||
    persistedSeen.has(q.id);

  const unseen = shuffleArenaArray(pool.filter((q) => !isSeen(q)));
  const seenRemainder = shuffleArenaArray(pool.filter((q) => isSeen(q)));
  const picked = [...unseen, ...seenRemainder].slice(0, Math.min(count, pool.length));

  markSeenArenaIds(picked.map((q) => q.id));

  return picked.map((q) => ({
    ...q,
    options: shuffleArenaArray(q.options),
  }));
}

export function getScholarRank(level: number): { title: string; nextLevelTitle: string; progressPct: number } {
  const ranks = [
    { min: 1, title: 'Starlight Apprentice' },
    { min: 2, title: 'Orbit Explorer' },
    { min: 4, title: 'Comet Pathfinder' },
    { min: 6, title: 'Nebula Strategist' },
    { min: 9, title: 'Astrolabe Vanguard' },
    { min: 12, title: 'Cosmic Grandmaster' },
  ];
  let currentIdx = 0;
  for (let i = 0; i < ranks.length; i++) {
    if (level >= ranks[i].min) currentIdx = i;
  }
  const current = ranks[currentIdx];
  const next = ranks[Math.min(ranks.length - 1, currentIdx + 1)];
  return {
    title: current.title,
    nextLevelTitle: next.title,
    progressPct: Math.min(100, Math.max(15, (level / Math.max(1, next.min)) * 100)),
  };
}

export const BOSS_ENCOUNTERS: BossEncounter[] = [
  {
    id: 'boss-math-number-logic',
    bossName: 'Archmage Numerion',
    bossTitle: 'Guardian of Numbers & Equations',
    subject: 'Mathematics',
    difficulty: 'Challenger',
    xpReward: 40,
    coinReward: 30,
    emblemType: 'numerion',
    accentGradient: 'from-indigo-600 via-blue-600 to-cyan-500',
    tauntLine: 'Zeroes and ratios bend to discipline—prove every step!',
    questions: [
      {
        id: 'm1',
        subject: 'Mathematics',
        prompt: 'If HCF(36, 60) = 12, what is LCM(36, 60)?',
        options: ['120', '180', '240', '360'],
        correctAnswer: '180',
        explanation: 'Use HCF × LCM = Product of the two numbers: (36 × 60) / 12 = 180.',
        hint: 'Multiply the two numbers and divide by their HCF.',
        conceptTag: 'Real Numbers',
      },
      {
        id: 'm2',
        subject: 'Mathematics',
        prompt: 'How many zeroes can a quadratic polynomial x² - 5x + 6 have at most?',
        options: ['1', '2', '3', 'Infinite'],
        correctAnswer: '2',
        explanation: 'A polynomial of degree n has at most n real zeroes. Quadratic has degree 2.',
        hint: 'Look at the highest power (degree) of x.',
        conceptTag: 'Polynomials',
      },
      {
        id: 'm3',
        subject: 'Mathematics',
        prompt: 'What is the value of sin²(45°) + cos²(45°)?',
        options: ['0', '1/2', '1', '√2'],
        correctAnswer: '1',
        explanation: 'By the fundamental trigonometric identity, sin²θ + cos²θ = 1 for every angle θ.',
        hint: 'Recall the classic Pythagorean trig identity.',
        conceptTag: 'Trigonometry',
      },
      {
        id: 'm4',
        subject: 'Mathematics',
        prompt: 'Two lines a₁x + b₁y + c₁ = 0 and a₂x + b₂y + c₂ = 0 are parallel when:',
        options: [
          'a₁/a₂ ≠ b₁/b₂',
          'a₁/a₂ = b₁/b₂ = c₁/c₂',
          'a₁/a₂ = b₁/b₂ ≠ c₁/c₂',
          'a₁a₂ + b₁b₂ = 0',
        ],
        correctAnswer: 'a₁/a₂ = b₁/b₂ ≠ c₁/c₂',
        explanation: 'Equal slope ratios with different constant ratios mean parallel lines that never intersect.',
        hint: 'Parallel lines share the same slope but have different y-intercepts.',
        conceptTag: 'Linear Equations',
      },
      {
        id: 'm5',
        subject: 'Mathematics',
        prompt: 'If the discriminant D = b² - 4ac of a quadratic equation is negative, its roots are:',
        options: ['Two distinct real roots', 'Two equal real roots', 'No real roots', 'Always zero'],
        correctAnswer: 'No real roots',
        explanation: 'Square root of a negative number is non-real, so no real roots exist.',
        hint: 'Can you take the real square root of a negative number?',
        conceptTag: 'Quadratic Equations',
      },
      {
        id: 'm6',
        subject: 'Mathematics',
        prompt: 'What is the 10th term of the AP: 3, 7, 11, 15, ...?',
        options: ['35', '39', '43', '47'],
        correctAnswer: '39',
        explanation: 'aₙ = a + (n - 1)d = 3 + 9 × 4 = 39.',
        hint: 'First term a = 3, common difference d = 4, use a + 9d.',
        conceptTag: 'Arithmetic Progressions',
      },
      {
        id: 'm7',
        subject: 'Mathematics',
        prompt: 'The distance between points (0, 0) and (6, 8) on the coordinate plane is:',
        options: ['10 units', '14 units', '√48 units', '12 units'],
        correctAnswer: '10 units',
        explanation: 'By Pythagoras theorem √(6² + 8²) = √(36 + 64) = √100 = 10.',
        hint: 'Think of a classic 6-8-10 right triangle.',
        conceptTag: 'Coordinate Geometry',
      },
      {
        id: 'm8',
        subject: 'Mathematics',
        prompt: 'The sum of probabilities of an event E and its complement (not E) is always:',
        options: ['0', '0.5', '1', 'Depends on sample size'],
        correctAnswer: '1',
        explanation: 'Either an event occurs or it does not, so P(E) + P(not E) = 1.',
        hint: 'All mutually exclusive outcomes together make certainty.',
        conceptTag: 'Probability',
      },
      {
        id: 'm9',
        subject: 'Mathematics',
        prompt: 'What is the midpoint of the line segment joining (2, 6) and (8, 10)?',
        options: ['(5, 8)', '(6, 8)', '(10, 16)', '(3, 2)'],
        correctAnswer: '(5, 8)',
        explanation: 'Midpoint = ((2+8)/2, (6+10)/2) = (5, 8).',
        hint: 'Average the x-coordinates and average the y-coordinates.',
        conceptTag: 'Coordinate Geometry',
      },
      {
        id: 'm10',
        subject: 'Mathematics',
        prompt: 'If tan θ = 1 (with 0° < θ < 90°), then θ equals:',
        options: ['30°', '45°', '60°', '90°'],
        correctAnswer: '45°',
        explanation: 'At 45°, opposite and adjacent sides of a right triangle are equal, so tan 45° = 1.',
        hint: 'Which acute angle makes sin θ = cos θ?',
        conceptTag: 'Trigonometry',
      },
      {
        id: 'm11',
        subject: 'Mathematics',
        prompt: 'What is the curved surface area of a cylinder with radius r and height h?',
        options: ['πr²h', '2πrh', '2πr(r + h)', '4πr²'],
        correctAnswer: '2πrh',
        explanation: 'Unrolling a cylinder lateral wall forms a rectangle of width 2πr and height h.',
        hint: 'Circumference of the base multiplied by height.',
        conceptTag: 'Surface Areas & Volumes',
      },
      {
        id: 'm12',
        subject: 'Mathematics',
        prompt: 'A tangent to a circle intersects the circle at how many points?',
        options: ['Exactly one point', 'Two points', 'Three points', 'Zero points'],
        correctAnswer: 'Exactly one point',
        explanation: 'By definition, a tangent touches a circle at a single point of contact.',
        hint: 'Contrast a tangent with a secant that cuts through two points.',
        conceptTag: 'Circles',
      },
      {
        id: 'm13',
        subject: 'Mathematics',
        prompt: 'If the sum of zeroes of x² - kx + 9 is 6, what is the value of k?',
        options: ['3', '6', '-6', '9'],
        correctAnswer: '6',
        explanation: 'For ax² + bx + c, sum of zeroes = -b/a = -(-k)/1 = k = 6.',
        hint: 'Use α + β = -b/a.',
        conceptTag: 'Polynomials',
      },
      {
        id: 'm14',
        subject: 'Mathematics',
        prompt: 'For the data set 4, 7, 9, 9, 12, what is the mode?',
        options: ['7', '8.2', '9', '12'],
        correctAnswer: '9',
        explanation: 'Mode is the most frequently occurring value; 9 appears twice.',
        hint: 'Look for the number repeated most often.',
        conceptTag: 'Statistics',
      },
      {
        id: 'm15',
        subject: 'Mathematics',
        prompt: 'A fair six-sided die is rolled once. What is the probability of getting an even number?',
        options: ['1/6', '1/3', '1/2', '2/3'],
        correctAnswer: '1/2',
        explanation: 'Even faces are {2, 4, 6} out of 6 total outcomes -> 3/6 = 1/2.',
        hint: 'Count how many of {1, 2, 3, 4, 5, 6} are even.',
        conceptTag: 'Probability',
      },
      {
        id: 'm16',
        subject: 'Mathematics',
        prompt: 'If △ABC ~ △DEF and AB/DE = 2/3, what is the ratio of their areas Area(ABC)/Area(DEF)?',
        options: ['2/3', '4/9', '3/2', '8/27'],
        correctAnswer: '4/9',
        explanation: 'The ratio of areas of two similar triangles equals the square of the ratio of corresponding sides: (2/3)² = 4/9.',
        hint: 'Square the side ratio to compare areas.',
        conceptTag: 'Similar Triangles',
      },
    ],
  },
  {
    id: 'boss-sci-optics-energy',
    bossName: 'Prism Warden Solaris',
    bossTitle: 'Master of Light, Circuits & Life',
    subject: 'Science',
    difficulty: 'Challenger',
    xpReward: 40,
    coinReward: 30,
    emblemType: 'solaris',
    accentGradient: 'from-amber-500 via-orange-500 to-rose-500',
    tauntLine: 'Bend light through reason before my prism beam locks your shield!',
    questions: [
      {
        id: 's1',
        subject: 'Science',
        prompt: 'Why does a pencil dipped in a glass of water look bent at the surface?',
        options: [
          'Total internal reflection',
          'Refraction due to change in light speed',
          'Scattering by water molecules',
          'Diffraction along the glass rim',
        ],
        correctAnswer: 'Refraction due to change in light speed',
        explanation: 'Light slows down moving from air into water, changing direction (refraction).',
        hint: 'Light travels slower in optically denser water than in air.',
        conceptTag: 'Light & Optics',
      },
      {
        id: 's2',
        subject: 'Science',
        prompt: 'Which mirror always forms a diminished, virtual, upright image and is used as a rear-view mirror?',
        options: ['Plane mirror', 'Concave mirror', 'Convex mirror', 'Parabolic mirror'],
        correctAnswer: 'Convex mirror',
        explanation: 'Convex mirrors diverge rays to give a wider field of view and smaller upright images.',
        hint: 'Curves outward toward the viewer for a wide field of vision.',
        conceptTag: 'Spherical Mirrors',
      },
      {
        id: 's3',
        subject: 'Science',
        prompt: 'According to Ohm’s Law, if resistance stays constant and voltage doubles, electric current:',
        options: ['Halves', 'Doubles', 'Becomes four times', 'Stays unchanged'],
        correctAnswer: 'Doubles',
        explanation: 'Since I = V / R, current is directly proportional to potential difference V at constant temperature.',
        hint: 'Look at V = I × R.',
        conceptTag: 'Electricity',
      },
      {
        id: 's4',
        subject: 'Science',
        prompt: 'A solution turns red litmus paper blue. Its pH is most likely:',
        options: ['2', '5', '7', '10'],
        correctAnswer: '10',
        explanation: 'Bases turn red litmus blue and have pH values above 7.',
        hint: 'Neutral water is 7; acids are below 7; bases are above 7.',
        conceptTag: 'Acids, Bases & Salts',
      },
      {
        id: 's5',
        subject: 'Science',
        prompt: 'Which organelle carries out cellular respiration to produce ATP energy?',
        options: ['Ribosome', 'Mitochondrion', 'Golgi body', 'Lysosome'],
        correctAnswer: 'Mitochondrion',
        explanation: 'Mitochondria convert glucose and oxygen into usable cellular ATP.',
        hint: 'Often called the powerhouse of the cell.',
        conceptTag: 'Life Processes',
      },
      {
        id: 's6',
        subject: 'Science',
        prompt: 'In plants, which vascular tissue transports water and dissolved minerals upward from roots?',
        options: ['Phloem', 'Xylem', 'Cambium', 'Stomata'],
        correctAnswer: 'Xylem',
        explanation: 'Xylem moves water upward via transpiration pull; phloem moves sugars.',
        hint: 'Water goes up through Xy-, Food flows through Ph-.',
        conceptTag: 'Plant Transport',
      },
      {
        id: 's7',
        subject: 'Science',
        prompt: 'What is the SI unit of electrical resistance?',
        options: ['Ampere', 'Volt', 'Ohm (Ω)', 'Watt'],
        correctAnswer: 'Ohm (Ω)',
        explanation: 'Resistance is measured in Ohms (Ω), named after Georg Simon Ohm.',
        hint: 'Named after the scientist behind V = IR.',
        conceptTag: 'Electric Circuits',
      },
      {
        id: 's8',
        subject: 'Science',
        prompt: 'Why is nitrogen gas flushed into bags of potato chips?',
        options: [
          'To add salty flavour',
          'To prevent oxidation (rancidity) of oils',
          'To increase moisture',
          'To make chips heavier',
        ],
        correctAnswer: 'To prevent oxidation (rancidity) of oils',
        explanation: 'Nitrogen is unreactive and displaces oxygen, stopping fats from oxidizing.',
        hint: 'Unreactive gas replaces oxygen inside the packet.',
        conceptTag: 'Chemical Reactions',
      },
      {
        id: 's9',
        subject: 'Science',
        prompt: 'What is the SI unit of power of a lens?',
        options: ['Newton', 'Dioptre (D)', 'Joule', 'Tesla'],
        correctAnswer: 'Dioptre (D)',
        explanation: 'Power P = 1 / f (with focal length f in metres), measured in Dioptres.',
        hint: 'Used on eyeglass prescriptions like +2.0 D or -1.5 D.',
        conceptTag: 'Lenses & Eye',
      },
      {
        id: 's10',
        subject: 'Science',
        prompt: 'Which gas is liberated when zinc granules react with dilute hydrochloric acid?',
        options: ['Oxygen', 'Carbon dioxide', 'Hydrogen', 'Nitrogen'],
        correctAnswer: 'Hydrogen',
        explanation: 'Zn + 2HCl → ZnCl₂ + H₂↑; hydrogen gas burns with a pop sound.',
        hint: 'Burns with a characteristic pop sound near a flame.',
        conceptTag: 'Metals & Non-metals',
      },
      {
        id: 's11',
        subject: 'Science',
        prompt: 'Which part of the human brain controls posture, balance, and precise voluntary movement?',
        options: ['Medulla', 'Cerebellum', 'Pons', 'Spinal cord'],
        correctAnswer: 'Cerebellum',
        explanation: 'The cerebellum coordinates equilibrium, riding a bicycle, and walking in a straight line.',
        hint: 'Think of balance and motor coordination in the hindbrain.',
        conceptTag: 'Control & Coordination',
      },
      {
        id: 's12',
        subject: 'Science',
        prompt: 'How many covalent bonds does a single carbon atom typically form to complete its octet?',
        options: ['2', '3', '4', '6'],
        correctAnswer: '4',
        explanation: 'Carbon is tetravalent (4 valence electrons), forming four covalent bonds.',
        hint: 'Look at CH₄ (methane).',
        conceptTag: 'Carbon Compounds',
      },
      {
        id: 's13',
        subject: 'Science',
        prompt: 'When white light passes through a glass prism, which colour bends the MOST?',
        options: ['Red', 'Yellow', 'Green', 'Violet'],
        correctAnswer: 'Violet',
        explanation: 'Violet has the shortest wavelength in visible light, so it slows down and bends the most.',
        hint: 'Shorter wavelength bends more; red bends the least.',
        conceptTag: 'Human Eye & Prism',
      },
      {
        id: 's14',
        subject: 'Science',
        prompt: 'In an ecosystem, what percentage of energy typically passes from one trophic level to the next?',
        options: ['1%', '10%', '50%', '90%'],
        correctAnswer: '10%',
        explanation: 'Lindeman’s 10% law states only about 10% of energy is stored for the next level.',
        hint: 'Named directly after the percentage number itself.',
        conceptTag: 'Our Environment',
      },
      {
        id: 's15',
        subject: 'Science',
        prompt: 'Which liquid metal is commonly used in clinical thermometers and barometers?',
        options: ['Gallium', 'Mercury', 'Sodium', 'Lead'],
        correctAnswer: 'Mercury',
        explanation: 'Mercury is liquid at room temperature and expands uniformly with heat.',
        hint: 'Chemical symbol Hg.',
        conceptTag: 'Metals & Non-metals',
      },
      {
        id: 's16',
        subject: 'Science',
        prompt: 'Two resistors of 6 Ω each connected in parallel give an equivalent resistance of:',
        options: ['12 Ω', '6 Ω', '3 Ω', '1 Ω'],
        correctAnswer: '3 Ω',
        explanation: '1/R = 1/6 + 1/6 = 2/6 = 1/3, so R = 3 Ω.',
        hint: 'Two equal resistors in parallel halve the resistance.',
        conceptTag: 'Electricity',
      },
    ],
  },
  {
    id: 'boss-social-civic-earth',
    bossName: 'Chronicle Sentinel',
    bossTitle: 'Keeper of Earth & Constitutional Lore',
    subject: 'Social Studies',
    difficulty: 'Scout',
    xpReward: 35,
    coinReward: 25,
    emblemType: 'sentinel',
    accentGradient: 'from-emerald-600 via-teal-600 to-cyan-600',
    tauntLine: 'History and maps reveal who truly reads the world.',
    questions: [
      {
        id: 'ss1',
        subject: 'Social Studies',
        prompt: 'Which soil type is especially ideal for cotton cultivation in the Deccan plateau?',
        options: ['Alluvial soil', 'Black (Regur) soil', 'Laterite soil', 'Arid sandy soil'],
        correctAnswer: 'Black (Regur) soil',
        explanation: 'Black soil is rich in clay and holds moisture well, making it ideal for cotton.',
        hint: 'Also called cotton soil, formed from volcanic lava rocks.',
        conceptTag: 'Geography Resources',
      },
      {
        id: 'ss2',
        subject: 'Social Studies',
        prompt: 'Federalism in the Indian Constitution means:',
        options: [
          'Only one central government holds all power',
          'Power is shared between Union and State governments',
          'Judges run elections directly',
          'States cannot pass any laws',
        ],
        correctAnswer: 'Power is shared between Union and State governments',
        explanation: 'Federalism divides constitutional authority across multiple levels of government.',
        hint: 'Look for Union List, State List, and Concurrent List.',
        conceptTag: 'Power Sharing',
      },
      {
        id: 'ss3',
        subject: 'Social Studies',
        prompt: 'In India, which sector includes banking, transport, education, and software services?',
        options: ['Primary sector', 'Secondary sector', 'Tertiary sector', 'Quarry sector'],
        correctAnswer: 'Tertiary sector',
        explanation: 'The tertiary (service) sector supports production and consumers with services rather than goods.',
        hint: 'Primary = farming/mining, Secondary = manufacturing, third = services.',
        conceptTag: 'Economics Sectors',
      },
      {
        id: 'ss4',
        subject: 'Social Studies',
        prompt: 'The Tropic of Cancer (23°30′ N) passes through how many Indian states?',
        options: ['5 states', '8 states', '12 states', '3 states'],
        correctAnswer: '8 states',
        explanation: 'It passes through Gujarat, Rajasthan, MP, Chhattisgarh, Jharkhand, West Bengal, Tripura, and Mizoram.',
        hint: 'Count from Gujarat across central India to Mizoram.',
        conceptTag: 'India Geography',
      },
      {
        id: 'ss5',
        subject: 'Social Studies',
        prompt: 'Who chaired the Drafting Committee of the Indian Constitution?',
        options: ['Dr. B.R. Ambedkar', 'Dr. Rajendra Prasad', 'Sardar Patel', 'Maulana Azad'],
        correctAnswer: 'Dr. B.R. Ambedkar',
        explanation: 'Dr. B.R. Ambedkar led the Drafting Committee that shaped the Constitution of India.',
        hint: 'Known as the chief architect of the Indian Constitution.',
        conceptTag: 'Constitutional Design',
      },
      {
        id: 'ss6',
        subject: 'Social Studies',
        prompt: 'Why is rainwater harvesting important in semi-arid towns and coastal cities?',
        options: [
          'It eliminates cloud formation',
          'It recharges groundwater tables and reduces runoff waste',
          'It increases ocean salinity',
          'It stops photosynthesis',
        ],
        correctAnswer: 'It recharges groundwater tables and reduces runoff waste',
        explanation: 'Storing rooftop and surface rainwater replenishes aquifers sustainably.',
        hint: 'Think about keeping clean freshwater underground instead of letting it drain away.',
        conceptTag: 'Water Conservation',
      },
      {
        id: 'ss7',
        subject: 'Social Studies',
        prompt: 'Which river is known as the Dakshin Ganga (Ganga of the South)?',
        options: ['Krishna', 'Godavari', 'Kaveri', 'Mahanadi'],
        correctAnswer: 'Godavari',
        explanation: 'Godavari is the largest peninsular river system in India.',
        hint: 'Flows eastward across Maharashtra, Telangana, and Andhra Pradesh.',
        conceptTag: 'Drainage Systems',
      },
      {
        id: 'ss8',
        subject: 'Social Studies',
        prompt: 'In which year did the Non-Cooperation Movement begin under Mahatma Gandhi’s leadership?',
        options: ['1915', '1920', '1930', '1942'],
        correctAnswer: '1920',
        explanation: 'Adopted at the Nagpur session of Congress in 1920 alongside Khilafat unity.',
        hint: 'Between Jallianwala Bagh (1919) and Civil Disobedience (1930).',
        conceptTag: 'Nationalism in India',
      },
      {
        id: 'ss9',
        subject: 'Social Studies',
        prompt: 'What does HDI (Human Development Index) measure besides per capita income?',
        options: [
          'Military spending and oil exports',
          'Health (life expectancy) and Education (mean/expected schooling)',
          'Stock market index only',
          'Number of highways only',
        ],
        correctAnswer: 'Health (life expectancy) and Education (mean/expected schooling)',
        explanation: 'UNDP’s HDI combines longevity, knowledge/education, and standard of living.',
        hint: 'Think of well-being: health + learning + income.',
        conceptTag: 'Development',
      },
      {
        id: 'ss10',
        subject: 'Social Studies',
        prompt: 'Which constitutional right guarantees citizens access to courts if fundamental rights are violated?',
        options: [
          'Right to Constitutional Remedies',
          'Right to Property',
          'Directive Principles',
          'Right to Travel',
        ],
        correctAnswer: 'Right to Constitutional Remedies',
        explanation: 'Article 32 empowers citizens to approach the Supreme Court via writs.',
        hint: 'Dr. Ambedkar called Article 32 the heart and soul of the Constitution.',
        conceptTag: 'Fundamental Rights',
      },
      {
        id: 'ss11',
        subject: 'Social Studies',
        prompt: 'Which port on the eastern coast of India is famous as a deep-water natural harbour in Andhra Pradesh?',
        options: ['Kandla', 'Visakhapatnam', 'Marmagao', 'Kochi'],
        correctAnswer: 'Visakhapatnam',
        explanation: 'Visakhapatnam is a major landlocked natural harbour serving central & eastern India.',
        hint: 'Located on the Bay of Bengal coast in AP.',
        conceptTag: 'Lifelines of Economy',
      },
      {
        id: 'ss12',
        subject: 'Social Studies',
        prompt: 'Crops grown in the winter season (sown October–December, harvested April–June) such as wheat are called:',
        options: ['Kharif crops', 'Rabi crops', 'Zaid crops', 'Plantation crops'],
        correctAnswer: 'Rabi crops',
        explanation: 'Wheat, barley, peas, gram, and mustard are classic Rabi winter crops.',
        hint: 'Kharif is monsoon; this one is winter.',
        conceptTag: 'Agriculture',
      },
    ],
  },
  {
    id: 'boss-english-literary',
    bossName: 'Grammarian Astraea',
    bossTitle: 'Warden of Rhetoric & Prose',
    subject: 'English',
    difficulty: 'Challenger',
    xpReward: 40,
    coinReward: 30,
    emblemType: 'astraea',
    accentGradient: 'from-fuchsia-600 via-purple-600 to-indigo-600',
    tauntLine: 'Precision in syntax sharpens every blade—watch your clauses!',
    questions: [
      {
        id: 'en1',
        subject: 'English',
        prompt: 'Choose the correct reported speech: Riya said, "I have finished my project."',
        options: [
          'Riya said that she had finished her project.',
          'Riya said that she has finished her project.',
          'Riya said that I had finished my project.',
          'Riya asked if she finished her project.',
        ],
        correctAnswer: 'Riya said that she had finished her project.',
        explanation: 'Present perfect ("have finished") shifts back to past perfect ("had finished") in indirect speech.',
        hint: 'Change "I" to "she" and shift tense one step back.',
        conceptTag: 'Reported Speech',
      },
      {
        id: 'en2',
        subject: 'English',
        prompt: 'Identify the figure of speech in: "The classroom was a buzzing beehive before the bell rang."',
        options: ['Simile', 'Metaphor', 'Alliteration', 'Oxymoron'],
        correctAnswer: 'Metaphor',
        explanation: 'Calling the classroom a beehive directly without "like" or "as" is a metaphor.',
        hint: 'Direct comparison without "like" or "as".',
        conceptTag: 'Poetic Devices',
      },
      {
        id: 'en3',
        subject: 'English',
        prompt: 'Choose the grammatically correct sentence using a relative clause:',
        options: [
          'The book which I borrowed yesterday is gripping.',
          'The book whom I borrowed yesterday is gripping.',
          'The book who I borrowed yesterday is gripping.',
          'The book where I borrowed yesterday is gripping.',
        ],
        correctAnswer: 'The book which I borrowed yesterday is gripping.',
        explanation: 'Use "which" or "that" for objects/things; "who/whom" is for people.',
        hint: 'Pick the relative pronoun used for inanimate objects.',
        conceptTag: 'Relative Clauses',
      },
      {
        id: 'en4',
        subject: 'English',
        prompt: 'Fill in the blank: Neither the captain nor the players _____ late for practice.',
        options: ['was', 'were', 'is', 'has been'],
        correctAnswer: 'were',
        explanation: 'With "neither...nor", the verb agrees with the nearer subject ("players", plural).',
        hint: 'Look closely at the noun closest to the blank.',
        conceptTag: 'Subject-Verb Agreement',
      },
      {
        id: 'en5',
        subject: 'English',
        prompt: 'In "A Letter to God", what unexpected disaster ruined Lencho’s cornfield?',
        options: ['A volcanic eruption', 'A severe hailstorm', 'A locust swarm', 'A coastal tsunami'],
        correctAnswer: 'A severe hailstorm',
        explanation: 'Lencho hoped for rain, but large hailstones fell for an hour and destroyed his harvest.',
        hint: 'Frozen ice pellets covered the valley like salt.',
        conceptTag: 'First Flight Prose',
      },
      {
        id: 'en6',
        subject: 'English',
        prompt: 'What does Nelson Mandela describe as the twin obligations every person has in "Long Walk to Freedom"?',
        options: [
          'Wealth and fame',
          'Obligations to family and to community/country',
          'Science and literature',
          'Trade and travel',
        ],
        correctAnswer: 'Obligations to family and to community/country',
        explanation: 'Mandela reflects on duty to parents/family alongside duty to one’s people and nation.',
        hint: 'One duty is personal/home; the second is civic/public.',
        conceptTag: 'First Flight Prose',
      },
      {
        id: 'en7',
        subject: 'English',
        prompt: 'Change into passive voice: "The coach praised the young sprinter."',
        options: [
          'The young sprinter was praised by the coach.',
          'The young sprinter is praised by the coach.',
          'The coach was praised by the sprinter.',
          'The young sprinter had praised the coach.',
        ],
        correctAnswer: 'The young sprinter was praised by the coach.',
        explanation: 'Simple past active ("praised") becomes "was/were + past participle" ("was praised").',
        hint: 'Keep the tense in simple past.',
        conceptTag: 'Active & Passive Voice',
      },
      {
        id: 'en8',
        subject: 'English',
        prompt: 'In Robert Frost’s poem "Fire and Ice", what do "fire" and "ice" symbolize respectively?',
        options: [
          'Summer and winter sports',
          'Uncontrolled desire and cold hatred',
          'Electricity and snowstorms',
          'Courage and kindness',
        ],
        correctAnswer: 'Uncontrolled desire and cold hatred',
        explanation: 'Frost equates fiery passion/greed with desire and freezing indifference with hatred.',
        hint: 'Two destructive human emotions.',
        conceptTag: 'First Flight Poetry',
      },
      {
        id: 'en9',
        subject: 'English',
        prompt: 'Select the best modal verb: "Students _____ carry their hall tickets into the examination hall." (mandatory rule)',
        options: ['might', 'must', 'could', 'would'],
        correctAnswer: 'must',
        explanation: '"Must" expresses strict obligation or mandatory rule.',
        hint: 'Which modal expresses necessity/obligation?',
        conceptTag: 'Modals',
      },
      {
        id: 'en10',
        subject: 'English',
        prompt: 'In "Footprints Without Feet", why did Griffin become invisible?',
        options: [
          'He wore a magic cloak',
          'He swallowed rare drugs he discovered',
          'He entered a mirror portal',
          'He painted himself white',
        ],
        correctAnswer: 'He swallowed rare drugs he discovered',
        explanation: 'Scientist Griffin conducted experiments and swallowed chemicals making his body transparent as glass.',
        hint: 'It was a scientific experiment with a chemical formula.',
        conceptTag: 'Supplementary Reader',
      },
      {
        id: 'en11',
        subject: 'English',
        prompt: 'Choose the correct conditional sentence:',
        options: [
          'If she studies steadily, she will score well.',
          'If she will study steadily, she scores well.',
          'If she studied steadily, she will score well.',
          'If she study steadily, she scoring well.',
        ],
        correctAnswer: 'If she studies steadily, she will score well.',
        explanation: 'First conditional pairs simple present in the if-clause with will + base verb in the main clause.',
        hint: 'Present simple in the condition + "will" in the result.',
        conceptTag: 'Conditionals',
      },
      {
        id: 'en12',
        subject: 'English',
        prompt: 'Which tone is most appropriate for a formal letter to a Municipal Commissioner about street lighting?',
        options: ['Slang and casual', 'Polite, concise, and respectful', 'Sarcastic and angry', 'Poetic and rhyming'],
        correctAnswer: 'Polite, concise, and respectful',
        explanation: 'Formal civic correspondence stays respectful, objective, and solution-oriented.',
        hint: 'Professional formal writing avoids slang or hostility.',
        conceptTag: 'Formal Letter Writing',
      },
    ],
  },
  {
    id: 'boss-reasoning-cipher',
    bossName: 'Oracle Syllogix',
    bossTitle: 'Master of Logic, Patterns & Puzzles',
    subject: 'Reasoning',
    difficulty: 'Challenger',
    xpReward: 45,
    coinReward: 35,
    emblemType: 'syllogix',
    accentGradient: 'from-violet-600 via-indigo-600 to-sky-500',
    tauntLine: 'Decode the sequence faster than I shift the cipher!',
    questions: [
      {
        id: 'r1',
        subject: 'Reasoning',
        prompt: 'Find the missing number in the series: 3, 8, 15, 24, 35, ?',
        options: ['46', '48', '49', '52'],
        correctAnswer: '48',
        explanation: 'Consecutive differences are +5, +7, +9, +11, so the next difference is +13 → 35 + 13 = 48.',
        hint: 'Check the difference between successive terms (+5, +7, +9...).',
        conceptTag: 'Number Series',
      },
      {
        id: 'r2',
        subject: 'Reasoning',
        prompt: 'If in a certain code, STUDY is written as TVVEZ, how is LOGIC written in that code?',
        options: ['MPHID', 'MPHJD', 'MPHKD', 'KNFHB'],
        correctAnswer: 'MPHJD',
        explanation: 'Every letter shifts +1 forward in the alphabet: L→M, O→P, G→H, I→J, C→D.',
        hint: 'Compare the first letter S→T (+1) and apply the same rule to LOGIC.',
        conceptTag: 'Coding-Decoding',
      },
      {
        id: 'r3',
        subject: 'Reasoning',
        prompt: 'Arjun walks 12 m North, turns right and walks 5 m East. What is the shortest distance from his starting point?',
        options: ['13 m', '15 m', '17 m', '7 m'],
        correctAnswer: '13 m',
        explanation: 'Shortest displacement = √(12² + 5²) = √(144 + 25) = √169 = 13 m.',
        hint: 'Apply Pythagoras Theorem on the perpendicular 12 m and 5 m legs.',
        conceptTag: 'Direction Sense',
      },
      {
        id: 'r4',
        subject: 'Reasoning',
        prompt: 'Pointing to a photograph, Maya says, "He is the only son of my father’s father." How is the person related to Maya?',
        options: ['Brother', 'Uncle', 'Father', 'Cousin'],
        correctAnswer: 'Father',
        explanation: 'Maya’s father’s father is her grandfather; his only son is Maya’s father.',
        hint: 'Break "my father’s father" down step by step.',
        conceptTag: 'Blood Relations',
      },
      {
        id: 'r5',
        subject: 'Reasoning',
        prompt: 'Statements: All pens are books. All books are papers. Conclusion I: All pens are papers. Conclusion II: Some papers are pens.',
        options: [
          'Both Conclusions I and II follow',
          'Only Conclusion I follows',
          'Only Conclusion II follows',
          'Neither follows',
        ],
        correctAnswer: 'Both Conclusions I and II follow',
        explanation: 'Pens ⊂ Books ⊂ Papers implies every pen is a paper, and therefore some papers are pens.',
        hint: 'Draw concentric Venn circles: Pens inside Books inside Papers.',
        conceptTag: 'Syllogisms',
      },
      {
        id: 'r6',
        subject: 'Reasoning',
        prompt: 'Clock shows 3:00. What is the smaller angle between the hour hand and the minute hand?',
        options: ['60°', '75°', '90°', '120°'],
        correctAnswer: '90°',
        explanation: 'At 3:00, the minute hand is at 12 and the hour hand is at 3 (3 × 30° = 90°).',
        hint: 'Each hour mark represents 360° / 12 = 30°.',
        conceptTag: 'Clocks & Calendars',
      },
      {
        id: 'r7',
        subject: 'Reasoning',
        prompt: 'Complete the letter cluster series: ACE, FGH, KLM, PQR, ?',
        options: ['UVW', 'STU', 'TVX', 'VWX'],
        correctAnswer: 'UVW',
        explanation: 'First letters skip +5: A(1), F(6), K(11), P(16), so next starts at U(21) followed by V, W.',
        hint: 'Note the starting letter positions: 1, 6, 11, 16...',
        conceptTag: 'Alphabet Series',
      },
      {
        id: 'r8',
        subject: 'Reasoning',
        prompt: 'If + means ×, × means −, − means ÷, and ÷ means +, what is: 12 − 4 + 3 ÷ 5?',
        options: ['14', '11', '18', '9'],
        correctAnswer: '14',
        explanation: 'Rewrite operators: 12 ÷ 4 × 3 + 5 = 3 × 3 + 5 = 9 + 5 = 14.',
        hint: 'Apply BODMAS strictly after substituting symbols.',
        conceptTag: 'Mathematical Operations',
      },
      {
        id: 'r9',
        subject: 'Reasoning',
        prompt: 'In a class of 40 students, Riya ranks 14th from the top. What is her rank from the bottom?',
        options: ['26th', '27th', '28th', '25th'],
        correctAnswer: '27th',
        explanation: 'Bottom rank = Total − Top rank + 1 = 40 − 14 + 1 = 27th.',
        hint: 'Use Total − Rank + 1 so the student herself isn’t subtracted out.',
        conceptTag: 'Ranking & Order',
      },
      {
        id: 'r10',
        subject: 'Reasoning',
        prompt: 'Which number completes the analogy? 7 : 50 :: 9 : ?',
        options: ['81', '82', '79', '90'],
        correctAnswer: '82',
        explanation: 'Pattern is n : (n² + 1). Since 7² + 1 = 50, 9² + 1 = 81 + 1 = 82.',
        hint: 'Compare 50 with the square of 7.',
        conceptTag: 'Number Analogies',
      },
    ],
  },
  {
    id: 'boss-biochem-synthesis',
    bossName: 'Bio-Alchemist Nova',
    bossTitle: 'Sovereign of Reactions, Cells & Heredity',
    subject: 'Science',
    difficulty: 'Challenger',
    xpReward: 45,
    coinReward: 35,
    emblemType: 'alchemist',
    accentGradient: 'from-emerald-500 via-teal-500 to-lime-500',
    tauntLine: 'Every bond, enzyme, and chromosome obeys a rule—find it!',
    questions: [
      {
        id: 'ba1',
        subject: 'Chemistry',
        prompt: 'Why is Roasting used for sulphide ores while Calcination is used for carbonate ores?',
        options: [
          'Roasting heats in excess O₂; calcination heats in limited/no air to release CO₂',
          'Roasting cools ores in liquid nitrogen',
          'Calcination adds sulphur to metals',
          'Both use electrolysis in molten salt only',
        ],
        correctAnswer: 'Roasting heats in excess O₂; calcination heats in limited/no air to release CO₂',
        explanation: 'Sulphides need external oxygen (ZnS → ZnO + SO₂), whereas carbonates break down directly (ZnCO₃ → ZnO + CO₂).',
        hint: 'Check which ore already contains oxygen atoms.',
        conceptTag: 'Metallurgy',
      },
      {
        id: 'ba2',
        subject: 'Biology',
        prompt: 'Which plant hormone promotes rapid stem elongation and fruit growth along with auxins?',
        options: ['Abscisic acid', 'Gibberellin', 'Insulin', 'Adrenaline'],
        correctAnswer: 'Gibberellin',
        explanation: 'Gibberellins stimulate stem elongation, seed germination, and seedless fruit development.',
        hint: 'Abscisic acid inhibits growth; choose the plant growth promoter.',
        conceptTag: 'Control & Coordination',
      },
      {
        id: 'ba3',
        subject: 'Chemistry',
        prompt: 'Which functional group is present in ethanoic acid (CH₃COOH)?',
        options: ['Carboxylic acid (−COOH)', 'Aldehyde (−CHO)', 'Ketone (>C=O)', 'Alcohol (−OH)'],
        correctAnswer: 'Carboxylic acid (−COOH)',
        explanation: 'The −COOH group defines carboxylic acids; CH₃COOH is acetic/ethanoic acid.',
        hint: 'Look at the suffix "-oic acid" and the final COOH.',
        conceptTag: 'Carbon Compounds',
      },
      {
        id: 'ba4',
        subject: 'Biology',
        prompt: 'During photosynthesis, which molecule splits during photolysis to release oxygen gas?',
        options: ['Carbon dioxide (CO₂)', 'Water (H₂O)', 'Glucose (C₆H₁₂O₆)', 'Starch'],
        correctAnswer: 'Water (H₂O)',
        explanation: 'Light energy splits water molecules (2H₂O → 4H⁺ + 4e⁻ + O₂↑) inside thylakoids.',
        hint: 'O₂ released by plants comes from water, not CO₂.',
        conceptTag: 'Photosynthesis',
      },
      {
        id: 'ba5',
        subject: 'Chemistry',
        prompt: 'When iron nails are dipped in blue copper sulphate (CuSO₄) solution, the solution turns:',
        options: ['Pale green due to FeSO₄ formation', 'Dark purple due to KMnO₄', 'Colourless with sodium gas', 'Bright orange with rust'],
        correctAnswer: 'Pale green due to FeSO₄ formation',
        explanation: 'More reactive iron displaces copper: Fe + CuSO₄ → FeSO₄ (green) + Cu (reddish-brown coat).',
        hint: 'Think about a single displacement reaction in the reactivity series.',
        conceptTag: 'Chemical Reactions',
      },
      {
        id: 'ba6',
        subject: 'Biology',
        prompt: 'In humans, where does complete digestion of carbohydrates, proteins, and fats finish?',
        options: ['Stomach', 'Small intestine', 'Large intestine', 'Oesophagus'],
        correctAnswer: 'Small intestine',
        explanation: 'Bile, pancreatic enzymes, and intestinal juice complete digestion and villi absorb nutrients in the small intestine.',
        hint: 'Contains villi for nutrient absorption.',
        conceptTag: 'Human Digestion',
      },
      {
        id: 'ba7',
        subject: 'Chemistry',
        prompt: 'Plaster of Paris is prepared by carefully heating gypsum (CaSO₄·2H₂O) to about 373 K to form:',
        options: ['CaSO₄·½H₂O', 'CaCO₃', 'Ca(OH)₂', 'Na₂CO₃·10H₂O'],
        correctAnswer: 'CaSO₄·½H₂O',
        explanation: 'Gypsum loses 1.5 water molecules at 373 K to form calcium sulphate hemihydrate (CaSO₄·½H₂O).',
        hint: 'Hemihydrate means half a water molecule per formula unit.',
        conceptTag: 'Salts & Hydrates',
      },
      {
        id: 'ba8',
        subject: 'Biology',
        prompt: 'In Mendel’s dihybrid cross (RrYy × RrYy), what phenotypic ratio appears in F₂?',
        options: ['3 : 1', '1 : 2 : 1', '9 : 3 : 3 : 1', '2 : 1'],
        correctAnswer: '9 : 3 : 3 : 1',
        explanation: 'Independent assortment of two unlinked traits yields a classic 9:3:3:1 phenotypic ratio.',
        hint: 'Four trait combinations across 16 Punnett squares.',
        conceptTag: 'Heredity & Genetics',
      },
      {
        id: 'ba9',
        subject: 'Chemistry',
        prompt: 'Which gas turns freshly prepared lime water Ca(OH)₂ milky by forming white CaCO₃?',
        options: ['Carbon dioxide (CO₂)', 'Hydrogen (H₂)', 'Nitrogen (N₂)', 'Argon (Ar)'],
        correctAnswer: 'Carbon dioxide (CO₂)',
        explanation: 'Ca(OH)₂ + CO₂ → CaCO₃↓ (white precipitate) + H₂O.',
        hint: 'Classic lime-water confirmation test.',
        conceptTag: 'Acids & Bases',
      },
      {
        id: 'ba10',
        subject: 'Biology',
        prompt: 'What prevents the trachea (windpipe) from collapsing when air pressure drops during breathing?',
        options: ['Rings of cartilage', 'Muscular valves', 'Hard bone plates', 'Gelatinous mucus plugs'],
        correctAnswer: 'Rings of cartilage',
        explanation: 'C-shaped hyaline cartilage rings keep the airway open at all times.',
        hint: 'Flexible C-shaped rings along the throat.',
        conceptTag: 'Respiration',
      },
    ],
  },
  {
    id: 'boss-cosmic-grandmaster',
    bossName: 'Overlord Omniscience',
    bossTitle: 'Final Cosmic Citadel Grand Boss',
    subject: 'All Subjects',
    difficulty: 'Legend',
    xpReward: 50,
    coinReward: 45,
    emblemType: 'omniscience',
    accentGradient: 'from-rose-600 via-fuchsia-600 to-indigo-600',
    tauntLine: 'Only scholars who command Math, Science, Humanities & Logic claim my crown!',
    questions: [
      {
        id: 'om1',
        subject: 'Mathematics',
        prompt: 'If α, β are roots of 2x² − 5x + 2 = 0, what is the value of 1/α + 1/β?',
        options: ['5/2', '2/5', '−5/2', '1'],
        correctAnswer: '5/2',
        explanation: '1/α + 1/β = (α + β) / (αβ) = (5/2) / (2/2) = 5/2.',
        hint: 'Combine 1/α + 1/β into (α + β)/(αβ).',
        conceptTag: 'Quadratic Roots',
      },
      {
        id: 'om2',
        subject: 'Physics',
        prompt: 'A 100 W electric lamp operates on 220 V. If connected across 110 V instead, how much power does it consume?',
        options: ['50 W', '25 W', '100 W', '200 W'],
        correctAnswer: '25 W',
        explanation: 'Since bulb filament resistance R = V²/P is fixed, P ∝ V². Halving V reduces P to 1/4 → 25 W.',
        hint: 'Use P = V² / R, keeping resistance constant.',
        conceptTag: 'Electric Power',
      },
      {
        id: 'om3',
        subject: 'Chemistry',
        prompt: 'Which alloy contains copper and tin (not zinc) and is used for statues, bells, and medals?',
        options: ['Brass', 'Bronze', 'Solder', 'Amalgam'],
        correctAnswer: 'Bronze',
        explanation: 'Bronze = Copper + Tin (whereas Brass = Copper + Zinc).',
        hint: 'Distinguish Brass (Cu+Zn) from this Cu+Sn alloy.',
        conceptTag: 'Metals & Alloys',
      },
      {
        id: 'om4',
        subject: 'Biology',
        prompt: 'Which structure ensures oxygenated and deoxygenated blood NEVER mix inside the human heart?',
        options: ['Septum (muscular dividing wall)', 'Alveoli', 'Diaphragm', 'Epiglottis'],
        correctAnswer: 'Septum (muscular dividing wall)',
        explanation: 'The interatrial and interventricular septum cleanly separates left (oxygenated) and right (deoxygenated) chambers.',
        hint: 'Divides the heart vertically into left and right halves.',
        conceptTag: 'Double Circulation',
      },
      {
        id: 'om5',
        subject: 'English',
        prompt: 'Choose the error-free sentence:',
        options: [
          'Scarcely had the bell rung when the hall fell silent.',
          'Scarcely had the bell rung than the hall fell silent.',
          'Scarcely the bell had rung when the hall fell silent.',
          'Scarcely had the bell rang when the hall fell silent.',
        ],
        correctAnswer: 'Scarcely had the bell rung when the hall fell silent.',
        explanation: '"Scarcely" triggers subject-auxiliary inversion ("had the bell rung") + "when" + past participle "rung".',
        hint: 'Check three things: inversion, past participle of ring, and scarcely...when.',
        conceptTag: 'Syntax Mastery',
      },
      {
        id: 'om6',
        subject: 'Reasoning',
        prompt: 'How many degrees does the minute hand sweep past the hour hand in 10 minutes starting from 12:00?',
        options: ['55°', '60°', '50°', '45°'],
        correctAnswer: '55°',
        explanation: 'Relative speed between minute hand (6°/min) and hour hand (0.5°/min) is 5.5°/min → 10 × 5.5° = 55°.',
        hint: 'Relative angular gain is 5.5° per minute.',
        conceptTag: 'Clock Geometry',
      },
      {
        id: 'om7',
        subject: 'Social Studies',
        prompt: 'Why was the Simon Commission (1928) boycotted across India with black flags?',
        options: [
          'Every single member of the constitutional commission was British, with zero Indian members',
          'It proposed doubling railway fares',
          'It abolished local languages in schools immediately',
          'It shifted the capital out of Delhi',
        ],
        correctAnswer: 'Every single member of the constitutional commission was British, with zero Indian members',
        explanation: 'All-white representation in deciding India’s constitutional future sparked united protests.',
        hint: 'Look at who sat on the seven-member committee.',
        conceptTag: 'Indian Freedom Struggle',
      },
      {
        id: 'om8',
        subject: 'Mathematics',
        prompt: 'If the volume and total surface area of a solid sphere are numerically equal, what is its radius?',
        options: ['2 units', '3 units', '4 units', '1 unit'],
        correctAnswer: '3 units',
        explanation: '(4/3)πr³ = 4πr² ⇒ r/3 = 1 ⇒ r = 3 units.',
        hint: 'Equate (4/3)πr³ and 4πr².',
        conceptTag: 'Mensuration 3D',
      },
      {
        id: 'om9',
        subject: 'Physics',
        prompt: 'A concave mirror produces a magnification m = −2 for an object 15 cm in front of it. Where does the image form?',
        options: ['30 cm in front of the mirror (real & inverted)', '30 cm behind the mirror', '7.5 cm in front of the mirror', '15 cm behind the mirror'],
        correctAnswer: '30 cm in front of the mirror (real & inverted)',
        explanation: 'm = −v/u = −2 with u = −15 cm ⇒ −v/(−15) = −2 ⇒ v = −30 cm (real side, in front).',
        hint: 'Use m = −v/u with Cartesian sign convention u = −15.',
        conceptTag: 'Mirror Magnification',
      },
      {
        id: 'om10',
        subject: 'Chemistry',
        prompt: 'During electrolytic refining of impure copper, the pure copper strip is made the:',
        options: ['Cathode (negative electrode)', 'Anode (positive electrode)', 'Salt bridge', 'Insulator'],
        correctAnswer: 'Cathode (negative electrode)',
        explanation: 'Cu²⁺ cations migrate toward the negative cathode and deposit as pure copper.',
        hint: 'Positively charged Cu²⁺ ions move to the negatively charged electrode.',
        conceptTag: 'Electrolytic Refining',
      },
    ],
  },
];

export const SPORTS_KNOWLEDGE_POOL: ArenaBattleQuestion[] = [
  ...BOSS_ENCOUNTERS.flatMap((b) => b.questions),
  {
    id: 'sp_ext_1',
    subject: 'Physics',
    prompt: 'A cricket ball thrown at 45° achieves maximum horizontal range (neglecting air drag) because:',
    options: [
      'Gravity stops acting at 45°',
      'sin(2θ) reaches its maximum value of 1 at θ = 45°',
      'Air becomes thinner at 45°',
      'Mass drops to half',
    ],
    correctAnswer: 'sin(2θ) reaches its maximum value of 1 at θ = 45°',
    explanation: 'Horizontal range R = u² sin(2θ) / g is greatest when sin(90°) = 1.',
    hint: 'Think of projectile motion R = (u² sin 2θ)/g.',
    conceptTag: 'Sports Physics',
  },
  {
    id: 'sp_ext_2',
    subject: 'Biology',
    prompt: 'During an intense 400m sprint, why do leg muscles sometimes cramp when oxygen runs short?',
    options: [
      'Rapid accumulation of lactic acid via anaerobic respiration',
      'Excess chlorophyll buildup',
      'Sudden freezing of blood plasma',
      'Overproduction of starch',
    ],
    correctAnswer: 'Rapid accumulation of lactic acid via anaerobic respiration',
    explanation: 'When oxygen demand outpaces supply, muscle cells convert pyruvate into lactic acid.',
    hint: 'Anaerobic respiration in human muscle cells forms a 3-carbon acid.',
    conceptTag: 'Sports Biology',
  },
  {
    id: 'sp_ext_3',
    subject: 'Physics',
    prompt: 'Why do cricket wicketkeepers pull their hands backward while catching a fast ball?',
    options: [
      'To decrease ball mass',
      'To increase impact time and reduce force (Newton’s 2nd Law)',
      'To speed up the ball',
      'To stop gravity',
    ],
    correctAnswer: 'To increase impact time and reduce force (Newton’s 2nd Law)',
    explanation: 'Since F = Δp / Δt, increasing stopping time Δt lowers the force felt by the palms.',
    hint: 'Recall impulse-momentum: F × Δt = Δp.',
    conceptTag: 'Laws of Motion',
  },
  {
    id: 'sp_ext_4',
    subject: 'Mathematics',
    prompt: 'A runner finishes a 100-metre sprint in 10 seconds. What is their average speed in km/h?',
    options: ['18 km/h', '25 km/h', '36 km/h', '40 km/h'],
    correctAnswer: '36 km/h',
    explanation: '100 m / 10 s = 10 m/s. Multiply by 18/5 -> 10 × 18 / 5 = 36 km/h.',
    hint: 'Convert m/s to km/h by multiplying by 18/5.',
    conceptTag: 'Speed & Distance',
  },
  {
    id: 'sp_ext_5',
    subject: 'Physics',
    prompt: 'Why do football boots have studs (cleats) on their soles?',
    options: [
      'To float on water',
      'To increase friction and grip on turf grass',
      'To reduce momentum to zero',
      'To absorb static electricity',
    ],
    correctAnswer: 'To increase friction and grip on turf grass',
    explanation: 'Studs dig slightly into turf, increasing traction so players don’t slip during sharp turns.',
    hint: 'Prevents slipping when accelerating or changing direction.',
    conceptTag: 'Friction & Grip',
  },
  {
    id: 'sp_ext_6',
    subject: 'Mathematics',
    prompt: 'In a 6-ball over, a batter scores 4, 6, 1, 0, 4, 3 runs. What is the average runs per ball?',
    options: ['2.5', '3.0', '3.5', '4.0'],
    correctAnswer: '3.0',
    explanation: 'Total runs = 4 + 6 + 1 + 0 + 4 + 3 = 18. Divided by 6 balls = 3.0.',
    hint: 'Sum all six balls and divide by 6.',
    conceptTag: 'Mean & Averages',
  },
  {
    id: 'sp_ext_7',
    subject: 'Mathematics',
    prompt: 'In Basketball, a player releases a 3-point shot that traces y = -0.2x² + 1.8x + 2. What geometric curve is this trajectory?',
    options: ['A downward-opening parabola', 'A straight line', 'A circle', 'A hyperbola'],
    correctAnswer: 'A downward-opening parabola',
    explanation: 'Quadratic equations with negative x² coefficient trace an inverted U-shaped parabola under gravity.',
    hint: 'Look at the degree 2 term (-0.2x²).',
    conceptTag: 'Quadratic Parabolas',
  },
  {
    id: 'sp_ext_8',
    subject: 'Physics',
    prompt: 'Why does a badminton shuttlecock decelerate much faster in air than a cricket ball hit at the same speed?',
    options: [
      'Its conical feathers create high aerodynamic air drag relative to its tiny mass',
      'Gravity pulls twice as hard on feathers',
      'Shuttlecocks lose all mass mid-flight',
      'Strings magnetize the cork',
    ],
    correctAnswer: 'Its conical feathers create high aerodynamic air drag relative to its tiny mass',
    explanation: 'Large surface-area skirt + light weight (~5g) cause strong air resistance F = ½ ρ C_d A v².',
    hint: 'Compare mass (~5 g) and drag area of the feathered skirt.',
    conceptTag: 'Air Resistance & Drag',
  },
  {
    id: 'sp_ext_9',
    subject: 'Mathematics',
    prompt: 'A standard badminton singles court is 13.4 m long and 5.18 m wide. Which quantity equals 2 × (13.4 + 5.18) m?',
    options: ['Perimeter of the singles court', 'Area of the court', 'Diagonal length', 'Net height'],
    correctAnswer: 'Perimeter of the singles court',
    explanation: 'Rectangle perimeter is 2(length + breadth) = 37.16 metres.',
    hint: '2(l + b) measures the outer boundary length.',
    conceptTag: 'Mensuration Perimeter',
  },
  {
    id: 'sp_ext_10',
    subject: 'Physics',
    prompt: 'When a basketball bounces back lower than the drop height on concrete, where did the missing mechanical energy go?',
    options: [
      'Converted into sound and heat energy during inelastic rubber deformation',
      'Destroyed completely outside the universe',
      'Turned into nuclear mass',
      'Absorbed by magnetic north',
    ],
    correctAnswer: 'Converted into sound and heat energy during inelastic rubber deformation',
    explanation: 'By Conservation of Energy, total energy stays constant; some kinetic energy converts to thermal vibration and sound.',
    hint: 'Think of the thud sound and slightly warm ball after bouncing.',
    conceptTag: 'Conservation of Energy',
  },
];

export interface CinemaShowtimeQuestion extends ArenaBattleQuestion {
  industry: 'Tollywood' | 'Bollywood' | 'Kollywood' | 'Mollywood' | 'Sci-Fi & Hollywood' | 'Pan-India Cinema';
  movieContext: string;
}

export const CINEMA_SHOWTIME_POOL: CinemaShowtimeQuestion[] = [
  {
    id: 'cin_tol_1',
    industry: 'Tollywood',
    movieContext: 'Baahubali – Sieges & Pulleys',
    subject: 'Physics',
    prompt: 'During Mahishmati castle defence scenes, lifting heavy boulders with fixed and movable pulley wheels makes the job easier by:',
    options: [
      'Changing force direction and multiplying mechanical advantage',
      'Removing gravity from the boulder',
      'Making the rope weightless in space',
      'Reducing gravitational acceleration g to zero',
    ],
    correctAnswer: 'Changing force direction and multiplying mechanical advantage',
    explanation: 'A pulley system redistributes tension across rope segments, reducing the required input effort.',
    hint: 'Think of Simple Machines (Work = Force × Distance).',
    conceptTag: 'Simple Machines & Pulleys',
  },
  {
    id: 'cin_tol_2',
    industry: 'Tollywood',
    movieContext: 'RRR – Projectile & Leverage',
    subject: 'Mathematics',
    prompt: 'A movie stunt ramp forms a right triangle with a 12 m base and 5 m vertical rise. What is the ramp’s slant length?',
    options: ['13 m', '15 m', '17 m', '11 m'],
    correctAnswer: '13 m',
    explanation: 'Pythagorean triplet (5, 12, 13): √(12² + 5²) = √169 = 13 m.',
    hint: 'Apply Pythagoras Theorem c = √(a² + b²).',
    conceptTag: 'Pythagoras Stunt Math',
  },
  {
    id: 'cin_tol_3',
    industry: 'Tollywood',
    movieContext: 'Kalki 2898 AD – Orbital Optics',
    subject: 'Physics',
    prompt: 'In futuristic cinema holographic projectors, crisp sharp real images projected onto a giant theatre screen use which type of lens?',
    options: ['Convex (converging) lens', 'Opaque mirror', 'Plane glass window', 'Concave lens alone'],
    correctAnswer: 'Convex (converging) lens',
    explanation: 'A convex lens converges light rays beyond its focal length to form a magnified real image on a screen.',
    hint: 'Which lens projects real images in cinema halls and eyes?',
    conceptTag: 'Ray Optics & Projectors',
  },
  {
    id: 'cin_bol_1',
    industry: 'Bollywood',
    movieContext: '3 Idiots – Induction & Circuits',
    subject: 'Physics',
    prompt: 'Remember the famous salt-water conduction scene? Pure distilled water does not light a bulb, while salty spoon water conducts because:',
    options: [
      'Dissolved NaCl splits into mobile Na⁺ and Cl⁻ ions that carry electric charge',
      'Salt melts into copper wire',
      'Water turns into solid aluminium',
      'Spoon absorbs all protons',
    ],
    correctAnswer: 'Dissolved NaCl splits into mobile Na⁺ and Cl⁻ ions that carry electric charge',
    explanation: 'Ionic electrolytes dissociate into free-moving cations and anions, completing the electric circuit.',
    hint: 'Electric conduction in liquids depends on free ions.',
    conceptTag: 'Electrolytes & Conduction',
  },
  {
    id: 'cin_bol_2',
    industry: 'Bollywood',
    movieContext: 'Mission Mangal – Orbital Economics',
    subject: 'Physics',
    prompt: 'Why did the Mangalyaan mission use a "slingshot" elliptical Earth orbit before firing toward Mars?',
    options: [
      'To build velocity step-by-step using Earth’s orbital momentum and save fuel',
      'Because space has air friction only on Mondays',
      'To escape gravity by spinning backwards',
      'To turn light into solid fuel',
    ],
    correctAnswer: 'To build velocity step-by-step using Earth’s orbital momentum and save fuel',
    explanation: 'Perigee burns (Oberth effect) maximize kinetic energy gain per kg of propellant.',
    hint: 'ISRO minimized fuel mass using multi-orbit boosts.',
    conceptTag: 'Orbital Mechanics',
  },
  {
    id: 'cin_bol_3',
    industry: 'Bollywood',
    movieContext: 'Taare Zameen Par – Human Eye',
    subject: 'Biology',
    prompt: 'In vibrant film sets and paintings, which light-sensitive retinal cells let viewers distinguish millions of colours?',
    options: ['Cone cells', 'Red blood cells', 'Nephrons', 'Alveoli'],
    correctAnswer: 'Cone cells',
    explanation: 'Retinal cones detect red, green, and blue wavelengths in bright light; rod cells sense dim brightness.',
    hint: 'Rods see dim light; ___ see colour.',
    conceptTag: 'Human Eye & Vision',
  },
  {
    id: 'cin_kol_1',
    industry: 'Kollywood',
    movieContext: 'Enthiran / 2.0 – Electromagnetism',
    subject: 'Physics',
    prompt: 'When a giant cinema superhero magnet switches ON with coiled wire and soft iron core, what makes its magnetic strength rise?',
    options: [
      'Increasing coil turns and electric current in the solenoid',
      'Painting the iron silver',
      'Removing the power supply',
      'Cooling the battery to ice',
    ],
    correctAnswer: 'Increasing coil turns and electric current in the solenoid',
    explanation: 'Electromagnet field strength B ∝ n · I inside a soft-iron core solenoid.',
    hint: 'Recall the solenoid magnetic field formula.',
    conceptTag: 'Electromagnets',
  },
  {
    id: 'cin_kol_2',
    industry: 'Kollywood',
    movieContext: 'Vikram / Ponniyin Selvan – Box Office',
    subject: 'Mathematics',
    prompt: 'A blockbuster sells ₹80 Cr tickets on Weekend 1 and grows by 25% on Weekend 2. What is Weekend 2 revenue?',
    options: ['₹100 Cr', '₹95 Cr', '₹105 Cr', '₹90 Cr'],
    correctAnswer: '₹100 Cr',
    explanation: '25% of 80 = 20 Cr; 80 + 20 = ₹100 Cr.',
    hint: 'Multiply ₹80 Cr by 1.25.',
    conceptTag: 'Percentage Growth',
  },
  {
    id: 'cin_mol_1',
    industry: 'Mollywood',
    movieContext: '2018 / Kerala Geography',
    subject: 'Social Studies',
    prompt: 'Coastal and Western Ghats rainfall films highlight intense Southwest Monsoon winds arriving over Kerala around early June due to:',
    options: [
      'Low pressure over heated Indian landmass drawing moisture-laden winds from the Arabian Sea',
      'Polar icebergs drifting into Kochi',
      'Permanent drought across the equator',
      'Tides stopping completely',
    ],
    correctAnswer: 'Low pressure over heated Indian landmass drawing moisture-laden winds from the Arabian Sea',
    explanation: 'Differential heating creates intense low pressure over north/central India, pulling humid ocean winds.',
    hint: 'Winds blow from high ocean pressure toward summer land low pressure.',
    conceptTag: 'Indian Monsoon Climate',
  },
  {
    id: 'cin_scifi_1',
    industry: 'Sci-Fi & Hollywood',
    movieContext: 'Interstellar – Time & Gravity',
    subject: 'Physics',
    prompt: 'In "Interstellar", astronauts feel normal Earth-like weight inside a rotating ring spaceship because circular motion creates:',
    options: [
      'Inward normal/centripetal contact force mimicking gravity',
      'Extra chemical pH inside water bottles',
      'Zero inertia at high speed',
      'Magnetic repulsion from stars',
    ],
    correctAnswer: 'Inward normal/centripetal contact force mimicking gravity',
    explanation: 'The rotating hull pushes inward on astronauts’ feet (centripetal acceleration a = ω²r), simulating weight.',
    hint: 'Recall centripetal force in uniform circular motion.',
    conceptTag: 'Circular Motion',
  },
  {
    id: 'cin_scifi_2',
    industry: 'Sci-Fi & Hollywood',
    movieContext: 'The Martian – Potato Botany',
    subject: 'Chemistry',
    prompt: 'Mark Watney famously made water on Mars by burning hydrazine rocket hydrogen with oxygen. Balancing 2H₂ + O₂ → ___ gives:',
    options: ['2H₂O', 'H₂O₂', '2HO', 'H₃O'],
    correctAnswer: '2H₂O',
    explanation: '4 H atoms and 2 O atoms balance cleanly as 2 molecules of water (2H₂O).',
    hint: 'Count hydrogen and oxygen atoms on both sides.',
    conceptTag: 'Balancing Equations',
  },
  {
    id: 'cin_pan_1',
    industry: 'Pan-India Cinema',
    movieContext: 'Theatre Surround Sound',
    subject: 'Physics',
    prompt: 'Why do modern IMAX & Dolby theatres cover side walls with porous acoustic foam panels?',
    options: [
      'To absorb excess reflected sound waves and eliminate harsh echoes/reverberation',
      'To speed sound beyond light speed',
      'To amplify noise inside the wall',
      'To turn sound into X-rays',
    ],
    correctAnswer: 'To absorb excess reflected sound waves and eliminate harsh echoes/reverberation',
    explanation: 'Soft porous materials convert sound energy into tiny heat, keeping dialogue crystal clear.',
    hint: 'Think about Reverberation in Class 9 Sound chapter.',
    conceptTag: 'Sound & Reverberation',
  },
  {
    id: 'cin_pan_2',
    industry: 'Pan-India Cinema',
    movieContext: 'Film Clapperboard Logic',
    subject: 'Reasoning',
    prompt: 'A director shoots 6 scenes on Monday, 9 on Tuesday, 13 on Wednesday, and 18 on Thursday. Following the pattern, how many on Friday?',
    options: ['24', '22', '25', '21'],
    correctAnswer: '24',
    explanation: 'Differences increase by +1 each day: +3, +4, +5, so next is +6 → 18 + 6 = 24.',
    hint: 'Look at the increments: 6→9 (+3), 9→13 (+4), 13→18 (+5).',
    conceptTag: 'Logical Number Series',
  },
  {
    id: 'cin_pan_3',
    industry: 'Pan-India Cinema',
    movieContext: 'IMAX Frame Geometry',
    subject: 'Mathematics',
    prompt: 'A giant cinema screen measures 24 m wide by 16 m tall. What is its aspect ratio in simplest form, and what is its area?',
    options: ['3 : 2 and 384 m²', '4 : 3 and 360 m²', '16 : 9 and 384 m²', '3 : 2 and 80 m²'],
    correctAnswer: '3 : 2 and 384 m²',
    explanation: 'Divide 24:16 by HCF 8 -> 3:2; Area = 24 × 16 = 384 m².',
    hint: 'Divide both sides by 8, and multiply 24 × 16.',
    conceptTag: 'Ratios & Area',
  },
];

export const SPRINT_STATEMENTS: SprintStatement[] = [
  {
    id: 'sp1',
    subject: 'Physics',
    statement: 'Sound waves can travel smoothly through a vacuum in outer space.',
    isTrue: false,
    reason: 'Sound is a mechanical wave and needs a medium (solid, liquid, or gas). Light travels through vacuum, not sound.',
  },
  {
    id: 'sp2',
    subject: 'Mathematics',
    statement: 'Every rational number can be written in the form p/q where q ≠ 0.',
    isTrue: true,
    reason: 'By definition, rational numbers are ratios of integers p and non-zero integer q.',
  },
  {
    id: 'sp3',
    subject: 'Chemistry',
    statement: 'Pure distilled water at 25°C has a pH of 7.',
    isTrue: true,
    reason: 'Pure water has equal H⁺ and OH⁻ ion concentrations, making it neutral at pH 7.',
  },
  {
    id: 'sp4',
    subject: 'Biology',
    statement: 'Arteries normally carry blood away from the heart.',
    isTrue: true,
    reason: 'Arteries carry blood out from the heart (high pressure), while veins return blood to the heart.',
  },
  {
    id: 'sp5',
    subject: 'Mathematics',
    statement: 'The sum of interior angles of any triangle on a flat plane is 360°.',
    isTrue: false,
    reason: 'A triangle’s interior angles sum to 180°; 360° is the sum for a quadrilateral.',
  },
  {
    id: 'sp6',
    subject: 'Physics',
    statement: 'A fuse wire in a household circuit is connected in parallel with appliances.',
    isTrue: false,
    reason: 'A fuse is connected in SERIES with the live wire so it breaks the circuit when excessive current flows.',
  },
  {
    id: 'sp7',
    subject: 'Chemistry',
    statement: 'Graphite conducts electricity because each carbon atom has one free delocalised electron.',
    isTrue: true,
    reason: 'Unlike diamond, graphite has layered sp² carbon sheets with mobile electrons.',
  },
  {
    id: 'sp8',
    subject: 'Biology',
    statement: 'Guard cells control the opening and closing of stomata on plant leaves.',
    isTrue: true,
    reason: 'Swelling with water opens the stomatal pore for gas exchange; shrinking closes it.',
  },
  {
    id: 'sp9',
    subject: 'Mathematics',
    statement: 'The product of two negative real numbers is always positive.',
    isTrue: true,
    reason: 'Negative × Negative yields Positive on the real number line.',
  },
  {
    id: 'sp10',
    subject: 'Physics',
    statement: 'Concave lenses diverge parallel rays of light and have a negative focal length.',
    isTrue: true,
    reason: 'Concave (diverging) lenses spread parallel rays outward, giving a virtual focus (f < 0).',
  },
  {
    id: 'sp11',
    subject: 'Social Studies',
    statement: 'The Reserve Bank of India issues currency notes on behalf of the central government.',
    isTrue: true,
    reason: 'RBI is India’s central monetary authority responsible for currency issuance and banking supervision.',
  },
  {
    id: 'sp12',
    subject: 'Chemistry',
    statement: 'Sodium metal is stored under kerosene oil to prevent vigorous reaction with air and moisture.',
    isTrue: true,
    reason: 'Sodium reacts rapidly with oxygen and water, so kerosene shields it safely.',
  },
  {
    id: 'sp13',
    subject: 'English',
    statement: 'A simile directly states one thing IS another without using "like" or "as".',
    isTrue: false,
    reason: 'That describes a metaphor; a simile explicitly uses "like" or "as".',
  },
  {
    id: 'sp14',
    subject: 'Biology',
    statement: 'In humans, oxygen-rich blood from the lungs enters the left atrium first.',
    isTrue: true,
    reason: 'Pulmonary veins bring oxygenated blood into the left atrium before pumping to the body.',
  },
  {
    id: 'sp15',
    subject: 'Physics',
    statement: 'Magnetic field lines inside a current-carrying solenoid are nearly parallel and uniform.',
    isTrue: true,
    reason: 'A long solenoid creates a nearly uniform magnetic field along its axis inside.',
  },
  {
    id: 'sp16',
    subject: 'Mathematics',
    statement: 'Every prime number greater than 2 is an odd number.',
    isTrue: true,
    reason: 'Any even integer greater than 2 is divisible by 2, so 2 is the only even prime.',
  },
  {
    id: 'sp17',
    subject: 'Chemistry',
    statement: 'Diamond and graphite are two completely different chemical elements.',
    isTrue: false,
    reason: 'Both are allotropes of the exact same element: carbon (C).',
  },
  {
    id: 'sp18',
    subject: 'Social Studies',
    statement: 'India’s Lok Sabha is the Lower House of Parliament whose members are directly elected by citizens.',
    isTrue: true,
    reason: 'Lok Sabha (House of the People) is elected through universal adult franchise.',
  },
  {
    id: 'sp19',
    subject: 'Biology',
    statement: 'Xylem transports prepared sugar food downward and upward from leaves to roots.',
    isTrue: false,
    reason: 'Phloem transports food (translocation); xylem transports water and minerals upward.',
  },
  {
    id: 'sp20',
    subject: 'Mathematics',
    statement: 'The value of cos(0°) is 1 while sin(0°) is 0.',
    isTrue: true,
    reason: 'On the unit circle at 0°, coordinates (cos θ, sin θ) are (1, 0).',
  },
  {
    id: 'sp21',
    subject: 'Physics',
    statement: 'Electric current is a scalar quantity even though it has direction in a wire.',
    isTrue: true,
    reason: 'Electric current adds algebraically at junctions rather than following vector parallelogram addition.',
  },
  {
    id: 'sp22',
    subject: 'English',
    statement: 'In indirect speech, "tomorrow" usually changes to "the next day" or "the following day".',
    isTrue: true,
    reason: 'Time expressions shift to match the reporting perspective.',
  },
  {
    id: 'sp23',
    subject: 'Chemistry',
    statement: 'Baking soda is chemically known as sodium hydrogencarbonate (NaHCO₃).',
    isTrue: true,
    reason: 'NaHCO₃ is a mild non-corrosive basic salt used in cooking and antacids.',
  },
  {
    id: 'sp24',
    subject: 'Biology',
    statement: 'Thyroxine hormone requires iron in the diet for synthesis by the thyroid gland.',
    isTrue: false,
    reason: 'Thyroxine requires IODINE (not iron); iodine deficiency causes goitre.',
  },
  {
    id: 'sp25',
    subject: 'Mathematics',
    statement: 'A tangent drawn at any point of a circle is perpendicular to the radius through the point of contact.',
    isTrue: true,
    reason: 'Theorem 10.1 proves the radius meets the tangent at 90°.',
  },
  {
    id: 'sp26',
    subject: 'Physics',
    statement: 'Myopia (short-sightedness) is corrected using a convex (converging) lens.',
    isTrue: false,
    reason: 'Myopia needs a concave (diverging) lens; hypermetropia needs a convex lens.',
  },
  {
    id: 'sp27',
    subject: 'Social Studies',
    statement: 'The Western Ghats are generally higher in average elevation than the Eastern Ghats.',
    isTrue: true,
    reason: 'Western Ghats average 900–1600m vs ~600m for the Eastern Ghats.',
  },
  {
    id: 'sp28',
    subject: 'Chemistry',
    statement: 'Corrosion of iron (rusting) speeds up in the presence of both oxygen and moisture.',
    isTrue: true,
    reason: 'Both O₂ and H₂O are required to form hydrated iron(III) oxide rust.',
  },
  {
    id: 'sp29',
    subject: 'Sports Science',
    statement: 'Newton’s First Law explains why a sprinter keeps leaning forward briefly after crossing the finish tape.',
    isTrue: true,
    reason: 'Inertia of motion keeps the body moving forward until braking forces slow it down.',
  },
  {
    id: 'sp30',
    subject: 'English',
    statement: '"Herd", "flock", and "jury" are examples of collective nouns.',
    isTrue: true,
    reason: 'Collective nouns refer to a group of people, animals, or things acting as a unit.',
  },
  {
    id: 'sp31',
    subject: 'Reasoning',
    statement: 'In a leap year like 2024 or 2028, February has 29 days and the year has 2 odd days (366 ≡ 2 mod 7).',
    isTrue: true,
    reason: '366 = 52 × 7 + 2, so a leap year shifts a calendar weekday forward by 2 odd days.',
  },
  {
    id: 'sp32',
    subject: 'Reasoning',
    statement: 'If A sits directly opposite C in a 4-person circular table facing the centre, and B is to A’s left, then B sits opposite D.',
    isTrue: true,
    reason: 'In a 4-person symmetric circle, A-C and B-D form the two opposite pairs.',
  },
  {
    id: 'sp33',
    subject: 'Chemistry',
    statement: 'Amphoteric oxides such as aluminium oxide (Al₂O₃) and zinc oxide (ZnO) react with both acids and bases.',
    isTrue: true,
    reason: 'Amphoteric metal oxides show both acidic and basic reaction behaviour to yield salt and water.',
  },
];

export const MEMORY_DECKS: MemoryPairDeck[] = [
  {
    id: 'mem-physics-laws',
    title: 'Physics Laws & Formulas',
    subject: 'Physics',
    pairs: [
      { id: 'p1', term: 'Ohm’s Law', match: 'V = I × R' },
      { id: 'p2', term: 'Lens Formula', match: '1/f = 1/v − 1/u' },
      { id: 'p3', term: 'Kinetic Energy', match: '½ m v²' },
      { id: 'p4', term: 'Electric Power', match: 'P = V × I' },
      { id: 'p5', term: 'Newton 2nd Law', match: 'F = m × a' },
      { id: 'p6', term: 'Refractive Index', match: 'n = c / v' },
      { id: 'p7', term: 'Joule Heating', match: 'H = I² R t' },
      { id: 'p8', term: 'Mirror Formula', match: '1/f = 1/v + 1/u' },
      { id: 'p9', term: 'Lens Power', match: 'P = 1 / f(m)' },
      { id: 'p10', term: 'Electrical Resistance', match: 'R = ρ L / A' },
    ],
  },
  {
    id: 'mem-math-identities',
    title: 'Algebra & Geometry Core',
    subject: 'Mathematics',
    pairs: [
      { id: 'm1', term: 'Pythagoras', match: 'a² + b² = c²' },
      { id: 'm2', term: 'Quadratic Discriminant', match: 'b² − 4ac' },
      { id: 'm3', term: 'AP nth Term', match: 'a + (n − 1)d' },
      { id: 'm4', term: 'Sphere Volume', match: '(4/3) π r³' },
      { id: 'm5', term: 'Distance Formula', match: '√((x₂−x₁)² + (y₂−y₁)²)' },
      { id: 'm6', term: 'Difference of Squares', match: '(a + b)(a − b)' },
      { id: 'm7', term: 'Trig Identity', match: 'sin²θ + cos²θ = 1' },
      { id: 'm8', term: 'Cylinder Volume', match: 'π r² h' },
      { id: 'm9', term: 'Circle Area', match: 'π r²' },
      { id: 'm10', term: 'Midpoint Formula', match: '((x₁+x₂)/2, (y₁+y₂)/2)' },
    ],
  },
  {
    id: 'mem-bio-cell',
    title: 'Cell & Life Processes',
    subject: 'Biology',
    pairs: [
      { id: 'b1', term: 'Mitochondria', match: 'ATP Energy Synthesis' },
      { id: 'b2', term: 'Xylem', match: 'Root-to-Leaf Water Transport' },
      { id: 'b3', term: 'Chloroplast', match: 'Photosynthesis Site' },
      { id: 'b4', term: 'Nephron', match: 'Kidney Filtration Unit' },
      { id: 'b5', term: 'Hemoglobin', match: 'Oxygen Carrier Protein' },
      { id: 'b6', term: 'Stomata', match: 'Leaf Gas Exchange Pores' },
      { id: 'b7', term: 'Phloem', match: 'Sugar Food Translocation' },
      { id: 'b8', term: 'Alveoli', match: 'Lung Gas Exchange Sacs' },
      { id: 'b9', term: 'Neuron Synapse', match: 'Chemical Nerve Signal Gap' },
      { id: 'b10', term: 'Insulin', match: 'Lowers Blood Glucose' },
    ],
  },
  {
    id: 'mem-chem-formulas',
    title: 'Chemistry Salts & Reactions',
    subject: 'Chemistry',
    pairs: [
      { id: 'c1', term: 'Baking Soda', match: 'NaHCO₃' },
      { id: 'c2', term: 'Bleaching Powder', match: 'CaOCl₂' },
      { id: 'c3', term: 'Washing Soda', match: 'Na₂CO₃·10H₂O' },
      { id: 'c4', term: 'Plaster of Paris', match: 'CaSO₄·½H₂O' },
      { id: 'c5', term: 'Slaked Lime', match: 'Ca(OH)₂' },
      { id: 'c6', term: 'Methane', match: 'CH₄ (Alkane)' },
      { id: 'c7', term: 'Ethanoic Acid', match: 'CH₃COOH' },
      { id: 'c8', term: 'Neutral pH', match: 'pH = 7.0 at 25°C' },
      { id: 'c9', term: 'Ethanol', match: 'C₂H₅OH' },
      { id: 'c10', term: 'Quick Lime', match: 'CaO' },
    ],
  },
  {
    id: 'mem-english-rhetoric',
    title: 'English Grammar & Poetics',
    subject: 'English',
    pairs: [
      { id: 'e1', term: 'Simile', match: 'Uses "like" or "as"' },
      { id: 'e2', term: 'Metaphor', match: 'Direct implied comparison' },
      { id: 'e3', term: 'Personification', match: 'Human traits to objects' },
      { id: 'e4', term: 'Alliteration', match: 'Repeated starting consonant' },
      { id: 'e5', term: 'Oxymoron', match: 'Two opposite terms paired' },
      { id: 'e6', term: 'Passive Voice', match: 'be + past participle' },
      { id: 'e7', term: 'Modal for Duty', match: 'must / ought to' },
      { id: 'e8', term: 'Hyperbole', match: 'Deliberate exaggeration' },
      { id: 'e9', term: 'Irony', match: 'Contrast expected vs actual' },
      { id: 'e10', term: 'Collective Noun', match: 'fleet / choir / jury' },
    ],
  },
  {
    id: 'mem-reasoning-patterns',
    title: 'Logical Reasoning Toolkit',
    subject: 'Reasoning',
    pairs: [
      { id: 'r1', term: 'Odd Day in Non-Leap Year', match: '1 extra day (365 mod 7)' },
      { id: 'r2', term: 'Odd Days in Leap Year', match: '2 extra days (366 mod 7)' },
      { id: 'r3', term: 'Hour Hand Speed', match: '0.5° per minute' },
      { id: 'r4', term: 'Minute Hand Speed', match: '6° per minute' },
      { id: 'r5', term: 'Opposite Faces on Standard Dice', match: 'Always sum to 7' },
      { id: 'r6', term: 'Square Series Growth', match: 'n² pattern (1, 4, 9, 16...)' },
      { id: 'r7', term: 'Prime Series Start', match: '2, 3, 5, 7, 11, 13...' },
      { id: 'r8', term: 'Mirror Image Shift', match: 'Left ↔ Right flips horizontally' },
      { id: 'r9', term: 'Water Image Shift', match: 'Top ↔ Bottom flips vertically' },
      { id: 'r10', term: 'Displacement After N & E', match: '√(N² + E²)' },
    ],
  },
];

const AUTHENTIC_SUBJECT_BANK: Record<string, ArenaBattleQuestion[]> = {
  mathematics: [
    {
      id: 'math_real_1',
      subject: 'Mathematics',
      prompt: 'By the Fundamental Theorem of Arithmetic, the prime factorisation of 156 is:',
      options: ['2² × 3 × 13', '2 × 3² × 13', '2³ × 3 × 7', '2² × 5 × 11'],
      correctAnswer: '2² × 3 × 13',
      explanation: '156 = 2 × 78 = 2 × 2 × 39 = 2² × 3 × 13 (unique up to prime factor order).',
      hint: 'Keep dividing 156 by the smallest primes 2, 3, 13.',
      conceptTag: 'Real Numbers',
    },
    {
      id: 'math_poly_1',
      subject: 'Mathematics',
      prompt: 'If α and β are the zeroes of the quadratic polynomial p(x) = x² − 7x + 10, what is α + β?',
      options: ['−7', '7', '10', '−10'],
      correctAnswer: '7',
      explanation: 'For ax² + bx + c, sum of zeroes α + β = −b/a = −(−7)/1 = 7.',
      hint: 'Recall the formula for sum of zeroes: −b/a.',
      conceptTag: 'Polynomials',
    },
    {
      id: 'math_quad_1',
      subject: 'Mathematics',
      prompt: 'If 2 is a root of x² − kx + 6 = 0, what is the value of k?',
      options: ['3', '4', '5', '6'],
      correctAnswer: '5',
      explanation: 'Substitute x = 2: 4 − 2k + 6 = 0 ⇒ 2k = 10 ⇒ k = 5.',
      hint: 'Plug x = 2 into the equation and solve for k.',
      conceptTag: 'Quadratic Equations',
    },
    {
      id: 'math_ap_1',
      subject: 'Mathematics',
      prompt: 'In the Arithmetic Progression 5, 9, 13, 17, ..., what is the 10th term?',
      options: ['37', '41', '45', '49'],
      correctAnswer: '41',
      explanation: 'a₁₀ = a + 9d = 5 + 9(4) = 5 + 36 = 41.',
      hint: 'Use aₙ = a + (n − 1)d with common difference d = 4.',
      conceptTag: 'Arithmetic Progressions',
    },
    {
      id: 'math_trig_1',
      subject: 'Mathematics',
      prompt: 'A ladder leans against a wall forming a 60° angle with the ground. If its foot is 4 m from the wall, what is the ladder length?',
      options: ['4 m', '4√3 m', '8 m', '8/√3 m'],
      correctAnswer: '8 m',
      explanation: 'cos 60° = adjacent / hypotenuse = 4 / L ⇒ 1/2 = 4 / L ⇒ L = 8 m.',
      hint: 'Use cos 60° = 1/2.',
      conceptTag: 'Applications of Trigonometry',
    },
  ],
  physics: [
    {
      id: 'phy_opt_1',
      subject: 'Physics',
      prompt: 'Which lens is prescribed to correct Myopia (near-sightedness) so distant objects focus clearly on the retina?',
      options: [
        'Concave (diverging) lens of suitable negative power',
        'Convex (converging) lens of positive power',
        'Plane glass slab',
        'Bifocal mirror',
      ],
      correctAnswer: 'Concave (diverging) lens of suitable negative power',
      explanation: 'Myopia forms images in front of the retina; a diverging concave lens shifts focus back onto the retina.',
      hint: 'Near-sightedness needs rays slightly spread before entering the eye.',
      conceptTag: 'The Human Eye',
    },
    {
      id: 'phy_em_1',
      subject: 'Physics',
      prompt: 'Which rule gives the direction of magnetic force acting on a current-carrying conductor placed in a magnetic field?',
      options: [
        'Fleming’s Left-Hand Rule',
        'Snell’s Law of Refraction',
        'Ohm’s Law',
        'Maxwell’s Corkscrew Equation',
      ],
      correctAnswer: 'Fleming’s Left-Hand Rule',
      explanation: 'Left-Hand Rule relates Thumb (Force/Motion), Forefinger (Field), and Middle finger (Current).',
      hint: 'FBI = Force (Thumb), B-field (Forefinger), Current I (Middle).',
      conceptTag: 'Magnetic Effects of Electric Current',
    },
    {
      id: 'phy_ref_1',
      subject: 'Physics',
      prompt: 'Snell’s Law of Refraction states that for a given pair of media and colour of light:',
      options: [
        'sin i / sin r = constant (refractive index n₂₁)',
        'sin i × sin r = 1 always',
        'Angle of incidence equals angle of refraction for all media',
        'Speed of light increases inside glass',
      ],
      correctAnswer: 'sin i / sin r = constant (refractive index n₂₁)',
      explanation: 'Snell’s law equates the ratio sin i / sin r to the relative refractive index n₂/n₁.',
      hint: 'Think of sin i over sin r.',
      conceptTag: 'Light — Reflection and Refraction',
    },
  ],
  chemistry: [
    {
      id: 'chem_metal_1',
      subject: 'Chemistry',
      prompt: 'Why is Roasting used for sulphide ores (like ZnS) whereas Calcination is used for carbonate ores (like ZnCO₃)?',
      options: [
        'Roasting heats in excess air/O₂ to drive off SO₂; calcination heats in limited/no air to drive off CO₂',
        'Roasting cools ores in ice water',
        'Calcination dissolves ores in hydrochloric acid only',
        'Both processes add carbon directly to gold',
      ],
      correctAnswer: 'Roasting heats in excess air/O₂ to drive off SO₂; calcination heats in limited/no air to drive off CO₂',
      explanation: 'Converting sulphide and carbonate ores into metal oxides prepares them for reduction.',
      hint: 'Carbonate already contains oxygen atoms; sulphide needs external O₂.',
      conceptTag: 'Metals and Non-metals',
    },
    {
      id: 'chem_metal_2',
      subject: 'Chemistry',
      prompt: 'Which metal listed below reacts vigorously with cold water and is stored under kerosene oil for safety?',
      options: ['Sodium (Na)', 'Copper (Cu)', 'Silver (Ag)', 'Iron (Fe)'],
      correctAnswer: 'Sodium (Na)',
      explanation: 'Alkali metals like Na and K sit at the top of the reactivity series and ignite hydrogen with cold water.',
      hint: 'Very reactive soft alkali metal.',
      conceptTag: 'Metals and Non-metals',
    },
    {
      id: 'chem_carbon_1',
      subject: 'Chemistry',
      prompt: 'What property allows Carbon to form long chains, branched rings, and millions of stable organic compounds?',
      options: [
        'Catenation and tetravalency (4 strong covalent bonds)',
        'Metallic malleability',
        'Radioactive alpha decay',
        'Ionic lattice brittleness',
      ],
      correctAnswer: 'Catenation and tetravalency (4 strong covalent bonds)',
      explanation: 'Self-linking (catenation) + valence 4 give carbon unmatched molecular diversity.',
      hint: 'Think of carbon bonding covalently with other carbon atoms.',
      conceptTag: 'Carbon and its Compounds',
    },
  ],
  biology: [
    {
      id: 'bio_nut_1',
      subject: 'Biology',
      prompt: 'Which enzyme present in human saliva begins breaking dietary starch into simpler maltose sugar?',
      options: ['Salivary amylase (ptyalin)', 'Pepsin', 'Trypsin', 'Lipase'],
      correctAnswer: 'Salivary amylase (ptyalin)',
      explanation: 'Salivary amylase digests starch in the mouth at nearly neutral pH (~6.8).',
      hint: 'Starch digestion starts right in the buccal cavity.',
      conceptTag: 'Nutrition',
    },
    {
      id: 'bio_exc_1',
      subject: 'Biology',
      prompt: 'In kidney nephrons, selective reabsorption of useful glucose, amino acids, and salts takes place along the:',
      options: ['Renal tubule', 'Trachea', 'Pulmonary vein', 'Aorta'],
      correctAnswer: 'Renal tubule',
      explanation: 'After glomerular filtration in Bowman’s capsule, useful solutes are reabsorbed in the nephron tubule.',
      hint: 'Focus on the microscopic filtering unit inside kidneys.',
      conceptTag: 'Excretion',
    },
    {
      id: 'bio_gen_1',
      subject: 'Biology',
      prompt: 'In Mendel’s monohybrid cross between pure tall (TT) and dwarf (tt) pea plants, what is the F₂ phenotypic ratio?',
      options: ['3 Tall : 1 Dwarf', '1 Tall : 1 Dwarf', '2 Tall : 2 Dwarf', '9 : 3 : 3 : 1'],
      correctAnswer: '3 Tall : 1 Dwarf',
      explanation: 'F₂ genotypes 1 TT : 2 Tt : 1 tt produce 3 tall plants to 1 dwarf plant.',
      hint: '9:3:3:1 is for dihybrid crosses; monohybrid gives a simpler 3:1.',
      conceptTag: 'Heredity & Genetics',
    },
    {
      id: 'bio_nr_1',
      subject: 'Biology',
      prompt: 'Why are watershed management, percolation tanks, and contour bunding essential for Sustainable Management of Natural Resources?',
      options: [
        'They recharge groundwater aquifers, prevent soil erosion, and balance rural water availability',
        'They drain all river basins permanently',
        'They turn arable topsoil into desert rock',
        'They eliminate crop pollination',
      ],
      correctAnswer: 'They recharge groundwater aquifers, prevent soil erosion, and balance rural water availability',
      explanation: 'Watershed conservation retains rainwater where it falls, boosting biodiversity and wells.',
      hint: 'Think of check dams and rainwater harvesting.',
      conceptTag: 'Natural Resources',
    },
  ],
  reasoning: [
    {
      id: 'reas_bank_1',
      subject: 'Reasoning',
      prompt: 'Complete the analogy: Doctor : Stethoscope :: Astronomer : ?',
      options: ['Telescope', 'Microscope', 'Thermometer', 'Barometer'],
      correctAnswer: 'Telescope',
      explanation: 'A doctor relies on a stethoscope; an astronomer relies on a telescope to observe celestial objects.',
      hint: 'Match the profession with its signature optical instrument.',
      conceptTag: 'Verbal Analogy',
    },
    {
      id: 'reas_bank_2',
      subject: 'Reasoning',
      prompt: 'Five friends A, B, C, D, E stand in a row. A is left of B, C is right of D, D is between B and C, and E is at the left extreme. Who stands in the middle?',
      options: ['A', 'B', 'C', 'D'],
      correctAnswer: 'B',
      explanation: 'Left to right order: E, A, B, D, C — so B occupies the 3rd (middle) seat.',
      hint: 'Place E at position 1 and chain A → B → D → C.',
      conceptTag: 'Seating Arrangement',
    },
    {
      id: 'reas_bank_3',
      subject: 'Reasoning',
      prompt: 'On a standard dice where opposite faces always sum to 7, which number lies opposite 2?',
      options: ['1', '3', '5', '6'],
      correctAnswer: '5',
      explanation: '7 − 2 = 5 on every standard cubical dice.',
      hint: 'Subtract the given face from 7.',
      conceptTag: 'Cubes & Dice',
    },
  ],
  social: [
    {
      id: 'soc_fed_1',
      subject: 'Social Studies',
      prompt: 'In India’s federal system (NCERT Democratic Politics – II), which constitutional list holds subjects like Education, Forests, and Marriage where BOTH Union and State governments can legislate?',
      options: ['Concurrent List', 'Union List', 'Residuary List', 'Municipal List'],
      correctAnswer: 'Concurrent List',
      explanation: 'Both Parliament and State Legislatures can frame laws on Concurrent List subjects (Union law prevails in conflict).',
      hint: 'Neither purely Union nor purely State — both concur.',
      conceptTag: 'Federalism',
    },
    {
      id: 'soc_glob_1',
      subject: 'Social Studies',
      prompt: 'What is a key effect of foreign trade and Multinational Corporations (MNCs) connecting domestic markets globally?',
      options: [
        'Greater consumer choice and stronger competition among producers',
        'Complete elimination of all transport routes',
        'Zero exchange of technology across borders',
        'Ending agricultural seasons',
      ],
      correctAnswer: 'Greater consumer choice and stronger competition among producers',
      explanation: 'Globalisation integrates production and markets, expanding options and competitive quality.',
      hint: 'Think about smartphones and goods built across countries.',
      conceptTag: 'Globalisation',
    },
  ],
  english: [
    {
      id: 'eng_gram_1',
      subject: 'English',
      prompt: 'Choose the correct punctuation & tense: "Hardly had the bell rung _____ the students entered the hall."',
      options: ['when', 'than', 'because', 'unless'],
      correctAnswer: 'when',
      explanation: 'Correlative conjunction "Hardly ... when" pairs strictly with "when" (whereas "No sooner" pairs with "than").',
      hint: '"No sooner ... than", "Hardly ... ____".',
      conceptTag: 'Conjunctions & Syntax',
    },
    {
      id: 'eng_gram_2',
      subject: 'English',
      prompt: 'Identify the non-finite verb in: "To solve quadratic problems swiftly, practice daily."',
      options: ['To solve', 'practice', 'daily', 'problems'],
      correctAnswer: 'To solve',
      explanation: '"To solve" is a to-infinitive that does not change form with subject tense/number.',
      hint: 'Look for "to + base verb".',
      conceptTag: 'Finite & Non-Finite Verbs',
    },
  ],
};

function resolveAuthenticBankKey(subjectName: string): string {
  const s = subjectName.toLowerCase();
  if (s.includes('reason') || s.includes('aptitude') || s.includes('mental ability')) return 'reasoning';
  if (s.includes('math')) return 'mathematics';
  if (s.includes('phys') || s.includes('physical science')) return 'physics';
  if (s.includes('chem')) return 'chemistry';
  if (s.includes('bio') || s.includes('botany') || s.includes('zoology')) return 'biology';
  if (s.includes('science')) return 'physics';
  if (s.includes('social') || s.includes('hist') || s.includes('geo') || s.includes('civ') || s.includes('econ')) {
    return 'social';
  }
  if (s.includes('english')) return 'english';
  return 'science';
}

/**
 * Provides genuine, concept-first syllabus questions aligned to the student's enrolled subjects
 * with strictly same-subject options (zero meta syllabus trivia or cross-subject distractors).
 */
export function buildDynamicSyllabusQuestions(
  syllabi: SubjectSyllabus[],
  preferredSubject?: string
): ArenaBattleQuestion[] {
  const activeSubjects = preferredSubject && preferredSubject !== 'All Subjects'
    ? [preferredSubject]
    : Array.from(new Set(syllabi.map((s) => s.subject).filter(Boolean)));

  const matchedKeys = new Set<string>();
  activeSubjects.forEach((subj) => {
    const key = resolveAuthenticBankKey(subj);
    if (key === 'science') {
      matchedKeys.add('physics');
      matchedKeys.add('chemistry');
      matchedKeys.add('biology');
    } else {
      matchedKeys.add(key);
    }
    if (subj.toLowerCase().includes('physical science')) {
      matchedKeys.add('physics');
      matchedKeys.add('chemistry');
    }
  });

  if (matchedKeys.size === 0) {
    Object.keys(AUTHENTIC_SUBJECT_BANK).forEach((k) => matchedKeys.add(k));
  }

  const bankMatches: ArenaBattleQuestion[] = [];
  matchedKeys.forEach((k) => {
    const list = AUTHENTIC_SUBJECT_BANK[k];
    if (list) bankMatches.push(...list);
  });

  // Prioritize questions matching keywords from the student's actual syllabus chapters
  const chapterTokens = syllabi
    .filter((s) => !preferredSubject || preferredSubject === 'All Subjects' || s.subject.toLowerCase().includes(preferredSubject.toLowerCase()))
    .flatMap((s) => s.units.flatMap((u) => u.chapters.map((c) => c.title.toLowerCase())));

  return [...bankMatches].sort((a, b) => {
    const aMatch = chapterTokens.some((ct) => ct.includes(a.conceptTag.toLowerCase()) || a.conceptTag.toLowerCase().includes(ct.split(' ')[0] || '')) ? 0 : 1;
    const bMatch = chapterTokens.some((ct) => ct.includes(b.conceptTag.toLowerCase()) || b.conceptTag.toLowerCase().includes(ct.split(' ')[0] || '')) ? 0 : 1;
    return aMatch - bMatch;
  });
}

export interface VaultClue {
  id: string;
  subject: string;
  prompt: string;
  digit: number; // 0-9 single digit answer
  hint: string;
  explanation: string;
}

export const VAULT_CLUES_BANK: VaultClue[] = [
  { id: 'v1', subject: 'Chemistry', prompt: 'Atomic number of Carbon (C)', digit: 6, hint: 'Carbon sits in Period 2, Group 14 with 6 protons.', explanation: 'Carbon has 6 protons, so its atomic number is 6.' },
  { id: 'v2', subject: 'Chemistry', prompt: 'Neutral pH value of pure distilled water at 25°C', digit: 7, hint: 'Dead center of the 0–14 pH scale.', explanation: 'Pure water has equal H⁺ and OH⁻ concentrations at pH 7.' },
  { id: 'v3', subject: 'Mathematics', prompt: 'Value of √81 (positive principal root)', digit: 9, hint: 'What number multiplied by itself equals 81?', explanation: '9 × 9 = 81.' },
  { id: 'v4', subject: 'Mathematics', prompt: 'Value of sin²(45°) + cos²(45°)', digit: 1, hint: 'Fundamental Pythagorean trig identity.', explanation: 'sin²θ + cos²θ is always 1 for any angle θ.' },
  { id: 'v5', subject: 'Physics', prompt: 'Number of Newton’s Laws of Motion', digit: 3, hint: 'Inertia, F = ma, and Action-Reaction.', explanation: 'Sir Isaac Newton formulated 3 Laws of Motion.' },
  { id: 'v6', subject: 'Biology', prompt: 'Number of chambers inside the human heart', digit: 4, hint: 'Two atria on top and two ventricles below.', explanation: 'Human hearts have 4 chambers: RA, RV, LA, and LV.' },
  { id: 'v7', subject: 'Mathematics', prompt: 'Number of faces on a regular cube', digit: 6, hint: 'Think of a standard numbered die.', explanation: 'A cube has 6 congruent square faces.' },
  { id: 'v8', subject: 'Chemistry', prompt: 'Valency of Neon (noble gas with full octet)', digit: 0, hint: 'Noble gases neither gain nor lose electrons easily.', explanation: 'Neon has a stable octet configuration, so its combining valency is 0.' },
  { id: 'v9', subject: 'Mathematics', prompt: 'Value of log₁₀(100)', digit: 2, hint: '10 raised to which power gives 100?', explanation: '10² = 100, so log₁₀(100) = 2.' },
  { id: 'v10', subject: 'Physics', prompt: 'Value of cos(90°)', digit: 0, hint: 'At 90°, the adjacent side collapses to length zero.', explanation: 'cos(90°) = 0.' },
  { id: 'v11', subject: 'Mathematics', prompt: 'Degree of a linear polynomial ax + b (a ≠ 0)', digit: 1, hint: 'Look at the exponent on x.', explanation: 'x¹ has highest power 1.' },
  { id: 'v12', subject: 'Mathematics', prompt: 'HCF of two distinct prime numbers 13 and 17', digit: 1, hint: 'Primes share no common factor larger than unity.', explanation: 'Any two distinct primes are coprime, so HCF = 1.' },
  { id: 'v13', subject: 'Chemistry', prompt: 'Electrons present in the innermost K-shell (max capacity)', digit: 2, hint: 'Use 2n² with n = 1.', explanation: '2(1)² = 2 electrons max in the K-shell.' },
  { id: 'v14', subject: 'Chemistry', prompt: 'Electrons in the outermost valence shell of Oxygen (atomic no. 8)', digit: 6, hint: 'Electronic configuration is 2, 6.', explanation: 'Oxygen places 2 in K-shell and 6 in L-shell.' },
  { id: 'v15', subject: 'Physics', prompt: 'Standard bones inside a single human middle ear (ossicles)', digit: 3, hint: 'Hammer, anvil, and stirrup (malleus, incus, stapes).', explanation: 'Each middle ear contains 3 tiny ossicle bones.' },
  { id: 'v16', subject: 'Mathematics', prompt: 'Number of equal sides in a regular octagon', digit: 8, hint: 'Prefix "oct-" means...', explanation: 'An octagon has 8 sides.' },
  { id: 'v17', subject: 'Mathematics', prompt: 'Square root of 25', digit: 5, hint: '5 × 5 = ?', explanation: '√25 = 5.' },
  { id: 'v18', subject: 'Biology', prompt: 'Number of chromosomes in a pair (diploid homologous unit)', digit: 2, hint: 'A pair always holds...', explanation: 'A homologous pair consists of 2 chromosomes.' },
  { id: 'v19', subject: 'Mathematics', prompt: 'Slope m of the horizontal line y = 4', digit: 0, hint: 'Flat horizontal lines have zero rise.', explanation: 'Since Δy = 0, the slope of any horizontal line is 0.' },
  { id: 'v20', subject: 'Mathematics', prompt: 'Remainder when 47 is divided by 5', digit: 2, hint: '47 = 5 × 9 + ?', explanation: '45 is divisible by 5, leaving remainder 2.' },
];

export interface ScrambleItem {
  id: string;
  subject: string;
  answer: string;
  clue: string;
  hint: string;
}

export const SCRAMBLE_TERMS_BANK: ScrambleItem[] = [
  { id: 'sc1', subject: 'Biology', answer: 'OSMOSIS', clue: 'Movement of water molecules across a semi-permeable membrane from high to low water concentration.', hint: 'Starts with O, 7 letters.' },
  { id: 'sc2', subject: 'Physics', answer: 'MOMENTUM', clue: 'Product of an object’s mass and velocity (p = m × v).', hint: 'Conserved during elastic collisions.' },
  { id: 'sc3', subject: 'Chemistry', answer: 'CATALYST', clue: 'A substance that speeds up a chemical reaction without being permanently consumed.', hint: 'Lowers activation energy.' },
  { id: 'sc4', subject: 'Mathematics', answer: 'TANGENT', clue: 'A straight line that touches a circle at exactly one point of contact.', hint: 'Perpendicular to radius at contact point.' },
  { id: 'sc5', subject: 'Biology', answer: 'STOMATA', clue: 'Tiny leaf pores regulated by guard cells for gas exchange and transpiration.', hint: 'Found mostly on leaf epidermis.' },
  { id: 'sc6', subject: 'Physics', answer: 'VOLTAGE', clue: 'Work done per unit electric charge moving between two points (measured in Volts).', hint: 'Equals I × R.' },
  { id: 'sc7', subject: 'Chemistry', answer: 'ISOTOPE', clue: 'Atoms of the same element having equal protons but different numbers of neutrons.', hint: 'Carbon-12 and Carbon-14 are examples.' },
  { id: 'sc8', subject: 'Physics', answer: 'FRICTION', clue: 'Contact force that opposes relative motion between two surfaces.', hint: 'Depends on surface roughness and normal force.' },
  { id: 'sc9', subject: 'Biology', answer: 'ENZYME', clue: 'Biological catalyst made of protein that accelerates digestion or cell reactions.', hint: 'Amylase and Pepsin are examples.' },
  { id: 'sc10', subject: 'Mathematics', answer: 'HYPOTENUSE', clue: 'The longest side of a right-angled triangle, directly opposite the 90° angle.', hint: 'c² = a² + b².' },
  { id: 'sc11', subject: 'Physics', answer: 'AMPLITUDE', clue: 'Maximum displacement of a vibrating wave particle from its equilibrium position.', hint: 'Determines wave loudness or intensity.' },
  { id: 'sc12', subject: 'Chemistry', answer: 'VALENCY', clue: 'The combining capacity of an atom determined by its outermost electrons.', hint: 'Oxygen has 2; Carbon has 4.' },
  { id: 'sc13', subject: 'Biology', answer: 'NEURON', clue: 'Structural and functional unit of the nervous system transmitting electrical impulses.', hint: 'Has dendrites, cell body, and axon.' },
  { id: 'sc14', subject: 'Physics', answer: 'REFRACTION', clue: 'Bending of light when it passes obliquely from one optical medium to another.', hint: 'Governed by Snell’s Law.' },
  { id: 'sc15', subject: 'Mathematics', answer: 'QUADRATIC', clue: 'A degree-2 polynomial equation in standard form ax² + bx + c = 0.', hint: 'Graph forms a parabola.' },
  { id: 'sc16', subject: 'Chemistry', answer: 'ELECTRON', clue: 'Negatively charged subatomic particle orbiting the nucleus in discrete shells.', hint: 'Relative mass is negligible; charge is -1.' },
  { id: 'sc17', subject: 'Physics', answer: 'VELOCITY', clue: 'Rate of change of displacement with respect to time (a vector quantity).', hint: 'Speed plus direction.' },
  { id: 'sc18', subject: 'Biology', answer: 'MITOSIS', clue: 'Equational cell division producing two genetically identical daughter cells for growth.', hint: 'Maintains chromosome number 2n.' },
];

