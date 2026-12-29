import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Dn as Eye, It as MapPin, Kt as Lightbulb, Ln as Compass, Mr as require_react, Nn as Download, On as EyeOff, Xt as Layers, Z as Send, cn as Globe, ct as Plus, k as Trash2, l as require_jsx_runtime, q as ShieldCheck, qn as CircleCheck, rt as Rocket, wr as Award, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { t as E } from "./vendor-pdf-Jli-gJ1J.js";
import { a as SurfaceCard, i as SectionHeading, n as MetricTile, o as WorkspaceTabs, r as PageHeader } from "./DesignSystem-C4yQRzn9.js";
// src/components/views/InnovationEcosystemView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var FIELD_TRIPS = [
	{
		id: "ft_indus",
		title: "Ancient Indus Valley & Classical Cities",
		category: "History & Urban Design",
		duration: "15 min",
		summary: "Walk through Harappan grid streets, drainage engineering, and classical civic forums.",
		stops: [
			{
				title: "Citadel & Great Bath",
				fact: "Brickwork sealed with gypsum mortar and bitumen demonstrates early waterproofing.",
				conceptLink: "Civil engineering & urban water management"
			},
			{
				title: "Grid Streets & Covered Drains",
				fact: "Streets intersected near right angles with covered inspection drains along homes.",
				conceptLink: "Geometry, sanitation & civic planning"
			},
			{
				title: "Trade Seals & Weights",
				fact: "Standardised cubical weights suggest organised regional trade systems.",
				conceptLink: "Measurement standards & economics"
			}
		],
		quiz: {
			q: "Why were Indus drains constructed with removable stone covers?",
			options: [
				"For decorative mosaics",
				"For periodic inspection and cleaning",
				"To channel rainwater onto roofs",
				"To store grain underground"
			],
			answerIndex: 1,
			explanation: "Covered drains with access slabs kept streets sanitary while allowing maintenance workers to clear blockages."
		}
	},
	{
		id: "ft_solar",
		title: "Solar System & Deep Space Expedition",
		category: "Astronomy & Physics",
		duration: "20 min",
		summary: "Journey from rocky inner planets through the asteroid belt to icy outer moons.",
		stops: [
			{
				title: "Inner Terrestrial Planets",
				fact: "Mercury, Venus, Earth & Mars are dense rocky worlds shaped by gravity and solar heat.",
				conceptLink: "Density, atmospheres & greenhouse effect"
			},
			{
				title: "Gas & Ice Giants",
				fact: "Jupiter and Saturn are dominated by hydrogen/helium and dramatic ring systems.",
				conceptLink: "Orbital mechanics & angular momentum"
			},
			{
				title: "Orbital Telescopes",
				fact: "Observatories above Earth’s atmosphere avoid air distortion and light absorption.",
				conceptLink: "Optics & electromagnetic spectrum"
			}
		],
		quiz: {
			q: "Why do space telescopes obtain sharper images than ground telescopes?",
			options: [
				"They are closer to other stars",
				"They avoid atmospheric distortion and absorption",
				"Gravity does not exist in orbit",
				"Mirrors work only in vacuum"
			],
			answerIndex: 1,
			explanation: "Earth’s turbulent atmosphere blurs starlight and absorbs infrared, UV, and X-ray wavelengths."
		}
	},
	{
		id: "ft_ecosystem",
		title: "Tropical Rainforest & Coral Reef Ecosystems",
		category: "Biology & Environment",
		duration: "15 min",
		summary: "Compare canopy food webs and marine reef symbiosis driving global biodiversity.",
		stops: [
			{
				title: "Rainforest Canopy Layers",
				fact: "Emergent, canopy, understory, and forest floor create distinct light and humidity niches.",
				conceptLink: "Photosynthesis & niche partitioning"
			},
			{
				title: "Coral–Algae Symbiosis",
				fact: "Reef-building corals host photosynthetic zooxanthellae algae inside their tissues.",
				conceptLink: "Mutualism & climate sensitivity"
			},
			{
				title: "Decomposers & Nutrient Cycling",
				fact: "Fungi and bacteria recycle fallen organic matter rapidly into usable soil nutrients.",
				conceptLink: "Biogeochemical cycles"
			}
		],
		quiz: {
			q: "What happens when prolonged ocean warming stresses coral symbiosis?",
			options: [
				"Coral grows twice as fast",
				"Coral expels algae and bleaches",
				"Sea salinity turns zero",
				"Algae turns into limestone"
			],
			answerIndex: 1,
			explanation: "Heat stress disrupts the mutualism, causing corals to expel symbiotic algae and lose their primary energy source and colour."
		}
	},
	{
		id: "ft_power",
		title: "Hydroelectric & Solar Clean-Energy Plant",
		category: "Engineering & Industry",
		duration: "15 min",
		summary: "Trace how gravitational potential energy and photons convert into grid electricity.",
		stops: [
			{
				title: "Penstock & Turbine Hall",
				fact: "Falling water converts potential energy (mgh) into rotational kinetic energy.",
				conceptLink: "Conservation of energy & induction"
			},
			{
				title: "PV Solar Arrays & Inverters",
				fact: "Silicon solar cells emit DC current; inverters synchronize AC power to the grid.",
				conceptLink: "Semiconductors & power electronics"
			},
			{
				title: "Transformers & Transmission",
				fact: "Stepping up voltage reduces current and cuts resistive I²R line losses.",
				conceptLink: "Ohm’s law & AC power transmission"
			}
		],
		quiz: {
			q: "Why is electrical power stepped up to high voltage for long-distance transmission?",
			options: [
				"To make cables heavier",
				"To lower current and reduce I²R heat losses",
				"To eliminate magnetic fields completely",
				"To convert AC to DC automatically"
			],
			answerIndex: 1,
			explanation: "For the same power P = VI, raising voltage V reduces current I, dramatically lowering resistive losses (I²R)."
		}
	},
	{
		id: "ft_volcano",
		title: "Active Volcanoes & Plate Tectonics",
		category: "Earth Science & Geography",
		duration: "15 min",
		summary: "Inspect convergent boundaries, magma chambers, and seismic hazard monitoring.",
		stops: [
			{
				title: "Subduction Zones",
				fact: "Denser oceanic plates sink beneath continental plates, generating melt and earthquakes.",
				conceptLink: "Plate tectonics & rock cycle"
			},
			{
				title: "Shield vs Stratovolcanoes",
				fact: "Low-viscosity basalt flows broadly; gas-rich silica magma builds steep explosive cones.",
				conceptLink: "Viscosity & pressure dynamics"
			},
			{
				title: "Seismometers & Gas Sensors",
				fact: "Ground tilt, micro-quakes, and SO₂ ratios help agencies issue early warnings.",
				conceptLink: "Waves, sensing & disaster preparedness"
			}
		],
		quiz: {
			q: "Which magma property primarily drives explosive volcanic eruptions?",
			options: [
				"Low temperature alone",
				"High viscosity trapping expanding gases",
				"High iron magnetism",
				"Deep ocean salt"
			],
			answerIndex: 1,
			explanation: "Viscous silica-rich magma traps dissolved gases until built-up pressure releases violently."
		}
	},
	{
		id: "ft_arch",
		title: "Architectural Marvels & Structural Engineering",
		category: "Architecture & Math",
		duration: "15 min",
		summary: "See how arches, domes, and trusses distribute loads safely using geometry.",
		stops: [
			{
				title: "Compression Arches",
				fact: "Semicircular and catenary arches transfer vertical weight outward into supporting piers.",
				conceptLink: "Forces, equilibrium & catenary curves"
			},
			{
				title: "Triangular Trusses",
				fact: "Triangles resist deformation under load, forming lightweight bridges and roof spans.",
				conceptLink: "Geometry & vector resolution"
			},
			{
				title: "Passive Cooling Design",
				fact: "Courtyards, shading fins, and stack ventilation cut cooling demand naturally.",
				conceptLink: "Thermal physics & sustainable design"
			}
		],
		quiz: {
			q: "Why are triangles favoured over rectangles in structural bridge trusses?",
			options: [
				"Triangles use no joints",
				"Triangles cannot change shape without changing side length",
				"Rectangles reflect more light",
				"Triangles cancel gravity"
			],
			answerIndex: 1,
			explanation: "A triangle is geometrically rigid; loads travel along axial tension and compression members."
		}
	}
];
var FEATURE_STATUS_INVENTORY = [
	{
		area: "Universal Onboarding & 7 Education Stages",
		status: "Completed & Verified",
		notes: "All-Degrees Hub supports School → Diploma/ITI → UG → PG → Ph.D. → Professional → Separate Competitive Exams."
	},
	{
		area: "Adaptive AI Teacher & Multilingual Explanations",
		status: "Completed & Verified",
		notes: "Live backend endpoint verified returning HTTP 200 with terminology preservation."
	},
	{
		area: "LABVERSE — 5 Virtual Labs & 3D/2D Workbench",
		status: "Implemented (Test in Browser)",
		notes: "Three.js WebGL scenes + 2D fallback + 29 simulators + 23 activities + PDF lab notebook."
	},
	{
		area: "LABVERSE — Build Your Own Laboratory",
		status: "Implemented (Test in Browser)",
		notes: "Drag/rotate/scale 14 instruments across 6 room environments with saved layouts."
	},
	{
		area: "Handwritten Answer Sheet Evaluator",
		status: "Implemented (Test in Browser)",
		notes: "Available inside Examination Centre with step-mark rubrics & handwriting-unclear flags."
	},
	{
		area: "AI Virtual Field Trips & Innovation Maker Studio",
		status: "Completed & Verified",
		notes: "6 curated interactive trips + live AI guide + Maker blueprint builder."
	},
	{
		area: "Student Digital Portfolio & PDF Export",
		status: "Implemented (Test in Browser)",
		notes: "Aggregates real account metrics, public/private toggles, and jsPDF download."
	},
	{
		area: "Student, Teacher, Parent & School Admin Portals",
		status: "Implemented (Test in Browser)",
		notes: "Role-gated views preserved without altering existing Firestore rules."
	},
	{
		area: "Firestore Cloud Sync & Google Sign-In",
		status: "Requires External Config",
		notes: "Runs with configured Firebase project; test live rules under signed-in accounts."
	},
	{
		area: "Native Android APK Signing / Store Release",
		status: "Requires External Config",
		notes: "Web assets copied via Capacitor; release signing requires Android Studio keystore."
	}
];
function getStoreKey(uid) {
	return `ss_innovation_v1_${uid || "guest"}`;
}
function loadStore(uid) {
	try {
		const raw = localStorage.getItem(getStoreKey(uid));
		if (!raw) return {
			makerProjects: [],
			customPortfolioItems: [],
			visitedTripIds: [],
			portfolioBio: "",
			portfolioSkills: ""
		};
		const p = JSON.parse(raw);
		return {
			makerProjects: Array.isArray(p.makerProjects) ? p.makerProjects : [],
			customPortfolioItems: Array.isArray(p.customPortfolioItems) ? p.customPortfolioItems : [],
			visitedTripIds: Array.isArray(p.visitedTripIds) ? p.visitedTripIds : [],
			portfolioBio: typeof p.portfolioBio === "string" ? p.portfolioBio : "",
			portfolioSkills: typeof p.portfolioSkills === "string" ? p.portfolioSkills : ""
		};
	} catch {
		return {
			makerProjects: [],
			customPortfolioItems: [],
			visitedTripIds: [],
			portfolioBio: "",
			portfolioSkills: ""
		};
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
var InnovationEcosystemView = ({ profile, progressMap, exams, notes, certificates, mistakeVault, onNavigate }) => {
	const [store, setStore] = (0, import_react.useState)(() => loadStore(profile.uid));
	const [activeTab, setActiveTab] = (0, import_react.useState)("trips");
	const [toast, setToast] = (0, import_react.useState)(null);
	const [tripId, setTripId] = (0, import_react.useState)(FIELD_TRIPS[0].id);
	const [stopIdx, setStopIdx] = (0, import_react.useState)(0);
	const [quizPick, setQuizPick] = (0, import_react.useState)(null);
	const [guideQ, setGuideQ] = (0, import_react.useState)("");
	const [guideReply, setGuideReply] = (0, import_react.useState)(null);
	const [guideLoading, setGuideLoading] = (0, import_react.useState)(false);
	const [guideError, setGuideError] = (0, import_react.useState)(null);
	const [makerTitle, setMakerTitle] = (0, import_react.useState)("");
	const [makerCat, setMakerCat] = (0, import_react.useState)("Science Fair / STEM");
	const [makerLevel, setMakerLevel] = (0, import_react.useState)("Intermediate");
	const [makerIdea, setMakerIdea] = (0, import_react.useState)("");
	const [makerLoading, setMakerLoading] = (0, import_react.useState)(false);
	const [makerError, setMakerError] = (0, import_react.useState)(null);
	const [pfTitle, setPfTitle] = (0, import_react.useState)("");
	const [pfKind, setPfKind] = (0, import_react.useState)("Project");
	const [pfSummary, setPfSummary] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setStore(loadStore(profile.uid));
	}, [profile.uid]);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(getStoreKey(profile.uid), JSON.stringify(store));
		} catch {}
	}, [profile.uid, store]);
	const flash = (msg) => {
		setToast(msg);
		window.setTimeout(() => setToast(null), 3e3);
	};
	const selectedTrip = (0, import_react.useMemo)(() => FIELD_TRIPS.find((t) => t.id === tripId) || FIELD_TRIPS[0], [tripId]);
	const completedChapters = (0, import_react.useMemo)(() => Object.values(progressMap).filter((p) => p.completed || (p.understandingScore ?? 0) >= 80).length, [progressMap]);
	const evaluatedExams = (0, import_react.useMemo)(() => exams.filter((e) => typeof e.evaluation?.percentage === "number"), [exams]);
	const avgScore = (0, import_react.useMemo)(() => {
		if (evaluatedExams.length === 0) return null;
		const sum = evaluatedExams.reduce((acc, e) => acc + (e.evaluation?.percentage || 0), 0);
		return Math.round(sum / evaluatedExams.length);
	}, [evaluatedExams]);
	const handleAskGuide = async () => {
		if (!guideQ.trim()) {
			setGuideError("Ask a question about this stop.");
			return;
		}
		setGuideLoading(true);
		setGuideError(null);
		try {
			const stop = selectedTrip.stops[stopIdx];
			const data = await postJson("/api/innovation/field-trip-guide", {
				tripTitle: selectedTrip.title,
				stopTitle: stop?.title || "",
				question: guideQ.trim(),
				classLevel: profile.classLevel,
				language: profile.preferredLanguage || "English"
			});
			setGuideReply(data.reply);
			setStore((prev) => ({
				...prev,
				visitedTripIds: prev.visitedTripIds.includes(selectedTrip.id) ? prev.visitedTripIds : [...prev.visitedTripIds, selectedTrip.id]
			}));
		} catch (err) {
			setGuideError(err instanceof Error ? err.message : "Unable to reach AI Tour Guide.");
		} finally {
			setGuideLoading(false);
		}
	};
	const handleBuildProject = async () => {
		if (!makerIdea.trim()) {
			setMakerError("Describe the problem or invention idea you want to build.");
			return;
		}
		setMakerLoading(true);
		setMakerError(null);
		try {
			const data = await postJson("/api/innovation/maker-plan", {
				idea: makerIdea.trim(),
				category: makerCat,
				skillLevel: makerLevel,
				language: profile.preferredLanguage || "English"
			});
			const proj = {
				id: `mk_${Date.now().toString(36)}`,
				title: makerTitle.trim() || makerIdea.trim().slice(0, 48),
				category: makerCat,
				skillLevel: makerLevel,
				idea: makerIdea.trim(),
				blueprint: data.blueprint,
				completed: false,
				createdAtIso: (/* @__PURE__ */ new Date()).toISOString()
			};
			setStore((prev) => ({
				...prev,
				makerProjects: [proj, ...prev.makerProjects]
			}));
			setMakerTitle("");
			setMakerIdea("");
			flash(`Created Maker blueprint "${proj.title}".`);
		} catch (err) {
			setMakerError(err instanceof Error ? err.message : "Unable to build project plan.");
		} finally {
			setMakerLoading(false);
		}
	};
	const addPortfolioItem = () => {
		if (!pfTitle.trim()) return;
		const item = {
			id: `pf_${Date.now().toString(36)}`,
			title: pfTitle.trim(),
			kind: pfKind,
			summary: pfSummary.trim() || "Added manually to Study Sphere portfolio.",
			dateLabel: (/* @__PURE__ */ new Date()).toLocaleDateString(),
			isPublic: false
		};
		setStore((prev) => ({
			...prev,
			customPortfolioItems: [item, ...prev.customPortfolioItems]
		}));
		setPfTitle("");
		setPfSummary("");
		flash("Added portfolio milestone.");
	};
	const exportPortfolioPdf = () => {
		const doc = new E({
			unit: "pt",
			format: "a4"
		});
		const margin = 44;
		const maxW = doc.internal.pageSize.getWidth() - 88;
		let y = margin;
		const ensure = (h) => {
			if (y + h > doc.internal.pageSize.getHeight() - margin) {
				doc.addPage();
				y = margin;
			}
		};
		const textBlock = (txt, bold = false, size = 10) => {
			ensure(size + 8);
			doc.setFont("helvetica", bold ? "bold" : "normal");
			doc.setFontSize(size);
			doc.splitTextToSize(txt || "—", maxW).forEach((l) => {
				ensure(size + 4);
				doc.text(l, margin, y);
				y += size + 3;
			});
			y += 6;
		};
		textBlock(`${profile.displayName || "Student"} — Study Sphere Learning Portfolio`, true, 16);
		textBlock(`${profile.board} · Class ${profile.classLevel} · Generated ${(/* @__PURE__ */ new Date()).toLocaleDateString()}`, false, 9.5);
		if (store.portfolioBio) textBlock(`About: ${store.portfolioBio}`, false, 10);
		if (store.portfolioSkills) textBlock(`Skills: ${store.portfolioSkills}`, false, 10);
		textBlock("Verified Platform Metrics", true, 12);
		textBlock(`Completed Chapters: ${completedChapters}  |  Saved Notes: ${notes.length}  |  Evaluated Exams: ${evaluatedExams.length}${avgScore !== null ? ` (Avg ${avgScore}%)` : ""}  |  Mistakes Tracked: ${mistakeVault.length}`);
		if (certificates.length > 0) {
			textBlock("Study Sphere Milestones & Certificates", true, 12);
			certificates.forEach((c) => textBlock(`• ${c.achievementTitle || "Milestone"} — ${new Date(c.issuedAtMs).toLocaleDateString()}`, false, 10));
		}
		const publicProjects = store.makerProjects.slice(0, 6);
		if (publicProjects.length > 0) {
			textBlock("Innovation & Maker Projects", true, 12);
			publicProjects.forEach((p) => textBlock(`• ${p.title} (${p.category} · ${p.completed ? "Completed" : "In Progress"})`, false, 10));
		}
		const customItems = store.customPortfolioItems;
		if (customItems.length > 0) {
			textBlock("Portfolio Entries", true, 12);
			customItems.forEach((it) => textBlock(`• [${it.kind}] ${it.title} (${it.dateLabel}) — ${it.summary}`, false, 9.5));
		}
		textBlock("Notice: Self-managed learning portfolio exported from Study Sphere. Not an accredited university transcript or professional license.", false, 8.5);
		doc.save(`StudySphere_Portfolio_${(profile.displayName || "Student").replace(/[^a-z0-9]+/gi, "_")}.pdf`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				meta: `${profile.board} · Class ${profile.classLevel} · Explore, Build & Showcase`,
				title: "Virtual Field Trips, Maker Studio & Portfolio",
				description: "Explore interactive educational journeys, turn ideas into safe documented prototypes, build a personal exportable digital portfolio, and review the live status of every Study Sphere module.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onNavigate("labverse"),
					className: "min-h-[38px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer",
					children: "Open LABVERSE 3D Labs"
				})
			}),
			toast && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "status",
				className: "rounded-xl border border-emerald-300/60 dark:border-emerald-700/60 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-200 flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: toast })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Field Trips Visited",
						value: `${store.visitedTripIds.length}/${FIELD_TRIPS.length}`,
						helper: "Interactive stops & quizzes",
						icon: Globe,
						onClick: () => setActiveTab("trips")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Maker Projects",
						value: store.makerProjects.length,
						helper: `${store.makerProjects.filter((p) => p.completed).length} completed`,
						icon: Rocket,
						onClick: () => setActiveTab("maker")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Portfolio Records",
						value: store.customPortfolioItems.length + certificates.length + completedChapters,
						helper: "Real platform milestones",
						icon: Award,
						onClick: () => setActiveTab("portfolio")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Evaluated Exams",
						value: evaluatedExams.length,
						helper: avgScore !== null ? `Average: ${avgScore}%` : "Take a test anytime",
						icon: Sparkles,
						onClick: () => onNavigate("exams")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceTabs, {
				activeId: activeTab,
				onChange: setActiveTab,
				ariaLabel: "Innovation and exploration workspace",
				tabs: [
					{
						id: "trips",
						label: "AI Virtual Field Trips",
						icon: Compass
					},
					{
						id: "maker",
						label: "Innovation & Maker Studio",
						icon: Lightbulb,
						count: store.makerProjects.length || void 0
					},
					{
						id: "portfolio",
						label: "Student Portfolio",
						icon: Award
					},
					{
						id: "status",
						label: "Feature Status & Audit",
						icon: Layers
					}
				]
			}),
			activeTab === "trips" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-5 items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-5 space-y-2.5",
					children: FIELD_TRIPS.map((trip) => {
						const visited = store.visitedTripIds.includes(trip.id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							padded: "sm",
							interactive: true,
							onClick: () => {
								setTripId(trip.id);
								setStopIdx(0);
								setQuizPick(null);
								setGuideReply(null);
								setGuideError(null);
							},
							className: tripId === trip.id ? "ring-2 ring-indigo-500/60 space-y-1" : "space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: trip.category }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: visited ? "Visited" : trip.duration })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-semibold text-slate-900 dark:text-white",
									children: trip.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 dark:text-slate-300 line-clamp-2",
									children: trip.summary
								})
							]
						}, trip.id);
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-7 space-y-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium text-indigo-600 dark:text-indigo-400",
									children: selectedTrip.category
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-lg font-semibold text-slate-900 dark:text-white",
									children: selectedTrip.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs sm:text-sm text-slate-600 dark:text-slate-300",
									children: selectedTrip.summary
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: selectedTrip.stops.map((st, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setStopIdx(idx);
										setGuideReply(null);
									},
									className: `px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer inline-flex items-center gap-1.5 ${stopIdx === idx ? "bg-indigo-600 text-white border-indigo-600" : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5" }),
										" Stop ",
										idx + 1,
										": ",
										st.title
									]
								}, st.title))
							}),
							selectedTrip.stops[stopIdx] && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 space-y-1.5 text-xs sm:text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-semibold text-slate-900 dark:text-white",
										children: selectedTrip.stops[stopIdx].title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-slate-700 dark:text-slate-200 leading-relaxed",
										children: selectedTrip.stops[stopIdx].fact
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-indigo-600 dark:text-indigo-300",
										children: ["Concept link: ", selectedTrip.stops[stopIdx].conceptLink]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-xs font-semibold text-slate-900 dark:text-white block",
										children: "Ask Your AI Tour Guide"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: guideQ,
											onChange: (e) => setGuideQ(e.target.value),
											onKeyDown: (e) => {
												if (e.key === "Enter") handleAskGuide();
											},
											placeholder: "Ask what it looks like, how it works, or why it mattered...",
											className: "flex-1 min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleAskGuide,
											disabled: guideLoading,
											className: "min-h-[40px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" }), " Ask"]
										})]
									}),
									guideLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "Connecting to tour guide..."
									}),
									guideError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-rose-600 dark:text-rose-400",
										children: guideError
									}),
									guideReply && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/60 p-3.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed",
										children: guideReply
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-800",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-slate-900 dark:text-white",
										children: "Field Trip Knowledge Check"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs sm:text-sm text-slate-800 dark:text-slate-200",
										children: selectedTrip.quiz.q
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
										children: selectedTrip.quiz.options.map((opt, oi) => {
											const isRight = oi === selectedTrip.quiz.answerIndex;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setQuizPick(oi);
													setStore((prev) => ({
														...prev,
														visitedTripIds: prev.visitedTripIds.includes(selectedTrip.id) ? prev.visitedTripIds : [...prev.visitedTripIds, selectedTrip.id]
													}));
												},
												className: `text-left px-3 py-2 rounded-lg border text-xs cursor-pointer transition ${quizPick !== null && isRight ? "border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200" : quizPick !== null && quizPick === oi && !isRight ? "border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-200" : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"}`,
												children: opt
											}, opt);
										})
									}),
									quizPick !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300",
										children: selectedTrip.quiz.explanation
									})
								]
							})
						]
					})
				})]
			}),
			activeTab === "maker" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white",
							children: "Turn an Idea Into a Prototype Blueprint"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: makerTitle,
									onChange: (e) => setMakerTitle(e.target.value),
									placeholder: "Project name (optional)",
									className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: makerCat,
									onChange: (e) => setMakerCat(e.target.value),
									className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Science Fair / STEM" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Robotics & Electronics" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Environmental Tech" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Software / AI App" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Social Impact & Health" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Design & Engineering" })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: makerLevel,
									onChange: (e) => setMakerLevel(e.target.value),
									className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Beginner" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Intermediate" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Advanced" })
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							rows: 3,
							value: makerIdea,
							onChange: (e) => setMakerIdea(e.target.value),
							placeholder: "Describe the real-world problem or invention you want to build...",
							className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleBuildProject,
							disabled: makerLoading,
							className: "min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer",
							children: makerLoading ? "Designing Blueprint..." : "Generate Project Blueprint"
						}),
						makerError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-rose-600 dark:text-rose-400",
							children: makerError
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: store.makerProjects.map((proj) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						padded: "sm",
						className: "space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400",
								children: [
									proj.category,
									" · ",
									proj.skillLevel,
									" · ",
									new Date(proj.createdAtIso).toLocaleDateString()
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-slate-900 dark:text-white",
								children: proj.title
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setStore((prev) => ({
										...prev,
										makerProjects: prev.makerProjects.map((p) => p.id === proj.id ? {
											...p,
											completed: !p.completed
										} : p)
									})),
									className: `px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${proj.completed ? "bg-emerald-600 text-white border-emerald-600" : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"}`,
									children: proj.completed ? "Completed" : "Mark Completed"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Delete project",
									onClick: () => setStore((prev) => ({
										...prev,
										makerProjects: prev.makerProjects.filter((p) => p.id !== proj.id)
									})),
									className: "text-slate-400 hover:text-rose-500 p-1 cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 p-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto",
							children: proj.blueprint
						})]
					}, proj.id))
				})]
			}),
			activeTab === "portfolio" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-display text-lg font-semibold text-slate-900 dark:text-white",
								children: [profile.displayName || "Student", "’s Digital Portfolio"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: "Self-managed learning showcase · You control visibility · Export PDF anytime."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: exportPortfolioPdf,
								className: "min-h-[38px] px-4 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), " Export Portfolio PDF"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1 block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
									children: "Short Bio / Goal"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: store.portfolioBio,
									onChange: (e) => setStore((prev) => ({
										...prev,
										portfolioBio: e.target.value
									})),
									placeholder: "Aspiring engineer / researcher / physician...",
									className: "w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1 block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
									children: "Skills & Tools (comma separated)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: store.portfolioSkills,
									onChange: (e) => setStore((prev) => ({
										...prev,
										portfolioSkills: e.target.value
									})),
									placeholder: "Python, Lab Analysis, Technical Writing, CAD...",
									className: "w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-amber-800 dark:text-amber-300 flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 shrink-0" }), "Study Sphere portfolio badges reflect personal learning progress — never accredited diplomas or professional licenses."]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-slate-900 dark:text-white",
							children: "Add Portfolio Milestone / Entry"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: pfTitle,
									onChange: (e) => setPfTitle(e.target.value),
									placeholder: "Title (e.g., Solar Water Purifier Prototype)",
									className: "sm:col-span-2 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: pfKind,
									onChange: (e) => setPfKind(e.target.value),
									className: "min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Project" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Experiment" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Research" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Skill" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Milestone" })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: addPortfolioItem,
									className: "min-h-[38px] px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold inline-flex items-center justify-center gap-1 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), " Add"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: pfSummary,
									onChange: (e) => setPfSummary(e.target.value),
									placeholder: "Brief reflection, result, or link note...",
									className: "sm:col-span-4 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2 pt-2",
							children: store.customPortfolioItems.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-start justify-between gap-3 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-0.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-slate-500 dark:text-slate-400",
											children: [
												it.kind,
												" · ",
												it.dateLabel
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-semibold text-slate-900 dark:text-white",
											children: it.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-slate-600 dark:text-slate-300",
											children: it.summary
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setStore((prev) => ({
											...prev,
											customPortfolioItems: prev.customPortfolioItems.map((x) => x.id === it.id ? {
												...x,
												isPublic: !x.isPublic
											} : x)
										})),
										className: "px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 inline-flex items-center gap-1 cursor-pointer",
										children: [it.isPublic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5 text-emerald-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5 text-slate-400" }), it.isPublic ? "Public" : "Private"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": "Delete portfolio entry",
										onClick: () => setStore((prev) => ({
											...prev,
											customPortfolioItems: prev.customPortfolioItems.filter((x) => x.id !== it.id)
										})),
										className: "text-slate-400 hover:text-rose-500 p-1 cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
									})]
								})]
							}, it.id))
						})
					]
				})]
			}),
			activeTab === "status" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
					title: "Study Sphere Platform Architecture & Feature Status",
					subtitle: "Transparent inventory distinguishing verified live systems, browser-tested features, and external configuration dependencies."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-xs text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "bg-slate-100/80 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-2.5 font-semibold",
									children: "Module / Capability"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2.5 font-semibold",
									children: "Status"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-2.5 font-semibold",
									children: "Details"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-slate-200/70 dark:divide-slate-800",
							children: FEATURE_STATUS_INVENTORY.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 font-semibold text-slate-900 dark:text-white",
									children: row.area
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `px-3 py-2.5 font-semibold whitespace-nowrap ${row.status === "Completed & Verified" ? "text-emerald-600 dark:text-emerald-400" : row.status === "Requires External Config" ? "text-amber-600 dark:text-amber-400" : "text-sky-600 dark:text-sky-400"}`,
									children: row.status
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-2.5 text-slate-600 dark:text-slate-300",
									children: row.notes
								})
							] }, row.area))
						})]
					})
				})]
			})
		]
	});
};
export { InnovationEcosystemView };
