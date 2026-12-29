import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Compass,
  GitBranch,
  Globe2,
  Loader2,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
} from 'lucide-react';
import { COMIC_THEME_PALETTES } from '../../lib/comicVideoExporter';
import type {
  ComicBookRecord,
  ComicBranchingStory,
  ComicChallengeEntry,
  ComicChallengeRecord,
  ComicGenre,
  ComicUniverse,
  PublishedComicRecord,
  UserProfile,
} from '../../types/studySphere';

interface UniverseBuilderProps {
  universes: ComicUniverse[];
  selectedUniverseId?: string;
  busy: boolean;
  defaultSubject: string;
  defaultGenre: ComicGenre;
  onSelectUniverse: (id: string | undefined) => void;
  onGenerateUniverse: (concept: string, genre: ComicGenre) => void;
  onDeleteUniverse: (id: string) => void;
}

export const ComicUniverseBuilder: React.FC<UniverseBuilderProps> = ({
  universes,
  selectedUniverseId,
  busy,
  defaultSubject,
  defaultGenre,
  onSelectUniverse,
  onGenerateUniverse,
  onDeleteUniverse,
}) => {
  const [concept, setConcept] = useState(`A student science league exploring ${defaultSubject} mysteries across glowing laboratories and time portals`);
  const [genre, setGenre] = useState<ComicGenre>(defaultGenre);
  const active = universes.find((u) => u.id === selectedUniverseId) || universes[0];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Globe2 className="w-4 h-4 text-indigo-500" /> AI Story Universe Builder
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Build reusable worlds with consistent characters, visual traits, relationships, locations, timelines, and story rules across multiple comic books.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            placeholder="Describe your original fictional world..."
            className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
          />
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value as ComicGenre)}
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
          >
            <option value="sci_fi">Sci-Fi</option>
            <option value="mystery">Mystery</option>
            <option value="historical">Historical</option>
            <option value="fantasy">Fantasy</option>
            <option value="adventure">Adventure</option>
            <option value="superhero_edu">Superhero Edu</option>
            <option value="everyday_school">Everyday School</option>
          </select>
          <button
            type="button"
            disabled={busy || !concept.trim()}
            onClick={() => onGenerateUniverse(concept.trim(), genre)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Create Universe
          </button>
        </div>
      </div>

      {universes.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            {universes.map((u) => (
              <div
                key={u.id}
                className={`rounded-xl border p-3 flex items-start justify-between gap-2 cursor-pointer transition ${
                  active?.id === u.id
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400'
                }`}
                onClick={() => onSelectUniverse(u.id)}
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{u.name}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">{u.tagline}</div>
                  <div className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-1 tabular-nums">
                    {u.characters.length} characters · {u.locations.length} locations
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteUniverse(u.id);
                  }}
                  aria-label={`Delete universe ${u.name}`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {active && (
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white">{active.name}</h4>
                  <p className="text-xs italic text-indigo-600 dark:text-indigo-400">{active.tagline}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectUniverse(active.id === selectedUniverseId ? undefined : active.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    active.id === selectedUniverseId
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {active.id === selectedUniverseId ? 'Attached to New Books' : 'Use This Universe'}
                </button>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{active.worldDescription}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Story Rules</div>
                  <ul className="list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                    {active.storyRules.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Key Locations</div>
                  {active.locations.map((l) => (
                    <div key={l.id} className="text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">{l.name}</span>{' '}
                      <span className="text-slate-500">({COMIC_THEME_PALETTES[l.backgroundTheme]?.label || l.backgroundTheme})</span>
                      <div className="text-slate-600 dark:text-slate-400">{l.description}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Cast &amp; Visual Continuity</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {active.characters.map((ch) => (
                    <div key={ch.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 flex items-start gap-3">
                      <div
                        className="w-10 h-10 rounded-xl shrink-0 border-2 border-slate-900 flex items-center justify-center text-white font-black text-sm"
                        style={{ backgroundColor: ch.outfitColor }}
                      >
                        {ch.name.slice(0, 1).toUpperCase()}
                      </div>
                      <div className="min-w-0 text-xs">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {ch.name} <span className="font-normal text-slate-500">· {ch.role}</span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 line-clamp-2">{ch.backstory}</p>
                        <div className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5">
                          Voice: {ch.personalityVoice} · Item: {ch.accessory}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Timeline Continuity</div>
                <div className="space-y-1.5">
                  {active.timeline.map((ev) => (
                    <div key={ev.id} className="flex gap-3 text-xs">
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 shrink-0 w-16 tabular-nums">{ev.eraOrStep}</span>
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">{ev.title}:</span>{' '}
                        <span className="text-slate-600 dark:text-slate-400">{ev.detail}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface ChooseStoryProps {
  book: ComicBookRecord;
  busy: boolean;
  onGenerateBranching: () => void;
}

export const ComicChooseYourStory: React.FC<ChooseStoryProps> = ({ book, busy, onGenerateBranching }) => {
  const story: ComicBranchingStory | undefined = book.branchingStory;
  const [nodeId, setNodeId] = useState<string>(story?.startNodeId || 'start');
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [pathLog, setPathLog] = useState<string[]>([]);

  const activeNode = story?.nodes.find((n) => n.id === nodeId) || story?.nodes[0];
  const pal = activeNode ? COMIC_THEME_PALETTES[activeNode.backgroundTheme] || COMIC_THEME_PALETTES.city_dusk : COMIC_THEME_PALETTES.city_dusk;

  const restart = () => {
    setNodeId(story?.startNodeId || 'start');
    setLastFeedback(null);
    setPathLog([]);
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-indigo-500" /> Interactive Choose-Your-Story Comic
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Make concept-based decisions, branch across alternative paths, and unlock mastery endings.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {story && (
            <button
              type="button"
              onClick={restart}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Restart
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setLastFeedback(null);
              setPathLog([]);
              onGenerateBranching();
            }}
            className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Compass className="w-3.5 h-3.5" />}
            {story ? 'Regenerate Branches' : 'Build Branching Story'}
          </button>
        </div>
      </div>

      {!activeNode ? (
        <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Generate a branching story adventure for &ldquo;{book.title}&rdquo; with educational decision checkpoints.
        </div>
      ) : (
        <div className="space-y-4">
          <div
            className="rounded-2xl border-2 border-slate-900 p-5 space-y-3 text-slate-900 shadow-sm"
            style={{ background: `linear-gradient(135deg, ${pal.skyTop}, ${pal.skyBottom})` }}
          >
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider opacity-80">
              <span>{story?.title}</span>
              <span className="tabular-nums">Path Depth: {pathLog.length + 1}</span>
            </div>
            <h4 className="text-xl font-black">{activeNode.title}</h4>
            <p className="text-sm font-medium leading-relaxed">{activeNode.sceneText}</p>
            <div className="rounded-xl border-2 border-slate-900 bg-white px-3.5 py-2.5 text-sm shadow-sm">
              <strong className="mr-1.5">{activeNode.speaker}:</strong>
              {activeNode.dialogue}
            </div>
          </div>

          {lastFeedback && (
            <div className="rounded-xl border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/50 px-3.5 py-2.5 text-xs text-indigo-900 dark:text-indigo-200">
              <strong>Previous Decision Feedback:</strong> {lastFeedback}
            </div>
          )}

          {activeNode.isEnding ? (
            <div className="rounded-xl border border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 p-4 space-y-2">
              <div className="text-sm font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Ending Reached: {activeNode.endingKind === 'mastery' ? 'Mastery Victory!' : activeNode.endingKind === 'retry' ? 'Learning Opportunity' : 'Alternate Path'}
              </div>
              {activeNode.learningTakeaway && (
                <p className="text-xs text-emerald-800 dark:text-emerald-300">{activeNode.learningTakeaway}</p>
              )}
              <button
                type="button"
                onClick={restart}
                className="mt-2 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
              >
                Explore Another Ending
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {activeNode.questionPrompt && (
                <div className="text-sm font-bold text-slate-900 dark:text-white">{activeNode.questionPrompt}</div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeNode.choices.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setPathLog((p) => [...p, activeNode.title]);
                      setLastFeedback(ch.educationalFeedback || null);
                      setNodeId(ch.nextNodeId);
                    }}
                    className="p-3.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-left transition bg-slate-50 dark:bg-slate-800/60"
                  >
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{ch.label}</div>
                    {ch.isConceptCheckpoint && (
                      <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 mt-1">
                        Concept Checkpoint
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface PublishingAndChallengesProps {
  profile: UserProfile;
  activeBook: ComicBookRecord | null;
  publishedList: PublishedComicRecord[];
  challenges: ComicChallengeRecord[];
  entriesByChallenge: Record<string, ComicChallengeEntry[]>;
  onSubmitForReview: () => void;
  onReviewPublished: (id: string, status: 'approved' | 'needs_revision' | 'published', note: string) => void;
  onCreateChallenge: (title: string, theme: string, desc: string, subject: string) => void;
  onSubmitChallengeEntry: (challengeId: string) => void;
  onLoadChallengeEntries: (challengeId: string) => void;
}

export const ComicPublishingAndChallenges: React.FC<PublishingAndChallengesProps> = ({
  profile,
  activeBook,
  publishedList,
  challenges,
  entriesByChallenge,
  onSubmitForReview,
  onReviewPublished,
  onCreateChallenge,
  onSubmitChallengeEntry,
  onLoadChallengeEntries,
}) => {
  const isStaff = ['teacher', 'school_admin', 'platform_admin'].includes(profile.role);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [chTitle, setChTitle] = useState('');
  const [chTheme, setChTheme] = useState('');
  const [chDesc, setChDesc] = useState('');
  const [expandedChallenge, setExpandedChallenge] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      {/* Publishing Studio */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> Comic Publishing Studio
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Preview finished digital comics, attach copyright/ownership credit, submit for teacher review, and publish approved educational editions.
            </p>
          </div>
          {activeBook && (
            <button
              type="button"
              onClick={onSubmitForReview}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Submit &ldquo;{activeBook.title.slice(0, 22)}&rdquo; for Review
            </button>
          )}
        </div>

        {activeBook && (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs text-slate-700 dark:text-slate-300 space-y-1">
            <div><strong>Copyright:</strong> {activeBook.copyrightNotice}</div>
            <div><strong>Ownership:</strong> {activeBook.ownershipDeclaration}</div>
            <div><strong>Current Status:</strong> {activeBook.publishStatus.replace('_', ' ')}</div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {publishedList.length === 0 ? (
            <div className="md:col-span-2 text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
              No comics submitted to the platform showcase yet. Submit your comic for teacher review above!
            </div>
          ) : (
            publishedList.map((pub) => (
              <div key={pub.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-slate-900 dark:text-white">{pub.title}</div>
                    <div className="text-[11px] text-slate-500">
                      By {pub.authorName} · Class {pub.classLevel} {pub.subject} · {pub.pageCount} pages
                    </div>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {pub.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{pub.coverDescription}</p>
                <div className="text-[11px] text-slate-500">{pub.copyrightNotice}</div>
                {pub.teacherFeedback && (
                  <div className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg px-2.5 py-1.5">
                    Teacher Note ({pub.reviewedBy || 'Staff'}): {pub.teacherFeedback}
                  </div>
                )}
                {isStaff && pub.status === 'pending_review' && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                    <input
                      value={reviewNotes[pub.id] || ''}
                      onChange={(e) => setReviewNotes((m) => ({ ...m, [pub.id]: e.target.value }))}
                      placeholder="Optional teacher feedback..."
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onReviewPublished(pub.id, 'published', reviewNotes[pub.id] || 'Approved for educational showcase.')}
                        className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                      >
                        Approve &amp; Publish
                      </button>
                      <button
                        type="button"
                        onClick={() => onReviewPublished(pub.id, 'needs_revision', reviewNotes[pub.id] || 'Please double-check chapter facts.')}
                        className="px-3 py-1 rounded-lg border border-amber-500 text-amber-700 dark:text-amber-300 text-xs font-semibold"
                      >
                        Request Revision
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Challenges & Competitions */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" /> Monthly Comic Challenges &amp; Exhibitions
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Join educational storytelling competitions reviewed by teachers for creativity and academic accuracy.
          </p>
        </div>

        {isStaff && (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 space-y-2">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Host a New Challenge (Teacher / Admin)</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                value={chTitle}
                onChange={(e) => setChTitle(e.target.value)}
                placeholder="Challenge title"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
              />
              <input
                value={chTheme}
                onChange={(e) => setChTheme(e.target.value)}
                placeholder="Theme (e.g. Clean Energy)"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                disabled={!chTitle.trim() || !chTheme.trim()}
                onClick={() => {
                  onCreateChallenge(chTitle.trim(), chTheme.trim(), chDesc.trim() || 'Illustrate a syllabus concept clearly.', profile.subjects[0] || 'Science');
                  setChTitle('');
                  setChTheme('');
                  setChDesc('');
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Launch Challenge
              </button>
            </div>
            <input
              value={chDesc}
              onChange={(e) => setChDesc(e.target.value)}
              placeholder="Short rubric / academic accuracy guidelines..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
            />
          </div>
        )}

        <div className="space-y-3">
          {challenges.length === 0 ? (
            <div className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
              No active monthly challenges posted yet. Teachers and admins can launch one above.
            </div>
          ) : (
            challenges.map((ch) => {
              const list = entriesByChallenge[ch.id] || [];
              const open = expandedChallenge === ch.id;
              return (
                <div key={ch.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-amber-500" /> {ch.title}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        {ch.monthLabel} · Theme: {ch.theme} · Subject: {ch.subjectFocus}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{ch.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedChallenge(open ? null : ch.id);
                          if (!open) onLoadChallengeEntries(ch.id);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                      >
                        {open ? 'Hide Entries' : 'View Entries'}
                      </button>
                      {activeBook && (
                        <button
                          type="button"
                          onClick={() => onSubmitChallengeEntry(ch.id)}
                          className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
                        >
                          Enter Active Comic
                        </button>
                      )}
                    </div>
                  </div>
                  {open && (
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                      {list.length === 0 ? (
                        <div className="text-xs text-slate-500">No entries submitted yet.</div>
                      ) : (
                        list.map((en) => (
                          <div key={en.id} className="text-xs flex items-center justify-between gap-2 py-1">
                            <span className="font-medium text-slate-900 dark:text-white">
                              {en.bookTitle} <span className="text-slate-500">by {en.studentName}</span>
                            </span>
                            <span className="text-amber-600 dark:text-amber-400 font-semibold">
                              {en.awardLabel || en.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
