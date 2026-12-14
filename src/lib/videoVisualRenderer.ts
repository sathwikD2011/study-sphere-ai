import type { VideoSubjectDomain } from '../types/studySphere';

export interface SubjectVisualRenderContext {
  domain: VideoSubjectDomain;
  visualType: string;
  labels: string[];
  phase: number;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  keyFigure?: string;
  isAiReconstruction?: boolean;
  visualElements?: string[];
  equation?: string;
  actors?: string[];
  characterAction?: string;
  cameraShot?: 'wide' | 'medium' | 'closeup' | 'orbit';
  settingBackdrop?: string;
  showLabels?: boolean;
}

export function getSubjectStageTitle(domain: VideoSubjectDomain): string {
  switch (domain) {
    case 'history':
      return 'History & Heritage Stage';
    case 'mathematics':
      return 'Mathematics & Geometry Stage';
    case 'physics':
      return 'Physics Apparatus Stage';
    case 'chemistry':
      return 'Chemistry Lab Stage';
    case 'biology':
      return 'Biology & Living Systems Stage';
    case 'geography':
      return 'Earth & Geography Stage';
    case 'language':
      return 'Literature & Language Stage';
    default:
      return 'HD Concept Stage';
  }
}

let currentLabelsVisible = true;

function drawRoundedLabelChip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  accent: string
) {
  if (!currentLabelsVisible) return;
  const clean = text.slice(0, 22);
  ctx.save();
  ctx.font = '600 12px system-ui, sans-serif';
  const w = Math.min(180, Math.max(88, ctx.measureText(clean).width + 22));
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 14, w, 28, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F8FAFC';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(clean, x, y);
  ctx.restore();
}

type ActorRole = 'teacher' | 'student' | 'scientist' | 'historical' | 'bird' | 'fish' | 'butterfly' | 'creature';

function normalizeActorRole(raw: string, domain: VideoSubjectDomain): ActorRole {
  const lower = raw.toLowerCase();
  if (lower.includes('bird')) return 'bird';
  if (lower.includes('fish') || lower.includes('aquatic')) return 'fish';
  if (lower.includes('butterfl') || lower.includes('insect') || lower.includes('bee')) return 'butterfly';
  if (lower.includes('creature') || lower.includes('animal') || lower.includes('wildlife')) {
    return domain === 'geography' ? 'bird' : 'butterfly';
  }
  if (lower.includes('scient') || lower.includes('chem') || lower.includes('phys')) return 'scientist';
  if (lower.includes('histor') || lower.includes('king') || lower.includes('queen') || lower.includes('leader')) return 'historical';
  if (lower.includes('student') || lower.includes('learner') || lower.includes('pupil')) return 'student';
  return 'teacher';
}

function drawHumanoidActor(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  role: 'teacher' | 'student' | 'scientist' | 'historical',
  phase: number,
  facing: 1 | -1,
  scale = 1
) {
  const breath = Math.sin(phase * 2.2 + (facing > 0 ? 0 : 1.4)) * 2.2;
  const waveAngle =
    role === 'teacher' || role === 'scientist'
      ? -0.55 + Math.sin(phase * 2.4) * 0.22
      : -0.2 + Math.sin(phase * 1.9 + 1) * 0.16;

  const palette =
    role === 'scientist'
      ? { coat: '#E2E8F0', shirt: '#38BDF8', skin: '#F1C27D', badge: '#0EA5E9', label: 'Scientist' }
      : role === 'historical'
      ? { coat: '#B45309', shirt: '#FDE68A', skin: '#E0AC69', badge: '#FBBF24', label: 'Scholar' }
      : role === 'student'
      ? { coat: '#0EA5E9', shirt: '#E0F2FE', skin: '#E0AC69', badge: '#34D399', label: 'Student' }
      : { coat: '#4F46E5', shirt: '#C7D2FE', skin: '#F1C27D', badge: '#818CF8', label: 'Teacher' };

  ctx.save();
  ctx.translate(x, baseY + breath);
  ctx.scale(facing * scale, scale);

  // Soft stage shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, -22);
  ctx.lineTo(-9, 2);
  ctx.moveTo(7, -22);
  ctx.lineTo(9, 2);
  ctx.stroke();

  // Torso Coat / Robe
  ctx.fillStyle = palette.coat;
  ctx.beginPath();
  ctx.roundRect(-16, -64, 32, 44, [10, 10, 6, 6]);
  ctx.fill();

  // Inner Shirt V-Collar
  ctx.fillStyle = palette.shirt;
  ctx.beginPath();
  ctx.moveTo(-6, -64);
  ctx.lineTo(0, -48);
  ctx.lineTo(6, -64);
  ctx.closePath();
  ctx.fill();

  // Back Arm
  ctx.strokeStyle = palette.coat;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-14, -58);
  ctx.lineTo(-22, -34);
  ctx.stroke();

  // Expressive Gesturing Front Arm (+ Teacher Pointer or Notebook)
  ctx.save();
  ctx.translate(14, -58);
  ctx.rotate(waveAngle);
  ctx.strokeStyle = palette.coat;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(22, -10);
  ctx.stroke();
  ctx.fillStyle = palette.skin;
  ctx.beginPath();
  ctx.arc(24, -11, 4.2, 0, Math.PI * 2);
  ctx.fill();

  if (role === 'teacher') {
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(24, -11);
    ctx.lineTo(48, -22);
    ctx.stroke();
  } else if (role === 'scientist') {
    ctx.fillStyle = 'rgba(52, 211, 153, 0.78)';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(22, -22, 10, 14, 3);
    ctx.fill();
    ctx.stroke();
  } else if (role === 'student') {
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(18, -16, 13, 10, 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Head
  ctx.fillStyle = palette.skin;
  ctx.beginPath();
  ctx.arc(0, -80, 14, 0, Math.PI * 2);
  ctx.fill();

  // Hair / Crown / Cap
  if (role === 'historical') {
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.moveTo(-12, -89);
    ctx.lineTo(-6, -101);
    ctx.lineTo(0, -93);
    ctx.lineTo(6, -101);
    ctx.lineTo(12, -89);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(0, -83, 14.2, Math.PI, 0);
    ctx.fill();
  }

  // Eyes (blinking smoothly) & Smile
  const blink = Math.sin(phase * 1.1) > 0.96 ? 0.25 : 1;
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.ellipse(-4.5, -80, 1.8, 2.2 * blink, 0, 0, Math.PI * 2);
  ctx.ellipse(5.5, -80, 1.8, 2.2 * blink, 0, 0, Math.PI * 2);
  ctx.fill();

  if (role === 'teacher' || role === 'scientist') {
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-8, -83, 7, 5);
    ctx.strokeRect(2, -83, 7, 5);
  }

  ctx.strokeStyle = '#7C2D12';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(1, -74.5, 4.2, 0.15, Math.PI - 0.15);
  ctx.stroke();

  ctx.restore();
}

function drawLivingCreatureActor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: 'bird' | 'fish' | 'butterfly',
  phase: number
) {
  ctx.save();
  const hoverY = y + Math.sin(phase * 2.6) * 7;
  const hoverX = x + Math.cos(phase * 1.4) * 8;
  ctx.translate(hoverX, hoverY);

  if (kind === 'fish') {
    const tailWag = Math.sin(phase * 5.2) * 5;
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0284C7';
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.lineTo(-27, -8 + tailWag);
    ctx.lineTo(-27, 8 + tailWag);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(9, -2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(9.8, -2, 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'bird') {
    const flap = Math.sin(phase * 6.5) * 11;
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 8, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(13, -5, 6.5, 0, Math.PI * 2);
    ctx.fill();
    // Beak
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.moveTo(19, -6);
    ctx.lineTo(25, -4);
    ctx.lineTo(19, -2);
    ctx.closePath();
    ctx.fill();
    // Flapping wings
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, -3);
    ctx.quadraticCurveTo(-8, -18 + flap, -19, -12 + flap);
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(14.5, -6, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Living Butterfly
    const wingBeat = 0.45 + 0.55 * Math.abs(Math.sin(phase * 5.8));
    ctx.fillStyle = 'rgba(244, 114, 182, 0.88)';
    ctx.strokeStyle = '#FBCFE8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(-8 * wingBeat, -4, 11 * wingBeat, 8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(8 * wingBeat, -4, 11 * wingBeat, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(-2, -9, 4, 18, 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHistoryStage(rc: SubjectVisualRenderContext, ctx: CanvasRenderingContext2D) {
  const { sx, sy, sw, sh, phase, labels, keyFigure, isAiReconstruction } = rc;
  const cx = sx + sw * 0.5;
  const horizonY = sy + sh * 0.72;

  // Warm parchment-cosmos amber glow over monument horizon
  const aura = ctx.createRadialGradient(cx, horizonY - 40, 18, cx, horizonY - 30, sw * 0.45);
  aura.addColorStop(0, 'rgba(245, 158, 11, 0.24)');
  aura.addColorStop(0.6, 'rgba(217, 119, 6, 0.08)');
  aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(sx, sy, sw, sh);

  // Architectural Monument / Fort Dome & Pillars Silhouette
  ctx.save();
  ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
  ctx.lineWidth = 1.8;

  // Base platform
  ctx.fillRect(cx - sw * 0.34, horizonY, sw * 0.68, 14);

  // Central Dome
  ctx.beginPath();
  ctx.arc(cx, horizonY - 62, 46, Math.PI, 0);
  ctx.lineTo(cx + 46, horizonY);
  ctx.lineTo(cx - 46, horizonY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Spire Finial
  ctx.beginPath();
  ctx.moveTo(cx, horizonY - 124);
  ctx.lineTo(cx, horizonY - 108);
  ctx.strokeStyle = '#FBBF24';
  ctx.stroke();

  // Flanking Archways / Pillars
  [-130, -82, 82, 130].forEach((offsetX) => {
    const px = cx + offsetX;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
    ctx.beginPath();
    ctx.roundRect(px - 16, horizonY - 58, 32, 58, [16, 16, 0, 0]);
    ctx.fill();
    ctx.stroke();
  });

  // Historical Scroll Timeline across mid-upper stage
  const tlY = sy + sh * 0.26;
  const tlLeft = sx + sw * 0.14;
  const tlRight = sx + sw * 0.86;
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tlLeft, tlY);
  ctx.lineTo(tlRight, tlY);
  ctx.stroke();

  const pulseX = tlLeft + ((phase * 0.16) % 1) * (tlRight - tlLeft);
  ctx.save();
  ctx.shadowColor = '#FBBF24';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(pulseX, tlY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const milestoneTexts = [
    labels[0] || 'Origins',
    labels[1] || 'Turning Point',
    labels[2] || 'Historical Legacy',
  ];
  milestoneTexts.forEach((lbl, idx) => {
    const mx = tlLeft + (idx / 2) * (tlRight - tlLeft);
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(mx, tlY, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FEF3C7';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawRoundedLabelChip(ctx, mx, tlY - 30, lbl, 'rgba(245, 158, 11, 0.65)');
  });

  // Historical Ruler / Scholar Silhouette Emblem on Left (Reconstruction)
  if (keyFigure || isAiReconstruction) {
    const fx = sx + 74;
    const fy = horizonY - 20;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(fx - 38, fy - 76, 76, 86, 14);
    ctx.fill();
    ctx.stroke();

    // Crown/Turban & Bust Silhouette
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(fx, fy - 42, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx - 12, fy - 52);
    ctx.lineTo(fx - 6, fy - 62);
    ctx.lineTo(fx, fy - 54);
    ctx.lineTo(fx + 6, fy - 62);
    ctx.lineTo(fx + 12, fy - 52);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(fx - 18, fy - 27, 36, 26, [12, 12, 4, 4]);
    ctx.fill();

    ctx.fillStyle = '#FDE68A';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((keyFigure || 'Historical Era').slice(0, 14), fx, fy + 2);
  }
  ctx.restore();
}

function drawMathematicsStage(rc: SubjectVisualRenderContext, ctx: CanvasRenderingContext2D) {
  const { sx, sy, sw, sh, visualType, phase, labels } = rc;
  const cx = sx + sw * 0.5;
  const cy = sy + sh * 0.52;

  // Cartesian Coordinate Axes
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(sx + 44, cy);
  ctx.lineTo(sx + sw - 44, cy);
  ctx.moveTo(cx, sy + 28);
  ctx.lineTo(cx, sy + sh - 34);
  ctx.stroke();

  if (visualType === 'wave') {
    // Trigonometric / Quadratic Graph
    ctx.save();
    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 14;
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let x = sx + 56; x <= sx + sw - 56; x += 4) {
      const t = (x - cx) / 52;
      const y = cy - Math.sin(t + phase * 1.4) * 72;
      if (x === sx + 56) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    const dotX = cx + Math.sin(phase * 0.9) * (sw * 0.28);
    const dotY = cy - Math.sin((dotX - cx) / 52 + phase * 1.4) * 72;
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.arc(dotX, dotY, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (visualType === 'balance') {
    // Algebraic Equality Beam
    const tilt = Math.sin(phase * 1.2) * 0.04;
    ctx.fillStyle = '#4F46E5';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 12);
    ctx.lineTo(cx - 28, cy + 72);
    ctx.lineTo(cx + 28, cy + 72);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy + 10);
    ctx.rotate(tilt);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-170, 0);
    ctx.lineTo(170, 0);
    ctx.stroke();
    drawRoundedLabelChip(ctx, -120, -34, labels[0] || 'LHS Expression', '#818CF8');
    drawRoundedLabelChip(ctx, 120, -34, labels[1] || 'RHS Value', '#34D399');
    ctx.restore();
  } else if (visualType === 'flow') {
    const stepLabels = [
      labels[0] || 'Given Values',
      labels[1] || 'Apply Theorem',
      labels[2] || 'Solved Proof',
    ];
    const xs = [sx + sw * 0.22, cx, sx + sw * 0.78];
    ctx.strokeStyle = 'rgba(129, 140, 248, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(xs[0], cy);
    ctx.lineTo(xs[2], cy);
    ctx.stroke();
    xs.forEach((px, i) => {
      const active = Math.floor((phase * 0.6) % 3) === i;
      ctx.fillStyle = active ? 'rgba(99, 102, 241, 0.38)' : 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = active ? '#38BDF8' : '#818CF8';
      ctx.lineWidth = active ? 3 : 1.8;
      ctx.beginPath();
      ctx.roundRect(px - 68, cy - 34, 136, 68, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F8FAFC';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(stepLabels[i].slice(0, 18), px, cy + 4);
    });
  } else {
    // Geometry Proof Stage: Parabola + Animated Right Triangle & Angle Arc
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = cx - 150; x <= cx + 150; x += 4) {
      const dx = (x - cx) / 72;
      const y = cy + 68 - dx * dx * 32;
      if (x === cx - 150) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Right Triangle Construction
    const ax = cx - 95;
    const ay = cy + 56;
    const bx = cx + 85;
    const by = cy + 56;
    const topY = cy - 68 + Math.sin(phase * 1.4) * 14;
    ctx.save();
    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 14;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.lineTo(ax, topY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Right-angle square marker
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 2;
    ctx.strokeRect(ax, ay - 18, 18, 18);

    // Animated theta angle arc at B
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(bx, by, 30, Math.PI, Math.PI + 0.62);
    ctx.stroke();

    drawRoundedLabelChip(ctx, ax - 42, (ay + topY) / 2, labels[0] || 'Opposite (a)', '#38BDF8');
    drawRoundedLabelChip(ctx, (ax + bx) / 2, ay + 24, labels[1] || 'Adjacent (b)', '#34D399');
    drawRoundedLabelChip(ctx, cx + 48, (topY + by) / 2 - 14, labels[2] || 'Hypotenuse (c)', '#FBBF24');
  }
  ctx.restore();
}

function drawPhysicsStage(rc: SubjectVisualRenderContext, ctx: CanvasRenderingContext2D) {
  const { sx, sy, sw, sh, visualType, phase, labels } = rc;
  const cx = sx + sw * 0.5;
  const cy = sy + sh * 0.5;

  ctx.save();
  if (visualType === 'wave') {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(sx + 48, cy);
    ctx.lineTo(sx + sw - 48, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.save();
    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = sx + 48; x <= sx + sw - 48; x += 4) {
      const y = cy + Math.sin((x - sx - 48) / 42 + phase * 2.2) * 66;
      if (x === sx + 48) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    [0.25, 0.55, 0.8].forEach((pos, idx) => {
      const px = sx + 48 + (sw - 96) * pos;
      const py = cy + Math.sin((px - sx - 48) / 42 + phase * 2.2) * 66;
      ctx.fillStyle = idx === 1 ? '#FBBF24' : '#34D399';
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (visualType === 'orbit') {
    const rings = [
      { rx: sw * 0.3, ry: sh * 0.24, rot: -0.16, col: 'rgba(129, 140, 248, 0.6)' },
      { rx: sw * 0.2, ry: sh * 0.16, rot: 0.2, col: 'rgba(56, 189, 248, 0.55)' },
    ];
    rings.forEach((r) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(r.rot);
      ctx.strokeStyle = r.col;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.ellipse(0, 0, r.rx, r.ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    ctx.save();
    ctx.shadowColor = '#F59E0B';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const p1x = cx + Math.cos(phase) * (sw * 0.3);
    const p1y = cy + Math.sin(phase) * (sh * 0.24);
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(p1x, p1y, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (visualType === 'balance') {
    // Fulcrum & Mechanical Torque Lever
    ctx.fillStyle = '#6366F1';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 16);
    ctx.lineTo(cx - 32, cy + 78);
    ctx.lineTo(cx + 32, cy + 78);
    ctx.closePath();
    ctx.fill();

    const tilt = Math.sin(phase * 1.2) * 0.06;
    ctx.save();
    ctx.translate(cx, cy + 10);
    ctx.rotate(tilt);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-185, 0);
    ctx.lineTo(185, 0);
    ctx.stroke();
    drawRoundedLabelChip(ctx, -130, -34, labels[0] || 'Force 1', '#818CF8');
    drawRoundedLabelChip(ctx, 130, -34, labels[1] || 'Force 2', '#34D399');
    ctx.restore();
  } else if (visualType === 'flow') {
    const cards = [
      { x: sx + sw * 0.2, title: labels[0] || 'Input', col: '#38BDF8' },
      { x: cx, title: labels[1] || 'Law / Field', col: '#818CF8' },
      { x: sx + sw * 0.8, title: labels[2] || 'Output', col: '#34D399' },
    ];
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cards[0].x, cy);
    ctx.lineTo(cards[2].x, cy);
    ctx.stroke();

    const pulseX = cards[0].x + ((phase * 0.35) % 1) * (cards[2].x - cards[0].x);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(pulseX, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();

    cards.forEach((c) => {
      drawRoundedLabelChip(ctx, c.x, cy, c.title, c.col);
    });
  } else {
    // Optics Prism & Dispersion Ray Apparatus
    ctx.save();
    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 16;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 86);
    ctx.lineTo(cx - 94, cy + 74);
    ctx.lineTo(cx + 94, cy + 74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(sx + 56, cy + 16);
    ctx.lineTo(cx - 46, cy - 6);
    ctx.stroke();

    const rayT = (phase * 0.7) % 1;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(sx + 56 + rayT * (cx - 46 - (sx + 56)), cy + 16 - rayT * 22, 5, 0, Math.PI * 2);
    ctx.fill();

    const rainbow = ['#F43F5E', '#FB923C', '#FACC15', '#34D399', '#38BDF8', '#A78BFA'];
    rainbow.forEach((col, i) => {
      const spread = (i - 2.5) * 16 + Math.sin(phase * 1.5 + i) * 2.5;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx + 44, cy - 6 + i * 2.5);
      ctx.lineTo(sx + sw - 54, cy + spread * 1.35);
      ctx.stroke();
    });
  }
  ctx.restore();
}

function drawChemistryStage(rc: SubjectVisualRenderContext, ctx: CanvasRenderingContext2D) {
  const { sx, sy, sw, sh, phase, labels } = rc;
  const flaskX = sx + sw * 0.3;
  const flaskY = sy + sh * 0.56;
  const atomX = sx + sw * 0.7;
  const atomY = sy + sh * 0.48;

  ctx.save();
  // Erlenmeyer Reaction Flask (Left)
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 3;
  ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.beginPath();
  ctx.moveTo(flaskX - 20, flaskY - 76);
  ctx.lineTo(flaskX - 20, flaskY - 38);
  ctx.lineTo(flaskX - 64, flaskY + 56);
  ctx.lineTo(flaskX + 64, flaskY + 56);
  ctx.lineTo(flaskX + 20, flaskY - 38);
  ctx.lineTo(flaskX + 20, flaskY - 76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Animated Chemical Solution Liquid + Bubbles
  const liqGrad = ctx.createLinearGradient(0, flaskY, 0, flaskY + 54);
  liqGrad.addColorStop(0, 'rgba(52, 211, 153, 0.55)');
  liqGrad.addColorStop(1, 'rgba(16, 185, 129, 0.85)');
  ctx.fillStyle = liqGrad;
  ctx.beginPath();
  ctx.moveTo(flaskX - 42, flaskY + 12 + Math.sin(phase * 2) * 3);
  ctx.lineTo(flaskX + 42, flaskY + 12 - Math.sin(phase * 2) * 3);
  ctx.lineTo(flaskX + 60, flaskY + 52);
  ctx.lineTo(flaskX - 60, flaskY + 52);
  ctx.closePath();
  ctx.fill();

  [0, 1, 2, 3].forEach((b) => {
    const rise = ((phase * 0.45 + b * 0.24) % 1) * 44;
    const bx = flaskX + (b - 1.5) * 16 + Math.sin(phase * 3 + b) * 4;
    const by = flaskY + 44 - rise;
    ctx.fillStyle = '#A7F3D0';
    ctx.beginPath();
    ctx.arc(bx, by, 3.5 + (b % 2), 0, Math.PI * 2);
    ctx.fill();
  });

  // Bohr Atomic Lattice / Molecular Structure (Right)
  [0, Math.PI / 3, -Math.PI / 3].forEach((rot, idx) => {
    ctx.save();
    ctx.translate(atomX, atomY);
    ctx.rotate(rot);
    ctx.strokeStyle = idx === 0 ? 'rgba(129, 140, 248, 0.65)' : 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 86, 30, 0, 0, Math.PI * 2);
    ctx.stroke();

    const ang = phase * (1.8 + idx * 0.4);
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(Math.cos(ang) * 86, Math.sin(ang) * 30, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Nucleus
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(atomX, atomY, 15, 0, Math.PI * 2);
  ctx.fill();

  drawRoundedLabelChip(ctx, flaskX, flaskY + 78, labels[0] || 'Reaction Flask', '#34D399');
  drawRoundedLabelChip(ctx, atomX, atomY + 96, labels[1] || 'Atomic Structure', '#818CF8');
  if (labels[2]) {
    drawRoundedLabelChip(ctx, sx + sw * 0.5, sy + 38, labels[2], '#38BDF8');
  }
  ctx.restore();
}

function drawBiologyStage(rc: SubjectVisualRenderContext, ctx: CanvasRenderingContext2D) {
  const { sx, sy, sw, sh, phase, labels } = rc;
  const cx = sx + sw * 0.46;
  const cy = sy + sh * 0.5;

  ctx.save();
  // Translucent Living Cell Membrane + Organelles
  ctx.save();
  ctx.shadowColor = '#10B981';
  ctx.shadowBlur = 18;
  ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, sw * 0.25, sh * 0.28, Math.sin(phase * 0.4) * 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Cell Nucleus + Nucleolus
  ctx.fillStyle = 'rgba(99, 102, 241, 0.45)';
  ctx.strokeStyle = '#818CF8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx - 18, cy - 8, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#C4B5FD';
  ctx.beginPath();
  ctx.arc(cx - 12, cy - 10, 12, 0, Math.PI * 2);
  ctx.fill();

  // Animated Mitochondria / Chloroplast Pods inside cell
  [
    { x: cx + 56, y: cy - 30, rot: 0.4 },
    { x: cx + 44, y: cy + 34, rot: -0.35 },
  ].forEach((m) => {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.rot);
    ctx.fillStyle = 'rgba(251, 146, 60, 0.65)';
    ctx.strokeStyle = '#FDBA74';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Living Plant Shoot & Butterfly (Biology/Ecosystem Stage ONLY)
  const leafX = sx + sw * 0.82;
  const leafBaseY = sy + sh * 0.78;
  const sway = Math.sin(phase * 1.8) * 6;
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(leafX, leafBaseY);
  ctx.quadraticCurveTo(leafX + sway * 0.5, leafBaseY - 40, leafX + sway, leafBaseY - 78);
  ctx.stroke();

  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.ellipse(leafX - 14 + sway * 0.5, leafBaseY - 42, 14, 7, -0.5, 0, Math.PI * 2);
  ctx.ellipse(leafX + 14 + sway * 0.5, leafBaseY - 56, 14, 7, 0.5, 0, Math.PI * 2);
  ctx.fill();

  drawRoundedLabelChip(ctx, cx - 18, cy - 64, labels[0] || 'Nucleus / Control', '#818CF8');
  drawRoundedLabelChip(ctx, cx + 64, cy + 72, labels[1] || 'Cell Membrane', '#34D399');
  drawRoundedLabelChip(ctx, leafX, leafBaseY - 98, labels[2] || 'Living System', '#10B981');
  ctx.restore();
}

function drawGeographyStage(rc: SubjectVisualRenderContext, ctx: CanvasRenderingContext2D) {
  const { sx, sy, sw, sh, phase, labels } = rc;
  const cx = sx + sw * 0.36;
  const cy = sy + sh * 0.5;

  ctx.save();
  // Shaded Earth Globe with Longitude/Latitude Grid
  const globeR = Math.min(sw, sh) * 0.27;
  const gGrad = ctx.createRadialGradient(cx - 24, cy - 24, 12, cx, cy, globeR);
  gGrad.addColorStop(0, '#38BDF8');
  gGrad.addColorStop(0.65, '#0284C7');
  gGrad.addColorStop(1, '#0F172A');
  ctx.fillStyle = gGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, globeR, 0, Math.PI * 2);
  ctx.fill();

  // Animated Longitude Meridians
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
  ctx.lineWidth = 1.4;
  [-0.5, 0, 0.5].forEach((frac) => {
    const rx = Math.max(4, Math.abs(Math.sin(phase * 0.5 + frac)) * globeR);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, globeR, 0, 0, Math.PI * 2);
    ctx.stroke();
  });
  // Equator & Tropics
  [-0.35, 0, 0.35].forEach((lat) => {
    const y = cy + lat * globeR;
    const halfW = Math.sqrt(Math.max(0, globeR * globeR - (lat * globeR) ** 2));
    ctx.beginPath();
    ctx.moveTo(cx - halfW, y);
    ctx.lineTo(cx + halfW, y);
    ctx.stroke();
  });

  // Landform / Monsoon Cross-Section Card (Right)
  const lx = sx + sw * 0.62;
  const ly = sy + sh * 0.68;
  ctx.fillStyle = 'rgba(16, 185, 129, 0.3)';
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(lx + 46, ly - 64);
  ctx.lineTo(lx + 96, ly - 24);
  ctx.lineTo(lx + 148, ly - 76);
  ctx.lineTo(lx + 190, ly);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawRoundedLabelChip(ctx, cx, cy + globeR + 24, labels[0] || 'Latitude & Climate', '#38BDF8');
  drawRoundedLabelChip(ctx, lx + 95, ly - 98, labels[1] || 'Landform & Relief', '#34D399');
  ctx.restore();
}

function drawLanguageStage(rc: SubjectVisualRenderContext, ctx: CanvasRenderingContext2D) {
  const { sx, sy, sw, sh, phase, labels, keyFigure } = rc;
  const cx = sx + sw * 0.5;
  const cy = sy + sh * 0.52;

  ctx.save();
  // Illuminated Open Literary Book / Folio
  ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
  ctx.strokeStyle = '#A78BFA';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cx - 165, cy - 82, 160, 152, [14, 4, 4, 14]);
  ctx.roundRect(cx + 5, cy - 82, 160, 152, [4, 14, 14, 4]);
  ctx.fill();
  ctx.stroke();

  // Animated reading lines on left and right pages
  for (let i = 0; i < 4; i++) {
    const active = Math.floor((phase * 0.8) % 4) === i;
    ctx.fillStyle = active ? '#FDE68A' : 'rgba(148, 163, 184, 0.45)';
    ctx.fillRect(cx - 140, cy - 52 + i * 26, 110, 5);
    ctx.fillRect(cx + 30, cy - 52 + i * 26, 110, 5);
  }

  // Flowing Quill / Narrative Ribbon above book
  ctx.strokeStyle = '#F472B6';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx - 120, cy - 102);
  ctx.bezierCurveTo(cx - 40, cy - 134, cx + 40, cy - 78, cx + 120, cy - 108);
  ctx.stroke();

  drawRoundedLabelChip(ctx, cx - 100, cy + 92, labels[0] || 'Theme & Context', '#A78BFA');
  drawRoundedLabelChip(ctx, cx + 100, cy + 92, labels[1] || 'Grammar & Voice', '#F472B6');
  if (keyFigure || labels[2]) {
    drawRoundedLabelChip(ctx, cx, cy - 118, keyFigure || labels[2] || 'Author & Text', '#FBBF24');
  }
  ctx.restore();
}

export function drawSubjectVisualStage(
  rc: SubjectVisualRenderContext,
  ctx: CanvasRenderingContext2D
): void {
  const {
    domain,
    sx,
    sy,
    sw,
    sh,
    isAiReconstruction,
    keyFigure,
    actors,
    cameraShot,
    phase,
    settingBackdrop,
    showLabels = true,
  } = rc;

  currentLabelsVisible = showLabels;

  // Apply subtle camera framing transform based on scene cameraShot
  const cx = sx + sw * 0.5;
  const cy = sy + sh * 0.5;
  ctx.save();
  if (cameraShot === 'closeup') {
    ctx.translate(cx, cy);
    ctx.scale(1.08, 1.08);
    ctx.translate(-cx, -cy);
  } else if (cameraShot === 'orbit') {
    const panX = Math.sin(phase * 0.65) * 14;
    const panY = Math.cos(phase * 0.65) * 7;
    ctx.translate(panX, panY);
  } else if (cameraShot === 'wide') {
    ctx.translate(cx, cy);
    ctx.scale(0.95, 0.95);
    ctx.translate(-cx, -cy);
  }

  switch (domain) {
    case 'history':
      drawHistoryStage(rc, ctx);
      break;
    case 'mathematics':
      drawMathematicsStage(rc, ctx);
      break;
    case 'chemistry':
      drawChemistryStage(rc, ctx);
      break;
    case 'biology':
      drawBiologyStage(rc, ctx);
      break;
    case 'geography':
      drawGeographyStage(rc, ctx);
      break;
    case 'language':
      drawLanguageStage(rc, ctx);
      break;
    case 'physics':
    case 'general':
    default:
      drawPhysicsStage(rc, ctx);
      break;
  }

  // Always render articulated animated characters / living creatures suited to the subject stage
  const resolvedActors: ActorRole[] =
    Array.isArray(actors) && actors.length > 0
      ? actors.slice(0, 2).map((a) => normalizeActorRole(a, domain))
      : domain === 'biology'
      ? ['teacher', 'butterfly']
      : domain === 'geography'
      ? ['teacher', 'bird']
      : domain === 'history'
      ? ['historical', 'student']
      : domain === 'chemistry' || domain === 'physics'
      ? ['scientist', 'student']
      : ['teacher', 'student'];

  const floorY = sy + sh - 16;
  const actorScale = Math.min(1, Math.max(0.76, sh / 320));
  resolvedActors.forEach((role, idx) => {
    if (role === 'bird' || role === 'fish' || role === 'butterfly' || role === 'creature') {
      const creatureX = idx === 0 ? sx + sw * 0.14 : sx + sw * 0.87;
      const creatureY = idx === 0 ? sy + sh * 0.28 : sy + sh * 0.24;
      const creatureKind =
        role === 'creature' ? (domain === 'biology' ? 'butterfly' : 'bird') : role;
      drawLivingCreatureActor(ctx, creatureX, creatureY, creatureKind, phase + idx * 1.1);
    } else {
      const charX = idx === 0 ? sx + 54 : sx + sw - 54;
      const facing: 1 | -1 = idx === 0 ? 1 : -1;
      drawHumanoidActor(ctx, charX, floorY, role, phase, facing, actorScale);
    }
  });

  // For Biology/Geography also include subtle living creature companion if none was explicitly listed
  if (
    (domain === 'biology' || domain === 'geography') &&
    !resolvedActors.some((r) => r === 'bird' || r === 'fish' || r === 'butterfly')
  ) {
    drawLivingCreatureActor(
      ctx,
      sx + sw * 0.88,
      sy + sh * 0.22,
      domain === 'biology' ? 'butterfly' : 'bird',
      phase
    );
  }

  ctx.restore();

  // Subtle backdrop caption pill on top-left when no AI reconstruction notice occupies it
  if (isAiReconstruction || (domain === 'history' && Boolean(keyFigure))) {
    const badgeText = 'AI Illustration (Reconstruction — Not Confirmed Portrait)';
    ctx.save();
    ctx.font = '600 11px system-ui, sans-serif';
    const bw = Math.min(sw - 32, ctx.measureText(badgeText).width + 20);
    const bx = sx + 14;
    const by = sy + 14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 24, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FDE68A';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, bx + 10, by + 12);
    ctx.restore();
  } else if (settingBackdrop && currentLabelsVisible) {
    ctx.save();
    ctx.font = '600 11px system-ui, sans-serif';
    const cleanBackdrop = settingBackdrop.slice(0, 34);
    const bw = Math.min(sw - 32, ctx.measureText(cleanBackdrop).width + 18);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(sx + 14, sy + 12, bw, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#BAE6FD';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(cleanBackdrop, sx + 23, sy + 23);
    ctx.restore();
  }

  currentLabelsVisible = true;
}
