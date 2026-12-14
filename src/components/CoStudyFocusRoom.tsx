import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Flame,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  Users,
  VolumeX,
} from 'lucide-react';
import {
  type FocusSoundscapeKind,
  playClickSound,
  playFocusBellSound,
  startFocusSoundscape,
  stopFocusSoundscape,
} from '../lib/gameAudio';
import type { UserProfile } from '../types/studySphere';
import { UserAvatar } from './UserAvatar';

interface FocusPeer {
  uid: string;
  displayName: string;
  subject: string;
  chapter: string;
  avatarDataUrl?: string;
  status: 'studying' | 'break' | 'ready';
  lastSeenMs: number;
}

interface FocusCheer {
  id: string;
  fromUid: string;
  fromName: string;
  badge: string;
  atMs: number;
}

interface FocusRoomSnapshot {
  roomId: string;
  hostName: string;
  timerStatus: 'idle' | 'running' | 'paused';
  presetMinutes: number;
  remainingSec: number;
  timerEndMs: number | null;
  completedBlocks: number;
  serverNowMs: number;
  participants: FocusPeer[];
  cheers: FocusCheer[];
}

interface CoStudyFocusRoomProps {
  profile: UserProfile;
}

const CHEER_PRESETS = [
  'Stay Locked In',
  'Great Streak',
  'Halfway There',
  'Water Break Ready',
  'Topic Mastered',
] as const;

export const CoStudyFocusRoom: React.FC<CoStudyFocusRoomProps> = ({ profile }) => {
  const sectionLabel = (profile.section || 'A').trim().toUpperCase();
  const sectionRoomId = `focus_${(profile.schoolId || 'open').replace(/[^a-zA-Z0-9_-]/g, '')}_c${profile.classLevel}_s${sectionLabel}`;
  const boardRoomId = `focus_board_${profile.board.replace(/[^a-zA-Z0-9]/g, '')}_c${profile.classLevel}`;

  const [roomScope, setRoomScope] = useState<'section' | 'board'>('section');
  const activeRoomId = roomScope === 'section' ? sectionRoomId : boardRoomId;

  const [subject, setSubject] = useState(profile.subjects[0] || 'Mathematics');
  const [chapter, setChapter] = useState('Focused Problem Practice');
  const [status, setStatus] = useState<'studying' | 'break' | 'ready'>('studying');
  const [roomState, setRoomState] = useState<FocusRoomSnapshot | null>(null);
  const [displaySeconds, setDisplaySeconds] = useState(25 * 60);
  const [connected, setConnected] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [soundscape, setSoundscape] = useState<FocusSoundscapeKind>('off');
  const bellPlayedForEndMsRef = React.useRef<number | null>(null);

  useEffect(() => {
    return () => {
      stopFocusSoundscape();
    };
  }, []);

  const handleSelectSoundscape = (kind: FocusSoundscapeKind) => {
    playClickSound();
    if (kind === 'off') {
      stopFocusSoundscape();
      setSoundscape('off');
      return;
    }
    const ok = startFocusSoundscape(kind);
    setSoundscape(ok ? kind : 'off');
  };

  const sendRoomAction = useCallback(
    async (
      action: 'join' | 'heartbeat' | 'leave' | 'start' | 'pause' | 'reset' | 'preset' | 'cheer',
      extra: Record<string, unknown> = {}
    ) => {
      try {
        const res = await fetch('/api/focus-room/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            roomId: activeRoomId,
            action,
            uid: profile.uid,
            displayName: profile.displayName,
            subject,
            chapter,
            status,
            avatarDataUrl: profile.avatarDataUrl,
            ...extra,
          }),
        });
        if (!res.ok) return;
        const snapshot = (await res.json()) as FocusRoomSnapshot;
        setRoomState(snapshot);
        setErrorMsg(null);
      } catch {
        setErrorMsg('Unable to sync with Co-Study Room right now.');
      }
    },
    [activeRoomId, chapter, profile.avatarDataUrl, profile.displayName, profile.uid, status, subject]
  );

  // Connect live Server-Sent Events stream + send join/heartbeat + clean leave
  useEffect(() => {
    const source = new EventSource(`/api/focus-room/stream?roomId=${encodeURIComponent(activeRoomId)}`);
    source.onopen = () => {
      setConnected(true);
      setErrorMsg(null);
    };
    source.onmessage = (evt) => {
      try {
        const parsed = JSON.parse(evt.data) as FocusRoomSnapshot;
        setRoomState(parsed);
      } catch {
        // Ignore malformed ping
      }
    };
    source.onerror = () => {
      setConnected(false);
    };

    void sendRoomAction('join');
    const hb = window.setInterval(() => {
      void sendRoomAction('heartbeat');
    }, 18_000);

    return () => {
      window.clearInterval(hb);
      source.close();
      void fetch('/api/focus-room/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: activeRoomId,
          action: 'leave',
          uid: profile.uid,
        }),
        keepalive: true,
      }).catch(() => {});
    };
  }, [activeRoomId, profile.uid, sendRoomAction]);

  // Accurate local countdown projection from authoritative server timerEndMs
  useEffect(() => {
    if (!roomState) return;
    const syncClock = () => {
      if (roomState.timerStatus === 'running' && roomState.timerEndMs !== null) {
        const left = Math.max(0, Math.ceil((roomState.timerEndMs - Date.now()) / 1000));
        setDisplaySeconds(left);
        if (left === 0 && bellPlayedForEndMsRef.current !== roomState.timerEndMs) {
          bellPlayedForEndMsRef.current = roomState.timerEndMs;
          playFocusBellSound();
        }
      } else {
        setDisplaySeconds(roomState.remainingSec);
      }
    };
    syncClock();
    const id = window.setInterval(syncClock, 500);
    return () => window.clearInterval(id);
  }, [roomState]);

  const sortedPeers = useMemo(() => {
    return [...(roomState?.participants || [])].sort((a, b) =>
      a.uid === profile.uid ? -1 : b.uid === profile.uid ? 1 : a.displayName.localeCompare(b.displayName)
    );
  }, [profile.uid, roomState?.participants]);

  const mm = String(Math.floor(displaySeconds / 60)).padStart(2, '0');
  const ss = String(displaySeconds % 60).padStart(2, '0');

  const triggerTimerAction = async (
    action: 'start' | 'pause' | 'reset' | 'preset' | 'cheer',
    extra: Record<string, unknown> = {}
  ) => {
    setActionBusy(true);
    try {
      await sendRoomAction(action, extra);
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Room Header & Scope Toggle */}
      <div className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              Real-Time Silent Study Table · {connected ? 'Live Sync Active' : 'Connecting...'}
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              Classmate Co-Study Focus Room
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Study quietly together on a shared countdown clock with live connected classmates — zero distractions.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setRoomScope('section')}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                roomScope === 'section'
                  ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Class {profile.classLevel}-{sectionLabel} Table
            </button>
            <button
              type="button"
              onClick={() => setRoomScope('board')}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                roomScope === 'board'
                  ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {profile.board} Hall
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-700 dark:text-rose-200">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Shared Synchronized Timer */}
          <div className="lg:col-span-5 ss-glass-subtle rounded-2xl p-5 flex flex-col justify-between gap-4 text-center">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-300">
                <Timer className="w-3.5 h-3.5" />
                {roomState?.timerStatus === 'running'
                  ? `Started by ${roomState.hostName}`
                  : roomState?.timerStatus === 'paused'
                    ? 'Timer Paused'
                    : 'Ready to Start Block'}
              </span>
              <span className="tabular-nums font-semibold">
                Completed: {roomState?.completedBlocks ?? 0}
              </span>
            </div>

            <div className="font-display text-5xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white py-2">
              {mm}:{ss}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {[15, 25, 45, 50].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  disabled={actionBusy}
                  onClick={() => void triggerTimerAction('preset', { minutes: mins })}
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer tabular-nums ${
                    (roomState?.presetMinutes ?? 25) === mins
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {roomState?.timerStatus === 'running' ? (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => void triggerTimerAction('pause')}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-500 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Pause className="w-4 h-4" />
                  Pause Shared Clock
                </button>
              ) : (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => void triggerTimerAction('start')}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Start Together
                </button>
              )}
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void triggerTimerAction('reset')}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Desk Status + Silent Cheer Pulses */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Your Study Subject
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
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
                  Current Topic Note
                </label>
                <input
                  type="text"
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  placeholder="e.g. Trigonometry Proofs"
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Desk Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'studying' | 'break' | 'ready')}
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                >
                  <option value="studying">Deep Studying</option>
                  <option value="ready">Ready to Start</option>
                  <option value="break">Short Break</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Send Distraction-Free Encouragement Pulse
              </div>
              <div className="flex flex-wrap gap-2">
                {CHEER_PRESETS.map((badge) => (
                  <button
                    key={badge}
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void triggerTimerAction('cheer', { badge })}
                    className="min-h-[36px] rounded-xl border border-indigo-500/35 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-200 cursor-pointer"
                  >
                    {badge}
                  </button>
                ))}
              </div>
            </div>

            {roomState && roomState.cheers.length > 0 && (
              <div className="ss-glass-subtle rounded-xl p-3 space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Recent Study Table Cheers
                </div>
                <div className="flex flex-wrap gap-2">
                  {roomState.cheers.slice(-4).map((ch) => (
                    <span
                      key={ch.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-200"
                    >
                      <Flame className="w-3 h-3 text-amber-500" />
                      <strong>{ch.fromName}:</strong> {ch.badge}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Ambient Focus Soundscape Synthesizer */}
            <div className="ss-glass-subtle rounded-xl p-3.5 space-y-2.5 border border-sky-500/20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Headphones className="w-4 h-4 text-sky-500" />
                  Ambient Study Soundscape
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {soundscape === 'off' ? 'Silent' : `Playing: ${soundscape === 'rain' ? 'Soft Rain' : soundscape === 'brown' ? 'Warm Brown Noise' : 'Cosmic Drone'}`}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'off', label: 'Off', desc: 'Silent Desk' },
                    { id: 'rain', label: 'Soft Rain', desc: 'Crisp Calming' },
                    { id: 'brown', label: 'Brown Noise', desc: 'Deep Concentration' },
                    { id: 'cosmic', label: 'Cosmic Hum', desc: 'Warm Ambient' },
                  ] as const
                ).map((item) => {
                  const active = soundscape === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectSoundscape(item.id)}
                      className={`min-h-[44px] rounded-xl border px-3 py-1.5 text-left cursor-pointer transition-colors ${
                        active
                          ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-200'
                          : 'border-slate-300/80 dark:border-slate-700/80 hover:border-sky-400 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="text-xs font-semibold flex items-center gap-1.5">
                        {item.id === 'off' ? (
                          <VolumeX className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Headphones className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{item.label}</span>
                      </div>
                      <div className="text-[10px] opacity-75">{item.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Connected Study Desks */}
      <section className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Active Study Desks Right Now ({sortedPeers.length})
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Updates live as classmates join or switch subjects
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {sortedPeers.map((peer) => {
            const isMe = peer.uid === profile.uid;
            return (
              <div
                key={peer.uid}
                className={`ss-glass-subtle rounded-xl p-3.5 flex items-center gap-3 border ${
                  isMe ? 'border-indigo-500/45 bg-indigo-500/5' : 'border-slate-200/70 dark:border-slate-800'
                }`}
              >
                <UserAvatar
                  name={peer.displayName}
                  avatarDataUrl={peer.avatarDataUrl}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {peer.displayName} {isMe ? '(You)' : ''}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                        peer.status === 'studying'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : peer.status === 'break'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                      }`}
                    >
                      {peer.status === 'studying' ? 'Focusing' : peer.status === 'break' ? 'Break' : 'Ready'}
                    </span>
                  </div>
                  <div className="text-[11px] font-medium text-indigo-600 dark:text-indigo-300 truncate mt-0.5">
                    {peer.subject}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {peer.chapter}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
