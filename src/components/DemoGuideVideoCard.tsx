import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Globe,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DEMO_WALKTHROUGH_LESSON } from '../data/demoWalkthroughVideo';
import { LANGUAGE_OPTIONS } from '../data/verifiedSyllabi';
import { postAiJson } from '../lib/aiClient';
import {
  STUDIO_AI_VOICES,
  STUDIO_SPEECH_LANG_MAP,
  applyPitchPreservation,
  connectStudioVocalEnhancer,
  fetchStudioTtsEntry,
  getStudioVoiceOption,
  prefetchStudioTts,
  selectNaturalBrowserVoice,
  type StudioVoiceId,
} from '../lib/studioAudio';
import { StudioVideoCanvas } from './StudioVideoCanvas';
import type { SupportedLanguage, VideoLesson } from '../types/studySphere';

interface DemoGuideVideoCardProps {
  preferredLanguage: SupportedLanguage;
  classLevel: string;
  board: string;
  onOpenFullVideoStudio?: () => void;
}

const SPEECH_LANG_MAP: Record<SupportedLanguage, string> = {
  English: 'en-IN',
  Hindi: 'hi-IN',
  Telugu: 'te-IN',
  Tamil: 'ta-IN',
  Kannada: 'kn-IN',
  Marathi: 'mr-IN',
  Bengali: 'bn-IN',
  Gujarati: 'gu-IN',
  Malayalam: 'ml-IN',
  Punjabi: 'pa-IN',
  Odia: 'or-IN',
};

export const DemoGuideVideoCard: React.FC<DemoGuideVideoCardProps> = ({
  preferredLanguage,
  classLevel,
  board,
  onOpenFullVideoStudio,
}) => {
  const [language, setLanguage] = useState<SupportedLanguage>(preferredLanguage);
  const [lesson, setLesson] = useState<VideoLesson>(DEMO_WALKTHROUGH_LESSON);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(0.85);
  const [voiceName, setVoiceName] = useState<StudioVoiceId>('Kore');
  const [loadingLang, setLoadingLang] = useState(false);
  const [statusText, setStatusText] = useState('Tap Play AI Guide for a 2-minute narrated tour');
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCleanupRef = useRef<(() => void) | null>(null);
  const timerRef = useRef<number | null>(null);
  const tokenRef = useRef(0);

  const stopAudio = () => {
    tokenRef.current += 1;
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (audioCleanupRef.current) {
      audioCleanupRef.current();
      audioCleanupRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  useEffect(() => () => stopAudio(), []);

  useEffect(() => {
    setLanguage(preferredLanguage);
  }, [preferredLanguage]);

  const currentScene = lesson.scenes[sceneIdx] || lesson.scenes[0];
  const steps = currentScene.teachingSteps || [currentScene.onScreenBullet];

  useEffect(() => {
    setActiveStepIdx(0);
    if (!playing || steps.length <= 1) return;
    const msPerStep = Math.max(2500, Math.round(4200 / speed));
    const interval = window.setInterval(() => {
      setActiveStepIdx((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, msPerStep);
    return () => window.clearInterval(interval);
  }, [playing, sceneIdx, speed, steps.length]);

  const playScene = async (
    idx: number,
    targetLesson: VideoLesson,
    targetLang: SupportedLanguage,
    pace: number,
    activeVoice: StudioVoiceId = voiceName
  ) => {
    const sc = targetLesson.scenes[idx];
    if (!sc) return;
    stopAudio();
    const myToken = tokenRef.current;

    const advanceNext = () => {
      if (tokenRef.current !== myToken) return;
      if (idx < targetLesson.scenes.length - 1) {
        timerRef.current = window.setTimeout(() => {
          if (tokenRef.current !== myToken) return;
          const next = idx + 1;
          setSceneIdx(next);
          void playScene(next, targetLesson, targetLang, pace, activeVoice);
        }, 1200);
      } else {
        setPlaying(false);
        setStatusText('Walkthrough complete — explore any tab or tap Sign In at the top!');
      }
    };

    if (muted) {
      setStatusText(`Scene ${idx + 1}/${targetLesson.scenes.length} · Silent captions mode`);
      timerRef.current = window.setTimeout(advanceNext, Math.max(5000, Math.round((steps.length * 4000) / pace)));
      return;
    }

    setStatusText(`Loading ${targetLang} (${activeVoice}) HD voice (${pace}x)...`);
    const nextScene = targetLesson.scenes[idx + 1];
    if (nextScene) {
      prefetchStudioTts(nextScene.narrationScript, targetLang, activeVoice);
    }

    try {
      const ttsEntry = await fetchStudioTtsEntry(sc.narrationScript, targetLang, 12_000, activeVoice);
      if (tokenRef.current !== myToken) return;
      if (ttsEntry) {
        const audio = new Audio(ttsEntry.blobUrl);
        audio.playbackRate = pace;
        applyPitchPreservation(audio);
        audioCleanupRef.current = connectStudioVocalEnhancer(audio);
        audioRef.current = audio;
        setStatusText(`Playing ${targetLang} · ${activeVoice} Voice · Scene ${idx + 1}/${targetLesson.scenes.length}`);
        audio.onended = advanceNext;
        await audio.play();
        return;
      }
    } catch {
      // Fallback to crisp browser SpeechSynthesis
    }

    if (tokenRef.current !== myToken) return;
    const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
    if (canSpeak) {
      const targetCode = SPEECH_LANG_MAP[targetLang] || STUDIO_SPEECH_LANG_MAP[targetLang] || 'en-IN';
      setStatusText(`Playing ${targetLang} (${activeVoice}) guide · Scene ${idx + 1}/${targetLesson.scenes.length}`);
      const utter = new SpeechSynthesisUtterance(sc.narrationScript);
      utter.lang = targetCode;
      utter.rate = Math.max(0.78, Math.min(1.08, pace));
      utter.pitch = getStudioVoiceOption(activeVoice).pitchHint;
      const voices = window.speechSynthesis.getVoices?.() || [];
      const match = selectNaturalBrowserVoice(voices, targetCode, activeVoice);
      if (match) utter.voice = match;
      utter.onend = advanceNext;
      window.speechSynthesis.speak(utter);
    } else {
      setStatusText(`Scene ${idx + 1}/${targetLesson.scenes.length} · Follow the steps below`);
      timerRef.current = window.setTimeout(advanceNext, 8000);
    }
  };

  const handleTogglePlay = () => {
    if (playing) {
      stopAudio();
      setPlaying(false);
      setStatusText('Paused');
    } else {
      setPlaying(true);
      void playScene(sceneIdx, lesson, language, speed, voiceName);
    }
  };

  const handleLanguageSwitch = async (nextLang: SupportedLanguage) => {
    setLanguage(nextLang);
    stopAudio();
    setPlaying(false);
    if (nextLang === 'English') {
      setLesson(DEMO_WALKTHROUGH_LESSON);
      setSceneIdx(0);
      setStatusText('Loaded English AI Walkthrough Guide — tap Play AI Guide.');
      return;
    }
    setLoadingLang(true);
    setStatusText(`Generating AI App Guide in ${nextLang}...`);
    try {
      const translated = await postAiJson<VideoLesson>('/api/ai/video-lesson', {
        subject: 'Study Sphere App Guide',
        chapter: 'How to Use Study Sphere Demo Class',
        concept:
          'Step-by-step guide to using Study Sphere: Home Dashboard, Daily 20-Question Quizzes, Handwritten Photo Grading, AI Doubt Tutor, Animated Videos, Friends Section Chat, and Sign In button at the top bar.',
        classLevel,
        board,
        language: nextLang,
      });
      setLesson(translated);
      setSceneIdx(0);
      setStatusText(`Ready in ${nextLang} — tap Play AI Guide to listen!`);
    } catch {
      setLesson(DEMO_WALKTHROUGH_LESSON);
      setStatusText(`Using guided captions — tap Play AI Guide for ${nextLang} voice narration.`);
    } finally {
      setLoadingLang(false);
    }
  };

  return (
    <section className="ss-glass-panel rounded-2xl p-4 sm:p-6 space-y-4 border border-indigo-500/30">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Demo Class Quick Tour · Free AI Narrated Video ({lesson.scenes.length} Scenes)
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            How to Use Study Sphere — AI Video Guide
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Choose walkthrough AI voice"
            value={voiceName}
            onChange={(e) => {
              const nextVoice = e.target.value as StudioVoiceId;
              setVoiceName(nextVoice);
              if (playing) {
                void playScene(sceneIdx, lesson, language, speed, nextVoice);
              }
            }}
            className="min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            {STUDIO_AI_VOICES.map((v) => (
              <option key={v.id} value={v.id}>
                Voice: {v.label}
              </option>
            ))}
          </select>
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-2.5 py-1.5">
            <Globe className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <select
              aria-label="Choose walkthrough video language"
              value={language}
              disabled={loadingLang}
              onChange={(e) => void handleLanguageSwitch(e.target.value as SupportedLanguage)}
              className="bg-transparent text-xs font-medium text-slate-800 dark:text-slate-100 cursor-pointer focus:outline-none"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-white dark:bg-slate-900">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          {onOpenFullVideoStudio && (
            <button
              type="button"
              onClick={onOpenFullVideoStudio}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20 cursor-pointer whitespace-nowrap"
            >
              <Film className="w-3.5 h-3.5" />
              Full Video Studio
            </button>
          )}
        </div>
      </div>

      {/* Scene Timeline Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {lesson.scenes.map((sc, idx) => (
          <button
            key={sc.sceneNumber}
            type="button"
            onClick={() => {
              stopAudio();
              setSceneIdx(idx);
              if (playing) {
                void playScene(idx, lesson, language, speed);
              }
            }}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              idx === sceneIdx
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {idx + 1}. {sc.heading}
          </button>
        ))}
      </div>

      {/* HD 60fps AI Video Stage + Live Caption */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-6">
          <StudioVideoCanvas
            visualType={currentScene.visualType}
            labels={currentScene.diagramLabels}
            equation={currentScene.keyEquationOrRule}
            activeCaption={steps[activeStepIdx] || currentScene.onScreenBullet}
            sceneHeading={currentScene.heading}
            sceneIndex={sceneIdx}
            totalScenes={lesson.scenes.length}
            playing={playing}
            compact
          />
        </div>

        <div className="lg:col-span-6 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                Scene {sceneIdx + 1} of {lesson.scenes.length} · {currentScene.heading}
              </span>
              {currentScene.keyEquationOrRule && (
                <span className="hidden sm:inline font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {currentScene.keyEquationOrRule}
                </span>
              )}
            </div>

            <ol className="space-y-1.5">
              {steps.map((step, idx) => (
                <li
                  key={idx}
                  onClick={() => setActiveStepIdx(idx)}
                  className={`rounded-xl border px-3 py-2 text-xs leading-relaxed cursor-pointer transition-colors ${
                    playing && idx === activeStepIdx
                      ? 'border-indigo-500 bg-indigo-500/12 text-slate-900 dark:text-white font-medium'
                      : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="font-bold text-indigo-600 dark:text-indigo-400 mr-1.5">{idx + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          {/* Player Controls */}
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={sceneIdx === 0}
                onClick={() => {
                  stopAudio();
                  setPlaying(false);
                  setSceneIdx((i) => Math.max(0, i - 1));
                }}
                aria-label="Previous walkthrough scene"
                className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={loadingLang}
                onClick={handleTogglePlay}
                className="min-h-[42px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {playing ? 'Pause AI Guide' : 'Play AI Guide'}
              </button>
              <button
                type="button"
                disabled={sceneIdx >= lesson.scenes.length - 1}
                onClick={() => {
                  stopAudio();
                  setPlaying(false);
                  setSceneIdx((i) => Math.min(lesson.scenes.length - 1, i + 1));
                }}
                aria-label="Next walkthrough scene"
                className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setPlaying(false);
                  setMuted((m) => !m);
                }}
                aria-label="Toggle guide audio"
                className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 cursor-pointer"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <select
                aria-label="Walkthrough playback speed"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium cursor-pointer"
              >
                <option value={0.75}>0.75x Slow</option>
                <option value={0.85}>0.85x Calm</option>
                <option value={1}>1.0x Normal</option>
              </select>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {statusText}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
