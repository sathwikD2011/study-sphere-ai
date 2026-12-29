import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  ClipboardCheck,
  Compass,
  Gamepad2,
  GraduationCap,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import { ALL_INDIA_SCHOOLS, INDIAN_STATES_AND_UTS, INDIA_UDISE_SCALE_SUMMARY } from '../data/indianSchools';
import { LANGUAGE_OPTIONS } from '../data/verifiedSyllabi';
import { getTranslations } from '../lib/i18n';
import { filterSchoolsByQuery, mergeUniqueSchools, searchLiveIndianSchools } from '../lib/schoolDirectory';
import { AnimatedBackdrop } from './AnimatedBackdrop';
import { EmailAuthModal } from './EmailAuthModal';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';
import { PWAInstallButton } from './PWAInstallButton';
import { RulesBoardSection } from './RulesBoardModal';
import { SchoolRegistrationAndAdminModal } from './SchoolRegistrationAndAdminModal';
import { STUDY_SPHERE_MOTTO, StudySphereLogo, StudySphereLogoMark } from './StudySphereLogo';
import type { School, SupportedLanguage } from '../types/studySphere';

interface CoverPageProps {
  language: SupportedLanguage;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  onGoogleSignIn?: () => Promise<void>;
  onEnterDemo?: () => void;
  onStartQuizNow: () => void;
  onOpenArena?: () => void;
  onOpenSchools?: () => void;
  onReturnToDashboard?: () => void;
  onExitDemo?: () => void;
  isInsideApp?: boolean;
  isDemoMode?: boolean;
  authLoading?: boolean;
  authError?: string | null;
}

export const CoverPage: React.FC<CoverPageProps> = ({
  language,
  onChangeLanguage,
  onGoogleSignIn,
  onEnterDemo,
  onStartQuizNow,
  onOpenArena,
  onOpenSchools,
  onReturnToDashboard,
  onExitDemo,
  isInsideApp = false,
  isDemoMode = false,
  authLoading = false,
  authError = null,
}) => {
  const t = getTranslations(language);
  const [selectedState, setSelectedState] = useState<string>('All');
  const [schoolQuery, setSchoolQuery] = useState('');
  const [liveSchools, setLiveSchools] = useState<School[]>([]);
  const [liveSources, setLiveSources] = useState<{ title: string; uri: string }[]>([]);
  const [emailAuthOpen, setEmailAuthOpen] = useState(false);
  const [schoolPortalOpen, setSchoolPortalOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [searchingLive, setSearchingLive] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const lastAutoQueryRef = useRef('');

  useEffect(() => {
    const q = schoolQuery.trim();
    if (q.length < 2) return;
    const key = `${q.toLowerCase()}|${selectedState}`;
    if (lastAutoQueryRef.current === key) return;

    const timer = window.setTimeout(() => {
      lastAutoQueryRef.current = key;
      setSearchingLive(true);
      setLiveError(null);
      searchLiveIndianSchools(q, selectedState)
        .then((res) => {
          if (res.schools?.length) {
            setLiveSchools((prev) => mergeUniqueSchools(res.schools || [], prev));
          }
          if (res.sources?.length) {
            setLiveSources(res.sources);
          }
        })
        .catch(() => {
          // Keep instant local results uninterrupted
        })
        .finally(() => {
          setSearchingLive(false);
        });
    }, 280);

    return () => window.clearTimeout(timer);
  }, [schoolQuery, selectedState]);

  const combinedDirectory = useMemo(
    () => mergeUniqueSchools(liveSchools, ALL_INDIA_SCHOOLS),
    [liveSchools]
  );

  const previewSchools = useMemo(
    () => filterSchoolsByQuery(combinedDirectory, schoolQuery, selectedState).slice(0, 9),
    [combinedDirectory, selectedState, schoolQuery]
  );

  const handleLiveIndiaSearch = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? schoolQuery).trim();
    if (overrideQuery !== undefined) setSchoolQuery(overrideQuery);
    if (q.length < 2 && selectedState === 'All') {
      setLiveError('Enter a school name, town, mandal, district, or PIN code (or choose a State) first.');
      return;
    }
    setSearchingLive(true);
    setLiveError(null);
    try {
      const res = await searchLiveIndianSchools(q, selectedState);
      setLiveSchools((prev) => mergeUniqueSchools(res.schools || [], prev));
      setLiveSources(res.sources || []);
      if (!res.schools?.length) {
        setLiveError('No additional schools returned for that query. Sign in to add your school directly in 1 click.');
      }
    } catch (err) {
      setLiveError(err instanceof Error ? err.message : 'Live school lookup failed.');
    } finally {
      setSearchingLive(false);
    }
  };

  return (
    <div className="relative min-h-screen ss-canvas ss-surface-auth text-slate-900 dark:text-slate-100 flex flex-col">
      <AnimatedBackdrop preset="cosmic" variant="auth" />
      {/* Top 3-Zone Header */}
      <header className="sticky top-0 z-30 border-b ss-surface-header">
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2.5 sm:gap-8">
          <div className="flex items-center gap-2.5 min-w-0">
            {isInsideApp && onReturnToDashboard && (
              <button
                type="button"
                onClick={onReturnToDashboard}
                aria-label="Back to workspace"
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Back</span>
              </button>
            )}
            <StudySphereLogo size={38} showMotto />
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-400">
            <a href="#cover-pillars" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Curriculum &amp; AI
            </a>
            <a href="#cover-quiz" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              20-Question Quiz
            </a>
            <a href="#study-sphere-rules" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Student Rules
            </a>
            <a href="#cover-schools" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              All-India Schools
            </a>
            <a href="#cover-promise" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Free Forever
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label={t.languageLabel}
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as SupportedLanguage)}
              className="max-w-[96px] sm:max-w-none min-h-[40px] sm:min-h-0 rounded-lg border border-slate-300 dark:border-slate-700/80 bg-white/90 dark:bg-slate-900/90 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <div className="hidden sm:block">
              <PWAInstallButton compact />
            </div>

            {isInsideApp && isDemoMode && onGoogleSignIn ? (
              <div className="flex items-center gap-2 shrink-0">
                {onReturnToDashboard && (
                  <button
                    type="button"
                    onClick={onReturnToDashboard}
                    className="min-h-[40px] sm:min-h-0 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Demo
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void onGoogleSignIn()}
                  disabled={authLoading}
                  className="min-h-[40px] sm:min-h-0 px-3.5 sm:px-4 py-2 text-xs font-semibold rounded-lg ss-btn-primary whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {authLoading ? t.auth.signingIn : t.auth.signIn}
                </button>
              </div>
            ) : isInsideApp && onReturnToDashboard ? (
              <button
                type="button"
                onClick={onReturnToDashboard}
                className="min-h-[40px] sm:min-h-0 px-3 sm:px-4 py-2 text-xs font-semibold rounded-lg ss-btn-primary whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="sm:hidden">Workspace</span>
                <span className="hidden sm:inline">Back to Workspace</span>
              </button>
            ) : (
              onGoogleSignIn && (
                <button
                  type="button"
                  onClick={() => void onGoogleSignIn()}
                  disabled={authLoading}
                  className="min-h-[40px] sm:min-h-0 px-3.5 sm:px-4 py-2 text-xs font-semibold rounded-lg ss-btn-primary whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {authLoading ? t.auth.signingIn : t.auth.signIn}
                </button>
              )
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 lg:py-16 space-y-12 sm:space-y-16 flex-1">
        {/* Observatory Cover Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div className="text-xs font-medium tracking-wide text-indigo-600 dark:text-indigo-400">
              Classes 6–12 · All 28 States &amp; 8 UTs · CBSE, ICSE, State Boards, JEE &amp; NEET
            </div>

            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-3.5">
                <StudySphereLogoMark size={64} className="shrink-0 drop-shadow-[0_10px_24px_rgba(56,189,248,0.3)]" />
                <div>
                  <h1 className="font-lucida text-[clamp(2.2rem,4vw,3.4rem)] font-bold tracking-normal text-slate-900 dark:text-white leading-[1.06]">
                    Study Sphere
                  </h1>
                  <p className="text-xs sm:text-sm font-normal lowercase tracking-wide text-slate-500 dark:text-slate-400">
                    created by sathwik
                  </p>
                </div>
              </div>
              <p className="font-display text-lg sm:text-2xl font-bold tracking-wide bg-gradient-to-r from-sky-500 via-indigo-400 to-amber-400 bg-clip-text text-transparent pt-1">
                “{STUDY_SPHERE_MOTTO}” · {t.tagline}
              </p>
            </div>

            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {t.auth.heroSubtitle} Practice interactive 20-question quizzes, generate custom board question papers,
              get handwritten notebook photos graded by Gemini AI, and connect with classrooms across India.
            </p>

            {authError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
                {authError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              {!isInsideApp && onGoogleSignIn ? (
                <>
                  <button
                    type="button"
                    onClick={() => void onGoogleSignIn()}
                    disabled={authLoading}
                    className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl ss-btn-primary font-semibold text-sm cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    <GraduationCap className="w-4 h-4" />
                    {authLoading ? t.auth.signingIn : t.auth.continueGoogle}
                  </button>
                  <button
                    type="button"
                    onClick={onStartQuizNow}
                    className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl ss-glass-subtle border border-indigo-500/45 text-indigo-700 dark:text-indigo-200 font-semibold text-sm hover:border-indigo-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    Take 20-Question Quiz
                  </button>
                  {onOpenArena && (
                    <button
                      type="button"
                      onClick={onOpenArena}
                      className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Gamepad2 className="w-4 h-4" />
                      Play Study Game Arena
                    </button>
                  )}
                  {onEnterDemo && (
                    <button
                      type="button"
                      onClick={onEnterDemo}
                      className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-medium text-sm hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Compass className="w-4 h-4" />
                      {t.auth.exploreDemo}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setEmailAuthOpen(true)}
                    className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl ss-glass-subtle border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-sm cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Email Login / Register
                  </button>
                  <button
                    type="button"
                    onClick={() => setSchoolPortalOpen(true)}
                    className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl ss-glass-subtle border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-sm cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Building2 className="w-4 h-4 text-indigo-500" />
                    Register School
                  </button>
                  <div className="sm:hidden flex">
                    <PWAInstallButton />
                  </div>
                </>
              ) : (
                <>
                  {isDemoMode && onGoogleSignIn && (
                    <button
                      type="button"
                      onClick={() => void onGoogleSignIn()}
                      disabled={authLoading}
                      className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl ss-btn-primary font-semibold text-sm cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                    >
                      <GraduationCap className="w-4 h-4" />
                      {authLoading ? t.auth.signingIn : t.auth.continueGoogle}
                    </button>
                  )}
                  {onReturnToDashboard && (
                    <button
                      type="button"
                      onClick={onReturnToDashboard}
                      className={`w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm cursor-pointer whitespace-nowrap shrink-0 ${
                        isDemoMode
                          ? 'border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                          : 'ss-btn-primary'
                      }`}
                    >
                      <ArrowRight className="w-4 h-4" />
                      {isDemoMode ? 'Back to Demo Workspace' : 'Open Home Dashboard'}
                    </button>
                  )}
                  {isDemoMode && onExitDemo && (
                    <button
                      type="button"
                      onClick={onExitDemo}
                      className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium text-sm hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Exit Demo
                    </button>
                  )}
                  {onOpenArena && (
                    <button
                      type="button"
                      onClick={onOpenArena}
                      className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Gamepad2 className="w-4 h-4" />
                      Play Study Game Arena
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onStartQuizNow}
                    className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl ss-glass-subtle border border-indigo-500/45 text-indigo-700 dark:text-indigo-200 font-semibold text-sm hover:border-indigo-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    Conduct 20-Question Quiz
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-400">
              <span>
                <strong className="tabular-nums text-slate-900 dark:text-white font-semibold">36</strong> States &amp; UTs
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="tabular-nums text-slate-900 dark:text-white font-semibold">35+</strong> Education Boards
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="tabular-nums text-slate-900 dark:text-white font-semibold">11</strong> Indian Languages
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="tabular-nums text-slate-900 dark:text-white font-semibold">₹0</strong> Forever Free
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[360px] rounded-2xl overflow-hidden ss-glass-panel bg-slate-950 relative border border-sky-500/30">
              <img
                src="/src/assets/images/futuristic_observatory_hero_1796733532814.jpg"
                alt="Study Sphere holographic book and futuristic academic studio"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {/* Precision Orbital Arc Framing */}
              <svg
                viewBox="0 0 400 400"
                className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
                aria-hidden="true"
              >
                <circle cx="200" cy="170" r="138" fill="none" stroke="rgba(129,140,248,0.45)" strokeWidth="1" strokeDasharray="4 6" />
                <ellipse cx="200" cy="170" rx="164" ry="62" transform="rotate(-18 200 170)" fill="none" stroke="rgba(56,189,248,0.45)" strokeWidth="1" />
              </svg>
              <div className="absolute top-4 right-4 rounded-xl bg-slate-950/80 backdrop-blur-md border border-sky-400/30 p-1.5 shadow-xl">
                <img
                  src="/src/assets/images/futuristic_book_devices_emblem_1796733533362.jpg"
                  alt="Book and futuristic devices emblem"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-lg object-cover"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#050814]/95 via-[#050814]/45 to-transparent flex flex-col justify-end p-6 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  “{STUDY_SPHERE_MOTTO}” · Powered by Gemini AI
                </div>
                <p className="text-sm font-semibold text-white leading-snug">
                  {t.auth.quote}
                </p>
                <div className="text-xs text-slate-300">
                  Instant Socratic Tutor · 20-Question Chapter Quizzes · Handwritten Answer Sheet Grading
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Four Futuristic Capability Pillars */}
        <section id="cover-pillars" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 pt-8 border-t border-slate-200/80 dark:border-slate-800/80">
          <div className="ss-glass-subtle ss-glass-interactive rounded-2xl p-5 space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-500 dark:text-indigo-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Gemini AI Companion
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Ask doubts in 11 languages, switch between deep reasoning and rapid Gemini engines, and save summaries directly to your notes.
            </p>
          </div>
          <div id="cover-quiz" className="ss-glass-subtle ss-glass-interactive rounded-2xl p-5 space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 dark:text-emerald-400">
              <ClipboardCheck className="w-4 h-4" />
            </div>
            <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
              20-Question Quiz &amp; Papers
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Launch timed 20-question chapter quizzes with instant scoring, or generate printable PDF question papers and grade handwritten photos.
            </p>
          </div>
          <div className="ss-glass-subtle ss-glass-interactive rounded-2xl p-5 space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-500 dark:text-sky-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
              All-India Board Syllabi
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Structured Units, Chapters, Topics, and Concepts for AP SSC, TS SSC, CBSE, ICSE, Maharashtra, Tamil Nadu, UP, and every State Board.
            </p>
          </div>
          <div id="cover-promise" className="ss-glass-subtle ss-glass-interactive rounded-2xl p-5 space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 dark:text-amber-400">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Pan-India Schools &amp; Ranks
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.auth.featureFreeDesc} Connect with section, class, and school peers safely with verified classroom workspaces.
            </p>
          </div>
        </section>

        {/* Public Study Sphere Optional Study Guide (Visible to Everyone) */}
        <RulesBoardSection
          title="Study Sphere Optional Study Guide (Learn at Your Own Pace)"
          onStartLongAnswers={onStartQuizNow}
        />

        {/* All-India School Directory Console */}
        <section id="cover-schools" className="ss-glass-panel rounded-2xl p-4 sm:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-500" />
                All-India Schools Directory ({INDIA_UDISE_SCALE_SUMMARY.totalSchoolsLabel} UDISE+ Coverage · {ALL_INDIA_SCHOOLS.length}+ Instant + Live Lookup)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Search instant local schools (including Tirumala, Sri Gowthami, Bhashyam, ZPHS &amp; KVS across Rajahmundry &amp; all 36 States/UTs) or run a Live All-India Lookup for any village, mandal, district, or school out of 14.9 lakh+ Indian schools.
              </p>
            </div>
            {onOpenSchools && (
              <button
                type="button"
                onClick={onOpenSchools}
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer shrink-0 whitespace-nowrap"
              >
                Open Full Directory
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={schoolQuery}
                onChange={(e) => setSchoolQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void handleLiveIndiaSearch();
                  }
                }}
                placeholder="Search school, city, mandal, or district (e.g. Tirumala, Sri Gowthami, Rajahmundry)..."
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700/80 bg-white/90 dark:bg-[#050814]/80 pl-9 pr-3 py-2.5 text-sm"
              />
            </div>
            <select
              aria-label="Filter by Indian State or UT"
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="sm:col-span-3 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700/80 bg-white/90 dark:bg-[#050814]/80 px-3 py-2.5 text-sm"
            >
              <option value="All">All 28 States &amp; 8 UTs</option>
              {INDIAN_STATES_AND_UTS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => void handleLiveIndiaSearch()}
              disabled={searchingLive}
              className="sm:col-span-3 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl ss-btn-primary px-3 py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5" />
              {searchingLive ? 'Searching India...' : 'Search 14.9L+ Live'}
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px] overflow-x-auto no-scrollbar pb-1">
            <span className="text-slate-500 dark:text-slate-400 shrink-0">Quick find:</span>
            {['Rajahmundry', 'Tirumala', 'Sri Gowthami', 'Kakinada', 'Vijayawada', 'Hyderabad', 'Kendriya Vidyalaya'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setSchoolQuery(preset)}
                className="min-h-[34px] px-2.5 py-1 rounded-md ss-glass-subtle text-slate-700 dark:text-slate-200 hover:border-indigo-500/70 cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                {preset}
              </button>
            ))}
          </div>

          {liveError && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
              {liveError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {previewSchools.map((s) => (
              <div
                key={s.id}
                className="ss-glass-subtle ss-glass-interactive rounded-xl p-4 space-y-1"
              >
                <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{s.name}</div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  {s.city}{s.district && s.district !== s.city ? ` (${s.district})` : ''}, {s.state}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {s.board} · {s.schoolType || 'School'}
                  {s.udiseCode ? ` · UDISE ${s.udiseCode}` : ''}
                </div>
              </div>
            ))}
            {previewSchools.length === 0 && (
              <div className="col-span-full text-xs text-slate-500 py-4 flex flex-wrap items-center gap-3">
                <span>No instant match for “{schoolQuery}”.</span>
                <button
                  type="button"
                  onClick={() => void handleLiveIndiaSearch()}
                  disabled={searchingLive}
                  className="px-3 py-1.5 rounded-lg ss-btn-primary text-xs font-semibold cursor-pointer"
                >
                  {searchingLive ? 'Searching...' : 'Search All 14.9 Lakh Indian Schools'}
                </button>
              </div>
            )}
          </div>

          {liveSources.length > 0 && (
            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
              <span>Directory sources:</span>
              {liveSources.map((src, i) => (
                <a
                  key={i}
                  href={src.uri}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  {src.title}
                </a>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div>
          <strong className="text-slate-700 dark:text-slate-200">Study Sphere</strong> · Learn. Prepare. Create. Achieve. · Created by D V Sathwik
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setSchoolPortalOpen(true)}
            className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium cursor-pointer"
          >
            School Registration
          </button>
          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium cursor-pointer"
          >
            Privacy Policy &amp; Data Safety
          </button>
        </div>
      </footer>

      <EmailAuthModal
        open={emailAuthOpen}
        onClose={() => setEmailAuthOpen(false)}
        onGoogleSignIn={onGoogleSignIn}
        onOpenPrivacy={() => setPrivacyOpen(true)}
      />
      <SchoolRegistrationAndAdminModal
        open={schoolPortalOpen}
        isOwner={false}
        onClose={() => setSchoolPortalOpen(false)}
      />
      <PrivacyPolicyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </div>
  );
};
