import React, { useState, useMemo } from 'react';
import { Atom, Compass, FunctionSquare, FlaskConical, RotateCcw, CheckCircle2, HelpCircle } from 'lucide-react';

type SimTab = 'optics' | 'circuits' | 'quadratic' | 'chemistry';

interface ChemEquation {
  id: string;
  label: string;
  reactants: { formula: string; atoms: Record<string, number> }[];
  products: { formula: string; atoms: Record<string, number> }[];
  solutionR: number[];
  solutionP: number[];
}

const CHEM_EQUATIONS: ChemEquation[] = [
  {
    id: 'water',
    label: 'Synthesis of Water',
    reactants: [
      { formula: 'H₂', atoms: { H: 2 } },
      { formula: 'O₂', atoms: { O: 2 } },
    ],
    products: [{ formula: 'H₂O', atoms: { H: 2, O: 1 } }],
    solutionR: [2, 1],
    solutionP: [2],
  },
  {
    id: 'iron_steam',
    label: 'Iron + Steam Reaction',
    reactants: [
      { formula: 'Fe', atoms: { Fe: 1 } },
      { formula: 'H₂O', atoms: { H: 2, O: 1 } },
    ],
    products: [
      { formula: 'Fe₃O₄', atoms: { Fe: 3, O: 4 } },
      { formula: 'H₂', atoms: { H: 2 } },
    ],
    solutionR: [3, 4],
    solutionP: [1, 4],
  },
  {
    id: 'ammonia',
    label: 'Haber Process (Ammonia)',
    reactants: [
      { formula: 'N₂', atoms: { N: 2 } },
      { formula: 'H₂', atoms: { H: 2 } },
    ],
    products: [{ formula: 'NH₃', atoms: { N: 1, H: 3 } }],
    solutionR: [1, 3],
    solutionP: [2],
  },
  {
    id: 'methane',
    label: 'Combustion of Methane',
    reactants: [
      { formula: 'CH₄', atoms: { C: 1, H: 4 } },
      { formula: 'O₂', atoms: { O: 2 } },
    ],
    products: [
      { formula: 'CO₂', atoms: { C: 1, O: 2 } },
      { formula: 'H₂O', atoms: { H: 2, O: 1 } },
    ],
    solutionR: [1, 2],
    solutionP: [1, 2],
  },
];

const PH_PRESETS: { ph: number; name: string; category: string }[] = [
  { ph: 1, name: 'Gastric Acid (HCl)', category: 'Strong Acid' },
  { ph: 2.4, name: 'Lemon Juice', category: 'Acidic' },
  { ph: 4.5, name: 'Black Coffee / Rain', category: 'Weak Acid' },
  { ph: 7, name: 'Pure Water', category: 'Neutral' },
  { ph: 8.3, name: 'Baking Soda Solution', category: 'Weak Base' },
  { ph: 10.5, name: 'Milk of Magnesia', category: 'Alkaline' },
  { ph: 13, name: 'Sodium Hydroxide (NaOH)', category: 'Strong Base' },
];

export const InteractiveStemSimulators: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SimTab>('optics');

  // 1. Ray Optics state
  const [mirrorType, setMirrorType] = useState<'concave' | 'convex'>('concave');
  const [focalMag, setFocalMag] = useState<number>(15); // cm
  const [objDist, setObjDist] = useState<number>(36); // cm (>0 distance in front of mirror)
  const [objHeight, setObjHeight] = useState<number>(4); // cm

  // 2. Ohm's Law & Circuit state
  const [circuitMode, setCircuitMode] = useState<'series' | 'parallel'>('series');
  const [voltage, setVoltage] = useState<number>(12); // V
  const [r1, setR1] = useState<number>(4); // Ohm
  const [r2, setR2] = useState<number>(8); // Ohm

  // 3. Quadratic Grapher state (y = ax^2 + bx + c)
  const [quadA, setQuadA] = useState<number>(1);
  const [quadB, setQuadB] = useState<number>(-2);
  const [quadC, setQuadC] = useState<number>(-3);

  // 4. Chemistry Balancer & pH Scale state
  const [eqIndex, setEqIndex] = useState<number>(0);
  const [rCoeffs, setRCoeffs] = useState<number[]>([1, 1]);
  const [pCoeffs, setPCoeffs] = useState<number[]>([1, 1]);
  const [phValue, setPhValue] = useState<number>(7);

  // --- Optics calculations (New Cartesian sign convention: u = -objDist) ---
  const optics = useMemo(() => {
    const f = mirrorType === 'concave' ? -focalMag : focalMag;
    const u = -objDist;
    const denom = 1 / f - 1 / u;
    const isInfinity = Math.abs(denom) < 1e-6;
    const v = isInfinity ? Infinity : 1 / denom;
    const m = isInfinity ? Infinity : -v / u;
    const hi = isInfinity ? Infinity : m * objHeight;
    const isReal = !isInfinity && v < 0;
    const nature = isInfinity
      ? 'Formed at Infinity (Parallel reflected rays)'
      : `${isReal ? 'Real & Inverted' : 'Virtual & Erect'} · ${
          Math.abs(m) > 1.02 ? 'Magnified' : Math.abs(m) < 0.98 ? 'Diminished' : 'Same Size'
        }`;
    return { f, u, v, m, hi, isInfinity, isReal, nature };
  }, [mirrorType, focalMag, objDist, objHeight]);

  // --- Circuits calculations ---
  const circuit = useMemo(() => {
    const req = circuitMode === 'series' ? r1 + r2 : (r1 * r2) / (r1 + r2);
    const totalCurrent = voltage / req;
    const i1 = circuitMode === 'series' ? totalCurrent : voltage / r1;
    const i2 = circuitMode === 'series' ? totalCurrent : voltage / r2;
    const v1 = circuitMode === 'series' ? totalCurrent * r1 : voltage;
    const v2 = circuitMode === 'series' ? totalCurrent * r2 : voltage;
    const power = voltage * totalCurrent;
    return { req, totalCurrent, i1, i2, v1, v2, power };
  }, [circuitMode, voltage, r1, r2]);

  // --- Quadratic calculations ---
  const quadratic = useMemo(() => {
    const a = quadA;
    const b = quadB;
    const c = quadC;
    const isLinear = Math.abs(a) < 0.05;
    const disc = b * b - 4 * a * c;
    const vx = isLinear ? 0 : -b / (2 * a);
    const vy = isLinear ? c : a * vx * vx + b * vx + c;
    let roots: number[] = [];
    if (isLinear) {
      if (Math.abs(b) >= 0.05) roots = [-c / b];
    } else if (disc > 1e-6) {
      roots = [(-b - Math.sqrt(disc)) / (2 * a), (-b + Math.sqrt(disc)) / (2 * a)].sort((p, q) => p - q);
    } else if (Math.abs(disc) <= 1e-6) {
      roots = [-b / (2 * a)];
    }

    const points: string[] = [];
    for (let x = -10; x <= 10; x += 0.25) {
      const y = a * x * x + b * x + c;
      const sx = 220 + x * 18;
      const sy = 150 - y * 12;
      if (sy >= -40 && sy <= 340) {
        points.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
      }
    }
    return { isLinear, disc, vx, vy, roots, polyline: points.join(' ') };
  }, [quadA, quadB, quadC]);

  // --- Chemistry calculations ---
  const currentEq = CHEM_EQUATIONS[eqIndex];
  const chemAudit = useMemo(() => {
    const elements = Array.from(
      new Set([
        ...currentEq.reactants.flatMap((r) => Object.keys(r.atoms)),
        ...currentEq.products.flatMap((p) => Object.keys(p.atoms)),
      ])
    );
    const leftCounts: Record<string, number> = {};
    const rightCounts: Record<string, number> = {};
    elements.forEach((el) => {
      leftCounts[el] = currentEq.reactants.reduce((acc, r, idx) => acc + (r.atoms[el] || 0) * (rCoeffs[idx] || 1), 0);
      rightCounts[el] = currentEq.products.reduce((acc, p, idx) => acc + (p.atoms[el] || 0) * (pCoeffs[idx] || 1), 0);
    });
    const isBalanced = elements.every((el) => leftCounts[el] === rightCounts[el]);
    return { elements, leftCounts, rightCounts, isBalanced };
  }, [currentEq, rCoeffs, pCoeffs]);

  const handleSelectEq = (idx: number) => {
    setEqIndex(idx);
    setRCoeffs(CHEM_EQUATIONS[idx].reactants.map(() => 1));
    setPCoeffs(CHEM_EQUATIONS[idx].products.map(() => 1));
  };

  const phDescriptor = useMemo(() => {
    if (phValue < 3) return { label: 'Strong Acid', color: '#dc2626', hNote: 'Very high [H⁺] concentration' };
    if (phValue < 6.5) return { label: 'Weak Acid', color: '#ea580c', hNote: 'Moderate [H⁺] concentration' };
    if (phValue <= 7.5) return { label: 'Neutral', color: '#16a34a', hNote: '[H⁺] equals [OH⁻] (10⁻⁷ M)' };
    if (phValue < 11) return { label: 'Weak Base', color: '#0284c7', hNote: 'Moderate [OH⁻] concentration' };
    return { label: 'Strong Base', color: '#4f46e5', hNote: 'Very high [OH⁻] concentration' };
  }, [phValue]);

  // Coordinate mapping for Optics SVG (pole at x=300, y=150; 1 cm = 3.6 px)
  const scaleOptics = 3.6;
  const poleX = 300;
  const axisY = 150;
  const clampPx = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));
  const fPx = poleX + optics.f * scaleOptics;
  const cPx = poleX + 2 * optics.f * scaleOptics;
  const objX = clampPx(poleX - objDist * scaleOptics, 24, poleX - 18);
  const objTopY = axisY - objHeight * 8;
  const imgX = optics.isInfinity ? null : clampPx(poleX + optics.v * scaleOptics, 18, 490);
  const imgTopY = optics.isInfinity ? axisY : clampPx(axisY - optics.hi * 8, 22, 278);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Atom className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Interactive STEM Simulators
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Manipulate physical variables directly and watch rays, currents, graphs, and stoichiometry respond in real time.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="STEM Simulator Modes">
          {[
            { id: 'optics' as SimTab, label: 'Ray Optics', icon: Compass },
            { id: 'circuits' as SimTab, label: 'Ohm’s Law Lab', icon: Atom },
            { id: 'quadratic' as SimTab, label: 'Quadratic Plotter', icon: FunctionSquare },
            { id: 'chemistry' as SimTab, label: 'Chem Balancer & pH', icon: FlaskConical },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* SIMULATOR 1: RAY OPTICS */}
      {activeTab === 'optics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-4 sm:p-5 bg-slate-50 dark:bg-slate-950/60 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-2">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Spherical Mirror Principal Plane · 1/f = 1/v + 1/u
              </span>
              <span className="font-mono tabular-nums">f = {optics.f} cm · u = {optics.u} cm</span>
            </div>
            <svg viewBox="0 0 500 300" className="w-full h-64 sm:h-72 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              {/* Grid lines */}
              <line x1="10" y1={axisY} x2="490" y2={axisY} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 4" />
              <text x="16" y={axisY - 6} fontSize="10" fill="#64748b">Principal Axis</text>

              {/* Spherical mirror arc */}
              {mirrorType === 'concave' ? (
                <path d={`M ${poleX - 10} 40 Q ${poleX + 14} ${axisY} ${poleX - 10} 260`} fill="none" stroke="#0f172a" className="dark:stroke-slate-200" strokeWidth="4" />
              ) : (
                <path d={`M ${poleX + 10} 40 Q ${poleX - 14} ${axisY} ${poleX + 10} 260`} fill="none" stroke="#0f172a" className="dark:stroke-slate-200" strokeWidth="4" />
              )}

              {/* Pole P, Focus F, Center C */}
              <circle cx={poleX} cy={axisY} r="3" fill="#475569" />
              <text x={poleX + 4} y={axisY + 14} fontSize="10" fill="#475569" fontWeight="bold">P</text>
              {fPx > 15 && fPx < 485 && (
                <>
                  <circle cx={fPx} cy={axisY} r="3.5" fill="#4f46e5" />
                  <text x={fPx - 4} y={axisY + 15} fontSize="10" fill="#4f46e5" fontWeight="bold">F</text>
                </>
              )}
              {cPx > 15 && cPx < 485 && (
                <>
                  <circle cx={cPx} cy={axisY} r="3.5" fill="#0284c7" />
                  <text x={cPx - 4} y={axisY + 15} fontSize="10" fill="#0284c7" fontWeight="bold">C</text>
                </>
              )}

              {/* Object Arrow */}
              <line x1={objX} y1={axisY} x2={objX} y2={objTopY} stroke="#16a34a" strokeWidth="3" />
              <polygon points={`${objX},${objTopY - 5} ${objX - 4},${objTopY + 3} ${objX + 4},${objTopY + 3}`} fill="#16a34a" />
              <text x={objX - 12} y={objTopY - 8} fontSize="10" fill="#16a34a" fontWeight="bold">Object</text>

              {/* Ray 1: Parallel to axis -> through F */}
              <line x1={objX} y1={objTopY} x2={poleX} y2={objTopY} stroke="#f59e0b" strokeWidth="1.8" />
              {!optics.isInfinity && imgX !== null && (
                <>
                  {mirrorType === 'concave' && optics.isReal ? (
                    <line x1={poleX} y1={objTopY} x2={imgX} y2={imgTopY} stroke="#f59e0b" strokeWidth="1.8" />
                  ) : (
                    <>
                      <line x1={poleX} y1={objTopY} x2={40} y2={objTopY - ((poleX - 40) / Math.max(10, Math.abs(fPx - poleX))) * (axisY - objTopY)} stroke="#f59e0b" strokeWidth="1.8" />
                      <line x1={poleX} y1={objTopY} x2={imgX} y2={imgTopY} stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4 3" />
                    </>
                  )}
                </>
              )}

              {/* Ray 2: Through Pole P */}
              <line x1={objX} y1={objTopY} x2={poleX} y2={axisY} stroke="#ec4899" strokeWidth="1.6" />
              {!optics.isInfinity && imgX !== null && (
                <line
                  x1={poleX}
                  y1={axisY}
                  x2={imgX}
                  y2={imgTopY}
                  stroke="#ec4899"
                  strokeWidth="1.5"
                  strokeDasharray={optics.isReal ? undefined : '4 3'}
                />
              )}

              {/* Image Arrow */}
              {!optics.isInfinity && imgX !== null && (
                <>
                  <line
                    x1={imgX}
                    y1={axisY}
                    x2={imgX}
                    y2={imgTopY}
                    stroke="#6366f1"
                    strokeWidth="3"
                    strokeDasharray={optics.isReal ? undefined : '4 2'}
                  />
                  <text x={clampPx(imgX - 16, 10, 440)} y={imgTopY < axisY ? imgTopY - 8 : imgTopY + 14} fontSize="10" fill="#6366f1" fontWeight="bold">
                    Image
                  </text>
                </>
              )}
            </svg>

            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Image Distance (v)</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                  {optics.isInfinity ? '∞' : `${optics.v.toFixed(2)} cm`}
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Magnification (m)</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                  {optics.isInfinity ? '∞' : `${optics.m.toFixed(2)}×`}
                </p>
              </div>
              <div className="col-span-2 p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Image Nature</p>
                <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{optics.nature}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 p-4 sm:p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Mirror Geometry</label>
              <div className="grid grid-cols-2 gap-2">
                {(['concave', 'convex'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setMirrorType(type)}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold capitalize border transition-colors ${
                      mirrorType === type
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {type} Mirror
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Focal Length |f|</label>
                <span className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400 font-bold">{focalMag} cm</span>
              </div>
              <input type="range" min={8} max={25} value={focalMag} onChange={(e) => setFocalMag(Number(e.target.value))} className="w-full accent-indigo-600" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Object Distance |u|</label>
                <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-bold">{objDist} cm</span>
              </div>
              <input type="range" min={5} max={60} value={objDist} onChange={(e) => setObjDist(Number(e.target.value))} className="w-full accent-emerald-600" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Object Height (h₀)</label>
                <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200 font-bold">{objHeight} cm</span>
              </div>
              <input type="range" min={2} max={8} value={objHeight} onChange={(e) => setObjHeight(Number(e.target.value))} className="w-full accent-slate-600" />
            </div>

            <button
              type="button"
              onClick={() => { setMirrorType('concave'); setFocalMag(15); setObjDist(36); setObjHeight(4); }}
              className="w-full py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Bench
            </button>
          </div>
        </div>
      )}

      {/* SIMULATOR 2: OHM'S LAW & CIRCUITS */}
      {activeTab === 'circuits' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-4 sm:p-5 bg-slate-50 dark:bg-slate-950/60 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-2">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                DC Circuit Analyzer · V = I · R_eq
              </span>
              <span className="font-mono tabular-nums capitalize">{circuitMode} Topology</span>
            </div>

            <svg viewBox="0 0 500 260" className="w-full h-60 sm:h-64 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              {/* Outer Wire Loop */}
              <rect x="70" y="55" width="360" height="150" rx="8" fill="none" stroke="#64748b" strokeWidth="3" />

              {/* Battery on left */}
              <rect x="54" y="102" width="32" height="56" fill="#ffffff" className="dark:fill-slate-900" />
              <line x1="58" y1="120" x2="82" y2="120" stroke="#ef4444" strokeWidth="4" />
              <line x1="63" y1="138" x2="77" y2="138" stroke="#0f172a" className="dark:stroke-slate-300" strokeWidth="2.5" />
              <text x="16" y="133" fontSize="11" fill="#ef4444" fontWeight="bold">{voltage} V</text>

              {circuitMode === 'series' ? (
                <>
                  {/* Resistor 1 top */}
                  <rect x="145" y="42" width="76" height="26" rx="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="160" y="59" fontSize="11" fill="#312e81" fontWeight="bold">R₁ = {r1}Ω</text>
                  {/* Resistor 2 top */}
                  <rect x="285" y="42" width="76" height="26" rx="4" fill="#ecfeff" stroke="#0284c7" strokeWidth="2" />
                  <text x="300" y="59" fontSize="11" fill="#0c4a6e" fontWeight="bold">R₂ = {r2}Ω</text>
                </>
              ) : (
                <>
                  {/* Middle branch */}
                  <line x1="150" y1="130" x2="350" y2="130" stroke="#64748b" strokeWidth="3" />
                  <line x1="150" y1="55" x2="150" y2="130" stroke="#64748b" strokeWidth="3" />
                  <line x1="350" y1="55" x2="350" y2="130" stroke="#64748b" strokeWidth="3" />
                  {/* R1 upper branch */}
                  <rect x="212" y="42" width="76" height="26" rx="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="227" y="59" fontSize="11" fill="#312e81" fontWeight="bold">R₁ = {r1}Ω</text>
                  {/* R2 lower branch */}
                  <rect x="212" y="117" width="76" height="26" rx="4" fill="#ecfeff" stroke="#0284c7" strokeWidth="2" />
                  <text x="227" y="134" fontSize="11" fill="#0c4a6e" fontWeight="bold">R₂ = {r2}Ω</text>
                </>
              )}

              {/* Ammeter on bottom */}
              <circle cx="250" cy="205" r="18" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
              <text x="245" y="209" fontSize="12" fill="#92400e" fontWeight="bold">A</text>
              <text x="212" y="242" fontSize="11" fill="#b45309" fontWeight="bold">
                I_total = {circuit.totalCurrent.toFixed(2)} A
              </text>
            </svg>

            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Equivalent R_eq</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">{circuit.req.toFixed(2)} Ω</p>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Total Current (I)</p>
                <p className="text-sm font-bold text-amber-600 dark:text-amber-400 font-mono tabular-nums">{circuit.totalCurrent.toFixed(2)} A</p>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Branch Drops</p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono tabular-nums">
                  V₁={circuit.v1.toFixed(1)}V · V₂={circuit.v2.toFixed(1)}V
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Power (P = V·I)</p>
                <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 font-mono tabular-nums">{circuit.power.toFixed(1)} W</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 p-4 sm:p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Connection Topology</label>
              <div className="grid grid-cols-2 gap-2">
                {(['series', 'parallel'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCircuitMode(m)}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold capitalize border transition-colors ${
                      circuitMode === m
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Source Voltage (V)</label>
                <span className="font-mono tabular-nums text-red-600 dark:text-red-400 font-bold">{voltage} V</span>
              </div>
              <input type="range" min={2} max={24} value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} className="w-full accent-red-600" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Resistor R₁</label>
                <span className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400 font-bold">{r1} Ω</span>
              </div>
              <input type="range" min={1} max={20} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="w-full accent-indigo-600" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Resistor R₂</label>
                <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400 font-bold">{r2} Ω</span>
              </div>
              <input type="range" min={1} max={20} value={r2} onChange={(e) => setR2(Number(e.target.value))} className="w-full accent-sky-600" />
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p className="font-semibold text-slate-800 dark:text-white">Branch Currents</p>
              <p className="font-mono tabular-nums">I₁ = {circuit.i1.toFixed(2)} A · I₂ = {circuit.i2.toFixed(2)} A</p>
            </div>
          </div>
        </div>
      )}

      {/* SIMULATOR 3: QUADRATIC PARABOLA EXPLORER */}
      {activeTab === 'quadratic' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-4 sm:p-5 bg-slate-50 dark:bg-slate-950/60 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-2">
              <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono">
                y = {quadA.toFixed(1)}x² {quadB >= 0 ? '+' : '−'} {Math.abs(quadB).toFixed(1)}x {quadC >= 0 ? '+' : '−'} {Math.abs(quadC).toFixed(1)}
              </span>
              <span className="font-mono tabular-nums">Domain [-10, 10]</span>
            </div>

            <svg viewBox="0 0 440 300" className="w-full h-64 sm:h-72 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              {/* Minor grid lines */}
              {[-8, -6, -4, -2, 2, 4, 6, 8].map((g) => (
                <React.Fragment key={g}>
                  <line x1={220 + g * 18} y1="10" x2={220 + g * 18} y2="290" stroke="#e2e8f0" className="dark:stroke-slate-800" strokeWidth="1" />
                  <line x1="20" y1={150 - g * 12} x2="420" y2={150 - g * 12} stroke="#e2e8f0" className="dark:stroke-slate-800" strokeWidth="1" />
                </React.Fragment>
              ))}
              {/* Axes */}
              <line x1="20" y1="150" x2="420" y2="150" stroke="#64748b" strokeWidth="1.5" />
              <line x1="220" y1="10" x2="220" y2="290" stroke="#64748b" strokeWidth="1.5" />

              {/* Axis of symmetry */}
              {!quadratic.isLinear && (
                <line
                  x1={220 + quadratic.vx * 18}
                  y1="10"
                  x2={220 + quadratic.vx * 18}
                  y2="290"
                  stroke="#94a3b8"
                  strokeDasharray="4 4"
                  strokeWidth="1.2"
                />
              )}

              {/* Parabola Curve */}
              {quadratic.polyline && (
                <polyline fill="none" stroke="#4f46e5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={quadratic.polyline} />
              )}

              {/* Vertex Marker */}
              {!quadratic.isLinear && 150 - quadratic.vy * 12 >= 10 && 150 - quadratic.vy * 12 <= 290 && (
                <circle cx={220 + quadratic.vx * 18} cy={150 - quadratic.vy * 12} r="4.5" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
              )}

              {/* Root Markers */}
              {quadratic.roots.map((rx, idx) => (
                <circle key={idx} cx={220 + rx * 18} cy={150} r="4.5" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
              ))}
            </svg>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Discriminant (Δ = b² − 4ac)</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">{quadratic.disc.toFixed(2)}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Vertex (h, k)</p>
                <p className="text-sm font-bold text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                  {quadratic.isLinear ? 'Linear (No vertex)' : `(${quadratic.vx.toFixed(2)}, ${quadratic.vy.toFixed(2)})`}
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Real Roots (x-intercepts)</p>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                  {quadratic.roots.length === 0 ? 'None (Complex)' : quadratic.roots.map((r) => r.toFixed(2)).join(', ')}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 p-4 sm:p-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Coefficient a (Curvature)</label>
                <span className="font-mono tabular-nums font-bold text-indigo-600 dark:text-indigo-400">{quadA.toFixed(1)}</span>
              </div>
              <input type="range" min={-3} max={3} step={0.2} value={quadA} onChange={(e) => setQuadA(Number(e.target.value))} className="w-full accent-indigo-600" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Coefficient b (Slope shift)</label>
                <span className="font-mono tabular-nums font-bold text-indigo-600 dark:text-indigo-400">{quadB.toFixed(1)}</span>
              </div>
              <input type="range" min={-8} max={8} step={0.5} value={quadB} onChange={(e) => setQuadB(Number(e.target.value))} className="w-full accent-indigo-600" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Constant c (y-intercept)</label>
                <span className="font-mono tabular-nums font-bold text-indigo-600 dark:text-indigo-400">{quadC.toFixed(1)}</span>
              </div>
              <input type="range" min={-8} max={8} step={0.5} value={quadC} onChange={(e) => setQuadC(Number(e.target.value))} className="w-full accent-indigo-600" />
            </div>
            <button
              type="button"
              onClick={() => { setQuadA(1); setQuadB(-2); setQuadC(-3); }}
              className="w-full py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset y = x² − 2x − 3
            </button>
          </div>
        </div>
      )}

      {/* SIMULATOR 4: CHEMICAL EQUATION BALANCER & pH LAB */}
      {activeTab === 'chemistry' && (
        <div className="p-4 sm:p-5 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Equation Balancer */}
            <div className="lg:col-span-7 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Stoichiometry Equation Balancer</h4>
                <select
                  aria-label="Choose Chemical Equation"
                  value={eqIndex}
                  onChange={(e) => handleSelectEq(Number(e.target.value))}
                  className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-medium"
                >
                  {CHEM_EQUATIONS.map((eq, idx) => (
                    <option key={eq.id} value={idx}>{eq.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 py-3 px-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                {currentEq.reactants.map((r, idx) => (
                  <React.Fragment key={r.formula}>
                    {idx > 0 && <span className="text-lg font-bold text-slate-400">+</span>}
                    <div className="flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800">
                      <input
                        type="number"
                        min={1}
                        max={8}
                        aria-label={`Coefficient for ${r.formula}`}
                        value={rCoeffs[idx] ?? 1}
                        onChange={(e) => {
                          const next = [...rCoeffs];
                          next[idx] = Math.max(1, Math.min(8, Number(e.target.value) || 1));
                          setRCoeffs(next);
                        }}
                        className="w-11 text-center font-mono font-bold text-sm bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 rounded border border-indigo-300 dark:border-indigo-700 py-0.5"
                      />
                      <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">{r.formula}</span>
                    </div>
                  </React.Fragment>
                ))}
                <span className="text-xl font-bold text-slate-500 px-1">→</span>
                {currentEq.products.map((p, idx) => (
                  <React.Fragment key={p.formula}>
                    {idx > 0 && <span className="text-lg font-bold text-slate-400">+</span>}
                    <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800">
                      <input
                        type="number"
                        min={1}
                        max={8}
                        aria-label={`Coefficient for ${p.formula}`}
                        value={pCoeffs[idx] ?? 1}
                        onChange={(e) => {
                          const next = [...pCoeffs];
                          next[idx] = Math.max(1, Math.min(8, Number(e.target.value) || 1));
                          setPCoeffs(next);
                        }}
                        className="w-11 text-center font-mono font-bold text-sm bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 rounded border border-emerald-300 dark:border-emerald-700 py-0.5"
                      />
                      <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">{p.formula}</span>
                    </div>
                  </React.Fragment>
                ))}
              </div>

              {/* Atom inventory table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-1.5 text-left font-semibold">Element</th>
                      <th className="py-1.5 text-right font-semibold">Reactants (LHS)</th>
                      <th className="py-1.5 text-right font-semibold">Products (RHS)</th>
                      <th className="py-1.5 text-right font-semibold">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chemAudit.elements.map((el) => {
                      const match = chemAudit.leftCounts[el] === chemAudit.rightCounts[el];
                      return (
                        <tr key={el} className="border-b border-slate-100 dark:border-slate-800/60">
                          <td className="py-1.5 font-mono font-bold text-slate-800 dark:text-slate-200">{el}</td>
                          <td className="py-1.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">{chemAudit.leftCounts[el]}</td>
                          <td className="py-1.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">{chemAudit.rightCounts[el]}</td>
                          <td className={`py-1.5 text-right font-semibold ${match ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                            {match ? 'Equal' : 'Mismatch'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className={`text-xs font-semibold flex items-center gap-1.5 ${chemAudit.isBalanced ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                  {chemAudit.isBalanced ? <CheckCircle2 className="w-4 h-4" /> : <HelpCircle className="w-4 h-4" />}
                  {chemAudit.isBalanced ? 'Balanced! Conservation of mass satisfied.' : 'Adjust coefficients until LHS = RHS for every atom.'}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRCoeffs([...currentEq.solutionR]);
                    setPCoeffs([...currentEq.solutionP]);
                  }}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Show Balanced Hint
                </button>
              </div>
            </div>

            {/* Interactive pH Scale */}
            <div className="lg:col-span-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Universal pH Indicator Lab</h4>
                <span className="font-mono font-bold text-base tabular-nums" style={{ color: phDescriptor.color }}>
                  pH {phValue.toFixed(1)}
                </span>
              </div>

              <div
                className="h-5 rounded-full border border-slate-200 dark:border-slate-700"
                style={{
                  background: 'linear-gradient(90deg, #dc2626 0%, #f97316 25%, #eab308 42%, #16a34a 50%, #0284c7 72%, #4f46e5 100%)',
                }}
              />
              <input
                type="range"
                min={0}
                max={14}
                step={0.1}
                aria-label="pH scale slider"
                value={phValue}
                onChange={(e) => setPhValue(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />

              <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <p className="text-xs font-bold" style={{ color: phDescriptor.color }}>{phDescriptor.label}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">{phDescriptor.hNote}</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PH_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setPhValue(preset.ph)}
                    className="px-2 py-1 rounded-md text-[11px] font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400"
                  >
                    {preset.name} ({preset.ph})
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
