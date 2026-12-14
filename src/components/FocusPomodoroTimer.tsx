import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getLocalDateStr } from '../lib/studyReminders';
import {
  type FocusSoundscapeKind,
  playFocusBellSound,
  startFocusSoundscape,
  stopFocusSoundscape,
} from '../lib/gameAudio';
import type { StudyPlanItem, SubjectSyllabus, UserProfile } from '../types/studySphere';

interface FocusPomodoroTimerProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  onLogCompletedSession: (task: StudyPlanItem) => Promise<void>;
}

const PRESETS = [
  { id: 'focus25', label: '25m Deep Focus', minutes: 25 },
  { id: 'marathon50', label: '50m Exam Block', minutes: 50 },
  { id: 'sprint15', label: '15m Quick Sprint', minutes: 15 },
  { id: 'break5', label: '5m Recharge', minutes: 5 },
] as const;

const SOUNDSCAPES: Array<{ id: FocusSoundscapeKind; label: string }> = [
  { id: 'off', label: 'Silent' },
  { id: 'rain', label: 'Soft Rain' },
  { id: 'brown', label: 'Deep Focus' },
  { id: 'cosmic', label: 'Calm Tone' },
];

export const FocusPomodoroTimer: React.FC<FocusPomodoroTimerProps> = ({
  profile,
  syllabi,
  onLogCompletedSession,
}) => {
  const [presetMinutes, setPresetMinutes] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [running, setRunning] = useState(false);
  const [soundscape, setSoundscape] = useState<FocusSoundscapeKind>('off');
  const [selectedSubject, setSelectedSubject] = useState(profile.subjects[0] || 'Mathematics');
  const [selectedChapter, setSelectedChapter] = useState('');
  const [completedNotice, setCompletedNotice] = useState<string | null>(null);
  const [sessionsToday, setSessionsToday] = useState(0);
  const completionHandledRef = useRef(false);

  const chapterOptions = useMemo(() => {
    const syl = syllabi.find((s) => s.subject === selectedSubject);
    return syl ? syl.units.flatMap((u) => u.chapters.map((c) => c.title)) : [];
  }, [selectedSubject, syllabi]);

  useEffect(() => {
    if (profile.subjects.length > 0 && !profile.subjects.includes(selectedSubject)) {
      setSelectedSubject(profile.subjects[0]);
    }
  }, [profile.subjects, selectedSubject]);

  useEffect(() => {
    if (chapterOptions.length > 0 && (!selectedChapter || !chapterOptions.includes(selectedChapter))) {
      setSelectedChapter(chapterOptions[0]);
    }
  }, [chapterOptions, selectedChapter]);

  // Ambient Web Audio Soundscape Sync + Safe Cleanup
  useEffect(() => {
    if (running && soundscape !== 'off') {
      startFocusSoundscape(soundscape);
    } else {
      stopFocusSoundscape();
    }
    return () => {
      stopFocusSoundscape();
    };
  }, [running, soundscape]);

  // Countdown Interval
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  // Handle Completion cleanly at 00:00
  useEffect(() => {
    if (secondsLeft === 0 && running && !completionHandledRef.current) {
      completionHandledRef.current = true;
      setRunning(false);
      stopFocusSoundscape();
      playFocusBellSound();
      setSessionsToday((c) => c + 1);

      const now = new Date();
      const startTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const blockTask: StudyPlanItem = {
        id: `pomo_${Date.now()}`,
        uid: profile.uid,
        date: getLocalDateStr(),
        startTime,
        durationMinutes: presetMinutes,
        subject: selectedSubject,
        chapterTitle: selectedChapter || `${selectedSubject} Deep Focus Session`,
        taskType: presetMinutes <= 5 ? 'revision' : 'practice',
        completed: true,
        source: 'manual',
      };
      void onLogCompletedSession(blockTask).catch(() => {});
      setCompletedNotice(
        `Completed ${presetMinutes} min focus session on ${selectedSubject} and logged to your Study Log.`
      );
    } else if (secondsLeft > 0) {
      completionHandledRef.current = false;
    }
  }, [
    onLogCompletedSession,
    presetMinutes,
    profile.uid,
    running,
    secondsLeft,
    selectedChapter,
    selectedSubject,
  ]);

  const selectPreset = (mins: number) => {
    setRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
    setCompletedNotice(null);
  };

  const handleLogEarly = async () => {
    const elapsedMins = Math.max(1, Math.round((presetMinutes * 60 - secondsLeft) / 60));
    if (elapsedMins < 1) return;
    setRunning(false);
    stopFocusSoundscape();
    playFocusBellSound();
    setSessionsToday((c) => c + 1);
    const now = new Date();
    const startTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    await onLogCompletedSession({
      id: `pomo_${Date.now()}`,
      uid: profile.uid,
      date: getLocalDateStr(),
      startTime,
      durationMinutes: elapsedMins,
      subject: selectedSubject,
      chapterTitle: selectedChapter || `${selectedSubject} Focus Block`,
      taskType: 'practice',
      completed: true,
      source: 'manual',
    });
    setSecondsLeft(presetMinutes * 60);
    setCompletedNotice(`Logged ${elapsedMins} min of ${selectedSubject} study to your completed timetable.`);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const pct = Math.min(100, Math.max(0, ((presetMinutes * 60 - secondsLeft) / (presetMinutes * 60)) * 100));

  return (
    <section className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            <Timer className="w-4 h-4" />
            Deep-Focus Pomodoro &amp; Ambient Soundscapes
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
            Focus Timer for Zero-Distraction Study
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pick your subject and soundscape. Finished focus blocks are automatically logged in your study timetable.
          </p>
        </div>

        <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
          Focus Blocks Logged Here: {sessionsToday}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left Clock & Presets */}
        <div className="lg:col-span-5 ss-glass-subtle rounded-2xl p-5 space-y-4 text-center">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPreset(p.minutes)}
                className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                  presetMinutes === p.minutes
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="font-display text-5xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white py-2">
            {mm}:{ss}
          </div>

          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setCompletedNotice(null);
                setRunning((r) => !r);
              }}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pause Focus' : 'Start Focus'}
            </button>
            <button
              type="button"
              onClick={() => selectPreset(presetMinutes)}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            {secondsLeft < presetMinutes * 60 && (
              <button
                type="button"
                onClick={() => void handleLogEarly()}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Finish &amp; Log
              </button>
            )}
          </div>
        </div>

        {/* Right Target Subject + Web Audio Soundscapes */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Active Focus Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                {profile.subjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Target Chapter
              </label>
              {chapterOptions.length > 0 ? (
                <select
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  {chapterOptions.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(e.target.value)}
                  placeholder="Chapter or topic goal"
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              {soundscape === 'off' ? (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
              )}
              Ambient Soundscape (Plays While Timer Runs)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SOUNDSCAPES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSoundscape(s.id)}
                  className={`min-h-[40px] rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                    soundscape === s.id
                      ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {completedNotice && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              {completedNotice}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
