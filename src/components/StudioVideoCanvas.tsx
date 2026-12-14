import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { FormattedStudyText } from './FormattedStudyText';
import { ViggiMascot } from './ViggiMascot';
import { detectSubjectDomain } from '../lib/videoCurriculum';
import { drawSubjectVisualStage, getSubjectStageTitle } from '../lib/videoVisualRenderer';
import type { VideoSubjectDomain } from '../types/studySphere';

interface StudioVideoCanvasProps {
  visualType: string;
  labels?: string[];
  equation?: string;
  activeCaption?: string;
  sceneHeading?: string;
  sceneIndex?: number;
  totalScenes?: number;
  playing: boolean;
  compact?: boolean;
  subjectDomain?: VideoSubjectDomain;
  subject?: string;
  chapter?: string;
  concept?: string;
  visualEnvironment?: string;
  keyFigure?: string;
  isAiReconstruction?: boolean;
  visualElements?: string[];
  actors?: string[];
  characterAction?: string;
  cameraShot?: 'wide' | 'medium' | 'closeup' | 'orbit';
  settingBackdrop?: string;
  showCaptions?: boolean;
  showLabels?: boolean;
  onReplayScene?: () => void;
}

export const StudioVideoCanvas: React.FC<StudioVideoCanvasProps> = ({
  visualType,
  labels = [],
  equation,
  activeCaption,
  sceneHeading,
  sceneIndex = 0,
  totalScenes = 5,
  playing,
  compact = false,
  subjectDomain,
  subject = '',
  chapter = '',
  concept = '',
  visualEnvironment,
  keyFigure,
  isAiReconstruction,
  visualElements = [],
  actors = [],
  characterAction,
  cameraShot = 'medium',
  settingBackdrop,
  showCaptions = true,
  showLabels = true,
  onReplayScene,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const resolvedDomain = detectSubjectDomain(subject, chapter, concept, subjectDomain);
  const stageTitle = getSubjectStageTitle(resolvedDomain);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await stageRef.current.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Ignore fullscreen denial in nested iframes
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 960;
    const height = compact ? 360 : 420;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const stars = Array.from({ length: 38 }, (_, idx) => ({
      x: (idx * 173) % width,
      y: (idx * 97) % height,
      r: 0.9 + (idx % 3) * 0.55,
      phase: idx * 0.5,
    }));

    let rafId = 0;
    let phase = 0;

    const render = () => {
      if (playing && !reducedMotion) {
        phase += 0.025;
      }

      // Rich deep studio gradient backdrop
      const bg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.35,
        30,
        width * 0.5,
        height * 0.5,
        width * 0.72
      );
      bg.addColorStop(0, resolvedDomain === 'history' ? '#1E1B2E' : '#0F1B3D');
      bg.addColorStop(0.55, '#070D21');
      bg.addColorStop(1, '#040713');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Animated subtle calibrated coordinate grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.065)';
      ctx.lineWidth = 1;
      const shift = (phase * 10) % 40;
      for (let x = -40 + shift; x < width + 40; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Ambient studio backdrop particles
      stars.forEach((st) => {
        const a = 0.2 + 0.3 * Math.sin(phase * 1.4 + st.phase);
        ctx.fillStyle = `rgba(186, 230, 253, ${a})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Subject-authentic visual stage (History, Math, Physics, Chemistry, Biology, Geography, Language)
      drawSubjectVisualStage(
        {
          domain: resolvedDomain,
          visualType,
          labels,
          phase,
          sx: 24,
          sy: 14,
          sw: width - 48,
          sh: height - (showCaptions ? 84 : 28),
          keyFigure,
          isAiReconstruction,
          visualElements,
          equation,
          actors,
          characterAction,
          cameraShot,
          settingBackdrop,
          showLabels,
        },
        ctx
      );

      if (playing && !reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();
    if (playing && !reducedMotion) {
      rafId = window.requestAnimationFrame(render);
    }
    return () => window.cancelAnimationFrame(rafId);
  }, [
    resolvedDomain,
    visualType,
    labels,
    playing,
    compact,
    keyFigure,
    isAiReconstruction,
    visualElements,
    equation,
    actors,
    characterAction,
    cameraShot,
    settingBackdrop,
    showCaptions,
    showLabels,
  ]);

  const progressPct = Math.round(((sceneIndex + 1) / Math.max(1, totalScenes)) * 100);

  return (
    <div
      ref={stageRef}
      className={`relative rounded-2xl overflow-hidden border border-indigo-500/35 bg-[#040713] shadow-[0_18px_42px_-20px_rgba(99,102,241,0.55)] ${
        isFullscreen ? 'flex flex-col justify-between p-6' : ''
      }`}
    >
      {/* Top Studio HUD Bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-slate-950/85 border-b border-slate-800/80 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-semibold text-sky-300 whitespace-nowrap">{stageTitle}</span>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-200 font-medium truncate">
            {sceneHeading || `Scene ${sceneIndex + 1}`}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {(characterAction || visualEnvironment) && (
            <span className="hidden lg:inline text-[11px] text-slate-400 truncate max-w-[240px]">
              {characterAction || visualEnvironment}
            </span>
          )}
          <span className="hidden sm:inline rounded-md border border-slate-800 bg-slate-900 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-sky-300">
            {cameraShot}
          </span>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            {sceneIndex + 1}/{totalScenes}
          </span>
          {onReplayScene && (
            <button
              type="button"
              onClick={onReplayScene}
              aria-label="Replay current scene"
              title="Replay current scene"
              className="p-1.5 rounded-lg border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            aria-label={isFullscreen ? 'Exit fullscreen video' : 'Fullscreen video'}
            className="p-1.5 rounded-lg border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer transition-colors"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Live 60fps HTML5 Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          className={`w-full block ${compact ? 'h-48 sm:h-56' : 'h-60 sm:h-76'} object-cover`}
        />

        {/* Mini Animated Viggi the Alien Presenter Corner */}
        <div className="hidden sm:flex items-center gap-2 absolute top-3 right-3 rounded-xl bg-slate-950/88 border border-emerald-400/40 px-2.5 py-1.5 backdrop-blur-md">
          <ViggiMascot mood={playing ? 'guiding' : 'idle'} size={32} />
          <div className="text-[11px] leading-tight">
            <div className="font-semibold text-emerald-300">Viggi Alien</div>
            <div className="text-slate-300">{playing ? 'Presenting' : 'Ready'}</div>
          </div>
        </div>

        {/* Measured Contrast Bottom Caption Scrim (Toggleable) */}
        {showCaptions && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#040713] via-[#040713]/82 to-transparent pt-8 pb-3 px-4 space-y-2">
            {activeCaption && (
              <div className="max-w-3xl mx-auto rounded-xl bg-slate-950/90 border border-indigo-500/40 px-3.5 py-2 text-center text-xs sm:text-sm text-white font-medium leading-snug shadow-lg">
                <FormattedStudyText inline content={activeCaption} />
              </div>
            )}

            {(equation || labels.length > 0) && (
              <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-200">
                {equation && (
                  <div className="font-mono text-xs text-sky-300 bg-slate-950/90 border border-sky-500/35 rounded-lg px-2.5 py-1">
                    <FormattedStudyText inline content={equation} />
                  </div>
                )}
                {labels.slice(0, 3).map((l, i) => (
                  <span
                    key={i}
                    className="bg-slate-900/90 border border-slate-700/80 rounded-lg px-2.5 py-1"
                  >
                    {i + 1}. {l}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Smooth Scene Progress Bar */}
      <div className="h-1 bg-slate-900 w-full">
        <div className="h-full ss-beam transition-all duration-300" style={{ width: `${progressPct}%` }} />
      </div>
    </div>
  );
};
