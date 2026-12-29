import type { NavSectionId, SupportedLanguage } from '../types/studySphere';

export interface TranslationBundle {
  tagline: string;
  welcomeBack: string;
  freeForever: string;
  dailyExamCta: string;
  demoModeLabel: string;
  languageLabel: string;
  boardLabel: string;
  classLabel: string;
  sectionLabel: string;
  nav: Record<NavSectionId, string>;
  auth: {
    badge: string;
    heroSubtitle: string;
    continueGoogle: string;
    exploreDemo: string;
    signingIn: string;
    signIn: string;
    trustLine: string;
    featureDailyTitle: string;
    featureDailyDesc: string;
    featureUnderstandTitle: string;
    featureUnderstandDesc: string;
    featureCommunityTitle: string;
    featureCommunityDesc: string;
    featureFreeTitle: string;
    featureFreeDesc: string;
    quote: string;
  };
  dashboard: {
    startTodaysExam: string;
    askCompanion: string;
    understandDontMemorise: string;
    xpAndLevel: string;
    studyStreak: string;
    days: string;
    syllabusDone: string;
    sectionRank: string;
    classRank: string;
    schoolRank: string;
    todaysDailyExams: string;
    todaysDailyExamsDesc: string;
    customizeChapters: string;
    takeTwoChapterTest: string;
    todaysSchedule: string;
    openPlanner: string;
    dailyChallenge: string;
    viewGardenBadges: string;
    scoreProgression: string;
    allResults: string;
    subjectMastery: string;
    weakSubjectsTitle: string;
    openRevisionCentre: string;
    recentResults: string;
    openResults: string;
    noEvaluatedExams: string;
    noScheduleYet: string;
    createStudyPlan: string;
  };
  sections: {
    syllabusTitle: string;
    syllabusDesc: string;
    plannerTitle: string;
    plannerDesc: string;
    examsTitle: string;
    examsDesc: string;
    resultsTitle: string;
    resultsDesc: string;
    tutorTitle: string;
    tutorDesc: string;
    videosTitle: string;
    videosDesc: string;
    communityTitle: string;
    communityDesc: string;
    leaderboardsTitle: string;
    leaderboardsDesc: string;
    revisionTitle: string;
    revisionDesc: string;
    notesTitle: string;
    notesDesc: string;
    achievementsTitle: string;
    achievementsDesc: string;
    studioTitle: string;
    studioDesc: string;
    comicsTitle: string;
    comicsDesc: string;
    ecosystemTitle: string;
    ecosystemDesc: string;
    settingsTitle: string;
    settingsDesc: string;
    academicProfileTitle: string;
    appearanceTitle: string;
    languagePrivacyTitle: string;
  };
  common: {
    save: string;
    cancel: string;
    loading: string;
    submit: string;
    generate: string;
    askAi: string;
    provisionalNote: string;
    preferencesSaved: string;
    signOut: string;
    exitDemo: string;
  };
}

const EN: TranslationBundle = {
  tagline: 'Learn. Compete. Improve. Excel.',
  welcomeBack: 'Welcome back',
  freeForever: '100% Free for Students — No Subscriptions, No Locked Features',
  dailyExamCta: 'Daily Exam',
  demoModeLabel: 'Demonstration Mode (Sample Data)',
  languageLabel: 'Language',
  boardLabel: 'Board',
  classLabel: 'Class',
  sectionLabel: 'Section',
  nav: {
    dashboard: 'Home Dashboard',
    comics: 'AI Comics Studio',
    ecosystem: 'Whiteboard, Labs & Career',
    labverse: 'LABVERSE Virtual Lab',
    education: 'All-Degrees Hub',
    innovation: 'Trips, Maker & Portfolio',
    discovery: 'Discovery Universe',
    intelligence: 'AI Learning Intel',
    rewards: 'Rewards & Quests',
    arena: 'Play Study Arena',
    planner: 'My Study Planner',
    syllabus: 'My Syllabus',
    pyqs: 'PYQs & 2027',
    exams: 'Daily Exams',
    exam_prep: 'AI Prep Centre',
    results: 'My Results',
    tutor: 'AI Study Companion',
    videos: 'AI Teaching Videos',
    community: 'School Community',
    leaderboards: 'Leaderboards',
    revision: 'Revision Centre',
    notes: 'My Notes',
    notifications: 'Notifications',
    achievements: 'Achievements',
    settings: 'Profile & Settings',
  },
  auth: {
    badge: 'Classes 6–12 · AP SSC, TS SSC, CBSE, ICSE & All State Boards · 100% Free',
    heroSubtitle:
      'Master concepts deeply without rote memorisation. Take daily two-chapter exams per subject, upload handwritten paper sheets for provisional AI evaluation, and grow alongside your verified school classmates.',
    continueGoogle: 'Continue with Google',
    exploreDemo: 'Explore Demo Classroom',
    signingIn: 'Signing in...',
    signIn: 'Sign In',
    trustLine: 'No subscriptions · No locked features · Private answer-sheet handling · Built for independent learners',
    featureDailyTitle: 'Daily Chapter Exams',
    featureDailyDesc: 'Two adaptive chapters per subject daily, printable PDF question papers, and handwritten photo evaluation.',
    featureUnderstandTitle: 'Understand, Don’t Memorise',
    featureUnderstandDesc: 'Concept maps, real-life analogies, animated AI teaching scenes with narration, and Teach-Back mastery checks.',
    featureCommunityTitle: 'Verified School Communities',
    featureCommunityDesc: 'Connect safely by School, Class, and Section with unique verification codes and fair weekly leaderboards.',
    featureFreeTitle: 'Free Forever for Students',
    featureFreeDesc: 'Zero paywalls, zero subscriptions, and clear student privacy controls with optional parent & teacher reviews.',
    quote: '“Not just to help students score marks, but to help them become intelligent, confident and independent learners.”',
  },
  dashboard: {
    startTodaysExam: 'Start Today’s Daily Exam',
    askCompanion: 'Ask My AI Study Companion',
    understandDontMemorise: 'Understand, Don’t Memorise',
    xpAndLevel: 'XP & Level',
    studyStreak: 'Study Streak',
    days: 'days',
    syllabusDone: 'Syllabus Done',
    sectionRank: 'Section Rank',
    classRank: 'Class Rank',
    schoolRank: 'School Rank',
    todaysDailyExams: 'Today’s Daily Examinations (2 Chapters / Subject)',
    todaysDailyExamsDesc: 'Recommended from your syllabus progress, weak chapters, and spaced revision intervals.',
    customizeChapters: 'Customize Chapters',
    takeTwoChapterTest: 'Take 2-Chapter Test',
    todaysSchedule: 'Today’s Study Schedule & Challenges',
    openPlanner: 'Open Planner',
    dailyChallenge: 'Daily Challenge: Complete 1 chapter exam + 1 Teach-Back check (+25 XP)',
    viewGardenBadges: 'View Garden & Badges',
    scoreProgression: 'Score Progression',
    allResults: 'All Results',
    subjectMastery: 'Subject Mastery',
    weakSubjectsTitle: 'Weak Subjects & Revision Reminders',
    openRevisionCentre: 'Open Revision & Weakness Centre →',
    recentResults: 'Recent Results',
    openResults: 'Open Results',
    noEvaluatedExams:
      'No evaluated exams yet. Complete a Daily Exam (online or handwritten photo upload) to view detailed question-wise feedback.',
    noScheduleYet: 'No study blocks scheduled yet. Generate a personalised AI timetable in My Study Planner.',
    createStudyPlan: 'Create Study Plan',
  },
  sections: {
    syllabusTitle: 'Smart Syllabus Management',
    syllabusDesc: 'Organised by Subject → Units → Chapters → Topics → Concepts with verified board sources.',
    plannerTitle: 'Smart Study Planner',
    plannerDesc: 'Generate adaptive AI schedules based on available hours, weak subjects, and upcoming exams—then edit freely.',
    examsTitle: 'Daily Examination System',
    examsDesc: '2 chapters per subject daily · Choose AI recommendations, swap chapters, or select manually.',
    resultsTitle: 'My Results & AI Paper Evaluation',
    resultsDesc: 'All AI scores are clearly marked as Provisional AI Marks and can be shared for teacher review.',
    tutorTitle: 'My AI Study Companion',
    tutorDesc: 'Private Socratic tutor explaining concepts step-by-step in your chosen language.',
    videosTitle: 'Learn with AI Teaching Videos',
    videosDesc: 'Synchronised animated visual slides, real-time diagrams, and AI voice narration in your language.',
    communityTitle: 'School Community & Classroom Portal',
    communityDesc: 'Private classroom community scoped to your verified school, class, and section.',
    leaderboardsTitle: 'Fair Classroom & School Leaderboards',
    leaderboardsDesc: 'Privacy-safe nicknames only · Weekly leaderboard resets fairly without erasing lifetime achievements.',
    revisionTitle: 'Revision Centre & Weakness Detector',
    revisionDesc: 'Automatic weakness detection paired with our “Understand, Don’t Memorise” concept mastery system.',
    notesTitle: 'My Notes & Study Resources',
    notesDesc: 'Personal notes, AI summaries, formula library, flashcards, and saved revision papers.',
    achievementsTitle: 'Achievements, XP & Virtual Study Garden',
    achievementsDesc: 'Fair, transparent learning rewards with idempotent claim protection—never punishing missed days.',
    studioTitle: 'Study Sphere – AI Research Studio',
    studioDesc: 'Syllabus-grounded AI notebooks with RAG citations, Study Guides, two-host Podcasts, Video Explainers, Mind Maps, Flashcards, Quizzes & Slides.',
    comicsTitle: 'AI Comics & Digital Storytelling Studio',
    comicsDesc: 'Create multi-chapter syllabus comics, story universes, animated WebM scenes, interactive Choose-Your-Story paths, bilingual translations, and study packs.',
    ecosystemTitle: 'Interactive Labs, Whiteboard & Career Studio',
    ecosystemDesc: 'AI Smart Whiteboard, Physics & 3D Geometry labs, Real-World & Logic sandbox, Concept Storytelling, and Career & Skill Navigator.',
    settingsTitle: 'Profile, Customisation & Privacy Settings',
    settingsDesc: 'Customise board, class, subjects, language, cosmic themes, font size, and account data.',
    academicProfileTitle: 'Education Board, Class & Subjects',
    appearanceTitle: 'Appearance & Dashboard Preferences',
    languagePrivacyTitle: 'Language & Student Privacy',
  },
  common: {
    save: 'Save',
    cancel: 'Cancel',
    loading: 'Loading...',
    submit: 'Submit',
    generate: 'Generate',
    askAi: 'Ask Companion',
    provisionalNote: 'Provisional AI Evaluation — Teacher Review Available',
    preferencesSaved: 'Preferences saved.',
    signOut: 'Sign Out',
    exitDemo: 'Exit Demo Mode',
  },
};

const TE: TranslationBundle = {
  tagline: 'నేర్చుకోండి. పోటీపడండి. మెరుగుపడండి. రాణించండి.',
  welcomeBack: 'తిరిగి స్వాగతం',
  freeForever: 'విద్యార్థులకు 100% ఉచితం — ఎటువంటి రుసుము లేదు, ఫీచర్లు లాక్ చేయబడవు',
  dailyExamCta: 'రోజువారీ పరీక్ష',
  demoModeLabel: 'డెమో విధానం (నమూనా డేటా)',
  languageLabel: 'భాష',
  boardLabel: 'బోర్డు',
  classLabel: 'తరగతి',
  sectionLabel: 'సెక్షన్',
  nav: {
    dashboard: 'హోమ్ డ్యాష్‌బోర్డ్',
    comics: 'AI కామిక్స్ స్టూడియో',
    ecosystem: 'వైట్‌బోర్డ్, ల్యాబ్స్ & కెరీర్',
    labverse: 'LABVERSE వర్చువల్ ల్యాబ్',
    education: 'ఆల్-డిగ్రీస్ హబ్',
    innovation: 'ఫీల్డ్ ట్రిప్స్ & పోర్ట్‌ఫోలియో',
    discovery: 'డిస్కవరీ యూనివర్స్',
    intelligence: 'AI లెర్నింగ్ ఇంటెల్',
    rewards: 'రివార్డులు & క్వెస్ట్‌లు',
    arena: 'స్టడీ గేమ్ అరేనా',
    planner: 'స్టడీ ప్లానర్',
    syllabus: 'నా సిలబస్',
    pyqs: 'గత ప్రశ్నపత్రాలు (2027)',
    exams: 'రోజువారీ పరీక్షలు',
    exam_prep: 'AI ప్రిపరేషన్ సెంటర్',
    results: 'నా ఫలితాలు',
    tutor: 'AI స్టడీ కంపానియన్',
    videos: 'AI టీచింగ్ వీడియోలు',
    community: 'పాఠశాల సంఘం',
    leaderboards: 'లీడర్‌బోర్డ్‌లు',
    revision: 'రివిజన్ కేంద్రం',
    notes: 'నా నోట్స్',
    notifications: 'నోటిఫికేషన్లు',
    achievements: 'విజయాలు',
    settings: 'ప్రొఫైల్ & సెట్టింగ్స్',
  },
  auth: {
    badge: '6–12 తరగతులు · AP SSC, TS SSC, CBSE, ICSE & అన్ని రాష్ట్ర బోర్డులు · 100% ఉచితం',
    heroSubtitle:
      'బట్టీ పట్టకుండా ప్రతి భావాన్ని లోతుగా అర్థం చేసుకోండి. ప్రతి సబ్జెక్టులో రోజుకు రెండు అధ్యాయాల పరీక్షలు రాయండి, చేతిరాత జవాబు పత్రాలను అప్‌లోడ్ చేసి తాత్కాలిక AI మూల్యాంకనం పొందండి మరియు మీ తరగతి మిత్రులతో కలిసి అభివృద్ధి చెందండి.',
    continueGoogle: 'Google తో కొనసాగండి',
    exploreDemo: 'డెమో క్లాస్‌రూమ్ చూడండి',
    signingIn: 'సైన్ ఇన్ అవుతోంది...',
    signIn: 'సైన్ ఇన్',
    trustLine: 'సబ్‌స్క్రిప్షన్లు లేవు · ఉచిత విద్య · జవాబు పత్రాలకు పూర్తి గోప్యత',
    featureDailyTitle: 'రోజువారీ అధ్యాయ పరీక్షలు',
    featureDailyDesc: 'ప్రతి సబ్జెక్టులో రోజుకు 2 అధ్యాయాల పరీక్షలు, PDF ప్రశ్నపత్రం మరియు చేతిరాత ఫోటో మూల్యాంకనం.',
    featureUnderstandTitle: 'అర్థం చేసుకోండి, బట్టీ పట్టకండి',
    featureUnderstandDesc: 'కాన్సెప్ట్ మ్యాప్‌లు, నిజ జీవిత ఉదాహరణలు, AI యానిమేటెడ్ పాఠాలు మరియు టీచ్-బ్యాక్ పరిశీలన.',
    featureCommunityTitle: 'పాఠశాల తరగతి సంఘం',
    featureCommunityDesc: 'మీ పాఠశాల, తరగతి మరియు సెక్షన్ విద్యార్థులతో సురక్షితమైన చర్చలు & వారపు ర్యాంకింగ్స్.',
    featureFreeTitle: 'ఎల్లప్పుడూ విద్యార్థులకు ఉచితం',
    featureFreeDesc: 'ఎలాంటి చెల్లింపులు లేవు — పూర్తి గోప్యతతో ఉపాధ్యాయులు & తల్లిదండ్రుల సమీక్ష సౌకర్యం.',
    quote: '“విద్యార్థులకు కేవలం మార్కులు రావడమే కాదు, ఆత్మవిశ్వాసంతో కూడిన స్వతంత్ర అభ్యాసకులుగా ఎదగడానికి తోడ్పడుతుంది.”',
  },
  dashboard: {
    startTodaysExam: 'నేటి రోజువారీ పరీక్ష ప్రారంభించండి',
    askCompanion: 'AI స్టడీ కంపానియన్‌ను అడగండి',
    understandDontMemorise: 'అర్థం చేసుకోండి, బట్టీ పట్టకండి',
    xpAndLevel: 'XP & స్థాయి',
    studyStreak: 'అభ్యాస స్ట్రీక్',
    days: 'రోజులు',
    syllabusDone: 'సిలబస్ పూర్తి',
    sectionRank: 'సెక్షన్ ర్యాంక్',
    classRank: 'తరగతి ర్యాంక్',
    schoolRank: 'పాఠశాల ర్యాంక్',
    todaysDailyExams: 'నేటి రోజువారీ పరీక్షలు (సబ్జెక్టుకు 2 అధ్యాయాలు)',
    todaysDailyExamsDesc: 'మీ సిలబస్ పురోగతి, బలహీన అధ్యాయాలు మరియు రివిజన్ అవసరాల ఆధారంగా సూచించబడినవి.',
    customizeChapters: 'అధ్యాయాలను మార్చండి',
    takeTwoChapterTest: '2-అధ్యాయాల పరీక్ష రాయండి',
    todaysSchedule: 'నేటి స్టడీ షెడ్యూల్ & సవాళ్లు',
    openPlanner: 'ప్లానర్ తెరవండి',
    dailyChallenge: 'రోజువారీ సవాల్: 1 అధ్యాయ పరీక్ష + 1 టీచ్-బ్యాక్ పూర్తి చేయండి (+25 XP)',
    viewGardenBadges: 'గార్డెన్ & బ్యాడ్జీలు చూడండి',
    scoreProgression: 'మార్కుల పురోగతి',
    allResults: 'అన్ని ఫలితాలు',
    subjectMastery: 'సబ్జెక్టుల నైపుణ్యం',
    weakSubjectsTitle: 'బలహీన సబ్జెక్టులు & రివిజన్ గుర్తుచేసేవి',
    openRevisionCentre: 'రివిజన్ & బలహీనతల కేంద్రాన్ని తెరవండి →',
    recentResults: 'ఇటీవలి ఫలితాలు',
    openResults: 'ఫలితాలు తెరవండి',
    noEvaluatedExams:
      'ఇంకా మూల్యాంకనం చేసిన పరీక్షలు లేవు. పూర్తి ప్రశ్నల వారీగా విశ్లేషణ కోసం ఒక రోజువారీ పరీక్ష రాయండి.',
    noScheduleYet: 'ఇంకా స్టడీ షెడ్యూల్ లేదు. స్టడీ ప్లానర్‌లో AI టైమ్‌టేబుల్ రూపొందించండి.',
    createStudyPlan: 'స్టడీ ప్లాన్ రూపొందించండి',
  },
  sections: {
    syllabusTitle: 'స్మార్ట్ సిలబస్ నిర్వహణ',
    syllabusDesc: 'సబ్జెక్ట్ → యూనిట్లు → అధ్యాయాలు → అంశాలు → భావనల వారీగా ప్రామాణిక బోర్డు సిలబస్.',
    plannerTitle: 'స్మార్ట్ స్టడీ ప్లానర్',
    plannerDesc: 'మీ సమయం, బలహీన సబ్జెక్టులు మరియు రాబోయే పరీక్షల ఆధారంగా AI టైమ్‌టేబుల్ రూపొందించండి.',
    examsTitle: 'రోజువారీ పరీక్షా విధానం',
    examsDesc: 'ప్రతి సబ్జెక్టుకు రోజుకు 2 అధ్యాయాలు · AI సూచనలు లేదా మీ స్వంత అధ్యాయాలను ఎంచుకోండి.',
    resultsTitle: 'నా ఫలితాలు & AI పేపర్ మూల్యాంకనం',
    resultsDesc: 'AI ఇచ్చిన మార్కులు తాత్కాలిక AI మార్కులుగా చూపబడతాయి మరియు ఉపాధ్యాయ సమీక్షకు పంపవచ్చు.',
    tutorTitle: 'నా AI స్టడీ కంపానియన్',
    tutorDesc: 'మీరు ఎంచుకున్న తెలుగు లేదా ఇతర భాషలో దశలవారీగా వివరించే వ్యక్తిగత AI గురువు.',
    videosTitle: 'AI టీచింగ్ వీడియోలతో నేర్చుకోండి',
    videosDesc: 'యానిమేటెడ్ డయాగ్రామ్‌లు, స్లైడ్‌లు మరియు మీ భాషలో AI వాయిస్ వివరణ.',
    communityTitle: 'పాఠశాల సంఘం & తరగతి పోర్టల్',
    communityDesc: 'మీ పాఠశాల, తరగతి మరియు సెక్షన్ విద్యార్థులు & ఉపాధ్యాయుల ప్రైవేట్ సంఘం.',
    leaderboardsTitle: 'తరగతి & పాఠశాల లీడర్‌బోర్డ్‌లు',
    leaderboardsDesc: 'గోప్యమైన నిక్‌నేమ్‌లు మాత్రమే · ఆరోగ్యకరమైన పోటీతో వారపు ర్యాంకింగ్స్.',
    revisionTitle: 'రివిజన్ కేంద్రం & బలహీనతల గుర్తింపు',
    revisionDesc: 'బలహీన అధ్యాయాల గుర్తింపు మరియు “అర్థం చేసుకోండి, బట్టీ పట్టకండి” భావన ల్యాబ్.',
    notesTitle: 'నా నోట్స్ & అధ్యయన వనరులు',
    notesDesc: 'వ్యక్తిగత నోట్స్, AI సారాంశాలు, ఫార్ములా లైబ్రరీ, ఫ్లాష్‌కార్డులు మరియు ముఖ్య ప్రశ్నలు.',
    achievementsTitle: 'విజయాలు, XP & వర్చువల్ స్టడీ గార్డెన్',
    achievementsDesc: 'పారదర్శక XP రివార్డులు మరియు మీ అభ్యాసంతో పెరిగే వర్చువల్ స్టడీ గార్డెన్.',
    studioTitle: 'స్టడీ స్పియర్ – AI రీసెర్చ్ స్టూడియో',
    studioDesc: 'పాఠ్యపుస్తక ఆధారాలతో AI నోట్‌బుక్స్, స్టడీ గైడ్‌లు, పాడ్‌కాస్ట్ ఆడియో, వీడియో పాఠాలు, మైండ్ మ్యాప్స్ & క్విజ్‌లు.',
    comicsTitle: 'AI కామిక్స్ & డిజిటల్ స్టోరీటెల్లింగ్ స్టూడియో',
    comicsDesc: 'సిలబస్ ఆధారిత బహుళ-అధ్యాయ కామిక్ పుస్తకాలు, స్టోరీ యూనివర్స్, యానిమేషన్, ద్విభాషా అనువాదాలు మరియు స్టడీ ప్యాక్‌లు.',
    ecosystemTitle: 'ఇంటరాక్టివ్ ల్యాబ్స్, వైట్‌బోర్డ్ & కెరీర్ స్టూడియో',
    ecosystemDesc: 'AI స్మార్ట్ వైట్‌బోర్డ్, ఫిజిక్స్ & 3D ల్యాబ్స్, కథల ద్వారా నేర్చుకోవడం మరియు కెరీర్ మార్గదర్శి.',
    settingsTitle: 'ప్రొఫైల్, కస్టమైజేషన్ & గోప్యతా సెట్టింగ్స్',
    settingsDesc: 'మీ బోర్డు (AP SSC మొదలైనవి), తరగతి, సబ్జెక్టులు, తెలుగు భాష మరియు థీమ్‌లను మార్చుకోండి.',
    academicProfileTitle: 'విద్యా బోర్డు, తరగతి & సబ్జెక్టులు',
    appearanceTitle: 'డిజైన్, డార్క్/లైట్ మోడ్ & డ్యాష్‌బోర్డ్ సెట్టింగ్స్',
    languagePrivacyTitle: 'భాష & విద్యార్థి గోప్యత',
  },
  common: {
    save: 'సేవ్ చేయండి',
    cancel: 'రద్దు చేయండి',
    loading: 'లోడ్ అవుతోంది...',
    submit: 'సమర్పించండి',
    generate: 'రూపొందించండి',
    askAi: 'AI ని అడగండి',
    provisionalNote: 'తాత్కాలిక AI మూల్యాంకనం — ఉపాధ్యాయ సమీక్ష అందుబాటులో ఉంది',
    preferencesSaved: 'సెట్టింగ్స్ సేవ్ చేయబడ్డాయి.',
    signOut: 'సైన్ అవుట్',
    exitDemo: 'డెమో నుండి బయటకు రండి',
  },
};

const HI: TranslationBundle = {
  ...EN,
  tagline: 'सीखें। प्रतिस्पर्धा करें। सुधारें। उत्कृष्ट बनें।',
  welcomeBack: 'वापसी पर स्वागत है',
  freeForever: 'छात्रों के लिए 100% निःशुल्क — कोई शुल्क नहीं, कोई लॉक नहीं',
  dailyExamCta: 'दैनिक परीक्षा',
  demoModeLabel: 'डेमो मोड (नमूना डेटा)',
  languageLabel: 'भाषा',
  boardLabel: 'बोर्ड',
  classLabel: 'कक्षा',
  sectionLabel: 'सेक्शन',
  nav: {
    dashboard: 'मुख्य डैशबोर्ड',
    comics: 'एआई कॉमिक्स स्टूडियो',
    ecosystem: 'व्हाइटबोर्ड, लैब्स और करियर',
    labverse: 'LABVERSE वर्चुअल लैब',
    education: 'ऑल-डिग्रीज़ हब',
    innovation: 'ट्रिप्स, मेकर व पोर्टफोलियो',
    discovery: 'डिस्कवरी यूनिवर्स',
    intelligence: 'AI लर्निंग इंटेल',
    rewards: 'पुरस्कार और मिशन',
    arena: 'स्टडी गेम अखाड़ा',
    planner: 'अध्ययन योजना',
    syllabus: 'मेरा पाठ्यक्रम',
    pyqs: 'पिछले प्रश्नपत्र 2027',
    exams: 'दैनिक परीक्षाएँ',
    exam_prep: 'AI तैयारी केंद्र',
    results: 'मेरे परिणाम',
    tutor: 'एआई अध्ययन साथी',
    videos: 'एआई शिक्षण वीडियो',
    community: 'स्कूल समुदाय',
    leaderboards: 'लीडरबोर्ड',
    revision: 'पुनरावृत्ति केंद्र',
    notes: 'मेरे नोट्स',
    notifications: 'सूचना केंद्र',
    achievements: 'उपलब्धियाँ',
    settings: 'प्रोफ़ाइल और सेटिंग्स',
  },
  dashboard: {
    ...EN.dashboard,
    startTodaysExam: 'आज की दैनिक परीक्षा शुरू करें',
    askCompanion: 'एआई अध्ययन साथी से पूछें',
    understandDontMemorise: 'समझें, रटें नहीं',
    studyStreak: 'अध्ययन स्ट्रीक',
    days: 'दिन',
    syllabusDone: 'पाठ्यक्रम पूर्ण',
    scoreProgression: 'अंक प्रगति',
    subjectMastery: 'विषयवार दक्षता',
    recentResults: 'हाल के परिणाम',
  },
  common: {
    ...EN.common,
    save: 'सहेजें',
    cancel: 'रद्द करें',
    loading: 'लोड हो रहा है...',
    submit: 'जमा करें',
    generate: 'बनाएँ',
    askAi: 'साथी से पूछें',
    provisionalNote: 'अनंतिम एआई मूल्यांकन — शिक्षक समीक्षा उपलब्ध',
    preferencesSaved: 'सेटिंग्स सहेजी गईं।',
    signOut: 'साइन आउट',
  },
};

const TA: TranslationBundle = {
  ...EN,
  tagline: 'கற்கவும். போட்டியிடவும். மேம்படவும். சிறக்கவும்.',
  welcomeBack: 'மீண்டும் வருக',
  freeForever: 'மாணவர்களுக்கு 100% இலவசம் — கட்டணம் இல்லை',
  dailyExamCta: 'தினசரி தேர்வு',
  languageLabel: 'மொழி',
  boardLabel: 'வாரியம்',
  classLabel: 'வகுப்பு',
  sectionLabel: 'பிரிவு',
  nav: {
    ...EN.nav,
    dashboard: 'முகப்பு',
    planner: 'படிப்பு திட்டம்',
    syllabus: 'பாடத்திட்டம்',
    exams: 'தினசரி தேர்வுகள்',
    results: 'முடிவுகள்',
    tutor: 'AI ஆய்வு துணை',
    videos: 'AI வீடியோக்கள்',
    community: 'பள்ளி சமூகம்',
    leaderboards: 'தரவரிசை',
    revision: 'திருப்புதல் மையம்',
    notes: 'என் குறிப்புகள்',
    achievements: 'சாதனைகள்',
    settings: 'அமைப்புகள்',
  },
  common: {
    ...EN.common,
    save: 'சேமி',
    cancel: 'ரத்து',
    submit: 'சமர்ப்பி',
    generate: 'உருவாக்கு',
  },
};

const KN: TranslationBundle = {
  ...EN,
  tagline: 'ಕಲಿಯಿರಿ. ಸ್ಪರ್ಧಿಸಿ. ಸುಧಾರಿಸಿ. ಶ್ರೇಷ್ಠರಾಗಿ.',
  welcomeBack: 'ಮರಳಿ ಸ್ವಾಗತ',
  freeForever: 'ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ 100% ಉಚಿತ — ಯಾವುದೇ ಶುಲ್ಕವಿಲ್ಲ',
  dailyExamCta: 'ದೈನಂದಿನ ಪರೀಕ್ಷೆ',
  languageLabel: 'ಭಾಷೆ',
  boardLabel: 'ಮಂಡಳಿ',
  classLabel: 'ತರಗತಿ',
  sectionLabel: 'ವಿಭಾಗ',
  nav: {
    ...EN.nav,
    dashboard: 'ಮುಖಪುಟ',
    planner: 'ಅಧ್ಯಯನ ಯೋಜನೆ',
    syllabus: 'ಪಠ್ಯಕ್ರಮ',
    exams: 'ದೈನಂದಿನ ಪರೀಕ್ಷೆಗಳು',
    results: 'ಫಲಿತಾಂಶಗಳು',
    tutor: 'AI ಅಧ್ಯಯನ ಸಂಗಾತಿ',
    videos: 'AI ವೀಡಿಯೋಗಳು',
    community: 'ಶಾಲಾ ಸಮುದಾಯ',
    leaderboards: 'ಲೀಡರ್‌ಬೋರ್ಡ್',
    revision: 'ಪುನರಾವರ್ತನೆ ಕೇಂದ್ರ',
    notes: 'ನನ್ನ ಟಿಪ್ಪಣಿಗಳು',
    achievements: 'ಸಾಧನೆಗಳು',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
  },
  common: {
    ...EN.common,
    save: 'ಉಳಿಸಿ',
    cancel: 'ರದ್ದುಮಾಡಿ',
    submit: 'ಸಲ್ಲಿಸಿ',
    generate: 'ರಚಿಸಿ',
  },
};

const MR: TranslationBundle = {
  ...EN,
  tagline: 'शिका. स्पर्धा करा. सुधारा. यशस्वी व्हा.',
  welcomeBack: 'पुन्हा स्वागत आहे',
  freeForever: 'विद्यार्थ्यांसाठी 100% मोफत — कोणतेही शुल्क नाही',
  dailyExamCta: 'दैनिक परीक्षा',
  languageLabel: 'भाषा',
  boardLabel: 'मंडळ',
  classLabel: 'इयत्ता',
  sectionLabel: 'तुकडी',
  nav: {
    ...EN.nav,
    dashboard: 'मुख्य डॅशबोर्ड',
    planner: 'अभ्यास वेळापत्रक',
    syllabus: 'माझा अभ्यासक्रम',
    exams: 'दैनिक परीक्षा',
    results: 'माझे निकाल',
    tutor: 'AI अभ्यास सोबती',
    videos: 'AI शिक्षण व्हिडिओ',
    community: 'शाळा समुदाय',
    leaderboards: 'गुणवत्ता यादी',
    revision: 'उजळणी केंद्र',
    notes: 'माझ्या नोट्स',
    achievements: 'यश आणि बॅजेस',
    settings: 'सेटिंग्ज',
  },
  common: {
    ...EN.common,
    save: 'जतन करा',
    cancel: 'रद्द करा',
    submit: 'सबमिट करा',
    generate: 'तयार करा',
  },
};

const BN: TranslationBundle = {
  ...EN,
  tagline: 'শিখুন। প্রতিযোগিতা করুন। উন্নতি করুন। শ্রেষ্ঠ হন।',
  welcomeBack: 'ফিরে আসার জন্য স্বাগতম',
  freeForever: 'শিক্ষার্থীদের জন্য ১০০% বিনামূল্যে — কোনো সাবস্ক্রিপশন নেই',
  dailyExamCta: 'দৈনিক পরীক্ষা',
  languageLabel: 'ভাষা',
  boardLabel: 'বোর্ড',
  classLabel: 'শ্রেণি',
  sectionLabel: 'শাখা',
  nav: {
    ...EN.nav,
    dashboard: 'হোম ড্যাশবোর্ড',
    planner: 'অধ্যয়ন পরিকল্পনা',
    syllabus: 'আমার পাঠ্যক্রম',
    exams: 'দৈনিক পরীক্ষা',
    results: 'আমার ফলাফল',
    tutor: 'AI স্টাডি কম্প্যানিয়ন',
    videos: 'AI টিচিং ভিডিও',
    community: 'স্কুল কমিউনিটি',
    leaderboards: 'লিডারবোর্ড',
    revision: 'রিভিশন সেন্টার',
    notes: 'আমার নোটস',
    achievements: 'অর্জন ও ব্যাজ',
    settings: 'প্রোফাইল ও সেটিংস',
  },
  common: {
    ...EN.common,
    save: 'সংরক্ষণ করুন',
    cancel: 'বাতিল করুন',
    submit: 'জমা দিন',
    generate: 'তৈরি করুন',
  },
};

const GU: TranslationBundle = {
  ...EN,
  tagline: 'શીખો. સ્પર્ધા કરો. સુધારો. શ્રેષ્ઠ બનો.',
  welcomeBack: 'ફરી સ્વાગત છે',
  freeForever: 'વિદ્યાર્થીઓ માટે 100% મફત — કોઈ સબ્સ્ક્રિપ્શન નહીં',
  dailyExamCta: 'દૈનિક પરીક્ષા',
  languageLabel: 'ભાષા',
  boardLabel: 'બોર્ડ',
  classLabel: 'ધોરણ',
  sectionLabel: 'વિભાગ',
  nav: {
    ...EN.nav,
    dashboard: 'હોમ ડેશબોર્ડ',
    planner: 'અભ્યાસ આયોજક',
    syllabus: 'મારો અભ્યાસક્રમ',
    exams: 'દૈનિક પરીક્ષાઓ',
    results: 'મારા પરિણામો',
    tutor: 'AI અભ્યાસ સાથી',
    videos: 'AI શિક્ષણ વિડિયો',
    community: 'શાળા સમુદાય',
    leaderboards: 'લીડરબોર્ડ',
    revision: 'પુનરાવર્તન કેન્દ્ર',
    notes: 'મારી નોંધો',
    achievements: 'સિદ્ધિઓ',
    settings: 'સેટિંગ્સ',
  },
  common: {
    ...EN.common,
    save: 'સાચવો',
    cancel: 'રદ કરો',
    submit: 'સબમિટ કરો',
    generate: 'બનાવો',
  },
};

const ML: TranslationBundle = {
  ...EN,
  tagline: 'പഠിക്കുക. മത്സരിക്കുക. മെച്ചപ്പെടുക. മികവ് നേടുക.',
  welcomeBack: 'വീണ്ടും സ്വാഗതം',
  freeForever: 'വിദ്യാർത്ഥികൾക്ക് 100% സൗജന്യം — ഫീസില്ല',
  dailyExamCta: 'ദൈനംദിന പരീക്ഷ',
  languageLabel: 'ഭാഷ',
  boardLabel: 'ബോർഡ്',
  classLabel: 'ക്ലാസ്',
  sectionLabel: 'ഡിവിഷൻ',
  nav: {
    ...EN.nav,
    dashboard: 'ഹോം ഡാഷ്‌ബോർഡ്',
    planner: 'സ്റ്റഡി പ്ലാനർ',
    syllabus: 'എന്റെ സിലബസ്',
    exams: 'ദൈനംദിന പരീക്ഷകൾ',
    results: 'എന്റെ ഫലങ്ങൾ',
    tutor: 'AI പഠന സഹായി',
    videos: 'AI വീഡിയോ ക്ലാസുകൾ',
    community: 'സ്കൂൾ സമൂഹം',
    leaderboards: 'ലീഡർബോർഡ്',
    revision: 'റിവിഷൻ കേന്ദ്രം',
    notes: 'എന്റെ നോട്ടുകൾ',
    achievements: 'നേട്ടങ്ങൾ',
    settings: 'സെറ്റിംഗ്സ്',
  },
  common: {
    ...EN.common,
    save: 'സേവ് ചെയ്യുക',
    cancel: 'റദ്ദാക്കുക',
    submit: 'സമർപ്പിക്കുക',
    generate: 'നിർമ്മിക്കുക',
  },
};

const PA: TranslationBundle = {
  ...EN,
  tagline: 'ਸਿੱਖੋ। ਮੁਕਾਬਲਾ ਕਰੋ। ਸੁਧਾਰੋ। ਸਫਲ ਬਣੋ।',
  welcomeBack: 'ਜੀ ਆਇਆਂ ਨੂੰ',
  freeForever: 'ਵਿਦਿਆਰਥੀਆਂ ਲਈ 100% ਮੁਫ਼ਤ — ਕੋਈ ਫ਼ੀਸ ਨਹੀਂ',
  dailyExamCta: 'ਰੋਜ਼ਾਨਾ ਪ੍ਰੀਖਿਆ',
  languageLabel: 'ਭਾਸ਼ਾ',
  boardLabel: 'ਬੋਰਡ',
  classLabel: 'ਜਮਾਤ',
  sectionLabel: 'ਸੈਕਸ਼ਨ',
  nav: {
    ...EN.nav,
    dashboard: 'ਮੁੱਖ ਡੈਸ਼ਬੋਰਡ',
    planner: 'ਸਟੱਡੀ ਪਲੈਨਰ',
    syllabus: 'ਮੇਰਾ ਸਿਲੇਬਸ',
    exams: 'ਰੋਜ਼ਾਨਾ ਪ੍ਰੀਖਿਆਵਾਂ',
    results: 'ਮੇਰੇ ਨਤੀਜੇ',
    tutor: 'AI ਸਟੱਡੀ ਸਾਥੀ',
    videos: 'AI ਟੀਚਿੰਗ ਵੀਡੀਓ',
    community: 'ਸਕੂਲ ਕਮਿਊਨਿਟੀ',
    leaderboards: 'ਲੀਡਰਬੋਰਡ',
    revision: 'ਰਿਵੀਜ਼ਨ ਸੈਂਟਰ',
    notes: 'ਮੇਰੇ ਨੋਟਸ',
    achievements: 'ਪ੍ਰਾਪਤੀਆਂ',
    settings: 'ਸੈਟਿੰਗਾਂ',
  },
  common: {
    ...EN.common,
    save: 'ਸੇਵ ਕਰੋ',
    cancel: 'ਰੱਦ ਕਰੋ',
    submit: 'ਜਮ੍ਹਾਂ ਕਰੋ',
    generate: 'ਬਣਾਓ',
  },
};

const OR: TranslationBundle = {
  ...EN,
  tagline: 'ଶିଖନ୍ତୁ। ପ୍ରତିଯୋଗିତା କରନ୍ତୁ। ଉନ୍ନତି କରନ୍ତୁ। ଶ୍ରେଷ୍ଠ ହୁଅନ୍ତୁ।',
  welcomeBack: 'ପୁନଃ ସ୍ୱାଗତ',
  freeForever: 'ଛାତ୍ରଛାତ୍ରୀଙ୍କ ପାଇଁ 100% ମାଗଣା — କୌଣସି ଦେୟ ନାହିଁ',
  dailyExamCta: 'ଦୈନିକ ପରୀକ୍ଷା',
  languageLabel: 'ଭାଷା',
  boardLabel: 'ବୋର୍ଡ',
  classLabel: 'ଶ୍ରେଣୀ',
  sectionLabel: 'ବିଭାଗ',
  nav: {
    ...EN.nav,
    dashboard: 'ହୋମ୍ ଡ୍ୟାସବୋର୍ଡ',
    planner: 'ଷ୍ଟଡି ପ୍ଲାନର୍',
    syllabus: 'ମୋ ପାଠ୍ୟକ୍ରମ',
    exams: 'ଦୈନିକ ପରୀକ୍ଷା',
    results: 'ମୋ ଫଳାଫଳ',
    tutor: 'AI ଅଧ୍ୟୟନ ସାଥୀ',
    videos: 'AI ଶିକ୍ଷଣ ଭିଡିଓ',
    community: 'ସ୍କୁଲ କମ୍ୟୁନିଟି',
    leaderboards: 'ଲିଡରବୋର୍ଡ',
    revision: 'ରିଭିଜନ୍ କେନ୍ଦ୍ର',
    notes: 'ମୋ ନୋଟ୍ସ',
    achievements: 'ସଫଳତା',
    settings: 'ସେଟିଂସ୍',
  },
  common: {
    ...EN.common,
    save: 'ସଂରକ୍ଷଣ କରନ୍ତୁ',
    cancel: 'ବାତିଲ୍ କରନ୍ତୁ',
    submit: 'ଦାଖଲ କରନ୍ତୁ',
    generate: 'ପ୍ରସ୍ତୁତ କରନ୍ତୁ',
  },
};

const BUNDLES: Record<SupportedLanguage, TranslationBundle> = {
  English: EN,
  Hindi: HI,
  Telugu: TE,
  Tamil: TA,
  Kannada: KN,
  Marathi: MR,
  Bengali: BN,
  Gujarati: GU,
  Malayalam: ML,
  Punjabi: PA,
  Odia: OR,
};

export function getTranslations(lang: SupportedLanguage): TranslationBundle {
  return BUNDLES[lang] || EN;
}
