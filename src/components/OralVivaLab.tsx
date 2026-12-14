import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  Mic,
  MicOff,
  Play,
  RefreshCw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { postAiJson } from '../lib/aiClient';
import { playClickSound, playCorrectSound, playWrongSound } from '../lib/gameAudio';
import type { MistakeVaultItem, SubjectSyllabus, UserProfile } from '../types/studySphere';
import { createMistakeVaultEntry } from '../lib/mistakeVaultService';
import { AiEngineSelector } from './AiEngineSelector';
import { ViggiMascot } from './ViggiMascot';

interface VivaQuestion {
  id: string;
  prompt: string;
  expectedKeyPoints: string;
  hint: string;
}

interface VivaEvaluation {
  clarityScore: number;
  accuracyScore: number;
  depthScore: number;
  totalScore: number;
  verdict: string;
  strengths: string[];
  missingKeywords: string[];
  modelVivaAnswer: string;
  followUpQuestion: string;
}

interface OralVivaLabProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  onCaptureMistake?: (item: MistakeVaultItem) => Promise<void>;
  onAwardVivaXp?: (claimKey: string, xpAmount: number, subject: string) => Promise<void>;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionInstance) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export const OralVivaLab: React.FC<OralVivaLabProps> = ({
  profile,
  syllabi,
  onCaptureMistake,
  onAwardVivaXp,
}) => {
  const defaultSubject = syllabi[0]?.subject || profile.subjects[0] || 'Science';
  const [subject, setSubject] = useState(defaultSubject);
  const [chapter, setChapter] = useState(
    syllabi[0]?.units?.[0]?.chapters?.[0]?.title || 'Core Concept'
  );
  const [questions, setQuestions] = useState<VivaQuestion[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceOutputOn, setVoiceOutputOn] = useState(true);
  const [showHint, setShowHint] = useState(false);
  const [loadingGen, setLoadingGen] = useState(false);
  const [loadingEval, setLoadingEval] = useState(false);
  const [evaluation, setEvaluation] = useState<VivaEvaluation | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const chapterOptions = useMemo(() => {
    const syl = syllabi.find((s) => s.subject === subject);
    return syl ? syl.units.flatMap((u) => u.chapters.map((c) => c.title)) : [];
  }, [syllabi, subject]);

  useEffect(() => {
    if (chapterOptions.length > 0 && !chapterOptions.includes(chapter)) {
      setChapter(chapterOptions[0]);
    }
  }, [chapterOptions, chapter]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup errors
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakPrompt = (text: string) => {
    if (!voiceOutputOn || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.98;
      utter.pitch = 1.05;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore synthesis errors
    }
  };

  const handleStartViva = async () => {
    playClickSound();
    setLoadingGen(true);
    setErrorMsg(null);
    setEvaluation(null);
    setTranscript('');
    setShowHint(false);
    try {
      const res = await postAiJson<{ questions?: VivaQuestion[] }>('/api/ai/oral-viva', {
        action: 'generate',
        subject,
        chapter,
        classLevel: profile.classLevel,
        board: profile.board,
        language: profile.preferredLanguage,
      });
      const qs = Array.isArray(res.questions) ? res.questions : [];
      if (qs.length === 0) {
        throw new Error('Could not prepare oral viva questions.');
      }
      setQuestions(qs);
      setActiveIdx(0);
      speakPrompt(qs[0].prompt);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to start oral viva.');
    } finally {
      setLoadingGen(false);
    }
  };

  const toggleMicListening = () => {
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      setIsListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setErrorMsg('Voice microphone dictation is not supported in this browser — type your viva answer below.');
      return;
    }

    setErrorMsg(null);
    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-IN';
    rec.onresult = (event) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i += 1) {
        combined += `${event.results[i][0]?.transcript || ''} `;
      }
      setTranscript(combined.trim());
    };
    rec.onerror = () => {
      setIsListening(false);
    };
    rec.onend = () => {
      setIsListening(false);
    };
    recognitionRef.current = rec;
    try {
      rec.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
      setErrorMsg('Could not access microphone. Check browser mic permission or type your answer below.');
    }
  };

  const handleEvaluateSpoken = async () => {
    const q = questions[activeIdx];
    if (!q || !transcript.trim()) return;
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      setIsListening(false);
    }

    setLoadingEval(true);
    setErrorMsg(null);
    try {
      const res = await postAiJson<VivaEvaluation>('/api/ai/oral-viva', {
        action: 'evaluate',
        subject,
        chapter,
        classLevel: profile.classLevel,
        board: profile.board,
        language: profile.preferredLanguage,
        question: q.prompt,
        expectedKeyPoints: q.expectedKeyPoints,
        spokenTranscript: transcript.trim(),
      });
      setEvaluation(res);
      if (res.totalScore >= 7) {
        playCorrectSound();
        if (onAwardVivaXp) {
          await onAwardVivaXp(`viva_${q.id}_${Date.now()}`, 12, subject);
        }
      } else {
        playWrongSound();
        if (onCaptureMistake) {
          await onCaptureMistake(
            createMistakeVaultEntry({
              uid: profile.uid,
              subject,
              chapter,
              source: 'viva',
              questionPrompt: q.prompt,
              studentAnswer: transcript.trim(),
              correctAnswer: res.modelVivaAnswer || q.expectedKeyPoints,
              explanation: `Viva Missing Points: ${res.missingKeywords.join(', ') || res.verdict}`,
            })
          );
        }
      }
      speakPrompt(`${res.verdict}. Score ${res.totalScore} out of 10. ${res.followUpQuestion}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to grade viva response.');
    } finally {
      setLoadingEval(false);
    }
  };

  const activeQ = questions[activeIdx] || null;
  const speechSupported = Boolean(getSpeechRecognitionCtor());

  return (
    <section className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ViggiMascot size={46} mood={isListening ? 'competitive' : 'guiding'} talking={isListening} />
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Mic className="w-4 h-4 text-indigo-500" />
              Oral Viva &amp; Voice Exam Mode
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Viggi asks board-style viva questions aloud. Speak your answer into your microphone and get instant oral examiner feedback!
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setVoiceOutputOn((v) => !v)}
            className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {voiceOutputOn ? <Volume2 className="w-3.5 h-3.5 text-emerald-500" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
            {voiceOutputOn ? 'Voice On' : 'Voice Muted'}
          </button>
          <AiEngineSelector compact />
        </div>
      </div>

      {/* Topic Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <select
          aria-label="Viva Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="sm:col-span-4 min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
        >
          {Array.from(new Set([...profile.subjects, ...syllabi.map((s) => s.subject)])).map((sub) => (
            <option key={sub} value={sub}>{sub}</option>
          ))}
        </select>
        <select
          aria-label="Viva Chapter"
          value={chapter}
          onChange={(e) => setChapter(e.target.value)}
          className="sm:col-span-5 min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
        >
          {(chapterOptions.length > 0 ? chapterOptions : [chapter]).map((ch) => (
            <option key={ch} value={ch}>{ch}</option>
          ))}
        </select>
        <button
          type="button"
          disabled={loadingGen}
          onClick={() => void handleStartViva()}
          className="sm:col-span-3 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap"
        >
          {loadingGen ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
          {loadingGen ? 'Preparing Viva...' : questions.length > 0 ? 'New Viva Set' : 'Start Oral Viva'}
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {activeQ && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-indigo-600 dark:text-indigo-300 tabular-nums">
              Viva Question {activeIdx + 1} of {questions.length} · {subject}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakPrompt(activeQ.prompt)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" /> Read Question Aloud
              </button>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-300 hover:underline cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" /> {showHint ? 'Hide Hint' : 'Hint'}
              </button>
            </div>
          </div>

          <div className="text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
            “{activeQ.prompt}”
          </div>

          {showHint && (
            <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
              Hint: {activeQ.hint}
            </div>
          )}

          {/* Voice Microphone Controls + Transcript Box */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={toggleMicListening}
                className={`min-h-[42px] inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer transition-colors ${
                  isListening
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                {isListening ? 'Stop Speaking (Listening...)' : speechSupported ? 'Speak Your Answer' : 'Mic Unavailable (Type Below)'}
              </button>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {isListening ? 'Microphone live — speak naturally as to your teacher.' : 'You can speak aloud or edit your transcript before grading.'}
              </span>
            </div>

            <textarea
              rows={3}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Your spoken viva transcript will appear here (or type/edit your explanation directly)..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={loadingEval || !transcript.trim()}
                onClick={() => void handleEvaluateSpoken()}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {loadingEval ? 'Grading Viva...' : 'Submit Spoken Answer'}
              </button>
              {activeIdx + 1 < questions.length && (
                <button
                  type="button"
                  onClick={() => {
                    const next = activeIdx + 1;
                    setActiveIdx(next);
                    setTranscript('');
                    setEvaluation(null);
                    setShowHint(false);
                    speakPrompt(questions[next].prompt);
                  }}
                  className="min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Next Viva Question →
                </button>
              )}
            </div>
          </div>

          {evaluation && (
            <div className="rounded-xl border border-indigo-500/35 bg-white/80 dark:bg-slate-900/90 p-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
                  <CheckCircle2 className={`w-4 h-4 ${evaluation.totalScore >= 7 ? 'text-emerald-500' : 'text-amber-500'}`} />
                  {evaluation.verdict}
                </div>
                <div className="font-mono tabular-nums font-bold text-indigo-600 dark:text-indigo-300">
                  {evaluation.totalScore}/10 (Clarity {evaluation.clarityScore}/3 · Accuracy {evaluation.accuracyScore}/4 · Depth {evaluation.depthScore}/3)
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400 mb-1">Spoken Strengths</div>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-700 dark:text-slate-200">
                    {evaluation.strengths.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-semibold text-amber-600 dark:text-amber-400 mb-1">Keywords to Add Next Time</div>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-700 dark:text-slate-200">
                    {evaluation.missingKeywords.length > 0 ? (
                      evaluation.missingKeywords.map((k, idx) => <li key={idx}>{k}</li>)
                    ) : (
                      <li>All key terms covered accurately!</li>
                    )}
                  </ul>
                </div>
              </div>

              <div className="rounded-lg bg-slate-100 dark:bg-slate-950 p-3 text-slate-700 dark:text-slate-200">
                <strong>Model Oral Viva Answer:</strong> {evaluation.modelVivaAnswer}
              </div>
              <div className="text-indigo-600 dark:text-indigo-300 font-medium">
                Follow-Up Challenge: {evaluation.followUpQuestion}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
