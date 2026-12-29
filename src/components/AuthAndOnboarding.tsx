import React, { useEffect, useState } from 'react';
import { Building2, Calendar, CheckCircle2, Film, GraduationCap, KeyRound, Search, Sparkles } from 'lucide-react';
import { ALL_INDIA_SCHOOLS, INDIAN_STATES_AND_UTS, INDIA_UDISE_SCALE_SUMMARY } from '../data/indianSchools';
import {
  ACADEMIC_YEAR_OPTIONS,
  DEMO_SCHOOL,
  LANGUAGE_OPTIONS,
  getCurrentAcademicYear,
  getSubjectsForBoardAndClass,
} from '../data/verifiedSyllabi';
import {
  CURRENT_XP_RESET_EPOCH,
  fetchSchoolsDirectory,
  joinDirectorySchool,
  joinSchoolWithCode,
  registerSchool,
  requestNewSchoolAddition,
} from '../lib/firestoreService';
import {
  buildInstantCustomSchool,
  filterSchoolsByQuery,
  mergeUniqueSchools,
  searchLiveIndianSchools,
} from '../lib/schoolDirectory';
import {
  getAllowedSectionsForSchool,
  isSriGowthamiClass10,
  normalizeSectionForSchool,
} from '../lib/schoolSectionRules';
import { AnimatedBackdrop } from './AnimatedBackdrop';
import { BoardSelect } from './BoardSelect';
import { CoverPage } from './CoverPage';
import type {
  ClassLevel,
  CompetitiveMode,
  EducationBoard,
  School,
  SupportedLanguage,
  UserProfile,
  UserRole,
} from '../types/studySphere';

interface AuthGateProps {
  language: SupportedLanguage;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  onGoogleSignIn: () => Promise<void>;
  onEnterDemo: () => void;
  onStartQuizNow: () => void;
  onOpenArena?: () => void;
  authLoading: boolean;
  authError: string | null;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  language,
  onChangeLanguage,
  onGoogleSignIn,
  onEnterDemo,
  onStartQuizNow,
  onOpenArena,
  authLoading,
  authError,
}) => {
  return (
    <CoverPage
      language={language}
      onChangeLanguage={onChangeLanguage}
      onGoogleSignIn={onGoogleSignIn}
      onEnterDemo={onEnterDemo}
      onStartQuizNow={onStartQuizNow}
      onOpenArena={onOpenArena}
      authLoading={authLoading}
      authError={authError}
    />
  );
};

interface OnboardingProps {
  uid: string;
  email: string;
  initialName: string;
  emailVerified?: boolean;
  defaultLanguage?: SupportedLanguage;
  onSwitchAccount?: () => Promise<void> | void;
  onComplete: (profile: UserProfile) => Promise<void>;
}

function formatFriendlyOnboardingError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || '');
  if (!raw) return 'Unable to save your profile right now. Please try again.';
  if (raw.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw) as { error?: string; path?: string };
      const inner = (parsed.error || '').toLowerCase();
      if (inner.includes('permission') || inner.includes('insufficient')) {
        return 'Account permission check failed. Please make sure your Google account email is verified, or try signing out and signing back in with Google.';
      }
      if (inner.includes('offline') || inner.includes('network') || inner.includes('unavailable')) {
        return 'Your connection looks offline or unstable. Please check internet access and tap Launch Study Sphere again.';
      }
      if (parsed.error) return parsed.error;
    } catch {
      // Fall through to plain handling
    }
  }
  const lower = raw.toLowerCase();
  if (lower.includes('permission') || lower.includes('insufficient')) {
    return 'Unable to save right now due to an account permission check. Try signing out and signing back in with a verified Google account.';
  }
  if (lower.includes('offline') || lower.includes('network') || lower.includes('unavailable')) {
    return 'Network connection interrupted. Please check your internet and try again.';
  }
  return raw;
}

export const OnboardingWizard: React.FC<OnboardingProps> = ({
  uid,
  email,
  initialName,
  emailVerified = true,
  defaultLanguage = 'English',
  onSwitchAccount,
  onComplete,
}) => {
  const cleanedInitialName = initialName.trim() || 'Student';
  const defaultNickname = (cleanedInitialName.split(/\s+/)[0] || 'Scholar').slice(0, 40);

  const isVerifiedOwnerEmail =
    email.trim().toLowerCase() === 'paparao.dvks@gmail.com' && emailVerified;
  const [displayName, setDisplayName] = useState(cleanedInitialName);
  const [nickname, setNickname] = useState(defaultNickname);
  const [role, setRole] = useState<UserRole>(isVerifiedOwnerEmail ? 'platform_admin' : 'student');
  const [country, setCountry] = useState('India');
  const [board, setBoard] = useState<EducationBoard>('AP SSC');
  const [classLevel, setClassLevel] = useState<ClassLevel>('10');
  const [academicYear, setAcademicYear] = useState(() => getCurrentAcademicYear());
  const [section, setSection] = useState('A');
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>(defaultLanguage);
  const [competitiveMode, setCompetitiveMode] = useState<CompetitiveMode>('None');
  const [subjects, setSubjects] = useState<string[]>(getSubjectsForBoardAndClass('AP SSC', '10').slice(0, 8));
  const [targetExamName, setTargetExamName] = useState('');
  const [targetExamDate, setTargetExamDate] = useState('');
  const [examDateNotAnnounced, setExamDateNotAnnounced] = useState(isVerifiedOwnerEmail);
  const [targetPercentage, setTargetPercentage] = useState(95);
  const [customSyllabusTopicsNote, setCustomSyllabusTopicsNote] = useState('');
  const [syllabusReviewed, setSyllabusReviewed] = useState(false);
  const [favoriteFilmIndustry, setFavoriteFilmIndustry] = useState('None');
  const [favoriteMovieCharacter, setFavoriteMovieCharacter] = useState('');
  const [parentConsent, setParentConsent] = useState(true);
  const [teachingClasses, setTeachingClasses] = useState<ClassLevel[]>(['9', '10']);
  const [teachingSections, setTeachingSections] = useState<string[]>(['A', 'B']);

  const [schools, setSchools] = useState<School[]>([]);
  const [liveSchools, setLiveSchools] = useState<School[]>([]);
  const [searchingLive, setSearchingLive] = useState(false);
  const [stateFilter, setStateFilter] = useState('All');
  const [schoolSearch, setSchoolSearch] = useState('');
  const [selectedSchoolId, setSelectedSchoolId] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [schoolMode, setSchoolMode] = useState<'join' | 'request' | 'create'>('join');

  // Request or Create school fields
  const [newSchoolName, setNewSchoolName] = useState('');
  const [newSchoolCity, setNewSchoolCity] = useState('');
  const [newSchoolState, setNewSchoolState] = useState('Andhra Pradesh');
  const [newSchoolCode, setNewSchoolCode] = useState('SCH-2026');

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusTone, setStatusTone] = useState<'info' | 'error'>('info');

  useEffect(() => {
    fetchSchoolsDirectory()
      .then((list) => setSchools(list))
      .catch(() => setSchools([]));
  }, []);

  useEffect(() => {
    const boardSubjects = getSubjectsForBoardAndClass(board, classLevel);
    const limit = classLevel === '11' || classLevel === '12' ? 6 : 10;
    setSubjects(boardSubjects.slice(0, Math.min(limit, boardSubjects.length)));
    setSyllabusReviewed(false);
  }, [board, classLevel]);

  const combinedSchools = React.useMemo(
    () => mergeUniqueSchools([DEMO_SCHOOL], schools, liveSchools, ALL_INDIA_SCHOOLS),
    [schools, liveSchools]
  );

  const filteredSchools = React.useMemo(
    () => filterSchoolsByQuery(combinedSchools, schoolSearch, stateFilter),
    [combinedSchools, schoolSearch, stateFilter]
  );

  const lastAutoSearchRef = React.useRef('');

  useEffect(() => {
    const q = schoolSearch.trim();
    if (q.length < 2) return;
    const key = `${q.toLowerCase()}|${stateFilter}`;
    if (lastAutoSearchRef.current === key) return;

    const timer = window.setTimeout(() => {
      lastAutoSearchRef.current = key;
      setSearchingLive(true);
      searchLiveIndianSchools(q, stateFilter)
        .then((res) => {
          if (res.schools?.length) {
            setLiveSchools((prev) => mergeUniqueSchools(res.schools || [], prev));
          }
        })
        .catch(() => {
          // Non-fatal: instant custom fallback option stays visible
        })
        .finally(() => {
          setSearchingLive(false);
        });
    }, 280);

    return () => window.clearTimeout(timer);
  }, [schoolSearch, stateFilter]);

  const handleLiveSchoolLookup = async () => {
    if (schoolSearch.trim().length < 2 && stateFilter === 'All') {
      setStatusTone('info');
      setStatusMessage('Type your school name, town, mandal, or city (or pick a State) to search all 14.9 lakh Indian schools.');
      return;
    }
    setSearchingLive(true);
    setStatusMessage(null);
    try {
      const res = await searchLiveIndianSchools(schoolSearch, stateFilter);
      setLiveSchools((prev) => mergeUniqueSchools(res.schools || [], prev));
      if (res.schools?.length) {
        setSelectedSchoolId(res.schools[0].id);
        setStatusTone('info');
        setStatusMessage(`Found ${res.schools.length} live schools matching "${schoolSearch || stateFilter}". Pick yours from the list or click Register School.`);
      } else {
        setStatusTone('info');
        setStatusMessage('No additional live matches returned. Tap "Use My School Now" or switch to Register School.');
      }
    } catch (err) {
      setStatusTone('error');
      setStatusMessage(err instanceof Error ? err.message : 'Live school lookup failed.');
    } finally {
      setSearchingLive(false);
    }
  };

  const toggleSubject = (sub: string) => {
    setSubjects((prev) =>
      prev.includes(sub) ? (prev.length > 1 ? prev.filter((x) => x !== sub) : prev) : [...prev, sub].slice(0, 10)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    const cleanDisplayName = displayName.trim();
    const cleanNickname = nickname.trim() || cleanDisplayName;
    const cleanCountry = country.trim() || 'India';
    const cleanYear = academicYear.trim() || '2026-27';
    const chosenSchoolObj = combinedSchools.find((s) => s.id === selectedSchoolId);
    const cleanSection = normalizeSectionForSchool(
      section,
      selectedSchoolId,
      schoolMode === 'create' || schoolMode === 'request' ? newSchoolName : chosenSchoolObj?.name,
      classLevel
    );

    if (!cleanDisplayName) {
      setStatusTone('error');
      setStatusMessage('Please enter your Display Name.');
      return;
    }
    if (cleanYear.length < 4) {
      setStatusTone('error');
      setStatusMessage('Academic Year must be at least 4 characters (for example, 2026-27).');
      return;
    }
    if (subjects.length === 0) {
      setStatusTone('error');
      setStatusMessage('Please select at least 1 subject.');
      return;
    }
    const hasValidExamDate = /^\d{4}-\d{2}-\d{2}$/.test(targetExamDate);
    if (!examDateNotAnnounced && !hasValidExamDate) {
      setStatusTone('error');
      setStatusMessage('Please enter your Exam Starting Date (or check "My exam starting date is not announced yet"). Study Sphere will never guess a date for you.');
      return;
    }
    if (!syllabusReviewed) {
      setStatusTone('error');
      setStatusMessage('Please review your Board, Class, Academic Year, and Subjects & Languages, then check the Syllabus confirmation box.');
      return;
    }
    if ((schoolMode === 'create' || schoolMode === 'request') && newSchoolName.trim().length === 1) {
      setStatusTone('error');
      setStatusMessage('Please enter your full school name (at least 2 characters), or switch to Find School.');
      return;
    }

    setSaving(true);
    setStatusTone('info');

    try {
      let finalSchoolId = selectedSchoolId;
      let finalSchoolName = (combinedSchools.find((s) => s.id === selectedSchoolId)?.name || '').slice(0, 120);

      const draftProfile: UserProfile = {
        uid,
        email,
        displayName: cleanDisplayName.slice(0, 80),
        nickname: cleanNickname.slice(0, 40),
        role:
          isVerifiedOwnerEmail && role === 'platform_admin'
            ? 'platform_admin'
            : role === 'school_admin' || role === 'platform_admin'
              ? 'student'
              : role,
        country: cleanCountry.slice(0, 64),
        board,
        classLevel,
        academicYear: cleanYear.slice(0, 16),
        schoolId: '',
        schoolName: '',
        section: cleanSection.slice(0, 16),
        preferredLanguage,
        subjects: subjects.slice(0, 12),
        competitiveMode,
        themePreferences: {
          mode: 'dark',
          preset: 'cosmic',
          accent: 'indigo',
          fontSize: 'base',
          showStreakWidget: true,
          showRankWidget: true,
          showGardenWidget: true,
        },
        parentConsent,
        xp: 0,
        weeklyXp: 0,
        monthlyXp: 0,
        level: 1,
        streakDays: 1,
        lastStudyDate: new Date().toISOString().slice(0, 10),
        targetExamName: targetExamName.trim().slice(0, 80),
        targetExamDate: examDateNotAnnounced ? '' : targetExamDate,
        targetPercentage: Math.min(100, Math.max(50, Math.round(targetPercentage || 95))),
        syllabusConfirmed: syllabusReviewed,
        customSyllabusTopicsNote: customSyllabusTopicsNote.trim().slice(0, 300),
        favoriteFilmIndustry: favoriteFilmIndustry !== 'None' ? favoriteFilmIndustry : undefined,
        favoriteMovieCharacter: favoriteMovieCharacter.trim().slice(0, 60) || undefined,
        ...(role === 'teacher'
          ? {
              teachingClasses: teachingClasses.length > 0 ? teachingClasses : [classLevel],
              teachingSections: teachingSections.length > 0 ? teachingSections : [cleanSection],
              teachingSubjects: subjects.slice(0, 10),
            }
          : {}),
        xpResetEpoch: CURRENT_XP_RESET_EPOCH,
      };

      if (schoolMode === 'create' && newSchoolName.trim().length >= 2) {
        try {
          const created = await registerSchool(
            {
              name: newSchoolName.trim(),
              city: newSchoolCity.trim() || newSchoolState || 'India',
              state: newSchoolState,
              country: cleanCountry,
              board,
              verificationCode: newSchoolCode.trim() || 'SCH-2026',
              createdBy: uid,
            },
            draftProfile
          );
          finalSchoolId = created.id;
          finalSchoolName = created.name.slice(0, 120);
        } catch {
          finalSchoolId = '';
          finalSchoolName = newSchoolName.trim().slice(0, 120);
        }
      } else if (schoolMode === 'request' && newSchoolName.trim().length >= 2) {
        try {
          await requestNewSchoolAddition(uid, {
            schoolName: newSchoolName.trim(),
            city: newSchoolCity.trim() || newSchoolState || 'India',
            country: cleanCountry,
            board,
          });
        } catch {
          // Continue onboarding cleanly even if optional school request fails
        }
        finalSchoolId = '';
        finalSchoolName = `${newSchoolName.trim().slice(0, 96)} (Pending Verification)`.slice(0, 120);
      } else if (finalSchoolId && finalSchoolId !== DEMO_SCHOOL.id) {
        const existsInFirestore = schools.some((s) => s.id === finalSchoolId);
        const chosenSchool = combinedSchools.find((s) => s.id === finalSchoolId);
        try {
          const joinStatus =
            chosenSchool && !existsInFirestore
              ? await joinDirectorySchool(chosenSchool, draftProfile, verificationCode)
              : await joinSchoolWithCode(finalSchoolId, draftProfile, verificationCode);
          setStatusMessage(
            joinStatus === 'approved'
              ? 'School connected!'
              : 'Membership request sent for teacher approval.'
          );
        } catch {
          // Preserve selected school name without blocking user onboarding if school link encounters a transient check
          finalSchoolId = '';
        }
      }

      draftProfile.schoolId = finalSchoolId.slice(0, 128);
      draftProfile.schoolName = finalSchoolName.slice(0, 120);
      await onComplete(draftProfile);
    } catch (err) {
      setStatusTone('error');
      setStatusMessage(formatFriendlyOnboardingError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative min-h-screen ss-canvas ss-surface-auth text-slate-900 dark:text-slate-100 py-6 sm:py-10 px-3.5 sm:px-4 pb-safe">
      <AnimatedBackdrop preset="cosmic" variant="auth" />
      <div className="relative z-10 max-w-3xl mx-auto ss-glass-panel rounded-2xl p-5 sm:p-8">
        <div className="flex items-start justify-between gap-3 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Complete Your Study Sphere Profile
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Personalise your board syllabus, preferred language, and classroom community.
            </p>
            {email && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Signed in as <span className="font-medium text-slate-700 dark:text-slate-200">{email}</span>
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onSwitchAccount && (
              <button
                type="button"
                onClick={() => void onSwitchAccount()}
                className="min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Switch Account
              </button>
            )}
            <Sparkles className="w-6 h-6 text-indigo-500 shrink-0 hidden sm:block" />
          </div>
        </div>

        {!emailVerified && (
          <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
            Your signed-in email is marked unverified by the authentication provider. If saving fails, tap Switch Account and sign in with a verified Gmail / Google account.
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5 sm:space-y-6 mt-5 sm:mt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Display Name
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Leaderboard Nickname (Privacy-safe)
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Role</label>
              <select
                value={role}
                onChange={(e) => {
                  const nextRole = e.target.value as UserRole;
                  setRole(nextRole);
                  if ((nextRole === 'teacher' || nextRole === 'parent' || nextRole === 'platform_admin') && !targetExamDate) {
                    setExamDateNotAnnounced(true);
                  }
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                {isVerifiedOwnerEmail && (
                  <option value="platform_admin">Study Sphere Owner</option>
                )}
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="parent">Parent / Guardian</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Preferred Language</label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as SupportedLanguage)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Board / State Board</label>
              <BoardSelect value={board} onChange={setBoard} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Class</label>
              <select
                value={classLevel}
                onChange={(e) => setClassLevel(e.target.value as ClassLevel)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                {(['6', '7', '8', '9', '10', '11', '12'] as ClassLevel[]).map((c) => (
                  <option key={c} value={c}>Class {c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Section</label>
              {(() => {
                const chosenSchoolName =
                  schoolMode === 'create' || schoolMode === 'request'
                    ? newSchoolName
                    : combinedSchools.find((s) => s.id === selectedSchoolId)?.name;
                const isGowthami10 = isSriGowthamiClass10(selectedSchoolId, chosenSchoolName, classLevel);
                if (isGowthami10) {
                  const activeSec = normalizeSectionForSchool(section, selectedSchoolId, chosenSchoolName, classLevel);
                  return (
                    <select
                      value={activeSec}
                      onChange={(e) => setSection(e.target.value)}
                      className="w-full rounded-lg border border-indigo-400/60 dark:border-indigo-500/60 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold"
                    >
                      {getAllowedSectionsForSchool(selectedSchoolId, chosenSchoolName, classLevel).map((sec) => (
                        <option key={sec} value={sec}>
                          Section {sec} (Sri Gowthami)
                        </option>
                      ))}
                    </select>
                  );
                }
                return (
                  <input
                    type="text"
                    maxLength={12}
                    value={section}
                    onChange={(e) => setSection(e.target.value.toUpperCase())}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                );
              })()}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Academic Year</label>
              <select
                value={academicYear}
                onChange={(e) => {
                  setAcademicYear(e.target.value);
                  setSyllabusReviewed(false);
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                {ACADEMIC_YEAR_OPTIONS.map((yr) => (
                  <option key={yr} value={yr}>{yr}</option>
                ))}
              </select>
            </div>
          </div>

          {role === 'teacher' && (
            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/8 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200">
                <GraduationCap className="w-4 h-4 text-indigo-500" />
                Select Classes &amp; Sections You Teach (Teacher Workspace Filter)
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {(['6', '7', '8', '9', '10', '11', '12'] as ClassLevel[]).map((cls) => {
                    const active = teachingClasses.includes(cls);
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() =>
                          setTeachingClasses((prev) =>
                            prev.includes(cls)
                              ? prev.length > 1
                                ? prev.filter((c) => c !== cls)
                                : prev
                              : [...prev, cls].sort((a, b) => Number(a) - Number(b))
                          )
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Class {cls}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 mr-1">Sections:</span>
                  {['A', 'B', 'C', 'D'].map((sec) => {
                    const active = teachingSections.includes(sec);
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() =>
                          setTeachingSections((prev) =>
                            prev.includes(sec)
                              ? prev.length > 1
                                ? prev.filter((s) => s !== sec)
                                : prev
                              : [...prev, sec].sort()
                          )
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                          active
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Sec {sec}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {role === 'parent' && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 flex items-start gap-2.5 text-xs text-emerald-900 dark:text-emerald-200">
              <KeyRound className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <strong>Parent / Guardian Setup:</strong> Select your child&apos;s board and primary class above. After launching, open the <strong>Parent Progress</strong> tab and enter your child&apos;s 8-character Student Parent Connect Code to view their syllabus mastery, exam marks, and class notices.
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {role === 'teacher'
                  ? 'Select Subjects You Teach'
                  : 'Select Your Subjects (Daily Exams generate 2 chapters per subject)'}
              </label>
              <select
                value={competitiveMode}
                onChange={(e) => setCompetitiveMode(e.target.value as CompetitiveMode)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs"
              >
                <option value="None">Board Track Only</option>
                <option value="Foundation">Foundation Track</option>
                <option value="JEE">JEE Preparation</option>
                <option value="NEET">NEET Preparation</option>
                <option value="Olympiad">Olympiad Track</option>
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              {getSubjectsForBoardAndClass(board, classLevel).map((sub) => {
                const active = subjects.includes(sub);
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => toggleSubject(sub)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {sub}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Calendar className="w-4 h-4 text-indigo-500" />
              Exam Starting Date &amp; Your Syllabus Choice (Required — We Never Guess)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Exam Name (Which exam is next?)
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={targetExamName}
                  onChange={(e) => setTargetExamName(e.target.value)}
                  placeholder="e.g. AP SSC Final Board Exams / Term 1"
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Starting Date of Exam
                </label>
                <input
                  type="date"
                  disabled={examDateNotAnnounced}
                  value={examDateNotAnnounced ? '' : targetExamDate}
                  onChange={(e) => setTargetExamDate(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Score Goal in Every Subject
                </label>
                <select
                  value={targetPercentage}
                  onChange={(e) => setTargetPercentage(Number(e.target.value))}
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value={85}>85%+ Mastery</option>
                  <option value={90}>90%+ Distinction</option>
                  <option value={95}>95%+ Topper Target</option>
                  <option value={98}>98%+ State Ranker</option>
                </select>
              </div>
            </div>
            <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={examDateNotAnnounced}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setExamDateNotAnnounced(checked);
                  if (checked) setTargetExamDate('');
                }}
                className="mt-0.5 rounded border-slate-400"
              />
              <span>
                My school or board has not announced the exam starting date yet (leave countdown unset until I enter it).
              </span>
            </label>
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                What syllabus or custom chapter portion do you have? (Optional notes)
              </label>
              <input
                type="text"
                maxLength={300}
                value={customSyllabusTopicsNote}
                onChange={(e) => setCustomSyllabusTopicsNote(e.target.value)}
                placeholder={`e.g. Full ${academicYear} ${board} Class ${classLevel} textbooks + extra problem sets`}
                className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-start gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer rounded-xl border border-indigo-500/30 bg-indigo-500/8 px-3 py-2.5">
              <input
                type="checkbox"
                checked={syllabusReviewed}
                onChange={(e) => setSyllabusReviewed(e.target.checked)}
                className="mt-0.5 rounded border-indigo-500"
              />
              <span>
                I confirm my syllabus selection: <strong>{board}</strong> · Class {classLevel} · Academic Year{' '}
                <strong>{academicYear}</strong> across {subjects.length} subjects/languages ({subjects.join(', ')}).
              </span>
            </label>
          </div>

          <div className="rounded-xl border border-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-950/20 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-800 dark:text-indigo-200">
              <Film className="w-4 h-4 text-indigo-500" />
              Movie &amp; Character Study Theme (Optional Fun Analogies)
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              Optional: pick your favourite cinema industry and hero/character so AI Tutor, Study Videos, Arena challenges, and Viggi use fun examples alongside pure syllabus accuracy.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Favourite Cinema Industry</label>
                <select
                  value={favoriteFilmIndustry}
                  onChange={(e) => setFavoriteFilmIndustry(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="None">None / Pure Academic Focus</option>
                  <option value="Tollywood">Tollywood (Telugu Cinema)</option>
                  <option value="Bollywood">Bollywood (Hindi Cinema)</option>
                  <option value="Hollywood">Hollywood (Action / Sci-Fi)</option>
                  <option value="Kollywood">Kollywood (Tamil Cinema)</option>
                  <option value="Mollywood">Mollywood (Malayalam Cinema)</option>
                  <option value="Anime / Animation">Anime / Animation</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Favourite Movie Character / Hero (Optional)</label>
                <input
                  type="text"
                  maxLength={60}
                  value={favoriteMovieCharacter}
                  onChange={(e) => setFavoriteMovieCharacter(e.target.value)}
                  placeholder="e.g., Spider-Man, Baahubali, RRR, Iron Man"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-indigo-500" />
                School Connection
              </span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                {(['join', 'request', 'create'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSchoolMode(m)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                      schoolMode === m
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {m === 'join' ? 'Find School' : m === 'request' ? 'Request School' : 'Register School'}
                  </button>
                ))}
              </div>
            </div>

            {schoolMode === 'join' ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <select
                    aria-label="Filter by Indian State or UT"
                    value={stateFilter}
                    onChange={(e) => setStateFilter(e.target.value)}
                    className="sm:col-span-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    <option value="All">All 28 States &amp; 8 UTs ({INDIA_UDISE_SCALE_SUMMARY.totalSchoolsLabel})</option>
                    {INDIAN_STATES_AND_UTS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Search school, city, mandal (e.g. Tirumala, Sri Gowthami, Rajahmundry)..."
                    value={schoolSearch}
                    onChange={(e) => setSchoolSearch(e.target.value)}
                    className="sm:col-span-5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => void handleLiveSchoolLookup()}
                    disabled={searchingLive}
                    className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-60"
                  >
                    <Search className="w-3.5 h-3.5" />
                    {searchingLive ? 'Searching...' : 'Search 14.9L Live'}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={selectedSchoolId}
                    onChange={(e) => setSelectedSchoolId(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    <option value="">Independent Learner (Join school later)</option>
                    {filteredSchools.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} — {s.city}{s.state ? `, ${s.state}` : ''} ({s.board})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Verification Code (optional for Directory schools)"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.toUpperCase())}
                    className="w-full min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
                  />
                </div>
                {schoolSearch.trim().length >= 2 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {searchingLive ? 'Searching India schools...' : filteredSchools.length > 0 ? 'Instant matches:' : 'Not listed yet?'}
                    </span>
                    {filteredSchools.slice(0, 5).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSelectedSchoolId(s.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                          selectedSchoolId === s.id
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {s.name} · {s.city}
                      </button>
                    ))}
                    {!filteredSchools.some((s) => s.name.toLowerCase() === schoolSearch.trim().toLowerCase()) && (
                      <button
                        type="button"
                        onClick={() => {
                          const instant = buildInstantCustomSchool({
                            query: schoolSearch,
                            state: stateFilter,
                            board,
                          });
                          setLiveSchools((prev) => mergeUniqueSchools([instant], prev));
                          setSelectedSchoolId(instant.id);
                          setStatusTone('info');
                          setStatusMessage(`Selected "${instant.name}" immediately!`);
                        }}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-emerald-500/45 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                      >
                        + Use &ldquo;{schoolSearch.trim()}&rdquo; immediately
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="School Full Name"
                  value={newSchoolName}
                  onChange={(e) => setNewSchoolName(e.target.value)}
                  className="min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="City / Town / Village"
                  value={newSchoolCity}
                  onChange={(e) => setNewSchoolCity(e.target.value)}
                  className="min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <select
                  aria-label="School State or UT"
                  value={newSchoolState}
                  onChange={(e) => setNewSchoolState(e.target.value)}
                  className="min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  {INDIAN_STATES_AND_UTS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {schoolMode === 'create' && (
                  <input
                    type="text"
                    placeholder="Set Code (e.g. TPS-2026)"
                    value={newSchoolCode}
                    onChange={(e) => setNewSchoolCode(e.target.value.toUpperCase())}
                    className="min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
                  />
                )}
              </div>
            )}
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              checked={parentConsent}
              onChange={(e) => setParentConsent(e.target.checked)}
              className="mt-0.5 rounded border-slate-400"
            />
            <span>
              I confirm appropriate student/guardian consent for academic progress tracking. Private AI tutor chats and answer-sheet photographs stay private and are never publicly shared.
            </span>
          </label>

          {statusMessage && (
            <div
              role={statusTone === 'error' ? 'alert' : 'status'}
              className={`rounded-lg border px-3.5 py-2.5 text-xs ${
                statusTone === 'error'
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                  : 'border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
              }`}
            >
              {statusMessage}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl ss-btn-primary px-6 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              {saving ? 'Setting Up Workspace...' : 'Launch Study Sphere'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
