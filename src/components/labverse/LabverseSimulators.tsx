import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import type { SimulatorId } from '../../types/labverse';
import { InteractiveStemSimulators } from '../InteractiveStemSimulators';
import { OpticalBenchLab, ScrewGaugeLab, VernierCalipersLab } from './PrecisionInstruments';

interface LabverseSimulatorsProps {
  simulatorId: SimulatorId;
  onStateSummary?: (summary: string) => void;
}

const PH_SOLUTIONS = [
  { name: 'Dilute HCl (Simulated)', pH: 1.2, litmus: 'Red', phenol: 'Colourless', methyl: 'Red', universal: '#dc2626' },
  { name: 'Lemon Juice', pH: 2.2, litmus: 'Red', phenol: 'Colourless', methyl: 'Red', universal: '#ef4444' },
  { name: 'Vinegar', pH: 3.1, litmus: 'Red', phenol: 'Colourless', methyl: 'Orange-Red', universal: '#f97316' },
  { name: 'Pure Water', pH: 7.0, litmus: 'No change', phenol: 'Colourless', methyl: 'Orange-Yellow', universal: '#22c55e' },
  { name: 'Baking Soda', pH: 8.4, litmus: 'Blue', phenol: 'Light Pink', methyl: 'Yellow', universal: '#0ea5e9' },
  { name: 'Soap Solution', pH: 9.8, litmus: 'Blue', phenol: 'Pink', methyl: 'Yellow', universal: '#3b82f6' },
  { name: 'Dilute NaOH (Simulated)', pH: 13.0, litmus: 'Blue', phenol: 'Deep Pink', methyl: 'Yellow', universal: '#7c3aed' },
];

const MIX_REACTIONS = [
  { key: 'HCl+NaOH', a: 'HCl (aq)', b: 'NaOH (aq)', color: '#d1fae5', effect: 'Neutralization (Exothermic)', gasOrPpt: 'None — forms NaCl + H₂O', deltaT: '+5.4 °C', eq: 'HCl + NaOH → NaCl + H₂O' },
  { key: 'BaCl2+Na2SO4', a: 'BaCl₂ (aq)', b: 'Na₂SO₄ (aq)', color: '#f8fafc', effect: 'Double Displacement', gasOrPpt: 'White precipitate (BaSO₄)', deltaT: '+0.4 °C', eq: 'BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl' },
  { key: 'CuSO4+Fe', a: 'CuSO₄ (aq)', b: 'Fe nail (s)', color: '#86efac', effect: 'Displacement Reaction', gasOrPpt: 'Blue → pale green + reddish Cu deposit', deltaT: '+1.8 °C', eq: 'Fe + CuSO₄ → FeSO₄ + Cu↓' },
  { key: 'Vinegar+BakingSoda', a: 'CH₃COOH', b: 'NaHCO₃', color: '#e0f2fe', effect: 'Effervescence (Endothermic)', gasOrPpt: 'Vigorous CO₂ gas bubbles', deltaT: '−2.1 °C', eq: 'CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑' },
];

const PERIODIC_ELEMENTS = [
  { z: 1, sym: 'H', name: 'Hydrogen', mass: '1.008', cat: 'Non-metal', shells: [1] },
  { z: 2, sym: 'He', name: 'Helium', mass: '4.003', cat: 'Noble gas', shells: [2] },
  { z: 3, sym: 'Li', name: 'Lithium', mass: '6.94', cat: 'Alkali metal', shells: [2, 1] },
  { z: 4, sym: 'Be', name: 'Beryllium', mass: '9.012', cat: 'Alkaline earth', shells: [2, 2] },
  { z: 5, sym: 'B', name: 'Boron', mass: '10.81', cat: 'Metalloid', shells: [2, 3] },
  { z: 6, sym: 'C', name: 'Carbon', mass: '12.011', cat: 'Non-metal', shells: [2, 4] },
  { z: 7, sym: 'N', name: 'Nitrogen', mass: '14.007', cat: 'Non-metal', shells: [2, 5] },
  { z: 8, sym: 'O', name: 'Oxygen', mass: '15.999', cat: 'Non-metal', shells: [2, 6] },
  { z: 9, sym: 'F', name: 'Fluorine', mass: '18.998', cat: 'Halogen', shells: [2, 7] },
  { z: 10, sym: 'Ne', name: 'Neon', mass: '20.180', cat: 'Noble gas', shells: [2, 8] },
  { z: 11, sym: 'Na', name: 'Sodium', mass: '22.990', cat: 'Alkali metal', shells: [2, 8, 1] },
  { z: 12, sym: 'Mg', name: 'Magnesium', mass: '24.305', cat: 'Alkaline earth', shells: [2, 8, 2] },
  { z: 13, sym: 'Al', name: 'Aluminium', mass: '26.982', cat: 'Metal', shells: [2, 8, 3] },
  { z: 14, sym: 'Si', name: 'Silicon', mass: '28.085', cat: 'Metalloid', shells: [2, 8, 4] },
  { z: 15, sym: 'P', name: 'Phosphorus', mass: '30.974', cat: 'Non-metal', shells: [2, 8, 5] },
  { z: 16, sym: 'S', name: 'Sulfur', mass: '32.06', cat: 'Non-metal', shells: [2, 8, 6] },
  { z: 17, sym: 'Cl', name: 'Chlorine', mass: '35.45', cat: 'Halogen', shells: [2, 8, 7] },
  { z: 18, sym: 'Ar', name: 'Argon', mass: '39.948', cat: 'Noble gas', shells: [2, 8, 8] },
  { z: 19, sym: 'K', name: 'Potassium', mass: '39.098', cat: 'Alkali metal', shells: [2, 8, 8, 1] },
  { z: 20, sym: 'Ca', name: 'Calcium', mass: '40.078', cat: 'Alkaline earth', shells: [2, 8, 8, 2] },
];

export const LabverseSimulators: React.FC<LabverseSimulatorsProps> = ({
  simulatorId,
  onStateSummary,
}) => {
  // Physics — Ohm's Law
  const [voltage, setVoltage] = useState(6);
  const [resistance, setResistance] = useState(10);
  // Series / Parallel
  const [circuitMode, setCircuitMode] = useState<'series' | 'parallel'>('series');
  const [r1, setR1] = useState(10);
  const [r2, setR2] = useState(20);
  // Snell's Law
  const [snellDir, setSnellDir] = useState<'air_glass' | 'glass_air'>('air_glass');
  const [incAngle, setIncAngle] = useState(35);
  // Pendulum
  const [pendLen, setPendLen] = useState(1.0);
  const [pendGravity, setPendGravity] = useState(9.8);
  const [pendPlaying, setPendPlaying] = useState(true);
  const [pendPhase, setPendPhase] = useState(0);
  // Wave Sound
  const [freq, setFreq] = useState(440);
  const [amp, setAmp] = useState(0.6);
  const [soundOn, setSoundOn] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  // Magnet
  const [magFlip, setMagFlip] = useState(false);
  const [probeAngle, setProbeAngle] = useState(45);

  // Chemistry
  const [phIdx, setPhIdx] = useState(3);
  const [indicator, setIndicator] = useState<'universal' | 'litmus' | 'phenol' | 'methyl'>('universal');
  const [mixIdx, setMixIdx] = useState(0);
  const [sepMix, setSepMix] = useState<'sand_water' | 'salt_water' | 'iron_sand' | 'ink_water'>('sand_water');
  const [sepMethod, setSepMethod] = useState<'filtration' | 'evaporation' | 'magnet' | 'distillation'>('filtration');
  const [metalStrip, setMetalStrip] = useState<'Zn' | 'Fe' | 'Cu' | 'Ag'>('Zn');
  const [saltSol, setSaltSol] = useState<'ZnSO4' | 'FeSO4' | 'CuSO4' | 'AgNO3'>('CuSO4');
  const [elemZ, setElemZ] = useState(6);

  // Biology
  const [organ, setOrgan] = useState<'heart' | 'lungs' | 'brain' | 'kidney' | 'stomach'>('heart');
  const [cellType, setCellType] = useState<'plant' | 'animal'>('plant');
  const [organelle, setOrganelle] = useState('Nucleus');
  const [slide, setSlide] = useState<'onion' | 'cheek' | 'stomata' | 'spirogyra'>('onion');
  const [magPower, setMagPower] = useState<100 | 200 | 400>(100);
  const [focusPos, setFocusPos] = useState(72);
  const [lightLvl, setLightLvl] = useState(65);
  const [co2Lvl, setCo2Lvl] = useState(50);
  const [tempC, setTempC] = useState(26);
  const [p1, setP1] = useState<'TT' | 'Tt' | 'tt'>('Tt');
  const [p2, setP2] = useState<'TT' | 'Tt' | 'tt'>('Tt');
  const [producerJ, setProducerJ] = useState(10000);

  // Math
  const [solidType, setSolidType] = useState<'cube' | 'cylinder' | 'cone' | 'sphere'>('cylinder');
  const [dimR, setDimR] = useState(5);
  const [dimH, setDimH] = useState(10);
  const [trigDeg, setTrigDeg] = useState(45);
  const [coinHeads, setCoinHeads] = useState(0);
  const [coinTails, setCoinTails] = useState(0);
  const [diceCounts, setDiceCounts] = useState<number[]>([0, 0, 0, 0, 0, 0]);
  const [ax, setAx] = useState(1);
  const [ay, setAy] = useState(2);
  const [bx, setBx] = useState(4);
  const [by, setBy] = useState(6);

  // Computer
  const [gate, setGate] = useState<'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR'>('AND');
  const [inA, setInA] = useState(1);
  const [inB, setInB] = useState(0);
  const [bits, setBits] = useState<number[]>([0, 0, 1, 0, 1, 0, 1, 0]);
  const [sortAlgo, setSortAlgo] = useState<'bubble' | 'selection'>('bubble');
  const [sortArr, setSortArr] = useState<number[]>([42, 19, 68, 12, 55, 29, 77, 8]);
  const [sortStepIdx, setSortStepIdx] = useState(0);
  const [sortSwaps, setSortSwaps] = useState(0);
  const [hwPart, setHwPart] = useState<'CPU' | 'RAM' | 'SSD' | 'BUS' | 'OS'>('CPU');
  const [packetHop, setPacketHop] = useState(0);
  const [samplePass, setSamplePass] = useState('Study#2026!');

  // Pendulum loop
  useEffect(() => {
    if (simulatorId !== 'pendulum_gravity' || !pendPlaying) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const omega = Math.sqrt(pendGravity / pendLen);
      setPendPhase((p) => p + omega * dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [simulatorId, pendPlaying, pendLen, pendGravity]);

  // Web Audio cleanup for sound wave simulator
  useEffect(() => {
    if (simulatorId !== 'wave_sound' || !soundOn) {
      if (oscRef.current) {
        try { oscRef.current.stop(); } catch { /* ignore */ }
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
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.value = Math.min(0.18, amp * 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        oscRef.current = osc;
        gainRef.current = gain;
      } else {
        oscRef.current.frequency.setValueAtTime(freq, ctx.currentTime);
        gainRef.current?.gain.setValueAtTime(Math.min(0.18, amp * 0.16), ctx.currentTime);
      }
    } catch {
      // Ignore audio restrictions
    }
  }, [simulatorId, soundOn, freq, amp]);

  useEffect(() => {
    return () => {
      try { oscRef.current?.stop(); } catch { /* ignore */ }
      try { void audioCtxRef.current?.close(); } catch { /* ignore */ }
    };
  }, []);

  // Push concise state summary upward for AI Lab Assistant context
  useEffect(() => {
    if (!onStateSummary) return;
    if (simulatorId === 'ohms_law') {
      const i = voltage / resistance;
      onStateSummary(`Voltage=${voltage}V, Resistance=${resistance}Ω, Current=${i.toFixed(2)}A, Power=${(voltage * i).toFixed(2)}W`);
    } else if (simulatorId === 'ph_indicators') {
      const s = PH_SOLUTIONS[phIdx];
      onStateSummary(`Testing ${s.name}, pH=${s.pH}, Indicator=${indicator}`);
    } else if (simulatorId === 'photosynthesis') {
      onStateSummary(`Light=${lightLvl}%, CO2=${co2Lvl}%, Temp=${tempC}°C`);
    } else if (simulatorId === 'logic_gates') {
      onStateSummary(`Gate=${gate}, A=${inA}, B=${inB}`);
    }
  }, [simulatorId, voltage, resistance, phIdx, indicator, lightLvl, co2Lvl, tempC, gate, inA, inB, onStateSummary]);

  const punnett = useMemo(() => {
    const g1 = [p1[0], p1[1]];
    const g2 = [p2[0], p2[1]];
    const grid = g1.flatMap((a) => g2.map((b) => [a, b].sort().join('')));
    const tall = grid.filter((g) => g.includes('T')).length;
    return { g1, g2, grid, tallPct: (tall / 4) * 100, dwarfPct: ((4 - tall) / 4) * 100 };
  }, [p1, p2]);

  if (simulatorId === 'vernier_calipers') return <VernierCalipersLab />;
  if (simulatorId === 'screw_gauge') return <ScrewGaugeLab />;
  if (simulatorId === 'optics_lens_mirror') {
    return (
      <div className="space-y-4">
        <OpticalBenchLab />
      </div>
    );
  }
  // Reuse existing robust STEM simulator suite for equation balancer & quadratic graph
  if (simulatorId === 'equation_balancer' || simulatorId === 'graph_plotter') {
    return (
      <div className="space-y-3">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Interactive Simulation · Select the matching tab below ({simulatorId === 'equation_balancer' ? 'Chemistry Balancer' : 'Quadratic Grapher'}) to adjust live variables.
        </div>
        <InteractiveStemSimulators />
      </div>
    );
  }

  // ---------------- PHYSICS ----------------
  if (simulatorId === 'ohms_law') {
    const current = voltage / resistance;
    const power = voltage * current;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Voltage V: <span className="font-bold tabular-nums">{voltage} V</span>
              <input type="range" min={1} max={24} value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} className="w-full mt-1" />
            </label>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Resistance R: <span className="font-bold tabular-nums">{resistance} Ω</span>
              <input type="range" min={2} max={50} value={resistance} onChange={(e) => setResistance(Number(e.target.value))} className="w-full mt-1" />
            </label>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/70 dark:bg-slate-900/70">
                <div className="text-slate-500">Current (I = V/R)</div>
                <div className="text-xl font-bold text-sky-600 dark:text-sky-400 tabular-nums">{current.toFixed(2)} A</div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/70 dark:bg-slate-900/70">
                <div className="text-slate-500">Power (P = VI)</div>
                <div className="text-xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">{power.toFixed(2)} W</div>
              </div>
            </div>
          </div>
          <svg viewBox="0 0 300 180" className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2">
            <line x1="36" y1="150" x2="280" y2="150" stroke="#475569" strokeWidth="1.5" />
            <line x1="36" y1="20" x2="36" y2="150" stroke="#475569" strokeWidth="1.5" />
            <line
              x1="36"
              y1="150"
              x2={36 + (voltage / 24) * 235}
              y2={150 - Math.min(125, (current / 4) * 125)}
              stroke="#38bdf8"
              strokeWidth="2.5"
            />
            <circle cx={36 + (voltage / 24) * 235} cy={150 - Math.min(125, (current / 4) * 125)} r="5" fill="#fbbf24" />
            <text x="150" y="172" fill="#94a3b8" fontSize="10" textAnchor="middle">Voltage V (0–24 V)</text>
            <text x="14" y="88" fill="#94a3b8" fontSize="10" transform="rotate(-90 14 88)" textAnchor="middle">Current I (A)</text>
            <text x="155" y="34" fill="#e2e8f0" fontSize="11" fontWeight="bold" textAnchor="middle">Live V–I Characteristic (R = {resistance} Ω)</text>
          </svg>
        </div>
      </div>
    );
  }

  if (simulatorId === 'circuits_series_parallel') {
    const rEq = circuitMode === 'series' ? r1 + r2 : (r1 * r2) / (r1 + r2);
    const vSupply = 12;
    const iTotal = vSupply / rEq;
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          {(['series', 'parallel'] as const).map((m) => (
            <button key={m} type="button" onClick={() => setCircuitMode(m)} className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer capitalize ${circuitMode === m ? 'bg-indigo-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>
              {m} Circuit
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label>R₁ = <strong>{r1} Ω</strong><input type="range" min={5} max={100} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="w-full" /></label>
          <label>R₂ = <strong>{r2} Ω</strong><input type="range" min={5} max={100} value={r2} onChange={(e) => setR2(Number(e.target.value))} className="w-full" /></label>
        </div>
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div className="text-slate-500">Equivalent R</div><div className="text-lg font-bold tabular-nums">{rEq.toFixed(2)} Ω</div></div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div className="text-slate-500">Supply Voltage</div><div className="text-lg font-bold tabular-nums">{vSupply} V</div></div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div className="text-slate-500">Total Current</div><div className="text-lg font-bold text-sky-500 tabular-nums">{iTotal.toFixed(2)} A</div></div>
        </div>
      </div>
    );
  }

  if (simulatorId === 'refraction_snell') {
    const n1 = snellDir === 'air_glass' ? 1.0 : 1.5;
    const n2 = snellDir === 'air_glass' ? 1.5 : 1.0;
    const radI = (incAngle * Math.PI) / 180;
    const sinR = (n1 / n2) * Math.sin(radI);
    const isTIR = sinR > 1;
    const radR = isTIR ? radI : Math.asin(Math.max(-1, Math.min(1, sinR)));
    const degR = (radR * 180) / Math.PI;
    const cx = 150, cy = 95;
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setSnellDir('air_glass')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${snellDir === 'air_glass' ? 'bg-indigo-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>Air → Glass (n: 1.0 → 1.5)</button>
          <button type="button" onClick={() => setSnellDir('glass_air')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${snellDir === 'glass_air' ? 'bg-indigo-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>Glass → Air (n: 1.5 → 1.0)</button>
        </div>
        <label className="block text-xs">Incident Angle θ₁ = <strong>{incAngle}°</strong><input type="range" min={0} max={80} value={incAngle} onChange={(e) => setIncAngle(Number(e.target.value))} className="w-full" /></label>
        <svg viewBox="0 0 300 190" className="w-full max-w-lg mx-auto rounded-xl bg-slate-950 border border-slate-800">
          <rect x="0" y="95" width="300" height="95" fill={snellDir === 'air_glass' ? '#0c4a6e' : '#1e293b'} opacity="0.55" />
          <line x1="150" y1="10" x2="150" y2="180" stroke="#64748b" strokeDasharray="4 4" />
          <line x1="0" y1="95" x2="300" y2="95" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1={cx - Math.sin(radI) * 80} y1={cy - Math.cos(radI) * 80} x2={cx} y2={cy} stroke="#fbbf24" strokeWidth="3" />
          <line x1={cx} y1={cy} x2={cx + Math.sin(radR) * 80} y2={isTIR ? cy - Math.cos(radR) * 80 : cy + Math.cos(radR) * 80} stroke={isTIR ? '#f43f5e' : '#38bdf8'} strokeWidth="3" />
          <text x="12" y="24" fill="#cbd5e1" fontSize="11">{snellDir === 'air_glass' ? 'Air (n₁=1.00)' : 'Glass (n₁=1.50)'}</text>
          <text x="12" y="176" fill="#cbd5e1" fontSize="11">{snellDir === 'air_glass' ? 'Glass (n₂=1.50)' : 'Air (n₂=1.00)'}</text>
        </svg>
        <div className="text-xs font-semibold text-center text-slate-700 dark:text-slate-200 tabular-nums">
          {isTIR ? 'Total Internal Reflection (Critical angle ≈ 41.8° exceeded!)' : `Refracted Angle θ₂ = ${degR.toFixed(1)}°  ·  sin θ₁ / sin θ₂ = ${(n2 / n1).toFixed(2)}`}
        </div>
      </div>
    );
  }

  if (simulatorId === 'pendulum_gravity') {
    const period = 2 * Math.PI * Math.sqrt(pendLen / pendGravity);
    const theta = 0.42 * Math.sin(pendPhase);
    const px = 150 + Math.sin(theta) * (75 + pendLen * 28);
    const py = 22 + Math.cos(theta) * (75 + pendLen * 28);
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2 items-center justify-between">
          <div className="flex gap-1.5">
            {[{ l: 'Earth (9.8)', g: 9.8 }, { l: 'Moon (1.62)', g: 1.62 }, { l: 'Mars (3.71)', g: 3.71 }].map((p) => (
              <button key={p.l} type="button" onClick={() => setPendGravity(p.g)} className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${pendGravity === p.g ? 'bg-indigo-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>{p.l}</button>
            ))}
          </div>
          <button type="button" onClick={() => setPendPlaying((v) => !v)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-semibold cursor-pointer">
            {pendPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />} {pendPlaying ? 'Pause' : 'Swing'}
          </button>
        </div>
        <label className="block text-xs">Length L = <strong>{pendLen.toFixed(2)} m</strong><input type="range" min={0.3} max={2.5} step={0.1} value={pendLen} onChange={(e) => setPendLen(Number(e.target.value))} className="w-full" /></label>
        <svg viewBox="0 0 300 185" className="w-full max-w-md mx-auto rounded-xl bg-slate-950 border border-slate-800">
          <line x1="80" y1="22" x2="220" y2="22" stroke="#94a3b8" strokeWidth="4" />
          <line x1="150" y1="22" x2={px} y2={py} stroke="#38bdf8" strokeWidth="2.5" />
          <circle cx={px} cy={py} r="13" fill="#f59e0b" />
          <text x="150" y="175" fill="#e2e8f0" fontSize="11" textAnchor="middle">Time Period T = {period.toFixed(2)} s · g = {pendGravity} m/s²</text>
        </svg>
      </div>
    );
  }

  if (simulatorId === 'wave_sound') {
    const lambda = 343 / freq;
    const pts = Array.from({ length: 80 }, (_, i) => {
      const x = (i / 79) * 280 + 10;
      const y = 80 - Math.sin((i / 79) * (freq / 120) * Math.PI * 2) * (amp * 52);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
          <div className="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">f = {freq} Hz · λ = {lambda.toFixed(2)} m (in 20 °C air)</div>
          <button type="button" onClick={() => setSoundOn((s) => !s)} className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${soundOn ? 'bg-amber-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />} {soundOn ? 'Mute Tone' : 'Hear Gentle Tone'}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label>Frequency (Pitch)<strong> {freq} Hz</strong><input type="range" min={180} max={960} value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="w-full" /></label>
          <label>Amplitude (Loudness)<strong> {Math.round(amp * 100)}%</strong><input type="range" min={0.1} max={1} step={0.05} value={amp} onChange={(e) => setAmp(Number(e.target.value))} className="w-full" /></label>
        </div>
        <svg viewBox="0 0 300 160" className="w-full rounded-xl bg-slate-950 border border-slate-800">
          <line x1="10" y1="80" x2="290" y2="80" stroke="#334155" strokeDasharray="4 4" />
          <path d={pts} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
        </svg>
      </div>
    );
  }

  if (simulatorId === 'magnet_field') {
    const rad = (probeAngle * Math.PI) / 180;
    const bx = 150 + Math.cos(rad) * 78;
    const by = 85 + Math.sin(rad) * 58;
    const needleDeg = (magFlip ? 180 : 0) + (probeAngle * 2);
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2 items-center justify-between">
          <button type="button" onClick={() => setMagFlip((f) => !f)} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer">Flip N / S Poles</button>
          <label className="text-xs flex items-center gap-2">Compass Angle <strong>{probeAngle}°</strong><input type="range" min={0} max={360} value={probeAngle} onChange={(e) => setProbeAngle(Number(e.target.value))} /></label>
        </div>
        <svg viewBox="0 0 300 170" className="w-full max-w-md mx-auto rounded-xl bg-slate-950 border border-slate-800">
          <ellipse cx="150" cy="85" rx="95" ry="52" fill="none" stroke="#38bdf8" strokeDasharray="4 4" opacity="0.55" />
          <ellipse cx="150" cy="85" rx="120" ry="70" fill="none" stroke="#38bdf8" strokeDasharray="4 4" opacity="0.3" />
          <rect x="96" y="70" width="54" height="30" rx="4" fill={magFlip ? '#2563eb' : '#dc2626'} />
          <rect x="150" y="70" width="54" height="30" rx="4" fill={magFlip ? '#dc2626' : '#2563eb'} />
          <text x="123" y="89" fill="#fff" fontSize="13" fontWeight="bold" textAnchor="middle">{magFlip ? 'S' : 'N'}</text>
          <text x="177" y="89" fill="#fff" fontSize="13" fontWeight="bold" textAnchor="middle">{magFlip ? 'N' : 'S'}</text>
          <g transform={`translate(${bx},${by}) rotate(${needleDeg})`}>
            <circle r="11" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
            <polygon points="-3,0 3,0 0,-9" fill="#ef4444" />
            <polygon points="-3,0 3,0 0,9" fill="#cbd5e1" />
          </g>
        </svg>
      </div>
    );
  }

  // ---------------- CHEMISTRY ----------------
  if (simulatorId === 'ph_indicators') {
    const sol = PH_SOLUTIONS[phIdx];
    const displayColor =
      indicator === 'universal'
        ? sol.universal
        : indicator === 'litmus'
          ? sol.litmus === 'Red' ? '#dc2626' : sol.litmus === 'Blue' ? '#2563eb' : '#94a3b8'
          : indicator === 'phenol'
            ? sol.phenol.includes('Pink') ? '#ec4899' : '#e2e8f0'
            : sol.methyl.includes('Red') ? '#ef4444' : '#eab308';
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {PH_SOLUTIONS.map((s, i) => (
            <button key={s.name} type="button" onClick={() => setPhIdx(i)} className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${phIdx === i ? 'bg-emerald-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>
              {s.name}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {([
            { id: 'universal', label: 'Universal pH' },
            { id: 'litmus', label: 'Litmus' },
            { id: 'phenol', label: 'Phenolphthalein' },
            { id: 'methyl', label: 'Methyl Orange' },
          ] as const).map((ind) => (
            <button key={ind.id} type="button" onClick={() => setIndicator(ind.id)} className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${indicator === ind.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
              {ind.label}
            </button>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-5 rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50/70 dark:bg-slate-900/60">
          <div className="w-24 h-28 rounded-b-3xl border-4 border-t-0 border-slate-300 dark:border-slate-600 flex items-end overflow-hidden bg-white/30">
            <div className="w-full h-3/4 transition-colors duration-300" style={{ backgroundColor: displayColor }} />
          </div>
          <div className="space-y-1 text-xs">
            <div className="text-sm font-bold text-slate-900 dark:text-white">{sol.name}</div>
            <div>Simulated pH: <strong className="tabular-nums">{sol.pH.toFixed(1)}</strong> ({sol.pH < 7 ? 'Acidic' : sol.pH > 7 ? 'Basic / Alkaline' : 'Neutral'})</div>
            <div>Litmus: <strong>{sol.litmus}</strong> · Phenolphthalein: <strong>{sol.phenol}</strong> · Methyl Orange: <strong>{sol.methyl}</strong></div>
            <div className="text-[11px] text-amber-600 dark:text-amber-400">Simulated observation only — do not handle strong acids/bases outside supervised school labs.</div>
          </div>
        </div>
      </div>
    );
  }

  if (simulatorId === 'chem_mixing') {
    const rxn = MIX_REACTIONS[mixIdx];
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {MIX_REACTIONS.map((r, i) => (
            <button key={r.key} type="button" onClick={() => setMixIdx(i)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${mixIdx === i ? 'bg-emerald-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>
              {r.a} + {r.b}
            </button>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-5 rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50/70 dark:bg-slate-900/60">
          <div className="w-24 h-28 rounded-b-2xl border-4 border-t-0 border-slate-400 overflow-hidden flex items-end bg-slate-950/20">
            <div className="w-full h-3/4 transition-colors duration-500 flex items-center justify-center text-[10px] font-bold text-slate-800" style={{ backgroundColor: rxn.color }}>
              ΔT {rxn.deltaT}
            </div>
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="font-mono font-bold text-sm text-indigo-600 dark:text-indigo-300">{rxn.eq}</div>
            <div>Type: <strong>{rxn.effect}</strong></div>
            <div>Observation: <strong>{rxn.gasOrPpt}</strong></div>
            <div>Simulated Thermometer ΔT: <strong className="tabular-nums">{rxn.deltaT}</strong></div>
          </div>
        </div>
      </div>
    );
  }

  if (simulatorId === 'chem_separation') {
    const correctMap: Record<typeof sepMix, typeof sepMethod> = {
      sand_water: 'filtration',
      salt_water: 'evaporation',
      iron_sand: 'magnet',
      ink_water: 'distillation',
    };
    const isMatch = correctMap[sepMix] === sepMethod;
    return (
      <div className="space-y-3 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label>Select Mixture
            <select value={sepMix} onChange={(e) => setSepMix(e.target.value as typeof sepMix)} className="w-full mt-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2">
              <option value="sand_water">Sand + Water (insoluble solid)</option>
              <option value="salt_water">Salt + Water (dissolved solid)</option>
              <option value="iron_sand">Iron Filings + Sand (magnetic)</option>
              <option value="ink_water">Blue Ink + Water (keep pure water)</option>
            </select>
          </label>
          <label>Choose Technique
            <select value={sepMethod} onChange={(e) => setSepMethod(e.target.value as typeof sepMethod)} className="w-full mt-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2">
              <option value="filtration">Filtration</option>
              <option value="evaporation">Evaporation</option>
              <option value="magnet">Magnetic Separation</option>
              <option value="distillation">Distillation</option>
            </select>
          </label>
        </div>
        <div className={`rounded-xl border p-3.5 flex items-start gap-2 ${isMatch ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200'}`}>
          {isMatch ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
          <span>{isMatch ? 'Correct! This physical separation matches the mixture property cleanly.' : 'That method will not cleanly separate these components. Check solubility, magnetism, or boiling point!'}</span>
        </div>
      </div>
    );
  }

  if (simulatorId === 'chem_reactivity') {
    const rank: Record<string, number> = { Zn: 4, Fe: 3, Cu: 2, Ag: 1 };
    const solMetal = saltSol.slice(0, 2) === 'Ag' ? 'Ag' : saltSol.slice(0, 2);
    const reacts = rank[metalStrip] > rank[solMetal];
    return (
      <div className="space-y-3 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label>Metal Strip
            <select value={metalStrip} onChange={(e) => setMetalStrip(e.target.value as typeof metalStrip)} className="w-full mt-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2">
              <option value="Zn">Zinc (Zn)</option>
              <option value="Fe">Iron (Fe)</option>
              <option value="Cu">Copper (Cu)</option>
              <option value="Ag">Silver (Ag)</option>
            </select>
          </label>
          <label>Salt Solution
            <select value={saltSol} onChange={(e) => setSaltSol(e.target.value as typeof saltSol)} className="w-full mt-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2">
              <option value="ZnSO4">ZnSO₄ (aq)</option>
              <option value="FeSO4">FeSO₄ (aq)</option>
              <option value="CuSO4">CuSO₄ (aq)</option>
              <option value="AgNO3">AgNO₃ (aq)</option>
            </select>
          </label>
        </div>
        <div className={`rounded-xl border p-3.5 ${reacts ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60'}`}>
          <strong>{reacts ? 'Displacement Reaction Occurs!' : 'No Reaction'}</strong>
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            {reacts ? `${metalStrip} is more reactive than ${solMetal}, so it displaces ${solMetal} ions from ${saltSol}.` : `${metalStrip} cannot displace ${solMetal} because ${metalStrip} sits equal or lower in the reactivity series (Zn > Fe > Cu > Ag).`}
          </p>
        </div>
      </div>
    );
  }

  if (simulatorId === 'periodic_table') {
    const el = PERIODIC_ELEMENTS.find((e) => e.z === elemZ) || PERIODIC_ELEMENTS[0];
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {PERIODIC_ELEMENTS.map((item) => (
            <button key={item.z} type="button" onClick={() => setElemZ(item.z)} className={`rounded-lg border p-2 text-center cursor-pointer transition-colors ${elemZ === item.z ? 'border-indigo-500 bg-indigo-600 text-white' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              <div className="text-[9px] opacity-70">{item.z}</div>
              <div className="text-xs font-bold">{item.sym}</div>
            </button>
          ))}
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between gap-4 text-xs bg-slate-50/70 dark:bg-slate-900/60">
          <div className="space-y-1">
            <div className="text-base font-bold text-slate-900 dark:text-white">{el.name} ({el.sym}) · Z = {el.z}</div>
            <div>Atomic Mass: <strong>{el.mass} u</strong> · Category: <strong>{el.cat}</strong></div>
            <div>Bohr Shells (K,L,M,N): <strong className="tabular-nums">{el.shells.join(', ')}</strong> · Valence Electrons: <strong>{el.shells[el.shells.length - 1]}</strong></div>
          </div>
          <svg viewBox="0 0 90 90" className="w-20 h-20 shrink-0">
            <circle cx="45" cy="45" r="9" fill="#6366f1" />
            <text x="45" y="48" fill="#fff" fontSize="8" textAnchor="middle">{el.sym}</text>
            {el.shells.map((cnt, sIdx) => {
              const r = 16 + sIdx * 9;
              return (
                <g key={sIdx}>
                  <circle cx="45" cy="45" r={r} fill="none" stroke="#64748b" strokeWidth="1" opacity="0.55" />
                  {Array.from({ length: cnt }).map((_, ei) => {
                    const ang = (ei / cnt) * Math.PI * 2;
                    return <circle key={ei} cx={45 + Math.cos(ang) * r} cy={45 + Math.sin(ang) * r} r="2.2" fill="#38bdf8" />;
                  })}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  // ---------------- BIOLOGY ----------------
  if (simulatorId === 'human_body') {
    const info: Record<typeof organ, { sys: string; role: string; key: string }> = {
      heart: { sys: 'Circulatory System', role: 'Four-chambered muscular pump maintaining double circulation (oxygen-poor → lungs, oxygen-rich → body).', key: 'Left ventricle wall is thickest.' },
      lungs: { sys: 'Respiratory System', role: 'Alveoli exchange inhaled O₂ into blood capillaries and expel CO₂.', key: 'Thin moist alveolar wall speeds diffusion.' },
      brain: { sys: 'Nervous System', role: 'Controls thought (cerebrum), balance (cerebellum), and involuntary breathing/heartbeat (medulla).', key: 'Protected by skull and meninges.' },
      kidney: { sys: 'Excretory System', role: 'Millions of nephrons filter nitrogenous waste (urea) and balance water/salts.', key: 'Nephron is the structural filtration unit.' },
      stomach: { sys: 'Digestive System', role: 'Secretes HCl, pepsin, and mucus to begin protein digestion.', key: 'Mucus shields lining from acid.' },
    };
    return (
      <div className="space-y-3 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {(['heart', 'lungs', 'brain', 'kidney', 'stomach'] as const).map((o) => (
            <button key={o} type="button" onClick={() => setOrgan(o)} className={`px-3 py-1.5 rounded-lg font-semibold capitalize cursor-pointer ${organ === o ? 'bg-lime-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>{o}</button>
          ))}
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-1.5 bg-slate-50/70 dark:bg-slate-900/60">
          <div className="text-sm font-bold text-slate-900 dark:text-white capitalize">{organ} · {info[organ].sys}</div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{info[organ].role}</p>
          <p className="text-indigo-600 dark:text-indigo-300 font-medium">Exam tip: {info[organ].key}</p>
        </div>
      </div>
    );
  }

  if (simulatorId === 'cell_explorer') {
    const items = cellType === 'plant'
      ? { Nucleus: 'Controls DNA & cell activity.', 'Cell Wall': 'Rigid cellulose outer layer (Plant only).', Chloroplast: 'Site of photosynthesis (Plant only).', 'Central Vacuole': 'Stores sap & maintains turgidity (large in plants).', Mitochondria: 'Generates ATP energy.' }
      : { Nucleus: 'Controls DNA & cell activity.', 'Plasma Membrane': 'Flexible selectively permeable boundary.', Mitochondria: 'Generates ATP energy.', Ribosomes: 'Synthesize proteins.', Golgi: 'Packages & ships proteins.' };
    return (
      <div className="space-y-3 text-xs">
        <div className="flex gap-2">
          <button type="button" onClick={() => { setCellType('plant'); setOrganelle('Cell Wall'); }} className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${cellType === 'plant' ? 'bg-lime-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>Plant Cell</button>
          <button type="button" onClick={() => { setCellType('animal'); setOrganelle('Nucleus'); }} className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${cellType === 'animal' ? 'bg-lime-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>Animal Cell</button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {Object.keys(items).map((k) => (
            <button key={k} type="button" onClick={() => setOrganelle(k)} className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${organelle === k ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>{k}</button>
          ))}
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50/70 dark:bg-slate-900/60">
          <strong className="text-sm">{organelle}</strong> ({cellType === 'plant' ? 'Plant Cell' : 'Animal Cell'}): {(items as Partial<Record<string, string>>)[organelle] || 'Select an organelle to inspect.'}
        </div>
      </div>
    );
  }

  if (simulatorId === 'microscope_lab') {
    const blurPx = Math.abs(focusPos - 72) * 0.14;
    const desc: Record<typeof slide, string> = {
      onion: 'Rectangular brick-like plant cells stained pink with safranin showing cell walls and nuclei.',
      cheek: 'Irregular flattened animal epithelial cells stained blue with methylene blue.',
      stomata: 'Bean-shaped guard cells surrounding stomatal pores for gas exchange.',
      spirogyra: 'Ribbon-like spiral chloroplasts inside filamentous green algae.',
    };
    return (
      <div className="space-y-3 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {(['onion', 'cheek', 'stomata', 'spirogyra'] as const).map((s) => (
            <button key={s} type="button" onClick={() => setSlide(s)} className={`px-3 py-1.5 rounded-lg font-semibold capitalize cursor-pointer ${slide === s ? 'bg-lime-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>{s} slide</button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label>Magnification: <strong>{magPower}×</strong>
            <div className="flex gap-1 mt-1">{([100, 200, 400] as const).map((m) => <button key={m} type="button" onClick={() => setMagPower(m)} className={`px-2 py-1 rounded text-[11px] cursor-pointer ${magPower === m ? 'bg-indigo-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>{m}×</button>)}</div>
          </label>
          <label>Fine Focus Knob: <strong>{focusPos}%</strong><input type="range" min={10} max={100} value={focusPos} onChange={(e) => setFocusPos(Number(e.target.value))} className="w-full mt-2" /></label>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-950 text-slate-200">
          <div className="w-32 h-32 rounded-full border-4 border-slate-600 overflow-hidden bg-slate-900 flex items-center justify-center shrink-0">
            <div style={{ filter: `blur(${blurPx}px)`, transform: `scale(${magPower / 150})` }} className="grid grid-cols-3 gap-1 transition-transform">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className={`w-6 h-5 border ${slide === 'cheek' ? 'rounded-full border-sky-400 bg-sky-500/30' : slide === 'stomata' ? 'rounded-full border-lime-400 bg-lime-500/30' : 'rounded-sm border-pink-400 bg-pink-500/25'} flex items-center justify-center`}>
                  <div className="w-1.5 h-1.5 rounded-full bg-white/80" />
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <div className="font-semibold text-white">{blurPx < 1.2 ? 'Sharp Focus Achieved!' : 'Adjust Focus Knob (~72%) for sharp image'}</div>
            <p className="text-slate-300">{desc[slide]}</p>
          </div>
        </div>
      </div>
    );
  }

  if (simulatorId === 'photosynthesis') {
    const lightFactor = Math.min(1, lightLvl / 75);
    const co2Factor = Math.min(1, co2Lvl / 60);
    const tempFactor = tempC > 42 ? Math.max(0.05, 1 - (tempC - 42) * 0.12) : Math.max(0.2, 1 - Math.abs(tempC - 28) / 35);
    const bubblesPerMin = Math.round(48 * Math.min(lightFactor, co2Factor) * tempFactor);
    return (
      <div className="space-y-3 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label>Light Intensity: <strong>{lightLvl}%</strong><input type="range" min={0} max={100} value={lightLvl} onChange={(e) => setLightLvl(Number(e.target.value))} className="w-full" /></label>
          <label>CO₂ Level: <strong>{co2Lvl}%</strong><input type="range" min={5} max={100} value={co2Lvl} onChange={(e) => setCo2Lvl(Number(e.target.value))} className="w-full" /></label>
          <label>Temperature: <strong>{tempC} °C</strong><input type="range" min={5} max={55} value={tempC} onChange={(e) => setTempC(Number(e.target.value))} className="w-full" /></label>
        </div>
        <div className="rounded-xl border border-lime-500/35 bg-lime-500/10 p-4 flex items-center justify-between">
          <div>
            <div className="text-slate-500 dark:text-slate-400">Simulated Oxygen Rate</div>
            <div className="text-2xl font-bold text-lime-700 dark:text-lime-300 tabular-nums">{bubblesPerMin} O₂ bubbles / min</div>
          </div>
          <div className="text-right text-[11px] text-slate-600 dark:text-slate-300 max-w-xs">
            {lightLvl === 0 ? 'Zero light → no light reaction.' : tempC > 42 ? 'High heat denaturing enzymes!' : lightFactor < co2Factor ? 'Light is currently limiting.' : 'CO₂ is currently limiting.'}
          </div>
        </div>
      </div>
    );
  }

  if (simulatorId === 'genetics_punnett') {
    return (
      <div className="space-y-3 text-xs">
        <div className="flex flex-wrap gap-4">
          <label>Parent 1: <select value={p1} onChange={(e) => setP1(e.target.value as typeof p1)} className="ml-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1"><option value="TT">TT (Tall)</option><option value="Tt">Tt (Tall)</option><option value="tt">tt (Dwarf)</option></select></label>
          <label>Parent 2: <select value={p2} onChange={(e) => setP2(e.target.value as typeof p2)} className="ml-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1"><option value="TT">TT (Tall)</option><option value="Tt">Tt (Tall)</option><option value="tt">tt (Dwarf)</option></select></label>
        </div>
        <div className="grid grid-cols-3 max-w-xs gap-1.5 text-center font-mono">
          <div />
          <div className="font-bold text-indigo-500">{punnett.g2[0]}</div>
          <div className="font-bold text-indigo-500">{punnett.g2[1]}</div>
          <div className="font-bold text-emerald-500 self-center">{punnett.g1[0]}</div>
          <div className="p-3 rounded-lg border border-slate-300 dark:border-slate-700 font-bold">{punnett.grid[0]}</div>
          <div className="p-3 rounded-lg border border-slate-300 dark:border-slate-700 font-bold">{punnett.grid[1]}</div>
          <div className="font-bold text-emerald-500 self-center">{punnett.g1[1]}</div>
          <div className="p-3 rounded-lg border border-slate-300 dark:border-slate-700 font-bold">{punnett.grid[2]}</div>
          <div className="p-3 rounded-lg border border-slate-300 dark:border-slate-700 font-bold">{punnett.grid[3]}</div>
        </div>
        <div className="font-semibold">Phenotype Ratio: {punnett.tallPct}% Tall · {punnett.dwarfPct}% Dwarf</div>
      </div>
    );
  }

  if (simulatorId === 'ecosystem_web') {
    const levels = [
      { label: 'Producers (Plants)', j: producerJ, w: 100 },
      { label: 'Primary Consumers (Herbivores)', j: producerJ * 0.1, w: 68 },
      { label: 'Secondary Consumers', j: producerJ * 0.01, w: 42 },
      { label: 'Apex Predators', j: producerJ * 0.001, w: 22 },
    ];
    return (
      <div className="space-y-3 text-xs">
        <label>Producer Solar Energy: <strong>{producerJ.toLocaleString()} J</strong><input type="range" min={1000} max={50000} step={1000} value={producerJ} onChange={(e) => setProducerJ(Number(e.target.value))} className="w-full" /></label>
        <div className="space-y-2">
          {levels.map((lv) => (
            <div key={lv.label} className="space-y-0.5">
              <div className="flex justify-between"><span>{lv.label}</span><strong className="tabular-nums">{lv.j.toLocaleString()} J</strong></div>
              <div className="h-3 rounded bg-slate-200 dark:bg-slate-800 overflow-hidden"><div className="h-full bg-emerald-500 rounded transition-all" style={{ width: `${lv.w}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ---------------- MATH ----------------
  if (simulatorId === 'geometry_3d') {
    const vol =
      solidType === 'cube' ? dimR ** 3 : solidType === 'cylinder' ? Math.PI * dimR ** 2 * dimH : solidType === 'cone' ? (Math.PI * dimR ** 2 * dimH) / 3 : (4 / 3) * Math.PI * dimR ** 3;
    const tsa =
      solidType === 'cube' ? 6 * dimR ** 2 : solidType === 'cylinder' ? 2 * Math.PI * dimR * (dimR + dimH) : solidType === 'cone' ? Math.PI * dimR * (dimR + Math.sqrt(dimR ** 2 + dimH ** 2)) : 4 * Math.PI * dimR ** 2;
    return (
      <div className="space-y-3 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {(['cube', 'cylinder', 'cone', 'sphere'] as const).map((s) => (
            <button key={s} type="button" onClick={() => setSolidType(s)} className={`px-3 py-1.5 rounded-lg font-semibold capitalize cursor-pointer ${solidType === s ? 'bg-violet-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>{s}</button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label>{solidType === 'cube' ? 'Side s' : 'Radius r'}: <strong>{dimR} cm</strong><input type="range" min={1} max={20} value={dimR} onChange={(e) => setDimR(Number(e.target.value))} className="w-full" /></label>
          {(solidType === 'cylinder' || solidType === 'cone') && (
            <label>Height h: <strong>{dimH} cm</strong><input type="range" min={1} max={25} value={dimH} onChange={(e) => setDimH(Number(e.target.value))} className="w-full" /></label>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div className="text-slate-500">Total Surface Area</div><div className="text-lg font-bold tabular-nums">{tsa.toFixed(2)} cm²</div></div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div className="text-slate-500">Volume</div><div className="text-lg font-bold text-violet-500 tabular-nums">{vol.toFixed(2)} cm³</div></div>
        </div>
      </div>
    );
  }

  if (simulatorId === 'trig_unit_circle') {
    const rad = (trigDeg * Math.PI) / 180;
    const s = Math.sin(rad);
    const c = Math.cos(rad);
    return (
      <div className="space-y-3 text-xs">
        <label>Angle θ = <strong>{trigDeg}°</strong><input type="range" min={0} max={360} value={trigDeg} onChange={(e) => setTrigDeg(Number(e.target.value))} className="w-full" /></label>
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <svg viewBox="0 0 180 180" className="w-40 h-40 rounded-xl bg-slate-950 border border-slate-800 shrink-0">
            <line x1="10" y1="90" x2="170" y2="90" stroke="#475569" />
            <line x1="90" y1="10" x2="90" y2="170" stroke="#475569" />
            <circle cx="90" cy="90" r="62" fill="none" stroke="#6366f1" strokeWidth="1.5" />
            <line x1="90" y1="90" x2={90 + c * 62} y2={90 - s * 62} stroke="#fbbf24" strokeWidth="2.5" />
            <circle cx={90 + c * 62} cy={90 - s * 62} r="4.5" fill="#38bdf8" />
          </svg>
          <div className="space-y-1 tabular-nums">
            <div>sin {trigDeg}° = <strong>{s.toFixed(3)}</strong></div>
            <div>cos {trigDeg}° = <strong>{c.toFixed(3)}</strong></div>
            <div>tan {trigDeg}° = <strong>{Math.abs(c) < 0.001 ? 'Undefined' : (s / c).toFixed(3)}</strong></div>
            <div className="text-emerald-600 dark:text-emerald-400 font-semibold">sin²θ + cos²θ = {(s * s + c * c).toFixed(3)}</div>
          </div>
        </div>
      </div>
    );
  }

  if (simulatorId === 'probability_sim') {
    const flipCoins = (n: number) => {
      let h = 0;
      for (let i = 0; i < n; i++) if (Math.random() < 0.5) h++;
      setCoinHeads((v) => v + h);
      setCoinTails((v) => v + (n - h));
    };
    const rollDice = (n: number) => {
      setDiceCounts((prev) => {
        const next = [...prev];
        for (let i = 0; i < n; i++) next[Math.floor(Math.random() * 6)]++;
        return next;
      });
    };
    const totalCoins = coinHeads + coinTails;
    return (
      <div className="space-y-3 text-xs">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => flipCoins(10)} className="px-3 py-1.5 rounded-lg bg-violet-600 text-white font-semibold cursor-pointer">Flip 10 Coins</button>
          <button type="button" onClick={() => flipCoins(200)} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold cursor-pointer">Flip 200 Coins</button>
          <button type="button" onClick={() => rollDice(60)} className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold cursor-pointer">Roll 60 Dice</button>
          <button type="button" onClick={() => { setCoinHeads(0); setCoinTails(0); setDiceCounts([0, 0, 0, 0, 0, 0]); }} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"><RotateCcw className="w-3.5 h-3.5" /> Reset</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 tabular-nums">
            <div className="font-semibold mb-1">Coin Tosses ({totalCoins})</div>
            <div>Heads: {coinHeads} ({totalCoins ? ((coinHeads / totalCoins) * 100).toFixed(1) : 0}%)</div>
            <div>Tails: {coinTails} ({totalCoins ? ((coinTails / totalCoins) * 100).toFixed(1) : 0}%)</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 tabular-nums">
            <div className="font-semibold mb-1">Die Faces (1–6)</div>
            <div className="flex justify-between">{diceCounts.map((c, i) => <span key={i}>{i + 1}: <strong>{c}</strong></span>)}</div>
          </div>
        </div>
      </div>
    );
  }

  if (simulatorId === 'coord_geometry') {
    const dist = Math.hypot(bx - ax, by - ay);
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    const slope = bx === ax ? 'Undefined' : ((by - ay) / (bx - ax)).toFixed(2);
    return (
      <div className="space-y-3 text-xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <label>x₁ ({ax})<input type="range" min={-8} max={8} value={ax} onChange={(e) => setAx(Number(e.target.value))} className="w-full" /></label>
          <label>y₁ ({ay})<input type="range" min={-8} max={8} value={ay} onChange={(e) => setAy(Number(e.target.value))} className="w-full" /></label>
          <label>x₂ ({bx})<input type="range" min={-8} max={8} value={bx} onChange={(e) => setBx(Number(e.target.value))} className="w-full" /></label>
          <label>y₂ ({by})<input type="range" min={-8} max={8} value={by} onChange={(e) => setBy(Number(e.target.value))} className="w-full" /></label>
        </div>
        <div className="grid grid-cols-3 gap-3 tabular-nums">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div className="text-slate-500">Distance d</div><div className="font-bold text-base">{dist.toFixed(2)}</div></div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div className="text-slate-500">Midpoint M</div><div className="font-bold text-base">({mx}, {my})</div></div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div className="text-slate-500">Slope m</div><div className="font-bold text-base">{slope}</div></div>
        </div>
      </div>
    );
  }

  // ---------------- COMPUTER ----------------
  if (simulatorId === 'logic_gates') {
    const evalGate = (g: typeof gate, a: number, b: number) => {
      if (g === 'AND') return a & b;
      if (g === 'OR') return a | b;
      if (g === 'NOT') return a ? 0 : 1;
      if (g === 'NAND') return a & b ? 0 : 1;
      if (g === 'NOR') return a | b ? 0 : 1;
      return a ^ b;
    };
    const out = evalGate(gate, inA, inB);
    return (
      <div className="space-y-3 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {(['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR'] as const).map((g) => (
            <button key={g} type="button" onClick={() => setGate(g)} className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${gate === g ? 'bg-amber-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>{g}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50/70 dark:bg-slate-900/60">
          <button type="button" onClick={() => setInA((v) => (v ? 0 : 1))} className={`px-4 py-2 rounded-lg font-mono font-bold cursor-pointer ${inA ? 'bg-emerald-600 text-white' : 'bg-slate-300 dark:bg-slate-700'}`}>A = {inA}</button>
          {gate !== 'NOT' && (
            <button type="button" onClick={() => setInB((v) => (v ? 0 : 1))} className={`px-4 py-2 rounded-lg font-mono font-bold cursor-pointer ${inB ? 'bg-emerald-600 text-white' : 'bg-slate-300 dark:bg-slate-700'}`}>B = {inB}</button>
          )}
          <div className={`ml-auto px-5 py-2 rounded-lg font-mono font-bold text-sm ${out ? 'bg-amber-400 text-slate-950 shadow-sm' : 'bg-slate-800 text-slate-400'}`}>
            Output Q = {out}
          </div>
        </div>
      </div>
    );
  }

  if (simulatorId === 'binary_lab') {
    const val = bits.reduce((acc, b, idx) => acc + b * 2 ** (7 - idx), 0);
    return (
      <div className="space-y-3 text-xs">
        <div className="grid grid-cols-8 gap-1.5">
          {bits.map((b, idx) => (
            <button key={idx} type="button" onClick={() => setBits((prev) => prev.map((x, i) => (i === idx ? (x ? 0 : 1) : x)))} className={`rounded-lg border p-2 text-center font-mono cursor-pointer ${b ? 'bg-indigo-600 text-white border-indigo-500' : 'border-slate-300 dark:border-slate-700'}`}>
              <div className="text-[9px] opacity-75">{2 ** (7 - idx)}</div>
              <div className="text-sm font-bold">{b}</div>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3 tabular-nums font-mono">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div className="text-slate-500 font-sans">Decimal</div><div className="text-lg font-bold">{val}</div></div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div className="text-slate-500 font-sans">Hexadecimal</div><div className="text-lg font-bold">0x{val.toString(16).toUpperCase().padStart(2, '0')}</div></div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div className="text-slate-500 font-sans">ASCII</div><div className="text-lg font-bold">{val >= 32 && val <= 126 ? String.fromCharCode(val) : 'Ctrl'}</div></div>
        </div>
      </div>
    );
  }

  if (simulatorId === 'sorting_algo') {
    const stepSort = () => {
      const next = [...sortArr];
      let sw = 0;
      if (sortAlgo === 'bubble') {
        const i = sortStepIdx;
        if (i < next.length - 1) {
          for (let j = 0; j < next.length - 1 - i; j++) {
            if (next[j] > next[j + 1]) { [next[j], next[j + 1]] = [next[j + 1], next[j]]; sw++; }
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
          if (min !== i) { [next[i], next[min]] = [next[min], next[i]]; sw = 1; }
          setSortArr(next);
          setSortSwaps((v) => v + sw);
          setSortStepIdx(i + 1);
        }
      }
    };
    return (
      <div className="space-y-3 text-xs">
        <div className="flex flex-wrap gap-2 items-center">
          <select value={sortAlgo} onChange={(e) => { setSortAlgo(e.target.value as typeof sortAlgo); setSortStepIdx(0); setSortSwaps(0); }} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5">
            <option value="bubble">Bubble Sort</option>
            <option value="selection">Selection Sort</option>
          </select>
          <button type="button" onClick={stepSort} className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold cursor-pointer">Next Pass ({sortStepIdx}/{sortArr.length - 1})</button>
          <button type="button" onClick={() => { setSortArr([42, 19, 68, 12, 55, 29, 77, 8].sort(() => Math.random() - 0.5)); setSortStepIdx(0); setSortSwaps(0); }} className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer">Shuffle</button>
          <span className="text-slate-500 ml-auto tabular-nums">Swaps: <strong>{sortSwaps}</strong></span>
        </div>
        <div className="h-36 rounded-xl bg-slate-950 border border-slate-800 p-3 flex items-end gap-2">
          {sortArr.map((v, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full bg-amber-400 rounded-t" style={{ height: `${Math.max(12, v * 1.15)}px` }} />
              <span className="text-[10px] text-slate-300 tabular-nums">{v}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (simulatorId === 'hardware_explorer') {
    const hw: Record<typeof hwPart, string> = {
      CPU: 'Control Unit + ALU + Registers. Runs Fetch → Decode → Execute cycles billions of times per second.',
      RAM: 'Volatile main memory holding active apps & variables. Clears immediately on power off.',
      SSD: 'Non-volatile solid-state drive storing OS, documents, and apps permanently.',
      BUS: 'Shared copper pathways carrying Addresses, Data, and Control signals across the motherboard.',
      OS: 'Operating System manages CPU scheduling, memory protection, files, and device drivers.',
    };
    return (
      <div className="space-y-3 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {(['CPU', 'RAM', 'SSD', 'BUS', 'OS'] as const).map((p) => (
            <button key={p} type="button" onClick={() => setHwPart(p)} className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${hwPart === p ? 'bg-amber-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>{p}</button>
          ))}
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50/70 dark:bg-slate-900/60">
          <strong className="text-sm">{hwPart}</strong>: {hw[hwPart]}
        </div>
      </div>
    );
  }

  // Default: Networking Packet Tracer & Cyber Safety
  const hops = ['Your Browser (Client)', 'Wi-Fi Router (NAT)', 'DNS Server (Name → IP)', 'HTTPS Web Server'];
  const strength =
    (samplePass.length >= 12 ? 2 : samplePass.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(samplePass) ? 1 : 0) +
    (/[0-9]/.test(samplePass) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(samplePass) ? 1 : 0);
  return (
    <div className="space-y-4 text-xs">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-semibold">Simulated HTTPS Packet Route</span>
          <button type="button" onClick={() => setPacketHop((h) => (h + 1) % hops.length)} className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-semibold cursor-pointer">Step Packet →</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {hops.map((h, i) => (
            <div key={h} className={`rounded-lg border p-2.5 text-center ${i === packetHop ? 'border-emerald-500 bg-emerald-500/15 font-bold text-emerald-700 dark:text-emerald-300' : 'border-slate-200 dark:border-slate-700 text-slate-500'}`}>{h}</div>
          ))}
        </div>
      </div>
      <div className="space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-3">
        <label className="font-semibold flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-500" /> Password Strength Sandbox (never enter real passwords)</label>
        <input type="text" value={samplePass} onChange={(e) => setSamplePass(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono" />
        <div className="text-slate-600 dark:text-slate-300">Rating: <strong>{strength >= 5 ? 'Very Strong' : strength >= 3 ? 'Moderate' : 'Weak'}</strong> ({samplePass.length} chars)</div>
      </div>
    </div>
  );
};
