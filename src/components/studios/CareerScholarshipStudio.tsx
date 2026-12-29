import React, { useState } from 'react';
import {
  Compass,
  ExternalLink,
  FilePlus2,
  Loader2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { getSavedAiEngine } from '../../lib/aiClient';
import type { StudyNote, UserProfile } from '../../types/studySphere';

interface CareerPathway {
  title: string;
  streamFit: string;
  whyItFitsYou: string;
  keySubjectsNeeded: string[];
  entranceExamsOrPaths: string[];
  skillGapsToBuild: string[];
  miniProjectForSchool: string;
  timeline12Months: string;
}

interface CareerRoadmapResponse {
  overview: string;
  pathways: CareerPathway[];
  next7DaysAction: string[];
  honestyDisclaimer: string;
}

const INTEREST_OPTIONS = [
  'Software & AI',
  'Medicine & Healthcare',
  'Engineering & Robotics',
  'Pure Science & Research',
  'Law & Civil Services',
  'Business & Finance',
  'Design & Architecture',
  'Teaching & Education',
  'Environment & Agriculture',
  'Media & Storytelling',
];

const OFFICIAL_PORTALS = [
  { label: 'National Scholarship Portal (India)', url: 'https://scholarships.gov.in' },
  { label: 'NTA Official Entrance Exams', url: 'https://nta.ac.in' },
  { label: 'NCERT Textbooks & Syllabi', url: 'https://ncert.nic.in' },
  { label: 'SWAYAM Free Courses', url: 'https://swayam.gov.in' },
];

interface CareerScholarshipStudioProps {
  profile: UserProfile;
  onSaveToNotes: (note: StudyNote) => Promise<void>;
}

export const CareerScholarshipStudio: React.FC<CareerScholarshipStudioProps> = ({
  profile,
  onSaveToNotes,
}) => {
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Software & AI']);
  const [strengths, setStrengths] = useState('');
  const [dreamGoal, setDreamGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [roadmap, setRoadmap] = useState<CareerRoadmapResponse | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : prev.length < 8
          ? [...prev, interest]
          : prev
    );
  };

  const handleExplore = async () => {
    if (selectedInterests.length === 0 && !strengths.trim() && !dreamGoal.trim()) {
      setError('Tap at least one interest or enter your strengths/goal.');
      return;
    }
    setLoading(true);
    setError(null);
    setSavedNotice(false);
    try {
      const res = await fetch('/api/ecosystem/career-navigator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          board: profile.board,
          classLevel: profile.classLevel,
          language: profile.preferredLanguage || 'English',
          subjects: profile.subjects,
          interests: selectedInterests,
          strengths: strengths.trim(),
          dreamGoal: dreamGoal.trim(),
          aiEngine: getSavedAiEngine(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as CareerRoadmapResponse & { error?: string };
      if (!res.ok || !Array.isArray(data.pathways)) {
        throw new Error(data.error || 'Could not generate career roadmap right now.');
      }
      setRoadmap(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach career navigator.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRoadmap = async () => {
    if (!roadmap) return;
    const text = [
      `# Career & Future Roadmap`,
      roadmap.overview,
      '',
      ...roadmap.pathways.map(
        (p) =>
          `## ${p.title} (${p.streamFit})\n${p.whyItFitsYou}\n- Subjects: ${p.keySubjectsNeeded.join(', ')}\n- Exams/Paths: ${p.entranceExamsOrPaths.join(', ')}\n- Skills to build: ${p.skillGapsToBuild.join(', ')}\n- School Mini Project: ${p.miniProjectForSchool}\n- 12-Month Plan: ${p.timeline12Months}`
      ),
      '',
      `## Next 7 Days`,
      ...roadmap.next7DaysAction.map((a) => `- ${a}`),
      '',
      `Note: ${roadmap.honestyDisclaimer}`,
    ].join('\n');
    await onSaveToNotes({
      id: `career_${Date.now()}`,
      uid: profile.uid,
      title: `Career Roadmap (${selectedInterests.slice(0, 2).join(', ') || 'Custom'})`,
      subject: 'Career & Future',
      chapter: 'Career & Scholarship Explorer',
      type: 'note',
      content: text,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-5 ss-surface-career p-2 sm:p-3">
      <div className="ss-glass-panel rounded-2xl p-5 space-y-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-500">
            <Compass className="w-3.5 h-3.5" /> Career &amp; Scholarship Centre
          </span>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
            Explore Verified Pathways &amp; Build a Roadmap
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tailored for Class {profile.classLevel} ({profile.board}). Always confirm scholarship deadlines and eligibility on official portals below.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map((interest) => {
            const active = selectedInterests.includes(interest);
            return (
              <button
                key={interest}
                type="button"
                onClick={() => toggleInterest(interest)}
                className={`min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-semibold border cursor-pointer touch-manipulation select-none active:scale-[0.98] transition-colors ${
                  active
                    ? 'border-indigo-500 bg-indigo-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`}
              >
                {interest}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={strengths}
            onChange={(e) => setStrengths(e.target.value)}
            placeholder="Your strengths (e.g., Math puzzles, drawing, helping others)"
            className="min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-white"
          />
          <input
            type="text"
            value={dreamGoal}
            onChange={(e) => setDreamGoal(e.target.value)}
            placeholder="Optional dream goal (e.g., ISRO scientist, doctor, designer)"
            className="min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleExplore()}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer touch-manipulation disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Building Roadmap...' : 'Explore Career Pathways'}
          </button>
          {error && <span className="text-xs text-rose-600 dark:text-rose-300">{error}</span>}
        </div>
      </div>

      {/* Official Verified Portals */}
      <div className="ss-glass-panel rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          Official Sources for Scholarships, Exams &amp; Free Courses
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {OFFICIAL_PORTALS.map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer touch-manipulation"
            >
              <span>{portal.label}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 text-indigo-500" />
            </a>
          ))}
        </div>
      </div>

      {roadmap && (
        <div className="space-y-4">
          <div className="ss-glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Your Personalized Pathway Overview
              </h3>
              <button
                type="button"
                onClick={() => void handleSaveRoadmap()}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer touch-manipulation"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                {savedNotice ? 'Saved to Notes!' : 'Save Roadmap'}
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{roadmap.overview}</p>
            <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">
              {roadmap.honestyDisclaimer}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roadmap.pathways.map((p) => (
              <div key={p.title} className="ss-glass-panel rounded-2xl p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">{p.title}</h4>
                  <span className="text-[11px] font-semibold text-indigo-500 shrink-0">{p.streamFit}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{p.whyItFitsYou}</p>
                <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300">
                  <div><strong>Subjects:</strong> {p.keySubjectsNeeded.join(', ')}</div>
                  <div><strong>Exams / Paths:</strong> {p.entranceExamsOrPaths.join(', ')}</div>
                  <div><strong>Skills to build:</strong> {p.skillGapsToBuild.join(', ')}</div>
                  <div><strong>School Mini Project:</strong> {p.miniProjectForSchool}</div>
                  <div><strong>12-Month Plan:</strong> {p.timeline12Months}</div>
                </div>
              </div>
            ))}
          </div>

          {roadmap.next7DaysAction.length > 0 && (
            <div className="ss-glass-panel rounded-2xl p-5 space-y-2">
              <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Your Next 7 Days Action Checklist
              </h4>
              <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                {roadmap.next7DaysAction.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
