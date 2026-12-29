import React, { useEffect, useRef, useState } from 'react';
import { Download, Plus, Save, Sparkles, Trash2 } from 'lucide-react';
import { postAiJson } from '../../lib/aiClient';
import type { UserProfile } from '../../types/studySphere';

interface DesignElement {
  id: string;
  kind: 'title' | 'body' | 'badge';
  text: string;
  x: number;
  y: number;
  color: string;
  fontSize: number;
}

interface SavedPoster {
  id: string;
  name: string;
  bgColor: string;
  accentColor: string;
  elements: DesignElement[];
}

const POSTER_PRESETS = [
  { name: 'Cosmic Night', bg: '#0B1120', accent: '#6366F1' },
  { name: 'Science Lab', bg: '#052E2B', accent: '#10B981' },
  { name: 'Solar Gold', bg: '#1F1307', accent: '#F59E0B' },
  { name: 'Clean Paper', bg: '#F8FAFC', accent: '#4F46E5' },
];

export const GraphicDesignStudio: React.FC<{ profile: UserProfile }> = ({ profile }) => {
  const storageKey = `ss_studio_designs_${profile.uid}`;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [savedPosters, setSavedPosters] = useState<SavedPoster[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as SavedPoster[]) : [];
    } catch {
      return [];
    }
  });
  const [posterName, setPosterName] = useState('Study Concept Poster');
  const [bgColor, setBgColor] = useState('#0B1120');
  const [accentColor, setAccentColor] = useState('#6366F1');
  const [topicPrompt, setTopicPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [elements, setElements] = useState<DesignElement[]>([
    { id: 'el_badge', kind: 'badge', text: `CLASS ${profile.classLevel} · STUDY SPHERE`, x: 48, y: 64, color: '#818CF8', fontSize: 18 },
    { id: 'el_title', kind: 'title', text: 'Ohm’s Law', x: 48, y: 150, color: '#FFFFFF', fontSize: 54 },
    { id: 'el_formula', kind: 'title', text: 'V = I × R', x: 48, y: 245, color: '#38BDF8', fontSize: 44 },
    {
      id: 'el_body',
      kind: 'body',
      text: 'Voltage across a conductor is directly proportional to current at constant temperature.',
      x: 48,
      y: 330,
      color: '#CBD5E1',
      fontSize: 22,
    },
  ]);
  const [selectedId, setSelectedId] = useState<string>('el_title');

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(savedPosters.slice(0, 16)));
    } catch {
      // Ignore quota errors
    }
  }, [savedPosters, storageKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);

    // Subtle geometric accent bar & glow
    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 0, w, 12);
    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    ctx.arc(w - 90, h - 80, 170, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    for (const el of elements) {
      ctx.fillStyle = el.color;
      ctx.font =
        el.kind === 'title'
          ? `700 ${el.fontSize}px system-ui, sans-serif`
          : el.kind === 'badge'
          ? `700 ${el.fontSize}px monospace`
          : `400 ${el.fontSize}px system-ui, sans-serif`;
      const maxWidth = w - el.x - 48;
      const words = el.text.split(' ');
      let line = '';
      let y = el.y;
      const lineHeight = el.fontSize * 1.3;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          ctx.fillText(line, el.x, y);
          line = word;
          y += lineHeight;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, el.x, y);
    }

    ctx.fillStyle = bgColor === '#F8FAFC' ? '#64748B' : '#94A3B8';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText('Created in Study Sphere Graphic Design Studio', 48, h - 44);
  }, [elements, bgColor, accentColor]);

  const selected = elements.find((e) => e.id === selectedId) || elements[0];

  const handleGenerateCopy = async () => {
    const clean = topicPrompt.trim();
    if (!clean) {
      setNotice('Enter a topic or formula to design.');
      return;
    }
    setGenerating(true);
    setNotice(null);
    try {
      const res = await postAiJson<{ reply: string }>('/api/ai/tutor', {
        message: `Create a punchy educational poster summary for "${clean}" (Class ${profile.classLevel} ${profile.board}). Reply ONLY with JSON: {"title":"max 5 words","highlight":"key formula or 4-word fact","body":"one clear sentence max 22 words"}.`,
        classLevel: profile.classLevel,
        board: profile.board,
        language: profile.preferredLanguage,
        subject: profile.subjects[0] || 'Science',
        mode: 'explain',
      });
      const match = (res.reply || '').match(/\{[\s\S]*\}/);
      if (match) {
        const data = JSON.parse(match[0]) as { title?: string; highlight?: string; body?: string };
        const isLight = bgColor === '#F8FAFC';
        setElements([
          { id: 'el_badge', kind: 'badge', text: `CLASS ${profile.classLevel} · QUICK REVISION`, x: 48, y: 64, color: accentColor, fontSize: 18 },
          { id: 'el_title', kind: 'title', text: String(data.title || clean).slice(0, 50), x: 48, y: 150, color: isLight ? '#0F172A' : '#FFFFFF', fontSize: 50 },
          { id: 'el_formula', kind: 'title', text: String(data.highlight || '').slice(0, 42), x: 48, y: 245, color: isLight ? accentColor : '#38BDF8', fontSize: 38 },
          { id: 'el_body', kind: 'body', text: String(data.body || res.reply).slice(0, 220), x: 48, y: 330, color: isLight ? '#334155' : '#CBD5E1', fontSize: 22 },
        ]);
        setPosterName(String(data.title || clean).slice(0, 48));
        setSelectedId('el_title');
        setNotice('AI poster copy applied! Adjust positions/colors or download PNG.');
      } else {
        setNotice('AI replied without JSON — updated body text directly.');
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to generate poster copy.');
    } finally {
      setGenerating(false);
    }
  };

  const updateSelected = (patch: Partial<DesignElement>) => {
    if (!selected) return;
    setElements((prev) => prev.map((e) => (e.id === selected.id ? { ...e, ...patch } : e)));
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${posterName.replace(/[^a-z0-9_-]/gi, '_').slice(0, 48) || 'poster'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleSave = () => {
    setSavedPosters((prev) => [
      { id: `poster_${Date.now()}`, name: posterName, bgColor, accentColor, elements },
      ...prev,
    ].slice(0, 16));
    setNotice('Poster saved locally in your Studio Library.');
  };

  return (
    <div className="space-y-5">
      <div className="ss-glass-panel rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={topicPrompt}
            onChange={(e) => setTopicPrompt(e.target.value)}
            placeholder="Design topic (e.g., Newton's Second Law or Photosynthesis)"
            className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
          />
          <button
            type="button"
            disabled={generating}
            onClick={() => void handleGenerateCopy()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {generating ? 'Designing...' : 'Generate Copy with AI'}
          </button>
          <button type="button" onClick={handleSave} className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 cursor-pointer">
            <Save className="w-3.5 h-3.5" /> Save
          </button>
          <button type="button" onClick={handleDownloadPng} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3.5 py-2 text-xs font-semibold cursor-pointer">
            <Download className="w-3.5 h-3.5" /> PNG
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-500">Presets:</span>
          {POSTER_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => {
                setBgColor(p.bg);
                setAccentColor(p.accent);
              }}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium hover:border-indigo-500 cursor-pointer"
            >
              {p.name}
            </button>
          ))}
        </div>
        {notice && <p className="text-xs text-indigo-600 dark:text-indigo-300 font-medium">{notice}</p>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 ss-glass-panel rounded-2xl p-3">
          <canvas ref={canvasRef} width={960} height={540} className="w-full h-auto rounded-xl border border-slate-200 dark:border-slate-800" />
        </div>
        <div className="lg:col-span-4 ss-glass-panel rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Layers</h3>
            <button
              type="button"
              onClick={() => {
                const id = `el_${Date.now()}`;
                setElements((prev) => [
                  ...prev,
                  { id, kind: 'body', text: 'New Study Label', x: 48, y: 420, color: '#FFFFFF', fontSize: 22 },
                ]);
                setSelectedId(id);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300 cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Text
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {elements.map((el) => (
              <button
                key={el.id}
                type="button"
                onClick={() => setSelectedId(el.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium border cursor-pointer truncate max-w-[140px] ${
                  el.id === selectedId
                    ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                    : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {el.text || el.kind}
              </button>
            ))}
          </div>
          {selected && (
            <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <textarea
                rows={2}
                value={selected.text}
                onChange={(e) => updateSelected({ text: e.target.value })}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
              />
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label>
                  X Position ({selected.x})
                  <input type="range" min={24} max={700} value={selected.x} onChange={(e) => updateSelected({ x: Number(e.target.value) })} className="w-full" />
                </label>
                <label>
                  Y Position ({selected.y})
                  <input type="range" min={40} max={490} value={selected.y} onChange={(e) => updateSelected({ y: Number(e.target.value) })} className="w-full" />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs items-center">
                <label>
                  Size ({selected.fontSize}px)
                  <input type="range" min={14} max={72} value={selected.fontSize} onChange={(e) => updateSelected({ fontSize: Number(e.target.value) })} className="w-full" />
                </label>
                <label className="flex items-center gap-2">
                  Color
                  <input type="color" value={selected.color} onChange={(e) => updateSelected({ color: e.target.value })} />
                </label>
              </div>
              {elements.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const next = elements.filter((e) => e.id !== selected.id);
                    setElements(next);
                    setSelectedId(next[0].id);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-rose-500 font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove Layer
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {savedPosters.length > 0 && (
        <div className="ss-glass-panel rounded-2xl p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Saved Posters</h3>
          <div className="flex flex-wrap gap-2">
            {savedPosters.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPosterName(p.name);
                  setBgColor(p.bgColor);
                  setAccentColor(p.accentColor);
                  setElements(p.elements);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:border-indigo-500 cursor-pointer"
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
