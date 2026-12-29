import React, { useEffect, useRef, useState } from 'react';
import {
  buildPatternOverlayStyle,
  CUSTOM_BG_EVENT,
  loadCustomWallpaperDataUrl,
  resolveGradientPreviewStyle,
} from '../lib/customBackground';
import type { ThemePreferences, ThemePreset } from '../types/studySphere';

interface AnimatedBackdropProps {
  preset?: ThemePreset;
  isDark?: boolean;
  uid?: string;
  themePreferences?: Partial<ThemePreferences>;
  variant?: 'default' | 'auth' | 'splash';
}

interface StarParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  depth: number; // 0.35 far .. 1.0 near
  alpha: number;
  phase: number;
  hueIndex: number;
  sparkle: boolean;
}

interface CometStreak {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  length: number;
}

const PRESET_PALETTES: Record<ThemePreset, { dark: [string, string, string]; light: [string, string, string] }> = {
  cosmic: {
    dark: ['129, 140, 248', '56, 189, 248', '192, 132, 252'],
    light: ['79, 70, 229', '2, 132, 199', '124, 58, 237'],
  },
  aurora: {
    dark: ['52, 211, 153', '56, 189, 248', '110, 231, 183'],
    light: ['5, 150, 105', '2, 132, 199', '16, 185, 129'],
  },
  solar: {
    dark: ['251, 191, 36', '251, 113, 133', '245, 158, 11'],
    light: ['217, 119, 6', '225, 29, 72', '245, 158, 11'],
  },
  nebula: {
    dark: ['192, 132, 252', '244, 114, 182', '56, 189, 248'],
    light: ['124, 58, 237', '219, 39, 119', '14, 165, 233'],
  },
  stadium: {
    dark: ['52, 211, 153', '251, 191, 36', '56, 189, 248'],
    light: ['16, 185, 129', '217, 119, 6', '14, 165, 233'],
  },
  forest: {
    dark: ['74, 222, 128', '45, 212, 191', '16, 185, 129'],
    light: ['22, 163, 74', '13, 148, 136', '5, 150, 105'],
  },
  ocean: {
    dark: ['56, 189, 248', '34, 211, 238', '129, 140, 248'],
    light: ['2, 132, 199', '8, 145, 178', '79, 70, 229'],
  },
  sunset: {
    dark: ['251, 146, 60', '244, 63, 94', '192, 132, 252'],
    light: ['234, 88, 12', '225, 29, 72', '124, 58, 237'],
  },
  minimal: {
    dark: ['100, 116, 139', '148, 163, 184', '99, 102, 241'],
    light: ['100, 116, 139', '71, 85, 105', '79, 70, 229'],
  },
};

export const AnimatedBackdrop: React.FC<AnimatedBackdropProps> = ({
  preset = 'cosmic',
  isDark: isDarkProp,
  uid,
  themePreferences,
  variant = 'default',
}) => {
  const [docIsDark, setDocIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return true;
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    if (isDarkProp !== undefined || typeof document === 'undefined') return;
    const sync = () => setDocIsDark(document.documentElement.classList.contains('dark'));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, [isDarkProp]);

  const isDark = isDarkProp ?? docIsDark;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [uploadedWallpaper, setUploadedWallpaper] = useState<string>(() => loadCustomWallpaperDataUrl(uid));

  useEffect(() => {
    setUploadedWallpaper(loadCustomWallpaperDataUrl(uid));
    const onBgChanged = () => {
      setUploadedWallpaper(loadCustomWallpaperDataUrl(uid));
    };
    window.addEventListener(CUSTOM_BG_EVENT, onBgChanged);
    window.addEventListener('storage', onBgChanged);
    return () => {
      window.removeEventListener(CUSTOM_BG_EVENT, onBgChanged);
      window.removeEventListener('storage', onBgChanged);
    };
  }, [uid]);

  const bgMode = themePreferences?.customBgMode || 'scene';
  const showParticles =
    themePreferences?.customBgParticles !== undefined
      ? themePreferences.customBgParticles
      : preset !== 'minimal';

  useEffect(() => {
    if (!showParticles || (bgMode === 'scene' && preset === 'minimal')) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const starCount = width < 640 ? 52 : 92;
    const stars: StarParticle[] = Array.from({ length: starCount }, (_, idx) => {
      const depth = idx < starCount * 0.45 ? 0.4 : idx < starCount * 0.8 ? 0.72 : 1.05;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (0.28 + Math.random() * 0.35) * depth * (idx % 3 === 0 ? -0.55 : 1),
        vy: (-0.18 - Math.random() * 0.28) * depth,
        r: (0.9 + Math.random() * 1.9) * (0.65 + depth * 0.45),
        depth,
        alpha: 0.45 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        hueIndex: idx % 3,
        sparkle: idx % 7 === 0,
      };
    });

    const palette = PRESET_PALETTES[preset]?.[isDark ? 'dark' : 'light'] || PRESET_PALETTES.cosmic.dark;
    let rafId = 0;
    let lastTime = 0;
    let nebulaTick = 0;
    const comets: CometStreak[] = [];
    let nextCometAt = performance.now() + 900;

    const drawFrame = (now: number) => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(drawFrame);
        return;
      }
      if (now - lastTime < 30) {
        rafId = window.requestAnimationFrame(drawFrame);
        return;
      }
      lastTime = now;
      if (!reducedMotion) nebulaTick += 0.014;

      ctx.clearRect(0, 0, width, height);

      // Moving cosmic nebula wave band across mid-space
      const waveY = height * 0.44 + Math.sin(nebulaTick) * 34;
      const nebulaGrad = ctx.createLinearGradient(0, waveY - 200, width, waveY + 200);
      nebulaGrad.addColorStop(0, `rgba(${palette[0]}, ${isDark ? 0.095 : 0.05})`);
      nebulaGrad.addColorStop(0.5, `rgba(${palette[2]}, ${isDark ? 0.16 : 0.07})`);
      nebulaGrad.addColorStop(1, `rgba(${palette[1]}, ${isDark ? 0.085 : 0.045})`);
      ctx.fillStyle = nebulaGrad;
      ctx.beginPath();
      ctx.moveTo(0, waveY - 130);
      ctx.bezierCurveTo(
        width * 0.3,
        waveY - 220 + Math.cos(nebulaTick * 0.8) * 48,
        width * 0.7,
        waveY + 42 + Math.sin(nebulaTick * 0.9) * 48,
        width,
        waveY - 75
      );
      ctx.lineTo(width, waveY + 185);
      ctx.bezierCurveTo(
        width * 0.65,
        waveY + 240 + Math.cos(nebulaTick * 0.7) * 40,
        width * 0.3,
        waveY + 42 - Math.sin(nebulaTick) * 40,
        0,
        waveY + 170
      );
      ctx.closePath();
      ctx.fill();

      // Secondary counter-drifting cosmic light ribbon
      const waveY2 = height * 0.68 + Math.cos(nebulaTick * 0.72) * 26;
      const nebulaGrad2 = ctx.createLinearGradient(width, waveY2 - 140, 0, waveY2 + 140);
      nebulaGrad2.addColorStop(0, `rgba(${palette[1]}, ${isDark ? 0.065 : 0.035})`);
      nebulaGrad2.addColorStop(0.55, `rgba(${palette[0]}, ${isDark ? 0.11 : 0.05})`);
      nebulaGrad2.addColorStop(1, `rgba(${palette[2]}, 0)`);
      ctx.fillStyle = nebulaGrad2;
      ctx.beginPath();
      ctx.moveTo(0, waveY2 - 80);
      ctx.bezierCurveTo(
        width * 0.35,
        waveY2 + 70 + Math.sin(nebulaTick * 0.65) * 34,
        width * 0.72,
        waveY2 - 140 + Math.cos(nebulaTick * 0.85) * 34,
        width,
        waveY2 - 40
      );
      ctx.lineTo(width, waveY2 + 150);
      ctx.bezierCurveTo(
        width * 0.6,
        waveY2 + 110,
        width * 0.25,
        waveY2 + 190,
        0,
        waveY2 + 110
      );
      ctx.closePath();
      ctx.fill();

      // Update & draw parallax stars + luminous glow halos
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!reducedMotion) {
          s.x += s.vx;
          s.y += s.vy;
          s.phase += 0.036;
          if (s.x < -24) s.x = width + 24;
          if (s.x > width + 24) s.x = -24;
          if (s.y < -24) s.y = height + 24;
          if (s.y > height + 24) s.y = -24;
        }

        const rgb = palette[s.hueIndex];
        const twinkle = 0.6 + 0.4 * Math.sin(s.phase);
        const alphaBase = (isDark ? 0.88 : 0.56) * twinkle * s.alpha;

        // Soft star halo
        ctx.fillStyle = `rgba(${rgb}, ${alphaBase * 0.34})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 3.1, 0, Math.PI * 2);
        ctx.fill();

        // Bright star core
        ctx.fillStyle = isDark
          ? `rgba(248, 250, 252, ${Math.min(0.95, alphaBase)})`
          : `rgba(${rgb}, ${Math.min(0.85, alphaBase)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        // 4-point star flare for hero stars
        if (s.sparkle && twinkle > 0.72) {
          const arm = s.r * 4.4;
          ctx.strokeStyle = `rgba(${rgb}, ${alphaBase * 0.72})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y);
          ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm);
          ctx.lineTo(s.x, s.y + arm);
          ctx.stroke();
        }
      }

      // Connect nearby stars into subtle cosmic constellations
      const maxDist = width < 640 ? 96 : 125;
      ctx.lineWidth = 0.85;
      for (let i = 0; i < stars.length; i += 2) {
        const a = stars[i];
        for (let j = i + 2; j < stars.length; j += 2) {
          const b = stars[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDist * maxDist) {
            const ratio = 1 - Math.sqrt(distSq) / maxDist;
            ctx.strokeStyle = `rgba(${palette[0]}, ${ratio * (isDark ? 0.24 : 0.14)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Shooting stars / comets flying across sky
      if (!reducedMotion && now > nextCometAt && comets.length < 2) {
        comets.push({
          x: Math.random() * width * 0.7,
          y: Math.random() * height * 0.38,
          vx: 8 + Math.random() * 4.5,
          vy: 3.1 + Math.random() * 2.1,
          life: 1,
          length: 14 + Math.random() * 8,
        });
        nextCometAt = now + 2200 + Math.random() * 2400;
      }

      for (let c = comets.length - 1; c >= 0; c--) {
        const st = comets[c];
        const tailX = st.x - st.vx * st.length;
        const tailY = st.y - st.vy * st.length;
        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * st.life})`);
        grad.addColorStop(0.25, `rgba(${palette[1]}, ${0.8 * st.life})`);
        grad.addColorStop(1, `rgba(${palette[0]}, 0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * st.life})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.022;
        if (st.life <= 0 || st.x > width + 140 || st.y > height + 140) {
          comets.splice(c, 1);
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [preset, isDark, showParticles, bgMode]);

  const activeImageSrc =
    bgMode === 'image' ? (themePreferences?.customBgImageUrl || uploadedWallpaper || '') : '';
  const overlayOpacity =
    typeof themePreferences?.customBgOpacity === 'number' ? themePreferences.customBgOpacity : 58;
  const bgBlur = typeof themePreferences?.customBgBlur === 'number' ? themePreferences.customBgBlur : 0;
  const patternStyle = buildPatternOverlayStyle(themePreferences?.customBgPattern, isDark);

  const isMinimalBlank =
    bgMode === 'scene' && preset === 'minimal' && !showParticles && (!themePreferences?.customBgPattern || themePreferences.customBgPattern === 'none');

  if (isMinimalBlank) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      {/* Custom Gradient Backdrop */}
      {bgMode === 'gradient' && (
        <div className="absolute inset-0" style={resolveGradientPreviewStyle(themePreferences)} />
      )}

      {/* Custom Photo / Wallpaper Backdrop */}
      {bgMode === 'image' && activeImageSrc && (
        <img
          src={activeImageSrc}
          alt=""
          className="absolute inset-0 w-full h-full object-cover transition-all duration-300"
          style={{
            filter: bgBlur > 0 ? `blur(${bgBlur}px)` : undefined,
            transform: bgBlur > 0 ? 'scale(1.06)' : undefined,
          }}
        />
      )}

      {/* Readability Veil for Custom Gradient / Photo */}
      {(bgMode === 'gradient' || (bgMode === 'image' && Boolean(activeImageSrc))) && (
        <div
          className="absolute inset-0 transition-colors duration-300"
          style={{
            backgroundColor: isDark
              ? `rgba(5, 8, 20, ${Math.min(0.88, Math.max(0.1, overlayOpacity / 100))})`
              : `rgba(248, 250, 252, ${Math.min(0.88, Math.max(0.15, overlayOpacity / 100))})`,
          }}
        />
      )}

      {/* Pattern Overlay (Grid / Dots / Stars) */}
      {themePreferences?.customBgPattern && themePreferences.customBgPattern !== 'none' && (
        <div className="absolute inset-0" style={patternStyle} />
      )}

      {/* Moving Cosmic Nebula Orbs & Observatory Rings */}
      {showParticles && (
        <>
          <div
            className={`ss-aurora-orb ss-aurora-orb-1 ${
              variant === 'auth' || variant === 'splash' ? 'opacity-100' : isDark ? 'opacity-90' : 'opacity-65'
            }`}
          />
          <div
            className={`ss-aurora-orb ss-aurora-orb-2 ${
              variant === 'auth' || variant === 'splash' ? 'opacity-95' : isDark ? 'opacity-85' : 'opacity-60'
            }`}
          />
          <div
            className={`ss-aurora-orb ss-aurora-orb-3 ${
              variant === 'auth' || variant === 'splash' ? 'opacity-95' : isDark ? 'opacity-85' : 'opacity-58'
            }`}
          />

          {/* Top-Right Rotating Ringed Cosmic Planet & Orbit */}
          <svg
            viewBox="0 0 800 800"
            className="absolute -top-32 -right-32 sm:-top-36 sm:-right-36 w-[380px] h-[380px] sm:w-[620px] sm:h-[620px] opacity-40 dark:opacity-45 ss-orbit-spin"
            fill="none"
          >
            <defs>
              <radialGradient id="ssPlanetGrad" cx="35%" cy="35%" r="68%">
                <stop offset="0%" stopColor="var(--ss-accent-2)" stopOpacity="0.85" />
                <stop offset="65%" stopColor="var(--ss-accent)" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.2" />
              </radialGradient>
            </defs>
            <circle cx="400" cy="400" r="300" stroke="var(--ss-accent)" strokeWidth="1.2" strokeDasharray="6 10" />
            <circle cx="400" cy="400" r="228" stroke="var(--ss-accent-2)" strokeWidth="0.9" strokeDasharray="2 8" strokeOpacity="0.6" />
            <ellipse
              cx="400"
              cy="400"
              rx="340"
              ry="136"
              transform="rotate(-24 400 400)"
              stroke="var(--ss-accent-2)"
              strokeWidth="1.5"
              strokeDasharray="6 9"
            />
            <circle cx="400" cy="400" r="68" fill="url(#ssPlanetGrad)" />
            <ellipse
              cx="400"
              cy="400"
              rx="128"
              ry="34"
              transform="rotate(-22 400 400)"
              stroke="var(--ss-accent-2)"
              strokeWidth="3.5"
              strokeOpacity="0.72"
            />
            <circle cx="655" cy="240" r="9" fill="var(--ss-accent-2)" className="ss-pulse-slow" />
            <circle cx="135" cy="520" r="6" fill="var(--ss-accent)" className="ss-pulse-slow" />
          </svg>

          {/* Bottom-Left Deep Space Orbital Ring */}
          <svg
            viewBox="0 0 500 500"
            className="absolute -bottom-36 -left-36 w-[320px] h-[320px] sm:w-[460px] sm:h-[460px] opacity-30 dark:opacity-35 ss-orbit-spin-reverse"
            fill="none"
          >
            <circle cx="250" cy="250" r="215" stroke="var(--ss-accent)" strokeWidth="0.8" strokeDasharray="2 10" strokeOpacity="0.5" />
            <circle cx="250" cy="250" r="185" stroke="var(--ss-accent-2)" strokeWidth="1.2" strokeDasharray="5 9" />
            <circle cx="250" cy="250" r="120" stroke="var(--ss-accent)" strokeWidth="1" strokeDasharray="3 8" />
            <circle cx="435" cy="250" r="7" fill="var(--ss-accent)" className="ss-pulse-slow" />
            <circle cx="130" cy="250" r="4.5" fill="var(--ss-accent-2)" className="ss-pulse-slow" />
          </svg>

          {/* Subtle Center-Horizon Observatory Compass Ring */}
          <svg
            viewBox="0 0 600 600"
            className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] opacity-[0.09] dark:opacity-[0.14] ss-orbit-spin"
            fill="none"
          >
            <circle cx="300" cy="300" r="275" stroke="var(--ss-accent-2)" strokeWidth="0.9" strokeDasharray="3 14" />
            <circle cx="300" cy="300" r="195" stroke="var(--ss-accent)" strokeWidth="0.7" strokeDasharray="8 16" />
            <line x1="25" y1="300" x2="55" y2="300" stroke="var(--ss-accent-2)" strokeWidth="1.4" />
            <line x1="545" y1="300" x2="575" y2="300" stroke="var(--ss-accent-2)" strokeWidth="1.4" />
            <line x1="300" y1="25" x2="300" y2="55" stroke="var(--ss-accent)" strokeWidth="1.4" />
            <line x1="300" y1="545" x2="300" y2="575" stroke="var(--ss-accent)" strokeWidth="1.4" />
          </svg>

          {/* Live 3-Layer Parallax Starfield, Nebula & Shooting Comets */}
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
        </>
      )}
    </div>
  );
};
