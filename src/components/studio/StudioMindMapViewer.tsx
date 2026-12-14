import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Expand,
  Lightbulb,
  Maximize2,
  Minimize2,
  Sigma,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { FormattedStudyText } from '../FormattedStudyText';
import type { StudioMindMapData, StudioMindMapNode } from '../../types/studySphere';

interface StudioMindMapViewerProps {
  mindMap: StudioMindMapData;
}

const NODE_BADGE_STYLE: Record<
  StudioMindMapNode['nodeType'],
  { bg: string; border: string; label: string }
> = {
  root: {
    bg: 'bg-indigo-600 text-white',
    border: 'border-indigo-500 shadow-indigo-500/20',
    label: 'Chapter Core',
  },
  concept: {
    bg: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    border: 'border-sky-500/40',
    label: 'Concept',
  },
  subtopic: {
    bg: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
    border: 'border-violet-500/40',
    label: 'Subtopic',
  },
  definition: {
    bg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-500/40',
    label: 'Definition',
  },
  formula: {
    bg: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    border: 'border-amber-500/40',
    label: 'Formula',
  },
  example: {
    bg: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
    border: 'border-rose-500/40',
    label: 'Example',
  },
};

function collectAllNodeIds(node: StudioMindMapNode, depth = 0, out: Record<string, boolean> = {}) {
  if (node.children && node.children.length > 0) {
    out[node.id] = depth < 2;
    node.children.forEach((child) => collectAllNodeIds(child, depth + 1, out));
  }
  return out;
}

export const StudioMindMapViewer: React.FC<StudioMindMapViewerProps> = ({ mindMap }) => {
  const [zoom, setZoom] = useState(1);
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>(() =>
    collectAllNodeIds(mindMap.root)
  );
  const [selectedNode, setSelectedNode] = useState<StudioMindMapNode>(mindMap.root);

  const toggleExpand = (id: string) => {
    setExpandedMap((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }));
  };

  const setAllExpanded = (open: boolean) => {
    const next: Record<string, boolean> = {};
    const walk = (n: StudioMindMapNode) => {
      if (n.children && n.children.length > 0) {
        next[n.id] = n.nodeType === 'root' ? true : open;
        n.children.forEach(walk);
      }
    };
    walk(mindMap.root);
    setExpandedMap(next);
  };

  const renderBranch = (node: StudioMindMapNode, depth = 0): React.ReactNode => {
    const style = NODE_BADGE_STYLE[node.nodeType] || NODE_BADGE_STYLE.concept;
    const hasChildren = Boolean(node.children && node.children.length > 0);
    const isExpanded = expandedMap[node.id] ?? depth < 2;
    const isSelected = selectedNode?.id === node.id;

    return (
      <div key={node.id} className={depth > 0 ? 'relative pl-5 sm:pl-7 mt-2.5' : 'space-y-2'}>
        {depth > 0 && (
          <span
            aria-hidden="true"
            className="absolute left-2 top-0 bottom-0 w-px bg-indigo-500/25 dark:bg-indigo-400/25"
          />
        )}
        {depth > 0 && (
          <span
            aria-hidden="true"
            className="absolute left-2 top-5 w-3 sm:w-5 h-px bg-indigo-500/35 dark:bg-indigo-400/35"
          />
        )}

        <div
          className={`rounded-xl border p-3 transition-all shadow-sm ${
            node.nodeType === 'root'
              ? 'bg-gradient-to-br from-indigo-600/15 via-sky-500/10 to-transparent border-indigo-500/50'
              : isSelected
                ? 'bg-indigo-500/10 border-indigo-500 ring-1 ring-indigo-500/40'
                : `bg-white/90 dark:bg-slate-900/80 ${style.border} hover:border-indigo-400`
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => setSelectedNode(node)}
              className="text-left flex-1 min-w-0 cursor-pointer"
            >
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${style.bg}`}>
                  {style.label}
                </span>
                {node.relationshipLabel && depth > 0 && (
                  <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 italic">
                    ↳ {node.relationshipLabel}
                  </span>
                )}
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                <FormattedStudyText inline content={node.label} />
              </div>
              {node.formula && (
                <div className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 font-mono text-[11px] text-amber-800 dark:text-amber-200">
                  <Sigma className="w-3 h-3 shrink-0" />
                  <FormattedStudyText inline content={node.formula} />
                </div>
              )}
            </button>

            {hasChildren && (
              <button
                type="button"
                onClick={() => toggleExpand(node.id)}
                aria-label={isExpanded ? 'Collapse branch' : 'Expand branch'}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="space-y-2">
            {node.children!.map((child) => renderBranch(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 px-3 py-2">
        <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 truncate">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
          <span className="truncate">{mindMap.title}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(2))))}
            title="Zoom out"
            className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300 min-w-[38px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(2))))}
            title="Zoom in"
            className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            title="Reset zoom"
            className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Expand className="w-3 h-3 inline mr-1" />
            100%
          </button>
          <button
            type="button"
            onClick={() => setAllExpanded(true)}
            title="Expand all branches"
            className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Maximize2 className="w-3 h-3 inline mr-1" />
            Expand
          </button>
          <button
            type="button"
            onClick={() => setAllExpanded(false)}
            title="Collapse branches"
            className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Minimize2 className="w-3 h-3 inline mr-1" />
            Collapse
          </button>
        </div>
      </div>

      {/* Selected Node Detail Card */}
      {selectedNode && (
        <div className="rounded-xl border border-indigo-500/35 bg-indigo-500/8 p-3.5 space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-indigo-700 dark:text-indigo-200 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              {selectedNode.label}
            </span>
            {selectedNode.sourceRef && (
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                Source: {selectedNode.sourceRef}
              </span>
            )}
          </div>
          <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
            <FormattedStudyText inline content={selectedNode.summary} />
          </p>
          {selectedNode.formula && (
            <div className="font-mono text-xs text-amber-800 dark:text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1.5">
              Formula: <FormattedStudyText inline content={selectedNode.formula} />
            </div>
          )}
          {selectedNode.example && (
            <div className="text-emerald-800 dark:text-emerald-200 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                <strong>Example:</strong> <FormattedStudyText inline content={selectedNode.example} />
              </span>
            </div>
          )}
        </div>
      )}

      {/* Zoomable Interactive Tree Canvas */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 max-h-[520px] overflow-auto">
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
            width: `${Math.round(100 / zoom)}%`,
          }}
        >
          {renderBranch(mindMap.root, 0)}
        </div>
      </div>
    </div>
  );
};
