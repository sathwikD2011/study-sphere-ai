import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FilePlus2,
  Loader2,
  Printer,
  Sparkles,
} from 'lucide-react';
import { FormattedStudyText } from '../FormattedStudyText';
import { getSavedAiEngine } from '../../lib/aiClient';
import type { StudyNote, UserProfile } from '../../types/studySphere';

export interface AiStudioPresetConfig {
  id: string;
  title: string;
  subtitle: string;
  placeholder: string;
  defaultSubject: string;
  promptPrefix: string;
  quickTopics: string[];
  modeLabel: string;
}

interface UniversalAiStudioProps {
  profile: UserProfile;
  preset: AiStudioPresetConfig;
  onSaveToNotes: (note: StudyNote) => Promise<void>;
}

export const UniversalAiStudio: React.FC<UniversalAiStudioProps> = ({
  profile,
  preset,
  onSaveToNotes,
}) => {
  const [topic, setTopic] = useState('');
  const [extraInstructions, setExtraInstructions] = useState('');
  const [difficulty, setDifficulty] = useState<'simple' | 'standard' | 'advanced'>('standard');
  const [language, setLanguage] = useState(profile.preferredLanguage || 'English');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleGenerate = async (overrideTopic?: string) => {
    const activeTopic = (overrideTopic ?? topic).trim();
    if (!activeTopic) {
      setError('Enter a topic, chapter, or prompt first.');
      return;
    }
    if (overrideTopic) setTopic(overrideTopic);
    setLoading(true);
    setError(null);
    setSavedNotice(false);

    try {
      const prompt = [
        preset.promptPrefix,
        `Topic / Request: ${activeTopic}`,
        `Student Context: ${profile.board}, Class ${profile.classLevel}, Role: ${profile.role}, Difficulty: ${difficulty}.`,
        `Language: Respond clearly in ${language}.`,
        extraInstructions.trim() ? `Extra Instructions: ${extraInstructions.trim()}` : '',
        'Format clearly with headings, bullet points, worked examples, and key takeaways. Never invent official exam dates or fake textbook page numbers.',
      ]
        .filter(Boolean)
        .join('\n');

      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          board: profile.board,
          classLevel: profile.classLevel,
          language,
          mode: difficulty === 'simple' ? 'simple' : difficulty === 'advanced' ? 'exam' : 'socratic',
          aiEngine: getSavedAiEngine(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Could not generate studio output right now. Check your internet connection.');
      }
      setOutput(data.reply);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI studio service.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in some webviews
    }
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([`# ${preset.title}\nTopic: ${topic}\n\n${output}`], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${preset.id}-${(topic || 'study-sheet').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = async () => {
    if (!output) return;
    const noteType: StudyNote['type'] =
      preset.id.includes('formula')
        ? 'formula'
        : preset.id.includes('worksheet') || preset.id.includes('paper')
          ? 'paper'
          : preset.id.includes('revision')
            ? 'summary'
            : 'note';
    const note: StudyNote = {
      id: `studio_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      uid: profile.uid,
      title: `${preset.title}: ${topic.slice(0, 60) || 'Session'}`,
      subject: preset.defaultSubject || profile.subjects[0] || 'General',
      chapter: preset.modeLabel,
      type: noteType,
      content: output,
    };
    await onSaveToNotes(note);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-4">
      <div className="ss-glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-500">
              <Sparkles className="w-3.5 h-3.5" /> {preset.modeLabel}
            </span>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              {preset.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{preset.subtitle}</p>
          </div>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1">
            Requires internet · Saves to My Notes
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Topic, Chapter, or Prompt
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={preset.placeholder}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'simple' | 'standard' | 'advanced')}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs text-slate-900 dark:text-white"
              >
                <option value="simple">Simple</option>
                <option value="standard">Standard</option>
                <option value="advanced">Exam / Deep</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as typeof language)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs text-slate-900 dark:text-white"
              >
                <option value="English">English</option>
                <option value="Telugu">Telugu</option>
                <option value="Hindi">Hindi</option>
                <option value="Tamil">Tamil</option>
                <option value="Kannada">Kannada</option>
                <option value="Marathi">Marathi</option>
                <option value="Bengali">Bengali</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
            Optional Details (word count, marks, format, or question count)
          </label>
          <textarea
            value={extraInstructions}
            onChange={(e) => setExtraInstructions(e.target.value)}
            rows={2}
            placeholder="e.g., Include 5 practice questions with answers, or keep suitable for a 10-minute revision..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {preset.quickTopics.map((qt) => (
            <button
              key={qt}
              type="button"
              disabled={loading}
              onClick={() => void handleGenerate(qt)}
              className="min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer touch-manipulation select-none active:scale-[0.98]"
            >
              {qt}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGenerate()}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl ss-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer touch-manipulation disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Generating...' : 'Generate with AI'}
          </button>
          {error && <span className="text-xs text-rose-600 dark:text-rose-300">{error}</span>}
        </div>
      </div>

      {output && (
        <div className="ss-glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Generated Output — {topic}
            </h3>
            <div className="flex flex-wrap gap-2 no-print">
              <button
                type="button"
                onClick={() => void handleSave()}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer touch-manipulation"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                {savedNotice ? 'Saved to Notes!' : 'Save to My Notes'}
              </button>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer touch-manipulation"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer touch-manipulation"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer touch-manipulation"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / PDF
              </button>
            </div>
          </div>

          <div className="prose prose-sm dark:prose-invert max-w-none">
            <FormattedStudyText content={output} />
          </div>
        </div>
      )}
    </div>
  );
};
