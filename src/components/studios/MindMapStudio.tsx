import React, { useEffect, useState } from 'react';
import { BookmarkPlus, Download, Pencil, Plus, Save, Sparkles, Trash2, ZoomIn, ZoomOut } from 'lucide-react';
import { postAiJson } from '../../lib/aiClient';
import type { StudyNote, UserProfile } from '../../types/studySphere';

interface MindNode {
  id: string;
  label: string;
  parentId: string | null;
}

interface SavedMindMap {
  id: string;
  title: string;
  nodes: MindNode[];
}

export const MindMapStudio: React.FC<{
  profile: UserProfile;
  onSaveNote?: (note: StudyNote) => Promise<void>;
}> = ({ profile, onSaveNote }) => {
  const storageKey = `ss_studio_mindmaps_${profile.uid}`;
  const [savedMaps, setSavedMaps] = useState<SavedMindMap[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as SavedMindMap[]) : [];
    } catch {
      return [];
    }
  });
  const [title, setTitle] = useState('Electricity');
  const [nodes, setNodes] = useState<MindNode[]>([
    { id: 'root', label: 'Electricity', parentId: null },
    { id: 'n1', label: 'Ohm’s Law (V = IR)', parentId: 'root' },
    { id: 'n2', label: 'Series vs Parallel Circuits', parentId: 'root' },
    { id: 'n3', label: 'Electric Power (P = VI)', parentId: 'root' },
    { id: 'n4', label: 'Heating Effect (H = I²Rt)', parentId: 'root' },
  ]);
  const [selectedId, setSelectedId] = useState('root');
  const [newNodeLabel, setNewNodeLabel] = useState('');
  const [editNodeLabel, setEditNodeLabel] = useState('Electricity');
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const sel = nodes.find((n) => n.id === selectedId);
    if (sel) setEditNodeLabel(sel.label);
  }, [selectedId, nodes]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(savedMaps.slice(0, 16)));
    } catch {
      // Ignore storage quota
    }
  }, [savedMaps, storageKey]);

  const handleGenerateAi = async () => {
    const clean = title.trim();
    if (!clean) {
      setNotice('Enter a chapter or topic first.');
      return;
    }
    setLoading(true);
    setNotice(null);
    try {
      const res = await postAiJson<{ reply: string }>('/api/ai/tutor', {
        message: `Create a mind map for "${clean}" (Class ${profile.classLevel} ${profile.board}). Reply ONLY with a JSON array of nodes like [{"id":"root","label":"${clean}","parentId":null},{"id":"b1","label":"Subtopic","parentId":"root"},...]. Include 1 root node, 4-5 main branches, and 2 sub-concepts under key branches (max 14 nodes total).`,
        classLevel: profile.classLevel,
        board: profile.board,
        language: profile.preferredLanguage,
        subject: profile.subjects[0] || 'Science',
        mode: 'explain',
      });
      const match = (res.reply || '').match(/\[[\s\S]*\]/);
      if (match) {
        const parsed = JSON.parse(match[0]) as Array<{ id?: string; label?: string; parentId?: string | null }>;
        if (Array.isArray(parsed) && parsed.length > 0) {
          const safe = parsed.slice(0, 16).map((n, i) => ({
            id: String(n.id || `n_${i}`),
            label: String(n.label || `Concept ${i + 1}`).slice(0, 42),
            parentId: i === 0 ? null : n.parentId || 'root',
          }));
          setNodes(safe);
          setSelectedId(safe[0].id);
          setNotice(`Generated ${safe.length} connected mind-map nodes.`);
        }
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to generate mind map right now.');
    } finally {
      setLoading(false);
    }
  };

  // Radial layout calculation
  const cx = 460;
  const cy = 260;
  const rootNode = nodes.find((n) => n.parentId === null) || nodes[0];
  const primary = nodes.filter((n) => n.parentId === rootNode?.id);
  const coords = new Map<string, { x: number; y: number }>();
  if (rootNode) coords.set(rootNode.id, { x: cx, y: cy });

  primary.forEach((p, idx) => {
    const angle = (idx / Math.max(1, primary.length)) * Math.PI * 2 - Math.PI / 2;
    const px = cx + Math.cos(angle) * 195;
    const py = cy + Math.sin(angle) * 145;
    coords.set(p.id, { x: px, y: py });
    const children = nodes.filter((c) => c.parentId === p.id);
    children.forEach((c, cIdx) => {
      const spread = (cIdx - (children.length - 1) / 2) * 0.42;
      const ca = angle + spread;
      coords.set(c.id, { x: px + Math.cos(ca) * 135, y: py + Math.sin(ca) * 95 });
    });
  });

  const handleAddNode = () => {
    const label = newNodeLabel.trim();
    if (!label) return;
    const id = `n_${Date.now()}`;
    setNodes((prev) => [...prev, { id, label: label.slice(0, 42), parentId: selectedId || rootNode?.id || null }]);
    setNewNodeLabel('');
  };

  const handleRenameSelected = () => {
    const clean = editNodeLabel.trim();
    if (!clean) return;
    setNodes((prev) =>
      prev.map((n) => (n.id === selectedId ? { ...n, label: clean.slice(0, 42) } : n))
    );
    setNotice(`Renamed node to "${clean.slice(0, 42)}".`);
  };

  const handleSaveToLibrary = async () => {
    if (!onSaveNote) return;
    const renderBranch = (parentId: string | null, depth: number): string[] => {
      return nodes
        .filter((n) => n.parentId === parentId)
        .flatMap((n) => [
          `${'  '.repeat(depth)}- ${n.label}`,
          ...renderBranch(n.id, depth + 1),
        ]);
    };
    const root = nodes.find((n) => n.parentId === null) || nodes[0];
    const outline = root
      ? [`# ${title.trim() || root.label} (Mind Map)`, '', `- **${root.label}**`, ...renderBranch(root.id, 1)].join('\n')
      : `# ${title.trim() || 'Mind Map'}`;
    try {
      await onSaveNote({
        id: `mm_note_${Date.now()}`,
        uid: profile.uid,
        title: `Mind Map · ${title.trim() || 'Concept Map'}`,
        subject: profile.subjects[0] || 'General Studies',
        chapter: title.trim() || undefined,
        type: 'note',
        content: outline,
      });
      setNotice('Mind map outline saved to your Personal Library.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to save to Personal Library.');
    }
  };

  const handleExportSvg = () => {
    const svgEl = document.getElementById('ss-mindmap-svg');
    if (!svgEl) return;
    const blob = new Blob([svgEl.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9_-]/gi, '_').slice(0, 40) || 'mindmap'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="ss-glass-panel rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap gap-2.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Chapter title"
            className="flex-1 min-w-[200px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGenerateAi()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> {loading ? 'Mapping...' : 'Generate with AI'}
          </button>
          <button type="button" onClick={() => setZoom((z) => Math.min(1.6, z + 0.15))} className="rounded-xl border border-slate-300 dark:border-slate-700 p-2 cursor-pointer" aria-label="Zoom in">
            <ZoomIn className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))} className="rounded-xl border border-slate-300 dark:border-slate-700 p-2 cursor-pointer" aria-label="Zoom out">
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setSavedMaps((prev) => [{ id: `mm_${Date.now()}`, title, nodes }, ...prev].slice(0, 16));
              setNotice('Mind map saved locally.');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save
          </button>
          <button type="button" onClick={handleExportSvg} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-2 text-xs font-semibold cursor-pointer">
            <Download className="w-3.5 h-3.5" /> SVG
          </button>
          {onSaveNote && (
            <button
              type="button"
              onClick={() => void handleSaveToLibrary()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200 cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5" /> Library
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={editNodeLabel}
            onChange={(e) => setEditNodeLabel(e.target.value)}
            placeholder="Edit selected node label..."
            className="flex-1 min-w-[180px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
          />
          <button type="button" onClick={handleRenameSelected} className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300 cursor-pointer">
            <Pencil className="w-3.5 h-3.5" /> Update Label
          </button>
          <input
            type="text"
            value={newNodeLabel}
            onChange={(e) => setNewNodeLabel(e.target.value)}
            placeholder="Add branch under selected node..."
            className="flex-1 min-w-[180px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
          />
          <button type="button" onClick={handleAddNode} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add Node
          </button>
          {selectedId !== rootNode?.id && (
            <button
              type="button"
              onClick={() => {
                setNodes((prev) => prev.filter((n) => n.id !== selectedId && n.parentId !== selectedId));
                setSelectedId(rootNode?.id || 'root');
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs font-semibold text-rose-500 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete Selected
            </button>
          )}
        </div>
        {notice && <p className="text-xs text-indigo-600 dark:text-indigo-300 font-medium">{notice}</p>}
      </div>

      <div className="ss-glass-panel ss-surface-mindmap rounded-2xl p-3 overflow-auto">
        <svg
          id="ss-mindmap-svg"
          viewBox="0 0 920 520"
          className="w-full h-[460px] rounded-xl bg-transparent"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
        >
          {nodes.map((node) => {
            if (!node.parentId) return null;
            const from = coords.get(node.parentId);
            const to = coords.get(node.id);
            if (!from || !to) return null;
            return (
              <line
                key={`e_${node.id}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="#6366F1"
                strokeOpacity={0.65}
                strokeWidth={2.5}
              />
            );
          })}
          {nodes.map((node) => {
            const pt = coords.get(node.id);
            if (!pt) return null;
            const isRoot = node.parentId === null;
            const isSel = node.id === selectedId;
            return (
              <g key={node.id} onClick={() => setSelectedId(node.id)} className="cursor-pointer">
                <rect
                  x={pt.x - (isRoot ? 90 : 76)}
                  y={pt.y - 20}
                  width={isRoot ? 180 : 152}
                  height={40}
                  rx={12}
                  fill={isRoot ? '#4F46E5' : isSel ? '#0EA5E9' : '#1E293B'}
                  stroke={isSel ? '#38BDF8' : '#6366F1'}
                  strokeWidth={isSel ? 3 : 1.5}
                />
                <text
                  x={pt.x}
                  y={pt.y + 5}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={isRoot ? 13 : 11}
                  fontWeight={isRoot ? '700' : '600'}
                  fontFamily="system-ui, sans-serif"
                >
                  {node.label.length > 22 ? `${node.label.slice(0, 21)}…` : node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {savedMaps.length > 0 && (
        <div className="ss-glass-panel rounded-2xl p-4 flex flex-wrap gap-2 items-center">
          <span className="text-xs font-semibold text-slate-500">Saved Maps:</span>
          {savedMaps.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setTitle(m.title);
                setNodes(m.nodes);
                setSelectedId(m.nodes[0]?.id || 'root');
              }}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-medium hover:border-indigo-500 cursor-pointer"
            >
              {m.title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
