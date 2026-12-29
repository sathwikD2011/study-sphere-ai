import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Pause, Play, Square, Volume2 } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../data/verifiedSyllabi';
import type { SupportedLanguage } from '../types/studySphere';

const SPEECH_LANG_CODES: Record<SupportedLanguage, string> = {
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

interface BrowserSpeechRecognitionResultItem {
  transcript: string;
}

interface BrowserSpeechRecognitionEvent {
  results: ArrayLike<ArrayLike<BrowserSpeechRecognitionResultItem>>;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecCtor(): (new () => BrowserSpeechRecognition) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\$\$?([^$]+)\$\$?/g, '$1')
    .replace(/[#*_`~>|]/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

interface VoiceReadAloudBarProps {
  text?: string;
  defaultLanguage?: SupportedLanguage;
  onTranscript?: (transcript: string) => void;
  compact?: boolean;
}

export const VoiceReadAloudBar: React.FC<VoiceReadAloudBarProps> = ({
  text = '',
  defaultLanguage = 'English',
  onTranscript,
  compact = false,
}) => {
  const [lang, setLang] = useState<SupportedLanguage>(defaultLanguage);
  const [rate, setRate] = useState<number>(1);
  const [status, setStatus] = useState<'idle' | 'speaking' | 'paused'>('idle');
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const recRef = useRef<BrowserSpeechRecognition | null>(null);

  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const sttSupported = Boolean(getSpeechRecCtor());

  useEffect(() => {
    setLang(defaultLanguage);
  }, [defaultLanguage]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      try {
        recRef.current?.stop();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const handlePlay = () => {
    setNotice(null);
    if (!ttsSupported) {
      setNotice('Read-aloud is not supported in this browser.');
      return;
    }
    const clean = stripMarkdownForSpeech(text);
    if (!clean) {
      setNotice('Nothing to read aloud yet.');
      return;
    }
    if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('speaking');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean.slice(0, 6000));
    const langCode = SPEECH_LANG_CODES[lang] || 'en-IN';
    utter.lang = langCode;
    utter.rate = rate;
    const voices = window.speechSynthesis.getVoices?.() || [];
    const matched = voices.find((v) => v.lang.toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase()));
    if (matched) utter.voice = matched;
    utter.onend = () => setStatus('idle');
    utter.onerror = () => {
      setStatus('idle');
      setNotice('Could not play audio on this device.');
    };
    window.speechSynthesis.speak(utter);
    setStatus('speaking');
  };

  const handlePause = () => {
    if (!ttsSupported || status !== 'speaking') return;
    window.speechSynthesis.pause();
    setStatus('paused');
  };

  const handleStop = () => {
    if (!ttsSupported) return;
    window.speechSynthesis.cancel();
    setStatus('idle');
  };

  const handleToggleMic = () => {
    setNotice(null);
    if (!onTranscript) return;
    if (listening) {
      try {
        recRef.current?.stop();
      } catch {
        // Ignore
      }
      setListening(false);
      return;
    }
    const Ctor = getSpeechRecCtor();
    if (!Ctor) {
      setNotice('Voice input is not supported in this browser. Try Chrome or Edge.');
      return;
    }
    const rec = new Ctor();
    rec.lang = SPEECH_LANG_CODES[lang] || 'en-IN';
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (ev) => {
      const first = ev.results?.[0]?.[0]?.transcript?.trim();
      if (first) onTranscript(first);
    };
    rec.onerror = (ev) => {
      setListening(false);
      if (ev.error === 'not-allowed') {
        setNotice('Microphone permission was blocked.');
      } else {
        setNotice('Could not capture speech. Please try again.');
      }
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setNotice('Unable to start microphone right now.');
    }
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-900/70 ${
        compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-2 text-xs'
      }`}
    >
      <span className="inline-flex items-center gap-1 font-semibold text-indigo-700 dark:text-indigo-300">
        <Volume2 className="w-3.5 h-3.5" />
        Voice
      </span>

      <select
        aria-label="Voice language"
        value={lang}
        onChange={(e) => setLang(e.target.value as SupportedLanguage)}
        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200"
      >
        {LANGUAGE_OPTIONS.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        aria-label="Playback speed"
        value={rate}
        onChange={(e) => setRate(Number(e.target.value))}
        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200"
      >
        <option value={0.8}>0.8x</option>
        <option value={1}>1x</option>
        <option value={1.25}>1.25x</option>
      </select>

      {text && (
        <>
          {status === 'speaking' ? (
            <button
              type="button"
              onClick={handlePause}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 border border-amber-500/35 px-2 py-1 font-semibold text-amber-800 dark:text-amber-200 hover:bg-amber-500/25 cursor-pointer"
              aria-label="Pause read aloud"
            >
              <Pause className="w-3 h-3" />
              Pause
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePlay}
              disabled={!ttsSupported}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 cursor-pointer"
              aria-label={status === 'paused' ? 'Resume read aloud' : 'Read aloud'}
            >
              <Play className="w-3 h-3" />
              {status === 'paused' ? 'Resume' : 'Read Aloud'}
            </button>
          )}
          {status !== 'idle' && (
            <button
              type="button"
              onClick={handleStop}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1 font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Stop read aloud"
            >
              <Square className="w-3 h-3" />
              Stop
            </button>
          )}
        </>
      )}

      {onTranscript && (
        <button
          type="button"
          onClick={handleToggleMic}
          disabled={!sttSupported}
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold cursor-pointer disabled:opacity-40 ${
            listening
              ? 'bg-rose-600 text-white'
              : 'border border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20'
          }`}
          aria-label={listening ? 'Stop voice input' : 'Ask with voice'}
          title={sttSupported ? 'Speak your question' : 'Speech recognition not available in this browser'}
        >
          {listening ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
          {listening ? 'Listening...' : 'Speak'}
        </button>
      )}

      {notice && <span className="text-[11px] text-amber-700 dark:text-amber-300">{notice}</span>}
    </div>
  );
};
