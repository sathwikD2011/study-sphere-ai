import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  Minimize2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { postAiJson } from '../../lib/aiClient';
import type { StudyNote, UserProfile } from '../../types/studySphere';

interface SlideItem {
  id: string;
  title: string;
  bullets: string[];
  speakerNotes: string;
}

interface SavedDeck {
  id: string;
  name: string;
  subject: string;
  theme: 'cosmic' | 'emerald' | 'amber' | 'light';
  slides: SlideItem[];
  updatedAt: number;
}

const DECK_THEMES = {
  cosmic: {
    label: 'Cosmic Indigo',
    bg: 'bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900',
    text: 'text-white',
    accent: 'text-indigo-300',
    bullet: 'text-slate-200',
    border: 'border-indigo-500/40',
  },
  emerald: {
    label: 'Science Emerald',
    bg: 'bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900',
    text: 'text-white',
    accent: 'text-emerald-300',
    bullet: 'text-slate-200',
    border: 'border-emerald-500/40',
  },
  amber: {
    label: 'Scholar Amber',
    bg: 'bg-gradient-to-br from-slate-950 via-amber-950/80 to-slate-900',
    text: 'text-white',
    accent: 'text-amber-300',
    bullet: 'text-slate-200',
    border: 'border-amber-500/40',
  },
  light: {
    label: 'Clean Classroom',
    bg: 'bg-gradient-to-br from-white via-slate-50 to-indigo-50',
    text: 'text-slate-900',
    accent: 'text-indigo-700',
    bullet: 'text-slate-700',
    border: 'border-indigo-200',
  },
} as const;

function parseAiSlides(reply: string, topic: string): SlideItem[] {
  const jsonMatch = reply.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]) as Array<{
        title?: string;
        bullets?: string[];
        speakerNotes?: string;
      }>;
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.slice(0, 10).map((s, idx) => ({
          id: `slide_${Date.now()}_${idx}`,
          title: String(s.title || `Slide ${idx + 1}`).slice(0, 90),
          bullets: Array.isArray(s.bullets)
            ? s.bullets.map((b) => String(b).trim()).filter(Boolean).slice(0, 6)
            : ['Key concept explained clearly'],
          speakerNotes: String(s.speakerNotes || '').slice(0, 400),
        }));
      }
    } catch {
      // Fall through to heading parser
    }
  }
  const lines = reply
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const slides: SlideItem[] = [];
  let current: SlideItem | null = null;
  for (const line of lines) {
    if (/^(#+\s*|slide\s*\d+[:.-]?)/i.test(line)) {
      if (current) slides.push(current);
      current = {
        id: `slide_${Date.now()}_${slides.length}`,
        title: line.replace(/^(#+\s*|slide\s*\d+[:.-]?\s*)/i, '').trim() || `Slide ${slides.length + 1}`,
        bullets: [],
        speakerNotes: '',
      };
    } else if (current) {
      current.bullets.push(line.replace(/^[-*•]\s*/, ''));
    }
  }
  if (current) slides.push(current);
  return slides.length > 0
    ? slides.slice(0, 10)
    : [
        {
          id: `slide_${Date.now()}_0`,
          title: topic || 'Lesson Overview',
          bullets: lines.slice(0, 5),
          speakerNotes: 'Generated from Study Sphere AI.',
        },
      ];
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const PresentationStudio: React.FC<{
  profile: UserProfile;
  onSaveToNotes?: (note: StudyNote) => Promise<void> | void;
}> = ({ profile, onSaveToNotes }) => {
  const storageKey = `ss_studio_decks_${profile.uid}`;
  const [savedDecks, setSavedDecks] = useState<SavedDeck[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as SavedDeck[]) : [];
    } catch {
      return [];
    }
  });
  const [deckName, setDeckName] = useState('Chapter Presentation');
  const [subject, setSubject] = useState(profile.subjects[0] || 'Science');
  const [topicPrompt, setTopicPrompt] = useState('');
  const [theme, setTheme] = useState<keyof typeof DECK_THEMES>('cosmic');
  const [slides, setSlides] = useState<SlideItem[]>([
    {
      id: 's_intro',
      title: 'Welcome to Study Sphere Presentation Studio',
      bullets: [
        'Enter any chapter or topic above and click Generate with AI.',
        'Edit slide titles, bullet points, and speaker notes directly.',
        'Present fullscreen or export as a standalone HTML slideshow.',
      ],
      speakerNotes: 'Tip: Teachers can also use this to prepare lesson decks.',
    },
  ]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [presenting, setPresenting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(savedDecks.slice(0, 20)));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedDecks, storageKey]);

  const activeSlide = slides[activeIdx] || slides[0];
  const themeStyle = DECK_THEMES[theme];

  const handleGenerate = async () => {
    const cleanTopic = topicPrompt.trim();
    if (!cleanTopic) {
      setNotice('Enter a chapter or topic first.');
      return;
    }
    setGenerating(true);
    setNotice(null);
    try {
      const res = await postAiJson<{ reply: string }>('/api/ai/tutor', {
        message: `Create a crisp 6-slide educational presentation on "${cleanTopic}" for Class ${profile.classLevel} ${subject} (${profile.board}). Reply ONLY with a JSON array of objects, each having "title" (string), "bullets" (array of 3-4 short strings), and "speakerNotes" (1-2 sentence string).`,
        classLevel: profile.classLevel,
        board: profile.board,
        language: profile.preferredLanguage,
        subject,
        mode: 'explain',
        agentRole: 'study',
      });
      const built = parseAiSlides(res.reply || '', cleanTopic);
      setSlides(built);
      setDeckName(cleanTopic.slice(0, 60));
      setActiveIdx(0);
      setNotice(`Generated ${built.length} slides with Study Sphere AI.`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to generate presentation right now.');
    } finally {
      setGenerating(false);
    }
  };

  const updateActiveSlide = (patch: Partial<SlideItem>) => {
    setSlides((prev) => prev.map((s, i) => (i === activeIdx ? { ...s, ...patch } : s)));
  };

  const handleAddSlide = () => {
    const newSlide: SlideItem = {
      id: `slide_${Date.now()}`,
      title: `New Slide ${slides.length + 1}`,
      bullets: ['Add your key point here'],
      speakerNotes: '',
    };
    setSlides((prev) => [...prev, newSlide]);
    setActiveIdx(slides.length);
  };

  const handleDeleteSlide = (idx: number) => {
    if (slides.length <= 1) return;
    setSlides((prev) => prev.filter((_, i) => i !== idx));
    setActiveIdx((prev) => Math.max(0, Math.min(prev, slides.length - 2)));
  };

  const handleSaveDeck = () => {
    const entry: SavedDeck = {
      id: `deck_${Date.now()}`,
      name: deckName.trim() || 'Untitled Deck',
      subject,
      theme,
      slides,
      updatedAt: Date.now(),
    };
    setSavedDecks((prev) => [entry, ...prev].slice(0, 20));
    setNotice('Presentation saved to your Studio Library.');
    if (onSaveToNotes) {
      const content = slides
        .map((s, i) => `### Slide ${i + 1}: ${s.title}\n${s.bullets.map((b) => `- ${b}`).join('\n')}${s.speakerNotes ? `\n_Speaker Notes:_ ${s.speakerNotes}` : ''}`)
        .join('\n\n');
      void onSaveToNotes({
        id: `pres_note_${Date.now().toString(36)}`,
        uid: profile.uid,
        title: `Slides · ${entry.name}`,
        subject,
        chapter: entry.name,
        type: 'summary',
        content,
      });
    }
  };

  const handleExportHtml = () => {
    const slidesHtml = slides
      .map(
        (s, i) => `
      <section class="slide">
        <div class="meta">Slide ${i + 1} / ${slides.length} · ${escapeHtml(subject)}</div>
        <h1>${escapeHtml(s.title)}</h1>
        <ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
        ${s.speakerNotes ? `<p class="notes"><strong>Notes:</strong> ${escapeHtml(s.speakerNotes)}</p>` : ''}
      </section>`
      )
      .join('\n');
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"/><title>${escapeHtml(deckName)}</title><style>body{margin:0;font-family:system-ui,sans-serif;background:#070B16;color:#f8fafc;padding:24px}.slide{max-width:960px;margin:0 auto 24px;padding:40px;border-radius:20px;background:#0f172a;border:1px solid #334155;page-break-after:always}.meta{font-size:12px;color:#818cf8;margin-bottom:12px;text-transform:uppercase;letter-spacing:.08em}h1{font-size:32px;margin:0 0 20px}ul{font-size:19px;line-height:1.7}li{margin-bottom:10px}.notes{margin-top:24px;padding-top:14px;border-top:1px solid #1e293b;font-size:13px;color:#94a3b8}@media print{body{background:#fff;color:#0f172a}.slide{background:#fff;border-color:#cbd5e1}}</style></head><body>${slidesHtml}</body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${deckName.replace(/[^a-z0-9_-]/gi, '_').slice(0, 48) || 'presentation'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (presenting && activeSlide) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/95 flex flex-col p-6">
        <div className="flex items-center justify-between text-xs text-slate-300 mb-4">
          <span>
            {deckName} · Slide {activeIdx + 1} / {slides.length}
          </span>
          <button
            type="button"
            onClick={() => setPresenting(false)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-white cursor-pointer"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            Exit Fullscreen
          </button>
        </div>
        <div className={`flex-1 rounded-3xl border p-8 sm:p-14 flex flex-col justify-center ${themeStyle.bg} ${themeStyle.border}`}>
          <div className={`text-xs font-semibold uppercase tracking-widest mb-3 ${themeStyle.accent}`}>
            {subject} · Class {profile.classLevel}
          </div>
          <h1 className={`font-display text-3xl sm:text-5xl font-bold mb-8 ${themeStyle.text}`}>
            {activeSlide.title}
          </h1>
          <ul className={`space-y-4 text-lg sm:text-2xl list-disc pl-7 ${themeStyle.bullet}`}>
            {activeSlide.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
          {activeSlide.speakerNotes && (
            <p className="mt-10 text-xs sm:text-sm text-slate-400 border-t border-white/10 pt-4">
              Speaker Notes: {activeSlide.speakerNotes}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between mt-4">
          <button
            type="button"
            disabled={activeIdx === 0}
            onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 px-4 py-2 text-sm text-white cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <button
            type="button"
            disabled={activeIdx >= slides.length - 1}
            onClick={() => setActiveIdx((i) => Math.min(slides.length - 1, i + 1))}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 px-4 py-2 text-sm text-white cursor-pointer"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            value={topicPrompt}
            onChange={(e) => setTopicPrompt(e.target.value)}
            placeholder="Topic (e.g., Ohm's Law & Parallel Circuits)"
            className="md:col-span-5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm"
          />
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="md:col-span-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm"
          >
            {(profile.subjects.length ? profile.subjects : ['Science', 'Mathematics', 'English', 'Social Studies']).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as keyof typeof DECK_THEMES)}
            className="md:col-span-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm"
          >
            {Object.entries(DECK_THEMES).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <button
            type="button"
            disabled={generating}
            onClick={() => void handleGenerate()}
            className="md:col-span-3 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {generating ? 'Generating...' : 'Generate with AI'}
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={deckName}
              onChange={(e) => setDeckName(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium"
              aria-label="Deck title"
            />
            <button type="button" onClick={handleAddSlide} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Add Slide
            </button>
            <button type="button" onClick={handleSaveDeck} className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 cursor-pointer">
              <Save className="w-3.5 h-3.5" /> Save Deck
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setPresenting(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-1.5 text-xs font-semibold cursor-pointer">
              <Maximize2 className="w-3.5 h-3.5" /> Present
            </button>
            <button type="button" onClick={handleExportHtml} className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/50 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer">
              <Download className="w-3.5 h-3.5" /> Export HTML
            </button>
          </div>
        </div>
        {notice && <p className="text-xs text-indigo-600 dark:text-indigo-300 font-medium">{notice}</p>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-3 space-y-2 max-h-[480px] overflow-y-auto pr-1">
          {slides.map((s, idx) => (
            <div
              key={s.id}
              onClick={() => setActiveIdx(idx)}
              className={`rounded-xl border p-3 cursor-pointer transition-colors ${
                idx === activeIdx
                  ? 'border-indigo-500 bg-indigo-500/10'
                  : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 hover:border-indigo-400/50'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                <span>Slide {idx + 1}</span>
                {slides.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSlide(idx);
                    }}
                    className="text-rose-500 hover:text-rose-400 cursor-pointer"
                    aria-label="Delete slide"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">{s.title}</div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-9 space-y-4">
          {activeSlide && (
            <>
              <div className={`rounded-2xl border p-6 sm:p-10 min-h-[260px] flex flex-col justify-center ${themeStyle.bg} ${themeStyle.border}`}>
                <div className={`text-[11px] font-semibold uppercase tracking-widest mb-2 ${themeStyle.accent}`}>
                  {subject} · Slide {activeIdx + 1} of {slides.length}
                </div>
                <h2 className={`font-display text-2xl sm:text-3xl font-bold mb-4 ${themeStyle.text}`}>
                  {activeSlide.title}
                </h2>
                <ul className={`list-disc pl-6 space-y-2 text-sm sm:text-base ${themeStyle.bullet}`}>
                  {activeSlide.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
              <div className="ss-glass-panel rounded-2xl p-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Slide Title</label>
                  <input
                    type="text"
                    value={activeSlide.title}
                    onChange={(e) => updateActiveSlide({ title: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Bullet Points (one per line)</label>
                  <textarea
                    rows={4}
                    value={activeSlide.bullets.join('\n')}
                    onChange={(e) =>
                      updateActiveSlide({
                        bullets: e.target.value.split('\n').slice(0, 8),
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Speaker Notes</label>
                  <textarea
                    rows={2}
                    value={activeSlide.speakerNotes}
                    onChange={(e) => updateActiveSlide({ speakerNotes: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {savedDecks.length > 0 && (
        <div className="ss-glass-panel rounded-2xl p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Saved Presentations</h3>
          <div className="flex flex-wrap gap-2">
            {savedDecks.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setDeckName(d.name);
                  setSubject(d.subject);
                  setTheme(d.theme);
                  setSlides(d.slides);
                  setActiveIdx(0);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:border-indigo-500 cursor-pointer"
              >
                {d.name} ({d.slides.length} slides)
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
