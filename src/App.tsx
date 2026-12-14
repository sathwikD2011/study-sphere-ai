import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Bell,
  BellRing,
  BookOpen,
  Bot,
  Calendar,
  ClipboardCheck,
  Compass,
  FileSearch,
  FileText,
  Film,
  FlaskConical,
  Gamepad2,
  GraduationCap,
  Home,
  Layers,
  LifeBuoy,
  Lock,
  LogIn,
  Menu,
  Moon,
  Orbit,
  Palette,
  RefreshCw,
  Settings,
  ShieldAlert,
  Sparkles,
  Sun,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { deleteUser, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { AnimatedBackdrop } from './components/AnimatedBackdrop';
import { BackgroundStudioModal } from './components/BackgroundStudioPanel';
import { CoverPage } from './components/CoverPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HelpBoxModal, type HelpBoxTab } from './components/HelpBoxModal';
import { LevelUpOverlay } from './components/LevelUpOverlay';
import { OpeningSplash } from './components/OpeningSplash';
import { PWAInstallButton, OfflineIndicator } from './components/PWAInstallButton';
import { RulesBoardModal } from './components/RulesBoardModal';
import { STUDY_SPHERE_MOTTO, StudySphereLogo, StudySphereLogoMark } from './components/StudySphereLogo';
import {
  StudySphereNotificationDock,
  type StudySphereToastItem,
} from './components/StudySphereNotificationDock';
import { UserAvatar } from './components/UserAvatar';
import { ViggiCompanion } from './components/ViggiCompanion';

const OnboardingWizard = lazy(() =>
  import('./components/AuthAndOnboarding').then((m) => ({ default: m.OnboardingWizard }))
);
const DashboardView = lazy(() =>
  import('./components/views/DashboardView').then((m) => ({ default: m.DashboardView }))
);
const DailyExamsView = lazy(() =>
  import('./components/views/ExamsAndResultsView').then((m) => ({ default: m.DailyExamsView }))
);
const ResultsView = lazy(() =>
  import('./components/views/ExamsAndResultsView').then((m) => ({ default: m.ResultsView }))
);
const GameArenaView = lazy(() =>
  import('./components/views/GameArenaView').then((m) => ({ default: m.GameArenaView }))
);
const StudyPlannerView = lazy(() =>
  import('./components/views/SyllabusAndPlannerView').then((m) => ({ default: m.StudyPlannerView }))
);
const SyllabusView = lazy(() =>
  import('./components/views/SyllabusAndPlannerView').then((m) => ({ default: m.SyllabusView }))
);
const PyqDashboardView = lazy(() =>
  import('./components/views/PyqDashboardView').then((m) => ({ default: m.PyqDashboardView }))
);
const TutorView = lazy(() =>
  import('./components/views/TutorAndVideosView').then((m) => ({ default: m.TutorView }))
);
const VideosView = lazy(() =>
  import('./components/views/TutorAndVideosView').then((m) => ({ default: m.VideosView }))
);
const ResearchStudioView = lazy(() =>
  import('./components/views/ResearchStudioView').then((m) => ({ default: m.ResearchStudioView }))
);
const InteractiveEcosystemView = lazy(() =>
  import('./components/views/InteractiveEcosystemView').then((m) => ({ default: m.InteractiveEcosystemView }))
);
const CommunityView = lazy(() =>
  import('./components/views/CommunityAndLeaderboardView').then((m) => ({ default: m.CommunityView }))
);
const LeaderboardsView = lazy(() =>
  import('./components/views/CommunityAndLeaderboardView').then((m) => ({ default: m.LeaderboardsView }))
);
const AchievementsView = lazy(() =>
  import('./components/views/RevisionNotesAchievementsSettingsView').then((m) => ({ default: m.AchievementsView }))
);
const NotesView = lazy(() =>
  import('./components/views/RevisionNotesAchievementsSettingsView').then((m) => ({ default: m.NotesView }))
);
const RevisionView = lazy(() =>
  import('./components/views/RevisionNotesAchievementsSettingsView').then((m) => ({ default: m.RevisionView }))
);
const SettingsView = lazy(() =>
  import('./components/views/RevisionNotesAchievementsSettingsView').then((m) => ({ default: m.SettingsView }))
);
const NotificationCentreView = lazy(() =>
  import('./components/views/NotificationCentreView').then((m) => ({ default: m.NotificationCentreView }))
);
const RewardsHubView = lazy(() =>
  import('./components/views/RewardsHubView').then((m) => ({ default: m.RewardsHubView }))
);
import type { RewardsTabId } from './components/views/RewardsHubView';
import { getScholarRank } from './data/arenaQuests';
import { evaluateEligibleBadges } from './data/gamingRewards';
import {
  DEMO_ANNOUNCEMENTS,
  DEMO_CLAIMS,
  DEMO_EXAMS,
  DEMO_LEADERBOARD,
  DEMO_NOTES,
  DEMO_PENDING_MEMBERS,
  DEMO_PROFILE,
  DEMO_SCHOOL,
  DEMO_SCHOOL_SUBMISSIONS,
  DEMO_STUDENT_SUMMARIES,
  DEMO_STUDY_PLANS,
  LANGUAGE_OPTIONS,
  getSyllabiForStudent,
} from './data/verifiedSyllabi';
import { auth, googleProvider } from './lib/firebase';
import {
  computeMissedLongAnswerPenalty,
  getDailyLongAnswerCount,
  markLongAnswerPenaltyApplied,
} from './lib/dailyRulesEngine';
import {
  CURRENT_XP_RESET_EPOCH,
  applyLongAnswerPenalty,
  applyMissedStreakPenalty,
  approveOrRejectSchoolMember,
  buildClassRoomId,
  buildSectionRoomId,
  claimXpReward,
  computeLevelFromXp,
  computeMissedStreakPenalty,
  computeStreakUpdate,
  createOrUpdateUserProfile,
  deleteMyAccountData,
  ensureUserXpResetEpoch,
  fetchLeaderboardProfiles,
  fetchLinkedChildrenProgress,
  fetchSchoolStudentSummaries,
  fetchSchoolWorkspaceData,
  fetchUserProfile,
  linkChildByParentCode,
  loadUserSubcollection,
  recordDailyStudyActivity,
  recoverResetXpFromClaims,
  removeExamSchedule,
  removeMistakeVaultItem,
  removeStudyNote,
  removeStudyPlanItem,
  reviewSchoolSubmission,
  saveAdventureProgressToStore,
  saveCertificateToStore,
  saveChapterProgress,
  saveCoinTransactionToStore,
  saveExamRecord,
  saveExamSchedule,
  saveMistakeVaultItem,
  saveStudyNote,
  saveStudyPlanBatch,
  saveStudyPlanItem,
  saveTutorSession,
  shareExamForTeacherReview,
  subscribeToAcademicYearPeers,
  subscribeToSchoolMembers,
  subscribeToSchoolPeers,
  syncStudentProgressSummaryAndInvite,
  unlinkChildFromParent,
  updateUserPresence,
} from './lib/firestoreService';
import {
  extractMistakesFromEvaluatedExam,
  loadLocalMistakeVault,
  mergeMistakeIntoList,
  saveLocalMistakeVault,
} from './lib/mistakeVaultService';
import {
  getNearestUpcomingExam,
  loadLocalExamSchedules,
  saveLocalExamSchedules,
  sortExamSchedules,
} from './lib/examScheduleService';
import {
  STUDY_SPHERE_TOAST_EVENT,
  clearNotificationHistoryInStore,
  createSelfStudyNotification,
  defaultNotificationPreferences,
  dispatchBrowserPushNotice,
  dispatchDirectChatNotification,
  dispatchGroupChatNotifications,
  dispatchQuizBattleNotification,
  dispatchSchoolAnnouncementNotifications,
  emitStudySphereNotice,
  getDisplayNotificationPreview,
  isCategoryEnabledInPrefs,
  loadDemoNotificationPrefs,
  loadDemoNotifications,
  markAllNotificationsReadInStore,
  markNotificationReadInStore,
  saveDemoNotifications,
  saveNotificationPreferences,
  subscribeToNotificationPreferences,
  subscribeToNotifications,
  syncAppBadgeAndFavicon,
  triggerNotificationChime,
  type StudySphereNoticePayload,
} from './lib/notificationService';
import {
  applyPendingQueueToWorkspace,
  enqueueSyncAction,
  flushOfflineSyncQueue,
  getPendingActionCount,
  isFirestoreOfflineOrNetworkError,
  loadWorkspaceSnapshot,
  saveWorkspaceSnapshot,
} from './lib/offlineSyncQueue';
import { isSoundMuted, setSoundMuted } from './lib/gameAudio';
import {
  isStudySphereOwner,
  loadDemoHelpReports,
  subscribeToAllHelpReportsForOwner,
  subscribeToMyHelpReports,
  syncOwnerDirectoryAndProfile,
} from './lib/helpReportsService';
import { getTranslations } from './lib/i18n';
import {
  useStudyReminderEngine,
  useStudyReminders,
  type ReminderAlert,
} from './lib/studyReminders';
import type {
  AchievementClaim,
  AdventureProgressRecord,
  AdventureStage,
  AppNotification,
  AvatarConfig,
  CertificateRecord,
  ChapterProgress,
  ChatDeepLinkTarget,
  CoinTransaction,
  CommunityPost,
  ExamRecord,
  HelpMistakeReport,
  LevelUpEvent,
  MistakeVaultItem,
  NavSectionId,
  NotificationPreferences,
  PublicProfile,
  SchoolAnnouncement,
  SchoolMember,
  SchoolSubmission,
  StudentProgressSummary,
  StudyNote,
  StudyPlanItem,
  SubjectSyllabus,
  SupportedLanguage,
  SyllabusChapter,
  TutorSession,
  UpcomingExamSchedule,
  UserProfile,
} from './types/studySphere';

const NAV_ITEMS: Array<{ id: NavSectionId; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', icon: Home },
  { id: 'arena', icon: Gamepad2 },
  { id: 'rewards', icon: Sparkles },
  { id: 'planner', icon: Calendar },
  { id: 'syllabus', icon: BookOpen },
  { id: 'studio', icon: FlaskConical },
  { id: 'ecosystem', icon: Orbit },
  { id: 'pyqs', icon: FileSearch },
  { id: 'exams', icon: ClipboardCheck },
  { id: 'results', icon: FileText },
  { id: 'tutor', icon: Bot },
  { id: 'videos', icon: Film },
  { id: 'community', icon: Users },
  { id: 'notifications', icon: Bell },
  { id: 'leaderboards', icon: Trophy },
  { id: 'revision', icon: RefreshCw },
  { id: 'notes', icon: Layers },
  { id: 'achievements', icon: Award },
  { id: 'settings', icon: Settings },
];

function StudySphereShell({
  onSyncUidChange,
  syncRefreshTick,
}: {
  onSyncUidChange: (uid: string | undefined) => void;
  syncRefreshTick: number;
}) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  const [activeSection, setActiveSectionRaw] = useState<NavSectionId>('dashboard');
  const [sectionHistory, setSectionHistory] = useState<NavSectionId[]>([]);
  const [showCoverPage, setShowCoverPage] = useState(false);
  const [examFocusLocked, setExamFocusLocked] = useState(false);

  const setActiveSection = useCallback((next: NavSectionId) => {
    setActiveSectionRaw((prev) => {
      if (prev !== next) {
        setSectionHistory((hist) => [...hist.slice(-19), prev]);
      }
      return next;
    });
  }, []);

  const canGoBack = showCoverPage || sectionHistory.length > 0 || activeSection !== 'dashboard';

  const handleGoBack = useCallback(() => {
    if (examFocusLocked) return;
    if (showCoverPage) {
      setShowCoverPage(false);
      return;
    }
    if (sectionHistory.length > 0) {
      const previous = sectionHistory[sectionHistory.length - 1];
      setSectionHistory((hist) => hist.slice(0, -1));
      setActiveSectionRaw(previous);
    } else if (activeSection !== 'dashboard') {
      setActiveSectionRaw('dashboard');
    }
  }, [examFocusLocked, showCoverPage, sectionHistory, activeSection]);
  const [splashTimerDone, setSplashTimerDone] = useState(false);
  const [splashExiting, setSplashExiting] = useState(false);
  const [hasEnteredApp, setHasEnteredApp] = useState(false);
  const [soundMuted, setSoundMutedState] = useState<boolean>(() => isSoundMuted());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bgModalOpen, setBgModalOpen] = useState(false);
  const [uiLanguage, setUiLanguage] = useState<SupportedLanguage>(() => {
    try {
      const saved = localStorage.getItem('ss_preferred_lang');
      if (saved && LANGUAGE_OPTIONS.some((l) => l.id === saved)) {
        return saved as SupportedLanguage;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'English';
  });

  const handleChangeUiLanguage = (lang: SupportedLanguage) => {
    setUiLanguage(lang);
    try {
      localStorage.setItem('ss_preferred_lang', lang);
    } catch {
      // Ignore storage access errors
    }
  };

  // Core domain state
  const [customSyllabi, setCustomSyllabi] = useState<Record<string, SubjectSyllabus>>({});
  const [progressMap, setProgressMap] = useState<Record<string, ChapterProgress>>({});
  const [studyPlans, setStudyPlans] = useState<StudyPlanItem[]>([]);
  const [upcomingExams, setUpcomingExams] = useState<UpcomingExamSchedule[]>([]);
  const [plannerInitialTab, setPlannerInitialTab] = useState<
    'daily_schedule' | 'timetable' | 'chapter_practice' | 'exams_reminders'
  >('daily_schedule');
  const [exams, setExams] = useState<ExamRecord[]>([]);
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [mistakeVault, setMistakeVault] = useState<MistakeVaultItem[]>([]);
  const [arenaLaunchRequest, setArenaLaunchRequest] = useState<{ mode: 'tournament' | 'boss'; nonce: number } | null>(null);
  const [tutorSessions, setTutorSessions] = useState<TutorSession[]>([]);
  const [claims, setClaims] = useState<AchievementClaim[]>([]);
  const [leaderboard, setLeaderboard] = useState<PublicProfile[]>([]);
  const [schoolPeers, setSchoolPeers] = useState<PublicProfile[]>([]);
  const [transactions, setTransactions] = useState<CoinTransaction[]>([]);
  const [completedStageIds, setCompletedStageIds] = useState<string[]>([]);
  const [starsByStage, setStarsByStage] = useState<Record<string, number>>({});
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [levelUpEvent, setLevelUpEvent] = useState<LevelUpEvent | null>(null);
  const [rewardsInitialTab, setRewardsInitialTab] = useState<RewardsTabId>('missions');
  const [rewardsBattleCode, setRewardsBattleCode] = useState<string>('');
  const [rewardsInviteUid, setRewardsInviteUid] = useState<string>('');
  const badgeCheckLockRef = useRef<boolean>(false);
  const latestProfileRef = useRef<UserProfile | null>(null);
  const latestClaimsRef = useRef<AchievementClaim[]>([]);
  const latestMistakeVaultRef = useRef<MistakeVaultItem[]>([]);
  const rewardClaimChainRef = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    latestProfileRef.current = profile;
  }, [profile]);

  useEffect(() => {
    latestClaimsRef.current = claims;
  }, [claims]);

  useEffect(() => {
    latestMistakeVaultRef.current = mistakeVault;
  }, [mistakeVault]);

  useEffect(() => {
    const uidKey = profile?.uid;
    if (!uidKey) return;
    const SCHEMA_VERSION = '2026-27-v3';
    try {
      const storedVersion = localStorage.getItem(`ss_syllabi_schema_v_${uidKey}`);
      const saved = localStorage.getItem(`ss_custom_syllabi_${uidKey}`);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, SubjectSyllabus>;
        if (parsed && typeof parsed === 'object') {
          if (storedVersion !== SCHEMA_VERSION) {
            // Preserve only user-created custom chapters while dropping stale pre-2026-27 cached textbook chapters
            const migrated: Record<string, SubjectSyllabus> = {};
            const freshBase = profile
              ? getSyllabiForStudent(
                  profile.board,
                  profile.classLevel,
                  profile.subjects,
                  profile.competitiveMode,
                  profile.academicYear
                )
              : [];
            for (const baseSub of freshBase) {
              const oldCustom = parsed[baseSub.subject];
              if (!oldCustom) continue;
              const userAdded = oldCustom.units
                .flatMap((u) => u.chapters)
                .filter((ch) => Boolean(ch.isCustom));
              if (userAdded.length > 0 && baseSub.units.length > 0) {
                migrated[baseSub.subject] = {
                  ...baseSub,
                  units: baseSub.units.map((u, idx) =>
                    idx === 0 ? { ...u, chapters: [...u.chapters, ...userAdded] } : u
                  ),
                };
              }
            }
            localStorage.setItem(`ss_syllabi_schema_v_${uidKey}`, SCHEMA_VERSION);
            setCustomSyllabi(migrated);
            return;
          }
          setCustomSyllabi(parsed);
          return;
        }
      }
      localStorage.setItem(`ss_syllabi_schema_v_${uidKey}`, SCHEMA_VERSION);
      setCustomSyllabi({});
    } catch {
      setCustomSyllabi({});
    }
  }, [profile?.uid]);

  useEffect(() => {
    const uidKey = profile?.uid;
    if (!uidKey) return;
    try {
      if (Object.keys(customSyllabi).length > 0) {
        localStorage.setItem(`ss_custom_syllabi_${uidKey}`, JSON.stringify(customSyllabi));
      } else {
        localStorage.removeItem(`ss_custom_syllabi_${uidKey}`);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [customSyllabi, profile?.uid]);

  // Community state
  const [schoolMembers, setSchoolMembers] = useState<SchoolMember[]>([]);
  const [announcements, setAnnouncements] = useState<SchoolAnnouncement[]>([]);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([]);
  const [schoolSubmissions, setSchoolSubmissions] = useState<SchoolSubmission[]>([]);
  const [studentSummaries, setStudentSummaries] = useState<StudentProgressSummary[]>([]);
  const [linkedChildren, setLinkedChildren] = useState<StudentProgressSummary[]>([]);
  const [linkedChildAnnouncements, setLinkedChildAnnouncements] = useState<Record<string, SchoolAnnouncement[]>>({});
  const [communityTabJump, setCommunityTabJump] = useState<{
    tab: 'school' | 'section_chat' | 'class_chat' | 'direct_chat' | 'teacher' | 'parent';
    nonce: number;
  } | null>(null);

  // Cross-section contextual shortcuts
  const [preselectedExam, setPreselectedExam] = useState<{
    subject: string;
    chapters: string[];
    quizMode?: boolean;
    longAnswerMode?: boolean;
  } | null>(null);
  const [preselectedVideo, setPreselectedVideo] = useState<{ subject: string; chapter: string; concept: string } | null>(null);
  const [preselectedStudioChapter, setPreselectedStudioChapter] = useState<{
    subject: string;
    chapterId?: string;
    chapterTitle?: string;
  } | null>(null);
  const [prefillTutor, setPrefillTutor] = useState<{ subject: string; prompt: string } | null>(null);
  const [activeReminderAlert, setActiveReminderAlert] = useState<ReminderAlert | null>(null);
  const [streakPenaltyNotice, setStreakPenaltyNotice] = useState<string | null>(null);
  const [longAnswerPenaltyNotice, setLongAnswerPenaltyNotice] = useState<string | null>(null);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);

  // Real-time Notifications & Red Badges state
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences>(() =>
    defaultNotificationPreferences('guest')
  );
  const notifPrefsRef = useRef<NotificationPreferences>(notifPrefs);
  useEffect(() => {
    notifPrefsRef.current = notifPrefs;
  }, [notifPrefs]);
  const [appToasts, setAppToasts] = useState<StudySphereToastItem[]>([]);
  const [chatDeepLink, setChatDeepLink] = useState<ChatDeepLinkTarget | null>(null);
  const [helpBoxOpen, setHelpBoxOpen] = useState(false);
  const [helpBoxTab, setHelpBoxTab] = useState<HelpBoxTab>('report');
  const [myHelpReports, setMyHelpReports] = useState<HelpMistakeReport[]>([]);
  const [ownerHelpReports, setOwnerHelpReports] = useState<HelpMistakeReport[]>([]);
  const knownNotifIdsRef = useRef<Set<string>>(new Set());
  const notifInitialSyncedRef = useRef(false);

  useEffect(() => {
    const onAppToast = (ev: Event) => {
      const detail = (ev as CustomEvent<StudySphereNoticePayload>).detail;
      if (!detail || !detail.title) return;
      const item: StudySphereToastItem = {
        id: detail.id || `ss_toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: detail.title,
        body: detail.body,
        categoryLabel: detail.categoryLabel,
        senderName: detail.senderName,
        targetSection: detail.targetSection,
        notif: detail.notif,
        createdAtMs: Date.now(),
      };
      setAppToasts((prev) => {
        if (prev.some((t) => t.id === item.id)) return prev;
        return [item, ...prev].slice(0, 6);
      });
    };
    window.addEventListener(STUDY_SPHERE_TOAST_EVENT, onAppToast);
    return () => window.removeEventListener(STUDY_SPHERE_TOAST_EVENT, onAppToast);
  }, []);

  const isOwner = useMemo(
    () => isStudySphereOwner(profile, firebaseUser),
    [profile, firebaseUser]
  );

  const openHelpReportsCount = useMemo(
    () => ownerHelpReports.filter((r) => r.status === 'open' || r.status === 'reviewing').length,
    [ownerHelpReports]
  );

  const {
    reminders: studyReminders,
    settings: notifSettings,
    enableNotifications,
    sendTestNotification,
  } = useStudyReminders(profile?.uid);

  const handleReminderAlert = useCallback(
    (alert: ReminderAlert) => {
      setActiveReminderAlert(alert);
      const activeProfile = latestProfileRef.current;
      if (alert.source !== 'test' && activeProfile) {
        const mappedCategory = alert.source === 'exam' ? 'exam' : 'planner';
        void createSelfStudyNotification({
          uid: activeProfile.uid,
          category: mappedCategory,
          title: alert.title,
          bodyPreview: alert.body,
          targetSection: 'planner',
          sourceId: alert.id,
          prefs: notifPrefsRef.current,
          isDemoMode: isDemoModeRef.current,
        }).then((created) => {
          if (created && isDemoModeRef.current) {
            setNotifications((prev) => [created, ...prev.filter((n) => n.id !== created.id)]);
          }
        });
      }
    },
    []
  );

  useStudyReminderEngine({
    uid: profile?.uid,
    studyPlans,
    upcomingExams,
    onAlert: handleReminderAlert,
  });

  // Apply theme, accent, and font size to <html>
  useEffect(() => {
    const prefs = profile?.themePreferences;
    const html = document.documentElement;
    if (!prefs || prefs.mode === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    html.setAttribute('data-theme-preset', prefs?.preset || 'cosmic');
    html.setAttribute('data-accent', prefs?.accent || 'indigo');
    html.setAttribute('data-font-size', prefs?.fontSize || 'base');
    html.setAttribute('data-dyslexia', prefs?.dyslexiaFont ? 'true' : 'false');
    html.setAttribute('data-reduced-motion', prefs?.reducedMotion ? 'true' : 'false');
  }, [profile?.themePreferences]);

  const isDemoModeRef = useRef(isDemoMode);
  useEffect(() => {
    isDemoModeRef.current = isDemoMode;
  }, [isDemoMode]);

  // Real-time notification & preference subscriptions (Firestore or Demo)
  useEffect(() => {
    knownNotifIdsRef.current = new Set();
    notifInitialSyncedRef.current = false;

    if (!profile?.uid) {
      setNotifications([]);
      setNotifPrefs(defaultNotificationPreferences('guest'));
      syncAppBadgeAndFavicon(0);
      return;
    }

    if (isDemoMode) {
      const demoList = loadDemoNotifications(profile.uid);
      const demoP = loadDemoNotificationPrefs(profile.uid);
      demoList.forEach((n) => knownNotifIdsRef.current.add(n.id));
      notifInitialSyncedRef.current = true;
      setNotifications(demoList);
      setNotifPrefs(demoP);
      return;
    }

    const unsubList = subscribeToNotifications(profile.uid, (list) => {
      setNotifications(list);
      if (!notifInitialSyncedRef.current) {
        list.forEach((n) => knownNotifIdsRef.current.add(n.id));
        notifInitialSyncedRef.current = true;
        return;
      }
      const livePrefs = notifPrefsRef.current;
      for (const n of list) {
        if (!knownNotifIdsRef.current.has(n.id)) {
          knownNotifIdsRef.current.add(n.id);
          if (!n.isRead && n.senderUid !== profile.uid && isCategoryEnabledInPrefs(livePrefs, n.category)) {
            const previewText = getDisplayNotificationPreview(n, livePrefs);
            triggerNotificationChime(livePrefs);
            emitStudySphereNotice({
              id: n.sourceId || n.id,
              title: n.title,
              body: previewText,
              categoryLabel: n.category.replace(/_/g, ' '),
              senderName: n.senderName,
              targetSection: n.targetSection,
              notif: n,
            });
            if (livePrefs.pushEnabled === true) {
              dispatchBrowserPushNotice(n.title, previewText, livePrefs);
            }
          }
        }
      }
    });
    const unsubPrefs = subscribeToNotificationPreferences(profile.uid, (prefs) => {
      notifPrefsRef.current = prefs;
      setNotifPrefs(prefs);
    });
    return () => {
      unsubList();
      unsubPrefs();
    };
  }, [profile?.uid, isDemoMode]);

  // Real-time Help Box / Mistake Report subscriptions & Owner Directory sync
  useEffect(() => {
    if (!profile?.uid) {
      setMyHelpReports([]);
      setOwnerHelpReports([]);
      return;
    }
    if (isDemoMode) {
      const demoReports = loadDemoHelpReports();
      setMyHelpReports(demoReports.filter((r) => r.reporterUid === profile.uid));
      setOwnerHelpReports(demoReports);
      return;
    }
    const unsubMine = subscribeToMyHelpReports(profile.uid, setMyHelpReports);
    const unsubOwner = isOwner ? subscribeToAllHelpReportsForOwner(setOwnerHelpReports) : () => undefined;
    if (firebaseUser) {
      void syncOwnerDirectoryAndProfile(firebaseUser, profile).then((updated) => {
        if (updated.role !== profile.role) {
          setProfile(updated);
        }
      });
    }
    return () => {
      unsubMine();
      unsubOwner();
    };
  }, [profile?.uid, profile?.role, isDemoMode, isOwner, firebaseUser]);

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const unreadChatCount = useMemo(
    () =>
      notifications.filter(
        (n) =>
          !n.isRead &&
          (n.category === 'direct_chat' || n.category === 'section_chat' || n.category === 'class_chat')
      ).length,
    [notifications]
  );

  const unreadOtherNotifCount = Math.max(0, unreadNotifCount - unreadChatCount);

  useEffect(() => {
    syncAppBadgeAndFavicon(unreadNotifCount);
  }, [unreadNotifCount]);

  const handleMarkNotifRead = useCallback(
    async (notifId: string) => {
      if (!profile?.uid) return;
      const now = Date.now();
      setNotifications((prev) => {
        const next = prev.map((n) => (n.id === notifId ? { ...n, isRead: true, readAtMs: now } : n));
        if (isDemoMode) saveDemoNotifications(profile.uid, next);
        return next;
      });
      if (!isDemoMode) {
        await markNotificationReadInStore(profile.uid, notifId);
      }
    },
    [profile?.uid, isDemoMode]
  );

  const handleMarkAllNotifsRead = useCallback(async () => {
    if (!profile?.uid) return;
    const unreadIds = notifications.filter((n) => !n.isRead).map((n) => n.id);
    if (unreadIds.length === 0) return;
    const now = Date.now();
    setNotifications((prev) => {
      const next = prev.map((n) => (n.isRead ? n : { ...n, isRead: true, readAtMs: now }));
      if (isDemoMode) saveDemoNotifications(profile.uid, next);
      return next;
    });
    if (!isDemoMode) {
      await markAllNotificationsReadInStore(profile.uid, unreadIds);
    }
  }, [profile?.uid, isDemoMode, notifications]);

  const handleClearNotifHistory = useCallback(async () => {
    if (!profile?.uid) return;
    const allIds = notifications.map((n) => n.id);
    setNotifications([]);
    if (isDemoMode) {
      saveDemoNotifications(profile.uid, []);
      return;
    }
    await clearNotificationHistoryInStore(profile.uid, allIds);
  }, [profile?.uid, isDemoMode, notifications]);

  const handleUpdateNotifPrefs = useCallback(
    async (patch: Partial<NotificationPreferences>) => {
      if (!profile?.uid) return;
      const next: NotificationPreferences = { ...notifPrefs, ...patch, uid: profile.uid };
      setNotifPrefs(next);
      await saveNotificationPreferences(profile.uid, next, isDemoMode);
    },
    [profile?.uid, notifPrefs, isDemoMode]
  );

  const handleConversationViewed = useCallback(
    (scope: 'direct' | 'section' | 'class', roomOrPeerId?: string) => {
      if (!profile?.uid) return;
      const matchingIds = notifications
        .filter((n) => {
          if (n.isRead || n.uid !== profile.uid) return false;
          if (scope === 'class') return n.category === 'class_chat';
          if (scope === 'section') return n.category === 'section_chat';
          if (scope === 'direct') return n.category === 'direct_chat' && (!roomOrPeerId || n.senderUid === roomOrPeerId);
          return false;
        })
        .map((n) => n.id);
      if (matchingIds.length === 0) return;
      const idSet = new Set(matchingIds);
      const now = Date.now();
      setNotifications((prev) => {
        const next = prev.map((n) => (idSet.has(n.id) ? { ...n, isRead: true, readAtMs: now } : n));
        if (isDemoMode) saveDemoNotifications(profile.uid, next);
        return next;
      });
      if (!isDemoMode) {
        void markAllNotificationsReadInStore(profile.uid, matchingIds);
      }
    },
    [profile?.uid, isDemoMode, notifications]
  );

  const openRewardsTab = useCallback(
    (tab: RewardsTabId = 'missions', battleCode = '', inviteUid = '') => {
      setRewardsInitialTab(tab);
      setRewardsBattleCode(battleCode);
      setRewardsInviteUid(inviteUid);
      setActiveSection('rewards');
    },
    [setActiveSection]
  );

  const handleOpenNotificationSource = useCallback(
    (notif: AppNotification) => {
      void handleMarkNotifRead(notif.id);
      if (notif.category === 'direct_chat') {
        setChatDeepLink({ scope: 'direct', peerUid: notif.peerUid || notif.senderUid, nonce: Date.now() });
        setActiveSection('community');
        return;
      }
      if (notif.category === 'section_chat') {
        setChatDeepLink({ scope: 'section', roomId: notif.roomId, nonce: Date.now() });
        setActiveSection('community');
        return;
      }
      if (notif.category === 'class_chat') {
        setChatDeepLink({ scope: 'class', roomId: notif.roomId, nonce: Date.now() });
        setActiveSection('community');
        return;
      }
      if (notif.category === 'friend_battle') {
        openRewardsTab('battles', notif.sourceId || '');
        return;
      }
      if (notif.category === 'squad_challenge') {
        openRewardsTab('squads');
        return;
      }
      if (notif.category === 'badge' || notif.category === 'level_up') {
        setActiveSection('achievements');
        return;
      }
      if (notif.category === 'daily_mission' || notif.category === 'coin_reward') {
        openRewardsTab('missions');
        return;
      }
      if (notif.category === 'mistake_report') {
        setHelpBoxTab(isOwner ? 'owner_inbox' : 'my_reports');
        setHelpBoxOpen(true);
        return;
      }
      setActiveSection(notif.targetSection || 'dashboard');
    },
    [handleMarkNotifRead, isOwner, openRewardsTab, setActiveSection]
  );

  useEffect(() => {
    if (activeSection !== 'exams' && examFocusLocked) {
      setExamFocusLocked(false);
    }
  }, [activeSection, examFocusLocked]);

  useEffect(() => {
    const timer = window.setTimeout(() => setSplashTimerDone(true), 2100);
    return () => window.clearTimeout(timer);
  }, []);

  const dismissOpeningSplash = () => {
    if (hasEnteredApp || splashExiting) return;
    setSplashExiting(true);
    window.setTimeout(() => {
      setHasEnteredApp(true);
    }, 280);
  };

  useEffect(() => {
    if (splashTimerDone && authReady && !loadingWorkspace && !hasEnteredApp) {
      dismissOpeningSplash();
    }
  }, [splashTimerDone, authReady, loadingWorkspace, hasEnteredApp]);

  const hydrateFromOfflineSnapshot = async (uid: string, fallbackProfile?: UserProfile) => {
    const rawSnap = await loadWorkspaceSnapshot(uid);
    const baseSnap = rawSnap || (
      fallbackProfile
        ? {
            uid,
            profile: fallbackProfile,
            progressMap: {},
            studyPlans: [],
            exams: [],
            notes: [],
            tutorSessions: [],
            claims: [],
            savedAt: Date.now(),
          }
        : null
    );
    if (!baseSnap) return null;
    const merged = await applyPendingQueueToWorkspace(uid, baseSnap);
    const epochProfile: UserProfile =
      merged.profile.xpResetEpoch !== CURRENT_XP_RESET_EPOCH
        ? {
            ...merged.profile,
            level: computeLevelFromXp(merged.profile.xp || 0),
            xpResetEpoch: CURRENT_XP_RESET_EPOCH,
          }
        : merged.profile;
    const calc = computeMissedStreakPenalty(epochProfile);
    let effectiveProfile: UserProfile = calc.shouldPenalize
      ? {
          ...epochProfile,
          xp: calc.newXp,
          weeklyXp: calc.newWeeklyXp,
          monthlyXp: calc.newMonthlyXp,
          level: calc.newLevel,
          streakDays: 0,
          lastStreakPenaltyDate: calc.today,
        }
      : epochProfile;
    if (calc.shouldPenalize) {
      setStreakPenaltyNotice(
        calc.penaltyXp > 0
          ? `You missed ${calc.daysMissed} day${calc.daysMissed > 1 ? 's' : ''} and lost your study streak, so ${calc.penaltyXp} XP was deducted. Complete a goal or quiz today to restart your streak!`
          : `You missed ${calc.daysMissed} day${calc.daysMissed > 1 ? 's' : ''} and lost your study streak. Complete a goal or quiz today to start a fresh streak!`
      );
    }

    const longCalc = computeMissedLongAnswerPenalty(uid, effectiveProfile, merged.exams);
    if (longCalc.shouldPenalize) {
      effectiveProfile = {
        ...effectiveProfile,
        xp: longCalc.newXp,
        weeklyXp: longCalc.newWeeklyXp,
        monthlyXp: longCalc.newMonthlyXp,
        level: longCalc.newLevel,
      };
      markLongAnswerPenaltyApplied(uid, longCalc.checkedDate);
      setLongAnswerPenaltyNotice(
        `You completed ${longCalc.completedYesterday}/2 required long-answer questions yesterday (${longCalc.checkedDate}), so ${longCalc.penaltyXp} XP was deducted. Practice at least 2 long-answer questions today!`
      );
    }
    setProfile(effectiveProfile);
    setProgressMap(merged.progressMap);
    setStudyPlans(merged.studyPlans);
    setUpcomingExams(sortExamSchedules(loadLocalExamSchedules(uid)));
    const localMistakes = loadLocalMistakeVault(uid);
    latestMistakeVaultRef.current = localMistakes;
    setMistakeVault(localMistakes);
    setExams(merged.exams);
    setNotes(merged.notes);
    setTutorSessions(merged.tutorSessions);
    setClaims(merged.claims);
    return { ...merged, profile: effectiveProfile };
  };

  const loadFirebaseWorkspace = async (uid: string, loadedProfile: UserProfile, showLoadingSpinner = true) => {
    if (showLoadingSpinner) {
      setLoadingWorkspace(true);
    }
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        await hydrateFromOfflineSnapshot(uid, loadedProfile);
        return;
      }

      // Kick off background sync without stalling initial workspace paint
      void flushOfflineSyncQueue(uid).catch(() => undefined);

      const shouldLoadSchool = Boolean(loadedProfile.schoolId && loadedProfile.schoolId !== DEMO_SCHOOL.id);
      const isTeacherRole = loadedProfile.role === 'teacher' || loadedProfile.role === 'school_admin';
      const isParentRole = loadedProfile.role === 'parent';
      const [
        progList,
        planList,
        examScheduleList,
        mistakeVaultList,
        examList,
        noteList,
        sessionList,
        claimList,
        coinTxList,
        certList,
        advList,
        lbList,
        comm,
        teacherSummaries,
        parentData,
      ] = await Promise.all([
        loadUserSubcollection<ChapterProgress>(uid, 'syllabusProgress'),
        loadUserSubcollection<StudyPlanItem>(uid, 'studyPlans'),
        loadUserSubcollection<UpcomingExamSchedule>(uid, 'examSchedules').catch(() => []),
        loadUserSubcollection<MistakeVaultItem>(uid, 'mistakeVault').catch(() => []),
        loadUserSubcollection<ExamRecord>(uid, 'exams'),
        loadUserSubcollection<StudyNote>(uid, 'notes'),
        loadUserSubcollection<TutorSession>(uid, 'tutorSessions'),
        loadUserSubcollection<AchievementClaim>(uid, 'achievements'),
        loadUserSubcollection<CoinTransaction>(uid, 'coinLedger').catch(() => []),
        loadUserSubcollection<CertificateRecord>(uid, 'certificates').catch(() => []),
        loadUserSubcollection<AdventureProgressRecord>(uid, 'adventureProgress').catch(() => []),
        fetchLeaderboardProfiles(loadedProfile.academicYear).catch(() => []),
        shouldLoadSchool
          ? fetchSchoolWorkspaceData(loadedProfile.schoolId!, uid, loadedProfile.role).catch(() => null)
          : Promise.resolve(null),
        shouldLoadSchool && isTeacherRole
          ? fetchSchoolStudentSummaries(loadedProfile.schoolId!).catch(() => [])
          : Promise.resolve([]),
        isParentRole && Array.isArray(loadedProfile.linkedChildrenUids) && loadedProfile.linkedChildrenUids.length > 0
          ? fetchLinkedChildrenProgress(loadedProfile.linkedChildrenUids).catch(() => ({
              children: [] as StudentProgressSummary[],
              announcementsBySchool: {} as Record<string, SchoolAnnouncement[]>,
            }))
          : Promise.resolve({
              children: [] as StudentProgressSummary[],
              announcementsBySchool: {} as Record<string, SchoolAnnouncement[]>,
            }),
      ]);

      const localExamSchedules = loadLocalExamSchedules(uid);
      const examSchedById = new Map<string, UpcomingExamSchedule>();
      for (const ex of localExamSchedules) examSchedById.set(ex.id, ex);
      for (const ex of examScheduleList) examSchedById.set(ex.id, ex);
      const mergedExamSchedules = sortExamSchedules(Array.from(examSchedById.values()));
      saveLocalExamSchedules(uid, mergedExamSchedules);
      setUpcomingExams(mergedExamSchedules);

      const mistakeById = new Map<string, MistakeVaultItem>();
      for (const m of loadLocalMistakeVault(uid)) mistakeById.set(m.id, m);
      for (const m of mistakeVaultList) {
        const prev = mistakeById.get(m.id);
        if (!prev || (m.updatedAtMs || 0) >= (prev.updatedAtMs || 0)) {
          mistakeById.set(m.id, m);
        }
      }
      const mergedMistakes = Array.from(mistakeById.values()).sort(
        (a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0)
      );
      saveLocalMistakeVault(uid, mergedMistakes);
      latestMistakeVaultRef.current = mergedMistakes;
      setMistakeVault(mergedMistakes);

      if (coinTxList.length > 0) {
        setTransactions([...coinTxList].sort((a, b) => b.createdAtMs - a.createdAtMs));
      }
      if (certList.length > 0) {
        setCertificates([...certList].sort((a, b) => b.issuedAtMs - a.issuedAtMs));
      }
      if (advList.length > 0) {
        const stageSet = new Set<string>();
        const mergedStars: Record<string, number> = {};
        for (const rec of advList) {
          for (const st of rec.completedStageIds || []) stageSet.add(st);
          Object.assign(mergedStars, rec.starsByStage || {});
        }
        setCompletedStageIds(Array.from(stageSet));
        setStarsByStage(mergedStars);
      }

      const map: Record<string, ChapterProgress> = {};
      for (const p of progList) {
        map[p.chapterId] = p;
      }
      const needsEpochMigration =
        loadedProfile.xpResetEpoch !== CURRENT_XP_RESET_EPOCH ||
        loadedProfile.level !== computeLevelFromXp(loadedProfile.xp || 0);
      const epochProfile: UserProfile = needsEpochMigration
        ? {
            ...loadedProfile,
            xp: Math.max(0, Math.round(Number(loadedProfile.xp) || 0)),
            weeklyXp: Math.max(0, Math.round(Number(loadedProfile.weeklyXp) || 0)),
            monthlyXp: Math.max(0, Math.round(Number(loadedProfile.monthlyXp) || 0)),
            level: computeLevelFromXp(loadedProfile.xp || 0),
            xpResetEpoch: CURRENT_XP_RESET_EPOCH,
          }
        : loadedProfile;

      if (needsEpochMigration) {
        void ensureUserXpResetEpoch(loadedProfile).catch(() => undefined);
      }

      const baseSnap = await applyPendingQueueToWorkspace(uid, {
        uid,
        profile: epochProfile,
        progressMap: map,
        studyPlans: planList,
        exams: examList,
        notes: noteList,
        tutorSessions: sessionList,
        claims: claimList,
        savedAt: Date.now(),
      });

      const streakCalc = computeMissedStreakPenalty(baseSnap.profile);
      let effectiveProfile: UserProfile = streakCalc.shouldPenalize
        ? {
            ...baseSnap.profile,
            xp: streakCalc.newXp,
            weeklyXp: streakCalc.newWeeklyXp,
            monthlyXp: streakCalc.newMonthlyXp,
            level: streakCalc.newLevel,
            streakDays: 0,
            lastStreakPenaltyDate: streakCalc.today,
          }
        : baseSnap.profile;

      if (streakCalc.shouldPenalize) {
        void applyMissedStreakPenalty(uid, baseSnap.profile).catch(() => undefined);
        setStreakPenaltyNotice(
          streakCalc.penaltyXp > 0
            ? `You missed ${streakCalc.daysMissed} day${streakCalc.daysMissed > 1 ? 's' : ''} and lost your study streak, so ${streakCalc.penaltyXp} XP was deducted. Complete a goal or quiz today to restart your streak!`
            : `You missed ${streakCalc.daysMissed} day${streakCalc.daysMissed > 1 ? 's' : ''} and lost your study streak. Complete a goal or quiz today to start a fresh streak!`
        );
      }

      const longPenaltyCalc = computeMissedLongAnswerPenalty(uid, effectiveProfile, baseSnap.exams);
      if (longPenaltyCalc.shouldPenalize) {
        void applyLongAnswerPenalty(uid, longPenaltyCalc).catch(() => undefined);
        markLongAnswerPenaltyApplied(uid, longPenaltyCalc.checkedDate);
        effectiveProfile = {
          ...effectiveProfile,
          xp: longPenaltyCalc.newXp,
          weeklyXp: longPenaltyCalc.newWeeklyXp,
          monthlyXp: longPenaltyCalc.newMonthlyXp,
          level: longPenaltyCalc.newLevel,
        };
        setLongAnswerPenaltyNotice(
          `You completed ${longPenaltyCalc.completedYesterday}/2 required long-answer questions yesterday (${longPenaltyCalc.checkedDate}), so ${longPenaltyCalc.penaltyXp} XP was deducted. Practice at least 2 long-answer questions today!`
        );
      }

      // Run claim-XP integrity check asynchronously in background
      void recoverResetXpFromClaims(effectiveProfile, baseSnap.claims)
        .then((recovered) => {
          if (recovered.xp > effectiveProfile.xp) {
            setProfile((prev) => {
              if (!prev || prev.uid !== uid || prev.xp >= recovered.xp) return prev;
              const updatedP = { ...prev, ...recovered };
              latestProfileRef.current = updatedP;
              return updatedP;
            });
          }
        })
        .catch(() => undefined);
      const recoveredProfile = effectiveProfile;

      const lbUpdated =
        recoveredProfile.xp !== loadedProfile.xp ||
        streakCalc.shouldPenalize ||
        longPenaltyCalc.shouldPenalize;
      const nextLbList = lbUpdated
        ? lbList.map((entry) =>
            entry.uid === uid
              ? {
                  ...entry,
                  xp: effectiveProfile.xp,
                  weeklyXp: effectiveProfile.weeklyXp,
                  monthlyXp: effectiveProfile.monthlyXp,
                  level: effectiveProfile.level,
                  streakDays: effectiveProfile.streakDays,
                  isOnline: true,
                  lastActiveMs: Date.now(),
                }
              : entry
          )
        : lbList;

      latestProfileRef.current = effectiveProfile;
      latestClaimsRef.current = baseSnap.claims;
      setProfile(effectiveProfile);
      setProgressMap(baseSnap.progressMap);
      setStudyPlans(baseSnap.studyPlans);
      setExams(baseSnap.exams);
      setNotes(baseSnap.notes);
      setTutorSessions(baseSnap.tutorSessions);
      setClaims(baseSnap.claims);
      setLeaderboard(nextLbList);
      void saveWorkspaceSnapshot({ ...baseSnap, profile: effectiveProfile });

      if (comm) {
        setSchoolMembers(comm.members);
        setAnnouncements(comm.announcements);
        setCommunityPosts(comm.posts);
        setSchoolSubmissions(comm.submissions);
      }
      setStudentSummaries(teacherSummaries);
      setLinkedChildren(parentData.children);
      setLinkedChildAnnouncements(parentData.announcementsBySchool);
    } catch (err) {
      if (isFirestoreOfflineOrNetworkError(err)) {
        const offlineLoaded = await hydrateFromOfflineSnapshot(uid, loadedProfile);
        if (offlineLoaded) return;
      }
      throw err;
    } finally {
      setLoadingWorkspace(false);
    }
  };

  useEffect(() => {
    const activeUid = firebaseUser && !isDemoMode ? firebaseUser.uid : undefined;
    onSyncUidChange(activeUid);
  }, [firebaseUser, isDemoMode, onSyncUidChange]);

  // Persist live authenticated workspace snapshot into IndexedDB for offline availability
  useEffect(() => {
    if (!profile || isDemoMode || !firebaseUser || firebaseUser.uid !== profile.uid) return;
    void saveWorkspaceSnapshot({
      uid: profile.uid,
      profile,
      progressMap,
      studyPlans,
      exams,
      notes,
      tutorSessions,
      claims,
      savedAt: Date.now(),
    });
  }, [profile, progressMap, studyPlans, exams, notes, tutorSessions, claims, isDemoMode, firebaseUser]);

  // Refresh leaderboard/profile quietly after background sync finishes
  useEffect(() => {
    if (syncRefreshTick === 0 || !firebaseUser || isDemoMode) return;
    let cancelled = false;
    void (async () => {
      try {
        const pendingCount = await getPendingActionCount(firebaseUser.uid).catch(() => 0);
        if (cancelled || pendingCount > 0) return;
        const latestProfile = await fetchUserProfile(firebaseUser.uid);
        if (!cancelled && latestProfile) {
          setProfile((prev) => {
            if (!prev || prev.uid !== latestProfile.uid) {
              latestProfileRef.current = latestProfile;
              return latestProfile;
            }
            const safeXp = Math.max(prev.xp || 0, latestProfile.xp || 0);
            const mergedProfile: UserProfile = {
              ...latestProfile,
              xp: safeXp,
              weeklyXp: Math.max(prev.weeklyXp || 0, latestProfile.weeklyXp || 0),
              monthlyXp: Math.max(prev.monthlyXp || 0, latestProfile.monthlyXp || 0),
              level: computeLevelFromXp(safeXp),
              sphereCoins: Math.max(prev.sphereCoins || 0, latestProfile.sphereCoins || 0),
            };
            latestProfileRef.current = mergedProfile;
            return mergedProfile;
          });
          const lb = await fetchLeaderboardProfiles(latestProfile.academicYear).catch(() => null);
          if (!cancelled && lb) setLeaderboard(lb);
        }
      } catch {
        // Ignore silent refresh failures
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [syncRefreshTick, firebaseUser, isDemoMode]);

  // Real-time online presence heartbeat (available vs offline status for classmates)
  useEffect(() => {
    if (!firebaseUser || isDemoMode || !profile?.uid || profile.uid !== firebaseUser.uid) return;
    const uid = profile.uid;
    void updateUserPresence(uid, typeof document === 'undefined' ? true : !document.hidden);

    const heartbeat = window.setInterval(() => {
      if (typeof document === 'undefined' || !document.hidden) {
        void updateUserPresence(uid, true);
      }
    }, 90_000);

    const handleVisibility = () => {
      void updateUserPresence(uid, !document.hidden);
    };
    const handlePageHide = () => {
      void updateUserPresence(uid, false);
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      window.clearInterval(heartbeat);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [firebaseUser, isDemoMode, profile?.uid]);

  // Live subscription to classmates & peers in the same academic year (updates online badges & rankings live)
  useEffect(() => {
    if (!firebaseUser || isDemoMode || !profile?.academicYear) return;
    let unsub: (() => void) | undefined;
    try {
      unsub = subscribeToAcademicYearPeers(profile.academicYear, (peers) => {
        setLeaderboard(peers);
      });
    } catch {
      // Ignore transient listener setup errors
    }
    return () => {
      unsub?.();
    };
  }, [firebaseUser, isDemoMode, profile?.academicYear]);

  // Live subscription to EVERY member in the same school across all classes & roles, plus real-time roster
  useEffect(() => {
    if (!firebaseUser || isDemoMode || !profile?.schoolId || profile.schoolId === DEMO_SCHOOL.id) {
      if (!isDemoMode) {
        setSchoolPeers([]);
      }
      return;
    }
    const unsubPeers = subscribeToSchoolPeers(profile.schoolId, (peers) => {
      setSchoolPeers(peers);
    });
    const unsubMembers = subscribeToSchoolMembers(profile.schoolId, profile.role, (members) => {
      setSchoolMembers(members);
    });
    return () => {
      unsubPeers();
      unsubMembers();
    };
  }, [firebaseUser, isDemoMode, profile?.schoolId, profile?.role]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setAuthReady(true);
        if (!isDemoModeRef.current) {
          setProfile(null);
          setUpcomingExams([]);
          setMistakeVault([]);
          setNeedsOnboarding(false);
        }
        return;
      }

      setIsDemoMode(false);
      // Instant paint from local IndexedDB snapshot if present, while refreshing live Firestore in background
      let hadCachedSnapshot = false;
      try {
        const cached = await hydrateFromOfflineSnapshot(user.uid);
        if (cached) {
          hadCachedSnapshot = true;
          setNeedsOnboarding(false);
          setLoadingWorkspace(false);
          setAuthReady(true);
        }
      } catch {
        // Ignore snapshot pre-hydration errors
      }

      if (!hadCachedSnapshot) {
        setLoadingWorkspace(true);
      }

      try {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          if (hadCachedSnapshot) return;
          const offlineLoaded = await hydrateFromOfflineSnapshot(user.uid);
          if (offlineLoaded) {
            setNeedsOnboarding(false);
            return;
          }
        }

        const existing = await fetchUserProfile(user.uid);
        if (existing) {
          setProfile(existing);
          setNeedsOnboarding(false);
          await loadFirebaseWorkspace(user.uid, existing, !hadCachedSnapshot);
        } else if (!hadCachedSnapshot) {
          setNeedsOnboarding(true);
        }
      } catch (err) {
        if (isFirestoreOfflineOrNetworkError(err)) {
          if (hadCachedSnapshot) return;
          const offlineLoaded = await hydrateFromOfflineSnapshot(user.uid);
          if (offlineLoaded) {
            setNeedsOnboarding(false);
            return;
          }
        }
        const rawMsg = err instanceof Error ? err.message : 'Unable to load account profile.';
        setAuthError(
          rawMsg.startsWith('{')
            ? 'Unable to load your profile due to a network or permission check. Please try signing in again.'
            : rawMsg
        );
      } finally {
        setLoadingWorkspace(false);
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) {
        setIsDemoMode(false);
        setShowCoverPage(false);
      }
    } catch (err) {
      const code = typeof err === 'object' && err && 'code' in err ? String((err as { code?: unknown }).code || '') : '';
      if (code === 'auth/popup-blocked') {
        setAuthError('Sign-in popup was blocked by your browser. Please allow popups for this site and tap Sign In again.');
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Google sign-in window was closed before completing. Tap Sign In to try again.');
      } else if (code === 'auth/network-request-failed') {
        setAuthError('Network error during Google sign-in. Check your internet connection and try again.');
      } else {
        setAuthError(err instanceof Error ? err.message : 'Sign-in was cancelled or failed.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleExitDemoToSignIn = () => {
    setIsDemoMode(false);
    setProfile(null);
    setUpcomingExams([]);
    setMistakeVault([]);
    setShowCoverPage(false);
    setMobileMenuOpen(false);
    setAuthError(null);
  };

  const handleEnterDemo = () => {
    setIsDemoMode(true);
    setProfile({ ...DEMO_PROFILE, preferredLanguage: uiLanguage });
    setNeedsOnboarding(false);
    const demoMistakes = loadLocalMistakeVault(DEMO_PROFILE.uid);
    latestMistakeVaultRef.current = demoMistakes;
    setMistakeVault(demoMistakes);
    const savedDemoExams = loadLocalExamSchedules(DEMO_PROFILE.uid);
    if (savedDemoExams.length > 0) {
      setUpcomingExams(sortExamSchedules(savedDemoExams));
    } else {
      const d1 = new Date();
      d1.setDate(d1.getDate() + 5);
      const d2 = new Date();
      d2.setDate(d2.getDate() + 11);
      const toIso = (dt: Date) =>
        `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      const sampleUpcoming: UpcomingExamSchedule[] = [
        {
          id: 'demo_exam_math_ut',
          uid: DEMO_PROFILE.uid,
          examName: 'Unit Test 1',
          subject: 'Mathematics',
          examDate: toIso(d1),
          examTime: '09:30',
          syllabusChapters: ['Real Numbers', 'Polynomials', 'Quadratic Equations'],
          customTopicsNote: 'Focus on NCERT Exercise problems & board word problems',
          reminderDaysBefore: [14, 7, 3, 1, 0],
          reminderEnabled: true,
          createdAtMs: Date.now(),
          updatedAtMs: Date.now(),
        },
        {
          id: 'demo_exam_sci_mid',
          uid: DEMO_PROFILE.uid,
          examName: 'Mid-Term Exam',
          subject: 'Science',
          examDate: toIso(d2),
          examTime: '10:00',
          syllabusChapters: [
            'Chemical Reactions and Equations',
            'Life Processes',
            'Light — Reflection and Refraction',
          ],
          customTopicsNote: 'Ray diagrams and balanced equations',
          reminderDaysBefore: [14, 7, 3, 1, 0],
          reminderEnabled: true,
          createdAtMs: Date.now(),
          updatedAtMs: Date.now(),
        },
      ];
      saveLocalExamSchedules(DEMO_PROFILE.uid, sampleUpcoming);
      setUpcomingExams(sampleUpcoming);
    }
    setProgressMap({
      'math10-ch1': {
        uid: DEMO_PROFILE.uid,
        subject: 'Mathematics',
        chapterId: 'math10-ch1',
        chapterTitle: 'Real Numbers',
        completed: true,
        understandingScore: 88,
        isWeak: false,
        completedTopics: ['math10-ch1-t1'],
      },
      'sci10-ch9': {
        uid: DEMO_PROFILE.uid,
        subject: 'Science',
        chapterId: 'sci10-ch9',
        chapterTitle: 'Light — Reflection and Refraction',
        completed: false,
        understandingScore: 52,
        isWeak: true,
        completedTopics: [],
      },
    });
    setStudyPlans(DEMO_STUDY_PLANS);
    setExams(DEMO_EXAMS);
    setClaims(DEMO_CLAIMS);
    setNotes(DEMO_NOTES);
    setLeaderboard(DEMO_LEADERBOARD);
    setAnnouncements(DEMO_ANNOUNCEMENTS);
    setSchoolSubmissions(DEMO_SCHOOL_SUBMISSIONS);
    setStudentSummaries(DEMO_STUDENT_SUMMARIES);
    setLinkedChildren(DEMO_STUDENT_SUMMARIES.slice(0, 1));
    setLinkedChildAnnouncements({ [DEMO_SCHOOL.id]: DEMO_ANNOUNCEMENTS });
    setSchoolMembers([
      {
        uid: 'demo-teacher',
        schoolId: DEMO_SCHOOL.id,
        displayName: 'Mrs. Kavitha Rao',
        role: 'teacher',
        classLevel: '10',
        section: 'A',
        academicYear: '2026-27',
        status: 'approved',
      },
      ...DEMO_LEADERBOARD.map((p) => ({
        uid: p.uid,
        schoolId: DEMO_SCHOOL.id,
        displayName: p.displayName,
        role: 'student' as const,
        classLevel: p.classLevel,
        section: p.section || 'A',
        academicYear: p.academicYear,
        status: 'approved' as const,
      })),
      ...DEMO_PENDING_MEMBERS,
    ]);
    setCommunityPosts([
      {
        id: 'demo-post-1',
        schoolId: DEMO_SCHOOL.id,
        classLevel: '10',
        section: 'A',
        subject: 'Science',
        title: 'Quick visual check for concave vs convex mirror sign convention',
        body: 'Remember: object is placed on the left so u is always negative. Light travels left-to-right!',
        authorId: 'demo-peer-1',
        authorName: 'OrbitAce',
        helpfulCount: 4,
      },
    ]);
  };

  const mergedLeaderboard = useMemo(() => {
    const map = new Map<string, PublicProfile>();
    const upsertPeer = (peer: PublicProfile) => {
      const existing = map.get(peer.uid);
      if (!existing) {
        map.set(peer.uid, peer);
        return;
      }
      const peerXp = Math.max(existing.xp || 0, peer.xp || 0);
      const preferIncoming = (peer.lastActiveMs || 0) >= (existing.lastActiveMs || 0);
      const base = preferIncoming ? peer : existing;
      map.set(peer.uid, {
        ...base,
        xp: peerXp,
        weeklyXp: Math.max(existing.weeklyXp || 0, peer.weeklyXp || 0),
        monthlyXp: Math.max(existing.monthlyXp || 0, peer.monthlyXp || 0),
        level: computeLevelFromXp(peerXp),
        streakDays: Math.max(existing.streakDays || 0, peer.streakDays || 0),
      });
    };

    for (const p of leaderboard) upsertPeer(p);
    for (const p of schoolPeers) upsertPeer(p);

    if (profile?.schoolId) {
      const hasRealSchool = profile.schoolId !== DEMO_SCHOOL.id;
      for (const m of schoolMembers) {
        if (m.status === 'rejected') continue;
        if (hasRealSchool && m.schoolId && m.schoolId !== profile.schoolId) continue;
        if (!map.has(m.uid)) {
          upsertPeer({
            uid: m.uid,
            displayName: m.displayName,
            nickname: m.displayName,
            board: profile.board,
            classLevel: m.classLevel || profile.classLevel,
            academicYear: m.academicYear || profile.academicYear,
            schoolId: m.schoolId || profile.schoolId || '',
            section: m.section || 'A',
            xp: 0,
            weeklyXp: 0,
            monthlyXp: 0,
            level: 1,
            streakDays: 0,
            isOnline: false,
          });
        }
      }
    }

    if (profile?.uid) {
      const existingMe = map.get(profile.uid);
      const bestXp = Math.max(existingMe?.xp || 0, profile.xp || 0);
      map.set(profile.uid, {
        ...(existingMe || {}),
        uid: profile.uid,
        displayName: profile.displayName,
        nickname: profile.nickname || profile.displayName,
        avatarHue: profile.themePreferences?.accent || existingMe?.avatarHue || 'indigo',
        avatarDataUrl: profile.avatarDataUrl ?? existingMe?.avatarDataUrl,
        avatarConfig: profile.avatarConfig ?? existingMe?.avatarConfig,
        board: profile.board,
        classLevel: profile.classLevel,
        academicYear: profile.academicYear,
        schoolId: profile.schoolId || existingMe?.schoolId || '',
        section: profile.section || existingMe?.section || 'A',
        xp: bestXp,
        weeklyXp: Math.max(existingMe?.weeklyXp || 0, profile.weeklyXp || 0),
        monthlyXp: Math.max(existingMe?.monthlyXp || 0, profile.monthlyXp || 0),
        level: computeLevelFromXp(bestXp),
        streakDays: Math.max(existingMe?.streakDays || 0, profile.streakDays || 0),
        subjectXp: existingMe?.subjectXp,
        badgesCount: existingMe?.badgesCount,
        improvementScore: Math.max(existingMe?.improvementScore || 0, profile.improvementScore || 0),
        squadId: profile.squadId || existingMe?.squadId,
        squadName: profile.squadName || existingMe?.squadName,
        leaderboardVisible: profile.leaderboardVisible !== false,
        isOnline: true,
        lastActiveMs: Math.max(existingMe?.lastActiveMs || 0, Date.now()),
        xpResetEpoch: profile.xpResetEpoch || existingMe?.xpResetEpoch,
      });
    }

    return Array.from(map.values()).sort((a, b) => (b.xp || 0) - (a.xp || 0));
  }, [leaderboard, schoolPeers, schoolMembers, profile]);

  const syllabi = useMemo(() => {
    if (!profile) return [];
    const base = getSyllabiForStudent(
      profile.board,
      profile.classLevel,
      profile.subjects,
      profile.competitiveMode,
      profile.academicYear
    );
    return base.map((s) => {
      const custom = customSyllabi[s.subject];
      if (
        custom &&
        custom.board === profile.board &&
        custom.classLevel === profile.classLevel &&
        (!custom.academicYear || custom.academicYear === profile.academicYear)
      ) {
        return custom;
      }
      return s;
    });
  }, [profile, customSyllabi]);

  // Debounced background sync of student academic summary & Parent Connect Code for Teacher/Parent portals
  useEffect(() => {
    if (!profile || profile.role !== 'student' || isDemoMode || !firebaseUser || firebaseUser.uid !== profile.uid) {
      return;
    }
    const timer = window.setTimeout(() => {
      const earnedBadgeCount = new Set(claims.map((c) => c.badgeId).filter(Boolean)).size;
      void syncStudentProgressSummaryAndInvite({
        profile,
        syllabi,
        progressMap,
        studyPlans,
        exams,
        badgesCount: earnedBadgeCount,
      }).then((generatedCode) => {
        if (generatedCode && !profile.parentLinkCode) {
          setProfile((prev) => (prev && !prev.parentLinkCode ? { ...prev, parentLinkCode: generatedCode } : prev));
        }
      });
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [profile, syllabi, progressMap, studyPlans, exams, claims, isDemoMode, firebaseUser]);

  const runFirestoreOrQueue = async (
    onlineWrite: () => Promise<void>,
    queueOffline: () => Promise<void>
  ): Promise<void> => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      await queueOffline();
      return;
    }
    try {
      await onlineWrite();
    } catch (err) {
      if (isFirestoreOfflineOrNetworkError(err)) {
        await queueOffline();
        return;
      }
      throw err;
    }
  };

  // Hydrate server-verified Coin Ledger, Shop Unlocks, Completed Adventure Stages & Certificates
  useEffect(() => {
    if (!profile?.uid) {
      setTransactions([]);
      setCompletedStageIds([]);
      setStarsByStage({});
      setCertificates([]);
      return;
    }
    const currentUid = profile.uid;
    const seedXpNow = latestProfileRef.current?.xp ?? profile.xp;
    let cancelled = false;
    void fetch(`/api/rewards/ledger?uid=${encodeURIComponent(currentUid)}&seedXp=${seedXpNow}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            xp?: number;
            level?: number;
            coins?: number;
            lifetimeCoinsEarned?: number;
            unlockedItemIds?: string[];
            transactions?: CoinTransaction[];
            completedStageIds?: string[];
            certificates?: CertificateRecord[];
            squadId?: string | null;
          } | null
        ) => {
          if (cancelled || !data) return;
          if (Array.isArray(data.transactions) && data.transactions.length > 0) {
            setTransactions(data.transactions);
          }
          if (Array.isArray(data.completedStageIds) && data.completedStageIds.length > 0) {
            setCompletedStageIds((prev) => Array.from(new Set([...prev, ...data.completedStageIds!])));
          }
          if (Array.isArray(data.certificates) && data.certificates.length > 0) {
            setCertificates((prev) => {
              const map = new Map(prev.map((c) => [c.certificateCode, c]));
              for (const c of data.certificates!) map.set(c.certificateCode, c);
              return Array.from(map.values()).sort((a, b) => b.issuedAtMs - a.issuedAtMs);
            });
          }
          const snapshotBeforeUpdate = latestProfileRef.current;
          setProfile((p) => {
            if (!p || p.uid !== currentUid) return p;
            const mergedUnlocks = Array.from(
              new Set([...(p.unlockedItemIds || []), ...(data.unlockedItemIds || [])])
            );
            const restoredXp =
              typeof data.xp === 'number' && data.xp > p.xp ? data.xp : p.xp;
            const nextProfile: UserProfile = {
              ...p,
              xp: restoredXp,
              level: computeLevelFromXp(restoredXp),
              weeklyXp: Math.max(p.weeklyXp || 0, restoredXp > p.xp ? restoredXp : p.weeklyXp || 0),
              monthlyXp: Math.max(p.monthlyXp || 0, restoredXp > p.xp ? restoredXp : p.monthlyXp || 0),
              sphereCoins: typeof data.coins === 'number' ? Math.max(data.coins, p.sphereCoins ?? 0) : p.sphereCoins ?? 0,
              lifetimeCoinsEarned:
                typeof data.lifetimeCoinsEarned === 'number'
                  ? Math.max(data.lifetimeCoinsEarned, p.lifetimeCoinsEarned ?? 0)
                  : p.lifetimeCoinsEarned ?? 0,
              unlockedItemIds: mergedUnlocks,
              ...(data.squadId && !p.squadId ? { squadId: data.squadId } : {}),
            };
            latestProfileRef.current = nextProfile;
            return nextProfile;
          });

          if (
            !isDemoMode &&
            snapshotBeforeUpdate &&
            snapshotBeforeUpdate.uid === currentUid
          ) {
            const minExpectedXp = Math.max(
              typeof data.xp === 'number' ? data.xp : 0,
              snapshotBeforeUpdate.xp || 0
            );
            void recoverResetXpFromClaims(snapshotBeforeUpdate, latestClaimsRef.current, minExpectedXp)
              .then((restored) => {
                if (cancelled || restored.uid !== currentUid) return;
                setProfile((prev) => {
                  if (!prev || prev.uid !== restored.uid) return prev;
                  const maxXp = Math.max(prev.xp || 0, restored.xp || 0);
                  const synced: UserProfile = {
                    ...prev,
                    xp: maxXp,
                    weeklyXp: Math.max(prev.weeklyXp || 0, restored.weeklyXp || 0),
                    monthlyXp: Math.max(prev.monthlyXp || 0, restored.monthlyXp || 0),
                    level: computeLevelFromXp(maxXp),
                    xpResetEpoch: CURRENT_XP_RESET_EPOCH,
                  };
                  latestProfileRef.current = synced;
                  return synced;
                });
              })
              .catch(() => undefined);
          }
        }
      )
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [profile?.uid, isDemoMode, firebaseUser?.uid]);

  const handleClaimGamingReward = (params: {
    claimKey: string;
    activityType: AchievementClaim['activityType'];
    xpAmount: number;
    coinsRequested?: number;
    badgeId?: string;
    stageId?: string;
    reason?: string;
    subjectName?: string;
  }): Promise<{
    awarded: boolean;
    xpDelta: number;
    coinsAwarded: number;
    newXp: number;
    newLevel: number;
    newCoinsBalance: number;
    leveledUp: boolean;
  }> => {
    const run = async () => {
      const liveProfile = latestProfileRef.current ?? profile;
      if (!liveProfile) {
        return {
          awarded: false,
          xpDelta: 0,
          coinsAwarded: 0,
          newXp: 0,
          newLevel: 1,
          newCoinsBalance: 0,
          leveledUp: false,
        };
      }
      if (latestClaimsRef.current.some((c) => c.claimKey === params.claimKey)) {
        return {
          awarded: false,
          xpDelta: 0,
          coinsAwarded: 0,
          newXp: liveProfile.xp,
          newLevel: liveProfile.level,
          newCoinsBalance: liveProfile.sphereCoins ?? 0,
          leveledUp: false,
        };
      }

      const prevLevel = liveProfile.level;
      let xpDelta = Math.max(0, Math.min(100, Math.round(params.xpAmount || 0)));
      let coinsAwarded = Math.max(0, Math.min(250, Math.round(params.coinsRequested ?? 0)));
      let newCoinsBalance = (liveProfile.sphereCoins ?? 0) + coinsAwarded;
      let lifetimeCoinsEarned = (liveProfile.lifetimeCoinsEarned ?? 0) + coinsAwarded;
      let ledgerTx: CoinTransaction | null = null;
      let receiptSignature: string | undefined;

      let serverCredited = false;
      try {
        const serverRes = await fetch('/api/rewards/claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            uid: liveProfile.uid,
            claimKey: params.claimKey,
            activityType: params.activityType,
            xpRequested: xpDelta,
            coinsRequested: coinsAwarded,
            badgeId: params.badgeId,
            stageId: params.stageId,
            reason: params.reason,
            currentXp: liveProfile.xp,
          }),
        });
        if (serverRes.ok) {
          const data = (await serverRes.json()) as {
            awarded?: boolean;
            duplicate?: boolean;
            xpDelta?: number;
            coinsAwarded?: number;
            newCoinsBalance?: number;
            lifetimeCoinsEarned?: number;
            transaction?: CoinTransaction | null;
            receiptSignature?: string;
          };
          const alreadyInFirestoreClaims = latestClaimsRef.current.some(
            (c) => c.claimKey === params.claimKey
          );
          if (
            (data.duplicate && alreadyInFirestoreClaims) ||
            (!data.duplicate && data.awarded === false)
          ) {
            return {
              awarded: false,
              xpDelta: 0,
              coinsAwarded: 0,
              newXp: liveProfile.xp,
              newLevel: liveProfile.level,
              newCoinsBalance: liveProfile.sphereCoins ?? 0,
              leveledUp: false,
            };
          }
          serverCredited = Boolean(data.awarded || (data.duplicate && !alreadyInFirestoreClaims));
          if (!data.duplicate) {
            if (typeof data.xpDelta === 'number') xpDelta = Math.max(0, Math.min(100, Math.round(data.xpDelta)));
            if (typeof data.coinsAwarded === 'number') {
              coinsAwarded = Math.max(0, Math.min(250, Math.round(data.coinsAwarded)));
            }
            if (typeof data.newCoinsBalance === 'number') newCoinsBalance = data.newCoinsBalance;
            if (typeof data.lifetimeCoinsEarned === 'number') {
              lifetimeCoinsEarned = data.lifetimeCoinsEarned;
            }
            ledgerTx = data.transaction || null;
            receiptSignature = data.receiptSignature;
          }
        }
      } catch {
        // Offline fallback uses requested parameters safely
      }

      const nextXp = liveProfile.xp + xpDelta;
      const nextLevel = computeLevelFromXp(nextXp);
      const rewardExtras = {
        coinsAwarded,
        receiptSignature,
        improvementIncrement: params.activityType === 'improvement' ? 5 : 0,
      };

      const optimisticClaim: AchievementClaim = {
        id: params.claimKey,
        uid: liveProfile.uid,
        claimKey: params.claimKey,
        activityType: params.activityType,
        xpAwarded: xpDelta,
        badgeId: params.badgeId,
        coinsAwarded,
        receiptSignature,
      };
      const optimisticProfile: UserProfile = {
        ...liveProfile,
        xp: nextXp,
        weeklyXp: (liveProfile.weeklyXp || 0) + xpDelta,
        monthlyXp: (liveProfile.monthlyXp || 0) + xpDelta,
        level: nextLevel,
        sphereCoins: newCoinsBalance,
        lifetimeCoinsEarned,
        improvementScore:
          params.activityType === 'improvement'
            ? Math.min(10000, (liveProfile.improvementScore || 0) + 5)
            : liveProfile.improvementScore,
      };

      latestClaimsRef.current = latestClaimsRef.current.some((c) => c.claimKey === params.claimKey)
        ? latestClaimsRef.current
        : [...latestClaimsRef.current, optimisticClaim];
      latestProfileRef.current = optimisticProfile;

      setClaims(latestClaimsRef.current);
      if (ledgerTx) {
        setTransactions((prev) => [ledgerTx!, ...prev].slice(0, 80));
      }
      setProfile(optimisticProfile);

      let finalXp = nextXp;
      let finalLevel = nextLevel;
      let finalCoins = newCoinsBalance;

      if (!isDemoMode && typeof navigator !== 'undefined' && navigator.onLine) {
        try {
          const txRes = await claimXpReward(
            liveProfile.uid,
            liveProfile,
            params.claimKey,
            params.activityType,
            xpDelta,
            params.badgeId,
            params.subjectName,
            rewardExtras
          );
          if (!txRes.awarded) {
            const safeFloorXp = Math.max(liveProfile.xp, txRes.newXp);
            const revertedProfile: UserProfile = {
              ...liveProfile,
              xp: safeFloorXp,
              level: computeLevelFromXp(safeFloorXp),
              weeklyXp: Math.max(liveProfile.weeklyXp || 0, txRes.newWeeklyXp),
              monthlyXp: Math.max(liveProfile.monthlyXp || 0, txRes.newMonthlyXp),
              improvementScore: Math.max(liveProfile.improvementScore || 0, txRes.newImprovementScore),
            };
            latestProfileRef.current = revertedProfile;
            setProfile(revertedProfile);
            return {
              awarded: false,
              xpDelta: 0,
              coinsAwarded: 0,
              newXp: safeFloorXp,
              newLevel: computeLevelFromXp(safeFloorXp),
              newCoinsBalance: Math.max(liveProfile.sphereCoins ?? 0, txRes.newCoins),
              leveledUp: false,
            };
          }

          finalXp = txRes.newXp;
          finalLevel = txRes.newLevel;
          finalCoins = Math.max(newCoinsBalance, txRes.newCoins);

          const syncedProfile: UserProfile = {
            ...optimisticProfile,
            xp: txRes.newXp,
            weeklyXp: txRes.newWeeklyXp,
            monthlyXp: txRes.newMonthlyXp,
            level: txRes.newLevel,
            sphereCoins: finalCoins,
            lifetimeCoinsEarned: Math.max(lifetimeCoinsEarned, txRes.newLifetimeCoins),
            improvementScore: txRes.newImprovementScore,
          };
          latestProfileRef.current = syncedProfile;
          setProfile(syncedProfile);

          if (ledgerTx) {
            await saveCoinTransactionToStore(liveProfile.uid, ledgerTx).catch(() => undefined);
          }
        } catch (err) {
          if (isFirestoreOfflineOrNetworkError(err) || serverCredited) {
            await enqueueSyncAction(liveProfile.uid, 'claim_xp_reward', `claim:${params.claimKey}`, {
              claimKey: params.claimKey,
              activityType: params.activityType,
              xpAmount: xpDelta,
              badgeId: params.badgeId,
              subjectName: params.subjectName,
              extras: rewardExtras,
              profile: liveProfile,
            });
            if (serverCredited) {
              void recoverResetXpFromClaims(optimisticProfile, latestClaimsRef.current, nextXp).catch(() => undefined);
            }
          } else {
            // Roll back unpersisted optimistic state only when neither server ledger nor offline queue accepted it
            latestClaimsRef.current = latestClaimsRef.current.filter((c) => c.claimKey !== params.claimKey);
            latestProfileRef.current = liveProfile;
            setClaims(latestClaimsRef.current);
            setProfile(liveProfile);
            const msg = err instanceof Error ? err.message : 'Unable to save XP progress right now.';
            setWorkspaceError(msg);
            return {
              awarded: false,
              xpDelta: 0,
              coinsAwarded: 0,
              newXp: liveProfile.xp,
              newLevel: liveProfile.level,
              newCoinsBalance: liveProfile.sphereCoins ?? 0,
              leveledUp: false,
            };
          }
        }
      } else if (!isDemoMode) {
        await enqueueSyncAction(liveProfile.uid, 'claim_xp_reward', `claim:${params.claimKey}`, {
          claimKey: params.claimKey,
          activityType: params.activityType,
          xpAmount: xpDelta,
          badgeId: params.badgeId,
          subjectName: params.subjectName,
          extras: rewardExtras,
          profile: liveProfile,
        });
      }

      const leveledUp = finalLevel > prevLevel;
      if (leveledUp) {
        const rankInfo = getScholarRank(finalLevel);
        setLevelUpEvent({
          previousLevel: prevLevel,
          newLevel: finalLevel,
          totalXp: finalXp,
          coinsBonus: (finalLevel - prevLevel) * 25,
          unlockedTitles: [rankInfo.title],
        });
        const createdLvNotif = await createSelfStudyNotification({
          uid: liveProfile.uid,
          category: 'level_up',
          title: `Level Up! You reached Level ${finalLevel}`,
          bodyPreview: `Unlocked ${rankInfo.title} with +${(finalLevel - prevLevel) * 25} bonus Sphere Coins!`,
          targetSection: 'achievements',
          prefs: notifPrefs,
          isDemoMode,
        });
        if (createdLvNotif && isDemoMode) {
          setNotifications((prev) => [createdLvNotif, ...prev]);
        }
      }

      return {
        awarded: true,
        xpDelta,
        coinsAwarded,
        newXp: finalXp,
        newLevel: finalLevel,
        newCoinsBalance: finalCoins,
        leveledUp,
      };
    };

    const queued = rewardClaimChainRef.current.then(run, run);
    rewardClaimChainRef.current = queued.catch(() => undefined);
    return queued;
  };

  const awardXp = async (
    claimKey: string,
    activityType: AchievementClaim['activityType'],
    xpAmount: number,
    badgeId?: string,
    subjectName?: string,
    coinsRequested?: number
  ) => {
    return handleClaimGamingReward({
      claimKey,
      activityType,
      xpAmount,
      coinsRequested,
      badgeId,
      subjectName,
    });
  };

  const touchStreak = async (activeProfile: UserProfile) => {
    const current =
      latestProfileRef.current?.uid === activeProfile.uid ? latestProfileRef.current : activeProfile;
    const next = computeStreakUpdate(current);
    if (isDemoMode) {
      if (next.changed) {
        setProfile((p) => {
          if (!p) return p;
          const nextP = { ...p, streakDays: next.streakDays, lastStudyDate: next.lastStudyDate };
          latestProfileRef.current = nextP;
          return nextP;
        });
      }
      return;
    }
    if (!next.changed) return;

    const queueStreak = async () => {
      setProfile((p) => {
        if (!p) return p;
        const nextP = { ...p, streakDays: next.streakDays, lastStudyDate: next.lastStudyDate };
        latestProfileRef.current = nextP;
        return nextP;
      });
      await enqueueSyncAction(current.uid, 'record_daily_streak', `streak:${next.lastStudyDate}`, {
        profile: current,
      });
    };

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      await queueStreak();
      return;
    }

    try {
      const updatedStreak = await recordDailyStudyActivity(current.uid, current);
      setProfile((p) => {
        if (!p) return p;
        const nextP = {
          ...p,
          streakDays: updatedStreak.streakDays,
          lastStudyDate: updatedStreak.lastStudyDate,
        };
        latestProfileRef.current = nextP;
        return nextP;
      });
    } catch (err) {
      if (isFirestoreOfflineOrNetworkError(err)) {
        await queueStreak();
      }
    }
  };

  const handleUpdateProfile = async (patch: Partial<UserProfile>) => {
    const base = latestProfileRef.current ?? profile;
    if (!base) return;
    setWorkspaceError(null);
    const updated = { ...base, ...patch };
    latestProfileRef.current = updated;
    setProfile(updated);
    if (!isDemoMode) {
      try {
        await runFirestoreOrQueue(
          () => createOrUpdateUserProfile(updated, false),
          () =>
            enqueueSyncAction(base.uid, 'update_user_profile', `profile:${base.uid}`, {
              patch,
              fallbackProfile: base,
            })
        );
        if (patch.schoolId && patch.schoolId !== DEMO_SCHOOL.id) {
          const [comm, summaries] = await Promise.all([
            fetchSchoolWorkspaceData(patch.schoolId, updated.uid, updated.role).catch(() => null),
            updated.role === 'teacher' || updated.role === 'school_admin'
              ? fetchSchoolStudentSummaries(patch.schoolId).catch(() => [])
              : Promise.resolve([]),
          ]);
          if (comm) {
            setSchoolMembers(comm.members);
            setAnnouncements(comm.announcements);
            setCommunityPosts(comm.posts);
            setSchoolSubmissions(comm.submissions);
          }
          if (summaries.length > 0 || updated.role === 'teacher' || updated.role === 'school_admin') {
            setStudentSummaries(summaries);
          }
        }
      } catch (err) {
        latestProfileRef.current = base;
        setProfile(base);
        const msg = err instanceof Error ? err.message : 'Unable to save profile changes.';
        setWorkspaceError(msg);
        throw err;
      }
    }
  };

  const handleApproveSchoolMember = async (memberUid: string, status: 'approved' | 'rejected') => {
    if (!profile?.schoolId) return;
    setSchoolMembers((prev) =>
      prev.map((m) => (m.uid === memberUid ? { ...m, status, reviewedBy: profile.uid } : m))
    );
    if (!isDemoMode) {
      await approveOrRejectSchoolMember(profile.schoolId, memberUid, profile.uid, status);
    }
  };

  const handleReviewSubmission = async (
    submissionId: string,
    teacherMarks: number,
    teacherFeedback: string
  ) => {
    if (!profile?.schoolId) return;
    const cleanFeedback = teacherFeedback.trim().slice(0, 2000);
    setSchoolSubmissions((prev) =>
      prev.map((s) =>
        s.id === submissionId
          ? { ...s, teacherMarks, teacherFeedback: cleanFeedback, status: 'reviewed' }
          : s
      )
    );
    if (!isDemoMode) {
      await reviewSchoolSubmission(profile.schoolId, submissionId, teacherMarks, cleanFeedback);
    }
  };

  const handleLinkChildByCode = async (rawCode: string): Promise<StudentProgressSummary | null> => {
    if (!profile) return null;
    const cleanCode = rawCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (isDemoMode) {
      const demoMatch =
        cleanCode === 'SS8K4M2P'
          ? DEMO_STUDENT_SUMMARIES[1]
          : cleanCode === 'SSAARV26' || cleanCode === 'SSROHN26'
            ? DEMO_STUDENT_SUMMARIES[cleanCode === 'SSROHN26' ? 2 : 0]
            : null;
      if (!demoMatch) {
        throw new Error('In Demo Mode, try code SS8K4M2P (Ananya Verma) or SSROHN26 (Rohan Kulkarni) to link another child.');
      }
      const nextUids = Array.from(new Set([...(profile.linkedChildrenUids || []), demoMatch.uid]));
      setProfile((p) => (p ? { ...p, linkedChildrenUids: nextUids } : p));
      setLinkedChildren((prev) => {
        const exists = prev.some((c) => c.uid === demoMatch.uid);
        return exists ? prev : [...prev, demoMatch];
      });
      return demoMatch;
    }

    const res = await linkChildByParentCode(profile, cleanCode);
    setProfile((p) => (p ? { ...p, linkedChildrenUids: res.nextLinkedUids } : p));
    const refreshed = await fetchLinkedChildrenProgress(res.nextLinkedUids).catch(() => null);
    if (refreshed) {
      setLinkedChildren(refreshed.children);
      setLinkedChildAnnouncements(refreshed.announcementsBySchool);
    } else if (res.summary) {
      setLinkedChildren((prev) => {
        const rest = prev.filter((c) => c.uid !== res.summary!.uid);
        return [...rest, res.summary!];
      });
    }
    return res.summary;
  };

  const handleUnlinkChild = async (childUid: string) => {
    if (!profile) return;
    if (isDemoMode) {
      const nextUids = (profile.linkedChildrenUids || []).filter((id) => id !== childUid);
      setProfile((p) => (p ? { ...p, linkedChildrenUids: nextUids } : p));
      setLinkedChildren((prev) => prev.filter((c) => c.uid !== childUid));
      return;
    }
    const nextUids = await unlinkChildFromParent(profile, childUid);
    setProfile((p) => (p ? { ...p, linkedChildrenUids: nextUids } : p));
    setLinkedChildren((prev) => prev.filter((c) => c.uid !== childUid));
  };

  const handleSaveChapterProgress = async (prog: ChapterProgress) => {
    if (!profile) return;
    setWorkspaceError(null);
    setProgressMap((p) => ({ ...p, [prog.chapterId]: prog }));
    if (!isDemoMode) {
      try {
        await runFirestoreOrQueue(
          () => saveChapterProgress(profile.uid, prog),
          () =>
            enqueueSyncAction(profile.uid, 'save_chapter_progress', `chapter:${prog.chapterId}`, {
              progress: prog,
            })
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to save chapter progress.';
        setWorkspaceError(msg);
        throw err;
      }
    }
    if (prog.completed) {
      await awardXp(`ch_${prog.chapterId}`, 'chapter_complete', 30, undefined, prog.subject);
      await touchStreak(profile);
    }
  };

  const handleSavePlanTask = async (task: StudyPlanItem, isNew: boolean) => {
    if (!profile) return;
    setWorkspaceError(null);
    setStudyPlans((prev) => (isNew ? [task, ...prev] : prev.map((t) => (t.id === task.id ? task : t))));
    if (!isDemoMode) {
      try {
        await runFirestoreOrQueue(
          () => saveStudyPlanItem(profile.uid, task, isNew),
          () =>
            enqueueSyncAction(profile.uid, 'save_study_plan_item', `plan:${task.id}`, {
              item: task,
              isNew,
            })
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to save study plan task.';
        setWorkspaceError(msg);
        throw err;
      }
    }
    if (task.completed) {
      await awardXp(`plan_${task.id}`, 'revision', 10, 'revision_hero', task.subject);
      await touchStreak(profile);
    }
  };

  const handleSavePlanBatch = async (tasks: StudyPlanItem[]) => {
    if (!profile || tasks.length === 0) return;
    setWorkspaceError(null);
    setStudyPlans((prev) => [...tasks, ...prev]);
    if (!isDemoMode) {
      try {
        await runFirestoreOrQueue(
          () => saveStudyPlanBatch(profile.uid, tasks),
          () =>
            enqueueSyncAction(
              profile.uid,
              'save_study_plan_batch',
              `plan_batch:${Date.now()}_${tasks[0]?.id || 'batch'}`,
              { items: tasks }
            )
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to save generated study schedule.';
        setWorkspaceError(msg);
        throw err;
      }
    }
    const createdNotif = await createSelfStudyNotification({
      uid: profile.uid,
      category: 'planner',
      title: 'Study Timetable Ready · Balanced 95%+ Schedule',
      bodyPreview: `${tasks.length} study blocks added across ${Array.from(new Set(tasks.map((t) => t.subject))).slice(0, 3).join(', ')}.`,
      targetSection: 'planner',
      prefs: notifPrefs,
      isDemoMode,
    });
    if (createdNotif && isDemoMode) {
      setNotifications((prev) => [createdNotif, ...prev]);
    }
  };

  const handleDeletePlanTask = async (id: string) => {
    if (!profile) return;
    setWorkspaceError(null);
    setStudyPlans((prev) => prev.filter((t) => t.id !== id));
    if (!isDemoMode) {
      try {
        await runFirestoreOrQueue(
          () => removeStudyPlanItem(profile.uid, id),
          () => enqueueSyncAction(profile.uid, 'delete_study_plan_item', `plan_del:${id}`, { id })
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to remove study task.';
        setWorkspaceError(msg);
        throw err;
      }
    }
  };

  const handleSaveExamSchedule = async (schedule: UpcomingExamSchedule, isNew: boolean) => {
    if (!profile) return;
    setWorkspaceError(null);
    const nextList = sortExamSchedules(
      isNew
        ? [schedule, ...upcomingExams.filter((ex) => ex.id !== schedule.id)]
        : upcomingExams.map((ex) => (ex.id === schedule.id ? schedule : ex))
    );
    setUpcomingExams(nextList);
    saveLocalExamSchedules(profile.uid, nextList);

    const nearest = getNearestUpcomingExam(nextList);
    if (nearest) {
      void handleUpdateProfile({
        targetExamDate: nearest.examDate,
        targetExamName: `${nearest.subject} · ${nearest.examName}`,
      });
    }

    if (!isDemoMode) {
      try {
        await saveExamSchedule(profile.uid, schedule, isNew);
      } catch (err) {
        if (!isFirestoreOfflineOrNetworkError(err)) {
          const msg = err instanceof Error ? err.message : 'Unable to save exam schedule.';
          setWorkspaceError(msg);
          throw err;
        }
      }
    }

    if (isNew) {
      const createdNotif = await createSelfStudyNotification({
        uid: profile.uid,
        category: 'exam',
        title: `Exam Scheduled · ${schedule.subject} (${schedule.examName})`,
        bodyPreview: `Date: ${schedule.examDate} at ${schedule.examTime || '09:00'} · ${schedule.syllabusChapters.length} syllabus chapters linked for reminders & practice.`,
        targetSection: 'planner',
        sourceId: schedule.id,
        prefs: notifPrefs,
        isDemoMode,
      });
      if (createdNotif && isDemoMode) {
        setNotifications((prev) => [createdNotif, ...prev]);
      }
    }
  };

  const handleDeleteExamSchedule = async (id: string) => {
    if (!profile) return;
    setWorkspaceError(null);
    const nextList = upcomingExams.filter((ex) => ex.id !== id);
    setUpcomingExams(nextList);
    saveLocalExamSchedules(profile.uid, nextList);

    const nearest = getNearestUpcomingExam(nextList);
    if (nearest) {
      void handleUpdateProfile({
        targetExamDate: nearest.examDate,
        targetExamName: `${nearest.subject} · ${nearest.examName}`,
      });
    }

    if (!isDemoMode) {
      try {
        await removeExamSchedule(profile.uid, id);
      } catch (err) {
        if (!isFirestoreOfflineOrNetworkError(err)) {
          const msg = err instanceof Error ? err.message : 'Unable to remove exam schedule.';
          setWorkspaceError(msg);
          throw err;
        }
      }
    }
  };

  const handleSaveExam = async (exam: ExamRecord, isNew: boolean) => {
    if (!profile) return;
    setWorkspaceError(null);
    setExams((prev) => (isNew ? [exam, ...prev] : prev.map((e) => (e.id === exam.id ? exam : e))));
    if (!isDemoMode) {
      try {
        await runFirestoreOrQueue(
          () => saveExamRecord(profile.uid, exam, isNew),
          () =>
            enqueueSyncAction(profile.uid, 'save_exam_record', `exam:${exam.id}`, {
              exam,
              isNew,
            })
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to save examination record.';
        setWorkspaceError(msg);
        throw err;
      }
    }
  };

  const handleEvaluationComplete = async (exam: ExamRecord) => {
    await handleSaveExam(exam, false);
    const pct = exam.percentage ?? 0;
    const prevSubjectExams = exams.filter((e) => e.subject === exam.subject && typeof e.percentage === 'number' && e.id !== exam.id);
    const prevBest = prevSubjectExams.length ? Math.max(...prevSubjectExams.map((e) => e.percentage || 0)) : null;

    await awardXp(`exam_done_${exam.id}`, 'daily_exam', 10, exam.mode === 'written' ? 'handwritten_pro' : 'first_exam', exam.subject);
    if (pct >= 90) {
      await awardXp(`exam_90_${exam.id}`, 'score_90', 30, 'sharp_shooter', exam.subject);
    } else if (pct >= 80) {
      await awardXp(`exam_80_${exam.id}`, 'score_80', 20, undefined, exam.subject);
    }
    if (prevBest !== null && pct > prevBest) {
      await awardXp(`exam_imp_${exam.id}`, 'improvement', 15, undefined, exam.subject);
    }
    if (profile) {
      const wrongItems = extractMistakesFromEvaluatedExam(profile.uid, exam);
      for (const mistakeItem of wrongItems) {
        void handleSaveMistake(mistakeItem, true);
      }
      await touchStreak(profile);
      const createdEvalNotif = await createSelfStudyNotification({
        uid: profile.uid,
        category: 'evaluation',
        title: `AI Evaluation Ready · ${exam.subject} (${pct}%)`,
        bodyPreview: `Scored ${exam.provisionalMarks ?? 0}/${exam.totalMarks}. Tap to inspect question-by-question feedback.`,
        targetSection: 'results',
        sourceId: exam.id,
        prefs: notifPrefs,
        isDemoMode,
      });
      if (createdEvalNotif && isDemoMode) {
        setNotifications((prev) => [createdEvalNotif, ...prev]);
      }
    }
  };

  const handleSaveMistake = async (item: MistakeVaultItem, _isNew: boolean) => {
    const activeUid = profile?.uid || item.uid;
    if (!activeUid) return;
    const current = latestMistakeVaultRef.current;
    const existed = current.some(
      (m) =>
        m.id === item.id ||
        (m.subject.toLowerCase() === item.subject.toLowerCase() &&
          m.questionPrompt.trim().toLowerCase() === item.questionPrompt.trim().toLowerCase())
    );
    const { nextList, savedItem: syncedItem } = mergeMistakeIntoList(current, item);
    latestMistakeVaultRef.current = nextList;
    setMistakeVault(nextList);
    saveLocalMistakeVault(activeUid, nextList);

    if (!isDemoMode && profile) {
      try {
        await saveMistakeVaultItem(activeUid, syncedItem, !existed);
      } catch (err) {
        if (!isFirestoreOfflineOrNetworkError(err)) {
          console.warn('Unable to sync mistake vault entry to Firestore:', err);
        }
      }
    }
  };

  const handleDeleteMistake = async (id: string) => {
    if (!profile) return;
    const nextList = latestMistakeVaultRef.current.filter((m) => m.id !== id);
    latestMistakeVaultRef.current = nextList;
    setMistakeVault(nextList);
    saveLocalMistakeVault(profile.uid, nextList);
    if (!isDemoMode) {
      try {
        await removeMistakeVaultItem(profile.uid, id);
      } catch (err) {
        if (!isFirestoreOfflineOrNetworkError(err)) {
          console.warn('Unable to remove mistake vault entry from Firestore:', err);
        }
      }
    }
  };

  const handleSaveNote = async (note: StudyNote, isNew: boolean) => {
    if (!profile) return;
    setWorkspaceError(null);
    setNotes((prev) => (isNew ? [note, ...prev] : prev.map((n) => (n.id === note.id ? note : n))));
    if (!isDemoMode) {
      try {
        await runFirestoreOrQueue(
          () => saveStudyNote(profile.uid, note, isNew),
          () =>
            enqueueSyncAction(profile.uid, 'save_study_note', `note:${note.id}`, {
              note,
              isNew,
            })
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to save study note.';
        setWorkspaceError(msg);
        throw err;
      }
    }
    if (isNew) {
      const createdNoteNotif = await createSelfStudyNotification({
        uid: profile.uid,
        category: 'material',
        title: `New Study Note Saved · ${note.subject}`,
        bodyPreview: `${note.chapter}: ${note.title}`,
        targetSection: 'notes',
        sourceId: note.id,
        prefs: notifPrefs,
        isDemoMode,
      });
      if (createdNoteNotif && isDemoMode) {
        setNotifications((prev) => [createdNoteNotif, ...prev]);
      }
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (!profile) return;
    setWorkspaceError(null);
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (!isDemoMode) {
      try {
        await runFirestoreOrQueue(
          () => removeStudyNote(profile.uid, id),
          () => enqueueSyncAction(profile.uid, 'delete_study_note', `note_del:${id}`, { id })
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to delete study note.';
        setWorkspaceError(msg);
        throw err;
      }
    }
  };

  // Automatic Achievement Badge evaluator (unlocks Maths Master, Science Star, Study Legend, etc. without duplicates)
  useEffect(() => {
    if (!profile?.uid || badgeCheckLockRef.current) return;
    const eligible = evaluateEligibleBadges({
      profile,
      exams,
      progressMap,
      claims,
      notes,
      studyPlans,
      completedStageIds,
    });
    if (eligible.length === 0) return;
    badgeCheckLockRef.current = true;
    void (async () => {
      try {
        for (const badge of eligible) {
          const claimKey = `badge_unlock_${badge.badgeId}`;
          const res = await handleClaimGamingReward({
            claimKey,
            activityType: 'challenge',
            xpAmount: 15,
            coinsRequested: badge.coinBonus,
            badgeId: badge.badgeId,
            reason: `Badge Unlocked: ${badge.title}`,
          });
          if (res.awarded) {
            const createdBadgeNotif = await createSelfStudyNotification({
              uid: profile.uid,
              category: 'badge',
              title: `Badge Earned: ${badge.title}`,
              bodyPreview: `Congratulations! You earned +15 XP & +${badge.coinBonus} Sphere Coins.`,
              targetSection: 'achievements',
              sourceId: badge.badgeId,
              prefs: notifPrefs,
              isDemoMode,
            });
            if (createdBadgeNotif && isDemoMode) {
              setNotifications((prev) => [createdBadgeNotif, ...prev]);
            }
          }
        }
      } finally {
        badgeCheckLockRef.current = false;
      }
    })();
  }, [profile?.uid, profile?.level, profile?.streakDays, exams.length, notes.length, claims.length, completedStageIds.length]);

  const handleSaveTutorSession = async (session: TutorSession, isNew: boolean) => {
    if (!profile) return;
    setWorkspaceError(null);
    setTutorSessions((prev) =>
      isNew ? [session, ...prev] : prev.map((s) => (s.id === session.id ? session : s))
    );
    if (!isDemoMode) {
      try {
        await runFirestoreOrQueue(
          () => saveTutorSession(profile.uid, session, isNew),
          () =>
            enqueueSyncAction(profile.uid, 'save_tutor_session', `tutor:${session.id}`, {
              session,
              isNew,
            })
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to save tutor session.';
        setWorkspaceError(msg);
        throw err;
      }
    }
  };

  const handleSignOut = async () => {
    if (isDemoMode) {
      handleExitDemoToSignIn();
      return;
    }
    if (firebaseUser) {
      await updateUserPresence(firebaseUser.uid, false).catch(() => undefined);
    }
    await signOut(auth);
  };

  const handleDeleteAccount = async () => {
    if (!profile || isDemoMode || !firebaseUser) return;
    await deleteMyAccountData(profile.uid);
    try {
      await deleteUser(firebaseUser);
    } catch {
      await signOut(auth);
    }
    setProfile(null);
    setMistakeVault([]);
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile,
      progressMap,
      studyPlans,
      exams,
      notes,
      claims,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study-sphere-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!hasEnteredApp) {
    return (
      <OpeningSplash
        isLoading={!authReady || loadingWorkspace}
        isExiting={splashExiting}
        onContinue={dismissOpeningSplash}
      />
    );
  }

  if (!authReady || loadingWorkspace) {
    return (
      <div className="min-h-screen ss-canvas bg-slate-50 dark:bg-[#050814] flex items-center justify-center p-6">
        <div className="ss-glass-panel rounded-2xl px-8 py-7 text-center space-y-3 max-w-sm w-full">
          <div className="flex justify-center">
            <StudySphereLogoMark size={64} className="drop-shadow-[0_10px_24px_rgba(56,189,248,0.3)]" />
          </div>
          <div className="font-lucida text-2xl font-bold text-slate-900 dark:text-white">
            Study Sphere
          </div>
          <div className="text-[11px] font-semibold tracking-[0.2em] uppercase text-amber-600 dark:text-amber-300">
            “{STUDY_SPHERE_MOTTO}”
          </div>
          <p className="text-xs lowercase text-slate-500 dark:text-slate-400">
            created by sathwik
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Synchronizing your syllabus, AI studio, and classroom workspace...
          </p>
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full w-2/3 rounded-full ss-beam ss-shimmer" />
          </div>
        </div>
      </div>
    );
  }

  const handleStartQuizFromCover = () => {
    if (!firebaseUser && !isDemoMode) {
      handleEnterDemo();
    }
    const defaultSubject = syllabi[0]?.subject || profile?.subjects[0] || 'Mathematics';
    const defaultChapters = syllabi[0]?.units?.[0]?.chapters?.slice(0, 2).map((c) => c.title) || [
      'Real Numbers',
      'Polynomials',
    ];
    setPreselectedExam({ subject: defaultSubject, chapters: defaultChapters, quizMode: true });
    setShowCoverPage(false);
    setActiveSection('exams');
  };

  const handleOpenArenaFromCover = () => {
    if (!firebaseUser && !isDemoMode) {
      handleEnterDemo();
    }
    setShowCoverPage(false);
    setActiveSection('arena');
  };

  if (!firebaseUser && !isDemoMode) {
    return (
      <CoverPage
        language={uiLanguage}
        onChangeLanguage={handleChangeUiLanguage}
        onGoogleSignIn={handleGoogleSignIn}
        onEnterDemo={handleEnterDemo}
        onStartQuizNow={handleStartQuizFromCover}
        onOpenArena={handleOpenArenaFromCover}
        authLoading={authLoading}
        authError={authError}
      />
    );
  }

  if (firebaseUser && needsOnboarding) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen ss-canvas flex items-center justify-center bg-slate-50 dark:bg-[#070B16] text-sm text-slate-500">
            Loading onboarding setup...
          </div>
        }
      >
        <OnboardingWizard
          uid={firebaseUser.uid}
          email={firebaseUser.email || ''}
          initialName={firebaseUser.displayName || 'Student'}
          emailVerified={firebaseUser.emailVerified}
          defaultLanguage={uiLanguage}
          onSwitchAccount={handleSignOut}
          onComplete={async (newProfile) => {
            handleChangeUiLanguage(newProfile.preferredLanguage);
            await createOrUpdateUserProfile(newProfile, true);
            setProfile(newProfile);
            setNeedsOnboarding(false);
            try {
              await loadFirebaseWorkspace(firebaseUser.uid, newProfile);
            } catch (workspaceErr) {
              setWorkspaceError(
                workspaceErr instanceof Error && !workspaceErr.message.startsWith('{')
                  ? workspaceErr.message
                  : 'Profile saved! Workspace data will finish syncing once connection stabilizes.'
              );
            }
          }}
        />
      </Suspense>
    );
  }

  if (!profile) return null;

  if (showCoverPage) {
    return (
      <CoverPage
        language={profile.preferredLanguage}
        onChangeLanguage={(nextLang) => {
          handleChangeUiLanguage(nextLang);
          void handleUpdateProfile({ preferredLanguage: nextLang });
        }}
        isInsideApp
        isDemoMode={isDemoMode}
        onGoogleSignIn={handleGoogleSignIn}
        onExitDemo={isDemoMode ? handleExitDemoToSignIn : undefined}
        authLoading={authLoading}
        authError={authError}
        onReturnToDashboard={() => setShowCoverPage(false)}
        onStartQuizNow={handleStartQuizFromCover}
        onOpenArena={handleOpenArenaFromCover}
        onOpenSchools={() => {
          setShowCoverPage(false);
          setActiveSection('community');
        }}
      />
    );
  }

  const t = getTranslations(profile.preferredLanguage);
  const currentNavLabel = t.nav[activeSection];

  const xpIntoLevel = profile.xp % 100;

  return (
    <div className="relative min-h-screen ss-canvas bg-slate-50 dark:bg-[#050814] text-slate-900 dark:text-slate-100 flex">
      <AnimatedBackdrop
        preset={profile.themePreferences.preset}
        isDark={profile.themePreferences.mode === 'dark'}
        uid={profile.uid}
        themePreferences={profile.themePreferences}
      />
      {/* Desktop Sidebar */}
      <aside className="relative z-10 hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#060A17]/88 backdrop-blur-xl">
        <div className="px-4 py-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <StudySphereLogo size={42} showMotto />
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {examFocusLocked && (
            <div className="mb-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] font-medium text-amber-700 dark:text-amber-300 flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Exam Focus Lock Active</span>
            </div>
          )}
          {NAV_ITEMS.map(({ id, icon: Icon }) => {
            const active = activeSection === id;
            const lockedOut = examFocusLocked && id !== 'exams';
            const badgeCount =
              id === 'notifications'
                ? unreadNotifCount
                : id === 'community'
                  ? unreadChatCount
                  : 0;
            return (
              <button
                key={id}
                type="button"
                disabled={lockedOut}
                onClick={() => setActiveSection(id)}
                title={lockedOut ? 'Submit or exit your active exam before leaving this section' : undefined}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                  lockedOut
                    ? 'opacity-40 cursor-not-allowed text-slate-400 dark:text-slate-600'
                    : active
                      ? 'ss-btn-primary font-semibold cursor-pointer'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white cursor-pointer'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.nav[id]}</span>
                </span>
                {badgeCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold leading-none tabular-nums shrink-0 shadow-xs">
                    {badgeCount > 99 ? '99+' : badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200/80 dark:border-slate-800/80">
          <div className="ss-glass-subtle rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <UserAvatar
                  name={profile.nickname || profile.displayName}
                  avatarDataUrl={profile.avatarDataUrl}
                  avatarConfig={profile.avatarConfig}
                  hue={profile.themePreferences?.accent}
                  size="xs"
                />
                <span className="font-semibold text-slate-900 dark:text-white truncate">{profile.displayName}</span>
              </div>
              <span className="tabular-nums font-mono font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
                Lv.{profile.level}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full ss-beam transition-all duration-300"
                style={{ width: `${Math.max(8, xpIntoLevel)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              <span className="truncate">Class {profile.classLevel} · {profile.board}</span>
              <span className="shrink-0">{profile.xp} XP · {profile.sphereCoins ?? 0}c</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Sheet Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-full max-h-[86dvh] bg-white dark:bg-[#0B1120] rounded-t-3xl flex flex-col border-t border-slate-200 dark:border-slate-800 z-10 pb-safe shadow-2xl">
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mt-2.5 mb-1 shrink-0" />
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <UserAvatar
                  name={profile.nickname || profile.displayName}
                  avatarDataUrl={profile.avatarDataUrl}
                  avatarConfig={profile.avatarConfig}
                  hue={profile.themePreferences?.accent}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                    {profile.displayName}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Class {profile.classLevel} · {profile.board} · Lv.{profile.level} ({profile.xp} XP · {profile.sphereCoins ?? 0} Coins)
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Mobile Controls */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2 shrink-0">
              <select
                aria-label={t.languageLabel}
                value={profile.preferredLanguage}
                onChange={(e) => {
                  const nextLang = e.target.value as SupportedLanguage;
                  handleChangeUiLanguage(nextLang);
                  void handleUpdateProfile({ preferredLanguage: nextLang });
                }}
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() =>
                  void handleUpdateProfile({
                    themePreferences: {
                      ...profile.themePreferences,
                      mode: profile.themePreferences.mode === 'dark' ? 'light' : 'dark',
                    },
                  })
                }
                className="min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                {profile.themePreferences.mode === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    Light Mode
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-slate-700" />
                    Dark Mode
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !soundMuted;
                  setSoundMutedState(next);
                  setSoundMuted(next);
                }}
                className="min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                {soundMuted ? (
                  <>
                    <VolumeX className="w-4 h-4 text-slate-400" />
                    Sound Muted
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-emerald-500" />
                    Sound On
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowCoverPage(true);
                }}
                className="min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                <Compass className="w-4 h-4 text-indigo-500" />
                Cover Page
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setRulesModalOpen(true);
                }}
                className="min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-200"
              >
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                Student Rules
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setBgModalOpen(true);
                }}
                className="col-span-2 min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-indigo-500/35 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200"
              >
                <Palette className="w-4 h-4 text-indigo-500" />
                Edit App Background
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setHelpBoxTab(isOwner && openHelpReportsCount > 0 ? 'owner_inbox' : 'report');
                  setHelpBoxOpen(true);
                }}
                className="col-span-2 min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-indigo-500/35 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200"
              >
                <LifeBuoy className="w-4 h-4 text-indigo-500" />
                Help Box &amp; Report Mistake
                {isOwner && openHelpReportsCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums">
                    {openHelpReportsCount}
                  </span>
                )}
              </button>

              {(isDemoMode || !firebaseUser) && (
                <div className="col-span-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      void handleGoogleSignIn();
                    }}
                    disabled={authLoading}
                    className="min-h-[44px] flex items-center justify-center gap-2 rounded-xl ss-btn-primary px-3 py-2 text-xs font-semibold disabled:opacity-60"
                  >
                    <LogIn className="w-4 h-4" />
                    {authLoading ? t.auth.signingIn : t.auth.signIn}
                  </button>
                  <button
                    type="button"
                    onClick={handleExitDemoToSignIn}
                    className="min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    Sign-In Screen
                  </button>
                </div>
              )}

              <div className="col-span-2 flex items-center justify-between gap-2 empty:hidden">
                <PWAInstallButton />
              </div>
            </div>

            <nav className="flex-1 p-4 grid grid-cols-2 gap-2 overflow-y-auto">
              {NAV_ITEMS.map(({ id, icon: Icon }) => {
                const badgeCount =
                  id === 'notifications'
                    ? unreadNotifCount
                    : id === 'community'
                      ? unreadChatCount
                      : 0;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setActiveSection(id);
                      setMobileMenuOpen(false);
                    }}
                    className={`min-h-[46px] flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-xs font-medium transition-colors ${
                      activeSection === id
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t.nav[id]}</span>
                    </span>
                    {badgeCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold leading-none tabular-nums shrink-0">
                        {badgeCount > 99 ? '99+' : badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#050814]/82 backdrop-blur-xl px-3.5 sm:px-8 py-2.5 sm:py-3.5 flex items-center justify-between gap-2.5 sm:gap-4 no-print">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              disabled={examFocusLocked}
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!canGoBack || examFocusLocked}
              onClick={handleGoBack}
              aria-label="Go back to previous section"
              title={
                examFocusLocked
                  ? 'Submit or exit active exam before navigating back'
                  : canGoBack
                    ? 'Go back to previous section'
                    : 'At Home Dashboard'
              }
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl sm:rounded-lg border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back</span>
            </button>
            <span className="font-display text-sm sm:text-base font-semibold tracking-tight text-slate-900 dark:text-white truncate">
              {currentNavLabel}
            </span>
            {examFocusLocked && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                <Lock className="w-3 h-3" />
                Focus Lock
              </span>
            )}
            {isDemoMode && (
              <span className="hidden sm:inline text-xs text-amber-600 dark:text-amber-400 whitespace-nowrap">
                · {t.demoModeLabel}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label={t.languageLabel}
              value={profile.preferredLanguage}
              onChange={(e) => {
                const nextLang = e.target.value as SupportedLanguage;
                handleChangeUiLanguage(nextLang);
                void handleUpdateProfile({ preferredLanguage: nextLang });
              }}
              className="hidden md:block rounded-lg border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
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
            <button
              type="button"
              disabled={examFocusLocked}
              onClick={() => setActiveSection('notifications')}
              className={`relative min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl sm:rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                activeSection === 'notifications'
                  ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200'
              }`}
              title={
                unreadNotifCount > 0
                  ? `${unreadNotifCount} unread notification${unreadNotifCount === 1 ? '' : 's'} — open Notification Centre`
                  : 'Open Notification Centre'
              }
              aria-label={`Notifications (${unreadNotifCount} unread)`}
            >
              <Bell className="w-4 h-4" />
              {unreadNotifCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums ring-2 ring-white dark:ring-[#050814]">
                  {unreadNotifCount > 99 ? '99+' : unreadNotifCount}
                </span>
              )}
            </button>
            <button
              type="button"
              disabled={examFocusLocked}
              onClick={async () => {
                if (!notifSettings.notificationsEnabled) {
                  await enableNotifications();
                }
                setActiveSection('planner');
              }}
              className={`min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 hidden sm:inline-flex items-center justify-center gap-1.5 rounded-xl sm:rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                notifSettings.notificationsEnabled
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200'
              }`}
              title={
                notifSettings.notificationsEnabled
                  ? 'Study Sphere alerts active — open planner reminders'
                  : 'Enable Study Sphere in-app alerts & open reminders'
              }
              aria-label="Study Reminders and App Notifications"
            >
              {notifSettings.notificationsEnabled ? (
                <BellRing className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-emerald-500" />
              ) : (
                <Bell className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-amber-500" />
              )}
              <span className="hidden md:inline">
                {notifSettings.notificationsEnabled
                  ? `Reminders (${studyReminders.filter((r) => r.enabled).length})`
                  : 'Enable Alerts'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !soundMuted;
                setSoundMutedState(next);
                setSoundMuted(next);
              }}
              className="hidden sm:inline-flex p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer transition-colors"
              aria-label="Toggle game sound effects"
              title={soundMuted ? 'Unmute game sounds' : 'Mute game sounds'}
            >
              {soundMuted ? (
                <VolumeX className="w-4 h-4 text-slate-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-500" />
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                void handleUpdateProfile({
                  themePreferences: {
                    ...profile.themePreferences,
                    mode: profile.themePreferences.mode === 'dark' ? 'light' : 'dark',
                  },
                })
              }
              className="hidden sm:inline-flex p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer transition-colors"
              aria-label="Toggle dark or light mode"
            >
              {profile.themePreferences.mode === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>
            <button
              type="button"
              disabled={examFocusLocked}
              onClick={() => setBgModalOpen(true)}
              className="hidden sm:inline-flex p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Customize app background"
              title="Customize App Background (colors, scenes, or wallpaper photo)"
            >
              <Palette className="w-4 h-4 text-indigo-500" />
            </button>
            <button
              type="button"
              disabled={examFocusLocked}
              onClick={() => setRulesModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-200 hover:bg-rose-500/20 cursor-pointer whitespace-nowrap transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              title="View Study Sphere Student Rules (-10 XP daily long-answers rule & -15 XP streak rule)"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
              Rules
            </button>
            <button
              type="button"
              disabled={examFocusLocked}
              onClick={() => {
                setHelpBoxTab(isOwner && openHelpReportsCount > 0 ? 'owner_inbox' : 'report');
                setHelpBoxOpen(true);
              }}
              className="relative min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-xl sm:rounded-lg border border-indigo-500/35 bg-indigo-500/10 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 cursor-pointer whitespace-nowrap transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              title="Help Box — ask how features work or report any AI / syllabus mistake to the Owner"
              aria-label="Open Study Sphere Help Box"
            >
              <LifeBuoy className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-indigo-500" />
              <span className="hidden md:inline">Help Box</span>
              {isOwner && openHelpReportsCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums">
                  {openHelpReportsCount}
                </span>
              )}
            </button>
            <button
              type="button"
              disabled={examFocusLocked}
              onClick={() => setShowCoverPage(true)}
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer whitespace-nowrap transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              title="Open Study Sphere Cover Page"
            >
              <Compass className="w-3.5 h-3.5 text-indigo-500" />
              Cover Page
            </button>
            <button
              type="button"
              disabled={examFocusLocked}
              onClick={() => setActiveSection('arena')}
              className="hidden sm:inline-flex px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 whitespace-nowrap shrink-0 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Play Arena
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('exams')}
              className="min-h-[40px] sm:min-h-0 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:rounded-lg ss-btn-primary text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="sm:hidden">Exam</span>
              <span className="hidden sm:inline">{t.dailyExamCta}</span>
            </button>
            {(isDemoMode || !firebaseUser) && (
              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                disabled={authLoading || examFocusLocked}
                className="min-h-[40px] sm:min-h-0 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
                title="Sign in with Google to save progress and sync across devices"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{authLoading ? t.auth.signingIn : t.auth.signIn}</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-8 py-4 sm:py-8">
          {isDemoMode && authError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-700 dark:text-rose-200"
            >
              <span>{authError}</span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleExitDemoToSignIn}
                  className="rounded-lg border border-rose-500/40 px-3 py-1.5 font-semibold hover:bg-rose-500/15 cursor-pointer"
                >
                  Open Sign-In Screen
                </button>
                <button
                  type="button"
                  onClick={() => setAuthError(null)}
                  className="p-1 rounded hover:bg-rose-500/15 cursor-pointer"
                  aria-label="Dismiss sign-in error"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
          {activeReminderAlert && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-indigo-500/45 bg-indigo-600/15 dark:bg-indigo-500/20 px-4 py-3 flex flex-wrap items-center justify-between gap-3 ss-pop"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <BellRing className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {activeReminderAlert.title}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {activeReminderAlert.body}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setActiveReminderAlert(null);
                    setActiveSection('planner');
                  }}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
                >
                  Open Planner
                </button>
                <button
                  type="button"
                  onClick={() => setActiveReminderAlert(null)}
                  className="text-xs font-semibold text-slate-500 hover:underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {streakPenaltyNotice && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-amber-500/45 bg-amber-500/15 px-4 py-3 flex flex-wrap items-center justify-between gap-3 ss-pop"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <BellRing className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Streak Reset · -15 XP Applied
                  </div>
                  <div className="text-xs text-slate-700 dark:text-amber-100/90">
                    {streakPenaltyNotice}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setStreakPenaltyNotice(null);
                    setActiveSection('exams');
                  }}
                  className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
                >
                  Start Quiz Now
                </button>
                <button
                  type="button"
                  onClick={() => setStreakPenaltyNotice(null)}
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {longAnswerPenaltyNotice && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-500/45 bg-rose-500/15 px-4 py-3 flex flex-wrap items-center justify-between gap-3 ss-pop"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Daily Long-Answer Rule · -10 XP Applied
                  </div>
                  <div className="text-xs text-slate-700 dark:text-rose-100/90">
                    {longAnswerPenaltyNotice}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setLongAnswerPenaltyNotice(null);
                    const sub = syllabi[0]?.subject || profile.subjects[0] || 'Mathematics';
                    const chs = syllabi[0]?.units.flatMap((u) => u.chapters.map((c) => c.title)).slice(0, 2) || [];
                    setPreselectedExam({ subject: sub, chapters: chs, longAnswerMode: true });
                    setActiveSection('exams');
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
                >
                  Practice 2 Long Answers
                </button>
                <button
                  type="button"
                  onClick={() => setLongAnswerPenaltyNotice(null)}
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {workspaceError && (
            <div className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-600 dark:text-rose-300 flex items-center justify-between gap-3">
              <span>{workspaceError}</span>
              <button
                type="button"
                onClick={() => setWorkspaceError(null)}
                className="font-semibold hover:underline cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          <Suspense
            fallback={
              <div className="ss-glass-panel rounded-2xl p-6 space-y-4">
                <div className="h-6 w-48 rounded-lg bg-slate-200 dark:bg-slate-800 ss-shimmer" />
                <div className="h-24 w-full rounded-xl bg-slate-200/70 dark:bg-slate-800/60 ss-shimmer" />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="h-20 rounded-xl bg-slate-200/70 dark:bg-slate-800/60 ss-shimmer" />
                  <div className="h-20 rounded-xl bg-slate-200/70 dark:bg-slate-800/60 ss-shimmer" />
                  <div className="h-20 rounded-xl bg-slate-200/70 dark:bg-slate-800/60 ss-shimmer" />
                </div>
              </div>
            }
          >
          <div key={activeSection} className="ss-view-enter">
          {activeSection === 'dashboard' && (
            <DashboardView
              profile={profile}
              isDemoMode={isDemoMode}
              syllabi={syllabi}
              progressMap={progressMap}
              studyPlans={studyPlans}
              exams={exams}
              upcomingExams={upcomingExams}
              notes={notes}
              claims={claims}
              leaderboard={mergedLeaderboard}
              coinsBalance={profile.sphereCoins ?? 0}
              completedStageIds={completedStageIds}
              onNavigate={setActiveSection}
              onOpenPlannerTab={(tab) => {
                setPlannerInitialTab(tab);
                setActiveSection('planner');
              }}
              onOpenRolePortal={(tab) => {
                setCommunityTabJump({ tab, nonce: Date.now() });
                setActiveSection('community');
              }}
              onOpenRewards={(tab) => openRewardsTab(tab)}
              onQuickStartDailyExam={(subject, chapters, quizMode) => {
                setPreselectedExam({ subject, chapters, quizMode });
                setActiveSection('exams');
              }}
              onQuickStartLongAnswers={(subject, chapters) => {
                setPreselectedExam({ subject, chapters, longAnswerMode: true });
                setActiveSection('exams');
              }}
              onTogglePlanTask={(task) => void handleSavePlanTask({ ...task, completed: !task.completed }, false)}
              onUpdateProfile={handleUpdateProfile}
              onSavePlanBatch={handleSavePlanBatch}
              onAskTutorAboutConcept={(subject, prompt) => {
                setPrefillTutor({ subject, prompt });
                setActiveSection('tutor');
              }}
              onClaimQuestXp={async (claimKey, xpAmount, badgeId, coinsAmount) => {
                const res = await awardXp(claimKey, 'challenge', xpAmount, badgeId, undefined, coinsAmount);
                await touchStreak(latestProfileRef.current ?? profile);
                return res;
              }}
            />
          )}

          {activeSection === 'arena' && (
            <GameArenaView
              profile={profile}
              syllabi={syllabi}
              initialArenaMode={arenaLaunchRequest}
              onCaptureMistake={(item) => handleSaveMistake(item, true)}
              onAwardArenaXp={async (claimKey, xpAmount, badgeId, subjectName, coinsAmount) => {
                const activityKind: AchievementClaim['activityType'] = claimKey.startsWith('arena_boss_')
                  ? 'adventure_stage'
                  : 'challenge';
                const res = await awardXp(
                  claimKey,
                  activityKind,
                  xpAmount,
                  badgeId,
                  subjectName,
                  coinsAmount ?? Math.max(10, Math.round(xpAmount * 0.65))
                );
                await touchStreak(latestProfileRef.current ?? profile);
                return res;
              }}
              onOpenExamQuiz20={(subject, chapters) => {
                setPreselectedExam({ subject, chapters, quizMode: true });
                setActiveSection('exams');
              }}
            />
          )}

          {activeSection === 'rewards' && (
            <RewardsHubView
              profile={profile}
              isDemoMode={isDemoMode}
              exams={exams}
              studyPlans={studyPlans}
              progressMap={progressMap}
              claims={claims}
              notes={notes}
              leaderboard={mergedLeaderboard}
              coinsBalance={profile.sphereCoins ?? 0}
              lifetimeCoins={profile.lifetimeCoinsEarned ?? 0}
              unlockedItemIds={profile.unlockedItemIds || []}
              transactions={transactions}
              completedStageIds={completedStageIds}
              starsByStage={starsByStage}
              certificates={certificates}
              initialTab={rewardsInitialTab}
              initialBattleCode={rewardsBattleCode}
              initialInviteUid={rewardsInviteUid}
              onClaimReward={async (rewardParams) => {
                const res = await handleClaimGamingReward(rewardParams);
                await touchStreak(profile);
                return { awarded: res.awarded };
              }}
              onShopPurchaseComplete={async (result) => {
                setTransactions((prev) => [result.transaction, ...prev].slice(0, 80));
                await handleUpdateProfile({
                  sphereCoins: result.newBalance,
                  unlockedItemIds: result.unlockedItemIds,
                });
                if (!isDemoMode) {
                  await saveCoinTransactionToStore(profile.uid, result.transaction).catch(() => undefined);
                }
              }}
              onSaveAvatarConfig={async (config: AvatarConfig) => {
                await handleUpdateProfile({ avatarConfig: config });
              }}
              onEquipProfileTheme={async (themeKey: string) => {
                await handleUpdateProfile({ profileTheme: themeKey });
              }}
              onStageCompleted={async (stage: AdventureStage, stars: number) => {
                const nextStages = Array.from(new Set([...completedStageIds, stage.id]));
                const nextStars = { ...starsByStage, [stage.id]: Math.max(starsByStage[stage.id] || 0, stars) };
                setCompletedStageIds(nextStages);
                setStarsByStage(nextStars);
                await handleClaimGamingReward({
                  claimKey: `adv_stage_${stage.id}`,
                  activityType: 'challenge',
                  xpAmount: stage.xpReward,
                  coinsRequested: stage.coinReward,
                  stageId: stage.id,
                  reason: `Adventure Stage Cleared: ${stage.title}`,
                });
                if (stars === 3) {
                  await handleClaimGamingReward({
                    claimKey: `adv_perfect_${stage.id}`,
                    activityType: 'challenge',
                    xpAmount: 15,
                    coinsRequested: 15,
                    reason: `Perfect 3/3 Stars on ${stage.title}`,
                  });
                }
                if (!isDemoMode) {
                  const worldStagePrefix = stage.id.split('_stage_')[0];
                  const worldCompleted = nextStages.filter((id) => id.startsWith(worldStagePrefix));
                  await saveAdventureProgressToStore(profile.uid, {
                    worldId: stage.worldId,
                    completedStageIds: worldCompleted,
                    starsByStage: nextStars,
                    updatedAtMs: Date.now(),
                  }).catch(() => undefined);
                }
                await touchStreak(profile);
              }}
              onBattleRewardClaimed={async (payload) => {
                const claimKey = `quiz_battle_${payload.battleId}_${profile.uid}`;
                const res = await handleClaimGamingReward({
                  claimKey,
                  activityType: 'challenge',
                  xpAmount: payload.xpDelta,
                  coinsRequested: payload.coinsAwarded,
                  reason: payload.isWinner
                    ? `Won Live Quiz Battle (${payload.subject})`
                    : `Completed Live Quiz Battle (${payload.subject})`,
                  subjectName: payload.subject,
                });
                if (!res.awarded) {
                  setProfile((p) =>
                    p
                      ? {
                          ...p,
                          sphereCoins: payload.newCoinsBalance,
                          xp: Math.max(p.xp, payload.newXp),
                          level: Math.max(p.level, payload.newLevel),
                        }
                      : p
                  );
                }
                await touchStreak(profile);
              }}
              onSquadChanged={async (squadId, squadName) => {
                await handleUpdateProfile({ squadId: squadId || '', squadName: squadName || '' });
              }}
              onCertificateIssued={async (cert) => {
                setCertificates((prev) =>
                  prev.some((c) => c.certificateCode === cert.certificateCode) ? prev : [cert, ...prev]
                );
                if (!isDemoMode) {
                  await saveCertificateToStore(profile.uid, cert).catch(() => undefined);
                }
              }}
              onInviteFriendToBattle={async (recipientUid, battleId, roomCode, subject) => {
                if (isDemoMode) return;
                await dispatchQuizBattleNotification({
                  sender: profile,
                  recipientUid,
                  battleId,
                  roomCode,
                  subject,
                });
              }}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'planner' && (
            <StudyPlannerView
              profile={profile}
              syllabi={syllabi}
              studyPlans={studyPlans}
              progressMap={progressMap}
              exams={exams}
              upcomingExams={upcomingExams}
              notes={notes}
              initialTab={plannerInitialTab}
              onSaveTask={handleSavePlanTask}
              onSaveTaskBatch={handleSavePlanBatch}
              onDeleteTask={handleDeletePlanTask}
              onSaveExamSchedule={handleSaveExamSchedule}
              onDeleteExamSchedule={handleDeleteExamSchedule}
              onStartChapterPractice={(subject, chapters, quizMode) => {
                setPreselectedExam({ subject, chapters, quizMode });
                setActiveSection('exams');
              }}
              onExplainChapterVideo={(subject, chapter, concept) => {
                setPreselectedVideo({ subject, chapter, concept });
                setActiveSection('videos');
              }}
            />
          )}

          {activeSection === 'syllabus' && (
            <SyllabusView
              profile={profile}
              syllabi={syllabi}
              customSyllabi={customSyllabi}
              progressMap={progressMap}
              exams={exams}
              studyPlans={studyPlans}
              notes={notes}
              onUpdateProfileScope={handleUpdateProfile}
              onSaveProgress={handleSaveChapterProgress}
              onAddCustomChapter={(subject, chapter: SyllabusChapter) => {
                const target = syllabi.find((s) => s.subject === subject);
                if (!target) return;
                const updated: SubjectSyllabus = {
                  ...target,
                  units:
                    target.units.length > 0
                      ? target.units.map((u, idx) =>
                          idx === 0 ? { ...u, chapters: [...u.chapters, chapter] } : u
                        )
                      : [
                          {
                            id: `custom_u_${Date.now()}`,
                            title: 'Custom Added Chapters',
                            chapters: [chapter],
                          },
                        ],
                };
                setCustomSyllabi((p) => ({ ...p, [subject]: updated }));
              }}
              onImportSyllabusJson={(imported) =>
                setCustomSyllabi((p) => ({ ...p, [imported.subject]: imported }))
              }
              onApplySyncedSyllabi={(nextCustomMap) => setCustomSyllabi(nextCustomMap)}
              onExplainChapterVideo={(subject, chapter, concept) => {
                setPreselectedVideo({ subject, chapter, concept });
                setActiveSection('videos');
              }}
              onOpenChapterNotebook={(subject, chapterId, chapterTitle) => {
                setPreselectedStudioChapter({ subject, chapterId, chapterTitle });
                setActiveSection('studio');
              }}
            />
          )}

          {activeSection === 'studio' && (
            <ResearchStudioView
              profile={profile}
              isDemoMode={isDemoMode}
              syllabi={syllabi}
              progressMap={progressMap}
              exams={exams}
              upcomingExams={upcomingExams}
              studyPlans={studyPlans}
              notes={notes}
              mistakeVault={mistakeVault}
              preselectedChapter={preselectedStudioChapter}
              onClearPreselectedChapter={() => setPreselectedStudioChapter(null)}
              onSaveToNotes={(note) => handleSaveNote(note, true)}
              onSavePlanBatch={handleSavePlanBatch}
              onCaptureMistake={(item) => handleSaveMistake(item, true)}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'ecosystem' && (
            <InteractiveEcosystemView
              profile={profile}
              syllabi={syllabi}
              progressMap={progressMap}
              exams={exams}
              certificates={certificates}
              mistakeVault={mistakeVault}
              onSaveToNotes={(note) => handleSaveNote(note, true)}
            />
          )}

          {activeSection === 'pyqs' && (
            <PyqDashboardView
              profile={profile}
              syllabi={syllabi}
              onPracticeInExam={(subject, chapters) => {
                setPreselectedExam({ subject, chapters });
                setActiveSection('exams');
              }}
              onExplainConceptVideo={(subject, chapter, concept) => {
                setPreselectedVideo({ subject, chapter, concept });
                setActiveSection('videos');
              }}
            />
          )}

          {activeSection === 'exams' && (
            <DailyExamsView
              profile={profile}
              syllabi={syllabi}
              progressMap={progressMap}
              exams={exams}
              studyPlans={studyPlans}
              notes={notes}
              preselectedExam={preselectedExam}
              onSaveExam={handleSaveExam}
              onEvaluationComplete={handleEvaluationComplete}
              onOpenResults={() => setActiveSection('results')}
              onExamFocusLockChange={setExamFocusLocked}
              onCaptureMistake={(item) => handleSaveMistake(item, true)}
              onAwardVivaXp={async (claimKey, xpAmount, subject) => {
                await awardXp(claimKey, 'revision', xpAmount, 'deep_thinker', subject);
                await touchStreak(profile);
              }}
            />
          )}

          {activeSection === 'results' && (
            <ResultsView
              profile={profile}
              exams={exams}
              onSaveExam={handleSaveExam}
              onShareForTeacherReview={async (ex) => {
                if (profile.schoolId && !isDemoMode) {
                  await shareExamForTeacherReview(profile.schoolId, profile, ex);
                }
              }}
              onAskCompanionAboutMistake={(subject, prompt) => {
                setPrefillTutor({ subject, prompt });
                setActiveSection('tutor');
              }}
            />
          )}

          {activeSection === 'tutor' && (
            <TutorView
              profile={profile}
              sessions={tutorSessions}
              prefillPrompt={prefillTutor}
              onSaveSession={handleSaveTutorSession}
              onSaveToNotes={(note) => handleSaveNote(note, true)}
            />
          )}

          {activeSection === 'videos' && (
            <VideosView
              profile={profile}
              isDemoMode={isDemoMode}
              preselectedTopic={preselectedVideo}
              syllabi={syllabi}
              progressMap={progressMap}
              exams={exams}
              onVideoGenerated={(meta) => {
                void createSelfStudyNotification({
                  uid: profile.uid,
                  category: 'video',
                  title: `New Animated Video Lesson · ${meta.subject}`,
                  bodyPreview: `${meta.title} (${meta.chapter}) is ready to watch or export.`,
                  targetSection: 'videos',
                  prefs: notifPrefs,
                  isDemoMode,
                }).then((n) => {
                  if (n && isDemoMode) setNotifications((prev) => [n, ...prev]);
                });
              }}
            />
          )}

          {activeSection === 'community' && (
            <CommunityView
              profile={profile}
              isDemoMode={isDemoMode}
              members={schoolMembers}
              announcements={announcements}
              posts={communityPosts}
              submissions={schoolSubmissions}
              leaderboard={mergedLeaderboard}
              exams={exams}
              studyPlans={studyPlans}
              notifications={notifications}
              studentSummaries={studentSummaries}
              linkedChildren={linkedChildren}
              linkedChildAnnouncements={linkedChildAnnouncements}
              tabJump={communityTabJump}
              onClearTabJump={() => setCommunityTabJump(null)}
              chatDeepLink={chatDeepLink}
              onClearChatDeepLink={() => setChatDeepLink(null)}
              onConversationViewed={handleConversationViewed}
              onDirectMessageSent={(peer, chatId, previewText) => {
                if (isDemoMode) return;
                void dispatchDirectChatNotification({
                  sender: profile,
                  recipientUid: peer.uid,
                  previewText,
                  chatId,
                });
              }}
              onGroupMessageSent={(scope, roomId, previewText) => {
                if (isDemoMode) return;
                const recipients = mergedLeaderboard
                  .filter((p) => {
                    if (p.uid === profile.uid) return false;
                    if (profile.schoolId && p.schoolId !== profile.schoolId) return false;
                    if (p.classLevel !== profile.classLevel) return false;
                    if (scope === 'section') {
                      return (p.section || 'A').trim().toUpperCase() === (profile.section || 'A').trim().toUpperCase();
                    }
                    return true;
                  })
                  .map((p) => p.uid);
                const roomLabel =
                  scope === 'section'
                    ? `Section ${(profile.section || 'A').toUpperCase()} Group`
                    : `Class ${profile.classLevel} Group`;
                void dispatchGroupChatNotifications({
                  sender: profile,
                  scope,
                  roomId: roomId || (scope === 'section' ? buildSectionRoomId(profile) : buildClassRoomId(profile)),
                  roomLabel,
                  eligibleRecipientUids: recipients,
                  previewText,
                });
              }}
              onAnnouncementPublished={(ann) => {
                if (isDemoMode) return;
                const recipients = mergedLeaderboard
                  .filter((p) => {
                    if (p.uid === profile.uid) return false;
                    if (profile.schoolId && p.schoolId !== profile.schoolId) return false;
                    return p.classLevel === (ann.classLevel || profile.classLevel);
                  })
                  .map((p) => p.uid);
                void dispatchSchoolAnnouncementNotifications({
                  sender: profile,
                  recipientUids: recipients,
                  announcementTitle: ann.title,
                  announcementBody: ann.body,
                  announcementType:
                    ann.type === 'assignment' || ann.type === 'assessment' ? ann.type : 'announcement',
                });
              }}
              onUpdateProfileSchool={(schoolId, schoolName) =>
                handleUpdateProfile({ schoolId, schoolName })
              }
              onUpdateProfile={handleUpdateProfile}
              onApproveMember={handleApproveSchoolMember}
              onReviewSubmission={handleReviewSubmission}
              onLinkChildByCode={handleLinkChildByCode}
              onUnlinkChild={handleUnlinkChild}
              onChallengePeer={(peer) => openRewardsTab('battles', '', peer.uid)}
              onRefreshCommunity={async () => {
                if (isDemoMode) return;
                if (profile.schoolId) {
                  const [comm, summaries] = await Promise.all([
                    fetchSchoolWorkspaceData(profile.schoolId, profile.uid, profile.role),
                    profile.role === 'teacher' || profile.role === 'school_admin'
                      ? fetchSchoolStudentSummaries(profile.schoolId).catch(() => [])
                      : Promise.resolve([]),
                  ]);
                  setSchoolMembers(comm.members);
                  setAnnouncements(comm.announcements);
                  setCommunityPosts(comm.posts);
                  setSchoolSubmissions(comm.submissions);
                  if (profile.role === 'teacher' || profile.role === 'school_admin') {
                    setStudentSummaries(summaries);
                  }
                }
                if (profile.role === 'parent' && profile.linkedChildrenUids?.length) {
                  const res = await fetchLinkedChildrenProgress(profile.linkedChildrenUids).catch(() => null);
                  if (res) {
                    setLinkedChildren(res.children);
                    setLinkedChildAnnouncements(res.announcementsBySchool);
                  }
                }
              }}
            />
          )}

          {activeSection === 'notifications' && (
            <NotificationCentreView
              uid={profile.uid}
              notifications={notifications}
              preferences={notifPrefs}
              isOwner={isOwner}
              openHelpReportsCount={openHelpReportsCount}
              onSendTestAlert={() => void sendTestNotification()}
              onOpenOwnerInbox={() => {
                setHelpBoxTab('owner_inbox');
                setHelpBoxOpen(true);
              }}
              onMarkRead={handleMarkNotifRead}
              onMarkAllRead={handleMarkAllNotifsRead}
              onClearHistory={handleClearNotifHistory}
              onUpdatePreferences={handleUpdateNotifPrefs}
              onOpenNotificationSource={handleOpenNotificationSource}
            />
          )}

          {activeSection === 'leaderboards' && (
            <LeaderboardsView
              profile={profile}
              leaderboard={mergedLeaderboard}
              onOpenSquads={() => openRewardsTab('squads')}
              onPlayLeagueQualifier={(mode) => {
                setArenaLaunchRequest({ mode, nonce: Date.now() });
                setActiveSection('arena');
              }}
            />
          )}

          {activeSection === 'revision' && (
            <RevisionView
              profile={profile}
              syllabi={syllabi}
              progressMap={progressMap}
              studyPlans={studyPlans}
              exams={exams}
              mistakes={mistakeVault}
              onSaveMistake={handleSaveMistake}
              onDeleteMistake={handleDeleteMistake}
              onAwardRetestXp={async (claimKey, xpAmount, subjectName) => {
                await awardXp(claimKey, 'revision', xpAmount, undefined, subjectName);
                await touchStreak(profile);
              }}
              onScheduleRevision={async (subject, chapterTitle) => {
                const nowD = new Date();
                const localDate = `${nowD.getFullYear()}-${String(nowD.getMonth() + 1).padStart(2, '0')}-${String(nowD.getDate()).padStart(2, '0')}`;
                await handleSavePlanTask(
                  {
                    id: `rev_${Date.now()}`,
                    uid: profile.uid,
                    date: localDate,
                    startTime: '18:30',
                    durationMinutes: 40,
                    subject,
                    chapterTitle,
                    taskType: 'revision',
                    completed: false,
                    source: 'manual',
                  },
                  true
                );
              }}
              onClaimRevisionXp={async (key) => {
                await awardXp(key, 'revision', 10, 'deep_thinker');
                await touchStreak(profile);
              }}
              onSaveToNotes={(note) => handleSaveNote(note, true)}
              onStartQuickQuiz={(subject, chapters) => {
                setPreselectedExam({ subject, chapters, quizMode: true });
                setActiveSection('exams');
              }}
            />
          )}

          {activeSection === 'notes' && (
            <NotesView
              profile={profile}
              notes={notes}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeSection === 'achievements' && (
            <AchievementsView
              profile={profile}
              claims={claims}
              exams={exams}
              studyPlans={studyPlans}
              subjectXp={mergedLeaderboard.find((l) => l.uid === profile.uid)?.subjectXp}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              profile={profile}
              isDemoMode={isDemoMode}
              onUpdateProfile={handleUpdateProfile}
              onOpenAvatarStudio={() => openRewardsTab('avatar')}
              onExportBackup={handleExportBackup}
              onDeleteAccount={handleDeleteAccount}
              onSignOut={handleSignOut}
            />
          )}
          </div>
          </Suspense>
        </main>

        <footer className="max-w-7xl w-full mx-auto px-4 sm:px-8 pt-4 pb-24 lg:pb-4 border-t border-slate-200 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2 no-print">
          <span>Study Sphere · {t.freeForever}</span>
          <span>Understand deeply · Healthy classroom competition</span>
        </footer>

        {/* Thumb-Zone Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Mobile Primary Navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/85 dark:border-slate-800/85 bg-white/92 dark:bg-[#070B16]/94 backdrop-blur-xl pb-safe no-print"
        >
          <div className="grid grid-cols-5 h-14 max-w-lg mx-auto">
            {(
              [
                { id: 'dashboard', label: 'Home', icon: Home },
                { id: 'exams', label: 'Exams', icon: ClipboardCheck },
                { id: 'tutor', label: 'AI Tutor', icon: Bot },
                { id: 'community', label: 'Chat', icon: Users },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = activeSection === id && !mobileMenuOpen;
              const lockedOut = examFocusLocked && id !== 'exams';
              const showChatBadge = id === 'community' && unreadChatCount > 0;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={lockedOut}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setActiveSection(id);
                  }}
                  className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] font-medium transition-colors ${
                    lockedOut
                      ? 'opacity-35 cursor-not-allowed text-slate-400'
                      : active
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <span className="relative inline-flex">
                    <Icon className="w-5 h-5" />
                    {showChatBadge && (
                      <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                        {unreadChatCount > 9 ? '9+' : unreadChatCount}
                      </span>
                    )}
                  </span>
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
            <button
              type="button"
              disabled={examFocusLocked}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] font-medium transition-colors ${
                examFocusLocked
                  ? 'opacity-35 cursor-not-allowed text-slate-400'
                  : mobileMenuOpen ||
                      !['dashboard', 'exams', 'tutor', 'community'].includes(activeSection)
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 dark:text-slate-400'
              }`}
              aria-label="More sections and controls"
            >
              <span className="relative inline-flex">
                <Menu className="w-5 h-5" />
                {unreadOtherNotifCount > 0 && (
                  <span className="absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full bg-red-600 ring-2 ring-white dark:ring-[#070B16]" />
                )}
              </span>
              <span>More</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Viggi: Cute One-Eyed Alien AI Virtual Tutor (hidden while Exam Focus Lock is active) */}
      {!examFocusLocked && (
        <ViggiCompanion
          profile={profile}
          activeSection={activeSection}
          syllabi={syllabi}
          studyPlans={studyPlans}
          exams={exams}
          notes={notes}
          progressMap={progressMap}
          leaderboard={mergedLeaderboard}
          onNavigate={setActiveSection}
          onTogglePlanTask={(task) => void handleSavePlanTask({ ...task, completed: !task.completed }, false)}
          onQuickAskTutor={(subject, prompt) => {
            setPrefillTutor({ subject, prompt });
            setActiveSection('tutor');
          }}
          onStartFastQuiz={(subject) => {
            const targetSyl = syllabi.find((s) => s.subject === subject) || syllabi[0];
            const chs = targetSyl?.units?.[0]?.chapters?.slice(0, 2).map((c) => c.title) || ['General Revision'];
            setPreselectedExam({ subject, chapters: chs, quizMode: true });
            setActiveSection('exams');
          }}
        />
      )}
      <RulesBoardModal
        open={rulesModalOpen}
        onClose={() => setRulesModalOpen(false)}
        todayLongCount={getDailyLongAnswerCount(profile.uid, exams)}
        onStartLongAnswers={() => {
          const sub = syllabi[0]?.subject || profile.subjects[0] || 'Mathematics';
          const chs = syllabi[0]?.units.flatMap((u) => u.chapters.map((c) => c.title)).slice(0, 2) || [];
          setPreselectedExam({ subject: sub, chapters: chs, longAnswerMode: true });
          setActiveSection('exams');
        }}
      />
      <HelpBoxModal
        open={helpBoxOpen}
        initialTab={helpBoxTab}
        currentSection={activeSection}
        profile={profile}
        isDemoMode={isDemoMode}
        isOwner={isOwner}
        myReports={myHelpReports}
        ownerReports={ownerHelpReports}
        onReportSubmitted={(rep) => {
          if (isDemoMode) {
            const list = loadDemoHelpReports();
            setMyHelpReports(list.filter((r) => r.reporterUid === profile.uid));
            setOwnerHelpReports(list);
          } else {
            setMyHelpReports((prev) => [rep, ...prev.filter((r) => r.id !== rep.id)]);
          }
        }}
        onReportUpdated={() => {
          if (isDemoMode) {
            const list = loadDemoHelpReports();
            setMyHelpReports(list.filter((r) => r.reporterUid === profile.uid));
            setOwnerHelpReports(list);
          }
        }}
        onClose={() => setHelpBoxOpen(false)}
      />
      <LevelUpOverlay event={levelUpEvent} onClose={() => setLevelUpEvent(null)} />
      <StudySphereNotificationDock
        toasts={appToasts}
        onDismiss={(id) => setAppToasts((prev) => prev.filter((t) => t.id !== id))}
        onOpenToast={(toast) => {
          setAppToasts((prev) => prev.filter((t) => t.id !== toast.id));
          if (toast.notif) {
            handleOpenNotificationSource(toast.notif);
          } else if (toast.targetSection) {
            setActiveSection(toast.targetSection);
          }
        }}
      />
      <BackgroundStudioModal
        open={bgModalOpen}
        onClose={() => setBgModalOpen(false)}
        uid={profile.uid}
        prefs={profile.themePreferences}
        onUpdateTheme={(patch) =>
          handleUpdateProfile({
            themePreferences: { ...profile.themePreferences, ...patch },
          })
        }
      />
    </div>
  );
}

export default function App() {
  const [syncUid, setSyncUid] = useState<string | undefined>(undefined);
  const [syncRefreshTick, setSyncRefreshTick] = useState(0);

  return (
    <ErrorBoundary>
      <StudySphereShell
        onSyncUidChange={setSyncUid}
        syncRefreshTick={syncRefreshTick}
      />
      <OfflineIndicator
        uid={syncUid}
        onSyncCompleted={() => setSyncRefreshTick((t) => t + 1)}
      />
    </ErrorBoundary>
  );
}
