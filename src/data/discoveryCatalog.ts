export type DiscoveryStudioId =
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'math'
  | 'geography'
  | 'history'
  | 'technology';

export interface DiscoveryStudioMeta {
  id: DiscoveryStudioId;
  title: string;
  shortTitle: string;
  tagline: string;
  gradientClass: string;
  badgeClass: string;
  dotColor: string;
}

export interface DiscoveryItem {
  id: string;
  studio: DiscoveryStudioId;
  title: string;
  subtitle: string;
  simpleExplanation: string;
  advancedExplanation: string;
  keyPrinciples: string[];
  realWorldLinks: Array<{ subject: string; connection: string }>;
  syllabusLinks: Array<{ board: string; classRange: string; chapter: string }>;
  applications: string[];
  relatedQuestions: string[];
  model3DId?: 'solar_system' | 'earth_layers' | 'water_molecule' | 'geometric_solid' | 'gear_train' | 'plant_cell';
  tags: string[];
}

export interface DiscoveryMission {
  id: string;
  title: string;
  studio: DiscoveryStudioId;
  difficulty: 'Starter' | 'Explorer' | 'Researcher';
  objective: string;
  concepts: string[];
  instructions: string[];
  safetyNote: string;
  reflectionPrompt: string;
  rewardLabel: string;
}

export const DISCOVERY_STUDIOS: DiscoveryStudioMeta[] = [
  {
    id: 'physics',
    title: 'Physics Studio',
    shortTitle: 'Physics',
    tagline: 'Flight, orbits, electricity, sound waves, engines, magnets & light',
    gradientClass: 'from-sky-500/20 via-indigo-500/15 to-cyan-500/10',
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-400/30',
    dotColor: '#0ea5e9',
  },
  {
    id: 'chemistry',
    title: 'Chemistry Studio',
    shortTitle: 'Chemistry',
    tagline: 'Cooking chemistry, soap micelles, metallurgy, water & everyday reactions',
    gradientClass: 'from-emerald-500/20 via-teal-500/15 to-cyan-500/10',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/30',
    dotColor: '#10b981',
  },
  {
    id: 'biology',
    title: 'Biology Studio',
    shortTitle: 'Biology',
    tagline: 'Plant transport, ecosystems, microbes, adaptations & human body systems',
    gradientClass: 'from-lime-500/20 via-emerald-500/15 to-green-500/10',
    badgeClass: 'bg-lime-500/15 text-lime-700 dark:text-lime-300 border-lime-400/30',
    dotColor: '#84cc16',
  },
  {
    id: 'math',
    title: 'Mathematics Studio',
    shortTitle: 'Mathematics',
    tagline: 'Architecture geometry, nature spirals, symmetry, gears & probability',
    gradientClass: 'from-violet-500/20 via-fuchsia-500/15 to-indigo-500/10',
    badgeClass: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-400/30',
    dotColor: '#8b5cf6',
  },
  {
    id: 'geography',
    title: 'Geography Studio',
    shortTitle: 'Geography',
    tagline: 'Mountains, oceans, monsoons, Earth layers, climate & resources',
    gradientClass: 'from-amber-500/20 via-orange-500/15 to-sky-500/10',
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/30',
    dotColor: '#f59e0b',
  },
  {
    id: 'history',
    title: 'History Studio',
    shortTitle: 'History',
    tagline: 'Ancient civilizations, inventions, monuments, engineering & timelines',
    gradientClass: 'from-rose-500/20 via-amber-500/15 to-orange-500/10',
    badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-400/30',
    dotColor: '#f43f5e',
  },
  {
    id: 'technology',
    title: 'Technology Studio',
    shortTitle: 'Technology',
    tagline: 'Artificial intelligence, robotics, CPUs, internet & renewable energy',
    gradientClass: 'from-indigo-500/20 via-purple-500/15 to-fuchsia-500/10',
    badgeClass: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-400/30',
    dotColor: '#6366f1',
  },
];

export const DISCOVERY_ITEMS: DiscoveryItem[] = [
  // PHYSICS
  {
    id: 'phy_airplane',
    studio: 'physics',
    title: 'How Airplanes Fly',
    subtitle: 'Lift, angle of attack, Newton’s 3rd Law & pressure differences',
    simpleExplanation: 'Airplane wings are angled slightly upward and curved on top. As air rushes past, the wing deflects air downward, pushing the wing upward (lift) while engines provide forward thrust.',
    advancedExplanation: 'Lift arises from both momentum conservation (Newton’s 3rd Law: downward deflection of air generates an equal upward reaction force) and pressure gradients described by Bernoulli’s principle along curved streamlines (L = ½ ρ v² A C_L).',
    keyPrinciples: ['Lift & Drag', 'Newton’s 3rd Law', 'Bernoulli’s Principle', 'Thrust vs Weight'],
    realWorldLinks: [
      { subject: 'Mathematics', connection: 'Wing aspect ratio and aerodynamic equations determine fuel efficiency.' },
      { subject: 'Biology', connection: 'Bird wing cross-sections inspired early airfoil designs (biomimicry).' },
      { subject: 'Technology', connection: 'Jet turbines and fly-by-wire control computers stabilize flight.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 9 & 11', chapter: 'Force & Laws of Motion / Mechanical Properties of Fluids' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 9', chapter: 'Laws of Motion & Fluids' },
      { board: 'ICSE / IB', classRange: 'Grades 9–11', chapter: 'Fluid Dynamics & Aerodynamics' },
    ],
    applications: ['Commercial aviation', 'Wind turbine blades', 'Race car downforce spoilers'],
    relatedQuestions: ['Why must airplanes speed down a runway before lifting off?', 'What happens if the angle of attack becomes too steep (stall)?'],
    model3DId: 'gear_train',
    tags: ['aviation', 'forces', 'pressure', 'fluids'],
  },
  {
    id: 'phy_satellites',
    studio: 'physics',
    title: 'How Satellites Orbit Earth',
    subtitle: 'Gravity + sideways speed creating continuous free fall',
    simpleExplanation: 'A satellite is constantly falling toward Earth due to gravity, but it moves sideways so fast that Earth’s curved surface drops away beneath it at the same rate.',
    advancedExplanation: 'Circular orbital velocity satisfies mv²/r = GMm/r², giving v = √(GM/r). In Low Earth Orbit (~400 km), orbital speed is roughly 7.66 km/s (~90 min period), while geostationary orbit (~35,786 km) matches Earth’s 24-hour rotation.',
    keyPrinciples: ['Universal Gravitation', 'Centripetal Force', 'Orbital Velocity', 'Kepler’s Laws'],
    realWorldLinks: [
      { subject: 'Geography', connection: 'Weather and remote-sensing satellites map cyclones, forests, and oceans.' },
      { subject: 'Mathematics', connection: 'Elliptical orbits obey conic section geometry.' },
      { subject: 'Technology', connection: 'GPS combines atomic clocks and relativistic time corrections.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 9 & 11', chapter: 'Gravitation' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 9', chapter: 'Gravitation' },
      { board: 'IB / Cambridge', classRange: 'Grades 10–12', chapter: 'Circular Motion & Fields' },
    ],
    applications: ['Weather forecasting', 'GPS navigation', 'Satellite internet & broadcasting'],
    relatedQuestions: ['Why do astronauts float inside a space station even though gravity is ~90% as strong?'],
    model3DId: 'solar_system',
    tags: ['space', 'gravity', 'orbit', 'astronomy'],
  },
  {
    id: 'phy_electricity',
    studio: 'physics',
    title: 'How Household Electricity Works',
    subtitle: 'Parallel circuits, transformers, voltage & LED efficiency',
    simpleExplanation: 'Generators spin magnets near copper coils to push electric energy through wires. Inside your home, devices connect in parallel so each appliance gets full voltage independently.',
    advancedExplanation: 'Faraday’s law induces alternating current (AC). High-voltage transmission cuts I²R heat loss in grid lines. Step-down transformers deliver 230 V (India/EU) or 120 V (US) AC to domestic parallel loops protected by MCB breakers.',
    keyPrinciples: ['Electromagnetic Induction', 'Parallel Circuits', 'Ohm’s Law (V = IR)', 'Power (P = VI)'],
    realWorldLinks: [
      { subject: 'Chemistry', connection: 'Lithium-ion batteries store energy electrochemically for portable devices.' },
      { subject: 'Technology', connection: 'LEDs emit light directly from semiconductors with far less waste heat than filament bulbs.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 10 & 12', chapter: 'Electricity / Magnetic Effects of Current' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 10', chapter: 'Electric Current & Electromagnetism' },
    ],
    applications: ['Home wiring safety', 'Solar inverters', 'Electric vehicle chargers'],
    relatedQuestions: ['Why are home appliances wired in parallel instead of series?'],
    tags: ['electricity', 'circuits', 'energy', 'home'],
  },
  {
    id: 'phy_sound',
    studio: 'physics',
    title: 'How Sound Travels & Echoes',
    subtitle: 'Longitudinal pressure waves, pitch, loudness & acoustics',
    simpleExplanation: 'When something vibrates, it squeezes and stretches nearby air particles in a chain reaction that reaches your eardrum as sound. Without air or matter (like in space), sound cannot travel.',
    advancedExplanation: 'Sound propagates as longitudinal mechanical waves where speed depends on medium stiffness and density (v ≈ 343 m/s in 20 °C air, ~1,480 m/s in water, >5,000 m/s in steel). Frequency determines pitch; amplitude determines intensity (dB).',
    keyPrinciples: ['Compression & Rarefaction', 'Frequency & Pitch', 'Speed of Sound', 'Reflection / Echo'],
    realWorldLinks: [
      { subject: 'Biology', connection: 'The human cochlea translates vibrations into electrical nerve signals.' },
      { subject: 'Mathematics', connection: 'Musical octaves double sound frequencies (e.g., 220 Hz → 440 Hz).' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 8, 9 & 11', chapter: 'Sound / Waves' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 8 & 9', chapter: 'Sound' },
    ],
    applications: ['Medical ultrasound', 'SONAR ocean mapping', 'Concert hall acoustics'],
    relatedQuestions: ['Why do we see lightning before hearing thunder?'],
    tags: ['waves', 'music', 'acoustics', 'physics'],
  },

  // CHEMISTRY
  {
    id: 'chem_water',
    studio: 'chemistry',
    title: 'Why Water Is Extraordinary',
    subtitle: 'Polar covalent bonds, hydrogen bonding & floating ice',
    simpleExplanation: 'Each water molecule has one oxygen atom and two hydrogen atoms shaped like a bent V. Slightly positive and negative ends attract neighbors, making water dissolve salts, cool your body, and let ice float.',
    advancedExplanation: 'Oxygen’s high electronegativity makes the O–H bond polar (104.5° bent geometry). Hydrogen bonding raises boiling point (100 °C), creates high specific heat capacity (4.18 J/g·°C), and forms an open hexagonal crystal in ice so ρ_ice < ρ_water.',
    keyPrinciples: ['Polarity', 'Hydrogen Bonding', 'Specific Heat Capacity', 'Density Anomaly'],
    realWorldLinks: [
      { subject: 'Biology', connection: 'Floating ice insulates underwater life during harsh winters.' },
      { subject: 'Geography', connection: 'Oceans moderate coastal temperatures because water heats slowly.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 9 & 11', chapter: 'Chemical Bonding / Hydrogen' },
      { board: 'ICSE / State Boards', classRange: 'Classes 8–10', chapter: 'Water & Solutions' },
    ],
    applications: ['Water purification', 'Biological cooling (sweating)', 'Hydroelectric ecosystems'],
    relatedQuestions: ['Why does ice float in liquid water while most solids sink in their own liquids?'],
    model3DId: 'water_molecule',
    tags: ['water', 'molecules', 'bonds', 'nature'],
  },
  {
    id: 'chem_soap',
    studio: 'chemistry',
    title: 'How Soap Removes Grease',
    subtitle: 'Micelles bridging water-loving and oil-loving molecules',
    simpleExplanation: 'Oil and water do not mix on their own. Soap molecules have a water-loving head and an oil-loving tail that wraps around grease droplets to lift them away safely with water.',
    advancedExplanation: 'Amphiphilic soap anions (e.g., sodium stearate) self-assemble above the critical micelle concentration into spherical micelles: hydrophobic hydrocarbon tails dissolve inside non-polar grease while hydrophilic carboxylate heads face polar water.',
    keyPrinciples: ['Hydrophobic vs Hydrophilic', 'Micelle Formation', 'Emulsification', 'Surface Tension'],
    realWorldLinks: [
      { subject: 'Biology', connection: 'Soap disrupts lipid membranes surrounding many bacteria and viruses.' },
      { subject: 'Chemistry', connection: 'Hard water Ca²⁺/Mg²⁺ ions react with soap to form insoluble scum.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 10', chapter: 'Carbon and Its Compounds' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 10', chapter: 'Carbon & Its Compounds' },
    ],
    applications: ['Hygiene & sanitation', 'Laundry detergents', 'Biodegradable surfactants'],
    relatedQuestions: ['Why does plain water fail to clean oily dishes effectively?'],
    tags: ['soap', 'everyday', 'carbon', 'hygiene'],
  },
  {
    id: 'chem_cooking',
    studio: 'chemistry',
    title: 'Chemistry Behind Cooking',
    subtitle: 'Maillard browning, caramelization, leavening & acids',
    simpleExplanation: 'Baking a cake or toasting bread triggers real chemical reactions: heat browns sugars and proteins for rich flavor, while baking soda releases carbon dioxide bubbles that make dough fluffy.',
    advancedExplanation: 'Above ~140 °C, reducing sugars react with amino acids in the Maillard reaction forming hundreds of aroma compounds. Meanwhile, thermal decomposition or acid-base reactions of NaHCO₃ release CO₂ gas trapped in gluten/starch matrices.',
    keyPrinciples: ['Endothermic Reactions', 'Gas Evolution (CO₂)', 'Maillard Reaction', 'Protein Denaturation'],
    realWorldLinks: [
      { subject: 'Biology', connection: 'Heating breaks down tough plant cell walls and denatures proteins for easier digestion.' },
      { subject: 'Physics', connection: 'Conduction, convection, and radiation transfer heat differently in ovens vs pans.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 7 & 10', chapter: 'Acids, Bases & Salts / Chemical Reactions' },
      { board: 'ICSE', classRange: 'Classes 8–10', chapter: 'Chemical Changes & Reactions' },
    ],
    applications: ['Baking & fermentation', 'Food preservation (pickling/pH)', 'Safe pressure cooking'],
    relatedQuestions: ['Why does a pinch of lemon or curd activate baking soda faster in batter?'],
    tags: ['cooking', 'reactions', 'kitchen', 'acids'],
  },
  {
    id: 'chem_metals',
    studio: 'chemistry',
    title: 'How Metals & Alloys Are Made',
    subtitle: 'Ores, reactivity series, smelting & rust prevention',
    simpleExplanation: 'Most metals are locked inside rocks called ores. Depending on how reactive a metal is, factories separate it with heat, carbon, or electricity — and mix metals together to make stronger alloys like steel and bronze.',
    advancedExplanation: 'Extraction follows the reactivity series: less reactive metals (Fe, Zn, Cu) undergo reduction with carbon/CO in furnaces, whereas highly reactive metals (Al, Na) require electrolysis of molten salts. Alloying introduces atomic lattice mismatch to prevent dislocation slip.',
    keyPrinciples: ['Reactivity Series', 'Oxidation & Reduction', 'Electrolysis', 'Alloys & Corrosion'],
    realWorldLinks: [
      { subject: 'History', connection: 'The Bronze and Iron Ages transformed tools, farming, and civilizations.' },
      { subject: 'Geography', connection: 'Mineral ore belts determine industrial regions worldwide.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 10 & 12', chapter: 'Metals & Non-Metals / Metallurgy' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 10', chapter: 'Principles of Metallurgy' },
    ],
    applications: ['Stainless steel bridges', 'Aluminium aircraft frames', 'Copper electrical wiring'],
    relatedQuestions: ['Why does stainless steel resist rusting far better than plain iron?'],
    tags: ['metals', 'alloys', 'materials', 'industry'],
  },

  // BIOLOGY
  {
    id: 'bio_plants',
    studio: 'biology',
    title: 'How Plants Turn Sunlight Into Food',
    subtitle: 'Chloroplasts, stomata, xylem transport & oxygen release',
    simpleExplanation: 'Leaves act like solar kitchens. Using chlorophyll, sunlight, carbon dioxide through tiny pores called stomata, and water pulled up by roots, plants build glucose sugar and release oxygen.',
    advancedExplanation: 'In thylakoid membranes, light-dependent reactions split H₂O to release O₂ and generate ATP/NADPH. In the stroma, the Calvin cycle fixes CO₂ into sugars (6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂). Cohesion-tension pulls water up xylem vessels.',
    keyPrinciples: ['Photosynthesis', 'Stomatal Gas Exchange', 'Xylem & Phloem', 'Chloroplasts'],
    realWorldLinks: [
      { subject: 'Chemistry', connection: 'Solar energy converts low-energy CO₂/H₂O into chemical bond energy in glucose.' },
      { subject: 'Geography', connection: 'Forests regulate regional rainfall, carbon cycles, and soil stability.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 7, 10 & 11', chapter: 'Life Processes / Photosynthesis' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 10', chapter: 'Nutrition' },
    ],
    applications: ['Sustainable agriculture', 'Urban tree cooling', 'Carbon sequestration'],
    relatedQuestions: ['Why do most leaves look green instead of absorbing green light?'],
    model3DId: 'plant_cell',
    tags: ['plants', 'cell', 'photosynthesis', 'nature'],
  },
  {
    id: 'bio_ecosystems',
    studio: 'biology',
    title: 'Web of Life & Ecosystems',
    subtitle: 'Food webs, energy transfer & keystone species balance',
    simpleExplanation: 'Every organism depends on others for food, shelter, or pollination. Plants capture energy, herbivores eat plants, predators balance numbers, and decomposers recycle nutrients back into soil.',
    advancedExplanation: 'Only ~10% of energy typically transfers between trophic levels (Lindeman’s 10% rule) because organisms expend energy on respiration and heat. Loss of a keystone species can trigger cascading population shifts across the food web.',
    keyPrinciples: ['Producers & Consumers', '10% Energy Rule', 'Decomposers', 'Biodiversity'],
    realWorldLinks: [
      { subject: 'Mathematics', connection: 'Exponential & logistic curves model predator-prey population cycles.' },
      { subject: 'Geography', connection: 'Climate biomes shape deserts, mangroves, rainforests, and grasslands.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 10 & 12', chapter: 'Our Environment / Ecosystem' },
      { board: 'ICSE / IB', classRange: 'Grades 8–12', chapter: 'Ecology & Conservation' },
    ],
    applications: ['Wetland conservation', 'Pollinator protection', 'Sustainable fisheries'],
    relatedQuestions: ['Why are there far fewer top predators than plants in any forest?'],
    tags: ['ecosystem', 'animals', 'environment', 'energy'],
  },
  {
    id: 'bio_microbes',
    studio: 'biology',
    title: 'Hidden World of Microorganisms',
    subtitle: 'Beneficial bacteria, yeast, fungi & immune defense',
    simpleExplanation: 'Microbes are living things too small to see without a microscope. While a few cause illness, billions help us make curd and bread, fix nitrogen for crops, digest food, and recycle dead leaves.',
    advancedExplanation: 'Prokaryotic bacteria lack membrane-bound nuclei and multiply rapidly via binary fission; fungi like yeast perform anaerobic fermentation (glucose → ethanol + CO₂). Gut microbiota synthesize vitamin K and train adaptive immunity.',
    keyPrinciples: ['Fermentation', 'Nitrogen Fixation', 'Symbiosis', 'Antiseptics & Hygiene'],
    realWorldLinks: [
      { subject: 'Chemistry', connection: 'Enzymes catalyze fermentation and biological decomposition safely at room temperature.' },
      { subject: 'History', connection: 'Discovery of penicillin and vaccines revolutionized modern medicine.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 8 & 12', chapter: 'Microorganisms / Microbes in Human Welfare' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 8', chapter: 'Story of Microorganisms' },
    ],
    applications: ['Vaccines & antibiotics', 'Composting organic waste', 'Probiotic foods'],
    relatedQuestions: ['How do Rhizobium bacteria in root nodules help farmers reduce synthetic fertilizer?'],
    tags: ['microbes', 'biology', 'health', 'food'],
  },
  {
    id: 'bio_human_body',
    studio: 'biology',
    title: 'The Human Pump & Breathing Engine',
    subtitle: 'Four-chambered heart, alveoli gas exchange & homeostasis',
    simpleExplanation: 'Your heart beats roughly 100,000 times a day, pushing oxygen-poor blood to your lungs to pick up fresh air and sending oxygen-rich blood to every muscle and brain cell.',
    advancedExplanation: 'Double circulation keeps oxygenated and deoxygenated blood separate via four chambers and valves. Alveolar capillaries exploit massive surface area and Fick’s diffusion law to exchange O₂ and CO₂ efficiently.',
    keyPrinciples: ['Double Circulation', 'Diffusion', 'Hemoglobin Transport', 'Homeostasis'],
    realWorldLinks: [
      { subject: 'Physics', connection: 'Blood pressure obeys hydrostatic fluid pressure and tube resistance laws.' },
      { subject: 'Chemistry', connection: 'Hemoglobin iron complexes bind O₂ reversibly depending on partial pressure.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 10 & 11', chapter: 'Life Processes / Body Fluids & Circulation' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 10', chapter: 'Transportation & Respiration' },
    ],
    applications: ['Cardiovascular fitness', 'Pulse oximeters', 'First-aid awareness'],
    relatedQuestions: ['Why does the left ventricle have a thicker muscular wall than the right ventricle?'],
    tags: ['heart', 'lungs', 'health', 'human-body'],
  },

  // MATHEMATICS
  {
    id: 'math_architecture',
    studio: 'math',
    title: 'Mathematics in Architecture & Bridges',
    subtitle: 'Triangles, arches, domes & load-bearing geometry',
    simpleExplanation: 'Look at any steel bridge or ancient temple — triangles prevent bending, arches push heavy weight sideways into strong pillars, and symmetry keeps buildings balanced against wind and gravity.',
    advancedExplanation: 'Triangular trusses convert bending moments into pure axial tension/compression. Catenary and parabolic arches align thrust lines cleanly within stone/concrete thickness, maximizing strength-to-material ratio.',
    keyPrinciples: ['Triangle Rigidity', 'Parabolic & Catenary Curves', 'Symmetry', 'Scale Ratios'],
    realWorldLinks: [
      { subject: 'Physics', connection: 'Static equilibrium requires ΣF = 0 and Στ = 0 across every beam.' },
      { subject: 'History', connection: 'Stepwells, Roman aqueducts, and temple towers used geometry centuries before steel.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 8–10', chapter: 'Triangles / Quadratic Curves / Surface Areas' },
      { board: 'IB / Cambridge', classRange: 'Grades 8–11', chapter: 'Geometry & Trigonometry' },
    ],
    applications: ['Suspension bridges', 'Earthquake-resistant trusses', 'Geodesic domes'],
    relatedQuestions: ['Why are bridges built with triangles instead of plain rectangles?'],
    model3DId: 'geometric_solid',
    tags: ['architecture', 'geometry', 'bridges', 'design'],
  },
  {
    id: 'math_nature_patterns',
    studio: 'math',
    title: 'Patterns, Symmetry & Spirals in Nature',
    subtitle: 'Honeycomb hexagons, Fibonacci spirals & fractals',
    simpleExplanation: 'Bees build hexagonal cells because hexagons pack together with zero wasted gaps using the least wax. Sunflowers, pinecones, and shells spiral outward following simple additive number rules.',
    advancedExplanation: 'Hexagonal tiling minimizes perimeter for a fixed area (honeycomb conjecture). Phyllotaxis spirals approximate the golden angle (~137.5°) so leaves catch sunlight without shading lower neighbors; fern fronds display self-similar fractal geometry.',
    keyPrinciples: ['Tessellations', 'Fibonacci Sequence', 'Golden Angle', 'Fractals'],
    realWorldLinks: [
      { subject: 'Biology', connection: 'Optimal leaf spacing maximizes photosynthesis while reducing material cost.' },
      { subject: 'Technology', connection: 'Honeycomb cores make aerospace panels light yet incredibly strong.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 7–11', chapter: 'Symmetry / Sequences & Series' },
      { board: 'State Boards', classRange: 'Classes 7–10', chapter: 'Patterns & Geometry' },
    ],
    applications: ['Aerospace lightweight panels', 'Computer graphics terrain', 'Antenna design'],
    relatedQuestions: ['Why do bees choose hexagons instead of circles or squares?'],
    tags: ['patterns', 'nature', 'fibonacci', 'geometry'],
  },
  {
    id: 'math_probability',
    studio: 'math',
    title: 'Probability in Everyday Decisions',
    subtitle: 'Weather forecasts, sports analytics & risk estimation',
    simpleExplanation: 'When a weather app says “60% chance of rain,” it means in 100 days with similar conditions, rain occurred on about 60 of them. Probability helps people plan fairly under uncertainty.',
    advancedExplanation: 'Conditional probability P(A|B) = P(A∩B)/P(B) drives spam filters, medical test interpretation (Bayes’ theorem), and insurance risk modeling. Large sample sizes push empirical frequency toward theoretical probability (Law of Large Numbers).',
    keyPrinciples: ['Sample Space', 'Conditional Probability', 'Law of Large Numbers', 'Expected Value'],
    realWorldLinks: [
      { subject: 'Technology', connection: 'Machine learning models output calibrated probability scores.' },
      { subject: 'Geography', connection: 'Cyclone cone maps plot probability paths using ensemble simulations.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 9–12', chapter: 'Probability & Statistics' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 10', chapter: 'Probability' },
    ],
    applications: ['Disaster preparedness', 'Medical screening accuracy', 'Quality testing'],
    relatedQuestions: ['Why can flipping a fair coin 5 times still give 4 heads?'],
    tags: ['probability', 'data', 'stats', 'everyday'],
  },
  {
    id: 'math_gears',
    studio: 'math',
    title: 'Gear Ratios, Circles & Bicycles',
    subtitle: 'Circumference, torque, speed multipliers & mechanical advantage',
    simpleExplanation: 'When a big front gear on a bicycle turns a small rear gear, the back wheel spins several times faster for each pedal stroke. On steep hills, you switch to a bigger rear gear for easier climbing.',
    advancedExplanation: 'For meshed gears of tooth counts N₁ and N₂, angular speed ratio is ω₂/ω₁ = N₁/N₂ while ideal torque scales inversely (τ₂/τ₁ = N₂/N₁). Circular circumference (2πr) converts rotational motion into forward distance per revolution.',
    keyPrinciples: ['Ratios & Proportion', 'Circumference (2πr)', 'Mechanical Advantage', 'Torque vs Speed'],
    realWorldLinks: [
      { subject: 'Physics', connection: 'Energy is conserved: higher speed comes at the cost of lower force (excluding friction).' },
      { subject: 'Technology', connection: 'Watches, wind turbines, and EV drivetrains rely on precision gear trains.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 7–10', chapter: 'Comparing Quantities / Circles' },
      { board: 'ICSE / IB', classRange: 'Grades 7–10', chapter: 'Ratios & Mechanics' },
    ],
    applications: ['Bicycles & gearboxes', 'Mechanical clocks', 'Wind turbine generators'],
    relatedQuestions: ['If a front gear has 42 teeth and rear gear has 14 teeth, how many times does the wheel turn per pedal turn?'],
    model3DId: 'gear_train',
    tags: ['gears', 'ratio', 'machines', 'bicycle'],
  },

  // GEOGRAPHY
  {
    id: 'geo_earth_layers',
    studio: 'geography',
    title: 'Inside Earth: Crust, Mantle & Core',
    subtitle: 'Tectonic plates, convection currents & magnetic shield',
    simpleExplanation: 'Earth is layered like a giant peach: a thin rocky crust where we live, a thick hot mantle that flows very slowly, a liquid iron outer core, and a solid iron-nickel inner core.',
    advancedExplanation: 'Seismic P-waves and S-waves reveal density discontinuities (S-waves cannot cross the liquid outer core). Mantle convection moves lithospheric plates, forming mountains, trenches, and earthquakes, while outer-core geodynamo generates Earth’s magnetosphere.',
    keyPrinciples: ['Seismic Waves', 'Plate Tectonics', 'Convection Currents', 'Geodynamo'],
    realWorldLinks: [
      { subject: 'Physics', connection: 'Earth’s magnetic field deflects charged solar wind particles (creating auroras).' },
      { subject: 'Chemistry', connection: 'High pressure keeps the inner core solid even above 5,000 °C.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 7, 9 & 11', chapter: 'Inside Our Earth / Interior of the Earth' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 9', chapter: 'Internal Movements of the Earth' },
    ],
    applications: ['Earthquake monitoring', 'Geothermal energy', 'Volcanic hazard planning'],
    relatedQuestions: ['How do scientists know Earth’s outer core is liquid without ever drilling there?'],
    model3DId: 'earth_layers',
    tags: ['earth', 'geology', 'core', 'plates'],
  },
  {
    id: 'geo_weather',
    studio: 'geography',
    title: 'Monsoons, Clouds & Weather Systems',
    subtitle: 'Pressure belts, unequal heating & the water cycle',
    simpleExplanation: 'Sunlight heats land faster than oceans. Warm air rises over land leaving low pressure, so moist sea air rushes in to form monsoon clouds and rain that sustain crops and rivers.',
    advancedExplanation: 'Differential specific heat drives seasonal thermal lows. The Coriolis force deflects moving winds right in the Northern Hemisphere and left in the Southern Hemisphere; adiabatic cooling as moist air rises causes condensation and latent heat release.',
    keyPrinciples: ['Low vs High Pressure', 'Coriolis Effect', 'Evaporation & Condensation', 'Jet Streams'],
    realWorldLinks: [
      { subject: 'Physics', connection: 'Convection currents transfer thermal energy vertically across the troposphere.' },
      { subject: 'Chemistry', connection: 'Latent heat released during water condensation fuels tropical cyclones.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 9 & 11', chapter: 'Climate / Atmospheric Circulation' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 10', chapter: 'Climate of India' },
    ],
    applications: ['Agricultural planning', 'Cyclone early warnings', 'Solar & wind site selection'],
    relatedQuestions: ['Why does sea breeze blow toward land during the day and reverse at night?'],
    tags: ['weather', 'monsoon', 'climate', 'rain'],
  },
  {
    id: 'geo_mountains_oceans',
    studio: 'geography',
    title: 'How Mountains & Oceans Shape Life',
    subtitle: 'Fold mountains, ocean currents & biodiversity corridors',
    simpleExplanation: 'Giant rock plates colliding over millions of years push land upward into ranges like the Himalayas. Meanwhile, warm and cold ocean currents act like rivers carrying heat around the planet.',
    advancedExplanation: 'Convergent continental collisions cause crustal thickening and orogeny. Thermohaline circulation (driven by temperature and salinity density differences) distributes global thermal energy and oxygenates deep marine habitats.',
    keyPrinciples: ['Orogeny', 'Thermohaline Circulation', 'Rain-Shadow Effect', 'Watersheds'],
    realWorldLinks: [
      { subject: 'History', connection: 'Mountain passes and river valleys guided ancient trade routes and settlements.' },
      { subject: 'Biology', connection: 'Coral reefs and coastal estuaries shelter immense marine biodiversity.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 9 & 11', chapter: 'Physical Features of India / Movements of Ocean Water' },
      { board: 'ICSE', classRange: 'Grades 8–10', chapter: 'Landforms & Hydrosphere' },
    ],
    applications: ['Glacier water monitoring', 'Coastal erosion protection', 'Maritime navigation'],
    relatedQuestions: ['Why is one side of a tall mountain range lush green while the opposite side is dry?'],
    tags: ['mountains', 'oceans', 'earth', 'climate'],
  },
  {
    id: 'geo_resources',
    studio: 'geography',
    title: 'Natural Resources & Sustainability',
    subtitle: 'Renewable vs non-renewable balance & circular economy',
    simpleExplanation: 'Sunlight, wind, and replanted forests renew naturally, while coal, oil, and mined metals take millions of years to form. Reusing, recycling, and saving energy help protect future generations.',
    advancedExplanation: 'Lifecycle assessment tracks embodied carbon, water footprint, and material recovery rates. Circular design replaces linear extract–use–dispose models with repairable products and renewable grid integration.',
    keyPrinciples: ['Carbon Footprint', 'Renewable Energy', 'Water Conservation', 'Circular Economy'],
    realWorldLinks: [
      { subject: 'Chemistry', connection: 'Recycling aluminium uses ~95% less energy than extracting fresh metal from bauxite.' },
      { subject: 'Technology', connection: 'Smart grids balance variable solar and wind generation with battery storage.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 8 & 10', chapter: 'Resources and Development' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 10', chapter: 'Sustainable Development' },
    ],
    applications: ['Rainwater harvesting', 'Zero-waste campuses', 'Solar microgrids'],
    relatedQuestions: ['Why is recycling aluminium so much more energy-efficient than mining new ore?'],
    tags: ['sustainability', 'resources', 'green', 'earth'],
  },

  // HISTORY
  {
    id: 'hist_civilizations',
    studio: 'history',
    title: 'Ancient River Civilizations & Urban Planning',
    subtitle: 'Indus Valley drainage, Mesopotamian writing & Egyptian surveying',
    simpleExplanation: 'Thousands of years ago, cities along the Indus, Nile, Tigris–Euphrates, and Yellow Rivers invented brick drainage systems, standard weights, calendars, and early writing to run farming and trade.',
    advancedExplanation: 'Surplus irrigated agriculture enabled specialization of labor, trade standardization (e.g., uniform baked bricks and chert weights in Harappan cities), hydraulic engineering, and record keeping (cuneiform, hieroglyphs).',
    keyPrinciples: ['Urban Hydraulics', 'Standardized Weights', 'Trade Networks', 'Record Keeping'],
    realWorldLinks: [
      { subject: 'Mathematics', connection: 'Flood-resurveying in Egypt and brick ratios in Harappa advanced applied geometry.' },
      { subject: 'Geography', connection: 'Fertile alluvial plains supported high populations and seasonal farming.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 6 & 12', chapter: 'Beginnings of Indian Civilisation / Bricks, Beads and Bones' },
      { board: 'ICSE / State Boards', classRange: 'Classes 6–9', chapter: 'Ancient World Civilizations' },
    ],
    applications: ['Modern urban sanitation lessons', 'Archaeological preservation', 'Cultural heritage'],
    relatedQuestions: ['Why did almost every major ancient civilization begin beside a large river?'],
    tags: ['history', 'indus', 'civilizations', 'ancient'],
  },
  {
    id: 'hist_monuments',
    studio: 'history',
    title: 'Engineering Secrets of Historic Monuments',
    subtitle: 'Stepwells, arches, acoustic halls & lime mortar durability',
    simpleExplanation: 'Builders centuries ago crafted towering temples, stone domes, and cool underground stepwells using smart geometry, pulleys, natural airflow, and self-healing lime mortars without modern cranes.',
    advancedExplanation: 'Corbelled vs true voussoir arches distribute compressive stresses safely into thick abutments. Traditional lime-pozzolana mortars carbonize slowly and tolerate thermal expansion better than rigid modern mixes.',
    keyPrinciples: ['Compression Engineering', 'Passive Cooling', 'Materials Science', 'Acoustics'],
    realWorldLinks: [
      { subject: 'Physics', connection: 'Curved stone galleries create whispering acoustics via multiple sound reflections.' },
      { subject: 'Geography', connection: 'Stepwells harvested monsoon water in arid climates.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 7 & 10', chapter: 'History of Architecture / Cultural Heritage' },
      { board: 'State Boards', classRange: 'Classes 7–10', chapter: 'Medieval & Modern Heritage' },
    ],
    applications: ['Passive green building cooling', 'Heritage conservation', 'Acoustic architecture'],
    relatedQuestions: ['How did ancient stepwells stay cool even during hot summer afternoons?'],
    model3DId: 'geometric_solid',
    tags: ['monuments', 'heritage', 'engineering', 'architecture'],
  },
  {
    id: 'hist_inventions',
    studio: 'history',
    title: 'Inventions That Changed Human Knowledge',
    subtitle: 'Paper, printing press, compass, telescope & electricity',
    simpleExplanation: 'Before printing, every book had to be copied by hand. Innovations like paper, movable type, the magnetic compass, and the telescope spread ideas rapidly and launched global science.',
    advancedExplanation: 'Lower information replication costs accelerated peer review, literacy, and scientific revolutions. Precision optics opened both microscopic biology and heliocentric astronomy; steam and electromagnetism powered industrialization.',
    keyPrinciples: ['Information Scaling', 'Precision Optics', 'Scientific Method', 'Industrialization'],
    realWorldLinks: [
      { subject: 'Technology', connection: 'Today’s internet and AI continue the same arc of faster knowledge sharing.' },
      { subject: 'Physics', connection: 'Refracting lenses made both Galileo’s telescope and early microscopes possible.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 9 & 10', chapter: 'Print Culture & the Modern World' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 9 & 10', chapter: 'Industrialisation & Print Culture' },
    ],
    applications: ['Media literacy', 'Open educational resources', 'History of science'],
    relatedQuestions: ['Why did the printing press speed up scientific discoveries across Europe and Asia?'],
    tags: ['inventions', 'books', 'science-history', 'timeline'],
  },
  {
    id: 'hist_timekeeping',
    studio: 'history',
    title: 'History of Calendars & Timekeeping',
    subtitle: 'Sundials, water clocks, observatories & atomic clocks',
    simpleExplanation: 'People tracked time first using moving shadows and stars, then dripping water and swinging pendulums, and today with vibrating cesium atoms accurate to a fraction of a second over millions of years.',
    advancedExplanation: 'Early astronomy synchronized lunar months and solar years (Jantar Mantar masonry sundials measured declination and local solar time). Huygens used pendulum isochronism; modern UTC derives from atomic hyperfine transitions.',
    keyPrinciples: ['Earth Rotation & Orbit', 'Pendulum Period', 'Time Zones', 'Atomic Precision'],
    realWorldLinks: [
      { subject: 'Physics', connection: 'Simple pendulum period T = 2π√(L/g) linked length to regular time intervals.' },
      { subject: 'Geography', connection: '15° of longitude corresponds to 1 hour of Earth’s rotation.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 7 & 11', chapter: 'Motion and Time / Oscillations' },
      { board: 'ICSE / State Boards', classRange: 'Classes 7–9', chapter: 'Measurement & Time' },
    ],
    applications: ['Global aviation scheduling', 'GPS synchronization', 'Internet timestamps'],
    relatedQuestions: ['Why does every 15 degrees of longitude equal one hour of solar time?'],
    model3DId: 'solar_system',
    tags: ['clocks', 'astronomy', 'history', 'time'],
  },

  // TECHNOLOGY
  {
    id: 'tech_ai',
    studio: 'technology',
    title: 'How Artificial Intelligence Learns Patterns',
    subtitle: 'Data, neural networks, probabilities & responsible AI',
    simpleExplanation: 'Instead of hand-coding every rule, AI systems look at huge sets of examples, spot statistical patterns, and adjust millions of tiny numerical weights to make predictions — which humans must still verify.',
    advancedExplanation: 'Deep neural networks compute layered matrix multiplications and non-linear activations, minimizing loss via backpropagation and gradient descent. Because outputs reflect training distributions, bias checks and fact verification remain essential.',
    keyPrinciples: ['Training Data', 'Weights & Loss', 'Probability Prediction', 'AI Ethics & Safety'],
    realWorldLinks: [
      { subject: 'Mathematics', connection: 'Linear algebra (vectors/matrices), calculus (gradients), and probability power AI.' },
      { subject: 'Biology', connection: 'Artificial neurons are loosely inspired by biological synaptic weighting.' },
    ],
    syllabusLinks: [
      { board: 'CBSE', classRange: 'Classes 8–12', chapter: 'Artificial Intelligence / Data Science' },
      { board: 'IB / Cambridge', classRange: 'Grades 9–12', chapter: 'Computer Science & Ethics' },
    ],
    applications: ['Medical image triage', 'Language translation', 'Scientific protein folding'],
    relatedQuestions: ['Why can an AI sound confident while still getting a fact wrong?'],
    tags: ['ai', 'data', 'computing', 'ethics'],
  },
  {
    id: 'tech_cpu',
    studio: 'technology',
    title: 'Inside a Computer Chip (CPU)',
    subtitle: 'Billions of transistor switches, binary logic & RAM',
    simpleExplanation: 'Every photo, song, and game is stored as strings of 1s and 0s. Inside a processor chip, billions of microscopic switches flip on and off millions of times per second to add numbers and run code.',
    advancedExplanation: 'MOSFET transistors form logic gates (NAND, NOR, XOR), registers, and ALUs executing the Fetch–Decode–Execute cycle. Cache hierarchies (L1/L2/L3) bridge the speed gap between fast CPU cores and larger volatile DRAM.',
    keyPrinciples: ['Binary Representation', 'Boolean Logic Gates', 'Transistors', 'Memory Hierarchy'],
    realWorldLinks: [
      { subject: 'Physics', connection: 'Silicon semiconductors switch conductivity using controlled electric fields.' },
      { subject: 'Mathematics', connection: 'Boolean algebra simplifies logic circuits for speed and lower power.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 11 & 12', chapter: 'Computer Systems / Semiconductor Electronics' },
      { board: 'ICSE / State Boards', classRange: 'Classes 9–12', chapter: 'Logic Gates & Architecture' },
    ],
    applications: ['Smartphones & laptops', 'Spacecraft flight computers', 'Smart medical devices'],
    relatedQuestions: ['Why do computers use binary (0 and 1) instead of decimal digits (0–9)?'],
    tags: ['cpu', 'binary', 'electronics', 'chips'],
  },
  {
    id: 'tech_renewable',
    studio: 'technology',
    title: 'How Solar Panels & Wind Turbines Work',
    subtitle: 'Photovoltaic effect, clean generators & battery storage',
    simpleExplanation: 'Solar panels knock electrons loose when sunlight hits silicon layers, making electricity quietly with no moving parts. Wind turbines let moving air spin blades connected to magnetic generators.',
    advancedExplanation: 'Solar PV relies on the p-n junction photovoltaic effect (converting photon energy > bandgap ~1.1 eV into DC current). Wind kinetic power scales as P = ½ ρ A v³ (capped by Betz limit 59.3%).',
    keyPrinciples: ['Photovoltaic Effect', 'Electromagnetic Induction', 'Energy Conversion', 'Grid Storage'],
    realWorldLinks: [
      { subject: 'Physics', connection: 'Doubling wind speed increases available wind power by eight times (v³).' },
      { subject: 'Geography', connection: 'Sunny plateaus and coastal corridors make ideal renewable parks.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 10 & 12', chapter: 'Sources of Energy / Semiconductors' },
      { board: 'AP SSC / TS SSC', classRange: 'Class 10', chapter: 'Energy & Sustainability' },
    ],
    applications: ['Rooftop solar schools', 'Offshore wind farms', 'Electric transit grids'],
    relatedQuestions: ['Why do solar rooftops still need inverters before powering home appliances?'],
    model3DId: 'gear_train',
    tags: ['solar', 'wind', 'clean-energy', 'climate'],
  },
  {
    id: 'tech_internet',
    studio: 'technology',
    title: 'How the Internet Travels Under Oceans',
    subtitle: 'Fibre-optic light pulses, packets, routing & DNS',
    simpleExplanation: 'Messages break into tiny packets labeled with destination addresses and zoom as flashing laser pulses through hair-thin glass cables resting on the ocean floor, then reassemble on your screen in milliseconds.',
    advancedExplanation: 'Total internal reflection guides light inside high-index glass cores. TCP/IP handles packet routing and reassembly across redundant undersea cables, while DNS translates readable domain names into IP addresses.',
    keyPrinciples: ['Total Internal Reflection', 'Packet Switching', 'DNS & IP Addressing', 'Encryption'],
    realWorldLinks: [
      { subject: 'Physics', connection: 'Snell’s law and critical angle trap light cleanly inside optical fibres.' },
      { subject: 'Mathematics', connection: 'Prime numbers and modular arithmetic secure HTTPS encryption.' },
    ],
    syllabusLinks: [
      { board: 'CBSE / NCERT', classRange: 'Class 12', chapter: 'Computer Networks / Ray Optics' },
      { board: 'ICSE / IB', classRange: 'Grades 9–12', chapter: 'Optics & Networking' },
    ],
    applications: ['Global classrooms', 'Telemedicine', 'Cloud science collaboration'],
    relatedQuestions: ['How does light bend around curved glass cables without escaping?'],
    tags: ['internet', 'optics', 'cables', 'networking'],
  },
];

export const DISCOVERY_MISSIONS: DiscoveryMission[] = [
  {
    id: 'm_physics_home',
    title: 'Spot 5 Physics Principles Around You',
    studio: 'physics',
    difficulty: 'Starter',
    objective: 'Observe everyday objects in your home or school and link each to a textbook physics law.',
    concepts: ['Friction', 'Levers / Simple Machines', 'Reflection', 'Heat Transfer', 'Electricity'],
    instructions: [
      'Walk safely around your room or classroom with a notebook.',
      'List 5 ordinary items (e.g., scissors, mirror, fan, ceiling lamp, water bottle).',
      'Write which force, wave, or energy concept makes each item work.',
      'Check one item using the AI Object Explorer photo scanner or text query.',
    ],
    safetyNote: 'Observe only from a safe distance — do NOT open electrical sockets, appliances, or switchboards.',
    reflectionPrompt: 'Which everyday object surprised you with the most interesting physics principle?',
    rewardLabel: 'Physics Scout Badge',
  },
  {
    id: 'm_math_arch',
    title: 'Geometry Hunter: Patterns in Buildings',
    studio: 'math',
    difficulty: 'Starter',
    objective: 'Identify triangles, symmetry lines, arches, and repeating tile patterns in local architecture.',
    concepts: ['Rigid Triangles', 'Line & Rotational Symmetry', 'Tessellations', 'Scale Ratios'],
    instructions: [
      'Look at a window grill, gate, staircase, or bridge photo.',
      'Spot at least one triangle, one rectangle, and one repeating pattern.',
      'Note why builders might have picked that shape (strength, shade, or beauty).',
    ],
    safetyNote: 'Stay on safe walkways or observe from inside windows; never climb structures or enter construction zones.',
    reflectionPrompt: 'Where did you see triangles used to stop bending or wobbling?',
    rewardLabel: 'Geometry Architect Badge',
  },
  {
    id: 'm_bio_sunlight',
    title: 'Leaf Watch: How Plants Chase Sunlight',
    studio: 'biology',
    difficulty: 'Starter',
    objective: 'Track how indoor potted plants or outdoor trees orient their leaves toward light.',
    concepts: ['Phototropism', 'Photosynthesis', 'Leaf Venation', 'Stomata'],
    instructions: [
      'Safely observe a potted plant near a window or a garden bush for 3 days.',
      'Sketch which direction most leaves face morning vs afternoon.',
      'Compare thick sunny leaves with softer shaded leaves without plucking protected plants.',
    ],
    safetyNote: 'Wash hands after touching soil; do not taste unknown plants or disturb bees/insects.',
    reflectionPrompt: 'How does leaf arrangement prevent upper leaves from shading lower leaves?',
    rewardLabel: 'Botany Observer Badge',
  },
  {
    id: 'm_chem_kitchen',
    title: 'Safe Kitchen Science Journal',
    studio: 'chemistry',
    difficulty: 'Explorer',
    objective: 'Record reversible physical changes vs irreversible chemical changes noticed during daily cooking.',
    concepts: ['Physical vs Chemical Change', 'Solubility', 'Indicators', 'Emulsification'],
    instructions: [
      'Ask an adult before observing normal meal prep (e.g., dissolving salt, melting butter, baking bread, soap washing oil).',
      'Classify 4 observations as reversible physical change or chemical change.',
      'Explain how temperature changed speed or state in one example.',
    ],
    safetyNote: 'Never touch hot stoves, sharp knives, or mix household cleaning chemicals together.',
    reflectionPrompt: 'What clue helped you tell a chemical change apart from a physical change?',
    rewardLabel: 'Everyday Chemist Badge',
  },
  {
    id: 'm_geo_sky',
    title: 'Cloud & Shadow Weather Log',
    studio: 'geography',
    difficulty: 'Explorer',
    objective: 'Log wind direction, cloud shape, and shadow length to connect local weather with geography.',
    concepts: ['Convection', 'Evaporation', 'Solar Angle', 'Local Climate'],
    instructions: [
      'At the same spot (safe balcony/ground), note cloud cover (clear/fluffy/layered) twice daily for 2 days.',
      'Observe how a vertical stick’s shadow shifts length from morning to noon.',
      'Connect your note to Earth’s rotation and heat distribution.',
    ],
    safetyNote: 'Never look directly at the Sun while checking clouds or sky conditions.',
    reflectionPrompt: 'Why is a shadow shortest around midday?',
    rewardLabel: 'Earth Tracker Badge',
  },
  {
    id: 'm_tech_energy',
    title: 'Home Clean-Energy & Efficiency Audit',
    studio: 'technology',
    difficulty: 'Explorer',
    objective: 'Discover simple ways lights, fans, daylighting, and charging habits save electricity.',
    concepts: ['LED Efficiency', 'Standby Power', 'Renewable Energy', 'Heat Insulation'],
    instructions: [
      'Count how many rooms rely on LEDs vs older bulbs (with family permission).',
      'Check how natural daylight reduces daytime lighting use.',
      'List 3 realistic energy-saving ideas for your home or school.',
    ],
    safetyNote: 'Visual inspection only — never unplug high-power devices with wet hands or open panels.',
    reflectionPrompt: 'Which small habit would save the most electricity across an entire school?',
    rewardLabel: 'Clean Tech Champion Badge',
  },
  {
    id: 'm_hist_object',
    title: 'Trace the History of One Everyday Tool',
    studio: 'history',
    difficulty: 'Researcher',
    objective: 'Pick one item (pencil, book, compass, bicycle, clock) and sketch its evolution over 3 eras.',
    concepts: ['Technological Evolution', 'Materials Shift', 'Social Impact', 'Timelines'],
    instructions: [
      'Choose an ordinary object on your study desk.',
      'Use the AI Discovery Explorer to compare its ancient version, industrial version, and modern version.',
      'Write a 3-step timeline showing what changed and why.',
    ],
    safetyNote: 'Online/library research mission — safe for all learners.',
    reflectionPrompt: 'What scientific discovery unlocked the biggest leap in your chosen object?',
    rewardLabel: 'Chronicle Explorer Badge',
  },
];
