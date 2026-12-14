import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  AI_ENGINE_OPTIONS,
  getSavedAiEngine,
  setSavedAiEngine,
  type AiEnginePreference,
} from '../lib/aiClient';

interface AiEngineSelectorProps {
  compact?: boolean;
}

export const AiEngineSelector: React.FC<AiEngineSelectorProps> = ({ compact = false }) => {
  const [engine, setEngine] = useState<AiEnginePreference>(() => getSavedAiEngine());

  useEffect(() => {
    const syncEngine = () => setEngine(getSavedAiEngine());
    const onCustom = (e: Event) => {
      const custom = e as CustomEvent<AiEnginePreference>;
      if (custom.detail) {
        setEngine(custom.detail);
      } else {
        syncEngine();
      }
    };
    window.addEventListener('ss-ai-engine-change', onCustom);
    window.addEventListener('storage', syncEngine);
    return () => {
      window.removeEventListener('ss-ai-engine-change', onCustom);
      window.removeEventListener('storage', syncEngine);
    };
  }, []);

  const handleChange = (next: AiEnginePreference) => {
    setEngine(next);
    setSavedAiEngine(next);
  };

  if (compact) {
    return (
      <div className="inline-flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
        <select
          aria-label="Select Gemini AI Engine"
          value={engine}
          onChange={(e) => handleChange(e.target.value as AiEnginePreference)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 cursor-pointer"
        >
          {AI_ENGINE_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.shortLabel}
            </option>
          ))}
        </select>
      </div>
    );
  }

  const current = AI_ENGINE_OPTIONS.find((o) => o.id === engine) || AI_ENGINE_OPTIONS[0];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-3.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          Free Gemini AI Built-In (Smart Multi-Model Failover · $0 Subscription)
        </div>
        <div className="flex flex-wrap items-center gap-1 p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {AI_ENGINE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleChange(opt.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                engine === opt.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {opt.shortLabel}
            </button>
          ))}
        </div>
      </div>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">{current.description}</p>
    </div>
  );
};
