import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Ct as Move, Ht as LoaderCircle, M as Tag, Mr as require_react, Tr as Atom, d as ZoomIn, dr as Box, et as Save, gr as BookOpen, l as require_jsx_runtime, nt as RotateCcw, u as ZoomOut, vn as FlaskConical, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { ht as postAiJson } from "./index-5vbXhW2x.js";
import { t as FormattedStudyText } from "./FormattedStudyText-Cvvhp5Bb.js";
import { t as InteractiveConceptLab } from "./InteractiveConceptLab-CAXJjmeQ.js";
import { t as InteractiveStemSimulators } from "./InteractiveStemSimulators-CEZu-fE6.js";
import { t as VoiceReadAloudBar } from "./VoiceReadAloudBar-DiAGEIjW.js";
// src/components/views/InteractiveLearningStudioView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var MODELS_3D = [
	{
		id: "solar",
		title: "Solar System Orbits",
		subject: "Physics / Geography",
		explanation: "Eight-planet orbital model centered on the Sun (not to exact distance scale). Drag to tilt the ecliptic plane and see how inner rocky planets orbit faster than outer gas giants.",
		outcomes: ["Distinguish inner terrestrial planets from outer gas/ice giants.", "Understand gravitational attraction keeping planets in elliptical/circular orbits."]
	},
	{
		id: "atom",
		title: "Bohr Atomic Model",
		subject: "Chemistry / Physics",
		explanation: "Simplified Bohr representation showing a dense positively charged nucleus (protons + neutrons) surrounded by quantized electron shells (K, L, M).",
		outcomes: ["Identify the nucleus and concentric electron energy shells.", "Visualize electron shells in 3D orbital planes."]
	},
	{
		id: "water",
		title: "Water Molecule (H₂O)",
		subject: "Chemistry",
		explanation: "Bent molecular geometry (~104.5° bond angle) caused by two lone pairs on the oxygen atom repelling the O–H covalent bond pairs.",
		outcomes: ["Explain why H₂O is bent rather than linear.", "Connect bent geometry to molecular polarity and hydrogen bonding."]
	},
	{
		id: "dna",
		title: "DNA Double Helix",
		subject: "Biology",
		explanation: "Two antiparallel sugar-phosphate backbones twisted into a right-handed double helix joined by complementary base pairs (A–T and C–G).",
		outcomes: ["Recognize complementary base pairing rungs joining both strands.", "Visualize the repeating helical pitch in three dimensions."]
	},
	{
		id: "geometry",
		title: "Cube & Octahedron (Euler Solids)",
		subject: "Mathematics",
		explanation: "Interactive dual polyhedra: a cube (V=8, E=12, F=6) paired with an inscribed octahedron (V=6, E=12, F=8). Both obey Euler’s formula: V − E + F = 2.",
		outcomes: ["Verify Euler’s polyhedron formula V − E + F = 2 directly.", "Compare faces, vertices, and edges across orthogonal planes."]
	},
	{
		id: "cell",
		title: "Eukaryotic Cell Schematic",
		subject: "Biology",
		explanation: "3D schematic highlighting the outer membrane, central nucleus, mitochondria (ATP energy), and Golgi/ER network.",
		outcomes: ["Locate major cell organelles inside the cytoplasm.", "Link structure of organelles to their core biological functions."]
	}
];
function buildModelGeometry(model, t) {
	const points = [];
	const edges = [];
	if (model === "solar") {
		points.push({
			x: 0,
			y: 0,
			z: 0,
			label: "Sun",
			color: "#fbbf24",
			radius: 22
		});
		[
			{
				r: 44,
				speed: 1.9,
				color: "#94a3b8",
				size: 4,
				label: "Mercury"
			},
			{
				r: 62,
				speed: 1.4,
				color: "#fdba74",
				size: 6,
				label: "Venus"
			},
			{
				r: 84,
				speed: 1.05,
				color: "#38bdf8",
				size: 7,
				label: "Earth"
			},
			{
				r: 106,
				speed: .85,
				color: "#f87171",
				size: 5.5,
				label: "Mars"
			},
			{
				r: 140,
				speed: .55,
				color: "#fcd34d",
				size: 12,
				label: "Jupiter"
			},
			{
				r: 175,
				speed: .4,
				color: "#fde68a",
				size: 10,
				label: "Saturn"
			}
		].forEach((p, idx) => {
			const segs = 28;
			const startIdx = points.length;
			for (let i = 0; i < segs; i += 1) {
				const a = i / segs * Math.PI * 2;
				points.push({
					x: Math.cos(a) * p.r,
					y: 0,
					z: Math.sin(a) * p.r,
					radius: 0
				});
				if (i > 0) edges.push([
					startIdx + i - 1,
					startIdx + i,
					"rgba(148,163,184,0.22)"
				]);
			}
			edges.push([
				startIdx + segs - 1,
				startIdx,
				"rgba(148,163,184,0.22)"
			]);
			const ang = t * p.speed + idx * 1.1;
			points.push({
				x: Math.cos(ang) * p.r,
				y: 0,
				z: Math.sin(ang) * p.r,
				label: p.label,
				color: p.color,
				radius: p.size
			});
		});
	} else if (model === "atom") {
		points.push({
			x: 0,
			y: 0,
			z: 0,
			label: "Nucleus (p⁺ + n⁰)",
			color: "#f43f5e",
			radius: 18
		});
		[
			{
				r: 78,
				tiltX: .4,
				tiltZ: .1,
				eCount: 2,
				color: "#38bdf8"
			},
			{
				r: 124,
				tiltX: -.75,
				tiltZ: .5,
				eCount: 4,
				color: "#818cf8"
			},
			{
				r: 162,
				tiltX: 1.1,
				tiltZ: -.4,
				eCount: 2,
				color: "#34d399"
			}
		].forEach((sh) => {
			const segs = 32;
			const start = points.length;
			for (let i = 0; i < segs; i += 1) {
				const a = i / segs * Math.PI * 2;
				const px = Math.cos(a) * sh.r;
				const py = Math.sin(a) * sh.r * Math.sin(sh.tiltX);
				const pz = Math.sin(a) * sh.r * Math.cos(sh.tiltX);
				points.push({
					x: px,
					y: py,
					z: pz,
					radius: 0
				});
				if (i > 0) edges.push([
					start + i - 1,
					start + i,
					`${sh.color}55`
				]);
			}
			edges.push([
				start + segs - 1,
				start,
				`${sh.color}55`
			]);
			for (let e = 0; e < sh.eCount; e += 1) {
				const a = t * 1.4 + e / sh.eCount * Math.PI * 2;
				points.push({
					x: Math.cos(a) * sh.r,
					y: Math.sin(a) * sh.r * Math.sin(sh.tiltX),
					z: Math.sin(a) * sh.r * Math.cos(sh.tiltX),
					label: e === 0 ? "e⁻" : void 0,
					color: sh.color,
					radius: 6
				});
			}
		});
	} else if (model === "water") {
		const bond = 105;
		const halfAngle = 52.25 * (Math.PI / 180);
		points.push({
			x: 0,
			y: -25,
			z: 0,
			label: "Oxygen (O)",
			color: "#ef4444",
			radius: 30
		});
		points.push({
			x: -Math.sin(halfAngle) * bond,
			y: -25 + Math.cos(halfAngle) * bond,
			z: 0,
			label: "Hydrogen (H)",
			color: "#e2e8f0",
			radius: 19
		});
		points.push({
			x: Math.sin(halfAngle) * bond,
			y: -25 + Math.cos(halfAngle) * bond,
			z: 0,
			label: "Hydrogen (H)",
			color: "#e2e8f0",
			radius: 19
		});
		points.push({
			x: -24,
			y: -74,
			z: 22,
			label: "Lone pair",
			color: "#818cf8",
			radius: 7
		});
		points.push({
			x: 24,
			y: -74,
			z: -22,
			label: "Lone pair",
			color: "#818cf8",
			radius: 7
		});
		edges.push([
			0,
			1,
			"#94a3b8"
		]);
		edges.push([
			0,
			2,
			"#94a3b8"
		]);
	} else if (model === "dna") {
		const count = 14;
		for (let i = 0; i < count; i += 1) {
			const y = (i - 6.5) * 20;
			const a = i * .55 + t * .4;
			const r = 64;
			const idxA = points.length;
			points.push({
				x: Math.cos(a) * r,
				y,
				z: Math.sin(a) * r,
				color: "#38bdf8",
				radius: 6,
				label: i === 2 ? "Sugar-P" : void 0
			});
			const idxB = points.length;
			points.push({
				x: Math.cos(a + Math.PI) * r,
				y,
				z: Math.sin(a + Math.PI) * r,
				color: "#a855f7",
				radius: 6
			});
			edges.push([
				idxA,
				idxB,
				i % 2 === 0 ? "#34d399" : "#fbbf24"
			]);
			if (i > 0) {
				edges.push([
					idxA - 2,
					idxA,
					"#38bdf8aa"
				]);
				edges.push([
					idxB - 2,
					idxB,
					"#a855f7aa"
				]);
			}
		}
	} else if (model === "geometry") {
		const s = 88;
		[
			{
				x: -88,
				y: -88,
				z: -88,
				label: "V1",
				color: "#38bdf8",
				radius: 5
			},
			{
				x: s,
				y: -88,
				z: -88,
				label: "V2",
				color: "#38bdf8",
				radius: 5
			},
			{
				x: s,
				y: s,
				z: -88,
				label: "V3",
				color: "#38bdf8",
				radius: 5
			},
			{
				x: -88,
				y: s,
				z: -88,
				label: "V4",
				color: "#38bdf8",
				radius: 5
			},
			{
				x: -88,
				y: -88,
				z: s,
				label: "V5",
				color: "#38bdf8",
				radius: 5
			},
			{
				x: s,
				y: -88,
				z: s,
				label: "V6",
				color: "#38bdf8",
				radius: 5
			},
			{
				x: s,
				y: s,
				z: s,
				label: "V7",
				color: "#38bdf8",
				radius: 5
			},
			{
				x: -88,
				y: s,
				z: s,
				label: "V8",
				color: "#38bdf8",
				radius: 5
			}
		].forEach((p) => points.push(p));
		[
			[0, 1],
			[1, 2],
			[2, 3],
			[3, 0],
			[4, 5],
			[5, 6],
			[6, 7],
			[7, 4],
			[0, 4],
			[1, 5],
			[2, 6],
			[3, 7]
		].forEach(([a, b]) => edges.push([
			a,
			b,
			"#38bdf8"
		]));
		const o = 96;
		const base = points.length;
		points.push({
			x: o,
			y: 0,
			z: 0,
			color: "#fbbf24",
			radius: 6,
			label: "Oct-X"
		});
		points.push({
			x: -96,
			y: 0,
			z: 0,
			color: "#fbbf24",
			radius: 6
		});
		points.push({
			x: 0,
			y: o,
			z: 0,
			color: "#fbbf24",
			radius: 6,
			label: "Oct-Y"
		});
		points.push({
			x: 0,
			y: -96,
			z: 0,
			color: "#fbbf24",
			radius: 6
		});
		points.push({
			x: 0,
			y: 0,
			z: o,
			color: "#fbbf24",
			radius: 6,
			label: "Oct-Z"
		});
		points.push({
			x: 0,
			y: 0,
			z: -96,
			color: "#fbbf24",
			radius: 6
		});
		[
			[0, 2],
			[0, 3],
			[0, 4],
			[0, 5],
			[1, 2],
			[1, 3],
			[1, 4],
			[1, 5],
			[2, 4],
			[2, 5],
			[3, 4],
			[3, 5]
		].forEach(([a, b]) => edges.push([
			base + a,
			base + b,
			"#fbbf24aa"
		]));
	} else {
		points.push({
			x: 0,
			y: 0,
			z: 0,
			label: "Nucleus",
			color: "#818cf8",
			radius: 30
		});
		points.push({
			x: 75,
			y: 20,
			z: 40,
			label: "Mitochondrion",
			color: "#f97316",
			radius: 13
		});
		points.push({
			x: -70,
			y: -30,
			z: 50,
			label: "Mitochondrion",
			color: "#f97316",
			radius: 12
		});
		points.push({
			x: 40,
			y: -70,
			z: -30,
			label: "Golgi Apparatus",
			color: "#22c55e",
			radius: 15
		});
		points.push({
			x: -55,
			y: 65,
			z: -35,
			label: "Vacuole",
			color: "#06b6d4",
			radius: 18
		});
		const ringCount = 24;
		const start = points.length;
		for (let i = 0; i < ringCount; i += 1) {
			const a = i / ringCount * Math.PI * 2;
			points.push({
				x: Math.cos(a) * 145,
				y: Math.sin(a) * 112,
				z: 0,
				radius: 0
			});
			if (i > 0) edges.push([
				start + i - 1,
				start + i,
				"#34d39988"
			]);
		}
		edges.push([
			start + ringCount - 1,
			start,
			"#34d39988"
		]);
	}
	return {
		points,
		edges
	};
}
var InteractiveLearningStudioView = ({ profile, syllabi, preselectedTopic, onSaveToNotes }) => {
	const [tab, setTab] = (0, import_react.useState)("3d");
	const [modelId, setModelId] = (0, import_react.useState)("solar");
	const [showLabels, setShowLabels] = (0, import_react.useState)(true);
	const [autoSpin, setAutoSpin] = (0, import_react.useState)(true);
	const [zoom, setZoom] = (0, import_react.useState)(1);
	const [pan, setPan] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	const rotRef = (0, import_react.useRef)({
		x: -.35,
		y: .4
	});
	const dragRef = (0, import_react.useRef)({
		active: false,
		mode: "rotate",
		lx: 0,
		ly: 0
	});
	const canvasRef = (0, import_react.useRef)(null);
	const [subject, setSubject] = (0, import_react.useState)(preselectedTopic?.subject || syllabi[0]?.subject || profile.subjects[0] || "Science");
	const [concept, setConcept] = (0, import_react.useState)(preselectedTopic?.concept || preselectedTopic?.chapter || "");
	const [explaining, setExplaining] = (0, import_react.useState)(false);
	const [explainOutput, setExplainOutput] = (0, import_react.useState)("");
	const [explainError, setExplainError] = (0, import_react.useState)(null);
	const [saveNotice, setSaveNotice] = (0, import_react.useState)(null);
	const activeModel = MODELS_3D.find((m) => m.id === modelId) || MODELS_3D[0];
	(0, import_react.useEffect)(() => {
		if (tab !== "3d") return;
		let raf = 0;
		let t = 0;
		const render = () => {
			const canvas = canvasRef.current;
			if (!canvas) return;
			const ctx = canvas.getContext("2d");
			if (!ctx) return;
			if (autoSpin && !dragRef.current.active) rotRef.current.y += .004;
			t += .015;
			const w = canvas.width;
			const h = canvas.height;
			ctx.fillStyle = "#050814";
			ctx.fillRect(0, 0, w, h);
			const grad = ctx.createRadialGradient(w / 2 + pan.x, h / 2 + pan.y, 10, w / 2 + pan.x, h / 2 + pan.y, 290);
			grad.addColorStop(0, "rgba(99, 102, 241, 0.22)");
			grad.addColorStop(1, "rgba(5, 8, 20, 0)");
			ctx.fillStyle = grad;
			ctx.fillRect(0, 0, w, h);
			const { points, edges } = buildModelGeometry(modelId, t);
			const rx = rotRef.current.x;
			const ry = rotRef.current.y;
			const cosX = Math.cos(rx);
			const sinX = Math.sin(rx);
			const cosY = Math.cos(ry);
			const sinY = Math.sin(ry);
			const fov = 460;
			const projected = points.map((p) => {
				const x1 = p.x * cosY - p.z * sinY;
				const z1 = p.x * sinY + p.z * cosY;
				const y2 = p.y * cosX - z1 * sinX;
				const z2 = p.y * sinX + z1 * cosX;
				const scale = fov / (fov + z2 + 240) * zoom;
				return {
					...p,
					sx: w / 2 + pan.x + x1 * scale,
					sy: h / 2 + pan.y + y2 * scale,
					scale,
					depth: z2
				};
			});
			for (const [a, b, stroke] of edges) {
				const pa = projected[a];
				const pb = projected[b];
				if (!pa || !pb) continue;
				ctx.beginPath();
				ctx.moveTo(pa.sx, pa.sy);
				ctx.lineTo(pb.sx, pb.sy);
				ctx.strokeStyle = stroke;
				ctx.lineWidth = 1.6;
				ctx.stroke();
			}
			const drawList = [...projected].sort((a, b) => b.depth - a.depth);
			for (const p of drawList) {
				if (!p.radius || p.radius <= 0) continue;
				const r = Math.max(2, p.radius * p.scale);
				ctx.beginPath();
				ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
				ctx.fillStyle = p.color || "#38bdf8";
				ctx.fill();
				if (showLabels && p.label) {
					ctx.font = "600 11px system-ui, sans-serif";
					ctx.fillStyle = "#f8fafc";
					ctx.fillText(p.label, p.sx + r + 5, p.sy + 4);
				}
			}
			raf = requestAnimationFrame(render);
		};
		raf = requestAnimationFrame(render);
		return () => cancelAnimationFrame(raf);
	}, [
		tab,
		modelId,
		showLabels,
		autoSpin,
		zoom,
		pan
	]);
	const handleResetView = () => {
		rotRef.current = {
			x: -.35,
			y: .4
		};
		setZoom(1);
		setPan({
			x: 0,
			y: 0
		});
	};
	const handleExplainVisual = async () => {
		const clean = concept.trim();
		if (!clean) {
			setExplainError("Enter a concept or chapter to generate a visual explanation.");
			return;
		}
		setExplaining(true);
		setExplainError(null);
		setSaveNotice(null);
		try {
			const data = await postAiJson("/api/ai/tutor", {
				message: `Provide a visual step-by-step concept demonstration for "${clean}" in ${subject} (Class ${profile.classLevel}, ${profile.board}). Include: 1) Real-life analogy, 2) ASCII/text diagram layout showing parts and flow, 3) Step-by-step mechanism, 4) One quick check question.`,
				classLevel: profile.classLevel,
				board: profile.board,
				language: profile.preferredLanguage,
				subject,
				mode: "explain",
				teachingStyle: "beginner"
			});
			setExplainOutput(data.reply || "");
		} catch (err) {
			setExplainError(err instanceof Error ? err.message : "Unable to generate visual explanation right now.");
		} finally {
			setExplaining(false);
		}
	};
	const handleSaveExplanation = async () => {
		if (!explainOutput || !onSaveToNotes) return;
		try {
			await onSaveToNotes({
				id: `int_note_${Date.now()}`,
				uid: profile.uid,
				title: `Visual Guide: ${concept || subject}`.slice(0, 120),
				subject,
				chapter: concept.slice(0, 100),
				type: "summary",
				content: explainOutput
			});
			setSaveNotice("Saved to your Personal Library / Notebook.");
		} catch (err) {
			setExplainError(err instanceof Error ? err.message : "Unable to save note.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Atom, { className: "w-6 h-6 text-indigo-500" }), "Interactive Learning Studio"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500 dark:text-slate-400",
					children: "Explore interactive 3D models, Physics/Chemistry/Biology simulations, concept diagrams, and AI visual explanations."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
					children: [
						[
							"3d",
							"3D Models",
							Box
						],
						[
							"labs",
							"Virtual Labs",
							FlaskConical
						],
						[
							"explainer",
							"Visual Concepts",
							Sparkles
						]
					].map(([id, label, Icon]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setTab(id),
						className: `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${tab === id ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5" }), label]
					}, id))
				})]
			}),
			tab === "3d" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid lg:grid-cols-12 gap-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-8 ss-glass-panel rounded-2xl p-3 sm:p-4 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: MODELS_3D.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setModelId(m.id);
									handleResetView();
								},
								className: `px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${modelId === m.id ? "bg-indigo-600 text-white" : "border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
								children: m.title
							}, m.id))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setZoom((z) => Math.min(2, z + .15)),
									className: "p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer",
									"aria-label": "Zoom in",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomIn, { className: "w-3.5 h-3.5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setZoom((z) => Math.max(.55, z - .15)),
									className: "p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer",
									"aria-label": "Zoom out",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomOut, { className: "w-3.5 h-3.5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowLabels((v) => !v),
									className: `p-1.5 rounded-lg border cursor-pointer ${showLabels ? "border-indigo-500 bg-indigo-500/15 text-indigo-400" : "border-slate-300 dark:border-slate-700"}`,
									"aria-label": "Toggle labels",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, { className: "w-3.5 h-3.5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setAutoSpin((v) => !v),
									className: `px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${autoSpin ? "border-emerald-500 bg-emerald-500/15 text-emerald-500" : "border-slate-300 dark:border-slate-700"}`,
									children: autoSpin ? "Spin On" : "Spin Off"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleResetView,
									className: "p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer",
									"aria-label": "Reset view",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" })
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative rounded-xl overflow-hidden ss-surface-3d",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
							ref: canvasRef,
							width: 760,
							height: 420,
							className: "w-full h-auto touch-none cursor-grab active:cursor-grabbing",
							onPointerDown: (e) => {
								e.currentTarget.setPointerCapture(e.pointerId);
								dragRef.current = {
									active: true,
									mode: e.shiftKey || e.button === 2 ? "pan" : "rotate",
									lx: e.clientX,
									ly: e.clientY
								};
							},
							onPointerMove: (e) => {
								if (!dragRef.current.active) return;
								const dx = e.clientX - dragRef.current.lx;
								const dy = e.clientY - dragRef.current.ly;
								dragRef.current.lx = e.clientX;
								dragRef.current.ly = e.clientY;
								if (dragRef.current.mode === "pan") setPan((p) => ({
									x: p.x + dx,
									y: p.y + dy
								}));
								else {
									rotRef.current.y += dx * .008;
									rotRef.current.x = Math.max(-1.4, Math.min(1.4, rotRef.current.x + dy * .008));
								}
							},
							onPointerUp: () => {
								dragRef.current.active = false;
							},
							onWheel: (e) => {
								e.preventDefault();
								setZoom((z) => Math.max(.55, Math.min(2, z - e.deltaY * 8e-4)));
							}
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute bottom-2 left-3 text-[10px] text-slate-300/80 flex items-center gap-1.5 bg-slate-950/70 px-2 py-1 rounded-md pointer-events-none",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Move, { className: "w-3 h-3" }), " Drag to rotate · Shift+Drag to pan · Scroll to zoom"]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-4 ss-glass-panel rounded-2xl p-5 space-y-4 h-fit",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] font-semibold text-indigo-500 uppercase tracking-wider",
							children: activeModel.subject
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5",
							children: activeModel.title
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
							children: activeModel.explanation
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3.5 h-3.5 text-emerald-500" }), " Learning Outcomes"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-300",
								children: activeModel.outcomes.map((o, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: o }, i))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceReadAloudBar, {
							text: `${activeModel.title}. ${activeModel.explanation} Learning outcomes: ${activeModel.outcomes.join(" ")}`,
							defaultLanguage: profile.preferredLanguage,
							compact: true
						})
					]
				})]
			}),
			tab === "labs" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-5 ss-surface-lab p-2 sm:p-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InteractiveStemSimulators, {})
			}),
			tab === "explainer" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5 ss-surface-learning p-2 sm:p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InteractiveConceptLab, {
					todayStr: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
					claims: []
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-indigo-500" }), "AI Visual Concept & Diagram Demonstration"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid sm:grid-cols-3 gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: subject,
									onChange: (e) => setSubject(e.target.value),
									className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs",
									children: Array.from(/* @__PURE__ */ new Set([
										...syllabi.map((s) => s.subject),
										...profile.subjects || [],
										"Science"
									])).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: s,
										children: s
									}, s))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: concept,
									onChange: (e) => setConcept(e.target.value),
									placeholder: "Enter concept (e.g. Photosynthesis, Ohm's Law)",
									className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: explaining,
									onClick: () => void handleExplainVisual(),
									className: "inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer",
									children: [explaining ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), explaining ? "Generating..." : "Demonstrate Visually"]
								})
							]
						}),
						explainError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300",
							children: explainError
						}),
						saveNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300",
							children: saveNotice
						}),
						explainOutput && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceReadAloudBar, {
									text: explainOutput,
									defaultLanguage: profile.preferredLanguage,
									compact: true
								}), onSaveToNotes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void handleSaveExplanation(),
									className: "inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), " Save to Library"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4 text-sm leading-relaxed",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: explainOutput })
							})]
						})
					]
				})]
			})
		]
	});
};
export { InteractiveLearningStudioView };
