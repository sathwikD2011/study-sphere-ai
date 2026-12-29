import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Camera,
  CheckCircle2,
  Compass,
  FlaskConical,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type { NavSectionId, UserProfile } from '../../types/studySphere';
import {
  DISCOVERY_ITEMS,
  DISCOVERY_MISSIONS,
  DISCOVERY_STUDIOS,
  type DiscoveryItem,
  type DiscoveryStudioId,
} from '../../data/discoveryCatalog';
import {
  Discovery3DExplorer,
  type DiscoveryModelId,
} from '../discovery/Discovery3DExplorer';
import {
  EmptyState,
  MetricTile,
  PageHeader,
  SectionHeading,
  SurfaceCard,
  WorkspaceTabs,
} from '../ui/DesignSystem';

interface DiscoveryUniverseViewProps {
  profile: UserProfile;
  onNavigate: (section: NavSectionId) => void;
}

type DiscoveryTab = 'studios' | 'explorer' | 'models' | 'missions';

interface AiDiscoveryResult {
  objectName: string;
  summary: string;
  simpleExplanation: string;
  advancedExplanation: string;
  subjectConnections: Array<{ subject: string; concept: string; explanation: string }>;
  syllabusLinks: Array<{ board: string; classRange: string; chapter: string; whyItMatches: string }>;
  everydayExamples: string[];
  safeActivities: Array<{ title: string; steps: string; safetyNote: string }>;
  keyConcepts: string[];
  verificationNote?: string;
}

interface DiscoveryStore {
  version: 1;
  bookmarkedIds: string[];
  completedIds: string[];
  completedMissions: Record<string, string>; // missionId -> student reflection
  exploredStudios: DiscoveryStudioId[];
  history: Array<{ id: string; title: string; whenIso: string; source: 'studio' | 'ai' }>;
}

const STORAGE_KEY = (uid?: string) => `ss_discovery_v1_${uid || 'guest'}`;

function loadStore(uid?: string): DiscoveryStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY(uid));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1) return parsed as DiscoveryStore;
    }
  } catch {
    // ignore corrupted local storage
  }
  return {
    version: 1,
    bookmarkedIds: [],
    completedIds: [],
    completedMissions: {},
    exploredStudios: [],
    history: [],
  };
}

export const DiscoveryUniverseView: React.FC<DiscoveryUniverseViewProps> = ({
  profile,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<DiscoveryTab>('studios');
  const [store, setStore] = useState<DiscoveryStore>(() => loadStore(profile.uid));
  const [studioFilter, setStudioFilter] = useState<DiscoveryStudioId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeItem, setActiveItem] = useState<DiscoveryItem | null>(null);
  const [explanationLevel, setExplanationLevel] = useState<'simple' | 'advanced'>('simple');
  const [modelToLoad, setModelToLoad] = useState<DiscoveryModelId>('solar_system');

  // AI Discovery Explorer state
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiSubjectHint, setAiSubjectHint] = useState('');
  const [aiPhotoDataUrl, setAiPhotoDataUrl] = useState<string | null>(null);
  const [aiPhotoMime, setAiPhotoMime] = useState('image/jpeg');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiDiscoveryResult | null>(null);
  const [aiModelUsed, setAiModelUsed] = useState<string | null>(null);

  // Mission reflections draft
  const [missionDrafts, setMissionDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    setStore(loadStore(profile.uid));
  }, [profile.uid]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY(profile.uid), JSON.stringify(store));
    } catch {
      // ignore storage quota errors
    }
  }, [profile.uid, store]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DISCOVERY_ITEMS.filter((item) => {
      if (studioFilter !== 'all' && item.studio !== studioFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q)) ||
        item.keyPrinciples.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [studioFilter, searchQuery]);

  const openDiscovery = (item: DiscoveryItem) => {
    setActiveItem(item);
    setStore((prev) => ({
      ...prev,
      exploredStudios: prev.exploredStudios.includes(item.studio)
        ? prev.exploredStudios
        : [...prev.exploredStudios, item.studio],
      history: [
        { id: item.id, title: item.title, whenIso: new Date().toISOString(), source: 'studio' as const },
        ...prev.history.filter((h) => h.id !== item.id),
      ].slice(0, 20),
    }));
  };

  const toggleBookmark = (id: string) => {
    setStore((prev) => ({
      ...prev,
      bookmarkedIds: prev.bookmarkedIds.includes(id)
        ? prev.bookmarkedIds.filter((x) => x !== id)
        : [...prev.bookmarkedIds, id],
    }));
  };

  const markDiscoveryComplete = (id: string) => {
    setStore((prev) => ({
      ...prev,
      completedIds: prev.completedIds.includes(id) ? prev.completedIds : [...prev.completedIds, id],
    }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setAiError('Please select an image smaller than 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAiPhotoDataUrl(String(reader.result || ''));
      setAiPhotoMime(file.type || 'image/jpeg');
      setAiError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleExploreAi = async () => {
    if (!aiQuestion.trim() && !aiPhotoDataUrl) {
      setAiError('Type a real-world question or upload a photo of an everyday object first.');
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/discovery/explore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: aiQuestion.trim(),
          subjectHint: aiSubjectHint.trim(),
          imageBase64: aiPhotoDataUrl || undefined,
          mimeType: aiPhotoMime,
          board: profile.board || 'CBSE',
          classLevel: profile.classLevel || '10',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.discovery) {
        throw new Error(data?.error || 'Could not explore this object right now.');
      }
      setAiResult(data.discovery as AiDiscoveryResult);
      setAiModelUsed(typeof data.modelUsed === 'string' ? data.modelUsed : null);
      setStore((prev) => ({
        ...prev,
        history: [
          {
            id: `ai_${Date.now()}`,
            title: String(data.discovery.objectName || aiQuestion || 'Photo Discovery'),
            whenIso: new Date().toISOString(),
            source: 'ai' as const,
          },
          ...prev.history,
        ].slice(0, 20),
      }));
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI Discovery Explorer.');
    } finally {
      setAiLoading(false);
    }
  };

  const completeMission = (missionId: string) => {
    const reflection = (missionDrafts[missionId] || '').trim();
    setStore((prev) => ({
      ...prev,
      completedMissions: {
        ...prev.completedMissions,
        [missionId]: reflection || 'Observed and recorded.',
      },
    }));
  };

  const completedMissionCount = Object.keys(store.completedMissions).length;

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        meta="Phase 6 · Connect Textbooks With the Real World"
        title="Discovery Universe"
        description="Explore Physics, Chemistry, Biology, Mathematics, Geography, History & Technology through everyday objects, interactive 3D models, safe missions, and AI photo exploration."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('labverse')}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <FlaskConical className="w-3.5 h-3.5 text-sky-500" />
              Open LABVERSA
            </button>
          </div>
        }
      />

      {/* Personal Discovery Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricTile
          label="Discoveries Explored"
          value={store.completedIds.length}
          helper={`of ${DISCOVERY_ITEMS.length} curated topics`}
          icon={Compass}
        />
        <MetricTile
          label="Studios Visited"
          value={`${store.exploredStudios.length} / ${DISCOVERY_STUDIOS.length}`}
          helper="Cross-subject mastery"
          icon={Layers}
        />
        <MetricTile
          label="Saved Bookmarks"
          value={store.bookmarkedIds.length}
          helper="Revisit anytime"
          icon={BookmarkCheck}
        />
        <MetricTile
          label="Missions Completed"
          value={`${completedMissionCount} / ${DISCOVERY_MISSIONS.length}`}
          helper="Safe real-world quests"
          icon={Trophy}
        />
      </div>

      <WorkspaceTabs<DiscoveryTab>
        ariaLabel="Discovery Universe tabs"
        activeId={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'studios', label: 'Subject Studios', icon: Compass },
          { id: 'explorer', label: 'AI Object Explorer', icon: Sparkles },
          { id: 'models', label: 'Interactive 3D Models', icon: Layers },
          { id: 'missions', label: 'Missions & Profile', icon: Trophy },
        ]}
      />

      {/* ==================== TAB 1: 7 SUBJECT EXPLORATION STUDIOS ==================== */}
      {activeTab === 'studios' && (
        <div className="space-y-5">
          {/* Studio Filter Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            <button
              type="button"
              onClick={() => setStudioFilter('all')}
              className={`rounded-xl px-3 py-2.5 text-xs font-semibold border cursor-pointer transition-colors ${
                studioFilter === 'all'
                  ? 'bg-indigo-600 border-indigo-400 text-white'
                  : 'bg-white/80 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400/50'
              }`}
            >
              All ({DISCOVERY_ITEMS.length})
            </button>
            {DISCOVERY_STUDIOS.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStudioFilter(st.id)}
                className={`rounded-xl px-3 py-2.5 text-xs font-semibold border cursor-pointer transition-colors text-left ${
                  studioFilter === st.id
                    ? 'bg-indigo-600 border-indigo-400 text-white'
                    : `bg-gradient-to-br ${st.gradientClass} border-slate-200/80 dark:border-slate-700/70 text-slate-800 dark:text-slate-100 hover:border-indigo-400/60`
                }`}
              >
                {st.shortTitle}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search airplanes, soap, water, arches, CPU, ecosystems, monsoons..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <EmptyState
              title="No matching discoveries"
              description="Try clearing the search query or exploring a different subject studio."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredItems.map((item) => {
                const studio = DISCOVERY_STUDIOS.find((s) => s.id === item.studio)!;
                const isSaved = store.bookmarkedIds.includes(item.id);
                const isDone = store.completedIds.includes(item.id);
                return (
                  <SurfaceCard
                    key={item.id}
                    className={`flex flex-col justify-between gap-3 bg-gradient-to-br ${studio.gradientClass} border-slate-200/80 dark:border-slate-700/60`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${studio.badgeClass}`}>
                          {studio.shortTitle}
                        </span>
                        <div className="flex items-center gap-1">
                          {isDone && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Done
                            </span>
                          )}
                          <button
                            type="button"
                            aria-label={isSaved ? 'Remove bookmark' : 'Bookmark discovery'}
                            onClick={() => toggleBookmark(item.id)}
                            className="p-1 rounded-lg hover:bg-white/40 dark:hover:bg-slate-800/60 cursor-pointer"
                          >
                            {isSaved ? (
                              <BookmarkCheck className="w-4 h-4 text-amber-500" />
                            ) : (
                              <Bookmark className="w-4 h-4 text-slate-500" />
                            )}
                          </button>
                        </div>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.subtitle}
                      </p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {item.keyPrinciples.slice(0, 3).map((kp) => (
                          <span
                            key={kp}
                            className="px-2 py-0.5 rounded-md text-[10px] bg-white/70 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/60 text-slate-700 dark:text-slate-200"
                          >
                            {kp}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/50 dark:border-slate-700/50">
                      <button
                        type="button"
                        onClick={() => openDiscovery(item)}
                        className="flex-1 min-w-[120px] px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
                      >
                        Explore Concept
                      </button>
                      {item.model3DId && (
                        <button
                          type="button"
                          onClick={() => {
                            setModelToLoad(item.model3DId!);
                            setActiveTab('models');
                          }}
                          className="px-3 py-2 rounded-xl border border-indigo-400/50 bg-white/70 dark:bg-slate-900/70 text-indigo-700 dark:text-indigo-300 text-xs font-semibold cursor-pointer"
                        >
                          3D Model
                        </button>
                      )}
                    </div>
                  </SurfaceCard>
                );
              })}
            </div>
          )}

          {/* Detailed Concept Modal / Drawer */}
          {activeItem && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <div className="max-w-2xl w-full max-h-[88vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {DISCOVERY_STUDIOS.find((s) => s.id === activeItem.studio)?.title}
                    </p>
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                      {activeItem.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    aria-label="Close discovery"
                    onClick={() => setActiveItem(null)}
                    className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Simple vs Advanced toggle */}
                <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-1 bg-slate-50 dark:bg-slate-800/60">
                  <button
                    type="button"
                    onClick={() => setExplanationLevel('simple')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      explanationLevel === 'simple'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Simple Explanation
                  </button>
                  <button
                    type="button"
                    onClick={() => setExplanationLevel('advanced')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      explanationLevel === 'advanced'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Advanced Principle
                  </button>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {explanationLevel === 'simple' ? activeItem.simpleExplanation : activeItem.advancedExplanation}
                </p>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Connected Subjects
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeItem.realWorldLinks.map((lnk, i) => (
                      <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 text-xs bg-slate-50/70 dark:bg-slate-800/40">
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">{lnk.subject}:</span>{' '}
                        <span className="text-slate-700 dark:text-slate-200">{lnk.connection}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Syllabus Connections
                  </h4>
                  <div className="space-y-1.5">
                    {activeItem.syllabusLinks.map((sl, i) => (
                      <div key={i} className="text-xs rounded-lg border border-emerald-300/50 dark:border-emerald-800/50 bg-emerald-50/70 dark:bg-emerald-950/20 px-3 py-2">
                        <strong>{sl.board} ({sl.classRange}):</strong> {sl.chapter}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Curiosity Questions
                  </h4>
                  <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                    {activeItem.relatedQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => markDiscoveryComplete(activeItem.id)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {store.completedIds.includes(activeItem.id) ? 'Completed' : 'Mark Explored'}
                    </button>
                    {activeItem.model3DId && (
                      <button
                        type="button"
                        onClick={() => {
                          setModelToLoad(activeItem.model3DId!);
                          setActiveItem(null);
                          setActiveTab('models');
                        }}
                        className="px-3.5 py-2 rounded-xl border border-indigo-400 text-indigo-600 dark:text-indigo-300 text-xs font-semibold cursor-pointer"
                      >
                        Inspect in 3D
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAiQuestion(`Explain more about ${activeItem.title} with everyday examples.`);
                      setActiveItem(null);
                      setActiveTab('explorer');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Ask AI Explorer
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: AI OBJECT EXPLORER (TEXT + PHOTO UPLOAD) ==================== */}
      {activeTab === 'explorer' && (
        <div className="space-y-4">
          <SurfaceCard className="space-y-3">
            <SectionHeading
              title="AI Discovery Explorer — Text or Everyday Object Photo"
              subtitle={`Ask “why does this happen?” or upload a photo (e.g., bicycle, leaf, bridge, spoon, fan) to connect it across ${profile.board || 'CBSE'} Class ${profile.classLevel || '10'} subjects.`}
            />

            <textarea
              rows={3}
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder="Example: Why does a bicycle stay balanced when moving faster? Or upload a photo below..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs"
            />

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                <Camera className="w-3.5 h-3.5 text-sky-500" />
                Upload / Capture Photo
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={aiSubjectHint}
                onChange={(e) => setAiSubjectHint(e.target.value)}
                placeholder="Optional lens (e.g. Physics, Biology)"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs w-52"
              />
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => void handleExploreAi()}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {aiLoading ? 'Exploring...' : 'Explore With AI'}
              </button>
            </div>

            {aiPhotoDataUrl && (
              <div className="flex items-center gap-3 pt-1">
                <img src={aiPhotoDataUrl} alt="Uploaded object preview" className="w-20 h-20 rounded-xl object-cover border border-slate-300 dark:border-slate-700" />
                <button
                  type="button"
                  onClick={() => setAiPhotoDataUrl(null)}
                  className="text-xs font-semibold text-rose-600 dark:text-rose-400 cursor-pointer"
                >
                  Remove photo
                </button>
              </div>
            )}

            {aiError && (
              <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{aiError}</p>
            )}
          </SurfaceCard>

          {aiResult && (
            <SurfaceCard className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {aiResult.objectName}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{aiResult.summary}</p>
                </div>
                {aiModelUsed && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-500/12 text-indigo-700 dark:text-indigo-300">
                    {aiModelUsed}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-sky-50/70 dark:bg-sky-950/20 border border-sky-200/70 dark:border-sky-900/50 p-3">
                  <p className="font-bold text-sky-800 dark:text-sky-300 mb-1">Simple Explanation</p>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{aiResult.simpleExplanation}</p>
                </div>
                <div className="rounded-xl bg-violet-50/70 dark:bg-violet-950/20 border border-violet-200/70 dark:border-violet-900/50 p-3">
                  <p className="font-bold text-violet-800 dark:text-violet-300 mb-1">Advanced Principle</p>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{aiResult.advancedExplanation}</p>
                </div>
              </div>

              {Array.isArray(aiResult.subjectConnections) && aiResult.subjectConnections.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Multi-Subject Connections
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                    {aiResult.subjectConnections.map((sc, i) => (
                      <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 bg-white/60 dark:bg-slate-900/60">
                        <p className="font-bold text-indigo-600 dark:text-indigo-400">{sc.subject}</p>
                        <p className="font-semibold text-slate-800 dark:text-slate-100 mt-0.5">{sc.concept}</p>
                        <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{sc.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(aiResult.syllabusLinks) && aiResult.syllabusLinks.length > 0 && (
                <div className="space-y-1.5 text-xs">
                  <h4 className="font-bold uppercase tracking-wider text-slate-500">Syllabus Connections</h4>
                  {aiResult.syllabusLinks.map((sl, i) => (
                    <div key={i} className="rounded-lg border border-emerald-300/60 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/20 px-3 py-2">
                      <strong>{sl.board} ({sl.classRange}) — {sl.chapter}:</strong> {sl.whyItMatches}
                    </div>
                  ))}
                </div>
              )}

              {Array.isArray(aiResult.safeActivities) && aiResult.safeActivities.length > 0 && (
                <div className="space-y-2 text-xs">
                  <h4 className="font-bold uppercase tracking-wider text-slate-500">Safe Observation Activities</h4>
                  {aiResult.safeActivities.map((act, i) => (
                    <div key={i} className="rounded-xl border border-amber-300/60 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20 p-3">
                      <p className="font-bold text-slate-900 dark:text-white">{act.title}</p>
                      <p className="text-slate-700 dark:text-slate-200 mt-0.5">{act.steps}</p>
                      <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-1 inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> {act.safetyNote}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {aiResult.verificationNote && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                  Note: {aiResult.verificationNote}
                </p>
              )}
            </SurfaceCard>
          )}
        </div>
      )}

      {/* ==================== TAB 3: INTERACTIVE 3D MODELS ==================== */}
      {activeTab === 'models' && (
        <div className="space-y-3">
          <Discovery3DExplorer initialModel={modelToLoad} />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All 3D models are rendered procedurally using Three.js WebGL with zero external downloads. Rotate, zoom, and click/tap any component to inspect its scientific role.
          </p>
        </div>
      )}

      {/* ==================== TAB 4: DISCOVERY MISSIONS & PERSONAL PROFILE ==================== */}
      {activeTab === 'missions' && (
        <div className="space-y-5">
          <SectionHeading
            title="Safe Real-World Discovery Missions"
            subtitle="Complete age-appropriate observation quests to turn everyday curiosity into hands-on understanding."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DISCOVERY_MISSIONS.map((m) => {
              const studio = DISCOVERY_STUDIOS.find((s) => s.id === m.studio)!;
              const isDone = Boolean(store.completedMissions[m.id]);
              return (
                <SurfaceCard key={m.id} className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${studio.badgeClass}`}>
                        {studio.shortTitle} · {m.difficulty}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">{m.title}</h3>
                    </div>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-4 h-4" /> Completed
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{m.objective}</p>
                  <ol className="list-decimal pl-4 text-xs text-slate-700 dark:text-slate-200 space-y-1">
                    {m.instructions.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                  <div className="rounded-xl border border-amber-300/60 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span>{m.safetyNote}</span>
                  </div>
                  <div className="space-y-2 pt-1">
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                      Reflection: {m.reflectionPrompt}
                    </label>
                    <input
                      type="text"
                      value={missionDrafts[m.id] ?? store.completedMissions[m.id] ?? ''}
                      onChange={(e) => setMissionDrafts((prev) => ({ ...prev, [m.id]: e.target.value }))}
                      placeholder="Write your real-world observation..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500">Reward: {m.rewardLabel}</span>
                      <button
                        type="button"
                        onClick={() => completeMission(m.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                      >
                        {isDone ? 'Update Note' : 'Complete Mission'}
                      </button>
                    </div>
                  </div>
                </SurfaceCard>
              );
            })}
          </div>

          {/* Saved Bookmarks & Exploration History */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SurfaceCard className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Bookmarked Discoveries</h3>
              {store.bookmarkedIds.length === 0 ? (
                <p className="text-xs text-slate-500">Bookmark topics inside Subject Studios to revisit them here.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {store.bookmarkedIds.map((id) => {
                    const item = DISCOVERY_ITEMS.find((x) => x.id === id);
                    if (!item) return null;
                    return (
                      <li key={id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">{item.title}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('studios');
                            openDiscovery(item);
                          }}
                          className="text-indigo-600 dark:text-indigo-400 font-semibold cursor-pointer"
                        >
                          Open
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </SurfaceCard>

            <SurfaceCard className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Exploration History</h3>
              {store.history.length === 0 ? (
                <p className="text-xs text-slate-500">Your explored studio topics and AI queries will appear here.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {store.history.slice(0, 8).map((h) => (
                    <li key={h.id} className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-1.5 last:border-0">
                      <span className="truncate font-medium">{h.title}</span>
                      <span className="text-[10px] text-slate-400 shrink-0 uppercase">{h.source}</span>
                    </li>
                  ))}
                </ul>
              )}
            </SurfaceCard>
          </div>
        </div>
      )}
    </div>
  );
};
