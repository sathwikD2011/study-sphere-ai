import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Flame,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { postAiJson } from '../lib/aiClient';
import { playClickSound, playVictorySound } from '../lib/gameAudio';
import { computeExamCountdown, computeSubjectMasteryAnalysis } from '../lib/masteryEngine';
import {
  STUDIO_SPEECH_LANG_MAP,
  applyPitchPreservation,
  connectStudioVocalEnhancer,
  fetchStudioTtsEntry,
  selectNaturalBrowserVoice,
} from '../lib/studioAudio';
import { ViggiMascot, type ViggiMood } from './ViggiMascot';
import type {
  ChapterProgress,
  ExamRecord,
  NavSectionId,
  PublicProfile,
  StudyNote,
  StudyPlanItem,
  SubjectSyllabus,
  UserProfile,
} from '../types/studySphere';

interface ViggiCompanionProps {
  profile: UserProfile;
  activeSection: NavSectionId;
  syllabi?: SubjectSyllabus[];
  studyPlans: StudyPlanItem[];
  exams: ExamRecord[];
  notes?: StudyNote[];
  progressMap: Record<string, ChapterProgress>;
  leaderboard: PublicProfile[];
  onNavigate: (section: NavSectionId) => void;
  onTogglePlanTask: (task: StudyPlanItem) => Promise<void> | void;
  onQuickAskTutor: (subject: string, prompt: string) => void;
  onStartFastQuiz: (subject: string) => void;
}

type ViggiTab = 'guide' | 'talk' | 'tasks' | 'compete';

interface ViggiTalkBubble {
  id: string;
  role: 'user' | 'viggi';
  text: string;
}

const SPEED_PEP_LINES = [
  'Launch one focused 15-minute sprint right now — consistent daily mastery outperforms last-minute cramming.',
  'Lock onto one high-weightage concept, trace the derivation from first principles, and climb two ranks today.',
  'Pick a priority weak chapter, complete a precision 20-question drill, and lock in +30 XP.',
  'Aim Full, Get Full: verify your mastery by teaching each concept clearly without peeking at notes.',
  'Every top board ranker builds momentum one disciplined sprint at a time. Ready to overtake the next spot?',
];

const SECTION_TIPS: Partial<Record<NavSectionId, string>> = {
  dashboard: 'Check your pending blocks below, run a 15-minute sprint, and grab today’s Daily Exam XP!',
  planner: 'Break heavy chapters into 25–35 min slots. Tap done as soon as you finish to keep momentum high!',
  syllabus: 'Pick any weak topic and launch an HD Video or Teach-Back test to turn red chapters green!',
  exams: 'Pace yourself fast on MCQs first, then spend extra seconds checking units and formulas.',
  results: 'Mistakes are gold! Tap Ask AI Companion on any wrong answer so you never drop those marks again.',
  tutor: 'Type fast or upload a photo — even messy cursive or spelling mistakes are totally fine!',
  videos: 'Watch at 0.75x first, pause at the key equation, then answer the 3 check questions!',
  arena: 'Arena wins give huge XP! Challenge yourself and climb past classmates on the section board!',
  community: 'Share a helpful concept note with your section friends — top contributors earn extra XP!',
  leaderboards: 'Spot the scholar right above you and overtake their XP today with a fast quiz sprint!',
  revision: 'Use Teach-Back here to verify you truly understand — no rote memorisation!',
};

export const ViggiCompanion: React.FC<ViggiCompanionProps> = ({
  profile,
  activeSection,
  syllabi = [],
  studyPlans,
  exams,
  notes = [],
  progressMap,
  leaderboard,
  onNavigate,
  onTogglePlanTask,
  onQuickAskTutor,
  onStartFastQuiz,
}) => {
  const countdown = useMemo(
    () => computeExamCountdown(profile.targetExamDate, profile.targetExamName),
    [profile.targetExamDate, profile.targetExamName]
  );
  const mastery = useMemo(
    () =>
      computeSubjectMasteryAnalysis(
        syllabi,
        progressMap,
        exams,
        studyPlans,
        notes,
        profile.targetPercentage || 95
      ),
    [syllabi, progressMap, exams, studyPlans, notes, profile.targetPercentage]
  );
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ViggiTab>('guide');
  const [pepIdx, setPepIdx] = useState(0);
  const [quickPrompt, setQuickPrompt] = useState('');
  const [speechBubbleDismissed, setSpeechBubbleDismissed] = useState(false);

  // Talking Viggi Live Voice Mentor state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [voiceAutoSpeak, setVoiceAutoSpeak] = useState(true);
  const [talkInput, setTalkInput] = useState('');
  const [talkSending, setTalkSending] = useState(false);
  const [talkMessages, setTalkMessages] = useState<ViggiTalkBubble[]>([
    {
      id: 'viggi_welcome',
      role: 'viggi',
      text: `Hey ${profile.nickname || profile.displayName}! Tap the Mic or ask me anything out loud — I’m Viggi and I’ll talk you through concepts, tricks, or quick viva questions!`,
    },
  ]);
  const viggiAudioRef = useRef<HTMLAudioElement | null>(null);
  const viggiMicRef = useRef<{ stop: () => void } | null>(null);
  const talkScrollRef = useRef<HTMLDivElement | null>(null);

  // 15-Minute Speed Study Sprint Timer
  const [sprintRunning, setSprintRunning] = useState(false);
  const [sprintSecondsLeft, setSprintSecondsLeft] = useState(15 * 60);

  useEffect(() => {
    if (!sprintRunning) return;
    const id = window.setInterval(() => {
      setSprintSecondsLeft((prev) => {
        if (prev <= 1) {
          setSprintRunning(false);
          playVictorySound();
          return 15 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sprintRunning]);

  // Real task reminders from studyPlans + weak chapters + daily exam check
  const pendingTasks = useMemo(() => {
    const today = new Date();
    const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
      today.getDate()
    ).padStart(2, '0')}`;
    const pending = studyPlans.filter((t) => !t.completed);
    const prioritized = [...pending].sort((a, b) => {
      const aToday = a.date <= todayIso ? 0 : 1;
      const bToday = b.date <= todayIso ? 0 : 1;
      if (aToday !== bToday) return aToday - bToday;
      return `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`);
    });
    return prioritized.slice(0, 4);
  }, [studyPlans]);

  const weakChapters = useMemo(
    () => Object.values(progressMap).filter((p) => p.isWeak || p.understandingScore < 60).slice(0, 3),
    [progressMap]
  );

  // Competitive Leaderboard Standing
  const competitiveStats = useMemo(() => {
    const sorted = [...leaderboard].sort((a, b) => b.xp - a.xp);
    const myIdx = sorted.findIndex((p) => p.uid === profile.uid);
    const myRank = myIdx >= 0 ? myIdx + 1 : 1;
    const total = Math.max(1, sorted.length);
    const nextAbove = myIdx > 0 ? sorted[myIdx - 1] : null;
    const xpGap = nextAbove ? Math.max(5, nextAbove.xp - profile.xp) : 0;
    const rivalName = nextAbove ? nextAbove.nickname || nextAbove.displayName : null;
    return { myRank, total, xpGap, rivalName };
  }, [leaderboard, profile.uid, profile.xp]);

  const viggiMood: ViggiMood = useMemo(() => {
    if (sprintRunning) return 'sprint';
    if (activeTab === 'compete' || activeSection === 'arena' || activeSection === 'leaderboards') {
      return 'competitive';
    }
    if (activeTab === 'tasks' || pendingTasks.length > 0) return 'remind';
    if (activeTab === 'guide') return 'guiding';
    return 'idle';
  }, [sprintRunning, activeTab, activeSection, pendingTasks.length]);

  const currentTip = useMemo(() => {
    const heroName = profile.favoriteMovieCharacter?.trim();
    if (sprintRunning) {
      return heroName
        ? `${heroName} focus mode! Run fast, keep your eyes on one topic until Viggi’s sprint clock hits 00:00!`
        : 'Run fast, stay sharp! Keep your eyes on one topic until Viggi’s sprint clock hits 00:00!';
    }
    if ((!countdown.hasExamDate || !profile.syllabusConfirmed) && pepIdx === 0 && activeTab === 'guide') {
      return 'Quick check: enter your Exam Starting Date and confirm your exact board/class syllabus on Home or My Syllabus — I never guess dates for you!';
    }
    const countdownLabel = countdown.hasExamDate
      ? `${countdown.daysLeft}d left to ${countdown.examName}!`
      : 'Exam start date not set yet —';
    const lagging = mastery.laggingSubjects[0];
    if (lagging && pepIdx === 0 && activeTab === 'guide') {
      return `${countdownLabel} ${lagging.subject} is lagging (${lagging.readinessPct}% ready) — practice all subjects equally and boost ${
        lagging.weakConcepts[0] || lagging.nextPriorityChapters[0]
      } for ${mastery.targetPct}%+!`;
    }
    if (pendingTasks.length > 0 && activeTab === 'tasks') {
      const first = pendingTasks[0];
      return `Task alert! Finish "${first.chapterTitle}" (${first.subject}) next — ${first.durationMinutes}m focus sprint${
        countdown.hasExamDate ? ` (${countdown.daysLeft}d to exam)` : ''
      }!`;
    }
    if (activeTab === 'compete') {
      const heroBoost = heroName ? `${heroName} would never quit here — ` : '';
      return competitiveStats.rivalName
        ? `${heroBoost}You’re #${competitiveStats.myRank}! Only ${competitiveStats.xpGap} XP behind ${competitiveStats.rivalName} — balance every subject for ${mastery.targetPct}%+ and overtake them!`
        : `${heroBoost}You hold #1 with ${profile.xp} XP! Keep every subject at ${mastery.targetPct}%+${
            countdown.hasExamDate ? ` with ${countdown.daysLeft}d left` : ''
          }!`;
    }
    if (pepIdx > 0) {
      const basePep = SPEED_PEP_LINES[(pepIdx - 1) % SPEED_PEP_LINES.length];
      return heroName && pepIdx % 2 === 1
        ? `Channel ${heroName} energy! ${basePep}`
        : basePep;
    }
    return SECTION_TIPS[activeSection] || SPEED_PEP_LINES[0];
  }, [sprintRunning, profile.syllabusConfirmed, profile.favoriteMovieCharacter, mastery, countdown, pendingTasks, activeTab, competitiveStats, profile.xp, pepIdx, activeSection]);

  const stopViggiSpeech = useCallback(() => {
    if (viggiAudioRef.current) {
      viggiAudioRef.current.pause();
      viggiAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      stopViggiSpeech();
      try {
        viggiMicRef.current?.stop();
      } catch {
        // Ignore cleanup
      }
    };
  }, [stopViggiSpeech]);

  const speakViggiLine = useCallback(
    async (line: string) => {
      const clean = line
        .replace(/[#*_`>$]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 700);
      if (!clean) return;
      stopViggiSpeech();
      setIsSpeaking(true);

      try {
        const tts = await fetchStudioTtsEntry(clean, profile.preferredLanguage, 10_000, 'Puck');
        if (tts) {
          const audio = new Audio(tts.blobUrl);
          applyPitchPreservation(audio);
          const detach = connectStudioVocalEnhancer(audio);
          viggiAudioRef.current = audio;
          audio.onended = () => {
            detach();
            setIsSpeaking(false);
          };
          audio.onerror = () => {
            detach();
            setIsSpeaking(false);
          };
          await audio.play();
          return;
        }
      } catch {
        // Fall through to browser speech synthesis
      }

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const targetLang = STUDIO_SPEECH_LANG_MAP[profile.preferredLanguage] || 'en-IN';
          const utter = new SpeechSynthesisUtterance(clean);
          utter.lang = targetLang;
          utter.rate = 1.0;
          utter.pitch = 1.12;
          const voices = window.speechSynthesis.getVoices?.() || [];
          const bestVoice = selectNaturalBrowserVoice(voices, targetLang, 'Puck');
          if (bestVoice) utter.voice = bestVoice;
          utter.onend = () => setIsSpeaking(false);
          utter.onerror = () => setIsSpeaking(false);
          window.speechSynthesis.speak(utter);
          return;
        } catch {
          // Ignore browser speech edge error
        }
      }
      setIsSpeaking(false);
    },
    [profile.preferredLanguage, stopViggiSpeech]
  );

  const sendViggiTalkMessage = useCallback(
    async (rawPrompt: string) => {
      const prompt = rawPrompt.trim();
      if (!prompt || talkSending) return;
      setTalkInput('');
      setActiveTab('talk');
      const userBubble: ViggiTalkBubble = {
        id: `u_${Date.now()}`,
        role: 'user',
        text: prompt,
      };
      setTalkMessages((prev) => [...prev.slice(-10), userBubble]);
      setTalkSending(true);
      try {
        const urgentSub = mastery.mostUrgentSubject?.subject || profile.subjects[0] || 'Science';
        const res = await postAiJson<{ reply?: string }>('/api/ai/tutor', {
          message: `Speak directly as Viggi, the friendly futuristic alien mentor, in natural conversational spoken sentences (no markdown bullets or asterisks, max 3-4 short crisp sentences so it sounds great spoken aloud). Student asks: ${prompt}`,
          classLevel: profile.classLevel,
          board: profile.board,
          language: profile.preferredLanguage,
          subject: urgentSub,
          mode: 'explain',
          favoriteFilmIndustry: profile.favoriteFilmIndustry,
          favoriteMovieCharacter: profile.favoriteMovieCharacter,
          history: talkMessages.slice(-4).map((m) => ({
            role: m.role === 'user' ? 'user' : 'model',
            text: m.text,
          })),
        });
        const cleanReply = (res.reply || 'Let’s tackle this step by step together!')
          .replace(/[#*_`]/g, '')
          .trim();
        const viggiBubble: ViggiTalkBubble = {
          id: `v_${Date.now()}`,
          role: 'viggi',
          text: cleanReply,
        };
        setTalkMessages((prev) => [...prev.slice(-10), viggiBubble]);
        if (voiceAutoSpeak) {
          void speakViggiLine(cleanReply);
        }
      } catch {
        const fallback = `Signal hiccup! Still, remember for ${mastery.mostUrgentSubject?.subject || profile.subjects[0] || 'your next topic'}: focus on the core formula first and practice one solved problem now.`;
        setTalkMessages((prev) => [
          ...prev.slice(-10),
          { id: `v_err_${Date.now()}`, role: 'viggi', text: fallback },
        ]);
        if (voiceAutoSpeak) {
          void speakViggiLine(fallback);
        }
      } finally {
        setTalkSending(false);
        window.setTimeout(() => {
          if (talkScrollRef.current) {
            talkScrollRef.current.scrollTop = talkScrollRef.current.scrollHeight;
          }
        }, 60);
      }
    },
    [
      mastery.mostUrgentSubject?.subject,
      profile.board,
      profile.classLevel,
      profile.favoriteFilmIndustry,
      profile.favoriteMovieCharacter,
      profile.preferredLanguage,
      profile.subjects,
      speakViggiLine,
      talkMessages,
      talkSending,
      voiceAutoSpeak,
    ]
  );

  const toggleViggiMic = () => {
    if (isListeningMic) {
      try {
        viggiMicRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
      setIsListeningMic(false);
      return;
    }
    const winSpeech = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
    };
    const SpeechRec = winSpeech.SpeechRecognition || winSpeech.webkitSpeechRecognition;
    if (!SpeechRec) {
      setTalkMessages((prev) => [
        ...prev.slice(-10),
        {
          id: `v_nomic_${Date.now()}`,
          role: 'viggi',
          text: 'Browser microphone dictation is unavailable here—type below and I will still answer aloud!',
        },
      ]);
      return;
    }
    try {
      stopViggiSpeech();
      const rec = new SpeechRec();
      rec.lang = STUDIO_SPEECH_LANG_MAP[profile.preferredLanguage] || 'en-IN';
      rec.continuous = false;
      rec.interimResults = false;
      rec.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript?.trim();
        if (spoken) {
          void sendViggiTalkMessage(spoken);
        }
      };
      rec.onerror = () => setIsListeningMic(false);
      rec.onend = () => {
        viggiMicRef.current = null;
        setIsListeningMic(false);
      };
      viggiMicRef.current = rec;
      setIsListeningMic(true);
      rec.start();
    } catch {
      setIsListeningMic(false);
    }
  };

  const handleSubmitQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickPrompt.trim();
    if (!trimmed) return;
    playClickSound();
    setQuickPrompt('');
    setOpen(false);
    onQuickAskTutor(mastery.mostUrgentSubject?.subject || profile.subjects[0] || 'Science', trimmed);
  };

  const sprintMins = String(Math.floor(sprintSecondsLeft / 60)).padStart(2, '0');
  const sprintSecs = String(sprintSecondsLeft % 60).padStart(2, '0');
  const urgentSubject = mastery.mostUrgentSubject?.subject || profile.subjects[0] || 'Science';

  const teaserLine = useMemo(() => {
    const heroName = profile.favoriteMovieCharacter?.trim();
    if (sprintRunning) return `Sprint ${sprintMins}:${sprintSecs} · Keep going!`;
    if (!countdown.hasExamDate) return 'Set your Exam Starting Date & syllabus!';
    if (mastery.laggingSubjects.length > 0) {
      return `${countdown.daysLeft}d left · Balance ${mastery.laggingSubjects[0].subject} for ${mastery.targetPct}%+!`;
    }
    if (pendingTasks.length > 0) {
      return `${countdown.daysLeft}d to exam · ${pendingTasks.length} task${pendingTasks.length > 1 ? 's' : ''} due!`;
    }
    if (competitiveStats.rivalName) {
      return `#${competitiveStats.myRank} · ${competitiveStats.xpGap} XP to beat ${competitiveStats.rivalName}!`;
    }
    return heroName
      ? `${heroName} mode · ${countdown.daysLeft}d left for ${mastery.targetPct}%+!`
      : `${countdown.daysLeft}d left · Aim ${mastery.targetPct}%+ every subject!`;
  }, [sprintRunning, sprintMins, sprintSecs, profile.favoriteMovieCharacter, mastery, countdown.hasExamDate, countdown.daysLeft, pendingTasks.length, competitiveStats]);

  return (
    <div className="fixed right-3 bottom-16 lg:right-6 lg:bottom-6 z-40 flex flex-col items-end gap-2 no-print">
      {/* Expanded Viggi Interactive Drawer */}
      {open && (
        <section
          aria-label="Viggi the Alien AI Mentor"
          className="w-[min(calc(100vw-1.5rem),370px)] max-h-[75dvh] flex flex-col rounded-2xl border border-sky-500/40 bg-white/95 dark:bg-[#081024]/95 backdrop-blur-xl shadow-2xl overflow-hidden ss-pop"
        >
          {/* Header with Futuristic Viggi the Alien */}
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-emerald-500/12 via-sky-500/10 to-indigo-500/12 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-slate-950 border border-emerald-400/50 flex items-center justify-center shrink-0">
                <ViggiMascot mood={viggiMood} size={44} talking={isSpeaking} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                    Viggi · AI Alien Mentor
                  </h2>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap tabular-nums">
                    · {isSpeaking ? 'Speaking' : `${profile.streakDays}d streak`}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Talking Voice Mentor · Sprint Coach · Analytics
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => (isSpeaking ? stopViggiSpeech() : void speakViggiLine(currentTip))}
                title={isSpeaking ? 'Stop Viggi speaking' : 'Hear Viggi speak'}
                aria-label={isSpeaking ? 'Stop Viggi speaking' : 'Hear Viggi speak'}
                className={`min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border cursor-pointer ${
                  isSpeaking
                    ? 'border-rose-500/50 bg-rose-500/15 text-rose-500'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-emerald-500" />}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Viggi"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Segmented Tab Controls */}
          <div className="px-3 pt-2.5 pb-1.5 grid grid-cols-4 gap-1 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`min-h-[36px] rounded-lg px-1.5 py-1.5 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                activeTab === 'guide'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-3 h-3 shrink-0" />
              Guide
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('talk')}
              className={`min-h-[36px] rounded-lg px-1.5 py-1.5 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                activeTab === 'talk'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              <Mic className="w-3 h-3 shrink-0" />
              Talk
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tasks')}
              className={`min-h-[36px] rounded-lg px-1.5 py-1.5 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                activeTab === 'tasks'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              <Timer className="w-3 h-3 shrink-0" />
              Tasks ({pendingTasks.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('compete')}
              className={`min-h-[36px] rounded-lg px-1.5 py-1.5 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                activeTab === 'compete'
                  ? 'bg-amber-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              <Trophy className="w-3 h-3 shrink-0" />
              Rank
            </button>
          </div>

          {/* Scrollable Tab Body */}
          <div className="p-3.5 space-y-3 overflow-y-auto text-xs">
            {/* Live Viggi Speech Guidance Box */}
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 space-y-2">
              <p className="text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
                {currentTip}
              </p>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setPepIdx((n) => n + 1);
                  }}
                  className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                >
                  Next Energy Boost
                </button>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  Lv.{profile.level} · {profile.xp} XP
                </span>
              </div>
            </div>

            {activeTab === 'guide' && (
              <>
                <form onSubmit={handleSubmitQuickAsk} className="space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    Ask Viggi anything (jumps right into AI Doubt Tutor):
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={quickPrompt}
                      onChange={(e) => setQuickPrompt(e.target.value)}
                      placeholder="e.g., Explain Ohm's law or solve a doubt..."
                      className="flex-1 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      aria-label="Ask Viggi"
                      className="min-h-[40px] min-w-[40px] rounded-xl ss-btn-primary flex items-center justify-center cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>

                <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/8 px-3 py-2 flex items-center justify-between gap-2 text-[11px] tabular-nums">
                  <span className="font-semibold text-indigo-700 dark:text-indigo-200 truncate">
                    {countdown.hasExamDate
                      ? `${countdown.daysLeft}d left · ${countdown.examName}`
                      : 'Set Exam Start Date'}
                  </span>
                  <span className="text-slate-600 dark:text-slate-300 shrink-0">
                    Equity {mastery.equityScorePct}% · Goal {mastery.targetPct}%+
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onStartFastQuiz(urgentSubject);
                    }}
                    className="min-h-[40px] rounded-xl border border-indigo-500/35 bg-indigo-500/10 px-2.5 py-2 font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    Quiz {urgentSubject.slice(0, 10)}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onNavigate('videos');
                    }}
                    className="min-h-[40px] rounded-xl border border-sky-500/35 bg-sky-500/10 px-2.5 py-2 font-semibold text-sky-700 dark:text-sky-200 hover:bg-sky-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    HD Video Lesson
                  </button>
                </div>

                {weakChapters.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Viggi noticed chapters to boost:
                    </div>
                    {weakChapters.map((wc) => (
                      <button
                        key={wc.chapterId}
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          onNavigate('revision');
                        }}
                        className="w-full text-left rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 flex items-center justify-between gap-2 hover:bg-amber-500/15 cursor-pointer"
                      >
                        <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                          {wc.subject} · {wc.chapterTitle}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === 'talk' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-300">
                    Two-Way Voice Chat with Viggi
                  </span>
                  <button
                    type="button"
                    onClick={() => setVoiceAutoSpeak((v) => !v)}
                    className={`min-h-[30px] px-2 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                      voiceAutoSpeak
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-300 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    {voiceAutoSpeak ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                    {voiceAutoSpeak ? 'Auto-Speak On' : 'Muted'}
                  </button>
                </div>

                {/* Live Voice Conversation Feed */}
                <div
                  ref={talkScrollRef}
                  className="max-h-44 overflow-y-auto space-y-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 p-2.5"
                >
                  {talkMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-xl px-2.5 py-2 text-[11px] leading-relaxed ${
                        msg.role === 'user'
                          ? 'ml-6 bg-indigo-600 text-white'
                          : 'mr-4 bg-white dark:bg-slate-800 border border-emerald-500/30 text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      <div>{msg.text}</div>
                      {msg.role === 'viggi' && (
                        <button
                          type="button"
                          onClick={() => void speakViggiLine(msg.text)}
                          className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-300 hover:underline cursor-pointer"
                        >
                          <Volume2 className="w-3 h-3" />
                          Speak Aloud
                        </button>
                      )}
                    </div>
                  ))}
                  {talkSending && (
                    <div className="mr-4 rounded-xl bg-white dark:bg-slate-800 border border-sky-500/30 px-2.5 py-2 text-[11px] text-sky-600 dark:text-sky-300">
                      Viggi is thinking of a crisp spoken reply...
                    </div>
                  )}
                </div>

                {/* Quick Voice Prompts */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'Pep Talk', prompt: 'Give me a fun 15-second motivational boost to focus right now!' },
                    { label: 'Viva Quiz Me', prompt: `Ask me 1 quick viva oral question from my ${urgentSubject} syllabus.` },
                    { label: 'Memory Trick', prompt: `Share 1 super memorable trick for ${urgentSubject}.` },
                  ].map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      disabled={talkSending}
                      onClick={() => void sendViggiTalkMessage(chip.prompt)}
                      className="min-h-[32px] px-2.5 py-1 rounded-lg border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20 text-[11px] font-semibold text-sky-700 dark:text-sky-200 cursor-pointer disabled:opacity-50"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                {/* Speak or Type Bar */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleViggiMic}
                    aria-label={isListeningMic ? 'Stop listening' : 'Speak to Viggi'}
                    className={`min-h-[42px] px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer shrink-0 transition-colors ${
                      isListeningMic
                        ? 'bg-rose-600 text-white'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    {isListeningMic ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{isListeningMic ? 'Listening...' : 'Speak'}</span>
                  </button>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void sendViggiTalkMessage(talkInput);
                    }}
                    className="flex-1 flex items-center gap-1.5"
                  >
                    <input
                      type="text"
                      value={talkInput}
                      onChange={(e) => setTalkInput(e.target.value)}
                      placeholder="Ask Viggi out loud or type..."
                      className="flex-1 min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      disabled={talkSending || !talkInput.trim()}
                      aria-label="Send voice chat to Viggi"
                      className="min-h-[42px] min-w-[42px] rounded-xl ss-btn-primary flex items-center justify-center cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              </div>
            )}

            {activeTab === 'tasks' && (
              <div className="space-y-2.5">
                {pendingTasks.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-center space-y-2">
                    <p className="text-slate-600 dark:text-slate-300">
                      All scheduled blocks are done! Keep running ahead by scheduling your next revision block or taking a Daily Exam.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onNavigate('planner');
                      }}
                      className="min-h-[38px] rounded-lg bg-indigo-600 px-3 py-1.5 text-white font-semibold hover:bg-indigo-500 cursor-pointer"
                    >
                      Open Study Planner
                    </button>
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {pendingTasks.map((task) => (
                      <li
                        key={task.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 dark:text-white truncate">
                            {task.chapterTitle}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {task.subject} · {task.date} {task.startTime} · {task.durationMinutes}m
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            playVictorySound();
                            void onTogglePlanTask(task);
                          }}
                          className="min-h-[34px] shrink-0 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Done
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {exams.length === 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onNavigate('exams');
                    }}
                    className="w-full min-h-[38px] rounded-xl ss-btn-primary px-3 py-2 font-semibold cursor-pointer"
                  >
                    Take Today’s Daily Exam Now
                  </button>
                )}
              </div>
            )}

            {activeTab === 'compete' && (
              <div className="space-y-3">
                {/* 15-Minute Speed Run Sprint Coach */}
                <div className="rounded-xl border border-sky-500/35 bg-sky-500/10 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sky-700 dark:text-sky-200 flex items-center gap-1.5">
                      <Timer className="w-4 h-4" />
                      Viggi 15-Min Study Sprint
                    </span>
                    <span className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
                      {sprintMins}:{sprintSecs}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Run faster than yesterday! Finish 1 chapter concept or 20 questions before the timer hits zero.
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setSprintRunning((r) => !r);
                      }}
                      className="flex-1 min-h-[38px] rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-500 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {sprintRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {sprintRunning ? 'Pause Sprint' : 'Start Fast Sprint'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSprintRunning(false);
                        setSprintSecondsLeft(15 * 60);
                      }}
                      aria-label="Reset sprint timer"
                      className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Competitive Leaderboard Gap Box */}
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-amber-700 dark:text-amber-300">
                    <span>Rank #{competitiveStats.myRank} of {competitiveStats.total}</span>
                    <span className="font-mono tabular-nums">{profile.xp} XP</span>
                  </div>
                  <p className="text-[11px] text-slate-700 dark:text-slate-200">
                    {competitiveStats.rivalName
                      ? `Beat ${competitiveStats.rivalName} with just +${competitiveStats.xpGap} XP! One Arena win or Daily Quiz puts you ahead.`
                      : 'You are leading the board! Stay fast so nobody catches your XP crown.'}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onNavigate('arena');
                      }}
                      className="min-h-[38px] rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-500 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Swords className="w-3.5 h-3.5" />
                      Game Arena
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onNavigate('leaderboards');
                      }}
                      className="min-h-[38px] rounded-lg border border-amber-500/40 text-amber-700 dark:text-amber-200 font-semibold hover:bg-amber-500/15 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      Leaderboard
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Minimized Viggi Telemetry Nudge */}
      {!open && !speechBubbleDismissed && (
        <div className="hidden sm:flex items-center gap-2 max-w-[270px] rounded-2xl border border-sky-500/40 bg-white/92 dark:bg-[#070E23]/94 backdrop-blur-md px-3 py-2 shadow-lg">
          <button
            type="button"
            onClick={() => {
              playClickSound();
              setOpen(true);
            }}
            className="text-left text-[11px] font-medium text-slate-800 dark:text-slate-100 leading-snug cursor-pointer"
          >
            <span className="font-bold text-sky-600 dark:text-sky-400">Viggi AI: </span>
            {teaserLine}
          </button>
          <button
            type="button"
            onClick={() => setSpeechBubbleDismissed(true)}
            aria-label="Hide Viggi tip"
            className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Compact Viggi Neural Orb Button */}
      <button
        type="button"
        onClick={() => {
          playClickSound();
          setOpen((v) => !v);
        }}
        aria-label="Open Viggi the Alien AI Mentor"
        className="relative group flex items-center gap-2 rounded-2xl border border-emerald-400/55 bg-slate-950/95 p-1.5 sm:pr-3.5 shadow-[0_14px_34px_-10px_rgba(16,185,129,0.48)] hover:border-sky-300 transition-all cursor-pointer"
      >
        <div className="w-11 h-11 rounded-xl bg-slate-900 flex items-center justify-center">
          <ViggiMascot mood={viggiMood} size={42} talking={isSpeaking} />
        </div>
        <div className="hidden sm:block text-left pr-0.5">
          <div className="text-xs font-bold text-white leading-none tracking-tight">
            {isSpeaking ? 'Viggi Talking...' : 'Talk to Viggi'}
          </div>
          <div className="text-[10px] text-emerald-300 font-medium mt-0.5 tabular-nums">
            {sprintRunning ? `${sprintMins}:${sprintSecs}` : pendingTasks.length > 0 ? `${pendingTasks.length} tasks` : 'Voice AI Mentor'}
          </div>
        </div>
        {(pendingTasks.length > 0 || sprintRunning) && (
          <span className="sm:hidden absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold flex items-center justify-center tabular-nums">
            {sprintRunning ? '⏱' : pendingTasks.length}
          </span>
        )}
      </button>
    </div>
  );
};
