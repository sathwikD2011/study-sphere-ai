import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  FileCheck2,
  RotateCw,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { postAiJson, recordDevicePhotosSent } from '../lib/aiClient';
import { recordCompletedLongAnswers } from '../lib/dailyRulesEngine';
import type { SubjectSyllabus, UserProfile } from '../types/studySphere';
import { FormattedStudyText } from './FormattedStudyText';

interface NotebookPageDraft {
  id: string;
  name: string;
  dataUrl: string;
  rotation: number;
}

interface NotebookGradeResult {
  detectedQuestion: string;
  maxMarks: number;
  totalAwarded: number;
  rubricBreakdown: {
    given: { score: number; max: number };
    formula: { score: number; max: number };
    steps: { score: number; max: number };
    unitsConclusion: { score: number; max: number };
  };
  handwritingClarity: string;
  detectedStepsSummary: string;
  strengths: string[];
  missingMarksHints: string[];
  improvedModelAnswer: string;
}

interface NotebookPhotoGraderCardProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  onLongAnswerCredited?: () => void;
}

async function compressNotebookImage(
  dataUrl: string,
  rotationDeg: number
): Promise<{ mimeType: string; data: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      const swap = rotationDeg % 180 !== 0;
      canvas.width = swap ? h : w;
      canvas.height = swap ? w : h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas unavailable'));
        return;
      }
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotationDeg * Math.PI) / 180);
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      const outUrl = canvas.toDataURL('image/jpeg', 0.78);
      resolve({ mimeType: 'image/jpeg', data: outUrl.split(',')[1] || '' });
    };
    img.onerror = () => reject(new Error('Could not process notebook photo'));
    img.src = dataUrl;
  });
}

export const NotebookPhotoGraderCard: React.FC<NotebookPhotoGraderCardProps> = ({
  profile,
  syllabi,
  onLongAnswerCredited,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [subject, setSubject] = useState(profile.subjects[0] || 'Mathematics');
  const [chapter, setChapter] = useState('');
  const [questionPrompt, setQuestionPrompt] = useState('');
  const [maxMarks, setMaxMarks] = useState<number>(4);
  const [pages, setPages] = useState<NotebookPageDraft[]>([]);
  const [grading, setGrading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<NotebookGradeResult | null>(null);

  const chapterList = useMemo(() => {
    const syl = syllabi.find((s) => s.subject === subject);
    return syl ? syl.units.flatMap((u) => u.chapters.map((c) => c.title)) : [];
  }, [subject, syllabi]);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    const additions: NotebookPageDraft[] = [];
    for (const file of Array.from(files).slice(0, Math.max(0, 4 - pages.length))) {
      if (!file.type.startsWith('image/')) continue;
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read photo file'));
        reader.readAsDataURL(file);
      });
      additions.push({
        id: `nb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        dataUrl,
        rotation: 0,
      });
    }
    if (additions.length > 0) {
      setPages((prev) => [...prev, ...additions].slice(0, 4));
      setResult(null);
    }
  };

  const handleGradePhotos = async () => {
    if (pages.length === 0) {
      setErrorMsg('Please attach at least one handwritten notebook photo first.');
      return;
    }
    setGrading(true);
    setErrorMsg(null);
    try {
      const encodedPages = await Promise.all(
        pages.map((p) => compressNotebookImage(p.dataUrl, p.rotation))
      );
      const data = await postAiJson<NotebookGradeResult>('/api/ai/grade-notebook-photo', {
        board: profile.board,
        classLevel: profile.classLevel,
        subject,
        chapter: chapter || chapterList[0] || subject,
        questionPrompt: questionPrompt.trim(),
        maxMarks,
        language: profile.preferredLanguage,
        pages: encodedPages,
      });
      setResult(data);
      recordDevicePhotosSent(encodedPages.length);
      if (maxMarks >= 4) {
        recordCompletedLongAnswers(profile.uid, 1);
        onLongAnswerCredited?.();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to grade handwritten notebook photo right now.');
    } finally {
      setGrading(false);
    }
  };

  return (
    <section className="ss-glass-panel rounded-2xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-xs font-semibold text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
            <Camera className="w-4 h-4" />
            Instant Handwritten Notebook Grader (No Full Exam Required)
          </div>
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Snap Any Notebook Answer for Board Step-Marking
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Upload a photo of homework or a long-answer derivation to check Given, Formula, Working Steps, and Units marks.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer shrink-0 whitespace-nowrap"
        >
          <FileCheck2 className="w-4 h-4" />
          {expanded ? 'Hide Photo Grader' : 'Grade Notebook Photo'}
        </button>
      </div>

      {expanded && (
        <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800/80 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Subject
              </label>
              <select
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setChapter('');
                }}
                className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
              >
                {profile.subjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Chapter (Optional)
              </label>
              <select
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
              >
                <option value="">Auto-detect / Core Syllabus</option>
                {chapterList.map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Question Marks Scale
              </label>
              <select
                value={maxMarks}
                onChange={(e) => setMaxMarks(Number(e.target.value))}
                className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
              >
                <option value={2}>2 Marks (Short Answer)</option>
                <option value={4}>4 Marks (Long Answer)</option>
                <option value={5}>5 Marks (Long Answer)</option>
                <option value={8}>8 Marks (Essay / Proof)</option>
                <option value={10}>10 Marks (Full Problem)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Question Prompt or Topic (Optional — leave blank if written inside photo)
            </label>
            <input
              type="text"
              value={questionPrompt}
              onChange={(e) => setQuestionPrompt(e.target.value)}
              placeholder="e.g. Derive mirror formula 1/f = 1/v + 1/u or Solve quadratic equation by completing square"
              className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-dashed border-sky-500/50 bg-sky-500/10 hover:bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-700 dark:text-sky-200 cursor-pointer">
              <Upload className="w-4 h-4" />
              Attach Notebook Photo ({pages.length}/4)
              <input
                type="file"
                accept="image/*"
                capture="environment"
                multiple
                className="hidden"
                onChange={(e) => void handleFilesSelected(e.target.files)}
              />
            </label>

            <button
              type="button"
              disabled={grading || pages.length === 0}
              onClick={() => void handleGradePhotos()}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              {grading ? 'Checking Handwriting & Steps...' : 'Evaluate Step Marks'}
            </button>
          </div>

          {pages.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {pages.map((p, idx) => (
                <div key={p.id} className="ss-glass-subtle rounded-xl p-2 space-y-2">
                  <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-900 flex items-center justify-center">
                    <img
                      src={p.dataUrl}
                      alt={`Notebook page ${idx + 1}`}
                      className="max-h-full max-w-full object-contain transition-transform"
                      style={{ transform: `rotate(${p.rotation}deg)` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <span className="truncate text-slate-600 dark:text-slate-300">Page {idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Rotate page ${idx + 1}`}
                        onClick={() =>
                          setPages((prev) =>
                            prev.map((item) =>
                              item.id === p.id ? { ...item, rotation: (item.rotation + 90) % 360 } : item
                            )
                          )
                        }
                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove page ${idx + 1}`}
                        onClick={() => setPages((prev) => prev.filter((item) => item.id !== p.id))}
                        className="p-1 rounded text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {result && (
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/5 p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-emerald-500/20">
                <div>
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    Handwriting: {result.handwritingClarity} · Question: {result.detectedQuestion}
                  </div>
                </div>
                <div className="text-xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
                  {result.totalAwarded} / {result.maxMarks} Marks
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: 'Given / Diagram', item: result.rubricBreakdown.given },
                  { label: 'Formula / Law', item: result.rubricBreakdown.formula },
                  { label: 'Working Steps', item: result.rubricBreakdown.steps },
                  { label: 'Units & Conclusion', item: result.rubricBreakdown.unitsConclusion },
                ].map((box) => (
                  <div key={box.label} className="ss-glass-subtle rounded-xl p-3">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{box.label}</div>
                    <div className="text-sm font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
                      {box.item.score} / {box.item.max}
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-xs text-slate-700 dark:text-slate-200 space-y-1">
                <div className="font-semibold">Detected Solution Summary</div>
                <FormattedStudyText content={result.detectedStepsSummary} className="text-xs" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-1.5">
                  <div className="font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    What You Did Right
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-200">
                    {result.strengths.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 space-y-1.5">
                  <div className="font-semibold text-amber-800 dark:text-amber-300">
                    Recover Missing Half-Marks
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-200">
                    {result.missingMarksHints.map((m, idx) => (
                      <li key={idx}>{m}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-3.5 text-xs space-y-1">
                <div className="font-semibold text-indigo-700 dark:text-indigo-300">
                  Board Top-Scorer Model Presentation
                </div>
                <FormattedStudyText content={result.improvedModelAnswer} className="text-xs text-slate-700 dark:text-slate-200" />
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
