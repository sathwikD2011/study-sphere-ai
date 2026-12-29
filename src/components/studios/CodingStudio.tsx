import React, { useEffect, useState } from 'react';
import { Download, Play, Save, Sparkles } from 'lucide-react';
import { postAiJson } from '../../lib/aiClient';
import { FormattedStudyText } from '../FormattedStudyText';
import type { UserProfile } from '../../types/studySphere';

interface SavedSnippet {
  id: string;
  name: string;
  code: string;
}

const STARTER_TEMPLATES: Record<string, string> = {
  'Physics Calculator (HTML/JS)': `<!doctype html>
<html>
<head>
  <style>
    body { font-family: system-ui; background: #0f172a; color: #f8fafc; padding: 20px; }
    input, button { padding: 8px 12px; border-radius: 8px; border: 1px solid #334155; }
    button { background: #6366f1; color: white; cursor: pointer; font-weight: 600; }
  </style>
</head>
<body>
  <h2>Ohm's Law Calculator (V = I × R)</h2>
  <label>Current (A): <input id="i" type="number" value="2" /></label><br/><br/>
  <label>Resistance (Ω): <input id="r" type="number" value="5" /></label><br/><br/>
  <button onclick="calc()">Calculate Voltage</button>
  <h3 id="out"></h3>
  <script>
    function calc() {
      const i = Number(document.getElementById('i').value);
      const r = Number(document.getElementById('r').value);
      document.getElementById('out').textContent = 'Voltage = ' + (i * r) + ' Volts';
    }
    calc();
  </script>
</body>
</html>`,
  'Prime Number Checker': `<!doctype html>
<html>
<body style="font-family:system-ui;background:#0f172a;color:#f8fafc;padding:20px;">
  <h2>Prime Number Checker</h2>
  <input id="n" type="number" value="17" style="padding:8px;border-radius:8px;" />
  <button onclick="check()" style="padding:8px 14px;border-radius:8px;background:#10b981;color:#fff;border:none;">Check</button>
  <p id="res"></p>
  <script>
    function isPrime(num) {
      if (num < 2) return false;
      for (let i = 2; i <= Math.sqrt(num); i++) if (num % i === 0) return false;
      return true;
    }
    function check() {
      const v = Number(document.getElementById('n').value);
      document.getElementById('res').textContent = v + (isPrime(v) ? ' is Prime!' : ' is Composite.');
    }
    check();
  </script>
</body>
</html>`,
};

export const CodingStudio: React.FC<{ profile: UserProfile }> = ({ profile }) => {
  const storageKey = `ss_studio_code_${profile.uid}`;
  const [savedSnippets, setSavedSnippets] = useState<SavedSnippet[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as SavedSnippet[]) : [];
    } catch {
      return [];
    }
  });
  const [name, setName] = useState('Ohms Law Calculator');
  const [code, setCode] = useState(STARTER_TEMPLATES['Physics Calculator (HTML/JS)']);
  const [previewSrc, setPreviewSrc] = useState(STARTER_TEMPLATES['Physics Calculator (HTML/JS)']);
  const [aiReply, setAiReply] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(savedSnippets.slice(0, 20)));
    } catch {
      // Ignore quota errors
    }
  }, [savedSnippets, storageKey]);

  const handleAskAi = async (mode: 'explain' | 'improve') => {
    setLoadingAi(true);
    setNotice(null);
    try {
      const res = await postAiJson<{ reply: string }>('/api/ai/tutor', {
        message:
          mode === 'explain'
            ? `Explain this HTML/JS code step by step in beginner-friendly language for a Class ${profile.classLevel} student:\n\n\`\`\`html\n${code.slice(0, 1800)}\n\`\`\``
            : `Review this HTML/JS code for bugs and suggest 3 concise improvements for a Class ${profile.classLevel} student:\n\n\`\`\`html\n${code.slice(0, 1800)}\n\`\`\``,
        classLevel: profile.classLevel,
        board: profile.board,
        language: profile.preferredLanguage,
        subject: 'Computer Science',
        mode: 'explain',
        agentRole: 'coding',
      });
      setAiReply(res.reply || '');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to reach AI Coding Mentor.');
    } finally {
      setLoadingAi(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.replace(/[^a-z0-9_-]/gi, '_').slice(0, 40) || 'project'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="ss-glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold"
            aria-label="Project name"
          />
          <select
            onChange={(e) => {
              const tpl = STARTER_TEMPLATES[e.target.value];
              if (tpl) {
                setName(e.target.value);
                setCode(tpl);
                setPreviewSrc(tpl);
              }
            }}
            defaultValue=""
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
          >
            <option value="" disabled>Load Template...</option>
            {Object.keys(STARTER_TEMPLATES).map((k) => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewSrc(code)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> Run Code
          </button>
          <button
            type="button"
            disabled={loadingAi}
            onClick={() => void handleAskAi('explain')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> {loadingAi ? 'Thinking...' : 'AI Explain'}
          </button>
          <button
            type="button"
            disabled={loadingAi}
            onClick={() => void handleAskAi('improve')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/50 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer"
          >
            Debug
          </button>
          <button
            type="button"
            onClick={() => {
              setSavedSnippets((prev) => [{ id: `code_${Date.now()}`, name, code }, ...prev].slice(0, 20));
              setNotice('Project saved locally.');
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> .HTML
          </button>
        </div>
      </div>

      {notice && <p className="text-xs text-indigo-600 dark:text-indigo-300 font-medium">{notice}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="ss-glass-panel rounded-2xl p-3">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Code Editor (HTML / CSS / JS)</div>
          <textarea
            rows={18}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 text-emerald-200 p-3.5 text-xs font-mono leading-relaxed"
          />
        </div>
        <div className="ss-glass-panel rounded-2xl p-3 flex flex-col">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Sandboxed Live Output</div>
          <iframe
            title="Study Sphere Coding Preview"
            sandbox="allow-scripts"
            srcDoc={previewSrc}
            className="w-full flex-1 min-h-[380px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950"
          />
        </div>
      </div>

      {aiReply && (
        <div className="ss-glass-panel rounded-2xl p-5 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-500">AI Coding Mentor</div>
          <FormattedStudyText content={aiReply} />
        </div>
      )}

      {savedSnippets.length > 0 && (
        <div className="ss-glass-panel rounded-2xl p-4 flex flex-wrap gap-2 items-center">
          <span className="text-xs font-semibold text-slate-500">Saved Projects:</span>
          {savedSnippets.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setName(s.name);
                setCode(s.code);
                setPreviewSrc(s.code);
              }}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-medium hover:border-indigo-500 cursor-pointer"
            >
              {s.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
