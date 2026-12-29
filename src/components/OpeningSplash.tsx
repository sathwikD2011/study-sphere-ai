import React from 'react';
import { AnimatedBackdrop } from './AnimatedBackdrop';
import { STUDY_SPHERE_MOTTO, StudySphereLogoMark } from './StudySphereLogo';

interface OpeningSplashProps {
  isLoading: boolean;
  isExiting: boolean;
  onContinue: () => void;
}

export const OpeningSplash: React.FC<OpeningSplashProps> = ({
  isLoading,
  isExiting,
  onContinue,
}) => {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Tap anywhere to open Study Sphere"
      onClick={onContinue}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onContinue();
        }
      }}
      className={`fixed inset-0 z-50 ss-canvas ss-surface-loading text-slate-900 dark:text-white flex flex-col items-center justify-center px-6 transition-opacity duration-300 cursor-pointer touch-manipulation select-none overflow-hidden ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <AnimatedBackdrop preset="cosmic" variant="splash" />
      <div className="relative z-10 ss-splash-rise flex flex-col items-center text-center max-w-xl w-full">
        {/* Futuristic Open Book + Smart Devices Emblem */}
        <div className="relative mb-6 flex items-center justify-center">
          <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-sky-500/20 via-indigo-500/20 to-amber-400/20 blur-xl pointer-events-none" />
          <StudySphereLogoMark
            size={92}
            className="relative drop-shadow-[0_14px_32px_rgba(56,189,248,0.35)]"
          />
        </div>

        {/* Main Brand Title in Lucida */}
        <h1 className="font-lucida text-[clamp(2.5rem,7vw,4.5rem)] font-bold tracking-normal text-slate-900 dark:text-white leading-[1.12] select-none">
          Study Sphere
        </h1>

        {/* Iconic Motto */}
        <p className="mt-2 font-display text-sm sm:text-base font-semibold tracking-[0.22em] uppercase bg-gradient-to-r from-sky-500 via-indigo-400 to-amber-400 bg-clip-text text-transparent select-none">
          “{STUDY_SPHERE_MOTTO}”
        </p>

        {/* Creator Credit in Small Lowercase Letters Directly Below */}
        <p className="mt-2 text-xs sm:text-sm font-normal lowercase tracking-wide text-slate-500 dark:text-slate-400 select-none">
          created by sathwik
        </p>

        {/* Subtle Progress / Action */}
        <div className="mt-9 w-56 flex flex-col items-center gap-3">
          <div className="h-1 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className={`h-full rounded-full ss-beam ${isLoading ? 'w-2/3 ss-shimmer' : 'w-full'}`} />
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onContinue();
            }}
            className="min-h-[40px] px-4 text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            Tap anywhere to continue
          </button>
        </div>
      </div>
    </div>
  );
};
