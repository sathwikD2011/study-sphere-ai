import { fetchStudioTtsEntry, type StudioVoiceId } from './studioAudio';
import { detectSubjectDomain } from './videoCurriculum';
import { drawSubjectVisualStage } from './videoVisualRenderer';
import type { SupportedLanguage, VideoLesson, VideoSubjectDomain } from '../types/studySphere';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.replace(/\$/g, '').split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawHdDiagram(
  ctx: CanvasRenderingContext2D,
  domain: VideoSubjectDomain,
  visualType: string,
  labels: string[],
  progress: number,
  meta: {
    keyFigure?: string;
    isAiReconstruction?: boolean;
    equation?: string;
    actors?: string[];
    characterAction?: string;
    cameraShot?: 'wide' | 'medium' | 'closeup' | 'orbit';
    settingBackdrop?: string;
  }
) {
  const sx = 54;
  const sy = 158;
  const sw = 544;
  const sh = 382;
  const cx = sx + sw / 2;
  const cy = sy + sh / 2 - 14;
  const phase = progress * Math.PI * 2;

  ctx.save();
  const stageBg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 320);
  stageBg.addColorStop(0, domain === 'history' ? '#241B35' : '#12214A');
  stageBg.addColorStop(1, '#080F24');
  ctx.fillStyle = stageBg;
  ctx.strokeStyle = 'rgba(99, 102, 241, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, 20);
  ctx.fill();
  ctx.stroke();

  drawSubjectVisualStage(
    {
      domain,
      visualType,
      labels,
      phase,
      sx,
      sy,
      sw,
      sh: sh - 52,
      keyFigure: meta.keyFigure,
      isAiReconstruction: meta.isAiReconstruction,
      equation: meta.equation,
      actors: meta.actors,
      characterAction: meta.characterAction,
      cameraShot: meta.cameraShot,
      settingBackdrop: meta.settingBackdrop,
      showLabels: true,
    },
    ctx
  );

  // Diagram labels along bottom edge of stage
  ctx.textAlign = 'center';
  ctx.font = '600 14px system-ui, sans-serif';
  const cleanLabels = labels.slice(0, 3);
  cleanLabels.forEach((lbl, idx) => {
    const lx = sx + 96 + idx * 176;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.94)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(lx - 78, sy + sh - 46, 156, 32, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E2E8F0';
    ctx.fillText(lbl.slice(0, 18), lx, sy + sh - 25);
  });

  ctx.restore();
}

function playSoftSceneChime(ctx: AudioContext, destination: AudioNode): void {
  try {
    const now = ctx.currentTime;
    const notes = [523.25, 659.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.06, now + idx * 0.08 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.28);
      osc.connect(gain);
      gain.connect(destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.3);
    });
  } catch {
    // Ignore optional chime synthesis issues
  }
}

export async function exportVideoLessonToWebM(
  lesson: VideoLesson,
  options: {
    playbackSpeed?: number;
    language?: SupportedLanguage;
    voiceName?: StudioVoiceId;
    subject?: string;
    chapter?: string;
    concept?: string;
    onProgress?: (percent: number, label: string) => void;
  } = {}
): Promise<{ blob: Blob; filename: string; mimeType: string }> {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    throw new Error('Video recording is not supported in this browser. Try Chrome, Edge, or Firefox.');
  }

  const scenes = lesson.scenes || [];
  const speed = Math.min(1.5, Math.max(0.65, options.playbackSpeed ?? 0.85));
  const language = options.language || 'English';
  const voiceName = options.voiceName || 'Kore';
  const resolvedDomain = detectSubjectDomain(
    options.subject || '',
    options.chapter || lesson.title,
    options.concept || '',
    lesson.subjectDomain
  );

  // Step 1: Pre-fetch & decode Gemini AI Studio Audio for every scene so the exported video has crisp spoken voice
  let audioCtx: AudioContext | null = null;
  let audioDest: MediaStreamAudioDestinationNode | null = null;
  const decodedSceneAudio: Array<AudioBuffer | null> = Array.from({ length: scenes.length }, () => null);

  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor) {
      audioCtx = new Ctor();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume().catch(() => undefined);
      }
      audioDest = audioCtx.createMediaStreamDestination();

      for (let i = 0; i < scenes.length; i++) {
        options.onProgress?.(
          Math.round(((i + 0.4) / Math.max(1, scenes.length)) * 18),
          `Preparing crisp ${language} AI voice (${voiceName}) for scene ${i + 1}/${scenes.length}...`
        );
        const entry = await fetchStudioTtsEntry(scenes[i].narrationScript, language, 9_500, voiceName);
        if (entry && audioCtx) {
          try {
            const copy = entry.arrayBuffer.slice(0);
            decodedSceneAudio[i] = await audioCtx.decodeAudioData(copy);
          } catch {
            decodedSceneAudio[i] = null;
          }
        }
      }
    }
  } catch {
    audioCtx = null;
    audioDest = null;
  }

  // Step 2: Set up 720p HD Video + Studio Audio Muxing Stream
  const width = 1280;
  const height = 720;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof canvas.captureStream !== 'function') {
    if (audioCtx && audioCtx.state !== 'closed') {
      void audioCtx.close().catch(() => undefined);
    }
    throw new Error('Canvas video capture is unavailable in this browser.');
  }

  const fps = 30;
  const videoStream = canvas.captureStream(fps);
  const combinedTracks = [
    ...videoStream.getVideoTracks(),
    ...(audioDest ? audioDest.stream.getAudioTracks() : []),
  ];
  const combinedStream = new MediaStream(combinedTracks);

  const mimeCandidates = audioDest
    ? ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
    : ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const supportedMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

  const recorderOptions: MediaRecorderOptions = {
    videoBitsPerSecond: 3_200_000,
    ...(audioDest ? { audioBitsPerSecond: 128_000 } : {}),
    ...(supportedMime ? { mimeType: supportedMime } : {}),
  };

  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(combinedStream, recorderOptions);
  } catch {
    recorder = new MediaRecorder(videoStream, { videoBitsPerSecond: 3_200_000 });
  }

  const chunks: Blob[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopPromise = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: supportedMime || 'video/webm' }));
    };
    recorder.onerror = () => reject(new Error('Failed while encoding HD video frames.'));
  });

  // Match each scene duration to its real spoken narration duration
  const sceneDurationsSec = scenes.map((_, idx) => {
    const audioBuf = decodedSceneAudio[idx];
    if (audioBuf && audioBuf.duration > 1.2) {
      return Math.min(28, Math.max(4.5, audioBuf.duration / speed + 0.55));
    }
    return Math.round((4.5 / speed) * 10) / 10;
  });

  const sceneFrameCounts = sceneDurationsSec.map((sec) => Math.max(30, Math.round(sec * fps)));
  const totalFrames = Math.max(1, sceneFrameCounts.reduce((a, b) => a + b, 0));

  // Keep a silent anchor oscillator active in AudioContext so Opus audio timestamps remain gapless
  let keepAliveOsc: OscillatorNode | null = null;
  let masterFilter: BiquadFilterNode | null = null;
  if (audioCtx && audioDest) {
    try {
      masterFilter = audioCtx.createBiquadFilter();
      masterFilter.type = 'highpass';
      masterFilter.frequency.value = 75;
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 3;
      masterFilter.connect(comp);
      comp.connect(audioDest);

      keepAliveOsc = audioCtx.createOscillator();
      const silentGain = audioCtx.createGain();
      silentGain.gain.value = 0.00001;
      keepAliveOsc.connect(silentGain);
      silentGain.connect(audioDest);
      keepAliveOsc.start();
    } catch {
      masterFilter = null;
    }
  }

  recorder.start(250);

  let renderedFrames = 0;
  for (let sIdx = 0; sIdx < scenes.length; sIdx++) {
    const scene = scenes[sIdx];
    const framesPerScene = sceneFrameCounts[sIdx];
    const steps = (scene.teachingSteps?.length ? scene.teachingSteps : [scene.onScreenBullet])
      .map((st) => st.replace(/^\d+[\).\s-]+/, '').trim())
      .filter(Boolean)
      .slice(0, 4);

    // Trigger real narration audio (or studio transition chime) right at start of scene
    if (audioCtx && audioDest) {
      const targetNode: AudioNode = masterFilter || audioDest;
      playSoftSceneChime(audioCtx, targetNode);
      const audioBuf = decodedSceneAudio[sIdx];
      if (audioBuf) {
        try {
          const src = audioCtx.createBufferSource();
          src.buffer = audioBuf;
          src.playbackRate.value = speed;
          src.connect(targetNode);
          src.start(audioCtx.currentTime + 0.15);
        } catch {
          // Ignore single-scene audio schedule failure
        }
      }
    }

    for (let f = 0; f < framesPerScene; f++) {
      const progress = f / framesPerScene;
      const activeStep = Math.min(steps.length - 1, Math.floor(progress * steps.length));

      // HD studio radial background
      const bg = ctx.createRadialGradient(width * 0.35, 140, 40, width * 0.5, height * 0.5, width * 0.85);
      bg.addColorStop(0, '#0D1838');
      bg.addColorStop(1, '#040713');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Subtle precision grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < width; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy < height; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Header metadata + Title
      ctx.fillStyle = '#818CF8';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`STUDY SPHERE HD LESSON · WITH VIGGI · SCENE ${sIdx + 1} OF ${scenes.length}`, 54, 52);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px system-ui, sans-serif';
      ctx.fillText(`${scene.sceneNumber}. ${scene.heading}`.slice(0, 58), 54, 96);

      ctx.fillStyle = '#38BDF8';
      ctx.font = '500 19px system-ui, sans-serif';
      ctx.fillText(scene.onScreenBullet.replace(/\$/g, '').slice(0, 92), 54, 130);

      // Left HD Animated Diagram + Character Stage
      drawHdDiagram(ctx, resolvedDomain, scene.visualType, scene.diagramLabels || [], progress, {
        keyFigure: lesson.keyFigure,
        isAiReconstruction: lesson.isAiReconstruction,
        equation: scene.keyEquationOrRule,
        actors: scene.actors,
        characterAction: scene.characterAction,
        cameraShot: scene.cameraShot,
        settingBackdrop: scene.settingBackdrop,
      });

      // Right Step-by-Step Teaching Cards
      let ty = 158;
      steps.forEach((step, idx) => {
        const isCurrent = idx === activeStep;
        ctx.font = isCurrent ? '600 19px system-ui, sans-serif' : '400 18px system-ui, sans-serif';
        const wrapped = wrapCanvasText(ctx, `${idx + 1}. ${step}`, 560).slice(0, 3);
        const boxH = Math.max(66, wrapped.length * 26 + 24);

        ctx.fillStyle = isCurrent ? 'rgba(99, 102, 241, 0.26)' : 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = isCurrent ? '#818CF8' : 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = isCurrent ? 2.5 : 1.2;
        ctx.beginPath();
        ctx.roundRect(628, ty, 598, boxH, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isCurrent ? '#FFFFFF' : '#CBD5E1';
        ctx.textAlign = 'left';
        wrapped.forEach((ln, li) => {
          ctx.fillText(ln, 648, ty + 32 + li * 26);
        });
        ty += boxH + 14;
      });

      // Analogy / Key Rule Banner
      ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(54, 574, 1172, 68, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#6EE7B7';
      ctx.font = 'bold 18px system-ui, sans-serif';
      const footerLabel = scene.keyEquationOrRule
        ? `Key Rule: ${scene.keyEquationOrRule.replace(/\$/g, '')}`
        : `Everyday Analogy: ${scene.analogyNote || lesson.realLifeExample}`;
      ctx.fillText(footerLabel.slice(0, 104), 76, 615);

      // Progress Bar
      const overallPct = Math.min(1, (renderedFrames + 1) / totalFrames);
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.roundRect(54, 668, 1172, 10, 5);
      ctx.fill();
      const barGrad = ctx.createLinearGradient(54, 0, 1226, 0);
      barGrad.addColorStop(0, '#6366F1');
      barGrad.addColorStop(1, '#38BDF8');
      ctx.fillStyle = barGrad;
      ctx.beginPath();
      ctx.roundRect(54, 668, Math.max(12, Math.round(1172 * overallPct)), 10, 5);
      ctx.fill();

      renderedFrames += 1;
      if (f % 8 === 0) {
        options.onProgress?.(
          18 + Math.round(overallPct * 82),
          `Encoding HD Video + Audio · Scene ${sIdx + 1}/${scenes.length}: ${scene.heading}`
        );
      }

      await new Promise((r) => window.setTimeout(r, Math.round(1000 / fps)));
    }
  }

  recorder.stop();
  const blob = await stopPromise;
  if (keepAliveOsc) {
    try {
      keepAliveOsc.stop();
    } catch {
      // Ignore stop errors
    }
  }
  if (audioCtx && audioCtx.state !== 'closed') {
    void audioCtx.close().catch(() => undefined);
  }
  const slug = lesson.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return {
    blob,
    filename: `${slug || 'study-sphere-hd-lesson'}.webm`,
    mimeType: supportedMime || 'video/webm',
  };
}
