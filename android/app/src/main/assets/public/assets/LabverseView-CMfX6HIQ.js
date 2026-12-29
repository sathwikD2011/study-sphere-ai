import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Bn as Clock, D as TriangleAlert, Dt as Microscope, Et as Minimize2, Fn as Cpu, Ft as Maximize2, Hn as ClipboardCheck, In as Copy, J as ShieldAlert, Kn as CircleQuestionMark, Mr as require_react, Nn as Download, Qn as ChevronDown, S as Upload, Sn as FileUp, Tr as Atom, U as Sigma, Xt as Layers, Y as Share2, Yn as ChevronUp, Z as Send, _ as VolumeX, bt as NotebookPen, ct as Plus, dr as Box, et as Save, g as WandSparkles, gr as BookOpen, jn as Eraser, k as Trash2, l as require_jsx_runtime, lt as Play, m as Wrench, mt as Pause, nt as RotateCcw, q as ShieldCheck, qn as CircleCheck, tn as ImagePlus, tt as RotateCw, v as Volume2, vn as FlaskConical, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { t as E } from "./vendor-pdf-Jli-gJ1J.js";
import { a as SurfaceCard, i as SectionHeading, n as MetricTile, o as WorkspaceTabs, r as PageHeader, t as EmptyState } from "./DesignSystem-C4yQRzn9.js";
import { B as Scene, D as MeshPhysicalMaterial, G as Vector2, H as SphereGeometry, K as Vector3, L as Raycaster, M as PerspectiveCamera, N as PlaneGeometry, O as MeshStandardMaterial, P as PointLight, R as RingGeometry, T as MeshBasicMaterial, U as TorusGeometry, W as TubeGeometry, a as AxesHelper, b as Group, f as Clock$1, g as DirectionalLight, h as CylinderGeometry, i as AmbientLight, l as CapsuleGeometry, m as ConeGeometry, o as BoxGeometry, p as Color, r as WebGLRenderer, t as OrbitControls, u as CatmullRomCurve3, w as Mesh, x as HemisphereLight, y as GridHelper, z as SRGBColorSpace } from "./OrbitControls-5LFhgEQM.js";
import { t as InteractiveStemSimulators } from "./InteractiveStemSimulators-CEZu-fE6.js";
// src/data/labverseCatalog.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var LAB_DOMAINS = [
	{
		id: "physics",
		title: "Physics Laboratory",
		shortTitle: "Physics Lab",
		subjectLabel: "Physics / Science",
		description: "Circuits, Ohm’s Law, optics, Snell’s refraction, gravity pendulum, magnetism & sound waves.",
		accentClass: "text-sky-600 dark:text-sky-400",
		badgeColor: "bg-sky-500/12 text-sky-700 dark:text-sky-300"
	},
	{
		id: "chemistry",
		title: "Chemistry Laboratory",
		shortTitle: "Chemistry Lab",
		subjectLabel: "Chemistry / Science",
		description: "pH indicators, mixing & precipitates, separation methods, reactivity, equation balancing & periodic table.",
		accentClass: "text-emerald-600 dark:text-emerald-400",
		badgeColor: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
	},
	{
		id: "biology",
		title: "Biology Laboratory",
		shortTitle: "Biology Lab",
		subjectLabel: "Biology / Science",
		description: "3D human organs, plant & animal cells, microscope slides, photosynthesis, genetics & ecosystems.",
		accentClass: "text-lime-600 dark:text-lime-400",
		badgeColor: "bg-lime-500/12 text-lime-700 dark:text-lime-300"
	},
	{
		id: "math",
		title: "Mathematics Laboratory",
		shortTitle: "Math Lab",
		subjectLabel: "Mathematics",
		description: "3D geometry solids, graph plotting, trigonometry unit circle, probability trials & coordinate geometry.",
		accentClass: "text-violet-600 dark:text-violet-400",
		badgeColor: "bg-violet-500/12 text-violet-700 dark:text-violet-300"
	},
	{
		id: "computer",
		title: "Computer Laboratory",
		shortTitle: "Computer Lab",
		subjectLabel: "Computer Science / IT",
		description: "Logic gates, binary switchboard, sorting algorithms, hardware explorer, networking & cyber safety.",
		accentClass: "text-amber-600 dark:text-amber-400",
		badgeColor: "bg-amber-500/12 text-amber-700 dark:text-amber-300"
	}
];
var LAB_EQUIPMENT_CATALOG = [
	{
		id: "eq_beaker",
		name: "Borosilicate Beaker (250 mL)",
		lab: "chemistry",
		use: "Holding, stirring, and gently mixing simulated aqueous solutions.",
		measurement: "Approximate volume graduations (±5%)",
		safetyTip: "Use heat-resistant glass and tongs during virtual heating."
	},
	{
		id: "eq_test_tube",
		name: "Test Tube & Rack",
		lab: "chemistry",
		use: "Comparing small-scale colour changes, gas evolution, and precipitates.",
		measurement: "Qualitative & comparative observation",
		safetyTip: "Always point mouth away from faces in real labs."
	},
	{
		id: "eq_cylinder",
		name: "Measuring Cylinder (100 mL)",
		lab: "chemistry",
		use: "Measuring liquid volumes accurately by reading the lower meniscus.",
		measurement: "1 mL least count",
		safetyTip: "Read strictly at eye level on a flat bench."
	},
	{
		id: "eq_thermometer",
		name: "Laboratory Thermometer",
		lab: "shared",
		use: "Tracking exothermic or endothermic temperature changes.",
		measurement: "°C (typical range −10 °C to 110 °C)",
		safetyTip: "Never stir solutions using a thermometer bulb."
	},
	{
		id: "eq_balance",
		name: "Electronic / Beam Balance",
		lab: "shared",
		use: "Measuring mass of solids before calculating density or stoichiometry.",
		measurement: "0.01 g – 0.1 g sensitivity",
		safetyTip: "Tare/zero before placing a sample tray."
	},
	{
		id: "eq_microscope",
		name: "Compound Microscope",
		lab: "biology",
		use: "Observing stained onion peel, cheek cells, stomata, and prepared slides.",
		measurement: "Total mag = eyepiece × objective (100×–400×)",
		safetyTip: "Start on low power before switching to high power."
	},
	{
		id: "eq_circuit_board",
		name: "DC Circuit Board & Breadboard",
		lab: "physics",
		use: "Connecting cells, resistors, switches, ammeter, and voltmeter.",
		measurement: "Amps (A), Volts (V), Ohms (Ω)",
		safetyTip: "Switch off supply before rewiring; avoid short circuits."
	},
	{
		id: "eq_optics_bench",
		name: "Optical Bench, Lenses & Mirrors",
		lab: "physics",
		use: "Forming real and virtual images to measure focal length.",
		measurement: "cm (object distance u, image distance v)",
		safetyTip: "Never look directly at bright sun or laser beams."
	},
	{
		id: "eq_magnet",
		name: "Bar Magnet & Compass Needle",
		lab: "physics",
		use: "Mapping magnetic field lines from North to South poles.",
		measurement: "Qualitative field direction & density",
		safetyTip: "Keep strong magnets away from sensitive electronics."
	},
	{
		id: "eq_ruler",
		name: "Metre Scale & Vernier Caliper",
		lab: "shared",
		use: "Measuring length, focal distances, and pendulum length accurately.",
		measurement: "1 mm (ruler) / 0.1 mm (vernier)",
		safetyTip: "Correct for zero error before recording readings."
	},
	{
		id: "eq_stand",
		name: "Retort Stand & Bosshead Clamp",
		lab: "shared",
		use: "Holding funnels, lenses, pendulums, or tubes steadily during trials.",
		measurement: "Rigid vertical support",
		safetyTip: "Balance heavy loads over the wide iron base."
	}
];
var LAB_SAFETY_CHECKLIST = [
	"Read every procedure step and objective before starting a virtual or school practical.",
	"Always wear safety goggles, apron, and gloves in physical chemistry labs.",
	"Never perform dangerous chemical, high-voltage electrical, open-flame, or biological experiments at home.",
	"All hazardous reactions in LABVERSE are safe educational simulations — not instructions for real-world replication.",
	"Record actual observed values honestly and report spills or broken glass to a teacher immediately in physical labs."
];
var LABVERSE_ACTIVITIES = [
	{
		id: "phy_ohms_law",
		title: "Ohm's Law & V–I Characteristic Curve",
		lab: "physics",
		simulatorId: "ohms_law",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"AP SSC",
			"TS SSC",
			"ICSE",
			"State Board"
		],
		classes: [
			"9",
			"10",
			"11",
			"12"
		],
		chapter: "Electricity",
		topic: "Ohm's Law (V = IR)",
		textbookRef: "CBSE Class 10 Science — Ch. 11 Activity 11.1 / AP SSC PS — Electric Current (verify edition)",
		activityType: "Practical Experiment",
		purpose: "Investigate the linear relationship between potential difference (V) and electric current (I) across a metallic resistor.",
		learningObjective: "Plot a V–I graph, compute resistance R = V/I, and verify ohmic behavior at constant temperature.",
		scientificConcept: "At constant temperature, current through a metallic conductor is directly proportional to potential difference across its ends (V ∝ I).",
		materials: [
			{
				name: "DC Battery / Cell Pack",
				purpose: "Provides adjustable potential difference across the circuit."
			},
			{
				name: "Resistor (Nichrome wire)",
				purpose: "Maintains nearly constant resistance across safe currents."
			},
			{
				name: "Ammeter (series)",
				purpose: "Measures electric current I flowing through the resistor."
			},
			{
				name: "Voltmeter (parallel)",
				purpose: "Measures potential difference V across the resistor ends."
			},
			{
				name: "Plug Key / Switch",
				purpose: "Opens circuit between readings to avoid heating."
			}
		],
		procedure: [
			{
				step: "Set resistor R (e.g., 10 Ω) and start with voltage V = 2 V.",
				explanation: "Establishes a clean baseline circuit without excessive current."
			},
			{
				step: "Close the switch and note ammeter reading I (in Amperes) and voltmeter reading V.",
				explanation: "Current starts flowing from + to − terminal (conventional direction)."
			},
			{
				step: "Increase voltage in steps (4 V, 6 V, 8 V, 10 V, 12 V) and record each pair.",
				explanation: "Generates multiple data points to test proportionality."
			},
			{
				step: "Calculate ratio V / I for each reading and observe the V–I graph slope.",
				explanation: "A constant ratio and straight line through the origin verify Ohm’s law."
			}
		],
		expectedObservations: [
			"As voltage doubles, current doubles proportionally.",
			"The ratio V / I remains constant and equals the resistance R (Ω).",
			"Power dissipated P = V × I increases quadratically with voltage."
		],
		observationColumns: [
			"Trial",
			"Voltage V (V)",
			"Current I (A)",
			"Resistance V/I (Ω)"
		],
		sampleRows: [
			[
				"1",
				"2",
				"0.20",
				"10.0"
			],
			[
				"2",
				"4",
				"0.40",
				"10.0"
			],
			[
				"3",
				"6",
				"0.60",
				"10.0"
			]
		],
		formula: "V = I × R   |   P = V × I = I²R",
		result: "Simulated readings show V ∝ I with a constant ratio R = V/I (ohmic conductor).",
		conclusion: "Electric current through a conductor at constant temperature is directly proportional to potential difference across its ends.",
		realLifeApplications: [
			"Fan speed regulators and dimmer switches",
			"Protecting LEDs with series resistors",
			"Designing safe household wiring ratings"
		],
		examPoints: [
			"Ammeter is always connected in series; voltmeter in parallel.",
			"Slope of V–I graph gives R; slope of I–V graph gives 1/R.",
			"Ohm’s law holds only when temperature stays constant."
		],
		safetyNotes: ["Never short-circuit a battery directly with a low-resistance wire.", "Switch off power between readings in a real lab to prevent wire overheating."],
		vivaQuestions: [
			{
				q: "Why is an ammeter connected in series?",
				a: "Because it has very low resistance and must carry the full circuit current to measure it."
			},
			{
				q: "What is the SI unit of resistance?",
				a: "Ohm (Ω), equal to 1 volt per ampere (1 V/A)."
			},
			{
				q: "Name a non-ohmic device.",
				a: "A diode or filament bulb (temperature changes its resistance)."
			}
		],
		faqs: [{
			q: "Why does current stop when the switch opens?",
			a: "Opening the switch introduces an air gap with effectively infinite resistance, breaking the closed loop."
		}],
		explanationLevels: {
			beginner: "Voltage is like water pressure pushing charges, and resistance is like a narrow pipe. More push gives more flow!",
			standard: "Ohm’s law states V = IR at constant temperature. Plotting V against I yields a straight line passing through the origin whose slope equals R.",
			advanced: "Microscopically, drift velocity v_d = (eEτ)/m gives J = σE, producing macroscopic resistance R = ρL/A; Joule heating raises T and breaks linearity in real filaments."
		}
	},
	{
		id: "phy_series_parallel",
		title: "Series & Parallel Resistor Networks",
		lab: "physics",
		simulatorId: "circuits_series_parallel",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"AP SSC",
			"TS SSC",
			"ICSE",
			"State Board"
		],
		classes: [
			"9",
			"10",
			"12"
		],
		chapter: "Electricity",
		topic: "Equivalent Resistance",
		textbookRef: "CBSE Class 10 Science — Ch. 11 Activities 11.4 & 11.5 (verify edition)",
		activityType: "Practical Experiment",
		purpose: "Compare equivalent resistance, current splitting, and voltage division in series vs. parallel resistor combinations.",
		learningObjective: "Verify R_s = R₁ + R₂ and 1/R_p = 1/R₁ + 1/R₂ interactively.",
		scientificConcept: "Series resistors share the same current and divide voltage; parallel resistors share the same voltage and divide current.",
		materials: [
			{
				name: "Two Resistors (R₁, R₂)",
				purpose: "Combined in series or parallel branches."
			},
			{
				name: "DC Battery",
				purpose: "Drives total current through the network."
			},
			{
				name: "Ammeter & Voltmeter",
				purpose: "Checks branch currents and node voltages."
			}
		],
		procedure: [
			{
				step: "Select Series mode and adjust R₁ and R₂.",
				explanation: "Charges must flow sequentially through both resistors."
			},
			{
				step: "Note total resistance R_eq and total current I.",
				explanation: "R_eq increases because path opposition adds up."
			},
			{
				step: "Switch to Parallel mode with the same R₁ and R₂.",
				explanation: "Creates two independent paths across the same voltage."
			},
			{
				step: "Compare I_total and R_eq between the two modes.",
				explanation: "Parallel R_eq is always smaller than the smallest individual resistor."
			}
		],
		expectedObservations: ["Series: R_eq = R₁ + R₂; voltage splits across each resistor.", "Parallel: 1/R_eq = 1/R₁ + 1/R₂; current splits inversely to resistance."],
		observationColumns: [
			"Mode",
			"R₁ (Ω)",
			"R₂ (Ω)",
			"R_eq (Ω)",
			"I_total (A)"
		],
		formula: "Series: R_s = R₁ + R₂   |   Parallel: R_p = (R₁R₂)/(R₁+R₂)",
		result: "Simulated measurements match the theoretical series and parallel equivalent resistance formulas.",
		conclusion: "Home appliances are wired in parallel so each receives full supply voltage and operates independently.",
		realLifeApplications: [
			"Domestic house wiring in parallel",
			"Decorative fairy lights often wired in series segments",
			"Voltage dividers in electronics"
		],
		examPoints: ["In parallel, total resistance is less than the smallest resistor.", "If one parallel branch fails, others keep working."],
		safetyNotes: ["Do not overload real parallel sockets with too many high-power appliances."],
		vivaQuestions: [{
			q: "Why are household bulbs wired in parallel?",
			a: "So each gets 220–240 V independently and turning one off does not switch off others."
		}],
		faqs: [{
			q: "Which arrangement draws more current from the same battery?",
			a: "Parallel, because its equivalent resistance is lower."
		}],
		explanationLevels: {
			beginner: "Series is a single-lane road (more traffic jam). Parallel opens extra lanes so more cars flow together!",
			standard: "In series, I is constant and V adds. In parallel, V is constant and branch currents add.",
			advanced: "Applies Kirchhoff’s Current Law (∑I = 0) at nodes and Voltage Law (∑V = 0) around closed loops."
		}
	},
	{
		id: "phy_optics_lens_mirror",
		title: "Convex Lens & Concave Mirror Image Formation",
		lab: "physics",
		simulatorId: "optics_lens_mirror",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"AP SSC",
			"TS SSC",
			"ICSE",
			"State Board"
		],
		classes: [
			"8",
			"9",
			"10",
			"12"
		],
		chapter: "Light – Reflection & Refraction",
		topic: "Lens & Mirror Formula",
		textbookRef: "CBSE Class 10 Science — Ch. 9 Activity 9.11 / AP SSC PS — Refraction at Curved Surfaces",
		activityType: "Practical Experiment",
		purpose: "Observe how image position, size, and nature (real/virtual, inverted/erect) change with object distance.",
		learningObjective: "Verify 1/f = 1/v − 1/u (lens) and ray diagrams interactively.",
		scientificConcept: "Principal rays passing through focus, optical centre, and parallel to principal axis intersect to locate the image.",
		materials: [
			{
				name: "Convex Lens / Concave Mirror",
				purpose: "Converges light rays to form real or virtual images."
			},
			{
				name: "Optical Bench with Scale",
				purpose: "Measures object distance u and image distance v."
			},
			{
				name: "Object & Screen",
				purpose: "Locates sharp real images on the screen."
			}
		],
		procedure: [
			{
				step: "Set focal length f (e.g., 15 cm).",
				explanation: "Fixes the optical power P = 1/f."
			},
			{
				step: "Drag object beyond 2f, at 2f, between f and 2f, and inside f.",
				explanation: "Reveals every textbook image-formation case."
			},
			{
				step: "Note magnification m and real/virtual status.",
				explanation: "Negative m means inverted real image; positive m means erect virtual image."
			}
		],
		expectedObservations: [
			"Beyond 2f: real, inverted, diminished image between f and 2f.",
			"At 2f: real, inverted, same-size image at 2f.",
			"Inside f: virtual, erect, magnified image on the same side."
		],
		observationColumns: [
			"Case",
			"u (cm)",
			"v (cm)",
			"m = v/u",
			"Nature"
		],
		formula: "Lens: 1/f = 1/v − 1/u   |   Mirror: 1/f = 1/v + 1/u   |   P = 1/f (m)",
		result: "Ray geometry and thin-lens calculation agree across all object positions.",
		conclusion: "A convex lens acts as a magnifying glass only when the object is placed within its focal length.",
		realLifeApplications: [
			"Camera & projector lenses",
			"Magnifying glasses",
			"Correcting hypermetropia (farsightedness)"
		],
		examPoints: ["By New Cartesian sign convention, u is always negative.", "Virtual images cannot be obtained on a screen."],
		safetyNotes: ["Never focus sunlight onto skin, eyes, or paper inside a physical lab unsupervised."],
		vivaQuestions: [{
			q: "What is the SI unit of lens power?",
			a: "Dioptre (D), equal to m⁻¹."
		}, {
			q: "Where should an object sit for a convex lens to give a same-size real image?",
			a: "At 2f (twice the focal length)."
		}],
		faqs: [{
			q: "Why does the image vanish when object is at f?",
			a: "Emergent rays become parallel and theoretically meet at infinity."
		}],
		explanationLevels: {
			beginner: "Move the candle closer to the lens: far away makes a tiny upside-down picture; very close acts like a giant magnifying glass!",
			standard: "Applying thin-lens equation 1/v − 1/u = 1/f accurately predicts real vs. virtual images and magnification m = v/u.",
			advanced: "Assumes paraxial rays and negligible lens thickness; real thick lenses show spherical and chromatic aberration."
		}
	},
	{
		id: "phy_refraction_snell",
		title: "Refraction of Light & Snell’s Law",
		lab: "physics",
		simulatorId: "refraction_snell",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"AP SSC",
			"TS SSC",
			"ICSE",
			"State Board"
		],
		classes: [
			"9",
			"10",
			"12"
		],
		chapter: "Light – Reflection & Refraction",
		topic: "Snell's Law & Refractive Index",
		textbookRef: "CBSE Class 10 Science — Ch. 9 Activity 9.10 (Glass Slab Refraction)",
		activityType: "Practical Experiment",
		purpose: "Measure angle of refraction r as light moves between media of different optical density.",
		learningObjective: "Verify n₁ sin θ₁ = n₂ sin θ₂ and observe Total Internal Reflection (TIR).",
		scientificConcept: "Light bends toward the normal when slowing down (entering denser medium) and away when speeding up.",
		materials: [{
			name: "Glass Slab / Water Tank Model",
			purpose: "Provides a clean optical boundary."
		}, {
			name: "Ray Source & Protractor",
			purpose: "Measures incident angle i and refracted angle r."
		}],
		procedure: [
			{
				step: "Select Air → Glass (n₁ = 1.00, n₂ = 1.50).",
				explanation: "Light travels slower in glass than air."
			},
			{
				step: "Sweep incident angle from 0° to 80° and read r.",
				explanation: "Check that sin(i) / sin(r) stays constant."
			},
			{
				step: "Reverse to Glass → Air to discover the critical angle (~41.8°).",
				explanation: "Beyond the critical angle, 100% of light reflects internally."
			}
		],
		expectedObservations: ["Light bends toward normal going Air → Glass.", "Above critical angle (dense → rare), TIR occurs."],
		observationColumns: [
			"n₁",
			"n₂",
			"Angle i (°)",
			"Angle r (°)",
			"sin i / sin r"
		],
		formula: "n₁ sin θ₁ = n₂ sin θ₂   |   sin θ_c = n₂ / n₁",
		result: "Simulated ratio sin(i)/sin(r) equals relative refractive index n₂/n₁.",
		conclusion: "Snell’s law governs bending across transparent boundaries and enables optical fibres via TIR.",
		realLifeApplications: [
			"Optical fibre internet cables",
			"Apparent depth of swimming pools",
			"Sparkling of diamonds"
		],
		examPoints: ["Angle of incidence is measured from the normal, not the surface."],
		safetyNotes: ["Do not aim real laser pointers at eyes or reflective mirrors."],
		vivaQuestions: [{
			q: "Does frequency of light change on refraction?",
			a: "No; speed and wavelength change, while frequency stays constant."
		}],
		faqs: [{
			q: "When does light not bend?",
			a: "When it strikes normally (θ₁ = 0°) or when n₁ = n₂."
		}],
		explanationLevels: {
			beginner: "Like a toy car entering mud at an angle, one wheel slows first so the car turns!",
			standard: "Refractive index n = c/v predicts bending ratio via Snell’s law n₁ sin i = n₂ sin r.",
			advanced: "Follows Fermat’s principle of least time and electromagnetic phase-velocity boundary conditions."
		}
	},
	{
		id: "phy_pendulum_gravity",
		title: "Simple Pendulum & Acceleration Due to Gravity (g)",
		lab: "physics",
		simulatorId: "pendulum_gravity",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"State Board"
		],
		classes: [
			"7",
			"9",
			"11"
		],
		chapter: "Gravitation & Oscillations",
		topic: "Time Period of a Simple Pendulum",
		textbookRef: "NCERT Class 7 / Class 11 Physics Practical — Simple Pendulum",
		activityType: "Practical Experiment",
		purpose: "Determine how pendulum length L and gravity g affect time period T (and verify mass independence).",
		learningObjective: "Verify T = 2π√(L/g) on Earth, Moon, and Mars simulations.",
		scientificConcept: "For small angles, restoring torque is proportional to displacement, giving Simple Harmonic Motion independent of bob mass.",
		materials: [{
			name: "Metal Bob & String",
			purpose: "Forms a compact mass on a near-massless suspension."
		}, {
			name: "Stopwatch & Metre Scale",
			purpose: "Measures 20 oscillations and effective length L."
		}],
		procedure: [
			{
				step: "Adjust length L and bob mass; start animation.",
				explanation: "Observe live swinging motion."
			},
			{
				step: "Compare T when mass changes vs. when length L quadruples.",
				explanation: "Mass does not change T; 4× length doubles T."
			},
			{
				step: "Switch planet gravity (Earth 9.8, Moon 1.62, Mars 3.71 m/s²).",
				explanation: "Lower gravity slows the swing significantly."
			}
		],
		expectedObservations: [
			"T increases as √L.",
			"Changing bob mass leaves T unchanged.",
			"Moon pendulum swings ~2.46× slower than Earth."
		],
		observationColumns: [
			"Length L (m)",
			"Gravity g (m/s²)",
			"Time Period T (s)",
			"T² (s²)"
		],
		formula: "T = 2π√(L / g)   |   g = 4π²L / T²",
		result: "Simulated oscillations follow T² ∝ L directly.",
		conclusion: "Time period depends on length and gravity, not on the mass of the bob.",
		realLifeApplications: [
			"Grandfather clocks",
			"Measuring local gravitational variations",
			"Seismograph principles"
		],
		examPoints: ["Time for 20 oscillations divided by 20 reduces human reaction error."],
		safetyNotes: ["Keep small oscillation angles (<15°) and secure the stand firmly."],
		vivaQuestions: [{
			q: "Why does a pendulum slow down on the Moon?",
			a: "Because g_Moon ≈ g_Earth / 6, so T increases by √6."
		}],
		faqs: [{
			q: "What is effective length L?",
			a: "Distance from point of suspension to the centre of the bob."
		}],
		explanationLevels: {
			beginner: "A longer swing takes longer to go back and forth; a heavier kid on the same swing takes the same time!",
			standard: "T = 2π√(L/g) shows T is proportional to √L and inversely proportional to √g.",
			advanced: "Uses small-angle approximation sin θ ≈ θ; large amplitudes introduce elliptic-integral period lengthening."
		}
	},
	{
		id: "phy_wave_sound",
		title: "Sound Waves: Frequency, Pitch, Amplitude & Loudness",
		lab: "physics",
		simulatorId: "wave_sound",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: [
			"8",
			"9",
			"11"
		],
		chapter: "Sound & Waves",
		topic: "Wave Equation v = fλ",
		textbookRef: "CBSE Class 9 Science — Sound (Characteristics of Sound Waves)",
		activityType: "Classroom Demonstration",
		purpose: "Visualize how changing frequency alters pitch/wavelength while amplitude alters loudness.",
		learningObjective: "Relate v = fλ and optionally hear a gentle Web Audio tone at the selected frequency.",
		scientificConcept: "Wave speed v in a given medium stays nearly constant, so frequency f and wavelength λ are inversely related.",
		materials: [{
			name: "Oscilloscope Visualizer",
			purpose: "Plots live displacement vs. position wave."
		}, {
			name: "Optional Tone Generator",
			purpose: "Demonstrates pitch difference audibly (muted by default)."
		}],
		procedure: [{
			step: "Slide frequency from 220 Hz to 880 Hz.",
			explanation: "More crests fit per metre → wavelength shrinks and pitch rises."
		}, {
			step: "Slide amplitude up and down.",
			explanation: "Wave height increases → louder sound without altering pitch."
		}],
		expectedObservations: ["Higher f gives shorter λ and higher pitch.", "Larger amplitude increases intensity (I ∝ A²)."],
		observationColumns: [
			"Frequency f (Hz)",
			"Amplitude",
			"Speed v (m/s)",
			"Wavelength λ (m)"
		],
		formula: "v = f × λ   |   T = 1 / f",
		result: "Simulated waveform demonstrates inverse relationship between frequency and wavelength.",
		conclusion: "Pitch depends on frequency; loudness depends on amplitude.",
		realLifeApplications: [
			"Musical instruments tuning",
			"Ultrasound medical imaging (>20 kHz)",
			"SONAR ocean depth mapping"
		],
		examPoints: ["Human audible range is roughly 20 Hz to 20,000 Hz."],
		safetyNotes: ["Keep speaker/headphone volume gentle when testing audible tones."],
		vivaQuestions: [{
			q: "Can sound travel in vacuum?",
			a: "No, sound is a mechanical wave requiring a material medium."
		}],
		faqs: [{
			q: "Does loudness change speed of sound?",
			a: "No, speed depends mainly on medium properties and temperature."
		}],
		explanationLevels: {
			beginner: "Fast wiggles = high squeaky pitch. Tall wiggles = loud volume!",
			standard: "Sound follows v = fλ (~343 m/s in 20 °C air). Doubling f halves λ.",
			advanced: "Sound waves in air are longitudinal compression-rarefaction pressure waves; intensity scales as A²f²."
		}
	},
	{
		id: "phy_magnet_field",
		title: "Magnetic Field Lines Around a Bar Magnet",
		lab: "physics",
		simulatorId: "magnet_field",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"State Board"
		],
		classes: [
			"6",
			"8",
			"10",
			"12"
		],
		chapter: "Magnetic Effects of Electric Current",
		topic: "Magnetic Field Mapping",
		textbookRef: "CBSE Class 10 Science — Ch. 12 Activities 12.2 & 12.3",
		activityType: "Observation Activity",
		purpose: "Explore how magnetic field vectors point outside and inside a bar magnet and test compass orientation.",
		learningObjective: "Map closed field loops from N → S outside and S → N inside, and see why field lines never cross.",
		scientificConcept: "Moving charges and magnetic dipoles produce vector fields strongest near the poles where lines crowd.",
		materials: [{
			name: "Bar Magnet (dipole)",
			purpose: "Creates predictable N–S magnetic field."
		}, {
			name: "Movable Compass Probe",
			purpose: "Aligns tangentially to the local field vector."
		}],
		procedure: [{
			step: "Drag or move the compass angle slider around the magnet.",
			explanation: "Watch the needle rotate tangent to the field line."
		}, {
			step: "Flip magnet polarity and re-test.",
			explanation: "Every field arrow reverses instantly."
		}],
		expectedObservations: ["Field lines emerge from North and enter South outside.", "Field strength is highest near both poles."],
		observationColumns: [
			"Probe Angle (°)",
			"Field Direction",
			"Relative Strength"
		],
		formula: "Dipole field B ∝ 1 / r³ (far field)",
		result: "Simulated compass needles form smooth closed loops without intersecting.",
		conclusion: "Two magnetic field lines never cross because a compass cannot point in two directions at one point.",
		realLifeApplications: [
			"Navigation compasses",
			"Electric motors & generators",
			"MRI scanners"
		],
		examPoints: ["Field lines are closed continuous curves."],
		safetyNotes: ["Keep strong magnets away from magnetic cards and sensitive implants."],
		vivaQuestions: [{
			q: "Why do magnetic field lines never intersect?",
			a: "At any intersection there would be two different directions of magnetic force, which is impossible."
		}],
		faqs: [{
			q: "Where is a bar magnet strongest?",
			a: "At its North and South poles."
		}],
		explanationLevels: {
			beginner: "Invisible arrows leap from the North pole and loop back into the South pole!",
			standard: "Compass probes align tangentially along smooth closed magnetic field lines concentrated at the poles.",
			advanced: "Gauss’s law for magnetism (∇·B = 0) guarantees absence of magnetic monopoles and closed field loops."
		}
	},
	{
		id: "chem_ph_indicators",
		title: "Acids, Bases & pH Indicators Lab",
		lab: "chemistry",
		simulatorId: "ph_indicators",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"AP SSC",
			"TS SSC",
			"ICSE",
			"State Board"
		],
		classes: [
			"7",
			"10",
			"11"
		],
		chapter: "Acids, Bases and Salts",
		topic: "pH Scale & Colour Indicators",
		textbookRef: "CBSE Class 10 Science — Ch. 2 Activities 2.1 & 2.11 (verify edition)",
		activityType: "Practical Experiment",
		purpose: "Test common simulated household and lab solutions with Litmus, Phenolphthalein, Methyl Orange, and Universal Indicator.",
		learningObjective: "Classify solutions as acidic (pH < 7), neutral (pH = 7), or basic (pH > 7) from indicator colour changes.",
		scientificConcept: "pH = −log₁₀[H⁺]. Indicators are weak organic dyes whose structure and colour shift with H⁺ concentration.",
		materials: [{
			name: "Test Tube Array",
			purpose: "Holds simulated lemon juice, vinegar, water, baking soda, soap, HCl, NaOH."
		}, {
			name: "Indicator Droppers",
			purpose: "Litmus, Phenolphthalein, Methyl Orange, Universal pH paper."
		}],
		procedure: [
			{
				step: "Select a test substance (e.g., Lemon Juice or Baking Soda).",
				explanation: "Loads its simulated pH value into the beaker."
			},
			{
				step: "Click each indicator dropper and record colour change.",
				explanation: "Observe distinct acid/base signatures."
			},
			{
				step: "Compare neutral pure water (pH 7.0) with strong acid and base.",
				explanation: "Confirms universal pH colour gradient."
			}
		],
		expectedObservations: [
			"Blue litmus turns red in acids; red litmus turns blue in bases.",
			"Phenolphthalein stays colourless in acids/neutral and turns pink in bases.",
			"Methyl orange turns red in acids and yellow in bases."
		],
		observationColumns: [
			"Solution",
			"pH",
			"Litmus",
			"Phenolphthalein",
			"Nature"
		],
		sampleRows: [
			[
				"Lemon juice",
				"2.2",
				"Red",
				"Colourless",
				"Acidic"
			],
			[
				"Pure water",
				"7.0",
				"No change",
				"Colourless",
				"Neutral"
			],
			[
				"Soap solution",
				"9.5",
				"Blue",
				"Pink",
				"Basic"
			]
		],
		formula: "pH = −log₁₀[H⁺]   |   pH + pOH = 14 (at 25 °C)",
		result: "Simulated indicator colours match standard textbook acid-base behaviour.",
		conclusion: "Indicators provide fast visual identification of acidic, neutral, and basic solutions.",
		realLifeApplications: [
			"Testing soil pH for farming",
			"Checking swimming pool safety",
			"Antacids relieving excess stomach acid"
		],
		examPoints: ["Acidic pH is < 7, neutral = 7, basic > 7.", "Always add acid slowly to water, never water to concentrated acid."],
		safetyNotes: ["All chemicals here are virtual simulations. Do NOT handle strong acids or bases (HCl, NaOH) outside supervised school labs."],
		vivaQuestions: [{
			q: "What colour does phenolphthalein show in NaOH?",
			a: "Pink (magenta) in basic solution."
		}, {
			q: "What is the approximate pH of pure water at 25 °C?",
			a: "7.0 (neutral)."
		}],
		faqs: [{
			q: "Is pH 2 ten times stronger than pH 3?",
			a: "Yes, the pH scale is logarithmic (10× change in [H⁺] per unit)."
		}],
		explanationLevels: {
			beginner: "Sour things like lemon are acids (turn blue litmus red). Soapy things are bases (turn red litmus blue)!",
			standard: "pH measures hydrogen ion concentration logarithmically from 0 to 14; indicators change colour across specific pH thresholds.",
			advanced: "Indicator equilibrium HIn ⇌ H⁺ + In⁻ shifts by Le Chatelier’s principle, changing light absorption near pH ≈ pK_a."
		}
	},
	{
		id: "chem_mixing_reactions",
		title: "Virtual Mixing, Colour Change, Gas & Precipitate Lab",
		lab: "chemistry",
		simulatorId: "chem_mixing",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"AP SSC",
			"TS SSC",
			"ICSE",
			"State Board"
		],
		classes: [
			"8",
			"9",
			"10",
			"11"
		],
		chapter: "Chemical Reactions and Equations",
		topic: "Observations of Chemical Change",
		textbookRef: "CBSE Class 10 Science — Ch. 1 Activities 1.2, 1.3 & Ch. 2 Neutralization",
		activityType: "Practical Experiment",
		purpose: "Safely mix simulated reagents to observe precipitates, effervescence (gas), colour shifts, and temperature change.",
		learningObjective: "Identify chemical reactions using the 4 textbook clues: colour change, precipitate, gas, and heat change.",
		scientificConcept: "Chemical reactions rearrange bonds to form new substances with distinct solubility, colour, and enthalpy.",
		materials: [{
			name: "Two Reagent Bottles",
			purpose: "Select Reactant A and Reactant B safely."
		}, {
			name: "250 mL Beaker & Thermometer",
			purpose: "Observes mixture state, precipitate settling, and ΔT."
		}],
		procedure: [
			{
				step: "Mix HCl + NaOH and watch the thermometer rise.",
				explanation: "Exothermic neutralization produces NaCl + H₂O + heat."
			},
			{
				step: "Mix BaCl₂ + Na₂SO₄ to see white precipitate.",
				explanation: "Double displacement forms insoluble BaSO₄."
			},
			{
				step: "Mix CuSO₄ + Fe (simulated displacement).",
				explanation: "Blue solution shifts toward pale green as iron displaces copper."
			},
			{
				step: "Mix Acid + Baking Soda to observe CO₂ bubbles.",
				explanation: "Effervescence confirms gas evolution."
			}
		],
		expectedObservations: [
			"Neutralization raises solution temperature.",
			"BaCl₂ + Na₂SO₄ forms white precipitate.",
			"CuSO₄ + Fe turns pale green with reddish Cu deposit."
		],
		observationColumns: [
			"Reactant A",
			"Reactant B",
			"Visual Change",
			"Gas / Precipitate",
			"ΔT"
		],
		formula: "Double Displacement: AB + CD → AD + CB",
		result: "Simulated reactions display scientifically expected colour, gas, precipitate, and thermal changes.",
		conclusion: "Observable physical changes combined with new chemical products confirm a chemical reaction.",
		realLifeApplications: [
			"Limewater test for CO₂",
			"Water softening via precipitation",
			"Antacid neutralization"
		],
		examPoints: ["Balanced equations obey the Law of Conservation of Mass."],
		safetyNotes: ["Simulated only. Never mix unknown household chemicals or strong acids at home."],
		vivaQuestions: [{
			q: "What is a precipitate?",
			a: "An insoluble solid formed when two aqueous solutions react."
		}],
		faqs: [{
			q: "Why does temperature rise in neutralization?",
			a: "Formation of water from H⁺ and OH⁻ releases exothermic enthalpy."
		}],
		explanationLevels: {
			beginner: "When new bubbles, solids, colours, or warmth appear after mixing, a brand-new substance was made!",
			standard: "Reactions fall into combination, decomposition, displacement, double displacement, and neutralization categories.",
			advanced: "Precipitation obeys K_sp solubility product thresholds; enthalpy change ΔH < 0 indicates exothermic reaction."
		}
	},
	{
		id: "chem_separation",
		title: "Separation Techniques: Filtration, Evaporation & Distillation",
		lab: "chemistry",
		simulatorId: "chem_separation",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"State Board"
		],
		classes: [
			"6",
			"7",
			"9"
		],
		chapter: "Is Matter Around Us Pure?",
		topic: "Separating Mixtures",
		textbookRef: "CBSE Class 9 Science — Ch. 2 Activities (Filtration / Distillation)",
		activityType: "Observation Activity",
		purpose: "Choose the right separation technique based on particle size, solubility, magnetic property, or boiling point.",
		learningObjective: "Match mixtures (sand+water, salt+water, iron+sand, ink) to correct physical separation methods.",
		scientificConcept: "Components of a mixture retain their physical properties, allowing separation without chemical change.",
		materials: [
			{
				name: "Funnel & Filter Paper",
				purpose: "Retains insoluble solids (residue)."
			},
			{
				name: "Distillation Flask Model",
				purpose: "Separates liquids with different boiling points."
			},
			{
				name: "Magnet Bar",
				purpose: "Pulls magnetic iron filings from sand."
			}
		],
		procedure: [{
			step: "Select a mixture from the bench.",
			explanation: "Examines solubility, magnetism, and boiling points."
		}, {
			step: "Pick a separation method and run the simulation.",
			explanation: "Wrong methods show why separation fails; right method yields pure fractions."
		}],
		expectedObservations: [
			"Sand stays as residue on filter paper.",
			"Salt remains after water evaporates.",
			"Distillation recovers both water and solute."
		],
		observationColumns: [
			"Mixture",
			"Method Chosen",
			"Property Used",
			"Outcome"
		],
		formula: "Physical separation — no new bonds formed",
		result: "Pure components are recovered when the physical property matches the technique.",
		conclusion: "Selecting separation methods depends on solubility, particle size, magnetism, or boiling point.",
		realLifeApplications: [
			"Drinking water filtration plants",
			"Desalination of seawater",
			"Separating crude oil fractions"
		],
		examPoints: ["Evaporation recovers only the solid; distillation recovers liquid too."],
		safetyNotes: ["Never heat flammable solvents over open flames in physical labs."],
		vivaQuestions: [{
			q: "Which method separates salt from seawater while keeping pure water?",
			a: "Simple distillation."
		}],
		faqs: [{
			q: "Can filtration separate dissolved salt?",
			a: "No, salt ions pass right through filter paper pores."
		}],
		explanationLevels: {
			beginner: "Sand gets stuck in a strainer, magnets grab iron, and boiling water turns to steam leaving salt behind!",
			standard: "Physical mixtures are separated via filtration, magnetic separation, evaporation, crystallization, or distillation.",
			advanced: "Fractional distillation leverages vapour-liquid equilibrium stages (Raoult’s law) for close-boiling liquids."
		}
	},
	{
		id: "chem_reactivity",
		title: "Metals & Non-Metals Reactivity Series",
		lab: "chemistry",
		simulatorId: "chem_reactivity",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: [
			"8",
			"10",
			"12"
		],
		chapter: "Metals and Non-Metals",
		topic: "Displacement & Reactivity Order",
		textbookRef: "CBSE Class 10 Science — Ch. 3 Activities 3.11 & 3.12",
		activityType: "Practical Experiment",
		purpose: "Test which metals displace other metals from salt solutions and compare reactivity rank.",
		learningObjective: "Verify K > Na > Ca > Mg > Al > Zn > Fe > Pb > H > Cu > Ag > Au via displacement trials.",
		scientificConcept: "A more reactive metal loses electrons more readily (oxidizes) and displaces a less reactive metal ion from solution.",
		materials: [{
			name: "Metal Strips (Zn, Fe, Cu, Ag)",
			purpose: "Tested as reducing agents."
		}, {
			name: "Salt Solutions (ZnSO₄, FeSO₄, CuSO₄, AgNO₃)",
			purpose: "Provides competing metal ions."
		}],
		procedure: [{
			step: "Select a metal strip and dip it into a salt solution.",
			explanation: "Checks relative standard reactivity."
		}, {
			step: "Observe whether displacement occurs and note colour/deposit.",
			explanation: "Reaction happens ONLY if strip metal > solution metal."
		}],
		expectedObservations: [
			"Zn displaces Fe and Cu.",
			"Fe displaces Cu, not Zn.",
			"Cu displaces Ag, not Fe or Zn."
		],
		observationColumns: [
			"Metal Strip",
			"Salt Solution",
			"Reaction?",
			"Observation"
		],
		formula: "Zn(s) + CuSO₄(aq) → ZnSO₄(aq) + Cu(s)",
		result: "Simulated displacement matrix confirms order Zn > Fe > Cu > Ag.",
		conclusion: "More reactive metals displace less reactive metals from aqueous salt solutions.",
		realLifeApplications: [
			"Galvanizing iron with zinc",
			"Thermite welding",
			"Metal extraction from ores"
		],
		examPoints: ["Hydrogen is included in the series to predict reaction with dilute acids."],
		safetyNotes: ["Alkali metals (Na, K) react violently with water — simulate only, never test at home."],
		vivaQuestions: [{
			q: "Why cannot copper displace zinc from ZnSO₄?",
			a: "Copper is less reactive than zinc."
		}],
		faqs: [{
			q: "Which metal is least reactive here?",
			a: "Gold (Au) and Silver (Ag) sit near the bottom."
		}],
		explanationLevels: {
			beginner: "A stronger metal pushes a weaker metal out of its liquid home and takes its seat!",
			standard: "Displacement proceeds when the solid metal sits higher in the reactivity series than the dissolved cation.",
			advanced: "Governed by standard reduction potentials E°: reaction is spontaneous when E°_cell = E°_cathode − E°_anode > 0."
		}
	},
	{
		id: "chem_equation_balancer",
		title: "Interactive Chemical Equation Balancer",
		lab: "chemistry",
		simulatorId: "equation_balancer",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: [
			"8",
			"9",
			"10",
			"11"
		],
		chapter: "Chemical Reactions and Equations",
		topic: "Balancing Equations",
		textbookRef: "CBSE Class 10 Science — Ch. 1 Balancing Practice",
		activityType: "Observation Activity",
		purpose: "Balance stoichiometric coefficients interactively while tracking exact left vs. right atom counts.",
		learningObjective: "Apply the Law of Conservation of Mass by balancing H₂O, Fe+H₂O, Haber NH₃, and Methane combustion.",
		scientificConcept: "Atoms are neither created nor destroyed in a chemical reaction; only coefficients (never subscripts) change.",
		materials: [{
			name: "Interactive Atom Counter Board",
			purpose: "Shows live LHS vs RHS counts per element."
		}],
		procedure: [{
			step: "Pick a chemical equation.",
			explanation: "Displays unbalanced reactants and products."
		}, {
			step: "Adjust coefficients until every element matches on both sides.",
			explanation: "Turns green when balanced."
		}],
		expectedObservations: ["Total atoms of every element match LHS = RHS when balanced."],
		observationColumns: [
			"Equation",
			"Balanced Form",
			"Check"
		],
		formula: "∑ atoms (Reactants) = ∑ atoms (Products)",
		result: "Atom balance verifies conservation of mass.",
		conclusion: "Never alter chemical subscripts when balancing equations.",
		realLifeApplications: [
			"Pharmaceutical yield calculation",
			"Fuel combustion efficiency",
			"Industrial ammonia synthesis"
		],
		examPoints: ["Always balance metals first, then non-metals, then H and O last."],
		safetyNotes: ["Digital simulation — safe for unlimited practice."],
		vivaQuestions: [{
			q: "Why must chemical equations be balanced?",
			a: "To obey the Law of Conservation of Mass."
		}],
		faqs: [{
			q: "Can I change H₂O to H₂O₂ to balance O?",
			a: "No! Changing subscripts changes the chemical substance itself."
		}],
		explanationLevels: {
			beginner: "Balance both sides like a seesaw so every atom type has the exact same count!",
			standard: "Adjust stoichiometric coefficients to equalize atom counts on reactant and product sides.",
			advanced: "Solved systematically using linear algebra null-space vectors of the stoichiometric matrix."
		}
	},
	{
		id: "chem_periodic_table",
		title: "Interactive Periodic Table & Trends Explorer",
		lab: "chemistry",
		simulatorId: "periodic_table",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: [
			"9",
			"10",
			"11",
			"12"
		],
		chapter: "Periodic Classification of Elements",
		topic: "Groups, Periods & Properties",
		textbookRef: "Modern Periodic Table (IUPAC Reference — verify class syllabus)",
		activityType: "Observation Activity",
		purpose: "Explore elements 1–20 + key transition elements, electron shells, metals vs. non-metals, and periodic trends.",
		learningObjective: "Identify atomic number, mass, category, and shell configuration interactively.",
		scientificConcept: "Properties of elements are periodic functions of their atomic number (Z).",
		materials: [{
			name: "Interactive Element Grid",
			purpose: "Click any element to inspect properties and Bohr shell model."
		}],
		procedure: [{
			step: "Click elements across Period 2 (Li → Ne).",
			explanation: "Watch valence electrons climb from 1 to 8."
		}, {
			step: "Click down Group 1 (H, Li, Na, K).",
			explanation: "Notice identical valence electron count (1)."
		}],
		expectedObservations: ["Atomic radius decreases across a period and increases down a group.", "Same group elements share similar chemical reactivity."],
		observationColumns: [
			"Element",
			"Z",
			"Shell Config",
			"Category"
		],
		formula: "Max electrons in shell n = 2n²",
		result: "Periodic trends align cleanly with electron shell filling.",
		conclusion: "Atomic number and valence electrons explain element families and bonding.",
		realLifeApplications: [
			"Selecting semiconductors (Si)",
			"Noble gases in lighting (Ne, Ar)",
			"Battery materials (Li)"
		],
		examPoints: ["Periods = number of shells; Group ≈ valence electrons (main groups)."],
		safetyNotes: ["Conceptual reference — safe for all learners."],
		vivaQuestions: [{
			q: "Who proposed the Modern Periodic Law?",
			a: "Henry Moseley (properties depend on atomic number)."
		}],
		faqs: [{
			q: "Why are noble gases unreactive?",
			a: "They have completely filled outer valence shells."
		}],
		explanationLevels: {
			beginner: "Elements in the same column are cousins with matching outer electrons!",
			standard: "Modern Periodic Law arranges elements by increasing Z so valence trends repeat each period.",
			advanced: "Periodicity arises from quantized s, p, d, f orbital filling governed by Aufbau, Pauli, and Hund rules."
		}
	},
	{
		id: "bio_human_body",
		title: "Interactive 3D Human Body & Organ Systems Explorer",
		lab: "biology",
		simulatorId: "human_body",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: [
			"6",
			"7",
			"10",
			"11"
		],
		chapter: "Life Processes",
		topic: "Human Heart, Lungs, Brain, Kidney & Digestive System",
		textbookRef: "CBSE Class 10 Science — Ch. 5 Life Processes (Non-graphic 3D Alternative)",
		activityType: "Model / Diagram",
		purpose: "Safely explore human organs and double circulation without graphic dissection.",
		learningObjective: "Identify organ functions, blood circulation pathway, and key board-diagram labels.",
		scientificConcept: "Specialized organs work in coordinated systems (circulatory, respiratory, nervous, excretory, digestive) to sustain homeostasis.",
		materials: [{
			name: "3D Non-Graphic Organ Model",
			purpose: "Interactive safe educational alternative to dissection."
		}],
		procedure: [{
			step: "Select Heart, Lungs, Brain, Kidney, or Stomach.",
			explanation: "Highlights its role, input/output, and linked system."
		}, {
			step: "Inspect the animated heartbeat / oxygen circulation flow.",
			explanation: "Traces deoxygenated vs. oxygenated blood paths."
		}],
		expectedObservations: ["Heart pumps oxygen-poor blood to lungs and oxygen-rich blood to body (double circulation)."],
		observationColumns: [
			"Organ",
			"System",
			"Main Function",
			"Key Label"
		],
		formula: "Cardiac Output = Heart Rate × Stroke Volume",
		result: "Students map each major organ to its textbook system and physiological role.",
		conclusion: "Four-chambered heart prevents mixing of oxygenated and deoxygenated blood.",
		realLifeApplications: [
			"Understanding pulse & blood pressure",
			"Respiratory health & exercise",
			"Kidney dialysis concepts"
		],
		examPoints: ["Left ventricle has the thickest muscular wall.", "Nephron is the structural unit of the kidney."],
		safetyNotes: ["Non-graphic educational model — no real dissection required."],
		vivaQuestions: [{
			q: "Why do humans have double circulation?",
			a: "To keep oxygenated and deoxygenated blood separate for high energy efficiency."
		}],
		faqs: [{
			q: "Which vessel carries oxygenated blood from lungs to heart?",
			a: "Pulmonary vein."
		}],
		explanationLevels: {
			beginner: "Your heart is a twin pump: one side sends blood to grab fresh air in the lungs, the other pushes it to your whole body!",
			standard: "Double circulation passes blood through the heart twice per full cycle: pulmonary circuit and systemic circuit.",
			advanced: "Driven by SA/AV node electrical depolarization and one-way pressure-actuated AV and semilunar valves."
		}
	},
	{
		id: "bio_cell_explorer",
		title: "Plant Cell vs. Animal Cell Explorer",
		lab: "biology",
		simulatorId: "cell_explorer",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: [
			"6",
			"8",
			"9",
			"11"
		],
		chapter: "The Fundamental Unit of Life",
		topic: "Cell Organelles & Comparison",
		textbookRef: "CBSE Class 9 Science — Ch. 5 (Plant & Animal Cell Study)",
		activityType: "Model / Diagram",
		purpose: "Compare organelles in plant and animal cells by selecting individual parts to learn their exact function.",
		learningObjective: "Distinguish cell wall, chloroplasts, and large central vacuole (plant) vs. flexible membrane and centrioles (animal).",
		scientificConcept: "Eukaryotic cells compartmentalize functions inside membrane-bound organelles.",
		materials: [{
			name: "Interactive Plant/Animal Cell Toggle",
			purpose: "Click organelles to inspect role."
		}],
		procedure: [{
			step: "Toggle between Plant Cell and Animal Cell.",
			explanation: "Highlights unique plant vs. animal structures."
		}, {
			step: "Click Nucleus, Mitochondria, Chloroplast, Cell Wall, Vacuole, Golgi, ER.",
			explanation: "Shows concise function and exam keyword."
		}],
		expectedObservations: ["Cell wall and chloroplasts appear only in plant cells.", "Animal cells lack a rigid cell wall."],
		observationColumns: [
			"Organelle",
			"Plant Cell",
			"Animal Cell",
			"Function"
		],
		formula: "Cell Theory: All living organisms are made of cells",
		result: "Interactive comparison cleanly separates plant and animal cell traits.",
		conclusion: "Organelle differences reflect autotrophic plant structure vs. motile animal lifestyle.",
		realLifeApplications: [
			"Osmosis in food preservation",
			"Microscopy diagnostics",
			"Biotechnology & genetic engineering"
		],
		examPoints: ["Mitochondria = powerhouse (ATP).", "Ribosomes synthesize proteins."],
		safetyNotes: ["Digital model — safe for all classes."],
		vivaQuestions: [{
			q: "Which organelle is called the powerhouse of the cell?",
			a: "Mitochondria, because it generates ATP via cellular respiration."
		}],
		faqs: [{
			q: "Why do plant cells have a rigid cell wall?",
			a: "Made of cellulose, it gives structural support and prevents bursting in hypotonic water."
		}],
		explanationLevels: {
			beginner: "A cell is like a tiny city: the nucleus is the boss, mitochondria are power plants, and chloroplasts are solar kitchens!",
			standard: "Eukaryotic organelles divide metabolic labour efficiently; plant cells uniquely contain cellulose wall, plastids, and large vacuole.",
			advanced: "Endosymbiotic theory explains double membranes and circular DNA inside mitochondria and chloroplasts."
		}
	},
	{
		id: "bio_microscope_lab",
		title: "Virtual Compound Microscope & Slide Lab",
		lab: "biology",
		simulatorId: "microscope_lab",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: [
			"8",
			"9",
			"10",
			"11"
		],
		chapter: "Fundamental Unit of Life / Tissues",
		topic: "Onion Peel, Cheek Cells & Stomata Slides",
		textbookRef: "CBSE Class 9 Ch. 5 Activities 5.1 & 5.2 / Class 10 Stomata Peel",
		activityType: "Practical Experiment",
		purpose: "Practice focusing a virtual microscope (coarse/fine focus, magnification 100×–400×, lighting) on standard textbook slides.",
		learningObjective: "Identify rectangular onion cells, irregular cheek cells, kidney-shaped guard cells (stomata), and Spirogyra.",
		scientificConcept: "Total magnification equals eyepiece power multiplied by objective lens power; sharp focus depends on focal plane alignment.",
		materials: [{
			name: "Compound Microscope",
			purpose: "Magnifies transparent stained specimens."
		}, {
			name: "Prepared Slides",
			purpose: "Onion peel, cheek cells, leaf stomata, Spirogyra."
		}],
		procedure: [
			{
				step: "Pick a textbook slide (e.g., Onion Peel or Stomata).",
				explanation: "Loads the stained specimen under the lens."
			},
			{
				step: "Adjust magnification (100×, 200×, 400×) and Focus slider until blur disappears.",
				explanation: "Simulates coarse and fine knob adjustment."
			},
			{
				step: "Adjust light intensity for best contrast.",
				explanation: "Reveals nuclei, cell walls, or stomatal pores clearly."
			}
		],
		expectedObservations: ["Onion peel shows tight brick-like cells with walls and nuclei.", "Stomata show bean-shaped guard cells surrounding pores."],
		observationColumns: [
			"Slide",
			"Magnification",
			"Key Visible Feature"
		],
		formula: "Total Magnification = Eyepiece × Objective",
		result: "Proper focusing yields crisp cellular structures suitable for labelled drawing.",
		conclusion: "Staining + low-to-high power focusing make microscopic structures clearly visible.",
		realLifeApplications: [
			"Pathology blood & tissue tests",
			"Water quality microbiology",
			"Botany research"
		],
		examPoints: ["Safranin stains plant cell walls pink; methylene blue stains animal cheek cells."],
		safetyNotes: ["Real glass coverslips are sharp; handle slides carefully in school labs."],
		vivaQuestions: [{
			q: "Why do we use safranin stain on onion peel?",
			a: "To colour transparent cell walls and nuclei for clearer contrast."
		}],
		faqs: [{
			q: "What controls gas exchange in leaves?",
			a: "Stomata pores regulated by guard cells."
		}],
		explanationLevels: {
			beginner: "Turn the focus knob slowly until the blurry stained cells pop into crisp focus!",
			standard: "Start at low power (100×) with coarse focus, centre specimen, then move to high power (400×) with fine focus.",
			advanced: "Resolution limit follows Abbe’s equation d = λ / (2 NA), explaining why light microscopes cannot resolve viruses."
		}
	},
	{
		id: "bio_photosynthesis",
		title: "Photosynthesis Limiting Factors Simulator",
		lab: "biology",
		simulatorId: "photosynthesis",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: [
			"7",
			"10",
			"11"
		],
		chapter: "Life Processes",
		topic: "Light, CO₂ & Temperature Effects on O₂ Bubbles",
		textbookRef: "CBSE Class 10 Life Processes / AP SSC Nutrition (Hydrilla/Light Activity)",
		activityType: "Practical Experiment",
		purpose: "Measure simulated oxygen bubble rate from an aquatic plant as light intensity, CO₂, and temperature vary.",
		learningObjective: "Identify limiting factors and explain why extreme heat slows photosynthesis.",
		scientificConcept: "Chlorophyll captures light to convert CO₂ and H₂O into glucose and O₂; enzymes denature above optimal temperature.",
		materials: [{
			name: "Aquatic Plant & Light Lamp Simulator",
			purpose: "Counts O₂ bubbles emitted per minute."
		}],
		procedure: [
			{
				step: "Increase light intensity from 0% to 100%.",
				explanation: "Bubble rate rises then plateaus when CO₂ becomes limiting."
			},
			{
				step: "Raise CO₂ concentration and observe the new plateau.",
				explanation: "Confirms Blackman’s Law of Limiting Factors."
			},
			{
				step: "Push temperature past 42 °C.",
				explanation: "Enzyme denaturation drops photosynthetic rate sharply."
			}
		],
		expectedObservations: [
			"Rate rises with light up to plateau.",
			"No light produces zero O₂ bubbles.",
			"High heat (>42 °C) slows rate."
		],
		observationColumns: [
			"Light (%)",
			"CO₂ (%)",
			"Temp (°C)",
			"O₂ Bubbles/min"
		],
		formula: "6CO₂ + 12H₂O —(light, chlorophyll)→ C₆H₁₂O₆ + 6O₂ + 6H₂O",
		result: "Simulated bubble rate reflects limiting-factor and enzyme-temperature curves.",
		conclusion: "Photosynthesis depends simultaneously on light, CO₂, water, chlorophyll, and optimal temperature.",
		realLifeApplications: [
			"Greenhouse crop optimization",
			"Global carbon cycle",
			"Oxygen generation by forests & algae"
		],
		examPoints: ["Light reaction splits water (photolysis); dark reaction fixes CO₂."],
		safetyNotes: ["Safe virtual aquatic setup."],
		vivaQuestions: [{
			q: "Which gas is released during photosynthesis?",
			a: "Oxygen (O₂), derived from splitting water molecules."
		}],
		faqs: [{
			q: "Why does rate stop increasing even with brighter light?",
			a: "Another factor such as CO₂ concentration or temperature becomes the limiting factor."
		}],
		explanationLevels: {
			beginner: "Plants drink water, breathe CO₂, soak up sunlight, and bubble out fresh oxygen!",
			standard: "Light intensity, CO₂ availability, and temperature jointly control photosynthetic enzyme speed.",
			advanced: "Blackman’s limiting factor model interacts with RuBisCO carboxylation kinetics and thermal enzyme denaturation."
		}
	},
	{
		id: "bio_genetics_punnett",
		title: "Mendel’s Heredity & Punnett Square Lab",
		lab: "biology",
		simulatorId: "genetics_punnett",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: ["10", "12"],
		chapter: "Heredity",
		topic: "Monohybrid Cross & Dominant/Recessive Traits",
		textbookRef: "CBSE Class 10 Science — Ch. 8 Heredity (Mendel Pea Experiment)",
		activityType: "Observation Activity",
		purpose: "Cross pea plant parent genotypes (TT, Tt, tt) and calculate offspring genotype and phenotype ratios.",
		learningObjective: "Verify F₁ (all tall from TT × tt) and F₂ (3:1 phenotype, 1:2:1 genotype from Tt × Tt) ratios.",
		scientificConcept: "Diploid parents segregate alleles equally into gametes during meiosis and recombine randomly at fertilization.",
		materials: [{
			name: "Interactive 2×2 Punnett Square",
			purpose: "Crosses parent allele pairs visually."
		}],
		procedure: [{
			step: "Select Parent 1 = Tt and Parent 2 = Tt.",
			explanation: "Sets up classic F₁ × F₁ monohybrid cross."
		}, {
			step: "Read the 4 boxes for genotype and phenotype percentages.",
			explanation: "1 TT : 2 Tt : 1 tt → 75% Tall : 25% Dwarf."
		}],
		expectedObservations: ["TT × tt gives 100% Tall (Tt).", "Tt × Tt gives 3:1 Tall:Dwarf phenotype ratio."],
		observationColumns: [
			"Parent 1",
			"Parent 2",
			"Genotypes",
			"Phenotype Ratio"
		],
		formula: "F₂ Phenotype = 3:1   |   F₂ Genotype = 1:2:1",
		result: "Simulated Punnett squares produce exact Mendelian probabilities.",
		conclusion: "Recessive traits reappear in F₂ generation without blending.",
		realLifeApplications: [
			"Genetic counseling",
			"Selective crop breeding",
			"Blood-group inheritance checks"
		],
		examPoints: ["Dominant allele masks recessive allele in heterozygous (Tt) state."],
		safetyNotes: ["Conceptual genetics simulator."],
		vivaQuestions: [{
			q: "What is the genotypic ratio of a monohybrid F₂ cross?",
			a: "1 TT : 2 Tt : 1 tt."
		}],
		faqs: [{
			q: "If two tall plants produce a dwarf child, what are their genotypes?",
			a: "Both must be heterozygous (Tt)."
		}],
		explanationLevels: {
			beginner: "Parents pass one gene letter each like flipping two coins; big T wins over little t!",
			standard: "Mendel’s Law of Segregation explains why recessive traits skip a generation and return in a 3:1 ratio.",
			advanced: "Independent assortment (9:3:3:1 dihybrid) applies to unlinked loci; linkage and epistasis modify ideal ratios."
		}
	},
	{
		id: "bio_ecosystem_web",
		title: "Ecosystem Food Chain & 10% Energy Flow",
		lab: "biology",
		simulatorId: "ecosystem_web",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: [
			"7",
			"8",
			"10",
			"12"
		],
		chapter: "Our Environment",
		topic: "Trophic Levels & 10% Law",
		textbookRef: "CBSE Class 10 Science — Ch. 13 Our Environment",
		activityType: "Observation Activity",
		purpose: "Adjust producer energy and trophic chain links to see why only ~10% of energy passes to the next level.",
		learningObjective: "Calculate energy available at producer, herbivore, primary carnivore, and apex predator levels.",
		scientificConcept: "Around 90% of energy at each trophic level is used for respiration, movement, and heat loss.",
		materials: [{
			name: "Interactive Energy Pyramid",
			purpose: "Calculates energy transfer live."
		}],
		procedure: [{
			step: "Slide Producer Energy (e.g., 10,000 J).",
			explanation: "Sets sunlight energy captured by green plants."
		}, {
			step: "Compare energy left at level 2, 3, and 4.",
			explanation: "Drops by 10× each step (1000 J → 100 J → 10 J)."
		}],
		expectedObservations: ["Energy flow is unidirectional and shrinks sharply at higher levels."],
		observationColumns: [
			"Trophic Level",
			"Organism",
			"Available Energy (J)"
		],
		formula: "E_(n+1) = 0.10 × E_n",
		result: "Most food chains have only 3–4 trophic levels due to energy loss.",
		conclusion: "Protecting producers sustains the entire ecosystem.",
		realLifeApplications: [
			"Sustainable farming",
			"Wildlife conservation",
			"Understanding biomagnification"
		],
		examPoints: ["Flow of energy is unidirectional; nutrients cycle continuously."],
		safetyNotes: ["Digital simulation."],
		vivaQuestions: [{
			q: "Why do food chains rarely exceed 4–5 levels?",
			a: "Because ~90% energy is lost at each transfer, leaving too little energy to support higher levels."
		}],
		faqs: [{
			q: "Who proposed the 10% law?",
			a: "Raymond Lindeman."
		}],
		explanationLevels: {
			beginner: "Only a tiny snack (10%) of a plant’s energy reaches the animal that eats it, and even less reaches the next predator!",
			standard: "Lindeman’s 10% law explains pyramid-shaped energy distribution across trophic levels.",
			advanced: "Thermodynamic second-law entropy losses restrict net secondary productivity across ecosystems."
		}
	},
	{
		id: "math_geometry_3d",
		title: "3D Geometry Solids: Surface Area & Volume Lab",
		lab: "math",
		simulatorId: "geometry_3d",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: [
			"6",
			"7",
			"8",
			"9",
			"10"
		],
		chapter: "Surface Areas and Volumes",
		topic: "Cube, Cylinder, Cone & Sphere",
		textbookRef: "CBSE Class 9 & 10 Mathematics — Surface Areas & Volumes",
		activityType: "Math Activity",
		purpose: "Rotate 3D solids and change radius/height/side to verify live Surface Area and Volume formulas.",
		learningObjective: "Verify cone = ⅓ cylinder volume, sphere = 4πr², and scaling effects (area ∝ s², volume ∝ s³).",
		scientificConcept: "3D solid dimensions scale quadratically for surface area and cubically for volume.",
		materials: [{
			name: "3D Solid Viewport & Dimension Sliders",
			purpose: "Interactive geometry verification."
		}],
		procedure: [{
			step: "Select Cylinder and Cone with equal radius r and height h.",
			explanation: "Compare their live volumes."
		}, {
			step: "Double the radius r.",
			explanation: "Notice volume multiplies by 4× (r²)."
		}],
		expectedObservations: ["Cone volume is always exactly ⅓ of matching cylinder volume."],
		observationColumns: [
			"Solid",
			"Radius/Side",
			"Height",
			"TSA",
			"Volume"
		],
		formula: "V_cyl = πr²h | V_cone = ⅓πr²h | V_sphere = ⁴⁄₃πr³",
		result: "Computed dimensions match textbook mensuration identities.",
		conclusion: "Interactive 3D geometry clarifies curved vs. total surface area and volume ratios.",
		realLifeApplications: [
			"Packaging & tank engineering",
			"Architecture & roofing",
			"Water storage planning"
		],
		examPoints: ["Distinguish curved surface area (CSA) from total surface area (TSA)."],
		safetyNotes: ["Digital math model."],
		vivaQuestions: [{
			q: "What is the ratio of cone volume to cylinder volume of same r and h?",
			a: "1 : 3."
		}],
		faqs: [{
			q: "What happens to cube volume if side doubles?",
			a: "It increases by 2³ = 8 times."
		}],
		explanationLevels: {
			beginner: "Stretch a shape taller or wider and watch how much wrapping paper (area) and water (volume) it holds!",
			standard: "Change r, h, or s to see live derivations of CSA, TSA, and Volume.",
			advanced: "Solid volumes arise cleanly via Cavalieri’s principle and definite integrals of cross-sectional area."
		}
	},
	{
		id: "math_graph_plotter",
		title: "Algebra & Quadratic Graph Plotter",
		lab: "math",
		simulatorId: "graph_plotter",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: [
			"8",
			"9",
			"10",
			"11",
			"12"
		],
		chapter: "Quadratic Equations & Polynomials",
		topic: "y = ax² + bx + c, Discriminant & Roots",
		textbookRef: "CBSE Class 10 Maths — Ch. 2 & Ch. 4 Parabola Explorer",
		activityType: "Math Activity",
		purpose: "Plot parabolas dynamically and connect coefficients a, b, c to vertex, opening direction, and real roots.",
		learningObjective: "Verify discriminant D = b² − 4ac predicts 2, 1, or 0 x-intercepts.",
		scientificConcept: "Roots are the x-coordinates where the polynomial graph crosses the x-axis.",
		materials: [{
			name: "Coordinate Graph Canvas",
			purpose: "Live curve plotting with grid & intercepts."
		}],
		procedure: [{
			step: "Set a = 1, b = −2, c = −3 and read the two roots.",
			explanation: "Crosses x-axis at x = −1 and x = 3."
		}, {
			step: "Raise c above 1.",
			explanation: "D < 0 → parabola floats above x-axis (no real roots)."
		}],
		expectedObservations: ["a > 0 opens upward; a < 0 opens downward.", "D = 0 touches x-axis at exactly one point."],
		observationColumns: [
			"a",
			"b",
			"c",
			"D = b²−4ac",
			"Real Roots"
		],
		formula: "x = (−b ± √(b² − 4ac)) / (2a)",
		result: "Graph intercepts match the quadratic formula identically.",
		conclusion: "Algebraic coefficients directly control geometric shape and zeros.",
		realLifeApplications: [
			"Projectile motion curves",
			"Bridge arches & parabolic dishes",
			"Profit optimization"
		],
		examPoints: ["Vertex x-coordinate is always −b / (2a)."],
		safetyNotes: ["Digital math tool."],
		vivaQuestions: [{
			q: "What does D = 0 signify graphically?",
			a: "The parabola touches the x-axis at exactly one repeated real root."
		}],
		faqs: [{
			q: "What if a = 0?",
			a: "The equation simplifies to a straight line (linear), not quadratic."
		}],
		explanationLevels: {
			beginner: "a bends the smile/frown, c lifts it up or down, and where it crosses the flat line are the answers!",
			standard: "Discriminant b² − 4ac classifies root nature while −b/2a locates symmetry axis.",
			advanced: "Vertex form a(x − h)² + k reveals completing-the-square transformations directly."
		}
	},
	{
		id: "math_trig_unit_circle",
		title: "Trigonometry Unit Circle & Wave Link",
		lab: "math",
		simulatorId: "trig_unit_circle",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: [
			"10",
			"11",
			"12"
		],
		chapter: "Introduction to Trigonometry",
		topic: "sin θ, cos θ, tan θ & Pythagorean Identity",
		textbookRef: "CBSE Class 10 & 11 Trigonometry Activity",
		activityType: "Math Activity",
		purpose: "Sweep angle θ from 0° to 360° on a unit circle to watch cos θ (x), sin θ (y), and sin²θ + cos²θ = 1 live.",
		learningObjective: "Derive standard trig values (0°, 30°, 45°, 60°, 90°) and quadrant signs visually.",
		scientificConcept: "On a circle of radius 1, any point has coordinates (cos θ, sin θ).",
		materials: [{
			name: "Interactive Unit Circle",
			purpose: "Dynamic right triangle & readout."
		}],
		procedure: [{
			step: "Slide angle θ to 30°, 45°, 60°, 90°, 180°.",
			explanation: "Check exact x = cos θ and y = sin θ."
		}, {
			step: "Confirm sin²θ + cos²θ = 1.000 at every angle.",
			explanation: "Direct consequence of Pythagoras on radius 1."
		}],
		expectedObservations: ["At 45°, sin θ = cos θ ≈ 0.707.", "At 90°, tan θ is undefined (division by 0)."],
		observationColumns: [
			"Angle θ",
			"sin θ",
			"cos θ",
			"tan θ",
			"sin²+cos²"
		],
		formula: "sin²θ + cos²θ = 1   |   tan θ = sin θ / cos θ",
		result: "Coordinates verify trig ratios across all four quadrants.",
		conclusion: "Circular rotation generates smooth periodic sine and cosine waves.",
		realLifeApplications: [
			"Measuring building heights",
			"AC electricity waves",
			"GPS & computer graphics rotation"
		],
		examPoints: ["ASTC rule tracks positive ratios across Quadrants I–IV."],
		safetyNotes: ["Digital math model."],
		vivaQuestions: [{
			q: "Why is tan 90° undefined?",
			a: "Because cos 90° = 0 and division by zero is undefined."
		}],
		faqs: [{
			q: "What is the maximum value of sin θ?",
			a: "+1 (at 90°)."
		}],
		explanationLevels: {
			beginner: "Walk around a wheel of radius 1: how far right is cos, how high up is sin!",
			standard: "Unit-circle coordinates extend acute right-triangle ratios smoothly to 0°–360°.",
			advanced: "Connects directly to radian arc length s = rθ and Euler’s formula e^(iθ) = cos θ + i sin θ."
		}
	},
	{
		id: "math_probability_sim",
		title: "Experimental vs. Theoretical Probability Lab",
		lab: "math",
		simulatorId: "probability_sim",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: [
			"7",
			"8",
			"9",
			"10",
			"11"
		],
		chapter: "Probability",
		topic: "Coin Toss & Dice Trials",
		textbookRef: "CBSE Class 9 & 10 Probability — Law of Large Numbers",
		activityType: "Math Activity",
		purpose: "Run 1, 20, or 500 coin flips / dice rolls to watch experimental probability approach theoretical probability.",
		learningObjective: "Compare P(exp) = favourable/total trials with P(theoretical).",
		scientificConcept: "By the Law of Large Numbers, relative frequencies converge toward true probabilities as trials increase.",
		materials: [{
			name: "Virtual Coin & 6-Sided Die",
			purpose: "Runs randomized independent trials instantaneously."
		}],
		procedure: [{
			step: "Run 10 flips and compare Heads % to 50%.",
			explanation: "Small samples vary widely."
		}, {
			step: "Run 500 flips or 500 dice rolls.",
			explanation: "Distribution stabilizes near theoretical value."
		}],
		expectedObservations: ["Higher trial counts produce closer match to 50% (coin) or 16.7% per face (die)."],
		observationColumns: [
			"Outcome",
			"Count",
			"Experimental %",
			"Theoretical %"
		],
		formula: "P(E) = Favourable outcomes / Total outcomes",
		result: "Experimental frequency converges toward theoretical probability.",
		conclusion: "Probability describes long-run likelihood, not guaranteed next-flip outcomes.",
		realLifeApplications: [
			"Weather forecasting",
			"Insurance & statistics",
			"Quality control sampling"
		],
		examPoints: ["0 ≤ P(E) ≤ 1 and P(E) + P(not E) = 1."],
		safetyNotes: ["Educational probability simulator."],
		vivaQuestions: [{
			q: "Can probability ever be negative or >1?",
			a: "No; it always lies between 0 and 1 inclusive."
		}],
		faqs: [{
			q: "Does a coin remember previous heads?",
			a: "No, flips are independent events."
		}],
		explanationLevels: {
			beginner: "Flip a coin a few times and results look bumpy; flip it 500 times and it settles right near half and half!",
			standard: "Experimental probability approaches theoretical probability as sample size n grows.",
			advanced: "Sample variance decays as 1/n while standard error of mean scales as σ/√n."
		}
	},
	{
		id: "math_coord_geometry",
		title: "Coordinate Geometry: Distance, Midpoint & Slope",
		lab: "math",
		simulatorId: "coord_geometry",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"TS SSC",
			"State Board"
		],
		classes: [
			"9",
			"10",
			"11"
		],
		chapter: "Coordinate Geometry",
		topic: "Distance & Section Formulas",
		textbookRef: "CBSE Class 10 Maths — Ch. 7 Coordinate Geometry",
		activityType: "Math Activity",
		purpose: "Move points A(x₁, y₁) and B(x₂, y₂) on the Cartesian plane and compute live distance, midpoint, and slope.",
		learningObjective: "Verify d = √((x₂−x₁)² + (y₂−y₁)²) and midpoint M((x₁+x₂)/2, (y₁+y₂)/2).",
		scientificConcept: "Right triangle legs Δx and Δy link Cartesian algebra directly to the Pythagorean theorem.",
		materials: [{
			name: "Interactive Coordinate Plane",
			purpose: "Adjusts A and B live with right-triangle guide."
		}],
		procedure: [{
			step: "Set A(1, 2) and B(4, 6).",
			explanation: "Forms a 3-4-5 right triangle."
		}, {
			step: "Check Distance = 5.00 and Midpoint = (2.5, 4.0).",
			explanation: "Verifies textbook formulas."
		}],
		expectedObservations: ["Horizontal line has slope 0; vertical line has undefined slope."],
		observationColumns: [
			"Point A",
			"Point B",
			"Distance d",
			"Midpoint M",
			"Slope m"
		],
		formula: "d = √((x₂−x₁)²+(y₂−y₁)²)  |  m = (y₂−y₁)/(x₂−x₁)",
		result: "Right-triangle geometry matches coordinate formulas identically.",
		conclusion: "Distance, midpoint, and slope solve geometric problems algebraically.",
		realLifeApplications: [
			"GPS maps & route distance",
			"Video game physics",
			"Architectural CAD grids"
		],
		examPoints: ["Collinear points share identical slopes between pairs."],
		safetyNotes: ["Digital math tool."],
		vivaQuestions: [{
			q: "What is the midpoint formula?",
			a: "((x₁ + x₂)/2, (y₁ + y₂)/2)."
		}],
		faqs: [{
			q: "When are two non-vertical lines perpendicular?",
			a: "When m₁ × m₂ = −1."
		}],
		explanationLevels: {
			beginner: "Count steps across and steps up between two dots — Pythagoras gives the shortcut line!",
			standard: "Coordinate formulas compute lengths, centres, and steepness directly from ordered pairs.",
			advanced: "Generalizes to Euclidean n-dimensional norm ||B − A||₂ and vector dot-product angles."
		}
	},
	{
		id: "cs_logic_gates",
		title: "Digital Logic Gates & Live Truth Table Lab",
		lab: "computer",
		simulatorId: "logic_gates",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP Inter (BIEAP)",
			"State Board"
		],
		classes: [
			"8",
			"9",
			"10",
			"11",
			"12"
		],
		chapter: "Boolean Logic & Digital Circuits",
		topic: "AND, OR, NOT, NAND, NOR & XOR Gates",
		textbookRef: "Computer Science — Boolean Logic & Logic Gates Practical",
		activityType: "Computing Lab",
		purpose: "Toggle binary inputs A and B to test every fundamental logic gate and verify full truth tables.",
		learningObjective: "Predict gate output for all 4 input combinations and understand why NAND/NOR are universal gates.",
		scientificConcept: "Computers process information using voltage states representing 0 (LOW) and 1 (HIGH) combined by Boolean algebra.",
		materials: [{
			name: "Interactive Gate Switchboard",
			purpose: "Toggle inputs A, B and inspect live bulb + truth table."
		}],
		procedure: [{
			step: "Pick a gate (AND, OR, NOT, NAND, NOR, XOR).",
			explanation: "Loads symbol and Boolean expression."
		}, {
			step: "Click Input A and Input B toggles to cycle 00, 01, 10, 11.",
			explanation: "Highlights active row in the truth table."
		}],
		expectedObservations: ["AND outputs 1 only when A=1 and B=1.", "XOR outputs 1 when inputs differ."],
		observationColumns: [
			"A",
			"B",
			"Gate",
			"Output Q"
		],
		formula: "AND: A·B | OR: A+B | NOT: A̅ | XOR: A⊕B",
		result: "Interactive outputs match formal Boolean truth tables.",
		conclusion: "Complex CPUs are built entirely from combinations of simple logic gates.",
		realLifeApplications: [
			"Microprocessors & RAM",
			"Automatic street-light sensors",
			"Safety interlocks in machines"
		],
		examPoints: ["NAND and NOR are called universal gates."],
		safetyNotes: ["Digital simulation — safe with zero electrical hazard."],
		vivaQuestions: [{
			q: "Which gates are universal gates?",
			a: "NAND and NOR, because every other gate can be constructed from them."
		}],
		faqs: [{
			q: "Where is XOR commonly used?",
			a: "Binary addition (half-adder sum bit) and parity error checking."
		}],
		explanationLevels: {
			beginner: "Logic gates are tiny yes/no decision switches inside every phone and laptop!",
			standard: "Each gate maps Boolean inputs (0/1) to deterministic outputs summarized by its truth table.",
			advanced: "Implements CMOS transistor switching networks and obeys De Morgan’s laws: (A·B)̅ = A̅ + B̅."
		}
	},
	{
		id: "cs_binary_lab",
		title: "Binary, Decimal & Hexadecimal Switchboard",
		lab: "computer",
		simulatorId: "binary_lab",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"State Board"
		],
		classes: [
			"6",
			"7",
			"8",
			"9",
			"10",
			"11"
		],
		chapter: "Number Systems",
		topic: "8-Bit Binary Place Values",
		textbookRef: "Computer Science / IT — Data Representation Lab",
		activityType: "Computing Lab",
		purpose: "Flip 8 individual bit switches (128 down to 1) to build decimal and hexadecimal numbers live.",
		learningObjective: "Convert accurately between binary (base-2), decimal (base-10), and hexadecimal (base-16).",
		scientificConcept: "Each binary position represents a power of 2 (2⁷ to 2⁰); 1 byte holds values 0–255.",
		materials: [{
			name: "8-Bit Interactive Switchboard",
			purpose: "Shows live bit weight summation."
		}],
		procedure: [{
			step: "Click bit switches to toggle 0 ↔ 1.",
			explanation: "Adds or subtracts that power of 2 instantly."
		}, {
			step: "Form decimal 42 (00101010) and 255 (11111111).",
			explanation: "Verify Hex = 2A and FF."
		}],
		expectedObservations: ["Each 4-bit nibble maps cleanly to 1 hexadecimal digit (0–F)."],
		observationColumns: [
			"Binary (8-bit)",
			"Decimal",
			"Hex",
			"ASCII Char"
		],
		formula: "Value = ∑ bᵢ × 2ⁱ  (i = 0…7)",
		result: "Live switchboard converts base-2, base-10, and base-16 accurately.",
		conclusion: "Binary powers all digital storage, text encoding, and colour codes.",
		realLifeApplications: [
			"RGB web colours (#FF00FF)",
			"IP addressing",
			"ASCII/Unicode text storage"
		],
		examPoints: ["1 byte = 8 bits; max unsigned 8-bit value = 255 (2⁸ − 1)."],
		safetyNotes: ["Digital lab tool."],
		vivaQuestions: [{
			q: "How many distinct values can 8 bits store?",
			a: "2⁸ = 256 values (0 to 255)."
		}],
		faqs: [{
			q: "Why do programmers use Hexadecimal?",
			a: "It compresses long binary strings compactly (1 hex digit = 4 bits)."
		}],
		explanationLevels: {
			beginner: "Flip 8 light switches worth 128, 64, 32, 16, 8, 4, 2, 1 to add up to any number up to 255!",
			standard: "Positional base-2 notation encodes integers, characters, and images inside computer memory.",
			advanced: "Signed negative numbers use Two’s Complement representation to unify addition and subtraction hardware."
		}
	},
	{
		id: "cs_sorting_algo",
		title: "Sorting Algorithm Visualizer (Bubble & Selection Sort)",
		lab: "computer",
		simulatorId: "sorting_algo",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP Inter (BIEAP)",
			"State Board"
		],
		classes: [
			"9",
			"10",
			"11",
			"12"
		],
		chapter: "Algorithms & Data Structures",
		topic: "Step-by-Step Comparison & Swapping",
		textbookRef: "Computer Science Practical — Searching & Sorting Algorithms",
		activityType: "Computing Lab",
		purpose: "Watch comparisons and swaps step by step to see how Bubble Sort and Selection Sort order an array.",
		learningObjective: "Count comparisons and understand O(n²) average time complexity visually.",
		scientificConcept: "Iterative sorting repeatedly shrinks the unsorted region until all elements satisfy a[i] ≤ a[i+1].",
		materials: [{
			name: "Array Bar Visualizer",
			purpose: "Highlights compared & swapped indices live."
		}],
		procedure: [{
			step: "Shuffle the array and click Step or Run.",
			explanation: "Observes each comparison and swap."
		}, {
			step: "Compare swap count between Bubble Sort and Selection Sort.",
			explanation: "Selection Sort performs at most n − 1 swaps."
		}],
		expectedObservations: ["Bubble Sort pushes largest value to the end each pass; Selection Sort selects minimum each pass."],
		observationColumns: [
			"Algorithm",
			"Array Size",
			"Comparisons",
			"Swaps"
		],
		formula: "Worst-case comparisons ≈ n(n − 1) / 2  →  O(n²)",
		result: "Both algorithms yield a sorted ascending array with different swap profiles.",
		conclusion: "Algorithm choice affects speed and swap efficiency even when output is identical.",
		realLifeApplications: [
			"Search rankings",
			"Database indexing",
			"Leaderboards & score sorting"
		],
		examPoints: ["Bubble Sort is stable; best case O(n) with early-exit flag."],
		safetyNotes: ["Safe browser sandbox."],
		vivaQuestions: [{
			q: "Which sorting algorithm makes fewer swaps here?",
			a: "Selection Sort (at most n − 1 swaps)."
		}],
		faqs: [{
			q: "What is faster for huge arrays?",
			a: "Merge Sort or Quick Sort (O(n log n))."
		}],
		explanationLevels: {
			beginner: "Bubble Sort swaps neighbours until big bars float to the right; Selection Sort picks the smallest bar each round!",
			standard: "Step through pass invariants, comparison counts, and swaps to grasp quadratic sorting.",
			advanced: "Compare asymptotic bounds, stability, in-place memory O(1), and swap cost versus O(n log n) divide-and-conquer."
		}
	},
	{
		id: "cs_hardware_explorer",
		title: "Computer Hardware & OS Architecture Explorer",
		lab: "computer",
		simulatorId: "hardware_explorer",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"State Board"
		],
		classes: [
			"6",
			"7",
			"8",
			"9",
			"10",
			"11"
		],
		chapter: "Computer System Organisation",
		topic: "CPU, RAM, Storage, Bus & OS Scheduling",
		textbookRef: "Foundation of IT / Computer Science — Hardware & OS Basics",
		activityType: "Model / Diagram",
		purpose: "Click internal PC components to trace the Fetch–Decode–Execute cycle and OS memory management.",
		learningObjective: "Explain roles of ALU, Control Unit, RAM (volatile), SSD (non-volatile), GPU, and Operating System.",
		scientificConcept: "Von Neumann architecture connects CPU, memory, and I/O via data, address, and control buses.",
		materials: [{
			name: "Interactive 3D/2D Motherboard Diagram",
			purpose: "Clickable CPU, RAM, Storage, GPU, Bus."
		}],
		procedure: [{
			step: "Click each hardware block.",
			explanation: "Reveals role, volatility, and data flow."
		}, {
			step: "Run the Fetch–Decode–Execute animation.",
			explanation: "Shows how an instruction executes inside the CPU."
		}],
		expectedObservations: ["RAM loses data on power-off (volatile); SSD/HDD keeps data (non-volatile)."],
		observationColumns: [
			"Component",
			"Volatile?",
			"Primary Role"
		],
		formula: "CPU Cycle: Fetch → Decode → Execute → Store",
		result: "Students map software execution directly to physical hardware blocks.",
		conclusion: "OS coordinates hardware resources so apps share CPU and RAM safely.",
		realLifeApplications: [
			"Choosing laptop specs",
			"Troubleshooting slow PCs",
			"Embedded systems in phones & cars"
		],
		examPoints: ["CPU = CU + ALU + Registers."],
		safetyNotes: ["Always power off and unplug before opening real computer hardware."],
		vivaQuestions: [{
			q: "Difference between RAM and ROM/SSD?",
			a: "RAM is fast and volatile (temporary); ROM/SSD is non-volatile (permanent)."
		}],
		faqs: [{
			q: "What does ALU stand for?",
			a: "Arithmetic Logic Unit."
		}],
		explanationLevels: {
			beginner: "CPU is the brain, RAM is your study desk, and SSD is your bookshelf!",
			standard: "CPU executes instructions from RAM while buses move addresses, data, and control signals.",
			advanced: "Modern pipelines overlap Fetch/Decode/Execute with L1–L3 cache hierarchies to hide DRAM latency."
		}
	},
	{
		id: "cs_code_network_cyber",
		title: "Networking Packet Tracer, Code Playground & Cyber Safety",
		lab: "computer",
		simulatorId: "code_network_cyber",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"ICSE",
			"AP SSC",
			"State Board"
		],
		classes: [
			"8",
			"9",
			"10",
			"11",
			"12"
		],
		chapter: "Networking, Programming & Cyber Safety",
		topic: "Packets, Simple Expressions & Password/Phishing Safety",
		textbookRef: "CBSE Class 10 IT / CS — Cyber Safety & Networking Basics",
		activityType: "Computing Lab",
		purpose: "Trace a web packet across Client → Router → DNS → Server, run safe expression code, and test password strength & phishing clues.",
		learningObjective: "Identify phishing red flags, strong passphrase habits, and basic IP/DNS routing steps.",
		scientificConcept: "Internet data splits into packets routed by IP addresses; strong entropy resists brute-force guessing.",
		materials: [{
			name: "Safe In-Browser Packet & Cyber Simulator",
			purpose: "Interactive educational demos only."
		}],
		procedure: [{
			step: "Send a simulated packet and watch hops Client → Router → DNS → Server.",
			explanation: "Shows DNS name resolution."
		}, {
			step: "Test password entropy and inspect sample phishing messages.",
			explanation: "Teaches safe digital citizenship."
		}],
		expectedObservations: ["Long mixed passphrases drastically increase crack resistance.", "Urgent links asking for OTP/passwords indicate phishing."],
		observationColumns: [
			"Check",
			"Strength / Status",
			"Safety Lesson"
		],
		formula: "Password combinations ≈ (alphabet size)^length",
		result: "Interactive practice strengthens networking intuition and online safety.",
		conclusion: "Never share OTPs or passwords; verify sender URLs carefully.",
		realLifeApplications: [
			"Safe online banking & study logins",
			"Debugging basic network connectivity",
			"Learning programming logic"
		],
		examPoints: ["HTTPS encrypts traffic in transit; DNS maps domain names to IP addresses."],
		safetyNotes: ["100% educational cyber-hygiene simulation. Never enter real personal passwords."],
		vivaQuestions: [{
			q: "What is the role of DNS?",
			a: "Translating human-readable domain names into IP addresses."
		}],
		faqs: [{
			q: "What makes a password strong?",
			a: "Length (12+ chars), variety of character types, uniqueness, and 2FA."
		}],
		explanationLevels: {
			beginner: "Like mailing a letter, DNS looks up the address and HTTPS locks your postcard in a safe envelope!",
			standard: "Packet switching, DNS lookup, TLS encryption, and phishing awareness form core internet literacy.",
			advanced: "Entropy H = L·log₂(N) quantifies keyspace; asymmetric TLS handshakes prevent eavesdropping and tampering."
		}
	},
	{
		id: "phy_vernier_calipers",
		title: "Precision Measurement Using Vernier Calipers",
		lab: "physics",
		simulatorId: "vernier_calipers",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"AP SSC",
			"TS SSC",
			"ICSE",
			"State Board"
		],
		classes: [
			"9",
			"10",
			"11",
			"12"
		],
		chapter: "Units & Measurements",
		topic: "Least Count & Zero Error (Vernier Scale)",
		textbookRef: "NCERT Class 11 Physics Lab Manual — Experiment 1 (verify edition)",
		activityType: "Practical Experiment",
		purpose: "Measure external diameters of small spheres and cylinders to 0.01 cm precision using Vernier calipers and correct for zero error.",
		learningObjective: "Read Main Scale Reading (MSR), coinciding Vernier Scale Division (VSR), compute LC, and apply zero-error correction.",
		scientificConcept: "Ten Vernier scale divisions match nine main scale divisions, yielding Least Count = 1 MSD − 1 VSD = 0.01 cm (0.1 mm).",
		materials: [{
			name: "Vernier Calipers",
			purpose: "Dual-jaw precision linear measuring instrument."
		}, {
			name: "Spherical Bob / Cylinder",
			purpose: "Object whose diameter is measured between outer jaws."
		}],
		procedure: [
			{
				step: "Close jaws fully and note any zero error (+ or −).",
				explanation: "Prevents systematic offset in every reading."
			},
			{
				step: "Slide jaws around the object snugly without crushing.",
				explanation: "Keeps jaws parallel against the diameter."
			},
			{
				step: "Record MSR left of Vernier zero and coinciding Vernier division VSR.",
				explanation: "Combine via MSR + VSR × 0.01 cm − Zero Error."
			}
		],
		expectedObservations: ["Corrected diameter matches across trials within ±0.01 cm."],
		observationColumns: [
			"Trial",
			"MSR (cm)",
			"VSR (div)",
			"Corrected Diameter (cm)"
		],
		sampleRows: [[
			"1",
			"1.8",
			"4",
			"1.84"
		]],
		formula: "Reading = MSR + (VSR × LC) − Zero Error",
		result: "External diameter determined accurately to 0.01 cm.",
		conclusion: "Vernier calipers reduce measurement uncertainty tenfold compared to an ordinary centimetre scale.",
		realLifeApplications: ["Machining shafts & bearings", "Quality inspection of lenses & bolts"],
		examPoints: ["Zero error is always subtracted algebraically from the observed reading."],
		safetyNotes: ["Safe virtual instrument. Avoid pinching fingers between metal jaws in real labs."],
		vivaQuestions: [{
			q: "What is the least count of standard Vernier calipers?",
			a: "0.01 cm (0.1 mm)."
		}],
		faqs: [{
			q: "What if Vernier zero lies right of Main Scale zero?",
			a: "That is a positive zero error; subtract it from the observed reading."
		}],
		explanationLevels: {
			beginner: "The sliding scale zooms between millimetre ticks so you can measure tiny widths accurately.",
			standard: "Least count equals 1 MSD − 1 VSD = 0.1 mm; corrected reading removes zero error.",
			advanced: "Relative uncertainty δd/d drops dramatically with higher instrument resolution and repeated trials."
		}
	},
	{
		id: "phy_screw_gauge",
		title: "Diameter of a Thin Wire Using Screw Gauge",
		lab: "physics",
		simulatorId: "screw_gauge",
		mode: "interactive_simulation",
		sourceType: "textbook_aligned",
		boards: [
			"CBSE",
			"AP SSC",
			"TS SSC",
			"ICSE",
			"State Board"
		],
		classes: [
			"10",
			"11",
			"12"
		],
		chapter: "Units & Measurements",
		topic: "Micrometer Pitch & Circular Scale",
		textbookRef: "NCERT Class 11 Physics Lab Manual — Experiment 2 (verify edition)",
		activityType: "Practical Experiment",
		purpose: "Measure diameters of thin wires and sheets to 0.01 mm accuracy using a micrometer screw gauge.",
		learningObjective: "Determine Pitch, Least Count, Pitch Scale Reading (PSR), Circular Scale Reading (CSR), and zero-error correction.",
		scientificConcept: "One full rotation advances the spindle by Pitch (1 mm). Divided across 100 circular marks, Least Count = 1 / 100 = 0.01 mm.",
		materials: [{
			name: "Micrometer Screw Gauge",
			purpose: "High-precision threaded thickness gauge."
		}, {
			name: "Thin Copper Wire / Sheet",
			purpose: "Test specimen placed gently between anvil and spindle."
		}],
		procedure: [
			{
				step: "Check zero error when anvil touches spindle.",
				explanation: "Establishes baseline correction."
			},
			{
				step: "Insert wire and rotate thimble until ratchet clicks gently.",
				explanation: "Avoids over-tightening and deforming soft wire."
			},
			{
				step: "Record PSR and CSR, then compute PSR + (CSR × 0.01 mm) − Zero Error.",
				explanation: "Yields diameter accurate to 0.01 mm."
			}
		],
		expectedObservations: ["Uniform wire yields identical readings along orthogonal diameters."],
		observationColumns: [
			"Trial",
			"PSR (mm)",
			"CSR (div)",
			"Corrected Diameter (mm)"
		],
		sampleRows: [[
			"1",
			"1",
			"42",
			"1.42"
		]],
		formula: "LC = Pitch / Circular Divisions; Reading = PSR + (CSR × LC) − Zero Error",
		result: "Wire diameter determined to 0.01 mm precision.",
		conclusion: "Screw gauge precision enables accurate cross-sectional area checks for resistivity experiments.",
		realLifeApplications: ["Wire gauge manufacturing", "Sheet metal thickness verification"],
		examPoints: ["Always use the ratchet stop to eliminate excess pressure error."],
		safetyNotes: ["Safe virtual instrument. Never force-tighten a physical micrometer screw."],
		vivaQuestions: [{
			q: "Why do we measure wire diameter at two perpendicular positions?",
			a: "To account for non-circularity or tapering of the wire."
		}],
		faqs: [{
			q: "What is backlash error?",
			a: "Slack between screw threads; avoid by rotating the thimble in one consistent direction while reading."
		}],
		explanationLevels: {
			beginner: "Turning a tiny screw converts big finger twists into super small, accurate thickness measurements!",
			standard: "LC = Pitch / N = 0.01 mm; combine pitch scale and circular scale readings after zero correction.",
			advanced: "Cross-sectional area A = πd²/4 amplifies diameter errors by 2×, making screw gauge precision vital."
		}
	}
];
var TEXTBOOK_COVERAGE_NOTES = {
	CBSE: "Core NCERT/CBSE practicals & activities are aligned with standard Class 6–12 syllabi. Always verify exact activity numbering against your latest printed NCERT edition; upload any missing activity photo/PDF inside Textbook Activities.",
	"AP SSC": "Aligned with common AP SCERT Physical Science, Biological Science & Mathematics practical concepts. Verify state-edition activity numbers with your school textbook or upload a photo to extract any specific activity.",
	ICSE: "Aligned with standard CISCE Physics, Chemistry, Biology, Math & Computer Applications practicals. Confirm school-prescribed edition specifics inside Textbook Activities.",
	default: "Core curriculum-aligned practical activities are preloaded across all 5 labs. Use the AI Experiment Generator or Upload Textbook Photo/Text tool to add any edition-specific activity from your board textbook."
};
function getLabDomainMeta(id) {
	return LAB_DOMAINS.find((d) => d.id === id) || LAB_DOMAINS[0];
}
function getActivitiesForStudent(activities, board, classLevel) {
	const exact = activities.filter((a) => (a.boards.includes(board) || a.boards.includes("State Board")) && a.classes.includes(classLevel));
	return exact.length > 0 ? exact : activities;
}
// src/components/labverse/Labverse3DViewport.tsx
var import_jsx_runtime = require_jsx_runtime();
var PART_INFO = {
	physics: [
		{
			name: "DC Battery Pack",
			desc: "Provides steady adjustable voltage (EMF) to drive current through the circuit."
		},
		{
			name: "Resistor Coil",
			desc: "Opposes electron flow according to Ohm’s Law (V = IR) and converts excess energy gently into heat."
		},
		{
			name: "Optical Convex Lens",
			desc: "Converges parallel light rays at its focal point to form real or magnified virtual images."
		},
		{
			name: "Lab Base Bench",
			desc: "Insulated optical and electrical workbench keeping apparatus level and safe."
		}
	],
	chemistry: [
		{
			name: "Graduated Glass Beaker",
			desc: "Heat-resistant borosilicate vessel displaying simulated liquid volume and reactions."
		},
		{
			name: "Reagent Test Tubes",
			desc: "Compare pH indicator colour changes, gas bubbles, and precipitates side by side."
		},
		{
			name: "Conical Flask",
			desc: "Tapered neck prevents splashing while swirling simulated acid–base titrations."
		},
		{
			name: "Retort Stand & Clamp",
			desc: "Rigid metallic support holding flasks and thermometers upright safely."
		}
	],
	biology: [
		{
			name: "Nucleus / Heart Core",
			desc: "Central control hub (cell nucleus) or double-chambered blood pump (heart model)."
		},
		{
			name: "Mitochondria / Energy Unit",
			desc: "Generates cellular ATP energy via aerobic respiration."
		},
		{
			name: "Compound Microscope",
			desc: "Magnifies transparent stained specimens (onion peel, cheek cells, stomata) 100×–400×."
		},
		{
			name: "Cell Membrane / Support",
			desc: "Selectively permeable barrier controlling substances entering and leaving the cell."
		}
	],
	math: [
		{
			name: "3D Solid (Cylinder / Cone)",
			desc: "Visualizes curved surface area, base area, and volume relationships (V_cone = ⅓ V_cyl)."
		},
		{
			name: "Coordinate Sphere",
			desc: "Demonstrates symmetry, radius scaling, surface area 4πr², and volume ⁴⁄₃πr³."
		},
		{
			name: "XYZ Axes Grid",
			desc: "Three perpendicular Cartesian axes locating points in 3D space (x, y, z)."
		}
	],
	computer: [
		{
			name: "CPU Processor Socket",
			desc: "Executes Fetch–Decode–Execute cycles using ALU, Control Unit, and high-speed registers."
		},
		{
			name: "RAM Memory Modules",
			desc: "Fast volatile memory holding active programs and variables while powered on."
		},
		{
			name: "SSD Storage Drive",
			desc: "Non-volatile solid-state storage keeping OS, files, and projects after shutdown."
		},
		{
			name: "Motherboard & Data Bus",
			desc: "Interconnects CPU, RAM, storage, and I/O via address, data, and control buses."
		}
	]
};
function detectSoftwareWebGL() {
	try {
		const canvas = document.createElement("canvas");
		const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
		if (!gl) return true;
		const ext = gl.getExtension("WEBGL_debug_renderer_info");
		if (!ext) return false;
		const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "");
		return /SwiftShader|llvmpipe|WARP/i.test(renderer);
	} catch {
		return true;
	}
}
function buildLabScene(lab, group) {
	const clickables = [];
	const register = (obj, name, desc) => {
		obj.userData = {
			partName: name,
			partDesc: desc
		};
		obj.traverse((child) => {
			child.userData = {
				partName: name,
				partDesc: desc
			};
		});
		clickables.push(obj);
		group.add(obj);
	};
	const bench = new Mesh(new BoxGeometry(6.4, .25, 3.6), new MeshStandardMaterial({
		color: lab === "math" ? 1976635 : 2371652,
		roughness: .72,
		metalness: .12
	}));
	bench.position.set(0, -.125, 0);
	bench.receiveShadow = true;
	register(bench, "Lab Base Bench", "Insulated interactive laboratory bench supporting equipment.");
	if (lab === "physics") {
		const battery = new Group();
		const body = new Mesh(new BoxGeometry(1.1, .9, .75), new MeshStandardMaterial({
			color: 165063,
			roughness: .45,
			metalness: .25
		}));
		body.position.y = .45;
		const posTerm = new Mesh(new CylinderGeometry(.11, .11, .22, 16), new MeshStandardMaterial({
			color: 0xef4444,
			roughness: .3,
			metalness: .6
		}));
		posTerm.position.set(.3, .98, 0);
		const negTerm = new Mesh(new CylinderGeometry(.11, .11, .22, 16), new MeshStandardMaterial({
			color: 3359061,
			roughness: .3,
			metalness: .7
		}));
		negTerm.position.set(-.3, .98, 0);
		battery.add(body, posTerm, negTerm);
		battery.position.set(-1.9, 0, -.3);
		register(battery, PART_INFO.physics[0].name, PART_INFO.physics[0].desc);
		const resistorGroup = new Group();
		const board = new Mesh(new BoxGeometry(1.6, .14, .85), new MeshStandardMaterial({
			color: 1981023,
			roughness: .6,
			metalness: .1
		}));
		board.position.y = .07;
		const coil = new Mesh(new CylinderGeometry(.16, .16, 1, 18), new MeshStandardMaterial({
			color: 0xf59e0b,
			roughness: .35,
			metalness: .65
		}));
		coil.rotation.z = Math.PI / 2;
		coil.position.set(0, .45, 0);
		const bulb = new Mesh(new SphereGeometry(.28, 20, 20), new MeshStandardMaterial({
			color: 0xfde047,
			emissive: 0xf59e0b,
			emissiveIntensity: .65,
			roughness: .2
		}));
		bulb.position.set(0, .95, 0);
		resistorGroup.add(board, coil, bulb);
		resistorGroup.position.set(0, 0, -.3);
		register(resistorGroup, PART_INFO.physics[1].name, PART_INFO.physics[1].desc);
		const optics = new Group();
		const standBase = new Mesh(new CylinderGeometry(.36, .42, .14, 20), new MeshStandardMaterial({
			color: 4674921,
			roughness: .4,
			metalness: .7
		}));
		standBase.position.y = .07;
		const pillar = new Mesh(new CylinderGeometry(.06, .06, .9, 12), new MeshStandardMaterial({
			color: 9741240,
			roughness: .28,
			metalness: .85
		}));
		pillar.position.y = .55;
		const lens = new Mesh(new SphereGeometry(.62, 24, 24), new MeshPhysicalMaterial({
			color: 8246268,
			transmission: .65,
			transparent: true,
			opacity: .72,
			roughness: .08,
			ior: 1.5
		}));
		lens.scale.set(.22, 1, 1);
		lens.position.y = 1.25;
		optics.add(standBase, pillar, lens);
		optics.position.set(1.9, 0, -.3);
		register(optics, PART_INFO.physics[2].name, PART_INFO.physics[2].desc);
		const wireCurve = new CatmullRomCurve3([
			new Vector3(-1.6, 1, -.3),
			new Vector3(-1, 1.18, .1),
			new Vector3(-.5, .45, -.3)
		]);
		const wire = new Mesh(new TubeGeometry(wireCurve, 24, .035, 8, false), new MeshStandardMaterial({
			color: 0xef4444,
			roughness: .5,
			metalness: .2
		}));
		group.add(wire);
		return {
			clickables,
			animate: (t) => {
				bulb.material.emissiveIntensity = .5 + .35 * Math.sin(t * 2.4);
				lens.rotation.y = Math.sin(t * .6) * .18;
			}
		};
	}
	if (lab === "chemistry") {
		const beakerGroup = new Group();
		const glass = new Mesh(new CylinderGeometry(.65, .62, 1.5, 28, 1, true), new MeshPhysicalMaterial({
			color: 0xe0f2fe,
			transparent: true,
			opacity: .32,
			roughness: .08,
			side: 2
		}));
		glass.position.y = .75;
		const liquid = new Mesh(new CylinderGeometry(.59, .58, .9, 28), new MeshStandardMaterial({
			color: 1096065,
			emissive: 366185,
			emissiveIntensity: .22,
			transparent: true,
			opacity: .85,
			roughness: .18
		}));
		liquid.position.y = .47;
		const rim = new Mesh(new TorusGeometry(.65, .035, 10, 28), new MeshStandardMaterial({
			color: 0xbae6fd,
			roughness: .2,
			metalness: .3
		}));
		rim.rotation.x = Math.PI / 2;
		rim.position.y = 1.5;
		beakerGroup.add(glass, liquid, rim);
		beakerGroup.position.set(-1.3, 0, 0);
		register(beakerGroup, PART_INFO.chemistry[0].name, PART_INFO.chemistry[0].desc);
		const rack = new Group();
		const base = new Mesh(new BoxGeometry(2.1, .12, .65), new MeshStandardMaterial({
			color: 7877903,
			roughness: .85
		}));
		base.position.y = .06;
		const bar = new Mesh(new BoxGeometry(2.1, .08, .55), new MeshStandardMaterial({
			color: 9584654,
			roughness: .82
		}));
		bar.position.y = .95;
		rack.add(base, bar);
		[
			0xef4444,
			0xf59e0b,
			3900150,
			0xa855f7
		].forEach((col, idx) => {
			const t = new Mesh(new CylinderGeometry(.11, .11, 1.35, 16), new MeshStandardMaterial({
				color: col,
				transparent: true,
				opacity: .82,
				roughness: .2
			}));
			t.position.set(-.68 + idx * .45, .8, 0);
			rack.add(t);
		});
		rack.position.set(1.2, 0, -.35);
		register(rack, PART_INFO.chemistry[1].name, PART_INFO.chemistry[1].desc);
		const stand = new Group();
		const sBase = new Mesh(new BoxGeometry(.9, .1, .9), new MeshStandardMaterial({
			color: 3359061,
			roughness: .55,
			metalness: .7
		}));
		sBase.position.y = .05;
		const rod = new Mesh(new CylinderGeometry(.05, .05, 2.3, 12), new MeshStandardMaterial({
			color: 9741240,
			roughness: .25,
			metalness: .88
		}));
		rod.position.set(-.28, 1.2, 0);
		const arm = new Mesh(new BoxGeometry(.75, .08, .08), new MeshStandardMaterial({
			color: 6583435,
			roughness: .35,
			metalness: .8
		}));
		arm.position.set(.08, 1.85, 0);
		stand.add(sBase, rod, arm);
		stand.position.set(.1, 0, .8);
		register(stand, PART_INFO.chemistry[3].name, PART_INFO.chemistry[3].desc);
		const bubbleGroup = new Group();
		const bubbles = [];
		for (let i = 0; i < 6; i++) {
			const b = new Mesh(new SphereGeometry(.06, 10, 10), new MeshStandardMaterial({
				color: 0xa7f3d0,
				emissive: 7268279,
				emissiveIntensity: .5
			}));
			b.position.set(-1.3 + Math.sin(i * 1.4) * .28, .2 + i * .18, Math.cos(i * 1.7) * .22);
			bubbles.push(b);
			bubbleGroup.add(b);
		}
		group.add(bubbleGroup);
		return {
			clickables,
			animate: (t) => {
				bubbles.forEach((b, i) => {
					b.position.y = .2 + (t * .55 + i * .23) % .95;
				});
			}
		};
	}
	if (lab === "biology") {
		const cellGroup = new Group();
		const membrane = new Mesh(new SphereGeometry(1.1, 28, 28), new MeshPhysicalMaterial({
			color: 4906624,
			transparent: true,
			opacity: .28,
			roughness: .3,
			side: 2
		}));
		membrane.position.y = 1.2;
		const nucleus = new Mesh(new SphereGeometry(.42, 24, 24), new MeshStandardMaterial({
			color: 9133302,
			emissive: 5972406,
			emissiveIntensity: .35,
			roughness: .35
		}));
		nucleus.position.set(0, 1.2, 0);
		cellGroup.add(membrane, nucleus);
		cellGroup.position.set(-1.05, 0, 0);
		register(cellGroup, PART_INFO.biology[0].name, PART_INFO.biology[0].desc);
		const mito = new Mesh(new CapsuleGeometry(.16, .38, 8, 16), new MeshStandardMaterial({
			color: 0xf97316,
			roughness: .4
		}));
		mito.position.set(-.4, 1.65, .5);
		mito.rotation.z = .7;
		register(mito, PART_INFO.biology[1].name, PART_INFO.biology[1].desc);
		const scope = new Group();
		const sBase = new Mesh(new BoxGeometry(.95, .16, 1.1), new MeshStandardMaterial({
			color: 0xe2e8f0,
			roughness: .35,
			metalness: .3
		}));
		sBase.position.y = .08;
		const arm = new Mesh(new BoxGeometry(.18, 1.45, .22), new MeshStandardMaterial({
			color: 0xf8fafc,
			roughness: .3,
			metalness: .4
		}));
		arm.position.set(0, .85, -.35);
		arm.rotation.x = .15;
		const stage = new Mesh(new BoxGeometry(.75, .08, .7), new MeshStandardMaterial({
			color: 1976635,
			roughness: .5,
			metalness: .5
		}));
		stage.position.set(0, .72, .08);
		const tube = new Mesh(new CylinderGeometry(.11, .13, .95, 16), new MeshStandardMaterial({
			color: 3359061,
			roughness: .25,
			metalness: .75
		}));
		tube.position.set(0, 1.48, .04);
		tube.rotation.x = -.25;
		scope.add(sBase, arm, stage, tube);
		scope.position.set(1.45, 0, 0);
		register(scope, PART_INFO.biology[2].name, PART_INFO.biology[2].desc);
		return {
			clickables,
			animate: (t) => {
				const pulse = 1 + .06 * Math.sin(t * 2.2);
				nucleus.scale.set(pulse, pulse, pulse);
				cellGroup.rotation.y = t * .25;
			}
		};
	}
	if (lab === "math") {
		const grid = new GridHelper(5.6, 14, 6514417, 3359061);
		grid.position.y = .02;
		group.add(grid);
		const cylGroup = new Group();
		const cyl = new Mesh(new CylinderGeometry(.62, .62, 1.6, 28), new MeshStandardMaterial({
			color: 6514417,
			transparent: true,
			opacity: .75,
			roughness: .25,
			metalness: .2
		}));
		cyl.position.y = .8;
		const cone = new Mesh(new ConeGeometry(.62, 1.6, 28), new MeshStandardMaterial({
			color: 0xec4899,
			wireframe: true
		}));
		cone.position.y = .8;
		cylGroup.add(cyl, cone);
		cylGroup.position.set(-1.35, 0, 0);
		register(cylGroup, PART_INFO.math[0].name, PART_INFO.math[0].desc);
		const sphere = new Mesh(new SphereGeometry(.82, 28, 28), new MeshStandardMaterial({
			color: 2282478,
			roughness: .22,
			metalness: .35
		}));
		sphere.position.set(1.25, .85, 0);
		register(sphere, PART_INFO.math[1].name, PART_INFO.math[1].desc);
		const axes = new AxesHelper(2.2);
		axes.position.set(0, .03, 0);
		group.add(axes);
		return {
			clickables,
			animate: (t) => {
				cylGroup.rotation.y = t * .45;
				sphere.rotation.y = -t * .35;
			}
		};
	}
	const pcb = new Mesh(new BoxGeometry(4.4, .14, 2.5), new MeshStandardMaterial({
		color: 417606,
		roughness: .55,
		metalness: .2
	}));
	pcb.position.y = .08;
	register(pcb, PART_INFO.computer[3].name, PART_INFO.computer[3].desc);
	const cpu = new Group();
	const chip = new Mesh(new BoxGeometry(1.05, .22, 1.05), new MeshStandardMaterial({
		color: 9741240,
		roughness: .25,
		metalness: .85
	}));
	chip.position.y = .25;
	const ring = new Mesh(new BoxGeometry(1.2, .08, 1.2), new MeshStandardMaterial({
		color: 0xf59e0b,
		emissive: 0xd97706,
		emissiveIntensity: .5
	}));
	ring.position.y = .17;
	cpu.add(chip, ring);
	cpu.position.set(-.65, 0, -.1);
	register(cpu, PART_INFO.computer[0].name, PART_INFO.computer[0].desc);
	const ramGroup = new Group();
	for (let i = 0; i < 2; i++) {
		const stick = new Mesh(new BoxGeometry(.18, .65, 1.45), new MeshStandardMaterial({
			color: 959977,
			roughness: .35,
			metalness: .5
		}));
		stick.position.set(.75 + i * .32, .45, -.15);
		ramGroup.add(stick);
	}
	register(ramGroup, PART_INFO.computer[1].name, PART_INFO.computer[1].desc);
	const ssd = new Mesh(new BoxGeometry(1.3, .18, .52), new MeshStandardMaterial({
		color: 1976635,
		roughness: .38,
		metalness: .65
	}));
	ssd.position.set(-.4, .22, .88);
	register(ssd, PART_INFO.computer[2].name, PART_INFO.computer[2].desc);
	return {
		clickables,
		animate: (t) => {
			ring.material.emissiveIntensity = .35 + .45 * Math.abs(Math.sin(t * 2.8));
		}
	};
}
var Labverse3DViewport = ({ lab, title, prefer3D, onToggleMode, onPartSelect }) => {
	const containerRef = (0, import_react.useRef)(null);
	const controlsRef = (0, import_react.useRef)(null);
	const cameraRef = (0, import_react.useRef)(null);
	const [selectedPart, setSelectedPart] = (0, import_react.useState)(null);
	const [isFullscreen, setIsFullscreen] = (0, import_react.useState)(false);
	const [webglError, setWebglError] = (0, import_react.useState)(false);
	const use3D = prefer3D && !webglError;
	(0, import_react.useEffect)(() => {
		setSelectedPart(null);
	}, [lab]);
	(0, import_react.useEffect)(() => {
		if (!use3D || !containerRef.current) return;
		const el = containerRef.current;
		let renderer;
		const isSoftware = detectSoftwareWebGL();
		try {
			renderer = new WebGLRenderer({
				antialias: !isSoftware,
				alpha: true,
				powerPreference: "low-power"
			});
		} catch {
			setWebglError(true);
			return;
		}
		const width = Math.max(280, el.clientWidth);
		const height = Math.max(240, el.clientHeight);
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftware ? 1 : 2));
		renderer.setSize(width, height);
		renderer.outputColorSpace = SRGBColorSpace;
		el.innerHTML = "";
		el.appendChild(renderer.domElement);
		const scene = new Scene();
		scene.background = new Color(725538);
		const camera = new PerspectiveCamera(42, width / height, .1, 100);
		camera.position.set(0, 3.2, 6.4);
		cameraRef.current = camera;
		const controls = new OrbitControls(camera, renderer.domElement);
		controls.enableDamping = true;
		controls.dampingFactor = .08;
		controls.maxPolarAngle = Math.PI / 2 - .05;
		controls.minDistance = 2.6;
		controls.maxDistance = 12;
		controls.target.set(0, .7, 0);
		controls.update();
		controlsRef.current = controls;
		scene.add(new HemisphereLight(0xc7d2fe, 988970, 1.15));
		const keyLight = new DirectionalLight(0xffffff, 1.35);
		keyLight.position.set(4, 7, 5);
		scene.add(keyLight);
		const rimLight = new DirectionalLight(3718648, .55);
		rimLight.position.set(-5, 3, -4);
		scene.add(rimLight);
		const rootGroup = new Group();
		scene.add(rootGroup);
		const { clickables, animate } = buildLabScene(lab, rootGroup);
		const raycaster = new Raycaster();
		const pointer = new Vector2();
		const onPointerDown = (ev) => {
			const rect = renderer.domElement.getBoundingClientRect();
			pointer.x = (ev.clientX - rect.left) / rect.width * 2 - 1;
			pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
			raycaster.setFromCamera(pointer, camera);
			const hits = raycaster.intersectObjects(clickables, true);
			if (hits.length > 0) {
				const ud = hits[0].object.userData;
				if (ud.partName && ud.partDesc) {
					setSelectedPart({
						name: ud.partName,
						desc: ud.partDesc
					});
					onPartSelect?.(ud.partName, ud.partDesc);
				}
			}
		};
		renderer.domElement.addEventListener("pointerdown", onPointerDown);
		const clock = new Clock$1();
		let rafId = 0;
		const loop = () => {
			rafId = requestAnimationFrame(loop);
			animate(clock.getElapsedTime());
			controls.update();
			renderer.render(scene, camera);
		};
		loop();
		const ro = new ResizeObserver(() => {
			const w = Math.max(280, el.clientWidth);
			const h = Math.max(240, el.clientHeight);
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
			renderer.setSize(w, h);
		});
		ro.observe(el);
		return () => {
			cancelAnimationFrame(rafId);
			ro.disconnect();
			renderer.domElement.removeEventListener("pointerdown", onPointerDown);
			controls.dispose();
			scene.traverse((obj) => {
				if (obj.geometry) obj.geometry.dispose();
				const mat = obj.material;
				if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
				else if (mat) mat.dispose();
			});
			renderer.dispose();
		};
	}, [
		lab,
		use3D,
		onPartSelect
	]);
	const handleResetView = () => {
		if (cameraRef.current && controlsRef.current) {
			cameraRef.current.position.set(0, 3.2, 6.4);
			controlsRef.current.target.set(0, .7, 0);
			controlsRef.current.update();
		}
	};
	const parts = PART_INFO[lab] || [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden flex flex-col ${isFullscreen ? "fixed inset-3 z-[110] shadow-2xl" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { className: "w-4 h-4 text-sky-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-semibold text-white truncate",
						children: [
							use3D ? "3D Virtual Lab Room" : "2D Equipment Explorer",
							" · ",
							title
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onToggleMode(!prefer3D),
							className: "inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-3.5 h-3.5" }), prefer3D ? "Switch to 2D" : "Switch to 3D"]
						}),
						use3D && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleResetView,
							className: "inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), "Reset View"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setIsFullscreen((f) => !f),
							className: "inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 cursor-pointer",
							"aria-label": isFullscreen ? "Exit full screen" : "Enter full screen",
							children: isFullscreen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "w-3.5 h-3.5" })
						})
					]
				})]
			}),
			use3D ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `relative w-full ${isFullscreen ? "flex-1 min-h-[420px]" : "h-[260px] sm:h-[300px]"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					ref: containerRef,
					className: "w-full h-full touch-none"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pointer-events-none absolute bottom-2 left-3 text-[11px] text-slate-300/90 bg-slate-950/70 px-2.5 py-1 rounded-md",
					children: "Drag to rotate · Scroll/pinch to zoom · Tap any apparatus to inspect"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-4 bg-slate-900/70 grid grid-cols-1 sm:grid-cols-2 gap-3",
				children: parts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setSelectedPart(p);
						onPartSelect?.(p.name, p.desc);
					},
					className: `rounded-xl border p-3 text-left transition-colors cursor-pointer ${selectedPart?.name === p.name ? "border-sky-400 bg-sky-500/15" : "border-slate-700 bg-slate-950/70 hover:border-slate-500"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-semibold text-white",
						children: p.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[11px] text-slate-400 mt-1 leading-relaxed",
						children: p.desc
					})]
				}, p.name))
			}),
			selectedPart && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-2.5 bg-indigo-950/70 border-t border-indigo-500/30 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-semibold text-sky-300",
					children: [selectedPart.name, ": "]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-slate-200",
					children: selectedPart.desc
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setSelectedPart(null),
					className: "text-[11px] text-slate-400 hover:text-white cursor-pointer shrink-0",
					children: "Dismiss"
				})]
			})
		]
	});
};
// src/components/labverse/PrecisionInstruments.tsx
var VERNIER_OBJECTS = [
	{
		name: "Steel Marble",
		cm: 1.84
	},
	{
		name: "Aluminium Cylinder",
		cm: 2.37
	},
	{
		name: "Copper Coin",
		cm: 2.52
	},
	{
		name: "Wooden Cube",
		cm: 3.16
	}
];
var VernierCalipersLab = () => {
	const [trueCm, setTrueCm] = (0, import_react.useState)(1.84);
	const [zeroErrorMm, setZeroErrorMm] = (0, import_react.useState)(0);
	const [guessCm, setGuessCm] = (0, import_react.useState)("");
	const [feedback, setFeedback] = (0, import_react.useState)(null);
	const lcCm = .01;
	const zeroErrCm = zeroErrorMm * .01;
	const observedCm = Number((trueCm + zeroErrCm).toFixed(2));
	const msrCm = Math.floor(observedCm * 10) / 10;
	const vsrDiv = Math.round((observedCm - msrCm) * 100);
	const correctedCm = Number((msrCm + vsrDiv * lcCm - zeroErrCm).toFixed(2));
	const jawOffsetPx = Math.min(260, Math.max(0, trueCm * 48));
	const handleCheck = () => {
		const val = Number(guessCm);
		if (!guessCm.trim() || Number.isNaN(val)) {
			setFeedback({
				ok: false,
				msg: "Enter your calculated reading in cm (for example: 1.84)."
			});
			return;
		}
		const diff = Math.abs(val - trueCm);
		if (diff <= .015) setFeedback({
			ok: true,
			msg: `Exact match! MSR (${msrCm.toFixed(1)} cm) + VSR (${vsrDiv} × 0.01 cm) − Zero Error (${zeroErrCm >= 0 ? "+" : ""}${zeroErrCm.toFixed(2)} cm) = ${correctedCm.toFixed(2)} cm.`
		});
		else setFeedback({
			ok: false,
			msg: `Off by ${diff.toFixed(2)} cm. Hint: Read the last main scale mark left of Vernier 0 (${msrCm.toFixed(1)} cm), add coinciding division ${vsrDiv} × 0.01 cm, then subtract zero error (${zeroErrCm.toFixed(2)} cm).`
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4 text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold text-slate-600 dark:text-slate-300",
						children: "Sample Objects:"
					}),
					VERNIER_OBJECTS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setTrueCm(o.cm);
							setFeedback(null);
						},
						className: `px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${Math.abs(trueCm - o.cm) < .001 ? "bg-sky-600 border-sky-400 text-white" : "border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
						children: o.name
					}, o.name)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setTrueCm(Number((.6 + Math.random() * 4.2).toFixed(2)));
							setGuessCm("");
							setFeedback(null);
						},
						className: "px-2.5 py-1 rounded-lg border border-indigo-400 text-indigo-600 dark:text-indigo-300 font-semibold inline-flex items-center gap-1 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3 h-3" }), " Random Test"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 p-3 overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 640 165",
					className: "w-full min-w-[460px] h-auto",
					"aria-label": "Interactive Vernier Calipers",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "40",
							y: "34",
							width: "560",
							height: "44",
							rx: "4",
							fill: "#cbd5e1",
							stroke: "#475569",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M40 78 L40 142 L68 118 L68 78 Z",
							fill: "#94a3b8",
							stroke: "#334155",
							strokeWidth: "1.5"
						}),
						Array.from({ length: 61 }).map((_, mm) => {
							const x = 68 + mm * 4.8;
							const isCm = mm % 10 === 0;
							const isHalf = mm % 5 === 0 && !isCm;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: x,
								y1: 78,
								x2: x,
								y2: isCm ? 56 : isHalf ? 63 : 68,
								stroke: "#0f172a",
								strokeWidth: isCm ? 1.6 : 1
							}), isCm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								x,
								y: 50,
								textAnchor: "middle",
								fontSize: "11",
								fontWeight: "bold",
								fill: "#0f172a",
								children: mm / 10
							})] }, mm);
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "68",
							y: "95",
							width: Math.max(4, jawOffsetPx),
							height: "28",
							rx: "4",
							fill: "#f59e0b",
							fillOpacity: "0.82",
							stroke: "#b45309"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							transform: `translate(${jawOffsetPx}, 0)`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d: "M68 78 L68 142 L94 118 L94 78 Z",
									fill: "#64748b",
									stroke: "#1e293b",
									strokeWidth: "1.5"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: "68",
									y: "78",
									width: "110",
									height: "24",
									rx: "2",
									fill: "#0ea5e9",
									fillOpacity: "0.22",
									stroke: "#0284c7",
									strokeWidth: "1.2"
								}),
								Array.from({ length: 11 }).map((_, v) => {
									const vx = 68 + v * 4.32;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: vx,
										y1: 78,
										x2: vx,
										y2: 92,
										stroke: v === vsrDiv ? "#dc2626" : "#0f172a",
										strokeWidth: v === vsrDiv ? 2.2 : 1.1
									}), (v === 0 || v === 5 || v === 10) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: vx,
										y: 101,
										textAnchor: "middle",
										fontSize: "9",
										fontWeight: "bold",
										fill: "#0369a1",
										children: v
									})] }, v);
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "530",
							y: "54",
							fontSize: "10",
							fontWeight: "bold",
							fill: "#334155",
							children: "Main Scale (cm)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "415",
							y: "138",
							fontSize: "10",
							fill: "#dc2626",
							fontWeight: "bold",
							children: "Red mark = coinciding Vernier div"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block font-medium text-slate-700 dark:text-slate-200",
					children: [
						"Jaw Position / Object Diameter: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [trueCm.toFixed(2), " cm"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: .2,
							max: 5.2,
							step: .01,
							value: trueCm,
							onChange: (e) => {
								setTrueCm(Number(e.target.value));
								setFeedback(null);
							},
							className: "w-full accent-sky-600 mt-1"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block font-medium text-slate-700 dark:text-slate-200",
					children: [
						"Zero Error: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
							zeroErrCm >= 0 ? "+" : "",
							zeroErrCm.toFixed(2),
							" cm"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: -3,
							max: 3,
							step: 1,
							value: zeroErrorMm,
							onChange: (e) => {
								setZeroErrorMm(Number(e.target.value));
								setFeedback(null);
							},
							className: "w-full accent-amber-500 mt-1"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-2 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-slate-200 dark:border-slate-700 p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-500",
							children: "Least Count (LC)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-slate-900 dark:text-white",
							children: "0.01 cm"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-slate-200 dark:border-slate-700 p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-500",
							children: "Main Scale (MSR)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-bold text-slate-900 dark:text-white",
							children: [msrCm.toFixed(1), " cm"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-slate-200 dark:border-slate-700 p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-500",
							children: "Coinciding (VSR)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-bold text-sky-600 dark:text-sky-400",
							children: ["Div ", vsrDiv]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-slate-200 dark:border-slate-700 p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-500",
							children: "Formula"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-[11px] text-slate-900 dark:text-white",
							children: "MSR + VSR×LC − ZE"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 pt-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "number",
					step: "0.01",
					value: guessCm,
					onChange: (e) => setGuessCm(e.target.value),
					placeholder: "Enter corrected reading (cm)",
					className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 w-56"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: handleCheck,
					className: "px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer",
					children: "Verify My Reading"
				})]
			}),
			feedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `rounded-xl border p-2.5 flex items-start gap-2 ${feedback.ok ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200" : "border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200"}`,
				children: [feedback.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 mt-0.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: feedback.msg })]
			})
		]
	});
};
var SCREW_SAMPLES = [
	{
		name: "Copper Wire",
		mm: 1.42
	},
	{
		name: "Aluminium Foil Stack",
		mm: .68
	},
	{
		name: "Glass Slide",
		mm: 2.15
	},
	{
		name: "Lead Shot",
		mm: 3.74
	}
];
var ScrewGaugeLab = () => {
	const [trueMm, setTrueMm] = (0, import_react.useState)(1.42);
	const [zeroErrorDiv, setZeroErrorDiv] = (0, import_react.useState)(0);
	const [guessMm, setGuessMm] = (0, import_react.useState)("");
	const [feedback, setFeedback] = (0, import_react.useState)(null);
	const lcMm = .01;
	const zeroErrMm = zeroErrorDiv * lcMm;
	const observedMm = Number((trueMm + zeroErrMm).toFixed(2));
	const psrMm = Math.floor(observedMm);
	const csrDiv = Math.round((observedMm - psrMm) * 100);
	const correctedMm = Number((psrMm + csrDiv * lcMm - zeroErrMm).toFixed(2));
	const handleCheck = () => {
		const val = Number(guessMm);
		if (!guessMm.trim() || Number.isNaN(val)) {
			setFeedback({
				ok: false,
				msg: "Enter your calculated thickness in mm (e.g., 1.42)."
			});
			return;
		}
		const diff = Math.abs(val - trueMm);
		if (diff <= .015) setFeedback({
			ok: true,
			msg: `Correct! PSR (${psrMm} mm) + CSR (${csrDiv} × 0.01 mm) − Zero Error (${zeroErrMm >= 0 ? "+" : ""}${zeroErrMm.toFixed(2)} mm) = ${correctedMm.toFixed(2)} mm.`
		});
		else setFeedback({
			ok: false,
			msg: `Off by ${diff.toFixed(2)} mm. Hint: PSR = ${psrMm} mm, CSR = ${csrDiv}, LC = 0.01 mm, Zero Error = ${zeroErrMm.toFixed(2)} mm.`
		});
	};
	const sleeveShift = Math.min(180, trueMm * 18);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4 text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-semibold text-slate-600 dark:text-slate-300",
					children: "Test Wire / Sheet:"
				}), SCREW_SAMPLES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						setTrueMm(s.mm);
						setFeedback(null);
					},
					className: `px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${Math.abs(trueMm - s.mm) < .001 ? "bg-indigo-600 border-indigo-400 text-white" : "border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
					children: s.name
				}, s.name))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 p-3 overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 640 160",
					className: "w-full min-w-[460px] h-auto",
					"aria-label": "Interactive Micrometer Screw Gauge",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M55 60 L55 128 Q125 148 195 128 L195 60 L178 60 L178 112 Q125 128 72 112 L72 60 Z",
							fill: "#475569",
							stroke: "#1e293b",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "72",
							y: "70",
							width: "22",
							height: "16",
							fill: "#cbd5e1",
							stroke: "#334155"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "94",
							y: "64",
							width: Math.max(4, trueMm * 8),
							height: "28",
							rx: "3",
							fill: "#f59e0b",
							stroke: "#b45309"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: 94 + trueMm * 8,
							y: "70",
							width: "120",
							height: "16",
							fill: "#94a3b8",
							stroke: "#334155"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "200",
							y: "54",
							width: "160",
							height: "48",
							rx: "3",
							fill: "#e2e8f0",
							stroke: "#334155",
							strokeWidth: "1.4"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "200",
							y1: "78",
							x2: "360",
							y2: "78",
							stroke: "#dc2626",
							strokeWidth: "1.5"
						}),
						Array.from({ length: 11 }).map((_, mm) => {
							const x = 212 + mm * 13;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: x,
								y1: 78,
								x2: x,
								y2: mm % 5 === 0 ? 58 : 66,
								stroke: "#0f172a",
								strokeWidth: mm % 5 === 0 ? 1.5 : 1
							}), mm % 5 === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								x,
								y: 53,
								fontSize: "9",
								textAnchor: "middle",
								fill: "#0f172a",
								fontWeight: "bold",
								children: mm
							})] }, mm);
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							transform: `translate(${Math.min(100, sleeveShift * .45)}, 0)`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: "330",
									y: "42",
									width: "130",
									height: "72",
									rx: "6",
									fill: "#64748b",
									stroke: "#0f172a",
									strokeWidth: "1.5"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: "460",
									y: "62",
									width: "70",
									height: "32",
									rx: "4",
									fill: "#334155"
								}),
								Array.from({ length: 5 }).map((_, i) => {
									const markVal = (csrDiv + (i - 2) * 5 + 100) % 100;
									const y = 78 + (i - 2) * 14;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: "330",
										y1: y,
										x2: "352",
										y2: y,
										stroke: i === 2 ? "#fde047" : "#f8fafc",
										strokeWidth: i === 2 ? 2.2 : 1.1
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: "360",
										y: y + 3,
										fontSize: "10",
										fontWeight: "bold",
										fill: i === 2 ? "#fde047" : "#e2e8f0",
										children: markVal
									})] }, i);
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "215",
							y: "138",
							fontSize: "10",
							fill: "#0f172a",
							fontWeight: "bold",
							children: "Pitch = 1 mm · 100 Circular Divs · LC = 0.01 mm"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block font-medium text-slate-700 dark:text-slate-200",
					children: [
						"Spindle Gap / Thickness: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [trueMm.toFixed(2), " mm"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: .1,
							max: 6.5,
							step: .01,
							value: trueMm,
							onChange: (e) => {
								setTrueMm(Number(e.target.value));
								setFeedback(null);
							},
							className: "w-full accent-indigo-600 mt-1"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block font-medium text-slate-700 dark:text-slate-200",
					children: [
						"Zero Error: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
							zeroErrMm >= 0 ? "+" : "",
							zeroErrMm.toFixed(2),
							" mm"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: -5,
							max: 5,
							step: 1,
							value: zeroErrorDiv,
							onChange: (e) => {
								setZeroErrorDiv(Number(e.target.value));
								setFeedback(null);
							},
							className: "w-full accent-amber-500 mt-1"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-slate-200 dark:border-slate-700 p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-500",
							children: "Pitch Scale (PSR)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-bold text-slate-900 dark:text-white",
							children: [psrMm, " mm"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-slate-200 dark:border-slate-700 p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-500",
							children: "Circular Scale (CSR)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-bold text-indigo-600 dark:text-indigo-400",
							children: ["Div ", csrDiv]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-slate-200 dark:border-slate-700 p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-500",
							children: "Corrected Formula"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-[11px] text-slate-900 dark:text-white",
							children: "PSR + CSR×0.01 − ZE"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 pt-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "number",
					step: "0.01",
					value: guessMm,
					onChange: (e) => setGuessMm(e.target.value),
					placeholder: "Enter corrected reading (mm)",
					className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 w-56"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: handleCheck,
					className: "px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer",
					children: "Verify My Reading"
				})]
			}),
			feedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `rounded-xl border p-2.5 flex items-start gap-2 ${feedback.ok ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200" : "border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200"}`,
				children: [feedback.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 mt-0.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: feedback.msg })]
			})
		]
	});
};
var OpticalBenchLab = () => {
	const [elementType, setElementType] = (0, import_react.useState)("convex_lens");
	const [fMag, setFMag] = (0, import_react.useState)(20);
	const [uMag, setUMag] = (0, import_react.useState)(40);
	const [screenPos, setScreenPos] = (0, import_react.useState)(40);
	const calc = (0, import_react.useMemo)(() => {
		const f = elementType === "concave_lens" ? -fMag : fMag;
		const u = -uMag;
		let v = 1e400;
		let m = 0;
		if (elementType === "concave_mirror") {
			const denom = 1 / -fMag - 1 / u;
			v = Math.abs(denom) < 1e-4 ? 1e400 : 1 / denom;
			m = Number.isFinite(v) ? -v / u : 0;
		} else {
			const denom = 1 / f + 1 / u;
			v = Math.abs(denom) < 1e-4 ? 1e400 : 1 / denom;
			m = Number.isFinite(v) ? v / u : 0;
		}
		const isReal = elementType === "concave_mirror" ? Number.isFinite(v) && v < 0 : Number.isFinite(v) && v > 0;
		const vDist = Number.isFinite(v) ? Math.abs(v) : 1e400;
		const focusError = Number.isFinite(vDist) ? Math.abs(screenPos - vDist) : 99;
		return {
			f,
			u,
			v,
			m,
			isReal,
			vDist,
			focusError
		};
	}, [
		elementType,
		fMag,
		uMag,
		screenPos
	]);
	const cx = 320;
	const cy = 95;
	const scale = 2.9;
	const objX = cx - Math.min(80, uMag) * scale;
	const imgX = Number.isFinite(calc.vDist) ? elementType === "concave_mirror" ? cx - Math.min(80, calc.vDist) * scale : calc.isReal ? cx + Math.min(80, calc.vDist) * scale : cx - Math.min(80, calc.vDist) * scale : 580;
	const scrX = elementType === "concave_mirror" ? cx - screenPos * scale : cx + screenPos * scale;
	const imgH = Math.max(-68, Math.min(68, 38 * calc.m));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4 text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1.5",
				children: [
					["convex_lens", "Convex Lens"],
					["concave_lens", "Concave Lens"],
					["concave_mirror", "Concave Mirror"]
				].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setElementType(id),
					className: `px-3 py-1.5 rounded-lg font-semibold border cursor-pointer ${elementType === id ? "bg-sky-600 border-sky-400 text-white" : "border-slate-300 dark:border-slate-700"}`,
					children: label
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 p-3 overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 640 190",
					className: "w-full min-w-[460px] h-auto",
					"aria-label": "Interactive Optical Bench",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "20",
							y1: cy,
							x2: "620",
							y2: cy,
							stroke: "#475569",
							strokeDasharray: "5 4"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: cx - fMag * scale,
							cy,
							r: "3",
							fill: "#facc15"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: cx - fMag * scale,
							y: 109,
							fontSize: "9",
							fill: "#fde047",
							textAnchor: "middle",
							children: "F"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: cx + fMag * scale,
							cy,
							r: "3",
							fill: "#facc15"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: cx + fMag * scale,
							y: 109,
							fontSize: "9",
							fill: "#fde047",
							textAnchor: "middle",
							children: "F'"
						}),
						elementType === "convex_lens" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx,
							cy,
							rx: "10",
							ry: "70",
							fill: "#38bdf8",
							fillOpacity: "0.28",
							stroke: "#38bdf8",
							strokeWidth: "2"
						}),
						elementType === "concave_lens" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: `M310 25 Q${cx} ${cy} 310 165 L330 165 Q${cx} ${cy} 330 25 Z`,
							fill: "#38bdf8",
							fillOpacity: "0.25",
							stroke: "#38bdf8",
							strokeWidth: "2"
						}),
						elementType === "concave_mirror" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: `M${cx} 23 Q338 ${cy} ${cx} 167`,
							fill: "none",
							stroke: "#94a3b8",
							strokeWidth: "4"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: objX,
							y1: cy,
							x2: objX,
							y2: 57,
							stroke: "#22c55e",
							strokeWidth: "3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
							points: `${objX},51 ${objX - 5},60 ${objX + 5},60`,
							fill: "#22c55e"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: objX,
							y: 119,
							fontSize: "9",
							fill: "#86efac",
							textAnchor: "middle",
							children: "Object"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: objX,
							y1: 57,
							x2: cx,
							y2: 57,
							stroke: "#f59e0b",
							strokeWidth: "1.6"
						}),
						Number.isFinite(calc.vDist) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: cx,
							y1: 57,
							x2: imgX,
							y2: cy - imgH,
							stroke: "#f59e0b",
							strokeWidth: "1.6",
							strokeDasharray: calc.isReal ? void 0 : "4 3"
						}),
						Number.isFinite(calc.vDist) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: imgX,
							y1: cy,
							x2: imgX,
							y2: cy - imgH,
							stroke: calc.isReal ? "#f43f5e" : "#c084fc",
							strokeWidth: "2.8",
							strokeDasharray: calc.isReal ? void 0 : "4 3"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: imgX,
							y: cy + (imgH >= 0 ? -imgH - 6 : -imgH + 12),
							fontSize: "9",
							fill: calc.isReal ? "#fda4af" : "#d8b4fe",
							textAnchor: "middle",
							children: calc.isReal ? "Real Img" : "Virtual Img"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: scrX,
							y1: 24,
							x2: scrX,
							y2: 166,
							stroke: calc.focusError <= 2 ? "#10b981" : "#94a3b8",
							strokeWidth: "3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
							x: scrX,
							y: 18,
							fontSize: "9",
							fill: calc.focusError <= 2 ? "#6ee7b7" : "#cbd5e1",
							textAnchor: "middle",
							children: [
								"Screen (",
								screenPos,
								" cm)"
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "font-medium text-slate-700 dark:text-slate-200",
						children: [
							"Focal Length |f|: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [fMag, " cm"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: 10,
								max: 30,
								value: fMag,
								onChange: (e) => setFMag(Number(e.target.value)),
								className: "w-full accent-amber-500 mt-1"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "font-medium text-slate-700 dark:text-slate-200",
						children: [
							"Object Distance |u|: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [uMag, " cm"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: 12,
								max: 75,
								value: uMag,
								onChange: (e) => setUMag(Number(e.target.value)),
								className: "w-full accent-emerald-500 mt-1"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "font-medium text-slate-700 dark:text-slate-200",
						children: [
							"Move Screen: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [screenPos, " cm"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: 10,
								max: 80,
								value: screenPos,
								onChange: (e) => setScreenPos(Number(e.target.value)),
								className: "w-full accent-sky-500 mt-1"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-2 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-slate-200 dark:border-slate-700 p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-500",
							children: "Image Distance (v)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-slate-900 dark:text-white",
							children: Number.isFinite(calc.v) ? `${calc.v.toFixed(1)} cm` : "∞ (Parallel)"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-slate-200 dark:border-slate-700 p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-500",
							children: "Magnification (m)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-sky-600 dark:text-sky-400",
							children: Number.isFinite(calc.v) ? `${calc.m.toFixed(2)}×` : "—"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-slate-200 dark:border-slate-700 p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-500",
							children: "Nature"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-slate-900 dark:text-white",
							children: !Number.isFinite(calc.v) ? "At Infinity" : calc.isReal ? "Real & Inverted" : "Virtual & Erect"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-slate-200 dark:border-slate-700 p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-500",
							children: "Screen Focus"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: `font-bold ${calc.isReal && calc.focusError <= 2 ? "text-emerald-600" : "text-amber-600"}`,
							children: !calc.isReal ? "Virtual (No Screen)" : calc.focusError <= 2 ? "Sharp Focus!" : `Off by ${calc.focusError.toFixed(1)} cm`
						})]
					})
				]
			})
		]
	});
};
// src/components/labverse/LabverseSimulators.tsx
var PH_SOLUTIONS = [
	{
		name: "Dilute HCl (Simulated)",
		pH: 1.2,
		litmus: "Red",
		phenol: "Colourless",
		methyl: "Red",
		universal: "#dc2626"
	},
	{
		name: "Lemon Juice",
		pH: 2.2,
		litmus: "Red",
		phenol: "Colourless",
		methyl: "Red",
		universal: "#ef4444"
	},
	{
		name: "Vinegar",
		pH: 3.1,
		litmus: "Red",
		phenol: "Colourless",
		methyl: "Orange-Red",
		universal: "#f97316"
	},
	{
		name: "Pure Water",
		pH: 7,
		litmus: "No change",
		phenol: "Colourless",
		methyl: "Orange-Yellow",
		universal: "#22c55e"
	},
	{
		name: "Baking Soda",
		pH: 8.4,
		litmus: "Blue",
		phenol: "Light Pink",
		methyl: "Yellow",
		universal: "#0ea5e9"
	},
	{
		name: "Soap Solution",
		pH: 9.8,
		litmus: "Blue",
		phenol: "Pink",
		methyl: "Yellow",
		universal: "#3b82f6"
	},
	{
		name: "Dilute NaOH (Simulated)",
		pH: 13,
		litmus: "Blue",
		phenol: "Deep Pink",
		methyl: "Yellow",
		universal: "#7c3aed"
	}
];
var MIX_REACTIONS = [
	{
		key: "HCl+NaOH",
		a: "HCl (aq)",
		b: "NaOH (aq)",
		color: "#d1fae5",
		effect: "Neutralization (Exothermic)",
		gasOrPpt: "None — forms NaCl + H₂O",
		deltaT: "+5.4 °C",
		eq: "HCl + NaOH → NaCl + H₂O"
	},
	{
		key: "BaCl2+Na2SO4",
		a: "BaCl₂ (aq)",
		b: "Na₂SO₄ (aq)",
		color: "#f8fafc",
		effect: "Double Displacement",
		gasOrPpt: "White precipitate (BaSO₄)",
		deltaT: "+0.4 °C",
		eq: "BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl"
	},
	{
		key: "CuSO4+Fe",
		a: "CuSO₄ (aq)",
		b: "Fe nail (s)",
		color: "#86efac",
		effect: "Displacement Reaction",
		gasOrPpt: "Blue → pale green + reddish Cu deposit",
		deltaT: "+1.8 °C",
		eq: "Fe + CuSO₄ → FeSO₄ + Cu↓"
	},
	{
		key: "Vinegar+BakingSoda",
		a: "CH₃COOH",
		b: "NaHCO₃",
		color: "#e0f2fe",
		effect: "Effervescence (Endothermic)",
		gasOrPpt: "Vigorous CO₂ gas bubbles",
		deltaT: "−2.1 °C",
		eq: "CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑"
	}
];
var PERIODIC_ELEMENTS = [
	{
		z: 1,
		sym: "H",
		name: "Hydrogen",
		mass: "1.008",
		cat: "Non-metal",
		shells: [1]
	},
	{
		z: 2,
		sym: "He",
		name: "Helium",
		mass: "4.003",
		cat: "Noble gas",
		shells: [2]
	},
	{
		z: 3,
		sym: "Li",
		name: "Lithium",
		mass: "6.94",
		cat: "Alkali metal",
		shells: [2, 1]
	},
	{
		z: 4,
		sym: "Be",
		name: "Beryllium",
		mass: "9.012",
		cat: "Alkaline earth",
		shells: [2, 2]
	},
	{
		z: 5,
		sym: "B",
		name: "Boron",
		mass: "10.81",
		cat: "Metalloid",
		shells: [2, 3]
	},
	{
		z: 6,
		sym: "C",
		name: "Carbon",
		mass: "12.011",
		cat: "Non-metal",
		shells: [2, 4]
	},
	{
		z: 7,
		sym: "N",
		name: "Nitrogen",
		mass: "14.007",
		cat: "Non-metal",
		shells: [2, 5]
	},
	{
		z: 8,
		sym: "O",
		name: "Oxygen",
		mass: "15.999",
		cat: "Non-metal",
		shells: [2, 6]
	},
	{
		z: 9,
		sym: "F",
		name: "Fluorine",
		mass: "18.998",
		cat: "Halogen",
		shells: [2, 7]
	},
	{
		z: 10,
		sym: "Ne",
		name: "Neon",
		mass: "20.180",
		cat: "Noble gas",
		shells: [2, 8]
	},
	{
		z: 11,
		sym: "Na",
		name: "Sodium",
		mass: "22.990",
		cat: "Alkali metal",
		shells: [
			2,
			8,
			1
		]
	},
	{
		z: 12,
		sym: "Mg",
		name: "Magnesium",
		mass: "24.305",
		cat: "Alkaline earth",
		shells: [
			2,
			8,
			2
		]
	},
	{
		z: 13,
		sym: "Al",
		name: "Aluminium",
		mass: "26.982",
		cat: "Metal",
		shells: [
			2,
			8,
			3
		]
	},
	{
		z: 14,
		sym: "Si",
		name: "Silicon",
		mass: "28.085",
		cat: "Metalloid",
		shells: [
			2,
			8,
			4
		]
	},
	{
		z: 15,
		sym: "P",
		name: "Phosphorus",
		mass: "30.974",
		cat: "Non-metal",
		shells: [
			2,
			8,
			5
		]
	},
	{
		z: 16,
		sym: "S",
		name: "Sulfur",
		mass: "32.06",
		cat: "Non-metal",
		shells: [
			2,
			8,
			6
		]
	},
	{
		z: 17,
		sym: "Cl",
		name: "Chlorine",
		mass: "35.45",
		cat: "Halogen",
		shells: [
			2,
			8,
			7
		]
	},
	{
		z: 18,
		sym: "Ar",
		name: "Argon",
		mass: "39.948",
		cat: "Noble gas",
		shells: [
			2,
			8,
			8
		]
	},
	{
		z: 19,
		sym: "K",
		name: "Potassium",
		mass: "39.098",
		cat: "Alkali metal",
		shells: [
			2,
			8,
			8,
			1
		]
	},
	{
		z: 20,
		sym: "Ca",
		name: "Calcium",
		mass: "40.078",
		cat: "Alkaline earth",
		shells: [
			2,
			8,
			8,
			2
		]
	}
];
var LabverseSimulators = ({ simulatorId, onStateSummary }) => {
	const [voltage, setVoltage] = (0, import_react.useState)(6);
	const [resistance, setResistance] = (0, import_react.useState)(10);
	const [circuitMode, setCircuitMode] = (0, import_react.useState)("series");
	const [r1, setR1] = (0, import_react.useState)(10);
	const [r2, setR2] = (0, import_react.useState)(20);
	const [snellDir, setSnellDir] = (0, import_react.useState)("air_glass");
	const [incAngle, setIncAngle] = (0, import_react.useState)(35);
	const [pendLen, setPendLen] = (0, import_react.useState)(1);
	const [pendGravity, setPendGravity] = (0, import_react.useState)(9.8);
	const [pendPlaying, setPendPlaying] = (0, import_react.useState)(true);
	const [pendPhase, setPendPhase] = (0, import_react.useState)(0);
	const [freq, setFreq] = (0, import_react.useState)(440);
	const [amp, setAmp] = (0, import_react.useState)(.6);
	const [soundOn, setSoundOn] = (0, import_react.useState)(false);
	const audioCtxRef = (0, import_react.useRef)(null);
	const oscRef = (0, import_react.useRef)(null);
	const gainRef = (0, import_react.useRef)(null);
	const [magFlip, setMagFlip] = (0, import_react.useState)(false);
	const [probeAngle, setProbeAngle] = (0, import_react.useState)(45);
	const [phIdx, setPhIdx] = (0, import_react.useState)(3);
	const [indicator, setIndicator] = (0, import_react.useState)("universal");
	const [mixIdx, setMixIdx] = (0, import_react.useState)(0);
	const [sepMix, setSepMix] = (0, import_react.useState)("sand_water");
	const [sepMethod, setSepMethod] = (0, import_react.useState)("filtration");
	const [metalStrip, setMetalStrip] = (0, import_react.useState)("Zn");
	const [saltSol, setSaltSol] = (0, import_react.useState)("CuSO4");
	const [elemZ, setElemZ] = (0, import_react.useState)(6);
	const [organ, setOrgan] = (0, import_react.useState)("heart");
	const [cellType, setCellType] = (0, import_react.useState)("plant");
	const [organelle, setOrganelle] = (0, import_react.useState)("Nucleus");
	const [slide, setSlide] = (0, import_react.useState)("onion");
	const [magPower, setMagPower] = (0, import_react.useState)(100);
	const [focusPos, setFocusPos] = (0, import_react.useState)(72);
	const [lightLvl, setLightLvl] = (0, import_react.useState)(65);
	const [co2Lvl, setCo2Lvl] = (0, import_react.useState)(50);
	const [tempC, setTempC] = (0, import_react.useState)(26);
	const [p1, setP1] = (0, import_react.useState)("Tt");
	const [p2, setP2] = (0, import_react.useState)("Tt");
	const [producerJ, setProducerJ] = (0, import_react.useState)(1e4);
	const [solidType, setSolidType] = (0, import_react.useState)("cylinder");
	const [dimR, setDimR] = (0, import_react.useState)(5);
	const [dimH, setDimH] = (0, import_react.useState)(10);
	const [trigDeg, setTrigDeg] = (0, import_react.useState)(45);
	const [coinHeads, setCoinHeads] = (0, import_react.useState)(0);
	const [coinTails, setCoinTails] = (0, import_react.useState)(0);
	const [diceCounts, setDiceCounts] = (0, import_react.useState)([
		0,
		0,
		0,
		0,
		0,
		0
	]);
	const [ax, setAx] = (0, import_react.useState)(1);
	const [ay, setAy] = (0, import_react.useState)(2);
	const [bx, setBx] = (0, import_react.useState)(4);
	const [by, setBy] = (0, import_react.useState)(6);
	const [gate, setGate] = (0, import_react.useState)("AND");
	const [inA, setInA] = (0, import_react.useState)(1);
	const [inB, setInB] = (0, import_react.useState)(0);
	const [bits, setBits] = (0, import_react.useState)([
		0,
		0,
		1,
		0,
		1,
		0,
		1,
		0
	]);
	const [sortAlgo, setSortAlgo] = (0, import_react.useState)("bubble");
	const [sortArr, setSortArr] = (0, import_react.useState)([
		42,
		19,
		68,
		12,
		55,
		29,
		77,
		8
	]);
	const [sortStepIdx, setSortStepIdx] = (0, import_react.useState)(0);
	const [sortSwaps, setSortSwaps] = (0, import_react.useState)(0);
	const [hwPart, setHwPart] = (0, import_react.useState)("CPU");
	const [packetHop, setPacketHop] = (0, import_react.useState)(0);
	const [samplePass, setSamplePass] = (0, import_react.useState)("Study#2026!");
	(0, import_react.useEffect)(() => {
		if (simulatorId !== "pendulum_gravity" || !pendPlaying) return;
		let raf = 0;
		let last = performance.now();
		const tick = (now) => {
			const dt = Math.min(.05, (now - last) / 1e3);
			last = now;
			const omega = Math.sqrt(pendGravity / pendLen);
			setPendPhase((p) => p + omega * dt);
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [
		simulatorId,
		pendPlaying,
		pendLen,
		pendGravity
	]);
	(0, import_react.useEffect)(() => {
		if (simulatorId !== "wave_sound" || !soundOn) {
			if (oscRef.current) {
				try {
					oscRef.current.stop();
				} catch {}
				oscRef.current = null;
			}
			return;
		}
		try {
			const ctx = audioCtxRef.current || new AudioContext();
			audioCtxRef.current = ctx;
			if (!oscRef.current) {
				const osc = ctx.createOscillator();
				const gain = ctx.createGain();
				osc.type = "sine";
				osc.frequency.value = freq;
				gain.gain.value = Math.min(.18, amp * .16);
				osc.connect(gain);
				gain.connect(ctx.destination);
				osc.start();
				oscRef.current = osc;
				gainRef.current = gain;
			} else {
				oscRef.current.frequency.setValueAtTime(freq, ctx.currentTime);
				gainRef.current?.gain.setValueAtTime(Math.min(.18, amp * .16), ctx.currentTime);
			}
		} catch {}
	}, [
		simulatorId,
		soundOn,
		freq,
		amp
	]);
	(0, import_react.useEffect)(() => {
		return () => {
			try {
				oscRef.current?.stop();
			} catch {}
			try {
				audioCtxRef.current?.close();
			} catch {}
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!onStateSummary) return;
		if (simulatorId === "ohms_law") {
			const i = voltage / resistance;
			onStateSummary(`Voltage=${voltage}V, Resistance=${resistance}Ω, Current=${i.toFixed(2)}A, Power=${(voltage * i).toFixed(2)}W`);
		} else if (simulatorId === "ph_indicators") {
			const s = PH_SOLUTIONS[phIdx];
			onStateSummary(`Testing ${s.name}, pH=${s.pH}, Indicator=${indicator}`);
		} else if (simulatorId === "photosynthesis") onStateSummary(`Light=${lightLvl}%, CO2=${co2Lvl}%, Temp=${tempC}°C`);
		else if (simulatorId === "logic_gates") onStateSummary(`Gate=${gate}, A=${inA}, B=${inB}`);
	}, [
		simulatorId,
		voltage,
		resistance,
		phIdx,
		indicator,
		lightLvl,
		co2Lvl,
		tempC,
		gate,
		inA,
		inB,
		onStateSummary
	]);
	const punnett = (0, import_react.useMemo)(() => {
		const g1 = [p1[0], p1[1]];
		const g2 = [p2[0], p2[1]];
		const grid = g1.flatMap((a) => g2.map((b) => [a, b].sort().join("")));
		const tall = grid.filter((g) => g.includes("T")).length;
		return {
			g1,
			g2,
			grid,
			tallPct: tall / 4 * 100,
			dwarfPct: (4 - tall) / 4 * 100
		};
	}, [p1, p2]);
	if (simulatorId === "vernier_calipers") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VernierCalipersLab, {});
	if (simulatorId === "screw_gauge") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrewGaugeLab, {});
	if (simulatorId === "optics_lens_mirror") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OpticalBenchLab, {})
	});
	if (simulatorId === "equation_balancer" || simulatorId === "graph_plotter") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-xs text-slate-500 dark:text-slate-400",
			children: [
				"Interactive Simulation · Select the matching tab below (",
				simulatorId === "equation_balancer" ? "Chemistry Balancer" : "Quadratic Grapher",
				") to adjust live variables."
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InteractiveStemSimulators, {})]
	});
	if (simulatorId === "ohms_law") {
		const current = voltage / resistance;
		const power = voltage * current;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
							children: [
								"Voltage V: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-bold tabular-nums",
									children: [voltage, " V"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 1,
									max: 24,
									value: voltage,
									onChange: (e) => setVoltage(Number(e.target.value)),
									className: "w-full mt-1"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-medium text-slate-700 dark:text-slate-300",
							children: [
								"Resistance R: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-bold tabular-nums",
									children: [resistance, " Ω"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 2,
									max: 50,
									value: resistance,
									onChange: (e) => setResistance(Number(e.target.value)),
									className: "w-full mt-1"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/70 dark:bg-slate-900/70",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-slate-500",
									children: "Current (I = V/R)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xl font-bold text-sky-600 dark:text-sky-400 tabular-nums",
									children: [current.toFixed(2), " A"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/70 dark:bg-slate-900/70",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-slate-500",
									children: "Power (P = VI)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xl font-bold text-amber-600 dark:text-amber-400 tabular-nums",
									children: [power.toFixed(2), " W"]
								})]
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 300 180",
					className: "w-full rounded-xl bg-slate-950 border border-slate-800 p-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "36",
							y1: "150",
							x2: "280",
							y2: "150",
							stroke: "#475569",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "36",
							y1: "20",
							x2: "36",
							y2: "150",
							stroke: "#475569",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "36",
							y1: "150",
							x2: 36 + voltage / 24 * 235,
							y2: 150 - Math.min(125, current / 4 * 125),
							stroke: "#38bdf8",
							strokeWidth: "2.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: 36 + voltage / 24 * 235,
							cy: 150 - Math.min(125, current / 4 * 125),
							r: "5",
							fill: "#fbbf24"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "150",
							y: "172",
							fill: "#94a3b8",
							fontSize: "10",
							textAnchor: "middle",
							children: "Voltage V (0–24 V)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "14",
							y: "88",
							fill: "#94a3b8",
							fontSize: "10",
							transform: "rotate(-90 14 88)",
							textAnchor: "middle",
							children: "Current I (A)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
							x: "155",
							y: "34",
							fill: "#e2e8f0",
							fontSize: "11",
							fontWeight: "bold",
							textAnchor: "middle",
							children: [
								"Live V–I Characteristic (R = ",
								resistance,
								" Ω)"
							]
						})
					]
				})]
			})
		});
	}
	if (simulatorId === "circuits_series_parallel") {
		const rEq = circuitMode === "series" ? r1 + r2 : r1 * r2 / (r1 + r2);
		const vSupply = 12;
		const iTotal = vSupply / rEq;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-2",
					children: ["series", "parallel"].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setCircuitMode(m),
						className: `px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer capitalize ${circuitMode === m ? "bg-indigo-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
						children: [m, " Circuit"]
					}, m))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"R₁ = ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [r1, " Ω"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 5,
							max: 100,
							value: r1,
							onChange: (e) => setR1(Number(e.target.value)),
							className: "w-full"
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"R₂ = ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [r2, " Ω"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 5,
							max: 100,
							value: r2,
							onChange: (e) => setR2(Number(e.target.value)),
							className: "w-full"
						})
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-3 gap-3 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-slate-500",
								children: "Equivalent R"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-lg font-bold tabular-nums",
								children: [rEq.toFixed(2), " Ω"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-slate-500",
								children: "Supply Voltage"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-lg font-bold tabular-nums",
								children: [vSupply, " V"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-slate-500",
								children: "Total Current"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-lg font-bold text-sky-500 tabular-nums",
								children: [iTotal.toFixed(2), " A"]
							})]
						})
					]
				})
			]
		});
	}
	if (simulatorId === "refraction_snell") {
		const n1 = snellDir === "air_glass" ? 1 : 1.5;
		const n2 = snellDir === "air_glass" ? 1.5 : 1;
		const radI = incAngle * Math.PI / 180;
		const sinR = n1 / n2 * Math.sin(radI);
		const isTIR = sinR > 1;
		const radR = isTIR ? radI : Math.asin(Math.max(-1, Math.min(1, sinR)));
		const degR = radR * 180 / Math.PI;
		const cx = 150, cy = 95;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setSnellDir("air_glass"),
						className: `px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${snellDir === "air_glass" ? "bg-indigo-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
						children: "Air → Glass (n: 1.0 → 1.5)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setSnellDir("glass_air"),
						className: `px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${snellDir === "glass_air" ? "bg-indigo-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
						children: "Glass → Air (n: 1.5 → 1.0)"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-xs",
					children: [
						"Incident Angle θ₁ = ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [incAngle, "°"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 0,
							max: 80,
							value: incAngle,
							onChange: (e) => setIncAngle(Number(e.target.value)),
							className: "w-full"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 300 190",
					className: "w-full max-w-lg mx-auto rounded-xl bg-slate-950 border border-slate-800",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "0",
							y: "95",
							width: "300",
							height: "95",
							fill: snellDir === "air_glass" ? "#0c4a6e" : "#1e293b",
							opacity: "0.55"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "150",
							y1: "10",
							x2: "150",
							y2: "180",
							stroke: "#64748b",
							strokeDasharray: "4 4"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "0",
							y1: "95",
							x2: "300",
							y2: "95",
							stroke: "#94a3b8",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: cx - Math.sin(radI) * 80,
							y1: cy - Math.cos(radI) * 80,
							x2: cx,
							y2: cy,
							stroke: "#fbbf24",
							strokeWidth: "3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: cx,
							y1: cy,
							x2: cx + Math.sin(radR) * 80,
							y2: isTIR ? cy - Math.cos(radR) * 80 : cy + Math.cos(radR) * 80,
							stroke: isTIR ? "#f43f5e" : "#38bdf8",
							strokeWidth: "3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "12",
							y: "24",
							fill: "#cbd5e1",
							fontSize: "11",
							children: snellDir === "air_glass" ? "Air (n₁=1.00)" : "Glass (n₁=1.50)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "12",
							y: "176",
							fill: "#cbd5e1",
							fontSize: "11",
							children: snellDir === "air_glass" ? "Glass (n₂=1.50)" : "Air (n₂=1.00)"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs font-semibold text-center text-slate-700 dark:text-slate-200 tabular-nums",
					children: isTIR ? "Total Internal Reflection (Critical angle ≈ 41.8° exceeded!)" : `Refracted Angle θ₂ = ${degR.toFixed(1)}°  ·  sin θ₁ / sin θ₂ = ${(n2 / n1).toFixed(2)}`
				})
			]
		});
	}
	if (simulatorId === "pendulum_gravity") {
		const period = 2 * Math.PI * Math.sqrt(pendLen / pendGravity);
		const theta = .42 * Math.sin(pendPhase);
		const px = 150 + Math.sin(theta) * (75 + pendLen * 28);
		const py = 22 + Math.cos(theta) * (75 + pendLen * 28);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1.5",
						children: [
							{
								l: "Earth (9.8)",
								g: 9.8
							},
							{
								l: "Moon (1.62)",
								g: 1.62
							},
							{
								l: "Mars (3.71)",
								g: 3.71
							}
						].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPendGravity(p.g),
							className: `px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${pendGravity === p.g ? "bg-indigo-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
							children: p.l
						}, p.l))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setPendPlaying((v) => !v),
						className: "inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-semibold cursor-pointer",
						children: [
							pendPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5" }),
							" ",
							pendPlaying ? "Pause" : "Swing"
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-xs",
					children: [
						"Length L = ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [pendLen.toFixed(2), " m"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: .3,
							max: 2.5,
							step: .1,
							value: pendLen,
							onChange: (e) => setPendLen(Number(e.target.value)),
							className: "w-full"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 300 185",
					className: "w-full max-w-md mx-auto rounded-xl bg-slate-950 border border-slate-800",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "80",
							y1: "22",
							x2: "220",
							y2: "22",
							stroke: "#94a3b8",
							strokeWidth: "4"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "150",
							y1: "22",
							x2: px,
							y2: py,
							stroke: "#38bdf8",
							strokeWidth: "2.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: px,
							cy: py,
							r: "13",
							fill: "#f59e0b"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
							x: "150",
							y: "175",
							fill: "#e2e8f0",
							fontSize: "11",
							textAnchor: "middle",
							children: [
								"Time Period T = ",
								period.toFixed(2),
								" s · g = ",
								pendGravity,
								" m/s²"
							]
						})
					]
				})
			]
		});
	}
	if (simulatorId === "wave_sound") {
		const lambda = 343 / freq;
		const pts = Array.from({ length: 80 }, (_, i) => {
			const x = i / 79 * 280 + 10;
			const y = 80 - Math.sin(i / 79 * (freq / 120) * Math.PI * 2) * (amp * 52);
			return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
		}).join(" ");
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap justify-between items-center gap-2 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "font-semibold text-slate-700 dark:text-slate-200 tabular-nums",
						children: [
							"f = ",
							freq,
							" Hz · λ = ",
							lambda.toFixed(2),
							" m (in 20 °C air)"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setSoundOn((s) => !s),
						className: `inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${soundOn ? "bg-amber-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
						children: [
							soundOn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-3.5 h-3.5" }),
							" ",
							soundOn ? "Mute Tone" : "Hear Gentle Tone"
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"Frequency (Pitch)",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
							" ",
							freq,
							" Hz"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 180,
							max: 960,
							value: freq,
							onChange: (e) => setFreq(Number(e.target.value)),
							className: "w-full"
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"Amplitude (Loudness)",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
							" ",
							Math.round(amp * 100),
							"%"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: .1,
							max: 1,
							step: .05,
							value: amp,
							onChange: (e) => setAmp(Number(e.target.value)),
							className: "w-full"
						})
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 300 160",
					className: "w-full rounded-xl bg-slate-950 border border-slate-800",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: "10",
						y1: "80",
						x2: "290",
						y2: "80",
						stroke: "#334155",
						strokeDasharray: "4 4"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: pts,
						fill: "none",
						stroke: "#38bdf8",
						strokeWidth: "2.5"
					})]
				})
			]
		});
	}
	if (simulatorId === "magnet_field") {
		const rad = probeAngle * Math.PI / 180;
		const bx = 150 + Math.cos(rad) * 78;
		const by = 85 + Math.sin(rad) * 58;
		const needleDeg = (magFlip ? 180 : 0) + probeAngle * 2;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setMagFlip((f) => !f),
					className: "px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer",
					children: "Flip N / S Poles"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-xs flex items-center gap-2",
					children: [
						"Compass Angle ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [probeAngle, "°"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 0,
							max: 360,
							value: probeAngle,
							onChange: (e) => setProbeAngle(Number(e.target.value))
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 300 170",
				className: "w-full max-w-md mx-auto rounded-xl bg-slate-950 border border-slate-800",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "150",
						cy: "85",
						rx: "95",
						ry: "52",
						fill: "none",
						stroke: "#38bdf8",
						strokeDasharray: "4 4",
						opacity: "0.55"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "150",
						cy: "85",
						rx: "120",
						ry: "70",
						fill: "none",
						stroke: "#38bdf8",
						strokeDasharray: "4 4",
						opacity: "0.3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "96",
						y: "70",
						width: "54",
						height: "30",
						rx: "4",
						fill: magFlip ? "#2563eb" : "#dc2626"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "150",
						y: "70",
						width: "54",
						height: "30",
						rx: "4",
						fill: magFlip ? "#dc2626" : "#2563eb"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
						x: "123",
						y: "89",
						fill: "#fff",
						fontSize: "13",
						fontWeight: "bold",
						textAnchor: "middle",
						children: magFlip ? "S" : "N"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
						x: "177",
						y: "89",
						fill: "#fff",
						fontSize: "13",
						fontWeight: "bold",
						textAnchor: "middle",
						children: magFlip ? "N" : "S"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						transform: `translate(${bx},${by}) rotate(${needleDeg})`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								r: "11",
								fill: "#0f172a",
								stroke: "#94a3b8",
								strokeWidth: "1.5"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
								points: "-3,0 3,0 0,-9",
								fill: "#ef4444"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
								points: "-3,0 3,0 0,9",
								fill: "#cbd5e1"
							})
						]
					})
				]
			})]
		});
	}
	if (simulatorId === "ph_indicators") {
		const sol = PH_SOLUTIONS[phIdx];
		const displayColor = indicator === "universal" ? sol.universal : indicator === "litmus" ? sol.litmus === "Red" ? "#dc2626" : sol.litmus === "Blue" ? "#2563eb" : "#94a3b8" : indicator === "phenol" ? sol.phenol.includes("Pink") ? "#ec4899" : "#e2e8f0" : sol.methyl.includes("Red") ? "#ef4444" : "#eab308";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1.5",
					children: PH_SOLUTIONS.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setPhIdx(i),
						className: `px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${phIdx === i ? "bg-emerald-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
						children: s.name
					}, s.name))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1.5 text-xs",
					children: [
						{
							id: "universal",
							label: "Universal pH"
						},
						{
							id: "litmus",
							label: "Litmus"
						},
						{
							id: "phenol",
							label: "Phenolphthalein"
						},
						{
							id: "methyl",
							label: "Methyl Orange"
						}
					].map((ind) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setIndicator(ind.id),
						className: `px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${indicator === ind.id ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800"}`,
						children: ind.label
					}, ind.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row items-center gap-5 rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50/70 dark:bg-slate-900/60",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-24 h-28 rounded-b-3xl border-4 border-t-0 border-slate-300 dark:border-slate-600 flex items-end overflow-hidden bg-white/30",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-full h-3/4 transition-colors duration-300",
							style: { backgroundColor: displayColor }
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-sm font-bold text-slate-900 dark:text-white",
								children: sol.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								"Simulated pH: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "tabular-nums",
									children: sol.pH.toFixed(1)
								}),
								" (",
								sol.pH < 7 ? "Acidic" : sol.pH > 7 ? "Basic / Alkaline" : "Neutral",
								")"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								"Litmus: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: sol.litmus }),
								" · Phenolphthalein: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: sol.phenol }),
								" · Methyl Orange: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: sol.methyl })
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-amber-600 dark:text-amber-400",
								children: "Simulated observation only — do not handle strong acids/bases outside supervised school labs."
							})
						]
					})]
				})
			]
		});
	}
	if (simulatorId === "chem_mixing") {
		const rxn = MIX_REACTIONS[mixIdx];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1.5",
				children: MIX_REACTIONS.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setMixIdx(i),
					className: `px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${mixIdx === i ? "bg-emerald-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
					children: [
						r.a,
						" + ",
						r.b
					]
				}, r.key))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row items-center gap-5 rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50/70 dark:bg-slate-900/60",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-24 h-28 rounded-b-2xl border-4 border-t-0 border-slate-400 overflow-hidden flex items-end bg-slate-950/20",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full h-3/4 transition-colors duration-500 flex items-center justify-center text-[10px] font-bold text-slate-800",
						style: { backgroundColor: rxn.color },
						children: ["ΔT ", rxn.deltaT]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-mono font-bold text-sm text-indigo-600 dark:text-indigo-300",
							children: rxn.eq
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Type: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: rxn.effect })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Observation: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: rxn.gasOrPpt })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Simulated Thermometer ΔT: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "tabular-nums",
							children: rxn.deltaT
						})] })
					]
				})]
			})]
		});
	}
	if (simulatorId === "chem_separation") {
		const isMatch = {
			sand_water: "filtration",
			salt_water: "evaporation",
			iron_sand: "magnet",
			ink_water: "distillation"
		}[sepMix] === sepMethod;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Select Mixture", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: sepMix,
					onChange: (e) => setSepMix(e.target.value),
					className: "w-full mt-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "sand_water",
							children: "Sand + Water (insoluble solid)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "salt_water",
							children: "Salt + Water (dissolved solid)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "iron_sand",
							children: "Iron Filings + Sand (magnetic)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "ink_water",
							children: "Blue Ink + Water (keep pure water)"
						})
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Choose Technique", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: sepMethod,
					onChange: (e) => setSepMethod(e.target.value),
					className: "w-full mt-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "filtration",
							children: "Filtration"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "evaporation",
							children: "Evaporation"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "magnet",
							children: "Magnetic Separation"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "distillation",
							children: "Distillation"
						})
					]
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `rounded-xl border p-3.5 flex items-start gap-2 ${isMatch ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200"}`,
				children: [isMatch ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 mt-0.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isMatch ? "Correct! This physical separation matches the mixture property cleanly." : "That method will not cleanly separate these components. Check solubility, magnetism, or boiling point!" })]
			})]
		});
	}
	if (simulatorId === "chem_reactivity") {
		const rank = {
			Zn: 4,
			Fe: 3,
			Cu: 2,
			Ag: 1
		};
		const solMetal = saltSol.slice(0, 2) === "Ag" ? "Ag" : saltSol.slice(0, 2);
		const reacts = rank[metalStrip] > rank[solMetal];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Metal Strip", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: metalStrip,
					onChange: (e) => setMetalStrip(e.target.value),
					className: "w-full mt-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "Zn",
							children: "Zinc (Zn)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "Fe",
							children: "Iron (Fe)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "Cu",
							children: "Copper (Cu)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "Ag",
							children: "Silver (Ag)"
						})
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Salt Solution", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: saltSol,
					onChange: (e) => setSaltSol(e.target.value),
					className: "w-full mt-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "ZnSO4",
							children: "ZnSO₄ (aq)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "FeSO4",
							children: "FeSO₄ (aq)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "CuSO4",
							children: "CuSO₄ (aq)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "AgNO3",
							children: "AgNO₃ (aq)"
						})
					]
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `rounded-xl border p-3.5 ${reacts ? "border-emerald-500/40 bg-emerald-500/10" : "border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: reacts ? "Displacement Reaction Occurs!" : "No Reaction" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-slate-600 dark:text-slate-300",
					children: reacts ? `${metalStrip} is more reactive than ${solMetal}, so it displaces ${solMetal} ions from ${saltSol}.` : `${metalStrip} cannot displace ${solMetal} because ${metalStrip} sits equal or lower in the reactivity series (Zn > Fe > Cu > Ag).`
				})]
			})]
		});
	}
	if (simulatorId === "periodic_table") {
		const el = PERIODIC_ELEMENTS.find((e) => e.z === elemZ) || PERIODIC_ELEMENTS[0];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-5 sm:grid-cols-10 gap-1.5",
				children: PERIODIC_ELEMENTS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setElemZ(item.z),
					className: `rounded-lg border p-2 text-center cursor-pointer transition-colors ${elemZ === item.z ? "border-indigo-500 bg-indigo-600 text-white" : "border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[9px] opacity-70",
						children: item.z
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-bold",
						children: item.sym
					})]
				}, item.z))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between gap-4 text-xs bg-slate-50/70 dark:bg-slate-900/60",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-base font-bold text-slate-900 dark:text-white",
							children: [
								el.name,
								" (",
								el.sym,
								") · Z = ",
								el.z
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							"Atomic Mass: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [el.mass, " u"] }),
							" · Category: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: el.cat })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							"Bohr Shells (K,L,M,N): ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "tabular-nums",
								children: el.shells.join(", ")
							}),
							" · Valence Electrons: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: el.shells[el.shells.length - 1] })
						] })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 90 90",
					className: "w-20 h-20 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "45",
							cy: "45",
							r: "9",
							fill: "#6366f1"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "45",
							y: "48",
							fill: "#fff",
							fontSize: "8",
							textAnchor: "middle",
							children: el.sym
						}),
						el.shells.map((cnt, sIdx) => {
							const r = 16 + sIdx * 9;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "45",
								cy: "45",
								r,
								fill: "none",
								stroke: "#64748b",
								strokeWidth: "1",
								opacity: "0.55"
							}), Array.from({ length: cnt }).map((_, ei) => {
								const ang = ei / cnt * Math.PI * 2;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: 45 + Math.cos(ang) * r,
									cy: 45 + Math.sin(ang) * r,
									r: "2.2",
									fill: "#38bdf8"
								}, ei);
							})] }, sIdx);
						})
					]
				})]
			})]
		});
	}
	if (simulatorId === "human_body") {
		const info = {
			heart: {
				sys: "Circulatory System",
				role: "Four-chambered muscular pump maintaining double circulation (oxygen-poor → lungs, oxygen-rich → body).",
				key: "Left ventricle wall is thickest."
			},
			lungs: {
				sys: "Respiratory System",
				role: "Alveoli exchange inhaled O₂ into blood capillaries and expel CO₂.",
				key: "Thin moist alveolar wall speeds diffusion."
			},
			brain: {
				sys: "Nervous System",
				role: "Controls thought (cerebrum), balance (cerebellum), and involuntary breathing/heartbeat (medulla).",
				key: "Protected by skull and meninges."
			},
			kidney: {
				sys: "Excretory System",
				role: "Millions of nephrons filter nitrogenous waste (urea) and balance water/salts.",
				key: "Nephron is the structural filtration unit."
			},
			stomach: {
				sys: "Digestive System",
				role: "Secretes HCl, pepsin, and mucus to begin protein digestion.",
				key: "Mucus shields lining from acid."
			}
		};
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1.5",
				children: [
					"heart",
					"lungs",
					"brain",
					"kidney",
					"stomach"
				].map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setOrgan(o),
					className: `px-3 py-1.5 rounded-lg font-semibold capitalize cursor-pointer ${organ === o ? "bg-lime-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
					children: o
				}, o))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-1.5 bg-slate-50/70 dark:bg-slate-900/60",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-sm font-bold text-slate-900 dark:text-white capitalize",
						children: [
							organ,
							" · ",
							info[organ].sys
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-slate-600 dark:text-slate-300 leading-relaxed",
						children: info[organ].role
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-indigo-600 dark:text-indigo-300 font-medium",
						children: ["Exam tip: ", info[organ].key]
					})
				]
			})]
		});
	}
	if (simulatorId === "cell_explorer") {
		const items = cellType === "plant" ? {
			Nucleus: "Controls DNA & cell activity.",
			"Cell Wall": "Rigid cellulose outer layer (Plant only).",
			Chloroplast: "Site of photosynthesis (Plant only).",
			"Central Vacuole": "Stores sap & maintains turgidity (large in plants).",
			Mitochondria: "Generates ATP energy."
		} : {
			Nucleus: "Controls DNA & cell activity.",
			"Plasma Membrane": "Flexible selectively permeable boundary.",
			Mitochondria: "Generates ATP energy.",
			Ribosomes: "Synthesize proteins.",
			Golgi: "Packages & ships proteins."
		};
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-xs",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setCellType("plant");
							setOrganelle("Cell Wall");
						},
						className: `px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${cellType === "plant" ? "bg-lime-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
						children: "Plant Cell"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setCellType("animal");
							setOrganelle("Nucleus");
						},
						className: `px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${cellType === "animal" ? "bg-lime-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
						children: "Animal Cell"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1.5",
					children: Object.keys(items).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setOrganelle(k),
						className: `px-2.5 py-1 rounded-lg font-medium cursor-pointer ${organelle === k ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800"}`,
						children: k
					}, k))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50/70 dark:bg-slate-900/60",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-sm",
							children: organelle
						}),
						" (",
						cellType === "plant" ? "Plant Cell" : "Animal Cell",
						"): ",
						items[organelle] || "Select an organelle to inspect."
					]
				})
			]
		});
	}
	if (simulatorId === "microscope_lab") {
		const blurPx = Math.abs(focusPos - 72) * .14;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-xs",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1.5",
					children: [
						"onion",
						"cheek",
						"stomata",
						"spirogyra"
					].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setSlide(s),
						className: `px-3 py-1.5 rounded-lg font-semibold capitalize cursor-pointer ${slide === s ? "bg-lime-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
						children: [s, " slide"]
					}, s))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"Magnification: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [magPower, "×"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-1 mt-1",
							children: [
								100,
								200,
								400
							].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setMagPower(m),
								className: `px-2 py-1 rounded text-[11px] cursor-pointer ${magPower === m ? "bg-indigo-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
								children: [m, "×"]
							}, m))
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"Fine Focus Knob: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [focusPos, "%"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 10,
							max: 100,
							value: focusPos,
							onChange: (e) => setFocusPos(Number(e.target.value)),
							className: "w-full mt-2"
						})
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-950 text-slate-200",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-32 h-32 rounded-full border-4 border-slate-600 overflow-hidden bg-slate-900 flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							style: {
								filter: `blur(${blurPx}px)`,
								transform: `scale(${magPower / 150})`
							},
							className: "grid grid-cols-3 gap-1 transition-transform",
							children: Array.from({ length: 9 }).map((_, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `w-6 h-5 border ${slide === "cheek" ? "rounded-full border-sky-400 bg-sky-500/30" : slide === "stomata" ? "rounded-full border-lime-400 bg-lime-500/30" : "rounded-sm border-pink-400 bg-pink-500/25"} flex items-center justify-center`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-1.5 h-1.5 rounded-full bg-white/80" })
							}, idx))
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-semibold text-white",
							children: blurPx < 1.2 ? "Sharp Focus Achieved!" : "Adjust Focus Knob (~72%) for sharp image"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-slate-300",
							children: {
								onion: "Rectangular brick-like plant cells stained pink with safranin showing cell walls and nuclei.",
								cheek: "Irregular flattened animal epithelial cells stained blue with methylene blue.",
								stomata: "Bean-shaped guard cells surrounding stomatal pores for gas exchange.",
								spirogyra: "Ribbon-like spiral chloroplasts inside filamentous green algae."
							}[slide]
						})]
					})]
				})
			]
		});
	}
	if (simulatorId === "photosynthesis") {
		const lightFactor = Math.min(1, lightLvl / 75);
		const co2Factor = Math.min(1, co2Lvl / 60);
		const tempFactor = tempC > 42 ? Math.max(.05, 1 - (tempC - 42) * .12) : Math.max(.2, 1 - Math.abs(tempC - 28) / 35);
		const bubblesPerMin = Math.round(48 * Math.min(lightFactor, co2Factor) * tempFactor);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"Light Intensity: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [lightLvl, "%"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 0,
							max: 100,
							value: lightLvl,
							onChange: (e) => setLightLvl(Number(e.target.value)),
							className: "w-full"
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"CO₂ Level: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [co2Lvl, "%"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 5,
							max: 100,
							value: co2Lvl,
							onChange: (e) => setCo2Lvl(Number(e.target.value)),
							className: "w-full"
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"Temperature: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [tempC, " °C"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 5,
							max: 55,
							value: tempC,
							onChange: (e) => setTempC(Number(e.target.value)),
							className: "w-full"
						})
					] })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-lime-500/35 bg-lime-500/10 p-4 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-slate-500 dark:text-slate-400",
					children: "Simulated Oxygen Rate"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-2xl font-bold text-lime-700 dark:text-lime-300 tabular-nums",
					children: [bubblesPerMin, " O₂ bubbles / min"]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-right text-[11px] text-slate-600 dark:text-slate-300 max-w-xs",
					children: lightLvl === 0 ? "Zero light → no light reaction." : tempC > 42 ? "High heat denaturing enzymes!" : lightFactor < co2Factor ? "Light is currently limiting." : "CO₂ is currently limiting."
				})]
			})]
		});
	}
	if (simulatorId === "genetics_punnett") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Parent 1: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: p1,
					onChange: (e) => setP1(e.target.value),
					className: "ml-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "TT",
							children: "TT (Tall)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "Tt",
							children: "Tt (Tall)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "tt",
							children: "tt (Dwarf)"
						})
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Parent 2: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: p2,
					onChange: (e) => setP2(e.target.value),
					className: "ml-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "TT",
							children: "TT (Tall)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "Tt",
							children: "Tt (Tall)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "tt",
							children: "tt (Dwarf)"
						})
					]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 max-w-xs gap-1.5 text-center font-mono",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-bold text-indigo-500",
						children: punnett.g2[0]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-bold text-indigo-500",
						children: punnett.g2[1]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-bold text-emerald-500 self-center",
						children: punnett.g1[0]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-3 rounded-lg border border-slate-300 dark:border-slate-700 font-bold",
						children: punnett.grid[0]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-3 rounded-lg border border-slate-300 dark:border-slate-700 font-bold",
						children: punnett.grid[1]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-bold text-emerald-500 self-center",
						children: punnett.g1[1]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-3 rounded-lg border border-slate-300 dark:border-slate-700 font-bold",
						children: punnett.grid[2]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-3 rounded-lg border border-slate-300 dark:border-slate-700 font-bold",
						children: punnett.grid[3]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "font-semibold",
				children: [
					"Phenotype Ratio: ",
					punnett.tallPct,
					"% Tall · ",
					punnett.dwarfPct,
					"% Dwarf"
				]
			})
		]
	});
	if (simulatorId === "ecosystem_web") {
		const levels = [
			{
				label: "Producers (Plants)",
				j: producerJ,
				w: 100
			},
			{
				label: "Primary Consumers (Herbivores)",
				j: producerJ * .1,
				w: 68
			},
			{
				label: "Secondary Consumers",
				j: producerJ * .01,
				w: 42
			},
			{
				label: "Apex Predators",
				j: producerJ * .001,
				w: 22
			}
		];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
				"Producer Solar Energy: ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [producerJ.toLocaleString(), " J"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "range",
					min: 1e3,
					max: 5e4,
					step: 1e3,
					value: producerJ,
					onChange: (e) => setProducerJ(Number(e.target.value)),
					className: "w-full"
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2",
				children: levels.map((lv) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-0.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: lv.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
							className: "tabular-nums",
							children: [lv.j.toLocaleString(), " J"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-3 rounded bg-slate-200 dark:bg-slate-800 overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full bg-emerald-500 rounded transition-all",
							style: { width: `${lv.w}%` }
						})
					})]
				}, lv.label))
			})]
		});
	}
	if (simulatorId === "geometry_3d") {
		const vol = solidType === "cube" ? dimR ** 3 : solidType === "cylinder" ? Math.PI * dimR ** 2 * dimH : solidType === "cone" ? Math.PI * dimR ** 2 * dimH / 3 : 4 / 3 * Math.PI * dimR ** 3;
		const tsa = solidType === "cube" ? 6 * dimR ** 2 : solidType === "cylinder" ? 2 * Math.PI * dimR * (dimR + dimH) : solidType === "cone" ? Math.PI * dimR * (dimR + Math.sqrt(dimR ** 2 + dimH ** 2)) : 4 * Math.PI * dimR ** 2;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-xs",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1.5",
					children: [
						"cube",
						"cylinder",
						"cone",
						"sphere"
					].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setSolidType(s),
						className: `px-3 py-1.5 rounded-lg font-semibold capitalize cursor-pointer ${solidType === s ? "bg-violet-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
						children: s
					}, s))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						solidType === "cube" ? "Side s" : "Radius r",
						": ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [dimR, " cm"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 1,
							max: 20,
							value: dimR,
							onChange: (e) => setDimR(Number(e.target.value)),
							className: "w-full"
						})
					] }), (solidType === "cylinder" || solidType === "cone") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"Height h: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [dimH, " cm"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 1,
							max: 25,
							value: dimH,
							onChange: (e) => setDimH(Number(e.target.value)),
							className: "w-full"
						})
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-slate-500",
							children: "Total Surface Area"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-lg font-bold tabular-nums",
							children: [tsa.toFixed(2), " cm²"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-slate-500",
							children: "Volume"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-lg font-bold text-violet-500 tabular-nums",
							children: [vol.toFixed(2), " cm³"]
						})]
					})]
				})
			]
		});
	}
	if (simulatorId === "trig_unit_circle") {
		const rad = trigDeg * Math.PI / 180;
		const s = Math.sin(rad);
		const c = Math.cos(rad);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
				"Angle θ = ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [trigDeg, "°"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "range",
					min: 0,
					max: 360,
					value: trigDeg,
					onChange: (e) => setTrigDeg(Number(e.target.value)),
					className: "w-full"
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row items-center gap-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 180 180",
					className: "w-40 h-40 rounded-xl bg-slate-950 border border-slate-800 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "10",
							y1: "90",
							x2: "170",
							y2: "90",
							stroke: "#475569"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "90",
							y1: "10",
							x2: "90",
							y2: "170",
							stroke: "#475569"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "90",
							cy: "90",
							r: "62",
							fill: "none",
							stroke: "#6366f1",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "90",
							y1: "90",
							x2: 90 + c * 62,
							y2: 90 - s * 62,
							stroke: "#fbbf24",
							strokeWidth: "2.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: 90 + c * 62,
							cy: 90 - s * 62,
							r: "4.5",
							fill: "#38bdf8"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1 tabular-nums",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							"sin ",
							trigDeg,
							"° = ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: s.toFixed(3) })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							"cos ",
							trigDeg,
							"° = ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: c.toFixed(3) })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							"tan ",
							trigDeg,
							"° = ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: Math.abs(c) < .001 ? "Undefined" : (s / c).toFixed(3) })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-emerald-600 dark:text-emerald-400 font-semibold",
							children: ["sin²θ + cos²θ = ", (s * s + c * c).toFixed(3)]
						})
					]
				})]
			})]
		});
	}
	if (simulatorId === "probability_sim") {
		const flipCoins = (n) => {
			let h = 0;
			for (let i = 0; i < n; i++) if (Math.random() < .5) h++;
			setCoinHeads((v) => v + h);
			setCoinTails((v) => v + (n - h));
		};
		const rollDice = (n) => {
			setDiceCounts((prev) => {
				const next = [...prev];
				for (let i = 0; i < n; i++) next[Math.floor(Math.random() * 6)]++;
				return next;
			});
		};
		const totalCoins = coinHeads + coinTails;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => flipCoins(10),
						className: "px-3 py-1.5 rounded-lg bg-violet-600 text-white font-semibold cursor-pointer",
						children: "Flip 10 Coins"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => flipCoins(200),
						className: "px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold cursor-pointer",
						children: "Flip 200 Coins"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => rollDice(60),
						className: "px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold cursor-pointer",
						children: "Roll 60 Dice"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setCoinHeads(0);
							setCoinTails(0);
							setDiceCounts([
								0,
								0,
								0,
								0,
								0,
								0
							]);
						},
						className: "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), " Reset"]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3 tabular-nums",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-semibold mb-1",
							children: [
								"Coin Tosses (",
								totalCoins,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							"Heads: ",
							coinHeads,
							" (",
							totalCoins ? (coinHeads / totalCoins * 100).toFixed(1) : 0,
							"%)"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							"Tails: ",
							coinTails,
							" (",
							totalCoins ? (coinTails / totalCoins * 100).toFixed(1) : 0,
							"%)"
						] })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3 tabular-nums",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-semibold mb-1",
						children: "Die Faces (1–6)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-between",
						children: diceCounts.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							i + 1,
							": ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: c })
						] }, i))
					})]
				})]
			})]
		});
	}
	if (simulatorId === "coord_geometry") {
		const dist = Math.hypot(bx - ax, by - ay);
		const mx = (ax + bx) / 2;
		const my = (ay + by) / 2;
		const slope = bx === ax ? "Undefined" : ((by - ay) / (bx - ax)).toFixed(2);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"x₁ (",
						ax,
						")",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: -8,
							max: 8,
							value: ax,
							onChange: (e) => setAx(Number(e.target.value)),
							className: "w-full"
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"y₁ (",
						ay,
						")",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: -8,
							max: 8,
							value: ay,
							onChange: (e) => setAy(Number(e.target.value)),
							className: "w-full"
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"x₂ (",
						bx,
						")",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: -8,
							max: 8,
							value: bx,
							onChange: (e) => setBx(Number(e.target.value)),
							className: "w-full"
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
						"y₂ (",
						by,
						")",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: -8,
							max: 8,
							value: by,
							onChange: (e) => setBy(Number(e.target.value)),
							className: "w-full"
						})
					] })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-3 tabular-nums",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-slate-500",
							children: "Distance d"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold text-base",
							children: dist.toFixed(2)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-slate-500",
							children: "Midpoint M"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-bold text-base",
							children: [
								"(",
								mx,
								", ",
								my,
								")"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-slate-500",
							children: "Slope m"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold text-base",
							children: slope
						})]
					})
				]
			})]
		});
	}
	if (simulatorId === "logic_gates") {
		const evalGate = (g, a, b) => {
			if (g === "AND") return a & b;
			if (g === "OR") return a | b;
			if (g === "NOT") return a ? 0 : 1;
			if (g === "NAND") return a & b ? 0 : 1;
			if (g === "NOR") return a | b ? 0 : 1;
			return a ^ b;
		};
		const out = evalGate(gate, inA, inB);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1.5",
				children: [
					"AND",
					"OR",
					"NOT",
					"NAND",
					"NOR",
					"XOR"
				].map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setGate(g),
					className: `px-3 py-1.5 rounded-lg font-bold cursor-pointer ${gate === g ? "bg-amber-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
					children: g
				}, g))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50/70 dark:bg-slate-900/60",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setInA((v) => v ? 0 : 1),
						className: `px-4 py-2 rounded-lg font-mono font-bold cursor-pointer ${inA ? "bg-emerald-600 text-white" : "bg-slate-300 dark:bg-slate-700"}`,
						children: ["A = ", inA]
					}),
					gate !== "NOT" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setInB((v) => v ? 0 : 1),
						className: `px-4 py-2 rounded-lg font-mono font-bold cursor-pointer ${inB ? "bg-emerald-600 text-white" : "bg-slate-300 dark:bg-slate-700"}`,
						children: ["B = ", inB]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `ml-auto px-5 py-2 rounded-lg font-mono font-bold text-sm ${out ? "bg-amber-400 text-slate-950 shadow-sm" : "bg-slate-800 text-slate-400"}`,
						children: ["Output Q = ", out]
					})
				]
			})]
		});
	}
	if (simulatorId === "binary_lab") {
		const val = bits.reduce((acc, b, idx) => acc + b * 2 ** (7 - idx), 0);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-8 gap-1.5",
				children: bits.map((b, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setBits((prev) => prev.map((x, i) => i === idx ? x ? 0 : 1 : x)),
					className: `rounded-lg border p-2 text-center font-mono cursor-pointer ${b ? "bg-indigo-600 text-white border-indigo-500" : "border-slate-300 dark:border-slate-700"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[9px] opacity-75",
						children: 2 ** (7 - idx)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm font-bold",
						children: b
					})]
				}, idx))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-3 tabular-nums font-mono",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-slate-500 font-sans",
							children: "Decimal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-lg font-bold",
							children: val
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-slate-500 font-sans",
							children: "Hexadecimal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-lg font-bold",
							children: ["0x", val.toString(16).toUpperCase().padStart(2, "0")]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-700 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-slate-500 font-sans",
							children: "ASCII"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-lg font-bold",
							children: val >= 32 && val <= 126 ? String.fromCharCode(val) : "Ctrl"
						})]
					})
				]
			})]
		});
	}
	if (simulatorId === "sorting_algo") {
		const stepSort = () => {
			const next = [...sortArr];
			let sw = 0;
			if (sortAlgo === "bubble") {
				const i = sortStepIdx;
				if (i < next.length - 1) {
					for (let j = 0; j < next.length - 1 - i; j++) if (next[j] > next[j + 1]) {
						[next[j], next[j + 1]] = [next[j + 1], next[j]];
						sw++;
					}
					setSortArr(next);
					setSortSwaps((v) => v + sw);
					setSortStepIdx(i + 1);
				}
			} else {
				const i = sortStepIdx;
				if (i < next.length - 1) {
					let min = i;
					for (let j = i + 1; j < next.length; j++) if (next[j] < next[min]) min = j;
					if (min !== i) {
						[next[i], next[min]] = [next[min], next[i]];
						sw = 1;
					}
					setSortArr(next);
					setSortSwaps((v) => v + sw);
					setSortStepIdx(i + 1);
				}
			}
		};
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: sortAlgo,
						onChange: (e) => {
							setSortAlgo(e.target.value);
							setSortStepIdx(0);
							setSortSwaps(0);
						},
						className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "bubble",
							children: "Bubble Sort"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "selection",
							children: "Selection Sort"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: stepSort,
						className: "px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold cursor-pointer",
						children: [
							"Next Pass (",
							sortStepIdx,
							"/",
							sortArr.length - 1,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setSortArr([
								42,
								19,
								68,
								12,
								55,
								29,
								77,
								8
							].sort(() => Math.random() - .5));
							setSortStepIdx(0);
							setSortSwaps(0);
						},
						className: "px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer",
						children: "Shuffle"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-slate-500 ml-auto tabular-nums",
						children: ["Swaps: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: sortSwaps })]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-36 rounded-xl bg-slate-950 border border-slate-800 p-3 flex items-end gap-2",
				children: sortArr.map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 flex flex-col items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-full bg-amber-400 rounded-t",
						style: { height: `${Math.max(12, v * 1.15)}px` }
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-slate-300 tabular-nums",
						children: v
					})]
				}, i))
			})]
		});
	}
	if (simulatorId === "hardware_explorer") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 text-xs",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-1.5",
			children: [
				"CPU",
				"RAM",
				"SSD",
				"BUS",
				"OS"
			].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setHwPart(p),
				className: `px-3 py-1.5 rounded-lg font-bold cursor-pointer ${hwPart === p ? "bg-amber-600 text-white" : "border border-slate-300 dark:border-slate-700"}`,
				children: p
			}, p))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50/70 dark:bg-slate-900/60",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
					className: "text-sm",
					children: hwPart
				}),
				": ",
				{
					CPU: "Control Unit + ALU + Registers. Runs Fetch → Decode → Execute cycles billions of times per second.",
					RAM: "Volatile main memory holding active apps & variables. Clears immediately on power off.",
					SSD: "Non-volatile solid-state drive storing OS, documents, and apps permanently.",
					BUS: "Shared copper pathways carrying Addresses, Data, and Control signals across the motherboard.",
					OS: "Operating System manages CPU scheduling, memory protection, files, and device drivers."
				}[hwPart]
			]
		})]
	});
	const hops = [
		"Your Browser (Client)",
		"Wi-Fi Router (NAT)",
		"DNS Server (Name → IP)",
		"HTTPS Web Server"
	];
	const strength = (samplePass.length >= 12 ? 2 : samplePass.length >= 8 ? 1 : 0) + (/[A-Z]/.test(samplePass) ? 1 : 0) + (/[0-9]/.test(samplePass) ? 1 : 0) + (/[^A-Za-z0-9]/.test(samplePass) ? 1 : 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4 text-xs",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-semibold",
					children: "Simulated HTTPS Packet Route"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setPacketHop((h) => (h + 1) % hops.length),
					className: "px-3 py-1 rounded-lg bg-indigo-600 text-white font-semibold cursor-pointer",
					children: "Step Packet →"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-2",
				children: hops.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `rounded-lg border p-2.5 text-center ${i === packetHop ? "border-emerald-500 bg-emerald-500/15 font-bold text-emerald-700 dark:text-emerald-300" : "border-slate-200 dark:border-slate-700 text-slate-500"}`,
					children: h
				}, h))
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "font-semibold flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-emerald-500" }), " Password Strength Sandbox (never enter real passwords)"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "text",
					value: samplePass,
					onChange: (e) => setSamplePass(e.target.value),
					className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-slate-600 dark:text-slate-300",
					children: [
						"Rating: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: strength >= 5 ? "Very Strong" : strength >= 3 ? "Moderate" : "Weak" }),
						" (",
						samplePass.length,
						" chars)"
					]
				})
			]
		})]
	});
};
// src/components/labverse/LabBuilderPanel.tsx
var ENVIRONMENTS = [
	{
		id: "physics",
		label: "Physics Laboratory",
		floorHex: 1976635,
		wallHex: 1450552,
		accentHex: 3718648,
		badge: "Optics, Circuits & Forces"
	},
	{
		id: "chemistry",
		label: "Chemistry Laboratory",
		floorHex: 1911594,
		wallHex: 1320484,
		accentHex: 3462041,
		badge: "Glassware, pH & Reactions"
	},
	{
		id: "biology",
		label: "Biology Laboratory",
		floorHex: 2042658,
		wallHex: 1516569,
		accentHex: 0xa3e635,
		badge: "Microscopy & Anatomy"
	},
	{
		id: "math",
		label: "Mathematics Laboratory",
		floorHex: 2236470,
		wallHex: 1644331,
		accentHex: 0xa78bfa,
		badge: "3D Solids & Graph Boards"
	},
	{
		id: "computer",
		label: "Computer Laboratory",
		floorHex: 1975600,
		wallHex: 1317670,
		accentHex: 0xfbbf24,
		badge: "Hardware, Networks & Code"
	},
	{
		id: "electronics",
		label: "Electronics Laboratory",
		floorHex: 2499357,
		wallHex: 1907220,
		accentHex: 0xf59e0b,
		badge: "PCBs, Sensors & Signals"
	},
	{
		id: "engineering",
		label: "Engineering Laboratory",
		floorHex: 2303790,
		wallHex: 1580066,
		accentHex: 6333946,
		badge: "Robotics, CAD & Loads"
	},
	{
		id: "medical",
		label: "Medical Learning Lab",
		floorHex: 2041907,
		wallHex: 1713716,
		accentHex: 3003583,
		badge: "Anatomy & Diagnostics (Edu)"
	},
	{
		id: "environment",
		label: "Environmental Science Lab",
		floorHex: 1715241,
		wallHex: 1188384,
		accentHex: 4906624,
		badge: "Water, Air & Ecosystems"
	},
	{
		id: "research",
		label: "Research Laboratory",
		floorHex: 2105904,
		wallHex: 1382178,
		accentHex: 8490232,
		badge: "Multi-Disciplinary Bench"
	}
];
var CATALOG = [
	{
		id: "workbench",
		label: "Epoxy Workbench",
		category: "Furniture & Safety",
		color: "#475569",
		shape: "bench"
	},
	{
		id: "cabinet",
		label: "Storage Cabinet",
		category: "Furniture & Safety",
		color: "#64748b",
		shape: "cabinet"
	},
	{
		id: "sink",
		label: "Laboratory Sink",
		category: "Furniture & Safety",
		color: "#94a3b8",
		shape: "sink"
	},
	{
		id: "safety_station",
		label: "Eye-Wash / Safety Station",
		category: "Furniture & Safety",
		color: "#22c55e",
		shape: "safety"
	},
	{
		id: "battery",
		label: "DC Battery Pack",
		category: "Physics",
		color: "#0ea5e9",
		shape: "battery"
	},
	{
		id: "resistor_board",
		label: "Circuit / Resistor Board",
		category: "Physics",
		color: "#38bdf8",
		shape: "resistor"
	},
	{
		id: "optics_lens",
		label: "Convex Lens & Stand",
		category: "Physics",
		color: "#7dd3fc",
		shape: "lens"
	},
	{
		id: "bar_magnet",
		label: "Bar Magnet Set",
		category: "Physics",
		color: "#ef4444",
		shape: "magnet"
	},
	{
		id: "pendulum",
		label: "Simple Pendulum Stand",
		category: "Physics",
		color: "#0284c7",
		shape: "pendulum"
	},
	{
		id: "voltmeter",
		label: "Ammeter / Voltmeter",
		category: "Physics",
		color: "#0369a1",
		shape: "meter"
	},
	{
		id: "beaker",
		label: "Borosilicate Beaker",
		category: "Chemistry",
		color: "#10b981",
		shape: "beaker"
	},
	{
		id: "test_tubes",
		label: "Test Tube Rack",
		category: "Chemistry",
		color: "#34d399",
		shape: "tubes"
	},
	{
		id: "conical_flask",
		label: "Conical Flask",
		category: "Chemistry",
		color: "#059669",
		shape: "flask"
	},
	{
		id: "balance",
		label: "Digital Balance",
		category: "Chemistry",
		color: "#6ee7b7",
		shape: "balance"
	},
	{
		id: "microscope",
		label: "Compound Microscope",
		category: "Biology",
		color: "#84cc16",
		shape: "microscope"
	},
	{
		id: "cell_model",
		label: "Plant / Animal Cell Model",
		category: "Biology",
		color: "#a3e635",
		shape: "cell"
	},
	{
		id: "anatomy_model",
		label: "Human Anatomy Model",
		category: "Biology",
		color: "#f97316",
		shape: "anatomy"
	},
	{
		id: "geo_solid",
		label: "3D Geometry Solid Set",
		category: "Mathematics",
		color: "#8b5cf6",
		shape: "solid"
	},
	{
		id: "graph_board",
		label: "Interactive Graph Board",
		category: "Mathematics",
		color: "#a78bfa",
		shape: "board"
	},
	{
		id: "workstation_pc",
		label: "Virtual Computer Rig",
		category: "Computer",
		color: "#f59e0b",
		shape: "pc"
	},
	{
		id: "motherboard",
		label: "CPU / Motherboard Tray",
		category: "Computer",
		color: "#fbbf24",
		shape: "circuit"
	},
	{
		id: "mcu_kit",
		label: "Electronics & MCU Bench",
		category: "Electronics & Engg",
		color: "#d97706",
		shape: "circuit"
	},
	{
		id: "robot_arm",
		label: "2-DOF Robotics Arm",
		category: "Electronics & Engg",
		color: "#60a5fa",
		shape: "robot"
	},
	{
		id: "oscilloscope",
		label: "Oscilloscope Unit",
		category: "Electronics & Engg",
		color: "#3b82f6",
		shape: "meter"
	},
	{
		id: "imaging_console",
		label: "Medical Imaging Console",
		category: "Medical & Env",
		color: "#14b8a6",
		shape: "pc"
	},
	{
		id: "env_sensor",
		label: "Air & Water Sensor Pod",
		category: "Medical & Env",
		color: "#4ade80",
		shape: "sensor"
	}
];
function buildTemplateItems(env) {
	const mk = (id, catalogId, x, z, rot = 0, scale = 1, note) => {
		const def = CATALOG.find((c) => c.id === catalogId) || CATALOG[0];
		return {
			id,
			catalogId: def.id,
			label: def.label,
			category: def.category,
			x,
			z,
			rotation: rot,
			scale,
			color: def.color,
			note
		};
	};
	const base = [
		mk("t_cab", "cabinet", -3.6, -2.1, 0, 1, "Apparatus Storage"),
		mk("t_safe", "safety_station", 3.7, -2.1, 0, 1, "Safety First"),
		mk("t_sink", "sink", 2, -2.1, 0, 1, "Wash Station")
	];
	switch (env) {
		case "chemistry": return [
			...base,
			mk("t_b1", "workbench", 0, 0, 0, 1.2),
			mk("t_eq1", "beaker", -.9, 0, 0, 1, "Simulated Aqueous"),
			mk("t_eq2", "test_tubes", 0, 0, 0, 1, "Indicators"),
			mk("t_eq3", "conical_flask", .9, 0, 0, 1),
			mk("t_eq4", "balance", 2.2, .4, -20, 1)
		];
		case "biology": return [
			...base,
			mk("t_b1", "workbench", 0, 0, 0, 1.2),
			mk("t_eq1", "microscope", -1, .1, 15, 1.1),
			mk("t_eq2", "cell_model", .2, 0, 0, 1),
			mk("t_eq3", "anatomy_model", 1.6, .2, -10, 1)
		];
		case "math": return [
			...base,
			mk("t_eq1", "graph_board", 0, -1.6, 0, 1.2),
			mk("t_eq2", "geo_solid", -.8, .3, 0, 1.2),
			mk("t_eq3", "geo_solid", .9, .4, 45, 1)
		];
		case "computer": return [
			...base,
			mk("t_b1", "workbench", 0, 0, 0, 1.2),
			mk("t_eq1", "workstation_pc", -1, 0, 0, 1),
			mk("t_eq2", "motherboard", .5, .1, 0, 1.1),
			mk("t_eq3", "oscilloscope", 1.9, .1, -15, .95)
		];
		case "electronics": return [
			...base,
			mk("t_b1", "workbench", 0, 0, 0, 1.2),
			mk("t_eq1", "mcu_kit", -.9, 0, 0, 1),
			mk("t_eq2", "oscilloscope", .4, 0, 0, 1),
			mk("t_eq3", "battery", 1.5, .2, 0, 1)
		];
		case "engineering": return [
			...base,
			mk("t_b1", "workbench", 0, 0, 0, 1.2),
			mk("t_eq1", "robot_arm", -.7, .1, 0, 1.15),
			mk("t_eq2", "oscilloscope", 1, .1, -10, 1),
			mk("t_eq3", "workstation_pc", 2.4, .4, -25, 1)
		];
		case "medical": return [
			...base,
			mk("t_eq1", "anatomy_model", -1, .1, 10, 1.15),
			mk("t_eq2", "microscope", .4, .1, 0, 1),
			mk("t_eq3", "imaging_console", 1.9, .2, -20, 1, "Educational only")
		];
		case "environment": return [
			...base,
			mk("t_b1", "workbench", 0, 0, 0, 1.2),
			mk("t_eq1", "env_sensor", -1, 0, 0, 1.1),
			mk("t_eq2", "beaker", .2, 0, 0, 1, "Water Sample"),
			mk("t_eq3", "microscope", 1.2, 0, 0, 1)
		];
		case "research": return [
			...base,
			mk("t_b1", "workbench", 0, 0, 0, 1.2),
			mk("t_eq1", "microscope", -1.1, 0, 0, 1),
			mk("t_eq2", "beaker", -.1, 0, 0, 1),
			mk("t_eq3", "workstation_pc", 1.1, 0, 0, 1)
		];
		default: return [
			...base,
			mk("t_b1", "workbench", 0, 0, 0, 1.2),
			mk("t_eq1", "battery", -1.2, 0, 0, 1, "DC Supply"),
			mk("t_eq2", "resistor_board", -.2, 0, 0, 1),
			mk("t_eq3", "voltmeter", .8, 0, 0, 1),
			mk("t_eq4", "optics_lens", 1.9, .2, 0, 1)
		];
	}
}
function buildEquipmentMesh(item) {
	const shape = CATALOG.find((c) => c.id === item.catalogId)?.shape || "beaker";
	const color = new Color(item.color || "#38bdf8");
	const g = new Group();
	const stdMat = (col, rough = .45, metal = .25) => new MeshStandardMaterial({
		color: col,
		roughness: rough,
		metalness: metal
	});
	switch (shape) {
		case "bench": {
			const top = new Mesh(new BoxGeometry(3.2, .14, 1.2), stdMat(2568772, .55, .1));
			top.position.y = .72;
			g.add(top);
			[
				[-1.4, -.45],
				[1.4, -.45],
				[-1.4, .45],
				[1.4, .45]
			].forEach(([lx, lz]) => {
				const leg = new Mesh(new BoxGeometry(.1, .72, .1), stdMat(6583435, .4, .6));
				leg.position.set(lx, .36, lz);
				g.add(leg);
			});
			break;
		}
		case "cabinet": {
			const body = new Mesh(new BoxGeometry(1.15, 1.65, .6), stdMat(4674921, .5, .3));
			body.position.y = .825;
			g.add(body);
			const stripe = new Mesh(new BoxGeometry(1.05, .08, .62), stdMat(9741240, .3, .6));
			stripe.position.y = .9;
			g.add(stripe);
			break;
		}
		case "sink": {
			const base = new Mesh(new BoxGeometry(1.1, .82, .65), stdMat(6583435, .45, .35));
			base.position.y = .41;
			g.add(base);
			const basin = new Mesh(new BoxGeometry(.75, .12, .44), stdMat(0xcbd5e1, .25, .7));
			basin.position.y = .83;
			g.add(basin);
			const faucet = new Mesh(new CylinderGeometry(.03, .03, .36, 10), stdMat(0xe2e8f0, .2, .9));
			faucet.position.set(0, 1, -.22);
			g.add(faucet);
			break;
		}
		case "safety": {
			const pole = new Mesh(new CylinderGeometry(.06, .07, 1.6, 12), stdMat(2278750, .35, .3));
			pole.position.y = .8;
			g.add(pole);
			const bowl = new Mesh(new CylinderGeometry(.24, .14, .18, 16), stdMat(4906624, .3, .25));
			bowl.position.set(0, .95, .16);
			g.add(bowl);
			const sign = new Mesh(new BoxGeometry(.42, .24, .05), stdMat(1483594, .4, .1));
			sign.position.y = 1.68;
			g.add(sign);
			break;
		}
		case "microscope": {
			const base = new Mesh(new BoxGeometry(.48, .09, .56), stdMat(3359061, .4, .5));
			base.position.y = .83;
			g.add(base);
			const arm = new Mesh(new BoxGeometry(.1, .65, .12), stdMat(0xe2e8f0, .3, .6));
			arm.position.set(0, 1.16, -.16);
			arm.rotation.x = .2;
			g.add(arm);
			const tube = new Mesh(new CylinderGeometry(.07, .08, .42, 14), stdMat(color, .25, .5));
			tube.position.set(0, 1.44, .04);
			tube.rotation.x = -.35;
			g.add(tube);
			break;
		}
		case "beaker": {
			const cup = new Mesh(new CylinderGeometry(.2, .18, .46, 20), new MeshPhysicalMaterial({
				color: 0xe0f2fe,
				transparent: true,
				opacity: .48,
				roughness: .1
			}));
			cup.position.y = 1.02;
			g.add(cup);
			const liq = new Mesh(new CylinderGeometry(.175, .165, .26, 20), stdMat(color, .2, .1));
			liq.position.y = .93;
			g.add(liq);
			break;
		}
		case "flask": {
			const cone = new Mesh(new ConeGeometry(.24, .48, 20), new MeshPhysicalMaterial({
				color: 0xe0f2fe,
				transparent: true,
				opacity: .48,
				roughness: .1
			}));
			cone.position.y = 1.04;
			g.add(cone);
			const liq = new Mesh(new ConeGeometry(.2, .22, 20), stdMat(color, .25, .1));
			liq.position.y = .91;
			g.add(liq);
			break;
		}
		case "tubes": {
			const rack = new Mesh(new BoxGeometry(.7, .18, .22), stdMat(6583435, .6, .2));
			rack.position.y = .89;
			g.add(rack);
			[
				-.22,
				0,
				.22
			].forEach((tx, idx) => {
				const tube = new Mesh(new CylinderGeometry(.055, .055, .42, 14), stdMat(idx === 0 ? 0xef4444 : idx === 1 ? 2278750 : 3900150, .2, .1));
				tube.position.set(tx, 1.12, 0);
				g.add(tube);
			});
			break;
		}
		case "anatomy": {
			const stand = new Mesh(new CylinderGeometry(.24, .28, .1, 18), stdMat(3359061));
			stand.position.y = .05;
			g.add(stand);
			const torso = new Mesh(new CylinderGeometry(.24, .2, .88, 16), stdMat(0xfdba74, .6, .05));
			torso.position.y = .56;
			g.add(torso);
			const heart = new Mesh(new SphereGeometry(.11, 14, 14), stdMat(0xef4444, .4, .1));
			heart.position.set(.06, .72, .18);
			g.add(heart);
			const head = new Mesh(new SphereGeometry(.19, 16, 16), stdMat(0xfed7aa, .6, .05));
			head.position.y = 1.2;
			g.add(head);
			break;
		}
		case "cell": {
			const base = new Mesh(new CylinderGeometry(.26, .3, .08, 18), stdMat(3359061));
			base.position.y = .84;
			g.add(base);
			const shell = new Mesh(new SphereGeometry(.32, 20, 16), stdMat(color, .35, .15));
			shell.scale.y = .7;
			shell.position.y = 1.08;
			g.add(shell);
			const nuc = new Mesh(new SphereGeometry(.12, 16, 16), stdMat(8141549, .3, .2));
			nuc.position.set(0, 1.18, .12);
			g.add(nuc);
			break;
		}
		case "solid": {
			const cone = new Mesh(new ConeGeometry(.26, .56, 20), stdMat(color, .3, .2));
			cone.position.set(0, .28, 0);
			g.add(cone);
			const ball = new Mesh(new SphereGeometry(.2, 18, 18), stdMat(3718648, .25, .2));
			ball.position.set(.36, .2, .12);
			g.add(ball);
			break;
		}
		case "board": {
			const panel = new Mesh(new BoxGeometry(1.9, 1.1, .08), stdMat(988970, .4, .1));
			panel.position.y = 1.3;
			g.add(panel);
			const frame = new Mesh(new BoxGeometry(2, 1.2, .05), stdMat(color, .4, .4));
			frame.position.set(0, 1.3, -.02);
			g.add(frame);
			break;
		}
		case "robot": {
			const base = new Mesh(new CylinderGeometry(.26, .32, .2, 18), stdMat(3359061, .35, .7));
			base.position.y = .89;
			g.add(base);
			const arm1 = new Mesh(new BoxGeometry(.12, .58, .12), stdMat(color, .3, .6));
			arm1.position.set(0, 1.22, .06);
			arm1.rotation.z = -.35;
			g.add(arm1);
			const arm2 = new Mesh(new BoxGeometry(.45, .1, .1), stdMat(0xf59e0b, .3, .6));
			arm2.position.set(.28, 1.48, .06);
			g.add(arm2);
			break;
		}
		case "pc": {
			const screen = new Mesh(new BoxGeometry(.68, .46, .06), stdMat(988970, .25, .4));
			screen.position.y = 1.14;
			g.add(screen);
			const glow = new Mesh(new PlaneGeometry(.6, .38), new MeshBasicMaterial({ color }));
			glow.position.set(0, 1.14, .032);
			g.add(glow);
			const stand = new Mesh(new BoxGeometry(.18, .16, .18), stdMat(4674921));
			stand.position.y = .87;
			g.add(stand);
			break;
		}
		case "lens": {
			const stand = new Mesh(new BoxGeometry(.22, .26, .22), stdMat(3359061));
			stand.position.y = .92;
			g.add(stand);
			const glass = new Mesh(new CylinderGeometry(.28, .28, .08, 22), new MeshPhysicalMaterial({
				color: 0xbae6fd,
				transparent: true,
				opacity: .65,
				roughness: .08
			}));
			glass.rotation.x = Math.PI / 2;
			glass.position.y = 1.24;
			g.add(glass);
			break;
		}
		default: {
			const box = new Mesh(new BoxGeometry(.56, .34, .44), stdMat(color, .35, .35));
			box.position.y = .96;
			g.add(box);
			const accent = new Mesh(new BoxGeometry(.46, .12, .04), stdMat(988970, .2, .5));
			accent.position.set(0, .99, .22);
			g.add(accent);
			break;
		}
	}
	return g;
}
function isSoftwareWebGL() {
	try {
		const c = document.createElement("canvas");
		const gl = c.getContext("webgl2") || c.getContext("webgl");
		if (!gl) return true;
		const ext = gl.getExtension("WEBGL_debug_renderer_info");
		if (!ext) return false;
		return /SwiftShader|llvmpipe|WARP/i.test(String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || ""));
	} catch {
		return true;
	}
}
function getRoomKey(uid) {
	return `ss_labverse_rooms_v2_${uid || "guest"}`;
}
function loadRooms(uid) {
	try {
		const raw = localStorage.getItem(getRoomKey(uid));
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
var LabBuilderPanel = ({ uid }) => {
	const [rooms, setRooms] = (0, import_react.useState)(() => loadRooms(uid));
	const [roomName, setRoomName] = (0, import_react.useState)("Physics Optics & Circuit Lab");
	const [environment, setEnvironment] = (0, import_react.useState)("physics");
	const [items, setItems] = (0, import_react.useState)(() => buildTemplateItems("physics"));
	const [selectedId, setSelectedId] = (0, import_react.useState)(null);
	const [catFilter, setCatFilter] = (0, import_react.useState)("All");
	const [viewMode, setViewMode] = (0, import_react.useState)(() => isSoftwareWebGL() ? "2d" : "3d");
	const [fullscreen, setFullscreen] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	const [importText, setImportText] = (0, import_react.useState)("");
	const [showImport, setShowImport] = (0, import_react.useState)(false);
	const mountRef = (0, import_react.useRef)(null);
	const floor2DRef = (0, import_react.useRef)(null);
	const dragging2DRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		setRooms(loadRooms(uid));
	}, [uid]);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(getRoomKey(uid), JSON.stringify(rooms));
		} catch {}
	}, [uid, rooms]);
	const flash = (msg) => {
		setNotice(msg);
		window.setTimeout(() => setNotice(null), 2600);
	};
	const envMeta = (0, import_react.useMemo)(() => ENVIRONMENTS.find((e) => e.id === environment) || ENVIRONMENTS[0], [environment]);
	const selectedItem = (0, import_react.useMemo)(() => items.find((i) => i.id === selectedId) || null, [items, selectedId]);
	const visibleCatalog = (0, import_react.useMemo)(() => catFilter === "All" ? CATALOG : CATALOG.filter((c) => c.category === catFilter), [catFilter]);
	(0, import_react.useEffect)(() => {
		if (viewMode !== "3d" || !mountRef.current) return;
		const container = mountRef.current;
		const width = container.clientWidth || 640;
		const height = container.clientHeight || 440;
		const scene = new Scene();
		scene.background = new Color(envMeta.wallHex);
		const camera = new PerspectiveCamera(45, width / height, .1, 60);
		camera.position.set(0, 4.9, 7.6);
		const renderer = new WebGLRenderer({
			antialias: true,
			powerPreference: "high-performance"
		});
		renderer.setSize(width, height);
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
		container.innerHTML = "";
		container.appendChild(renderer.domElement);
		const controls = new OrbitControls(camera, renderer.domElement);
		controls.enableDamping = true;
		controls.maxPolarAngle = Math.PI / 2 - .05;
		controls.minDistance = 3.2;
		controls.maxDistance = 14;
		controls.target.set(0, .9, -.3);
		scene.add(new AmbientLight(0xffffff, .65));
		const keyLight = new DirectionalLight(0xf8fafc, 1.15);
		keyLight.position.set(5, 9, 6);
		scene.add(keyLight);
		const rimLight = new PointLight(envMeta.accentHex, 1.4, 18);
		rimLight.position.set(-4, 4, -2);
		scene.add(rimLight);
		const floor = new Mesh(new BoxGeometry(10.4, .16, 6.8), new MeshStandardMaterial({
			color: envMeta.floorHex,
			roughness: .78,
			metalness: .1
		}));
		floor.position.y = -.08;
		scene.add(floor);
		const grid = new GridHelper(10, 20, envMeta.accentHex, 3359061);
		grid.position.y = .01;
		scene.add(grid);
		const backWall = new Mesh(new BoxGeometry(10.4, 3.6, .15), new MeshStandardMaterial({
			color: envMeta.wallHex,
			roughness: .85
		}));
		backWall.position.set(0, 1.8, -3.4);
		scene.add(backWall);
		[
			-2.4,
			0,
			2.4
		].forEach((lx) => {
			const strip = new Mesh(new BoxGeometry(1.6, .06, .25), new MeshBasicMaterial({ color: 0xe2e8f0 }));
			strip.position.set(lx, 3.4, -.4);
			scene.add(strip);
		});
		const clickables = [];
		items.forEach((it) => {
			const meshGroup = buildEquipmentMesh(it);
			meshGroup.position.set(it.x, 0, it.z);
			meshGroup.rotation.y = it.rotation * Math.PI / 180;
			meshGroup.scale.setScalar(it.scale);
			meshGroup.traverse((c) => {
				c.userData = { placedId: it.id };
			});
			if (it.id === selectedId) {
				const ring = new Mesh(new RingGeometry(.45, .56, 24), new MeshBasicMaterial({
					color: 3718648,
					side: 2
				}));
				ring.rotation.x = -Math.PI / 2;
				ring.position.y = .04;
				meshGroup.add(ring);
			}
			clickables.push(meshGroup);
			scene.add(meshGroup);
		});
		const raycaster = new Raycaster();
		const pointer = new Vector2();
		const onPointerDown = (ev) => {
			const rect = renderer.domElement.getBoundingClientRect();
			pointer.x = (ev.clientX - rect.left) / rect.width * 2 - 1;
			pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
			raycaster.setFromCamera(pointer, camera);
			const hits = raycaster.intersectObjects(clickables, true);
			if (hits[0]?.object?.userData?.placedId) setSelectedId(String(hits[0].object.userData.placedId));
		};
		renderer.domElement.addEventListener("pointerdown", onPointerDown);
		const onResize = () => {
			if (!container) return;
			const w = container.clientWidth || 640;
			const h = container.clientHeight || 440;
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
			renderer.setSize(w, h);
		};
		window.addEventListener("resize", onResize);
		let rafId = 0;
		const renderLoop = () => {
			rafId = requestAnimationFrame(renderLoop);
			controls.update();
			renderer.render(scene, camera);
		};
		renderLoop();
		return () => {
			cancelAnimationFrame(rafId);
			window.removeEventListener("resize", onResize);
			renderer.domElement.removeEventListener("pointerdown", onPointerDown);
			controls.dispose();
			renderer.dispose();
		};
	}, [
		viewMode,
		envMeta,
		items,
		selectedId
	]);
	const addItem = (def) => {
		const next = {
			id: `eq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
			catalogId: def.id,
			label: def.label,
			category: def.category,
			x: Number((-1.8 + items.length * .85 % 3.8).toFixed(2)),
			z: Number((-.8 + items.length * .55 % 2).toFixed(2)),
			rotation: 0,
			scale: 1,
			color: def.color
		};
		setItems((prev) => [...prev, next]);
		setSelectedId(next.id);
	};
	const updateSelected = (patch) => {
		if (!selectedId) return;
		setItems((prev) => prev.map((it) => it.id === selectedId ? {
			...it,
			...patch
		} : it));
	};
	const saveRoom = () => {
		const rm = {
			id: `rm_${Date.now().toString(36)}`,
			name: roomName.trim() || `${envMeta.label} Layout`,
			environment,
			items: items.map((i) => ({ ...i })),
			updatedAtIso: (/* @__PURE__ */ new Date()).toISOString()
		};
		setRooms((prev) => [rm, ...prev].slice(0, 25));
		flash(`Saved "${rm.name}".`);
	};
	const exportShareJson = () => {
		const json = JSON.stringify({
			name: roomName,
			environment,
			items
		}, null, 2);
		if (navigator.clipboard) navigator.clipboard.writeText(json).then(() => flash("Copied shareable lab JSON to clipboard!"), () => downloadJson(json));
		else downloadJson(json);
	};
	const downloadJson = (json) => {
		const blob = new Blob([json], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `LABVERSE_${roomName.replace(/[^a-z0-9]+/gi, "_") || "lab"}.json`;
		a.click();
		URL.revokeObjectURL(url);
	};
	const handleImportJson = () => {
		try {
			const parsed = JSON.parse(importText);
			if (!Array.isArray(parsed.items)) throw new Error("Missing items array");
			if (parsed.environment && ENVIRONMENTS.some((e) => e.id === parsed.environment)) setEnvironment(parsed.environment);
			setRoomName(parsed.name || "Imported Virtual Lab");
			setItems(parsed.items);
			setImportText("");
			setShowImport(false);
			flash("Imported shared laboratory layout!");
		} catch {
			flash("Invalid lab layout JSON. Please paste valid exported code.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `space-y-4 ${fullscreen ? "fixed inset-0 z-50 bg-slate-950 p-4 overflow-y-auto" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-4 space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col lg:flex-row lg:items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: roomName,
							onChange: (e) => setRoomName(e.target.value),
							"aria-label": "Laboratory name",
							className: "min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm font-medium text-slate-900 dark:text-white"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: environment,
							onChange: (e) => {
								const nextEnv = e.target.value;
								setEnvironment(nextEnv);
								setItems(buildTemplateItems(nextEnv));
								setRoomName(ENVIRONMENTS.find((x) => x.id === nextEnv)?.label || "My Lab");
								setSelectedId(null);
							},
							"aria-label": "Choose laboratory environment",
							className: "min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-slate-900 dark:text-white",
							children: ENVIRONMENTS.map((env) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: env.id,
								children: env.label
							}, env.id))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setViewMode((v) => v === "3d" ? "2d" : "3d"),
								className: "min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer",
								children: [viewMode === "3d" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { className: "w-3.5 h-3.5" }), viewMode === "3d" ? "2D Floorplan" : "3D Room"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: saveRoom,
								className: "min-h-[36px] px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), " Save"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: exportShareJson,
								className: "min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-3.5 h-3.5" }), " Share"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowImport((v) => !v),
								className: "min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3.5 h-3.5" }), " Import"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setItems([]);
									setSelectedId(null);
									flash("Cleared room — build from scratch!");
								},
								className: "min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), " Empty"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setFullscreen((v) => !v),
								"aria-label": "Toggle fullscreen lab builder",
								className: "min-h-[36px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer",
								children: fullscreen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "w-3.5 h-3.5" })
							})
						]
					})]
				}),
				showImport && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: importText,
						onChange: (e) => setImportText(e.target.value),
						placeholder: "Paste shared LABVERSE room JSON here...",
						className: "flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: handleImportJson,
						className: "px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer",
						children: "Load Shared Lab"
					})]
				}),
				notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium text-emerald-600 dark:text-emerald-400",
					children: notice
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 xl:grid-cols-12 gap-4 items-start",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "xl:col-span-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-3 space-y-2.5 max-h-[500px] overflow-y-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-xs font-semibold text-slate-900 dark:text-white",
							children: [
								"Equipment (",
								CATALOG.length,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: catFilter,
							onChange: (e) => setCatFilter(e.target.value),
							className: "px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-[11px]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "All" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Furniture & Safety" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Physics" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Chemistry" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Biology" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Mathematics" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Computer" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Electronics & Engg" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Medical & Env" })
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-1",
						children: visibleCatalog.map((eq) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => addItem(eq),
							className: "w-full text-left px-2.5 py-1.5 rounded-lg border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400 flex items-center justify-between gap-2 text-xs cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate font-medium text-slate-800 dark:text-slate-100",
								children: eq.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5 text-slate-400 shrink-0" })]
						}, eq.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "xl:col-span-6 space-y-2",
					children: [viewMode === "3d" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-950",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							ref: mountRef,
							className: "w-full h-[430px] sm:h-[470px]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute top-3 left-3 text-[11px] font-medium text-slate-200 bg-slate-900/75 px-2.5 py-1 rounded-lg pointer-events-none",
							children: [envMeta.label, " · Drag to orbit · Scroll/pinch to zoom · Click object to select"]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						ref: floor2DRef,
						onPointerMove: (e) => {
							const dragId = dragging2DRef.current;
							if (!dragId || !floor2DRef.current) return;
							const rect = floor2DRef.current.getBoundingClientRect();
							const x = Number((((e.clientX - rect.left) / rect.width - .5) * 8.4).toFixed(2));
							const z = Number((((e.clientY - rect.top) / rect.height - .5) * 5.2).toFixed(2));
							setItems((prev) => prev.map((it) => it.id === dragId ? {
								...it,
								x: Math.max(-4.2, Math.min(4.2, x)),
								z: Math.max(-2.6, Math.min(2.6, z))
							} : it));
						},
						onPointerUp: () => {
							dragging2DRef.current = null;
						},
						onPointerLeave: () => {
							dragging2DRef.current = null;
						},
						className: "relative w-full h-[430px] sm:h-[470px] rounded-2xl border border-slate-700 bg-slate-950 overflow-hidden select-none touch-none",
						style: {
							backgroundImage: "linear-gradient(rgba(99,102,241,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.14) 1px, transparent 1px)",
							backgroundSize: "36px 36px"
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute top-3 left-3 text-[11px] text-slate-300 pointer-events-none",
							children: [
								"2D Floorplan (",
								envMeta.label,
								") — Drag items to position"
							]
						}), items.map((it) => {
							const leftPct = 50 + it.x / 8.8 * 100;
							const topPct = 50 + it.z / 5.6 * 100;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								onPointerDown: (e) => {
									e.stopPropagation();
									setSelectedId(it.id);
									dragging2DRef.current = it.id;
								},
								style: {
									left: `${leftPct}%`,
									top: `${topPct}%`,
									transform: `translate(-50%, -50%) rotate(${it.rotation}deg) scale(${it.scale})`
								},
								className: `absolute px-2.5 py-1.5 rounded-lg text-[10px] font-semibold text-white cursor-grab border ${it.id === selectedId ? "border-sky-300 bg-sky-900/90 ring-2 ring-sky-400/60 z-20" : "border-white/25 bg-slate-800/85 z-10"}`,
								children: it.label
							}, it.id);
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-500 dark:text-slate-400",
						children: "Simulated 3D laboratory layout for educational planning & practice. Switch to 2D Floorplan anytime on low-memory devices."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "xl:col-span-3 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-3.5 space-y-2.5 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-semibold text-slate-900 dark:text-white",
							children: "Transform Selected"
						}), !selectedItem ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-slate-500 dark:text-slate-400",
							children: "Click any 3D instrument inside the room to move, rotate, resize, duplicate, or delete it."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold text-indigo-600 dark:text-indigo-300",
									children: selectedItem.label
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Left / Right (X)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular-nums",
											children: [selectedItem.x.toFixed(1), "m"]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: -4,
										max: 4,
										step: .1,
										value: selectedItem.x,
										onChange: (e) => updateSelected({ x: Number(e.target.value) }),
										className: "w-full"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Front / Back (Z)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular-nums",
											children: [selectedItem.z.toFixed(1), "m"]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: -2.5,
										max: 2.5,
										step: .1,
										value: selectedItem.z,
										onChange: (e) => updateSelected({ z: Number(e.target.value) }),
										className: "w-full"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rotate (Y)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular-nums",
											children: [selectedItem.rotation, "°"]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: -180,
										max: 180,
										step: 5,
										value: selectedItem.rotation,
										onChange: (e) => updateSelected({ rotation: Number(e.target.value) }),
										className: "w-full"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Scale" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular-nums",
											children: [selectedItem.scale.toFixed(1), "×"]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: .6,
										max: 1.8,
										step: .1,
										value: selectedItem.scale,
										onChange: (e) => updateSelected({ scale: Number(e.target.value) }),
										className: "w-full"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: selectedItem.note || "",
									onChange: (e) => updateSelected({ note: e.target.value }),
									placeholder: "Label / safety note",
									className: "w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												const copy = {
													...selectedItem,
													id: `eq_${Date.now().toString(36)}`,
													x: Math.min(4, selectedItem.x + .6)
												};
												setItems((prev) => [...prev, copy]);
												setSelectedId(copy.id);
											},
											className: "flex-1 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 inline-flex items-center justify-center gap-1 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3 h-3" }), " Dup"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => updateSelected({ rotation: (selectedItem.rotation + 45 + 180) % 360 - 180 }),
											className: "flex-1 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 inline-flex items-center justify-center gap-1 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCw, { className: "w-3 h-3" }), " 45°"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setItems((prev) => prev.filter((x) => x.id !== selectedItem.id));
												setSelectedId(null);
											},
											className: "flex-1 py-1.5 rounded-lg border border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-300 inline-flex items-center justify-center gap-1 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3" }), " Del"]
										})
									]
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-3.5 space-y-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "font-semibold text-slate-900 dark:text-white",
								children: [
									"Saved Labs (",
									rooms.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => downloadJson(JSON.stringify({
									name: roomName,
									environment,
									items
								}, null, 2)),
								className: "text-[11px] text-indigo-500 inline-flex items-center gap-1 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3 h-3" }), " File"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5 max-h-40 overflow-y-auto",
							children: [rooms.map((rm) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 p-2 rounded-lg border border-slate-200/70 dark:border-slate-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setRoomName(rm.name);
										setEnvironment(rm.environment);
										setItems(rm.items.map((i) => ({ ...i })));
										setSelectedId(rm.items[0]?.id || null);
										flash(`Opened "${rm.name}".`);
									},
									className: "text-left min-w-0 flex-1 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold truncate text-slate-900 dark:text-white",
										children: rm.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10px] text-slate-500",
										children: [
											rm.items.length,
											" objects · ",
											new Date(rm.updatedAtIso).toLocaleDateString()
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setRooms((prev) => prev.filter((x) => x.id !== rm.id)),
									className: "text-slate-400 hover:text-rose-500 cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
								})]
							}, rm.id)), rooms.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-slate-500",
								children: "Save layouts to reopen or duplicate later."
							})]
						})]
					})]
				})
			]
		})]
	});
};
// src/components/views/LabverseView.tsx
var LAB_ICONS = {
	physics: Atom,
	chemistry: FlaskConical,
	biology: Microscope,
	math: Sigma,
	computer: Cpu
};
var SOURCE_LABELS = {
	textbook_aligned: "Textbook-Aligned",
	advanced_enrichment: "Enrichment",
	ai_generated: "AI-Generated",
	uploaded_textbook: "Uploaded Textbook"
};
var DEFAULT_STATE = {
	version: 1,
	completedActivityIds: [],
	revisionActivityIds: [],
	customActivities: [],
	notebookEntries: [],
	examHistory: [],
	preferred3D: true,
	explanationLevel: "standard"
};
function getStorageKey(uid) {
	return `ss_labverse_v1_${uid || "guest"}`;
}
function loadLabverseState(uid) {
	try {
		const raw = localStorage.getItem(getStorageKey(uid));
		if (!raw) return DEFAULT_STATE;
		const parsed = JSON.parse(raw);
		return {
			version: 1,
			completedActivityIds: Array.isArray(parsed.completedActivityIds) ? parsed.completedActivityIds : [],
			revisionActivityIds: Array.isArray(parsed.revisionActivityIds) ? parsed.revisionActivityIds : [],
			customActivities: Array.isArray(parsed.customActivities) ? parsed.customActivities : [],
			notebookEntries: Array.isArray(parsed.notebookEntries) ? parsed.notebookEntries : [],
			examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
			preferred3D: typeof parsed.preferred3D === "boolean" ? parsed.preferred3D : true,
			explanationLevel: parsed.explanationLevel === "beginner" || parsed.explanationLevel === "standard" || parsed.explanationLevel === "advanced" ? parsed.explanationLevel : "standard"
		};
	} catch {
		return DEFAULT_STATE;
	}
}
async function postJson(url, body) {
	const res = await fetch(url, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body)
	});
	const data = await res.json().catch(() => ({}));
	if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
	return data;
}
function formatTimer(sec) {
	const clamped = Math.max(0, sec);
	const m = Math.floor(clamped / 60);
	const s = clamped % 60;
	return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
function buildRowsFromActivity(activity) {
	if (activity.sampleRows && activity.sampleRows.length > 0) return activity.sampleRows.map((row) => [...row]);
	return [activity.observationColumns.map((_, i) => i === 0 ? "1" : "")];
}
function readImageAsDataUrl(file, maxBytes = 25e5) {
	return new Promise((resolve, reject) => {
		if (![
			"image/jpeg",
			"image/png",
			"image/webp"
		].includes(file.type)) {
			reject(/* @__PURE__ */ new Error("Please select a JPEG, PNG, or WebP image."));
			return;
		}
		if (file.size > maxBytes) {
			reject(/* @__PURE__ */ new Error("Image is too large. Please keep it under 2.5 MB."));
			return;
		}
		const reader = new FileReader();
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Could not read the selected image."));
		reader.onload = () => {
			const result = typeof reader.result === "string" ? reader.result : "";
			if (!result) {
				reject(/* @__PURE__ */ new Error("Image data was empty."));
				return;
			}
			resolve({
				dataUrl: result,
				mimeType: file.type
			});
		};
		reader.readAsDataURL(file);
	});
}
function exportNotebookPdf(entry, profile) {
	const doc = new E({
		unit: "pt",
		format: "a4"
	});
	const margin = 44;
	const pageWidth = doc.internal.pageSize.getWidth();
	const pageHeight = doc.internal.pageSize.getHeight();
	const maxWidth = pageWidth - 88;
	let y = margin;
	const ensureSpace = (needed) => {
		if (y + needed > pageHeight - margin) {
			doc.addPage();
			y = margin;
		}
	};
	const writeHeading = (text) => {
		ensureSpace(26);
		doc.setFont("helvetica", "bold");
		doc.setFontSize(12);
		doc.setTextColor(30, 41, 59);
		doc.text(text, margin, y);
		y += 16;
	};
	const writeBody = (text) => {
		const clean = (text || "—").trim();
		doc.setFont("helvetica", "normal");
		doc.setFontSize(10);
		doc.setTextColor(51, 65, 85);
		doc.splitTextToSize(clean, maxWidth).forEach((line) => {
			ensureSpace(14);
			doc.text(line, margin, y);
			y += 13;
		});
		y += 6;
	};
	doc.setFont("helvetica", "bold");
	doc.setFontSize(16);
	doc.setTextColor(15, 23, 42);
	doc.text("LABVERSE Digital Practical Record", margin, y);
	y += 20;
	doc.setFont("helvetica", "normal");
	doc.setFontSize(9.5);
	doc.setTextColor(100, 116, 139);
	doc.text(`${profile.displayName || "Student"}  |  ${profile.board} Class ${profile.classLevel}  |  ${new Date(entry.dateIso).toLocaleDateString()}`, margin, y);
	y += 18;
	doc.setDrawColor(203, 213, 225);
	doc.line(margin, y, pageWidth - margin, y);
	y += 18;
	writeHeading(entry.activityTitle);
	writeBody(`Subject: ${entry.subject}  |  Chapter: ${entry.chapter}  |  Status: ${entry.completed ? "Completed" : entry.needsRevision ? "Needs Revision" : "In Progress"}`);
	writeHeading("Observation Table");
	writeBody(entry.observationColumns.join("  |  "));
	entry.observationRows.forEach((row) => {
		writeBody(row.map((c) => c || "—").join("  |  "));
	});
	writeHeading("Student Observations & Notes");
	writeBody(entry.studentNotes);
	writeHeading("Result");
	writeBody(entry.studentResult);
	writeHeading("Conclusion");
	writeBody(entry.studentConclusion);
	if (entry.diagramDataUrl && entry.diagramDataUrl.startsWith("data:image/")) {
		ensureSpace(190);
		writeHeading("Digital Lab Sketch");
		try {
			doc.addImage(entry.diagramDataUrl, "PNG", margin, y, 280, 150);
			y += 164;
		} catch {
			writeBody("[Sketch image could not be embedded.]");
		}
	}
	ensureSpace(24);
	doc.setFontSize(8.5);
	doc.setTextColor(148, 163, 184);
	doc.text("Generated by Study Sphere LABVERSE. Simulated values are for educational study only — verify real readings in school practical labs.", margin, pageHeight - 24);
	const safeFile = entry.activityTitle.replace(/[^a-z0-9]+/gi, "_").slice(0, 48) || "lab_report";
	doc.save(`LABVERSE_${safeFile}.pdf`);
}
function buildLocalExam(activities, labFilter) {
	const pool = labFilter === "mixed" ? activities : activities.filter((a) => a.lab === labFilter);
	const source = pool.length >= 2 ? pool : activities;
	const mcqs = [];
	const viva = [];
	const distractors = [
		"It stops the chemical or physical process completely.",
		"It has no effect on the measured reading or outcome.",
		"It always reverses the polarity and cancels the result.",
		"It replaces the need for careful observation and units."
	];
	source.forEach((act, idx) => {
		const qText = idx % 2 === 0 ? `What is the main purpose of "${act.title}"?` : `Which formula or relationship matches "${act.title}"?`;
		const correct = idx % 2 === 0 ? act.purpose : act.formula !== "N/A" ? act.formula : act.result;
		const wrong = source.filter((a) => a.id !== act.id).slice(0, 3).map((o) => idx % 2 === 0 ? o.purpose : o.formula !== "N/A" ? o.formula : o.result);
		while (wrong.length < 3) wrong.push(distractors[wrong.length % distractors.length]);
		const options = [correct, ...wrong.slice(0, 3)];
		const shift = (idx + 1) % 4;
		const rotated = [...options.slice(shift), ...options.slice(0, shift)];
		const answerIndex = rotated.indexOf(correct);
		if (mcqs.length < 8) mcqs.push({
			id: `exam_mcq_${act.id}_${idx}`,
			q: qText,
			options: rotated,
			answerIndex,
			explanation: act.explanationLevels.standard,
			activityTitle: act.title
		});
		if (act.vivaQuestions[0] && viva.length < 2) viva.push({
			activityTitle: act.title,
			question: act.vivaQuestions[0].q,
			expectedAnswer: act.vivaQuestions[0].a
		});
	});
	return {
		mcqs,
		viva
	};
}
var LabverseView = ({ profile, syllabi = [], onNavigate }) => {
	const [store, setStore] = (0, import_react.useState)(() => loadLabverseState(profile.uid));
	const [activeTab, setActiveTab] = (0, import_react.useState)("dashboard");
	const [selectedActivityId, setSelectedActivityId] = (0, import_react.useState)(LABVERSE_ACTIVITIES[0].id);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [safetyExpanded, setSafetyExpanded] = (0, import_react.useState)(false);
	const [equipmentFilter, setEquipmentFilter] = (0, import_react.useState)("all");
	const [genPrompt, setGenPrompt] = (0, import_react.useState)("");
	const [genLoading, setGenLoading] = (0, import_react.useState)(false);
	const [genError, setGenError] = (0, import_react.useState)(null);
	const [simSummary, setSimSummary] = (0, import_react.useState)("");
	const [obsRows, setObsRows] = (0, import_react.useState)(() => buildRowsFromActivity(LABVERSE_ACTIVITIES[0]));
	const [openSections, setOpenSections] = (0, import_react.useState)({
		overview: true,
		materials: true,
		procedure: true,
		observations: true,
		result: false,
		applications: false,
		viva: false
	});
	const [aiMode, setAiMode] = (0, import_react.useState)("explain");
	const [aiQuestion, setAiQuestion] = (0, import_react.useState)("");
	const [aiReply, setAiReply] = (0, import_react.useState)(null);
	const [aiLoading, setAiLoading] = (0, import_react.useState)(false);
	const [aiError, setAiError] = (0, import_react.useState)(null);
	const [assessment, setAssessment] = (0, import_react.useState)(null);
	const [assessLoading, setAssessLoading] = (0, import_react.useState)(false);
	const [assessError, setAssessError] = (0, import_react.useState)(null);
	const [assessAnswers, setAssessAnswers] = (0, import_react.useState)({});
	const [tbLabFilter, setTbLabFilter] = (0, import_react.useState)("all");
	const [tbTypeFilter, setTbTypeFilter] = (0, import_react.useState)("all");
	const [tbSearch, setTbSearch] = (0, import_react.useState)("");
	const [tbText, setTbText] = (0, import_react.useState)("");
	const [tbSubject, setTbSubject] = (0, import_react.useState)("Science");
	const [tbImage, setTbImage] = (0, import_react.useState)(null);
	const [tbLoading, setTbLoading] = (0, import_react.useState)(false);
	const [tbError, setTbError] = (0, import_react.useState)(null);
	const [examLab, setExamLab] = (0, import_react.useState)("mixed");
	const [examStarted, setExamStarted] = (0, import_react.useState)(false);
	const [examSubmitted, setExamSubmitted] = (0, import_react.useState)(false);
	const [examMcqs, setExamMcqs] = (0, import_react.useState)([]);
	const [examAnswers, setExamAnswers] = (0, import_react.useState)({});
	const [examViva, setExamViva] = (0, import_react.useState)([]);
	const [vivaText, setVivaText] = (0, import_react.useState)({});
	const [vivaEvals, setVivaEvals] = (0, import_react.useState)({});
	const [vivaLoadingIdx, setVivaLoadingIdx] = (0, import_react.useState)(null);
	const [examSecondsLeft, setExamSecondsLeft] = (0, import_react.useState)(600);
	const [nbLabFilter, setNbLabFilter] = (0, import_react.useState)("all");
	const [editingEntryId, setEditingEntryId] = (0, import_react.useState)(null);
	const [nbDraft, setNbDraft] = (0, import_react.useState)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const drawingRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		setStore(loadLabverseState(profile.uid));
	}, [profile.uid]);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(getStorageKey(profile.uid), JSON.stringify(store));
		} catch {}
	}, [profile.uid, store]);
	(0, import_react.useEffect)(() => {
		if (!examStarted || examSubmitted) return;
		if (examSecondsLeft <= 0) {
			finishExam();
			return;
		}
		const id = window.setInterval(() => setExamSecondsLeft((s) => s - 1), 1e3);
		return () => window.clearInterval(id);
	}, [
		examStarted,
		examSubmitted,
		examSecondsLeft
	]);
	const showToast = (msg) => {
		setToast(msg);
		window.setTimeout(() => setToast(null), 3200);
	};
	const allActivities = (0, import_react.useMemo)(() => [...store.customActivities, ...LABVERSE_ACTIVITIES], [store.customActivities]);
	const studentActivities = (0, import_react.useMemo)(() => getActivitiesForStudent(allActivities, profile.board, profile.classLevel), [
		allActivities,
		profile.board,
		profile.classLevel
	]);
	const selectedActivity = (0, import_react.useMemo)(() => allActivities.find((a) => a.id === selectedActivityId) || allActivities[0], [allActivities, selectedActivityId]);
	(0, import_react.useEffect)(() => {
		setObsRows(buildRowsFromActivity(selectedActivity));
		setAssessment(null);
		setAssessAnswers({});
		setAssessError(null);
		setAiReply(null);
		setAiError(null);
		setSimSummary("");
	}, [selectedActivity.id]);
	const completedCount = store.completedActivityIds.filter((id) => allActivities.some((a) => a.id === id)).length;
	const revisionCount = store.revisionActivityIds.filter((id) => allActivities.some((a) => a.id === id)).length;
	const readinessPct = (0, import_react.useMemo)(() => {
		if (allActivities.length === 0) return 0;
		const avgExam = store.examHistory.length > 0 ? store.examHistory.reduce((acc, e) => acc + (e.total > 0 ? e.score / e.total : 0), 0) / store.examHistory.length : 0;
		const completionRatio = completedCount / allActivities.length;
		return Math.round((completionRatio * .65 + avgExam * .35) * 100);
	}, [
		allActivities.length,
		completedCount,
		store.examHistory
	]);
	const coverageNote = TEXTBOOK_COVERAGE_NOTES[profile.board] || TEXTBOOK_COVERAGE_NOTES.default;
	const filteredEquipment = (0, import_react.useMemo)(() => {
		if (equipmentFilter === "all") return LAB_EQUIPMENT_CATALOG;
		return LAB_EQUIPMENT_CATALOG.filter((e) => e.lab === equipmentFilter);
	}, [equipmentFilter]);
	const filteredTextbookActivities = (0, import_react.useMemo)(() => {
		const q = tbSearch.trim().toLowerCase();
		return allActivities.filter((a) => {
			if (tbLabFilter !== "all" && a.lab !== tbLabFilter) return false;
			if (tbTypeFilter !== "all" && a.activityType !== tbTypeFilter) return false;
			if (q) {
				if (!`${a.title} ${a.chapter} ${a.topic} ${a.textbookRef}`.toLowerCase().includes(q)) return false;
			}
			return true;
		});
	}, [
		allActivities,
		tbLabFilter,
		tbTypeFilter,
		tbSearch
	]);
	const chapterSummary = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		filteredTextbookActivities.forEach((act) => {
			const key = `${act.lab}::${act.chapter}`;
			const existing = map.get(key) || {
				chapter: act.chapter,
				lab: act.lab,
				total: 0,
				done: 0,
				rev: 0
			};
			existing.total += 1;
			if (store.completedActivityIds.includes(act.id)) existing.done += 1;
			if (store.revisionActivityIds.includes(act.id)) existing.rev += 1;
			map.set(key, existing);
		});
		return Array.from(map.values());
	}, [
		filteredTextbookActivities,
		store.completedActivityIds,
		store.revisionActivityIds
	]);
	const filteredNotebookEntries = (0, import_react.useMemo)(() => {
		if (nbLabFilter === "all") return store.notebookEntries;
		return store.notebookEntries.filter((e) => e.lab === nbLabFilter);
	}, [store.notebookEntries, nbLabFilter]);
	const openActivity = (act) => {
		setSelectedActivityId(act.id);
		setActiveTab("workbench");
	};
	const toggleCompleted = (actId) => {
		setStore((prev) => {
			const exists = prev.completedActivityIds.includes(actId);
			return {
				...prev,
				completedActivityIds: exists ? prev.completedActivityIds.filter((id) => id !== actId) : [...prev.completedActivityIds, actId]
			};
		});
	};
	const toggleRevision = (actId) => {
		setStore((prev) => {
			const exists = prev.revisionActivityIds.includes(actId);
			return {
				...prev,
				revisionActivityIds: exists ? prev.revisionActivityIds.filter((id) => id !== actId) : [...prev.revisionActivityIds, actId]
			};
		});
	};
	const saveCurrentToNotebook = () => {
		const entry = {
			id: `nb_${Date.now().toString(36)}`,
			activityId: selectedActivity.id,
			activityTitle: selectedActivity.title,
			lab: selectedActivity.lab,
			subject: getLabDomainMeta(selectedActivity.lab).subjectLabel,
			chapter: selectedActivity.chapter,
			dateIso: (/* @__PURE__ */ new Date()).toISOString(),
			studentNotes: `Simulated reading summary: ${simSummary || selectedActivity.expectedObservations[0] || ""}`,
			studentResult: selectedActivity.result,
			studentConclusion: selectedActivity.conclusion,
			observationColumns: [...selectedActivity.observationColumns],
			observationRows: obsRows.map((r) => [...r]),
			completed: store.completedActivityIds.includes(selectedActivity.id),
			needsRevision: store.revisionActivityIds.includes(selectedActivity.id)
		};
		setStore((prev) => ({
			...prev,
			notebookEntries: [entry, ...prev.notebookEntries]
		}));
		setEditingEntryId(entry.id);
		setNbDraft(entry);
		showToast("Saved experiment observation to Lab Notebook.");
	};
	const handleGenerateExperiment = async () => {
		if (!genPrompt.trim()) {
			setGenError("Describe the experiment or science question you want to explore.");
			return;
		}
		setGenLoading(true);
		setGenError(null);
		try {
			const exp = (await postJson("/api/labverse/generate-experiment", {
				prompt: genPrompt.trim(),
				board: profile.board,
				classLevel: profile.classLevel,
				subject: syllabi[0]?.subject || "Science",
				language: profile.preferredLanguage || "English"
			})).experiment;
			setStore((prev) => ({
				...prev,
				customActivities: [exp, ...prev.customActivities]
			}));
			setGenPrompt("");
			setSelectedActivityId(exp.id);
			setActiveTab("workbench");
			showToast(`Generated "${exp.title}" and opened in Workbench.`);
		} catch (err) {
			setGenError(err instanceof Error ? err.message : "Unable to generate custom experiment.");
		} finally {
			setGenLoading(false);
		}
	};
	const handleAskAssistant = async (overrideMode, overrideQ) => {
		const modeToUse = overrideMode || aiMode;
		const questionToUse = (overrideQ ?? aiQuestion).trim();
		if (!questionToUse && modeToUse !== "summary") {
			setAiError("Type a question about this experiment first.");
			return;
		}
		setAiLoading(true);
		setAiError(null);
		try {
			const obsContext = [simSummary ? `Live simulator state: ${simSummary}` : "", obsRows.length > 0 ? `Observation table rows: ${obsRows.slice(0, 4).map((r) => r.join(" | ")).join(" ; ")}` : ""].filter(Boolean).join("\n");
			const data = await postJson("/api/labverse/assistant", {
				question: questionToUse,
				experimentTitle: selectedActivity.title,
				labDomain: getLabDomainMeta(selectedActivity.lab).title,
				board: profile.board,
				classLevel: profile.classLevel,
				language: profile.preferredLanguage || "English",
				level: store.explanationLevel,
				mode: modeToUse,
				observationContext: obsContext,
				chapter: selectedActivity.chapter
			});
			setAiReply(data.reply);
		} catch (err) {
			setAiError(err instanceof Error ? err.message : "Unable to reach AI Lab Assistant.");
		} finally {
			setAiLoading(false);
		}
	};
	const handleGenerateAssessment = async () => {
		setAssessLoading(true);
		setAssessError(null);
		try {
			const data = await postJson("/api/labverse/assessment", {
				action: "generate",
				experimentTitle: selectedActivity.title,
				board: profile.board,
				classLevel: profile.classLevel,
				labDomain: getLabDomainMeta(selectedActivity.lab).title,
				language: profile.preferredLanguage || "English",
				context: `${selectedActivity.purpose} | Formula: ${selectedActivity.formula} | Concept: ${selectedActivity.scientificConcept}`
			});
			setAssessment(data.assessment);
			setAssessAnswers({});
		} catch (err) {
			setAssessError(err instanceof Error ? err.message : "Unable to generate assessment.");
		} finally {
			setAssessLoading(false);
		}
	};
	const handleExtractTextbook = async () => {
		if (!tbText.trim() && !tbImage) {
			setTbError("Upload a textbook activity photo or paste the activity text.");
			return;
		}
		setTbLoading(true);
		setTbError(null);
		try {
			const extracted = (await postJson("/api/labverse/extract-textbook", {
				text: tbText.trim(),
				imageBase64: tbImage?.dataUrl || "",
				mimeType: tbImage?.mimeType || "image/jpeg",
				board: profile.board,
				classLevel: profile.classLevel,
				subject: tbSubject
			})).activity;
			setStore((prev) => ({
				...prev,
				customActivities: [extracted, ...prev.customActivities]
			}));
			setTbText("");
			setTbImage(null);
			setSelectedActivityId(extracted.id);
			setActiveTab("workbench");
			showToast(`Extracted "${extracted.title}" and saved to your Textbook Activities.`);
		} catch (err) {
			setTbError(err instanceof Error ? err.message : "Could not extract textbook activity.");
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
		const attempt = {
			id: `pexam_${Date.now().toString(36)}`,
			dateIso: (/* @__PURE__ */ new Date()).toISOString(),
			lab: examLab,
			score: correct,
			total: examMcqs.length,
			durationSec: Math.max(1, 600 - examSecondsLeft),
			feedbackSummary: correct >= Math.ceil(examMcqs.length * .75) ? "Strong practical concept & formula mastery." : "Review observation tables and textbook procedures for missed items."
		};
		setStore((prev) => ({
			...prev,
			examHistory: [attempt, ...prev.examHistory].slice(0, 25)
		}));
		setExamSubmitted(true);
	};
	const handleEvaluateViva = async (idx) => {
		const prompt = examViva[idx];
		const studentAnswer = (vivaText[idx] || "").trim();
		if (!prompt || !studentAnswer) return;
		setVivaLoadingIdx(idx);
		try {
			const data = await postJson("/api/labverse/assessment", {
				action: "evaluate",
				experimentTitle: prompt.activityTitle,
				question: prompt.question,
				studentAnswer,
				expectedAnswer: prompt.expectedAnswer,
				board: profile.board,
				classLevel: profile.classLevel,
				labDomain: examLab === "mixed" ? "Science" : getLabDomainMeta(examLab).title,
				language: profile.preferredLanguage || "English"
			});
			setVivaEvals((prev) => ({
				...prev,
				[idx]: data.evaluation
			}));
		} catch (err) {
			setVivaEvals((prev) => ({
				...prev,
				[idx]: {
					score: 0,
					verdict: "Unavailable",
					feedback: err instanceof Error ? err.message : "Could not evaluate answer right now."
				}
			}));
		} finally {
			setVivaLoadingIdx(null);
		}
	};
	const getCanvasPoint = (e) => {
		const canvas = canvasRef.current;
		if (!canvas) return {
			x: 0,
			y: 0
		};
		const rect = canvas.getBoundingClientRect();
		return {
			x: (e.clientX - rect.left) / rect.width * canvas.width,
			y: (e.clientY - rect.top) / rect.height * canvas.height
		};
	};
	const handleCanvasDown = (e) => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		drawingRef.current = true;
		const pt = getCanvasPoint(e);
		ctx.strokeStyle = "#38bdf8";
		ctx.lineWidth = 2.4;
		ctx.lineCap = "round";
		ctx.beginPath();
		ctx.moveTo(pt.x, pt.y);
	};
	const handleCanvasMove = (e) => {
		if (!drawingRef.current) return;
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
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
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.clearRect(0, 0, canvas.width, canvas.height);
	};
	const saveSketchToDraft = () => {
		if (!nbDraft || !canvasRef.current) return;
		const dataUrl = canvasRef.current.toDataURL("image/png");
		setNbDraft({
			...nbDraft,
			diagramDataUrl: dataUrl
		});
		showToast("Sketch attached to notebook draft.");
	};
	const saveNotebookDraft = () => {
		if (!nbDraft) return;
		setStore((prev) => {
			const exists = prev.notebookEntries.some((e) => e.id === nbDraft.id);
			return {
				...prev,
				notebookEntries: exists ? prev.notebookEntries.map((e) => e.id === nbDraft.id ? nbDraft : e) : [nbDraft, ...prev.notebookEntries]
			};
		});
		showToast("Notebook entry updated.");
	};
	const deleteNotebookEntry = (id) => {
		setStore((prev) => ({
			...prev,
			notebookEntries: prev.notebookEntries.filter((e) => e.id !== id)
		}));
		if (editingEntryId === id) {
			setEditingEntryId(null);
			setNbDraft(null);
		}
	};
	const createBlankNotebookEntry = () => {
		const entry = {
			id: `nb_${Date.now().toString(36)}`,
			activityId: selectedActivity.id,
			activityTitle: selectedActivity.title,
			lab: selectedActivity.lab,
			subject: getLabDomainMeta(selectedActivity.lab).subjectLabel,
			chapter: selectedActivity.chapter,
			dateIso: (/* @__PURE__ */ new Date()).toISOString(),
			studentNotes: "",
			studentResult: "",
			studentConclusion: "",
			observationColumns: [...selectedActivity.observationColumns],
			observationRows: buildRowsFromActivity(selectedActivity),
			completed: false,
			needsRevision: false
		};
		setStore((prev) => ({
			...prev,
			notebookEntries: [entry, ...prev.notebookEntries]
		}));
		setEditingEntryId(entry.id);
		setNbDraft(entry);
	};
	const toggleSection = (key) => {
		setOpenSections((prev) => ({
			...prev,
			[key]: !prev[key]
		}));
	};
	const isCompleted = store.completedActivityIds.includes(selectedActivity.id);
	const needsRevision = store.revisionActivityIds.includes(selectedActivity.id);
	const selectedMeta = getLabDomainMeta(selectedActivity.lab);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				meta: `${profile.board} · Class ${profile.classLevel} · 5 Interactive Labs`,
				title: "LABVERSE — AI Virtual Laboratory",
				description: "Perform curriculum-aligned Physics, Chemistry, Biology, Mathematics & Computer experiments in interactive 3D/2D environments with guided textbook activities, practical exams, and a printable digital lab notebook.",
				actions: onNavigate ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onNavigate("ecosystem"),
					className: "min-h-[38px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer",
					children: "Whiteboard & Career Studio"
				}) : null
			}),
			toast && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "status",
				className: "rounded-xl border border-emerald-300/60 dark:border-emerald-700/60 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-200 flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: toast })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceTabs, {
				activeId: activeTab,
				onChange: setActiveTab,
				ariaLabel: "LABVERSE workspace tabs",
				tabs: [
					{
						id: "dashboard",
						label: "Labs Dashboard",
						icon: Layers
					},
					{
						id: "workbench",
						label: "Workbench & 3D Lab",
						icon: FlaskConical
					},
					{
						id: "builder",
						label: "Build Your Lab",
						icon: Wrench
					},
					{
						id: "textbook",
						label: "Textbook Activities",
						icon: BookOpen,
						count: allActivities.length
					},
					{
						id: "exam",
						label: "Practical Exam",
						icon: ClipboardCheck,
						count: store.examHistory.length || void 0
					},
					{
						id: "notebook",
						label: "Lab Notebook",
						icon: NotebookPen,
						count: store.notebookEntries.length || void 0
					}
				]
			}),
			activeTab === "dashboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						padded: "sm",
						className: "border-amber-300/50 dark:border-amber-700/40 bg-amber-50/70 dark:bg-amber-950/25",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 text-amber-900 dark:text-amber-200",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs sm:text-sm font-semibold",
									children: "Safe Virtual Simulation — Hazardous experiments are simulated for study only, never instructions for home practice."
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSafetyExpanded((v) => !v),
								className: "text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline inline-flex items-center gap-1 cursor-pointer",
								children: [safetyExpanded ? "Hide checklist" : "Safety checklist", safetyExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-3.5 h-3.5" })]
							})]
						}), safetyExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 pt-3 border-t border-amber-300/40 dark:border-amber-700/40 space-y-1.5 text-xs text-amber-900/90 dark:text-amber-100/90 list-disc pl-5",
							children: LAB_SAFETY_CHECKLIST.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item }, item))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
								label: "Total Activities",
								value: allActivities.length,
								helper: `${studentActivities.length} matched to ${profile.board} Cl. ${profile.classLevel}`,
								icon: BookOpen,
								onClick: () => setActiveTab("textbook")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
								label: "Completed",
								value: completedCount,
								helper: "Explicitly marked done",
								icon: CircleCheck,
								onClick: () => setActiveTab("textbook")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
								label: "Needs Revision",
								value: revisionCount,
								helper: "Flagged for practice",
								icon: RotateCcw,
								onClick: () => setActiveTab("textbook")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
								label: "Exam Readiness",
								value: `${readinessPct}%`,
								helper: store.examHistory.length > 0 ? `${store.examHistory.length} exam attempt(s)` : "Take a practical exam",
								icon: ClipboardCheck,
								onClick: () => setActiveTab("exam")
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
							title: "Choose a Virtual Laboratory",
							subtitle: "Physics, Chemistry, Biology, Mathematics & Computer labs — each with interactive 3D scenes and live simulators."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4",
							children: LAB_DOMAINS.map((domain) => {
								const Icon = LAB_ICONS[domain.id];
								const acts = allActivities.filter((a) => a.lab === domain.id);
								const done = acts.filter((a) => store.completedActivityIds.includes(a.id)).length;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
									interactive: true,
									onClick: () => {
										if (acts[0]) openActivity(acts[0]);
									},
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: `w-10 h-10 rounded-xl flex items-center justify-center ${domain.badgeColor}`,
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-5 h-5" })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums",
												children: [
													done,
													"/",
													acts.length,
													" done"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-display text-base font-semibold text-slate-900 dark:text-white",
												children: domain.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
												children: domain.description
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs font-medium text-indigo-600 dark:text-indigo-400",
											children: [
												"Open ",
												domain.shortTitle,
												" →"
											]
										})
									]
								}, domain.id);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "w-4 h-4 text-indigo-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white",
									children: "AI Experiment Generator"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs sm:text-sm text-slate-600 dark:text-slate-300",
								children: "Describe any concept or school experiment in plain language (for example: “Investigate how wire resistance changes with length” or “Compare plant vs animal cell organelles”). LABVERSE builds a full 22-section guide and links it to a working simulator."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: genPrompt,
									onChange: (e) => setGenPrompt(e.target.value),
									onKeyDown: (e) => {
										if (e.key === "Enter") handleGenerateExperiment();
									},
									placeholder: "Type an experiment idea or textbook topic...",
									className: "flex-1 min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleGenerateExperiment,
									disabled: genLoading,
									className: "min-h-[42px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), genLoading ? "Generating..." : "Generate Experiment"]
								})]
							}),
							genError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-rose-600 dark:text-rose-400",
								children: genError
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
							title: `Recommended for ${profile.board} Class ${profile.classLevel}`,
							subtitle: "Click any experiment to launch the 3D workbench and interactive simulator."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
							children: studentActivities.slice(0, 6).map((act) => {
								const done = store.completedActivityIds.includes(act.id);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
									padded: "sm",
									interactive: true,
									onClick: () => openActivity(act),
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium",
												children: getLabDomainMeta(act.lab).shortTitle
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: done ? "Completed" : SOURCE_LABELS[act.sourceType] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-semibold text-slate-900 dark:text-white line-clamp-2",
											children: act.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-slate-500 dark:text-slate-400 truncate",
											children: [
												act.chapter,
												" · ",
												act.activityType
											]
										})
									]
								}, act.id);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row sm:items-end justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
								title: "Virtual Equipment Rack",
								subtitle: "Explore 11 standard school instruments, their least counts, and safe usage guidelines."
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: equipmentFilter,
								onChange: (e) => setEquipmentFilter(e.target.value),
								"aria-label": "Filter laboratory equipment",
								className: "min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: "all",
										children: [
											"All Equipment (",
											LAB_EQUIPMENT_CATALOG.length,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "physics",
										children: "Physics"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "chemistry",
										children: "Chemistry"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "biology",
										children: "Biology"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "shared",
										children: "Shared Instruments"
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
							children: filteredEquipment.map((eq) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								padded: "sm",
								className: "space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { className: "w-3.5 h-3.5 text-slate-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-semibold text-slate-900 dark:text-white",
											children: eq.name
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
										children: eq.use
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400",
										children: ["Range / Scale: ", eq.measurement]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-1.5 pt-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: eq.safetyTip })]
									})
								]
							}, eq.id))
						})]
					})
				]
			}),
			activeTab === "workbench" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					padded: "sm",
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col lg:flex-row lg:items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0 space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "labverse-activity-picker",
								className: "text-xs font-medium text-slate-500 dark:text-slate-400 block",
								children: "Active Experiment / Textbook Activity"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: "labverse-activity-picker",
								value: selectedActivity.id,
								onChange: (e) => setSelectedActivityId(e.target.value),
								className: "w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-900 dark:text-white",
								children: LAB_DOMAINS.map((dom) => {
									const domActs = allActivities.filter((a) => a.lab === dom.id);
									if (domActs.length === 0) return null;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
										label: dom.title,
										children: domActs.map((act) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: act.id,
											children: [
												act.title,
												" (",
												SOURCE_LABELS[act.sourceType],
												")"
											]
										}, act.id))
									}, dom.id);
								})
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 shrink-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => toggleCompleted(selectedActivity.id),
									className: `min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition border ${isCompleted ? "bg-emerald-600 text-white border-emerald-600" : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-400"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), isCompleted ? "Completed" : "Mark Completed"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => toggleRevision(selectedActivity.id),
									className: `min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition border ${needsRevision ? "bg-amber-500 text-white border-amber-500" : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-amber-400"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), needsRevision ? "Needs Revision" : "Flag Revision"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: saveCurrentToNotebook,
									className: "min-h-[38px] px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, { className: "w-3.5 h-3.5" }), "Save to Notebook"]
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: [
							selectedMeta.title,
							" · ",
							selectedActivity.chapter,
							" · ",
							selectedActivity.activityType,
							" · ",
							SOURCE_LABELS[selectedActivity.sourceType],
							" · Ref: ",
							selectedActivity.textbookRef
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 xl:grid-cols-12 gap-5 items-start",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "xl:col-span-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Labverse3DViewport, {
								lab: selectedActivity.lab,
								title: selectedActivity.title,
								prefer3D: store.preferred3D,
								onToggleMode: (use3D) => setStore((prev) => ({
									...prev,
									preferred3D: use3D
								}))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								padded: "sm",
								className: "space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-slate-900 dark:text-white",
										children: "Explanation Level"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden",
										children: [
											"beginner",
											"standard",
											"advanced"
										].map((lvl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setStore((prev) => ({
												...prev,
												explanationLevel: lvl
											})),
											className: `px-2.5 py-1 text-xs font-medium capitalize cursor-pointer transition ${store.explanationLevel === lvl ? "bg-indigo-600 text-white" : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"}`,
											children: lvl
										}, lvl))
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed",
									children: selectedActivity.explanationLevels[store.explanationLevel]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								padded: "sm",
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-indigo-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-sm font-semibold text-slate-900 dark:text-white",
												children: "AI Lab Assistant"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-slate-500 dark:text-slate-400 capitalize",
											children: [store.explanationLevel, " mode"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1.5",
										children: [
											{
												id: "explain",
												label: "Explain Step"
											},
											{
												id: "hint",
												label: "Hint"
											},
											{
												id: "diagnose",
												label: "Diagnose Mistake"
											},
											{
												id: "why_material",
												label: "Why Material?"
											},
											{
												id: "summary",
												label: "Summary"
											}
										].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setAiMode(m.id);
												if (m.id === "summary") handleAskAssistant("summary", "");
											},
											className: `px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer border transition ${aiMode === m.id ? "bg-indigo-600 text-white border-indigo-600" : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
											children: m.label
										}, m.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: aiQuestion,
											onChange: (e) => setAiQuestion(e.target.value),
											onKeyDown: (e) => {
												if (e.key === "Enter") handleAskAssistant();
											},
											placeholder: "Ask why something happened or paste your reading...",
											className: "flex-1 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleAskAssistant(),
											disabled: aiLoading,
											"aria-label": "Send to AI Lab Assistant",
											className: "min-h-[38px] px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white inline-flex items-center justify-center cursor-pointer",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" })
										})]
									}),
									aiLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400",
										children: "Thinking through your observation..."
									}),
									aiError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-rose-600 dark:text-rose-400",
										children: aiError
									}),
									aiReply && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto",
										children: aiReply
									})
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "xl:col-span-7 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								padded: "sm",
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "font-display text-base font-semibold text-slate-900 dark:text-white",
											children: "Interactive Simulation"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-slate-500 dark:text-slate-400",
											children: "Simulated educational output"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LabverseSimulators, {
										simulatorId: selectedActivity.simulatorId,
										onStateSummary: setSimSummary
									}),
									simSummary && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-800/70",
										children: ["Live reading: ", simSummary]
									})
								]
							}),
							selectedActivity.originalExcerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								padded: "sm",
								className: "border-sky-300/60 dark:border-sky-700/50 bg-sky-50/70 dark:bg-sky-950/20 space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-xs font-semibold text-sky-900 dark:text-sky-200",
										children: "Original Uploaded Textbook Excerpt"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-sky-900/90 dark:text-sky-100/90 whitespace-pre-wrap leading-relaxed",
										children: selectedActivity.originalExcerpt
									}),
									selectedActivity.missingInfoNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-amber-800 dark:text-amber-300",
										children: ["Verify: ", selectedActivity.missingInfoNote]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2.5",
								children: [
									{
										key: "overview",
										title: "1. Purpose, Learning Objective & Scientific Concept",
										content: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Purpose:" }),
													" ",
													selectedActivity.purpose
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Learning Objective:" }),
													" ",
													selectedActivity.learningObjective
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Scientific Concept:" }),
													" ",
													selectedActivity.scientificConcept
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Topic:" }),
													" ",
													selectedActivity.topic
												] })
											]
										})
									},
									{
										key: "materials",
										title: `2. Materials & Apparatus (${selectedActivity.materials.length}) — Why Each Matters`,
										content: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200",
											children: selectedActivity.materials.map((m, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "flex flex-col sm:flex-row sm:gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-semibold text-slate-900 dark:text-white shrink-0",
													children: [m.name, ":"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: m.purpose })]
											}, `${m.name}_${idx}`))
										})
									},
									{
										key: "procedure",
										title: `3. Step-by-Step Procedure (${selectedActivity.procedure.length} steps)`,
										content: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
											className: "space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 list-decimal pl-5",
											children: selectedActivity.procedure.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "space-y-0.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-medium text-slate-900 dark:text-white",
													children: p.step
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-slate-500 dark:text-slate-400",
													children: p.explanation
												})]
											}, idx))
										})
									},
									{
										key: "observations",
										title: "4. Expected Observations & Editable Observation Table",
										content: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
													className: "list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200",
													children: selectedActivity.expectedObservations.map((o, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: o }, idx))
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
														className: "w-full text-xs text-left border-collapse",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
															className: "bg-slate-100 dark:bg-slate-800/80",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [selectedActivity.observationColumns.map((col, ci) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																className: "px-2.5 py-2 font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap",
																children: col
															}, ci)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "w-9" })] })
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
															className: "divide-y divide-slate-200/70 dark:divide-slate-800",
															children: obsRows.map((row, ri) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [selectedActivity.observationColumns.map((_, ci) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-1.5",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																	type: "text",
																	value: row[ci] ?? "",
																	onChange: (e) => {
																		const val = e.target.value;
																		setObsRows((prev) => prev.map((r, idx) => idx === ri ? r.map((c, cidx) => cidx === ci ? val : c) : r));
																	},
																	className: "w-full min-w-[70px] px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
																})
															}, ci)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-1 text-center",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	type: "button",
																	"aria-label": "Remove row",
																	onClick: () => setObsRows((prev) => prev.filter((_, idx) => idx !== ri)),
																	className: "text-slate-400 hover:text-rose-500 cursor-pointer p-1",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
																})
															})] }, ri))
														})]
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setObsRows((prev) => [...prev, selectedActivity.observationColumns.map((_, ci) => ci === 0 ? String(prev.length + 1) : "")]),
													className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1 cursor-pointer hover:underline",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), " Add Observation Row"]
												})
											]
										})
									},
									{
										key: "result",
										title: "5. Formula, Result & Conclusion",
										content: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Formula / Key Relation:" }),
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
														className: "px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800",
														children: selectedActivity.formula
													})
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Result:" }),
													" ",
													selectedActivity.result
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Conclusion:" }),
													" ",
													selectedActivity.conclusion
												] })
											]
										})
									},
									{
										key: "applications",
										title: "6. Real-Life Applications, Exam Points & Safety Notes",
										content: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "block mb-1",
													children: "Real-Life Applications"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
													className: "list-disc pl-5 space-y-0.5",
													children: selectedActivity.realLifeApplications.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: r }, i))
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "block mb-1",
													children: "Important Exam Points"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
													className: "list-disc pl-5 space-y-0.5",
													children: selectedActivity.examPoints.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: e }, i))
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-lg bg-amber-500/10 border border-amber-400/30 p-2.5 text-amber-900 dark:text-amber-200",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
														className: "block mb-1 text-xs",
														children: "Safety Notes"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
														className: "list-disc pl-5 space-y-0.5 text-xs",
														children: selectedActivity.safetyNotes.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: s }, i))
													})]
												})
											]
										})
									},
									{
										key: "viva",
										title: `7. Viva Questions (${selectedActivity.vivaQuestions.length}) & FAQs (${selectedActivity.faqs.length})`,
										content: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-3 text-xs sm:text-sm",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
													className: "text-slate-900 dark:text-white flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "w-3.5 h-3.5 text-indigo-500" }), " Viva Q&A"]
												}), selectedActivity.vivaQuestions.map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-lg bg-slate-50 dark:bg-slate-900/60 p-2.5 border border-slate-200/70 dark:border-slate-800",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "font-semibold text-slate-900 dark:text-white",
														children: ["Q: ", v.q]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-slate-600 dark:text-slate-300 mt-0.5",
														children: ["A: ", v.a]
													})]
												}, i))]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-slate-900 dark:text-white block",
													children: "Frequently Asked Questions"
												}), selectedActivity.faqs.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-lg bg-slate-50 dark:bg-slate-900/60 p-2.5 border border-slate-200/70 dark:border-slate-800",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-semibold text-slate-900 dark:text-white",
														children: f.q
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-slate-600 dark:text-slate-300 mt-0.5",
														children: f.a
													})]
												}, i))]
											})]
										})
									}
								].map((sec) => {
									const open = Boolean(openSections[sec.key]);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
										padded: "none",
										className: "overflow-hidden",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => toggleSection(sec.key),
											className: "w-full px-4 py-3 flex items-center justify-between gap-2 text-left text-xs sm:text-sm font-semibold text-slate-900 dark:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50 transition cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: sec.title }), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "w-4 h-4 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-4 h-4 shrink-0" })]
										}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "px-4 pb-4 pt-1 border-t border-slate-200/70 dark:border-slate-800/70",
											children: sec.content
										})]
									}, sec.key);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								padded: "sm",
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-semibold text-slate-900 dark:text-white",
											children: "Activity-Based Assessment (5 + 5 + 5 + Viva)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-500 dark:text-slate-400",
											children: "Generate 5 conceptual, 5 observation, 5 application MCQs & 4 viva questions for this activity."
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: handleGenerateAssessment,
											disabled: assessLoading,
											className: "min-h-[38px] px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer",
											children: assessLoading ? "Generating..." : "Generate Assessment"
										})]
									}),
									assessError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-rose-600 dark:text-rose-400",
										children: assessError
									}),
									assessment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-4 pt-2 border-t border-slate-200/70 dark:border-slate-800/70",
										children: [[
											{
												label: "Conceptual Questions",
												key: "conceptual"
											},
											{
												label: "Observation Questions",
												key: "observation"
											},
											{
												label: "Application Questions",
												key: "application"
											}
										].map((group) => {
											const items = assessment[group.key] || [];
											if (items.length === 0) return null;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
													className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400",
													children: [
														group.label,
														" (",
														items.length,
														")"
													]
												}), items.map((item, qi) => {
													const aid = `${group.key}_${qi}`;
													const picked = assessAnswers[aid];
													const revealed = typeof picked === "number";
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "rounded-xl border border-slate-200/80 dark:border-slate-800 p-3 space-y-2 text-xs",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "font-medium text-slate-900 dark:text-white",
																children: [
																	qi + 1,
																	". ",
																	item.q
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "grid grid-cols-1 sm:grid-cols-2 gap-1.5",
																children: (item.options || []).map((opt, oi) => {
																	const isCorrect = oi === item.answerIndex;
																	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																		type: "button",
																		onClick: () => setAssessAnswers((prev) => ({
																			...prev,
																			[aid]: oi
																		})),
																		className: `text-left px-2.5 py-1.5 rounded-lg border cursor-pointer transition ${revealed && isCorrect ? "border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200" : revealed && oi === picked && !isCorrect ? "border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-200" : "border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"}`,
																		children: opt
																	}, oi);
																})
															}),
															revealed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-slate-600 dark:text-slate-300 pt-0.5",
																children: item.explanation
															})
														]
													}, aid);
												})]
											}, group.key);
										}), (assessment.viva || []).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
												className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400",
												children: [
													"Viva Questions (",
													assessment.viva.length,
													")"
												]
											}), assessment.viva.map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-lg bg-slate-50 dark:bg-slate-900/60 p-2.5 text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-semibold text-slate-900 dark:text-white",
													children: ["Q: ", v.q]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-slate-600 dark:text-slate-300 mt-0.5",
													children: ["A: ", v.a]
												})]
											}, i))]
										})]
									})
								]
							})
						]
					})]
				})]
			}),
			activeTab === "textbook" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						padded: "sm",
						className: "border-indigo-300/50 dark:border-indigo-700/40 bg-indigo-50/60 dark:bg-indigo-950/20 text-xs sm:text-sm text-indigo-900 dark:text-indigo-100 leading-relaxed",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
								"Coverage Note (",
								profile.board,
								"):"
							] }),
							" ",
							coverageNote
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUp, { className: "w-4 h-4 text-indigo-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white",
									children: "Upload Textbook Activity Photo or Paste Text"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-600 dark:text-slate-300",
								children: "Missing an edition-specific activity from your printed textbook? Upload a clear photo or paste the text. Original instructions are separated clearly from AI explanations."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: tbSubject,
									onChange: (e) => setTbSubject(e.target.value),
									className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Science" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Physics" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Chemistry" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Biology" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Mathematics" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Computer Science" })
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "sm:col-span-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50/70 dark:bg-slate-900/50 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 cursor-pointer hover:border-indigo-400",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "w-4 h-4 text-indigo-500" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tbImage ? "Textbook photo selected (click to change)" : "Upload textbook activity photo (JPEG / PNG / WebP)" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "file",
											accept: "image/jpeg,image/png,image/webp",
											className: "hidden",
											onChange: async (e) => {
												const file = e.target.files?.[0];
												if (!file) return;
												try {
													const img = await readImageAsDataUrl(file);
													setTbImage(img);
													setTbError(null);
												} catch (err) {
													setTbError(err instanceof Error ? err.message : "Invalid image.");
												}
											}
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: tbText,
								onChange: (e) => setTbText(e.target.value),
								rows: 3,
								placeholder: "Or paste textbook activity instructions, materials, and questions here...",
								className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleExtractTextbook,
									disabled: tbLoading,
									className: "min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-4 h-4" }), tbLoading ? "Extracting..." : "Extract & Build Interactive Guide"]
								}), tbImage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setTbImage(null),
									className: "text-xs text-slate-500 hover:text-rose-500 cursor-pointer",
									children: "Remove photo"
								})]
							}),
							tbError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-rose-600 dark:text-rose-400",
								children: tbError
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: tbSearch,
								onChange: (e) => setTbSearch(e.target.value),
								placeholder: "Search title, chapter, or topic...",
								className: "min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: tbLabFilter,
								onChange: (e) => setTbLabFilter(e.target.value),
								className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "all",
									children: "All Subjects / Labs"
								}), LAB_DOMAINS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: d.id,
									children: d.title
								}, d.id))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: tbTypeFilter,
								onChange: (e) => setTbTypeFilter(e.target.value),
								className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "All Activity Types"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Textbook Activity",
										children: "Textbook Activity"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Practical Experiment",
										children: "Practical Experiment"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Classroom Demonstration",
										children: "Classroom Demonstration"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Observation Activity",
										children: "Observation Activity"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Model / Diagram",
										children: "Model / Diagram"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Math Activity",
										children: "Math Activity"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Investigation / Project",
										children: "Investigation / Project"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Computing Lab",
										children: "Computing Lab"
									})
								]
							})
						]
					}),
					chapterSummary.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
							title: "Chapter-Wise Completeness Tracker",
							subtitle: "Activities are only marked Completed when you explicitly click Mark Completed inside the Workbench."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/75 dark:bg-slate-900/60",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full text-xs text-left",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
									className: "bg-slate-100/80 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-4 py-2.5 font-semibold",
											children: "Chapter"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-3 py-2.5 font-semibold",
											children: "Lab"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-3 py-2.5 font-semibold text-right",
											children: "Total"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-3 py-2.5 font-semibold text-right",
											children: "Completed"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-3 py-2.5 font-semibold text-right",
											children: "Remaining"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "px-3 py-2.5 font-semibold text-right",
											children: "Needs Revision"
										})
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
									className: "divide-y divide-slate-200/70 dark:divide-slate-800",
									children: chapterSummary.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-2.5 font-medium text-slate-900 dark:text-white",
											children: row.chapter
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-2.5 text-slate-600 dark:text-slate-300",
											children: getLabDomainMeta(row.lab).shortTitle
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-2.5 text-right tabular-nums",
											children: row.total
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-2.5 text-right tabular-nums text-emerald-600 dark:text-emerald-400 font-medium",
											children: row.done
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-2.5 text-right tabular-nums",
											children: row.total - row.done
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-2.5 text-right tabular-nums text-amber-600 dark:text-amber-400",
											children: row.rev
										})
									] }, `${row.lab}_${row.chapter}`))
								})]
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-3.5",
						children: filteredTextbookActivities.map((act) => {
							const done = store.completedActivityIds.includes(act.id);
							const rev = store.revisionActivityIds.includes(act.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								padded: "sm",
								className: "space-y-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-slate-500 dark:text-slate-400",
											children: [
												getLabDomainMeta(act.lab).shortTitle,
												" · ",
												act.chapter,
												" · ",
												SOURCE_LABELS[act.sourceType]
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `text-xs font-semibold shrink-0 ${done ? "text-emerald-600 dark:text-emerald-400" : rev ? "text-amber-600 dark:text-amber-400" : "text-slate-400"}`,
											children: done ? "Completed" : rev ? "Revision" : "Not done"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-semibold text-slate-900 dark:text-white",
										children: act.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300 line-clamp-2",
										children: act.purpose
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: act.textbookRef
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 pt-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => openActivity(act),
												className: "min-h-[34px] px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer",
												children: "Open in Workbench"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => toggleCompleted(act.id),
												className: "min-h-[34px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-400 cursor-pointer",
												children: done ? "Unmark Done" : "Mark Done"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => toggleRevision(act.id),
												className: "min-h-[34px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-amber-400 cursor-pointer",
												children: rev ? "Clear Revision" : "Needs Revision"
											})
										]
									})
								]
							}, act.id);
						})
					}),
					filteredTextbookActivities.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						title: "No matching activities found",
						description: "Try clearing your search or lab filter, or upload a textbook photo above.",
						icon: BookOpen
					})
				]
			}),
			activeTab === "exam" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg font-semibold text-slate-900 dark:text-white",
								children: "AI Practical Examination Simulator"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs sm:text-sm text-slate-600 dark:text-slate-300",
								children: "Timed practical exam combining randomized MCQs with AI-evaluated oral viva answers."
							})] }), examStarted && !examSubmitted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-1.5 text-sm font-bold tabular-nums text-indigo-600 dark:text-indigo-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4" }), formatTimer(examSecondsLeft)]
							})]
						}),
						!examStarted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row items-stretch sm:items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: examLab,
								onChange: (e) => setExamLab(e.target.value),
								className: "min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "mixed",
									children: "All Labs (Mixed Practical Exam)"
								}), LAB_DOMAINS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: d.id,
									children: d.title
								}, d.id))]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: startPracticalExam,
								className: "min-h-[42px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4" }), "Start 10-Min Practical Exam"]
							})]
						}),
						examStarted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-5",
							children: [
								examMcqs.map((q, idx) => {
									const picked = examAnswers[q.id];
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-slate-500 dark:text-slate-400",
												children: [
													"Question ",
													idx + 1,
													" of ",
													examMcqs.length,
													" · ",
													q.activityTitle
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-slate-900 dark:text-white",
												children: q.q
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
												children: q.options.map((opt, oi) => {
													const isSelected = picked === oi;
													const isRight = oi === q.answerIndex;
													return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: examSubmitted,
														onClick: () => setExamAnswers((prev) => ({
															...prev,
															[q.id]: oi
														})),
														className: `text-left px-3 py-2 rounded-lg border text-xs sm:text-sm cursor-pointer transition ${examSubmitted && isRight ? "border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200" : examSubmitted && isSelected && !isRight ? "border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-200" : isSelected ? "border-indigo-500 bg-indigo-500/12 text-indigo-900 dark:text-indigo-200 font-medium" : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
														children: opt
													}, oi);
												})
											}),
											examSubmitted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-slate-600 dark:text-slate-300 pt-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Explanation:" }),
													" ",
													q.explanation
												]
											})
										]
									}, q.id);
								}),
								examViva.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3 pt-2 border-t border-slate-200/70 dark:border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-semibold text-slate-900 dark:text-white",
										children: "Viva Voce Section (AI Examiner Rubric Evaluation)"
									}), examViva.map((v, idx) => {
										const ev = vivaEvals[idx];
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-slate-500 dark:text-slate-400",
													children: v.activityTitle
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-semibold text-slate-900 dark:text-white",
													children: v.question
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
													rows: 2,
													value: vivaText[idx] || "",
													onChange: (e) => setVivaText((prev) => ({
														...prev,
														[idx]: e.target.value
													})),
													placeholder: "Write your viva answer concisely in your own words...",
													className: "w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleEvaluateViva(idx),
													disabled: vivaLoadingIdx === idx || !(vivaText[idx] || "").trim(),
													className: "min-h-[34px] px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50",
													children: vivaLoadingIdx === idx ? "Evaluating..." : "AI Evaluate Viva Answer"
												}),
												ev && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "font-semibold text-slate-900 dark:text-white",
															children: [
																"Score: ",
																ev.score,
																"/10 · ",
																ev.verdict
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-slate-700 dark:text-slate-200",
															children: ev.feedback
														}),
														ev.mistakeNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-amber-700 dark:text-amber-300",
															children: ["Fix: ", ev.mistakeNote]
														}),
														ev.idealAnswer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-emerald-700 dark:text-emerald-300",
															children: ["Ideal: ", ev.idealAnswer]
														})
													]
												})
											]
										}, idx);
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap items-center gap-3",
									children: !examSubmitted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: finishExam,
										className: "min-h-[42px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer",
										children: "Submit Practical Exam"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-sm font-bold text-emerald-700 dark:text-emerald-300 tabular-nums",
										children: [
											"MCQ Score: ",
											examMcqs.filter((m) => examAnswers[m.id] === m.answerIndex).length,
											"/",
											examMcqs.length
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setExamStarted(false),
										className: "min-h-[38px] px-4 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer",
										children: "New Exam"
									})] })
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
						title: "Practical Exam History",
						subtitle: "Stored locally on this device for your account."
					}), store.examHistory.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						title: "No practical exam attempts yet",
						description: "Start a timed practical exam above to track your score and readiness.",
						icon: ClipboardCheck
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-3",
						children: store.examHistory.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							padded: "sm",
							className: "space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs text-slate-500 dark:text-slate-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: h.lab === "mixed" ? "Mixed Labs" : getLabDomainMeta(h.lab).title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: new Date(h.dateIso).toLocaleDateString() })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-base font-bold text-slate-900 dark:text-white tabular-nums",
									children: [
										h.score,
										"/",
										h.total,
										" (",
										Math.round(h.score / Math.max(1, h.total) * 100),
										"%)"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 dark:text-slate-300",
									children: h.feedbackSummary
								})
							]
						}, h.id))
					})]
				})]
			}),
			activeTab === "builder" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LabBuilderPanel, { uid: profile.uid }),
			activeTab === "notebook" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: nbLabFilter,
						onChange: (e) => setNbLabFilter(e.target.value),
						className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: "all",
							children: [
								"All Subjects (",
								store.notebookEntries.length,
								")"
							]
						}), LAB_DOMAINS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: d.id,
							children: d.title
						}, d.id))]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: createBlankNotebookEntry,
						className: "min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), " New Notebook Record"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-5 items-start",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lg:col-span-5 space-y-2.5",
						children: filteredNotebookEntries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
							title: "Notebook is empty",
							description: "Save an observation from the Workbench or click New Notebook Record to begin.",
							icon: NotebookPen
						}) : filteredNotebookEntries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							padded: "sm",
							interactive: true,
							onClick: () => {
								setEditingEntryId(entry.id);
								setNbDraft({
									...entry,
									observationRows: entry.observationRows.map((r) => [...r])
								});
							},
							className: editingEntryId === entry.id ? "ring-2 ring-indigo-500/60 space-y-1" : "space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs text-slate-500 dark:text-slate-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: getLabDomainMeta(entry.lab).shortTitle }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: new Date(entry.dateIso).toLocaleDateString() })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-semibold text-slate-900 dark:text-white",
									children: entry.activityTitle
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400 truncate",
									children: [
										entry.chapter,
										" · ",
										entry.completed ? "Completed" : entry.needsRevision ? "Needs Revision" : "In Progress"
									]
								})
							]
						}, entry.id))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lg:col-span-7",
						children: !nbDraft ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SurfaceCard, {
							className: "text-center py-12 text-sm text-slate-500 dark:text-slate-400",
							children: "Select a notebook record on the left or create a new one to edit notes, sketch diagrams, upload handwritten photos, or export a PDF report."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display text-base font-semibold text-slate-900 dark:text-white",
										children: nbDraft.activityTitle
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400",
										children: [
											nbDraft.subject,
											" · ",
											nbDraft.chapter
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => exportNotebookPdf(nbDraft, profile),
											className: "min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), " Export PDF"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => deleteNotebookEntry(nbDraft.id),
											className: "min-h-[36px] px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-300 text-xs font-semibold cursor-pointer",
											children: "Delete"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-4 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "inline-flex items-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: nbDraft.completed,
											onChange: (e) => setNbDraft({
												...nbDraft,
												completed: e.target.checked
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Completed" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "inline-flex items-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: nbDraft.needsRevision,
											onChange: (e) => setNbDraft({
												...nbDraft,
												needsRevision: e.target.checked
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Needs Revision" })]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-xs font-semibold text-slate-700 dark:text-slate-200 block",
										children: "Observation Notes"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										rows: 3,
										value: nbDraft.studentNotes,
										onChange: (e) => setNbDraft({
											...nbDraft,
											studentNotes: e.target.value
										}),
										className: "w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-xs font-semibold text-slate-700 dark:text-slate-200 block",
											children: "Result"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											rows: 2,
											value: nbDraft.studentResult,
											onChange: (e) => setNbDraft({
												...nbDraft,
												studentResult: e.target.value
											}),
											className: "w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-xs font-semibold text-slate-700 dark:text-slate-200 block",
											children: "Conclusion"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											rows: 2,
											value: nbDraft.studentConclusion,
											onChange: (e) => setNbDraft({
												...nbDraft,
												studentConclusion: e.target.value
											}),
											className: "w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-semibold text-slate-700 dark:text-slate-200",
												children: "Digital Lab Sketch Pad"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: clearSketch,
													className: "text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eraser, { className: "w-3.5 h-3.5" }), " Clear"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: saveSketchToDraft,
													className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 cursor-pointer hover:underline",
													children: "Attach Sketch"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
											ref: canvasRef,
											width: 600,
											height: 220,
											onPointerDown: handleCanvasDown,
											onPointerMove: handleCanvasMove,
											onPointerUp: handleCanvasUp,
											onPointerLeave: handleCanvasUp,
											className: "w-full h-40 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-950 touch-none cursor-crosshair"
										}),
										nbDraft.diagramDataUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: nbDraft.diagramDataUrl,
											alt: "Attached lab sketch",
											className: "max-h-28 rounded-lg border border-slate-200 dark:border-slate-700"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer hover:border-indigo-400",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "w-4 h-4 text-indigo-500" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Upload Handwritten Lab Page Photo (optional)" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "file",
												accept: "image/jpeg,image/png,image/webp",
												className: "hidden",
												onChange: async (e) => {
													const file = e.target.files?.[0];
													if (!file) return;
													try {
														const img = await readImageAsDataUrl(file, 15e5);
														setNbDraft({
															...nbDraft,
															photoDataUrl: img.dataUrl
														});
													} catch (err) {
														showToast(err instanceof Error ? err.message : "Could not attach photo.");
													}
												}
											})
										]
									}), nbDraft.photoDataUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: nbDraft.photoDataUrl,
										alt: "Uploaded handwritten notebook page",
										className: "max-h-40 rounded-lg border border-slate-200 dark:border-slate-700"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: saveNotebookDraft,
									className: "min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold cursor-pointer",
									children: "Save Changes"
								})
							]
						})
					})]
				})]
			})
		]
	});
};
export { LabverseView };
