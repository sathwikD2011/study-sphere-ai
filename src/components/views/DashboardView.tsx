import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpenCheck,
  Bot,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Coins,
  Compass,
  FileCheck2,
  FileText,
  Flame,
  Gamepad2,
  GraduationCap,
  Library,
  Lightbulb,
  PenTool,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
  Trophy,
  Users,
  Zap,
  FlaskConical,
  BookOpen,
} from 'lucide-react';
import { MetricTile, SectionHeading, SurfaceCard, WorkspaceTabs } from '../ui/DesignSystem';
import { getScholarRank } from '../../data/arenaQuests';
import { computeDailyMissionsStatus, getLocalDateKey, getProfileThemeMeta } from '../../data/gamingRewards';
import type { RewardsTabId } from './RewardsHubView';
import {
  ACADEMIC_YEAR_OPTIONS,
  getCurrentAcademicYear,
  getInvalidSubjectsForBoardAndClass,
  getSubjectsForBoardAndClass,
  sanitizeSubjectsForBoardAndClass,
} from '../../data/verifiedSyllabi';
import { playClickSound, playVictorySound } from '../../lib/gameAudio';
import { getTranslations } from '../../lib/i18n';
import { DAILY_LONG_ANSWER_MINIMUM, getDailyLongAnswerCount } from '../../lib/dailyRulesEngine';
import {
  computeExamCountdown,
  computeSubjectMasteryAnalysis,
  generateBalanced95MasteryPlan,
} from '../../lib/masteryEngine';
import { getLocalDateStr } from '../../lib/studyReminders';
import { loadSyllabusSyncReport, needsYearToYearSyllabusCheck } from '../../lib/syllabusUpdater';
import { BoardSelect } from '../BoardSelect';
import {
  DailyStudyBarChart,
  ScoreTrendChart,
  StreakHeatmapCard,
  SubjectProgressGroupedBars,
  SyllabusRingChart,
} from '../Charts';
import { DailyMysteryChest } from '../DailyMysteryChest';
import { DemoGuideVideoCard } from '../DemoGuideVideoCard';
import { ExamCountdownReminderStrip } from '../ExamScheduleAndDailyRoutine';
import { InteractiveConceptLab } from '../InteractiveConceptLab';
import { RulesBoardSection } from '../RulesBoardModal';
import {
  buildDailyScheduleRoutine,
  loadDailyRoutinePrefs,
} from '../../lib/examScheduleService';
import type {
  AchievementClaim,
  ChapterProgress,
  ClassLevel,
  CompetitiveMode,
  EducationBoard,
  ExamRecord,
  NavSectionId,
  PublicProfile,
  StudyNote,
  StudyPlanItem,
  SubjectSyllabus,
  UpcomingExamSchedule,
  UserProfile,
} from '../../types/studySphere';

interface DashboardViewProps {
  profile: UserProfile;
  isDemoMode: boolean;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  studyPlans: StudyPlanItem[];
  exams: ExamRecord[];
  upcomingExams?: UpcomingExamSchedule[];
  notes?: StudyNote[];
  claims: AchievementClaim[];
  leaderboard: PublicProfile[];
  coinsBalance?: number;
  completedStageIds?: string[];
  onNavigate: (section: NavSectionId) => void;
  onOpenPlannerTab?: (tab: 'daily_schedule' | 'timetable' | 'chapter_practice' | 'exams_reminders') => void;
  onOpenRewards?: (tab?: RewardsTabId) => void;
  onOpenRolePortal?: (tab: 'teacher' | 'parent') => void;
  onQuickStartDailyExam: (subject: string, chapters: string[], quizMode?: boolean) => void;
  onQuickStartLongAnswers?: (subject: string, chapters: string[]) => void;
  onTogglePlanTask: (task: StudyPlanItem) => void;
  onUpdateProfile?: (patch: Partial<UserProfile>) => Promise<void>;
  onSavePlanBatch?: (tasks: StudyPlanItem[]) => Promise<void>;
  onAskTutorAboutConcept?: (subject: string, prompt: string) => void;
  onClaimQuestXp?: (
    claimKey: string,
    xpAmount: number,
    badgeId?: string,
    coinsAmount?: number
  ) => Promise<void | { awarded?: boolean; xpDelta?: number; coinsAwarded?: number }>;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  isDemoMode,
  syllabi,
  progressMap,
  studyPlans,
  exams,
  upcomingExams = [],
  notes = [],
  claims,
  leaderboard,
  coinsBalance,
  completedStageIds = [],
  onNavigate,
  onOpenPlannerTab,
  onOpenRewards,
  onOpenRolePortal,
  onQuickStartDailyExam,
  onQuickStartLongAnswers,
  onTogglePlanTask,
  onUpdateProfile,
  onSavePlanBatch,
  onAskTutorAboutConcept,
  onClaimQuestXp,
}) => {
  const t = getTranslations(profile.preferredLanguage);
  const [dashTab, setDashTab] = useState<'overview' | 'analytics' | 'exams_plan' | 'rewards_labs'>('overview');
  const rank = getScholarRank(profile.level);
  const xpIntoLevel = profile.xp % 100;
  const allChapters = syllabi.flatMap((s) =>
    s.units.flatMap((u) => u.chapters.map((c) => ({ ...c, subject: s.subject })))
  );
  const completedCount = allChapters.filter((c) => progressMap[c.id]?.completed).length;
  const syllabusPct = allChapters.length > 0 ? Math.round((completedCount / allChapters.length) * 100) : 0;

  const todayD = new Date();
  const todayStr = `${todayD.getFullYear()}-${String(todayD.getMonth() + 1).padStart(2, '0')}-${String(todayD.getDate()).padStart(2, '0')}`;
  const routineRows = useMemo(
    () =>
      buildDailyScheduleRoutine({
        todayStr,
        studyPlans,
        upcomingExams,
        syllabi,
        progressMap,
        routinePrefs: loadDailyRoutinePrefs(profile.uid),
        profileSubjects: profile.subjects,
      }),
    [todayStr, studyPlans, upcomingExams, syllabi, progressMap, profile.uid, profile.subjects]
  );

  const openPlannerTab = (tab: 'daily_schedule' | 'timetable' | 'chapter_practice' | 'exams_reminders') => {
    if (onOpenPlannerTab) {
      onOpenPlannerTab(tab);
    } else {
      onNavigate('planner');
    }
  };

  const evaluatedExams = exams.filter((e) => typeof e.percentage === 'number');
  const recentResults = evaluatedExams.slice(0, 4);

  // Subject comparative metrics: syllabus completion, concept clarity, and exam averages
  const subjectGroupedStats = syllabi.map((s) => {
    const chs = s.units.flatMap((u) => u.chapters);
    const done = chs.filter((c) => progressMap[c.id]?.completed).length;
    const sylPct = chs.length > 0 ? (done / chs.length) * 100 : 0;
    const clarityPct =
      chs.length > 0
        ? chs.reduce((acc, c) => acc + (progressMap[c.id]?.understandingScore ?? 50), 0) / chs.length
        : 50;
    const subExams = evaluatedExams.filter((e) => e.subject === s.subject);
    const examAvgPct =
      subExams.length > 0
        ? subExams.reduce((acc, e) => acc + (e.percentage || 0), 0) / subExams.length
        : null;
    return {
      subject: s.subject,
      syllabusPct: sylPct,
      clarityPct,
      examAvgPct,
      examCount: subExams.length,
    };
  });

  const weakSubjects = subjectGroupedStats.filter((s) => s.examCount > 0 && (s.examAvgPct ?? 100) < 65);
  const weakFlaggedChapters = allChapters.filter((c) => progressMap[c.id]?.isWeak);

  // Compute Section, Class, and School ranks from leaderboard
  const sortedSchool = [...leaderboard]
    .filter((p) => !profile.schoolId || p.schoolId === profile.schoolId)
    .sort((a, b) => b.xp - a.xp);
  const sortedClass = sortedSchool.filter((p) => p.classLevel === profile.classLevel);
  const sortedSection = sortedClass.filter((p) => (p.section || 'A') === (profile.section || 'A'));

  const findRank = (list: PublicProfile[]) => {
    const idx = list.findIndex((p) => p.uid === profile.uid);
    return idx >= 0 ? `#${idx + 1}` : '—';
  };

  // Daily 2-chapter recommendations per subject
  const dailyRecommendations = syllabi.map((s) => {
    const subChapters = s.units.flatMap((u) => u.chapters);
    const prioritized = [...subChapters].sort((a, b) => {
      const aWeak = progressMap[a.id]?.isWeak ? -2 : 0;
      const bWeak = progressMap[b.id]?.isWeak ? -2 : 0;
      const aDone = progressMap[a.id]?.completed ? 1 : 0;
      const bDone = progressMap[b.id]?.completed ? 1 : 0;
      return aWeak + aDone - (bWeak + bDone);
    });
    return {
      subject: s.subject,
      chapters: prioritized.slice(0, 2).map((c) => c.title),
    };
  });

  const trendPoints = [...evaluatedExams]
    .slice(0, 6)
    .reverse()
    .map((e, i) => ({ label: `${e.subject.slice(0, 4)} #${i + 1}`, score: e.percentage || 0 }));

  const targetPct = profile.targetPercentage || 95;
  const countdown = useMemo(
    () => computeExamCountdown(profile.targetExamDate, profile.targetExamName),
    [profile.targetExamDate, profile.targetExamName]
  );
  const mastery = useMemo(
    () => computeSubjectMasteryAnalysis(syllabi, progressMap, exams, studyPlans, notes, targetPct),
    [syllabi, progressMap, exams, studyPlans, notes, targetPct]
  );
  const todayLongCount = useMemo(
    () => getDailyLongAnswerCount(profile.uid, exams, todayStr),
    [profile.uid, exams, todayStr]
  );

  // Exam Countdown & Target % inline editor state (never auto-invent dates)
  const [editingCountdown, setEditingCountdown] = useState(!profile.targetExamDate);
  const [examNameDraft, setExamNameDraft] = useState(profile.targetExamName || '');
  const [examDateDraft, setExamDateDraft] = useState(profile.targetExamDate || '');
  const [targetPctDraft, setTargetPctDraft] = useState(targetPct);
  const [savingGoal, setSavingGoal] = useState(false);

  // "What Syllabus Do You Have?" inline setup/confirmation state
  const [showSyllabusSetup, setShowSyllabusSetup] = useState(!profile.syllabusConfirmed);
  const [draftBoard, setDraftBoard] = useState<EducationBoard>(profile.board);
  const [draftClass, setDraftClass] = useState<ClassLevel>(profile.classLevel);
  const [draftAcademicYear, setDraftAcademicYear] = useState(
    profile.academicYear || getCurrentAcademicYear()
  );
  const [draftTrack, setDraftTrack] = useState<CompetitiveMode>(profile.competitiveMode);
  const [draftSubjects, setDraftSubjects] = useState<string[]>(profile.subjects);
  const [draftSyllabusNote, setDraftSyllabusNote] = useState(profile.customSyllabusTopicsNote || '');
  const [savingSyllabus, setSavingSyllabus] = useState(false);
  const [goalFeedback, setGoalFeedback] = useState<string | null>(null);
  const [balancingPlan, setBalancingPlan] = useState(false);

  const yearCheck = useMemo(
    () => needsYearToYearSyllabusCheck(profile, loadSyllabusSyncReport(profile.uid)),
    [profile]
  );

  useEffect(() => {
    setExamNameDraft(profile.targetExamName || '');
    setExamDateDraft(profile.targetExamDate || '');
    setTargetPctDraft(profile.targetPercentage || 95);
    setDraftBoard(profile.board);
    setDraftClass(profile.classLevel);
    setDraftAcademicYear(profile.academicYear || getCurrentAcademicYear());
    setDraftTrack(profile.competitiveMode);
    setDraftSubjects(profile.subjects);
    setDraftSyllabusNote(profile.customSyllabusTopicsNote || '');
    if (!profile.targetExamDate) {
      setEditingCountdown(true);
    }
    if (profile.syllabusConfirmed === false) {
      setShowSyllabusSetup(true);
    }
  }, [
    profile.targetExamName,
    profile.targetExamDate,
    profile.targetPercentage,
    profile.board,
    profile.classLevel,
    profile.academicYear,
    profile.competitiveMode,
    profile.subjects,
    profile.customSyllabusTopicsNote,
    profile.syllabusConfirmed,
  ]);

  const syllabusSubjectOptions = useMemo(
    () => Array.from(new Set([...getSubjectsForBoardAndClass(draftBoard, draftClass), ...draftSubjects])),
    [draftBoard, draftClass, draftSubjects]
  );
  const invalidProfileSubjects = useMemo(
    () => getInvalidSubjectsForBoardAndClass(profile.board, profile.classLevel, profile.subjects),
    [profile.board, profile.classLevel, profile.subjects]
  );

  const handleSaveExamCountdown = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateProfile) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(examDateDraft)) {
      setGoalFeedback('Please pick your Exam Starting Date before saving (we never choose one automatically).');
      return;
    }
    setSavingGoal(true);
    try {
      await onUpdateProfile({
        targetExamName: examNameDraft.trim().slice(0, 80) || `${profile.board} Class ${profile.classLevel} Exams`,
        targetExamDate: examDateDraft,
        targetPercentage: Math.min(100, Math.max(50, Math.round(targetPctDraft))),
      });
      setEditingCountdown(false);
      setGoalFeedback('Exam starting date and 95%+ score target saved.');
    } finally {
      setSavingGoal(false);
    }
  };

  const handleClearExamDate = async () => {
    if (!onUpdateProfile) return;
    setSavingGoal(true);
    try {
      setExamDateDraft('');
      await onUpdateProfile({
        targetExamName: examNameDraft.trim().slice(0, 80),
        targetExamDate: '',
        targetPercentage: Math.min(100, Math.max(50, Math.round(targetPctDraft))),
      });
      setGoalFeedback('Exam starting date cleared. Enter your starting date whenever announced.');
    } finally {
      setSavingGoal(false);
    }
  };

  const handleConfirmSyllabus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateProfile) return;
    setSavingSyllabus(true);
    try {
      const safeSubjects = draftSubjects.length > 0 ? draftSubjects.slice(0, 12) : profile.subjects;
      await onUpdateProfile({
        board: draftBoard,
        classLevel: draftClass,
        academicYear: draftAcademicYear.trim().slice(0, 16) || getCurrentAcademicYear(),
        competitiveMode: draftTrack,
        subjects: safeSubjects,
        customSyllabusTopicsNote: draftSyllabusNote.trim().slice(0, 300),
        syllabusConfirmed: true,
      });
      setShowSyllabusSetup(false);
      setGoalFeedback(`Confirmed ${draftBoard} Class ${draftClass} (${draftAcademicYear}) syllabus across ${safeSubjects.length} subjects.`);
    } finally {
      setSavingSyllabus(false);
    }
  };

  const handleAutoBalanceAllSubjects = async () => {
    if (!onSavePlanBatch) {
      onNavigate('planner');
      return;
    }
    setBalancingPlan(true);
    try {
      playClickSound();
      const { summary, tasks } = generateBalanced95MasteryPlan({
        profile,
        syllabi,
        progressMap,
        exams,
        notes,
        startDate: getLocalDateStr(),
        hoursPerDay: 3,
      });
      await onSavePlanBatch(tasks);
      setGoalFeedback(summary);
    } finally {
      setBalancingPlan(false);
    }
  };

  const activeProfileTheme = getProfileThemeMeta(profile.profileTheme);

  return (
    <div className="ss-dashboard-v2 space-y-6 sm:space-y-7">
      {/* Welcome Banner — Calm, Spacious, Single Focal Action */}
      <section
        className={`ss-glass-panel ss-dashboard-hero rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch ${
          activeProfileTheme ? activeProfileTheme.panelClasses : ''
        }`}
      >
        <div className="lg:col-span-8 p-5 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
              {t.classLabel} {profile.classLevel} · {profile.board} · {t.sectionLabel} {profile.section || 'A'} · {profile.academicYear}
              {isDemoMode ? ` · ${t.demoModeLabel}` : ''}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              {t.welcomeBack}, {profile.displayName}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              Pick up where you left off across {profile.subjects.length} subjects at your own pace — no forced daily rules or penalties.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('syllabus')}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <span>Continue Learning</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tutor')}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/75 dark:bg-slate-900/60 px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Bot className="w-4 h-4 text-indigo-500" />
              <span>Ask AI Tutor</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 min-h-[190px] relative bg-slate-950 border-t lg:border-t-0 lg:border-l border-slate-800/70">
          <img
            src="/src/assets/images/futuristic_book_devices_emblem_1796733533362.jpg"
            alt="Study Sphere cosmic learning emblem"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050814]/95 via-[#050814]/45 to-transparent flex items-end p-5">
            <div className="w-full space-y-2 text-xs text-slate-200">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-white">Level {profile.level} · {rank.title}</span>
                <span className="tabular-nums text-sky-300 font-medium">{xpIntoLevel}/100 XP</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full ss-beam transition-all duration-300"
                  style={{ width: `${Math.max(4, xpIntoLevel)}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 tabular-nums text-slate-300">
                <span>{profile.xp} Total XP</span>
                <span>{syllabusPct}% syllabus complete</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Eight direct routes into the core Study Sphere learning ecosystem */}
      <section aria-label="Quick Actions" className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {(
          [
            { label: 'Ask AI Teacher', subtitle: 'Doubts & explanations', icon: Bot, target: 'tutor' as NavSectionId },
            { label: 'My Notes', subtitle: 'Personal library & sheets', icon: FileText, target: 'notes' as NavSectionId },
            { label: 'Mock Exams', subtitle: 'Practice & evaluation', icon: ClipboardCheck, target: 'exams' as NavSectionId },
            { label: 'Learning Studios', subtitle: '3D, whiteboard & creation', icon: PenTool, target: 'ecosystem' as NavSectionId },
            { label: 'Virtual Lab', subtitle: 'Explore STEM experiments', icon: FlaskConical, target: 'labverse' as NavSectionId },
            { label: 'Discovery', subtitle: 'Explore ideas & concepts', icon: Compass, target: 'discovery' as NavSectionId },
            { label: 'Exam Prep', subtitle: 'Plans, PYQs & strategy', icon: Target, target: 'exam_prep' as NavSectionId },
            { label: 'Study Rooms', subtitle: 'Learn with your community', icon: Users, target: 'community' as NavSectionId },
          ]
        ).map(({ label, subtitle, icon: Icon, target }) => (
          <SurfaceCard
            key={label}
            padded="sm"
            interactive
            onClick={() => onNavigate(target)}
            className="flex items-center gap-3.5 min-h-[76px]"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{label}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{subtitle}</div>
            </div>
          </SurfaceCard>
        ))}
      </section>

      {/* Progressive Disclosure Navigation Tabs */}
      <WorkspaceTabs
        variant="underline"
        ariaLabel="Dashboard workspace views"
        activeId={dashTab}
        onChange={setDashTab}
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'analytics', label: 'Analytics & Mastery' },
          { id: 'exams_plan', label: 'Exams & Plan' },
          { id: 'rewards_labs', label: 'Rewards & Labs' },
        ]}
      />

      {/* OVERVIEW TAB — Clean, Uncluttered, Balanced Hierarchy */}
      {dashTab === 'overview' && (
        <div className="space-y-6">
          {/* Teacher & Parent Role Portal Strip (only shown when relevant) */}
          {(profile.role === 'teacher' || profile.role === 'school_admin' || profile.role === 'parent' || isDemoMode) && (
            <SurfaceCard padded="sm" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
                  {profile.role === 'parent' ? <Shield className="w-4 h-4" /> : <GraduationCap className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {profile.role === 'teacher' || profile.role === 'school_admin'
                      ? `Teacher Portal · Classes ${(profile.teachingClasses && profile.teachingClasses.length > 0 ? profile.teachingClasses : [profile.classLevel]).join(', ')}`
                      : profile.role === 'parent'
                        ? `Parent Progress · ${profile.linkedChildrenUids?.length || 0} Child Linked`
                        : 'Teacher & Parent Portals'}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Track student mastery, review marks, and view class progress.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {(profile.role === 'teacher' || profile.role === 'school_admin' || isDemoMode) && (
                  <button
                    type="button"
                    onClick={() => onOpenRolePortal?.('teacher')}
                    className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg ss-btn-primary px-3.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Teacher Portal
                  </button>
                )}
                {(profile.role === 'parent' || isDemoMode) && (
                  <button
                    type="button"
                    onClick={() => onOpenRolePortal?.('parent')}
                    className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    Parent Portal
                  </button>
                )}
              </div>
            </SurfaceCard>
          )}

          {/* 4-Column Key Metrics (replaces cramped 7-column strip) */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricTile
              label="Level & XP"
              value={`Lv.${profile.level}`}
              helper={`${profile.xp} total XP`}
              icon={Sparkles}
              onClick={() => setDashTab('analytics')}
            />
            <MetricTile
              label="Syllabus Done"
              value={`${syllabusPct}%`}
              helper={`${completedCount} of ${allChapters.length} chapters`}
              icon={BookOpenCheck}
              onClick={() => onNavigate('syllabus')}
            />
            <MetricTile
              label="Exams Completed"
              value={evaluatedExams.length}
              helper={evaluatedExams.length > 0 ? `${Math.round(evaluatedExams.reduce((s, e) => s + (e.percentage || 0), 0) / evaluatedExams.length)}% avg score` : 'Take your first test'}
              icon={ClipboardCheck}
              onClick={() => onNavigate('results')}
            />
            <MetricTile
              label="Personal Library"
              value={notes.length}
              helper="Notes, sheets & papers"
              icon={Library}
              onClick={() => onNavigate('notes')}
            />
          </section>

          {/* Balanced 2-Column Workspace Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 7 cols: My Subjects */}
            <SurfaceCard className="lg:col-span-7 space-y-4">
              <SectionHeading
                title="My Subjects"
                subtitle={`${profile.board} · Class ${profile.classLevel} syllabus progress`}
                action={
                  <button
                    type="button"
                    onClick={() => onNavigate('syllabus')}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap"
                  >
                    View Syllabus
                  </button>
                }
              />
              {subjectGroupedStats.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                  No subjects loaded yet. Visit My Syllabus or Settings to configure your board and subjects.
                </p>
              ) : (
                <div className="divide-y divide-slate-200/75 dark:divide-slate-800/75">
                  {subjectGroupedStats.slice(0, 6).map((item) => (
                    <button
                      key={item.subject}
                      type="button"
                      onClick={() => onNavigate('syllabus')}
                      className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:opacity-85 transition-opacity cursor-pointer"
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {item.subject}
                          </span>
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                            {Math.round(item.syllabusPct)}% complete
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full ss-beam transition-all duration-300"
                            style={{ width: `${Math.max(item.syllabusPct > 0 ? 4 : 0, Math.min(100, item.syllabusPct))}%` }}
                          />
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </SurfaceCard>

            {/* Right 5 cols: Examination Centre & Personal Library */}
            <div className="lg:col-span-5 space-y-6">
              <SurfaceCard className="space-y-4">
                <SectionHeading
                  title="Examination Centre"
                  subtitle="Papers, mock tests & evaluation"
                  action={
                    <button
                      type="button"
                      onClick={() => onNavigate('exams')}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Open
                    </button>
                  }
                />
                {recentResults.length === 0 ? (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      Generate a question paper or practice a quick quiz whenever you feel ready.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('exams')}
                      className="min-h-[38px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <ClipboardCheck className="w-4 h-4" />
                      Start an Exam
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200/75 dark:divide-slate-800/75">
                    {recentResults.slice(0, 3).map((ex) => (
                      <div key={ex.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-900 dark:text-white truncate">{ex.subject}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{ex.chapters.join(', ')}</div>
                        </div>
                        <div className="text-right tabular-nums shrink-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            {Math.round(ex.percentage ?? 0)}%
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {ex.provisionalMarks ?? 0}/{ex.totalMarks}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </SurfaceCard>

              <SurfaceCard className="space-y-4">
                <SectionHeading
                  title="Personal Library"
                  subtitle="Saved notes, sheets & summaries"
                  action={
                    <button
                      type="button"
                      onClick={() => onNavigate('notes')}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Open Library
                    </button>
                  }
                />
                {notes.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    Save generated notes, mind maps, and study sheets from AI Assistant or Studios to organize them in folders.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200/75 dark:divide-slate-800/75">
                    {notes.slice(0, 3).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => onNavigate('notes')}
                        className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:opacity-80 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-900 dark:text-white truncate">{n.title}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {n.subject} · {n.type}
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </SurfaceCard>
            </div>
          </div>

          {/* Recently Used Studios */}
          <section className="space-y-3">
            <SectionHeading
              title="Study Studios"
              subtitle="Launch dedicated workspaces for creative and practical learning"
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('ecosystem')}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap"
                >
                  All Studios
                </button>
              }
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(
                [
                  { title: 'Interactive Learning', desc: '3D models & virtual labs', icon: FlaskConical, target: 'videos' as NavSectionId },
                  { title: 'Studio Ecosystem', desc: 'Slides, Mind Maps & Coding', icon: Compass, target: 'ecosystem' as NavSectionId },
                  { title: 'Comics Studio', desc: 'Visual story lessons', icon: BookOpen, target: 'comics' as NavSectionId },
                  { title: 'Practice Arena', desc: 'Optional quizzes & challenges', icon: Gamepad2, target: 'arena' as NavSectionId },
                ]
              ).map(({ title, desc, icon: Icon, target }) => (
                <SurfaceCard
                  key={title}
                  padded="sm"
                  interactive
                  onClick={() => onNavigate(target)}
                  className="space-y-2"
                >
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{desc}</div>
                  </div>
                </SurfaceCard>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Gaming & Rewards Quick Hub Strip (shown under Rewards & Labs tab) */}
      {dashTab === 'rewards_labs' && (() => {
        const effectiveCoins = coinsBalance ?? profile.sphereCoins ?? 0;
        const dailySummary = computeDailyMissionsStatus({
          dateKey: getLocalDateKey(),
          studyPlans,
          exams,
          claims,
          dailyMetrics: {
            lessonsCompleted: completedStageIds.length + completedCount,
          },
        });
        const missionsDone = dailySummary.filter((m) => m.completed || m.claimed).length;
        const openRewards = (tab: RewardsTabId) => {
          if (onOpenRewards) {
            onOpenRewards(tab);
          } else {
            onNavigate('rewards');
          }
        };
        return (
          <section className="ss-glass-panel rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                  {effectiveCoins} Sphere Coins
                </span>
              </div>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">|</span>
              <div className="flex items-center gap-1.5">
                <Target className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                  Daily Missions: {missionsDone}/{dailySummary.length} Ready
                </span>
              </div>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">|</span>
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-500 shrink-0" />
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {profile.squadName || 'Join a Study Squad'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openRewards('missions')}
                className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 border border-amber-500/35 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Daily Spin &amp; Missions
              </button>
              <button
                type="button"
                onClick={() => onNavigate('arena')}
                className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                <Gamepad2 className="w-3.5 h-3.5 text-sky-500" />
                Vault &amp; Sports Arena
              </button>
              <button
                type="button"
                onClick={() => openRewards('adventure')}
                className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5 text-indigo-500" />
                Adventure ({completedStageIds.length} Stages)
              </button>
              <button
                type="button"
                onClick={() => openRewards('battles')}
                className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                <Swords className="w-3.5 h-3.5 text-rose-500" />
                Live Battle
              </button>
              <button
                type="button"
                onClick={() => openRewards('avatar')}
                className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                Avatar &amp; Shop
              </button>
              <button
                type="button"
                onClick={() => openRewards('certificates')}
                className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                <FileCheck2 className="w-3.5 h-3.5 text-emerald-500" />
                Certificates
              </button>
            </div>
          </section>
        );
      })()}

      {/* Daily Mystery Treasure Chest */}
      {dashTab === 'rewards_labs' && (
        <DailyMysteryChest
          todayStr={todayStr}
          syllabi={syllabi}
          claims={claims}
          onClaimMysteryReward={onClaimQuestXp}
          onOpenArenaHotSeat={() => onNavigate('arena')}
        />
      )}

      {/* Futuristic "Aim Full, Get Full" Live Telemetry & Rapid Subject Dock */}
      {dashTab === 'exams_plan' && (
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="ss-glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Long-Answer Practice</span>
              <span className="font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {todayLongCount} Today · Optional
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full ss-beam transition-all duration-300"
                style={{ width: `${todayLongCount > 0 ? Math.min(100, Math.round((todayLongCount / DAILY_LONG_ANSWER_MINIMUM) * 100)) : 0}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              Optional descriptive practice whenever you want. No daily requirement and no XP penalties for missed days.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const rec = dailyRecommendations[0];
              if (onQuickStartLongAnswers && rec) {
                onQuickStartLongAnswers(rec.subject, rec.chapters);
              } else {
                onNavigate('exams');
              }
            }}
            className="min-h-[38px] inline-flex items-center justify-between gap-2 rounded-xl ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 cursor-pointer whitespace-nowrap"
          >
            <span>Practice Long Answer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="ss-glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Syllabus &amp; Exam Telemetry</span>
              <span className="font-mono font-bold tabular-nums text-sky-600 dark:text-sky-400">
                {syllabusPct}% Done
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full ss-beam transition-all duration-300"
                style={{ width: `${Math.max(4, syllabusPct)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug tabular-nums">
              {completedCount} of {allChapters.length} chapters mastered · Goal: {targetPct}%+ (“Aim Full, Get Full”).
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onNavigate('videos')}
              className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
            >
              Interactive Studio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pyqs')}
              className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
            >
              Board PYQs
            </button>
          </div>
        </div>

        <div className="ss-glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Rapid Subject Command</span>
              <span className="text-[11px] text-amber-600 dark:text-amber-300 font-semibold">
                {profile.subjects.length} Active
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {profile.subjects.slice(0, 6).map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => {
                    const matched = dailyRecommendations.find((r) => r.subject === sub);
                    onQuickStartDailyExam(sub, matched?.chapters || [sub], true);
                  }}
                  className="rounded-lg border border-slate-300/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/75 hover:border-indigo-400 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 cursor-pointer transition-colors"
                  title={`Launch fast 20-question quiz in ${sub}`}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>
          {onAskTutorAboutConcept && (
            <button
              type="button"
              onClick={() =>
                onAskTutorAboutConcept(
                  mastery.laggingSubjects[0]?.subject || profile.subjects[0] || 'Science',
                  `Help me master ${mastery.laggingSubjects[0]?.weakConcepts[0] || dailyRecommendations[0]?.chapters[0] || 'today’s priority concept'} step by step to score 100%.`
                )
              }
              className="min-h-[38px] inline-flex items-center justify-between gap-2 rounded-xl ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300 cursor-pointer whitespace-nowrap"
            >
              <span>Ask Viggi Alien Tutor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </section>
      )}

      {dashTab === 'rewards_labs' && isDemoMode && (
        <DemoGuideVideoCard
          preferredLanguage={profile.preferredLanguage}
          classLevel={profile.classLevel}
          board={profile.board}
          onOpenFullVideoStudio={() => onNavigate('videos')}
        />
      )}

      {/* Exam Dates, Syllabus & Countdown Reminders Strip */}
      {dashTab === 'exams_plan' && (
        <ExamCountdownReminderStrip
          upcomingExams={upcomingExams}
          onOpenExamSetup={() => openPlannerTab('exams_reminders')}
          onStartPractice={(subject, chapters) => onQuickStartDailyExam(subject, chapters, true)}
        />
      )}

      {/* Main Feature: 95%+ Score Engine, Live Exam Countdown & Equal Subject Mastery */}
      {dashTab === 'analytics' && (
      <section className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-indigo-600 dark:text-indigo-300 font-medium">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Exam Countdown</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-600 dark:text-slate-300">{countdown.examName}</span>
              {countdown.hasExamDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums text-slate-500 dark:text-slate-400">{countdown.examDateIso}</span>
                </>
              )}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {countdown.hasExamDate ? (
                <>
                  <span className="tabular-nums text-amber-600 dark:text-amber-400">
                    {countdown.daysLeft} Days {countdown.hoursLeft}h
                  </span>{' '}
                  left · Goal: {mastery.targetPct}%+ in Every Subject
                </>
              ) : (
                <>
                  <span className="text-amber-600 dark:text-amber-400">
                    Set Your Exam Starting Date
                  </span>{' '}
                  · Goal: {mastery.targetPct}%+ in Every Subject
                </>
              )}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Practice all {mastery.totalSubjects} subjects equally while fixing weak concepts first so no subject lags behind.
            </p>
            {yearCheck.needed && (
              <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-amber-700 dark:text-amber-300">
                <span>{yearCheck.reason}</span>
                <button
                  type="button"
                  onClick={() => onNavigate('syllabus')}
                  className="font-semibold underline cursor-pointer"
                >
                  Check Year-to-Year Syllabus Changes
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setEditingCountdown((v) => !v)}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-500" />
              {editingCountdown ? 'Close Date Editor' : countdown.hasExamDate ? 'Edit Exam Date' : 'Set Exam Starting Date'}
            </button>
            <button
              type="button"
              onClick={() => setShowSyllabusSetup((v) => !v)}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap"
            >
              <BookOpenCheck className="w-3.5 h-3.5 text-emerald-500" />
              {profile.syllabusConfirmed ? 'Edit Syllabus' : 'Confirm Your Syllabus'}
            </button>
            <button
              type="button"
              disabled={balancingPlan}
              onClick={() => void handleAutoBalanceAllSubjects()}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <Target className="w-3.5 h-3.5" />
              {balancingPlan ? 'Balancing Timetable...' : `Auto-Balance for ${mastery.targetPct}%+`}
            </button>
          </div>
        </div>

        {/* Summary Metrics Row (Clean typographic alignment, zero nested card clutter) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Overall Readiness</div>
            <div className="text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
              {mastery.overallReadinessPct}%{' '}
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                / {mastery.targetPct}% goal
              </span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Subjects at {mastery.targetPct}%+</div>
            <div className="text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
              {mastery.subjectsAtTargetCount} of {mastery.totalSubjects}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Equal-Practice Balance</div>
            <div className="text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
              {mastery.equityScorePct}%{' '}
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {mastery.laggingSubjects.length === 0
                  ? '· Balanced'
                  : `· ${mastery.laggingSubjects.length} lagging`}
              </span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Priority Weak Concepts</div>
            <div className="text-xl font-bold tabular-nums text-amber-600 dark:text-amber-400 mt-0.5">
              {mastery.topWeakConcepts.length} flagged
            </div>
          </div>
        </div>

        {goalFeedback && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300 flex flex-wrap items-center justify-between gap-2">
            <span>{goalFeedback}</span>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="font-semibold underline cursor-pointer shrink-0"
            >
              View 7-Day Balanced Timetable
            </button>
          </div>
        )}

        {invalidProfileSubjects.length > 0 && onUpdateProfile && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-amber-800 dark:text-amber-200">
              <strong>Non-{profile.board} subjects detected:</strong> {invalidProfileSubjects.join(', ')}. Clean your list so practice balance and exams stay strictly aligned with Class {profile.classLevel} {profile.board}.
            </div>
            <button
              type="button"
              onClick={() =>
                void onUpdateProfile({
                  subjects: sanitizeSubjectsForBoardAndClass(profile.board, profile.classLevel, profile.subjects),
                })
              }
              className="min-h-[38px] rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-3.5 py-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Keep Only {profile.board} Subjects
            </button>
          </div>
        )}

        {/* Inline Exam Countdown & 95%+ Score Target Form */}
        {editingCountdown && (
          <form
            onSubmit={handleSaveExamCountdown}
            className="pt-2 pb-4 border-b border-slate-200/80 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Upcoming Exam Name (Which exam is starting?)
              </label>
              <input
                type="text"
                maxLength={80}
                value={examNameDraft}
                onChange={(e) => setExamNameDraft(e.target.value)}
                placeholder="e.g. AP SSC Final Board Exams / Term 1"
                className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Starting Date of Exam
              </label>
              <input
                type="date"
                required
                value={examDateDraft}
                onChange={(e) => setExamDateDraft(e.target.value)}
                className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Target % ({targetPctDraft}%)
                </label>
                <select
                  value={targetPctDraft}
                  onChange={(e) => setTargetPctDraft(Number(e.target.value))}
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm tabular-nums"
                >
                  <option value={85}>85%+</option>
                  <option value={90}>90%+</option>
                  <option value={95}>95%+ (Main Goal)</option>
                  <option value={98}>98%+ Topper</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={savingGoal}
                className="min-h-[42px] rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                {savingGoal ? 'Saving...' : 'Save Date'}
              </button>
              {profile.targetExamDate && (
                <button
                  type="button"
                  disabled={savingGoal}
                  onClick={() => void handleClearExamDate()}
                  className="min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Clear
                </button>
              )}
            </div>
          </form>
        )}

        {/* Interactive "What Syllabus Do You Have?" Prompt */}
        {showSyllabusSetup && (
          <form
            onSubmit={handleConfirmSyllabus}
            className="py-4 border-b border-slate-200/80 dark:border-slate-800/80 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  What syllabus do you have for your exams?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Confirm your exact academic year, board, class, subjects/languages, and any custom chapter range — we never decide silently for you.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('syllabus')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Check Year-to-Year Changes / Custom Chapters
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Board / Curriculum</label>
                <BoardSelect
                  value={draftBoard}
                  onChange={(nextBoard) => {
                    setDraftBoard(nextBoard);
                    const suggested = getSubjectsForBoardAndClass(nextBoard, draftClass);
                    const limit = draftClass === '11' || draftClass === '12' ? 6 : 10;
                    setDraftSubjects(suggested.slice(0, Math.min(limit, suggested.length)));
                  }}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Class</label>
                <select
                  value={draftClass}
                  onChange={(e) => {
                    const nextClass = e.target.value as ClassLevel;
                    setDraftClass(nextClass);
                    const suggested = getSubjectsForBoardAndClass(draftBoard, nextClass);
                    const limit = nextClass === '11' || nextClass === '12' ? 6 : 10;
                    setDraftSubjects(suggested.slice(0, Math.min(limit, suggested.length)));
                  }}
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  {(['6', '7', '8', '9', '10', '11', '12'] as ClassLevel[]).map((c) => (
                    <option key={c} value={c}>Class {c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Academic Year</label>
                <select
                  value={draftAcademicYear}
                  onChange={(e) => setDraftAcademicYear(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  {ACADEMIC_YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>{yr}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Exam Track</label>
                <select
                  value={draftTrack}
                  onChange={(e) => setDraftTrack(e.target.value as CompetitiveMode)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="None">Board / School Syllabus Only</option>
                  <option value="Foundation">Foundation Track</option>
                  <option value="JEE">JEE Track</option>
                  <option value="NEET">NEET Track</option>
                  <option value="CUET">CUET Track</option>
                  <option value="Olympiad">Olympiad Track</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Your Active Subjects (all will be practiced equally):
              </div>
              <div className="flex flex-wrap gap-2">
                {syllabusSubjectOptions.map((sub) => {
                  const active = draftSubjects.includes(sub);
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() =>
                        setDraftSubjects((prev) =>
                          prev.includes(sub)
                            ? prev.length > 1
                              ? prev.filter((x) => x !== sub)
                              : prev
                            : [...prev, sub].slice(0, 12)
                        )
                      }
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                        active
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {active ? `✓ ${sub}` : `+ ${sub}`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
              <div className="flex-1">
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Syllabus Portion / Custom Chapters Note (optional)
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={draftSyllabusNote}
                  onChange={(e) => setDraftSyllabusNote(e.target.value)}
                  placeholder="e.g. Full textbook Ch. 1–10; omit deleted portions in Geometry"
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={savingSyllabus}
                className="min-h-[42px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                {savingSyllabus ? 'Confirming...' : 'Confirm My Syllabus'}
              </button>
            </div>
          </form>
        )}

        {/* Per-Subject 95%+ Mastery & Equal-Practice Matrix */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Subject-by-Subject 95%+ Readiness &amp; Practice Balance
            </h3>
            {profile.customSyllabusTopicsNote && (
              <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-md">
                Portion note: {profile.customSyllabusTopicsNote}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 divide-y md:divide-y-0 divide-slate-200/70 dark:divide-slate-800/70">
            {mastery.subjects.map((sub) => {
              const isOnTrack = sub.statusLabel === 'On Track 95%+';
              const isLagging = sub.statusLabel === 'Lagging Practice';
              return (
                <div
                  key={sub.subject}
                  className="pt-3 md:pt-0 md:pb-3 md:border-b border-slate-200/70 dark:border-slate-800/70 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {sub.subject}
                    </div>
                    <div
                      className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap ${
                        isOnTrack
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : isLagging
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {isOnTrack ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{sub.statusLabel}</span>
                    </div>
                  </div>

                  {/* Clean hairline progress bar with 95% target marker */}
                  <div className="space-y-1">
                    <div className="relative h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isOnTrack
                            ? 'bg-emerald-500'
                            : isLagging
                              ? 'bg-rose-500'
                              : 'bg-amber-500'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(4, sub.readinessPct))}%` }}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute top-0 bottom-0 w-0.5 bg-slate-900/60 dark:bg-white/75"
                        style={{ left: `${mastery.targetPct}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>
                        Readiness <strong className="text-slate-800 dark:text-slate-200">{sub.readinessPct}%</strong> / {mastery.targetPct}%
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Practice share <strong className="text-slate-800 dark:text-slate-200">{sub.practiceSharePct}%</strong> (target {sub.equalTargetSharePct}%)
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Exam avg {sub.examAvgPct !== null ? `${sub.examAvgPct}%` : 'No exam yet'}
                      </span>
                    </div>
                  </div>

                  {(sub.lagReason || sub.weakConcepts.length > 0) && (
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {sub.lagReason && (
                        <span className="text-rose-600 dark:text-rose-300 font-medium">
                          {sub.lagReason}
                          {sub.weakConcepts.length > 0 ? ' · ' : ''}
                        </span>
                      )}
                      {sub.weakConcepts.length > 0 && (
                        <span>
                          Weak concepts: {sub.weakConcepts.slice(0, 2).join(', ')}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onQuickStartDailyExam(sub.subject, sub.nextPriorityChapters, true)}
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      Practice {sub.subject} (20-Q Quiz)
                    </button>
                    {sub.weakConcepts.length > 0 && onAskTutorAboutConcept && (
                      <button
                        type="button"
                        onClick={() =>
                          onAskTutorAboutConcept(
                            sub.subject,
                            `Help me master these weak concepts in ${sub.subject} so I can score ${mastery.targetPct}%+: ${sub.weakConcepts.slice(0, 3).join(', ')}. Explain intuitively with examples and quick practice checks.`
                          )
                        }
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Fix Weak Concepts
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* Public Rules & Optional Practice Guide */}
      {dashTab === 'exams_plan' && (
        <RulesBoardSection
          todayLongCount={todayLongCount}
          onStartLongAnswers={() => {
            const prioritySub = mastery.mostUrgentSubject?.subject || syllabi[0]?.subject || profile.subjects[0] || 'Mathematics';
            const priorityChs =
              mastery.mostUrgentSubject?.nextPriorityChapters ||
              dailyRecommendations.find((d) => d.subject === prioritySub)?.chapters ||
              [];
            if (onQuickStartLongAnswers) {
              onQuickStartLongAnswers(prioritySub, priorityChs);
            } else {
              onQuickStartDailyExam(prioritySub, priorityChs, false);
            }
          }}
        />
      )}

      {/* Full Rankings & Analytics KPI Strip (4-column balanced grid) */}
      {dashTab === 'analytics' && (
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ss-glass-panel ss-glass-interactive rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Long Answers (Optional)</div>
          <div className="text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
            {todayLongCount}{' '}
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">today</span>
          </div>
        </div>
        <div className="ss-glass-panel ss-glass-interactive rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.dashboard.xpAndLevel}</div>
          <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1">
            {profile.xp} <span className="text-sm font-medium text-indigo-500 dark:text-indigo-400">Lv.{profile.level}</span>
          </div>
        </div>
        {profile.themePreferences?.showStreakWidget !== false && (
          <div className="ss-glass-panel ss-glass-interactive rounded-xl p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-500" /> {t.dashboard.studyStreak}
            </div>
            <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1">
              {profile.streakDays} <span className="text-xs font-normal text-slate-500">{t.dashboard.days}</span>
            </div>
          </div>
        )}
        <div className="ss-glass-panel ss-glass-interactive rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.dashboard.syllabusDone}</div>
          <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1">{syllabusPct}%</div>
        </div>
        {profile.themePreferences?.showRankWidget !== false && (
          <>
            <div className="ss-glass-panel ss-glass-interactive rounded-xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.dashboard.sectionRank}</div>
              <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1">
                {findRank(sortedSection)}
              </div>
            </div>
            <div className="ss-glass-panel ss-glass-interactive rounded-xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.dashboard.classRank}</div>
              <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1">
                {findRank(sortedClass)}
              </div>
            </div>
            <div className="ss-glass-panel ss-glass-interactive rounded-xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.dashboard.schoolRank}</div>
              <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1">
                {findRank(sortedSchool)}
              </div>
            </div>
          </>
        )}
      </section>
      )}

      {/* Interactive Concept Discovery Lab */}
      {dashTab === 'rewards_labs' && (
        <InteractiveConceptLab
          todayStr={todayStr}
          claims={claims}
          onClaimQuestXp={onClaimQuestXp}
          onAskTutorAboutConcept={onAskTutorAboutConcept}
        />
      )}

      {/* Main Two-Column Grid — Split cleanly across Exams & Plan / Analytics & Mastery */}
      {(dashTab === 'exams_plan' || dashTab === 'analytics') && (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Today's Daily Exams, Study Schedule & 7-Day Focus Bar Chart */}
        {dashTab === 'exams_plan' && (
        <div className="lg:col-span-12 space-y-6">
          <div className="ss-glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {t.dashboard.todaysDailyExams}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.dashboard.todaysDailyExamsDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('exams')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.dashboard.customizeChapters}
              </button>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
              {dailyRecommendations.map((rec) => (
                <div key={rec.subject} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{rec.subject}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {rec.chapters.join(' · ')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onQuickStartDailyExam(rec.subject, rec.chapters)}
                    className="inline-flex items-center gap-1.5 rounded-lg ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.dashboard.takeTwoChapterTest}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="ss-glass-panel rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-500" />
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {t.dashboard.todaysSchedule}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => openPlannerTab('daily_schedule')}
                  className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Daily Schedule
                </button>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <button
                  type="button"
                  onClick={() => openPlannerTab('timetable')}
                  className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Tabulated Timetable
                </button>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <button
                  type="button"
                  onClick={() => openPlannerTab('chapter_practice')}
                  className="text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  All Chapters Practice
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3 w-10 text-center">Done</th>
                    <th className="py-2.5 px-3">Slot &amp; Time</th>
                    <th className="py-2.5 px-3">Subject</th>
                    <th className="py-2.5 px-3">Chapter / Focus</th>
                    <th className="py-2.5 px-3 text-right">Practice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                  {routineRows.map((row) => (
                    <tr
                      key={row.id}
                      className={
                        row.completed
                          ? 'bg-emerald-500/5 text-slate-400'
                          : 'hover:bg-slate-50/70 dark:hover:bg-slate-900/40'
                      }
                    >
                      <td className="py-2.5 px-3 text-center">
                        {row.sourceTask ? (
                          <input
                            type="checkbox"
                            checked={row.completed}
                            onChange={() => row.sourceTask && onTogglePlanTask(row.sourceTask)}
                            aria-label={`Mark ${row.chapterTitle} complete`}
                            className="rounded border-slate-400 cursor-pointer"
                          />
                        ) : (
                          <span
                            title="Open Daily Schedule tab to save & check off"
                            className="inline-block w-3.5 h-3.5 rounded border border-dashed border-slate-400/70"
                          />
                        )}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{row.slotLabel}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {row.startTime}–{row.endTime} ({row.durationMinutes}m)
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-indigo-600 dark:text-indigo-300 whitespace-nowrap">
                        {row.subject}
                      </td>
                      <td className={`py-2.5 px-3 max-w-[200px] ${row.completed ? 'line-through' : 'text-slate-800 dark:text-slate-100'}`}>
                        <div className="font-medium truncate" title={row.chapterTitle}>
                          {row.chapterTitle}
                        </div>
                        {row.linkedExamName && (
                          <div className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                            {row.linkedExamName}
                            {typeof row.linkedExamDaysLeft === 'number'
                              ? row.linkedExamDaysLeft === 0
                                ? ' · Exam Today'
                                : ` · ${row.linkedExamDaysLeft}d left`
                              : ''}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onQuickStartDailyExam(row.subject, [row.chapterTitle], true)}
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                        >
                          Quiz
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 mb-3">
                <BarChart3 className="w-4 h-4 text-indigo-500" />
                7-Day Study Activity & Focus Minutes
              </div>
              <DailyStudyBarChart studyPlans={studyPlans} exams={exams} />
            </div>

            {/* Interactive Daily Quests Board (Point-Wise) */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  Daily Quests &amp; Bonus XP (Point-Wise Checklist)
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('achievements')}
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  {t.dashboard.viewGardenBadges}
                </button>
              </div>
              <ol className="space-y-2">
                {[
                  {
                    num: 1,
                    key: `quest_arena_${todayStr}`,
                    title: 'Complete a Battle or Quiz in Study Arena',
                    stepHint: 'Finish 1 Boss Concept Duel, 60s Sprint, or 20-Question Quiz.',
                    reward: 15,
                    ready: claims.some((c) => c.claimKey.startsWith('arena_')) || evaluatedExams.length > 0,
                    action: () => onNavigate('arena'),
                    actionLabel: 'Open Arena',
                  },
                  {
                    num: 2,
                    key: `quest_plan_${todayStr}`,
                    title: 'Finish 1 Scheduled Study Block',
                    stepHint: 'Tick any task on Today’s Schedule or Study Planner.',
                    reward: 15,
                    ready: studyPlans.some((p) => p.completed),
                    action: () => onNavigate('planner'),
                    actionLabel: 'Open Planner',
                  },
                  {
                    num: 3,
                    key: `quest_streak_${todayStr}`,
                    title: 'Keep Your Daily Study Streak Active',
                    stepHint: 'Revise a concept, complete a chapter, or submit a quiz today.',
                    reward: 20,
                    ready: profile.streakDays >= 1,
                    action: () => onNavigate('revision'),
                    actionLabel: 'Revise Now',
                  },
                ].map((q) => {
                  const claimed = claims.some((c) => c.claimKey === q.key);
                  return (
                    <li
                      key={q.key}
                      className="ss-glass-subtle ss-glass-interactive rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-md text-xs font-bold tabular-nums flex items-center justify-center shrink-0 mt-0.5 ${
                            claimed
                              ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                              : q.ready
                              ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
                              : 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                          }`}
                        >
                          {q.num}.
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white">
                            {q.title}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            • {q.stepHint}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0 pl-8 sm:pl-0">
                        <span className="text-[11px] text-amber-600 dark:text-amber-400 tabular-nums font-semibold">
                          +{q.reward} XP
                        </span>
                        {claimed ? (
                          <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                            ✓ Claimed
                          </span>
                        ) : q.ready && onClaimQuestXp ? (
                          <button
                            type="button"
                            onClick={async () => {
                              playVictorySound();
                              await onClaimQuestXp(q.key, q.reward, 'deep_thinker');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold cursor-pointer transition-colors"
                          >
                            Claim +{q.reward} XP
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={q.action}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            {q.actionLabel}
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
        )}

        {/* Right 5 cols: Streak Heatmap, Analytics, Multi-Metric Bar Data & Recent Results */}
        {dashTab === 'analytics' && (
        <div className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {profile.themePreferences?.showStreakWidget !== false && (
            <StreakHeatmapCard
              streakDays={profile.streakDays}
              lastStudyDate={profile.lastStudyDate}
              studyPlans={studyPlans}
              exams={exams}
              claims={claims}
            />
          )}

          <div className="ss-glass-panel rounded-2xl p-6 space-y-5">
            <SyllabusRingChart
              percentage={syllabusPct}
              subtitle={`${completedCount} of ${allChapters.length} syllabus chapters completed.`}
            />
            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-indigo-500" />
                  {t.dashboard.scoreProgression}
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('results')}
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  {t.dashboard.allResults}
                </button>
              </div>
              <ScoreTrendChart points={trendPoints} />
            </div>
          </div>

          <div className="ss-glass-panel rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.dashboard.subjectMastery} (Syllabus · Clarity · Exams)
            </h3>
            <SubjectProgressGroupedBars items={subjectGroupedStats} />

            <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t.dashboard.weakSubjectsTitle}
              </div>
              {weakSubjects.length === 0 && weakFlaggedChapters.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No weak chapters flagged yet. Flag tricky topics in My Syllabus or take a daily exam to detect gaps automatically.
                </p>
              ) : (
                <ul className="text-xs text-amber-700 dark:text-amber-300 space-y-1">
                  {weakSubjects.map((w) => (
                    <li key={w.subject}>
                      • {w.subject} average is {Math.round(w.examAvgPct || 0)}% — schedule targeted revision.
                    </li>
                  ))}
                  {weakFlaggedChapters.slice(0, 3).map((c) => (
                    <li key={c.id}>
                      • {c.subject}: {c.title} flagged for revision.
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={() => onNavigate('revision')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                {t.dashboard.openRevisionCentre}
              </button>
            </div>
          </div>

          <div className="ss-glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Award className="w-4 h-4 text-indigo-500" />
                {t.dashboard.recentResults}
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('results')}
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                {t.dashboard.openResults}
              </button>
            </div>
            {recentResults.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.dashboard.noEvaluatedExams}
              </p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {recentResults.map((ex) => (
                  <div key={ex.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-medium text-slate-800 dark:text-slate-100">{ex.subject}</div>
                      <div className="text-slate-500 dark:text-slate-400">{ex.chapters.join(', ')}</div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {ex.provisionalMarks ?? 0}/{ex.totalMarks} ({Math.round(ex.percentage ?? 0)}%)
                      </div>
                      <div className="text-slate-500 dark:text-slate-400">
                        {ex.status === 'teacher_reviewed' ? 'Teacher Verified' : 'Provisional AI'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        )}
      </div>
      )}
    </div>
  );
};
