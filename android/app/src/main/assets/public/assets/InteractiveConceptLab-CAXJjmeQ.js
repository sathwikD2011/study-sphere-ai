import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Bn as Clock, Dn as Eye, E as Trophy, Mr as require_react, U as Sigma, l as require_jsx_runtime, nt as RotateCcw, qn as CircleCheck, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { r as playClickSound, u as playVictorySound } from "./gameAudio-rcH9TKOE.js";
// src/components/InteractiveConceptLab.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var LAB_MODES = [
	{
		id: "optics",
		label: "Optics Ray Lab",
		subject: "Science",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" })
	},
	{
		id: "quadratic",
		label: "Quadratic Explorer",
		subject: "Mathematics",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sigma, { className: "w-3.5 h-3.5" })
	},
	{
		id: "clock",
		label: "Clock & Logic Spark",
		subject: "Reasoning",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" })
	}
];
var InteractiveConceptLab = ({ todayStr, claims, onClaimQuestXp, onAskTutorAboutConcept }) => {
	const [mode, setMode] = (0, import_react.useState)("optics");
	const [localClaimed, setLocalClaimed] = (0, import_react.useState)({});
	const [claimingXp, setClaimingXp] = (0, import_react.useState)(false);
	const [lensType, setLensType] = (0, import_react.useState)("convex");
	const [focalMag, setFocalMag] = (0, import_react.useState)(20);
	const [objectMag, setObjectMag] = (0, import_react.useState)(40);
	const [quadA, setQuadA] = (0, import_react.useState)(1);
	const [quadB, setQuadB] = (0, import_react.useState)(-4);
	const [quadC, setQuadC] = (0, import_react.useState)(3);
	const [clockHour, setClockHour] = (0, import_react.useState)(3);
	const [clockMinute, setClockMinute] = (0, import_react.useState)(30);
	const optics = (0, import_react.useMemo)(() => {
		const f = lensType === "convex" ? focalMag : -focalMag;
		const u = -objectMag;
		const denom = f + u;
		const atFocus = Math.abs(denom) < .05;
		const v = atFocus ? null : f * u / denom;
		return {
			f,
			u,
			v,
			m: v !== null ? v / u : null,
			atFocus,
			natureLabel: atFocus ? "AT INFINITY (PARALLEL RAYS)" : v !== null && v > 0 ? "REAL & INVERTED" : "VIRTUAL & ERECT",
			targetMatched: lensType === "convex" && focalMag === 20 && objectMag === 40
		};
	}, [
		lensType,
		focalMag,
		objectMag
	]);
	const quadratic = (0, import_react.useMemo)(() => {
		const a = quadA === 0 ? .5 : quadA;
		const b = quadB;
		const c = quadC;
		const disc = b * b - 4 * a * c;
		const vertexX = -b / (2 * a);
		const vertexY = c - b * b / (4 * a);
		const roots = disc > .001 ? [(-b - Math.sqrt(disc)) / (2 * a), (-b + Math.sqrt(disc)) / (2 * a)].sort((p, q) => p - q) : Math.abs(disc) <= .001 ? [vertexX] : [];
		const natureLabel = disc > .001 ? "2 DISTINCT REAL ROOTS" : Math.abs(disc) <= .001 ? "EQUAL REAL ROOTS (D = 0)" : "NO REAL ROOTS (D < 0)";
		const toSvgX = (x) => 300 + x * 32;
		const toSvgY = (y) => 160 - y * 13;
		const pts = [];
		for (let x = -8; x <= 8; x += .25) {
			const y = a * x * x + b * x + c;
			if (y >= -12 && y <= 12) pts.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
		}
		const targetMatched = Math.abs(vertexX - 2) < .05 && Math.abs(vertexY + 1) < .05 && a > 0;
		return {
			a,
			b,
			c,
			disc,
			vertexX,
			vertexY,
			roots,
			natureLabel,
			pathPts: pts.join(" "),
			toSvgX,
			toSvgY,
			targetMatched
		};
	}, [
		quadA,
		quadB,
		quadC
	]);
	const clock = (0, import_react.useMemo)(() => {
		const hAngle = (clockHour % 12 + clockMinute / 60) * 30;
		const mAngle = clockMinute * 6;
		const rawDiff = Math.abs(hAngle - mAngle);
		const smallerAngle = Math.min(rawDiff, 360 - rawDiff);
		const reflexAngle = 360 - smallerAngle;
		const targetMatched = Math.abs(smallerAngle - 75) < .01 || Math.abs(smallerAngle - 90) < .01;
		const polar = (deg, r) => {
			const rad = (deg - 90) * Math.PI / 180;
			return {
				x: 300 + r * Math.cos(rad),
				y: 160 + r * Math.sin(rad)
			};
		};
		return {
			hAngle,
			mAngle,
			smallerAngle,
			reflexAngle,
			hTip: polar(hAngle, 68),
			mTip: polar(mAngle, 98),
			polar,
			targetMatched
		};
	}, [clockHour, clockMinute]);
	const activeClaimKey = `lab_spark_${mode}_${todayStr}`;
	const isChallengeClaimed = Boolean(localClaimed[activeClaimKey]) || claims.some((c) => c.claimKey === activeClaimKey);
	const isTargetMatched = mode === "optics" ? optics.targetMatched : mode === "quadratic" ? quadratic.targetMatched : clock.targetMatched;
	const handleClaimChallenge = async () => {
		if (isChallengeClaimed || !isTargetMatched || claimingXp) return;
		setClaimingXp(true);
		try {
			if (onClaimQuestXp) {
				const res = await onClaimQuestXp(activeClaimKey, 15, "deep_thinker");
				if (res && typeof res === "object" && res.awarded === false) return;
			}
			playVictorySound();
			setLocalClaimed((prev) => ({
				...prev,
				[activeClaimKey]: true
			}));
		} finally {
			setClaimingXp(false);
		}
	};
	const handleResetMode = () => {
		playClickSound();
		if (mode === "optics") {
			setLensType("convex");
			setFocalMag(20);
			setObjectMag(40);
		} else if (mode === "quadratic") {
			setQuadA(1);
			setQuadB(-4);
			setQuadC(3);
		} else {
			setClockHour(3);
			setClockMinute(30);
		}
	};
	const handleAskTutor = () => {
		if (!onAskTutorAboutConcept) return;
		if (mode === "optics") onAskTutorAboutConcept("Science", `Explain the thin lens ray diagram when f = ${optics.f} cm and u = ${optics.u} cm. Why is v = ${optics.v !== null ? `${optics.v.toFixed(1)} cm` : "infinity"} (${optics.natureLabel})? Give step-by-step board exam derivation.`);
		else if (mode === "quadratic") onAskTutorAboutConcept("Mathematics", `Explain the parabola ${quadratic.a}x² + (${quadratic.b})x + (${quadratic.c}) = 0: show discriminant D = ${quadratic.disc.toFixed(1)}, vertex (${quadratic.vertexX.toFixed(2)}, ${quadratic.vertexY.toFixed(2)}), and how to find its roots for full board marks.`);
		else onAskTutorAboutConcept("Reasoning", `Show the step-by-step clock angle formula |30H − 5.5M| at ${clockHour}:${String(clockMinute).padStart(2, "0")} giving ${clock.smallerAngle.toFixed(1)}°, plus two similar Reasoning MCQs.`);
	};
	const scale = 3.2;
	const objX = 300 + optics.u * scale;
	const objH = 44;
	const imgX = optics.v !== null ? Math.max(24, Math.min(576, 300 + optics.v * scale)) : null;
	const rawImgH = optics.m !== null ? -optics.m * objH : 0;
	const clampedImgH = Math.max(-96, Math.min(96, rawImgH));
	const focusRightX = 300 + optics.f * scale;
	const focusLeftX = 300 - optics.f * scale;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col md:flex-row md:items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "font-display text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-indigo-500 shrink-0" }), "Interactive Concept Discovery Lab"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5",
				children: "Manipulate live Physics, Mathematics & Reasoning models — verify the challenge to earn +15 XP daily."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950/80 p-1",
				children: LAB_MODES.map((m) => {
					const active = mode === m.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							playClickSound();
							setMode(m.id);
						},
						className: `min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${active ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800/70"}`,
						children: [m.icon, m.label]
					}, m.id);
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 lg:grid-cols-12 gap-5 items-start",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:col-span-7 relative rounded-xl border border-slate-800 bg-[#080d1e] overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 600 320",
					className: "w-full h-auto block select-none",
					role: "img",
					"aria-label": mode === "optics" ? "Interactive thin lens optics ray diagram" : mode === "quadratic" ? "Interactive quadratic parabola plot" : "Interactive analog clock angle diagram",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pattern", {
							id: "lab-grid",
							width: "30",
							height: "30",
							patternUnits: "userSpaceOnUse",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M 30 0 L 0 0 0 30",
								fill: "none",
								stroke: "rgba(148,163,184,0.08)",
								strokeWidth: "1"
							})
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							width: "600",
							height: "320",
							fill: "#080d1e"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							width: "600",
							height: "320",
							fill: "url(#lab-grid)"
						}),
						mode === "optics" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "20",
								y1: "160",
								x2: "580",
								y2: "160",
								stroke: "#64748b",
								strokeWidth: "1.5",
								strokeDasharray: "4 4"
							}),
							[
								{
									x: 300 - 2 * Math.abs(optics.f) * scale,
									label: "2F₁"
								},
								{
									x: 300 - Math.abs(optics.f) * scale,
									label: "F₁"
								},
								{
									x: 300 + Math.abs(optics.f) * scale,
									label: "F₂"
								},
								{
									x: 300 + 2 * Math.abs(optics.f) * scale,
									label: "2F₂"
								}
							].map((pt) => pt.x > 25 && pt.x < 575 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: pt.x,
								cy: "160",
								r: "3",
								fill: "#94a3b8"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								x: pt.x,
								y: "177",
								textAnchor: "middle",
								fill: "#94a3b8",
								fontSize: "11",
								fontFamily: "monospace",
								children: pt.label
							})] }, pt.label) : null),
							lensType === "convex" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M 300 45 Q 320 160 300 275 Q 280 160 300 45 Z",
								fill: "rgba(56,189,248,0.18)",
								stroke: "#38bdf8",
								strokeWidth: "2"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M 288 45 Q 302 160 288 275 L 312 275 Q 298 160 312 45 Z",
								fill: "rgba(56,189,248,0.18)",
								stroke: "#38bdf8",
								strokeWidth: "2"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "300",
								y1: "38",
								x2: "300",
								y2: "282",
								stroke: "#38bdf8",
								strokeWidth: "1",
								strokeOpacity: "0.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								x: "300",
								y: "28",
								textAnchor: "middle",
								fill: "#7dd3fc",
								fontSize: "11",
								fontWeight: "600",
								children: lensType === "convex" ? "Convex Lens (+f)" : "Concave Lens (−f)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: objX,
								y1: "160",
								x2: objX,
								y2: 116,
								stroke: "#f59e0b",
								strokeWidth: "3"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
								points: `${objX},108 ${objX - 5},118 ${objX + 5},118`,
								fill: "#f59e0b"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								x: objX,
								y: 103,
								textAnchor: "middle",
								fill: "#fbbf24",
								fontSize: "11",
								fontWeight: "600",
								children: "Object"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: objX,
								y1: 116,
								x2: "300",
								y2: 116,
								stroke: "#34d399",
								strokeWidth: "1.8"
							}),
							optics.atFocus ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "300",
								y1: 116,
								x2: "575",
								y2: 160 + 275 * (objH / (focusRightX - 300)),
								stroke: "#34d399",
								strokeWidth: "1.8"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: objX,
								y1: 116,
								x2: "575",
								y2: 160 + 275 * (objH / (300 - objX)),
								stroke: "#a78bfa",
								strokeWidth: "1.8"
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: imgX !== null && optics.v !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								optics.v > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "300",
									y1: 116,
									x2: imgX,
									y2: 160 - clampedImgH,
									stroke: "#34d399",
									strokeWidth: "1.8"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: objX,
									y1: 116,
									x2: imgX,
									y2: 160 - clampedImgH,
									stroke: "#a78bfa",
									strokeWidth: "1.8"
								})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: "300",
										y1: 116,
										x2: imgX,
										y2: 160 - clampedImgH,
										stroke: "#34d399",
										strokeWidth: "1.5",
										strokeDasharray: "5 4"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: "300",
										y1: 116,
										x2: "565",
										y2: 116 + (116 - (160 - clampedImgH)) / (300 - imgX) * 265,
										stroke: "#34d399",
										strokeWidth: "1.8"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: objX,
										y1: 116,
										x2: "555",
										y2: 160 + 255 * (objH / (300 - objX)),
										stroke: "#a78bfa",
										strokeWidth: "1.8"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: "300",
										y1: "160",
										x2: imgX,
										y2: 160 - clampedImgH,
										stroke: "#a78bfa",
										strokeWidth: "1.5",
										strokeDasharray: "5 4"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: imgX,
									y1: "160",
									x2: imgX,
									y2: 160 - clampedImgH,
									stroke: "#fb7185",
									strokeWidth: "3",
									strokeDasharray: optics.v < 0 ? "5 3" : void 0
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: imgX,
									y: clampedImgH >= 0 ? 160 - clampedImgH - 10 : 160 - clampedImgH + 16,
									textAnchor: "middle",
									fill: "#fda4af",
									fontSize: "11",
									fontWeight: "600",
									children: "Image"
								})
							] }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
								x: "16",
								y: "24",
								fill: "#94a3b8",
								fontSize: "11",
								fontFamily: "monospace",
								children: [
									"1/f = 1/v − 1/u · f=",
									optics.f,
									"cm · u=",
									optics.u,
									"cm"
								]
							}),
							focusLeftX > 25 && focusLeftX < 575 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: focusLeftX,
								cy: "160",
								r: "2",
								fill: "#38bdf8"
							})
						] }),
						mode === "quadratic" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "20",
								y1: "160",
								x2: "580",
								y2: "160",
								stroke: "#64748b",
								strokeWidth: "1.5"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "300",
								y1: "20",
								x2: "300",
								y2: "300",
								stroke: "#64748b",
								strokeWidth: "1.5"
							}),
							[
								-6,
								-4,
								-2,
								2,
								4,
								6
							].map((tx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: 300 + tx * 32,
								y1: "156",
								x2: 300 + tx * 32,
								y2: "164",
								stroke: "#94a3b8",
								strokeWidth: "1"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								x: 300 + tx * 32,
								y: "176",
								textAnchor: "middle",
								fill: "#94a3b8",
								fontSize: "10",
								fontFamily: "monospace",
								children: tx
							})] }, tx)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: quadratic.toSvgX(quadratic.vertexX),
								y1: "28",
								x2: quadratic.toSvgX(quadratic.vertexX),
								y2: "294",
								stroke: "#f59e0b",
								strokeOpacity: "0.45",
								strokeWidth: "1.4",
								strokeDasharray: "4 4"
							}),
							quadratic.pathPts && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
								fill: "none",
								stroke: "#38bdf8",
								strokeWidth: "3",
								strokeLinecap: "round",
								strokeLinejoin: "round",
								points: quadratic.pathPts
							}),
							quadratic.roots.map((rx, idx) => {
								const sx = quadratic.toSvgX(rx);
								if (sx < 24 || sx > 576) return null;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: sx,
									cy: "160",
									r: "5",
									fill: "#34d399",
									stroke: "#080d1e",
									strokeWidth: "1.5"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
									x: sx,
									y: "148",
									textAnchor: "middle",
									fill: "#6ee7b7",
									fontSize: "10",
									fontFamily: "monospace",
									children: ["x=", rx.toFixed(1)]
								})] }, idx);
							}),
							quadratic.toSvgY(quadratic.vertexY) >= 24 && quadratic.toSvgY(quadratic.vertexY) <= 296 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: quadratic.toSvgX(quadratic.vertexX),
								cy: quadratic.toSvgY(quadratic.vertexY),
								r: "5.5",
								fill: "#f59e0b",
								stroke: "#080d1e",
								strokeWidth: "1.5"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
								x: quadratic.toSvgX(quadratic.vertexX) + 10,
								y: quadratic.toSvgY(quadratic.vertexY) + 4,
								fill: "#fbbf24",
								fontSize: "11",
								fontFamily: "monospace",
								children: [
									"V(",
									quadratic.vertexX.toFixed(1),
									", ",
									quadratic.vertexY.toFixed(1),
									")"
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
								x: "16",
								y: "24",
								fill: "#94a3b8",
								fontSize: "11",
								fontFamily: "monospace",
								children: [
									"y = ",
									quadratic.a,
									"x² ",
									quadratic.b >= 0 ? "+" : "−",
									" ",
									Math.abs(quadratic.b),
									"x ",
									quadratic.c >= 0 ? "+" : "−",
									" ",
									Math.abs(quadratic.c)
								]
							})
						] }),
						mode === "clock" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "300",
								cy: "160",
								r: "118",
								fill: "rgba(15,23,42,0.7)",
								stroke: "#38bdf8",
								strokeWidth: "2.5"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "300",
								cy: "160",
								r: "108",
								fill: "none",
								stroke: "rgba(148,163,184,0.2)",
								strokeWidth: "1"
							}),
							Array.from({ length: 12 }, (_, idx) => {
								const hr = idx === 0 ? 12 : idx;
								const pt = clock.polar(idx * 30, 92);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: pt.x,
									y: pt.y + 4,
									textAnchor: "middle",
									fill: "#cbd5e1",
									fontSize: "12",
									fontWeight: "600",
									fontFamily: "monospace",
									children: hr
								}, hr);
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "300",
								y1: "160",
								x2: clock.hTip.x,
								y2: clock.hTip.y,
								stroke: "#f59e0b",
								strokeWidth: "5",
								strokeLinecap: "round"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: "300",
								y1: "160",
								x2: clock.mTip.x,
								y2: clock.mTip.y,
								stroke: "#34d399",
								strokeWidth: "3.5",
								strokeLinecap: "round"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "300",
								cy: "160",
								r: "6",
								fill: "#f8fafc"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
								x: "16",
								y: "24",
								fill: "#94a3b8",
								fontSize: "11",
								fontFamily: "monospace",
								children: [
									"Time ",
									clockHour,
									":",
									String(clockMinute).padStart(2, "0"),
									" · θ = |30H − 5.5M|"
								]
							})
						] })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-3.5 py-2 border-t border-slate-800 bg-slate-950/90 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-sky-300 font-semibold",
						children: [
							mode === "optics" && `● ${optics.natureLabel}`,
							mode === "quadratic" && `◆ ${quadratic.natureLabel}`,
							mode === "clock" && `● SMALLER ANGLE ${clock.smallerAngle.toFixed(1)}°`
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleResetMode,
						className: "inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3 h-3" }), "Reset Lab"]
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:col-span-5 space-y-4",
				children: [
					mode === "optics" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 p-4 space-y-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										playClickSound();
										setLensType("convex");
									},
									className: `flex-1 min-h-[38px] rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${lensType === "convex" ? "bg-sky-600 border-sky-600 text-white" : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
									children: "Convex (+f)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										playClickSound();
										setLensType("concave");
									},
									className: `flex-1 min-h-[38px] rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${lensType === "concave" ? "bg-sky-600 border-sky-600 text-white" : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
									children: "Concave (−f)"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-xs mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "lab-focal-slider",
									className: "font-medium text-slate-700 dark:text-slate-300",
									children: "Focal Length f (cm)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono tabular-nums font-bold text-slate-900 dark:text-white",
									children: [optics.f > 0 ? `+${optics.f}` : optics.f, " cm"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "lab-focal-slider",
								type: "range",
								min: 10,
								max: 30,
								step: 1,
								value: focalMag,
								onChange: (e) => setFocalMag(Number(e.target.value)),
								className: "w-full accent-indigo-600 cursor-pointer"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-xs mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "lab-obj-slider",
									className: "font-medium text-slate-700 dark:text-slate-300",
									children: "Object Distance u (cm)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono tabular-nums font-bold text-slate-900 dark:text-white",
									children: [optics.u, " cm"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "lab-obj-slider",
								type: "range",
								min: 12,
								max: 70,
								step: 1,
								value: objectMag,
								onChange: (e) => setObjectMag(Number(e.target.value)),
								className: "w-full accent-amber-500 cursor-pointer"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs font-mono tabular-nums",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 font-sans",
									children: "Image Distance v"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-slate-900 dark:text-white",
									children: optics.v !== null ? `${optics.v > 0 ? "+" : ""}${optics.v.toFixed(1)} cm` : "∞ (Parallel)"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 font-sans",
									children: "Magnification m"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-slate-900 dark:text-white",
									children: optics.m !== null ? `${optics.m > 0 ? "+" : ""}${optics.m.toFixed(2)}×` : "Undefined"
								})] })]
							})
						]
					}),
					mode === "quadratic" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 p-4 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-xs mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "lab-quad-a",
									className: "font-medium text-slate-700 dark:text-slate-300",
									children: "Leading Coeff a"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono tabular-nums font-bold text-slate-900 dark:text-white",
									children: quadratic.a
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "lab-quad-a",
								type: "range",
								min: -2.5,
								max: 2.5,
								step: .5,
								value: quadA,
								onChange: (e) => {
									const next = Number(e.target.value);
									setQuadA(next === 0 ? .5 : next);
								},
								className: "w-full accent-indigo-600 cursor-pointer"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-xs mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "lab-quad-b",
									className: "font-medium text-slate-700 dark:text-slate-300",
									children: "Linear Coeff b"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono tabular-nums font-bold text-slate-900 dark:text-white",
									children: quadB
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "lab-quad-b",
								type: "range",
								min: -8,
								max: 8,
								step: .5,
								value: quadB,
								onChange: (e) => setQuadB(Number(e.target.value)),
								className: "w-full accent-indigo-600 cursor-pointer"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-xs mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "lab-quad-c",
									className: "font-medium text-slate-700 dark:text-slate-300",
									children: "Constant Term c"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono tabular-nums font-bold text-slate-900 dark:text-white",
									children: quadC
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "lab-quad-c",
								type: "range",
								min: -8,
								max: 8,
								step: .5,
								value: quadC,
								onChange: (e) => setQuadC(Number(e.target.value)),
								className: "w-full accent-indigo-600 cursor-pointer"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs font-mono tabular-nums",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 font-sans",
									children: "Discriminant D = b²−4ac"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-slate-900 dark:text-white",
									children: quadratic.disc.toFixed(1)
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 font-sans",
									children: "Roots (x₁, x₂)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-slate-900 dark:text-white",
									children: quadratic.roots.length === 0 ? "Complex" : quadratic.roots.map((r) => r.toFixed(1)).join(", ")
								})] })]
							})
						]
					}),
					mode === "clock" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 p-4 space-y-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-xs mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "lab-clock-hr",
									className: "font-medium text-slate-700 dark:text-slate-300",
									children: "Hour Hand H"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono tabular-nums font-bold text-slate-900 dark:text-white",
									children: [clockHour, " hr"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "lab-clock-hr",
								type: "range",
								min: 1,
								max: 12,
								step: 1,
								value: clockHour,
								onChange: (e) => setClockHour(Number(e.target.value)),
								className: "w-full accent-amber-500 cursor-pointer"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-xs mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "lab-clock-min",
									className: "font-medium text-slate-700 dark:text-slate-300",
									children: "Minute Hand M"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono tabular-nums font-bold text-slate-900 dark:text-white",
									children: [clockMinute, " min"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "lab-clock-min",
								type: "range",
								min: 0,
								max: 59,
								step: 1,
								value: clockMinute,
								onChange: (e) => setClockMinute(Number(e.target.value)),
								className: "w-full accent-emerald-500 cursor-pointer"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs font-mono tabular-nums",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 font-sans",
									children: "Smaller Angle θ"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-slate-900 dark:text-white",
									children: [clock.smallerAngle.toFixed(1), "°"]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 font-sans",
									children: "Reflex Angle"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-slate-900 dark:text-white",
									children: [clock.reflexAngle.toFixed(1), "°"]
								})] })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-indigo-500/30 bg-indigo-500/8 p-4 space-y-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-semibold text-indigo-700 dark:text-indigo-200 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-3.5 h-3.5 text-amber-500 shrink-0" }), "Discovery Challenge · +15 XP"]
								}), isChallengeClaimed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), "Claimed Today"]
								}) : isTargetMatched ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-semibold text-emerald-600 dark:text-emerald-300",
									children: "✓ Target Matched"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-medium text-amber-600 dark:text-amber-300",
									children: "Adjust sliders"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
								children: [
									mode === "optics" && "Set Convex (+f) to +20 cm and Object Distance u to −40 cm (2F) so the real inverted image forms at the same size (m = −1.00×).",
									mode === "quadratic" && "Tune coefficients (a > 0, b, c) until the parabola vertex lands at V(2.0, −1.0) with 2 distinct real roots.",
									mode === "clock" && "Move the hands so the smaller angle between hour and minute hands equals exactly 75.0° (like 3:30) or 90.0°."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: isChallengeClaimed || !isTargetMatched || claimingXp,
									onClick: () => void handleClaimChallenge(),
									className: "min-h-[40px] flex-1 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-45 text-slate-950 px-3.5 py-2 text-xs font-bold cursor-pointer whitespace-nowrap transition-colors",
									children: isChallengeClaimed ? "✓ +15 XP Claimed" : isTargetMatched ? claimingXp ? "Claiming..." : "Claim +15 XP" : "Match Target to Unlock"
								}), onAskTutorAboutConcept && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleAskTutor,
									className: "min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap",
									children: "Ask AI Companion"
								})]
							})
						]
					})
				]
			})]
		})]
	});
};
export { InteractiveConceptLab as t };
