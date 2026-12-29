import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Atom,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Circle,
  Compass,
  Download,
  Eraser,
  FlaskConical,
  Grid,
  Highlighter,
  Layers,
  Loader2,
  Minus,
  Pause,
  PenTool,
  Play,
  Printer,
  Redo2,
  RotateCcw,
  Save,
  Sparkles,
  Square,
  Trash2,
  Type,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { postAiJson } from '../../lib/aiClient';
import { getTranslations } from '../../lib/i18n';
import { fetchStudioTtsEntry, selectNaturalBrowserVoice } from '../../lib/studioAudio';
import type {
  CertificateRecord,
  ChapterProgress,
  ExamRecord,
  MistakeVaultItem,
  StudyNote,
  SubjectSyllabus,
  UserProfile,
} from '../../types/studySphere';
import { FormattedStudyText } from '../FormattedStudyText';
import { InteractiveStemSimulators } from '../InteractiveStemSimulators';

interface WhiteboardFeedback {
  detectedWork: string;
  verdict: 'correct' | 'partial' | 'needs_fix' | 'diagram_review';
  summary: string;
  stepFeedback: string[];
  hints: string[];
  correctedSolution: string;
}

interface ConceptStoryData {
  title: string;
  hook: string;
  storyBody: string;
  syllabiFactsLocked: string[];
  mnemonic: string;
  storyboardBeats: Array<{
    beatNumber: number;
    sceneTitle: string;
    visualCue: string;
    conceptTakeaway: string;
  }>;
  quickRecapQuestion: {
    question: string;
    answer: string;
  };
}

interface CareerRoadmapData {
  overview: string;
  pathways: Array<{
    title: string;
    streamFit: string;
    whyItFitsYou: string;
    keySubjectsNeeded: string[];
    entranceExamsOrPaths: string[];
    skillGapsToBuild: string[];
    miniProjectForSchool: string;
    timeline12Months: string;
  }>;
  next7DaysAction: string[];
  honestyDisclaimer: string;
}

interface InteractiveEcosystemViewProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  exams: ExamRecord[];
  certificates: CertificateRecord[];
  mistakeVault: MistakeVaultItem[];
  onSaveToNotes: (note: StudyNote) => Promise<void>;
}

type EcosystemTab = 'whiteboard' | 'labs' | 'story' | 'career';
type LabSubTab = 'stem' | 'projectile' | 'studio3d' | 'realworld';
type DrawTool = 'pen' | 'highlighter' | 'eraser' | 'line' | 'rect' | 'circle' | 'text';
type Shape3DKind = 'cube' | 'tetrahedron' | 'octahedron' | 'atom';

const INTEREST_OPTIONS = [
  'AI & Software Systems',
  'Medicine & Biotechnology',
  'Clean Energy & Engineering',
  'Physics, Space & Robotics',
  'Mathematics & Finance',
  'Architecture & Product Design',
  'Law, Civics & Public Policy',
  'Applied Trades & Entrepreneurship',
];

const TRACE_ALGORITHMS = {
  sum_n: {
    title: 'Sum of First N Natural Numbers (Loop Accumulator)',
    code: ['total = 0', 'for i from 1 to N:', '  total = total + i', 'return total'],
  },
  euclid_gcd: {
    title: "Euclid's GCD Algorithm (Remainder Loop)",
    code: ['while b != 0:', '  rem = a % b', '  a = b; b = rem', 'return a'],
  },
  factorial: {
    title: 'Iterative Factorial N! Trace',
    code: ['ans = 1', 'for k from 1 to N:', '  ans = ans * k', 'return ans'],
  },
} as const;

export const InteractiveEcosystemView: React.FC<InteractiveEcosystemViewProps> = ({
  profile,
  syllabi,
  progressMap,
  exams,
  certificates,
  mistakeVault,
  onSaveToNotes,
}) => {
  const t = getTranslations(profile.preferredLanguage);
  const [activeTab, setActiveTab] = useState<EcosystemTab>('whiteboard');
  const [notice, setNotice] = useState<string | null>(null);

  const flashNotice = useCallback((msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3200);
  }, []);

  // =========================================================================
  // 1. AI SMART WHITEBOARD STATE
  // =========================================================================
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snapshotBeforeShapeRef = useRef<ImageData | null>(null);
  const historyStackRef = useRef<ImageData[]>([]);
  const redoStackRef = useRef<ImageData[]>([]);
  const drawingRef = useRef(false);
  const startPtRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [tool, setTool] = useState<DrawTool>('pen');
  const [textStamp, setTextStamp] = useState('E = mc²');
  const [brushColor, setBrushColor] = useState('#1e293b');
  const [brushSize, setBrushSize] = useState(3);
  const [showGrid, setShowGrid] = useState(true);
  const [wbSubject, setWbSubject] = useState(profile.subjects[0] || 'Mathematics');
  const [wbPrompt, setWbPrompt] = useState('');
  const [wbLoading, setWbLoading] = useState(false);
  const [wbError, setWbError] = useState<string | null>(null);
  const [wbFeedback, setWbFeedback] = useState<WhiteboardFeedback | null>(null);

  const initWhiteboardCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    historyStackRef.current = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
    redoStackRef.current = [];
  }, []);

  useEffect(() => {
    if (activeTab === 'whiteboard' && historyStackRef.current.length === 0) {
      initWhiteboardCanvas();
    }
  }, [activeTab, initWhiteboardCanvas]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    startPtRef.current = pt;

    if (tool === 'text') {
      const stamp = textStamp.trim();
      if (!stamp) return;
      ctx.save();
      ctx.fillStyle = brushColor;
      ctx.font = `600 ${Math.max(18, brushSize * 5)}px system-ui, -apple-system, sans-serif`;
      ctx.textBaseline = 'top';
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

    if (tool === 'pen' || tool === 'highlighter' || tool === 'eraser') {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = tool === 'highlighter' ? 0.35 : 1;
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : brushColor;
      ctx.lineWidth = tool === 'eraser' ? brushSize * 4 : tool === 'highlighter' ? brushSize * 3.5 : brushSize;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + 0.01, pt.y + 0.01);
      ctx.stroke();
      ctx.restore();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const pt = getCanvasPoint(e);

    if (tool === 'pen' || tool === 'highlighter' || tool === 'eraser') {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = tool === 'highlighter' ? 0.35 : 1;
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : brushColor;
      ctx.lineWidth = tool === 'eraser' ? brushSize * 4 : tool === 'highlighter' ? brushSize * 3.5 : brushSize;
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
      ctx.lineCap = 'round';
      const { x: sx, y: sy } = startPtRef.current;
      ctx.beginPath();
      if (tool === 'line') {
        ctx.moveTo(sx, sy);
        ctx.lineTo(pt.x, pt.y);
      } else if (tool === 'rect') {
        ctx.rect(sx, sy, pt.x - sx, pt.y - sy);
      } else if (tool === 'circle') {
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
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      historyStackRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
      if (historyStackRef.current.length > 25) {
        historyStackRef.current.shift();
      }
    }
  };

  const handleUndoWhiteboard = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || historyStackRef.current.length <= 1) return;
    const popped = historyStackRef.current.pop();
    if (popped) redoStackRef.current.push(popped);
    const prev = historyStackRef.current[historyStackRef.current.length - 1];
    if (prev) ctx.putImageData(prev, 0, 0);
  };

  const handleRedoWhiteboard = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || redoStackRef.current.length === 0) return;
    const next = redoStackRef.current.pop();
    if (!next) return;
    historyStackRef.current.push(next);
    ctx.putImageData(next, 0, 0);
  };

  const handleSaveBoardSnapshotNote = async () => {
    const content = [
      `Whiteboard Subject: ${wbSubject}`,
      wbPrompt.trim() ? `Question / Topic: ${wbPrompt.trim()}` : '',
      wbFeedback
        ? `AI Review Summary: ${wbFeedback.summary}\n${wbFeedback.correctedSolution || ''}`
        : 'Tip: Use "Analyze with AI" on the right panel to attach full step-by-step feedback, or download the PNG drawing.',
    ]
      .filter(Boolean)
      .join('\n\n');
    await onSaveToNotes({
      id: `wb_snap_${Date.now()}`,
      uid: profile.uid,
      title: `Whiteboard · ${wbSubject}${wbPrompt.trim() ? ` — ${wbPrompt.trim().slice(0, 40)}` : ''}`,
      subject: wbSubject,
      type: 'note',
      content,
    });
    flashNotice('Whiteboard note saved to Personal Library.');
  };

  const handleDownloadWhiteboardPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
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
      const imageDataUrl = canvas.toDataURL('image/png');
      const result = await postAiJson<WhiteboardFeedback>(
        '/api/ecosystem/whiteboard-analyze',
        {
          imageDataUrl,
          board: profile.board,
          classLevel: profile.classLevel,
          subject: wbSubject,
          language: profile.preferredLanguage,
          prompt: wbPrompt.trim() || undefined,
        },
        { timeoutMs: 36_000 }
      );
      setWbFeedback(result);
    } catch (err) {
      setWbError(err instanceof Error ? err.message : 'Unable to review whiteboard right now.');
    } finally {
      setWbLoading(false);
    }
  };

  const handleSaveWhiteboardAnalysisToNotes = async () => {
    if (!wbFeedback) return;
    const content = [
      `Detected Work: ${wbFeedback.detectedWork}`,
      `Summary: ${wbFeedback.summary}`,
      wbFeedback.stepFeedback.length > 0 ? `Steps:\n- ${wbFeedback.stepFeedback.join('\n- ')}` : '',
      wbFeedback.correctedSolution ? `Corrected Solution:\n${wbFeedback.correctedSolution}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
    await onSaveToNotes({
      id: `wb_note_${Date.now()}`,
      uid: profile.uid,
      title: `Whiteboard Solution · ${wbSubject}`,
      subject: wbSubject,
      type: 'note',
      content,
    });
    flashNotice('Whiteboard review saved to My Notes.');
  };

  // =========================================================================
  // 2. LABS, 3D GEOMETRY & REAL-WORLD LOGIC SANDBOX STATE
  // =========================================================================
  const [labSubTab, setLabSubTab] = useState<LabSubTab>('stem');

  // Projectile Kinematics Lab
  const [projVelocity, setProjVelocity] = useState(28);
  const [projAngle, setProjAngle] = useState(45);
  const [projGravity, setProjGravity] = useState(9.8);
  const [projTime, setProjTime] = useState(0);
  const [projPlaying, setProjPlaying] = useState(false);

  const projMetrics = useMemo(() => {
    const rad = (projAngle * Math.PI) / 180;
    const vx = projVelocity * Math.cos(rad);
    const vy = projVelocity * Math.sin(rad);
    const totalTime = (2 * vy) / projGravity;
    const maxHeight = (vy * vy) / (2 * projGravity);
    const range = (projVelocity * projVelocity * Math.sin(2 * rad)) / projGravity;
    return { vx, vy, totalTime, maxHeight, range };
  }, [projVelocity, projAngle, projGravity]);

  useEffect(() => {
    if (!projPlaying) return;
    let frameId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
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

  const projBallPos = useMemo(() => {
    const tNow = Math.min(projTime, projMetrics.totalTime);
    const x = projMetrics.vx * tNow;
    const y = Math.max(0, projMetrics.vy * tNow - 0.5 * projGravity * tNow * tNow);
    return { x, y };
  }, [projTime, projMetrics, projGravity]);

  // 3D Geometry & Atomic Viewport Canvas
  const canvas3dRef = useRef<HTMLCanvasElement | null>(null);
  const [shape3d, setShape3d] = useState<Shape3DKind>('cube');
  const [rot3d, setRot3d] = useState({ rx: 0.42, ry: 0.65 });
  const [autoSpin3d, setAutoSpin3d] = useState(true);
  const drag3dRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  useEffect(() => {
    if (activeTab !== 'labs' || labSubTab !== 'studio3d' || !autoSpin3d) return;
    let id = 0;
    const spin = () => {
      setRot3d((prev) => ({ rx: prev.rx, ry: prev.ry + 0.012 }));
      id = requestAnimationFrame(spin);
    };
    id = requestAnimationFrame(spin);
    return () => cancelAnimationFrame(id);
  }, [activeTab, labSubTab, autoSpin3d]);

  useEffect(() => {
    if (activeTab !== 'labs' || labSubTab !== 'studio3d') return;
    const canvas = canvas3dRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle deep backdrop
    ctx.fillStyle = '#090d1f';
    ctx.fillRect(0, 0, w, h);

    const project = (pt: [number, number, number]): [number, number, number] => {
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
      return [w / 2 + x1 * scale, h / 2 + y2 * scale, z2];
    };

    if (shape3d === 'atom') {
      // Carbon-12 Bohr + 3D Orbital Rings
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('6p 6n', w / 2, h / 2 + 3);

      const shells = [
        { radius: 0.95, electrons: 2, tilt: 0.35, color: '#38bdf8' },
        { radius: 1.55, electrons: 4, tilt: -0.7, color: '#818cf8' },
      ];
      shells.forEach((shell, sIdx) => {
        ctx.strokeStyle = shell.color;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let i = 0; i <= 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          const px = shell.radius * Math.cos(a);
          const py = shell.radius * Math.sin(a) * Math.cos(shell.tilt);
          const pz = shell.radius * Math.sin(a) * Math.sin(shell.tilt);
          const [sx, sy] = project([px, py, pz]);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;

        for (let e = 0; e < shell.electrons; e++) {
          const phase = rot3d.ry * (sIdx === 0 ? 2.2 : 1.4) + (e / shell.electrons) * Math.PI * 2;
          const px = shell.radius * Math.cos(phase);
          const py = shell.radius * Math.sin(phase) * Math.cos(shell.tilt);
          const pz = shell.radius * Math.sin(phase) * Math.sin(shell.tilt);
          const [sx, sy] = project([px, py, pz]);
          ctx.fillStyle = '#34d399';
          ctx.beginPath();
          ctx.arc(sx, sy, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      return;
    }

    const geometryMap: Record<
      Exclude<Shape3DKind, 'atom'>,
      { verts: [number, number, number][]; edges: [number, number][] }
    > = {
      cube: {
        verts: [
          [-1, -1, -1],
          [1, -1, -1],
          [1, 1, -1],
          [-1, 1, -1],
          [-1, -1, 1],
          [1, -1, 1],
          [1, 1, 1],
          [-1, 1, 1],
        ],
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 0],
          [4, 5], [5, 6], [6, 7], [7, 4],
          [0, 4], [1, 5], [2, 6], [3, 7],
        ],
      },
      tetrahedron: {
        verts: [
          [0, -1.25, 0],
          [1.15, 0.85, 0.7],
          [-1.15, 0.85, 0.7],
          [0, 0.85, -1.2],
        ],
        edges: [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [3, 1]],
      },
      octahedron: {
        verts: [
          [0, -1.4, 0],
          [1.2, 0, 0],
          [0, 0, 1.2],
          [-1.2, 0, 0],
          [0, 0, -1.2],
          [0, 1.4, 0],
        ],
        edges: [
          [0, 1], [0, 2], [0, 3], [0, 4],
          [5, 1], [5, 2], [5, 3], [5, 4],
          [1, 2], [2, 3], [3, 4], [4, 1],
        ],
      },
    };

    const g = geometryMap[shape3d];
    const projected = g.verts.map(project);
    ctx.strokeStyle = '#38bdf8';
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
      ctx.fillStyle = idx === 0 ? '#f59e0b' : '#818cf8';
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [activeTab, labSubTab, rot3d, shape3d]);

  const shapeEulerStats: Record<Shape3DKind, { label: string; v: number; e: number; f: number; note: string }> = {
    cube: { label: 'Cube (Hexahedron)', v: 8, e: 12, f: 6, note: 'Euler check: 8 − 12 + 6 = 2' },
    tetrahedron: { label: 'Regular Tetrahedron', v: 4, e: 6, f: 4, note: 'Euler check: 4 − 6 + 4 = 2' },
    octahedron: { label: 'Regular Octahedron', v: 6, e: 12, f: 8, note: 'Euler check: 6 − 12 + 8 = 2' },
    atom: { label: 'Carbon-12 Bohr Orbitals', v: 6, e: 6, f: 6, note: '2 inner K-shell + 4 outer L-shell valence electrons' },
  };

  // Real-World Scenarios & Coding Dry-Run Tracer
  const [billPrice, setBillPrice] = useState(1200);
  const [discountPct, setDiscountPct] = useState(15);
  const [gstPct, setGstPct] = useState(12);
  const [studentBillGuess, setStudentBillGuess] = useState('');

  const discountedPrice = billPrice * (1 - discountPct / 100);
  const gstAmount = discountedPrice * (gstPct / 100);
  const exactTotalBill = discountedPrice + gstAmount;

  const [vehicleSpeedKmh, setVehicleSpeedKmh] = useState(54);
  const [roadFriction, setRoadFriction] = useState(0.7);
  const speedMs = vehicleSpeedKmh / 3.6;
  const reactionDist = speedMs * 0.75; // 0.75s human reaction time
  const brakingDist = (speedMs * speedMs) / (2 * roadFriction * 9.8);
  const totalStoppingDist = reactionDist + brakingDist;

  const [traceAlgo, setTraceAlgo] = useState<keyof typeof TRACE_ALGORITHMS>('sum_n');
  const [traceN, setTraceN] = useState(4);
  const [traceB, setTraceB] = useState(18);
  const [traceStepIdx, setTraceStepIdx] = useState(0);

  const traceFrames = useMemo(() => {
    const frames: Array<{ step: number; line: string; state: Record<string, number> }> = [];
    if (traceAlgo === 'sum_n') {
      let total = 0;
      frames.push({ step: 0, line: 'total = 0', state: { N: traceN, i: 0, total } });
      for (let i = 1; i <= traceN; i++) {
        total += i;
        frames.push({ step: i, line: `total = total + ${i}`, state: { N: traceN, i, total } });
      }
      frames.push({ step: frames.length, line: `return ${total}`, state: { N: traceN, total } });
    } else if (traceAlgo === 'euclid_gcd') {
      let a = Math.max(1, traceN * 6);
      let b = Math.max(1, traceB);
      frames.push({ step: 0, line: `Start a=${a}, b=${b}`, state: { a, b } });
      let guard = 0;
      while (b !== 0 && guard < 12) {
        const rem = a % b;
        a = b;
        b = rem;
        guard++;
        frames.push({ step: guard, line: `rem=${rem} -> a=${a}, b=${b}`, state: { a, b, rem } });
      }
      frames.push({ step: frames.length, line: `return GCD = ${a}`, state: { gcd: a } });
    } else {
      let ans = 1;
      frames.push({ step: 0, line: 'ans = 1', state: { N: traceN, k: 0, ans } });
      for (let k = 1; k <= traceN; k++) {
        ans *= k;
        frames.push({ step: k, line: `ans = ans * ${k}`, state: { N: traceN, k, ans } });
      }
      frames.push({ step: frames.length, line: `return ${ans}`, state: { N: traceN, ans } });
    }
    return frames;
  }, [traceAlgo, traceN, traceB]);

  const currentFrame = traceFrames[Math.min(traceStepIdx, traceFrames.length - 1)];

  // =========================================================================
  // 3. CONCEPT STORYTELLING & MEMORY STUDIO STATE
  // =========================================================================
  const allChapterOptions = useMemo(() => {
    const list: Array<{ subject: string; chapter: string }> = [];
    for (const s of syllabi) {
      for (const u of s.units) {
        for (const ch of u.chapters) {
          list.push({ subject: s.subject, chapter: ch.title });
        }
      }
    }
    return list;
  }, [syllabi]);

  const [storySubject, setStorySubject] = useState(profile.subjects[0] || syllabi[0]?.subject || 'Science');
  const subjectChapters = useMemo(() => {
    const filtered = allChapterOptions.filter((c) => c.subject === storySubject);
    return filtered.length > 0 ? filtered : [{ subject: storySubject, chapter: 'Core Chapter Concepts' }];
  }, [allChapterOptions, storySubject]);
  const [storyChapter, setStoryChapter] = useState(subjectChapters[0]?.chapter || '');
  useEffect(() => {
    if (!subjectChapters.some((c) => c.chapter === storyChapter)) {
      setStoryChapter(subjectChapters[0]?.chapter || '');
    }
  }, [subjectChapters, storyChapter]);
  const [storyTopic, setStoryTopic] = useState('');
  const [storyTone, setStoryTone] = useState<'everyday' | 'adventure' | 'detective' | 'comic_dialogue'>('everyday');
  const [storyLoading, setStoryLoading] = useState(false);
  const [storyError, setStoryError] = useState<string | null>(null);
  const [storyData, setStoryData] = useState<ConceptStoryData | null>(null);
  const [showRecapAnswer, setShowRecapAnswer] = useState(false);
  const [speakingStory, setSpeakingStory] = useState(false);
  const storyAudioRef = useRef<HTMLAudioElement | null>(null);

  const stopStorySpeech = useCallback(() => {
    if (storyAudioRef.current) {
      storyAudioRef.current.pause();
      storyAudioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingStory(false);
  }, []);

  useEffect(() => () => stopStorySpeech(), [stopStorySpeech]);

  const handleGenerateStory = async () => {
    setStoryError(null);
    setShowRecapAnswer(false);
    stopStorySpeech();
    setStoryLoading(true);
    try {
      const res = await postAiJson<ConceptStoryData>('/api/ecosystem/concept-story', {
        board: profile.board,
        classLevel: profile.classLevel,
        subject: storySubject,
        chapter: storyChapter || storySubject,
        topic: storyTopic.trim() || undefined,
        language: profile.preferredLanguage,
        storyTone,
      });
      setStoryData(res);
    } catch (err) {
      setStoryError(err instanceof Error ? err.message : 'Unable to generate concept story.');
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
    const ttsEntry = await fetchStudioTtsEntry(fullText, profile.preferredLanguage, 14_000, 'Puck');
    if (ttsEntry) {
      const audio = new Audio(ttsEntry.blobUrl);
      storyAudioRef.current = audio;
      audio.onended = () => setSpeakingStory(false);
      audio.onerror = () => setSpeakingStory(false);
      await audio.play().catch(() => setSpeakingStory(false));
      return;
    }
    if ('speechSynthesis' in window) {
      const langCodeMap: Record<string, string> = {
        English: 'en-IN',
        Hindi: 'hi-IN',
        Telugu: 'te-IN',
        Tamil: 'ta-IN',
        Kannada: 'kn-IN',
        Marathi: 'mr-IN',
        Bengali: 'bn-IN',
        Gujarati: 'gu-IN',
        Malayalam: 'ml-IN',
        Punjabi: 'pa-IN',
        Odia: 'or-IN',
      };
      const targetCode = langCodeMap[profile.preferredLanguage] || 'en-IN';
      const utt = new SpeechSynthesisUtterance(fullText);
      utt.lang = targetCode;
      const voice = selectNaturalBrowserVoice(window.speechSynthesis.getVoices(), targetCode, 'Puck');
      if (voice) utt.voice = voice;
      utt.onend = () => setSpeakingStory(false);
      utt.onerror = () => setSpeakingStory(false);
      window.speechSynthesis.speak(utt);
    } else {
      setSpeakingStory(false);
    }
  };

  // =========================================================================
  // 4. AI CAREER & SKILL NAVIGATOR + PRINTABLE PORTFOLIO
  // =========================================================================
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['AI & Software Systems']);
  const [careerStrengths, setCareerStrengths] = useState('');
  const [careerDream, setCareerDream] = useState('');
  const [careerLoading, setCareerLoading] = useState(false);
  const [careerError, setCareerError] = useState<string | null>(null);
  const [careerData, setCareerData] = useState<CareerRoadmapData | null>(null);

  const portfolioStats = useMemo(() => {
    const progressItems = Object.values(progressMap);
    const completedChapters = progressItems.filter((p) => p.completed).length;
    const evaluatedExams = exams.filter((e) => e.evaluation || typeof e.percentage === 'number');
    const avgExamPct =
      evaluatedExams.length > 0
        ? Math.round(
            evaluatedExams.reduce(
              (sum, e) => sum + (e.evaluation?.percentage ?? e.percentage ?? 0),
              0
            ) / evaluatedExams.length
          )
        : 0;
    const clearedMistakes = mistakeVault.filter((m) => m.status === 'cleared').length;
    return {
      completedChapters,
      evaluatedCount: evaluatedExams.length,
      avgExamPct,
      clearedMistakes,
      totalMistakes: mistakeVault.length,
    };
  }, [progressMap, exams, mistakeVault]);

  const handleGenerateCareer = async () => {
    setCareerError(null);
    setCareerLoading(true);
    try {
      const res = await postAiJson<CareerRoadmapData>('/api/ecosystem/career-navigator', {
        board: profile.board,
        classLevel: profile.classLevel,
        language: profile.preferredLanguage,
        subjects: profile.subjects,
        interests: selectedInterests,
        strengths: careerStrengths.trim(),
        dreamGoal: careerDream.trim(),
      });
      setCareerData(res);
    } catch (err) {
      setCareerError(err instanceof Error ? err.message : 'Unable to generate career roadmap.');
    } finally {
      setCareerLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <FlaskConical className="w-6 h-6 text-indigo-500" />
            {t.sections.ecosystemTitle}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {t.sections.ecosystemDesc}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0">
          {(
            [
              { id: 'whiteboard' as const, label: 'AI Whiteboard', icon: PenTool },
              { id: 'labs' as const, label: 'Labs & 3D Studio', icon: Atom },
              { id: 'story' as const, label: 'Story Studio', icon: BookOpen },
              { id: 'career' as const, label: 'Career & Portfolio', icon: Briefcase },
            ]
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'ss-btn-primary text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 1: AI SMART WHITEBOARD                                          */}
      {/* =================================================================== */}
      {activeTab === 'whiteboard' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-8 ss-glass-panel ss-surface-whiteboard rounded-2xl p-4 sm:p-5 space-y-4">
            {/* Drawing Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'pen' as const, label: 'Pen', icon: PenTool },
                    { id: 'highlighter' as const, label: 'Highlight', icon: Highlighter },
                    { id: 'line' as const, label: 'Line', icon: Minus },
                    { id: 'rect' as const, label: 'Box', icon: Square },
                    { id: 'circle' as const, label: 'Circle', icon: Circle },
                    { id: 'text' as const, label: 'Text/Eq', icon: Type },
                    { id: 'eraser' as const, label: 'Eraser', icon: Eraser },
                  ]
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTool(item.id)}
                      className={`min-h-[34px] inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                        tool === item.id
                          ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                          : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {['#1e293b', '#4f46e5', '#059669', '#dc2626', '#d97706'].map((col) => (
                  <button
                    key={col}
                    type="button"
                    aria-label={`Select ink color ${col}`}
                    onClick={() => setBrushColor(col)}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                      brushColor === col ? 'border-indigo-500 scale-110' : 'border-white dark:border-slate-800'
                    }`}
                    style={{ backgroundColor: col }}
                  />
                ))}
                <label className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Size
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="w-16 accent-indigo-600"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setShowGrid((g) => !g)}
                  className={`min-h-[32px] inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    showGrid
                      ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" /> Grid
                </button>
                <button
                  type="button"
                  onClick={handleUndoWhiteboard}
                  className="min-h-[32px] inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" /> Undo
                </button>
                <button
                  type="button"
                  onClick={handleRedoWhiteboard}
                  className="min-h-[32px] inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Redo2 className="w-3.5 h-3.5" /> Redo
                </button>
                <button
                  type="button"
                  onClick={() => void handleSaveBoardSnapshotNote()}
                  className="min-h-[32px] inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Note
                </button>
                <button
                  type="button"
                  onClick={handleDownloadWhiteboardPng}
                  className="min-h-[32px] inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> PNG
                </button>
                <button
                  type="button"
                  onClick={initWhiteboardCanvas}
                  className="min-h-[32px] inline-flex items-center gap-1 rounded-lg border border-rose-500/35 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear
                </button>
              </div>
              {tool === 'text' && (
                <div className="w-full flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                  <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                    Tap board to stamp:
                  </span>
                  <input
                    type="text"
                    value={textStamp}
                    onChange={(e) => setTextStamp(e.target.value)}
                    placeholder="Type text or equation (e.g. x² + 2x + 1 = 0)"
                    className="flex-1 min-w-[200px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs"
                  />
                  {['V = IR', 'F = ma', 'a² + b² = c²', 'Δ = b² − 4ac'].map((eq) => (
                    <button
                      key={eq}
                      type="button"
                      onClick={() => setTextStamp(eq)}
                      className="rounded-md border border-slate-300 dark:border-slate-700 px-2 py-0.5 text-[11px] font-mono hover:border-indigo-500 cursor-pointer"
                    >
                      {eq}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Canvas Stage */}
            <div className="relative rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden bg-white">
              {showGrid && (
                <div
                  className="pointer-events-none absolute inset-0 opacity-35"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                  }}
                />
              )}
              <canvas
                ref={canvasRef}
                width={960}
                height={520}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="w-full h-[360px] sm:h-[440px] touch-none cursor-crosshair block"
              />
            </div>

            {/* AI Review Bar */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <select
                aria-label="Whiteboard subject"
                value={wbSubject}
                onChange={(e) => setWbSubject(e.target.value)}
                className="min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-semibold"
              >
                {Array.from(new Set([...profile.subjects, 'Mathematics', 'Physics', 'Chemistry', 'Biology'])).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input
                type="text"
                value={wbPrompt}
                onChange={(e) => setWbPrompt(e.target.value)}
                placeholder="Ask AI about your board: e.g. Check my triangle proof or circuit diagram..."
                className="flex-1 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs"
              />
              <button
                type="button"
                disabled={wbLoading}
                onClick={() => void handleAnalyzeWhiteboard()}
                className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                {wbLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {wbLoading ? 'Reading Board...' : 'Check Whiteboard with AI'}
              </button>
            </div>
          </div>

          {/* Right Panel: AI Whiteboard Mentor Feedback */}
          <aside className="xl:col-span-4 ss-glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                AI Whiteboard Feedback
              </h2>
              {wbFeedback && (
                <button
                  type="button"
                  onClick={() => void handleSaveWhiteboardAnalysisToNotes()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Save className="w-3 h-3" /> Save Note
                </button>
              )}
            </div>

            {wbError && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200">
                {wbError}
              </div>
            )}

            {!wbFeedback && !wbLoading && (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-5 text-xs text-slate-500 dark:text-slate-400 space-y-2 leading-relaxed">
                <p className="font-semibold text-slate-700 dark:text-slate-200">How to use AI Smart Whiteboard</p>
                <p>
                  Sketch an equation step-by-step, draw a ray diagram, circuit, or geometric figure with shapes/pen, then click{' '}
                  <strong>Check Whiteboard with AI</strong> for real vision-guided feedback and hints.
                </p>
              </div>
            )}

            {wbFeedback && (
              <div className="space-y-3 text-xs">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3.5 space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                    Status: {wbFeedback.verdict.replace('_', ' ')}
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-white">{wbFeedback.detectedWork}</div>
                  <div className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    <FormattedStudyText content={wbFeedback.summary} />
                  </div>
                </div>

                {wbFeedback.stepFeedback.length > 0 && (
                  <div className="space-y-1">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">Step Review</div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                      {wbFeedback.stepFeedback.map((step, i) => (
                        <li key={i}><FormattedStudyText inline content={step} /></li>
                      ))}
                    </ul>
                  </div>
                )}

                {wbFeedback.hints.length > 0 && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 space-y-1">
                    <div className="font-semibold text-amber-800 dark:text-amber-200">Guiding Hints</div>
                    <ul className="list-disc pl-4 space-y-1 text-amber-900 dark:text-amber-100">
                      {wbFeedback.hints.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {wbFeedback.correctedSolution && (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 space-y-1">
                    <div className="font-semibold text-emerald-800 dark:text-emerald-200">Clean Solution Walkthrough</div>
                    <div className="text-slate-700 dark:text-slate-200 leading-relaxed">
                      <FormattedStudyText content={wbFeedback.correctedSolution} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: INTERACTIVE LABS, 3D STUDIO & REAL-WORLD LOGIC SANDBOX       */}
      {/* =================================================================== */}
      {activeTab === 'labs' && (
        <div className="space-y-5 ss-surface-lab p-2 sm:p-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'stem' as const, label: 'Optics, Circuits, Quadratics & pH' },
                { id: 'projectile' as const, label: 'Projectile & Gravity Kinematics Lab' },
                { id: 'studio3d' as const, label: '3D Geometry & Atomic Viewport' },
                { id: 'realworld' as const, label: 'Real-World Scenarios & Code Tracer' },
              ]
            ).map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setLabSubTab(sub.id)}
                className={`min-h-[38px] rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                  labSubTab === sub.id
                    ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                    : 'border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>

          {labSubTab === 'stem' && <InteractiveStemSimulators />}

          {labSubTab === 'projectile' && (
            <div className="ss-glass-panel rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    2D Projectile Trajectory Simulator
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (projTime >= projMetrics.totalTime) setProjTime(0);
                        setProjPlaying((p) => !p);
                      }}
                      className="min-h-[34px] inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 text-xs font-semibold cursor-pointer"
                    >
                      {projPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {projPlaying ? 'Pause' : 'Launch'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProjPlaying(false);
                        setProjTime(0);
                      }}
                      className="min-h-[34px] inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset
                    </button>
                  </div>
                </div>

                {/* SVG Coordinate Arena */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-3">
                  {(() => {
                    const worldW = Math.max(120, Math.ceil(projMetrics.range * 1.15));
                    const worldH = Math.max(60, Math.ceil(projMetrics.maxHeight * 1.35));
                    const mapX = (mx: number) => 44 + (mx / worldW) * 530;
                    const mapY = (my: number) => 240 - (my / worldH) * 205;
                    const pathPts: string[] = [];
                    for (let i = 0; i <= 40; i++) {
                      const ts = (i / 40) * projMetrics.totalTime;
                      const px = projMetrics.vx * ts;
                      const py = Math.max(0, projMetrics.vy * ts - 0.5 * projGravity * ts * ts);
                      pathPts.push(`${i === 0 ? 'M' : 'L'} ${mapX(px).toFixed(1)} ${mapY(py).toFixed(1)}`);
                    }
                    const bx = mapX(projBallPos.x);
                    const by = mapY(projBallPos.y);
                    return (
                      <svg viewBox="0 0 600 275" className="w-full h-64">
                        <line x1={44} y1={240} x2={580} y2={240} stroke="#475569" strokeWidth={1.5} />
                        <line x1={44} y1={24} x2={44} y2={240} stroke="#475569" strokeWidth={1.5} />
                        <text x={300} y={264} fill="#94a3b8" fontSize="11" textAnchor="middle">
                          Horizontal Distance x (m) — Max Scale: {worldW} m
                        </text>
                        <text x={14} y={135} fill="#94a3b8" fontSize="11" textAnchor="middle" transform="rotate(-90 14 135)">
                          Height y (m)
                        </text>
                        <path d={pathPts.join(' ')} fill="none" stroke="#38bdf8" strokeWidth={2.2} strokeDasharray="5 4" />
                        <circle cx={bx} cy={by} r={8} fill="#f59e0b" stroke="#ffffff" strokeWidth={2} />
                        <text x={bx + 12} y={by - 8} fill="#fbbf24" fontSize="11" fontFamily="monospace">
                          ({projBallPos.x.toFixed(1)}m, {projBallPos.y.toFixed(1)}m)
                        </text>
                      </svg>
                    );
                  })()}
                </div>
              </div>

              <div className="lg:col-span-4 space-y-4">
                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between font-semibold mb-1 tabular-nums">
                      <span>Initial Speed v₀</span>
                      <span>{projVelocity} m/s</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={45}
                      value={projVelocity}
                      onChange={(e) => {
                        setProjPlaying(false);
                        setProjTime(0);
                        setProjVelocity(Number(e.target.value));
                      }}
                      className="w-full accent-indigo-600"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between font-semibold mb-1 tabular-nums">
                      <span>Launch Angle θ</span>
                      <span>{projAngle}°</span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={80}
                      value={projAngle}
                      onChange={(e) => {
                        setProjPlaying(false);
                        setProjTime(0);
                        setProjAngle(Number(e.target.value));
                      }}
                      className="w-full accent-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Gravity Environment</label>
                    <select
                      value={projGravity}
                      onChange={(e) => {
                        setProjPlaying(false);
                        setProjTime(0);
                        setProjGravity(Number(e.target.value));
                      }}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                    >
                      <option value={9.8}>Earth (g = 9.8 m/s²)</option>
                      <option value={1.62}>Moon (g = 1.62 m/s²)</option>
                      <option value={3.72}>Mars (g = 3.72 m/s²)</option>
                    </select>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3.5 space-y-2 text-xs tabular-nums">
                  <div className="font-semibold text-slate-900 dark:text-white">Live Kinematics Telemetry</div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Time of Flight T = 2v₀sinθ/g</span>
                    <span className="font-mono font-bold">{projMetrics.totalTime.toFixed(2)} s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Max Height H = v₀²sin²θ/(2g)</span>
                    <span className="font-mono font-bold">{projMetrics.maxHeight.toFixed(2)} m</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Horizontal Range R = v₀²sin(2θ)/g</span>
                    <span className="font-mono font-bold">{projMetrics.range.toFixed(2)} m</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {labSubTab === 'studio3d' && (
            <div className="ss-glass-panel rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Interactive 3D Polyhedra &amp; Atomic Orbitals (Drag to Rotate)
                  </h2>
                  <button
                    type="button"
                    onClick={() => setAutoSpin3d((s) => !s)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-semibold cursor-pointer"
                  >
                    {autoSpin3d ? 'Pause Auto-Spin' : 'Enable Auto-Spin'}
                  </button>
                </div>

                <canvas
                  ref={canvas3dRef}
                  width={680}
                  height={340}
                  onPointerDown={(e) => {
                    drag3dRef.current = { active: true, x: e.clientX, y: e.clientY };
                    setAutoSpin3d(false);
                  }}
                  onPointerMove={(e) => {
                    if (!drag3dRef.current.active) return;
                    const dx = e.clientX - drag3dRef.current.x;
                    const dy = e.clientY - drag3dRef.current.y;
                    drag3dRef.current = { active: true, x: e.clientX, y: e.clientY };
                    setRot3d((prev) => ({ rx: prev.rx + dy * 0.01, ry: prev.ry + dx * 0.01 }));
                  }}
                  onPointerUp={() => {
                    drag3dRef.current.active = false;
                  }}
                  onPointerLeave={() => {
                    drag3dRef.current.active = false;
                  }}
                  className="w-full h-72 rounded-xl border border-slate-700 cursor-grab active:cursor-grabbing touch-none"
                />
              </div>

              <div className="lg:col-span-4 space-y-4 text-xs">
                <div className="space-y-2">
                  <div className="font-semibold text-slate-800 dark:text-slate-200">Select 3D Model</div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['cube', 'tetrahedron', 'octahedron', 'atom'] as Shape3DKind[]).map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setShape3d(kind)}
                        className={`min-h-[38px] rounded-xl border px-3 py-2 font-semibold capitalize cursor-pointer ${
                          shape3d === kind
                            ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                            : 'border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {kind === 'atom' ? 'Carbon Atom' : kind}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-4 space-y-2 tabular-nums">
                  <div className="font-semibold text-slate-900 dark:text-white">{shapeEulerStats[shape3d].label}</div>
                  {shape3d !== 'atom' && (
                    <div className="grid grid-cols-3 gap-2 text-center pt-1">
                      <div className="rounded-lg bg-slate-100 dark:bg-slate-900 p-2">
                        <div className="text-[11px] text-slate-500">Vertices</div>
                        <div className="font-bold text-sm">{shapeEulerStats[shape3d].v}</div>
                      </div>
                      <div className="rounded-lg bg-slate-100 dark:bg-slate-900 p-2">
                        <div className="text-[11px] text-slate-500">Edges</div>
                        <div className="font-bold text-sm">{shapeEulerStats[shape3d].e}</div>
                      </div>
                      <div className="rounded-lg bg-slate-100 dark:bg-slate-900 p-2">
                        <div className="text-[11px] text-slate-500">Faces</div>
                        <div className="font-bold text-sm">{shapeEulerStats[shape3d].f}</div>
                      </div>
                    </div>
                  )}
                  <p className="text-slate-600 dark:text-slate-300 pt-1">{shapeEulerStats[shape3d].note}</p>
                </div>
              </div>
            </div>
          )}

          {labSubTab === 'realworld' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Real-World GST & Braking Scenarios */}
              <div className="ss-glass-panel rounded-2xl p-5 space-y-5 text-xs">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Real-World Lab 1: Discount &amp; GST Billing Challenge
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Apply discount first on Marked Price, then add GST % on the discounted selling price.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-500 mb-1">Price (₹)</label>
                    <input
                      type="number"
                      min={100}
                      max={50000}
                      value={billPrice}
                      onChange={(e) => setBillPrice(Math.max(1, Number(e.target.value)))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Discount (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={80}
                      value={discountPct}
                      onChange={(e) => setDiscountPct(Math.max(0, Math.min(80, Number(e.target.value))))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">GST (%)</label>
                    <select
                      value={gstPct}
                      onChange={(e) => setGstPct(Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 tabular-nums"
                    >
                      <option value={5}>5%</option>
                      <option value={12}>12%</option>
                      <option value={18}>18%</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Enter final bill (₹)"
                    value={studentBillGuess}
                    onChange={(e) => setStudentBillGuess(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs tabular-nums"
                  />
                  {studentBillGuess && (
                    <span className="font-semibold tabular-nums">
                      {Math.abs(Number(studentBillGuess) - exactTotalBill) <= 0.5
                        ? `Exact! ₹${exactTotalBill.toFixed(2)}`
                        : `Expected ₹${exactTotalBill.toFixed(2)} (After Disc: ₹${discountedPrice.toFixed(2)} + GST ₹${gstAmount.toFixed(2)})`}
                    </span>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Real-World Lab 2: Vehicle Braking &amp; Road Safety Physics
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between mb-1 tabular-nums">
                        <span>Speed</span>
                        <span className="font-bold">{vehicleSpeedKmh} km/h ({speedMs.toFixed(1)} m/s)</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={120}
                        value={vehicleSpeedKmh}
                        onChange={(e) => setVehicleSpeedKmh(Number(e.target.value))}
                        className="w-full accent-indigo-600"
                      />
                    </div>
                    <div>
                      <label className="block mb-1">Road Condition</label>
                      <select
                        value={roadFriction}
                        onChange={(e) => setRoadFriction(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5"
                      >
                        <option value={0.7}>Dry Asphalt (μ = 0.70)</option>
                        <option value={0.4}>Monsoon Wet Road (μ = 0.40)</option>
                        <option value={0.18}>Slippery Gravel / Ice (μ = 0.18)</option>
                      </select>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3 space-y-1 tabular-nums">
                    <div>Reaction Distance (0.75s): <strong>{reactionDist.toFixed(1)} m</strong></div>
                    <div>Braking Distance v²/(2μg): <strong>{brakingDist.toFixed(1)} m</strong></div>
                    <div className="text-indigo-600 dark:text-indigo-300 font-bold">
                      Total Stopping Distance: {totalStoppingDist.toFixed(1)} m
                    </div>
                  </div>
                </div>
              </div>

              {/* Safe Algorithm Step-by-Step Dry-Run Tracer */}
              <div className="ss-glass-panel rounded-2xl p-5 space-y-4 text-xs">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Safe Algorithm &amp; Loop Dry-Run Tracer
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Step through loop iterations line-by-line and inspect live variable memory states safely.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <select
                    aria-label="Choose algorithm to trace"
                    value={traceAlgo}
                    onChange={(e) => {
                      setTraceAlgo(e.target.value as keyof typeof TRACE_ALGORITHMS);
                      setTraceStepIdx(0);
                    }}
                    className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-semibold"
                  >
                    <option value="sum_n">Sum of 1..N Loop</option>
                    <option value="euclid_gcd">Euclid GCD Remainder</option>
                    <option value="factorial">Factorial N! Loop</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    aria-label="Input N"
                    value={traceN}
                    onChange={(e) => {
                      setTraceN(Math.max(1, Math.min(8, Number(e.target.value) || 1)));
                      setTraceStepIdx(0);
                    }}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 tabular-nums"
                  />
                </div>

                {traceAlgo === 'euclid_gcd' && (
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">Second number b:</span>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={traceB}
                      onChange={(e) => {
                        setTraceB(Math.max(1, Math.min(99, Number(e.target.value) || 1)));
                        setTraceStepIdx(0);
                      }}
                      className="w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 tabular-nums"
                    />
                  </div>
                )}

                <pre className="rounded-xl bg-slate-950 text-sky-300 p-3.5 font-mono text-[11px] leading-relaxed overflow-x-auto">
                  {TRACE_ALGORITHMS[traceAlgo].code.join('\n')}
                </pre>

                <div className="flex items-center justify-between gap-2">
                  <div className="font-semibold tabular-nums">
                    Step {traceStepIdx + 1} / {traceFrames.length}:{' '}
                    <code className="text-indigo-600 dark:text-indigo-300">{currentFrame?.line}</code>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={traceStepIdx === 0}
                      onClick={() => setTraceStepIdx((s) => Math.max(0, s - 1))}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={traceStepIdx >= traceFrames.length - 1}
                      onClick={() => setTraceStepIdx((s) => Math.min(traceFrames.length - 1, s + 1))}
                      className="rounded-lg bg-indigo-600 text-white px-3 py-1 font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      Next Step
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {currentFrame &&
                    Object.entries(currentFrame.state).map(([k, v]) => (
                      <div key={k} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 p-2.5 text-center tabular-nums">
                        <div className="text-[11px] text-slate-500">{k}</div>
                        <div className="font-mono font-bold text-sm text-slate-900 dark:text-white">{v}</div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: CONCEPT STORYTELLING & MEMORY STUDIO                         */}
      {/* =================================================================== */}
      {activeTab === 'story' && (
        <div className="space-y-5">
          <div className="ss-glass-panel rounded-2xl p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Subject</label>
                <select
                  value={storySubject}
                  onChange={(e) => setStorySubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-medium"
                >
                  {Array.from(new Set([...profile.subjects, ...syllabi.map((s) => s.subject)])).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Syllabus Chapter</label>
                <select
                  value={storyChapter}
                  onChange={(e) => setStoryChapter(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-medium"
                >
                  {subjectChapters.map((c) => (
                    <option key={c.chapter} value={c.chapter}>{c.chapter}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Story Style</label>
                <select
                  value={storyTone}
                  onChange={(e) =>
                    setStoryTone(e.target.value as 'everyday' | 'adventure' | 'detective' | 'comic_dialogue')
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-medium"
                >
                  <option value="everyday">Everyday Life Story</option>
                  <option value="detective">Mystery Detective</option>
                  <option value="adventure">Expedition Adventure</option>
                  <option value="comic_dialogue">Friendly Dialogue</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Optional Focus Topic</label>
                <input
                  type="text"
                  value={storyTopic}
                  onChange={(e) => setStoryTopic(e.target.value)}
                  placeholder="e.g. Ohm's Law / Mitosis"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={storyLoading}
                onClick={() => void handleGenerateStory()}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                {storyLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {storyLoading ? 'Crafting Syllabus Story...' : 'Create Concept Story & Mnemonic'}
              </button>
              {storyData && (
                <>
                  <button
                    type="button"
                    onClick={() => void handleSpeakStory()}
                    className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold cursor-pointer"
                  >
                    {speakingStory ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-indigo-500" />}
                    {speakingStory ? 'Stop Audio' : 'Read Story Aloud'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onSaveToNotes({
                        id: `story_${Date.now()}`,
                        uid: profile.uid,
                        title: `Story: ${storyData.title}`,
                        subject: storySubject,
                        chapter: storyChapter,
                        type: 'summary',
                        content: `${storyData.hook}\n\n${storyData.storyBody}\n\nMemory Trick: ${storyData.mnemonic}`,
                      });
                      flashNotice('Concept story saved to My Notes.');
                    }}
                    className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <Layers className="w-4 h-4 text-emerald-500" />
                    Save to Notes
                  </button>
                </>
              )}
            </div>

            {storyError && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200">
                {storyError}
              </div>
            )}
          </div>

          {storyData && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8 ss-glass-panel rounded-2xl p-5 space-y-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{storyData.title}</h2>
                  <p className="text-sm font-medium text-indigo-600 dark:text-indigo-300 mt-1">{storyData.hook}</p>
                </div>
                <div className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                  <FormattedStudyText content={storyData.storyBody} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {storyData.storyboardBeats.map((beat) => (
                    <div
                      key={beat.beatNumber}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3.5 text-xs space-y-1"
                    >
                      <div className="font-bold text-slate-900 dark:text-white">
                        Scene {beat.beatNumber}: {beat.sceneTitle}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400">Visual: {beat.visualCue}</div>
                      <div className="text-emerald-700 dark:text-emerald-300 font-medium">
                        Takeaway: {beat.conceptTakeaway}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <aside className="lg:col-span-4 space-y-4 text-xs">
                <div className="ss-glass-panel rounded-2xl p-4 space-y-2">
                  <div className="font-semibold text-slate-900 dark:text-white">Memory Hook / Mnemonic</div>
                  <div className="text-sm font-medium text-amber-700 dark:text-amber-300 leading-relaxed">
                    {storyData.mnemonic}
                  </div>
                </div>

                <div className="ss-glass-panel rounded-2xl p-4 space-y-2">
                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    Verified Syllabus Facts Locked
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                    {storyData.syllabiFactsLocked.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>

                {storyData.quickRecapQuestion && (
                  <div className="ss-glass-panel rounded-2xl p-4 space-y-2">
                    <div className="font-semibold text-slate-900 dark:text-white">Quick Recall Check</div>
                    <p className="text-slate-700 dark:text-slate-200">{storyData.quickRecapQuestion.question}</p>
                    {!showRecapAnswer ? (
                      <button
                        type="button"
                        onClick={() => setShowRecapAnswer(true)}
                        className="rounded-lg bg-indigo-600 text-white px-3 py-1.5 font-semibold cursor-pointer"
                      >
                        Reveal Answer
                      </button>
                    ) : (
                      <p className="font-medium text-emerald-700 dark:text-emerald-300">
                        {storyData.quickRecapQuestion.answer}
                      </p>
                    )}
                  </div>
                )}
              </aside>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: AI CAREER NAVIGATOR & ACADEMIC PORTFOLIO                     */}
      {/* =================================================================== */}
      {activeTab === 'career' && (
        <div className="space-y-5 ss-surface-career p-2 sm:p-3">
          {/* Verified Academic & Skill Portfolio Strip */}
          <div className="ss-glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Verified Student Skill &amp; Learning Portfolio
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {profile.displayName} · Class {profile.classLevel} ({profile.board}) · Level {profile.level} ({profile.xp} XP)
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / Save Portfolio PDF
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3.5">
                <div className="text-slate-500">Chapters Mastered</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {portfolioStats.completedChapters}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3.5">
                <div className="text-slate-500">Evaluated Exams Avg</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {portfolioStats.evaluatedCount > 0 ? `${portfolioStats.avgExamPct}%` : 'No exams yet'}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3.5">
                <div className="text-slate-500">Mistakes Cleared</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {portfolioStats.clearedMistakes} / {portfolioStats.totalMistakes}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 p-3.5">
                <div className="text-slate-500">Earned Certificates</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {certificates.length}
                </div>
              </div>
            </div>
          </div>

          {/* Career Navigator Questionnaire */}
          <div className="ss-glass-panel rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-indigo-500" />
                AI Career &amp; Skill Pathway Navigator
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select interests to explore honest stream choices, skill gaps, school mini-projects, and entrance paths.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((interest) => {
                const picked = selectedInterests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() =>
                      setSelectedInterests((prev) =>
                        picked ? prev.filter((i) => i !== interest) : [...prev, interest].slice(0, 6)
                      )
                    }
                    className={`min-h-[34px] rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      picked
                        ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                        : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Your Strengths / Favourite Subjects</label>
                <input
                  type="text"
                  value={careerStrengths}
                  onChange={(e) => setCareerStrengths(e.target.value)}
                  placeholder="e.g. Problem solving, drawing diagrams, explaining science to friends"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Curiosity or Dream Goal (Optional)</label>
                <input
                  type="text"
                  value={careerDream}
                  onChange={(e) => setCareerDream(e.target.value)}
                  placeholder="e.g. Renewable energy engineer / Doctor / Game developer"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={careerLoading}
              onClick={() => void handleGenerateCareer()}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              {careerLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Compass className="w-4 h-4" />}
              {careerLoading ? 'Building Realistic Roadmap...' : 'Explore Career Pathways'}
            </button>

            {careerError && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200">
                {careerError}
              </div>
            )}
          </div>

          {careerData && (
            <div className="space-y-4">
              <div className="ss-glass-panel rounded-2xl p-5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {careerData.overview}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {careerData.pathways.map((path, idx) => (
                  <div key={idx} className="ss-glass-panel rounded-2xl p-5 space-y-3 text-xs">
                    <div>
                      <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">{path.streamFit}</div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {path.title}
                      </h3>
                      <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{path.whyItFitsYou}</p>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">Key Subjects</div>
                      <p className="text-slate-600 dark:text-slate-400">{path.keySubjectsNeeded.join(' · ')}</p>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">Exams &amp; Entry Paths</div>
                      <p className="text-slate-600 dark:text-slate-400">{path.entranceExamsOrPaths.join(' · ')}</p>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">Skill Gaps to Build</div>
                      <ul className="list-disc pl-4 text-slate-600 dark:text-slate-400">
                        {path.skillGapsToBuild.map((gap, gi) => (
                          <li key={gi}>{gap}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 space-y-1">
                      <div className="font-semibold text-emerald-800 dark:text-emerald-200">School Mini-Project</div>
                      <p className="text-slate-700 dark:text-slate-200">{path.miniProjectForSchool}</p>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">12-Month Roadmap</div>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{path.timeline12Months}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="ss-glass-panel rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white mb-1.5">Next 7 Days Action Steps</div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                    {careerData.next7DaysAction.map((act, i) => (
                      <li key={i}>{act}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-amber-900 dark:text-amber-100 leading-relaxed">
                  <div className="font-semibold mb-1">Important Realism &amp; Verification Notice</div>
                  {careerData.honestyDisclaimer}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
