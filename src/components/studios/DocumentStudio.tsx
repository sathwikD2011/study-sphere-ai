import React, { useEffect, useState } from 'react';
import { Download, Printer, Save, Sparkles } from 'lucide-react';
import { postAiJson } from '../../lib/aiClient';
import { FormattedStudyText } from '../FormattedStudyText';
import type { StudyNote, UserProfile } from '../../types/studySphere';

interface SavedDocument {
  id: string;
  title: string;
  docType: string;
  subject: string;
  body: string;
  updatedAt: number;
}

const DOC_TEMPLATES: Record<string, string> = {
  'Revision Sheet': '# Topic Revision Sheet\n\n## Core Definitions\n- \n\n## Important Formulas\n- \n\n## Quick Exam Tips\n- ',
  'Lab Report': '# Science Lab Report\n\n## Aim\n\n## Apparatus Required\n\n## Procedure\n1. \n\n## Observation & Result\n\n## Conclusion\n',
  'Essay': '# Essay Title\n\n## Introduction\n\n## Key Arguments\n\n## Conclusion\n',
  'Lesson Plan (Teacher)': '# Lesson Plan\n\n## Learning Objectives\n- \n\n## Teaching Steps (40 min)\n1. Warm-up\n2. Core Concept\n3. Practice Activity\n\n## Homework & Assessment\n',
};

export const DocumentStudio: React.FC<{
  profile: UserProfile;
  onSaveToNotes?: (note: StudyNote) => Promise<void> | void;
}> = ({ profile, onSaveToNotes }) => {
  const storageKey = `ss_studio_docs_${profile.uid}`;
  const [savedDocs, setSavedDocs] = useState<SavedDocument[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as SavedDocument[]) : [];
    } catch {
      return [];
    }
  });
  const [title, setTitle] = useState('My Study Document');
  const [docType, setDocType] = useState('Revision Sheet');
  const [subject, setSubject] = useState(profile.subjects[0] || 'Science');
  const [body, setBody] = useState(DOC_TEMPLATES['Revision Sheet']);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(savedDocs.slice(0, 20)));
    } catch {
      // Ignore quota errors
    }
  }, [savedDocs, storageKey]);

  const handleAiAssist = async (action: 'draft' | 'polish') => {
    const requestText =
      action === 'draft'
        ? `Write a clean, well-structured Markdown ${docType} on "${prompt.trim() || title}" for Class ${profile.classLevel} ${subject} (${profile.board}). Include headings and bullet points.`
        : `Polish, fix grammar, and improve academic clarity of this ${docType} while keeping Markdown formatting:\n\n${body.slice(0, 2000)}`;
    setLoading(true);
    setNotice(null);
    try {
      const res = await postAiJson<{ reply: string }>('/api/ai/tutor', {
        message: requestText,
        classLevel: profile.classLevel,
        board: profile.board,
        language: profile.preferredLanguage,
        subject,
        mode: 'explain',
        agentRole: 'study',
      });
      if (res.reply) {
        setBody(res.reply);
        if (action === 'draft' && prompt.trim()) setTitle(prompt.trim().slice(0, 64));
        setNotice(action === 'draft' ? 'AI draft created.' : 'Document polished by AI.');
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to reach AI right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    const entry: SavedDocument = {
      id: `doc_${Date.now()}`,
      title: title.trim() || 'Untitled Document',
      docType,
      subject,
      body,
      updatedAt: Date.now(),
    };
    setSavedDocs((prev) => [entry, ...prev].slice(0, 20));
    setNotice('Saved to your Document Library.');
    if (onSaveToNotes) {
      void onSaveToNotes({
        id: `doc_note_${Date.now().toString(36)}`,
        uid: profile.uid,
        title: `${docType} · ${entry.title}`,
        subject,
        chapter: entry.title,
        type: 'summary',
        content: body,
      });
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([`${title}\n${subject} · ${docType}\n\n${body}`], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9_-]/gi, '_').slice(0, 48) || 'document'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="ss-glass-panel rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Topic for AI draft (e.g., Acids, Bases & Salts Lab Report)"
            className="md:col-span-5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
          />
          <select
            value={docType}
            onChange={(e) => {
              const next = e.target.value;
              setDocType(next);
              if (!body.trim() || Object.values(DOC_TEMPLATES).includes(body)) {
                setBody(DOC_TEMPLATES[next] || '');
              }
            }}
            className="md:col-span-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            {Object.keys(DOC_TEMPLATES).map((k) => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleAiAssist('draft')}
            className="md:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> {loading ? 'Writing...' : 'AI Draft'}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleAiAssist('polish')}
            className="md:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-400/50 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer"
          >
            Polish
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold"
              aria-label="Document title"
            />
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
            >
              {(profile.subjects.length ? profile.subjects : ['Science', 'Mathematics', 'English']).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleSave} className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 cursor-pointer">
              <Save className="w-3.5 h-3.5" /> Save
            </button>
            <button type="button" onClick={handleDownloadTxt} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer">
              <Download className="w-3.5 h-3.5" /> Export .MD
            </button>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-1.5 text-xs font-semibold cursor-pointer">
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </button>
          </div>
        </div>
        {notice && <p className="text-xs text-indigo-600 dark:text-indigo-300 font-medium">{notice}</p>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="ss-glass-panel rounded-2xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Editor (Markdown)</div>
          <textarea
            rows={16}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-3 text-sm font-mono leading-relaxed"
          />
        </div>
        <div className="ss-glass-panel rounded-2xl p-5 overflow-y-auto max-h-[460px]">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Live Formatted Preview</div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-1">{title}</h2>
          <p className="text-xs text-slate-500 mb-4">{subject} · {docType} · Class {profile.classLevel}</p>
          <FormattedStudyText content={body} />
        </div>
      </div>

      {savedDocs.length > 0 && (
        <div className="ss-glass-panel rounded-2xl p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Saved Documents</h3>
          <div className="flex flex-wrap gap-2">
            {savedDocs.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setTitle(d.title);
                  setDocType(d.docType);
                  setSubject(d.subject);
                  setBody(d.body);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:border-indigo-500 cursor-pointer"
              >
                {d.title} ({d.docType})
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
