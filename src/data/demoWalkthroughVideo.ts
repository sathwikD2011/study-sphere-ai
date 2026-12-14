import type { VideoLesson } from '../types/studySphere';

export const DEMO_WALKTHROUGH_TOPIC = {
  subject: 'Study Sphere Guide',
  chapter: 'Demo Class Walkthrough',
  concept: 'How to use Study Sphere — Daily Exams, AI Tutor, Videos & Section Chat',
};

export const DEMO_WALKTHROUGH_LESSON: VideoLesson = {
  title: 'How to Use Study Sphere — Complete Demo Class AI Guide',
  durationLabel: '~2.5 mins · 5 Guided Scenes',
  simpleSummary:
    'A calm, step-by-step walkthrough showing how to take daily quizzes, grade handwritten notebook photos, ask the AI Tutor, watch free concept videos in any language, chat with section friends, and sign in to save your progress.',
  realLifeExample:
    'Think of Study Sphere as your personal study desk, AI private tutor, and classroom study group combined in one free app — ready 24/7 on phone or laptop.',
  scenes: [
    {
      sceneNumber: 1,
      heading: 'Welcome & Home Dashboard',
      durationSeconds: 30,
      visualType: 'orbit',
      keyEquationOrRule: 'Home -> Daily 2 Chapters + XP + Study Reminders',
      diagramLabels: ['2 Daily Chapters', 'Study Streak & XP', 'Bottom Phone Tabs'],
      teachingSteps: [
        'Start on your Home Dashboard to see today’s recommended 2 chapters per subject and your XP level.',
        'On a phone, use the bottom bar to jump quickly between Home, Exams, AI Tutor, Chat, and More.',
        'Tap the Bell icon in the top bar anytime to turn on study reminders and daily notifications.',
      ],
      analogyNote: 'Just like opening your school diary each morning, the Home screen shows your exact plan for today.',
      narrationScript:
        'Welcome to Study Sphere Demo Class! Start on your Home Dashboard to see today’s recommended two chapters per subject. On your phone, tap the bottom bar to switch between Home, Exams, AI Tutor, Chat, and More in one thumb tap.',
      onScreenBullet: 'Home Dashboard shows today’s 2 chapters, XP level, and quick launch buttons.',
    },
    {
      sceneNumber: 2,
      heading: 'Daily Exams & Handwritten Grading',
      durationSeconds: 32,
      visualType: 'flow',
      keyEquationOrRule: '20-Q Quiz (Instant) OR Upload Answer Photos (20+/day)',
      diagramLabels: ['Pick Subject & Mode', 'Answer or Upload Photos', 'Step-by-Step Marks'],
      teachingSteps: [
        'Tap Exam in the top bar (or 20-Q Quiz on Home) to start a 20-question interactive quiz with instant arcade feedback.',
        'For written board practice, choose Written Paper mode and upload photos of your handwritten notebook sheets.',
        'Gemini AI reads every handwriting style and printed font, giving step-by-step marks within minutes.',
      ],
      analogyNote: 'Like having an attentive teacher check every line of your notebook right after you finish writing.',
      narrationScript:
        'Next, tap Daily Exam at the top. You can take a twenty question interactive quiz for instant scoring, or upload photos of your handwritten notebook answers. Our free AI reads every handwriting style and grades each step accurately.',
      onScreenBullet: 'Take 20-Q Quizzes or upload 20+ handwritten notebook photos/day for step marking.',
    },
    {
      sceneNumber: 3,
      heading: 'AI Tutor & Multilingual Videos',
      durationSeconds: 32,
      visualType: 'prism',
      keyEquationOrRule: 'Type · Camera Photo · Voice · Free Animated Videos',
      diagramLabels: ['Snap Textbook Photo', 'Ask by Voice or Text', 'Hindi / Telugu / English Videos'],
      teachingSteps: [
        'Open AI Tutor to ask doubts by typing, speaking with Voice Command, or taking a photo of any textbook question.',
        'Every question you ask is saved in the Asked tab so you can revise it before exams.',
        'Open AI Video Explanations to generate animated concept videos and slow voice narration in Hindi, Telugu, English, Tamil, and more.',
      ],
      analogyNote: 'Whenever a textbook paragraph feels confusing, switch to an animated video in your own language.',
      narrationScript:
        'Stuck on a tricky question? Open AI Tutor to snap a photo of the problem, speak using Voice Command, or type your doubt. You can also open AI Video Explanations to watch animated lessons in Hindi, Telugu, English, or any supported language.',
      onScreenBullet: 'Ask doubts via text, photo, or voice — and play concept videos in 11 Indian languages.',
    },
    {
      sceneNumber: 4,
      heading: 'Section Chat, Arena & Notes',
      durationSeconds: 28,
      visualType: 'balance',
      keyEquationOrRule: 'Same-Section Chat + Study Game Arena + Offline Sync',
      diagramLabels: ['Section Friends Chat', 'Game Arena Bosses', 'Offline Auto-Sync'],
      teachingSteps: [
        'Tap Chat to message friends in your exact Class and Section, share homework tips, and optionally add a profile photo.',
        'Play Study Game Arena for Boss Battles, Fact-or-Myth sprints, and Memory Match quests to earn bonus XP.',
        'Even if your internet disconnects, progress queues safely offline and syncs automatically once you are back online.',
      ],
      analogyNote: 'Study together like a friendly classroom study table while keeping progress safe even offline.',
      narrationScript:
        'Open Chat to talk with friends in your class and section, and optionally upload a profile picture so classmates recognize you. Need a fun revision break? Play Study Game Arena for boss battles and sprints.',
      onScreenBullet: 'Message section classmates, battle AI bosses in Game Arena, and study offline safely.',
    },
    {
      sceneNumber: 5,
      heading: 'Sign In Anytime to Save Everything',
      durationSeconds: 26,
      visualType: 'wave',
      keyEquationOrRule: 'Top Bar -> Daily Exam -> Sign In (Save Forever Free)',
      diagramLabels: ['Explore Demo Freely', 'Tap Sign In at Top', 'Sync Across Devices'],
      teachingSteps: [
        'Demo Class lets you explore every feature freely before creating an account.',
        'When you are ready to save your real progress, streaks, notes, and school leaderboard rank, tap Sign In in the top bar right after Exam.',
        'Choose your real Class, Board, School, and Section once — and Study Sphere stays 100% free forever.',
      ],
      analogyNote: 'Demo Class is your test drive; signing in turns it into your permanent personal study room.',
      narrationScript:
        'When you are ready to save your progress across devices, simply tap the Sign In button at the top right next to Daily Exam. Select your real class, board, and section once, and enjoy Study Sphere completely free forever!',
      onScreenBullet: 'Tap Sign In right after Daily Exam at the top anytime to save your real progress.',
    },
  ],
  followUpQuestions: [
    {
      question: 'Where do you tap in Demo Class when you are ready to sign in with Google and save your real progress?',
      options: [
        'The Sign In button in the top bar right after Daily Exam',
        'Only after deleting the app',
        'You must finish 100 chapters first',
        'Sign in is paid only',
      ],
      correctAnswer: 'The Sign In button in the top bar right after Daily Exam',
      explanation: 'You can tap the Sign In button right after Daily Exam in the top bar (or inside the More menu) anytime.',
    },
    {
      question: 'How can you ask a question or check answers in Study Sphere?',
      options: [
        'Type, use Voice Command, or upload photos of textbook questions & handwritten sheets',
        'Only by typing English essays',
        'Only on desktop computers',
        'Only once per month',
      ],
      correctAnswer: 'Type, use Voice Command, or upload photos of textbook questions & handwritten sheets',
      explanation: 'Study Sphere supports typing, camera/gallery photos, voice commands, and 20+ free handwritten sheet photos per day.',
    },
  ],
};
