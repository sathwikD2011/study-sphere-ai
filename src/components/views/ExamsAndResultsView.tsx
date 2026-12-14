import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Download,
  Flame,
  ListChecks,
  Lock,
  Maximize2,
  Mic,
  Printer,
  RefreshCw,
  RotateCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { getDevicePhotosSentToday, postAiJson, recordDevicePhotosSent } from '../../lib/aiClient';
import {
  DAILY_LONG_ANSWER_MINIMUM,
  countAttemptedLongAnswersInExam,
  getDailyLongAnswerCount,
  isLongAnswerQuestion,
  recordCompletedLongAnswers,
} from '../../lib/dailyRulesEngine';
import { playClickSound, playCorrectSound, playWrongSound } from '../../lib/gameAudio';
import { getTranslations } from '../../lib/i18n';
import { computeExamCountdown, computeSubjectMasteryAnalysis } from '../../lib/masteryEngine';
import { downloadQuestionPaperPdf } from '../../lib/pdfExport';
import {
  formatShortSeconds,
  getExamQuestionSeconds,
  getQuestionDifficultyLabel,
} from '../../lib/questionTimer';
import { AiEngineSelector } from '../AiEngineSelector';
import { ExamAccuracyInfographic } from '../Charts';
import { FormattedStudyText } from '../FormattedStudyText';
import { NotebookPhotoGraderCard } from '../NotebookPhotoGraderCard';
import { OralVivaLab } from '../OralVivaLab';
import type {
  ChapterProgress,
  ExamEvaluationReport,
  ExamQuestion,
  ExamRecord,
  MistakeVaultItem,
  StudyNote,
  StudyPlanItem,
  SubjectSyllabus,
  UserProfile,
} from '../../types/studySphere';

interface UploadedSheetPage {
  id: string;
  name: string;
  dataUrl: string;
  rotation: number;
}

interface DailyExamsViewProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  exams: ExamRecord[];
  studyPlans?: StudyPlanItem[];
  notes?: StudyNote[];
  preselectedExam?: { subject: string; chapters: string[]; quizMode?: boolean; longAnswerMode?: boolean } | null;
  onSaveExam: (exam: ExamRecord, isNew: boolean) => Promise<void>;
  onEvaluationComplete: (exam: ExamRecord) => Promise<void>;
  onOpenResults: () => void;
  onExamFocusLockChange?: (locked: boolean) => void;
  onCaptureMistake?: (item: MistakeVaultItem) => Promise<void>;
  onAwardVivaXp?: (claimKey: string, xpAmount: number, subject: string) => Promise<void>;
}

async function rotateAndCompressImage(dataUrl: string, rotationDeg: number): Promise<{ mimeType: string; data: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      const swap = rotationDeg % 180 !== 0;
      canvas.width = swap ? h : w;
      canvas.height = swap ? w : h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas unavailable'));
        return;
      }
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotationDeg * Math.PI) / 180);
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      const outUrl = canvas.toDataURL('image/jpeg', 0.78);
      const base64 = outUrl.split(',')[1] || '';
      resolve({ mimeType: 'image/jpeg', data: base64 });
    };
    img.onerror = () => reject(new Error('Failed to load uploaded image'));
    img.src = dataUrl;
  });
}

export const DailyExamsView: React.FC<DailyExamsViewProps> = ({
  profile,
  syllabi,
  progressMap,
  exams,
  studyPlans = [],
  notes = [],
  preselectedExam,
  onSaveExam,
  onEvaluationComplete,
  onOpenResults,
  onExamFocusLockChange,
  onCaptureMistake,
  onAwardVivaXp,
}) => {
  const [examChannel, setExamChannel] = useState<'written_online' | 'oral_viva'>('written_online');

  useEffect(() => {
    if (preselectedExam) {
      setExamChannel('written_online');
    }
  }, [preselectedExam]);
  const [selectedSubject, setSelectedSubject] = useState(
    preselectedExam?.subject || syllabi[0]?.subject || profile.subjects[0] || 'Mathematics'
  );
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
  const subjectSyllabus = syllabi.find((s) => s.subject === selectedSubject) || syllabi[0];
  const allSubjectChapters = subjectSyllabus
    ? subjectSyllabus.units.flatMap((u) => u.chapters.map((c) => c.title))
    : ['General Chapter 1', 'General Chapter 2'];

  // AI recommended 2 chapters
  const recommendedChapters = (() => {
    if (!subjectSyllabus) return allSubjectChapters.slice(0, 2);
    const chapters = subjectSyllabus.units.flatMap((u) => u.chapters);
    const ranked = [...chapters].sort((a, b) => {
      const aWeak = progressMap[a.id]?.isWeak ? -2 : 0;
      const bWeak = progressMap[b.id]?.isWeak ? -2 : 0;
      const aDone = progressMap[a.id]?.completed ? 1 : 0;
      const bDone = progressMap[b.id]?.completed ? 1 : 0;
      return aWeak + aDone - (bWeak + bDone);
    });
    return ranked.slice(0, 2).map((c) => c.title);
  })();

  const [chapterChoiceMode, setChapterChoiceMode] = useState<'accept_ai' | 'swap' | 'manual'>('accept_ai');
  const [selectedChapters, setSelectedChapters] = useState<string[]>(
    preselectedExam?.chapters || recommendedChapters
  );
  const [difficulty, setDifficulty] = useState<ExamRecord['difficulty']>('Board Standard');
  const [totalMarks, setTotalMarks] = useState(preselectedExam?.quizMode ? 20 : preselectedExam?.longAnswerMode ? 10 : 25);
  const [durationMinutes, setDurationMinutes] = useState(preselectedExam?.quizMode ? 20 : preselectedExam?.longAnswerMode ? 15 : 30);
  const [questionCount, setQuestionCount] = useState(preselectedExam?.quizMode ? 20 : preselectedExam?.longAnswerMode ? 3 : 8);
  const [examMode, setExamMode] = useState<'quiz20' | 'online' | 'written'>(
    preselectedExam?.quizMode ? 'quiz20' : 'online'
  );
  const [selectedFormats, setSelectedFormats] = useState<string[]>(
    preselectedExam?.quizMode
      ? ['mcq', 'true_false']
      : preselectedExam?.longAnswerMode
        ? ['long', 'application']
        : ['mcq', 'fill_blank', 'true_false', 'short', 'long', 'numerical', 'application', 'critical_thinking']
  );

  const [activeExam, setActiveExam] = useState<ExamRecord | null>(null);
  const [isQuizSession, setIsQuizSession] = useState(false);
  const [arcadeComboMode, setArcadeComboMode] = useState(true);
  const [quizCombo, setQuizCombo] = useState(0);
  const [lockedQuizAnswers, setLockedQuizAnswers] = useState<Record<string, boolean>>({});
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [showAllQuizQuestions, setShowAllQuizQuestions] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [questionSecondsLeft, setQuestionSecondsLeft] = useState<number | null>(null);
  const [questionTotalSeconds, setQuestionTotalSeconds] = useState<number>(30);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [sheetPages, setSheetPages] = useState<UploadedSheetPage[]>([]);
  const [generating, setGenerating] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [devicePhotosToday, setDevicePhotosToday] = useState<number>(() => getDevicePhotosSentToday());
  const [focusWarnings, setFocusWarnings] = useState(0);
  const [focusViolationReason, setFocusViolationReason] = useState<string | null>(null);
  const [isFullscreenActive, setIsFullscreenActive] = useState(false);
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const filePickerGraceUntilRef = useRef<number>(0);
  const lastViolationAtRef = useRef<number>(0);
  const focusWarningsRef = useRef<number>(0);
  const autoSubmitLockRef = useRef<boolean>(false);
  const t = getTranslations(profile.preferredLanguage);

  const requestExamFullscreen = useCallback(() => {
    try {
      const el = document.documentElement;
      if (el.requestFullscreen && !document.fullscreenElement) {
        void el.requestFullscreen().catch(() => undefined);
      }
    } catch {
      // Fullscreen may be restricted in some embedded previews; focus lock listeners still remain active.
    }
  }, []);

  const exitExamFullscreen = useCallback(() => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        void document.exitFullscreen().catch(() => undefined);
      }
    } catch {
      // Ignore exit errors
    }
  }, []);

  useEffect(() => {
    onExamFocusLockChange?.(Boolean(activeExam));
    return () => {
      onExamFocusLockChange?.(false);
    };
  }, [activeExam, onExamFocusLockChange]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreenActive(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (preselectedExam) {
      setSelectedSubject(preselectedExam.subject);
      if (preselectedExam.chapters.length > 0) {
        setSelectedChapters(preselectedExam.chapters);
        setChapterChoiceMode('manual');
      }
      if (preselectedExam.quizMode) {
        setExamMode('quiz20');
        setQuestionCount(20);
        setTotalMarks(20);
        setDurationMinutes(20);
        setSelectedFormats(['mcq', 'true_false']);
      } else if (preselectedExam.longAnswerMode) {
        setExamMode('online');
        setQuestionCount(3);
        setTotalMarks(15);
        setDurationMinutes(20);
        setSelectedFormats(['long', 'application']);
      } else {
        setExamMode('online');
        setQuestionCount(8);
        setTotalMarks(25);
        setDurationMinutes(30);
        setSelectedFormats(['mcq', 'short', 'long']);
      }
      setActiveExam(null);
      setIsQuizSession(false);
      setSecondsLeft(null);
      setErrorMsg(null);
      setFocusWarnings(0);
      focusWarningsRef.current = 0;
      setFocusViolationReason(null);
      setConfirmExitOpen(false);
      autoSubmitLockRef.current = false;
    }
  }, [preselectedExam]);

  useEffect(() => {
    if (!activeExam || secondsLeft === null || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeExam, secondsLeft]);

  // Reset per-question timer whenever active question changes
  const focusedQuestion = activeExam?.questions[currentQIndex];
  const focusedQKey = focusedQuestion ? String(focusedQuestion.number) : '';
  const focusedQLocked = Boolean(focusedQKey && isQuizSession && arcadeComboMode && lockedQuizAnswers[focusedQKey]);

  useEffect(() => {
    if (!activeExam || !focusedQuestion) {
      setQuestionSecondsLeft(null);
      return;
    }
    const budget = getExamQuestionSeconds(
      activeExam.difficulty,
      focusedQuestion.type,
      focusedQuestion.marks || 1
    );
    setQuestionTotalSeconds(budget);
    setQuestionSecondsLeft(budget);
  }, [activeExam, currentQIndex, focusedQuestion]);

  // Tick per-question countdown in One-by-One mode
  useEffect(() => {
    if (
      !activeExam ||
      !isQuizSession ||
      showAllQuizQuestions ||
      evaluating ||
      focusedQLocked ||
      questionSecondsLeft === null
    ) {
      return;
    }
    if (questionSecondsLeft <= 0) {
      if (focusedQuestion && !lockedQuizAnswers[focusedQKey]) {
        if (arcadeComboMode) {
          playWrongSound();
          setQuizCombo(0);
          setLockedQuizAnswers((p) => ({ ...p, [focusedQKey]: true }));
        } else if (currentQIndex < activeExam.questions.length - 1) {
          setCurrentQIndex((i) => Math.min(activeExam.questions.length - 1, i + 1));
        }
      }
      return;
    }
    const timer = window.setInterval(() => {
      setQuestionSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [
    activeExam,
    isQuizSession,
    showAllQuizQuestions,
    evaluating,
    focusedQLocked,
    focusedQuestion,
    focusedQKey,
    questionSecondsLeft,
    arcadeComboMode,
    lockedQuizAnswers,
    currentQIndex,
  ]);

  useEffect(() => {
    if (!profile.subjects.includes(selectedSubject) && profile.subjects.length > 0) {
      const nextSub = syllabi[0]?.subject || profile.subjects[0];
      setSelectedSubject(nextSub);
      const syl = syllabi.find((s) => s.subject === nextSub);
      const chs = syl ? syl.units.flatMap((u) => u.chapters.map((c) => c.title)).slice(0, 2) : [];
      setSelectedChapters(chs);
      setChapterChoiceMode('accept_ai');
    }
  }, [profile.subjects, syllabi, selectedSubject]);

  const handleSubjectChange = (sub: string) => {
    setSelectedSubject(sub);
    const syl = syllabi.find((s) => s.subject === sub);
    const chapters = syl ? syl.units.flatMap((u) => u.chapters) : [];
    const prioritized = [...chapters]
      .sort((a, b) => {
        const pa = progressMap[a.id];
        const pb = progressMap[b.id];
        const aScore = (pa?.isWeak ? -100 : 0) + (pa?.understandingScore ?? 50) + (pa?.completed ? 25 : 0);
        const bScore = (pb?.isWeak ? -100 : 0) + (pb?.understandingScore ?? 50) + (pb?.completed ? 25 : 0);
        return aScore - bScore;
      })
      .slice(0, 2)
      .map((c) => c.title);
    setSelectedChapters(prioritized);
    setChapterChoiceMode('accept_ai');
  };

  const toggleFormat = (fmt: string) => {
    setSelectedFormats((prev) =>
      prev.includes(fmt) ? (prev.length > 1 ? prev.filter((x) => x !== fmt) : prev) : [...prev, fmt]
    );
  };

  const toggleManualChapter = (title: string) => {
    setSelectedChapters((prev) =>
      prev.includes(title) ? (prev.length > 1 ? prev.filter((c) => c !== title) : prev) : [...prev, title].slice(0, 4)
    );
  };

  const applyModeSelection = (mode: 'quiz20' | 'online' | 'written') => {
    setExamMode(mode);
    if (mode === 'quiz20') {
      setQuestionCount(20);
      setTotalMarks(20);
      setDurationMinutes(20);
      setSelectedFormats(['mcq', 'true_false']);
    } else if (questionCount === 20 && totalMarks === 20) {
      setQuestionCount(8);
      setTotalMarks(25);
      setDurationMinutes(30);
      setSelectedFormats([
        'mcq',
        'fill_blank',
        'true_false',
        'short',
        'long',
        'numerical',
        'application',
        'critical_thinking',
      ]);
    }
  };

  const todayLongAnswerCount = useMemo(
    () => getDailyLongAnswerCount(profile.uid, exams),
    [profile.uid, exams]
  );

  const handleStartDailyLongAnswers = async () => {
    setExamMode('online');
    setQuestionCount(3);
    setTotalMarks(15);
    setDurationMinutes(20);
    setSelectedFormats(['long', 'application']);
    setGenerating(true);
    setErrorMsg(null);
    const chaptersToTest =
      chapterChoiceMode === 'accept_ai'
        ? recommendedChapters
        : selectedChapters.length
          ? selectedChapters
          : recommendedChapters;

    try {
      const data = await postAiJson<{
        paperTitle?: string;
        instructions?: string;
        computedTotalMarks?: number;
        questions?: ExamQuestion[];
      }>('/api/ai/generate-exam', {
        classLevel: profile.classLevel,
        board: profile.board,
        subject: selectedSubject,
        chapters: chaptersToTest.length > 0 ? chaptersToTest : ['General'],
        difficulty,
        quizMode: false,
        totalMarks: 15,
        questionCount: 3,
        questionTypes: ['long', 'application'],
        language: profile.preferredLanguage,
        avoidPrompts: [],
      });

      if (!Array.isArray(data.questions) || data.questions.length === 0) {
        setErrorMsg('The AI returned an incomplete paper. Please tap Retry.');
        return;
      }

      const computedMarks =
        Number(data.computedTotalMarks) ||
        data.questions.reduce((acc, q) => acc + (Number(q.marks) || 5), 0) ||
        15;

      const newExam: ExamRecord = {
        id: `exam_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        uid: profile.uid,
        subject: selectedSubject,
        chapters: chaptersToTest.length > 0 ? chaptersToTest : ['General'],
        mode: 'online',
        difficulty,
        totalMarks: computedMarks,
        durationMinutes: 20,
        paperTitle: (data.paperTitle || `${selectedSubject} Daily Long-Answer Practice`).slice(0, 190),
        instructions: (data.instructions || 'Write clear, step-by-step detailed answers for each long-answer question.').slice(0, 900),
        questions: data.questions,
        studentAnswers: {},
        status: 'in_progress',
      };

      setActiveExam(newExam);
      setIsQuizSession(false);
      setQuizCombo(0);
      setLockedQuizAnswers({});
      setCurrentQIndex(0);
      setShowAllQuizQuestions(false);
      setSecondsLeft(20 * 60);
      setAnswers({});
      setSheetPages([]);
      setFocusWarnings(0);
      focusWarningsRef.current = 0;
      setFocusViolationReason(null);
      setConfirmExitOpen(false);
      autoSubmitLockRef.current = false;
      requestExamFullscreen();

      try {
        await onSaveExam(newExam, true);
      } catch {
        // Non-blocking
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to start daily long-answer practice.');
    } finally {
      setGenerating(false);
    }
  };

  const handleGeneratePaper = async (forceQuizMode = false) => {
    const isQuiz = forceQuizMode || examMode === 'quiz20';
    if (forceQuizMode) {
      setExamMode('quiz20');
      setQuestionCount(20);
      setTotalMarks(20);
      setDurationMinutes(20);
      setSelectedFormats(['mcq', 'true_false']);
    }

    setGenerating(true);
    setErrorMsg(null);
    const chaptersToTest =
      chapterChoiceMode === 'accept_ai' ? recommendedChapters : selectedChapters.length ? selectedChapters : recommendedChapters;

    const recentPrompts = exams
      .filter((e) => e.subject === selectedSubject)
      .flatMap((e) => e.questions.map((q) => q.prompt.slice(0, 80)))
      .slice(0, 10);

    const effectiveCount = isQuiz ? 20 : Math.min(25, Math.max(3, Math.round(Number(questionCount) || 8)));
    const effectiveMarks = isQuiz ? 20 : Math.min(100, Math.max(effectiveCount, Math.round(Number(totalMarks) || 25)));
    const effectiveDuration = Math.min(240, Math.max(5, Math.round(Number(isQuiz ? 20 : durationMinutes) || 20)));

    try {
      const data = await postAiJson<{
        paperTitle?: string;
        instructions?: string;
        computedTotalMarks?: number;
        questions?: ExamQuestion[];
      }>('/api/ai/generate-exam', {
        classLevel: profile.classLevel,
        board: profile.board,
        subject: selectedSubject,
        chapters: chaptersToTest.length > 0 ? chaptersToTest : ['General'],
        difficulty,
        quizMode: isQuiz,
        totalMarks: effectiveMarks,
        questionCount: effectiveCount,
        questionTypes: isQuiz ? ['mcq', 'true_false'] : selectedFormats,
        language: profile.preferredLanguage,
        avoidPrompts: recentPrompts,
      });

      if (!Array.isArray(data.questions) || data.questions.length === 0) {
        setErrorMsg('The AI returned an incomplete paper without questions. Please tap Retry.');
        return;
      }

      const computedMarks =
        Number(data.computedTotalMarks) ||
        data.questions.reduce((acc, q) => acc + (Number(q.marks) || 1), 0) ||
        effectiveMarks;

      const newExam: ExamRecord = {
        id: `exam_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        uid: profile.uid,
        subject: selectedSubject,
        chapters: chaptersToTest.length > 0 ? chaptersToTest : ['General'],
        mode: examMode === 'written' && !forceQuizMode ? 'written' : 'online',
        difficulty,
        totalMarks: computedMarks,
        durationMinutes: effectiveDuration,
        paperTitle: (data.paperTitle || (isQuiz ? `${selectedSubject} 20-Question Quiz` : `${selectedSubject} Daily Exam`)).slice(0, 190),
        instructions: (data.instructions || 'Answer all questions carefully.').slice(0, 900),
        questions: data.questions,
        studentAnswers: {},
        status: 'in_progress',
      };

      // Open the generated paper/quiz immediately so persistence glitches never discard the paper
      const allObjective = newExam.mode === 'online' && newExam.questions.every((q) => Array.isArray(q.options) && q.options.length > 0);
      setActiveExam(newExam);
      setIsQuizSession(isQuiz || allObjective);
      setQuizCombo(0);
      setLockedQuizAnswers({});
      setCurrentQIndex(0);
      setShowAllQuizQuestions(false);
      setSecondsLeft(effectiveDuration * 60);
      setAnswers({});
      setSheetPages([]);
      setFocusWarnings(0);
      focusWarningsRef.current = 0;
      setFocusViolationReason(null);
      setConfirmExitOpen(false);
      autoSubmitLockRef.current = false;
      requestExamFullscreen();

      try {
        await onSaveExam(newExam, true);
      } catch {
        // Non-blocking: exam continues interactively even if cloud sync momentarily fails
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error while generating exam paper.');
    } finally {
      setGenerating(false);
    }
  };

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const remainingSlots = Math.max(0, 25 - sheetPages.length);
    if (remainingSlots === 0) {
      setErrorMsg('Maximum 25 pages per exam reached. Remove a page if you want to add another.');
      e.target.value = '';
      return;
    }
    const files = Array.from(e.target.files || []).slice(0, remainingSlots);
    for (const file of files) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setErrorMsg('Only JPEG, PNG, or WebP photographs are supported.');
        continue;
      }
      if (file.size > 12 * 1024 * 1024) {
        setErrorMsg(`"${file.name}" exceeds 12MB raw image limit.`);
        continue;
      }
      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Read error'));
          reader.readAsDataURL(file);
        });
        setSheetPages((prev) => [
          ...prev,
          { id: `pg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, name: file.name, dataUrl, rotation: 0 },
        ]);
      } catch {
        setErrorMsg(`Could not read "${file.name}". Please try another photo.`);
      }
    }
    e.target.value = '';
  };

  const handleReplacePhoto = async (pageId: string, file: File | undefined) => {
    if (!file) return;
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(file);
    });
    setSheetPages((prev) =>
      prev.map((p) => (p.id === pageId ? { ...p, name: file.name, dataUrl, rotation: 0 } : p))
    );
  };

  const movePage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sheetPages.length) return;
    const copy = [...sheetPages];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    setSheetPages(copy);
  };

  const buildInstantQuizReport = (exam: ExamRecord): ExamEvaluationReport => {
    const norm = (s?: string) => (s || '').trim().toLowerCase().replace(/\s+/g, ' ');
    let marksObtained = 0;
    let totalMarksCalc = 0;
    const tagMap: Record<string, { marks: number; total: number }> = {};
    const weakTags = new Set<string>();

    const questionResults = exam.questions.map((q) => {
      const maxM = Number(q.marks) || 1;
      totalMarksCalc += maxM;
      const given = answers[String(q.number)] || '';
      const expected = q.correctAnswer || '';
      const isCorrect = Boolean(given) && norm(given) === norm(expected);
      const awarded = isCorrect ? maxM : 0;
      marksObtained += awarded;

      const tag = q.conceptTag || exam.subject;
      if (!tagMap[tag]) tagMap[tag] = { marks: 0, total: 0 };
      tagMap[tag].marks += awarded;
      tagMap[tag].total += maxM;
      if (!isCorrect) weakTags.add(tag);

      return {
        questionNumber: q.number,
        status: isCorrect ? 'correct' : 'incorrect',
        marksAwarded: awarded,
        maxMarks: maxM,
        detectedAnswerSummary: given ? given : 'Unattempted',
        feedback: isCorrect
          ? `Correct! ${q.markingScheme}`
          : `Correct answer: ${expected}. ${q.markingScheme}`,
        ...(isCorrect ? {} : { conceptualMistake: tag }),
        handwritingUnclear: false,
      };
    });

    const pct = totalMarksCalc > 0 ? Math.round((marksObtained / totalMarksCalc) * 100) : 0;
    const chapterPerformance = Object.entries(tagMap).map(([chapterOrConcept, val]) => {
      const ratio = val.total > 0 ? val.marks / val.total : 0;
      return {
        chapterOrConcept,
        marksObtained: val.marks,
        totalMarks: val.total,
        masteryStatus: ratio >= 0.8 ? 'Strong' : ratio >= 0.5 ? 'Developing' : 'Needs Revision',
      };
    });

    return {
      totalMarks: totalMarksCalc,
      marksObtained,
      percentage: pct,
      overallFeedback: `Interactive Quiz Score: ${marksObtained}/${totalMarksCalc} (${pct}%). ${
        pct >= 80
          ? 'Strong conceptual grasp across most items!'
          : 'Review the highlighted concept gaps below and use Understand, Don’t Memorise to strengthen weak areas.'
      }`,
      handwritingFlagged: false,
      improvementSuggestions:
        weakTags.size > 0
          ? Array.from(weakTags).slice(0, 4).map((tag) => `Revise concept: ${tag}`)
          : ['Attempt a harder Board Standard or Competitive quiz next to stretch your understanding.'],
      chapterPerformance,
      questionResults,
      isProvisional: true,
      evaluatedAt: new Date().toISOString(),
    };
  };

  const handleSubmitForEvaluation = async (autoTriggered = false) => {
    if (!activeExam) return;
    setErrorMsg(null);

    const hasLongQuestions = activeExam.questions.some((q) => isLongAnswerQuestion(q));
    const requiresWrittenSheet = activeExam.mode === 'written' || hasLongQuestions;

    if (requiresWrittenSheet && sheetPages.length === 0) {
      if (autoTriggered) {
        exitExamFullscreen();
        setActiveExam(null);
        setIsQuizSession(false);
        setSecondsLeft(null);
        setFocusViolationReason(null);
        setErrorMsg(
          'Exam closed by Focus Guard after 3 website/tab-switch violations without a handwritten notebook photo upload. Please stay inside Study Sphere during active exams.'
        );
        return;
      }
      setErrorMsg(
        hasLongQuestions && activeExam.mode === 'online'
          ? 'Long-answer questions must be written by hand in your notebook and uploaded as clear photo(s) below before submitting.'
          : 'Please upload at least one photograph of your written answer sheet.'
      );
      return;
    }

    setEvaluating(true);
    try {
      const allObjectiveOnline =
        activeExam.mode === 'online' &&
        activeExam.questions.length > 0 &&
        activeExam.questions.every((q) => Array.isArray(q.options) && q.options.length > 0);

      let evalReport: ExamEvaluationReport;
      if (allObjectiveOnline && (isQuizSession || autoTriggered)) {
        evalReport = buildInstantQuizReport(activeExam);
      } else {
        const compressedImages =
          sheetPages.length > 0
            ? await Promise.all(sheetPages.map((p) => rotateAndCompressImage(p.dataUrl, p.rotation)))
            : [];

        evalReport = await postAiJson<ExamEvaluationReport>(
          '/api/ai/evaluate-sheet',
          {
            subject: activeExam.subject,
            classLevel: profile.classLevel,
            board: profile.board,
            language: profile.preferredLanguage,
            questions: activeExam.questions,
            typedAnswers: answers,
            images: compressedImages,
          },
          { timeoutMs: 120_000 }
        );
        if (compressedImages.length > 0) {
          setDevicePhotosToday(recordDevicePhotosSent(compressedImages.length));
        }
      }

      const completedExam: ExamRecord = {
        ...activeExam,
        studentAnswers: answers,
        evaluation: {
          ...evalReport,
          isProvisional: true,
          ...(autoTriggered
            ? {
                overallFeedback: `[Auto-submitted by Focus Guard after 3 external tab/website-switch warnings] ${evalReport.overallFeedback}`,
              }
            : {}),
        },
        provisionalMarks: evalReport.marksObtained,
        percentage: evalReport.percentage,
        status: 'evaluated',
      };
      const longDone = countAttemptedLongAnswersInExam(completedExam);
      if (longDone > 0) {
        recordCompletedLongAnswers(profile.uid, longDone);
      }
      try {
        await onEvaluationComplete(completedExam);
      } catch {
        // Still allow viewing results locally if cloud save encounters a temporary error
      }
      exitExamFullscreen();
      setActiveExam(null);
      setIsQuizSession(false);
      setSecondsLeft(null);
      setFocusViolationReason(null);
      onOpenResults();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to evaluate submission.');
    } finally {
      setEvaluating(false);
      autoSubmitLockRef.current = false;
    }
  };

  const handleSubmitRef = useRef(handleSubmitForEvaluation);
  handleSubmitRef.current = handleSubmitForEvaluation;

  // Anti-Website-Switch Exam Focus Guard: blocks external links, tabs, window switching, and copy/paste shortcuts
  useEffect(() => {
    if (!activeExam || evaluating) return;

    const triggerViolation = (reason: string) => {
      const now = Date.now();
      if (now - lastViolationAtRef.current < 1200) return;
      lastViolationAtRef.current = now;
      playWrongSound();
      const nextCount = focusWarningsRef.current + 1;
      focusWarningsRef.current = nextCount;
      setFocusWarnings(nextCount);
      setFocusViolationReason(reason);

      if (nextCount >= 3 && !autoSubmitLockRef.current) {
        autoSubmitLockRef.current = true;
        window.setTimeout(() => {
          void handleSubmitRef.current(true);
        }, 1200);
      }
    };

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        triggerViolation('You switched to another tab or external website while an exam is active.');
      }
    };

    const onWindowBlur = () => {
      if (Date.now() < filePickerGraceUntilRef.current) return;
      window.setTimeout(() => {
        if (Date.now() < filePickerGraceUntilRef.current) return;
        if (!document.hasFocus() || document.hidden) {
          triggerViolation('External window or website focus was detected during your active exam.');
        }
      }, 220);
    };

    const onBlockClipboardOrMenu = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT') && e.type === 'paste') {
        e.preventDefault();
        triggerViolation('Pasting external text is disabled during active exams.');
        return;
      }
      e.preventDefault();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (e.key === 'F12' || (e.altKey && e.key === 'Tab')) {
        e.preventDefault();
        triggerViolation('Developer tools and window switching are blocked during active exams.');
        return;
      }
      if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 't', 'n', 'w', 'l', 'u'].includes(key)) {
        e.preventDefault();
        if (['t', 'n', 'w', 'l'].includes(key)) {
          triggerViolation('Opening a new tab, window, or external URL is blocked while an exam is running.');
        }
      }
    };

    const onCaptureLinkClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest('a');
      if (anchor) {
        const href = anchor.getAttribute('href') || '';
        if (href && !href.startsWith('#') && !href.startsWith('blob:')) {
          e.preventDefault();
          e.stopPropagation();
          triggerViolation('External website links are blocked until you submit or exit your exam.');
        }
      }
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('copy', onBlockClipboardOrMenu);
    document.addEventListener('cut', onBlockClipboardOrMenu);
    document.addEventListener('paste', onBlockClipboardOrMenu);
    document.addEventListener('contextmenu', onBlockClipboardOrMenu);
    window.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('click', onCaptureLinkClick, true);

    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('copy', onBlockClipboardOrMenu);
      document.removeEventListener('cut', onBlockClipboardOrMenu);
      document.removeEventListener('paste', onBlockClipboardOrMenu);
      document.removeEventListener('contextmenu', onBlockClipboardOrMenu);
      window.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('click', onCaptureLinkClick, true);
    };
  }, [activeExam, evaluating]);

  const answeredCount = activeExam
    ? activeExam.questions.filter((q) => Boolean(answers[String(q.number)]?.trim())).length
    : 0;

  const formattedTimer =
    secondsLeft !== null
      ? `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.sections.examsTitle}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.sections.examsDesc}
          </p>
        </div>
        {!activeExam && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={generating}
              onClick={() => void handleStartDailyLongAnswers()}
              className={`min-h-[40px] inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer shrink-0 disabled:opacity-60 border ${
                todayLongAnswerCount >= DAILY_LONG_ANSWER_MINIMUM
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-200 hover:bg-rose-500/25'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              {todayLongAnswerCount >= DAILY_LONG_ANSWER_MINIMUM
                ? `Long Answers Today: ${todayLongAnswerCount}/${DAILY_LONG_ANSWER_MINIMUM} Done`
                : `Practice 2 Long Answers (${todayLongAnswerCount}/${DAILY_LONG_ANSWER_MINIMUM} · -10 XP Guard)`}
            </button>
            <button
              type="button"
              disabled={generating}
              onClick={() => void handleGeneratePaper(true)}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer shrink-0 disabled:opacity-60"
            >
              <Zap className="w-4 h-4" />
              {generating && examMode === 'quiz20'
                ? 'Generating 20-Question Quiz...'
                : 'Conduct 20-Question Quiz Now'}
            </button>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            disabled={generating || evaluating}
            onClick={() => void (activeExam ? handleSubmitForEvaluation() : handleGeneratePaper())}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs font-semibold hover:bg-rose-500/15 cursor-pointer shrink-0 disabled:opacity-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {!activeExam ? (
        <div className="space-y-5">
          {/* Exam vs Oral Viva Mode Switcher */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setExamChannel('written_online')}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                examChannel === 'written_online'
                  ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              Written &amp; Online Exam Papers
            </button>
            <button
              type="button"
              onClick={() => setExamChannel('oral_viva')}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                examChannel === 'oral_viva'
                  ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              Oral Viva &amp; Voice Exam Mode
            </button>
          </div>

          {examChannel === 'oral_viva' ? (
            <OralVivaLab
              profile={profile}
              syllabi={syllabi}
              onCaptureMistake={onCaptureMistake}
              onAwardVivaXp={onAwardVivaXp}
            />
          ) : (
            <>
              {/* 95%+ Subject Equalizer & Exam Countdown Strip */}
          <div className="ss-glass-panel rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                <Target className="w-4 h-4 shrink-0" />
                <span>95%+ Subject Equalizer</span>
                <span className="text-slate-400">·</span>
                <span className="tabular-nums text-slate-700 dark:text-slate-200">
                  {countdown.hasExamDate
                    ? `${countdown.daysLeft}d ${countdown.hoursLeft}h to ${countdown.examName}`
                    : 'Exam starting date not set'}
                </span>
                <span className="text-slate-400">·</span>
                <span className="tabular-nums text-slate-600 dark:text-slate-300">
                  Equity {mastery.equityScorePct}%
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {mastery.mostUrgentSubject
                  ? `${mastery.mostUrgentSubject.subject} (${mastery.mostUrgentSubject.readinessPct}% ready · ${mastery.mostUrgentSubject.statusLabel}) needs attention next${
                      mastery.mostUrgentSubject.weakConcepts[0]
                        ? ` — focus on ${mastery.mostUrgentSubject.weakConcepts[0]}`
                        : ''
                    }.`
                  : `All subjects are tracked toward ${mastery.targetPct}%+ mastery.`}
              </p>
            </div>
            {mastery.mostUrgentSubject && (
              <button
                type="button"
                onClick={() => handleSubjectChange(mastery.mostUrgentSubject!.subject)}
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer shrink-0"
              >
                <Zap className="w-3.5 h-3.5" />
                Balance {mastery.mostUrgentSubject.subject} Now
              </button>
            )}
          </div>

          <NotebookPhotoGraderCard
            profile={profile}
            syllabi={syllabi}
            onLongAnswerCredited={() => setDevicePhotosToday(getDevicePhotosSentToday())}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Exam Configurator */}
          <div className="lg:col-span-8 ss-glass-panel rounded-2xl p-6 space-y-6">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                1. Choose Subject (Keep Every Subject Balanced at {mastery.targetPct}%+)
              </label>
              <div className="flex flex-wrap gap-2">
                {profile.subjects.map((sub) => {
                  const subReport = mastery.subjects.find((s) => s.subject === sub);
                  const isLagging = subReport?.isLaggingPractice;
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => handleSubjectChange(sub)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer tabular-nums ${
                        selectedSubject === sub
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : isLagging
                            ? 'border-amber-500/60 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                            : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {sub}
                      {subReport ? ` · ${subReport.readinessPct}%` : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3 Explicit Chapter Selection Choices */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                2. Select Two Chapters for Today’s {selectedSubject} Test
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setChapterChoiceMode('accept_ai');
                    setSelectedChapters(recommendedChapters);
                  }}
                  className={`px-3 py-2.5 rounded-xl border text-left text-xs cursor-pointer ${
                    chapterChoiceMode === 'accept_ai'
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200 font-semibold'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  1. Accept AI Recommendations
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChapterChoiceMode('swap');
                    const alt = allSubjectChapters.filter((c) => !recommendedChapters.includes(c)).slice(0, 2);
                    setSelectedChapters(alt.length ? alt : recommendedChapters);
                  }}
                  className={`px-3 py-2.5 rounded-xl border text-left text-xs cursor-pointer ${
                    chapterChoiceMode === 'swap'
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200 font-semibold'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  2. Change Recommended Chapters
                </button>
                <button
                  type="button"
                  onClick={() => setChapterChoiceMode('manual')}
                  className={`px-3 py-2.5 rounded-xl border text-left text-xs cursor-pointer ${
                    chapterChoiceMode === 'manual'
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200 font-semibold'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  3. Select Chapters Manually
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                {chapterChoiceMode === 'accept_ai' ? (
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    AI Recommended Chapters: <strong>{recommendedChapters.join(' & ')}</strong>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {allSubjectChapters.map((chTitle) => {
                      const active = selectedChapters.includes(chTitle);
                      return (
                        <button
                          key={chTitle}
                          type="button"
                          onClick={() => toggleManualChapter(chTitle)}
                          className={`px-3 py-1.5 rounded-lg text-xs border cursor-pointer ${
                            active
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {chTitle}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* 3 Explicit Exam & Quiz Modes */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                3. Choose Format &amp; Parameters
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
                {[
                  {
                    id: 'quiz20' as const,
                    title: '20-Question Quiz',
                    desc: '20 MCQs & True/False · Instant grading',
                  },
                  {
                    id: 'online' as const,
                    title: 'Daily Chapter Exam',
                    desc: 'Mixed interactive paper + AI feedback',
                  },
                  {
                    id: 'written' as const,
                    title: 'Written Paper + Photos',
                    desc: 'Printable PDF + handwritten upload',
                  },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => applyModeSelection(m.id)}
                    className={`rounded-xl border p-3 text-left cursor-pointer transition-colors ${
                      examMode === m.id
                        ? 'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200'
                        : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <div className="text-xs font-semibold">{m.title}</div>
                    <div className="text-[11px] opacity-80 mt-0.5">{m.desc}</div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as ExamRecord['difficulty'])}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Board Standard">Board Standard</option>
                    <option value="Hard">Hard</option>
                    <option value="Competitive">Competitive (JEE/NEET)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Total Marks</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    step={5}
                    disabled={examMode === 'quiz20'}
                    value={examMode === 'quiz20' ? 20 : totalMarks}
                    onChange={(e) => setTotalMarks(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Questions</label>
                  <input
                    type="number"
                    min={3}
                    max={25}
                    disabled={examMode === 'quiz20'}
                    value={examMode === 'quiz20' ? 20 : questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Duration (mins)</label>
                  <input
                    type="number"
                    min={5}
                    max={180}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>
            </div>

            {examMode !== 'quiz20' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                  Question Formats Included
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    ['mcq', 'MCQs'],
                    ['fill_blank', 'Fill in Blanks'],
                    ['true_false', 'True / False'],
                    ['short', 'Short Answer'],
                    ['long', 'Long Answer'],
                    ['numerical', 'Numericals'],
                    ['application', 'Application-Based'],
                    ['critical_thinking', 'Critical Thinking'],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleFormat(key)}
                      className={`px-2.5 py-1 rounded-lg text-xs border cursor-pointer ${
                        selectedFormats.includes(key)
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-transparent font-medium'
                          : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <AiEngineSelector />

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void handleGeneratePaper(false)}
                disabled={generating}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                {generating
                  ? examMode === 'quiz20'
                    ? 'Preparing 20-Question Quiz...'
                    : 'Generating Question Paper...'
                  : examMode === 'quiz20'
                    ? 'Start 20-Question Quiz'
                    : 'Generate Question Paper'}
              </button>
              {examMode !== 'quiz20' && (
                <button
                  type="button"
                  onClick={() => void handleGeneratePaper(true)}
                  disabled={generating}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer disabled:opacity-60"
                >
                  <ListChecks className="w-4 h-4" />
                  Quick 20-Question Quiz
                </button>
              )}
            </div>
          </div>

          {/* Written Workflow Explainer */}
          <div className="lg:col-span-4 ss-glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Camera className="w-4 h-4 text-indigo-500" />
              Written Paper & Photo Grading
            </h2>
            <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed list-decimal pl-4">
              <li>Generate a board-aligned question paper and download the printable PDF.</li>
              <li>Write answers neatly on physical paper with clear question numbers.</li>
              <li>Photograph each page, preview, rotate, reorder pages, and submit.</li>
              <li>AI awards partial step marks, flags unclear handwriting (never inventing text), and marks scores as provisional.</li>
            </ol>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              XP Rewards: +10 XP on completion, +20 XP at 80%+, +30 XP at 90%+, +15 XP on improvement.
            </div>
          </div>
          </div>
          </>
          )}
        </div>
      ) : (
        /* Active Exam Workspace */
        <div className="ss-glass-panel rounded-2xl p-6 space-y-6">
          {/* Anti-Website-Switch Exam Focus Guard Bar */}
          <div
            className={`rounded-xl border px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs no-print ${
              focusWarnings > 0
                ? 'border-amber-500/45 bg-amber-500/12 text-amber-800 dark:text-amber-200'
                : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span className="font-semibold">Exam Focus Lock Active:</span>
              <span className="opacity-90 truncate sm:whitespace-normal">
                Switching websites, opening tabs, or pasting external answers is blocked ({focusWarnings}/3 warnings).
              </span>
            </div>
            {!isFullscreenActive && (
              <button
                type="button"
                onClick={requestExamFullscreen}
                className="inline-flex items-center gap-1.5 rounded-lg border border-current/25 px-2.5 py-1 text-[11px] font-semibold hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Enter Fullscreen Lock
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {activeExam.subject} · {activeExam.difficulty} · {activeExam.totalMarks} Marks · {activeExam.durationMinutes} min
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {activeExam.paperTitle}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {formattedTimer && (
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200 tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  {formattedTimer}
                </div>
              )}
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums px-2">
                {answeredCount}/{activeExam.questions.length} Answered
              </span>
              <button
                type="button"
                onClick={() => {
                  filePickerGraceUntilRef.current = Date.now() + 4000;
                  downloadQuestionPaperPdf(activeExam, profile);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF Paper
              </button>
              <button
                type="button"
                onClick={() => {
                  filePickerGraceUntilRef.current = Date.now() + 8000;
                  window.print();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer no-print"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
              <button
                type="button"
                onClick={() => setConfirmExitOpen(true)}
                className="px-3 py-2 rounded-lg text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Exit
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300">{activeExam.instructions}</p>

          {/* Interactive 1..N Quiz Palette when in Quiz Session */}
          {isQuizSession && activeExam.questions.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-3 no-print">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    Quiz Navigator ({answeredCount}/{activeExam.questions.length} answered)
                  </div>
                  {arcadeComboMode && (
                    <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                      <Flame className="w-3.5 h-3.5" />
                      Combo Streak: {quizCombo} (x{Math.min(4, 1 + Math.floor(quizCombo / 2))})
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setArcadeComboMode((v) => !v);
                    }}
                    className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    Arcade Instant Check: {arcadeComboMode ? 'On' : 'Off'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAllQuizQuestions((p) => !p)}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    {showAllQuizQuestions ? 'Switch to One-by-One Focus' : `Show All ${activeExam.questions.length} Questions`}
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeExam.questions.map((q, idx) => {
                  const isAnswered = Boolean(answers[String(q.number)]?.trim());
                  const isCurrent = !showAllQuizQuestions && idx === currentQIndex;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setShowAllQuizQuestions(false);
                        setCurrentQIndex(idx);
                      }}
                      className={`w-10 h-10 sm:w-8 sm:h-8 rounded-lg text-xs font-semibold tabular-nums border cursor-pointer transition-colors ${
                        isCurrent
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : isAnswered
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                      }`}
                    >
                      {q.number}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Questions List (One-by-one focus or Full list) */}
          <div className="space-y-5">
            {(isQuizSession && !showAllQuizQuestions
              ? activeExam.questions.slice(currentQIndex, currentQIndex + 1)
              : activeExam.questions
            ).map((q) => {
              const qDiffLabel = getQuestionDifficultyLabel(activeExam.difficulty, q.type, q.marks || 1);
              const qBudgetSecs = getExamQuestionSeconds(activeExam.difficulty, q.type, q.marks || 1);
              const isFocusedLive =
                isQuizSession && !showAllQuizQuestions && q.number === focusedQuestion?.number && questionSecondsLeft !== null;
              const liveSecs = isFocusedLive ? (questionSecondsLeft ?? qBudgetSecs) : qBudgetSecs;
              const livePct = Math.max(0, Math.min(100, (liveSecs / Math.max(1, isFocusedLive ? questionTotalSeconds : qBudgetSecs)) * 100));
              const diffClass =
                qDiffLabel === 'Hard'
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30'
                  : qDiffLabel === 'Medium'
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                    : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';

              return (
              <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Question {q.number} of {activeExam.questions.length} · {q.type.replace('_', ' ')}
                    </span>
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wider tabular-nums ${diffClass}`}>
                      {qDiffLabel} · {formatShortSeconds(qBudgetSecs)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    {isFocusedLive && (
                      <span
                        className={`inline-flex items-center gap-1 font-bold tabular-nums ${
                          liveSecs <= 5
                            ? 'text-rose-600 dark:text-rose-400 ss-combo-flare'
                            : liveSecs <= 10
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-indigo-600 dark:text-indigo-300'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        {liveSecs === 0 ? 'Time Up' : `${formatShortSeconds(liveSecs)} left`}
                      </span>
                    )}
                    <span className="tabular-nums font-medium">{q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}</span>
                  </div>
                </div>
                {isFocusedLive && (
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden no-print">
                    <div
                      className={`h-full transition-all duration-500 ${
                        liveSecs <= 5 ? 'bg-rose-500' : liveSecs <= 10 ? 'bg-amber-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${livePct}%` }}
                    />
                  </div>
                )}
                <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                  <FormattedStudyText inline content={q.prompt} />
                </p>

                {activeExam.mode === 'online' && (
                  <div className="space-y-3">
                    {q.options && q.options.length > 0 ? (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {q.options.map((opt) => {
                            const key = String(q.number);
                            const chosen = answers[key] === opt;
                            const isLocked = Boolean(isQuizSession && arcadeComboMode && lockedQuizAnswers[key]);
                            const isCorrectOpt =
                              opt.trim().toLowerCase() === (q.correctAnswer || '').trim().toLowerCase();

                            let cardClass = chosen
                              ? 'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200 font-medium'
                              : 'border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40';
                            if (isLocked) {
                              if (isCorrectOpt) {
                                cardClass = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200 font-semibold ss-pop';
                              } else if (chosen) {
                                cardClass = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-200 ss-shake';
                              }
                            }

                            return (
                              <label
                                key={opt}
                                className={`min-h-[48px] flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm cursor-pointer transition-colors ${cardClass}`}
                              >
                                <input
                                  type="radio"
                                  name={`q_${q.number}`}
                                  checked={chosen}
                                  disabled={isLocked}
                                  onChange={() => {
                                    setAnswers((p) => ({ ...p, [key]: opt }));
                                    if (isQuizSession && arcadeComboMode && !lockedQuizAnswers[key]) {
                                      setLockedQuizAnswers((p) => ({ ...p, [key]: true }));
                                      if (isCorrectOpt) {
                                        const nextC = quizCombo + 1;
                                        setQuizCombo(nextC);
                                        playCorrectSound(nextC);
                                      } else {
                                        setQuizCombo(0);
                                        playWrongSound();
                                      }
                                    } else {
                                      playClickSound();
                                    }
                                  }}
                                />
                                <span>
                                  <FormattedStudyText inline content={opt} />
                                </span>
                              </label>
                            );
                          })}
                        </div>
                        {isQuizSession && arcadeComboMode && lockedQuizAnswers[String(q.number)] && (
                          <div
                            className={`rounded-lg border px-3 py-2 text-xs ${
                              (answers[String(q.number)] || '').trim().toLowerCase() ===
                              (q.correctAnswer || '').trim().toLowerCase()
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                                : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                            }`}
                          >
                            <strong>
                              {(answers[String(q.number)] || '').trim().toLowerCase() ===
                              (q.correctAnswer || '').trim().toLowerCase() ? (
                                'Correct!'
                              ) : (
                                <>
                                  Answer: <FormattedStudyText inline content={q.correctAnswer || ''} />.
                                </>
                              )}
                            </strong>{' '}
                            <FormattedStudyText inline content={q.markingScheme || ''} />
                          </div>
                        )}
                      </>
                    ) : isLongAnswerQuestion(q) ? (
                      <div className="rounded-xl border border-amber-500/35 bg-amber-500/8 px-3.5 py-3 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
                        <Camera className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                        <div>
                          <div className="font-semibold">
                            Handwritten Notebook Solution Required (No Typing Box)
                          </div>
                          <p className="mt-0.5 opacity-90">
                            Write Question {q.number} neatly step-by-step in your notebook with diagrams/formulas and upload the page photo(s) in the Answer Sheet Upload section below.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <textarea
                        rows={3}
                        placeholder="Write your concise step-by-step answer here..."
                        value={answers[String(q.number)] || ''}
                        onChange={(e) => setAnswers((p) => ({ ...p, [String(q.number)]: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                      />
                    )}
                  </div>
                )}
              </div>
              );
            })}
          </div>

          {isQuizSession && !showAllQuizQuestions && activeExam.questions.length > 1 && (
            <div className="flex items-center justify-between gap-2.5 sm:gap-3 pt-1 no-print">
              <button
                type="button"
                disabled={currentQIndex === 0}
                onClick={() => setCurrentQIndex((i) => Math.max(0, i - 1))}
                className="min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={currentQIndex >= activeExam.questions.length - 1}
                onClick={() => setCurrentQIndex((i) => Math.min(activeExam.questions.length - 1, i + 1))}
                className="min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Written / Long-Answer Handwritten Notebook Photo Upload Workspace */}
          {(activeExam.mode === 'written' || activeExam.questions.some((q) => isLongAnswerQuestion(q))) && (
            <div className="rounded-xl border border-indigo-500/35 bg-indigo-500/5 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Upload Handwritten Notebook / Answer Sheet Photos ({sheetPages.length}/25 pages)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Reads every handwriting style &amp; all printed fonts accurately with step marks · Sent from this device today: {devicePhotosToday} (20+ free photos/day supported).
                  </p>
                </div>
                <label
                  onClick={() => {
                    filePickerGraceUntilRef.current = Date.now() + 25_000;
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Add Page Photo(s)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={(e) => {
                      filePickerGraceUntilRef.current = Date.now() + 500;
                      void handleUploadPhotos(e);
                    }}
                    className="hidden"
                  />
                </label>
              </div>

              {sheetPages.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sheetPages.map((page, idx) => (
                    <div
                      key={page.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2 bg-slate-50 dark:bg-slate-950"
                    >
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span>Page {idx + 1}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => movePage(idx, -1)}
                            disabled={idx === 0}
                            className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                            title="Move up"
                          >
                            <ArrowUp className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => movePage(idx, 1)}
                            disabled={idx === sheetPages.length - 1}
                            className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                            title="Move down"
                          >
                            <ArrowDown className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSheetPages((p) =>
                                p.map((item) =>
                                  item.id === page.id ? { ...item, rotation: (item.rotation + 90) % 360 } : item
                                )
                              )
                            }
                            className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                            title="Rotate 90 degrees"
                          >
                            <RotateCw className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSheetPages((p) => p.filter((item) => item.id !== page.id))}
                            className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                            title="Remove page"
                          >
                            <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="h-44 rounded-lg overflow-hidden bg-slate-900 flex items-center justify-center">
                        <img
                          src={page.dataUrl}
                          alt={`Answer sheet page ${idx + 1}`}
                          style={{ transform: `rotate(${page.rotation}deg)` }}
                          className="max-h-full max-w-full object-contain transition-transform"
                        />
                      </div>
                      <label
                        onClick={() => {
                          filePickerGraceUntilRef.current = Date.now() + 25_000;
                        }}
                        className="block text-center text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        Replace Photo
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => {
                            filePickerGraceUntilRef.current = Date.now() + 500;
                            void handleReplacePhoto(page.id, e.target.files?.[0]);
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col sm:items-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => void handleSubmitForEvaluation()}
              disabled={evaluating}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-500 cursor-pointer disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {evaluating
                ? 'Evaluating Handwritten/Printed Answers...'
                : isQuizSession
                  ? 'Submit Quiz & View Instant Score'
                  : 'Submit for Provisional AI Evaluation'}
            </button>
            {evaluating && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Reading all handwriting &amp; fonts carefully — results arrive well within 20 minutes (usually 5–25 seconds).
              </p>
            )}
          </div>

          {/* Focus Shield Warning Modal */}
          {focusViolationReason && (
            <div
              role="alertdialog"
              aria-modal="true"
              className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 no-print"
            >
              <div className="max-w-md w-full rounded-2xl border border-rose-500/45 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      Exam Focus Guard · Warning {Math.min(focusWarnings, 3)} of 3
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {focusWarnings >= 3
                        ? 'Exam Auto-Submitting'
                        : 'Stay Inside Your Exam'}
                    </h3>
                  </div>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {focusViolationReason}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {focusWarnings >= 3
                    ? 'You reached 3 website/tab-switch warnings. Submitting your current exam state now.'
                    : 'Visiting another website, switching tabs, or pasting external answers is not allowed during an exam. On 3 warnings your exam closes automatically.'}
                </p>
                {focusWarnings < 3 && (
                  <button
                    type="button"
                    onClick={() => {
                      setFocusViolationReason(null);
                      requestExamFullscreen();
                    }}
                    className="w-full min-h-[44px] rounded-xl ss-btn-primary px-4 py-2.5 text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    <Lock className="w-4 h-4" />
                    Return to Exam &amp; Enable Fullscreen
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Confirm Exam Exit Modal */}
          {confirmExitOpen && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 no-print"
            >
              <div className="max-w-sm w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Exit Active Exam?
                  </h3>
                  <button
                    type="button"
                    onClick={() => setConfirmExitOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Leaving now will close this active test session without grading your unanswered questions. You can submit your answers for evaluation instead.
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmExitOpen(false)}
                    className="flex-1 min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Keep Writing
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exitExamFullscreen();
                      setConfirmExitOpen(false);
                      setActiveExam(null);
                      setIsQuizSession(false);
                      setSecondsLeft(null);
                      setFocusViolationReason(null);
                    }}
                    className="flex-1 min-h-[42px] rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
                  >
                    Exit Exam
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface ResultsViewProps {
  profile: UserProfile;
  exams: ExamRecord[];
  onSaveExam: (exam: ExamRecord, isNew: boolean) => Promise<void>;
  onShareForTeacherReview: (exam: ExamRecord) => Promise<void>;
  onAskCompanionAboutMistake: (subject: string, context: string) => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  profile,
  exams,
  onSaveExam,
  onShareForTeacherReview,
  onAskCompanionAboutMistake,
}) => {
  const evaluated = exams.filter((e) => e.evaluation);
  const [selectedId, setSelectedId] = useState<string>(evaluated[0]?.id || '');
  const selected = evaluated.find((e) => e.id === selectedId) || evaluated[0];

  useEffect(() => {
    if (evaluated.length > 0 && !evaluated.some((e) => e.id === selectedId)) {
      setSelectedId(evaluated[0].id);
    }
  }, [evaluated, selectedId]);

  const [recheckReason, setRecheckReason] = useState('');
  const [rechecking, setRechecking] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [recheckError, setRecheckError] = useState<string | null>(null);
  const t = getTranslations(profile.preferredLanguage);

  const handleRequestRecheck = async () => {
    if (!selected || !selected.evaluation || !recheckReason.trim()) return;
    setRechecking(true);
    setStatusNotice(null);
    setRecheckError(null);
    try {
      const revised = await postAiJson<ExamEvaluationReport>('/api/ai/evaluate-sheet', {
        subject: selected.subject,
        classLevel: profile.classLevel,
        board: profile.board,
        language: profile.preferredLanguage,
        questions: selected.questions,
        typedAnswers: selected.studentAnswers || {},
        images: [],
        recheckNote: recheckReason.trim(),
      });
      const original = selected.evaluation;
      const historyItem = {
        requestedAt: new Date().toISOString(),
        reason: recheckReason.trim(),
        originalMarks: original.marksObtained,
        revisedMarks: revised.marksObtained,
        originalReport: original,
        revisedReport: { ...revised, isProvisional: true },
      };
      const updatedExam: ExamRecord = {
        ...selected,
        evaluation: { ...revised, isProvisional: true },
        recheckHistory: [...(selected.recheckHistory || []), historyItem],
        provisionalMarks: revised.marksObtained,
        percentage: revised.percentage,
        status: 'recheck_requested',
      };
      await onSaveExam(updatedExam, false);
      setRecheckReason('');
      setStatusNotice('Recheck completed! Original and revised evaluations are shown below.');
    } catch (err) {
      setRecheckError(err instanceof Error ? err.message : 'Network error while requesting recheck.');
    } finally {
      setRechecking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {t.sections.resultsTitle}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t.sections.resultsDesc}
        </p>
      </div>

      {evaluated.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-10 text-center space-y-2">
          <ClipboardList className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">No evaluated examinations yet</div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Complete a Daily Exam online or upload handwritten answer-sheet photos to view your detailed report.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2">
            {evaluated.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => setSelectedId(ex.id)}
                className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                  selected?.id === ex.id
                    ? 'border-indigo-500 bg-indigo-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">{ex.subject}</span>
                  <span className="tabular-nums font-bold text-indigo-600 dark:text-indigo-400">
                    {Math.round(ex.percentage ?? 0)}%
                  </span>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                  {ex.chapters.join(', ')}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {ex.mode === 'written' ? 'Written Photo' : 'Online'} ·{' '}
                  {ex.status === 'teacher_reviewed' ? 'Teacher Verified' : 'Provisional AI Marks'}
                </div>
              </button>
            ))}
          </div>

          {selected?.evaluation && (
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-xs font-medium text-amber-600 dark:text-amber-400">
                    {selected.status === 'teacher_reviewed'
                      ? 'Teacher Verified Evaluation'
                      : 'Provisional AI Evaluation — Teacher Review Available'}
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {selected.subject}: {selected.evaluation.marksObtained} / {selected.evaluation.totalMarks} (
                    {Math.round(selected.evaluation.percentage)}%)
                  </h2>
                </div>

                {profile.schoolId && (
                  <button
                    type="button"
                    onClick={async () => {
                      setRecheckError(null);
                      try {
                        await onShareForTeacherReview(selected);
                        setStatusNotice('Shared with your school teacher for review.');
                      } catch (err) {
                        setRecheckError(err instanceof Error ? err.message : 'Unable to share with teacher.');
                      }
                    }}
                    className="px-3.5 py-2 rounded-lg border border-indigo-500/40 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/10 cursor-pointer shrink-0"
                  >
                    Send for Teacher Review
                  </button>
                )}
              </div>

              {selected.evaluation.handwritingFlagged && (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200">
                  <strong>Handwriting Clarity Flag:</strong>{' '}
                  {selected.evaluation.handwritingNote ||
                    'Some handwritten sections were unclear. Unreadable answers were flagged rather than guessed.'}
                </div>
              )}

              <div className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                <FormattedStudyText content={selected.evaluation.overallFeedback} />
              </div>

              <ExamAccuracyInfographic evaluation={selected.evaluation} />

              {/* Question-wise breakdown */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Question-Wise Evaluation</h3>
                {selected.evaluation.questionResults.map((qr) => (
                  <div key={qr.questionNumber} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Q{qr.questionNumber} · Status: {qr.status.toUpperCase()}
                        {qr.handwritingUnclear ? ' · Handwriting Unclear' : ''}
                      </span>
                      <span className="tabular-nums font-bold">
                        {qr.marksAwarded} / {qr.maxMarks}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">
                      <strong>Detected Answer:</strong> <FormattedStudyText inline content={qr.detectedAnswerSummary} />
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      <strong>Feedback:</strong> <FormattedStudyText inline content={qr.feedback} />
                    </p>
                    {qr.conceptualMistake && (
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-amber-600 dark:text-amber-300">
                          <strong>Concept Gap:</strong> {qr.conceptualMistake}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onAskCompanionAboutMistake(
                              selected.subject,
                              `In Q${qr.questionNumber}, I had this conceptual mistake: ${qr.conceptualMistake}. Please explain it step-by-step.`
                            )
                          }
                          className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline shrink-0 cursor-pointer"
                        >
                          Explain Mistake →
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Recheck History (Original vs Revised) */}
              {selected.recheckHistory && selected.recheckHistory.length > 0 && (
                <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4 space-y-2 text-xs">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Recheck Comparison (Original vs Revised)
                  </div>
                  {selected.recheckHistory.map((r, i) => (
                    <div key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                        <div className="font-semibold">Original Provisional: {r.originalMarks} marks</div>
                        <p className="text-slate-500 mt-1">{r.originalReport.overallFeedback}</p>
                      </div>
                      <div className="rounded-lg border border-indigo-500/30 p-3">
                        <div className="font-semibold">Revised Provisional: {r.revisedMarks} marks</div>
                        <p className="text-slate-500 mt-1">{r.revisedReport.overallFeedback}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Request Recheck */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Dispute or Request AI Recheck
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Specify question number & why you believe partial/step marks apply..."
                    value={recheckReason}
                    onChange={(e) => setRecheckReason(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void handleRequestRecheck()}
                    disabled={rechecking || !recheckReason.trim()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {rechecking ? 'Rechecking...' : 'Request Recheck'}
                  </button>
                </div>
                {statusNotice && <p className="text-xs text-indigo-600 dark:text-indigo-400">{statusNotice}</p>}
                {recheckError && (
                  <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300 flex items-center justify-between gap-2">
                    <span>{recheckError}</span>
                    {recheckReason.trim() && (
                      <button
                        type="button"
                        onClick={() => void handleRequestRecheck()}
                        className="font-semibold underline cursor-pointer shrink-0"
                      >
                        Retry
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
