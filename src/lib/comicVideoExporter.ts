import { fetchStudioTtsEntry, type StudioVoiceId } from './studioAudio';
import type {
  ComicBackgroundTheme,
  ComicBookRecord,
  ComicCharacterTrait,
  ComicPanel,
  ComicSfxKind,
  SupportedLanguage,
} from '../types/studySphere';

export const COMIC_THEME_PALETTES: Record<
  ComicBackgroundTheme,
  { skyTop: string; skyBottom: string; accent: string; ground: string; label: string }
> = {
  lab_day: { skyTop: '#E0F2FE', skyBottom: '#BAE6FD', accent: '#0284C7', ground: '#CBD5E1', label: 'Science Lab' },
  space_cosmos: { skyTop: '#0F172A', skyBottom: '#1E1B4B', accent: '#818CF8', ground: '#312E81', label: 'Deep Space' },
  city_dusk: { skyTop: '#1E293B', skyBottom: '#7C2D12', accent: '#F59E0B', ground: '#0F172A', label: 'City Dusk' },
  library_warm: { skyTop: '#FEF3C7', skyBottom: '#FDE68A', accent: '#B45309', ground: '#92400E', label: 'Warm Library' },
  forest_bright: { skyTop: '#DCFCE7', skyBottom: '#86EFAC', accent: '#15803D', ground: '#14532D', label: 'Bright Forest' },
  ancient_temple: { skyTop: '#FFEDD5', skyBottom: '#FDBA74', accent: '#9A3412', ground: '#78350F', label: 'Ancient Era' },
  ocean_deep: { skyTop: '#0C4A6E', skyBottom: '#082F49', accent: '#38BDF8', ground: '#0F172A', label: 'Ocean Deep' },
  stage_spotlight: { skyTop: '#311042', skyBottom: '#111827', accent: '#E879F9', ground: '#1F2937', label: 'Spotlight Stage' },
  notebook_grid: { skyTop: '#FFFBEB', skyBottom: '#F8FAFC', accent: '#2563EB', ground: '#E2E8F0', label: 'Notebook Grid' },
};

export function playComicSfx(kind: ComicSfxKind, externalCtx?: AudioContext, destination?: AudioNode): void {
  if (kind === 'none' || typeof window === 'undefined') return;
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor && !externalCtx) return;
    const ctx = externalCtx || new Ctor();
    const target = destination || ctx.destination;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(target);

    if (kind === 'pop') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.08);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (kind === 'whoosh') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.25);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
      osc.start(now);
      osc.stop(now + 0.28);
    } else if (kind === 'chime' || kind === 'sparkle') {
      const notes = kind === 'sparkle' ? [659, 880, 1175] : [523, 659];
      notes.forEach((f, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now + idx * 0.06);
        g.gain.setValueAtTime(0.001, now + idx * 0.06);
        g.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.06 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.35);
        o.connect(g);
        g.connect(target);
        o.start(now + idx * 0.06);
        o.stop(now + idx * 0.06 + 0.36);
      });
    } else if (kind === 'zap') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(740, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.16);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.19);
    } else if (kind === 'thunder') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.45);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.start(now);
      osc.stop(now + 0.5);
    }

    if (!externalCtx) {
      window.setTimeout(() => {
        if (ctx.state !== 'closed') void ctx.close().catch(() => undefined);
      }, 800);
    }
  } catch {
    // Ignore optional audio synthesis failures
  }
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = (text || '').split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (ctx.measureText(candidate).width <= maxW) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function hashColorFromName(name: string): string {
  const palette = ['#2563EB', '#D97706', '#059669', '#7C3AED', '#DC2626', '#0891B2'];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return palette[Math.abs(h) % palette.length];
}

function drawCharacterOnCanvas(
  ctx: CanvasRenderingContext2D,
  name: string,
  cx: number,
  baseY: number,
  scale: number,
  trait?: ComicCharacterTrait
) {
  const skin = trait?.skinTone || '#D9A077';
  const hair = trait?.hairColor || '#1E293B';
  const outfit = trait?.outfitColor || hashColorFromName(name);
  const accent = trait?.accentColor || '#FACC15';

  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Cape accessory
  if (trait?.accessory === 'cape') {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(-48, -110);
    ctx.lineTo(48, -110);
    ctx.lineTo(74, 0);
    ctx.lineTo(-74, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Torso
  ctx.fillStyle = outfit;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-42, -115, 84, 118, 24);
  ctx.fill();
  ctx.stroke();

  // Accent stripe
  ctx.fillStyle = accent;
  ctx.fillRect(-10, -108, 20, 74);

  // Head
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, -155, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair cap
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(0, -168, 43, Math.PI, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(-14, -154, 4.5, 0, Math.PI * 2);
  ctx.arc(14, -154, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.beginPath();
  ctx.arc(0, -142, 12, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Glasses / goggles
  if (trait?.accessory === 'glasses' || trait?.accessory === 'lab_goggles') {
    ctx.strokeStyle = trait.accessory === 'lab_goggles' ? accent : '#0F172A';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(-27, -164, 22, 18);
    ctx.strokeRect(5, -164, 22, 18);
    ctx.beginPath();
    ctx.moveTo(-5, -155);
    ctx.lineTo(5, -155);
    ctx.stroke();
  }

  // Nameplate
  ctx.fillStyle = 'rgba(15,23,42,0.85)';
  ctx.beginPath();
  ctx.roundRect(-56, -24, 112, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(name.slice(0, 14), 0, -7);

  ctx.restore();
}

export function drawComicPanelFrame(
  ctx: CanvasRenderingContext2D,
  panel: ComicPanel,
  w: number,
  h: number,
  progress: number,
  characters: ComicCharacterTrait[] = [],
  customImg?: HTMLImageElement | null
) {
  const pal = COMIC_THEME_PALETTES[panel.backgroundTheme] || COMIC_THEME_PALETTES.lab_day;
  ctx.save();

  // Background motion transform
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  if (panel.motion === 'ken_burns') {
    scale = 1 + progress * 0.08;
    offsetX = -progress * 18;
  } else if (panel.motion === 'pan_right') {
    scale = 1.08;
    offsetX = -24 + progress * 48;
  } else if (panel.motion === 'pulse') {
    scale = 1 + Math.sin(progress * Math.PI * 2) * 0.025;
  } else if (panel.motion === 'shake') {
    offsetX = Math.sin(progress * Math.PI * 16) * 5;
    offsetY = Math.cos(progress * Math.PI * 12) * 3;
  }

  ctx.translate(w / 2 + offsetX, h / 2 + offsetY);
  ctx.scale(scale, scale);
  ctx.translate(-w / 2, -h / 2);

  if (customImg) {
    ctx.drawImage(customImg, 0, 0, w, h);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, pal.skyTop);
    grad.addColorStop(1, pal.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(-30, -30, w + 60, h + 60);

    // Subtle comic halftone / grid texture
    ctx.fillStyle = 'rgba(15, 23, 42, 0.07)';
    if (panel.backgroundTheme === 'notebook_grid') {
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.14)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }
    } else if (panel.backgroundTheme === 'space_cosmos') {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 42; i++) {
        const sx = (i * 197) % w;
        const sy = (i * 113) % (h * 0.72);
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) + 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      for (let dx = 20; dx < w; dx += 44) {
        for (let dy = 20; dy < h * 0.65; dy += 44) {
          ctx.beginPath();
          ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Horizon ground
    ctx.fillStyle = pal.ground;
    ctx.fillRect(-30, h * 0.72, w + 60, h * 0.35);

    // Characters
    const names = panel.characterNames?.length ? panel.characterNames.slice(0, 3) : ['Guide'];
    names.forEach((name, idx) => {
      const slotX = names.length === 1 ? w * 0.5 : w * (0.28 + idx * (0.44 / (names.length - 1)));
      const trait = characters.find((c) => c.name.toLowerCase() === name.toLowerCase());
      drawCharacterOnCanvas(ctx, name, slotX, h * 0.86, Math.min(w, h) / 560, trait);
    });
  }

  ctx.restore();

  // Comic ink frame border
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Caption bar top-left
  if (panel.caption) {
    ctx.font = '600 22px system-ui, sans-serif';
    const capLines = wrapLines(ctx, panel.caption, w * 0.66).slice(0, 2);
    const boxH = capLines.length * 28 + 20;
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(38, 36, Math.min(w * 0.7, 780), boxH, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'left';
    capLines.forEach((ln, i) => ctx.fillText(ln, 54, 64 + i * 28));
  }

  // SFX lettering top-right
  if (panel.sfxText) {
    ctx.save();
    ctx.translate(w - 150, 88);
    ctx.rotate(-0.14);
    const popScale = 1 + Math.sin(Math.min(1, progress * 3) * Math.PI) * 0.14;
    ctx.scale(popScale, popScale);
    ctx.font = '900 40px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 7;
    ctx.strokeText(panel.sfxText.toUpperCase(), 0, 0);
    ctx.fillStyle = '#FACC15';
    ctx.fillText(panel.sfxText.toUpperCase(), 0, 0);
    ctx.restore();
  }

  // Speech bubbles revealed smoothly across panel playback
  panel.bubbles.forEach((bub, bIdx) => {
    const appearAt = bIdx * 0.22;
    if (progress < appearAt) return;
    const bx = Math.max(210, Math.min(w - 210, (bub.xPct / 100) * w));
    const by = Math.max(155, Math.min(h - 170, (bub.yPct / 100) * h + 30));
    ctx.font = '600 20px system-ui, sans-serif';
    const lines = wrapLines(ctx, `${bub.speaker}: ${bub.text}`, 330).slice(0, 4);
    const bw = 360;
    const bh = lines.length * 26 + 24;

    ctx.fillStyle = bub.kind === 'shout' ? '#FEF08A' : bub.kind === 'thought' ? '#E0F2FE' : '#FFFFFF';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = bub.kind === 'shout' ? 4 : 3;
    ctx.beginPath();
    ctx.roundRect(bx - bw / 2, by - bh / 2, bw, bh, bub.kind === 'thought' ? 28 : 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'left';
    lines.forEach((ln, li) => ctx.fillText(ln, bx - bw / 2 + 16, by - bh / 2 + 30 + li * 26));
  });

  // Bottom narration subtitle strip
  if (panel.narrationText) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(28, h - 78, w - 56, 48);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '500 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(panel.narrationText.slice(0, 96), w / 2, h - 46);
  }
}

export async function exportComicToWebM(
  book: ComicBookRecord,
  options: {
    language?: SupportedLanguage;
    voiceName?: StudioVoiceId;
    characters?: ComicCharacterTrait[];
    customImages?: Record<string, string>;
    onProgress?: (pct: number, label: string) => void;
  } = {}
): Promise<{ blob: Blob; filename: string; mimeType: string }> {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    throw new Error('Browser video recording (MediaRecorder) is unavailable here. Try Chrome, Edge, or Firefox.');
  }

  const allPanels: ComicPanel[] = book.pages.flatMap((p) => p.panels);
  if (!allPanels.length) throw new Error('This comic book has no panels to animate.');

  const width = 1280;
  const height = 720;
  const fps = 24;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof canvas.captureStream !== 'function') {
    throw new Error('Canvas stream capture is not supported in this browser.');
  }

  // Decode optional custom images
  const imgMap: Record<string, HTMLImageElement> = {};
  if (options.customImages) {
    for (const [k, url] of Object.entries(options.customImages)) {
      try {
        const im = new Image();
        await new Promise<void>((res, rej) => {
          im.onload = () => res();
          im.onerror = () => rej();
          im.src = url;
        });
        imgMap[k] = im;
      } catch {
        // skip unreadable image
      }
    }
  }

  let audioCtx: AudioContext | null = null;
  let audioDest: MediaStreamAudioDestinationNode | null = null;
  const decodedAudio: Array<AudioBuffer | null> = allPanels.map(() => null);

  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor) {
      audioCtx = new Ctor();
      if (audioCtx.state === 'suspended') await audioCtx.resume().catch(() => undefined);
      audioDest = audioCtx.createMediaStreamDestination();
      for (let i = 0; i < allPanels.length; i++) {
        const p = allPanels[i];
        const spoken = p.narrationText || p.bubbles.map((b) => `${b.speaker}: ${b.text}`).join('. ');
        options.onProgress?.(Math.round((i / allPanels.length) * 20), `Preparing audio for panel ${i + 1}/${allPanels.length}...`);
        if (spoken) {
          const entry = await fetchStudioTtsEntry(spoken, options.language || book.language, 8_000, options.voiceName || 'Kore');
          if (entry && audioCtx) {
            try {
              decodedAudio[i] = await audioCtx.decodeAudioData(entry.arrayBuffer.slice(0));
            } catch {
              decodedAudio[i] = null;
            }
          }
        }
      }
    }
  } catch {
    audioCtx = null;
    audioDest = null;
  }

  const videoStream = canvas.captureStream(fps);
  const combined = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...(audioDest ? audioDest.stream.getAudioTracks() : []),
  ]);
  const mime = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find((m) =>
    MediaRecorder.isTypeSupported(m)
  );
  const recorder = new MediaRecorder(combined, mime ? { mimeType: mime, videoBitsPerSecond: 2_600_000 } : undefined);
  const chunks: Blob[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };
  const stopPromise = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mime || 'video/webm' }));
    recorder.onerror = () => reject(new Error('Failed to encode comic animation video.'));
  });

  recorder.start(250);
  const panelDurations = allPanels.map((p, i) => {
    const ab = decodedAudio[i];
    if (ab && ab.duration > 1.2) return Math.min(18, Math.max(3.5, ab.duration + 0.5));
    return Math.min(10, Math.max(3.2, p.durationSec || 4.5));
  });
  const totalFrames = Math.max(1, panelDurations.reduce((a, s) => a + Math.round(s * fps), 0));
  let doneFrames = 0;

  for (let i = 0; i < allPanels.length; i++) {
    const panel = allPanels[i];
    const frames = Math.max(24, Math.round(panelDurations[i] * fps));
    if (audioCtx && audioDest) {
      playComicSfx(panel.sfxSound, audioCtx, audioDest);
      const ab = decodedAudio[i];
      if (ab) {
        try {
          const src = audioCtx.createBufferSource();
          src.buffer = ab;
          src.connect(audioDest);
          src.start(audioCtx.currentTime + 0.12);
        } catch {
          // ignore
        }
      }
    }
    const cImg = panel.customImageKey ? imgMap[panel.customImageKey] : undefined;
    for (let f = 0; f < frames; f++) {
      const progress = f / frames;
      drawComicPanelFrame(ctx, panel, width, height, progress, options.characters || [], cImg);
      doneFrames++;
      if (f % 8 === 0) {
        options.onProgress?.(
          20 + Math.round((doneFrames / totalFrames) * 80),
          `Rendering panel ${i + 1}/${allPanels.length}: ${panel.title}`
        );
      }
      await new Promise((r) => window.setTimeout(r, Math.round(1000 / fps)));
    }
  }

  recorder.stop();
  const blob = await stopPromise;
  if (audioCtx && audioCtx.state !== 'closed') {
    void audioCtx.close().catch(() => undefined);
  }
  const slug = book.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'comic-animation';
  return { blob, filename: `${slug}.webm`, mimeType: mime || 'video/webm' };
}
