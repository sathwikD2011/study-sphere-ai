import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, AlertTriangle } from 'lucide-react';

const VERNIER_OBJECTS = [
  { name: 'Steel Marble', cm: 1.84 },
  { name: 'Aluminium Cylinder', cm: 2.37 },
  { name: 'Copper Coin', cm: 2.52 },
  { name: 'Wooden Cube', cm: 3.16 },
];

export const VernierCalipersLab: React.FC = () => {
  const [trueCm, setTrueCm] = useState(1.84);
  const [zeroErrorMm, setZeroErrorMm] = useState(0); // -3 to +3 (in 0.1 mm steps => * 0.01 cm)
  const [guessCm, setGuessCm] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const lcCm = 0.01;
  const zeroErrCm = zeroErrorMm * 0.01;
  const observedCm = Number((trueCm + zeroErrCm).toFixed(2));
  const msrCm = Math.floor(observedCm * 10) / 10;
  const vsrDiv = Math.round((observedCm - msrCm) * 100);
  const correctedCm = Number((msrCm + vsrDiv * lcCm - zeroErrCm).toFixed(2));

  const jawOffsetPx = Math.min(260, Math.max(0, trueCm * 48));

  const handleCheck = () => {
    const val = Number(guessCm);
    if (!guessCm.trim() || Number.isNaN(val)) {
      setFeedback({ ok: false, msg: 'Enter your calculated reading in cm (for example: 1.84).' });
      return;
    }
    const diff = Math.abs(val - trueCm);
    if (diff <= 0.015) {
      setFeedback({
        ok: true,
        msg: `Exact match! MSR (${msrCm.toFixed(1)} cm) + VSR (${vsrDiv} × 0.01 cm) − Zero Error (${zeroErrCm >= 0 ? '+' : ''}${zeroErrCm.toFixed(2)} cm) = ${correctedCm.toFixed(2)} cm.`,
      });
    } else {
      setFeedback({
        ok: false,
        msg: `Off by ${diff.toFixed(2)} cm. Hint: Read the last main scale mark left of Vernier 0 (${msrCm.toFixed(1)} cm), add coinciding division ${vsrDiv} × 0.01 cm, then subtract zero error (${zeroErrCm.toFixed(2)} cm).`,
      });
    }
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-slate-600 dark:text-slate-300">Sample Objects:</span>
        {VERNIER_OBJECTS.map((o) => (
          <button
            key={o.name}
            type="button"
            onClick={() => {
              setTrueCm(o.cm);
              setFeedback(null);
            }}
            className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${
              Math.abs(trueCm - o.cm) < 0.001
                ? 'bg-sky-600 border-sky-400 text-white'
                : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {o.name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setTrueCm(Number((0.6 + Math.random() * 4.2).toFixed(2)));
            setGuessCm('');
            setFeedback(null);
          }}
          className="px-2.5 py-1 rounded-lg border border-indigo-400 text-indigo-600 dark:text-indigo-300 font-semibold inline-flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> Random Test
        </button>
      </div>

      {/* Interactive SVG Vernier Caliper Scale */}
      <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 p-3 overflow-x-auto">
        <svg viewBox="0 0 640 165" className="w-full min-w-[460px] h-auto" aria-label="Interactive Vernier Calipers">
          {/* Main steel beam */}
          <rect x="40" y="34" width="560" height="44" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          {/* Fixed jaw */}
          <path d="M40 78 L40 142 L68 118 L68 78 Z" fill="#94a3b8" stroke="#334155" strokeWidth="1.5" />
          {/* Main scale ticks (0 to 6 cm) */}
          {Array.from({ length: 61 }).map((_, mm) => {
            const x = 68 + mm * 4.8;
            const isCm = mm % 10 === 0;
            const isHalf = mm % 5 === 0 && !isCm;
            return (
              <g key={mm}>
                <line x1={x} y1={78} x2={x} y2={isCm ? 56 : isHalf ? 63 : 68} stroke="#0f172a" strokeWidth={isCm ? 1.6 : 1} />
                {isCm && (
                  <text x={x} y={50} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0f172a">
                    {mm / 10}
                  </text>
                )}
              </g>
            );
          })}
          {/* Test object between jaws */}
          <rect
            x="68"
            y="95"
            width={Math.max(4, jawOffsetPx)}
            height="28"
            rx="4"
            fill="#f59e0b"
            fillOpacity="0.82"
            stroke="#b45309"
          />
          {/* Movable jaw + Vernier carriage */}
          <g transform={`translate(${jawOffsetPx}, 0)`}>
            <path d="M68 78 L68 142 L94 118 L94 78 Z" fill="#64748b" stroke="#1e293b" strokeWidth="1.5" />
            <rect x="68" y="78" width="110" height="24" rx="2" fill="#0ea5e9" fillOpacity="0.22" stroke="#0284c7" strokeWidth="1.2" />
            {/* 10 Vernier scale divisions spanning 9 main divisions */}
            {Array.from({ length: 11 }).map((_, v) => {
              const vx = 68 + v * (4.8 * 0.9);
              return (
                <g key={v}>
                  <line x1={vx} y1={78} x2={vx} y2={92} stroke={v === vsrDiv ? '#dc2626' : '#0f172a'} strokeWidth={v === vsrDiv ? 2.2 : 1.1} />
                  {(v === 0 || v === 5 || v === 10) && (
                    <text x={vx} y={101} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0369a1">
                      {v}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
          <text x="530" y="54" fontSize="10" fontWeight="bold" fill="#334155">Main Scale (cm)</text>
          <text x="415" y="138" fontSize="10" fill="#dc2626" fontWeight="bold">Red mark = coinciding Vernier div</text>
        </svg>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="block font-medium text-slate-700 dark:text-slate-200">
          Jaw Position / Object Diameter: <strong>{trueCm.toFixed(2)} cm</strong>
          <input
            type="range"
            min={0.2}
            max={5.2}
            step={0.01}
            value={trueCm}
            onChange={(e) => {
              setTrueCm(Number(e.target.value));
              setFeedback(null);
            }}
            className="w-full accent-sky-600 mt-1"
          />
        </label>
        <label className="block font-medium text-slate-700 dark:text-slate-200">
          Zero Error: <strong>{zeroErrCm >= 0 ? '+' : ''}{zeroErrCm.toFixed(2)} cm</strong>
          <input
            type="range"
            min={-3}
            max={3}
            step={1}
            value={zeroErrorMm}
            onChange={(e) => {
              setZeroErrorMm(Number(e.target.value));
              setFeedback(null);
            }}
            className="w-full accent-amber-500 mt-1"
          />
        </label>
      </div>

      {/* Instrument Readout & Student Measurement Check */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2">
          <p className="text-[10px] text-slate-500">Least Count (LC)</p>
          <p className="font-bold text-slate-900 dark:text-white">0.01 cm</p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2">
          <p className="text-[10px] text-slate-500">Main Scale (MSR)</p>
          <p className="font-bold text-slate-900 dark:text-white">{msrCm.toFixed(1)} cm</p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2">
          <p className="text-[10px] text-slate-500">Coinciding (VSR)</p>
          <p className="font-bold text-sky-600 dark:text-sky-400">Div {vsrDiv}</p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2">
          <p className="text-[10px] text-slate-500">Formula</p>
          <p className="font-bold text-[11px] text-slate-900 dark:text-white">MSR + VSR×LC − ZE</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <input
          type="number"
          step="0.01"
          value={guessCm}
          onChange={(e) => setGuessCm(e.target.value)}
          placeholder="Enter corrected reading (cm)"
          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 w-56"
        />
        <button
          type="button"
          onClick={handleCheck}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer"
        >
          Verify My Reading
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border p-2.5 flex items-start gap-2 ${
            feedback.ok
              ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
              : 'border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
          <span>{feedback.msg}</span>
        </div>
      )}
    </div>
  );
};

const SCREW_SAMPLES = [
  { name: 'Copper Wire', mm: 1.42 },
  { name: 'Aluminium Foil Stack', mm: 0.68 },
  { name: 'Glass Slide', mm: 2.15 },
  { name: 'Lead Shot', mm: 3.74 },
];

export const ScrewGaugeLab: React.FC = () => {
  const [trueMm, setTrueMm] = useState(1.42);
  const [zeroErrorDiv, setZeroErrorDiv] = useState(0); // in 0.01 mm circular divisions
  const [guessMm, setGuessMm] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const lcMm = 0.01;
  const zeroErrMm = zeroErrorDiv * lcMm;
  const observedMm = Number((trueMm + zeroErrMm).toFixed(2));
  const psrMm = Math.floor(observedMm);
  const csrDiv = Math.round((observedMm - psrMm) * 100);
  const correctedMm = Number((psrMm + csrDiv * lcMm - zeroErrMm).toFixed(2));

  const handleCheck = () => {
    const val = Number(guessMm);
    if (!guessMm.trim() || Number.isNaN(val)) {
      setFeedback({ ok: false, msg: 'Enter your calculated thickness in mm (e.g., 1.42).' });
      return;
    }
    const diff = Math.abs(val - trueMm);
    if (diff <= 0.015) {
      setFeedback({
        ok: true,
        msg: `Correct! PSR (${psrMm} mm) + CSR (${csrDiv} × 0.01 mm) − Zero Error (${zeroErrMm >= 0 ? '+' : ''}${zeroErrMm.toFixed(2)} mm) = ${correctedMm.toFixed(2)} mm.`,
      });
    } else {
      setFeedback({
        ok: false,
        msg: `Off by ${diff.toFixed(2)} mm. Hint: PSR = ${psrMm} mm, CSR = ${csrDiv}, LC = 0.01 mm, Zero Error = ${zeroErrMm.toFixed(2)} mm.`,
      });
    }
  };

  const sleeveShift = Math.min(180, trueMm * 18);

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-slate-600 dark:text-slate-300">Test Wire / Sheet:</span>
        {SCREW_SAMPLES.map((s) => (
          <button
            key={s.name}
            type="button"
            onClick={() => {
              setTrueMm(s.mm);
              setFeedback(null);
            }}
            className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${
              Math.abs(trueMm - s.mm) < 0.001
                ? 'bg-indigo-600 border-indigo-400 text-white'
                : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      {/* Interactive SVG Screw Gauge */}
      <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 p-3 overflow-x-auto">
        <svg viewBox="0 0 640 160" className="w-full min-w-[460px] h-auto" aria-label="Interactive Micrometer Screw Gauge">
          {/* Anvil & U-frame */}
          <path d="M55 60 L55 128 Q125 148 195 128 L195 60 L178 60 L178 112 Q125 128 72 112 L72 60 Z" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
          {/* Fixed anvil tip */}
          <rect x="72" y="70" width="22" height="16" fill="#cbd5e1" stroke="#334155" />
          {/* Sample object */}
          <rect x="94" y="64" width={Math.max(4, trueMm * 8)} height="28" rx="3" fill="#f59e0b" stroke="#b45309" />
          {/* Spindle */}
          <rect x={94 + trueMm * 8} y="70" width="120" height="16" fill="#94a3b8" stroke="#334155" />
          {/* Pitch sleeve */}
          <rect x="200" y="54" width="160" height="48" rx="3" fill="#e2e8f0" stroke="#334155" strokeWidth="1.4" />
          <line x1="200" y1="78" x2="360" y2="78" stroke="#dc2626" strokeWidth="1.5" />
          {Array.from({ length: 11 }).map((_, mm) => {
            const x = 212 + mm * 13;
            return (
              <g key={mm}>
                <line x1={x} y1={78} x2={x} y2={mm % 5 === 0 ? 58 : 66} stroke="#0f172a" strokeWidth={mm % 5 === 0 ? 1.5 : 1} />
                {mm % 5 === 0 && <text x={x} y={53} fontSize="9" textAnchor="middle" fill="#0f172a" fontWeight="bold">{mm}</text>}
              </g>
            );
          })}
          {/* Rotating Thimble */}
          <g transform={`translate(${Math.min(100, sleeveShift * 0.45)}, 0)`}>
            <rect x="330" y="42" width="130" height="72" rx="6" fill="#64748b" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="460" y="62" width="70" height="32" rx="4" fill="#334155" />
            {Array.from({ length: 5 }).map((_, i) => {
              const markVal = (csrDiv + (i - 2) * 5 + 100) % 100;
              const y = 78 + (i - 2) * 14;
              return (
                <g key={i}>
                  <line x1="330" y1={y} x2="352" y2={y} stroke={i === 2 ? '#fde047' : '#f8fafc'} strokeWidth={i === 2 ? 2.2 : 1.1} />
                  <text x="360" y={y + 3} fontSize="10" fontWeight="bold" fill={i === 2 ? '#fde047' : '#e2e8f0'}>{markVal}</text>
                </g>
              );
            })}
          </g>
          <text x="215" y="138" fontSize="10" fill="#0f172a" fontWeight="bold">Pitch = 1 mm · 100 Circular Divs · LC = 0.01 mm</text>
        </svg>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="block font-medium text-slate-700 dark:text-slate-200">
          Spindle Gap / Thickness: <strong>{trueMm.toFixed(2)} mm</strong>
          <input
            type="range"
            min={0.1}
            max={6.5}
            step={0.01}
            value={trueMm}
            onChange={(e) => {
              setTrueMm(Number(e.target.value));
              setFeedback(null);
            }}
            className="w-full accent-indigo-600 mt-1"
          />
        </label>
        <label className="block font-medium text-slate-700 dark:text-slate-200">
          Zero Error: <strong>{zeroErrMm >= 0 ? '+' : ''}{zeroErrMm.toFixed(2)} mm</strong>
          <input
            type="range"
            min={-5}
            max={5}
            step={1}
            value={zeroErrorDiv}
            onChange={(e) => {
              setZeroErrorDiv(Number(e.target.value));
              setFeedback(null);
            }}
            className="w-full accent-amber-500 mt-1"
          />
        </label>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2">
          <p className="text-[10px] text-slate-500">Pitch Scale (PSR)</p>
          <p className="font-bold text-slate-900 dark:text-white">{psrMm} mm</p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2">
          <p className="text-[10px] text-slate-500">Circular Scale (CSR)</p>
          <p className="font-bold text-indigo-600 dark:text-indigo-400">Div {csrDiv}</p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2">
          <p className="text-[10px] text-slate-500">Corrected Formula</p>
          <p className="font-bold text-[11px] text-slate-900 dark:text-white">PSR + CSR×0.01 − ZE</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <input
          type="number"
          step="0.01"
          value={guessMm}
          onChange={(e) => setGuessMm(e.target.value)}
          placeholder="Enter corrected reading (mm)"
          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 w-56"
        />
        <button
          type="button"
          onClick={handleCheck}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer"
        >
          Verify My Reading
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border p-2.5 flex items-start gap-2 ${
            feedback.ok
              ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
              : 'border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
          <span>{feedback.msg}</span>
        </div>
      )}
    </div>
  );
};

export const OpticalBenchLab: React.FC = () => {
  const [elementType, setElementType] = useState<'convex_lens' | 'concave_lens' | 'concave_mirror'>('convex_lens');
  const [fMag, setFMag] = useState(20);
  const [uMag, setUMag] = useState(40);
  const [screenPos, setScreenPos] = useState(40);

  const calc = useMemo(() => {
    const f = elementType === 'concave_lens' ? -fMag : fMag;
    const u = -uMag;
    let v = Infinity;
    let m = 0;
    if (elementType === 'concave_mirror') {
      // 1/v + 1/u = 1/f with f = -fMag
      const fm = -fMag;
      const denom = 1 / fm - 1 / u;
      v = Math.abs(denom) < 1e-4 ? Infinity : 1 / denom;
      m = Number.isFinite(v) ? -v / u : 0;
    } else {
      // 1/v - 1/u = 1/f
      const denom = 1 / f + 1 / u;
      v = Math.abs(denom) < 1e-4 ? Infinity : 1 / denom;
      m = Number.isFinite(v) ? v / u : 0;
    }
    const isReal =
      elementType === 'concave_mirror'
        ? Number.isFinite(v) && v < 0
        : Number.isFinite(v) && v > 0;
    const vDist = Number.isFinite(v) ? Math.abs(v) : Infinity;
    const focusError = Number.isFinite(vDist) ? Math.abs(screenPos - vDist) : 99;
    return { f, u, v, m, isReal, vDist, focusError };
  }, [elementType, fMag, uMag, screenPos]);

  const cx = 320;
  const cy = 95;
  const scale = 2.9;
  const objX = cx - Math.min(80, uMag) * scale;
  const imgX = Number.isFinite(calc.vDist)
    ? elementType === 'concave_mirror'
      ? cx - Math.min(80, calc.vDist) * scale
      : calc.isReal
        ? cx + Math.min(80, calc.vDist) * scale
        : cx - Math.min(80, calc.vDist) * scale
    : cx + 260;
  const scrX = elementType === 'concave_mirror' ? cx - screenPos * scale : cx + screenPos * scale;
  const imgH = Math.max(-68, Math.min(68, 38 * calc.m));

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap gap-1.5">
        {([
          ['convex_lens', 'Convex Lens'],
          ['concave_lens', 'Concave Lens'],
          ['concave_mirror', 'Concave Mirror'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setElementType(id)}
            className={`px-3 py-1.5 rounded-lg font-semibold border cursor-pointer ${
              elementType === id
                ? 'bg-sky-600 border-sky-400 text-white'
                : 'border-slate-300 dark:border-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 p-3 overflow-x-auto">
        <svg viewBox="0 0 640 190" className="w-full min-w-[460px] h-auto" aria-label="Interactive Optical Bench">
          {/* Principal axis */}
          <line x1="20" y1={cy} x2="620" y2={cy} stroke="#475569" strokeDasharray="5 4" />
          {/* Focal markers */}
          <circle cx={cx - fMag * scale} cy={cy} r="3" fill="#facc15" />
          <text x={cx - fMag * scale} y={cy + 14} fontSize="9" fill="#fde047" textAnchor="middle">F</text>
          <circle cx={cx + fMag * scale} cy={cy} r="3" fill="#facc15" />
          <text x={cx + fMag * scale} y={cy + 14} fontSize="9" fill="#fde047" textAnchor="middle">F&apos;</text>

          {/* Optical element */}
          {elementType === 'convex_lens' && (
            <ellipse cx={cx} cy={cy} rx="10" ry="70" fill="#38bdf8" fillOpacity="0.28" stroke="#38bdf8" strokeWidth="2" />
          )}
          {elementType === 'concave_lens' && (
            <path d={`M${cx - 10} ${cy - 70} Q${cx} ${cy} ${cx - 10} ${cy + 70} L${cx + 10} ${cy + 70} Q${cx} ${cy} ${cx + 10} ${cy - 70} Z`} fill="#38bdf8" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="2" />
          )}
          {elementType === 'concave_mirror' && (
            <path d={`M${cx} ${cy - 72} Q${cx + 18} ${cy} ${cx} ${cy + 72}`} fill="none" stroke="#94a3b8" strokeWidth="4" />
          )}

          {/* Object arrow */}
          <line x1={objX} y1={cy} x2={objX} y2={cy - 38} stroke="#22c55e" strokeWidth="3" />
          <polygon points={`${objX},${cy - 44} ${objX - 5},${cy - 35} ${objX + 5},${cy - 35}`} fill="#22c55e" />
          <text x={objX} y={cy + 24} fontSize="9" fill="#86efac" textAnchor="middle">Object</text>

          {/* Principal ray */}
          <line x1={objX} y1={cy - 38} x2={cx} y2={cy - 38} stroke="#f59e0b" strokeWidth="1.6" />
          {Number.isFinite(calc.vDist) && (
            <line x1={cx} y1={cy - 38} x2={imgX} y2={cy - imgH} stroke="#f59e0b" strokeWidth="1.6" strokeDasharray={calc.isReal ? undefined : '4 3'} />
          )}

          {/* Image arrow */}
          {Number.isFinite(calc.vDist) && (
            <>
              <line x1={imgX} y1={cy} x2={imgX} y2={cy - imgH} stroke={calc.isReal ? '#f43f5e' : '#c084fc'} strokeWidth="2.8" strokeDasharray={calc.isReal ? undefined : '4 3'} />
              <text x={imgX} y={cy + (imgH >= 0 ? -imgH - 6 : -imgH + 12)} fontSize="9" fill={calc.isReal ? '#fda4af' : '#d8b4fe'} textAnchor="middle">
                {calc.isReal ? 'Real Img' : 'Virtual Img'}
              </text>
            </>
          )}

          {/* Movable Screen */}
          <line x1={scrX} y1={24} x2={scrX} y2={166} stroke={calc.focusError <= 2 ? '#10b981' : '#94a3b8'} strokeWidth="3" />
          <text x={scrX} y={18} fontSize="9" fill={calc.focusError <= 2 ? '#6ee7b7' : '#cbd5e1'} textAnchor="middle">Screen ({screenPos} cm)</text>
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label className="font-medium text-slate-700 dark:text-slate-200">
          Focal Length |f|: <strong>{fMag} cm</strong>
          <input type="range" min={10} max={30} value={fMag} onChange={(e) => setFMag(Number(e.target.value))} className="w-full accent-amber-500 mt-1" />
        </label>
        <label className="font-medium text-slate-700 dark:text-slate-200">
          Object Distance |u|: <strong>{uMag} cm</strong>
          <input type="range" min={12} max={75} value={uMag} onChange={(e) => setUMag(Number(e.target.value))} className="w-full accent-emerald-500 mt-1" />
        </label>
        <label className="font-medium text-slate-700 dark:text-slate-200">
          Move Screen: <strong>{screenPos} cm</strong>
          <input type="range" min={10} max={80} value={screenPos} onChange={(e) => setScreenPos(Number(e.target.value))} className="w-full accent-sky-500 mt-1" />
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2">
          <p className="text-[10px] text-slate-500">Image Distance (v)</p>
          <p className="font-bold text-slate-900 dark:text-white">{Number.isFinite(calc.v) ? `${calc.v.toFixed(1)} cm` : '∞ (Parallel)'}</p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2">
          <p className="text-[10px] text-slate-500">Magnification (m)</p>
          <p className="font-bold text-sky-600 dark:text-sky-400">{Number.isFinite(calc.v) ? `${calc.m.toFixed(2)}×` : '—'}</p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2">
          <p className="text-[10px] text-slate-500">Nature</p>
          <p className="font-bold text-slate-900 dark:text-white">{!Number.isFinite(calc.v) ? 'At Infinity' : calc.isReal ? 'Real & Inverted' : 'Virtual & Erect'}</p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2">
          <p className="text-[10px] text-slate-500">Screen Focus</p>
          <p className={`font-bold ${calc.isReal && calc.focusError <= 2 ? 'text-emerald-600' : 'text-amber-600'}`}>
            {!calc.isReal ? 'Virtual (No Screen)' : calc.focusError <= 2 ? 'Sharp Focus!' : `Off by ${calc.focusError.toFixed(1)} cm`}
          </p>
        </div>
      </div>
    </div>
  );
};
