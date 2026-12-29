export type UserRole = 'student' | 'teacher' | 'parent' | 'school_admin' | 'platform_admin';
export type EducationBoard =
  | 'CBSE'
  | 'ICSE'
  | 'ISC'
  | 'AP SSC'
  | 'AP Inter (BIEAP)'
  | 'TS SSC'
  | 'TS Inter (TSBIE)'
  | 'Maharashtra (MSBSHSE)'
  | 'Tamil Nadu (TNBSE)'
  | 'Karnataka (KSEAB)'
  | 'Kerala (KBPE / DHSE)'
  | 'Uttar Pradesh (UPMSP)'
  | 'Rajasthan (RBSE)'
  | 'West Bengal (WBBSE / WBCHSE)'
  | 'Gujarat (GSEB)'
  | 'Bihar (BSEB)'
  | 'Madhya Pradesh (MPBSE)'
  | 'Punjab (PSEB)'
  | 'Haryana (HBSE)'
  | 'Odisha (BSE / CHSE)'
  | 'Assam (SEBA / AHSEC)'
  | 'Jharkhand (JAC)'
  | 'Chhattisgarh (CGBSE)'
  | 'Uttarakhand (UBSE)'
  | 'Jammu & Kashmir (JKBOSE)'
  | 'Himachal Pradesh (HPBOSE)'
  | 'Goa (GBSHSE)'
  | 'Tripura (TBSE)'
  | 'Manipur (BOSEM / COHSEM)'
  | 'Meghalaya (MBOSE)'
  | 'Nagaland (NBSE)'
  | 'Mizoram (MBSE)'
  | 'Arunachal Pradesh (SCERT)'
  | 'Sikkim (SBSE)'
  | 'NIOS'
  | 'IB'
  | 'Cambridge'
  | 'State Board'
  | 'Other';
export type ClassLevel = '6' | '7' | '8' | '9' | '10' | '11' | '12';
export type SupportedLanguage =
  | 'English'
  | 'Hindi'
  | 'Telugu'
  | 'Tamil'
  | 'Kannada'
  | 'Marathi'
  | 'Bengali'
  | 'Gujarati'
  | 'Malayalam'
  | 'Punjabi'
  | 'Odia';
export type CompetitiveMode = 'None' | 'JEE' | 'NEET' | 'Foundation' | 'CUET' | 'Olympiad';

export type NavSectionId =
  | 'dashboard'
  | 'comics'
  | 'ecosystem'
  | 'labverse'
  | 'education'
  | 'innovation'
  | 'discovery'
  | 'intelligence'
  | 'rewards'
  | 'arena'
  | 'planner'
  | 'syllabus'
  | 'pyqs'
  | 'exams'
  | 'exam_prep'
  | 'results'
  | 'tutor'
  | 'videos'
  | 'community'
  | 'leaderboards'
  | 'revision'
  | 'notes'
  | 'notifications'
  | 'achievements'
  | 'settings';

export type ThemePreset =
  | 'cosmic'
  | 'aurora'
  | 'solar'
  | 'nebula'
  | 'stadium'
  | 'forest'
  | 'ocean'
  | 'sunset'
  | 'minimal';
export type AccentColor = 'indigo' | 'sky' | 'emerald' | 'amber' | 'violet' | 'rose';
export type FontSizePref = 'sm' | 'base' | 'lg' | 'xl';
export type CustomBackgroundMode = 'scene' | 'gradient' | 'image';
export type CustomBackgroundPattern = 'none' | 'grid' | 'dots' | 'stars';

export interface ThemePreferences {
  mode: 'dark' | 'light';
  preset: ThemePreset;
  accent: AccentColor;
  fontSize: FontSizePref;
  showStreakWidget: boolean;
  showRankWidget: boolean;
  showGardenWidget: boolean;
  customBgMode?: CustomBackgroundMode;
  customBgColor1?: string;
  customBgColor2?: string;
  customBgAngle?: number;
  customBgPattern?: CustomBackgroundPattern;
  customBgOpacity?: number;
  customBgBlur?: number;
  customBgParticles?: boolean;
  customBgImageUrl?: string;
  dyslexiaFont?: boolean;
  reducedMotion?: boolean;
}

export type TutorTeachingStyle = 'adaptive' | 'socratic' | 'beginner' | 'board_coach';
export type TutorAgentRole =
  | 'auto'
  | 'study'
  | 'doubt'
  | 'homework'
  | 'exam_coach'
  | 'revision'
  | 'career'
  | 'coding'
  | 'storyteller';

export interface AvatarConfig {
  hairstyle: 'classic' | 'spiky' | 'bob' | 'ponytail' | 'curls' | 'cyber_crest' | 'braids' | 'scholar_crown';
  hairColor: string;
  skinTone: string;
  outfit: 'blazer' | 'hoodie' | 'lab_coat' | 'astronaut' | 'cricket_jersey' | 'royal_cape' | 'cyber_jacket';
  outfitColor: string;
  accessory: 'none' | 'glasses' | 'headphones' | 'visor' | 'star_pin' | 'diploma_scroll' | 'halo_ring';
  background: 'indigo_grid' | 'aurora_sky' | 'nebula_glow' | 'golden_stadium' | 'cyber_matrix' | 'sunset_campus';
  frame: 'standard' | 'silver_spark' | 'emerald_orbit' | 'gold_champion' | 'cosmic_prism';
}

export interface UserProfile {
  uid: string;
  email?: string;
  displayName: string;
  nickname?: string;
  role: UserRole;
  country: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  academicYear: string;
  schoolId?: string;
  schoolName?: string;
  section?: string;
  preferredLanguage: SupportedLanguage;
  subjects: string[];
  competitiveMode: CompetitiveMode;
  avatarDataUrl?: string;
  avatarConfig?: AvatarConfig;
  themePreferences: ThemePreferences;
  parentConsent: boolean;
  teachingClasses?: ClassLevel[];
  teachingSections?: string[];
  teachingSubjects?: string[];
  parentLinkCode?: string;
  linkedChildrenUids?: string[];
  xp: number;
  weeklyXp: number;
  monthlyXp: number;
  level: number;
  sphereCoins?: number;
  lifetimeCoinsEarned?: number;
  unlockedItemIds?: string[];
  profileTheme?: string;
  leaderboardVisible?: boolean;
  improvementScore?: number;
  squadId?: string;
  squadName?: string;
  streakDays: number;
  lastStudyDate?: string;
  lastStreakPenaltyDate?: string;
  targetExamDate?: string;
  targetExamName?: string;
  targetPercentage?: number;
  syllabusConfirmed?: boolean;
  customSyllabusTopicsNote?: string;
  favoriteFilmIndustry?: string;
  favoriteMovieCharacter?: string;
  xpResetEpoch?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PublicProfile {
  uid: string;
  displayName: string;
  nickname?: string;
  avatarHue?: string;
  avatarDataUrl?: string;
  avatarConfig?: AvatarConfig;
  board: string;
  classLevel: string;
  academicYear: string;
  schoolId?: string;
  section?: string;
  xp: number;
  weeklyXp: number;
  monthlyXp: number;
  level: number;
  streakDays?: number;
  subjectXp?: Record<string, number>;
  badgesCount?: number;
  improvementScore?: number;
  squadId?: string;
  squadName?: string;
  leaderboardVisible?: boolean;
  isOnline?: boolean;
  lastActiveMs?: number;
  xpResetEpoch?: string;
  updatedAt?: unknown;
}

export interface SyllabusTopic {
  id: string;
  title: string;
  concepts: string[];
}

export interface SyllabusChapter {
  id: string;
  title: string;
  textbookRef?: string;
  estimatedHours?: number;
  topics: SyllabusTopic[];
  isCustom?: boolean;
}

export interface SyllabusUnit {
  id: string;
  title: string;
  chapters: SyllabusChapter[];
}

export interface SubjectMarksDistributionItem {
  section: string;
  marks: number;
  weightageNote?: string;
}

export interface SubjectSyllabus {
  subject: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  academicYear: string;
  sourceAttribution: string;
  textbookName: string;
  competitiveTag?: CompetitiveMode;
  officialAuthority?: string;
  officialSourceUrl?: string;
  secondarySourceUrl?: string;
  subjectCode?: string;
  mediumOptions?: string[];
  lastVerifiedDate?: string;
  verificationStatus?: 'verified' | 'partial' | 'unverified';
  unverifiedMessage?: string;
  addedChapters?: string[];
  deletedChapters?: string[];
  practicalsAndProjects?: string[];
  marksDistribution?: SubjectMarksDistributionItem[];
  assessmentPattern?: string;
  units: SyllabusUnit[];
}

export interface ChapterProgress {
  uid: string;
  subject: string;
  chapterId: string;
  chapterTitle: string;
  completed: boolean;
  understandingScore: number;
  isWeak: boolean;
  completedTopics: string[];
  updatedAt?: unknown;
}

export type StudyTaskType = 'learn' | 'practice' | 'revision' | 'exam_prep' | 'daily_exam';

export interface StudyPlanItem {
  id: string;
  uid: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  subject: string;
  chapterTitle: string;
  taskType: StudyTaskType;
  completed: boolean;
  source: 'ai' | 'manual';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type QuestionType =
  | 'mcq'
  | 'fill_blank'
  | 'true_false'
  | 'short'
  | 'long'
  | 'numerical'
  | 'application'
  | 'critical_thinking';

export interface ExamQuestion {
  id: string;
  number: number;
  type: QuestionType | string;
  prompt: string;
  marks: number;
  options?: string[];
  correctAnswer: string;
  markingScheme: string;
  conceptTag: string;
}

export interface QuestionEvaluation {
  questionNumber: number;
  status: 'correct' | 'partial' | 'incorrect' | 'unclear' | string;
  marksAwarded: number;
  maxMarks: number;
  detectedAnswerSummary: string;
  feedback: string;
  conceptualMistake?: string;
  handwritingUnclear: boolean;
}

export interface ExamEvaluationReport {
  totalMarks: number;
  marksObtained: number;
  percentage: number;
  overallFeedback: string;
  handwritingFlagged: boolean;
  handwritingNote?: string;
  improvementSuggestions: string[];
  chapterPerformance: Array<{
    chapterOrConcept: string;
    marksObtained: number;
    totalMarks: number;
    masteryStatus: string;
  }>;
  questionResults: QuestionEvaluation[];
  isProvisional: boolean;
  evaluatedAt: string;
  teacherReviewed?: boolean;
  teacherMarks?: number;
  teacherFeedback?: string;
}

export interface RecheckSnapshot {
  requestedAt: string;
  reason: string;
  originalMarks: number;
  revisedMarks: number;
  originalReport: ExamEvaluationReport;
  revisedReport: ExamEvaluationReport;
}

export interface ExamRecord {
  id: string;
  uid: string;
  subject: string;
  chapters: string[];
  mode: 'online' | 'written';
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Board Standard' | 'Competitive';
  totalMarks: number;
  durationMinutes: number;
  paperTitle?: string;
  instructions?: string;
  questions: ExamQuestion[];
  studentAnswers?: Record<string, string>;
  evaluation?: ExamEvaluationReport;
  recheckHistory?: RecheckSnapshot[];
  provisionalMarks?: number;
  percentage?: number;
  status: 'assigned' | 'in_progress' | 'submitted' | 'evaluated' | 'recheck_requested' | 'teacher_reviewed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudyNote {
  id: string;
  uid: string;
  title: string;
  subject: string;
  chapter?: string;
  type: 'note' | 'summary' | 'flashcard' | 'formula' | 'paper';
  content: string;
  flashcards?: Array<{ front: string; back: string }>;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TutorMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  attachments?: Array<{ name: string; mimeType: string }>;
}

export interface TutorSession {
  id: string;
  uid: string;
  title: string;
  subject?: string;
  messages: TutorMessage[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface School {
  id: string;
  name: string;
  city: string;
  district?: string;
  state?: string;
  country: string;
  board: string;
  schoolType?: string;
  udiseCode?: string;
  sourceUrl?: string;
  verificationCode: string;
  createdBy: string;
  verified: boolean;
}

export interface SchoolMember {
  uid: string;
  schoolId: string;
  displayName: string;
  role: 'student' | 'teacher' | 'parent' | 'school_admin';
  classLevel: string;
  section: string;
  academicYear: string;
  status: 'pending' | 'approved' | 'rejected';
  providedCode?: string;
  reviewedBy?: string;
  requestedAt?: unknown;
}

export interface SchoolAnnouncement {
  id: string;
  schoolId: string;
  title: string;
  body: string;
  type: 'announcement' | 'assignment' | 'assessment';
  subject?: string;
  classLevel: string;
  section: string;
  dueDate?: string;
  authorId: string;
  authorName: string;
  createdAt?: unknown;
}

export interface CommunityPost {
  id: string;
  schoolId: string;
  classLevel: string;
  section: string;
  subject: string;
  title: string;
  body: string;
  authorId: string;
  authorName: string;
  helpfulCount: number;
  createdAt?: unknown;
}

export interface SchoolSubmission {
  id: string;
  schoolId: string;
  studentUid: string;
  studentName: string;
  classLevel: string;
  section: string;
  examId: string;
  subject: string;
  chapters?: string[];
  provisionalMarks: number;
  totalMarks: number;
  teacherMarks?: number;
  teacherFeedback?: string;
  status: 'pending_review' | 'reviewed';
  createdAt?: unknown;
}

export interface AchievementClaim {
  id: string;
  uid: string;
  claimKey: string;
  activityType:
    | 'daily_exam'
    | 'score_80'
    | 'score_90'
    | 'improvement'
    | 'revision'
    | 'chapter_complete'
    | 'challenge'
    | 'daily_mission'
    | 'adventure_stage'
    | 'quiz_battle'
    | 'squad_challenge'
    | 'level_bonus';
  xpAwarded: number;
  coinsAwarded?: number;
  badgeId?: string;
  receiptSignature?: string;
  createdAt?: unknown;
}

export type VideoSubjectDomain =
  | 'history'
  | 'mathematics'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'geography'
  | 'language'
  | 'general';

export type VideoDurationPreset = '1min' | '2min' | '3min' | '5min';

export interface VideoLesson {
  title: string;
  durationLabel: string;
  durationPreset?: VideoDurationPreset;
  simpleSummary: string;
  realLifeExample: string;
  subjectDomain?: VideoSubjectDomain;
  visualEnvironment?: string;
  keyFigure?: string;
  isAiReconstruction?: boolean;
  visualElements?: string[];
  movieThemeUsed?: string;
  scenes: Array<{
    sceneNumber: number;
    heading: string;
    durationSeconds: number;
    visualType: string;
    keyEquationOrRule?: string;
    diagramLabels: string[];
    teachingSteps?: string[];
    analogyNote?: string;
    actors?: string[];
    characterAction?: string;
    cameraShot?: 'wide' | 'medium' | 'closeup' | 'orbit';
    settingBackdrop?: string;
    narrationScript: string;
    onScreenBullet: string;
  }>;
  followUpQuestions: Array<{
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }>;
}

export interface WatchedVideoRecord {
  id: string;
  uid: string;
  videoKey: string;
  board: string;
  classLevel: string;
  subject: string;
  chapter: string;
  concept: string;
  title: string;
  durationLabel: string;
  watchedAtMs: number;
  updatedAt?: unknown;
}

export interface VideoReviewRecord {
  id: string;
  videoKey: string;
  videoTitle: string;
  subject: string;
  board: string;
  classLevel: string;
  uid: string;
  studentName: string;
  rating: number;
  reviewText: string;
  easyToUnderstand: boolean;
  helpfulVote: 'helpful' | 'not_helpful' | 'none';
  reportedIncorrect: boolean;
  incorrectDetails?: string;
  improvementSuggestion?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SectionRoom {
  roomId: string;
  schoolId?: string;
  schoolName?: string;
  board: string;
  classLevel: string;
  section: string;
  academicYear: string;
  createdBy: string;
  lastMessageText?: string;
  lastSenderId?: string;
  lastSenderName?: string;
  lastMessageAtMs?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ChatMessageType = 'text' | 'image' | 'voice' | 'pdf' | 'document' | 'link';
export type ChatDeliveryStatus = 'sending' | 'sent' | 'delivered' | 'failed';
export type SavedChatCategory = 'links' | 'photos' | 'documents' | 'voice';

export interface ChatAttachmentMeta {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  storageUrl?: string;
  storagePath?: string;
  inlineDataUrl?: string;
  durationSec?: number;
}

export interface ChatLinkPreview {
  url: string;
  hostname: string;
  title: string;
}

export interface SectionMessage {
  id: string;
  roomId: string;
  classLevel: string;
  section: string;
  authorId: string;
  authorName: string;
  authorAvatarUrl?: string;
  conceptTag?: string;
  sessionDate?: string;
  messageType?: ChatMessageType;
  attachment?: ChatAttachmentMeta;
  linkPreview?: ChatLinkPreview;
  deliveryStatus?: ChatDeliveryStatus;
  text: string;
  createdAt?: unknown;
}

export interface DirectChatThread {
  chatId: string;
  participantA: string;
  participantB: string;
  participants: string[];
  schoolId?: string;
  classLevel?: string;
  lastMessageText?: string;
  lastSenderId?: string;
  lastSenderName?: string;
  lastMessageAtMs?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DirectMessage {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl?: string;
  recipientId: string;
  conceptTag?: string;
  sessionDate?: string;
  messageType?: ChatMessageType;
  attachment?: ChatAttachmentMeta;
  linkPreview?: ChatLinkPreview;
  deliveryStatus?: ChatDeliveryStatus;
  text: string;
  createdAt?: unknown;
}

export interface SavedChatItem {
  id: string;
  uid: string;
  category: SavedChatCategory;
  sourceScope: 'class' | 'section' | 'direct';
  sourceRoomOrChatId: string;
  sourceMessageId: string;
  peerUid?: string;
  peerName?: string;
  sessionDate: string;
  senderId: string;
  senderName: string;
  text: string;
  linkUrl?: string;
  attachment?: ChatAttachmentMeta;
  conceptTag?: string;
  savedAtMs: number;
  createdAt?: unknown;
}

export interface BlockedPeerRecord {
  uid: string;
  peerUid: string;
  peerName: string;
  blockedAtMs: number;
  createdAt?: unknown;
}

export interface ChatReportRecord {
  id: string;
  reporterUid: string;
  reporterName: string;
  reportedUid: string;
  reportedName: string;
  sourceScope: 'class' | 'section' | 'direct';
  roomOrChatId: string;
  messageId: string;
  reason: 'spam' | 'harassment' | 'inappropriate_media' | 'academic_dishonesty' | 'other';
  details?: string;
  messageExcerpt: string;
  status: 'open' | 'reviewed';
  createdAt?: unknown;
}

export type PyqImportanceCategory =
  | 'Very frequently asked'
  | 'Frequently asked'
  | 'Occasionally asked'
  | 'Important concepts with limited appearances';

export type PyqQuestionType =
  | 'MCQ'
  | 'Short Answer'
  | 'Long Answer'
  | 'Definition'
  | 'Diagram'
  | 'Numerical';

export interface PyqPaperRecord {
  id: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: string;
  year: string;
  paperCategory: 'Previous Year Paper' | 'Official Sample / Model Paper';
  paperTitle: string;
  sourceUrl: string;
  verifiedMarks?: number;
  verifiedNote?: string;
}

export interface PyqQuestionRecord {
  id: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: string;
  chapterName: string;
  questionSummary: string;
  verifiedMarks: number | null;
  yearsAsked: string[];
  verifiedAppearances: number;
  questionType: PyqQuestionType;
  importanceCategory: PyqImportanceCategory;
  sourcePaperUrl: string;
  isDeletedTopicHistoricalOnly?: boolean;
  keyConcept: string;
}

export interface AiPracticeQuestion {
  id: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: string;
  chapterName: string;
  questionType: PyqQuestionType;
  prompt: string;
  suggestedAnswerOutline: string;
  isAiGeneratedPractice: true;
  generatedAt: string;
}

export type NotificationCategory =
  | 'direct_chat'
  | 'section_chat'
  | 'class_chat'
  | 'announcement'
  | 'material'
  | 'video'
  | 'exam'
  | 'evaluation'
  | 'planner'
  | 'badge'
  | 'level_up'
  | 'daily_mission'
  | 'coin_reward'
  | 'friend_battle'
  | 'squad_challenge'
  | 'tournament'
  | 'mistake_report'
  | 'system';

export type NotificationSourceScope = 'direct' | 'section' | 'class' | 'school' | 'study' | 'rewards' | 'system';

export interface AppNotification {
  id: string;
  uid: string;
  senderUid?: string;
  senderName?: string;
  category: NotificationCategory;
  title: string;
  bodyPreview: string;
  sourceScope: NotificationSourceScope;
  sourceId?: string;
  peerUid?: string;
  roomId?: string;
  targetSection?: NavSectionId;
  isRead: boolean;
  createdAtMs: number;
  readAtMs?: number;
  createdAt?: unknown;
}

export interface NotificationPreferences {
  uid: string;
  directChat: boolean;
  sectionChat: boolean;
  classChat: boolean;
  announcements: boolean;
  materials: boolean;
  videos: boolean;
  exams: boolean;
  evaluations: boolean;
  planner: boolean;
  gamingRewards?: boolean;
  showMessagePreview: boolean;
  soundEnabled: boolean;
  pushEnabled: boolean;
  updatedAt?: unknown;
}

export interface ChatReadState {
  uid: string;
  threadKey: string;
  lastReadAtMs: number;
  updatedAt?: unknown;
}

export interface ChatDeepLinkTarget {
  scope: 'class' | 'section' | 'direct';
  peerUid?: string;
  roomId?: string;
  nonce: number;
}

export type ShopItemCategory = 'hairstyle' | 'outfit' | 'accessory' | 'background' | 'frame' | 'theme';

export interface ShopCatalogItem {
  id: string;
  name: string;
  category: ShopItemCategory;
  price: number;
  unlockKey: string;
  minLevel?: number;
  description: string;
  previewColor: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
}

export interface CoinTransaction {
  id: string;
  uid: string;
  delta: number;
  balanceAfter: number;
  reason: string;
  kind: 'earn' | 'spend';
  claimKey: string;
  createdAtMs: number;
}

export interface DailyMissionDefinition {
  id: string;
  title: string;
  description: string;
  target: number;
  xpReward: number;
  coinReward: number;
  actionSection: NavSectionId;
  metricKey: 'quiz_or_exam' | 'study_minutes' | 'lesson_or_chapter' | 'revision_task' | 'math_questions';
}

export interface DailyMissionStatus extends DailyMissionDefinition {
  progress: number;
  completed: boolean;
  claimed: boolean;
}

export interface AdventureQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface AdventureStage {
  id: string;
  worldId: string;
  stageNumber: number;
  title: string;
  conceptFocus: string;
  lessonSummary: string;
  keyTakeaways: string[];
  xpReward: number;
  coinReward: number;
  bossName?: string;
  bossSubtitle?: string;
  questions: AdventureQuestion[];
}

export interface AdventureWorld {
  id: string;
  title: string;
  subject: string;
  tagline: string;
  accentGradient: string;
  stages: AdventureStage[];
}

export interface AdventureProgressRecord {
  worldId: string;
  completedStageIds: string[];
  starsByStage: Record<string, number>;
  updatedAtMs: number;
}

export interface QuizBattleQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctAnswer?: string;
  explanation?: string;
  conceptTag: string;
}

export interface QuizBattlePlayer {
  uid: string;
  displayName: string;
  avatarDataUrl?: string;
  avatarConfig?: AvatarConfig;
  score: number;
  correctCount: number;
  streak: number;
  answeredCurrent: boolean;
  lastAnswerCorrect?: boolean;
  ready: boolean;
  joinedAtMs: number;
}

export interface QuizBattleRoom {
  battleId: string;
  roomCode: string;
  subject: string;
  classLevel: string;
  hostUid: string;
  hostName: string;
  invitedUid?: string;
  status: 'waiting' | 'active' | 'revealing' | 'finished';
  currentQuestionIndex: number;
  totalQuestions: number;
  questionDurationSec: number;
  questionEndsAtMs: number | null;
  serverNowMs: number;
  currentQuestion: QuizBattleQuestion | null;
  lastReveal: {
    correctAnswer: string;
    explanation: string;
    playerAnswers: Record<string, { choice: string; isCorrect: boolean; pointsEarned: number }>;
  } | null;
  players: QuizBattlePlayer[];
  winnerUid?: string | null;
  rewardClaimedBy?: string[];
}

export interface StudySquad {
  squadId: string;
  name: string;
  motto: string;
  badgeIcon: string;
  schoolId?: string;
  board: string;
  classLevel: string;
  section?: string;
  leaderUid: string;
  leaderName: string;
  weeklyScore: number;
  totalScore: number;
  challengesCompleted: number;
  teamBadges: string[];
  members: Array<{
    uid: string;
    displayName: string;
    avatarDataUrl?: string;
    avatarConfig?: AvatarConfig;
    xpContributed: number;
    missionsDone: number;
    joinedAtMs: number;
  }>;
  weeklyGoalTitle: string;
  weeklyGoalTarget: number;
  weeklyGoalProgress: number;
  createdAtMs: number;
}

export interface CertificateRecord {
  id: string;
  certificateCode: string;
  uid: string;
  studentName: string;
  board: string;
  classLevel: string;
  achievementTitle: string;
  category: 'badge' | 'level' | 'adventure' | 'tournament' | 'exam';
  scoreDetail?: string;
  issuedAtMs: number;
  verificationHash: string;
}

export interface LevelUpEvent {
  previousLevel: number;
  newLevel: number;
  totalXp: number;
  coinsBonus: number;
  unlockedTitles: string[];
}

export interface StudentSubjectMasterySummary {
  subject: string;
  completedChapters: number;
  totalChapters: number;
  masteryPct: number;
  examsCount: number;
  avgExamPct: number;
  status: 'strong' | 'on_track' | 'needs_attention';
}

export interface StudentRecentExamSummary {
  examId: string;
  subject: string;
  paperTitle?: string;
  percentage: number;
  provisionalMarks: number;
  totalMarks: number;
  date: string;
}

export interface StudentProgressSummary {
  uid: string;
  displayName: string;
  nickname?: string;
  avatarDataUrl?: string;
  avatarConfig?: AvatarConfig;
  schoolId: string;
  schoolName?: string;
  board: string;
  classLevel: string;
  section: string;
  academicYear: string;
  xp: number;
  level: number;
  streakDays: number;
  syllabusCompletedCount: number;
  syllabusTotalCount: number;
  syllabusPct: number;
  completedGoalsCount: number;
  totalGoalsCount: number;
  examsEvaluatedCount: number;
  avgExamPercentage: number;
  recentExams: StudentRecentExamSummary[];
  subjectMastery: StudentSubjectMasterySummary[];
  weakSubjects: string[];
  weakConcepts: string[];
  badgesCount: number;
  parentConsent: boolean;
  teacherShareEnabled: boolean;
  updatedAt?: unknown;
}

export interface ParentLinkCodeRecord {
  code: string;
  studentUid: string;
  studentName: string;
  board: string;
  classLevel: string;
  section: string;
  schoolId?: string;
  enabled: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ParentChildLink {
  studentUid: string;
  parentUid: string;
  linkCode: string;
  studentName: string;
  createdAt?: unknown;
}

export type HelpReportCategory =
  | 'ai_mistake'
  | 'syllabus_error'
  | 'video_topic_error'
  | 'ui_bug'
  | 'account_help'
  | 'other';

export type HelpReportSeverity = 'low' | 'medium' | 'high';

export type HelpReportStatus = 'open' | 'reviewing' | 'resolved' | 'dismissed';

export interface HelpMistakeReport {
  id: string;
  reporterUid: string;
  reporterName: string;
  reporterRole: UserRole;
  reporterBoard?: string;
  reporterClass?: string;
  category: HelpReportCategory;
  severity: HelpReportSeverity;
  section: string;
  subject?: string;
  title: string;
  description: string;
  contextNote?: string;
  status: HelpReportStatus;
  ownerNotes?: string;
  resolvedByUid?: string;
  createdAtMs: number;
  updatedAtMs: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OwnerDirectoryRecord {
  ownerUid: string;
  ownerName: string;
  updatedAt?: unknown;
}

export interface UpcomingExamSchedule {
  id: string;
  uid: string;
  examName: string;
  subject: string;
  examDate: string; // YYYY-MM-DD
  examTime?: string; // HH:MM
  syllabusChapters: string[];
  customTopicsNote?: string;
  reminderDaysBefore?: number[];
  reminderEnabled: boolean;
  createdAtMs: number;
  updatedAtMs: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type MistakeErrorCategory =
  | 'conceptual'
  | 'calculation'
  | 'incomplete'
  | 'memory'
  | 'diagram_units'
  | 'misread';

export interface MistakeVaultItem {
  id: string;
  uid: string;
  subject: string;
  chapter: string;
  source: 'exam' | 'arena' | 'viva' | 'studio_quiz';
  errorCategory?: MistakeErrorCategory;
  questionPrompt: string;
  studentAnswer: string;
  correctAnswer: string;
  options?: string[];
  explanation: string;
  mistakeCount: number;
  clearedCount: number;
  status: 'active' | 'cleared';
  createdAtMs: number;
  updatedAtMs: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

// =========================================================================
// STUDY SPHERE – AI NOTEBOOK & RESEARCH STUDIO TYPES
// =========================================================================

export type StudioExplanationDepth = 'beginner' | 'intermediate' | 'advanced';
export type StudioResponseLength = 'short' | 'detailed';

export type NotebookSourceKind = 'textbook' | 'pdf' | 'docx' | 'pptx' | 'text' | 'note' | 'url';

export interface NotebookSourceDocument {
  id: string;
  kind: NotebookSourceKind;
  origin: 'official_syllabus' | 'supplementary_upload' | 'personal_note';
  title: string;
  textContent: string;
  url?: string;
  textbookRef?: string;
  pageCount?: number;
  enabled: boolean;
  addedAtMs: number;
}

export interface StudioSourceCitation {
  sourceId: string;
  sourceLabel: string;
  origin: 'official_syllabus' | 'supplementary_upload' | 'personal_note';
  section: string;
  pageOrRef: string;
  excerpt: string;
}

export interface NotebookChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  depth?: StudioExplanationDepth;
  detailLevel?: StudioResponseLength;
  citations?: StudioSourceCitation[];
  followUpSuggestions?: string[];
  bookmarked?: boolean;
  timestamp: string;
}

export interface NotebookPersonalNote {
  id: string;
  title: string;
  content: string;
  sourceMessageId?: string;
  bookmarkedExplanation?: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface StudioStudyGuideData {
  summary: string;
  importantConcepts: Array<{ title: string; explanation: string; sourceRef: string }>;
  keyDefinitions: Array<{ term: string; definition: string; sourceRef: string }>;
  importantFormulas: Array<{ name: string; formula: string; variables: string; unit?: string; sourceRef: string }>;
  datesAndEvents: Array<{ dateOrPeriod: string; event: string; significance: string; sourceRef: string }>;
  importantQAs: Array<{ question: string; answer: string; marksHint: string; sourceRef: string }>;
  shortNotes: string[];
  longNotes: Array<{ heading: string; points: string[] }>;
  lastMinuteRevision: string[];
  examPrepGuide: {
    highWeightageTopics: string[];
    commonTraps: string[];
    checklist: string[];
  };
  generatedAtMs: number;
}

export interface StudioAudioOverviewData {
  title: string;
  language: SupportedLanguage;
  hostAName: string;
  hostBName: string;
  estimatedDurationSec: number;
  turns: Array<{
    speaker: string;
    text: string;
  }>;
  highlights: string[];
  audioBase64?: string;
  mimeType?: string;
  generatedAtMs: number;
}

export interface StudioMindMapNode {
  id: string;
  label: string;
  nodeType: 'root' | 'concept' | 'subtopic' | 'definition' | 'formula' | 'example';
  summary: string;
  formula?: string;
  example?: string;
  relationshipLabel?: string;
  sourceRef?: string;
  children?: StudioMindMapNode[];
}

export interface StudioMindMapData {
  title: string;
  root: StudioMindMapNode;
  generatedAtMs: number;
}

export interface StudioFlashcardItem {
  id: string;
  front: string;
  back: string;
  difficulty: 'easy' | 'medium' | 'difficult';
  conceptTag: string;
  sourceRef: string;
  hint?: string;
  mastered?: boolean;
}

export type StudioQuizQuestionType =
  | 'mcq'
  | 'true_false'
  | 'fill_blank'
  | 'match_following'
  | 'short'
  | 'application'
  | 'hots';

export interface StudioQuizQuestion {
  id: string;
  type: StudioQuizQuestionType;
  difficulty: 'easy' | 'medium' | 'difficult';
  prompt: string;
  options?: string[];
  matchPairs?: Array<{ left: string; right: string }>;
  correctAnswer: string;
  explanation: string;
  conceptTag: string;
  sourceRef: string;
}

export interface StudioQuizAttemptResult {
  score: number;
  total: number;
  percentage: number;
  weakTopics: string[];
  breakdown: Array<{
    questionId: string;
    isCorrect: boolean;
    studentAnswer: string;
    correctAnswer: string;
    explanation: string;
    conceptTag: string;
  }>;
  completedAtMs: number;
}

export interface StudioPresentationSlide {
  slideNumber: number;
  slideType: 'intro' | 'concept' | 'diagram' | 'example' | 'summary';
  title: string;
  bullets: string[];
  visualDiagramSpec?: {
    diagramTitle: string;
    elements: string[];
    relationship: string;
  };
  exampleBox?: string;
  speakerNotes: string;
  sourceRef: string;
}

export interface StudioPresentationData {
  title: string;
  subtitle: string;
  slides: StudioPresentationSlide[];
  generatedAtMs: number;
}

export type StudioResearchToolType =
  | 'compare_chapters'
  | 'concept_diff'
  | 'extract_formulas'
  | 'timeline'
  | 'confused_concepts'
  | 'real_world_apps'
  | 'revision_schedule'
  | 'practice_worksheet';

export interface StudioResearchToolOutput {
  toolType: StudioResearchToolType;
  title: string;
  summary: string;
  sections: Array<{
    heading: string;
    items: string[];
    comparisonRows?: Array<{ aspect: string; itemA: string; itemB: string }>;
  }>;
  worksheetQuestions?: Array<{
    number: number;
    section: string;
    prompt: string;
    marks: number;
    answerHint: string;
  }>;
  scheduleBlocks?: Array<{
    dayOffset: number;
    focusTopic: string;
    durationMinutes: number;
    taskType: 'learn' | 'practice' | 'revision' | 'exam_prep';
  }>;
  generatedAtMs: number;
}

export interface ChapterNotebookRecord {
  id: string;
  uid: string;
  board: string;
  classLevel: ClassLevel;
  subject: string;
  unitTitle: string;
  chapterId: string;
  chapterTitle: string;
  textbookRef?: string;
  textbookName: string;
  sourceAttribution: string;
  topics: SyllabusTopic[];
  additionalSources: NotebookSourceDocument[];
  personalNotes: NotebookPersonalNote[];
  chatMessages: NotebookChatMessage[];
  studyGuide?: StudioStudyGuideData;
  audioOverviewMeta?: Omit<StudioAudioOverviewData, 'audioBase64' | 'mimeType'>;
  mindMap?: StudioMindMapData;
  flashcards?: StudioFlashcardItem[];
  lastQuizQuestions?: StudioQuizQuestion[];
  lastQuizAttempt?: StudioQuizAttemptResult;
  presentation?: StudioPresentationData;
  researchTools?: Partial<Record<StudioResearchToolType, StudioResearchToolOutput>>;
  lastOpenedAtMs: number;
  createdAtMs: number;
  updatedAtMs: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

// =========================================================================
// PART 54 – ADVANCED AI COMICS & DIGITAL STORYTELLING ECOSYSTEM TYPES
// =========================================================================

export type ComicGenre =
  | 'sci_fi'
  | 'mystery'
  | 'historical'
  | 'fantasy'
  | 'everyday_school'
  | 'superhero_edu'
  | 'adventure';

export type ComicPageLayout = '2x2' | 'strip_3' | 'hero_plus_2' | 'splash_1' | 'split_2';

export type ComicBackgroundTheme =
  | 'lab_day'
  | 'space_cosmos'
  | 'city_dusk'
  | 'library_warm'
  | 'forest_bright'
  | 'ancient_temple'
  | 'ocean_deep'
  | 'stage_spotlight'
  | 'notebook_grid';

export type ComicBubbleKind = 'speech' | 'thought' | 'shout' | 'whisper';

export type ComicTransitionEffect = 'cut' | 'fade' | 'slide_left' | 'zoom_in';
export type ComicMotionEffect = 'none' | 'ken_burns' | 'pan_right' | 'pulse' | 'shake';
export type ComicSfxKind = 'none' | 'pop' | 'whoosh' | 'chime' | 'zap' | 'thunder' | 'sparkle';

export type ComicShareVisibility = 'private' | 'school' | 'public_reviewed';
export type ComicPublishStatus = 'draft' | 'pending_review' | 'approved' | 'needs_revision' | 'published';

export interface ComicCharacterTrait {
  id: string;
  name: string;
  role: string;
  backstory: string;
  relationships: string;
  hairColor: string;
  skinTone: string;
  outfitColor: string;
  accentColor: string;
  accessory: 'none' | 'glasses' | 'cape' | 'lab_goggles' | 'scarf' | 'headband' | 'crown';
  personalityVoice: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
}

export interface ComicUniverseLocation {
  id: string;
  name: string;
  description: string;
  backgroundTheme: ComicBackgroundTheme;
}

export interface ComicUniverseTimelineEvent {
  id: string;
  eraOrStep: string;
  title: string;
  detail: string;
}

export interface ComicUniverse {
  id: string;
  uid: string;
  name: string;
  tagline: string;
  worldDescription: string;
  genre: ComicGenre;
  storyRules: string[];
  locations: ComicUniverseLocation[];
  timeline: ComicUniverseTimelineEvent[];
  characters: ComicCharacterTrait[];
  linkedBookIds: string[];
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ComicSpeechBubble {
  id: string;
  speaker: string;
  text: string;
  kind: ComicBubbleKind;
  xPct: number; // 10..90
  yPct: number; // 12..82
  tailDir: 'left' | 'right' | 'center';
}

export interface ComicPanel {
  id: string;
  slotIndex: number;
  title: string;
  sceneDescription: string;
  backgroundTheme: ComicBackgroundTheme;
  characterNames: string[];
  mood: 'curious' | 'excited' | 'dramatic' | 'calm' | 'triumphant' | 'surprised';
  caption: string;
  sfxText: string;
  sfxSound: ComicSfxKind;
  bubbles: ComicSpeechBubble[];
  narrationText: string;
  durationSec: number;
  transition: ComicTransitionEffect;
  motion: ComicMotionEffect;
  customImageKey?: string; // Stored in IndexedDB to stay under Firestore 1MB limit
  factCheckNote?: string;
}

export interface ComicPage {
  id: string;
  pageNumber: number;
  chapterNumber: number;
  chapterTitle: string;
  layout: ComicPageLayout;
  panels: ComicPanel[];
}

export interface ComicChapterMeta {
  chapterNumber: number;
  title: string;
  summary: string;
  learningObjective: string;
}

export interface ComicVersionSnapshot {
  versionId: string;
  label: string;
  savedAtMs: number;
  title: string;
  pageCount: number;
  snapshotJson: string;
}

export interface ComicBranchChoice {
  id: string;
  label: string;
  nextNodeId: string;
  isConceptCheckpoint?: boolean;
  educationalFeedback?: string;
  isOptimal?: boolean;
}

export interface ComicBranchNode {
  id: string;
  title: string;
  sceneText: string;
  backgroundTheme: ComicBackgroundTheme;
  speaker: string;
  dialogue: string;
  questionPrompt?: string;
  choices: ComicBranchChoice[];
  isEnding?: boolean;
  endingKind?: 'mastery' | 'alternate' | 'retry';
  learningTakeaway?: string;
}

export interface ComicBranchingStory {
  title: string;
  startNodeId: string;
  nodes: ComicBranchNode[];
  generatedAtMs: number;
}

export interface ComicTranslationPack {
  language: SupportedLanguage;
  translatedTitle: string;
  translatedIntro: string;
  translatedEnding: string;
  panelTranslations: Record<
    string,
    {
      caption: string;
      narrationText: string;
      sfxText: string;
      bubbles: Array<{ id: string; text: string }>;
    }
  >;
  vocabulary: Array<{ term: string; translation: string; meaning: string }>;
  generatedAtMs: number;
}

export interface ComicLearningBundle {
  summary: string;
  studyNotes: string[];
  revisionSheet: string[];
  mindMapRoot: {
    label: string;
    children: Array<{ label: string; detail: string; subItems?: string[] }>;
  };
  flashcards: Array<{ front: string; back: string; tag: string }>;
  quiz: Array<{
    id: string;
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }>;
  presentationSlides: Array<{
    slideNumber: number;
    title: string;
    bullets: string[];
    speakerNote: string;
  }>;
  generatedAtMs: number;
}

export interface ComicQualityCheckItem {
  category: 'character_consistency' | 'continuity' | 'proofreading' | 'fact_accuracy' | 'visual_readability';
  label: string;
  status: 'pass' | 'warning' | 'issue';
  score: number;
  finding: string;
  suggestedFix: string;
  panelId?: string;
}

export interface ComicQualityReport {
  overallScore: number;
  summary: string;
  checks: ComicQualityCheckItem[];
  checkedAtMs: number;
}

export interface ComicGenerationLogEntry {
  id: string;
  operation: string;
  status: 'ok' | 'error' | 'rate_limited';
  message: string;
  timestampMs: number;
}

export interface ComicBookRecord {
  id: string;
  uid: string;
  authorName: string;
  schoolId?: string;
  board: string;
  classLevel: ClassLevel;
  subject: string;
  chapterTitle: string;
  topicFocus?: string;
  title: string;
  subtitle: string;
  coverTheme: ComicBackgroundTheme;
  coverDescription: string;
  genre: ComicGenre;
  language: SupportedLanguage;
  universeId?: string;
  universeName?: string;
  introduction: string;
  endingNote: string;
  tableOfContents: Array<{ chapterNumber: number; title: string; startPage: number }>;
  chapters: ComicChapterMeta[];
  pages: ComicPage[];
  branchingStory?: ComicBranchingStory;
  translations?: Partial<Record<SupportedLanguage, ComicTranslationPack>>;
  learningBundle?: ComicLearningBundle;
  qualityReport?: ComicQualityReport;
  shareVisibility: ComicShareVisibility;
  publishStatus: ComicPublishStatus;
  teacherFeedback?: string;
  reviewedBy?: string;
  copyrightNotice: string;
  ownershipDeclaration: string;
  isFavorite?: boolean;
  lastReadPage?: number;
  generationErrors?: ComicGenerationLogEntry[];
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ComicCollectionFolder {
  id: string;
  name: string;
  bookIds: string[];
}

export interface ComicCollectionState {
  uid: string;
  favoriteBookIds: string[];
  readingHistory: Array<{ bookId: string; title: string; lastPage: number; totalPages: number; readAtMs: number }>;
  folders: ComicCollectionFolder[];
  updatedAtMs: number;
}

export interface PublishedComicRecord {
  id: string;
  bookId: string;
  authorUid: string;
  authorName: string;
  schoolId?: string;
  board: string;
  classLevel: string;
  subject: string;
  chapterTitle: string;
  title: string;
  subtitle: string;
  coverTheme: ComicBackgroundTheme;
  coverDescription: string;
  genre: ComicGenre;
  language: SupportedLanguage;
  pageCount: number;
  copyrightNotice: string;
  status: 'pending_review' | 'approved' | 'needs_revision' | 'published';
  teacherFeedback?: string;
  reviewedBy?: string;
  recognitionTags?: string[];
  previewJson: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ComicChallengeRecord {
  id: string;
  title: string;
  theme: string;
  description: string;
  subjectFocus: string;
  monthLabel: string;
  status: 'active' | 'judging' | 'archived';
  createdBy: string;
  createdAtMs: number;
}

export interface ComicChallengeEntry {
  id: string;
  challengeId: string;
  bookId: string;
  bookTitle: string;
  studentUid: string;
  studentName: string;
  schoolId?: string;
  classLevel: string;
  subject: string;
  status: 'submitted' | 'reviewed' | 'featured';
  creativityScore?: number;
  accuracyScore?: number;
  teacherNote?: string;
  awardLabel?: string;
  submittedAtMs: number;
}

export interface ComicCapabilitiesResponse {
  ok: boolean;
  aiTextAvailable: boolean;
  ttsAvailable: boolean;
  clientAnimationExportAvailable: boolean;
  serverRasterImageGenAvailable: boolean;
  serverCloudVideoGenAvailable: boolean;
  textModel: string;
  notes: string[];
}

