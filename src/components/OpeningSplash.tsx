import React from 'react';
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
      role="dialog"
      aria-label="Study Sphere welcome screen"
      onClick={() => {
        if (!isLoading) onContinue();
      }}
      className={`fixed inset-0 z-50 ss-canvas bg-slate-50 dark:bg-[#050814] text-slate-900 dark:text-white flex flex-col items-center justify-center px-6 transition-opacity duration-300 ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      } ${!isLoading ? 'cursor-pointer' : ''}`}
    >
      <div className="ss-splash-rise flex flex-col items-center text-center max-w-xl w-full">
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
        <div className="mt-9 w-52 flex flex-col items-center gap-3">
          <div className="h-1 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full w-2/3 rounded-full ss-beam ss-shimmer" />
          </div>
          {!isLoading && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onContinue();
              }}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              Tap anywhere to continue
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
