import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { E as Trophy, Ln as Compass, Mr as require_react, Q as Search, Qn as ChevronDown, Xt as Layers, Yn as ChevronUp, hr as BookmarkCheck, l as require_jsx_runtime, nr as Camera, nt as RotateCcw, p as X, pr as Bookmark, q as ShieldCheck, qn as CircleCheck, vn as FlaskConical, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { A as OctahedronGeometry, B as Scene, C as InstancedMesh, D as MeshPhysicalMaterial, E as MeshLambertMaterial, F as Points, G as Vector2, H as SphereGeometry, I as PointsMaterial, K as Vector3, L as Raycaster, M as PerspectiveCamera, O as MeshStandardMaterial, P as PointLight, R as RingGeometry, S as IcosahedronGeometry, T as MeshBasicMaterial, U as TorusGeometry, V as Shape, _ as ExtrudeGeometry, b as Group, c as BufferGeometry, d as CircleGeometry, g as DirectionalLight, h as CylinderGeometry, j as Path, k as Object3D, l as CapsuleGeometry, n as PMREMGenerator, o as BoxGeometry, p as Color, r as WebGLRenderer, s as BufferAttribute, t as OrbitControls, v as FogExp2, w as Mesh, x as HemisphereLight, z as SRGBColorSpace } from "./OrbitControls-5LFhgEQM.js";
import { a as SurfaceCard, i as SectionHeading, n as MetricTile, o as WorkspaceTabs, r as PageHeader, t as EmptyState } from "./DesignSystem-C4yQRzn9.js";
// src/data/discoveryCatalog.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var DISCOVERY_STUDIOS = [
	{
		id: "physics",
		title: "Physics Studio",
		shortTitle: "Physics",
		tagline: "Flight, orbits, electricity, sound waves, engines, magnets & light",
		gradientClass: "from-sky-500/20 via-indigo-500/15 to-cyan-500/10",
		badgeClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-400/30",
		dotColor: "#0ea5e9"
	},
	{
		id: "chemistry",
		title: "Chemistry Studio",
		shortTitle: "Chemistry",
		tagline: "Cooking chemistry, soap micelles, metallurgy, water & everyday reactions",
		gradientClass: "from-emerald-500/20 via-teal-500/15 to-cyan-500/10",
		badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/30",
		dotColor: "#10b981"
	},
	{
		id: "biology",
		title: "Biology Studio",
		shortTitle: "Biology",
		tagline: "Plant transport, ecosystems, microbes, adaptations & human body systems",
		gradientClass: "from-lime-500/20 via-emerald-500/15 to-green-500/10",
		badgeClass: "bg-lime-500/15 text-lime-700 dark:text-lime-300 border-lime-400/30",
		dotColor: "#84cc16"
	},
	{
		id: "math",
		title: "Mathematics Studio",
		shortTitle: "Mathematics",
		tagline: "Architecture geometry, nature spirals, symmetry, gears & probability",
		gradientClass: "from-violet-500/20 via-fuchsia-500/15 to-indigo-500/10",
		badgeClass: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-400/30",
		dotColor: "#8b5cf6"
	},
	{
		id: "geography",
		title: "Geography Studio",
		shortTitle: "Geography",
		tagline: "Mountains, oceans, monsoons, Earth layers, climate & resources",
		gradientClass: "from-amber-500/20 via-orange-500/15 to-sky-500/10",
		badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/30",
		dotColor: "#f59e0b"
	},
	{
		id: "history",
		title: "History Studio",
		shortTitle: "History",
		tagline: "Ancient civilizations, inventions, monuments, engineering & timelines",
		gradientClass: "from-rose-500/20 via-amber-500/15 to-orange-500/10",
		badgeClass: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-400/30",
		dotColor: "#f43f5e"
	},
	{
		id: "technology",
		title: "Technology Studio",
		shortTitle: "Technology",
		tagline: "Artificial intelligence, robotics, CPUs, internet & renewable energy",
		gradientClass: "from-indigo-500/20 via-purple-500/15 to-fuchsia-500/10",
		badgeClass: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-400/30",
		dotColor: "#6366f1"
	}
];
var DISCOVERY_ITEMS = [
	{
		id: "phy_airplane",
		studio: "physics",
		title: "How Airplanes Fly",
		subtitle: "Lift, angle of attack, Newton’s 3rd Law & pressure differences",
		simpleExplanation: "Airplane wings are angled slightly upward and curved on top. As air rushes past, the wing deflects air downward, pushing the wing upward (lift) while engines provide forward thrust.",
		advancedExplanation: "Lift arises from both momentum conservation (Newton’s 3rd Law: downward deflection of air generates an equal upward reaction force) and pressure gradients described by Bernoulli’s principle along curved streamlines (L = ½ ρ v² A C_L).",
		keyPrinciples: [
			"Lift & Drag",
			"Newton’s 3rd Law",
			"Bernoulli’s Principle",
			"Thrust vs Weight"
		],
		realWorldLinks: [
			{
				subject: "Mathematics",
				connection: "Wing aspect ratio and aerodynamic equations determine fuel efficiency."
			},
			{
				subject: "Biology",
				connection: "Bird wing cross-sections inspired early airfoil designs (biomimicry)."
			},
			{
				subject: "Technology",
				connection: "Jet turbines and fly-by-wire control computers stabilize flight."
			}
		],
		syllabusLinks: [
			{
				board: "CBSE / NCERT",
				classRange: "Class 9 & 11",
				chapter: "Force & Laws of Motion / Mechanical Properties of Fluids"
			},
			{
				board: "AP SSC / TS SSC",
				classRange: "Class 9",
				chapter: "Laws of Motion & Fluids"
			},
			{
				board: "ICSE / IB",
				classRange: "Grades 9–11",
				chapter: "Fluid Dynamics & Aerodynamics"
			}
		],
		applications: [
			"Commercial aviation",
			"Wind turbine blades",
			"Race car downforce spoilers"
		],
		relatedQuestions: ["Why must airplanes speed down a runway before lifting off?", "What happens if the angle of attack becomes too steep (stall)?"],
		model3DId: "gear_train",
		tags: [
			"aviation",
			"forces",
			"pressure",
			"fluids"
		]
	},
	{
		id: "phy_satellites",
		studio: "physics",
		title: "How Satellites Orbit Earth",
		subtitle: "Gravity + sideways speed creating continuous free fall",
		simpleExplanation: "A satellite is constantly falling toward Earth due to gravity, but it moves sideways so fast that Earth’s curved surface drops away beneath it at the same rate.",
		advancedExplanation: "Circular orbital velocity satisfies mv²/r = GMm/r², giving v = √(GM/r). In Low Earth Orbit (~400 km), orbital speed is roughly 7.66 km/s (~90 min period), while geostationary orbit (~35,786 km) matches Earth’s 24-hour rotation.",
		keyPrinciples: [
			"Universal Gravitation",
			"Centripetal Force",
			"Orbital Velocity",
			"Kepler’s Laws"
		],
		realWorldLinks: [
			{
				subject: "Geography",
				connection: "Weather and remote-sensing satellites map cyclones, forests, and oceans."
			},
			{
				subject: "Mathematics",
				connection: "Elliptical orbits obey conic section geometry."
			},
			{
				subject: "Technology",
				connection: "GPS combines atomic clocks and relativistic time corrections."
			}
		],
		syllabusLinks: [
			{
				board: "CBSE / NCERT",
				classRange: "Class 9 & 11",
				chapter: "Gravitation"
			},
			{
				board: "AP SSC / TS SSC",
				classRange: "Class 9",
				chapter: "Gravitation"
			},
			{
				board: "IB / Cambridge",
				classRange: "Grades 10–12",
				chapter: "Circular Motion & Fields"
			}
		],
		applications: [
			"Weather forecasting",
			"GPS navigation",
			"Satellite internet & broadcasting"
		],
		relatedQuestions: ["Why do astronauts float inside a space station even though gravity is ~90% as strong?"],
		model3DId: "solar_system",
		tags: [
			"space",
			"gravity",
			"orbit",
			"astronomy"
		]
	},
	{
		id: "phy_electricity",
		studio: "physics",
		title: "How Household Electricity Works",
		subtitle: "Parallel circuits, transformers, voltage & LED efficiency",
		simpleExplanation: "Generators spin magnets near copper coils to push electric energy through wires. Inside your home, devices connect in parallel so each appliance gets full voltage independently.",
		advancedExplanation: "Faraday’s law induces alternating current (AC). High-voltage transmission cuts I²R heat loss in grid lines. Step-down transformers deliver 230 V (India/EU) or 120 V (US) AC to domestic parallel loops protected by MCB breakers.",
		keyPrinciples: [
			"Electromagnetic Induction",
			"Parallel Circuits",
			"Ohm’s Law (V = IR)",
			"Power (P = VI)"
		],
		realWorldLinks: [{
			subject: "Chemistry",
			connection: "Lithium-ion batteries store energy electrochemically for portable devices."
		}, {
			subject: "Technology",
			connection: "LEDs emit light directly from semiconductors with far less waste heat than filament bulbs."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 10 & 12",
			chapter: "Electricity / Magnetic Effects of Current"
		}, {
			board: "AP SSC / TS SSC",
			classRange: "Class 10",
			chapter: "Electric Current & Electromagnetism"
		}],
		applications: [
			"Home wiring safety",
			"Solar inverters",
			"Electric vehicle chargers"
		],
		relatedQuestions: ["Why are home appliances wired in parallel instead of series?"],
		tags: [
			"electricity",
			"circuits",
			"energy",
			"home"
		]
	},
	{
		id: "phy_sound",
		studio: "physics",
		title: "How Sound Travels & Echoes",
		subtitle: "Longitudinal pressure waves, pitch, loudness & acoustics",
		simpleExplanation: "When something vibrates, it squeezes and stretches nearby air particles in a chain reaction that reaches your eardrum as sound. Without air or matter (like in space), sound cannot travel.",
		advancedExplanation: "Sound propagates as longitudinal mechanical waves where speed depends on medium stiffness and density (v ≈ 343 m/s in 20 °C air, ~1,480 m/s in water, >5,000 m/s in steel). Frequency determines pitch; amplitude determines intensity (dB).",
		keyPrinciples: [
			"Compression & Rarefaction",
			"Frequency & Pitch",
			"Speed of Sound",
			"Reflection / Echo"
		],
		realWorldLinks: [{
			subject: "Biology",
			connection: "The human cochlea translates vibrations into electrical nerve signals."
		}, {
			subject: "Mathematics",
			connection: "Musical octaves double sound frequencies (e.g., 220 Hz → 440 Hz)."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 8, 9 & 11",
			chapter: "Sound / Waves"
		}, {
			board: "AP SSC / TS SSC",
			classRange: "Class 8 & 9",
			chapter: "Sound"
		}],
		applications: [
			"Medical ultrasound",
			"SONAR ocean mapping",
			"Concert hall acoustics"
		],
		relatedQuestions: ["Why do we see lightning before hearing thunder?"],
		tags: [
			"waves",
			"music",
			"acoustics",
			"physics"
		]
	},
	{
		id: "chem_water",
		studio: "chemistry",
		title: "Why Water Is Extraordinary",
		subtitle: "Polar covalent bonds, hydrogen bonding & floating ice",
		simpleExplanation: "Each water molecule has one oxygen atom and two hydrogen atoms shaped like a bent V. Slightly positive and negative ends attract neighbors, making water dissolve salts, cool your body, and let ice float.",
		advancedExplanation: "Oxygen’s high electronegativity makes the O–H bond polar (104.5° bent geometry). Hydrogen bonding raises boiling point (100 °C), creates high specific heat capacity (4.18 J/g·°C), and forms an open hexagonal crystal in ice so ρ_ice < ρ_water.",
		keyPrinciples: [
			"Polarity",
			"Hydrogen Bonding",
			"Specific Heat Capacity",
			"Density Anomaly"
		],
		realWorldLinks: [{
			subject: "Biology",
			connection: "Floating ice insulates underwater life during harsh winters."
		}, {
			subject: "Geography",
			connection: "Oceans moderate coastal temperatures because water heats slowly."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 9 & 11",
			chapter: "Chemical Bonding / Hydrogen"
		}, {
			board: "ICSE / State Boards",
			classRange: "Classes 8–10",
			chapter: "Water & Solutions"
		}],
		applications: [
			"Water purification",
			"Biological cooling (sweating)",
			"Hydroelectric ecosystems"
		],
		relatedQuestions: ["Why does ice float in liquid water while most solids sink in their own liquids?"],
		model3DId: "water_molecule",
		tags: [
			"water",
			"molecules",
			"bonds",
			"nature"
		]
	},
	{
		id: "chem_soap",
		studio: "chemistry",
		title: "How Soap Removes Grease",
		subtitle: "Micelles bridging water-loving and oil-loving molecules",
		simpleExplanation: "Oil and water do not mix on their own. Soap molecules have a water-loving head and an oil-loving tail that wraps around grease droplets to lift them away safely with water.",
		advancedExplanation: "Amphiphilic soap anions (e.g., sodium stearate) self-assemble above the critical micelle concentration into spherical micelles: hydrophobic hydrocarbon tails dissolve inside non-polar grease while hydrophilic carboxylate heads face polar water.",
		keyPrinciples: [
			"Hydrophobic vs Hydrophilic",
			"Micelle Formation",
			"Emulsification",
			"Surface Tension"
		],
		realWorldLinks: [{
			subject: "Biology",
			connection: "Soap disrupts lipid membranes surrounding many bacteria and viruses."
		}, {
			subject: "Chemistry",
			connection: "Hard water Ca²⁺/Mg²⁺ ions react with soap to form insoluble scum."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 10",
			chapter: "Carbon and Its Compounds"
		}, {
			board: "AP SSC / TS SSC",
			classRange: "Class 10",
			chapter: "Carbon & Its Compounds"
		}],
		applications: [
			"Hygiene & sanitation",
			"Laundry detergents",
			"Biodegradable surfactants"
		],
		relatedQuestions: ["Why does plain water fail to clean oily dishes effectively?"],
		tags: [
			"soap",
			"everyday",
			"carbon",
			"hygiene"
		]
	},
	{
		id: "chem_cooking",
		studio: "chemistry",
		title: "Chemistry Behind Cooking",
		subtitle: "Maillard browning, caramelization, leavening & acids",
		simpleExplanation: "Baking a cake or toasting bread triggers real chemical reactions: heat browns sugars and proteins for rich flavor, while baking soda releases carbon dioxide bubbles that make dough fluffy.",
		advancedExplanation: "Above ~140 °C, reducing sugars react with amino acids in the Maillard reaction forming hundreds of aroma compounds. Meanwhile, thermal decomposition or acid-base reactions of NaHCO₃ release CO₂ gas trapped in gluten/starch matrices.",
		keyPrinciples: [
			"Endothermic Reactions",
			"Gas Evolution (CO₂)",
			"Maillard Reaction",
			"Protein Denaturation"
		],
		realWorldLinks: [{
			subject: "Biology",
			connection: "Heating breaks down tough plant cell walls and denatures proteins for easier digestion."
		}, {
			subject: "Physics",
			connection: "Conduction, convection, and radiation transfer heat differently in ovens vs pans."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 7 & 10",
			chapter: "Acids, Bases & Salts / Chemical Reactions"
		}, {
			board: "ICSE",
			classRange: "Classes 8–10",
			chapter: "Chemical Changes & Reactions"
		}],
		applications: [
			"Baking & fermentation",
			"Food preservation (pickling/pH)",
			"Safe pressure cooking"
		],
		relatedQuestions: ["Why does a pinch of lemon or curd activate baking soda faster in batter?"],
		tags: [
			"cooking",
			"reactions",
			"kitchen",
			"acids"
		]
	},
	{
		id: "chem_metals",
		studio: "chemistry",
		title: "How Metals & Alloys Are Made",
		subtitle: "Ores, reactivity series, smelting & rust prevention",
		simpleExplanation: "Most metals are locked inside rocks called ores. Depending on how reactive a metal is, factories separate it with heat, carbon, or electricity — and mix metals together to make stronger alloys like steel and bronze.",
		advancedExplanation: "Extraction follows the reactivity series: less reactive metals (Fe, Zn, Cu) undergo reduction with carbon/CO in furnaces, whereas highly reactive metals (Al, Na) require electrolysis of molten salts. Alloying introduces atomic lattice mismatch to prevent dislocation slip.",
		keyPrinciples: [
			"Reactivity Series",
			"Oxidation & Reduction",
			"Electrolysis",
			"Alloys & Corrosion"
		],
		realWorldLinks: [{
			subject: "History",
			connection: "The Bronze and Iron Ages transformed tools, farming, and civilizations."
		}, {
			subject: "Geography",
			connection: "Mineral ore belts determine industrial regions worldwide."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 10 & 12",
			chapter: "Metals & Non-Metals / Metallurgy"
		}, {
			board: "AP SSC / TS SSC",
			classRange: "Class 10",
			chapter: "Principles of Metallurgy"
		}],
		applications: [
			"Stainless steel bridges",
			"Aluminium aircraft frames",
			"Copper electrical wiring"
		],
		relatedQuestions: ["Why does stainless steel resist rusting far better than plain iron?"],
		tags: [
			"metals",
			"alloys",
			"materials",
			"industry"
		]
	},
	{
		id: "bio_plants",
		studio: "biology",
		title: "How Plants Turn Sunlight Into Food",
		subtitle: "Chloroplasts, stomata, xylem transport & oxygen release",
		simpleExplanation: "Leaves act like solar kitchens. Using chlorophyll, sunlight, carbon dioxide through tiny pores called stomata, and water pulled up by roots, plants build glucose sugar and release oxygen.",
		advancedExplanation: "In thylakoid membranes, light-dependent reactions split H₂O to release O₂ and generate ATP/NADPH. In the stroma, the Calvin cycle fixes CO₂ into sugars (6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂). Cohesion-tension pulls water up xylem vessels.",
		keyPrinciples: [
			"Photosynthesis",
			"Stomatal Gas Exchange",
			"Xylem & Phloem",
			"Chloroplasts"
		],
		realWorldLinks: [{
			subject: "Chemistry",
			connection: "Solar energy converts low-energy CO₂/H₂O into chemical bond energy in glucose."
		}, {
			subject: "Geography",
			connection: "Forests regulate regional rainfall, carbon cycles, and soil stability."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 7, 10 & 11",
			chapter: "Life Processes / Photosynthesis"
		}, {
			board: "AP SSC / TS SSC",
			classRange: "Class 10",
			chapter: "Nutrition"
		}],
		applications: [
			"Sustainable agriculture",
			"Urban tree cooling",
			"Carbon sequestration"
		],
		relatedQuestions: ["Why do most leaves look green instead of absorbing green light?"],
		model3DId: "plant_cell",
		tags: [
			"plants",
			"cell",
			"photosynthesis",
			"nature"
		]
	},
	{
		id: "bio_ecosystems",
		studio: "biology",
		title: "Web of Life & Ecosystems",
		subtitle: "Food webs, energy transfer & keystone species balance",
		simpleExplanation: "Every organism depends on others for food, shelter, or pollination. Plants capture energy, herbivores eat plants, predators balance numbers, and decomposers recycle nutrients back into soil.",
		advancedExplanation: "Only ~10% of energy typically transfers between trophic levels (Lindeman’s 10% rule) because organisms expend energy on respiration and heat. Loss of a keystone species can trigger cascading population shifts across the food web.",
		keyPrinciples: [
			"Producers & Consumers",
			"10% Energy Rule",
			"Decomposers",
			"Biodiversity"
		],
		realWorldLinks: [{
			subject: "Mathematics",
			connection: "Exponential & logistic curves model predator-prey population cycles."
		}, {
			subject: "Geography",
			connection: "Climate biomes shape deserts, mangroves, rainforests, and grasslands."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 10 & 12",
			chapter: "Our Environment / Ecosystem"
		}, {
			board: "ICSE / IB",
			classRange: "Grades 8–12",
			chapter: "Ecology & Conservation"
		}],
		applications: [
			"Wetland conservation",
			"Pollinator protection",
			"Sustainable fisheries"
		],
		relatedQuestions: ["Why are there far fewer top predators than plants in any forest?"],
		tags: [
			"ecosystem",
			"animals",
			"environment",
			"energy"
		]
	},
	{
		id: "bio_microbes",
		studio: "biology",
		title: "Hidden World of Microorganisms",
		subtitle: "Beneficial bacteria, yeast, fungi & immune defense",
		simpleExplanation: "Microbes are living things too small to see without a microscope. While a few cause illness, billions help us make curd and bread, fix nitrogen for crops, digest food, and recycle dead leaves.",
		advancedExplanation: "Prokaryotic bacteria lack membrane-bound nuclei and multiply rapidly via binary fission; fungi like yeast perform anaerobic fermentation (glucose → ethanol + CO₂). Gut microbiota synthesize vitamin K and train adaptive immunity.",
		keyPrinciples: [
			"Fermentation",
			"Nitrogen Fixation",
			"Symbiosis",
			"Antiseptics & Hygiene"
		],
		realWorldLinks: [{
			subject: "Chemistry",
			connection: "Enzymes catalyze fermentation and biological decomposition safely at room temperature."
		}, {
			subject: "History",
			connection: "Discovery of penicillin and vaccines revolutionized modern medicine."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 8 & 12",
			chapter: "Microorganisms / Microbes in Human Welfare"
		}, {
			board: "AP SSC / TS SSC",
			classRange: "Class 8",
			chapter: "Story of Microorganisms"
		}],
		applications: [
			"Vaccines & antibiotics",
			"Composting organic waste",
			"Probiotic foods"
		],
		relatedQuestions: ["How do Rhizobium bacteria in root nodules help farmers reduce synthetic fertilizer?"],
		tags: [
			"microbes",
			"biology",
			"health",
			"food"
		]
	},
	{
		id: "bio_human_body",
		studio: "biology",
		title: "The Human Pump & Breathing Engine",
		subtitle: "Four-chambered heart, alveoli gas exchange & homeostasis",
		simpleExplanation: "Your heart beats roughly 100,000 times a day, pushing oxygen-poor blood to your lungs to pick up fresh air and sending oxygen-rich blood to every muscle and brain cell.",
		advancedExplanation: "Double circulation keeps oxygenated and deoxygenated blood separate via four chambers and valves. Alveolar capillaries exploit massive surface area and Fick’s diffusion law to exchange O₂ and CO₂ efficiently.",
		keyPrinciples: [
			"Double Circulation",
			"Diffusion",
			"Hemoglobin Transport",
			"Homeostasis"
		],
		realWorldLinks: [{
			subject: "Physics",
			connection: "Blood pressure obeys hydrostatic fluid pressure and tube resistance laws."
		}, {
			subject: "Chemistry",
			connection: "Hemoglobin iron complexes bind O₂ reversibly depending on partial pressure."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 10 & 11",
			chapter: "Life Processes / Body Fluids & Circulation"
		}, {
			board: "AP SSC / TS SSC",
			classRange: "Class 10",
			chapter: "Transportation & Respiration"
		}],
		applications: [
			"Cardiovascular fitness",
			"Pulse oximeters",
			"First-aid awareness"
		],
		relatedQuestions: ["Why does the left ventricle have a thicker muscular wall than the right ventricle?"],
		tags: [
			"heart",
			"lungs",
			"health",
			"human-body"
		]
	},
	{
		id: "math_architecture",
		studio: "math",
		title: "Mathematics in Architecture & Bridges",
		subtitle: "Triangles, arches, domes & load-bearing geometry",
		simpleExplanation: "Look at any steel bridge or ancient temple — triangles prevent bending, arches push heavy weight sideways into strong pillars, and symmetry keeps buildings balanced against wind and gravity.",
		advancedExplanation: "Triangular trusses convert bending moments into pure axial tension/compression. Catenary and parabolic arches align thrust lines cleanly within stone/concrete thickness, maximizing strength-to-material ratio.",
		keyPrinciples: [
			"Triangle Rigidity",
			"Parabolic & Catenary Curves",
			"Symmetry",
			"Scale Ratios"
		],
		realWorldLinks: [{
			subject: "Physics",
			connection: "Static equilibrium requires ΣF = 0 and Στ = 0 across every beam."
		}, {
			subject: "History",
			connection: "Stepwells, Roman aqueducts, and temple towers used geometry centuries before steel."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 8–10",
			chapter: "Triangles / Quadratic Curves / Surface Areas"
		}, {
			board: "IB / Cambridge",
			classRange: "Grades 8–11",
			chapter: "Geometry & Trigonometry"
		}],
		applications: [
			"Suspension bridges",
			"Earthquake-resistant trusses",
			"Geodesic domes"
		],
		relatedQuestions: ["Why are bridges built with triangles instead of plain rectangles?"],
		model3DId: "geometric_solid",
		tags: [
			"architecture",
			"geometry",
			"bridges",
			"design"
		]
	},
	{
		id: "math_nature_patterns",
		studio: "math",
		title: "Patterns, Symmetry & Spirals in Nature",
		subtitle: "Honeycomb hexagons, Fibonacci spirals & fractals",
		simpleExplanation: "Bees build hexagonal cells because hexagons pack together with zero wasted gaps using the least wax. Sunflowers, pinecones, and shells spiral outward following simple additive number rules.",
		advancedExplanation: "Hexagonal tiling minimizes perimeter for a fixed area (honeycomb conjecture). Phyllotaxis spirals approximate the golden angle (~137.5°) so leaves catch sunlight without shading lower neighbors; fern fronds display self-similar fractal geometry.",
		keyPrinciples: [
			"Tessellations",
			"Fibonacci Sequence",
			"Golden Angle",
			"Fractals"
		],
		realWorldLinks: [{
			subject: "Biology",
			connection: "Optimal leaf spacing maximizes photosynthesis while reducing material cost."
		}, {
			subject: "Technology",
			connection: "Honeycomb cores make aerospace panels light yet incredibly strong."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 7–11",
			chapter: "Symmetry / Sequences & Series"
		}, {
			board: "State Boards",
			classRange: "Classes 7–10",
			chapter: "Patterns & Geometry"
		}],
		applications: [
			"Aerospace lightweight panels",
			"Computer graphics terrain",
			"Antenna design"
		],
		relatedQuestions: ["Why do bees choose hexagons instead of circles or squares?"],
		tags: [
			"patterns",
			"nature",
			"fibonacci",
			"geometry"
		]
	},
	{
		id: "math_probability",
		studio: "math",
		title: "Probability in Everyday Decisions",
		subtitle: "Weather forecasts, sports analytics & risk estimation",
		simpleExplanation: "When a weather app says “60% chance of rain,” it means in 100 days with similar conditions, rain occurred on about 60 of them. Probability helps people plan fairly under uncertainty.",
		advancedExplanation: "Conditional probability P(A|B) = P(A∩B)/P(B) drives spam filters, medical test interpretation (Bayes’ theorem), and insurance risk modeling. Large sample sizes push empirical frequency toward theoretical probability (Law of Large Numbers).",
		keyPrinciples: [
			"Sample Space",
			"Conditional Probability",
			"Law of Large Numbers",
			"Expected Value"
		],
		realWorldLinks: [{
			subject: "Technology",
			connection: "Machine learning models output calibrated probability scores."
		}, {
			subject: "Geography",
			connection: "Cyclone cone maps plot probability paths using ensemble simulations."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 9–12",
			chapter: "Probability & Statistics"
		}, {
			board: "AP SSC / TS SSC",
			classRange: "Class 10",
			chapter: "Probability"
		}],
		applications: [
			"Disaster preparedness",
			"Medical screening accuracy",
			"Quality testing"
		],
		relatedQuestions: ["Why can flipping a fair coin 5 times still give 4 heads?"],
		tags: [
			"probability",
			"data",
			"stats",
			"everyday"
		]
	},
	{
		id: "math_gears",
		studio: "math",
		title: "Gear Ratios, Circles & Bicycles",
		subtitle: "Circumference, torque, speed multipliers & mechanical advantage",
		simpleExplanation: "When a big front gear on a bicycle turns a small rear gear, the back wheel spins several times faster for each pedal stroke. On steep hills, you switch to a bigger rear gear for easier climbing.",
		advancedExplanation: "For meshed gears of tooth counts N₁ and N₂, angular speed ratio is ω₂/ω₁ = N₁/N₂ while ideal torque scales inversely (τ₂/τ₁ = N₂/N₁). Circular circumference (2πr) converts rotational motion into forward distance per revolution.",
		keyPrinciples: [
			"Ratios & Proportion",
			"Circumference (2πr)",
			"Mechanical Advantage",
			"Torque vs Speed"
		],
		realWorldLinks: [{
			subject: "Physics",
			connection: "Energy is conserved: higher speed comes at the cost of lower force (excluding friction)."
		}, {
			subject: "Technology",
			connection: "Watches, wind turbines, and EV drivetrains rely on precision gear trains."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 7–10",
			chapter: "Comparing Quantities / Circles"
		}, {
			board: "ICSE / IB",
			classRange: "Grades 7–10",
			chapter: "Ratios & Mechanics"
		}],
		applications: [
			"Bicycles & gearboxes",
			"Mechanical clocks",
			"Wind turbine generators"
		],
		relatedQuestions: ["If a front gear has 42 teeth and rear gear has 14 teeth, how many times does the wheel turn per pedal turn?"],
		model3DId: "gear_train",
		tags: [
			"gears",
			"ratio",
			"machines",
			"bicycle"
		]
	},
	{
		id: "geo_earth_layers",
		studio: "geography",
		title: "Inside Earth: Crust, Mantle & Core",
		subtitle: "Tectonic plates, convection currents & magnetic shield",
		simpleExplanation: "Earth is layered like a giant peach: a thin rocky crust where we live, a thick hot mantle that flows very slowly, a liquid iron outer core, and a solid iron-nickel inner core.",
		advancedExplanation: "Seismic P-waves and S-waves reveal density discontinuities (S-waves cannot cross the liquid outer core). Mantle convection moves lithospheric plates, forming mountains, trenches, and earthquakes, while outer-core geodynamo generates Earth’s magnetosphere.",
		keyPrinciples: [
			"Seismic Waves",
			"Plate Tectonics",
			"Convection Currents",
			"Geodynamo"
		],
		realWorldLinks: [{
			subject: "Physics",
			connection: "Earth’s magnetic field deflects charged solar wind particles (creating auroras)."
		}, {
			subject: "Chemistry",
			connection: "High pressure keeps the inner core solid even above 5,000 °C."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 7, 9 & 11",
			chapter: "Inside Our Earth / Interior of the Earth"
		}, {
			board: "AP SSC / TS SSC",
			classRange: "Class 9",
			chapter: "Internal Movements of the Earth"
		}],
		applications: [
			"Earthquake monitoring",
			"Geothermal energy",
			"Volcanic hazard planning"
		],
		relatedQuestions: ["How do scientists know Earth’s outer core is liquid without ever drilling there?"],
		model3DId: "earth_layers",
		tags: [
			"earth",
			"geology",
			"core",
			"plates"
		]
	},
	{
		id: "geo_weather",
		studio: "geography",
		title: "Monsoons, Clouds & Weather Systems",
		subtitle: "Pressure belts, unequal heating & the water cycle",
		simpleExplanation: "Sunlight heats land faster than oceans. Warm air rises over land leaving low pressure, so moist sea air rushes in to form monsoon clouds and rain that sustain crops and rivers.",
		advancedExplanation: "Differential specific heat drives seasonal thermal lows. The Coriolis force deflects moving winds right in the Northern Hemisphere and left in the Southern Hemisphere; adiabatic cooling as moist air rises causes condensation and latent heat release.",
		keyPrinciples: [
			"Low vs High Pressure",
			"Coriolis Effect",
			"Evaporation & Condensation",
			"Jet Streams"
		],
		realWorldLinks: [{
			subject: "Physics",
			connection: "Convection currents transfer thermal energy vertically across the troposphere."
		}, {
			subject: "Chemistry",
			connection: "Latent heat released during water condensation fuels tropical cyclones."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 9 & 11",
			chapter: "Climate / Atmospheric Circulation"
		}, {
			board: "AP SSC / TS SSC",
			classRange: "Class 10",
			chapter: "Climate of India"
		}],
		applications: [
			"Agricultural planning",
			"Cyclone early warnings",
			"Solar & wind site selection"
		],
		relatedQuestions: ["Why does sea breeze blow toward land during the day and reverse at night?"],
		tags: [
			"weather",
			"monsoon",
			"climate",
			"rain"
		]
	},
	{
		id: "geo_mountains_oceans",
		studio: "geography",
		title: "How Mountains & Oceans Shape Life",
		subtitle: "Fold mountains, ocean currents & biodiversity corridors",
		simpleExplanation: "Giant rock plates colliding over millions of years push land upward into ranges like the Himalayas. Meanwhile, warm and cold ocean currents act like rivers carrying heat around the planet.",
		advancedExplanation: "Convergent continental collisions cause crustal thickening and orogeny. Thermohaline circulation (driven by temperature and salinity density differences) distributes global thermal energy and oxygenates deep marine habitats.",
		keyPrinciples: [
			"Orogeny",
			"Thermohaline Circulation",
			"Rain-Shadow Effect",
			"Watersheds"
		],
		realWorldLinks: [{
			subject: "History",
			connection: "Mountain passes and river valleys guided ancient trade routes and settlements."
		}, {
			subject: "Biology",
			connection: "Coral reefs and coastal estuaries shelter immense marine biodiversity."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 9 & 11",
			chapter: "Physical Features of India / Movements of Ocean Water"
		}, {
			board: "ICSE",
			classRange: "Grades 8–10",
			chapter: "Landforms & Hydrosphere"
		}],
		applications: [
			"Glacier water monitoring",
			"Coastal erosion protection",
			"Maritime navigation"
		],
		relatedQuestions: ["Why is one side of a tall mountain range lush green while the opposite side is dry?"],
		tags: [
			"mountains",
			"oceans",
			"earth",
			"climate"
		]
	},
	{
		id: "geo_resources",
		studio: "geography",
		title: "Natural Resources & Sustainability",
		subtitle: "Renewable vs non-renewable balance & circular economy",
		simpleExplanation: "Sunlight, wind, and replanted forests renew naturally, while coal, oil, and mined metals take millions of years to form. Reusing, recycling, and saving energy help protect future generations.",
		advancedExplanation: "Lifecycle assessment tracks embodied carbon, water footprint, and material recovery rates. Circular design replaces linear extract–use–dispose models with repairable products and renewable grid integration.",
		keyPrinciples: [
			"Carbon Footprint",
			"Renewable Energy",
			"Water Conservation",
			"Circular Economy"
		],
		realWorldLinks: [{
			subject: "Chemistry",
			connection: "Recycling aluminium uses ~95% less energy than extracting fresh metal from bauxite."
		}, {
			subject: "Technology",
			connection: "Smart grids balance variable solar and wind generation with battery storage."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 8 & 10",
			chapter: "Resources and Development"
		}, {
			board: "AP SSC / TS SSC",
			classRange: "Class 10",
			chapter: "Sustainable Development"
		}],
		applications: [
			"Rainwater harvesting",
			"Zero-waste campuses",
			"Solar microgrids"
		],
		relatedQuestions: ["Why is recycling aluminium so much more energy-efficient than mining new ore?"],
		tags: [
			"sustainability",
			"resources",
			"green",
			"earth"
		]
	},
	{
		id: "hist_civilizations",
		studio: "history",
		title: "Ancient River Civilizations & Urban Planning",
		subtitle: "Indus Valley drainage, Mesopotamian writing & Egyptian surveying",
		simpleExplanation: "Thousands of years ago, cities along the Indus, Nile, Tigris–Euphrates, and Yellow Rivers invented brick drainage systems, standard weights, calendars, and early writing to run farming and trade.",
		advancedExplanation: "Surplus irrigated agriculture enabled specialization of labor, trade standardization (e.g., uniform baked bricks and chert weights in Harappan cities), hydraulic engineering, and record keeping (cuneiform, hieroglyphs).",
		keyPrinciples: [
			"Urban Hydraulics",
			"Standardized Weights",
			"Trade Networks",
			"Record Keeping"
		],
		realWorldLinks: [{
			subject: "Mathematics",
			connection: "Flood-resurveying in Egypt and brick ratios in Harappa advanced applied geometry."
		}, {
			subject: "Geography",
			connection: "Fertile alluvial plains supported high populations and seasonal farming."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 6 & 12",
			chapter: "Beginnings of Indian Civilisation / Bricks, Beads and Bones"
		}, {
			board: "ICSE / State Boards",
			classRange: "Classes 6–9",
			chapter: "Ancient World Civilizations"
		}],
		applications: [
			"Modern urban sanitation lessons",
			"Archaeological preservation",
			"Cultural heritage"
		],
		relatedQuestions: ["Why did almost every major ancient civilization begin beside a large river?"],
		tags: [
			"history",
			"indus",
			"civilizations",
			"ancient"
		]
	},
	{
		id: "hist_monuments",
		studio: "history",
		title: "Engineering Secrets of Historic Monuments",
		subtitle: "Stepwells, arches, acoustic halls & lime mortar durability",
		simpleExplanation: "Builders centuries ago crafted towering temples, stone domes, and cool underground stepwells using smart geometry, pulleys, natural airflow, and self-healing lime mortars without modern cranes.",
		advancedExplanation: "Corbelled vs true voussoir arches distribute compressive stresses safely into thick abutments. Traditional lime-pozzolana mortars carbonize slowly and tolerate thermal expansion better than rigid modern mixes.",
		keyPrinciples: [
			"Compression Engineering",
			"Passive Cooling",
			"Materials Science",
			"Acoustics"
		],
		realWorldLinks: [{
			subject: "Physics",
			connection: "Curved stone galleries create whispering acoustics via multiple sound reflections."
		}, {
			subject: "Geography",
			connection: "Stepwells harvested monsoon water in arid climates."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 7 & 10",
			chapter: "History of Architecture / Cultural Heritage"
		}, {
			board: "State Boards",
			classRange: "Classes 7–10",
			chapter: "Medieval & Modern Heritage"
		}],
		applications: [
			"Passive green building cooling",
			"Heritage conservation",
			"Acoustic architecture"
		],
		relatedQuestions: ["How did ancient stepwells stay cool even during hot summer afternoons?"],
		model3DId: "geometric_solid",
		tags: [
			"monuments",
			"heritage",
			"engineering",
			"architecture"
		]
	},
	{
		id: "hist_inventions",
		studio: "history",
		title: "Inventions That Changed Human Knowledge",
		subtitle: "Paper, printing press, compass, telescope & electricity",
		simpleExplanation: "Before printing, every book had to be copied by hand. Innovations like paper, movable type, the magnetic compass, and the telescope spread ideas rapidly and launched global science.",
		advancedExplanation: "Lower information replication costs accelerated peer review, literacy, and scientific revolutions. Precision optics opened both microscopic biology and heliocentric astronomy; steam and electromagnetism powered industrialization.",
		keyPrinciples: [
			"Information Scaling",
			"Precision Optics",
			"Scientific Method",
			"Industrialization"
		],
		realWorldLinks: [{
			subject: "Technology",
			connection: "Today’s internet and AI continue the same arc of faster knowledge sharing."
		}, {
			subject: "Physics",
			connection: "Refracting lenses made both Galileo’s telescope and early microscopes possible."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 9 & 10",
			chapter: "Print Culture & the Modern World"
		}, {
			board: "AP SSC / TS SSC",
			classRange: "Class 9 & 10",
			chapter: "Industrialisation & Print Culture"
		}],
		applications: [
			"Media literacy",
			"Open educational resources",
			"History of science"
		],
		relatedQuestions: ["Why did the printing press speed up scientific discoveries across Europe and Asia?"],
		tags: [
			"inventions",
			"books",
			"science-history",
			"timeline"
		]
	},
	{
		id: "hist_timekeeping",
		studio: "history",
		title: "History of Calendars & Timekeeping",
		subtitle: "Sundials, water clocks, observatories & atomic clocks",
		simpleExplanation: "People tracked time first using moving shadows and stars, then dripping water and swinging pendulums, and today with vibrating cesium atoms accurate to a fraction of a second over millions of years.",
		advancedExplanation: "Early astronomy synchronized lunar months and solar years (Jantar Mantar masonry sundials measured declination and local solar time). Huygens used pendulum isochronism; modern UTC derives from atomic hyperfine transitions.",
		keyPrinciples: [
			"Earth Rotation & Orbit",
			"Pendulum Period",
			"Time Zones",
			"Atomic Precision"
		],
		realWorldLinks: [{
			subject: "Physics",
			connection: "Simple pendulum period T = 2π√(L/g) linked length to regular time intervals."
		}, {
			subject: "Geography",
			connection: "15° of longitude corresponds to 1 hour of Earth’s rotation."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 7 & 11",
			chapter: "Motion and Time / Oscillations"
		}, {
			board: "ICSE / State Boards",
			classRange: "Classes 7–9",
			chapter: "Measurement & Time"
		}],
		applications: [
			"Global aviation scheduling",
			"GPS synchronization",
			"Internet timestamps"
		],
		relatedQuestions: ["Why does every 15 degrees of longitude equal one hour of solar time?"],
		model3DId: "solar_system",
		tags: [
			"clocks",
			"astronomy",
			"history",
			"time"
		]
	},
	{
		id: "tech_ai",
		studio: "technology",
		title: "How Artificial Intelligence Learns Patterns",
		subtitle: "Data, neural networks, probabilities & responsible AI",
		simpleExplanation: "Instead of hand-coding every rule, AI systems look at huge sets of examples, spot statistical patterns, and adjust millions of tiny numerical weights to make predictions — which humans must still verify.",
		advancedExplanation: "Deep neural networks compute layered matrix multiplications and non-linear activations, minimizing loss via backpropagation and gradient descent. Because outputs reflect training distributions, bias checks and fact verification remain essential.",
		keyPrinciples: [
			"Training Data",
			"Weights & Loss",
			"Probability Prediction",
			"AI Ethics & Safety"
		],
		realWorldLinks: [{
			subject: "Mathematics",
			connection: "Linear algebra (vectors/matrices), calculus (gradients), and probability power AI."
		}, {
			subject: "Biology",
			connection: "Artificial neurons are loosely inspired by biological synaptic weighting."
		}],
		syllabusLinks: [{
			board: "CBSE",
			classRange: "Classes 8–12",
			chapter: "Artificial Intelligence / Data Science"
		}, {
			board: "IB / Cambridge",
			classRange: "Grades 9–12",
			chapter: "Computer Science & Ethics"
		}],
		applications: [
			"Medical image triage",
			"Language translation",
			"Scientific protein folding"
		],
		relatedQuestions: ["Why can an AI sound confident while still getting a fact wrong?"],
		tags: [
			"ai",
			"data",
			"computing",
			"ethics"
		]
	},
	{
		id: "tech_cpu",
		studio: "technology",
		title: "Inside a Computer Chip (CPU)",
		subtitle: "Billions of transistor switches, binary logic & RAM",
		simpleExplanation: "Every photo, song, and game is stored as strings of 1s and 0s. Inside a processor chip, billions of microscopic switches flip on and off millions of times per second to add numbers and run code.",
		advancedExplanation: "MOSFET transistors form logic gates (NAND, NOR, XOR), registers, and ALUs executing the Fetch–Decode–Execute cycle. Cache hierarchies (L1/L2/L3) bridge the speed gap between fast CPU cores and larger volatile DRAM.",
		keyPrinciples: [
			"Binary Representation",
			"Boolean Logic Gates",
			"Transistors",
			"Memory Hierarchy"
		],
		realWorldLinks: [{
			subject: "Physics",
			connection: "Silicon semiconductors switch conductivity using controlled electric fields."
		}, {
			subject: "Mathematics",
			connection: "Boolean algebra simplifies logic circuits for speed and lower power."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 11 & 12",
			chapter: "Computer Systems / Semiconductor Electronics"
		}, {
			board: "ICSE / State Boards",
			classRange: "Classes 9–12",
			chapter: "Logic Gates & Architecture"
		}],
		applications: [
			"Smartphones & laptops",
			"Spacecraft flight computers",
			"Smart medical devices"
		],
		relatedQuestions: ["Why do computers use binary (0 and 1) instead of decimal digits (0–9)?"],
		tags: [
			"cpu",
			"binary",
			"electronics",
			"chips"
		]
	},
	{
		id: "tech_renewable",
		studio: "technology",
		title: "How Solar Panels & Wind Turbines Work",
		subtitle: "Photovoltaic effect, clean generators & battery storage",
		simpleExplanation: "Solar panels knock electrons loose when sunlight hits silicon layers, making electricity quietly with no moving parts. Wind turbines let moving air spin blades connected to magnetic generators.",
		advancedExplanation: "Solar PV relies on the p-n junction photovoltaic effect (converting photon energy > bandgap ~1.1 eV into DC current). Wind kinetic power scales as P = ½ ρ A v³ (capped by Betz limit 59.3%).",
		keyPrinciples: [
			"Photovoltaic Effect",
			"Electromagnetic Induction",
			"Energy Conversion",
			"Grid Storage"
		],
		realWorldLinks: [{
			subject: "Physics",
			connection: "Doubling wind speed increases available wind power by eight times (v³)."
		}, {
			subject: "Geography",
			connection: "Sunny plateaus and coastal corridors make ideal renewable parks."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 10 & 12",
			chapter: "Sources of Energy / Semiconductors"
		}, {
			board: "AP SSC / TS SSC",
			classRange: "Class 10",
			chapter: "Energy & Sustainability"
		}],
		applications: [
			"Rooftop solar schools",
			"Offshore wind farms",
			"Electric transit grids"
		],
		relatedQuestions: ["Why do solar rooftops still need inverters before powering home appliances?"],
		model3DId: "gear_train",
		tags: [
			"solar",
			"wind",
			"clean-energy",
			"climate"
		]
	},
	{
		id: "tech_internet",
		studio: "technology",
		title: "How the Internet Travels Under Oceans",
		subtitle: "Fibre-optic light pulses, packets, routing & DNS",
		simpleExplanation: "Messages break into tiny packets labeled with destination addresses and zoom as flashing laser pulses through hair-thin glass cables resting on the ocean floor, then reassemble on your screen in milliseconds.",
		advancedExplanation: "Total internal reflection guides light inside high-index glass cores. TCP/IP handles packet routing and reassembly across redundant undersea cables, while DNS translates readable domain names into IP addresses.",
		keyPrinciples: [
			"Total Internal Reflection",
			"Packet Switching",
			"DNS & IP Addressing",
			"Encryption"
		],
		realWorldLinks: [{
			subject: "Physics",
			connection: "Snell’s law and critical angle trap light cleanly inside optical fibres."
		}, {
			subject: "Mathematics",
			connection: "Prime numbers and modular arithmetic secure HTTPS encryption."
		}],
		syllabusLinks: [{
			board: "CBSE / NCERT",
			classRange: "Class 12",
			chapter: "Computer Networks / Ray Optics"
		}, {
			board: "ICSE / IB",
			classRange: "Grades 9–12",
			chapter: "Optics & Networking"
		}],
		applications: [
			"Global classrooms",
			"Telemedicine",
			"Cloud science collaboration"
		],
		relatedQuestions: ["How does light bend around curved glass cables without escaping?"],
		tags: [
			"internet",
			"optics",
			"cables",
			"networking"
		]
	}
];
var DISCOVERY_MISSIONS = [
	{
		id: "m_physics_home",
		title: "Spot 5 Physics Principles Around You",
		studio: "physics",
		difficulty: "Starter",
		objective: "Observe everyday objects in your home or school and link each to a textbook physics law.",
		concepts: [
			"Friction",
			"Levers / Simple Machines",
			"Reflection",
			"Heat Transfer",
			"Electricity"
		],
		instructions: [
			"Walk safely around your room or classroom with a notebook.",
			"List 5 ordinary items (e.g., scissors, mirror, fan, ceiling lamp, water bottle).",
			"Write which force, wave, or energy concept makes each item work.",
			"Check one item using the AI Object Explorer photo scanner or text query."
		],
		safetyNote: "Observe only from a safe distance — do NOT open electrical sockets, appliances, or switchboards.",
		reflectionPrompt: "Which everyday object surprised you with the most interesting physics principle?",
		rewardLabel: "Physics Scout Badge"
	},
	{
		id: "m_math_arch",
		title: "Geometry Hunter: Patterns in Buildings",
		studio: "math",
		difficulty: "Starter",
		objective: "Identify triangles, symmetry lines, arches, and repeating tile patterns in local architecture.",
		concepts: [
			"Rigid Triangles",
			"Line & Rotational Symmetry",
			"Tessellations",
			"Scale Ratios"
		],
		instructions: [
			"Look at a window grill, gate, staircase, or bridge photo.",
			"Spot at least one triangle, one rectangle, and one repeating pattern.",
			"Note why builders might have picked that shape (strength, shade, or beauty)."
		],
		safetyNote: "Stay on safe walkways or observe from inside windows; never climb structures or enter construction zones.",
		reflectionPrompt: "Where did you see triangles used to stop bending or wobbling?",
		rewardLabel: "Geometry Architect Badge"
	},
	{
		id: "m_bio_sunlight",
		title: "Leaf Watch: How Plants Chase Sunlight",
		studio: "biology",
		difficulty: "Starter",
		objective: "Track how indoor potted plants or outdoor trees orient their leaves toward light.",
		concepts: [
			"Phototropism",
			"Photosynthesis",
			"Leaf Venation",
			"Stomata"
		],
		instructions: [
			"Safely observe a potted plant near a window or a garden bush for 3 days.",
			"Sketch which direction most leaves face morning vs afternoon.",
			"Compare thick sunny leaves with softer shaded leaves without plucking protected plants."
		],
		safetyNote: "Wash hands after touching soil; do not taste unknown plants or disturb bees/insects.",
		reflectionPrompt: "How does leaf arrangement prevent upper leaves from shading lower leaves?",
		rewardLabel: "Botany Observer Badge"
	},
	{
		id: "m_chem_kitchen",
		title: "Safe Kitchen Science Journal",
		studio: "chemistry",
		difficulty: "Explorer",
		objective: "Record reversible physical changes vs irreversible chemical changes noticed during daily cooking.",
		concepts: [
			"Physical vs Chemical Change",
			"Solubility",
			"Indicators",
			"Emulsification"
		],
		instructions: [
			"Ask an adult before observing normal meal prep (e.g., dissolving salt, melting butter, baking bread, soap washing oil).",
			"Classify 4 observations as reversible physical change or chemical change.",
			"Explain how temperature changed speed or state in one example."
		],
		safetyNote: "Never touch hot stoves, sharp knives, or mix household cleaning chemicals together.",
		reflectionPrompt: "What clue helped you tell a chemical change apart from a physical change?",
		rewardLabel: "Everyday Chemist Badge"
	},
	{
		id: "m_geo_sky",
		title: "Cloud & Shadow Weather Log",
		studio: "geography",
		difficulty: "Explorer",
		objective: "Log wind direction, cloud shape, and shadow length to connect local weather with geography.",
		concepts: [
			"Convection",
			"Evaporation",
			"Solar Angle",
			"Local Climate"
		],
		instructions: [
			"At the same spot (safe balcony/ground), note cloud cover (clear/fluffy/layered) twice daily for 2 days.",
			"Observe how a vertical stick’s shadow shifts length from morning to noon.",
			"Connect your note to Earth’s rotation and heat distribution."
		],
		safetyNote: "Never look directly at the Sun while checking clouds or sky conditions.",
		reflectionPrompt: "Why is a shadow shortest around midday?",
		rewardLabel: "Earth Tracker Badge"
	},
	{
		id: "m_tech_energy",
		title: "Home Clean-Energy & Efficiency Audit",
		studio: "technology",
		difficulty: "Explorer",
		objective: "Discover simple ways lights, fans, daylighting, and charging habits save electricity.",
		concepts: [
			"LED Efficiency",
			"Standby Power",
			"Renewable Energy",
			"Heat Insulation"
		],
		instructions: [
			"Count how many rooms rely on LEDs vs older bulbs (with family permission).",
			"Check how natural daylight reduces daytime lighting use.",
			"List 3 realistic energy-saving ideas for your home or school."
		],
		safetyNote: "Visual inspection only — never unplug high-power devices with wet hands or open panels.",
		reflectionPrompt: "Which small habit would save the most electricity across an entire school?",
		rewardLabel: "Clean Tech Champion Badge"
	},
	{
		id: "m_hist_object",
		title: "Trace the History of One Everyday Tool",
		studio: "history",
		difficulty: "Researcher",
		objective: "Pick one item (pencil, book, compass, bicycle, clock) and sketch its evolution over 3 eras.",
		concepts: [
			"Technological Evolution",
			"Materials Shift",
			"Social Impact",
			"Timelines"
		],
		instructions: [
			"Choose an ordinary object on your study desk.",
			"Use the AI Discovery Explorer to compare its ancient version, industrial version, and modern version.",
			"Write a 3-step timeline showing what changed and why."
		],
		safetyNote: "Online/library research mission — safe for all learners.",
		reflectionPrompt: "What scientific discovery unlocked the biggest leap in your chosen object?",
		rewardLabel: "Chronicle Explorer Badge"
	}
];
// node_modules/three/examples/jsm/environments/RoomEnvironment.js
/**
* This class represents a scene with a basic room setup that can be used as
* input for {@link PMREMGenerator#fromScene}. The resulting PMREM represents the room's
* lighting and can be used for Image Based Lighting by assigning it to {@link Scene#environment}
* or directly as an environment map to PBR materials.
*
* The implementation is based on the [EnvironmentScene](https://github.com/google/model-viewer/blob/master/packages/model-viewer/src/three-components/EnvironmentScene.ts)
* component from the `model-viewer` project.
*
* ```js
* const environment = new RoomEnvironment();
* const pmremGenerator = new THREE.PMREMGenerator( renderer );
*
* const envMap = pmremGenerator.fromScene( environment ).texture;
* scene.environment = envMap;
* ```
*
* @augments Scene
* @three_import import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
*/
var RoomEnvironment = class extends Scene {
	constructor() {
		super();
		this.name = "RoomEnvironment";
		this.position.y = -3.5;
		const geometry = new BoxGeometry();
		geometry.deleteAttribute("uv");
		const roomMaterial = new MeshStandardMaterial({ side: 1 });
		const boxMaterial = new MeshStandardMaterial();
		const mainLight = new PointLight(0xffffff, 900, 28, 2);
		mainLight.position.set(.418, 16.199, .3);
		this.add(mainLight);
		const room = new Mesh(geometry, roomMaterial);
		room.position.set(-.757, 13.219, .717);
		room.scale.set(31.713, 28.305, 28.591);
		this.add(room);
		const boxes = new InstancedMesh(geometry, boxMaterial, 6);
		const transform = new Object3D();
		transform.position.set(-10.906, 2.009, 1.846);
		transform.rotation.set(0, -.195, 0);
		transform.scale.set(2.328, 7.905, 4.651);
		transform.updateMatrix();
		boxes.setMatrixAt(0, transform.matrix);
		transform.position.set(-5.607, -.754, -.758);
		transform.rotation.set(0, .994, 0);
		transform.scale.set(1.97, 1.534, 3.955);
		transform.updateMatrix();
		boxes.setMatrixAt(1, transform.matrix);
		transform.position.set(6.167, .857, 7.803);
		transform.rotation.set(0, .561, 0);
		transform.scale.set(3.927, 6.285, 3.687);
		transform.updateMatrix();
		boxes.setMatrixAt(2, transform.matrix);
		transform.position.set(-2.017, .018, 6.124);
		transform.rotation.set(0, .333, 0);
		transform.scale.set(2.002, 4.566, 2.064);
		transform.updateMatrix();
		boxes.setMatrixAt(3, transform.matrix);
		transform.position.set(2.291, -.756, -2.621);
		transform.rotation.set(0, -.286, 0);
		transform.scale.set(1.546, 1.552, 1.496);
		transform.updateMatrix();
		boxes.setMatrixAt(4, transform.matrix);
		transform.position.set(-2.193, -.369, -5.547);
		transform.rotation.set(0, .516, 0);
		transform.scale.set(3.875, 3.487, 2.986);
		transform.updateMatrix();
		boxes.setMatrixAt(5, transform.matrix);
		this.add(boxes);
		const light1 = new Mesh(geometry, createAreaLightMaterial(50));
		light1.position.set(-16.116, 14.37, 8.208);
		light1.scale.set(.1, 2.428, 2.739);
		this.add(light1);
		const light2 = new Mesh(geometry, createAreaLightMaterial(50));
		light2.position.set(-16.109, 18.021, -8.207);
		light2.scale.set(.1, 2.425, 2.751);
		this.add(light2);
		const light3 = new Mesh(geometry, createAreaLightMaterial(17));
		light3.position.set(14.904, 12.198, -1.832);
		light3.scale.set(.15, 4.265, 6.331);
		this.add(light3);
		const light4 = new Mesh(geometry, createAreaLightMaterial(43));
		light4.position.set(-.462, 8.89, 14.52);
		light4.scale.set(4.38, 5.441, .088);
		this.add(light4);
		const light5 = new Mesh(geometry, createAreaLightMaterial(20));
		light5.position.set(3.235, 11.486, -12.541);
		light5.scale.set(2.5, 2, .1);
		this.add(light5);
		const light6 = new Mesh(geometry, createAreaLightMaterial(100));
		light6.position.set(0, 20, 0);
		light6.scale.set(1, .1, 1);
		this.add(light6);
	}
	/**
	* Frees internal resources. This method should be called
	* when the environment is no longer required.
	*/
	dispose() {
		super.dispose();
		const resources = /* @__PURE__ */ new Set();
		this.traverse((object) => {
			if (object.isMesh) {
				resources.add(object.geometry);
				resources.add(object.material);
			}
		});
		for (const resource of resources) resource.dispose();
	}
};
function createAreaLightMaterial(intensity) {
	return new MeshLambertMaterial({
		color: 0,
		emissive: 0xffffff,
		emissiveIntensity: intensity
	});
}
// src/components/discovery/Discovery3DExplorer.tsx
var import_jsx_runtime = require_jsx_runtime();
var DISCOVERY_3D_MODELS = [
	{
		id: "solar_system",
		label: "Solar System",
		subtitle: "Sun, orbital paths, rocky & ringed gas giant planets",
		parts: {
			Sun: "G-type star containing 99.86% of solar system mass; drives planetary orbits by gravity.",
			Mercury: "Innermost rocky planet with the fastest orbital speed (~47 km/s).",
			Earth: "Ocean world in the habitable zone with liquid water, atmosphere, and Moon.",
			Mars: "Iron-oxide rusty surface; hosts Olympus Mons, the largest volcano in the solar system.",
			Saturn: "Gas giant surrounded by concentric ice-and-rock rings spanning >280,000 km."
		}
	},
	{
		id: "earth_layers",
		label: "Earth Layers",
		subtitle: "Cutaway crust, mantle, liquid outer core & solid inner core",
		parts: {
			Crust: "Thin rocky shell (5–70 km thick) split into tectonic plates.",
			Mantle: "Hot silicate rock layer (~2,900 km) driving plate motion via slow convection.",
			"Outer Core": "Liquid iron-nickel shell (~2,200 km) generating Earth’s magnetic field.",
			"Inner Core": "Dense solid iron-nickel sphere kept solid by extreme pressure."
		}
	},
	{
		id: "water_molecule",
		label: "Water Molecule (H₂O)",
		subtitle: "Bent 104.5° polar covalent molecule with bonding orbitals",
		parts: {
			"Oxygen Atom": "High electronegativity pulls shared electrons closer, giving partial negative charge (δ−).",
			"Hydrogen Atom": "Partial positive charge (δ+) forms hydrogen bonds with neighboring water molecules.",
			"Covalent Bond": "Shared electron pair linking O and H at a 104.5° bent geometry."
		}
	},
	{
		id: "geometric_solid",
		label: "Architectural Truss & Solids",
		subtitle: "Triangular rigidity, polyhedron symmetry & base plinth",
		parts: {
			"Triangular Frame": "Rigid truss geometry distributing loads into axial tension & compression.",
			"Icosahedron Crystal": "20-faced Platonic solid illustrating rotational symmetry.",
			"Stepped Plinth": "Wide base lowering the center of gravity for static equilibrium."
		}
	},
	{
		id: "gear_train",
		label: "Meshed Gear Train",
		subtitle: "Driver gear (12T) turning driven gear (20T) for torque ratio",
		parts: {
			"Driver Gear": "Smaller input gear spinning faster to transfer rotational power.",
			"Driven Gear": "Larger output gear turning slower with higher mechanical torque.",
			"Steel Shaft": "Central axle carrying rotation smoothly on bearings.",
			"Machined Base": "Sturdy frame maintaining constant center distance between gear shafts."
		}
	},
	{
		id: "plant_cell",
		label: "Plant Cell Cutaway",
		subtitle: "Cell wall, central vacuole, nucleus & green chloroplasts",
		parts: {
			"Cell Wall": "Rigid cellulose boundary giving plants structural support.",
			Nucleus: "Stores DNA instructions directing cell growth and protein synthesis.",
			"Central Vacuole": "Water-filled sac maintaining turgor pressure so leaves stand upright.",
			Chloroplast: "Solar-powered organelle using chlorophyll for photosynthesis."
		}
	}
];
function detectSoftwareGl() {
	try {
		const gl = document.createElement("canvas").getContext("webgl2");
		if (!gl) return true;
		const ext = gl.getExtension("WEBGL_debug_renderer_info");
		const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
		const gpu = String(gl.getParameter(param) || "");
		gl.getExtension("WEBGL_lose_context")?.loseContext();
		return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
	} catch {
		return true;
	}
}
function makeGearMesh(teeth, radius, thickness, mat) {
	const shape = new Shape();
	const innerR = radius * .84;
	const step = Math.PI * 2 / teeth;
	for (let i = 0; i < teeth; i++) {
		const a0 = i * step;
		const a1 = a0 + step * .22;
		const a2 = a0 + step * .42;
		const a3 = a0 + step * .64;
		if (i === 0) shape.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
		else shape.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
		shape.lineTo(Math.cos(a1) * radius, Math.sin(a1) * radius);
		shape.lineTo(Math.cos(a2) * radius, Math.sin(a2) * radius);
		shape.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
	}
	shape.closePath();
	const hole = new Path();
	hole.absarc(0, 0, radius * .22, 0, Math.PI * 2, true);
	shape.holes.push(hole);
	const geo = new ExtrudeGeometry(shape, {
		depth: thickness,
		bevelEnabled: true,
		bevelThickness: .03,
		bevelSize: .025,
		bevelSegments: 2
	});
	geo.center();
	return new Mesh(geo, mat);
}
function tagInteractive(obj, partName) {
	obj.traverse((child) => {
		child.userData.partName = partName;
		if (child.isMesh) {
			child.castShadow = true;
			child.receiveShadow = true;
		}
	});
}
function buildModelGroup(id) {
	const group = new Group();
	if (id === "solar_system") {
		const sun = new Mesh(new SphereGeometry(.95, 32, 32), new MeshStandardMaterial({
			color: 0xf59e0b,
			emissive: 0xf59e0b,
			emissiveIntensity: .9,
			roughness: .4
		}));
		tagInteractive(sun, "Sun");
		group.add(sun);
		const orbitSpecs = [
			{
				name: "Mercury",
				r: 1.65,
				size: .16,
				color: 9741240,
				speed: 1.4,
				ring: false
			},
			{
				name: "Earth",
				r: 2.55,
				size: .28,
				color: 959977,
				speed: .85,
				ring: false
			},
			{
				name: "Mars",
				r: 3.35,
				size: .22,
				color: 0xea580c,
				speed: .62,
				ring: false
			},
			{
				name: "Saturn",
				r: 4.55,
				size: .42,
				color: 0xfde047,
				speed: .38,
				ring: true
			}
		];
		const pivots = [];
		for (const p of orbitSpecs) {
			const ringLine = new Mesh(new TorusGeometry(p.r, .015, 8, 72), new MeshBasicMaterial({
				color: 4674921,
				transparent: true,
				opacity: .45
			}));
			ringLine.rotation.x = Math.PI / 2;
			group.add(ringLine);
			const pivot = new Group();
			const body = new Mesh(new SphereGeometry(p.size, 24, 24), new MeshStandardMaterial({
				color: p.color,
				roughness: .55,
				metalness: .1
			}));
			body.position.set(p.r, 0, 0);
			tagInteractive(body, p.name);
			pivot.add(body);
			if (p.ring) {
				const satRing = new Mesh(new RingGeometry(p.size * 1.35, p.size * 2.05, 48), new MeshStandardMaterial({
					color: 0xfef08a,
					side: 2,
					roughness: .6,
					transparent: true,
					opacity: .82
				}));
				satRing.rotation.x = Math.PI / 2.6;
				satRing.position.copy(body.position);
				satRing.userData.partName = "Saturn";
				pivot.add(satRing);
			}
			group.add(pivot);
			pivots.push({
				pivot,
				speed: p.speed
			});
		}
		return {
			group,
			animate: (dt) => {
				for (const item of pivots) item.pivot.rotation.y += dt * item.speed;
			}
		};
	}
	if (id === "earth_layers") {
		const phi = Math.PI * 1.5;
		const crust = new Mesh(new SphereGeometry(2.3, 40, 32, 0, phi), new MeshStandardMaterial({
			color: 165063,
			roughness: .55,
			metalness: .05
		}));
		const mantle = new Mesh(new SphereGeometry(2.08, 36, 28, 0, phi), new MeshStandardMaterial({
			color: 0xea580c,
			roughness: .72,
			metalness: .05
		}));
		const outer = new Mesh(new SphereGeometry(1.25, 32, 24, 0, phi), new MeshStandardMaterial({
			color: 0xf59e0b,
			emissive: 0xd97706,
			emissiveIntensity: .25,
			roughness: .35
		}));
		const inner = new Mesh(new SphereGeometry(.68, 28, 24), new MeshStandardMaterial({
			color: 0xfef08a,
			emissive: 0xfacc15,
			emissiveIntensity: .45,
			metalness: .8,
			roughness: .2
		}));
		const capMatM = new MeshStandardMaterial({
			color: 0xdc2626,
			roughness: .75,
			side: 2
		});
		const cap1 = new Mesh(new CircleGeometry(2.08, 36), capMatM);
		const cap2 = cap1.clone();
		cap2.rotation.y = Math.PI / 2;
		tagInteractive(crust, "Crust");
		tagInteractive(mantle, "Mantle");
		tagInteractive(outer, "Outer Core");
		tagInteractive(inner, "Inner Core");
		cap1.userData.partName = "Mantle";
		cap2.userData.partName = "Mantle";
		group.add(crust, mantle, outer, inner, cap1, cap2);
		return {
			group,
			animate: (dt) => {
				group.rotation.y += dt * .22;
			}
		};
	}
	if (id === "water_molecule") {
		const angleRad = 104.5 * Math.PI / 180;
		const bondLen = 1.95;
		const ox = new Mesh(new SphereGeometry(.85, 36, 36), new MeshPhysicalMaterial({
			color: 0xef4444,
			roughness: .22,
			metalness: .08,
			clearcoat: .8
		}));
		tagInteractive(ox, "Oxygen Atom");
		group.add(ox);
		const hMat = new MeshPhysicalMaterial({
			color: 0xf8fafc,
			roughness: .2,
			metalness: .05,
			clearcoat: .9
		});
		const bMat = new MeshStandardMaterial({
			color: 9741240,
			roughness: .35,
			metalness: .65
		});
		for (const sign of [-1, 1]) {
			const a = sign * (angleRad / 2);
			const hx = Math.sin(a) * bondLen;
			const hy = -Math.cos(a) * bondLen;
			const h = new Mesh(new SphereGeometry(.5, 28, 28), hMat);
			h.position.set(hx, hy, 0);
			tagInteractive(h, "Hydrogen Atom");
			group.add(h);
			const dir = new Vector3(hx, hy, 0);
			const bond = new Mesh(new CylinderGeometry(.14, .14, dir.length() * .85, 20), bMat);
			bond.position.copy(dir).multiplyScalar(.5);
			bond.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir.clone().normalize());
			tagInteractive(bond, "Covalent Bond");
			group.add(bond);
		}
		group.position.y = .35;
		return {
			group,
			animate: (dt) => {
				group.rotation.y += dt * .35;
			}
		};
	}
	if (id === "geometric_solid") {
		const plinth = new Mesh(new CylinderGeometry(2.3, 2.55, .32, 32), new MeshStandardMaterial({
			color: 3359061,
			roughness: .72,
			metalness: .25
		}));
		plinth.position.y = -1.2;
		tagInteractive(plinth, "Stepped Plinth");
		const crystal = new Mesh(new IcosahedronGeometry(1.15, 0), new MeshPhysicalMaterial({
			color: 9133302,
			roughness: .18,
			metalness: .25,
			clearcoat: 1
		}));
		crystal.position.y = .45;
		tagInteractive(crystal, "Icosahedron Crystal");
		const wire = new Mesh(new OctahedronGeometry(1.95, 0), new MeshStandardMaterial({
			color: 3718648,
			wireframe: true,
			roughness: .4
		}));
		wire.position.y = .45;
		tagInteractive(wire, "Triangular Frame");
		group.add(plinth, crystal, wire);
		return {
			group,
			animate: (dt) => {
				crystal.rotation.y += dt * .45;
				crystal.rotation.x += dt * .15;
				wire.rotation.y -= dt * .2;
			}
		};
	}
	if (id === "gear_train") {
		const base = new Mesh(new BoxGeometry(5.6, .36, 2.2), new MeshStandardMaterial({
			color: 1976635,
			roughness: .72,
			metalness: .28
		}));
		base.position.y = -1.6;
		tagInteractive(base, "Machined Base");
		const driver = makeGearMesh(12, 1.05, .42, new MeshStandardMaterial({
			color: 3718648,
			metalness: .85,
			roughness: .24
		}));
		driver.position.set(-1.32, .05, 0);
		tagInteractive(driver, "Driver Gear");
		const driven = makeGearMesh(20, 1.72, .42, new MeshStandardMaterial({
			color: 0xf59e0b,
			metalness: .85,
			roughness: .28
		}));
		driven.position.set(1.26, .05, 0);
		tagInteractive(driven, "Driven Gear");
		const shaftMat = new MeshStandardMaterial({
			color: 0xe2e8f0,
			metalness: .92,
			roughness: .15
		});
		const shaft1 = new Mesh(new CylinderGeometry(.18, .18, 1.25, 20), shaftMat);
		shaft1.rotation.x = Math.PI / 2;
		shaft1.position.copy(driver.position);
		const shaft2 = shaft1.clone();
		shaft2.position.copy(driven.position);
		tagInteractive(shaft1, "Steel Shaft");
		tagInteractive(shaft2, "Steel Shaft");
		group.add(base, driver, driven, shaft1, shaft2);
		return {
			group,
			animate: (dt) => {
				driver.rotation.z += dt * 1.1;
				driven.rotation.z -= dt * .66;
			}
		};
	}
	const wall = new Mesh(new BoxGeometry(4.2, 1.15, 2.8), new MeshStandardMaterial({
		color: 1467700,
		roughness: .78,
		metalness: .05
	}));
	wall.position.y = -.35;
	tagInteractive(wall, "Cell Wall");
	const innerFloor = new Mesh(new BoxGeometry(3.85, .98, 2.45), new MeshStandardMaterial({
		color: 8843180,
		roughness: .55
	}));
	innerFloor.position.y = -.15;
	tagInteractive(innerFloor, "Cell Wall");
	const vacuole = new Mesh(new BoxGeometry(1.75, .65, 1.35), new MeshPhysicalMaterial({
		color: 3718648,
		transparent: true,
		opacity: .78,
		roughness: .15,
		clearcoat: .9
	}));
	vacuole.position.set(-.6, .35, 0);
	tagInteractive(vacuole, "Central Vacuole");
	const nucleus = new Mesh(new SphereGeometry(.56, 28, 28), new MeshStandardMaterial({
		color: 8141549,
		roughness: .45
	}));
	nucleus.position.set(1.05, .48, -.2);
	tagInteractive(nucleus, "Nucleus");
	const chloroMat = new MeshStandardMaterial({
		color: 1409085,
		roughness: .4
	});
	for (const [cx, cy, cz] of [
		[
			.9,
			.42,
			.72
		],
		[
			-1.4,
			.42,
			.78
		],
		[
			-1.3,
			.42,
			-.82
		],
		[
			.2,
			.42,
			-.88
		]
	]) {
		const ch = new Mesh(new CapsuleGeometry(.16, .34, 8, 16), chloroMat);
		ch.rotation.z = Math.PI / 2;
		ch.position.set(cx, cy, cz);
		tagInteractive(ch, "Chloroplast");
		group.add(ch);
	}
	group.add(wall, innerFloor, vacuole, nucleus);
	return {
		group,
		animate: (dt) => {
			group.rotation.y += dt * .22;
		}
	};
}
var Discovery3DExplorer = ({ initialModel = "solar_system" }) => {
	const [activeModelId, setActiveModelId] = (0, import_react.useState)(initialModel);
	const [selectedPart, setSelectedPart] = (0, import_react.useState)(null);
	const [dockOpen, setDockOpen] = (0, import_react.useState)(true);
	const mountRef = (0, import_react.useRef)(null);
	const activeModelRef = (0, import_react.useRef)(DISCOVERY_3D_MODELS.find((m) => m.id === initialModel) || DISCOVERY_3D_MODELS[0]);
	const controlsRef = (0, import_react.useRef)(null);
	const cameraRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		setActiveModelId(initialModel);
	}, [initialModel]);
	(0, import_react.useEffect)(() => {
		const spec = DISCOVERY_3D_MODELS.find((m) => m.id === activeModelId) || DISCOVERY_3D_MODELS[0];
		activeModelRef.current = spec;
		const firstPart = Object.entries(spec.parts)[0];
		setSelectedPart(firstPart ? {
			name: firstPart[0],
			desc: firstPart[1]
		} : null);
	}, [activeModelId]);
	(0, import_react.useEffect)(() => {
		const container = mountRef.current;
		if (!container) return;
		const isSoftwareGl = detectSoftwareGl();
		const width = Math.max(container.clientWidth, 300);
		const height = Math.max(container.clientHeight, 360);
		const renderer = new WebGLRenderer({
			antialias: !isSoftwareGl,
			powerPreference: "high-performance"
		});
		renderer.outputColorSpace = SRGBColorSpace;
		renderer.toneMapping = 4;
		renderer.toneMappingExposure = 1.12;
		renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
		renderer.shadowMap.enabled = !isSoftwareGl;
		renderer.shadowMap.type = 2;
		renderer.setSize(width, height);
		container.innerHTML = "";
		container.appendChild(renderer.domElement);
		const scene = new Scene();
		scene.background = new Color(725025);
		scene.fog = new FogExp2(725025, .04);
		const pmrem = new PMREMGenerator(renderer);
		scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
		pmrem.dispose();
		const camera = new PerspectiveCamera(42, width / height, .1, 100);
		camera.position.set(0, 3.6, 8.2);
		cameraRef.current = camera;
		const controls = new OrbitControls(camera, renderer.domElement);
		controls.enableDamping = !isSoftwareGl;
		controls.dampingFactor = .08;
		controls.minDistance = 3.2;
		controls.maxDistance = 16;
		controlsRef.current = controls;
		const hemi = new HemisphereLight(9684477, 1976635, .9);
		scene.add(hemi);
		const key = new DirectionalLight(0xfff1d6, 1.9);
		key.position.set(6, 9, 7);
		key.castShadow = !isSoftwareGl;
		scene.add(key);
		const rim = new DirectionalLight(3718648, .9);
		rim.position.set(-7, 4, -6);
		scene.add(rim);
		const starsGeo = new BufferGeometry();
		const starPositions = /* @__PURE__ */ new Float32Array(780);
		for (let i = 0; i < 260; i++) {
			starPositions[i * 3] = (Math.random() - .5) * 44;
			starPositions[i * 3 + 1] = (Math.random() - .5) * 28;
			starPositions[i * 3 + 2] = -8 - Math.random() * 24;
		}
		starsGeo.setAttribute("position", new BufferAttribute(starPositions, 3));
		scene.add(new Points(starsGeo, new PointsMaterial({
			color: 0xe2e8f0,
			size: .09,
			transparent: true,
			opacity: .65
		})));
		const built = buildModelGroup(activeModelId);
		scene.add(built.group);
		const raycaster = new Raycaster();
		const pointer = new Vector2();
		const onPointerDown = (ev) => {
			const rect = renderer.domElement.getBoundingClientRect();
			pointer.x = (ev.clientX - rect.left) / rect.width * 2 - 1;
			pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
			raycaster.setFromCamera(pointer, camera);
			const hits = raycaster.intersectObjects(built.group.children, true);
			if (hits.length > 0) {
				const partName = hits[0].object.userData?.partName;
				if (partName && activeModelRef.current.parts[partName]) setSelectedPart({
					name: partName,
					desc: activeModelRef.current.parts[partName]
				});
			}
		};
		renderer.domElement.addEventListener("pointerdown", onPointerDown);
		const onResize = () => {
			if (!container) return;
			const w = Math.max(container.clientWidth, 300);
			const h = Math.max(container.clientHeight, 360);
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
			renderer.setSize(w, h);
		};
		const ro = new ResizeObserver(onResize);
		ro.observe(container);
		let frameId = 0;
		let disposed = false;
		let lastTime = performance.now();
		function afterDraw(cb) {
			const gl = renderer.getContext();
			const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
			if (sync) gl.flush();
			const poll = () => {
				if (disposed) return;
				if ((sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED) === gl.UNSIGNALED) frameId = window.setTimeout(poll, 8);
				else {
					if (sync && gl.deleteSync) gl.deleteSync(sync);
					frameId = window.setTimeout(cb, 80);
				}
			};
			frameId = window.setTimeout(poll, 8);
		}
		const tick = () => {
			if (disposed) return;
			const now = performance.now();
			const dt = Math.min((now - lastTime) / 1e3, .08);
			lastTime = now;
			built.animate(dt, now / 1e3);
			controls.update();
			renderer.render(scene, camera);
			if (isSoftwareGl) afterDraw(tick);
			else frameId = requestAnimationFrame(tick);
		};
		tick();
		return () => {
			disposed = true;
			cancelAnimationFrame(frameId);
			clearTimeout(frameId);
			ro.disconnect();
			renderer.domElement.removeEventListener("pointerdown", onPointerDown);
			controls.dispose();
			scene.traverse((obj) => {
				const mesh = obj;
				if (mesh.geometry) mesh.geometry.dispose();
				if (mesh.material) {
					if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
					else mesh.material.dispose();
				}
			});
			renderer.dispose();
		};
	}, [activeModelId]);
	const currentSpec = DISCOVERY_3D_MODELS.find((m) => m.id === activeModelId) || DISCOVERY_3D_MODELS[0];
	const handleResetView = () => {
		if (cameraRef.current && controlsRef.current) {
			cameraRef.current.position.set(0, 3.6, 8.2);
			controlsRef.current.target.set(0, 0, 0);
			controlsRef.current.update();
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative rounded-2xl overflow-hidden border border-indigo-500/30 bg-[#0b1021] min-h-[460px] h-[520px]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: mountRef,
				className: "w-full h-full"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute top-3 left-3 max-w-[85%] rounded-xl px-3.5 py-2 border border-white/15 bg-slate-950/85 text-white pointer-events-none",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-bold tracking-wide",
					children: currentSpec.label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[11px] text-slate-300",
					children: [currentSpec.subtitle, " · Drag to orbit, tap parts to inspect"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: handleResetView,
				className: "absolute top-3 right-3 rounded-xl px-2.5 py-1.5 border border-white/20 bg-slate-950/85 text-white text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-slate-900 cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), " Reset View"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute bottom-3 left-1/2 -translate-x-1/2 w-[94%] max-w-[880px] flex flex-col items-center gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setDockOpen((v) => !v),
					className: "rounded-full px-3 py-1 border border-white/20 bg-slate-950/90 text-[11px] font-semibold text-slate-200 inline-flex items-center gap-1 cursor-pointer hover:bg-slate-900",
					children: [dockOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "w-3.5 h-3.5" }), dockOpen ? "Hide Controls" : "Show Controls"]
				}), dockOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full rounded-2xl border border-white/15 bg-slate-950/92 p-3 space-y-2.5 text-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-1.5",
						children: DISCOVERY_3D_MODELS.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setActiveModelId(m.id),
							className: `px-3 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${activeModelId === m.id ? "bg-indigo-600 border-indigo-400 text-white" : "bg-slate-900 border-white/15 text-slate-300 hover:text-white"}`,
							children: m.label
						}, m.id))
					}), selectedPart && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-slate-900/95 border border-white/10 px-3 py-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-bold text-sky-300",
								children: [selectedPart.name, ":"]
							}),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-slate-200",
								children: selectedPart.desc
							})
						]
					})]
				})]
			})
		]
	});
};
// src/components/views/DiscoveryUniverseView.tsx
var STORAGE_KEY = (uid) => `ss_discovery_v1_${uid || "guest"}`;
function loadStore(uid) {
	try {
		const raw = localStorage.getItem(STORAGE_KEY(uid));
		if (raw) {
			const parsed = JSON.parse(raw);
			if (parsed && parsed.version === 1) return parsed;
		}
	} catch {}
	return {
		version: 1,
		bookmarkedIds: [],
		completedIds: [],
		completedMissions: {},
		exploredStudios: [],
		history: []
	};
}
var DiscoveryUniverseView = ({ profile, onNavigate }) => {
	const [activeTab, setActiveTab] = (0, import_react.useState)("studios");
	const [store, setStore] = (0, import_react.useState)(() => loadStore(profile.uid));
	const [studioFilter, setStudioFilter] = (0, import_react.useState)("all");
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [activeItem, setActiveItem] = (0, import_react.useState)(null);
	const [explanationLevel, setExplanationLevel] = (0, import_react.useState)("simple");
	const [modelToLoad, setModelToLoad] = (0, import_react.useState)("solar_system");
	const [aiQuestion, setAiQuestion] = (0, import_react.useState)("");
	const [aiSubjectHint, setAiSubjectHint] = (0, import_react.useState)("");
	const [aiPhotoDataUrl, setAiPhotoDataUrl] = (0, import_react.useState)(null);
	const [aiPhotoMime, setAiPhotoMime] = (0, import_react.useState)("image/jpeg");
	const [aiLoading, setAiLoading] = (0, import_react.useState)(false);
	const [aiError, setAiError] = (0, import_react.useState)(null);
	const [aiResult, setAiResult] = (0, import_react.useState)(null);
	const [aiModelUsed, setAiModelUsed] = (0, import_react.useState)(null);
	const [missionDrafts, setMissionDrafts] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		setStore(loadStore(profile.uid));
	}, [profile.uid]);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(STORAGE_KEY(profile.uid), JSON.stringify(store));
		} catch {}
	}, [profile.uid, store]);
	const filteredItems = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		return DISCOVERY_ITEMS.filter((item) => {
			if (studioFilter !== "all" && item.studio !== studioFilter) return false;
			if (!q) return true;
			return item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q) || item.tags.some((t) => t.toLowerCase().includes(q)) || item.keyPrinciples.some((p) => p.toLowerCase().includes(q));
		});
	}, [studioFilter, searchQuery]);
	const openDiscovery = (item) => {
		setActiveItem(item);
		setStore((prev) => ({
			...prev,
			exploredStudios: prev.exploredStudios.includes(item.studio) ? prev.exploredStudios : [...prev.exploredStudios, item.studio],
			history: [{
				id: item.id,
				title: item.title,
				whenIso: (/* @__PURE__ */ new Date()).toISOString(),
				source: "studio"
			}, ...prev.history.filter((h) => h.id !== item.id)].slice(0, 20)
		}));
	};
	const toggleBookmark = (id) => {
		setStore((prev) => ({
			...prev,
			bookmarkedIds: prev.bookmarkedIds.includes(id) ? prev.bookmarkedIds.filter((x) => x !== id) : [...prev.bookmarkedIds, id]
		}));
	};
	const markDiscoveryComplete = (id) => {
		setStore((prev) => ({
			...prev,
			completedIds: prev.completedIds.includes(id) ? prev.completedIds : [...prev.completedIds, id]
		}));
	};
	const handlePhotoUpload = (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		if (file.size > 4194304) {
			setAiError("Please select an image smaller than 4 MB.");
			return;
		}
		const reader = new FileReader();
		reader.onload = () => {
			setAiPhotoDataUrl(String(reader.result || ""));
			setAiPhotoMime(file.type || "image/jpeg");
			setAiError(null);
		};
		reader.readAsDataURL(file);
	};
	const handleExploreAi = async () => {
		if (!aiQuestion.trim() && !aiPhotoDataUrl) {
			setAiError("Type a real-world question or upload a photo of an everyday object first.");
			return;
		}
		setAiLoading(true);
		setAiError(null);
		try {
			const res = await fetch("/api/discovery/explore", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					question: aiQuestion.trim(),
					subjectHint: aiSubjectHint.trim(),
					imageBase64: aiPhotoDataUrl || void 0,
					mimeType: aiPhotoMime,
					board: profile.board || "CBSE",
					classLevel: profile.classLevel || "10"
				})
			});
			const data = await res.json();
			if (!res.ok || !data?.discovery) throw new Error(data?.error || "Could not explore this object right now.");
			setAiResult(data.discovery);
			setAiModelUsed(typeof data.modelUsed === "string" ? data.modelUsed : null);
			setStore((prev) => ({
				...prev,
				history: [{
					id: `ai_${Date.now()}`,
					title: String(data.discovery.objectName || aiQuestion || "Photo Discovery"),
					whenIso: (/* @__PURE__ */ new Date()).toISOString(),
					source: "ai"
				}, ...prev.history].slice(0, 20)
			}));
		} catch (err) {
			setAiError(err instanceof Error ? err.message : "Unable to reach AI Discovery Explorer.");
		} finally {
			setAiLoading(false);
		}
	};
	const completeMission = (missionId) => {
		const reflection = (missionDrafts[missionId] || "").trim();
		setStore((prev) => ({
			...prev,
			completedMissions: {
				...prev.completedMissions,
				[missionId]: reflection || "Observed and recorded."
			}
		}));
	};
	const completedMissionCount = Object.keys(store.completedMissions).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				meta: "Phase 6 · Connect Textbooks With the Real World",
				title: "Discovery Universe",
				description: "Explore Physics, Chemistry, Biology, Mathematics, Geography, History & Technology through everyday objects, interactive 3D models, safe missions, and AI photo exploration.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onNavigate("labverse"),
						className: "px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "w-3.5 h-3.5 text-sky-500" }), "Open LABVERSA"]
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Discoveries Explored",
						value: store.completedIds.length,
						helper: `of ${DISCOVERY_ITEMS.length} curated topics`,
						icon: Compass
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Studios Visited",
						value: `${store.exploredStudios.length} / ${DISCOVERY_STUDIOS.length}`,
						helper: "Cross-subject mastery",
						icon: Layers
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Saved Bookmarks",
						value: store.bookmarkedIds.length,
						helper: "Revisit anytime",
						icon: BookmarkCheck
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Missions Completed",
						value: `${completedMissionCount} / ${DISCOVERY_MISSIONS.length}`,
						helper: "Safe real-world quests",
						icon: Trophy
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceTabs, {
				ariaLabel: "Discovery Universe tabs",
				activeId: activeTab,
				onChange: setActiveTab,
				tabs: [
					{
						id: "studios",
						label: "Subject Studios",
						icon: Compass
					},
					{
						id: "explorer",
						label: "AI Object Explorer",
						icon: Sparkles
					},
					{
						id: "models",
						label: "Interactive 3D Models",
						icon: Layers
					},
					{
						id: "missions",
						label: "Missions & Profile",
						icon: Trophy
					}
				]
			}),
			activeTab === "studios" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setStudioFilter("all"),
							className: `rounded-xl px-3 py-2.5 text-xs font-semibold border cursor-pointer transition-colors ${studioFilter === "all" ? "bg-indigo-600 border-indigo-400 text-white" : "bg-white/80 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400/50"}`,
							children: [
								"All (",
								DISCOVERY_ITEMS.length,
								")"
							]
						}), DISCOVERY_STUDIOS.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setStudioFilter(st.id),
							className: `rounded-xl px-3 py-2.5 text-xs font-semibold border cursor-pointer transition-colors text-left ${studioFilter === st.id ? "bg-indigo-600 border-indigo-400 text-white" : `bg-gradient-to-br ${st.gradientClass} border-slate-200/80 dark:border-slate-700/70 text-slate-800 dark:text-slate-100 hover:border-indigo-400/60`}`,
							children: st.shortTitle
						}, st.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-col sm:flex-row gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: "Search airplanes, soap, water, arches, CPU, ecosystems, monsoons...",
								className: "w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
							})]
						})
					}),
					filteredItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						title: "No matching discoveries",
						description: "Try clearing the search query or exploring a different subject studio."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4",
						children: filteredItems.map((item) => {
							const studio = DISCOVERY_STUDIOS.find((s) => s.id === item.studio);
							const isSaved = store.bookmarkedIds.includes(item.id);
							const isDone = store.completedIds.includes(item.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								className: `flex flex-col justify-between gap-3 bg-gradient-to-br ${studio.gradientClass} border-slate-200/80 dark:border-slate-700/60`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `px-2 py-0.5 rounded-md text-[10px] font-bold border ${studio.badgeClass}`,
												children: studio.shortTitle
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1",
												children: [isDone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), " Done"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": isSaved ? "Remove bookmark" : "Bookmark discovery",
													onClick: () => toggleBookmark(item.id),
													className: "p-1 rounded-lg hover:bg-white/40 dark:hover:bg-slate-800/60 cursor-pointer",
													children: isSaved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkCheck, { className: "w-4 h-4 text-amber-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "w-4 h-4 text-slate-500" })
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-bold text-slate-900 dark:text-white leading-snug",
											children: item.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
											children: item.subtitle
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-1 pt-1",
											children: item.keyPrinciples.slice(0, 3).map((kp) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "px-2 py-0.5 rounded-md text-[10px] bg-white/70 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/60 text-slate-700 dark:text-slate-200",
												children: kp
											}, kp))
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/50 dark:border-slate-700/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => openDiscovery(item),
										className: "flex-1 min-w-[120px] px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer",
										children: "Explore Concept"
									}), item.model3DId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setModelToLoad(item.model3DId);
											setActiveTab("models");
										},
										className: "px-3 py-2 rounded-xl border border-indigo-400/50 bg-white/70 dark:bg-slate-900/70 text-indigo-700 dark:text-indigo-300 text-xs font-semibold cursor-pointer",
										children: "3D Model"
									})]
								})]
							}, item.id);
						})
					}),
					activeItem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "dialog",
						"aria-modal": "true",
						className: "fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-2xl w-full max-h-[88vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400",
										children: DISCOVERY_STUDIOS.find((s) => s.id === activeItem.studio)?.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5",
										children: activeItem.title
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": "Close discovery",
										onClick: () => setActiveItem(null),
										className: "p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-1 bg-slate-50 dark:bg-slate-800/60",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setExplanationLevel("simple"),
										className: `px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${explanationLevel === "simple" ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300"}`,
										children: "Simple Explanation"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setExplanationLevel("advanced"),
										className: `px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${explanationLevel === "advanced" ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300"}`,
										children: "Advanced Principle"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-slate-700 dark:text-slate-200 leading-relaxed",
									children: explanationLevel === "simple" ? activeItem.simpleExplanation : activeItem.advancedExplanation
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-xs font-bold uppercase tracking-wider text-slate-500",
										children: "Connected Subjects"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
										children: activeItem.realWorldLinks.map((lnk, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 text-xs bg-slate-50/70 dark:bg-slate-800/40",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-indigo-600 dark:text-indigo-400",
													children: [lnk.subject, ":"]
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-slate-700 dark:text-slate-200",
													children: lnk.connection
												})
											]
										}, i))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-xs font-bold uppercase tracking-wider text-slate-500",
										children: "Syllabus Connections"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-1.5",
										children: activeItem.syllabusLinks.map((sl, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs rounded-lg border border-emerald-300/50 dark:border-emerald-800/50 bg-emerald-50/70 dark:bg-emerald-950/20 px-3 py-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
													sl.board,
													" (",
													sl.classRange,
													"):"
												] }),
												" ",
												sl.chapter
											]
										}, i))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-xs font-bold uppercase tracking-wider text-slate-500",
										children: "Curiosity Questions"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "list-disc pl-5 text-xs text-slate-600 dark:text-slate-300 space-y-1",
										children: activeItem.relatedQuestions.map((q, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: q }, i))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => markDiscoveryComplete(activeItem.id),
											className: "px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), store.completedIds.includes(activeItem.id) ? "Completed" : "Mark Explored"]
										}), activeItem.model3DId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setModelToLoad(activeItem.model3DId);
												setActiveItem(null);
												setActiveTab("models");
											},
											className: "px-3.5 py-2 rounded-xl border border-indigo-400 text-indigo-600 dark:text-indigo-300 text-xs font-semibold cursor-pointer",
											children: "Inspect in 3D"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setAiQuestion(`Explain more about ${activeItem.title} with everyday examples.`);
											setActiveItem(null);
											setActiveTab("explorer");
										},
										className: "px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), "Ask AI Explorer"]
									})]
								})
							]
						})
					})
				]
			}),
			activeTab === "explorer" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
							title: "AI Discovery Explorer — Text or Everyday Object Photo",
							subtitle: `Ask “why does this happen?” or upload a photo (e.g., bicycle, leaf, bridge, spoon, fan) to connect it across ${profile.board || "CBSE"} Class ${profile.classLevel || "10"} subjects.`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							rows: 3,
							value: aiQuestion,
							onChange: (e) => setAiQuestion(e.target.value),
							placeholder: "Example: Why does a bicycle stay balanced when moving faster? Or upload a photo below...",
							className: "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5 text-sky-500" }),
										"Upload / Capture Photo",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "file",
											accept: "image/jpeg,image/png,image/webp",
											capture: "environment",
											onChange: handlePhotoUpload,
											className: "hidden"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: aiSubjectHint,
									onChange: (e) => setAiSubjectHint(e.target.value),
									placeholder: "Optional lens (e.g. Physics, Biology)",
									className: "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs w-52"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: aiLoading,
									onClick: () => void handleExploreAi(),
									className: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), aiLoading ? "Exploring..." : "Explore With AI"]
								})
							]
						}),
						aiPhotoDataUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: aiPhotoDataUrl,
								alt: "Uploaded object preview",
								className: "w-20 h-20 rounded-xl object-cover border border-slate-300 dark:border-slate-700"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setAiPhotoDataUrl(null),
								className: "text-xs font-semibold text-rose-600 dark:text-rose-400 cursor-pointer",
								children: "Remove photo"
							})]
						}),
						aiError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-rose-600 dark:text-rose-400 font-medium",
							children: aiError
						})
					]
				}), aiResult && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-bold text-slate-900 dark:text-white",
								children: aiResult.objectName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-600 dark:text-slate-300 mt-0.5",
								children: aiResult.summary
							})] }), aiModelUsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-500/12 text-indigo-700 dark:text-indigo-300",
								children: aiModelUsed
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 md:grid-cols-2 gap-3 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-sky-50/70 dark:bg-sky-950/20 border border-sky-200/70 dark:border-sky-900/50 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-bold text-sky-800 dark:text-sky-300 mb-1",
									children: "Simple Explanation"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-slate-700 dark:text-slate-200 leading-relaxed",
									children: aiResult.simpleExplanation
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-violet-50/70 dark:bg-violet-950/20 border border-violet-200/70 dark:border-violet-900/50 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-bold text-violet-800 dark:text-violet-300 mb-1",
									children: "Advanced Principle"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-slate-700 dark:text-slate-200 leading-relaxed",
									children: aiResult.advancedExplanation
								})]
							})]
						}),
						Array.isArray(aiResult.subjectConnections) && aiResult.subjectConnections.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-xs font-bold uppercase tracking-wider text-slate-500",
								children: "Multi-Subject Connections"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs",
								children: aiResult.subjectConnections.map((sc, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3 bg-white/60 dark:bg-slate-900/60",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-bold text-indigo-600 dark:text-indigo-400",
											children: sc.subject
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-slate-800 dark:text-slate-100 mt-0.5",
											children: sc.concept
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-slate-600 dark:text-slate-300 mt-1 leading-relaxed",
											children: sc.explanation
										})
									]
								}, i))
							})]
						}),
						Array.isArray(aiResult.syllabusLinks) && aiResult.syllabusLinks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-bold uppercase tracking-wider text-slate-500",
								children: "Syllabus Connections"
							}), aiResult.syllabusLinks.map((sl, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg border border-emerald-300/60 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/20 px-3 py-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
										sl.board,
										" (",
										sl.classRange,
										") — ",
										sl.chapter,
										":"
									] }),
									" ",
									sl.whyItMatches
								]
							}, i))]
						}),
						Array.isArray(aiResult.safeActivities) && aiResult.safeActivities.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-bold uppercase tracking-wider text-slate-500",
								children: "Safe Observation Activities"
							}), aiResult.safeActivities.map((act, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-amber-300/60 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20 p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-slate-900 dark:text-white",
										children: act.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-slate-700 dark:text-slate-200 mt-0.5",
										children: act.steps
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-amber-800 dark:text-amber-300 mt-1 inline-flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5" }),
											" ",
											act.safetyNote
										]
									})
								]
							}, i))]
						}),
						aiResult.verificationNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-500 dark:text-slate-400 italic",
							children: ["Note: ", aiResult.verificationNote]
						})
					]
				})]
			}),
			activeTab === "models" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Discovery3DExplorer, { initialModel: modelToLoad }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400",
					children: "All 3D models are rendered procedurally using Three.js WebGL with zero external downloads. Rotate, zoom, and click/tap any component to inspect its scientific role."
				})]
			}),
			activeTab === "missions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
						title: "Safe Real-World Discovery Missions",
						subtitle: "Complete age-appropriate observation quests to turn everyday curiosity into hands-on understanding."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-4",
						children: DISCOVERY_MISSIONS.map((m) => {
							const studio = DISCOVERY_STUDIOS.find((s) => s.id === m.studio);
							const isDone = Boolean(store.completedMissions[m.id]);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `px-2 py-0.5 rounded-md text-[10px] font-bold border ${studio.badgeClass}`,
											children: [
												studio.shortTitle,
												" · ",
												m.difficulty
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-bold text-slate-900 dark:text-white mt-1.5",
											children: m.title
										})] }), isDone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }), " Completed"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300",
										children: m.objective
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
										className: "list-decimal pl-4 text-xs text-slate-700 dark:text-slate-200 space-y-1",
										children: m.instructions.map((step, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: step }, i))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-amber-300/60 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: m.safetyNote })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 pt-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "text-[11px] font-semibold text-slate-600 dark:text-slate-300 block",
												children: ["Reflection: ", m.reflectionPrompt]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												value: missionDrafts[m.id] ?? store.completedMissions[m.id] ?? "",
												onChange: (e) => setMissionDrafts((prev) => ({
													...prev,
													[m.id]: e.target.value
												})),
												placeholder: "Write your real-world observation...",
												className: "w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[11px] text-slate-500",
													children: ["Reward: ", m.rewardLabel]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => completeMission(m.id),
													className: "px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer",
													children: isDone ? "Update Note" : "Complete Mission"
												})]
											})
										]
									})
								]
							}, m.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-bold text-slate-900 dark:text-white",
								children: "Bookmarked Discoveries"
							}), store.bookmarkedIds.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: "Bookmark topics inside Subject Studios to revisit them here."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-1.5 text-xs",
								children: store.bookmarkedIds.map((id) => {
									const item = DISCOVERY_ITEMS.find((x) => x.id === id);
									if (!item) return null;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-slate-800 dark:text-slate-100",
											children: item.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setActiveTab("studios");
												openDiscovery(item);
											},
											className: "text-indigo-600 dark:text-indigo-400 font-semibold cursor-pointer",
											children: "Open"
										})]
									}, id);
								})
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-bold text-slate-900 dark:text-white",
								children: "Recent Exploration History"
							}), store.history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: "Your explored studio topics and AI queries will appear here."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-1.5 text-xs",
								children: store.history.slice(0, 8).map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center justify-between gap-2 text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-1.5 last:border-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate font-medium",
										children: h.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-slate-400 shrink-0 uppercase",
										children: h.source
									})]
								}, h.id))
							})]
						})]
					})
				]
			})
		]
	});
};
export { DiscoveryUniverseView };
