import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  BellOff,
  BellRing,
  BookOpenCheck,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  FileUp,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  Zap,
} from 'lucide-react';
import { downloadTimetablePdf } from '../../lib/pdfExport';
import { InteractiveStemSimulators } from '../InteractiveStemSimulators';
import {
  ACADEMIC_YEAR_OPTIONS,
  getCurrentAcademicYear,
  getInvalidSubjectsForBoardAndClass,
  getPreviousAcademicYear,
  getSubjectsForBoardAndClass,
  sanitizeSubjectsForBoardAndClass,
} from '../../data/verifiedSyllabi';
import {
  NATIONAL_BOARD_AUTHORITIES,
  STATE_BOARD_AUTHORITIES,
  UNION_TERRITORY_AUTHORITIES,
} from '../../data/boardRegistry';
import { postAiJson } from '../../lib/aiClient';
import {
  addMinutesToHHMM,
  formatReadableDate,
  generateExamFocusedTimetable,
  sortExamSchedules,
} from '../../lib/examScheduleService';
import { getTranslations } from '../../lib/i18n';
import {
  computeExamCountdown,
  computeSubjectMasteryAnalysis,
  generateBalanced95MasteryPlan,
} from '../../lib/masteryEngine';
import {
  getLocalDateStr,
  useStudyReminders,
  type ReminderRepeat,
} from '../../lib/studyReminders';
import {
  buildUpdatedCustomSyllabiMap,
  loadSyllabusSyncReport,
  needsYearToYearSyllabusCheck,
  saveSyllabusSyncReport,
  syncYearToYearSyllabi,
  type SyllabusSyncReport,
} from '../../lib/syllabusUpdater';
import { AiEngineSelector } from '../AiEngineSelector';
import { BoardSelect } from '../BoardSelect';
import { DailyStudyBarChart, SyllabusUnitBars } from '../Charts';
import {
  DailyScheduleTableSection,
  ExamChapterPracticeSection,
  ExamCountdownReminderStrip,
  UpcomingExamsManager,
} from '../ExamScheduleAndDailyRoutine';
import { FocusPomodoroTimer } from '../FocusPomodoroTimer';
import type {
  ChapterProgress,
  ClassLevel,
  CompetitiveMode,
  EducationBoard,
  ExamRecord,
  StudyNote,
  StudyPlanItem,
  StudyTaskType,
  SubjectSyllabus,
  SyllabusChapter,
  UpcomingExamSchedule,
  UserProfile,
} from '../../types/studySphere';

interface SyllabusViewProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  customSyllabi?: Record<string, SubjectSyllabus>;
  progressMap: Record<string, ChapterProgress>;
  exams?: ExamRecord[];
  studyPlans?: StudyPlanItem[];
  notes?: StudyNote[];
  onUpdateProfileScope: (patch: Partial<UserProfile>) => Promise<void>;
  onSaveProgress: (progress: ChapterProgress) => Promise<void>;
  onAddCustomChapter: (subject: string, chapter: SyllabusChapter) => void;
  onImportSyllabusJson: (imported: SubjectSyllabus) => void;
  onApplySyncedSyllabi?: (nextCustomMap: Record<string, SubjectSyllabus>) => void;
  onExplainChapterVideo: (subject: string, chapter: string, concept: string) => void;
  onOpenChapterNotebook?: (subject: string, chapterId: string, chapterTitle: string) => void;
}

export const SyllabusView: React.FC<SyllabusViewProps> = ({
  profile,
  syllabi,
  customSyllabi = {},
  progressMap,
  exams = [],
  studyPlans = [],
  notes = [],
  onUpdateProfileScope,
  onSaveProgress,
  onAddCustomChapter,
  onImportSyllabusJson,
  onApplySyncedSyllabi,
  onExplainChapterVideo,
  onOpenChapterNotebook,
}) => {
  const [activeSubject, setActiveSubject] = useState(syllabi[0]?.subject || profile.subjects[0] || 'Mathematics');
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>({});
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newConcepts, setNewConcepts] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [syllabusNoteDraft, setSyllabusNoteDraft] = useState(profile.customSyllabusTopicsNote || '');
  const [savingSyllabusConfirm, setSavingSyllabusConfirm] = useState(false);
  const [syllabusConfirmedToast, setSyllabusConfirmedToast] = useState<string | null>(null);
  const [syncingYearChanges, setSyncingYearChanges] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncReport, setLastSyncReport] = useState<SyllabusSyncReport | null>(() =>
    loadSyllabusSyncReport(profile.uid)
  );
  const [pendingSyncReport, setPendingSyncReport] = useState<SyllabusSyncReport | null>(null);
  const [showBoardDirectory, setShowBoardDirectory] = useState(false);
  const [boardDirTab, setBoardDirTab] = useState<'National' | 'State' | 'Union Territory'>('National');
  const t = getTranslations(profile.preferredLanguage);

  const countdown = useMemo(
    () => computeExamCountdown(profile.targetExamDate, profile.targetExamName),
    [profile.targetExamDate, profile.targetExamName]
  );
  const yearCheck = useMemo(
    () => needsYearToYearSyllabusCheck(profile, lastSyncReport),
    [profile, lastSyncReport]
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

  useEffect(() => {
    setSyllabusNoteDraft(profile.customSyllabusTopicsNote || '');
  }, [profile.customSyllabusTopicsNote]);

  useEffect(() => {
    setLastSyncReport(loadSyllabusSyncReport(profile.uid));
  }, [profile.uid]);

  useEffect(() => {
    if (syllabi.length > 0 && !syllabi.some((s) => s.subject === activeSubject)) {
      setActiveSubject(syllabi[0].subject);
    }
  }, [syllabi, activeSubject]);

  const currentSyllabus = syllabi.find((s) => s.subject === activeSubject) || syllabi[0];
  const boardSubjects = getSubjectsForBoardAndClass(profile.board, profile.classLevel);
  const invalidProfileSubjects = getInvalidSubjectsForBoardAndClass(
    profile.board,
    profile.classLevel,
    profile.subjects
  );
  const boardSubjectChoices = Array.from(new Set([...boardSubjects, ...profile.subjects]));

  const handleToggleSubject = (sub: string) => {
    const next = profile.subjects.includes(sub)
      ? profile.subjects.length > 1
        ? profile.subjects.filter((s) => s !== sub)
        : profile.subjects
      : [...profile.subjects, sub].slice(0, 12);
    void onUpdateProfileScope({ subjects: next, syllabusConfirmed: false });
  };

  const handleCheckYearToYearChanges = async (targetYear?: string) => {
    const yearToCheck = targetYear || yearCheck.targetAcademicYear || getCurrentAcademicYear();
    setSyncingYearChanges(true);
    setSyncError(null);
    try {
      const report = await syncYearToYearSyllabi({
        board: profile.board,
        classLevel: profile.classLevel,
        subjects: profile.subjects.length > 0 ? profile.subjects : ['Mathematics', 'Science', 'English'],
        academicYear: yearToCheck,
        preferredLanguage: profile.preferredLanguage,
      });
      setPendingSyncReport(report);
    } catch (err) {
      setSyncError(
        err instanceof Error
          ? err.message
          : 'Could not check live year-to-year syllabus changes right now. Built-in 2026–27 curriculum remains active.'
      );
    } finally {
      setSyncingYearChanges(false);
    }
  };

  const handleApplySyncedReport = async () => {
    if (!pendingSyncReport) return;
    const nextCustom = buildUpdatedCustomSyllabiMap({
      currentCustomSyllabi: customSyllabi,
      currentBaseSyllabi: syllabi,
      report: pendingSyncReport,
      board: profile.board,
      classLevel: profile.classLevel,
      competitiveMode: profile.competitiveMode,
    });
    if (onApplySyncedSyllabi) {
      onApplySyncedSyllabi(nextCustom);
    }
    saveSyllabusSyncReport(profile.uid, pendingSyncReport);
    setLastSyncReport(pendingSyncReport);
    if (pendingSyncReport.academicYear !== profile.academicYear) {
      await onUpdateProfileScope({
        academicYear: pendingSyncReport.academicYear,
        syllabusConfirmed: true,
      });
    } else {
      await onUpdateProfileScope({ syllabusConfirmed: true });
    }
    setPendingSyncReport(null);
    setSyllabusConfirmedToast(
      `Applied ${pendingSyncReport.academicYear} syllabus updates across ${pendingSyncReport.subjects.length} subjects (custom chapters preserved).`
    );
    setTimeout(() => setSyllabusConfirmedToast(null), 4000);
  };

  const handleToggleChapterComplete = async (subject: string, ch: SyllabusChapter) => {
    const prev = progressMap[ch.id] || {
      uid: profile.uid,
      subject,
      chapterId: ch.id,
      chapterTitle: ch.title,
      completed: false,
      understandingScore: 50,
      isWeak: false,
      completedTopics: [],
    };
    const nextCompleted = !prev.completed;
    await onSaveProgress({
      ...prev,
      completed: nextCompleted,
      understandingScore: nextCompleted ? Math.max(prev.understandingScore, 80) : prev.understandingScore,
    });
  };

  const handleToggleWeak = async (subject: string, ch: SyllabusChapter) => {
    const prev = progressMap[ch.id] || {
      uid: profile.uid,
      subject,
      chapterId: ch.id,
      chapterTitle: ch.title,
      completed: false,
      understandingScore: 50,
      isWeak: false,
      completedTopics: [],
    };
    await onSaveProgress({ ...prev, isWeak: !prev.isWeak });
  };

  const handleToggleTopic = async (subject: string, ch: SyllabusChapter, topicId: string) => {
    const prev = progressMap[ch.id] || {
      uid: profile.uid,
      subject,
      chapterId: ch.id,
      chapterTitle: ch.title,
      completed: false,
      understandingScore: 50,
      isWeak: false,
      completedTopics: [],
    };
    const topics = prev.completedTopics || [];
    const nextTopics = topics.includes(topicId)
      ? topics.filter((t) => t !== topicId)
      : [...topics, topicId];
    await onSaveProgress({ ...prev, completedTopics: nextTopics });
  };

  const handleUnderstandingChange = async (subject: string, ch: SyllabusChapter, score: number) => {
    const prev = progressMap[ch.id] || {
      uid: profile.uid,
      subject,
      chapterId: ch.id,
      chapterTitle: ch.title,
      completed: false,
      understandingScore: 50,
      isWeak: false,
      completedTopics: [],
    };
    await onSaveProgress({ ...prev, understandingScore: score, isWeak: score < 55 ? true : prev.isWeak });
  };

  const handleCreateChapter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChapterTitle.trim() || !currentSyllabus) return;
    const id = `custom_${Date.now()}`;
    onAddCustomChapter(currentSyllabus.subject, {
      id,
      title: newChapterTitle.trim(),
      textbookRef: 'Custom',
      isCustom: true,
      topics: [
        {
          id: `${id}_t1`,
          title: newTopicTitle.trim() || 'Core Topic',
          concepts: newConcepts
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean),
        },
      ],
    });
    setNewChapterTitle('');
    setNewTopicTitle('');
    setNewConcepts('');
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SubjectSyllabus;
      if (!parsed.subject || !Array.isArray(parsed.units)) {
        setImportError('Invalid syllabus JSON. Expected { subject, units: [...] }.');
        return;
      }
      onImportSyllabusJson(parsed);
      setActiveSubject(parsed.subject);
    } catch {
      setImportError('Could not parse JSON syllabus file.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.sections.syllabusTitle}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.sections.syllabusDesc}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <BoardSelect
            value={profile.board}
            onChange={(nextBoard) => {
              const nextSubjects = getSubjectsForBoardAndClass(nextBoard, profile.classLevel);
              const limit = profile.classLevel === '11' || profile.classLevel === '12' ? 6 : 10;
              void onUpdateProfileScope({
                board: nextBoard,
                subjects: nextSubjects.slice(0, Math.min(limit, nextSubjects.length)),
                syllabusConfirmed: false,
              });
            }}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium max-w-xs"
          />
          <select
            aria-label={t.classLabel}
            value={profile.classLevel}
            onChange={(e) => {
              const nextClass = e.target.value as ClassLevel;
              const nextSubjects = getSubjectsForBoardAndClass(profile.board, nextClass);
              const limit = nextClass === '11' || nextClass === '12' ? 6 : 10;
              void onUpdateProfileScope({
                classLevel: nextClass,
                subjects: nextSubjects.slice(0, Math.min(limit, nextSubjects.length)),
                syllabusConfirmed: false,
              });
            }}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium"
          >
            {(['6', '7', '8', '9', '10', '11', '12'] as ClassLevel[]).map((c) => (
              <option key={c} value={c}>{t.classLabel} {c}</option>
            ))}
          </select>
          <select
            aria-label="Academic Year"
            value={profile.academicYear || getCurrentAcademicYear()}
            onChange={(e) =>
              void onUpdateProfileScope({
                academicYear: e.target.value,
                syllabusConfirmed: false,
              })
            }
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium tabular-nums"
          >
            {ACADEMIC_YEAR_OPTIONS.map((yr) => (
              <option key={yr} value={yr}>{yr}</option>
            ))}
          </select>
          <select
            aria-label="Competitive Exam Mode"
            value={profile.competitiveMode}
            onChange={(e) => void onUpdateProfileScope({ competitiveMode: e.target.value as CompetitiveMode })}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium"
          >
            <option value="None">Board Mode</option>
            <option value="Foundation">Foundation</option>
            <option value="JEE">JEE Mode</option>
            <option value="NEET">NEET Mode</option>
            <option value="Olympiad">Olympiad Mode</option>
          </select>
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            <FileUp className="w-3.5 h-3.5" />
            Import JSON
            <input type="file" accept=".json" onChange={handleFileImport} className="hidden" />
          </label>
        </div>
      </div>

      {/* Subject Selection Chips */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-slate-500 dark:text-slate-400 mr-1 font-medium">Subjects ({profile.board}):</span>
        {boardSubjectChoices.map((sub) => {
          const active = profile.subjects.includes(sub);
          const isExtraOtherBoard = !boardSubjects.includes(sub);
          return (
            <button
              key={sub}
              type="button"
              onClick={() => handleToggleSubject(sub)}
              className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                isExtraOtherBoard
                  ? 'border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300 font-semibold'
                  : active
                  ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 font-semibold'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              {isExtraOtherBoard ? `✕ ${sub}` : active ? `✓ ${sub}` : `+ ${sub}`}
            </button>
          );
        })}
      </div>

      {invalidProfileSubjects.length > 0 && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="text-amber-800 dark:text-amber-200">
            <strong>Extra non-{profile.board} subjects detected:</strong> {invalidProfileSubjects.join(', ')}. Clean your list so daily exams and mastery match Class {profile.classLevel} {profile.board}.
          </div>
          <button
            type="button"
            onClick={() =>
              void onUpdateProfileScope({
                subjects: sanitizeSubjectsForBoardAndClass(profile.board, profile.classLevel, profile.subjects),
              })
            }
            className="min-h-[38px] rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-3.5 py-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Keep Only {profile.board} Subjects
          </button>
        </div>
      )}

      {/* Exam Countdown & "What Syllabus Do You Have?" Strip */}
      <section className="ss-glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
              <BookOpenCheck className="w-4 h-4 shrink-0" />
              <span>What Syllabus Do You Have?</span>
              <span className="text-slate-400">·</span>
              <span className={profile.syllabusConfirmed ? 'text-emerald-600 dark:text-emerald-300' : 'text-amber-600 dark:text-amber-300'}>
                {profile.syllabusConfirmed ? 'Confirmed' : 'Needs Confirmation'}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Active syllabus: <strong>{profile.board}</strong> · Class {profile.classLevel} ·{' '}
              {profile.competitiveMode === 'None' ? 'Board Track' : `${profile.competitiveMode} Track`} ·{' '}
              {profile.subjects.length} subjects aiming for <strong>{mastery.targetPct}%+</strong> in every subject.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/70 px-3 py-2">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{countdown.examName}</div>
              <div className="font-bold text-slate-900 dark:text-white">
                {countdown.hasExamDate
                  ? `${countdown.daysLeft}d ${countdown.hoursLeft}h left`
                  : 'Set on Home / Settings'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/70 px-3 py-2">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Practice Balance</div>
              <div className="font-bold text-slate-900 dark:text-white">
                {mastery.equityScorePct}% equal
              </div>
            </div>
          </div>
        </div>

        {/* Year-to-Year Syllabus Change Checker (All Boards, Classes, Subjects & Languages) */}
        <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/8 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-200 flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                Year-to-Year Official Syllabus Change Tracker ({getPreviousAcademicYear(yearCheck.targetAcademicYear)} → {yearCheck.targetAcademicYear})
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {yearCheck.reason}
              </p>
            </div>
            <button
              type="button"
              disabled={syncingYearChanges}
              onClick={() => void handleCheckYearToYearChanges(yearCheck.targetAcademicYear)}
              className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {syncingYearChanges
                ? `Checking ${yearCheck.targetAcademicYear} Changes...`
                : `Check & Review ${yearCheck.targetAcademicYear} Changes`}
            </button>
          </div>

          {syncError && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
              {syncError}
            </div>
          )}

          {pendingSyncReport && (
            <div className="rounded-xl border border-emerald-500/40 bg-white/85 dark:bg-slate-950/85 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Review {pendingSyncReport.board} Class {pendingSyncReport.classLevel} ({pendingSyncReport.previousAcademicYear} → {pendingSyncReport.academicYear}) Updates
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {pendingSyncReport.overallYearDiffSummary}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleApplySyncedReport()}
                    className="min-h-[38px] rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Apply Updates (Keep Custom Chapters)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingSyncReport(null)}
                    className="min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {pendingSyncReport.subjects.map((sub) => (
                  <div
                    key={sub.subject}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 text-xs space-y-1"
                  >
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {sub.subject} · <span className="text-slate-500 dark:text-slate-400 font-normal">{sub.textbookName}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">{sub.changesFromLastYear}</p>
                    {sub.addedTopics.length > 0 && (
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
                        + Added: {sub.addedTopics.join(', ')}
                      </div>
                    )}
                    {sub.removedTopics.length > 0 && (
                      <div className="text-[11px] text-amber-700 dark:text-amber-300">
                        − Removed: {sub.removedTopics.join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {pendingSyncReport.sourceCitations.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Sources:</span>
                  {pendingSyncReport.sourceCitations.map((src) => (
                    <a
                      key={src.uri}
                      href={src.uri}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 dark:text-indigo-400 underline"
                    >
                      {src.title}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Subject 95%+ Readiness Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {mastery.subjects.map((sub) => (
            <button
              key={sub.subject}
              type="button"
              onClick={() => setActiveSubject(sub.subject)}
              className={`rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                activeSubject === sub.subject
                  ? 'border-indigo-500 bg-indigo-500/12'
                  : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/50'
              }`}
            >
              <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">{sub.subject}</div>
              <div className="text-[11px] tabular-nums text-slate-600 dark:text-slate-300 mt-0.5">
                {sub.readinessPct}% · {sub.statusLabel}
              </div>
            </button>
          ))}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSavingSyllabusConfirm(true);
            try {
              await onUpdateProfileScope({
                customSyllabusTopicsNote: syllabusNoteDraft.trim().slice(0, 300),
                syllabusConfirmed: true,
              });
              setSyllabusConfirmedToast('Syllabus scope confirmed for 95%+ study planning.');
              setTimeout(() => setSyllabusConfirmedToast(null), 3000);
            } finally {
              setSavingSyllabusConfirm(false);
            }
          }}
          className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center"
        >
          <input
            type="text"
            maxLength={300}
            value={syllabusNoteDraft}
            onChange={(e) => setSyllabusNoteDraft(e.target.value)}
            placeholder={`Custom chapter scope, deleted portions, or textbook note for ${profile.academicYear || getCurrentAcademicYear()}`}
            className="flex-1 min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={savingSyllabusConfirm}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60 shrink-0"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {savingSyllabusConfirm ? 'Saving...' : profile.syllabusConfirmed ? 'Update & Confirm Syllabus' : 'Confirm My Syllabus'}
          </button>
        </form>

        {syllabusConfirmedToast && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
            {syllabusConfirmedToast}
          </div>
        )}
      </section>

      {importError && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-600 dark:text-rose-300">
          {importError}
        </div>
      )}

      {/* Subject Switcher */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {syllabi.map((s) => (
          <button
            key={s.subject}
            type="button"
            onClick={() => setActiveSubject(s.subject)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentSyllabus?.subject === s.subject
                ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {s.subject}
          </button>
        ))}
      </div>

      {/* Expandable Official Indian Boards & Union Territory Authorities Directory */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowBoardDirectory((p) => !p)}
          className="w-full min-h-[48px] px-5 py-3 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
        >
          <div className="space-y-0.5">
            <div className="text-xs font-semibold text-slate-900 dark:text-white">
              Official Indian Education Boards & Union Territory Authorities Directory (2026–27)
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {NATIONAL_BOARD_AUTHORITIES.length} National · {STATE_BOARD_AUTHORITIES.length} State Authorities · {UNION_TERRITORY_AUTHORITIES.length} Union Territories (verified examining affiliations)
            </div>
          </div>
          {showBoardDirectory ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
        </button>

        {showBoardDirectory && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(['National', 'State', 'Union Territory'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setBoardDirTab(tab)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    boardDirTab === tab
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tab === 'National'
                    ? `National (${NATIONAL_BOARD_AUTHORITIES.length})`
                    : tab === 'State'
                      ? `State Boards (${STATE_BOARD_AUTHORITIES.length})`
                      : `Union Territories (${UNION_TERRITORY_AUTHORITIES.length})`}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-96 overflow-y-auto pr-1">
              {(boardDirTab === 'National'
                ? NATIONAL_BOARD_AUTHORITIES
                : boardDirTab === 'State'
                  ? STATE_BOARD_AUTHORITIES
                  : UNION_TERRITORY_AUTHORITIES
              ).map((auth) => (
                <div
                  key={auth.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-3 text-xs space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-slate-900 dark:text-white">{auth.name}</div>
                    {auth.mappedBoardId && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextSubjects = getSubjectsForBoardAndClass(auth.mappedBoardId!, profile.classLevel);
                          void onUpdateProfileScope({
                            board: auth.mappedBoardId,
                            subjects: nextSubjects.slice(0, Math.min(7, nextSubjects.length)),
                            syllabusConfirmed: false,
                          });
                        }}
                        className="shrink-0 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        Select
                      </button>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {auth.stateOrRegion} · {auth.supportedClasses} · Media: {auth.mediumOptions.join(', ')}
                  </div>
                  {auth.examiningBoardNote && (
                    <div className="text-[11px] text-amber-700 dark:text-amber-300">
                      {auth.examiningBoardNote}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[11px]">
                    <a
                      href={auth.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 dark:text-indigo-400 underline"
                    >
                      Official Portal
                    </a>
                    {auth.academicOrScertUrl && (
                      <a
                        href={auth.academicOrScertUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-600 dark:text-slate-300 underline"
                      >
                        Academic / SCERT Link
                      </a>
                    )}
                    <span className="text-slate-400 tabular-nums">Verified {auth.lastVerifiedDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {currentSyllabus && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                {currentSyllabus.subject} — Class {currentSyllabus.classLevel} ({currentSyllabus.board})
              </h2>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {currentSyllabus.sourceAttribution} · Textbook: {currentSyllabus.textbookName} · Academic Year {currentSyllabus.academicYear}
                {currentSyllabus.subjectCode ? ` · Code: ${currentSyllabus.subjectCode}` : ''}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                <span
                  className={
                    currentSyllabus.verificationStatus === 'unverified'
                      ? 'font-semibold text-amber-600 dark:text-amber-300'
                      : currentSyllabus.verificationStatus === 'partial'
                        ? 'font-semibold text-sky-600 dark:text-sky-300'
                        : 'font-semibold text-emerald-600 dark:text-emerald-300'
                  }
                >
                  {currentSyllabus.verificationStatus === 'unverified'
                    ? '2026–27 Syllabus Unverified'
                    : currentSyllabus.verificationStatus === 'partial'
                      ? 'SCERT / NCERT Framework Aligned'
                      : 'Verified Official 2026–27'}
                </span>
                {currentSyllabus.lastVerifiedDate && (
                  <span>· Last checked: {currentSyllabus.lastVerifiedDate}</span>
                )}
                {currentSyllabus.mediumOptions && currentSyllabus.mediumOptions.length > 0 && (
                  <span>· Media: {currentSyllabus.mediumOptions.join(', ')}</span>
                )}
                {currentSyllabus.officialSourceUrl && (
                  <a
                    href={currentSyllabus.officialSourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 underline"
                  >
                    Official Board Link
                  </a>
                )}
                {currentSyllabus.secondarySourceUrl && (
                  <a
                    href={currentSyllabus.secondarySourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 underline"
                  >
                    SCERT / Circular Portal
                  </a>
                )}
              </div>
            </div>
            {profile.role === 'teacher' || profile.role === 'school_admin' ? (
              <span className="text-xs text-indigo-500 font-medium shrink-0">Teacher / Admin Edit Access Enabled</span>
            ) : null}
          </div>

          {/* Official Assessment Pattern, Marks Blueprint, Practicals & Added/Deleted Chapters */}
          {(currentSyllabus.assessmentPattern ||
            currentSyllabus.marksDistribution?.length ||
            currentSyllabus.practicalsAndProjects?.length ||
            currentSyllabus.addedChapters?.length ||
            currentSyllabus.deletedChapters?.length) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
              {(currentSyllabus.assessmentPattern || currentSyllabus.marksDistribution?.length) && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 space-y-2">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Assessment Pattern & Marks Distribution
                  </div>
                  {currentSyllabus.assessmentPattern && (
                    <p className="text-slate-600 dark:text-slate-300">{currentSyllabus.assessmentPattern}</p>
                  )}
                  {currentSyllabus.marksDistribution && currentSyllabus.marksDistribution.length > 0 && (
                    <div className="space-y-1 pt-1 border-t border-slate-200 dark:border-slate-800">
                      {currentSyllabus.marksDistribution.map((m) => (
                        <div key={m.section} className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-slate-600 dark:text-slate-300">{m.section}</span>
                          <span className="font-semibold tabular-nums text-slate-900 dark:text-white shrink-0">
                            {m.marks} Marks {m.weightageNote ? `(${m.weightageNote})` : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {(currentSyllabus.practicalsAndProjects?.length ||
                currentSyllabus.addedChapters?.length ||
                currentSyllabus.deletedChapters?.length) && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 space-y-2">
                  {currentSyllabus.practicalsAndProjects && currentSyllabus.practicalsAndProjects.length > 0 && (
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white mb-1">
                        Practicals & Project Requirements
                      </div>
                      <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                        {currentSyllabus.practicalsAndProjects.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {currentSyllabus.addedChapters && currentSyllabus.addedChapters.length > 0 && (
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
                      <strong>Added / Retained (2026–27):</strong> {currentSyllabus.addedChapters.join(' · ')}
                    </div>
                  )}
                  {currentSyllabus.deletedChapters && currentSyllabus.deletedChapters.length > 0 && (
                    <div className="text-[11px] text-amber-700 dark:text-amber-300">
                      <strong>Deleted / Rationalised:</strong> {currentSyllabus.deletedChapters.join(' · ')}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {currentSyllabus.verificationStatus === 'unverified' || currentSyllabus.units.length === 0 ? (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-5 space-y-2">
              <div className="text-sm font-semibold text-amber-800 dark:text-amber-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {currentSyllabus.unverifiedMessage || '2026–27 syllabus not yet officially verified.'}
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                To keep academic accuracy strict and avoid mixing different state boards, we do not invent unverified chapters. You can check the official authority website
                {currentSyllabus.officialSourceUrl ? (
                  <>
                    {' '}at{' '}
                    <a
                      href={currentSyllabus.officialSourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 dark:text-indigo-400 underline font-medium"
                    >
                      {currentSyllabus.officialSourceUrl}
                    </a>
                  </>
                ) : null}
                , import an official syllabus JSON above, or add your school’s verified chapters below.
              </p>
            </div>
          ) : (
            <SyllabusUnitBars syllabus={currentSyllabus} progressMap={progressMap} />
          )}

          <div className="space-y-4">
            {currentSyllabus.units.map((unit) => {
              const isExpanded = expandedUnits[unit.id] !== false;
              return (
                <div key={unit.id} className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedUnits((p) => ({ ...p, [unit.id]: !isExpanded }))}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-left cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">{unit.title}</span>
                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>

                  {isExpanded && (
                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                      {unit.chapters.map((ch) => {
                        const prog = progressMap[ch.id];
                        const isDone = Boolean(prog?.completed);
                        const isWeak = Boolean(prog?.isWeak);
                        const understanding = prog?.understandingScore ?? 50;
                        const doneTopics = prog?.completedTopics || [];

                        return (
                          <div key={ch.id} className="p-4 space-y-3">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                              <div className="flex items-start gap-3">
                                <button
                                  type="button"
                                  onClick={() => void handleToggleChapterComplete(currentSyllabus.subject, ch)}
                                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer ${
                                    isDone
                                      ? 'bg-emerald-600 border-emerald-600 text-white'
                                      : 'border-slate-400 dark:border-slate-600'
                                  }`}
                                  aria-label={`Mark ${ch.title} complete`}
                                >
                                  {isDone && <Check className="w-3.5 h-3.5" />}
                                </button>
                                <div>
                                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                                    {ch.title}
                                  </div>
                                  <div className="text-xs text-slate-500 dark:text-slate-400">
                                    {ch.textbookRef || 'Unit Chapter'} · {ch.topics.length} topics
                                    {isDone ? ' · Completed (+30 XP eligible)' : ''}
                                    {isWeak ? ' · Flagged Weak' : ''}
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                {onOpenChapterNotebook && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onOpenChapterNotebook(
                                        currentSyllabus.subject,
                                        ch.id,
                                        ch.title
                                      )
                                    }
                                    className="px-2.5 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                                  >
                                    AI Notebook
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    onExplainChapterVideo(
                                      currentSyllabus.subject,
                                      ch.title,
                                      ch.topics[0]?.concepts[0] || ch.title
                                    )
                                  }
                                  className="px-2.5 py-1.5 rounded-lg border border-indigo-500/40 text-xs font-medium text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/10 cursor-pointer"
                                >
                                  Open Interactive Studio
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleToggleWeak(currentSyllabus.subject, ch)}
                                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                                    isWeak
                                      ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  {isWeak ? 'Weak Chapter' : 'Flag Weak'}
                                </button>
                              </div>
                            </div>

                            {/* Concept Understanding Slider */}
                            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pl-8">
                              <label className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                                Concept Clarity: <strong className="text-slate-800 dark:text-slate-200">{understanding}%</strong>
                              </label>
                              <input
                                type="range"
                                min={0}
                                max={100}
                                step={5}
                                value={understanding}
                                onChange={(e) =>
                                  void handleUnderstandingChange(
                                    currentSyllabus.subject,
                                    ch,
                                    Number(e.target.value)
                                  )
                                }
                                className="w-full max-w-xs accent-indigo-600"
                              />
                            </div>

                            {/* Topics & Concepts */}
                            <div className="pl-8 space-y-2">
                              {ch.topics.map((t) => {
                                const topicDone = doneTopics.includes(t.id);
                                return (
                                  <div key={t.id} className="text-xs">
                                    <label className="inline-flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={topicDone}
                                        onChange={() =>
                                          void handleToggleTopic(currentSyllabus.subject, ch, t.id)
                                        }
                                        className="rounded border-slate-400"
                                      />
                                      <span className={topicDone ? 'line-through text-slate-400' : ''}>
                                        {t.title}
                                      </span>
                                    </label>
                                    {t.concepts.length > 0 && (
                                      <div className="pl-6 mt-0.5 text-slate-500 dark:text-slate-400">
                                        Concepts: {t.concepts.join(' · ')}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Add Custom Chapter */}
          <form onSubmit={handleCreateChapter} className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-indigo-500" />
              Add Custom Chapter to {currentSyllabus.subject}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Chapter title"
                value={newChapterTitle}
                onChange={(e) => setNewChapterTitle(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Primary topic"
                value={newTopicTitle}
                onChange={(e) => setNewTopicTitle(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Concepts (comma separated)"
                  value={newConcepts}
                  onChange={(e) => setNewConcepts(e.target.value)}
                  className="flex-1 min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="min-h-[42px] px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <InteractiveStemSimulators />
    </div>
  );
};

interface PlannerViewProps {
  profile: UserProfile;
  syllabi?: SubjectSyllabus[];
  studyPlans: StudyPlanItem[];
  progressMap: Record<string, ChapterProgress>;
  exams?: ExamRecord[];
  upcomingExams?: UpcomingExamSchedule[];
  notes?: StudyNote[];
  initialTab?: 'daily_schedule' | 'timetable' | 'chapter_practice' | 'exams_reminders';
  onSaveTask: (task: StudyPlanItem, isNew: boolean) => Promise<void>;
  onSaveTaskBatch: (tasks: StudyPlanItem[]) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  onSaveExamSchedule?: (schedule: UpcomingExamSchedule, isNew: boolean) => Promise<void>;
  onDeleteExamSchedule?: (id: string) => Promise<void>;
  onStartChapterPractice?: (subject: string, chapters: string[], quizMode?: boolean) => void;
  onExplainChapterVideo?: (subject: string, chapter: string, concept: string) => void;
}

function addDaysToIso(baseIso: string, days: number): string {
  const safeBase = /^\d{4}-\d{2}-\d{2}$/.test(baseIso) ? baseIso : getLocalDateStr();
  const [y, m, d] = safeBase.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + days));
  return dt.toISOString().slice(0, 10);
}

type PlannerSectionTab = 'daily_schedule' | 'timetable' | 'chapter_practice' | 'exams_reminders';

export const StudyPlannerView: React.FC<PlannerViewProps> = ({
  profile,
  syllabi = [],
  studyPlans,
  progressMap,
  exams = [],
  upcomingExams = [],
  notes = [],
  initialTab = 'daily_schedule',
  onSaveTask,
  onSaveTaskBatch,
  onDeleteTask,
  onSaveExamSchedule,
  onDeleteExamSchedule,
  onStartChapterPractice,
  onExplainChapterVideo,
}) => {
  const [plannerTab, setPlannerTab] = useState<PlannerSectionTab>(initialTab);
  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'monthly' | 'all'>('weekly');
  const [selectedDate, setSelectedDate] = useState(() => getLocalDateStr());
  const [hoursPerDay, setHoursPerDay] = useState(3);
  const [upcomingExam, setUpcomingExam] = useState(profile.targetExamName || '');
  const [priorities, setPriorities] = useState(
    'Cover all exam syllabus chapters in a clean table and fix weak topics first'
  );
  const [generating, setGenerating] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    setPlannerTab(initialTab);
  }, [initialTab]);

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

  useEffect(() => {
    if (profile.targetExamName) {
      setUpcomingExam(profile.targetExamName);
    }
  }, [profile.targetExamName]);

  // Manual add task state
  const [manualSubject, setManualSubject] = useState(profile.subjects[0] || 'Mathematics');
  const [manualChapter, setManualChapter] = useState('');
  const [manualTime, setManualTime] = useState('17:00');
  const [manualDuration, setManualDuration] = useState(45);
  const [manualType, setManualType] = useState<StudyTaskType>('learn');
  const tr = getTranslations(profile.preferredLanguage);

  // Study Reminders & Notifications state
  const {
    reminders,
    settings: notifSettings,
    addReminder,
    toggleReminder,
    deleteReminder,
    updateSettings: updateNotifSettings,
    enableNotifications,
    sendTestNotification,
  } = useStudyReminders(profile.uid);
  const [remTitle, setRemTitle] = useState('');
  const [remSubject, setRemSubject] = useState(profile.subjects[0] || 'Mathematics');
  const [remDate, setRemDate] = useState(() => getLocalDateStr());
  const [remTime, setRemTime] = useState('18:30');
  const [remRepeat, setRemRepeat] = useState<ReminderRepeat>('daily');
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (profile.subjects.length > 0 && !profile.subjects.includes(remSubject)) {
      setRemSubject(profile.subjects[0]);
    }
  }, [profile.subjects, remSubject]);

  useEffect(() => {
    if (profile.subjects.length > 0 && !profile.subjects.includes(manualSubject)) {
      setManualSubject(profile.subjects[0]);
    }
  }, [profile.subjects, manualSubject]);

  const weakSubjects = Array.from(
    new Set(
      Object.values(progressMap)
        .filter((p) => p.isWeak || p.understandingScore < 60)
        .map((p) => p.subject)
    )
  );

  const examDrivenChapterHints = useMemo(() => {
    const sorted = sortExamSchedules(upcomingExams).filter((ex) => ex.examDate >= getLocalDateStr());
    if (sorted.length > 0) {
      const hints: Array<{ subject: string; chapter: string }> = [];
      for (const ex of sorted) {
        const chs = ex.syllabusChapters || [];
        for (const ch of chs.slice(0, 5)) {
          hints.push({ subject: ex.subject, chapter: ch });
        }
      }
      if (hints.length > 0) return hints.slice(0, 24);
    }
    return syllabi.flatMap((syl) => {
      const chs = syl.units.flatMap((u) => u.chapters);
      const pending = chs.filter((c) => !progressMap[c.id]?.completed);
      const chosen = (pending.length ? pending : chs).slice(0, 3);
      return chosen.map((c) => ({ subject: syl.subject, chapter: c.title }));
    });
  }, [upcomingExams, syllabi, progressMap]);

  const buildClientFallbackSchedule = (baseDate: string): { tasks: StudyPlanItem[]; summary: string } => {
    const examPlan = generateExamFocusedTimetable({
      profile,
      syllabi,
      progressMap,
      upcomingExams,
      startDate: baseDate,
      hoursPerDay,
    });
    if (examPlan.tasks.length > 0) {
      return examPlan;
    }
    const balanced = generateBalanced95MasteryPlan({
      profile,
      syllabi,
      progressMap,
      exams,
      notes,
      startDate: baseDate,
      hoursPerDay,
    });
    return { tasks: balanced.tasks, summary: balanced.summary };
  };

  const handleBuildTimetableFromExams = async () => {
    setGenerating(true);
    setAiError(null);
    setAiMessage(null);
    const baseDate = /^\d{4}-\d{2}-\d{2}$/.test(selectedDate) ? selectedDate : getLocalDateStr();
    try {
      const built = buildClientFallbackSchedule(baseDate);
      if (built.tasks.length > 0) {
        await onSaveTaskBatch(built.tasks).catch(() => undefined);
        setAiMessage(built.summary || `Generated ${built.tasks.length} tabulated study blocks starting ${baseDate}.`);
        setPlannerTab('timetable');
        setViewMode('weekly');
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateAiPlan = async () => {
    setGenerating(true);
    setAiError(null);
    setAiMessage(null);
    const baseDate = /^\d{4}-\d{2}-\d{2}$/.test(selectedDate) ? selectedDate : getLocalDateStr();
    if (baseDate !== selectedDate) setSelectedDate(baseDate);
    const validWindow = new Set(Array.from({ length: 7 }, (_, i) => addDaysToIso(baseDate, i)));

    let items: StudyPlanItem[] = [];
    let summaryText = '';

    const activeExamSummary = sortExamSchedules(upcomingExams)
      .filter((e) => e.examDate >= baseDate)
      .map((e) => `${e.subject}: ${e.examName} on ${e.examDate} (${e.syllabusChapters.slice(0, 4).join(', ')})`)
      .join(' | ');

    try {
      const data = await postAiJson<{ summary?: string; tasks?: Record<string, unknown>[] }>(
        '/api/ai/study-plan',
        {
          classLevel: profile.classLevel,
          board: profile.board,
          language: profile.preferredLanguage,
          availableHoursPerDay: hoursPerDay,
          subjects: profile.subjects.length > 0 ? profile.subjects : ['Mathematics', 'Science', 'English'],
          weakSubjects,
          laggingSubjects: mastery.laggingSubjects.map((l) => l.subject),
          weakConcepts: mastery.topWeakConcepts.map((w) => `${w.subject}: ${w.concept}`),
          targetPercentage: profile.targetPercentage || 95,
          targetExamDate: profile.targetExamDate,
          upcomingExam: activeExamSummary || upcomingExam,
          priorities,
          startDate: baseDate,
          chapterHints: examDrivenChapterHints,
        },
        { timeoutMs: 32_000 }
      );
      if (Array.isArray(data.tasks) && data.tasks.length > 0) {
        items = data.tasks.map((t: Record<string, unknown>, idx: number) => {
          const rawDate = String(t.date || '').trim();
          const safeDate = validWindow.has(rawDate) ? rawDate : addDaysToIso(baseDate, Math.floor(idx / 2) % 7);
          const rawTime = String(t.startTime || '16:30').trim();
          const safeTime = /^\d{1,2}:\d{2}$/.test(rawTime) ? rawTime.padStart(5, '0') : '16:30';
          const rawDur = Math.round(Number(t.durationMinutes) || 45);
          const safeDur = Math.min(240, Math.max(15, Number.isFinite(rawDur) ? rawDur : 45));
          const safeSubject = String(t.subject || profile.subjects[0] || 'General Studies').trim().slice(0, 64);
          const safeChapter = String(t.chapterTitle || `${safeSubject} Chapter Practice`).trim().slice(0, 160);
          return {
            id: `plan_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
            uid: profile.uid,
            date: safeDate,
            startTime: safeTime,
            durationMinutes: safeDur,
            subject: safeSubject || 'General Studies',
            chapterTitle: safeChapter || 'Chapter Review',
            taskType: (['learn', 'practice', 'revision', 'exam_prep', 'daily_exam'].includes(String(t.taskType))
              ? t.taskType
              : 'learn') as StudyTaskType,
            completed: false,
            source: 'ai' as const,
          };
        });
        summaryText = data.summary || `Added ${items.length} personalised study blocks starting ${baseDate}.`;
      }
    } catch {
      // Fallback to local syllabus-grounded schedule below so generation never fails silently
    }

    if (items.length === 0) {
      const fallback = buildClientFallbackSchedule(baseDate);
      items = fallback.tasks;
      summaryText =
        fallback.summary ||
        `Generated ${items.length} curriculum-aligned study blocks for Class ${profile.classLevel} (${profile.board}) starting ${baseDate}.`;
    }

    try {
      await onSaveTaskBatch(items);
    } catch {
      // Tasks are already added to local state immediately by App.tsx; offline sync handles persistence
    }

    if (viewMode === 'daily') {
      setViewMode('weekly');
    }
    setAiMessage(summaryText);
    setGenerating(false);
  };

  const handleAddManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualChapter.trim()) return;
    await onSaveTask(
      {
        id: `plan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        uid: profile.uid,
        date: selectedDate,
        startTime: manualTime,
        durationMinutes: manualDuration,
        subject: manualSubject,
        chapterTitle: manualChapter.trim(),
        taskType: manualType,
        completed: false,
        source: 'manual',
      },
      true
    );
    setManualChapter('');
  };

  const filteredTasks = studyPlans.filter((t) => {
    if (viewMode === 'all') return true;
    if (viewMode === 'daily') return t.date === selectedDate;
    if (viewMode === 'weekly') {
      const endIso = addDaysToIso(selectedDate, 7);
      return t.date >= selectedDate && t.date <= endIso;
    }
    return t.date.slice(0, 7) === selectedDate.slice(0, 7);
  });

  const sortedTasks = [...filteredTasks].sort((a, b) =>
    `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
  );

  const handleEnableNotifs = async () => {
    const res = await enableNotifications();
    setNotifFeedback(res.message);
  };

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) return;
    addReminder({
      title: remTitle.trim(),
      subject: remSubject,
      date: remDate,
      time: remTime,
      repeat: remRepeat,
      enabled: true,
    });
    if (!notifSettings.notificationsEnabled) {
      updateNotifSettings({ notificationsEnabled: true });
    }
    setRemTitle('');
    setNotifFeedback(`Reminder scheduled for ${remTime} (${remRepeat}).`);
  };

  const handleAddTaskReminder = (task: StudyPlanItem) => {
    const existing = reminders.find((r) => r.linkedPlanId === task.id);
    if (existing) {
      toggleReminder(existing.id);
      setNotifFeedback(
        existing.enabled
          ? `Paused reminder for "${task.chapterTitle}".`
          : `Resumed reminder for "${task.chapterTitle}".`
      );
      return;
    }
    addReminder({
      title: `${task.chapterTitle} (${task.durationMinutes}m)`,
      subject: task.subject,
      date: task.date,
      time: task.startTime,
      repeat: 'once',
      enabled: true,
      linkedPlanId: task.id,
    });
    if (!notifSettings.notificationsEnabled) {
      updateNotifSettings({ notificationsEnabled: true });
    }
    setNotifFeedback(`Reminder added for ${task.subject} on ${task.date} at ${task.startTime}.`);
  };

  const launchChapterPractice = (subjectName: string, chaptersList: string[], quizMode = true) => {
    if (onStartChapterPractice) {
      onStartChapterPractice(subjectName, chaptersList, quizMode);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {tr.sections.plannerTitle}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Daily schedule, clear tabulated study timetable, exam syllabus dates &amp; reminders, and chapter-by-chapter practice.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AiEngineSelector compact />
        </div>
      </div>

      {/* Upcoming Exam Dates & Reminders Banner Strip */}
      <ExamCountdownReminderStrip
        upcomingExams={upcomingExams}
        onOpenExamSetup={() => setPlannerTab('exams_reminders')}
        onStartPractice={(sub, chs) => launchChapterPractice(sub, chs, true)}
      />

      {/* Top Planner Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-slate-200/75 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
        {(
          [
            { id: 'daily_schedule', label: 'Daily Schedule' },
            { id: 'timetable', label: `Tabulated Timetable (${studyPlans.length})` },
            { id: 'chapter_practice', label: 'Exam Chapter Practice' },
            { id: 'exams_reminders', label: `Exam Dates & Reminders (${upcomingExams.length})` },
          ] as Array<{ id: PlannerSectionTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setPlannerTab(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              plannerTab === tab.id
                ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: DAILY SCHEDULE */}
      {plannerTab === 'daily_schedule' && (
        <div className="space-y-6">
          <DailyScheduleTableSection
            profile={profile}
            syllabi={syllabi}
            progressMap={progressMap}
            studyPlans={studyPlans}
            upcomingExams={upcomingExams}
            onSaveTask={onSaveTask}
            onSaveTaskBatch={onSaveTaskBatch}
            onStartChapterPractice={(sub, chs, quiz) => launchChapterPractice(sub, chs, quiz)}
          />

          <FocusPomodoroTimer
            profile={profile}
            syllabi={syllabi}
            onLogCompletedSession={(task) => onSaveTask(task, true)}
          />

          {/* Quick Add Custom Goal to Today's Schedule */}
          <form
            onSubmit={handleAddManual}
            className="ss-glass-panel rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end"
          >
            <div>
              <label className="block text-xs text-slate-500 mb-1">Subject</label>
              <select
                value={manualSubject}
                onChange={(e) => setManualSubject(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm"
              >
                {profile.subjects.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-slate-500 mb-1">Chapter / Daily Goal</label>
              <input
                type="text"
                required
                placeholder="e.g. Quadratic Equations Word Problems"
                value={manualChapter}
                onChange={(e) => setManualChapter(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Time &amp; Type</label>
              <div className="flex gap-1.5">
                <input
                  type="time"
                  value={manualTime}
                  onChange={(e) => setManualTime(e.target.value)}
                  className="w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs"
                />
                <select
                  value={manualType}
                  onChange={(e) => setManualType(e.target.value as StudyTaskType)}
                  className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs"
                >
                  <option value="learn">Learn</option>
                  <option value="practice">Practice</option>
                  <option value="revision">Revision</option>
                  <option value="exam_prep">Exam Prep</option>
                  <option value="daily_exam">Daily Exam</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Duration (min)</label>
              <input
                type="number"
                min={10}
                max={240}
                value={manualDuration}
                onChange={(e) => setManualDuration(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Block
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: TABULATED TIMETABLE */}
      {plannerTab === 'timetable' && (
        <div className="space-y-6">
          {/* Live Exam Countdown & 95%+ Subject Equity Strip */}
          <section className="ss-glass-panel rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                <Target className="w-4 h-4 shrink-0" />
                <span>Goal: {mastery.targetPct}%+ in Every Subject</span>
                <span className="text-slate-400">·</span>
                <span className="tabular-nums text-slate-700 dark:text-slate-200">
                  {countdown.hasExamDate
                    ? `${countdown.daysLeft}d ${countdown.hoursLeft}h to ${countdown.examName}`
                    : 'Add exam date in Exam Dates tab'}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {mastery.laggingSubjects.length > 0
                  ? `Lagging subjects boosted automatically: ${mastery.laggingSubjects.map((l) => l.subject).join(', ')}. Weak concepts prioritized across all ${mastery.totalSubjects} subjects.`
                  : `All ${mastery.totalSubjects} subjects are scheduled with balanced rotation while prioritizing upcoming exam syllabus chapters.`}
              </p>
            </div>
            <div className="text-xs font-semibold tabular-nums text-slate-900 dark:text-white shrink-0">
              Practice Equity: {mastery.equityScorePct}%
            </div>
          </section>

          {/* AI Timetable Generator */}
          <section className="ss-glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                Exam &amp; Syllabus Timetable Generator
              </div>
              {upcomingExams.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleBuildTimetableFromExams()}
                  disabled={generating}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Build Directly From My {upcomingExams.length} Exam Dates
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Start Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Study Hours ({hoursPerDay} hrs/day)
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={hoursPerDay}
                  onChange={(e) => setHoursPerDay(Number(e.target.value))}
                  className="w-full accent-indigo-600 mt-2"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Upcoming Exam Target</label>
                <input
                  type="text"
                  value={upcomingExam}
                  onChange={(e) => setUpcomingExam(e.target.value)}
                  placeholder="e.g. Pre-Board / Mid-Term"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Your Priorities</label>
                <input
                  type="text"
                  value={priorities}
                  onChange={(e) => setPriorities(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Weak subjects prioritised automatically: {weakSubjects.length ? weakSubjects.join(', ') : 'Balanced across all exam subjects'}
              </div>
              <button
                type="button"
                onClick={() => void handleGenerateAiPlan()}
                disabled={generating}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {generating ? 'Generating Timetable...' : 'Generate 7-Day AI Timetable'}
              </button>
            </div>

            {aiError && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {aiError}
                </span>
                <button
                  type="button"
                  onClick={() => void handleGenerateAiPlan()}
                  disabled={generating}
                  className="inline-flex items-center gap-1 rounded-md border border-rose-400/50 px-2.5 py-1 font-semibold hover:bg-rose-500/15 cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3 h-3" /> Retry
                </button>
              </div>
            )}
            {aiMessage && (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                {aiMessage}
              </div>
            )}
          </section>

          {/* TABULATED STUDY TIMETABLE TABLE */}
          <section className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  Study Timetable (Tabulated View · {sortedTasks.length} Blocks)
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {viewMode === 'all' ? 'Showing all saved study blocks' : `Showing ${viewMode} window starting ${selectedDate}`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(sortedTasks.length > 0 || studyPlans.length > 0) && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadTimetablePdf(sortedTasks.length > 0 ? sortedTasks : studyPlans, [], profile)
                    }
                    className="min-h-[34px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-indigo-500" />
                    Print Timetable PDF
                  </button>
                )}
                <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  {(['daily', 'weekly', 'monthly', 'all'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setViewMode(m)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                        viewMode === m
                          ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {m === 'all' ? 'All' : m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {sortedTasks.length === 0 ? (
              <div className="py-10 text-center space-y-3 text-sm text-slate-500 dark:text-slate-400">
                <p>
                  No study blocks in this {viewMode} view yet. Click <strong>Generate 7-Day AI Timetable</strong> above or switch to <strong>All</strong>.
                </p>
                {studyPlans.length > 0 && viewMode !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setViewMode('all')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3.5 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 cursor-pointer"
                  >
                    Show All {studyPlans.length} Saved Blocks
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                      <th className="py-2.5 px-3 font-semibold w-10">Done</th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Day &amp; Date</th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Time Slot</th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Subject</th>
                      <th className="py-2.5 px-3 font-semibold">Chapter &amp; Syllabus Focus</th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Study Type</th>
                      <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {sortedTasks.map((task) => {
                      const dateMeta = formatReadableDate(task.date);
                      const endTime = addMinutesToHHMM(task.startTime, task.durationMinutes);
                      const remActive = reminders.some((r) => r.linkedPlanId === task.id && r.enabled);
                      const cleanChapter = task.chapterTitle.replace(/\s*\[[^\]]+\]\s*$/, '');
                      return (
                        <tr
                          key={task.id}
                          className={`transition-colors ${
                            task.completed
                              ? 'bg-emerald-500/5 opacity-75'
                              : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/35'
                          }`}
                        >
                          <td className="py-3 px-3">
                            <input
                              type="checkbox"
                              checked={task.completed}
                              onChange={() => void onSaveTask({ ...task, completed: !task.completed }, false)}
                              className="rounded border-slate-400 cursor-pointer"
                              aria-label={`Mark ${task.chapterTitle} completed`}
                            />
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap tabular-nums">
                            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                              <span>{dateMeta.dayName ? `${dateMeta.dayName}, ${dateMeta.shortDate}` : task.date}</span>
                              {dateMeta.relativeTag && (
                                <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-600 dark:text-indigo-300">
                                  {dateMeta.relativeTag}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">{task.date}</div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap tabular-nums">
                            <div className="font-semibold text-slate-900 dark:text-slate-100">
                              {task.startTime} – {endTime}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">{task.durationMinutes} min</div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap font-bold text-slate-900 dark:text-white">
                            {task.subject}
                          </td>
                          <td className="py-3 px-3 min-w-[200px]">
                            <div
                              className={`font-semibold ${
                                task.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {task.chapterTitle}
                            </div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize border ${
                                task.taskType === 'daily_exam' || task.taskType === 'exam_prep'
                                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300'
                                  : task.taskType === 'revision'
                                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                                    : task.taskType === 'practice'
                                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                      : 'border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                              }`}
                            >
                              {task.taskType.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  launchChapterPractice(
                                    task.subject,
                                    [cleanChapter],
                                    task.taskType === 'practice' || task.taskType === 'daily_exam'
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                                title="Practice this chapter right now"
                              >
                                <Zap className="w-3 h-3" />
                                Practice
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddTaskReminder(task)}
                                title={remActive ? 'Reminder active — click to pause' : 'Set reminder alert'}
                                className={`p-1.5 rounded-lg border cursor-pointer transition-colors ${
                                  remActive
                                    ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                                    : 'border-slate-300 dark:border-slate-700 text-slate-500 hover:text-indigo-500'
                                }`}
                                aria-label="Toggle reminder for study task"
                              >
                                <Bell className="w-3.5 h-3.5" />
                              </button>
                              <input
                                type="time"
                                value={task.startTime}
                                onChange={(e) => void onSaveTask({ ...task, startTime: e.target.value }, false)}
                                className="rounded-md border border-slate-300 dark:border-slate-700 bg-transparent px-1.5 py-1 text-[11px] tabular-nums"
                                aria-label="Edit task time"
                              />
                              <button
                                type="button"
                                onClick={() => void onDeleteTask(task.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                                aria-label="Delete study task"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="ss-glass-panel rounded-2xl p-6">
            <DailyStudyBarChart studyPlans={studyPlans} exams={exams} />
          </section>
        </div>
      )}

      {/* TAB 3: EXAM CHAPTER PRACTICE */}
      {plannerTab === 'chapter_practice' && (
        <ExamChapterPracticeSection
          profile={profile}
          syllabi={syllabi}
          progressMap={progressMap}
          exams={exams}
          upcomingExams={upcomingExams}
          onStartChapterPractice={(sub, chs, quiz) => launchChapterPractice(sub, chs, quiz)}
          onExplainChapterVideo={(sub, ch, concept) => onExplainChapterVideo?.(sub, ch, concept)}
          onOpenExamSetup={() => setPlannerTab('exams_reminders')}
        />
      )}

      {/* TAB 4: EXAM DATES, SYLLABUS & REMINDERS */}
      {plannerTab === 'exams_reminders' && (
        <div className="space-y-6">
          <UpcomingExamsManager
            profile={profile}
            syllabi={syllabi}
            progressMap={progressMap}
            upcomingExams={upcomingExams}
            onSaveExamSchedule={async (sched, isNew) => {
              if (onSaveExamSchedule) await onSaveExamSchedule(sched, isNew);
            }}
            onDeleteExamSchedule={async (id) => {
              if (onDeleteExamSchedule) await onDeleteExamSchedule(id);
            }}
            onBuildTimetableFromExams={handleBuildTimetableFromExams}
            onStartChapterPractice={(sub, chs, quiz) => launchChapterPractice(sub, chs, quiz)}
            buildingTimetable={generating}
          />

          {/* Study Reminders & In-App Alerts */}
          <section
            id="planner-reminders"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <BellRing className="w-4 h-4 text-indigo-500" />
                  Exam &amp; Daily Study Alarm Settings
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Delivered directly by Study Sphere inside the app with gentle chimes — fires automatic alerts for upcoming exam countdowns and daily study blocks.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleEnableNotifs()}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                    notifSettings.notificationsEnabled
                      ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                      : 'ss-btn-primary'
                  }`}
                >
                  <Bell className="w-3.5 h-3.5" />
                  {notifSettings.notificationsEnabled
                    ? 'App Alerts Active'
                    : 'Enable App Alerts'}
                </button>
                <button
                  type="button"
                  onClick={() => void sendTestNotification()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Test App Alert
                </button>
              </div>
            </div>

            {notifFeedback && (
              <div className="rounded-lg border border-indigo-500/35 bg-indigo-500/10 px-3.5 py-2 text-xs text-indigo-700 dark:text-indigo-300">
                {notifFeedback}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 text-xs">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="font-medium text-slate-700 dark:text-slate-200">Daily Study Check-In</span>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={notifSettings.dailyStudyReminderTime}
                    onChange={(e) => updateNotifSettings({ dailyStudyReminderTime: e.target.value })}
                    className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs tabular-nums"
                  />
                  <input
                    type="checkbox"
                    checked={notifSettings.dailyStudyReminderEnabled}
                    onChange={(e) => updateNotifSettings({ dailyStudyReminderEnabled: e.target.checked })}
                    className="rounded border-slate-400"
                  />
                </div>
              </label>
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-700 dark:text-slate-200">Planner Alert Lead</span>
                <select
                  value={notifSettings.planLeadMinutes}
                  onChange={(e) =>
                    updateNotifSettings({
                      planLeadMinutes: Number(e.target.value) as 0 | 5 | 10 | 15 | 30,
                    })
                  }
                  className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                >
                  <option value={0}>At start time</option>
                  <option value={5}>5 min before</option>
                  <option value={10}>10 min before</option>
                  <option value={15}>15 min before</option>
                  <option value={30}>30 min before</option>
                </select>
              </div>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="font-medium text-slate-700 dark:text-slate-200">Gentle Reminder Chime</span>
                <input
                  type="checkbox"
                  checked={notifSettings.soundChimeEnabled}
                  onChange={(e) => updateNotifSettings({ soundChimeEnabled: e.target.checked })}
                  className="rounded border-slate-400"
                />
              </label>
            </div>

            {/* Add Custom Reminder Form */}
            <form onSubmit={handleCreateReminder} className="grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500 mb-1">Custom Reminder Note</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Revise Trigonometry Formulas"
                  value={remTitle}
                  onChange={(e) => setRemTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Subject</label>
                <select
                  value={remSubject}
                  onChange={(e) => setRemSubject(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm"
                >
                  {profile.subjects.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                  <option value="General">General</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Repeat &amp; Date</label>
                <div className="flex gap-1.5">
                  <select
                    value={remRepeat}
                    onChange={(e) => setRemRepeat(e.target.value as ReminderRepeat)}
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekdays">Mon–Fri</option>
                    <option value="once">Once</option>
                  </select>
                  {remRepeat === 'once' && (
                    <input
                      type="date"
                      value={remDate}
                      onChange={(e) => setRemDate(e.target.value)}
                      className="w-28 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs"
                    />
                  )}
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Time</label>
                <input
                  type="time"
                  required
                  value={remTime}
                  onChange={(e) => setRemTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Reminder
              </button>
            </form>

            {reminders.length > 0 && (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {reminders.map((rem) => (
                  <div key={rem.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium truncate ${
                          rem.enabled ? 'text-slate-900 dark:text-white' : 'text-slate-400 line-through'
                        }`}
                      >
                        {rem.subject ? `${rem.subject}: ` : ''}
                        {rem.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {rem.time} · {rem.repeat === 'once' ? rem.date : rem.repeat === 'daily' ? 'Every day' : 'Mon–Fri'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleReminder(rem.id)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          rem.enabled
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-300 dark:border-slate-700 text-slate-500'
                        }`}
                      >
                        {rem.enabled ? <Bell className="w-3 h-3" /> : <BellOff className="w-3 h-3" />}
                        {rem.enabled ? 'On' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteReminder(rem.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                        aria-label="Delete reminder"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
