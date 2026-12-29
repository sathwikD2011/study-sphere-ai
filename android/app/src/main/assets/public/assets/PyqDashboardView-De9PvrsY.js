import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Ar as Archive, En as FileCheck2, Mr as require_react, O as TrendingUp, gr as BookOpen, kn as ExternalLink, l as require_jsx_runtime, pn as Funnel, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { Dt as getSubjectsForBoardAndClass, Mt as getBoardOfficialInfo, ht as postAiJson } from "./index-5vbXhW2x.js";
import { t as BoardSelect } from "./BoardSelect-DwFJzXrz.js";
// src/data/pyqDatabase.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var PYQ_PAPER_RECORDS = [
	{
		id: "ap-ssc-10-math-2025",
		board: "AP SSC",
		classLevel: "10",
		subject: "Mathematics",
		year: "2025",
		paperCategory: "Previous Year Paper",
		paperTitle: "BSEAP AP SSC Public Exam March 2025 — Mathematics (100 Marks)",
		sourceUrl: "https://bse.ap.gov.in/",
		verifiedMarks: 100,
		verifiedNote: "Official BSEAP Public Examination Question Paper Archive"
	},
	{
		id: "ap-ssc-10-math-2024",
		board: "AP SSC",
		classLevel: "10",
		subject: "Mathematics",
		year: "2024",
		paperCategory: "Previous Year Paper",
		paperTitle: "BSEAP AP SSC Public Exam March 2024 — Mathematics (100 Marks)",
		sourceUrl: "https://bse.ap.gov.in/",
		verifiedMarks: 100
	},
	{
		id: "ap-ssc-10-math-2023",
		board: "AP SSC",
		classLevel: "10",
		subject: "Mathematics",
		year: "2023",
		paperCategory: "Previous Year Paper",
		paperTitle: "BSEAP AP SSC Public Exam April 2023 — Mathematics (100 Marks)",
		sourceUrl: "https://bse.ap.gov.in/",
		verifiedMarks: 100
	},
	{
		id: "ap-ssc-10-math-2022",
		board: "AP SSC",
		classLevel: "10",
		subject: "Mathematics",
		year: "2022",
		paperCategory: "Previous Year Paper",
		paperTitle: "BSEAP AP SSC Public Exam April 2022 — Mathematics (100 Marks)",
		sourceUrl: "https://bse.ap.gov.in/",
		verifiedMarks: 100
	},
	{
		id: "ap-ssc-10-math-model-2026",
		board: "AP SSC",
		classLevel: "10",
		subject: "Mathematics",
		year: "2026–27",
		paperCategory: "Official Sample / Model Paper",
		paperTitle: "SCERT AP Blueprint & Official Model Paper — Class 10 Mathematics",
		sourceUrl: "https://cse.ap.gov.in/",
		verifiedMarks: 100,
		verifiedNote: "Official 100-mark 4-section blueprint (12×1M, 8×2M, 8×4M, 5×8M)"
	},
	{
		id: "ap-ssc-10-ps-2025",
		board: "AP SSC",
		classLevel: "10",
		subject: "Physical Science",
		year: "2025",
		paperCategory: "Previous Year Paper",
		paperTitle: "BSEAP AP SSC March 2025 — Physical Science (50 Marks)",
		sourceUrl: "https://bse.ap.gov.in/",
		verifiedMarks: 50
	},
	{
		id: "ap-ssc-10-ps-2024",
		board: "AP SSC",
		classLevel: "10",
		subject: "Physical Science",
		year: "2024",
		paperCategory: "Previous Year Paper",
		paperTitle: "BSEAP AP SSC March 2024 — Physical Science (50 Marks)",
		sourceUrl: "https://bse.ap.gov.in/",
		verifiedMarks: 50
	},
	{
		id: "ap-ssc-10-ps-model-2026",
		board: "AP SSC",
		classLevel: "10",
		subject: "Physical Science",
		year: "2026–27",
		paperCategory: "Official Sample / Model Paper",
		paperTitle: "SCERT AP Blueprint & Model Paper — Physical Science (50 Marks)",
		sourceUrl: "https://cse.ap.gov.in/",
		verifiedMarks: 50
	},
	{
		id: "ap-ssc-10-bs-2025",
		board: "AP SSC",
		classLevel: "10",
		subject: "Biological Science",
		year: "2025",
		paperCategory: "Previous Year Paper",
		paperTitle: "BSEAP AP SSC March 2025 — Biological Science (50 Marks)",
		sourceUrl: "https://bse.ap.gov.in/",
		verifiedMarks: 50
	},
	{
		id: "ap-ssc-10-bs-2024",
		board: "AP SSC",
		classLevel: "10",
		subject: "Biological Science",
		year: "2024",
		paperCategory: "Previous Year Paper",
		paperTitle: "BSEAP AP SSC March 2024 — Biological Science (50 Marks)",
		sourceUrl: "https://bse.ap.gov.in/",
		verifiedMarks: 50
	},
	{
		id: "ap-ssc-10-eng-2025",
		board: "AP SSC",
		classLevel: "10",
		subject: "English",
		year: "2025",
		paperCategory: "Previous Year Paper",
		paperTitle: "BSEAP AP SSC March 2025 — English (First Flight Pattern, 100 Marks)",
		sourceUrl: "https://bse.ap.gov.in/",
		verifiedMarks: 100
	},
	{
		id: "ap-ssc-10-eng-model-2026",
		board: "AP SSC",
		classLevel: "10",
		subject: "English",
		year: "2026–27",
		paperCategory: "Official Sample / Model Paper",
		paperTitle: "AP SCERT Model Question Paper — English Sections A, B & C (100 Marks)",
		sourceUrl: "https://cse.ap.gov.in/",
		verifiedMarks: 100
	},
	{
		id: "ap-ssc-10-soc-2025",
		board: "AP SSC",
		classLevel: "10",
		subject: "Social Studies",
		year: "2025",
		paperCategory: "Previous Year Paper",
		paperTitle: "BSEAP AP SSC March 2025 — Social Studies (100 Marks)",
		sourceUrl: "https://bse.ap.gov.in/",
		verifiedMarks: 100
	},
	{
		id: "ap-ssc-10-tel-2025",
		board: "AP SSC",
		classLevel: "10",
		subject: "Telugu",
		year: "2025",
		paperCategory: "Previous Year Paper",
		paperTitle: "BSEAP AP SSC March 2025 — Telugu First Language (100 Marks)",
		sourceUrl: "https://bse.ap.gov.in/",
		verifiedMarks: 100
	},
	{
		id: "ap-ssc-10-hin-2025",
		board: "AP SSC",
		classLevel: "10",
		subject: "Hindi",
		year: "2025",
		paperCategory: "Previous Year Paper",
		paperTitle: "BSEAP AP SSC March 2025 — Hindi Second Language (100 Marks)",
		sourceUrl: "https://bse.ap.gov.in/",
		verifiedMarks: 100
	},
	{
		id: "cbse-10-math-2025",
		board: "CBSE",
		classLevel: "10",
		subject: "Mathematics",
		year: "2025",
		paperCategory: "Previous Year Paper",
		paperTitle: "CBSE Class 10 Board Exam 2025 — Mathematics Standard (041)",
		sourceUrl: "https://www.cbse.gov.in/",
		verifiedMarks: 80
	},
	{
		id: "cbse-10-math-2024",
		board: "CBSE",
		classLevel: "10",
		subject: "Mathematics",
		year: "2024",
		paperCategory: "Previous Year Paper",
		paperTitle: "CBSE Class 10 Board Exam 2024 — Mathematics Standard (041)",
		sourceUrl: "https://www.cbse.gov.in/",
		verifiedMarks: 80
	},
	{
		id: "cbse-10-math-sqp-2026",
		board: "CBSE",
		classLevel: "10",
		subject: "Mathematics",
		year: "2026–27",
		paperCategory: "Official Sample / Model Paper",
		paperTitle: "CBSE Academic Sample Question Paper (SQP) & Marking Scheme — Maths (041)",
		sourceUrl: "https://cbseacademic.nic.in/",
		verifiedMarks: 80
	},
	{
		id: "cbse-10-sci-2025",
		board: "CBSE",
		classLevel: "10",
		subject: "Science",
		year: "2025",
		paperCategory: "Previous Year Paper",
		paperTitle: "CBSE Class 10 Board Exam 2025 — Science (086)",
		sourceUrl: "https://www.cbse.gov.in/",
		verifiedMarks: 80
	},
	{
		id: "cbse-10-sci-sqp-2026",
		board: "CBSE",
		classLevel: "10",
		subject: "Science",
		year: "2026–27",
		paperCategory: "Official Sample / Model Paper",
		paperTitle: "CBSE Academic SQP — Science (086) Competency Pattern",
		sourceUrl: "https://cbseacademic.nic.in/",
		verifiedMarks: 80
	},
	{
		id: "cbse-10-eng-sqp-2026",
		board: "CBSE",
		classLevel: "10",
		subject: "English",
		year: "2026–27",
		paperCategory: "Official Sample / Model Paper",
		paperTitle: "CBSE Academic SQP — English Language & Literature (184)",
		sourceUrl: "https://cbseacademic.nic.in/",
		verifiedMarks: 80
	},
	{
		id: "ts-ssc-10-math-2025",
		board: "TS SSC",
		classLevel: "10",
		subject: "Mathematics",
		year: "2025",
		paperCategory: "Previous Year Paper",
		paperTitle: "BSE Telangana SSC March 2025 — Mathematics (80 Marks Part A + Part B)",
		sourceUrl: "https://bse.telangana.gov.in/",
		verifiedMarks: 80
	},
	{
		id: "ts-ssc-10-ps-model-2026",
		board: "TS SSC",
		classLevel: "10",
		subject: "Physical Science",
		year: "2026–27",
		paperCategory: "Official Sample / Model Paper",
		paperTitle: "SCERT Telangana Model Paper — Physical Science (40 Marks)",
		sourceUrl: "https://scert.telangana.gov.in/",
		verifiedMarks: 40
	}
];
var PYQ_QUESTION_RECORDS = [
	{
		id: "ap-math-pyq-1",
		board: "AP SSC",
		classLevel: "10",
		subject: "Mathematics",
		chapterName: "Real Numbers",
		questionSummary: "Prove by contradiction that √2, √3, √5, or 3 + 2√5 is irrational.",
		verifiedMarks: 8,
		yearsAsked: [
			"2019",
			"2022",
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 5,
		questionType: "Long Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Irrationality proof by Fundamental Theorem of Arithmetic"
	},
	{
		id: "ap-math-pyq-2",
		board: "AP SSC",
		classLevel: "10",
		subject: "Mathematics",
		chapterName: "Pair of Linear Equations in Two Variables",
		questionSummary: "Solve a pair of linear equations in two variables graphically and verify consistency/point of intersection.",
		verifiedMarks: 8,
		yearsAsked: [
			"2018",
			"2022",
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 5,
		questionType: "Long Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Graphical intersection of two lines & consistent solutions"
	},
	{
		id: "ap-math-pyq-3",
		board: "AP SSC",
		classLevel: "10",
		subject: "Mathematics",
		chapterName: "Statistics",
		questionSummary: "Find the Mean (step-deviation/assumed mean) or Median of a grouped frequency distribution with missing frequency or draw an Ogive curve.",
		verifiedMarks: 8,
		yearsAsked: [
			"2019",
			"2022",
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 5,
		questionType: "Numerical",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Grouped data central tendency & cumulative frequency curve"
	},
	{
		id: "ap-math-pyq-4",
		board: "AP SSC",
		classLevel: "10",
		subject: "Mathematics",
		chapterName: "Polynomials",
		questionSummary: "Find the zeroes of a quadratic polynomial p(x) = x² − 5x + 6 (or 6x² − 3 − 7x), verify the relationship between zeroes (α, β) and coefficients (−b/a, c/a), and sketch its parabola.",
		verifiedMarks: 4,
		yearsAsked: [
			"2022",
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 4,
		questionType: "Short Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Zeroes–coefficient sum & product relations"
	},
	{
		id: "ap-math-pyq-5",
		board: "AP SSC",
		classLevel: "10",
		subject: "Mathematics",
		chapterName: "Triangles",
		questionSummary: "State and prove Basic Proportionality Theorem (Thales Theorem) or Pythagoras Theorem and solve similarity ratio applications.",
		verifiedMarks: 8,
		yearsAsked: [
			"2019",
			"2023",
			"2024"
		],
		verifiedAppearances: 3,
		questionType: "Long Answer",
		importanceCategory: "Frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Thales Theorem (BPT) & similarity ratio proof"
	},
	{
		id: "ap-math-pyq-6",
		board: "AP SSC",
		classLevel: "10",
		subject: "Mathematics",
		chapterName: "Coordinate Geometry",
		questionSummary: "Find coordinates of points of trisection joining two points, or check collinearity using Area of Triangle formula.",
		verifiedMarks: 4,
		yearsAsked: [
			"2022",
			"2024",
			"2025"
		],
		verifiedAppearances: 3,
		questionType: "Numerical",
		importanceCategory: "Frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Section formula (1:2 & 2:1) & triangle area = 0"
	},
	{
		id: "ap-math-pyq-7",
		board: "AP SSC",
		classLevel: "10",
		subject: "Mathematics",
		chapterName: "Trigonometry",
		questionSummary: "Prove trigonometric identities involving cosec θ − cot θ or √[(1 + sin A)/(1 − sin A)] = sec A + tan A.",
		verifiedMarks: 4,
		yearsAsked: ["2023", "2024"],
		verifiedAppearances: 2,
		questionType: "Short Answer",
		importanceCategory: "Occasionally asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Pythagorean identities sin²θ + cos²θ = 1"
	},
	{
		id: "ap-math-pyq-8",
		board: "AP SSC",
		classLevel: "10",
		subject: "Mathematics",
		chapterName: "Probability",
		questionSummary: "One card is drawn from a well-shuffled deck of 52 cards (or pair of dice thrown). Calculate P(king/red face card/sum 8).",
		verifiedMarks: 2,
		yearsAsked: ["2023", "2025"],
		verifiedAppearances: 2,
		questionType: "MCQ",
		importanceCategory: "Frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Classical probability sample space counting"
	},
	{
		id: "ap-math-pyq-hist-constructions",
		board: "AP SSC",
		classLevel: "10",
		subject: "Mathematics",
		chapterName: "Tangents and Secants to a Circle (Deleted Constructions Exercise)",
		questionSummary: "Draw a circle of radius 4 cm and construct a pair of tangents from a point 8 cm away from the centre.",
		verifiedMarks: 8,
		yearsAsked: ["2018", "2019"],
		verifiedAppearances: 2,
		questionType: "Diagram",
		importanceCategory: "Occasionally asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		isDeletedTopicHistoricalOnly: true,
		keyConcept: "Geometric compass construction (archived for historical reference)"
	},
	{
		id: "ap-ps-pyq-1",
		board: "AP SSC",
		classLevel: "10",
		subject: "Physical Science",
		chapterName: "Refraction of Light at Curved Surfaces",
		questionSummary: "Draw ray diagrams for image formation by a convex lens when object is placed at 2F₂, between F₂ and 2F₂, and between F₂ and optic centre; state characteristics.",
		verifiedMarks: 8,
		yearsAsked: [
			"2019",
			"2022",
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 5,
		questionType: "Diagram",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Convex lens ray diagrams & image nature table"
	},
	{
		id: "ap-ps-pyq-2",
		board: "AP SSC",
		classLevel: "10",
		subject: "Physical Science",
		chapterName: "Human Eye and Colourful World",
		questionSummary: "Explain Myopia and Hypermetropia with neat labelled ray diagrams showing the defect and its correction using concave/convex lenses.",
		verifiedMarks: 8,
		yearsAsked: [
			"2022",
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 4,
		questionType: "Diagram",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Vision defects & corrective lens ray diagrams"
	},
	{
		id: "ap-ps-pyq-3",
		board: "AP SSC",
		classLevel: "10",
		subject: "Physical Science",
		chapterName: "Electric Current",
		questionSummary: "Describe the lab activity to verify Ohm’s Law (V/I = constant), draw V-I graph, and calculate equivalent resistance in series/parallel circuits.",
		verifiedMarks: 8,
		yearsAsked: [
			"2019",
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 4,
		questionType: "Long Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Ohm’s Law verification activity & V-I linearity"
	},
	{
		id: "ap-ps-pyq-4",
		board: "AP SSC",
		classLevel: "10",
		subject: "Physical Science",
		chapterName: "Metals and Non-metals",
		questionSummary: "Differentiate roasting and calcination with balanced equations, draw electron-dot structure for NaCl/MgO ionic formation, and explain electrolytic refining of copper.",
		verifiedMarks: 4,
		yearsAsked: [
			"2022",
			"2024",
			"2025"
		],
		verifiedAppearances: 3,
		questionType: "Long Answer",
		importanceCategory: "Frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Reactivity series extraction, ionic bonding & refining"
	},
	{
		id: "ap-ps-pyq-5",
		board: "AP SSC",
		classLevel: "10",
		subject: "Physical Science",
		chapterName: "Acids, Bases and Salts",
		questionSummary: "List daily-life importance of pH (tooth decay, soil, digestion) and state uses of Plaster of Paris / Bleaching Powder / Baking Soda.",
		verifiedMarks: 4,
		yearsAsked: [
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 3,
		questionType: "Short Answer",
		importanceCategory: "Frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "pH scale sensitivity & industrial salt chemistry"
	},
	{
		id: "ap-ps-pyq-6",
		board: "AP SSC",
		classLevel: "10",
		subject: "Physical Science",
		chapterName: "Carbon and its Compounds",
		questionSummary: "Explain versatile nature of carbon (catenation & tetravalency), draw soap micelle cleansing action, and write chemical equations for esterification & saponification.",
		verifiedMarks: 4,
		yearsAsked: [
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 3,
		questionType: "Long Answer",
		importanceCategory: "Frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Homologous series, functional groups & micelle cleansing"
	},
	{
		id: "ap-bs-pyq-1",
		board: "AP SSC",
		classLevel: "10",
		subject: "Biological Science",
		chapterName: "Excretion — The Wastage Disposing System",
		questionSummary: "Draw a neat labelled diagram of Human Nephron and explain the four stages of urine formation (glomerular filtration, tubular reabsorption, secretion, concentration).",
		verifiedMarks: 8,
		yearsAsked: [
			"2022",
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 4,
		questionType: "Diagram",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Nephron ultrastructure & urine formation physiology"
	},
	{
		id: "ap-bs-pyq-2",
		board: "AP SSC",
		classLevel: "10",
		subject: "Biological Science",
		chapterName: "Transportation — The Circulatory System",
		questionSummary: "Describe the internal structure of the Human Heart and explain double circulation & cardiac cycle.",
		verifiedMarks: 8,
		yearsAsked: [
			"2019",
			"2023",
			"2024"
		],
		verifiedAppearances: 3,
		questionType: "Long Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Four-chambered heart valves & pulmonary/systemic circulation"
	},
	{
		id: "ap-bs-pyq-3",
		board: "AP SSC",
		classLevel: "10",
		subject: "Biological Science",
		chapterName: "Nutrition — Food Supplying System",
		questionSummary: "Explain the Mohl’s half-leaf experiment proving CO₂ is essential for photosynthesis, or light vs dark reactions in chloroplast.",
		verifiedMarks: 8,
		yearsAsked: [
			"2022",
			"2024",
			"2025"
		],
		verifiedAppearances: 3,
		questionType: "Long Answer",
		importanceCategory: "Frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Photosynthesis lab verification & chloroplast reactions"
	},
	{
		id: "ap-bs-pyq-4",
		board: "AP SSC",
		classLevel: "10",
		subject: "Biological Science",
		chapterName: "Coordination — The Linking System",
		questionSummary: "Draw a labelled diagram of a Neuron / Synapse and explain the pathway of a Reflex Arc.",
		verifiedMarks: 4,
		yearsAsked: ["2023", "2025"],
		verifiedAppearances: 2,
		questionType: "Diagram",
		importanceCategory: "Important concepts with limited appearances",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Reflex arc sensory-interneuron-motor pathway"
	},
	{
		id: "ap-eng-pyq-1",
		board: "AP SSC",
		classLevel: "10",
		subject: "English",
		chapterName: "Prose Ch. 1–2: A Letter to God & Nelson Mandela: Long Walk to Freedom",
		questionSummary: "Write a character sketch of Lencho highlighting situational irony, or explain Mandela’s \"twin obligations\" and true meaning of courage.",
		verifiedMarks: 10,
		yearsAsked: ["2024", "2025"],
		verifiedAppearances: 2,
		questionType: "Long Answer",
		importanceCategory: "Important concepts with limited appearances",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "NCERT First Flight prose themes & character discourse"
	},
	{
		id: "ap-eng-pyq-2",
		board: "AP SSC",
		classLevel: "10",
		subject: "English",
		chapterName: "Reported Speech, Active–Passive Voice, Clauses & Editing",
		questionSummary: "Edit a 5-error passage, rewrite direct speech into indirect speech, and combine sentences using relative clauses (who/which/that).",
		verifiedMarks: 4,
		yearsAsked: [
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 3,
		questionType: "Short Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Section B Grammar transformation accuracy"
	},
	{
		id: "ap-eng-pyq-3",
		board: "AP SSC",
		classLevel: "10",
		subject: "English",
		chapterName: "Creative Expression: Letters, Conversation, Diary, Speech, Description & Analytical Writing",
		questionSummary: "Draft a formal letter to the Municipal Commissioner / Editor or write a character diary entry / speech based on textbook themes.",
		verifiedMarks: 10,
		yearsAsked: [
			"2022",
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 4,
		questionType: "Long Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "AP SSC Section C Discourse format & tone"
	},
	{
		id: "ap-soc-pyq-1",
		board: "AP SSC",
		classLevel: "10",
		subject: "Social Studies",
		chapterName: "Nationalism in India & Resources and Development (NCERT)",
		questionSummary: "Analyse the Non-Cooperation and Civil Disobedience Movements (Salt March), and compare Alluvial vs Black soils along with India map pointing of dams and movement centres.",
		verifiedMarks: 8,
		yearsAsked: [
			"2022",
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 4,
		questionType: "Long Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Gandhian mass movements, soil conservation & India map"
	},
	{
		id: "ap-soc-pyq-2",
		board: "AP SSC",
		classLevel: "10",
		subject: "Social Studies",
		chapterName: "Power-sharing & Federalism (Democratic Politics – II NCERT)",
		questionSummary: "Contrast Belgium’s accommodation model with Sri Lanka’s majoritarianism, and explain the Union, State & Concurrent Lists plus 1992 Decentralisation amendments.",
		verifiedMarks: 8,
		yearsAsked: [
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 3,
		questionType: "Long Answer",
		importanceCategory: "Frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "Federal power division & local self-government"
	},
	{
		id: "ap-reas-pyq-1",
		board: "AP SSC",
		classLevel: "10",
		subject: "Reasoning",
		chapterName: "Number/Letter Series, Coding-Decoding & Syllogisms",
		questionSummary: "Find the missing term in mixed alternating number-letter progressions, decode shifted words, and evaluate Venn-diagram conclusions from two given premise statements.",
		verifiedMarks: 4,
		yearsAsked: ["2024", "2025"],
		verifiedAppearances: 2,
		questionType: "Short Answer",
		importanceCategory: "Frequently asked",
		sourcePaperUrl: "https://ncert.nic.in/",
		keyConcept: "Difference-of-differences series, alphabet shifts & syllogistic logic"
	},
	{
		id: "ap-tel-pyq-1",
		board: "AP SSC",
		classLevel: "10",
		subject: "Telugu",
		chapterName: "3. శతక మాధుర్యం & 4. ఉపన్యాస కళ",
		questionSummary: "శతక పద్యానికి ప్రతిపదార్థం మరియు తాత్పర్యం రాయండి; ఉపన్యాస కళలో వక్తకు ఉండాల్సిన లక్షణాలను వివరించండి.",
		verifiedMarks: 8,
		yearsAsked: [
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 3,
		questionType: "Long Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "శతక పద్య ప్రతిపదార్థ తాత్పర్యాలు & వ్యాస అవగాహన"
	},
	{
		id: "ap-hin-pyq-1",
		board: "AP SSC",
		classLevel: "10",
		subject: "Hindi",
		chapterName: "1. बरसते बादल (कविता) & 2. ईदगाह (कहानी)",
		questionSummary: "हामिद के चरित्र की प्रमुख विशेषताएँ लिखिए तथा \"बरसते बादल\" कविता का सारांश अपने शब्दों में लिखिए।",
		verifiedMarks: 10,
		yearsAsked: [
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 3,
		questionType: "Long Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.ap.gov.in/",
		keyConcept: "ईदगाह चरित्र-चित्रण व पद्य भावार्थ"
	},
	{
		id: "cbse-math-pyq-1",
		board: "CBSE",
		classLevel: "10",
		subject: "Mathematics",
		chapterName: "Real Numbers",
		questionSummary: "Prove that √5 (or 5 − √3) is an irrational number given that √p is irrational; find HCF and LCM using Fundamental Theorem of Arithmetic.",
		verifiedMarks: 3,
		yearsAsked: [
			"2020",
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 4,
		questionType: "Short Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://www.cbse.gov.in/",
		keyConcept: "Irrationality proof & HCF × LCM = a × b"
	},
	{
		id: "cbse-math-pyq-2",
		board: "CBSE",
		classLevel: "10",
		subject: "Mathematics",
		chapterName: "Triangles",
		questionSummary: "State and prove Basic Proportionality Theorem (Thales Theorem) and apply it to find unknown segment lengths in a trapezium/triangle.",
		verifiedMarks: 5,
		yearsAsked: [
			"2020",
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 4,
		questionType: "Long Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://www.cbse.gov.in/",
		keyConcept: "BPT proof & similarity derivation"
	},
	{
		id: "cbse-math-pyq-3",
		board: "CBSE",
		classLevel: "10",
		subject: "Mathematics",
		chapterName: "Quadratic Equations",
		questionSummary: "Find the value(s) of k for which the quadratic equation kx(x − 2) + 6 = 0 has two equal real roots using discriminant D = b² − 4ac = 0.",
		verifiedMarks: 3,
		yearsAsked: [
			"2022",
			"2024",
			"2025"
		],
		verifiedAppearances: 3,
		questionType: "Numerical",
		importanceCategory: "Frequently asked",
		sourcePaperUrl: "https://www.cbse.gov.in/",
		keyConcept: "Discriminant nature of roots D = 0"
	},
	{
		id: "cbse-math-pyq-deleted",
		board: "CBSE",
		classLevel: "10",
		subject: "Mathematics",
		chapterName: "Surface Areas and Volumes (Frustum — Rationalised Out)",
		questionSummary: "Calculate the volume and curved surface area of a frustum of a cone of radii r₁, r₂ and height h.",
		verifiedMarks: 5,
		yearsAsked: ["2019", "2020"],
		verifiedAppearances: 2,
		questionType: "Numerical",
		importanceCategory: "Occasionally asked",
		sourcePaperUrl: "https://www.cbse.gov.in/",
		isDeletedTopicHistoricalOnly: true,
		keyConcept: "Frustum deleted in rationalised CBSE 2026–27 syllabus (historical PYQ only)"
	},
	{
		id: "cbse-sci-pyq-1",
		board: "CBSE",
		classLevel: "10",
		subject: "Science",
		chapterName: "Light — Reflection and Refraction",
		questionSummary: "Use mirror/lens formula (1/f = 1/v + 1/u or 1/f = 1/v − 1/u) with proper sign convention to determine image position, magnification, and nature.",
		verifiedMarks: 5,
		yearsAsked: [
			"2020",
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 4,
		questionType: "Numerical",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://www.cbse.gov.in/",
		keyConcept: "Cartesian sign convention & lens/mirror numericals"
	},
	{
		id: "cbse-sci-pyq-2",
		board: "CBSE",
		classLevel: "10",
		subject: "Science",
		chapterName: "Carbon and its Compounds",
		questionSummary: "Write balanced equations for Esterification and Saponification, draw electron-dot structure of ethanoic acid/ethene, and explain micelle cleansing action.",
		verifiedMarks: 5,
		yearsAsked: [
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 3,
		questionType: "Long Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://www.cbse.gov.in/",
		keyConcept: "Esterification, saponification & soap micelles"
	},
	{
		id: "ts-math-pyq-1",
		board: "TS SSC",
		classLevel: "10",
		subject: "Mathematics",
		chapterName: "Sets",
		questionSummary: "If A = {x : x is a prime < 10} and B = {x : x is a factor of 12}, represent A ∪ B and A ∩ B via Venn diagrams.",
		verifiedMarks: 4,
		yearsAsked: [
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 3,
		questionType: "Short Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.telangana.gov.in/",
		keyConcept: "Venn diagrams & set-builder conversions"
	},
	{
		id: "ts-soc-pyq-1",
		board: "TS SSC",
		classLevel: "10",
		subject: "Social Studies",
		chapterName: "Independent India, Social Movements, Citizens & The Movement for the Formation of Telangana State",
		questionSummary: "Analyse the role of Gentlemen’s Agreement, 1969 agitation, and Sakala Janula Samme in the formation of Telangana State.",
		verifiedMarks: 6,
		yearsAsked: [
			"2022",
			"2023",
			"2024",
			"2025"
		],
		verifiedAppearances: 4,
		questionType: "Long Answer",
		importanceCategory: "Very frequently asked",
		sourcePaperUrl: "https://bse.telangana.gov.in/",
		keyConcept: "Telangana statehood constitutional milestones"
	},
	{
		id: "cbse-reas-pyq-1",
		board: "CBSE",
		classLevel: "10",
		subject: "Reasoning",
		chapterName: "Analytical Puzzles, Direction Sense & Non-Verbal Spatial Reasoning",
		questionSummary: "Solve a 6-person circular seating arrangement, compute shortest displacement via Pythagoras in direction sense, and identify mirror/cube opposite faces.",
		verifiedMarks: 4,
		yearsAsked: ["2024", "2025"],
		verifiedAppearances: 2,
		questionType: "Short Answer",
		importanceCategory: "Frequently asked",
		sourcePaperUrl: "https://cbseacademic.nic.in/",
		keyConcept: "Directional vector displacement & spatial cube folding"
	}
];
function getPyqPapersForScope(board, classLevel, subject) {
	return PYQ_PAPER_RECORDS.filter((p) => p.board === board && p.classLevel === classLevel && (!subject || p.subject.toLowerCase() === subject.toLowerCase()));
}
function getPyqQuestionsForScope(board, classLevel, subject, includeDeletedHistorical = false) {
	return PYQ_QUESTION_RECORDS.filter((q) => q.board === board && q.classLevel === classLevel && (!subject || q.subject.toLowerCase() === subject.toLowerCase()) && (includeDeletedHistorical || !q.isDeletedTopicHistoricalOnly));
}
// src/components/views/PyqDashboardView.tsx
var import_jsx_runtime = require_jsx_runtime();
var IMPORTANCE_ORDER = [
	"Very frequently asked",
	"Frequently asked",
	"Occasionally asked",
	"Important concepts with limited appearances"
];
var QUESTION_TYPES = [
	"All",
	"MCQ",
	"Short Answer",
	"Long Answer",
	"Definition",
	"Diagram",
	"Numerical"
];
var PyqDashboardView = ({ profile, syllabi, onPracticeInExam, onExplainConceptVideo }) => {
	const [board, setBoard] = (0, import_react.useState)(profile.board);
	const [classLevel, setClassLevel] = (0, import_react.useState)(profile.classLevel);
	const [subjectFilter, setSubjectFilter] = (0, import_react.useState)("All");
	const [importanceFilter, setImportanceFilter] = (0, import_react.useState)("All");
	const [typeFilter, setTypeFilter] = (0, import_react.useState)("All");
	const [chapterSearch, setChapterSearch] = (0, import_react.useState)("");
	const [showHistoricalDeleted, setShowHistoricalDeleted] = (0, import_react.useState)(false);
	const [activeTab, setActiveTab] = (0, import_react.useState)("questions");
	const [aiChapterInput, setAiChapterInput] = (0, import_react.useState)("");
	const [aiSubject, setAiSubject] = (0, import_react.useState)(profile.subjects[0] || "Mathematics");
	const [aiQuestionType, setAiQuestionType] = (0, import_react.useState)("Long Answer");
	const [aiGenerating, setAiGenerating] = (0, import_react.useState)(false);
	const [aiError, setAiError] = (0, import_react.useState)(null);
	const [aiQuestions, setAiQuestions] = (0, import_react.useState)([]);
	const subjectChoices = (0, import_react.useMemo)(() => {
		const base = getSubjectsForBoardAndClass(board, classLevel);
		return Array.from(/* @__PURE__ */ new Set([...base, ...profile.subjects]));
	}, [
		board,
		classLevel,
		profile.subjects
	]);
	const officialPortal = (0, import_react.useMemo)(() => getBoardOfficialInfo(board), [board]);
	const allPapers = (0, import_react.useMemo)(() => getPyqPapersForScope(board, classLevel, subjectFilter === "All" ? void 0 : subjectFilter), [
		board,
		classLevel,
		subjectFilter
	]);
	const previousYearPapers = (0, import_react.useMemo)(() => allPapers.filter((p) => p.paperCategory === "Previous Year Paper"), [allPapers]);
	const officialModelPapers = (0, import_react.useMemo)(() => allPapers.filter((p) => p.paperCategory === "Official Sample / Model Paper"), [allPapers]);
	const verifiedQuestions = (0, import_react.useMemo)(() => {
		return getPyqQuestionsForScope(board, classLevel, subjectFilter === "All" ? void 0 : subjectFilter, showHistoricalDeleted).filter((q) => importanceFilter === "All" ? true : q.importanceCategory === importanceFilter).filter((q) => typeFilter === "All" ? true : q.questionType === typeFilter).filter((q) => {
			if (!chapterSearch.trim()) return true;
			const term = chapterSearch.trim().toLowerCase();
			return q.chapterName.toLowerCase().includes(term) || q.questionSummary.toLowerCase().includes(term) || q.keyConcept.toLowerCase().includes(term);
		}).sort((a, b) => b.verifiedAppearances - a.verifiedAppearances);
	}, [
		board,
		classLevel,
		subjectFilter,
		showHistoricalDeleted,
		importanceFilter,
		typeFilter,
		chapterSearch
	]);
	const chapterFrequencyStats = (0, import_react.useMemo)(() => {
		const activeOnly = getPyqQuestionsForScope(board, classLevel, void 0, false);
		const byChapter = /* @__PURE__ */ new Map();
		for (const q of activeOnly) {
			const key = `${q.subject}__${q.chapterName}`;
			const existing = byChapter.get(key) || {
				subject: q.subject,
				chapterName: q.chapterName,
				questionCount: 0,
				totalVerifiedAppearances: 0,
				types: /* @__PURE__ */ new Set()
			};
			existing.questionCount += 1;
			existing.totalVerifiedAppearances += q.verifiedAppearances;
			existing.types.add(q.questionType);
			byChapter.set(key, existing);
		}
		return Array.from(byChapter.values()).sort((a, b) => b.totalVerifiedAppearances - a.totalVerifiedAppearances);
	}, [board, classLevel]);
	const handleGenerateAiPractice = async (e) => {
		e.preventDefault();
		setAiGenerating(true);
		setAiError(null);
		try {
			const matchedSyl = syllabi.find((s) => s.subject.toLowerCase() === aiSubject.toLowerCase());
			const res = await postAiJson("/api/ai/pyq-practice", {
				board,
				classLevel,
				subject: aiSubject,
				chapterName: aiChapterInput.trim() || `${aiSubject} Core Chapters`,
				questionType: aiQuestionType,
				preferredLanguage: profile.preferredLanguage,
				deletedTopics: matchedSyl?.deletedChapters || []
			});
			setAiQuestions(res.questions || []);
		} catch (err) {
			setAiError(err instanceof Error ? err.message : "Failed to generate AI practice questions.");
		} finally {
			setAiGenerating(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
					children: "Previous Year Questions and Important Questions"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500 dark:text-slate-400",
					children: "Most Important Questions – Board Exams 2027 · Verified official past papers & question frequencies kept strictly separate from AI practice."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: officialPortal.url,
					target: "_blank",
					rel: "noreferrer",
					className: "min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3.5 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 self-start lg:self-auto",
					children: [
						"Official ",
						board,
						" Portal ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5" })
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "ss-glass-panel rounded-2xl p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col md:flex-row md:items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base font-bold text-slate-900 dark:text-white",
							children: "Most Important Questions – Board Exams 2027"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-600 dark:text-slate-300",
							children: "Starts deeply with AP SSC Class 10, TS SSC & CBSE. Deleted 2026–27 topics are excluded from recommendations unless historical archive is toggled on."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0",
							children: [
								verifiedQuestions.length,
								" verified PYQs · ",
								previousYearPapers.length,
								" past papers · ",
								officialModelPapers.length,
								" official model papers"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoardSelect, {
								value: board,
								onChange: (nextBoard) => setBoard(nextBoard),
								className: "min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								"aria-label": "Class Filter",
								value: classLevel,
								onChange: (e) => setClassLevel(e.target.value),
								className: "min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium",
								children: [
									"6",
									"7",
									"8",
									"9",
									"10",
									"11",
									"12"
								].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: c,
									children: ["Class ", c]
								}, c))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Subject Filter",
								value: subjectFilter,
								onChange: (e) => setSubjectFilter(e.target.value),
								className: "min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "All",
									children: "All Subjects"
								}), subjectChoices.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: sub,
									children: sub
								}, sub))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Importance Category",
								value: importanceFilter,
								onChange: (e) => setImportanceFilter(e.target.value),
								className: "min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "All",
									children: "All Importance Levels"
								}), IMPORTANCE_ORDER.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: cat,
									children: cat
								}, cat))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								"aria-label": "Question Type Filter",
								value: typeFilter,
								onChange: (e) => setTypeFilter(e.target.value),
								className: "min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium",
								children: QUESTION_TYPES.map((qt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: qt,
									children: qt === "All" ? "All Question Types" : qt
								}, qt))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1 max-w-md",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Funnel, { className: "w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: chapterSearch,
								onChange: (e) => setChapterSearch(e.target.value),
								placeholder: "Search chapter, concept, or question keyword...",
								className: "w-full min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-1.5 text-xs"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: showHistoricalDeleted,
								onChange: (e) => setShowHistoricalDeleted(e.target.checked),
								className: "rounded border-slate-400"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Include archived PYQs from deleted 2026–27 topics (historical reference only)" })]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
				children: [
					{
						id: "questions",
						label: "Important & Repeated Questions",
						icon: BookOpen
					},
					{
						id: "analysis",
						label: "Chapter & Subject Analysis",
						icon: TrendingUp
					},
					{
						id: "papers",
						label: "Past Papers vs Official Model Papers",
						icon: Archive
					},
					{
						id: "ai_practice",
						label: "AI Practice Generator (Non-PYQ)",
						icon: Sparkles
					}
				].map(({ id, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setActiveTab(id),
					className: `min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${activeTab === id ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5" }), label]
				}, id))
			}),
			activeTab === "questions" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: verifiedQuestions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 text-center space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-sm font-semibold text-slate-900 dark:text-white",
						children: [
							"No curated PYQ records verified yet for ",
							board,
							" Class ",
							classLevel,
							subjectFilter !== "All" ? ` — ${subjectFilter}` : "",
							"."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400 max-w-xl mx-auto",
						children: [
							"We never invent past exam repetition counts or unverified marks. Check official question archives at",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: officialPortal.url,
								target: "_blank",
								rel: "noreferrer",
								className: "text-indigo-600 dark:text-indigo-400 underline",
								children: officialPortal.url
							}),
							" ",
							"or switch to the ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "AI Practice Generator" }),
							" tab for syllabus-aligned preparation questions."
						]
					})]
				}) : verifiedQuestions.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-x-2 gap-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-semibold text-indigo-600 dark:text-indigo-300",
										children: [
											q.subject,
											" · ",
											q.chapterName
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-400",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: q.importanceCategory === "Very frequently asked" ? "font-semibold text-emerald-700 dark:text-emerald-300" : q.importanceCategory === "Frequently asked" ? "font-semibold text-sky-700 dark:text-sky-300" : "text-amber-700 dark:text-amber-300",
										children: q.importanceCategory
									}),
									q.isDeletedTopicHistoricalOnly && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-400",
										children: "·"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-rose-600 dark:text-rose-300",
										children: "Historical Only (Deleted from 2026–27 Syllabus)"
									})] })
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] font-medium text-emerald-700 dark:text-emerald-300 shrink-0 flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCheck2, { className: "w-3.5 h-3.5" }), "Verified Board PYQ"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-slate-900 dark:text-white leading-relaxed",
							children: q.questionSummary
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 tabular-nums",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-x-3 gap-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Type: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: q.questionType })] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· Marks: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: q.verifiedMarks !== null ? `${q.verifiedMarks}M` : "Not verified" })] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· Years Asked: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: q.yearsAsked.join(", ") })] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· Verified Appearances: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: q.verifiedAppearances })] })
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: q.sourcePaperUrl,
									target: "_blank",
									rel: "noreferrer",
									className: "text-indigo-600 dark:text-indigo-400 underline inline-flex items-center gap-1",
									children: ["Source ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
								}), !q.isDeletedTopicHistoricalOnly && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onExplainConceptVideo(q.subject, q.chapterName, q.keyConcept),
									className: "min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
									children: "Interactive Studio"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onPracticeInExam(q.subject, [q.chapterName]),
									className: "min-h-[34px] px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer",
									children: "Practice in Exam"
								})] })]
							})]
						})
					]
				}, q.id))
			}),
			activeTab === "analysis" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-display text-base font-semibold text-slate-900 dark:text-white",
					children: [
						"Frequently Tested Chapters (",
						board,
						" Class ",
						classLevel,
						" — Active Syllabus Only)"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400",
					children: "Counts reflect only verified historical appearances listed in the database (deleted topics excluded)."
				})] }), chapterFrequencyStats.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400",
					children: [
						"No verified PYQ chapter breakdown stored for ",
						board,
						" Class ",
						classLevel,
						" yet."
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left text-xs border-collapse",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 pr-3 font-semibold",
									children: "Subject"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 pr-3 font-semibold",
									children: "Chapter Name"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 pr-3 font-semibold text-right",
									children: "Verified Questions"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 pr-3 font-semibold text-right",
									children: "Total Verified Appearances"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 font-semibold",
									children: "Question Formats"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-slate-100 dark:divide-slate-800/80",
							children: chapterFrequencyStats.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2.5 pr-3 font-semibold text-slate-900 dark:text-white",
									children: row.subject
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2.5 pr-3 text-slate-700 dark:text-slate-200",
									children: row.chapterName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2.5 pr-3 text-right tabular-nums",
									children: row.questionCount
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2.5 pr-3 text-right font-semibold tabular-nums text-indigo-600 dark:text-indigo-300",
									children: row.totalVerifiedAppearances
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2.5 text-slate-600 dark:text-slate-300",
									children: Array.from(row.types).join(" · ")
								})
							] }, `${row.subject}-${row.chapterName}`))
						})]
					})
				})]
			}),
			activeTab === "papers" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display text-base font-semibold text-slate-900 dark:text-white",
							children: "Official Previous-Year Question Papers"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: [
								"Historical board question papers published by ",
								officialPortal.authority,
								"."
							]
						}),
						previousYearPapers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: [
								"No previous-year paper links indexed for this selection yet. Browse the official archive at",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: officialPortal.url,
									target: "_blank",
									rel: "noreferrer",
									className: "text-indigo-600 underline",
									children: officialPortal.url
								}),
								"."
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-slate-100 dark:divide-slate-800",
							children: previousYearPapers.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-3 flex items-start justify-between gap-3 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-slate-900 dark:text-white",
									children: p.paperTitle
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 tabular-nums",
									children: [
										p.subject,
										" · Year ",
										p.year,
										p.verifiedMarks ? ` · ${p.verifiedMarks} Marks` : ""
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: p.sourceUrl,
									target: "_blank",
									rel: "noreferrer",
									className: "shrink-0 inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 underline font-medium",
									children: ["Official Link ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
								})]
							}, p.id))
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display text-base font-semibold text-slate-900 dark:text-white",
							children: "Official Sample & Model Question Papers (2026–27 Blueprints)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: "Kept separate from actual past board papers — reflects latest 2026–27 official question pattern."
						}),
						officialModelPapers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: [
								"Check ",
								officialPortal.authority,
								" portal directly for newly released 2026–27 model papers."
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-slate-100 dark:divide-slate-800",
							children: officialModelPapers.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-3 flex items-start justify-between gap-3 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-slate-900 dark:text-white",
										children: p.paperTitle
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-slate-500 dark:text-slate-400 tabular-nums",
										children: [
											p.subject,
											" · Pattern ",
											p.year,
											p.verifiedMarks ? ` · ${p.verifiedMarks} Marks` : ""
										]
									}),
									p.verifiedNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-emerald-700 dark:text-emerald-300 mt-0.5",
										children: p.verifiedNote
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: p.sourceUrl,
									target: "_blank",
									rel: "noreferrer",
									className: "shrink-0 inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 underline font-medium",
									children: ["Official Blueprint ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
								})]
							}, p.id))
						})
					]
				})]
			}),
			activeTab === "ai_practice" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3.5 text-xs text-indigo-800 dark:text-indigo-200",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Notice:" }),
							" Questions generated here are ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "AI-Generated Practice Questions" }),
							" aligned with your active 2026–27 syllabus (deleted topics excluded). They are NOT claimed to be previous board exam questions or predictions."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleGenerateAiPractice,
						className: "grid grid-cols-1 sm:grid-cols-4 gap-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								"aria-label": "Practice Subject",
								value: aiSubject,
								onChange: (e) => setAiSubject(e.target.value),
								className: "min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium",
								children: subjectChoices.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: sub,
									children: sub
								}, sub))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: aiChapterInput,
								onChange: (e) => setAiChapterInput(e.target.value),
								placeholder: "Chapter name (e.g. Sets, Heat, Letter to God)",
								className: "min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								"aria-label": "Practice Question Type",
								value: aiQuestionType,
								onChange: (e) => setAiQuestionType(e.target.value),
								className: "min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium",
								children: QUESTION_TYPES.filter((t) => t !== "All").map((qt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: qt,
									children: qt
								}, qt))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								disabled: aiGenerating,
								className: "min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), aiGenerating ? "Generating..." : "Generate AI Practice"]
							})
						]
					}),
					aiError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300",
						children: aiError
					}),
					aiQuestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: aiQuestions.map((aq) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-semibold text-slate-900 dark:text-white",
										children: [
											aq.subject,
											" · ",
											aq.chapterName,
											" · ",
											aq.questionType
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-indigo-600 dark:text-indigo-300",
										children: "AI-Generated Practice Question (Not Verified PYQ)"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-slate-900 dark:text-white font-medium",
									children: aq.prompt
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg bg-slate-50 dark:bg-slate-950/70 p-3 text-slate-600 dark:text-slate-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Key Marking Points:" }),
										" ",
										aq.suggestedAnswerOutline
									]
								})
							]
						}, aq.id))
					})
				]
			})
		]
	});
};
export { PyqDashboardView };
