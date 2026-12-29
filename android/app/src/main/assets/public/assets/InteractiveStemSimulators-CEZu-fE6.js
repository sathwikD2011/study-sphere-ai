import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Kn as CircleQuestionMark, Ln as Compass, Mr as require_react, R as SquareFunction, Tr as Atom, l as require_jsx_runtime, nt as RotateCcw, qn as CircleCheck, vn as FlaskConical } from "./vendor-ui-BomUguzy.js";
// src/components/InteractiveStemSimulators.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var CHEM_EQUATIONS = [
	{
		id: "water",
		label: "Synthesis of Water",
		reactants: [{
			formula: "H₂",
			atoms: { H: 2 }
		}, {
			formula: "O₂",
			atoms: { O: 2 }
		}],
		products: [{
			formula: "H₂O",
			atoms: {
				H: 2,
				O: 1
			}
		}],
		solutionR: [2, 1],
		solutionP: [2]
	},
	{
		id: "iron_steam",
		label: "Iron + Steam Reaction",
		reactants: [{
			formula: "Fe",
			atoms: { Fe: 1 }
		}, {
			formula: "H₂O",
			atoms: {
				H: 2,
				O: 1
			}
		}],
		products: [{
			formula: "Fe₃O₄",
			atoms: {
				Fe: 3,
				O: 4
			}
		}, {
			formula: "H₂",
			atoms: { H: 2 }
		}],
		solutionR: [3, 4],
		solutionP: [1, 4]
	},
	{
		id: "ammonia",
		label: "Haber Process (Ammonia)",
		reactants: [{
			formula: "N₂",
			atoms: { N: 2 }
		}, {
			formula: "H₂",
			atoms: { H: 2 }
		}],
		products: [{
			formula: "NH₃",
			atoms: {
				N: 1,
				H: 3
			}
		}],
		solutionR: [1, 3],
		solutionP: [2]
	},
	{
		id: "methane",
		label: "Combustion of Methane",
		reactants: [{
			formula: "CH₄",
			atoms: {
				C: 1,
				H: 4
			}
		}, {
			formula: "O₂",
			atoms: { O: 2 }
		}],
		products: [{
			formula: "CO₂",
			atoms: {
				C: 1,
				O: 2
			}
		}, {
			formula: "H₂O",
			atoms: {
				H: 2,
				O: 1
			}
		}],
		solutionR: [1, 2],
		solutionP: [1, 2]
	}
];
var PH_PRESETS = [
	{
		ph: 1,
		name: "Gastric Acid (HCl)",
		category: "Strong Acid"
	},
	{
		ph: 2.4,
		name: "Lemon Juice",
		category: "Acidic"
	},
	{
		ph: 4.5,
		name: "Black Coffee / Rain",
		category: "Weak Acid"
	},
	{
		ph: 7,
		name: "Pure Water",
		category: "Neutral"
	},
	{
		ph: 8.3,
		name: "Baking Soda Solution",
		category: "Weak Base"
	},
	{
		ph: 10.5,
		name: "Milk of Magnesia",
		category: "Alkaline"
	},
	{
		ph: 13,
		name: "Sodium Hydroxide (NaOH)",
		category: "Strong Base"
	}
];
var InteractiveStemSimulators = () => {
	const [activeTab, setActiveTab] = (0, import_react.useState)("optics");
	const [mirrorType, setMirrorType] = (0, import_react.useState)("concave");
	const [focalMag, setFocalMag] = (0, import_react.useState)(15);
	const [objDist, setObjDist] = (0, import_react.useState)(36);
	const [objHeight, setObjHeight] = (0, import_react.useState)(4);
	const [circuitMode, setCircuitMode] = (0, import_react.useState)("series");
	const [voltage, setVoltage] = (0, import_react.useState)(12);
	const [r1, setR1] = (0, import_react.useState)(4);
	const [r2, setR2] = (0, import_react.useState)(8);
	const [quadA, setQuadA] = (0, import_react.useState)(1);
	const [quadB, setQuadB] = (0, import_react.useState)(-2);
	const [quadC, setQuadC] = (0, import_react.useState)(-3);
	const [eqIndex, setEqIndex] = (0, import_react.useState)(0);
	const [rCoeffs, setRCoeffs] = (0, import_react.useState)([1, 1]);
	const [pCoeffs, setPCoeffs] = (0, import_react.useState)([1, 1]);
	const [phValue, setPhValue] = (0, import_react.useState)(7);
	const optics = (0, import_react.useMemo)(() => {
		const f = mirrorType === "concave" ? -focalMag : focalMag;
		const u = -objDist;
		const denom = 1 / f - 1 / u;
		const isInfinity = Math.abs(denom) < 1e-6;
		const v = isInfinity ? 1e400 : 1 / denom;
		const m = isInfinity ? 1e400 : -v / u;
		const hi = isInfinity ? 1e400 : m * objHeight;
		const isReal = !isInfinity && v < 0;
		return {
			f,
			u,
			v,
			m,
			hi,
			isInfinity,
			isReal,
			nature: isInfinity ? "Formed at Infinity (Parallel reflected rays)" : `${isReal ? "Real & Inverted" : "Virtual & Erect"} · ${Math.abs(m) > 1.02 ? "Magnified" : Math.abs(m) < .98 ? "Diminished" : "Same Size"}`
		};
	}, [
		mirrorType,
		focalMag,
		objDist,
		objHeight
	]);
	const circuit = (0, import_react.useMemo)(() => {
		const req = circuitMode === "series" ? r1 + r2 : r1 * r2 / (r1 + r2);
		const totalCurrent = voltage / req;
		return {
			req,
			totalCurrent,
			i1: circuitMode === "series" ? totalCurrent : voltage / r1,
			i2: circuitMode === "series" ? totalCurrent : voltage / r2,
			v1: circuitMode === "series" ? totalCurrent * r1 : voltage,
			v2: circuitMode === "series" ? totalCurrent * r2 : voltage,
			power: voltage * totalCurrent
		};
	}, [
		circuitMode,
		voltage,
		r1,
		r2
	]);
	const quadratic = (0, import_react.useMemo)(() => {
		const a = quadA;
		const b = quadB;
		const c = quadC;
		const isLinear = Math.abs(a) < .05;
		const disc = b * b - 4 * a * c;
		const vx = isLinear ? 0 : -b / (2 * a);
		const vy = isLinear ? c : a * vx * vx + b * vx + c;
		let roots = [];
		if (isLinear) {
			if (Math.abs(b) >= .05) roots = [-c / b];
		} else if (disc > 1e-6) roots = [(-b - Math.sqrt(disc)) / (2 * a), (-b + Math.sqrt(disc)) / (2 * a)].sort((p, q) => p - q);
		else if (Math.abs(disc) <= 1e-6) roots = [-b / (2 * a)];
		const points = [];
		for (let x = -10; x <= 10; x += .25) {
			const y = a * x * x + b * x + c;
			const sx = 220 + x * 18;
			const sy = 150 - y * 12;
			if (sy >= -40 && sy <= 340) points.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
		}
		return {
			isLinear,
			disc,
			vx,
			vy,
			roots,
			polyline: points.join(" ")
		};
	}, [
		quadA,
		quadB,
		quadC
	]);
	const currentEq = CHEM_EQUATIONS[eqIndex];
	const chemAudit = (0, import_react.useMemo)(() => {
		const elements = Array.from(/* @__PURE__ */ new Set([...currentEq.reactants.flatMap((r) => Object.keys(r.atoms)), ...currentEq.products.flatMap((p) => Object.keys(p.atoms))]));
		const leftCounts = {};
		const rightCounts = {};
		elements.forEach((el) => {
			leftCounts[el] = currentEq.reactants.reduce((acc, r, idx) => acc + (r.atoms[el] || 0) * (rCoeffs[idx] || 1), 0);
			rightCounts[el] = currentEq.products.reduce((acc, p, idx) => acc + (p.atoms[el] || 0) * (pCoeffs[idx] || 1), 0);
		});
		return {
			elements,
			leftCounts,
			rightCounts,
			isBalanced: elements.every((el) => leftCounts[el] === rightCounts[el])
		};
	}, [
		currentEq,
		rCoeffs,
		pCoeffs
	]);
	const handleSelectEq = (idx) => {
		setEqIndex(idx);
		setRCoeffs(CHEM_EQUATIONS[idx].reactants.map(() => 1));
		setPCoeffs(CHEM_EQUATIONS[idx].products.map(() => 1));
	};
	const phDescriptor = (0, import_react.useMemo)(() => {
		if (phValue < 3) return {
			label: "Strong Acid",
			color: "#dc2626",
			hNote: "Very high [H⁺] concentration"
		};
		if (phValue < 6.5) return {
			label: "Weak Acid",
			color: "#ea580c",
			hNote: "Moderate [H⁺] concentration"
		};
		if (phValue <= 7.5) return {
			label: "Neutral",
			color: "#16a34a",
			hNote: "[H⁺] equals [OH⁻] (10⁻⁷ M)"
		};
		if (phValue < 11) return {
			label: "Weak Base",
			color: "#0284c7",
			hNote: "Moderate [OH⁻] concentration"
		};
		return {
			label: "Strong Base",
			color: "#4f46e5",
			hNote: "Very high [OH⁻] concentration"
		};
	}, [phValue]);
	const scaleOptics = 3.6;
	const poleX = 300;
	const axisY = 150;
	const clampPx = (val, min, max) => Math.max(min, Math.min(max, val));
	const fPx = poleX + optics.f * scaleOptics;
	const cPx = poleX + 2 * optics.f * scaleOptics;
	const objX = clampPx(poleX - objDist * scaleOptics, 24, 282);
	const objTopY = axisY - objHeight * 8;
	const imgX = optics.isInfinity ? null : clampPx(poleX + optics.v * scaleOptics, 18, 490);
	const imgTopY = optics.isInfinity ? axisY : clampPx(axisY - optics.hi * 8, 22, 278);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Atom, { className: "w-5 h-5 text-indigo-600 dark:text-indigo-400" }), "Interactive STEM Simulators"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-600 dark:text-slate-400 mt-0.5",
					children: "Manipulate physical variables directly and watch rays, currents, graphs, and stoichiometry respond in real time."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1.5",
					role: "tablist",
					"aria-label": "STEM Simulator Modes",
					children: [
						{
							id: "optics",
							label: "Ray Optics",
							icon: Compass
						},
						{
							id: "circuits",
							label: "Ohm’s Law Lab",
							icon: Atom
						},
						{
							id: "quadratic",
							label: "Quadratic Plotter",
							icon: SquareFunction
						},
						{
							id: "chemistry",
							label: "Chem Balancer & pH",
							icon: FlaskConical
						}
					].map((tab) => {
						const Icon = tab.icon;
						const active = activeTab === tab.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "tab",
							"aria-selected": active,
							onClick: () => setActiveTab(tab.id),
							className: `px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${active ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5" }), tab.label]
						}, tab.id);
					})
				})]
			}),
			activeTab === "optics" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-8 p-4 sm:p-5 bg-slate-50 dark:bg-slate-950/60 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-slate-800 dark:text-slate-200",
								children: "Spherical Mirror Principal Plane · 1/f = 1/v + 1/u"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono tabular-nums",
								children: [
									"f = ",
									optics.f,
									" cm · u = ",
									optics.u,
									" cm"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							viewBox: "0 0 500 300",
							className: "w-full h-64 sm:h-72 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "10",
									y1: axisY,
									x2: "490",
									y2: axisY,
									stroke: "#94a3b8",
									strokeWidth: "1.2",
									strokeDasharray: "4 4"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: "16",
									y: 144,
									fontSize: "10",
									fill: "#64748b",
									children: "Principal Axis"
								}),
								mirrorType === "concave" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d: `M 290 40 Q 314 ${axisY} 290 260`,
									fill: "none",
									stroke: "#0f172a",
									className: "dark:stroke-slate-200",
									strokeWidth: "4"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d: `M 310 40 Q 286 ${axisY} 310 260`,
									fill: "none",
									stroke: "#0f172a",
									className: "dark:stroke-slate-200",
									strokeWidth: "4"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: poleX,
									cy: axisY,
									r: "3",
									fill: "#475569"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: 304,
									y: 164,
									fontSize: "10",
									fill: "#475569",
									fontWeight: "bold",
									children: "P"
								}),
								fPx > 15 && fPx < 485 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: fPx,
									cy: axisY,
									r: "3.5",
									fill: "#4f46e5"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: fPx - 4,
									y: 165,
									fontSize: "10",
									fill: "#4f46e5",
									fontWeight: "bold",
									children: "F"
								})] }),
								cPx > 15 && cPx < 485 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: cPx,
									cy: axisY,
									r: "3.5",
									fill: "#0284c7"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: cPx - 4,
									y: 165,
									fontSize: "10",
									fill: "#0284c7",
									fontWeight: "bold",
									children: "C"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: objX,
									y1: axisY,
									x2: objX,
									y2: objTopY,
									stroke: "#16a34a",
									strokeWidth: "3"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
									points: `${objX},${objTopY - 5} ${objX - 4},${objTopY + 3} ${objX + 4},${objTopY + 3}`,
									fill: "#16a34a"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: objX - 12,
									y: objTopY - 8,
									fontSize: "10",
									fill: "#16a34a",
									fontWeight: "bold",
									children: "Object"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: objX,
									y1: objTopY,
									x2: poleX,
									y2: objTopY,
									stroke: "#f59e0b",
									strokeWidth: "1.8"
								}),
								!optics.isInfinity && imgX !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: mirrorType === "concave" && optics.isReal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: poleX,
									y1: objTopY,
									x2: imgX,
									y2: imgTopY,
									stroke: "#f59e0b",
									strokeWidth: "1.8"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: poleX,
									y1: objTopY,
									x2: 40,
									y2: objTopY - 260 / Math.max(10, Math.abs(fPx - poleX)) * (axisY - objTopY),
									stroke: "#f59e0b",
									strokeWidth: "1.8"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: poleX,
									y1: objTopY,
									x2: imgX,
									y2: imgTopY,
									stroke: "#f59e0b",
									strokeWidth: "1.5",
									strokeDasharray: "4 3"
								})] }) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: objX,
									y1: objTopY,
									x2: poleX,
									y2: axisY,
									stroke: "#ec4899",
									strokeWidth: "1.6"
								}),
								!optics.isInfinity && imgX !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: poleX,
									y1: axisY,
									x2: imgX,
									y2: imgTopY,
									stroke: "#ec4899",
									strokeWidth: "1.5",
									strokeDasharray: optics.isReal ? void 0 : "4 3"
								}),
								!optics.isInfinity && imgX !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: imgX,
									y1: axisY,
									x2: imgX,
									y2: imgTopY,
									stroke: "#6366f1",
									strokeWidth: "3",
									strokeDasharray: optics.isReal ? void 0 : "4 2"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: clampPx(imgX - 16, 10, 440),
									y: imgTopY < axisY ? imgTopY - 8 : imgTopY + 14,
									fontSize: "10",
									fill: "#6366f1",
									fontWeight: "bold",
									children: "Image"
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: "Image Distance (v)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums",
										children: optics.isInfinity ? "∞" : `${optics.v.toFixed(2)} cm`
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: "Magnification (m)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums",
										children: optics.isInfinity ? "∞" : `${optics.m.toFixed(2)}×`
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "col-span-2 p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: "Image Nature"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-indigo-600 dark:text-indigo-400",
										children: optics.nature
									})]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-4 p-4 sm:p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5",
							children: "Mirror Geometry"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-2",
							children: ["concave", "convex"].map((type) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setMirrorType(type),
								className: `py-2 px-3 rounded-lg text-xs font-semibold capitalize border transition-colors ${mirrorType === type ? "bg-indigo-600 text-white border-indigo-600" : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"}`,
								children: [type, " Mirror"]
							}, type))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between text-xs mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-semibold text-slate-700 dark:text-slate-300",
								children: "Focal Length |f|"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono tabular-nums text-indigo-600 dark:text-indigo-400 font-bold",
								children: [focalMag, " cm"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 8,
							max: 25,
							value: focalMag,
							onChange: (e) => setFocalMag(Number(e.target.value)),
							className: "w-full accent-indigo-600"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between text-xs mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-semibold text-slate-700 dark:text-slate-300",
								children: "Object Distance |u|"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-bold",
								children: [objDist, " cm"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 5,
							max: 60,
							value: objDist,
							onChange: (e) => setObjDist(Number(e.target.value)),
							className: "w-full accent-emerald-600"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between text-xs mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-semibold text-slate-700 dark:text-slate-300",
								children: "Object Height (h₀)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono tabular-nums text-slate-800 dark:text-slate-200 font-bold",
								children: [objHeight, " cm"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 2,
							max: 8,
							value: objHeight,
							onChange: (e) => setObjHeight(Number(e.target.value)),
							className: "w-full accent-slate-600"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setMirrorType("concave");
								setFocalMag(15);
								setObjDist(36);
								setObjHeight(4);
							},
							className: "w-full py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), " Reset Bench"]
						})
					]
				})]
			}),
			activeTab === "circuits" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-8 p-4 sm:p-5 bg-slate-50 dark:bg-slate-950/60 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-slate-800 dark:text-slate-200",
								children: "DC Circuit Analyzer · V = I · R_eq"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono tabular-nums capitalize",
								children: [circuitMode, " Topology"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							viewBox: "0 0 500 260",
							className: "w-full h-60 sm:h-64 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: "70",
									y: "55",
									width: "360",
									height: "150",
									rx: "8",
									fill: "none",
									stroke: "#64748b",
									strokeWidth: "3"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: "54",
									y: "102",
									width: "32",
									height: "56",
									fill: "#ffffff",
									className: "dark:fill-slate-900"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "58",
									y1: "120",
									x2: "82",
									y2: "120",
									stroke: "#ef4444",
									strokeWidth: "4"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "63",
									y1: "138",
									x2: "77",
									y2: "138",
									stroke: "#0f172a",
									className: "dark:stroke-slate-300",
									strokeWidth: "2.5"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
									x: "16",
									y: "133",
									fontSize: "11",
									fill: "#ef4444",
									fontWeight: "bold",
									children: [voltage, " V"]
								}),
								circuitMode === "series" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "145",
										y: "42",
										width: "76",
										height: "26",
										rx: "4",
										fill: "#eef2ff",
										stroke: "#4f46e5",
										strokeWidth: "2"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
										x: "160",
										y: "59",
										fontSize: "11",
										fill: "#312e81",
										fontWeight: "bold",
										children: [
											"R₁ = ",
											r1,
											"Ω"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "285",
										y: "42",
										width: "76",
										height: "26",
										rx: "4",
										fill: "#ecfeff",
										stroke: "#0284c7",
										strokeWidth: "2"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
										x: "300",
										y: "59",
										fontSize: "11",
										fill: "#0c4a6e",
										fontWeight: "bold",
										children: [
											"R₂ = ",
											r2,
											"Ω"
										]
									})
								] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: "150",
										y1: "130",
										x2: "350",
										y2: "130",
										stroke: "#64748b",
										strokeWidth: "3"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: "150",
										y1: "55",
										x2: "150",
										y2: "130",
										stroke: "#64748b",
										strokeWidth: "3"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: "350",
										y1: "55",
										x2: "350",
										y2: "130",
										stroke: "#64748b",
										strokeWidth: "3"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "212",
										y: "42",
										width: "76",
										height: "26",
										rx: "4",
										fill: "#eef2ff",
										stroke: "#4f46e5",
										strokeWidth: "2"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
										x: "227",
										y: "59",
										fontSize: "11",
										fill: "#312e81",
										fontWeight: "bold",
										children: [
											"R₁ = ",
											r1,
											"Ω"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "212",
										y: "117",
										width: "76",
										height: "26",
										rx: "4",
										fill: "#ecfeff",
										stroke: "#0284c7",
										strokeWidth: "2"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
										x: "227",
										y: "134",
										fontSize: "11",
										fill: "#0c4a6e",
										fontWeight: "bold",
										children: [
											"R₂ = ",
											r2,
											"Ω"
										]
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "250",
									cy: "205",
									r: "18",
									fill: "#fef3c7",
									stroke: "#d97706",
									strokeWidth: "2.5"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: "245",
									y: "209",
									fontSize: "12",
									fill: "#92400e",
									fontWeight: "bold",
									children: "A"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
									x: "212",
									y: "242",
									fontSize: "11",
									fill: "#b45309",
									fontWeight: "bold",
									children: [
										"I_total = ",
										circuit.totalCurrent.toFixed(2),
										" A"
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: "Equivalent R_eq"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums",
										children: [circuit.req.toFixed(2), " Ω"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: "Total Current (I)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-bold text-amber-600 dark:text-amber-400 font-mono tabular-nums",
										children: [circuit.totalCurrent.toFixed(2), " A"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: "Branch Drops"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-bold text-slate-800 dark:text-slate-200 font-mono tabular-nums",
										children: [
											"V₁=",
											circuit.v1.toFixed(1),
											"V · V₂=",
											circuit.v2.toFixed(1),
											"V"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: "Power (P = V·I)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-bold text-indigo-600 dark:text-indigo-400 font-mono tabular-nums",
										children: [circuit.power.toFixed(1), " W"]
									})]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-4 p-4 sm:p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5",
							children: "Connection Topology"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-2",
							children: ["series", "parallel"].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setCircuitMode(m),
								className: `py-2 px-3 rounded-lg text-xs font-semibold capitalize border transition-colors ${circuitMode === m ? "bg-indigo-600 text-white border-indigo-600" : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"}`,
								children: m
							}, m))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between text-xs mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-semibold text-slate-700 dark:text-slate-300",
								children: "Source Voltage (V)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono tabular-nums text-red-600 dark:text-red-400 font-bold",
								children: [voltage, " V"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 2,
							max: 24,
							value: voltage,
							onChange: (e) => setVoltage(Number(e.target.value)),
							className: "w-full accent-red-600"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between text-xs mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-semibold text-slate-700 dark:text-slate-300",
								children: "Resistor R₁"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono tabular-nums text-indigo-600 dark:text-indigo-400 font-bold",
								children: [r1, " Ω"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 1,
							max: 20,
							value: r1,
							onChange: (e) => setR1(Number(e.target.value)),
							className: "w-full accent-indigo-600"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between text-xs mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-semibold text-slate-700 dark:text-slate-300",
								children: "Resistor R₂"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono tabular-nums text-sky-600 dark:text-sky-400 font-bold",
								children: [r2, " Ω"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 1,
							max: 20,
							value: r2,
							onChange: (e) => setR2(Number(e.target.value)),
							className: "w-full accent-sky-600"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-600 dark:text-slate-300 space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-slate-800 dark:text-white",
								children: "Branch Currents"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-mono tabular-nums",
								children: [
									"I₁ = ",
									circuit.i1.toFixed(2),
									" A · I₂ = ",
									circuit.i2.toFixed(2),
									" A"
								]
							})]
						})
					]
				})]
			}),
			activeTab === "quadratic" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-8 p-4 sm:p-5 bg-slate-50 dark:bg-slate-950/60 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-semibold text-slate-800 dark:text-slate-200 font-mono",
								children: [
									"y = ",
									quadA.toFixed(1),
									"x² ",
									quadB >= 0 ? "+" : "−",
									" ",
									Math.abs(quadB).toFixed(1),
									"x ",
									quadC >= 0 ? "+" : "−",
									" ",
									Math.abs(quadC).toFixed(1)
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono tabular-nums",
								children: "Domain [-10, 10]"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							viewBox: "0 0 440 300",
							className: "w-full h-64 sm:h-72 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800",
							children: [
								[
									-8,
									-6,
									-4,
									-2,
									2,
									4,
									6,
									8
								].map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: 220 + g * 18,
									y1: "10",
									x2: 220 + g * 18,
									y2: "290",
									stroke: "#e2e8f0",
									className: "dark:stroke-slate-800",
									strokeWidth: "1"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "20",
									y1: 150 - g * 12,
									x2: "420",
									y2: 150 - g * 12,
									stroke: "#e2e8f0",
									className: "dark:stroke-slate-800",
									strokeWidth: "1"
								})] }, g)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "20",
									y1: "150",
									x2: "420",
									y2: "150",
									stroke: "#64748b",
									strokeWidth: "1.5"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "220",
									y1: "10",
									x2: "220",
									y2: "290",
									stroke: "#64748b",
									strokeWidth: "1.5"
								}),
								!quadratic.isLinear && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: 220 + quadratic.vx * 18,
									y1: "10",
									x2: 220 + quadratic.vx * 18,
									y2: "290",
									stroke: "#94a3b8",
									strokeDasharray: "4 4",
									strokeWidth: "1.2"
								}),
								quadratic.polyline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
									fill: "none",
									stroke: "#4f46e5",
									strokeWidth: "3",
									strokeLinecap: "round",
									strokeLinejoin: "round",
									points: quadratic.polyline
								}),
								!quadratic.isLinear && 150 - quadratic.vy * 12 >= 10 && 150 - quadratic.vy * 12 <= 290 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: 220 + quadratic.vx * 18,
									cy: 150 - quadratic.vy * 12,
									r: "4.5",
									fill: "#f59e0b",
									stroke: "#fff",
									strokeWidth: "1.5"
								}),
								quadratic.roots.map((rx, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: 220 + rx * 18,
									cy: 150,
									r: "4.5",
									fill: "#10b981",
									stroke: "#fff",
									strokeWidth: "1.5"
								}, idx))
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: "Discriminant (Δ = b² − 4ac)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums",
										children: quadratic.disc.toFixed(2)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: "Vertex (h, k)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-amber-600 dark:text-amber-400 font-mono tabular-nums",
										children: quadratic.isLinear ? "Linear (No vertex)" : `(${quadratic.vx.toFixed(2)}, ${quadratic.vy.toFixed(2)})`
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: "Real Roots (x-intercepts)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums",
										children: quadratic.roots.length === 0 ? "None (Complex)" : quadratic.roots.map((r) => r.toFixed(2)).join(", ")
									})]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-4 p-4 sm:p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between text-xs mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-semibold text-slate-700 dark:text-slate-300",
								children: "Coefficient a (Curvature)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono tabular-nums font-bold text-indigo-600 dark:text-indigo-400",
								children: quadA.toFixed(1)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: -3,
							max: 3,
							step: .2,
							value: quadA,
							onChange: (e) => setQuadA(Number(e.target.value)),
							className: "w-full accent-indigo-600"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between text-xs mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-semibold text-slate-700 dark:text-slate-300",
								children: "Coefficient b (Slope shift)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono tabular-nums font-bold text-indigo-600 dark:text-indigo-400",
								children: quadB.toFixed(1)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: -8,
							max: 8,
							step: .5,
							value: quadB,
							onChange: (e) => setQuadB(Number(e.target.value)),
							className: "w-full accent-indigo-600"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between text-xs mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-semibold text-slate-700 dark:text-slate-300",
								children: "Constant c (y-intercept)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono tabular-nums font-bold text-indigo-600 dark:text-indigo-400",
								children: quadC.toFixed(1)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: -8,
							max: 8,
							step: .5,
							value: quadC,
							onChange: (e) => setQuadC(Number(e.target.value)),
							className: "w-full accent-indigo-600"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setQuadA(1);
								setQuadB(-2);
								setQuadC(-3);
							},
							className: "w-full py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), " Reset y = x² − 2x − 3"]
						})
					]
				})]
			}),
			activeTab === "chemistry" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-4 sm:p-5 space-y-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:col-span-7 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-sm font-bold text-slate-900 dark:text-white",
									children: "Stoichiometry Equation Balancer"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": "Choose Chemical Equation",
									value: eqIndex,
									onChange: (e) => handleSelectEq(Number(e.target.value)),
									className: "text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-medium",
									children: CHEM_EQUATIONS.map((eq, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: idx,
										children: eq.label
									}, eq.id))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-center gap-2 py-3 px-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800",
								children: [
									currentEq.reactants.map((r, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [idx > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-lg font-bold text-slate-400",
										children: "+"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: 1,
											max: 8,
											"aria-label": `Coefficient for ${r.formula}`,
											value: rCoeffs[idx] ?? 1,
											onChange: (e) => {
												const next = [...rCoeffs];
												next[idx] = Math.max(1, Math.min(8, Number(e.target.value) || 1));
												setRCoeffs(next);
											},
											className: "w-11 text-center font-mono font-bold text-sm bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 rounded border border-indigo-300 dark:border-indigo-700 py-0.5"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono font-bold text-sm text-slate-900 dark:text-white",
											children: r.formula
										})]
									})] }, r.formula)),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xl font-bold text-slate-500 px-1",
										children: "→"
									}),
									currentEq.products.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [idx > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-lg font-bold text-slate-400",
										children: "+"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: 1,
											max: 8,
											"aria-label": `Coefficient for ${p.formula}`,
											value: pCoeffs[idx] ?? 1,
											onChange: (e) => {
												const next = [...pCoeffs];
												next[idx] = Math.max(1, Math.min(8, Number(e.target.value) || 1));
												setPCoeffs(next);
											},
											className: "w-11 text-center font-mono font-bold text-sm bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 rounded border border-emerald-300 dark:border-emerald-700 py-0.5"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono font-bold text-sm text-slate-900 dark:text-white",
											children: p.formula
										})]
									})] }, p.formula))
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full text-xs border-collapse",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-1.5 text-left font-semibold",
												children: "Element"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-1.5 text-right font-semibold",
												children: "Reactants (LHS)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-1.5 text-right font-semibold",
												children: "Products (RHS)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-1.5 text-right font-semibold",
												children: "Balance"
											})
										]
									}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: chemAudit.elements.map((el) => {
										const match = chemAudit.leftCounts[el] === chemAudit.rightCounts[el];
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: "border-b border-slate-100 dark:border-slate-800/60",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-1.5 font-mono font-bold text-slate-800 dark:text-slate-200",
													children: el
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-1.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300",
													children: chemAudit.leftCounts[el]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-1.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300",
													children: chemAudit.rightCounts[el]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: `py-1.5 text-right font-semibold ${match ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`,
													children: match ? "Equal" : "Mismatch"
												})
											]
										}, el);
									}) })]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `text-xs font-semibold flex items-center gap-1.5 ${chemAudit.isBalanced ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`,
									children: [chemAudit.isBalanced ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "w-4 h-4" }), chemAudit.isBalanced ? "Balanced! Conservation of mass satisfied." : "Adjust coefficients until LHS = RHS for every atom."]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setRCoeffs([...currentEq.solutionR]);
										setPCoeffs([...currentEq.solutionP]);
									},
									className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline",
									children: "Show Balanced Hint"
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:col-span-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-sm font-bold text-slate-900 dark:text-white",
									children: "Universal pH Indicator Lab"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono font-bold text-base tabular-nums",
									style: { color: phDescriptor.color },
									children: ["pH ", phValue.toFixed(1)]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-5 rounded-full border border-slate-200 dark:border-slate-700",
								style: { background: "linear-gradient(90deg, #dc2626 0%, #f97316 25%, #eab308 42%, #16a34a 50%, #0284c7 72%, #4f46e5 100%)" }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: 0,
								max: 14,
								step: .1,
								"aria-label": "pH scale slider",
								value: phValue,
								onChange: (e) => setPhValue(Number(e.target.value)),
								className: "w-full accent-indigo-600"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold",
									style: { color: phDescriptor.color },
									children: phDescriptor.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 dark:text-slate-400",
									children: phDescriptor.hNote
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-1.5",
								children: PH_PRESETS.map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setPhValue(preset.ph),
									className: "px-2 py-1 rounded-md text-[11px] font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400",
									children: [
										preset.name,
										" (",
										preset.ph,
										")"
									]
								}, preset.name))
							})
						]
					})]
				})
			})
		]
	});
};
export { InteractiveStemSimulators as t };
