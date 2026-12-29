import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Ht as LoaderCircle, L as Square, Ln as Compass, Mr as require_react, Nn as Download, T as Type, Tr as Atom, Tt as Minus, Wn as Circle, Xt as Layers, _ as VolumeX, at as Redo2, et as Save, ft as PenTool, gr as BookOpen, jn as Eraser, k as Trash2, l as require_jsx_runtime, lr as Briefcase, lt as Play, mt as Pause, nt as RotateCcw, ot as Printer, qn as CircleCheck, rn as Highlighter, sn as Grid3x3, v as Volume2, vn as FlaskConical, w as Undo2, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { R as fetchStudioTtsEntry, V as selectNaturalBrowserVoice, ht as postAiJson, yt as getTranslations } from "./index-5vbXhW2x.js";
import { t as FormattedStudyText } from "./FormattedStudyText-Cvvhp5Bb.js";
import { t as InteractiveStemSimulators } from "./InteractiveStemSimulators-CEZu-fE6.js";
// src/components/views/InteractiveEcosystemView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var INTEREST_OPTIONS = [
	"AI & Software Systems",
	"Medicine & Biotechnology",
	"Clean Energy & Engineering",
	"Physics, Space & Robotics",
	"Mathematics & Finance",
	"Architecture & Product Design",
	"Law, Civics & Public Policy",
	"Applied Trades & Entrepreneurship"
];
var TRACE_ALGORITHMS = {
	sum_n: {
		title: "Sum of First N Natural Numbers (Loop Accumulator)",
		code: [
			"total = 0",
			"for i from 1 to N:",
			"  total = total + i",
			"return total"
		]
	},
	euclid_gcd: {
		title: "Euclid's GCD Algorithm (Remainder Loop)",
		code: [
			"while b != 0:",
			"  rem = a % b",
			"  a = b; b = rem",
			"return a"
		]
	},
	factorial: {
		title: "Iterative Factorial N! Trace",
		code: [
			"ans = 1",
			"for k from 1 to N:",
			"  ans = ans * k",
			"return ans"
		]
	}
};
var InteractiveEcosystemView = ({ profile, syllabi, progressMap, exams, certificates, mistakeVault, onSaveToNotes }) => {
	const t = getTranslations(profile.preferredLanguage);
	const [activeTab, setActiveTab] = (0, import_react.useState)("whiteboard");
	const [notice, setNotice] = (0, import_react.useState)(null);
	const flashNotice = (0, import_react.useCallback)((msg) => {
		setNotice(msg);
		setTimeout(() => setNotice(null), 3200);
	}, []);
	const canvasRef = (0, import_react.useRef)(null);
	const snapshotBeforeShapeRef = (0, import_react.useRef)(null);
	const historyStackRef = (0, import_react.useRef)([]);
	const redoStackRef = (0, import_react.useRef)([]);
	const drawingRef = (0, import_react.useRef)(false);
	const startPtRef = (0, import_react.useRef)({
		x: 0,
		y: 0
	});
	const [tool, setTool] = (0, import_react.useState)("pen");
	const [textStamp, setTextStamp] = (0, import_react.useState)("E = mc²");
	const [brushColor, setBrushColor] = (0, import_react.useState)("#1e293b");
	const [brushSize, setBrushSize] = (0, import_react.useState)(3);
	const [showGrid, setShowGrid] = (0, import_react.useState)(true);
	const [wbSubject, setWbSubject] = (0, import_react.useState)(profile.subjects[0] || "Mathematics");
	const [wbPrompt, setWbPrompt] = (0, import_react.useState)("");
	const [wbLoading, setWbLoading] = (0, import_react.useState)(false);
	const [wbError, setWbError] = (0, import_react.useState)(null);
	const [wbFeedback, setWbFeedback] = (0, import_react.useState)(null);
	const initWhiteboardCanvas = (0, import_react.useCallback)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(0, 0, canvas.width, canvas.height);
		historyStackRef.current = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
		redoStackRef.current = [];
	}, []);
	(0, import_react.useEffect)(() => {
		if (activeTab === "whiteboard" && historyStackRef.current.length === 0) initWhiteboardCanvas();
	}, [activeTab, initWhiteboardCanvas]);
	const getCanvasPoint = (e) => {
		const canvas = canvasRef.current;
		if (!canvas) return {
			x: 0,
			y: 0
		};
		const rect = canvas.getBoundingClientRect();
		return {
			x: (e.clientX - rect.left) / Math.max(1, rect.width) * canvas.width,
			y: (e.clientY - rect.top) / Math.max(1, rect.height) * canvas.height
		};
	};
	const handlePointerDown = (e) => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		e.currentTarget.setPointerCapture(e.pointerId);
		const pt = getCanvasPoint(e);
		startPtRef.current = pt;
		if (tool === "text") {
			const stamp = textStamp.trim();
			if (!stamp) return;
			ctx.save();
			ctx.fillStyle = brushColor;
			ctx.font = `600 ${Math.max(18, brushSize * 5)}px system-ui, -apple-system, sans-serif`;
			ctx.textBaseline = "top";
			ctx.fillText(stamp.slice(0, 80), pt.x, pt.y);
			ctx.restore();
			redoStackRef.current = [];
			historyStackRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
			if (historyStackRef.current.length > 25) historyStackRef.current.shift();
			return;
		}
		drawingRef.current = true;
		redoStackRef.current = [];
		snapshotBeforeShapeRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
		if (tool === "pen" || tool === "highlighter" || tool === "eraser") {
			ctx.save();
			ctx.lineCap = "round";
			ctx.lineJoin = "round";
			ctx.globalAlpha = tool === "highlighter" ? .35 : 1;
			ctx.strokeStyle = tool === "eraser" ? "#ffffff" : brushColor;
			ctx.lineWidth = tool === "eraser" ? brushSize * 4 : tool === "highlighter" ? brushSize * 3.5 : brushSize;
			ctx.beginPath();
			ctx.moveTo(pt.x, pt.y);
			ctx.lineTo(pt.x + .01, pt.y + .01);
			ctx.stroke();
			ctx.restore();
		}
	};
	const handlePointerMove = (e) => {
		if (!drawingRef.current) return;
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		const pt = getCanvasPoint(e);
		if (tool === "pen" || tool === "highlighter" || tool === "eraser") {
			ctx.save();
			ctx.lineCap = "round";
			ctx.lineJoin = "round";
			ctx.globalAlpha = tool === "highlighter" ? .35 : 1;
			ctx.strokeStyle = tool === "eraser" ? "#ffffff" : brushColor;
			ctx.lineWidth = tool === "eraser" ? brushSize * 4 : tool === "highlighter" ? brushSize * 3.5 : brushSize;
			ctx.beginPath();
			ctx.moveTo(startPtRef.current.x, startPtRef.current.y);
			ctx.lineTo(pt.x, pt.y);
			ctx.stroke();
			ctx.restore();
			startPtRef.current = pt;
			return;
		}
		if (snapshotBeforeShapeRef.current) {
			ctx.putImageData(snapshotBeforeShapeRef.current, 0, 0);
			ctx.save();
			ctx.strokeStyle = brushColor;
			ctx.lineWidth = brushSize;
			ctx.lineCap = "round";
			const { x: sx, y: sy } = startPtRef.current;
			ctx.beginPath();
			if (tool === "line") {
				ctx.moveTo(sx, sy);
				ctx.lineTo(pt.x, pt.y);
			} else if (tool === "rect") ctx.rect(sx, sy, pt.x - sx, pt.y - sy);
			else if (tool === "circle") {
				const radius = Math.hypot(pt.x - sx, pt.y - sy);
				ctx.arc(sx, sy, radius, 0, Math.PI * 2);
			}
			ctx.stroke();
			ctx.restore();
		}
	};
	const handlePointerUp = () => {
		if (!drawingRef.current) return;
		drawingRef.current = false;
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (canvas && ctx) {
			historyStackRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
			if (historyStackRef.current.length > 25) historyStackRef.current.shift();
		}
	};
	const handleUndoWhiteboard = () => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx || historyStackRef.current.length <= 1) return;
		const popped = historyStackRef.current.pop();
		if (popped) redoStackRef.current.push(popped);
		const prev = historyStackRef.current[historyStackRef.current.length - 1];
		if (prev) ctx.putImageData(prev, 0, 0);
	};
	const handleRedoWhiteboard = () => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx || redoStackRef.current.length === 0) return;
		const next = redoStackRef.current.pop();
		if (!next) return;
		historyStackRef.current.push(next);
		ctx.putImageData(next, 0, 0);
	};
	const handleSaveBoardSnapshotNote = async () => {
		const content = [
			`Whiteboard Subject: ${wbSubject}`,
			wbPrompt.trim() ? `Question / Topic: ${wbPrompt.trim()}` : "",
			wbFeedback ? `AI Review Summary: ${wbFeedback.summary}\n${wbFeedback.correctedSolution || ""}` : "Tip: Use \"Analyze with AI\" on the right panel to attach full step-by-step feedback, or download the PNG drawing."
		].filter(Boolean).join("\n\n");
		await onSaveToNotes({
			id: `wb_snap_${Date.now()}`,
			uid: profile.uid,
			title: `Whiteboard · ${wbSubject}${wbPrompt.trim() ? ` — ${wbPrompt.trim().slice(0, 40)}` : ""}`,
			subject: wbSubject,
			type: "note",
			content
		});
		flashNotice("Whiteboard note saved to Personal Library.");
	};
	const handleDownloadWhiteboardPng = () => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const url = canvas.toDataURL("image/png");
		const a = document.createElement("a");
		a.href = url;
		a.download = `study-sphere-whiteboard-${Date.now()}.png`;
		a.click();
	};
	const handleAnalyzeWhiteboard = async () => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		setWbError(null);
		setWbLoading(true);
		try {
			const imageDataUrl = canvas.toDataURL("image/png");
			const result = await postAiJson("/api/ecosystem/whiteboard-analyze", {
				imageDataUrl,
				board: profile.board,
				classLevel: profile.classLevel,
				subject: wbSubject,
				language: profile.preferredLanguage,
				prompt: wbPrompt.trim() || void 0
			}, { timeoutMs: 36e3 });
			setWbFeedback(result);
		} catch (err) {
			setWbError(err instanceof Error ? err.message : "Unable to review whiteboard right now.");
		} finally {
			setWbLoading(false);
		}
	};
	const handleSaveWhiteboardAnalysisToNotes = async () => {
		if (!wbFeedback) return;
		const content = [
			`Detected Work: ${wbFeedback.detectedWork}`,
			`Summary: ${wbFeedback.summary}`,
			wbFeedback.stepFeedback.length > 0 ? `Steps:\n- ${wbFeedback.stepFeedback.join("\n- ")}` : "",
			wbFeedback.correctedSolution ? `Corrected Solution:\n${wbFeedback.correctedSolution}` : ""
		].filter(Boolean).join("\n\n");
		await onSaveToNotes({
			id: `wb_note_${Date.now()}`,
			uid: profile.uid,
			title: `Whiteboard Solution · ${wbSubject}`,
			subject: wbSubject,
			type: "note",
			content
		});
		flashNotice("Whiteboard review saved to My Notes.");
	};
	const [labSubTab, setLabSubTab] = (0, import_react.useState)("stem");
	const [projVelocity, setProjVelocity] = (0, import_react.useState)(28);
	const [projAngle, setProjAngle] = (0, import_react.useState)(45);
	const [projGravity, setProjGravity] = (0, import_react.useState)(9.8);
	const [projTime, setProjTime] = (0, import_react.useState)(0);
	const [projPlaying, setProjPlaying] = (0, import_react.useState)(false);
	const projMetrics = (0, import_react.useMemo)(() => {
		const rad = projAngle * Math.PI / 180;
		const vx = projVelocity * Math.cos(rad);
		const vy = projVelocity * Math.sin(rad);
		return {
			vx,
			vy,
			totalTime: 2 * vy / projGravity,
			maxHeight: vy * vy / (2 * projGravity),
			range: projVelocity * projVelocity * Math.sin(2 * rad) / projGravity
		};
	}, [
		projVelocity,
		projAngle,
		projGravity
	]);
	(0, import_react.useEffect)(() => {
		if (!projPlaying) return;
		let frameId = 0;
		let lastTs = performance.now();
		const tick = (now) => {
			const dt = Math.min(.05, (now - lastTs) / 1e3);
			lastTs = now;
			setProjTime((prev) => {
				const next = prev + dt;
				if (next >= projMetrics.totalTime) {
					setProjPlaying(false);
					return projMetrics.totalTime;
				}
				return next;
			});
			frameId = requestAnimationFrame(tick);
		};
		frameId = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frameId);
	}, [projPlaying, projMetrics.totalTime]);
	const projBallPos = (0, import_react.useMemo)(() => {
		const tNow = Math.min(projTime, projMetrics.totalTime);
		return {
			x: projMetrics.vx * tNow,
			y: Math.max(0, projMetrics.vy * tNow - .5 * projGravity * tNow * tNow)
		};
	}, [
		projTime,
		projMetrics,
		projGravity
	]);
	const canvas3dRef = (0, import_react.useRef)(null);
	const [shape3d, setShape3d] = (0, import_react.useState)("cube");
	const [rot3d, setRot3d] = (0, import_react.useState)({
		rx: .42,
		ry: .65
	});
	const [autoSpin3d, setAutoSpin3d] = (0, import_react.useState)(true);
	const drag3dRef = (0, import_react.useRef)({
		active: false,
		x: 0,
		y: 0
	});
	(0, import_react.useEffect)(() => {
		if (activeTab !== "labs" || labSubTab !== "studio3d" || !autoSpin3d) return;
		let id = 0;
		const spin = () => {
			setRot3d((prev) => ({
				rx: prev.rx,
				ry: prev.ry + .012
			}));
			id = requestAnimationFrame(spin);
		};
		id = requestAnimationFrame(spin);
		return () => cancelAnimationFrame(id);
	}, [
		activeTab,
		labSubTab,
		autoSpin3d
	]);
	(0, import_react.useEffect)(() => {
		if (activeTab !== "labs" || labSubTab !== "studio3d") return;
		const canvas = canvas3dRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		const w = canvas.width;
		const h = canvas.height;
		ctx.clearRect(0, 0, w, h);
		ctx.fillStyle = "#090d1f";
		ctx.fillRect(0, 0, w, h);
		const project = (pt) => {
			const [x0, y0, z0] = pt;
			const cy = Math.cos(rot3d.ry);
			const sy = Math.sin(rot3d.ry);
			const x1 = x0 * cy - z0 * sy;
			const z1 = x0 * sy + z0 * cy;
			const cx = Math.cos(rot3d.rx);
			const sx = Math.sin(rot3d.rx);
			const y2 = y0 * cx - z1 * sx;
			const z2 = y0 * sx + z1 * cx;
			const scale = 320 / (4.4 + z2);
			return [
				w / 2 + x1 * scale,
				h / 2 + y2 * scale,
				z2
			];
		};
		if (shape3d === "atom") {
			ctx.fillStyle = "#f59e0b";
			ctx.beginPath();
			ctx.arc(w / 2, h / 2, 13, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#ffffff";
			ctx.font = "bold 10px monospace";
			ctx.textAlign = "center";
			ctx.fillText("6p 6n", w / 2, h / 2 + 3);
			[{
				radius: .95,
				electrons: 2,
				tilt: .35,
				color: "#38bdf8"
			}, {
				radius: 1.55,
				electrons: 4,
				tilt: -.7,
				color: "#818cf8"
			}].forEach((shell, sIdx) => {
				ctx.strokeStyle = shell.color;
				ctx.globalAlpha = .5;
				ctx.lineWidth = 1.6;
				ctx.beginPath();
				for (let i = 0; i <= 64; i++) {
					const a = i / 64 * Math.PI * 2;
					const px = shell.radius * Math.cos(a);
					const py = shell.radius * Math.sin(a) * Math.cos(shell.tilt);
					const pz = shell.radius * Math.sin(a) * Math.sin(shell.tilt);
					const [sx, sy] = project([
						px,
						py,
						pz
					]);
					if (i === 0) ctx.moveTo(sx, sy);
					else ctx.lineTo(sx, sy);
				}
				ctx.stroke();
				ctx.globalAlpha = 1;
				for (let e = 0; e < shell.electrons; e++) {
					const phase = rot3d.ry * (sIdx === 0 ? 2.2 : 1.4) + e / shell.electrons * Math.PI * 2;
					const px = shell.radius * Math.cos(phase);
					const py = shell.radius * Math.sin(phase) * Math.cos(shell.tilt);
					const pz = shell.radius * Math.sin(phase) * Math.sin(shell.tilt);
					const [sx, sy] = project([
						px,
						py,
						pz
					]);
					ctx.fillStyle = "#34d399";
					ctx.beginPath();
					ctx.arc(sx, sy, 6, 0, Math.PI * 2);
					ctx.fill();
				}
			});
			return;
		}
		const g = {
			cube: {
				verts: [
					[
						-1,
						-1,
						-1
					],
					[
						1,
						-1,
						-1
					],
					[
						1,
						1,
						-1
					],
					[
						-1,
						1,
						-1
					],
					[
						-1,
						-1,
						1
					],
					[
						1,
						-1,
						1
					],
					[
						1,
						1,
						1
					],
					[
						-1,
						1,
						1
					]
				],
				edges: [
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
				]
			},
			tetrahedron: {
				verts: [
					[
						0,
						-1.25,
						0
					],
					[
						1.15,
						.85,
						.7
					],
					[
						-1.15,
						.85,
						.7
					],
					[
						0,
						.85,
						-1.2
					]
				],
				edges: [
					[0, 1],
					[0, 2],
					[0, 3],
					[1, 2],
					[2, 3],
					[3, 1]
				]
			},
			octahedron: {
				verts: [
					[
						0,
						-1.4,
						0
					],
					[
						1.2,
						0,
						0
					],
					[
						0,
						0,
						1.2
					],
					[
						-1.2,
						0,
						0
					],
					[
						0,
						0,
						-1.2
					],
					[
						0,
						1.4,
						0
					]
				],
				edges: [
					[0, 1],
					[0, 2],
					[0, 3],
					[0, 4],
					[5, 1],
					[5, 2],
					[5, 3],
					[5, 4],
					[1, 2],
					[2, 3],
					[3, 4],
					[4, 1]
				]
			}
		}[shape3d];
		const projected = g.verts.map(project);
		ctx.strokeStyle = "#38bdf8";
		ctx.lineWidth = 2.4;
		for (const [i, j] of g.edges) {
			const a = projected[i];
			const b = projected[j];
			ctx.beginPath();
			ctx.moveTo(a[0], a[1]);
			ctx.lineTo(b[0], b[1]);
			ctx.stroke();
		}
		projected.forEach(([px, py], idx) => {
			ctx.fillStyle = idx === 0 ? "#f59e0b" : "#818cf8";
			ctx.beginPath();
			ctx.arc(px, py, 5, 0, Math.PI * 2);
			ctx.fill();
		});
	}, [
		activeTab,
		labSubTab,
		rot3d,
		shape3d
	]);
	const shapeEulerStats = {
		cube: {
			label: "Cube (Hexahedron)",
			v: 8,
			e: 12,
			f: 6,
			note: "Euler check: 8 − 12 + 6 = 2"
		},
		tetrahedron: {
			label: "Regular Tetrahedron",
			v: 4,
			e: 6,
			f: 4,
			note: "Euler check: 4 − 6 + 4 = 2"
		},
		octahedron: {
			label: "Regular Octahedron",
			v: 6,
			e: 12,
			f: 8,
			note: "Euler check: 6 − 12 + 8 = 2"
		},
		atom: {
			label: "Carbon-12 Bohr Orbitals",
			v: 6,
			e: 6,
			f: 6,
			note: "2 inner K-shell + 4 outer L-shell valence electrons"
		}
	};
	const [billPrice, setBillPrice] = (0, import_react.useState)(1200);
	const [discountPct, setDiscountPct] = (0, import_react.useState)(15);
	const [gstPct, setGstPct] = (0, import_react.useState)(12);
	const [studentBillGuess, setStudentBillGuess] = (0, import_react.useState)("");
	const discountedPrice = billPrice * (1 - discountPct / 100);
	const gstAmount = discountedPrice * (gstPct / 100);
	const exactTotalBill = discountedPrice + gstAmount;
	const [vehicleSpeedKmh, setVehicleSpeedKmh] = (0, import_react.useState)(54);
	const [roadFriction, setRoadFriction] = (0, import_react.useState)(.7);
	const speedMs = vehicleSpeedKmh / 3.6;
	const reactionDist = speedMs * .75;
	const brakingDist = speedMs * speedMs / (2 * roadFriction * 9.8);
	const totalStoppingDist = reactionDist + brakingDist;
	const [traceAlgo, setTraceAlgo] = (0, import_react.useState)("sum_n");
	const [traceN, setTraceN] = (0, import_react.useState)(4);
	const [traceB, setTraceB] = (0, import_react.useState)(18);
	const [traceStepIdx, setTraceStepIdx] = (0, import_react.useState)(0);
	const traceFrames = (0, import_react.useMemo)(() => {
		const frames = [];
		if (traceAlgo === "sum_n") {
			let total = 0;
			frames.push({
				step: 0,
				line: "total = 0",
				state: {
					N: traceN,
					i: 0,
					total
				}
			});
			for (let i = 1; i <= traceN; i++) {
				total += i;
				frames.push({
					step: i,
					line: `total = total + ${i}`,
					state: {
						N: traceN,
						i,
						total
					}
				});
			}
			frames.push({
				step: frames.length,
				line: `return ${total}`,
				state: {
					N: traceN,
					total
				}
			});
		} else if (traceAlgo === "euclid_gcd") {
			let a = Math.max(1, traceN * 6);
			let b = Math.max(1, traceB);
			frames.push({
				step: 0,
				line: `Start a=${a}, b=${b}`,
				state: {
					a,
					b
				}
			});
			let guard = 0;
			while (b !== 0 && guard < 12) {
				const rem = a % b;
				a = b;
				b = rem;
				guard++;
				frames.push({
					step: guard,
					line: `rem=${rem} -> a=${a}, b=${b}`,
					state: {
						a,
						b,
						rem
					}
				});
			}
			frames.push({
				step: frames.length,
				line: `return GCD = ${a}`,
				state: { gcd: a }
			});
		} else {
			let ans = 1;
			frames.push({
				step: 0,
				line: "ans = 1",
				state: {
					N: traceN,
					k: 0,
					ans
				}
			});
			for (let k = 1; k <= traceN; k++) {
				ans *= k;
				frames.push({
					step: k,
					line: `ans = ans * ${k}`,
					state: {
						N: traceN,
						k,
						ans
					}
				});
			}
			frames.push({
				step: frames.length,
				line: `return ${ans}`,
				state: {
					N: traceN,
					ans
				}
			});
		}
		return frames;
	}, [
		traceAlgo,
		traceN,
		traceB
	]);
	const currentFrame = traceFrames[Math.min(traceStepIdx, traceFrames.length - 1)];
	const allChapterOptions = (0, import_react.useMemo)(() => {
		const list = [];
		for (const s of syllabi) for (const u of s.units) for (const ch of u.chapters) list.push({
			subject: s.subject,
			chapter: ch.title
		});
		return list;
	}, [syllabi]);
	const [storySubject, setStorySubject] = (0, import_react.useState)(profile.subjects[0] || syllabi[0]?.subject || "Science");
	const subjectChapters = (0, import_react.useMemo)(() => {
		const filtered = allChapterOptions.filter((c) => c.subject === storySubject);
		return filtered.length > 0 ? filtered : [{
			subject: storySubject,
			chapter: "Core Chapter Concepts"
		}];
	}, [allChapterOptions, storySubject]);
	const [storyChapter, setStoryChapter] = (0, import_react.useState)(subjectChapters[0]?.chapter || "");
	(0, import_react.useEffect)(() => {
		if (!subjectChapters.some((c) => c.chapter === storyChapter)) setStoryChapter(subjectChapters[0]?.chapter || "");
	}, [subjectChapters, storyChapter]);
	const [storyTopic, setStoryTopic] = (0, import_react.useState)("");
	const [storyTone, setStoryTone] = (0, import_react.useState)("everyday");
	const [storyLoading, setStoryLoading] = (0, import_react.useState)(false);
	const [storyError, setStoryError] = (0, import_react.useState)(null);
	const [storyData, setStoryData] = (0, import_react.useState)(null);
	const [showRecapAnswer, setShowRecapAnswer] = (0, import_react.useState)(false);
	const [speakingStory, setSpeakingStory] = (0, import_react.useState)(false);
	const storyAudioRef = (0, import_react.useRef)(null);
	const stopStorySpeech = (0, import_react.useCallback)(() => {
		if (storyAudioRef.current) {
			storyAudioRef.current.pause();
			storyAudioRef.current = null;
		}
		if ("speechSynthesis" in window) window.speechSynthesis.cancel();
		setSpeakingStory(false);
	}, []);
	(0, import_react.useEffect)(() => () => stopStorySpeech(), [stopStorySpeech]);
	const handleGenerateStory = async () => {
		setStoryError(null);
		setShowRecapAnswer(false);
		stopStorySpeech();
		setStoryLoading(true);
		try {
			const res = await postAiJson("/api/ecosystem/concept-story", {
				board: profile.board,
				classLevel: profile.classLevel,
				subject: storySubject,
				chapter: storyChapter || storySubject,
				topic: storyTopic.trim() || void 0,
				language: profile.preferredLanguage,
				storyTone
			});
			setStoryData(res);
		} catch (err) {
			setStoryError(err instanceof Error ? err.message : "Unable to generate concept story.");
		} finally {
			setStoryLoading(false);
		}
	};
	const handleSpeakStory = async () => {
		if (!storyData) return;
		if (speakingStory) {
			stopStorySpeech();
			return;
		}
		setSpeakingStory(true);
		const fullText = `${storyData.title}. ${storyData.hook} ${storyData.storyBody} Memory Trick: ${storyData.mnemonic}`;
		const ttsEntry = await fetchStudioTtsEntry(fullText, profile.preferredLanguage, 14e3, "Puck");
		if (ttsEntry) {
			const audio = new Audio(ttsEntry.blobUrl);
			storyAudioRef.current = audio;
			audio.onended = () => setSpeakingStory(false);
			audio.onerror = () => setSpeakingStory(false);
			await audio.play().catch(() => setSpeakingStory(false));
			return;
		}
		if ("speechSynthesis" in window) {
			const targetCode = {
				English: "en-IN",
				Hindi: "hi-IN",
				Telugu: "te-IN",
				Tamil: "ta-IN",
				Kannada: "kn-IN",
				Marathi: "mr-IN",
				Bengali: "bn-IN",
				Gujarati: "gu-IN",
				Malayalam: "ml-IN",
				Punjabi: "pa-IN",
				Odia: "or-IN"
			}[profile.preferredLanguage] || "en-IN";
			const utt = new SpeechSynthesisUtterance(fullText);
			utt.lang = targetCode;
			const voice = selectNaturalBrowserVoice(window.speechSynthesis.getVoices(), targetCode, "Puck");
			if (voice) utt.voice = voice;
			utt.onend = () => setSpeakingStory(false);
			utt.onerror = () => setSpeakingStory(false);
			window.speechSynthesis.speak(utt);
		} else setSpeakingStory(false);
	};
	const [selectedInterests, setSelectedInterests] = (0, import_react.useState)(["AI & Software Systems"]);
	const [careerStrengths, setCareerStrengths] = (0, import_react.useState)("");
	const [careerDream, setCareerDream] = (0, import_react.useState)("");
	const [careerLoading, setCareerLoading] = (0, import_react.useState)(false);
	const [careerError, setCareerError] = (0, import_react.useState)(null);
	const [careerData, setCareerData] = (0, import_react.useState)(null);
	const portfolioStats = (0, import_react.useMemo)(() => {
		const completedChapters = Object.values(progressMap).filter((p) => p.completed).length;
		const evaluatedExams = exams.filter((e) => e.evaluation || typeof e.percentage === "number");
		const avgExamPct = evaluatedExams.length > 0 ? Math.round(evaluatedExams.reduce((sum, e) => sum + (e.evaluation?.percentage ?? e.percentage ?? 0), 0) / evaluatedExams.length) : 0;
		const clearedMistakes = mistakeVault.filter((m) => m.status === "cleared").length;
		return {
			completedChapters,
			evaluatedCount: evaluatedExams.length,
			avgExamPct,
			clearedMistakes,
			totalMistakes: mistakeVault.length
		};
	}, [
		progressMap,
		exams,
		mistakeVault
	]);
	const handleGenerateCareer = async () => {
		setCareerError(null);
		setCareerLoading(true);
		try {
			const res = await postAiJson("/api/ecosystem/career-navigator", {
				board: profile.board,
				classLevel: profile.classLevel,
				language: profile.preferredLanguage,
				subjects: profile.subjects,
				interests: selectedInterests,
				strengths: careerStrengths.trim(),
				dreamGoal: careerDream.trim()
			});
			setCareerData(res);
		} catch (err) {
			setCareerError(err instanceof Error ? err.message : "Unable to generate career roadmap.");
		} finally {
			setCareerLoading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "w-6 h-6 text-indigo-500" }), t.sections.ecosystemTitle]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500 dark:text-slate-400 mt-0.5",
					children: t.sections.ecosystemDesc
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0",
					children: [
						{
							id: "whiteboard",
							label: "AI Whiteboard",
							icon: PenTool
						},
						{
							id: "labs",
							label: "Labs & 3D Studio",
							icon: Atom
						},
						{
							id: "story",
							label: "Story Studio",
							icon: BookOpen
						},
						{
							id: "career",
							label: "Career & Portfolio",
							icon: Briefcase
						}
					].map((tab) => {
						const Icon = tab.icon;
						const active = activeTab === tab.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab(tab.id),
							className: `min-h-[38px] inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${active ? "ss-btn-primary text-white shadow-xs" : "text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5" }), tab.label]
						}, tab.id);
					})
				})]
			}),
			notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300",
				children: notice
			}),
			activeTab === "whiteboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 xl:grid-cols-12 gap-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "xl:col-span-8 ss-glass-panel ss-surface-whiteboard rounded-2xl p-4 sm:p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap items-center gap-1.5",
									children: [
										{
											id: "pen",
											label: "Pen",
											icon: PenTool
										},
										{
											id: "highlighter",
											label: "Highlight",
											icon: Highlighter
										},
										{
											id: "line",
											label: "Line",
											icon: Minus
										},
										{
											id: "rect",
											label: "Box",
											icon: Square
										},
										{
											id: "circle",
											label: "Circle",
											icon: Circle
										},
										{
											id: "text",
											label: "Text/Eq",
											icon: Type
										},
										{
											id: "eraser",
											label: "Eraser",
											icon: Eraser
										}
									].map((item) => {
										const Icon = item.icon;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setTool(item.id),
											className: `min-h-[34px] inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${tool === item.id ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5" }), item.label]
										}, item.id);
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										[
											"#1e293b",
											"#4f46e5",
											"#059669",
											"#dc2626",
											"#d97706"
										].map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-label": `Select ink color ${col}`,
											onClick: () => setBrushColor(col),
											className: `w-6 h-6 rounded-full border-2 cursor-pointer ${brushColor === col ? "border-indigo-500 scale-110" : "border-white dark:border-slate-800"}`,
											style: { backgroundColor: col }
										}, col)),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400",
											children: ["Size", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "range",
												min: 1,
												max: 10,
												value: brushSize,
												onChange: (e) => setBrushSize(Number(e.target.value)),
												className: "w-16 accent-indigo-600"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setShowGrid((g) => !g),
											className: `min-h-[32px] inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${showGrid ? "border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid3x3, { className: "w-3.5 h-3.5" }), " Grid"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleUndoWhiteboard,
											className: "min-h-[32px] inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, { className: "w-3.5 h-3.5" }), " Undo"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleRedoWhiteboard,
											className: "min-h-[32px] inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Redo2, { className: "w-3.5 h-3.5" }), " Redo"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => void handleSaveBoardSnapshotNote(),
											className: "min-h-[32px] inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), " Save Note"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleDownloadWhiteboardPng,
											className: "min-h-[32px] inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), " PNG"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: initWhiteboardCanvas,
											className: "min-h-[32px] inline-flex items-center gap-1 rounded-lg border border-rose-500/35 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-300 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), " Clear"]
										})
									]
								}),
								tool === "text" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-semibold text-indigo-600 dark:text-indigo-300",
											children: "Tap board to stamp:"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: textStamp,
											onChange: (e) => setTextStamp(e.target.value),
											placeholder: "Type text or equation (e.g. x² + 2x + 1 = 0)",
											className: "flex-1 min-w-[200px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs"
										}),
										[
											"V = IR",
											"F = ma",
											"a² + b² = c²",
											"Δ = b² − 4ac"
										].map((eq) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setTextStamp(eq),
											className: "rounded-md border border-slate-300 dark:border-slate-700 px-2 py-0.5 text-[11px] font-mono hover:border-indigo-500 cursor-pointer",
											children: eq
										}, eq))
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden bg-white",
							children: [showGrid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pointer-events-none absolute inset-0 opacity-35",
								style: {
									backgroundImage: "linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)",
									backgroundSize: "28px 28px"
								}
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
								ref: canvasRef,
								width: 960,
								height: 520,
								onPointerDown: handlePointerDown,
								onPointerMove: handlePointerMove,
								onPointerUp: handlePointerUp,
								onPointerCancel: handlePointerUp,
								className: "w-full h-[360px] sm:h-[440px] touch-none cursor-crosshair block"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": "Whiteboard subject",
									value: wbSubject,
									onChange: (e) => setWbSubject(e.target.value),
									className: "min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-semibold",
									children: Array.from(/* @__PURE__ */ new Set([
										...profile.subjects,
										"Mathematics",
										"Physics",
										"Chemistry",
										"Biology"
									])).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: s,
										children: s
									}, s))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: wbPrompt,
									onChange: (e) => setWbPrompt(e.target.value),
									placeholder: "Ask AI about your board: e.g. Check my triangle proof or circuit diagram...",
									className: "flex-1 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: wbLoading,
									onClick: () => void handleAnalyzeWhiteboard(),
									className: "min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer disabled:opacity-50",
									children: [wbLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), wbLoading ? "Reading Board..." : "Check Whiteboard with AI"]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "xl:col-span-4 ss-glass-panel rounded-2xl p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base font-bold text-slate-900 dark:text-white",
								children: "AI Whiteboard Feedback"
							}), wbFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void handleSaveWhiteboardAnalysisToNotes(),
								className: "inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3 h-3" }), " Save Note"]
							})]
						}),
						wbError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200",
							children: wbError
						}),
						!wbFeedback && !wbLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-5 text-xs text-slate-500 dark:text-slate-400 space-y-2 leading-relaxed",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-slate-700 dark:text-slate-200",
								children: "How to use AI Smart Whiteboard"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Sketch an equation step-by-step, draw a ray diagram, circuit, or geometric figure with shapes/pen, then click",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Check Whiteboard with AI" }),
								" for real vision-guided feedback and hints."
							] })]
						}),
						wbFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3.5 space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400",
											children: ["Status: ", wbFeedback.verdict.replace("_", " ")]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-900 dark:text-white",
											children: wbFeedback.detectedWork
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-slate-600 dark:text-slate-300 leading-relaxed",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: wbFeedback.summary })
										})
									]
								}),
								wbFeedback.stepFeedback.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-slate-800 dark:text-slate-200",
										children: "Step Review"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300",
										children: wbFeedback.stepFeedback.map((step, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: step
										}) }, i))
									})]
								}),
								wbFeedback.hints.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-amber-800 dark:text-amber-200",
										children: "Guiding Hints"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "list-disc pl-4 space-y-1 text-amber-900 dark:text-amber-100",
										children: wbFeedback.hints.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: h }, i))
									})]
								}),
								wbFeedback.correctedSolution && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-emerald-800 dark:text-emerald-200",
										children: "Clean Solution Walkthrough"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-700 dark:text-slate-200 leading-relaxed",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: wbFeedback.correctedSolution })
									})]
								})
							]
						})
					]
				})]
			}),
			activeTab === "labs" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5 ss-surface-lab p-2 sm:p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							{
								id: "stem",
								label: "Optics, Circuits, Quadratics & pH"
							},
							{
								id: "projectile",
								label: "Projectile & Gravity Kinematics Lab"
							},
							{
								id: "studio3d",
								label: "3D Geometry & Atomic Viewport"
							},
							{
								id: "realworld",
								label: "Real-World Scenarios & Code Tracer"
							}
						].map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setLabSubTab(sub.id),
							className: `min-h-[38px] rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${labSubTab === sub.id ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200" : "border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300"}`,
							children: sub.label
						}, sub.id))
					}),
					labSubTab === "stem" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InteractiveStemSimulators, {}),
					labSubTab === "projectile" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-8 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-base font-bold text-slate-900 dark:text-white",
									children: "2D Projectile Trajectory Simulator"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											if (projTime >= projMetrics.totalTime) setProjTime(0);
											setProjPlaying((p) => !p);
										},
										className: "min-h-[34px] inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 text-xs font-semibold cursor-pointer",
										children: [projPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5" }), projPlaying ? "Pause" : "Launch"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setProjPlaying(false);
											setProjTime(0);
										},
										className: "min-h-[34px] inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-semibold cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), " Reset"]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-3",
								children: (() => {
									const worldW = Math.max(120, Math.ceil(projMetrics.range * 1.15));
									const worldH = Math.max(60, Math.ceil(projMetrics.maxHeight * 1.35));
									const mapX = (mx) => 44 + mx / worldW * 530;
									const mapY = (my) => 240 - my / worldH * 205;
									const pathPts = [];
									for (let i = 0; i <= 40; i++) {
										const ts = i / 40 * projMetrics.totalTime;
										const px = projMetrics.vx * ts;
										const py = Math.max(0, projMetrics.vy * ts - .5 * projGravity * ts * ts);
										pathPts.push(`${i === 0 ? "M" : "L"} ${mapX(px).toFixed(1)} ${mapY(py).toFixed(1)}`);
									}
									const bx = mapX(projBallPos.x);
									const by = mapY(projBallPos.y);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
										viewBox: "0 0 600 275",
										className: "w-full h-64",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
												x1: 44,
												y1: 240,
												x2: 580,
												y2: 240,
												stroke: "#475569",
												strokeWidth: 1.5
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
												x1: 44,
												y1: 24,
												x2: 44,
												y2: 240,
												stroke: "#475569",
												strokeWidth: 1.5
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
												x: 300,
												y: 264,
												fill: "#94a3b8",
												fontSize: "11",
												textAnchor: "middle",
												children: [
													"Horizontal Distance x (m) — Max Scale: ",
													worldW,
													" m"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
												x: 14,
												y: 135,
												fill: "#94a3b8",
												fontSize: "11",
												textAnchor: "middle",
												transform: "rotate(-90 14 135)",
												children: "Height y (m)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												d: pathPts.join(" "),
												fill: "none",
												stroke: "#38bdf8",
												strokeWidth: 2.2,
												strokeDasharray: "5 4"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
												cx: bx,
												cy: by,
												r: 8,
												fill: "#f59e0b",
												stroke: "#ffffff",
												strokeWidth: 2
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
												x: bx + 12,
												y: by - 8,
												fill: "#fbbf24",
												fontSize: "11",
												fontFamily: "monospace",
												children: [
													"(",
													projBallPos.x.toFixed(1),
													"m, ",
													projBallPos.y.toFixed(1),
													"m)"
												]
											})
										]
									});
								})()
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-4 space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between font-semibold mb-1 tabular-nums",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Initial Speed v₀" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [projVelocity, " m/s"] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: 10,
										max: 45,
										value: projVelocity,
										onChange: (e) => {
											setProjPlaying(false);
											setProjTime(0);
											setProjVelocity(Number(e.target.value));
										},
										className: "w-full accent-indigo-600"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between font-semibold mb-1 tabular-nums",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Launch Angle θ" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [projAngle, "°"] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: 15,
										max: 80,
										value: projAngle,
										onChange: (e) => {
											setProjPlaying(false);
											setProjTime(0);
											setProjAngle(Number(e.target.value));
										},
										className: "w-full accent-indigo-600"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-semibold mb-1",
										children: "Gravity Environment"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: projGravity,
										onChange: (e) => {
											setProjPlaying(false);
											setProjTime(0);
											setProjGravity(Number(e.target.value));
										},
										className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: 9.8,
												children: "Earth (g = 9.8 m/s²)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: 1.62,
												children: "Moon (g = 1.62 m/s²)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: 3.72,
												children: "Mars (g = 3.72 m/s²)"
											})
										]
									})] })
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3.5 space-y-2 text-xs tabular-nums",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-slate-900 dark:text-white",
										children: "Live Kinematics Telemetry"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-500",
											children: "Time of Flight T = 2v₀sinθ/g"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono font-bold",
											children: [projMetrics.totalTime.toFixed(2), " s"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-500",
											children: "Max Height H = v₀²sin²θ/(2g)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono font-bold",
											children: [projMetrics.maxHeight.toFixed(2), " m"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-500",
											children: "Horizontal Range R = v₀²sin(2θ)/g"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono font-bold",
											children: [projMetrics.range.toFixed(2), " m"]
										})]
									})
								]
							})]
						})]
					}),
					labSubTab === "studio3d" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-8 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-base font-bold text-slate-900 dark:text-white",
									children: "Interactive 3D Polyhedra & Atomic Orbitals (Drag to Rotate)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setAutoSpin3d((s) => !s),
									className: "rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-semibold cursor-pointer",
									children: autoSpin3d ? "Pause Auto-Spin" : "Enable Auto-Spin"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
								ref: canvas3dRef,
								width: 680,
								height: 340,
								onPointerDown: (e) => {
									drag3dRef.current = {
										active: true,
										x: e.clientX,
										y: e.clientY
									};
									setAutoSpin3d(false);
								},
								onPointerMove: (e) => {
									if (!drag3dRef.current.active) return;
									const dx = e.clientX - drag3dRef.current.x;
									const dy = e.clientY - drag3dRef.current.y;
									drag3dRef.current = {
										active: true,
										x: e.clientX,
										y: e.clientY
									};
									setRot3d((prev) => ({
										rx: prev.rx + dy * .01,
										ry: prev.ry + dx * .01
									}));
								},
								onPointerUp: () => {
									drag3dRef.current.active = false;
								},
								onPointerLeave: () => {
									drag3dRef.current.active = false;
								},
								className: "w-full h-72 rounded-xl border border-slate-700 cursor-grab active:cursor-grabbing touch-none"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-4 space-y-4 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-slate-800 dark:text-slate-200",
									children: "Select 3D Model"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [
										"cube",
										"tetrahedron",
										"octahedron",
										"atom"
									].map((kind) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShape3d(kind),
										className: `min-h-[38px] rounded-xl border px-3 py-2 font-semibold capitalize cursor-pointer ${shape3d === kind ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200" : "border-slate-300 dark:border-slate-700"}`,
										children: kind === "atom" ? "Carbon Atom" : kind
									}, kind))
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-4 space-y-2 tabular-nums",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-slate-900 dark:text-white",
										children: shapeEulerStats[shape3d].label
									}),
									shape3d !== "atom" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-3 gap-2 text-center pt-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-lg bg-slate-100 dark:bg-slate-900 p-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500",
													children: "Vertices"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-bold text-sm",
													children: shapeEulerStats[shape3d].v
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-lg bg-slate-100 dark:bg-slate-900 p-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500",
													children: "Edges"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-bold text-sm",
													children: shapeEulerStats[shape3d].e
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-lg bg-slate-100 dark:bg-slate-900 p-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500",
													children: "Faces"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-bold text-sm",
													children: shapeEulerStats[shape3d].f
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-slate-600 dark:text-slate-300 pt-1",
										children: shapeEulerStats[shape3d].note
									})
								]
							})]
						})]
					}),
					labSubTab === "realworld" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 lg:grid-cols-2 gap-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ss-glass-panel rounded-2xl p-5 space-y-5 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display text-base font-bold text-slate-900 dark:text-white",
									children: "Real-World Lab 1: Discount & GST Billing Challenge"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-slate-500 dark:text-slate-400 mt-0.5",
									children: "Apply discount first on Marked Price, then add GST % on the discounted selling price."
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-3 gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-slate-500 mb-1",
											children: "Price (₹)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: 100,
											max: 5e4,
											value: billPrice,
											onChange: (e) => setBillPrice(Math.max(1, Number(e.target.value))),
											className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 tabular-nums"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-slate-500 mb-1",
											children: "Discount (%)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: 0,
											max: 80,
											value: discountPct,
											onChange: (e) => setDiscountPct(Math.max(0, Math.min(80, Number(e.target.value)))),
											className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 tabular-nums"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-slate-500 mb-1",
											children: "GST (%)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: gstPct,
											onChange: (e) => setGstPct(Number(e.target.value)),
											className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 tabular-nums",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: 5,
													children: "5%"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: 12,
													children: "12%"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: 18,
													children: "18%"
												})
											]
										})] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										placeholder: "Enter final bill (₹)",
										value: studentBillGuess,
										onChange: (e) => setStudentBillGuess(e.target.value),
										className: "flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs tabular-nums"
									}), studentBillGuess && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold tabular-nums",
										children: Math.abs(Number(studentBillGuess) - exactTotalBill) <= .5 ? `Exact! ₹${exactTotalBill.toFixed(2)}` : `Expected ₹${exactTotalBill.toFixed(2)} (After Disc: ₹${discountedPrice.toFixed(2)} + GST ₹${gstAmount.toFixed(2)})`
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-display text-base font-bold text-slate-900 dark:text-white",
											children: "Real-World Lab 2: Vehicle Braking & Road Safety Physics"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between mb-1 tabular-nums",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Speed" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold",
													children: [
														vehicleSpeedKmh,
														" km/h (",
														speedMs.toFixed(1),
														" m/s)"
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "range",
												min: 20,
												max: 120,
												value: vehicleSpeedKmh,
												onChange: (e) => setVehicleSpeedKmh(Number(e.target.value)),
												className: "w-full accent-indigo-600"
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block mb-1",
												children: "Road Condition"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: roadFriction,
												onChange: (e) => setRoadFriction(Number(e.target.value)),
												className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: .7,
														children: "Dry Asphalt (μ = 0.70)"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: .4,
														children: "Monsoon Wet Road (μ = 0.40)"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: .18,
														children: "Slippery Gravel / Ice (μ = 0.18)"
													})
												]
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3 space-y-1 tabular-nums",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Reaction Distance (0.75s): ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [reactionDist.toFixed(1), " m"] })] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Braking Distance v²/(2μg): ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [brakingDist.toFixed(1), " m"] })] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-indigo-600 dark:text-indigo-300 font-bold",
													children: [
														"Total Stopping Distance: ",
														totalStoppingDist.toFixed(1),
														" m"
													]
												})
											]
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ss-glass-panel rounded-2xl p-5 space-y-4 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display text-base font-bold text-slate-900 dark:text-white",
									children: "Safe Algorithm & Loop Dry-Run Tracer"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-slate-500 dark:text-slate-400 mt-0.5",
									children: "Step through loop iterations line-by-line and inspect live variable memory states safely."
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										"aria-label": "Choose algorithm to trace",
										value: traceAlgo,
										onChange: (e) => {
											setTraceAlgo(e.target.value);
											setTraceStepIdx(0);
										},
										className: "sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "sum_n",
												children: "Sum of 1..N Loop"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "euclid_gcd",
												children: "Euclid GCD Remainder"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "factorial",
												children: "Factorial N! Loop"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 1,
										max: 8,
										"aria-label": "Input N",
										value: traceN,
										onChange: (e) => {
											setTraceN(Math.max(1, Math.min(8, Number(e.target.value) || 1)));
											setTraceStepIdx(0);
										},
										className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 tabular-nums"
									})]
								}),
								traceAlgo === "euclid_gcd" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-500",
										children: "Second number b:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 1,
										max: 99,
										value: traceB,
										onChange: (e) => {
											setTraceB(Math.max(1, Math.min(99, Number(e.target.value) || 1)));
											setTraceStepIdx(0);
										},
										className: "w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 tabular-nums"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
									className: "rounded-xl bg-slate-950 text-sky-300 p-3.5 font-mono text-[11px] leading-relaxed overflow-x-auto",
									children: TRACE_ALGORITHMS[traceAlgo].code.join("\n")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-semibold tabular-nums",
										children: [
											"Step ",
											traceStepIdx + 1,
											" / ",
											traceFrames.length,
											":",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
												className: "text-indigo-600 dark:text-indigo-300",
												children: currentFrame?.line
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: traceStepIdx === 0,
											onClick: () => setTraceStepIdx((s) => Math.max(0, s - 1)),
											className: "rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 font-semibold disabled:opacity-40 cursor-pointer",
											children: "Prev"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: traceStepIdx >= traceFrames.length - 1,
											onClick: () => setTraceStepIdx((s) => Math.min(traceFrames.length - 1, s + 1)),
											className: "rounded-lg bg-indigo-600 text-white px-3 py-1 font-semibold disabled:opacity-40 cursor-pointer",
											children: "Next Step"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-3 gap-2",
									children: currentFrame && Object.entries(currentFrame.state).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-lg border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 p-2.5 text-center tabular-nums",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[11px] text-slate-500",
											children: k
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-mono font-bold text-sm text-slate-900 dark:text-white",
											children: v
										})]
									}, k))
								})
							]
						})]
					})
				]
			}),
			activeTab === "story" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-2xl p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 md:grid-cols-4 gap-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-slate-500 mb-1",
									children: "Subject"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: storySubject,
									onChange: (e) => setStorySubject(e.target.value),
									className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-medium",
									children: Array.from(/* @__PURE__ */ new Set([...profile.subjects, ...syllabi.map((s) => s.subject)])).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: s,
										children: s
									}, s))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-slate-500 mb-1",
									children: "Syllabus Chapter"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: storyChapter,
									onChange: (e) => setStoryChapter(e.target.value),
									className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-medium",
									children: subjectChapters.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c.chapter,
										children: c.chapter
									}, c.chapter))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-slate-500 mb-1",
									children: "Story Style"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: storyTone,
									onChange: (e) => setStoryTone(e.target.value),
									className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-medium",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "everyday",
											children: "Everyday Life Story"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "detective",
											children: "Mystery Detective"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "adventure",
											children: "Expedition Adventure"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "comic_dialogue",
											children: "Friendly Dialogue"
										})
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-slate-500 mb-1",
									children: "Optional Focus Topic"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: storyTopic,
									onChange: (e) => setStoryTopic(e.target.value),
									placeholder: "e.g. Ohm's Law / Mitosis",
									className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: storyLoading,
								onClick: () => void handleGenerateStory(),
								className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50",
								children: [storyLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), storyLoading ? "Crafting Syllabus Story..." : "Create Concept Story & Mnemonic"]
							}), storyData && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void handleSpeakStory(),
								className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold cursor-pointer",
								children: [speakingStory ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-4 h-4 text-rose-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4 text-indigo-500" }), speakingStory ? "Stop Audio" : "Read Story Aloud"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: async () => {
									await onSaveToNotes({
										id: `story_${Date.now()}`,
										uid: profile.uid,
										title: `Story: ${storyData.title}`,
										subject: storySubject,
										chapter: storyChapter,
										type: "summary",
										content: `${storyData.hook}\n\n${storyData.storyBody}\n\nMemory Trick: ${storyData.mnemonic}`
									});
									flashNotice("Concept story saved to My Notes.");
								},
								className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-4 h-4 text-emerald-500" }), "Save to Notes"]
							})] })]
						}),
						storyError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200",
							children: storyError
						})
					]
				}), storyData && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:col-span-8 ss-glass-panel rounded-2xl p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-xl font-bold text-slate-900 dark:text-white",
								children: storyData.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium text-indigo-600 dark:text-indigo-300 mt-1",
								children: storyData.hook
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: storyData.storyBody })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2",
								children: storyData.storyboardBeats.map((beat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3.5 text-xs space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-bold text-slate-900 dark:text-white",
											children: [
												"Scene ",
												beat.beatNumber,
												": ",
												beat.sceneTitle
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-slate-500 dark:text-slate-400",
											children: ["Visual: ", beat.visualCue]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-emerald-700 dark:text-emerald-300 font-medium",
											children: ["Takeaway: ", beat.conceptTakeaway]
										})
									]
								}, beat.beatNumber))
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "lg:col-span-4 space-y-4 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ss-glass-panel rounded-2xl p-4 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-slate-900 dark:text-white",
									children: "Memory Hook / Mnemonic"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-medium text-amber-700 dark:text-amber-300 leading-relaxed",
									children: storyData.mnemonic
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ss-glass-panel rounded-2xl p-4 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-semibold text-slate-900 dark:text-white flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-500" }), "Verified Syllabus Facts Locked"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300",
									children: storyData.syllabiFactsLocked.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: f }, i))
								})]
							}),
							storyData.quickRecapQuestion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ss-glass-panel rounded-2xl p-4 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-slate-900 dark:text-white",
										children: "Quick Recall Check"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-slate-700 dark:text-slate-200",
										children: storyData.quickRecapQuestion.question
									}),
									!showRecapAnswer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowRecapAnswer(true),
										className: "rounded-lg bg-indigo-600 text-white px-3 py-1.5 font-semibold cursor-pointer",
										children: "Reveal Answer"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-medium text-emerald-700 dark:text-emerald-300",
										children: storyData.quickRecapQuestion.answer
									})
								]
							})
						]
					})]
				})]
			}),
			activeTab === "career" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5 ss-surface-career p-2 sm:p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-5 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base font-bold text-slate-900 dark:text-white",
								children: "Verified Student Skill & Learning Portfolio"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: [
									profile.displayName,
									" · Class ",
									profile.classLevel,
									" (",
									profile.board,
									") · Level ",
									profile.level,
									" (",
									profile.xp,
									" XP)"
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => window.print(),
								className: "no-print min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), "Print / Save Portfolio PDF"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-500",
										children: "Chapters Mastered"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-bold text-slate-900 dark:text-white mt-0.5",
										children: portfolioStats.completedChapters
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-500",
										children: "Evaluated Exams Avg"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-bold text-slate-900 dark:text-white mt-0.5",
										children: portfolioStats.evaluatedCount > 0 ? `${portfolioStats.avgExamPct}%` : "No exams yet"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-500",
										children: "Mistakes Cleared"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-lg font-bold text-slate-900 dark:text-white mt-0.5",
										children: [
											portfolioStats.clearedMistakes,
											" / ",
											portfolioStats.totalMistakes
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-500",
										children: "Earned Certificates"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-bold text-slate-900 dark:text-white mt-0.5",
										children: certificates.length
									})]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "w-4 h-4 text-indigo-500" }), "AI Career & Skill Pathway Navigator"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: "Select interests to explore honest stream choices, skill gaps, school mini-projects, and entrance paths."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: INTEREST_OPTIONS.map((interest) => {
									const picked = selectedInterests.includes(interest);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setSelectedInterests((prev) => picked ? prev.filter((i) => i !== interest) : [...prev, interest].slice(0, 6)),
										className: `min-h-[34px] rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${picked ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
										children: interest
									}, interest);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 md:grid-cols-2 gap-3 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-slate-500 mb-1",
									children: "Your Strengths / Favourite Subjects"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: careerStrengths,
									onChange: (e) => setCareerStrengths(e.target.value),
									placeholder: "e.g. Problem solving, drawing diagrams, explaining science to friends",
									className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-slate-500 mb-1",
									children: "Curiosity or Dream Goal (Optional)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: careerDream,
									onChange: (e) => setCareerDream(e.target.value),
									placeholder: "e.g. Renewable energy engineer / Doctor / Game developer",
									className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: careerLoading,
								onClick: () => void handleGenerateCareer(),
								className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50",
								children: [careerLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "w-4 h-4" }), careerLoading ? "Building Realistic Roadmap..." : "Explore Career Pathways"]
							}),
							careerError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200",
								children: careerError
							})
						]
					}),
					careerData && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "ss-glass-panel rounded-2xl p-5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed",
								children: careerData.overview
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 lg:grid-cols-3 gap-4",
								children: careerData.pathways.map((path, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "ss-glass-panel rounded-2xl p-5 space-y-3 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px] font-semibold text-indigo-600 dark:text-indigo-300",
												children: path.streamFit
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-display text-base font-bold text-slate-900 dark:text-white mt-0.5",
												children: path.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-slate-600 dark:text-slate-300 mt-1 leading-relaxed",
												children: path.whyItFitsYou
											})
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-800 dark:text-slate-200",
											children: "Key Subjects"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-slate-600 dark:text-slate-400",
											children: path.keySubjectsNeeded.join(" · ")
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-800 dark:text-slate-200",
											children: "Exams & Entry Paths"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-slate-600 dark:text-slate-400",
											children: path.entranceExamsOrPaths.join(" · ")
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-800 dark:text-slate-200",
											children: "Skill Gaps to Build"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "list-disc pl-4 text-slate-600 dark:text-slate-400",
											children: path.skillGapsToBuild.map((gap, gi) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: gap }, gi))
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-semibold text-emerald-800 dark:text-emerald-200",
												children: "School Mini-Project"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-slate-700 dark:text-slate-200",
												children: path.miniProjectForSchool
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-800 dark:text-slate-200",
											children: "12-Month Roadmap"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-slate-600 dark:text-slate-400 leading-relaxed",
											children: path.timeline12Months
										})] })
									]
								}, idx))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ss-glass-panel rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-slate-900 dark:text-white mb-1.5",
									children: "Next 7 Days Action Steps"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300",
									children: careerData.next7DaysAction.map((act, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: act }, i))
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-amber-900 dark:text-amber-100 leading-relaxed",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold mb-1",
										children: "Important Realism & Verification Notice"
									}), careerData.honestyDisclaimer]
								})]
							})
						]
					})
				]
			})
		]
	});
};
export { InteractiveEcosystemView };
