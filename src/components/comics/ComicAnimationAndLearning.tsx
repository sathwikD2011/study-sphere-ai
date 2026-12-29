import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Download,
  Film,
  Loader2,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Save,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { drawComicPanelFrame, exportComicToWebM, playComicSfx } from '../../lib/comicVideoExporter';
import type {
  ComicBookRecord,
  ComicCharacterTrait,
  ComicLearningBundle,
  ComicPanel,
  StudyNote,
  SupportedLanguage,
} from '../../types/studySphere';

interface AnimationStudioProps {
  book: ComicBookRecord;
  characters: ComicCharacterTrait[];
  customImages: Record<string, string>;
  language: SupportedLanguage;
  onSpeakText: (text: string, voiceName?: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr') => void;
  onLogEvent: (op: string, status: 'ok' | 'error' | 'rate_limited', msg: string) => void;
}

export const ComicAnimationStudio: React.FC<AnimationStudioProps> = ({
  book,
  characters,
  customImages,
  language,
  onSpeakText,
  onLogEvent,
}) => {
  const panels: ComicPanel[] = useMemo(() => book.pages.flatMap((p) => p.panels), [book.pages]);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportPct, setExportPct] = useState(0);
  const [exportLabel, setExportLabel] = useState('');
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportUrl, setExportUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const currentPanel = panels[idx] || panels[0];

  useEffect(() => {
    setIdx(0);
    setPlaying(false);
  }, [book.id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !currentPanel) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cImgKey = currentPanel.customImageKey;
    const cUrl = cImgKey ? customImages[cImgKey] : undefined;
    let img: HTMLImageElement | null = null;
    if (cUrl) {
      img = new Image();
      img.src = cUrl;
    }

    const durationMs = Math.max(2500, (currentPanel.durationSec || 5) * 1000);
    startRef.current = performance.now();

    if (playing) {
      if (sfxEnabled) playComicSfx(currentPanel.sfxSound);
      if (autoSpeak) {
        const spoken =
          currentPanel.narrationText ||
          currentPanel.bubbles.map((b) => `${b.speaker}: ${b.text}`).join('. ');
        if (spoken) onSpeakText(spoken, 'Zephyr');
      }
    }

    const tick = (now: number) => {
      const progress = playing ? Math.min(1, (now - startRef.current) / durationMs) : 0.72;
      drawComicPanelFrame(ctx, currentPanel, canvas.width, canvas.height, progress, characters, img?.complete ? img : null);
      if (playing) {
        if (progress >= 1) {
          if (idx < panels.length - 1) {
            setIdx((prev) => prev + 1);
          } else {
            setPlaying(false);
          }
          return;
        }
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [currentPanel, playing, idx, panels.length, characters, customImages, sfxEnabled, autoSpeak, onSpeakText]);

  const handleExport = async () => {
    setExporting(true);
    setExportError(null);
    setExportPct(0);
    setExportLabel('Initializing browser WebM encoder...');
    try {
      const res = await exportComicToWebM(book, {
        language,
        characters,
        customImages,
        onProgress: (p, l) => {
          setExportPct(p);
          setExportLabel(l);
        },
      });
      if (exportUrl) URL.revokeObjectURL(exportUrl);
      const url = URL.createObjectURL(res.blob);
      setExportUrl(url);
      const a = document.createElement('a');
      a.href = url;
      a.download = res.filename;
      a.click();
      onLogEvent('webm_export', 'ok', `Exported ${res.filename} (${Math.round(res.blob.size / 1024)} KB)`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'WebM export failed.';
      setExportError(msg);
      onLogEvent('webm_export', 'error', msg);
    } finally {
      setExporting(false);
    }
  };

  if (!panels.length) {
    return (
      <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-600 dark:text-slate-300">
        Generate or add comic panels first to preview animations and export a WebM video.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Film className="w-4 h-4 text-indigo-500" /> Comic-to-Animation Player &amp; WebM Exporter
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Real browser-rendered animation with transitions, motion, synthesized SFX, and voice narration. Cloud raster video (Veo) is disabled on the free tier.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 cursor-pointer">
              <input type="checkbox" checked={sfxEnabled} onChange={(e) => setSfxEnabled(e.target.checked)} />
              SFX Audio
            </label>
            <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 cursor-pointer">
              <input type="checkbox" checked={autoSpeak} onChange={(e) => setAutoSpeak(e.target.checked)} />
              Read Aloud
            </label>
          </div>
        </div>

        <div className="rounded-xl overflow-hidden border-2 border-slate-900 dark:border-slate-700 bg-slate-950">
          <canvas ref={canvasRef} width={1280} height={720} className="w-full h-auto block" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIdx((p) => Math.max(0, p - 1))}
              className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Previous panel"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-2"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {playing ? 'Pause' : 'Play Scene'}
            </button>
            <button
              type="button"
              onClick={() => setIdx((p) => Math.min(panels.length - 1, p + 1))}
              className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Next panel"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIdx(0);
                setPlaying(true);
              }}
              className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Restart animation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300 ml-2">
              Panel {idx + 1} / {panels.length} · {currentPanel.motion} · {currentPanel.sfxSound}
            </span>
          </div>

          <button
            type="button"
            disabled={exporting}
            onClick={handleExport}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center gap-2"
          >
            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {exporting ? `Exporting ${exportPct}%` : 'Export WebM Video'}
          </button>
        </div>

        {exporting && (
          <div className="space-y-1.5">
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${exportPct}%` }} />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">{exportLabel}</p>
          </div>
        )}
        {exportError && <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{exportError}</p>}
        {exportUrl && !exporting && (
          <div className="text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
            WebM video ready and downloaded.
            <button
              type="button"
              onClick={() => onSpeakText(currentPanel.narrationText || currentPanel.caption, 'Kore')}
              className="underline inline-flex items-center gap-1"
            >
              <Volume2 className="w-3 h-3" /> Test narration
            </button>
          </div>
        )}
      </div>

      {/* Panel strip selector */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {panels.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setIdx(i);
              setPlaying(false);
            }}
            className={`shrink-0 px-3 py-2 rounded-xl border text-left text-xs transition ${
              i === idx
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 font-semibold'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-400'
            }`}
          >
            <div className="tabular-nums text-[10px] opacity-75">Panel {i + 1} · {p.durationSec}s</div>
            <div className="max-w-[140px] truncate">{p.title}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

interface LearningConverterProps {
  book: ComicBookRecord;
  busy: boolean;
  onConvert: () => void;
  onSaveToNotes: (note: Omit<StudyNote, 'id' | 'uid' | 'createdAt' | 'updatedAt'>) => void;
}

export const ComicLearningConverter: React.FC<LearningConverterProps> = ({
  book,
  busy,
  onConvert,
  onSaveToNotes,
}) => {
  const [subTab, setSubTab] = useState<'notes' | 'mindmap' | 'flashcards' | 'quiz' | 'slides' | 'revision'>('notes');
  const [flippedMap, setFlippedMap] = useState<Record<number, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [graded, setGraded] = useState(false);

  const bundle: ComicLearningBundle | undefined = book.learningBundle;

  const saveBundleAsNote = () => {
    if (!bundle) return;
    const content = [
      `SUMMARY\n${bundle.summary}`,
      `\nSTUDY NOTES\n${bundle.studyNotes.map((n) => `• ${n}`).join('\n')}`,
      `\nREVISION SHEET\n${bundle.revisionSheet.map((r) => `• ${r}`).join('\n')}`,
    ].join('\n');
    onSaveToNotes({
      title: `${book.title} — Comic Study Pack`,
      subject: book.subject,
      chapter: book.chapterTitle,
      type: 'summary',
      content,
      flashcards: bundle.flashcards.map((f) => ({ front: f.front, back: f.back })),
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-500" /> Comic-to-Learning Converter
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Turn this comic book into study notes, mind maps, flashcards, quizzes, slides, chapter summary &amp; revision sheets.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {bundle && (
            <>
              <button
                type="button"
                onClick={saveBundleAsNote}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" /> Save to My Notes
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print
              </button>
            </>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={onConvert}
            className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {bundle ? 'Regenerate Pack' : 'Convert Comic Now'}
          </button>
        </div>
      </div>

      {!bundle ? (
        <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Click &ldquo;Convert Comic Now&rdquo; to extract structured study materials straight from your comic chapters.
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-1 border-b border-slate-200 dark:border-slate-800 pb-2">
            {(
              [
                ['notes', 'Notes & Summary'],
                ['mindmap', 'Mind Map'],
                ['flashcards', 'Flashcards'],
                ['quiz', 'Quiz'],
                ['slides', 'Slides'],
                ['revision', 'Revision Sheet'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSubTab(k)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  subTab === k
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {subTab === 'notes' && (
            <div className="space-y-3 text-sm text-slate-800 dark:text-slate-200">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
                  Chapter Summary
                </div>
                <p className="leading-relaxed">{bundle.summary}</p>
              </div>
              <ul className="list-disc pl-5 space-y-1.5">
                {bundle.studyNotes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          )}

          {subTab === 'mindmap' && (
            <div className="space-y-3">
              <div className="text-center font-bold text-slate-900 dark:text-white text-base">
                {bundle.mindMapRoot.label}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {bundle.mindMapRoot.children.map((ch, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50 dark:bg-slate-800/50">
                    <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300">{ch.label}</div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{ch.detail}</p>
                    {ch.subItems && ch.subItems.length > 0 && (
                      <ul className="mt-2 list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-0.5">
                        {ch.subItems.map((si, j) => (
                          <li key={j}>{si}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {subTab === 'flashcards' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {bundle.flashcards.map((fc, i) => {
                const flipped = Boolean(flippedMap[i]);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setFlippedMap((m) => ({ ...m, [i]: !m[i] }))}
                    className={`min-h-[120px] p-4 rounded-xl border text-left transition flex flex-col justify-between ${
                      flipped
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-950 dark:text-emerald-100'
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                      {flipped ? 'Answer' : `Card ${i + 1} · ${fc.tag}`}
                    </span>
                    <span className="text-sm font-medium mt-2">{flipped ? fc.back : fc.front}</span>
                  </button>
                );
              })}
            </div>
          )}

          {subTab === 'quiz' && (
            <div className="space-y-4">
              {bundle.quiz.map((q, qi) => (
                <div key={q.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {qi + 1}. {q.question}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const picked = answers[q.id] === opt;
                      const isCorrect = opt === q.correctAnswer;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            if (!graded) setAnswers((a) => ({ ...a, [q.id]: opt }));
                          }}
                          className={`px-3 py-2 rounded-lg border text-left text-xs transition ${
                            graded
                              ? isCorrect
                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold'
                                : picked
                                  ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200'
                                  : 'border-slate-200 dark:border-slate-700 opacity-70'
                              : picked
                                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 font-semibold'
                                : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {graded && (
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      <strong className="text-emerald-600 dark:text-emerald-400">Answer:</strong> {q.correctAnswer} — {q.explanation}
                    </p>
                  )}
                </div>
              ))}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setGraded(true)}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                >
                  Check Quiz Score
                </button>
                {graded && (
                  <>
                    <span className="text-sm font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                      Score: {bundle.quiz.filter((q) => answers[q.id] === q.correctAnswer).length} / {bundle.quiz.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAnswers({});
                        setGraded(false);
                      }}
                      className="text-xs underline text-slate-600 dark:text-slate-400"
                    >
                      Retry
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {subTab === 'slides' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {bundle.presentationSlides.map((sl) => (
                <div key={sl.slideNumber} className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50 dark:bg-slate-800/60 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 tabular-nums">
                    Slide {sl.slideNumber}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{sl.title}</div>
                  <ul className="list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                    {sl.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                  <p className="text-[11px] italic text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-700">
                    Speaker note: {sl.speakerNote}
                  </p>
                </div>
              ))}
            </div>
          )}

          {subTab === 'revision' && (
            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-800 dark:text-slate-200">
              {bundle.revisionSheet.map((item, i) => (
                <li key={i} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </div>
  );
};
