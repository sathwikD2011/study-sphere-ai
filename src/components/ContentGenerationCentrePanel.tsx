import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Copy,
  Download,
  Edit3,
  Loader2,
  Printer,
  RefreshCw,
  Save,
  Send,
  Sparkles,
} from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../data/verifiedSyllabi';
import { postAiJson } from '../lib/aiClient';
import { downloadCheatSheetPdf } from '../lib/pdfExport';
import { FormattedStudyText } from './FormattedStudyText';
import { VoiceReadAloudBar } from './VoiceReadAloudBar';
import type {
  StudyNote,
  SubjectSyllabus,
  SupportedLanguage,
  UserProfile,
} from '../types/studySphere';

export interface ContentFormatOption {
  id: string;
  label: string;
  group: 'Notes' | 'Questions & Papers' | 'Visual & Scripts';
  noteType: StudyNote['type'];
}

const FORMAT_OPTIONS: ContentFormatOption[] = [
  { id: 'complete_chapter_notes', label: 'Complete Chapter Notes', group: 'Notes', noteType: 'summary' },
  { id: 'short_notes', label: 'Short Notes', group: 'Notes', noteType: 'summary' },
  { id: 'detailed_notes', label: 'Detailed Notes', group: 'Notes', noteType: 'note' },
  { id: 'revision_sheet', label: 'Revision Sheet', group: 'Notes', noteType: 'summary' },
  { id: 'formula_sheet', label: 'Formula Sheet', group: 'Notes', noteType: 'formula' },
  { id: 'flashcards', label: 'Flashcards', group: 'Notes', noteType: 'flashcard' },
  { id: 'mind_map', label: 'Mind Map', group: 'Notes', noteType: 'note' },
  { id: 'question_bank', label: 'Question Bank', group: 'Questions & Papers', noteType: 'paper' },
  { id: 'mcqs', label: 'MCQs', group: 'Questions & Papers', noteType: 'paper' },
  { id: 'very_short_answers', label: 'Very Short Answers', group: 'Questions & Papers', noteType: 'paper' },
  { id: 'short_answers', label: 'Short Answers', group: 'Questions & Papers', noteType: 'paper' },
  { id: 'long_answers', label: 'Long Answers', group: 'Questions & Papers', noteType: 'paper' },
  { id: 'important_questions', label: 'Important Questions', group: 'Questions & Papers', noteType: 'paper' },
  { id: 'model_paper', label: 'Model Paper', group: 'Questions & Papers', noteType: 'paper' },
  { id: 'mock_examination', label: 'Mock Examination', group: 'Questions & Papers', noteType: 'paper' },
  { id: 'practice_worksheet', label: 'Practice Worksheet', group: 'Questions & Papers', noteType: 'paper' },
  { id: 'presentation', label: 'Educational Presentation', group: 'Visual & Scripts', noteType: 'note' },
  { id: 'comic_script', label: 'Educational Comic', group: 'Visual & Scripts', noteType: 'note' },
  { id: 'video_script', label: 'Interactive Lesson Outline', group: 'Visual & Scripts', noteType: 'note' },
];

interface ContentGenerationCentrePanelProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  onSaveNote: (note: StudyNote, isNew: boolean) => Promise<void>;
  onOpenExamCentre?: (subject: string, chapters: string[]) => void;
  defaultSimpleEnglish?: boolean;
}

export const ContentGenerationCentrePanel: React.FC<ContentGenerationCentrePanelProps> = ({
  profile,
  syllabi,
  onSaveNote,
  onOpenExamCentre,
  defaultSimpleEnglish = false,
}) => {
  const [formatId, setFormatId] = useState<string>('complete_chapter_notes');
  const [subject, setSubject] = useState<string>(
    syllabi[0]?.subject || profile.subjects[0] || 'Mathematics'
  );
  const [chapter, setChapter] = useState<string>('');
  const [topic, setTopic] = useState<string>('');
  const [difficulty, setDifficulty] = useState<'beginner' | 'standard' | 'advanced'>('standard');
  const [language, setLanguage] = useState<SupportedLanguage>(profile.preferredLanguage || 'English');
  const [simpleEnglish, setSimpleEnglish] = useState<boolean>(defaultSimpleEnglish);
  const [customInstructions, setCustomInstructions] = useState<string>('');

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedTitle, setGeneratedTitle] = useState<string>('');
  const [generatedContent, setGeneratedContent] = useState<string>('');
  const [modelUsed, setModelUsed] = useState<string>('');
  const [editing, setEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const chapterSuggestions = useMemo(() => {
    const match = syllabi.find((s) => s.subject === subject);
    return match ? match.units.flatMap((u) => u.chapters.map((c) => c.title)) : [];
  }, [syllabi, subject]);

  const activeFormat = FORMAT_OPTIONS.find((f) => f.id === formatId) || FORMAT_OPTIONS[0];

  const handleGenerate = async () => {
    if (!chapter.trim() && !topic.trim()) {
      setError('Please pick a chapter or enter a topic to generate content.');
      return;
    }
    setGenerating(true);
    setError(null);
    setSavedNotice(null);
    try {
      const data = await postAiJson<{
        title: string;
        content: string;
        modelUsed?: string;
        error?: string;
      }>('/api/ai/content-studio', {
        format: formatId,
        board: profile.board,
        classLevel: profile.classLevel,
        subject,
        chapter: chapter.trim(),
        topic: topic.trim(),
        difficulty,
        language,
        simpleEnglish,
        customInstructions: customInstructions.trim(),
      });
      setGeneratedTitle(data.title || `${activeFormat.label}: ${chapter || topic}`);
      setGeneratedContent(data.content || '');
      setModelUsed(data.modelUsed || '');
      setEditing(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate content right now. Please try again.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveToLibrary = async () => {
    if (!generatedContent.trim()) return;
    setError(null);
    try {
      await onSaveNote(
        {
          id: `gen_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          uid: profile.uid,
          title: (generatedTitle || `${activeFormat.label}: ${chapter || topic}`).slice(0, 140),
          subject,
          chapter: (chapter || topic).slice(0, 100),
          type: activeFormat.noteType,
          content: generatedContent.trim(),
        },
        true
      );
      setSavedNotice('Saved to your Personal Library.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save to Personal Library.');
    }
  };

  const handleDownloadMd = () => {
    if (!generatedContent.trim()) return;
    const blob = new Blob([`# ${generatedTitle}\n\n${generatedContent}`], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(generatedTitle || 'study-sphere-content').replace(/[^a-z0-9-_]+/gi, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    if (!generatedContent.trim()) return;
    const lines = generatedContent
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    downloadCheatSheetPdf(
      {
        topic: generatedTitle || `${activeFormat.label} - ${subject}`,
        subject,
        tldr: lines.slice(0, 6).join(' ').slice(0, 600),
        threeBulletRecap: lines.slice(0, 20),
        keyFormulasOrRules: lines.filter((l) => l.includes('=') || l.includes('$')).slice(0, 12),
        commonMistakes: lines.filter((l) => /mistake|note|confirm|trap/i.test(l)).slice(0, 8),
        examTip: `${profile.board} · Class ${profile.classLevel} · Generated with Study Sphere AI Content Centre`,
      },
      profile
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedContent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-5">
      <div className="ss-glass-panel rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              AI Content Generation Centre (19 Formats)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Syllabus-grounded generation for {profile.board} Class {profile.classLevel} with math &amp; marking-scheme quality checks, honest uncertainty notes, inline editing, voice playback, and export.
            </p>
          </div>
          {modelUsed && (
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-indigo-500/12 border border-indigo-500/30 text-indigo-700 dark:text-indigo-300">
              Generated with {modelUsed}
            </span>
          )}
        </div>

        {/* Format Picker grouped cleanly */}
        <div className="space-y-3">
          {(['Notes', 'Questions & Papers', 'Visual & Scripts'] as const).map((group) => (
            <div key={group} className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {group}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FORMAT_OPTIONS.filter((f) => f.group === group).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFormatId(f.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                      formatId === f.id
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Inputs */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Subject</label>
            <select
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setChapter('');
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            >
              {Array.from(
                new Set([
                  ...syllabi.map((s) => s.subject),
                  ...(profile.subjects || []),
                  'General Studies',
                ])
              ).map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-500 mb-1">Chapter (optional picker)</label>
            <input
              list="content-centre-chapters"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              placeholder="e.g. Quadratic Equations"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <datalist id="content-centre-chapters">
              {chapterSuggestions.map((ch) => (
                <option key={ch} value={ch} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-xs text-slate-500 mb-1">Difficulty Depth</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as 'beginner' | 'standard' | 'advanced')}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            >
              <option value="beginner">Beginner (Simple Basics)</option>
              <option value="standard">Standard (Board Level)</option>
              <option value="advanced">Advanced (Deep &amp; Analytical)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-500 mb-1">Output Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Specific Topic / Subtopic Focus</label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Completing the square & discriminant examples"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Custom Instructions (optional)</label>
            <input
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              placeholder="e.g. Total 40 marks, include everyday Indian examples"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={simpleEnglish}
              onChange={(e) => setSimpleEnglish(e.target.checked)}
            />
            Simple English mode (easier textbook wording)
          </label>
          <button
            type="button"
            disabled={generating}
            onClick={() => void handleGenerate()}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {generating ? 'Generating...' : `Generate ${activeFormat.label}`}
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {savedNotice && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-700 dark:text-emerald-200">
            {savedNotice}
          </div>
        )}
      </div>

      {generatedContent && (
        <div className="ss-glass-panel rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              value={generatedTitle}
              onChange={(e) => setGeneratedTitle(e.target.value)}
              className="flex-1 min-w-[200px] font-display text-base font-bold bg-transparent border-b border-transparent focus:border-indigo-500 focus:outline-none text-slate-900 dark:text-white"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setEditing((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                {editing ? 'Preview' : 'Edit'}
              </button>
              <button
                type="button"
                onClick={() => void handleSaveToLibrary()}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save to Library
              </button>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleDownloadMd}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                .md
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                PDF
              </button>
              <button
                type="button"
                disabled={generating}
                onClick={() => void handleGenerate()}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Regenerate
              </button>
              {onOpenExamCentre && activeFormat.group === 'Questions & Papers' && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenExamCentre(subject, chapter.trim() ? [chapter.trim()] : topic.trim() ? [topic.trim()] : [])
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-500/90 px-2.5 py-1.5 text-[11px] font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send to Exam Centre
                </button>
              )}
            </div>
          </div>

          <VoiceReadAloudBar
            text={generatedContent}
            defaultLanguage={language}
            compact
          />

          {editing ? (
            <textarea
              value={generatedContent}
              onChange={(e) => setGeneratedContent(e.target.value)}
              rows={18}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-xs font-mono leading-relaxed"
            />
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4 sm:p-5 text-sm leading-relaxed">
              <FormattedStudyText content={generatedContent} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
