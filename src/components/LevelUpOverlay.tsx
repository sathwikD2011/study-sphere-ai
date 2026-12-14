import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, Coins, Sparkles, TrendingUp, X } from 'lucide-react';
import type { LevelUpEvent } from '../types/studySphere';

interface LevelUpOverlayProps {
  event: LevelUpEvent | null;
  onClose: () => void;
}

export const LevelUpOverlay: React.FC<LevelUpOverlayProps> = ({ event, onClose }) => {
  return (
    <AnimatePresence>
      {event && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="relative w-full max-w-md rounded-3xl border border-amber-400/50 bg-white dark:bg-slate-900 p-6 text-center shadow-2xl overflow-hidden"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close level up announcement"
              className="absolute top-3.5 right-3.5 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mx-auto mb-3 w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-amber-500 flex items-center justify-center shadow-lg">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <Sparkles className="w-3.5 h-3.5" />
              Level Up Achieved
            </div>

            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
              Level {event.previousLevel} → Level {event.newLevel}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              Your consistent effort unlocked a higher scholar tier with{' '}
              <span className="font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                {event.totalXp} XP
              </span>
              .
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-950/30 p-3">
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                  <Coins className="w-3.5 h-3.5" />
                  Level Bonus
                </div>
                <p className="mt-1 text-lg font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
                  +{event.coinsBonus} Coins
                </p>
              </div>
              <div className="rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-950/30 p-3">
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  <Award className="w-3.5 h-3.5" />
                  Unlocked Tier
                </div>
                <p className="mt-1 text-sm font-bold text-indigo-700 dark:text-indigo-300 truncate">
                  {event.unlockedTitles[0] || `Scholar Lv.${event.newLevel}`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 text-sm font-semibold transition-colors"
            >
              Continue Learning
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
