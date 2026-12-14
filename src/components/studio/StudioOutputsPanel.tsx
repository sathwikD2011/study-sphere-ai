import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Film,
  FlaskConical,
  GitBranch,
  Headphones,
  HelpCircle,
  Layers,
  Loader2,
  Pause,
  Play,
  Presentation,
  RotateCcw,
  Save,
  Shuffle,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../../data/verifiedSyllabi';
import { postAiJson } from '../../lib/aiClient';
import { exportVideoLessonToWebM } from '../../lib/lessonVideoExporter';
import { createMistakeVaultEntry } from '../../lib/mistakeVaultService';
import {
  buildSourcesPayloadForNotebook,
  loadCachedPodcastAudio,
  saveCachedPodcastAudio,
} from '../../lib/notebookService';
import {
  downloadResearchWorksheetPdf,
  downloadSlidesPdf,
} from '../../lib/pdfExport';
import {
  applyPitchPreservation,
  fetchStudioTtsEntry,
  STUDIO_AI_VOICES,
  type StudioVoiceId,
} from '../../lib/studioAudio';
import { getLocalDateStr } from '../../lib/studyReminders';
import { FormattedStudyText } from '../FormattedStudyText';
import { StudioVideoCanvas } from '../StudioVideoCanvas';
import { StudioMindMapViewer } from './StudioMindMapViewer';
import type {
  ChapterNotebookRecord,
  MistakeVaultItem,
  StudyNote,
  StudyPlanItem,
  StudioAudioOverviewData,
  StudioFlashcardItem,
  StudioMindMapData,
  StudioPresentationData,
  StudioQuizAttemptResult,
  StudioQuizQuestion,
  StudioQuizQuestionType,
  StudioResearchToolOutput,
  StudioResearchToolType,
  StudioStudyGuideData,
  SubjectSyllabus,
  SupportedLanguage,
  SyllabusChapter,
  UserProfile,
  VideoLesson,
} from '../../types/studySphere';

export type StudioOutputTab =
  | 'study_guide'
  | 'audio_overview'
  | 'video_explainer'
  | 'mind_map'
  | 'flashcards'
  | 'quiz'
  | 'presentation'
  | 'research_tools';

interface StudioOutputsPanelProps {
  profile: UserProfile;
  notebook: ChapterNotebookRecord;
  syllabi: SubjectSyllabus[];
  currentSyllabus?: SubjectSyllabus;
  currentChapter?: SyllabusChapter;
  activeTab: StudioOutputTab;
  onTabChange: (tab: StudioOutputTab) => void;
  onUpdateNotebook: (updater: (prev: ChapterNotebookRecord) => ChapterNotebookRecord) => void;
  onSaveToNotes: (note: StudyNote) => Promise<void>;
  onSavePlanBatch: (tasks: StudyPlanItem[]) => Promise<void>;
  onCaptureMistake: (item: MistakeVaultItem) => Promise<void>;
}

const ALL_QUIZ_TYPES: Array<{ id: StudioQuizQuestionType; label: string }> = [
  { id: 'mcq', label: 'MCQ' },
  { id: 'true_false', label: 'True/False' },
  { id: 'fill_blank', label: 'Fill Blank' },
  { id: 'match_following', label: 'Match Pairs' },
  { id: 'short', label: 'Short Answer' },
  { id: 'application', label: 'Application' },
  { id: 'hots', label: 'HOTS' },
];

const RESEARCH_TOOLS_LIST: Array<{ id: StudioResearchToolType; label: string; desc: string }> = [
  { id: 'compare_chapters', label: 'Compare Two Chapters', desc: 'Compare this chapter with any syllabus chapter' },
  { id: 'concept_diff', label: 'Compare Two Concepts', desc: 'Clear point-by-point distinction table' },
  { id: 'extract_formulas', label: 'Extract All Formulas', desc: 'Formulas, constants, units & when to apply' },
  { id: 'timeline', label: 'Chronology & Timeline', desc: 'Sequential events, derivations & milestones' },
  { id: 'confused_concepts', label: 'Frequently Confused Pairs', desc: 'Common traps and how examiners test them' },
  { id: 'real_world_apps', label: 'Real-World Applications', desc: 'Everyday life & industry connections' },
  { id: 'revision_schedule', label: '7-Day Revision Plan', desc: 'Structured daily plan syncable to Planner' },
  { id: 'practice_worksheet', label: 'Practice Worksheet + PDF', desc: 'Structured worksheet with printable PDF' },
];

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = window.atob(base64.replace(/\s+/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export const StudioOutputsPanel: React.FC<StudioOutputsPanelProps> = ({
  profile,
  notebook,
  syllabi,
  currentSyllabus,
  currentChapter,
  activeTab,
  onTabChange,
  onUpdateNotebook,
  onSaveToNotes,
  onSavePlanBatch,
  onCaptureMistake,
}) => {
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const sourcesPayload = useMemo(
    () => buildSourcesPayloadForNotebook(notebook, currentSyllabus, currentChapter),
    [notebook, currentSyllabus, currentChapter]
  );

  // Audio Overview state & native player
  const [podcastLang, setPodcastLang] = useState<SupportedLanguage>(
    notebook.audioOverviewMeta?.language || profile.preferredLanguage || 'English'
  );
  const [podcastAudioUrl, setPodcastAudioUrl] = useState<string | null>(null);
  const [podcastAudioBase64, setPodcastAudioBase64] = useState<string | null>(null);
  const [podcastMime, setPodcastMime] = useState<string>('audio/wav');
  const [podcastPlaying, setPodcastPlaying] = useState(false);
  const [podcastSpeed, setPodcastSpeed] = useState(1);
  const [podcastTime, setPodcastTime] = useState(0);
  const [podcastDuration, setPodcastDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Video Explainer state (real Canvas + TTS + WebM export)
  const [videoDurationPreset, setVideoDurationPreset] = useState<'1min' | '2min' | '3min'>('2min');
  const [videoVoice, setVideoVoice] = useState<StudioVoiceId>('Kore');
  const [videoLesson, setVideoLesson] = useState<VideoLesson | null>(null);
  const [videoSceneIdx, setVideoSceneIdx] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoShowCaptions, setVideoShowCaptions] = useState(true);
  const [videoExportPct, setVideoExportPct] = useState<number | null>(null);
  const [videoExportLabel, setVideoExportLabel] = useState<string>('');
  const [videoQuizAnswers, setVideoQuizAnswers] = useState<Record<number, string>>({});
  const sceneAudioRef = useRef<HTMLAudioElement | null>(null);

  // Flashcards interactive state
  const [fcDifficultyFilter, setFcDifficultyFilter] = useState<'all' | 'easy' | 'medium' | 'difficult'>('all');
  const [fcIndex, setFcIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [fcRevisionMode, setFcRevisionMode] = useState(false);
  const [fcOrder, setFcOrder] = useState<string[]>([]);

  // Quiz state
  const [quizDifficulty, setQuizDifficulty] = useState<'easy' | 'medium' | 'difficult' | 'mixed'>('mixed');
  const [quizCount, setQuizCount] = useState(7);
  const [quizTypes, setQuizTypes] = useState<StudioQuizQuestionType[]>([
    'mcq',
    'true_false',
    'fill_blank',
    'match_following',
    'short',
    'application',
    'hots',
  ]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [matchSelections, setMatchSelections] = useState<Record<string, Record<string, string>>>({});

  // Presentation state
  const [slideIdx, setSlideIdx] = useState(0);
  const [showSpeakerNotes, setShowSpeakerNotes] = useState(true);

  // Research Tools state
  const [selectedTool, setSelectedTool] = useState<StudioResearchToolType>('compare_chapters');
  const [compareChapterKey, setCompareChapterKey] = useState<string>('');
  const [conceptA, setConceptA] = useState('');
  const [conceptB, setConceptB] = useState('');

  // Load cached podcast audio when switching notebooks
  useEffect(() => {
    let active = true;
    setErrorMsg(null);
    setStatusToast(null);
    setPodcastPlaying(false);
    setPodcastTime(0);
    setPodcastDuration(0);
    setVideoPlaying(false);
    setVideoLesson(null);
    setVideoSceneIdx(0);
    setFcIndex(0);
    setFcFlipped(false);
    setSlideIdx(0);

    const cacheKey = `${notebook.id}_${notebook.audioOverviewMeta?.language || 'English'}`;
    void loadCachedPodcastAudio(cacheKey).then((cached) => {
      if (!active) return;
      if (cached?.audioBase64) {
        setPodcastAudioBase64(cached.audioBase64);
        setPodcastMime(cached.mimeType);
        setPodcastAudioUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return base64ToBlobUrl(cached.audioBase64, cached.mimeType);
        });
      } else {
        setPodcastAudioBase64(null);
        setPodcastAudioUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return null;
        });
      }
    });

    return () => {
      active = false;
    };
  }, [notebook.id]);

  // Cleanup audio element rate
  useEffect(() => {
    if (audioRef.current) {
      applyPitchPreservation(audioRef.current);
      audioRef.current.playbackRate = podcastSpeed;
    }
  }, [podcastSpeed, podcastAudioUrl]);

  // Play TTS voice narration when Video Explainer scene plays
  useEffect(() => {
    if (sceneAudioRef.current) {
      sceneAudioRef.current.pause();
      sceneAudioRef.current = null;
    }
    if (!videoPlaying || !videoLesson) return;
    const scene = videoLesson.scenes[videoSceneIdx];
    if (!scene?.narrationScript) return;
    let cancelled = false;

    void fetchStudioTtsEntry(scene.narrationScript, profile.preferredLanguage, 11_000, videoVoice).then(
      (entry) => {
        if (cancelled || !entry) return;
        const audio = new Audio(entry.blobUrl);
        applyPitchPreservation(audio);
        audio.playbackRate = 0.95;
        sceneAudioRef.current = audio;
        audio.onended = () => {
          if (cancelled) return;
          if (videoSceneIdx + 1 < videoLesson.scenes.length) {
            setVideoSceneIdx((idx) => idx + 1);
          } else {
            setVideoPlaying(false);
          }
        };
        void audio.play().catch(() => {
          // If autoplay blocked, user can toggle next scene manually
        });
      }
    );

    return () => {
      cancelled = true;
      if (sceneAudioRef.current) {
        sceneAudioRef.current.pause();
        sceneAudioRef.current = null;
      }
    };
  }, [videoPlaying, videoLesson, videoSceneIdx, profile.preferredLanguage, videoVoice]);

  const notify = (msg: string) => {
    setStatusToast(msg);
    window.setTimeout(() => setStatusToast((cur) => (cur === msg ? null : cur)), 4000);
  };

  // --- GENERATORS ---
  const handleGenerateStudyGuide = async () => {
    setBusyAction('study_guide');
    setErrorMsg(null);
    try {
      const data = await postAiJson<StudioStudyGuideData>('/api/studio/study-guide', {
        board: notebook.board,
        classLevel: notebook.classLevel,
        subject: notebook.subject,
        chapter: notebook.chapterTitle,
        language: profile.preferredLanguage,
        sources: sourcesPayload,
      });
      onUpdateNotebook((prev) => ({
        ...prev,
        studyGuide: { ...data, generatedAtMs: Date.now() },
        updatedAtMs: Date.now(),
      }));
      notify('Study Guide generated from your syllabus & notebook sources.');
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unable to generate study guide.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveStudyGuideToNotes = async () => {
    if (!notebook.studyGuide) return;
    const g = notebook.studyGuide;
    const text = [
      `## Summary\n${g.summary}`,
      g.importantConcepts.length > 0
        ? `## Key Concepts\n${g.importantConcepts.map((c) => `- **${c.title}**: ${c.explanation} (${c.sourceRef})`).join('\n')}`
        : '',
      g.importantFormulas.length > 0
        ? `## Important Formulas\n${g.importantFormulas.map((f) => `- **${f.name}**: ${f.formula} (${f.variables})`).join('\n')}`
        : '',
      g.lastMinuteRevision.length > 0
        ? `## Last-Minute Revision\n${g.lastMinuteRevision.map((x) => `- ${x}`).join('\n')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    await onSaveToNotes({
      id: `sg_${notebook.id}_${Date.now()}`,
      uid: profile.uid,
      title: `Study Guide: ${notebook.chapterTitle}`,
      subject: notebook.subject,
      chapter: notebook.chapterTitle,
      type: 'summary',
      content: text.slice(0, 9500),
    });
    notify('Saved Study Guide to My Notes!');
  };

  const handleGenerateAudioOverview = async () => {
    setBusyAction('audio_overview');
    setErrorMsg(null);
    setPodcastPlaying(false);
    try {
      const data = await postAiJson<StudioAudioOverviewData>('/api/studio/audio-overview', {
        board: notebook.board,
        classLevel: notebook.classLevel,
        subject: notebook.subject,
        chapter: notebook.chapterTitle,
        language: podcastLang,
        sources: sourcesPayload,
      });
      const { audioBase64, mimeType, ...meta } = data;
      onUpdateNotebook((prev) => ({
        ...prev,
        audioOverviewMeta: { ...meta, generatedAtMs: Date.now() },
        updatedAtMs: Date.now(),
      }));
      if (audioBase64) {
        const mime = mimeType || 'audio/wav';
        setPodcastAudioBase64(audioBase64);
        setPodcastMime(mime);
        setPodcastAudioUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return base64ToBlobUrl(audioBase64, mime);
        });
        void saveCachedPodcastAudio(`${notebook.id}_${podcastLang}`, audioBase64, mime);
        notify('Two-host Audio Overview synthesized and ready to play!');
      } else {
        setErrorMsg('Audio dialogue transcript generated, but voice audio synthesis returned empty. Try regenerating.');
      }
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unable to generate Audio Overview.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadPodcastWav = () => {
    if (!podcastAudioBase64) return;
    const binary = window.atob(podcastAudioBase64.replace(/\s+/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const slug = notebook.chapterTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32);
    downloadBlob(new Blob([bytes], { type: podcastMime || 'audio/wav' }), `${slug}-audio-overview.wav`);
  };

  const handleGenerateVideoExplainer = async () => {
    setBusyAction('video_explainer');
    setErrorMsg(null);
    setVideoPlaying(false);
    setVideoSceneIdx(0);
    setVideoQuizAnswers({});
    try {
      const sourceDigest = sourcesPayload
        .map((s) => `[${s.origin} - ${s.title}]\n${s.textContent.slice(0, 1200)}`)
        .join('\n\n')
        .slice(0, 6200);

      const data = await postAiJson<VideoLesson>('/api/ai/video-lesson', {
        board: notebook.board,
        classLevel: notebook.classLevel,
        subject: notebook.subject,
        chapter: notebook.chapterTitle,
        concept: notebook.topics.map((t) => t.title).slice(0, 3).join(', ') || notebook.chapterTitle,
        language: profile.preferredLanguage,
        durationPreset: videoDurationPreset,
        sourceContext: sourceDigest,
      });
      setVideoLesson(data);
      notify('Animated Video Explainer ready! Press Play Scene with Voice or Export WebM.');
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unable to generate Video Explainer.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleExportVideoWebM = async () => {
    if (!videoLesson) return;
    setVideoExportPct(1);
    setVideoExportLabel('Preparing scenes & Gemini TTS audio...');
    setErrorMsg(null);
    try {
      const { blob, filename } = await exportVideoLessonToWebM(videoLesson, {
        playbackSpeed: 0.9,
        language: profile.preferredLanguage,
        voiceName: videoVoice,
        subject: notebook.subject,
        chapter: notebook.chapterTitle,
        concept: notebook.chapterTitle,
        onProgress: (pct, label) => {
          setVideoExportPct(pct);
          setVideoExportLabel(label);
        },
      });
      downloadBlob(blob, filename);
      notify('Exported 720p HD Video Explainer (.webm) with narration!');
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Video export failed in this browser.');
    } finally {
      setVideoExportPct(null);
      setVideoExportLabel('');
    }
  };

  const handleGenerateMindMap = async () => {
    setBusyAction('mind_map');
    setErrorMsg(null);
    try {
      const data = await postAiJson<StudioMindMapData>('/api/studio/mind-map', {
        board: notebook.board,
        classLevel: notebook.classLevel,
        subject: notebook.subject,
        chapter: notebook.chapterTitle,
        language: profile.preferredLanguage,
        sources: sourcesPayload,
      });
      onUpdateNotebook((prev) => ({
        ...prev,
        mindMap: { ...data, generatedAtMs: Date.now() },
        updatedAtMs: Date.now(),
      }));
      notify('Interactive Mind Map created.');
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unable to generate Mind Map.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleGenerateFlashcards = async () => {
    setBusyAction('flashcards');
    setErrorMsg(null);
    try {
      const data = await postAiJson<{ cards: StudioFlashcardItem[] }>('/api/studio/flashcards', {
        board: notebook.board,
        classLevel: notebook.classLevel,
        subject: notebook.subject,
        chapter: notebook.chapterTitle,
        language: profile.preferredLanguage,
        count: 14,
        sources: sourcesPayload,
      });
      const cards = data.cards || [];
      setFcOrder(cards.map((c) => c.id));
      setFcIndex(0);
      setFcFlipped(false);
      onUpdateNotebook((prev) => ({
        ...prev,
        flashcards: cards,
        updatedAtMs: Date.now(),
      }));
      notify(`Generated ${cards.length} chapter flashcards across Easy, Medium & Difficult tiers.`);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unable to generate flashcards.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveFlashcardsToNotes = async () => {
    const cards = notebook.flashcards || [];
    if (cards.length === 0) return;
    await onSaveToNotes({
      id: `fc_${notebook.id}_${Date.now()}`,
      uid: profile.uid,
      title: `Flashcards: ${notebook.chapterTitle}`,
      subject: notebook.subject,
      chapter: notebook.chapterTitle,
      type: 'flashcard',
      content: `${cards.length} AI Research Studio cards (${notebook.subject})`,
      flashcards: cards.map((c) => ({ front: c.front, back: c.back })),
    });
    notify('Saved Flashcard deck to My Notes!');
  };

  const handleGenerateQuiz = async () => {
    if (quizTypes.length === 0) {
      setErrorMsg('Select at least one question format.');
      return;
    }
    setBusyAction('quiz');
    setErrorMsg(null);
    setQuizAnswers({});
    setMatchSelections({});
    try {
      const data = await postAiJson<{ questions: StudioQuizQuestion[] }>('/api/studio/quiz', {
        board: notebook.board,
        classLevel: notebook.classLevel,
        subject: notebook.subject,
        chapter: notebook.chapterTitle,
        language: profile.preferredLanguage,
        difficulty: quizDifficulty,
        count: quizCount,
        questionTypes: quizTypes,
        sources: sourcesPayload,
      });
      onUpdateNotebook((prev) => ({
        ...prev,
        lastQuizQuestions: data.questions || [],
        lastQuizAttempt: undefined,
        updatedAtMs: Date.now(),
      }));
      notify('Chapter Quiz ready! Complete every question to get AI grading & weak-topic diagnostics.');
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unable to generate quiz.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSubmitQuiz = async () => {
    const questions = notebook.lastQuizQuestions || [];
    if (questions.length === 0) return;
    setBusyAction('evaluate_quiz');
    setErrorMsg(null);
    try {
      // Combine direct answers + match_following pair maps into answer strings
      const finalAnswers: Record<string, string> = { ...quizAnswers };
      for (const q of questions) {
        if (q.type === 'match_following' && q.matchPairs?.length) {
          const sel = matchSelections[q.id] || {};
          finalAnswers[q.id] = q.matchPairs
            .map((p) => `${p.left} -> ${sel[p.left] || '(unmatched)'}`)
            .join('; ');
        }
      }

      const result = await postAiJson<StudioQuizAttemptResult>('/api/studio/evaluate-quiz', {
        subject: notebook.subject,
        chapter: notebook.chapterTitle,
        language: profile.preferredLanguage,
        questions,
        studentAnswers: finalAnswers,
      });

      const attemptWithTime: StudioQuizAttemptResult = {
        ...result,
        completedAtMs: Date.now(),
      };
      onUpdateNotebook((prev) => ({
        ...prev,
        lastQuizAttempt: attemptWithTime,
        updatedAtMs: Date.now(),
      }));

      // Automatically feed incorrect items into Mistake Vault
      for (const item of result.breakdown) {
        if (!item.isCorrect) {
          const origQ = questions.find((q) => q.id === item.questionId);
          if (origQ) {
            void onCaptureMistake(
              createMistakeVaultEntry({
                uid: profile.uid,
                subject: notebook.subject,
                chapter: notebook.chapterTitle,
                source: 'studio_quiz',
                questionPrompt: origQ.prompt,
                studentAnswer: item.studentAnswer || '(Skipped)',
                correctAnswer: item.correctAnswer || origQ.correctAnswer,
                options: origQ.options,
                explanation: item.explanation,
              })
            );
          }
        }
      }

      notify(`Quiz Evaluated: ${result.score}/${result.total} (${result.percentage}%)`);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unable to evaluate quiz.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleGeneratePresentation = async () => {
    setBusyAction('presentation');
    setErrorMsg(null);
    setSlideIdx(0);
    try {
      const data = await postAiJson<StudioPresentationData>('/api/studio/presentation', {
        board: notebook.board,
        classLevel: notebook.classLevel,
        subject: notebook.subject,
        chapter: notebook.chapterTitle,
        language: profile.preferredLanguage,
        sources: sourcesPayload,
      });
      onUpdateNotebook((prev) => ({
        ...prev,
        presentation: { ...data, generatedAtMs: Date.now() },
        updatedAtMs: Date.now(),
      }));
      notify(`Created ${data.slides?.length || 0}-slide presentation.`);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unable to create presentation.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadSlidesHtml = () => {
    const pres = notebook.presentation;
    if (!pres) return;
    const esc = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>${esc(pres.title)}</title>
<style>
body{font-family:system-ui,-apple-system,sans-serif;background:#0f172a;color:#f8fafc;margin:0;padding:32px}
.slide{background:#1e293b;border:1px solid #334155;border-radius:16px;padding:32px;margin:0 auto 28px;max-width:900px}
.tag{font-size:11px;text-transform:uppercase;color:#38bdf8;font-weight:700;letter-spacing:.08em}
h1,h2{margin:8px 0 14px} ul{line-height:1.7}
.box{background:#0f172a;border:1px solid #475569;border-radius:10px;padding:14px;margin-top:14px}
.notes{font-size:13px;color:#cbd5e1;margin-top:16px;border-top:1px solid #334155;padding-top:10px}
</style></head><body>
<div style="max-width:900px;margin:0 auto 24px"><h1>${esc(pres.title)}</h1><p>${esc(pres.subtitle)}</p></div>
${pres.slides
  .map(
    (s) => `<section class="slide">
  <div class="tag">Slide ${s.slideNumber} · ${esc(s.slideType)} · ${esc(s.sourceRef)}</div>
  <h2>${esc(s.title)}</h2>
  <ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
  ${
    s.visualDiagramSpec
      ? `<div class="box"><strong>Diagram: ${esc(s.visualDiagramSpec.diagramTitle)}</strong><br/>${s.visualDiagramSpec.elements.map(esc).join(' → ')}<br/><em>${esc(s.visualDiagramSpec.relationship)}</em></div>`
      : ''
  }
  ${s.exampleBox ? `<div class="box"><strong>Example:</strong> ${esc(s.exampleBox)}</div>` : ''}
  <div class="notes"><strong>Speaker Notes:</strong> ${esc(s.speakerNotes)}</div>
</section>`
  )
  .join('\n')}
</body></html>`;
    const slug = pres.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'deck';
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), `${slug}-slides.html`);
  };

  // Other syllabus chapters for Compare Chapters picker
  const otherChapters = useMemo(() => {
    const out: Array<{ key: string; label: string; summary: string }> = [];
    syllabi.forEach((s) => {
      s.units.forEach((u) => {
        u.chapters.forEach((ch) => {
          if (ch.id === notebook.chapterId && s.subject === notebook.subject) return;
          out.push({
            key: `${s.subject}::${ch.id}`,
            label: `${s.subject} → ${ch.title}`,
            summary: `Subject: ${s.subject}\nUnit: ${u.title}\nChapter: ${ch.title} (${ch.textbookRef || ''})\nTopics:\n${ch.topics.map((t, i) => `${i + 1}. ${t.title}: ${t.concepts.join(', ')}`).join('\n')}`,
          });
        });
      });
    });
    return out;
  }, [syllabi, notebook.chapterId, notebook.subject]);

  const handleRunResearchTool = async () => {
    setBusyAction('research_tools');
    setErrorMsg(null);
    try {
      const targetChapterObj =
        otherChapters.find((c) => c.key === compareChapterKey) || otherChapters[0];
      const data = await postAiJson<StudioResearchToolOutput>('/api/studio/research-tool', {
        toolType: selectedTool,
        board: notebook.board,
        classLevel: notebook.classLevel,
        subject: notebook.subject,
        chapter: notebook.chapterTitle,
        language: profile.preferredLanguage,
        conceptA: conceptA.trim() || undefined,
        conceptB: conceptB.trim() || undefined,
        secondChapterTitle: targetChapterObj?.label,
        secondChapterContent: targetChapterObj?.summary,
        sources: sourcesPayload,
      });
      onUpdateNotebook((prev) => ({
        ...prev,
        researchTools: {
          ...(prev.researchTools || {}),
          [selectedTool]: { ...data, generatedAtMs: Date.now() },
        },
        updatedAtMs: Date.now(),
      }));
      notify(`Completed ${RESEARCH_TOOLS_LIST.find((t) => t.id === selectedTool)?.label || 'Research Tool'}.`);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unable to run research tool.');
    } finally {
      setBusyAction(null);
    }
  };

  const activeResearchOutput = notebook.researchTools?.[selectedTool];

  // Filtered flashcards
  const filteredFlashcards = useMemo(() => {
    const all = notebook.flashcards || [];
    const byDiff =
      fcDifficultyFilter === 'all' ? all : all.filter((c) => c.difficulty === fcDifficultyFilter);
    if (fcRevisionMode) {
      const unmastered = byDiff.filter((c) => !c.mastered);
      const pool = unmastered.length > 0 ? unmastered : byDiff;
      if (fcOrder.length > 0) {
        const orderMap = new Map(fcOrder.map((id, i) => [id, i]));
        return [...pool].sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
      }
      return pool;
    }
    return byDiff;
  }, [notebook.flashcards, fcDifficultyFilter, fcRevisionMode, fcOrder]);

  const currentCard = filteredFlashcards[Math.min(fcIndex, Math.max(0, filteredFlashcards.length - 1))];

  const TABS: Array<{ id: StudioOutputTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'study_guide', label: 'Study Guide', icon: FileText },
    { id: 'audio_overview', label: 'Audio Podcast', icon: Headphones },
    { id: 'video_explainer', label: 'Video Lesson', icon: Film },
    { id: 'mind_map', label: 'Mind Map', icon: GitBranch },
    { id: 'flashcards', label: 'Flashcards', icon: Layers },
    { id: 'quiz', label: 'Quiz', icon: HelpCircle },
    { id: 'presentation', label: 'Slides', icon: Presentation },
    { id: 'research_tools', label: 'Research Lab', icon: FlaskConical },
  ];

  return (
    <div className="flex flex-col h-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/80 overflow-hidden">
      {/* Studio Tabs Bar */}
      <div className="p-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60">
        <div className="flex flex-wrap gap-1">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback Banner */}
      {(errorMsg || statusToast) && (
        <div className="px-3.5 pt-2.5">
          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}
          {statusToast && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
              {statusToast}
            </div>
          )}
        </div>
      )}

      {/* Active Studio Tool Content */}
      <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-4">
        {/* 1. STUDY GUIDE */}
        {activeTab === 'study_guide' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">AI Study Guide Generator</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Summary, formulas, definitions, Q&amp;As, revision sheet &amp; exam traps from your sources
                </p>
              </div>
              <div className="flex items-center gap-2">
                {notebook.studyGuide && (
                  <button
                    type="button"
                    onClick={() => void handleSaveStudyGuideToNotes()}
                    className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Note
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleGenerateStudyGuide()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {busyAction === 'study_guide' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  {notebook.studyGuide ? 'Regenerate Guide' : 'Generate Study Guide'}
                </button>
              </div>
            </div>

            {!notebook.studyGuide ? (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Click <strong>Generate Study Guide</strong> to build a structured revision master guide grounded in{' '}
                <strong>{notebook.chapterTitle}</strong>.
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/8 p-3.5 space-y-1">
                  <div className="font-bold text-indigo-700 dark:text-indigo-200">Chapter Overview</div>
                  <div className="text-slate-800 dark:text-slate-100 leading-relaxed">
                    <FormattedStudyText content={notebook.studyGuide.summary} />
                  </div>
                </div>

                {notebook.studyGuide.importantConcepts.length > 0 && (
                  <div className="space-y-2">
                    <div className="font-bold text-slate-900 dark:text-white">Core Concepts</div>
                    {notebook.studyGuide.importantConcepts.map((c, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">{c.title}</span>
                          <span className="text-[10px] text-slate-500">{c.sourceRef}</span>
                        </div>
                        <div className="text-slate-700 dark:text-slate-300">
                          <FormattedStudyText content={c.explanation} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {notebook.studyGuide.keyDefinitions.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="font-bold text-slate-900 dark:text-white">Key Definitions</div>
                    <div className="grid grid-cols-1 gap-2">
                      {notebook.studyGuide.keyDefinitions.map((d, i) => (
                        <div key={i} className="rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-2.5">
                          <strong className="text-indigo-700 dark:text-indigo-300">{d.term}: </strong>
                          <span className="text-slate-700 dark:text-slate-300">
                            <FormattedStudyText inline content={d.definition} />
                          </span>
                          <span className="ml-2 text-[10px] text-slate-400">({d.sourceRef})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {notebook.studyGuide.importantFormulas.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="font-bold text-slate-900 dark:text-white">Important Formulas &amp; Laws</div>
                    {notebook.studyGuide.importantFormulas.map((f, i) => (
                      <div key={i} className="rounded-xl border border-amber-500/35 bg-amber-500/8 p-3 space-y-1">
                        <div className="font-bold text-amber-800 dark:text-amber-200">{f.name}</div>
                        <div className="font-mono text-xs text-slate-900 dark:text-white">
                          <FormattedStudyText inline content={f.formula} />
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-300">
                          {f.variables} {f.unit ? `· Unit: ${f.unit}` : ''} · {f.sourceRef}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {notebook.studyGuide.datesAndEvents.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="font-bold text-slate-900 dark:text-white">Important Dates &amp; Milestones</div>
                    {notebook.studyGuide.datesAndEvents.map((ev, i) => (
                      <div key={i} className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5">
                        <span className="font-bold text-sky-700 dark:text-sky-300">{ev.dateOrPeriod}: </span>
                        <span className="font-medium text-slate-900 dark:text-white">{ev.event}</span>
                        <span className="text-slate-600 dark:text-slate-400"> — {ev.significance}</span>
                      </div>
                    ))}
                  </div>
                )}

                {notebook.studyGuide.importantQAs.length > 0 && (
                  <div className="space-y-2">
                    <div className="font-bold text-slate-900 dark:text-white">Exam Questions &amp; Model Answers</div>
                    {notebook.studyGuide.importantQAs.map((qa, i) => (
                      <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                        <div className="flex items-start justify-between gap-2 font-semibold text-slate-900 dark:text-white">
                          <span>Q{i + 1}. <FormattedStudyText inline content={qa.question} /></span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 shrink-0">
                            {qa.marksHint}
                          </span>
                        </div>
                        <div className="text-slate-700 dark:text-slate-300">
                          <FormattedStudyText content={qa.answer} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1.5">
                    <div className="font-bold text-slate-900 dark:text-white">Short-Answer Notes</div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                      {notebook.studyGuide.shortNotes.map((s, i) => (
                        <li key={i}><FormattedStudyText inline content={s} /></li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-3 space-y-1.5">
                    <div className="font-bold text-emerald-800 dark:text-emerald-200">Last-Minute Revision Crib Sheet</div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-200">
                      {notebook.studyGuide.lastMinuteRevision.map((s, i) => (
                        <li key={i}><FormattedStudyText inline content={s} /></li>
                      ))}
                    </ul>
                  </div>
                </div>

                {notebook.studyGuide.longNotes.length > 0 && (
                  <div className="space-y-2">
                    <div className="font-bold text-slate-900 dark:text-white">Long-Answer Study Notes</div>
                    {notebook.studyGuide.longNotes.map((ln, i) => (
                      <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                        <div className="font-bold text-slate-900 dark:text-white">{ln.heading}</div>
                        <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                          {ln.points.map((pt, j) => (
                            <li key={j}><FormattedStudyText inline content={pt} /></li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                <div className="rounded-xl border border-violet-500/30 bg-violet-500/8 p-3.5 space-y-2">
                  <div className="font-bold text-violet-800 dark:text-violet-200">Exam Preparation Guide</div>
                  <div><strong>High Weightage:</strong> {notebook.studyGuide.examPrepGuide.highWeightageTopics.join(' · ')}</div>
                  <div><strong>Common Traps:</strong> {notebook.studyGuide.examPrepGuide.commonTraps.join(' · ')}</div>
                  <div><strong>Revision Checklist:</strong> {notebook.studyGuide.examPrepGuide.checklist.join(' · ')}</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. AUDIO OVERVIEW (2-Host Podcast with real WAV Audio) */}
        {activeTab === 'audio_overview' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">AI Audio Overview (2-Host Podcast)</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Real synthesized conversation between hosts Aarav &amp; Meera in your chosen language
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={podcastLang}
                  onChange={(e) => setPodcastLang(e.target.value as SupportedLanguage)}
                  aria-label="Audio Overview Language"
                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-white"
                >
                  {LANGUAGE_OPTIONS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nativeLabel}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleGenerateAudioOverview()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {busyAction === 'audio_overview' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Headphones className="w-3.5 h-3.5" />
                  )}
                  {notebook.audioOverviewMeta ? 'Regenerate Audio' : 'Generate Podcast Audio'}
                </button>
              </div>
            </div>

            {podcastAudioUrl && (
              <div className="rounded-2xl border border-indigo-500/40 bg-gradient-to-br from-indigo-950/90 to-slate-950 text-white p-4 space-y-3">
                <audio
                  ref={audioRef}
                  src={podcastAudioUrl}
                  onLoadedMetadata={(e) => setPodcastDuration(e.currentTarget.duration || 0)}
                  onTimeUpdate={(e) => setPodcastTime(e.currentTarget.currentTime || 0)}
                  onPlay={() => setPodcastPlaying(true)}
                  onPause={() => setPodcastPlaying(false)}
                  onEnded={() => setPodcastPlaying(false)}
                />
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                      {notebook.audioOverviewMeta?.hostAName || 'Aarav'} &amp; {notebook.audioOverviewMeta?.hostBName || 'Meera'}
                    </div>
                    <div className="text-sm font-bold truncate">
                      {notebook.audioOverviewMeta?.title || `${notebook.chapterTitle} Overview`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={podcastSpeed}
                      onChange={(e) => setPodcastSpeed(Number(e.target.value))}
                      aria-label="Playback Speed"
                      className="rounded-lg bg-slate-800 border border-slate-700 px-2 py-1 text-xs font-semibold text-white"
                    >
                      <option value={0.75}>0.75x</option>
                      <option value={1}>1.0x</option>
                      <option value={1.25}>1.25x</option>
                      <option value={1.5}>1.5x</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleDownloadPodcastWav}
                      title="Download WAV audio"
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      WAV
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (!audioRef.current) return;
                      if (podcastPlaying) {
                        audioRef.current.pause();
                      } else {
                        void audioRef.current.play();
                      }
                    }}
                    className="w-10 h-10 rounded-full bg-indigo-500 hover:bg-indigo-400 flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label={podcastPlaying ? 'Pause audio' : 'Play audio'}
                  >
                    {podcastPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1, Math.round(podcastDuration))}
                    value={Math.min(Math.round(podcastTime), Math.max(1, Math.round(podcastDuration)))}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (audioRef.current) audioRef.current.currentTime = val;
                      setPodcastTime(val);
                    }}
                    className="flex-1 accent-indigo-400"
                    aria-label="Audio seekbar"
                  />
                  <span className="font-mono text-[11px] text-slate-300 tabular-nums shrink-0">
                    {Math.floor(podcastTime / 60)}:{String(Math.floor(podcastTime % 60)).padStart(2, '0')} /{' '}
                    {Math.floor(podcastDuration / 60)}:{String(Math.floor(podcastDuration % 60)).padStart(2, '0')}
                  </span>
                </div>
              </div>
            )}

            {notebook.audioOverviewMeta ? (
              <div className="space-y-3">
                {notebook.audioOverviewMeta.highlights.length > 0 && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 text-xs space-y-1">
                    <div className="font-bold text-slate-900 dark:text-white">Key Takeaways Covered</div>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                      {notebook.audioOverviewMeta.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                  {notebook.audioOverviewMeta.turns.map((turn, idx) => {
                    const isA = turn.speaker === notebook.audioOverviewMeta?.hostAName;
                    return (
                      <div
                        key={idx}
                        className={`rounded-xl border p-3 text-xs ${
                          isA
                            ? 'border-indigo-500/30 bg-indigo-500/8'
                            : 'border-emerald-500/30 bg-emerald-500/8'
                        }`}
                      >
                        <div className={`font-bold mb-0.5 ${isA ? 'text-indigo-700 dark:text-indigo-300' : 'text-emerald-700 dark:text-emerald-300'}`}>
                          {turn.speaker}
                        </div>
                        <div className="text-slate-800 dark:text-slate-200 leading-relaxed">{turn.text}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Click <strong>Generate Podcast Audio</strong> to synthesize a genuine multi-speaker audio explanation of{' '}
                <strong>{notebook.chapterTitle}</strong>.
              </div>
            )}
          </div>
        )}

        {/* 3. VIDEO EXPLAINER */}
        {activeTab === 'video_explainer' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">AI Video Lesson Explainer</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Real animated Canvas scenes, Gemini TTS narration, captions &amp; 720p WebM video export
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={videoDurationPreset}
                  onChange={(e) => setVideoDurationPreset(e.target.value as '1min' | '2min' | '3min')}
                  aria-label="Video Length"
                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-white"
                >
                  <option value="1min">~1 min Brief</option>
                  <option value="2min">~2 min Lesson</option>
                  <option value="3min">~3 min Deep</option>
                </select>
                <select
                  value={videoVoice}
                  onChange={(e) => setVideoVoice(e.target.value as StudioVoiceId)}
                  aria-label="Narrator Voice"
                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-white"
                >
                  {STUDIO_AI_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleGenerateVideoExplainer()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {busyAction === 'video_explainer' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Film className="w-3.5 h-3.5" />
                  )}
                  {videoLesson ? 'Regenerate Video' : 'Create Video Explainer'}
                </button>
              </div>
            </div>

            {videoLesson && videoLesson.scenes[videoSceneIdx] ? (
              <div className="space-y-3">
                <StudioVideoCanvas
                  visualType={videoLesson.scenes[videoSceneIdx].visualType}
                  labels={videoLesson.scenes[videoSceneIdx].diagramLabels}
                  equation={videoLesson.scenes[videoSceneIdx].keyEquationOrRule}
                  activeCaption={videoLesson.scenes[videoSceneIdx].narrationScript}
                  sceneHeading={videoLesson.scenes[videoSceneIdx].heading}
                  sceneIndex={videoSceneIdx}
                  totalScenes={videoLesson.scenes.length}
                  playing={videoPlaying}
                  compact
                  subjectDomain={videoLesson.subjectDomain}
                  subject={notebook.subject}
                  chapter={notebook.chapterTitle}
                  visualEnvironment={videoLesson.visualEnvironment}
                  keyFigure={videoLesson.keyFigure}
                  isAiReconstruction={videoLesson.isAiReconstruction}
                  visualElements={videoLesson.visualElements}
                  actors={videoLesson.scenes[videoSceneIdx].actors}
                  characterAction={videoLesson.scenes[videoSceneIdx].characterAction}
                  cameraShot={videoLesson.scenes[videoSceneIdx].cameraShot}
                  settingBackdrop={videoLesson.scenes[videoSceneIdx].settingBackdrop}
                  showCaptions={videoShowCaptions}
                  onReplayScene={() => {
                    setVideoPlaying(false);
                    window.setTimeout(() => setVideoPlaying(true), 60);
                  }}
                />

                {/* Video Player Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setVideoPlaying((p) => !p)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      {videoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {videoPlaying ? 'Pause' : 'Play + AI Voice'}
                    </button>
                    <button
                      type="button"
                      disabled={videoSceneIdx <= 0}
                      onClick={() => setVideoSceneIdx((i) => Math.max(0, i - 1))}
                      className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={videoSceneIdx + 1 >= videoLesson.scenes.length}
                      onClick={() =>
                        setVideoSceneIdx((i) => Math.min(videoLesson.scenes.length - 1, i + 1))
                      }
                      className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <label className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 cursor-pointer ml-1">
                      <input
                        type="checkbox"
                        checked={videoShowCaptions}
                        onChange={(e) => setVideoShowCaptions(e.target.checked)}
                      />
                      Captions
                    </label>
                  </div>

                  <button
                    type="button"
                    disabled={videoExportPct !== null}
                    onClick={() => void handleExportVideoWebM()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {videoExportPct !== null ? `Rendering ${videoExportPct}%` : 'Export 720p WebM'}
                  </button>
                </div>

                {videoExportPct !== null && (
                  <div className="rounded-xl border border-indigo-500/35 bg-indigo-500/10 p-3 text-xs space-y-1.5">
                    <div className="flex items-center justify-between font-semibold text-indigo-700 dark:text-indigo-200">
                      <span>{videoExportLabel}</span>
                      <span>{videoExportPct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-indigo-500 transition-all" style={{ width: `${videoExportPct}%` }} />
                    </div>
                  </div>
                )}

                {/* Scene Breakdown */}
                {(() => {
                  const activeScene = videoLesson.scenes[videoSceneIdx];
                  if (!activeScene) return null;
                  return (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1.5">
                      <div className="font-bold text-slate-900 dark:text-white">
                        Scene {videoSceneIdx + 1}: {activeScene.heading}
                      </div>
                      <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                        {(activeScene.teachingSteps || []).map((st, idx) => (
                          <li key={idx}><FormattedStudyText inline content={st} /></li>
                        ))}
                      </ul>
                      <div className="text-emerald-700 dark:text-emerald-300 font-medium">
                        Analogy: {activeScene.analogyNote}
                      </div>
                    </div>
                  );
                })()}

                {videoLesson.followUpQuestions?.length > 0 && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs">
                    <div className="font-bold text-slate-900 dark:text-white">Quick Concept Check</div>
                    {videoLesson.followUpQuestions.map((fq, qIdx) => {
                      const chosen = videoQuizAnswers[qIdx];
                      return (
                        <div key={qIdx} className="space-y-1.5 pt-1 border-t border-slate-200 dark:border-slate-800 first:border-t-0">
                          <div className="font-medium text-slate-900 dark:text-white">{fq.question}</div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {fq.options.map((opt) => {
                              const selected = chosen === opt;
                              const isCorrect = opt.trim().toLowerCase() === fq.correctAnswer.trim().toLowerCase();
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setVideoQuizAnswers((p) => ({ ...p, [qIdx]: opt }))}
                                  className={`text-left rounded-lg border px-2.5 py-1.5 cursor-pointer ${
                                    chosen
                                      ? isCorrect
                                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                                        : selected
                                          ? 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200'
                                          : 'border-slate-200 dark:border-slate-800 opacity-70'
                                      : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          {chosen && (
                            <div className="text-[11px] text-slate-600 dark:text-slate-300">{fq.explanation}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Click <strong>Create Video Explainer</strong> to build a multi-scene animated video lesson strictly grounded in your chapter and uploaded sources.
              </div>
            )}
          </div>
        )}

        {/* 4. MIND MAP */}
        {activeTab === 'mind_map' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Interactive Chapter Mind Map</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Click any node to inspect definitions, formulas &amp; examples; zoom or expand branches
                </p>
              </div>
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void handleGenerateMindMap()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                {busyAction === 'mind_map' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <GitBranch className="w-3.5 h-3.5" />
                )}
                {notebook.mindMap ? 'Regenerate Mind Map' : 'Generate Mind Map'}
              </button>
            </div>

            {notebook.mindMap ? (
              <StudioMindMapViewer mindMap={notebook.mindMap} />
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Click <strong>Generate Mind Map</strong> to map all concepts, subtopics, formulas, and examples of{' '}
                <strong>{notebook.chapterTitle}</strong>.
              </div>
            )}
          </div>
        )}

        {/* 5. FLASHCARDS */}
        {activeTab === 'flashcards' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">AI Flashcard Deck</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Flip cards, filter Easy/Medium/Difficult, run Revision Mode &amp; track mastery
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {notebook.flashcards && notebook.flashcards.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleSaveFlashcardsToNotes()}
                    className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Deck
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleGenerateFlashcards()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {busyAction === 'flashcards' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Layers className="w-3.5 h-3.5" />
                  )}
                  {notebook.flashcards?.length ? 'Regenerate Cards' : 'Generate Flashcards'}
                </button>
              </div>
            </div>

            {notebook.flashcards && notebook.flashcards.length > 0 ? (
              <div className="space-y-3">
                {/* Filter & Revision Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap gap-1">
                    {(['all', 'easy', 'medium', 'difficult'] as const).map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => {
                          setFcDifficultyFilter(tier);
                          setFcIndex(0);
                          setFcFlipped(false);
                        }}
                        className={`px-2.5 py-1 rounded-lg font-semibold capitalize cursor-pointer ${
                          fcDifficultyFilter === tier
                            ? 'bg-indigo-600 text-white'
                            : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setFcRevisionMode((r) => !r);
                        setFcIndex(0);
                        setFcFlipped(false);
                      }}
                      className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                        fcRevisionMode
                          ? 'bg-amber-600 text-white'
                          : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Revision Mode {fcRevisionMode ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const ids = (notebook.flashcards || []).map((c) => c.id);
                        setFcOrder([...ids].sort(() => Math.random() - 0.5));
                        setFcIndex(0);
                        setFcFlipped(false);
                      }}
                      className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
                      title="Shuffle deck"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>
                    Mastered: {notebook.flashcards.filter((c) => c.mastered).length}/{notebook.flashcards.length}
                  </span>
                  <span>
                    Card {filteredFlashcards.length > 0 ? fcIndex + 1 : 0} of {filteredFlashcards.length}
                  </span>
                </div>

                {/* 3D Flip Card */}
                {currentCard && (
                  <div className="space-y-3">
                    <div
                      onClick={() => setFcFlipped((f) => !f)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setFcFlipped((f) => !f);
                        }
                      }}
                      className="min-h-[210px] rounded-2xl border-2 border-indigo-500/40 bg-gradient-to-br from-slate-50 to-indigo-50/70 dark:from-slate-900 dark:to-indigo-950/40 p-5 flex flex-col justify-between cursor-pointer select-none shadow-sm hover:border-indigo-500 transition-all"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="px-2 py-0.5 rounded-md font-bold uppercase bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                          {fcFlipped ? 'Answer' : 'Question'} · {currentCard.difficulty}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {currentCard.conceptTag} · {currentCard.sourceRef}
                        </span>
                      </div>

                      <div className="my-4 text-center text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                        <FormattedStudyText content={fcFlipped ? currentCard.back : currentCard.front} />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{!fcFlipped && currentCard.hint ? `Hint: ${currentCard.hint}` : 'Click card to flip'}</span>
                        <span className={currentCard.mastered ? 'text-emerald-600 dark:text-emerald-300 font-bold' : ''}>
                          {currentCard.mastered ? '✓ Mastered' : 'Learning'}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={fcIndex <= 0}
                          onClick={() => {
                            setFcIndex((i) => Math.max(0, i - 1));
                            setFcFlipped(false);
                          }}
                          className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                        >
                          Previous
                        </button>
                        <button
                          type="button"
                          disabled={fcIndex + 1 >= filteredFlashcards.length}
                          onClick={() => {
                            setFcIndex((i) => Math.min(filteredFlashcards.length - 1, i + 1));
                            setFcFlipped(false);
                          }}
                          className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                        >
                          Next
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateNotebook((prev) => ({
                              ...prev,
                              flashcards: (prev.flashcards || []).map((c) =>
                                c.id === currentCard.id ? { ...c, mastered: false } : c
                              ),
                              updatedAtMs: Date.now(),
                            }));
                            if (fcIndex + 1 < filteredFlashcards.length) {
                              setFcIndex((i) => i + 1);
                              setFcFlipped(false);
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200 text-xs font-semibold cursor-pointer"
                        >
                          Needs Practice
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateNotebook((prev) => ({
                              ...prev,
                              flashcards: (prev.flashcards || []).map((c) =>
                                c.id === currentCard.id ? { ...c, mastered: true } : c
                              ),
                              updatedAtMs: Date.now(),
                            }));
                            if (fcIndex + 1 < filteredFlashcards.length) {
                              setFcIndex((i) => i + 1);
                              setFcFlipped(false);
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          Mark Mastered
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Click <strong>Generate Flashcards</strong> to create chapter flashcards across Easy, Medium &amp; Difficult levels.
              </div>
            )}
          </div>
        )}

        {/* 6. QUIZ GENERATOR (All 7 question types + Auto Evaluation + Mistake Vault Sync) */}
        {activeTab === 'quiz' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-slate-900 dark:text-white">AI Syllabus Quiz Generator</div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={quizDifficulty}
                    onChange={(e) => setQuizDifficulty(e.target.value as 'easy' | 'medium' | 'difficult' | 'mixed')}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                  >
                    <option value="mixed">Mixed Difficulty</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="difficult">Difficult / HOTS</option>
                  </select>
                  <select
                    value={quizCount}
                    onChange={(e) => setQuizCount(Number(e.target.value))}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                  >
                    <option value={5}>5 Qs</option>
                    <option value={7}>7 Qs</option>
                    <option value={10}>10 Qs</option>
                    <option value={14}>14 Qs</option>
                  </select>
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => void handleGenerateQuiz()}
                    className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    {busyAction === 'quiz' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    {notebook.lastQuizQuestions?.length ? 'New Quiz' : 'Generate Quiz'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {ALL_QUIZ_TYPES.map((qt) => {
                  const active = quizTypes.includes(qt.id);
                  return (
                    <button
                      key={qt.id}
                      type="button"
                      onClick={() =>
                        setQuizTypes((prev) =>
                          prev.includes(qt.id) ? prev.filter((x) => x !== qt.id) : [...prev, qt.id]
                        )
                      }
                      className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                        active
                          ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-200 border border-indigo-500/40'
                          : 'border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {qt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {notebook.lastQuizAttempt && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs space-y-1.5">
                <div className="flex items-center justify-between font-bold text-emerald-800 dark:text-emerald-200">
                  <span>
                    Score: {notebook.lastQuizAttempt.score}/{notebook.lastQuizAttempt.total} ({notebook.lastQuizAttempt.percentage}%)
                  </span>
                  <span>Auto-synced mistakes to Mistake Bank</span>
                </div>
                {notebook.lastQuizAttempt.weakTopics.length > 0 && (
                  <div className="text-amber-800 dark:text-amber-200">
                    <strong>Weak Topics Detected:</strong> {notebook.lastQuizAttempt.weakTopics.join(', ')}
                  </div>
                )}
              </div>
            )}

            {notebook.lastQuizQuestions && notebook.lastQuizQuestions.length > 0 ? (
              <div className="space-y-3">
                {notebook.lastQuizQuestions.map((q, idx) => {
                  const resultItem = notebook.lastQuizAttempt?.breakdown.find((b) => b.questionId === q.id);
                  const rightPool = q.matchPairs
                    ? [...q.matchPairs.map((p) => p.right)].sort()
                    : [];

                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border p-3.5 text-xs space-y-2 ${
                        resultItem
                          ? resultItem.isCorrect
                            ? 'border-emerald-500/40 bg-emerald-500/5'
                            : 'border-rose-500/40 bg-rose-500/5'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-bold text-indigo-700 dark:text-indigo-300 uppercase text-[10px]">
                          Q{idx + 1} · {q.type.replace('_', ' ')} · {q.difficulty} · {q.conceptTag}
                        </span>
                        <span className="text-[10px] text-slate-400">{q.sourceRef}</span>
                      </div>

                      <div className="font-semibold text-slate-900 dark:text-white leading-snug">
                        <FormattedStudyText content={q.prompt} />
                      </div>

                      {q.type === 'mcq' && q.options && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {q.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              disabled={Boolean(resultItem)}
                              onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: opt }))}
                              className={`text-left rounded-lg border px-2.5 py-1.5 cursor-pointer ${
                                quizAnswers[q.id] === opt
                                  ? 'border-indigo-500 bg-indigo-500/15 font-semibold'
                                  : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                              }`}
                            >
                              <FormattedStudyText inline content={opt} />
                            </button>
                          ))}
                        </div>
                      )}

                      {q.type === 'true_false' && (
                        <div className="flex gap-2">
                          {['True', 'False'].map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              disabled={Boolean(resultItem)}
                              onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: opt }))}
                              className={`px-4 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                                quizAnswers[q.id] === opt
                                  ? 'border-indigo-500 bg-indigo-500/15'
                                  : 'border-slate-300 dark:border-slate-700'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}

                      {q.type === 'match_following' && q.matchPairs && (
                        <div className="space-y-1.5">
                          {q.matchPairs.map((pair, pIdx) => (
                            <div key={pIdx} className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                              <div className="rounded-lg bg-slate-100 dark:bg-slate-900 px-2.5 py-1.5 font-medium">
                                {pIdx + 1}. {pair.left}
                              </div>
                              <select
                                disabled={Boolean(resultItem)}
                                value={matchSelections[q.id]?.[pair.left] || ''}
                                onChange={(e) =>
                                  setMatchSelections((prev) => ({
                                    ...prev,
                                    [q.id]: {
                                      ...(prev[q.id] || {}),
                                      [pair.left]: e.target.value,
                                    },
                                  }))
                                }
                                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs"
                              >
                                <option value="">Select match...</option>
                                {rightPool.map((rOpt, rIdx) => (
                                  <option key={rIdx} value={rOpt}>
                                    {rOpt}
                                  </option>
                                ))}
                              </select>
                            </div>
                          ))}
                        </div>
                      )}

                      {['fill_blank', 'short', 'application', 'hots'].includes(q.type) && (
                        <textarea
                          rows={q.type === 'fill_blank' ? 1 : 2}
                          disabled={Boolean(resultItem)}
                          value={quizAnswers[q.id] || ''}
                          onChange={(e) => setQuizAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                          placeholder={
                            q.type === 'fill_blank'
                              ? 'Type the missing word or value...'
                              : 'Write your step-by-step explanation / answer...'
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                        />
                      )}

                      {resultItem && (
                        <div className="pt-1.5 border-t border-slate-200 dark:border-slate-800 space-y-1">
                          <div className="flex items-center gap-1.5 font-bold">
                            {resultItem.isCorrect ? (
                              <span className="text-emerald-600 dark:text-emerald-300 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                              </span>
                            ) : (
                              <span className="text-rose-600 dark:text-rose-300 flex items-center gap-1">
                                <XCircle className="w-3.5 h-3.5" /> Correct Answer: {resultItem.correctAnswer}
                              </span>
                            )}
                          </div>
                          <div className="text-slate-600 dark:text-slate-300">
                            <FormattedStudyText inline content={resultItem.explanation} />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {!notebook.lastQuizAttempt && (
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => void handleSubmitQuiz()}
                    className="w-full min-h-[42px] rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-xs font-bold text-white cursor-pointer"
                  >
                    {busyAction === 'evaluate_quiz' ? 'Evaluating with AI...' : 'Submit & Auto-Grade Quiz'}
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Choose question formats above and click <strong>Generate Quiz</strong> to test your syllabus mastery.
              </div>
            )}
          </div>
        )}

        {/* 7. PRESENTATION GENERATOR */}
        {activeTab === 'presentation' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">AI Presentation Generator</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Intro, concepts, visual diagram specs, worked examples &amp; PDF/HTML slide deck export
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {notebook.presentation && (
                  <>
                    <button
                      type="button"
                      onClick={() => downloadSlidesPdf(notebook.presentation!, profile)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      PDF Slides
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadSlidesHtml}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      HTML Deck
                    </button>
                  </>
                )}
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleGeneratePresentation()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {busyAction === 'presentation' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Presentation className="w-3.5 h-3.5" />
                  )}
                  {notebook.presentation ? 'Regenerate Deck' : 'Generate Presentation'}
                </button>
              </div>
            </div>

            {notebook.presentation && notebook.presentation.slides[slideIdx] ? (
              <div className="space-y-3">
                {(() => {
                  const slide = notebook.presentation!.slides[slideIdx];
                  return (
                    <div className="rounded-2xl border border-indigo-500/40 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-5 space-y-3 shadow-lg">
                      <div className="flex items-center justify-between text-[11px] text-sky-300">
                        <span className="uppercase font-bold tracking-wider">
                          Slide {slide.slideNumber} of {notebook.presentation!.slides.length} · {slide.slideType}
                        </span>
                        <span className="text-slate-400">{slide.sourceRef}</span>
                      </div>
                      <h5 className="text-base sm:text-lg font-bold text-white leading-snug">{slide.title}</h5>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200 list-disc pl-4">
                        {slide.bullets.map((b, i) => (
                          <li key={i}><FormattedStudyText inline content={b} /></li>
                        ))}
                      </ul>
                      {slide.visualDiagramSpec && (
                        <div className="rounded-xl border border-sky-400/35 bg-sky-500/10 p-3 text-xs space-y-1">
                          <div className="font-bold text-sky-300">
                            Diagram: {slide.visualDiagramSpec.diagramTitle}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {slide.visualDiagramSpec.elements.map((el, i) => (
                              <React.Fragment key={i}>
                                <span className="px-2 py-0.5 rounded bg-slate-900/90 border border-sky-500/40 font-medium">
                                  {el}
                                </span>
                                {i + 1 < slide.visualDiagramSpec!.elements.length && (
                                  <span className="text-sky-400">→</span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                          <div className="text-slate-300">{slide.visualDiagramSpec.relationship}</div>
                        </div>
                      )}
                      {slide.exampleBox && (
                        <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs text-emerald-100">
                          <strong>Worked Example:</strong> <FormattedStudyText inline content={slide.exampleBox} />
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={slideIdx <= 0}
                      onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                    >
                      Prev Slide
                    </button>
                    <button
                      type="button"
                      disabled={slideIdx + 1 >= notebook.presentation.slides.length}
                      onClick={() => setSlideIdx((i) => Math.min(notebook.presentation!.slides.length - 1, i + 1))}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                    >
                      Next Slide
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSpeakerNotes((s) => !s)}
                    className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                  >
                    {showSpeakerNotes ? 'Hide Speaker Notes' : 'Show Speaker Notes'}
                  </button>
                </div>

                {showSpeakerNotes && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 text-xs text-slate-700 dark:text-slate-300">
                    <strong>Speaker Notes:</strong> {notebook.presentation.slides[slideIdx].speakerNotes}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Click <strong>Generate Presentation</strong> to build visually structured teaching slides with diagram blueprints &amp; PDF export.
              </div>
            )}
          </div>
        )}

        {/* 8. ADVANCED RESEARCH LAB */}
        {activeTab === 'research_tools' && (
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Advanced AI Research Suite</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Compare chapters, extract formulas, timelines, confused concepts, worksheets &amp; revision plans
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {RESEARCH_TOOLS_LIST.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setSelectedTool(tool.id)}
                  className={`text-left rounded-xl border p-2 text-[11px] cursor-pointer transition-colors ${
                    selectedTool === tool.id
                      ? 'border-indigo-500 bg-indigo-500/12 text-indigo-700 dark:text-indigo-200 font-bold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                  }`}
                >
                  {tool.label}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 space-y-2.5 text-xs">
              {selectedTool === 'compare_chapters' && (
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-200">
                    Select Second Chapter to Compare with &ldquo;{notebook.chapterTitle}&rdquo;
                  </label>
                  <select
                    value={compareChapterKey || otherChapters[0]?.key || ''}
                    onChange={(e) => setCompareChapterKey(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                  >
                    {otherChapters.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {selectedTool === 'concept_diff' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Concept A (e.g. Series Circuit)"
                    value={conceptA}
                    onChange={(e) => setConceptA(e.target.value)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Concept B (e.g. Parallel Circuit)"
                    value={conceptB}
                    onChange={(e) => setConceptB(e.target.value)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                  />
                </div>
              )}

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void handleRunResearchTool()}
                className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                {busyAction === 'research_tools' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FlaskConical className="w-3.5 h-3.5" />
                )}
                Run {RESEARCH_TOOLS_LIST.find((t) => t.id === selectedTool)?.label}
              </button>
            </div>

            {activeResearchOutput && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-sm text-slate-900 dark:text-white">
                    {activeResearchOutput.title}
                  </div>
                  <div className="flex items-center gap-2">
                    {activeResearchOutput.worksheetQuestions && activeResearchOutput.worksheetQuestions.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          downloadResearchWorksheetPdf(
                            {
                              title: activeResearchOutput.title,
                              subject: notebook.subject,
                              chapter: notebook.chapterTitle,
                              summary: activeResearchOutput.summary,
                              questions: activeResearchOutput.worksheetQuestions!,
                            },
                            profile
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        Download Worksheet PDF
                      </button>
                    )}
                    {activeResearchOutput.scheduleBlocks && activeResearchOutput.scheduleBlocks.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const today = new Date(`${getLocalDateStr()}T12:00:00Z`);
                          const tasks: StudyPlanItem[] = activeResearchOutput.scheduleBlocks!.map((b, i) => {
                            const d = new Date(today);
                            d.setUTCDate(d.getUTCDate() + Math.max(0, b.dayOffset));
                            return {
                              id: `res_sched_${Date.now()}_${i}`,
                              uid: profile.uid,
                              date: d.toISOString().slice(0, 10),
                              startTime: '18:00',
                              durationMinutes: b.durationMinutes || 35,
                              subject: notebook.subject,
                              chapterTitle: `${notebook.chapterTitle}: ${b.focusTopic}`,
                              taskType: b.taskType || 'revision',
                              completed: false,
                              source: 'ai',
                            };
                          });
                          void onSavePlanBatch(tasks).then(() => notify('Added schedule blocks to Study Planner!'));
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                      >
                        <Calendar className="w-3 h-3" />
                        Sync to Study Planner
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  <FormattedStudyText content={activeResearchOutput.summary} />
                </p>

                {activeResearchOutput.sections.map((sec, sIdx) => (
                  <div key={sIdx} className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <div className="font-bold text-indigo-700 dark:text-indigo-300">{sec.heading}</div>
                    {sec.comparisonRows && sec.comparisonRows.length > 0 && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[11px]">
                          <thead>
                            <tr className="border-b border-slate-300 dark:border-slate-700">
                              <th className="py-1.5 pr-2 font-bold">Aspect</th>
                              <th className="py-1.5 pr-2 font-bold">Item A</th>
                              <th className="py-1.5 font-bold">Item B</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {sec.comparisonRows.map((row, rIdx) => (
                              <tr key={rIdx}>
                                <td className="py-1.5 pr-2 font-semibold">{row.aspect}</td>
                                <td className="py-1.5 pr-2"><FormattedStudyText inline content={row.itemA} /></td>
                                <td className="py-1.5"><FormattedStudyText inline content={row.itemB} /></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    {sec.items.length > 0 && (
                      <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                        {sec.items.map((it, i) => (
                          <li key={i}><FormattedStudyText inline content={it} /></li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}

                {activeResearchOutput.worksheetQuestions && activeResearchOutput.worksheetQuestions.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <div className="font-bold text-slate-900 dark:text-white">Generated Worksheet Questions</div>
                    {activeResearchOutput.worksheetQuestions.map((wq) => (
                      <div key={wq.number} className="rounded-lg bg-slate-50 dark:bg-slate-950/60 p-2.5 space-y-1">
                        <div className="font-semibold">
                          Q{wq.number} [{wq.section} · {wq.marks}M]: <FormattedStudyText inline content={wq.prompt} />
                        </div>
                        <div className="text-[11px] text-slate-500">Hint: {wq.answerHint}</div>
                      </div>
                    ))}
                  </div>
                )}

                {activeResearchOutput.scheduleBlocks && activeResearchOutput.scheduleBlocks.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <div className="font-bold text-slate-900 dark:text-white">Daily Revision Roadmap</div>
                    {activeResearchOutput.scheduleBlocks.map((b, i) => (
                      <div key={i} className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-950/60 px-2.5 py-1.5">
                        <span>
                          <strong>Day {b.dayOffset + 1}:</strong> {b.focusTopic} ({b.taskType})
                        </span>
                        <span className="font-mono text-[11px] text-indigo-600 dark:text-indigo-300">
                          {b.durationMinutes}m
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
