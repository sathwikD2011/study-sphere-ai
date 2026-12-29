import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bell,
  BellRing,
  BookMarked,
  Brain,
  CalendarPlus,
  CheckCircle2,
  Copy,
  Download,
  Film,
  Flower2,
  GraduationCap,
  KeyRound,
  Lightbulb,
  Lock,
  MailCheck,
  Palette,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import {
  sendEmailVerification,
  sendPasswordResetEmail,
  updatePassword,
} from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { PageHeader, WorkspaceTabs } from '../ui/DesignSystem';
import { downloadCheatSheetPdf } from '../../lib/pdfExport';
import {
  ACADEMIC_YEAR_OPTIONS,
  BADGE_CATALOG,
  FORMULA_LIBRARY,
  LANGUAGE_OPTIONS,
  XP_REWARD_TABLE,
  getCurrentAcademicYear,
  getSubjectsForBoardAndClass,
} from '../../data/verifiedSyllabi';
import { postAiJson } from '../../lib/aiClient';
import { compressProfileAvatarFile } from '../../lib/avatarHelper';
import { generateStudentParentCode } from '../../lib/firestoreService';
import {
  getAllowedSectionsForSchool,
  isSriGowthamiClass10,
  normalizeSectionForSchool,
} from '../../lib/schoolSectionRules';
import { getTranslations } from '../../lib/i18n';
import { useStudyReminders } from '../../lib/studyReminders';
import { AiEngineSelector } from '../AiEngineSelector';
import { BackgroundStudioPanel } from '../BackgroundStudioPanel';
import { BoardSelect } from '../BoardSelect';
import { StreakHeatmapCard, XpBreakdownBarChart } from '../Charts';
import { FormattedStudyText } from '../FormattedStudyText';
import { PWAInstallButton } from '../PWAInstallButton';
import { InteractiveStemSimulators } from '../InteractiveStemSimulators';
import { MistakeVaultPanel } from '../MistakeVaultPanel';
import { SpacedFlashcardDeck } from '../SpacedFlashcardDeck';
import { ContentGenerationCentrePanel } from '../ContentGenerationCentrePanel';
import { PersonalLibraryPanel } from '../PersonalLibraryPanel';
import { PersonalLearningPanel } from '../PersonalLearningPanel';
import { UserAvatar } from '../UserAvatar';
import type {
  AccentColor,
  AchievementClaim,
  ChapterProgress,
  ClassLevel,
  CompetitiveMode,
  EducationBoard,
  ExamRecord,
  FontSizePref,
  MistakeVaultItem,
  StudyNote,
  StudyPlanItem,
  SubjectSyllabus,
  SupportedLanguage,
  ThemePreset,
  TutorSession,
  UserProfile,
} from '../../types/studySphere';

interface RevisionViewProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  studyPlans: StudyPlanItem[];
  exams: ExamRecord[];
  onScheduleRevision: (subject: string, chapterTitle: string) => Promise<void>;
  onClaimRevisionXp: (key: string) => Promise<void>;
  onSaveToNotes?: (note: StudyNote) => Promise<void>;
  onStartQuickQuiz?: (subject: string, chapters: string[]) => void;
  mistakes?: MistakeVaultItem[];
  onSaveMistake?: (item: MistakeVaultItem, isNew: boolean) => Promise<void>;
  onDeleteMistake?: (id: string) => Promise<void>;
  onAwardRetestXp?: (claimKey: string, xpAmount: number, subjectName?: string) => Promise<void>;
}

interface ConceptGuide {
  intuitiveExplanation: string;
  realLifeExample: string;
  whyItMatters: string;
  conceptMap: Array<{ node: string; connectsTo: string; relationship: string }>;
  applicationProblem: string;
  applicationHint: string;
  criticalThinkingQuestion: string;
}

interface TeachBackEval {
  understandingLevel: string;
  masteryScore: number;
  strengths: string[];
  missingLinks: string[];
  followUpWhyQuestion: string;
  mentorTip: string;
}

interface QuickCheatSheet {
  topic: string;
  subject: string;
  tldr: string;
  threeBulletRecap: string[];
  keyFormulasOrRules: string[];
  commonMistakes: string[];
  examTip: string;
}

function splitToPointWise(text: string): string[] {
  const lines = text
    .split(/\n+/)
    .map((l) => l.replace(/^\d+[\).\s-]+/, '').replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
  if (lines.length >= 2) return lines;
  return text
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4);
}

export const RevisionView: React.FC<RevisionViewProps> = ({
  profile,
  syllabi,
  progressMap,
  studyPlans,
  exams,
  onScheduleRevision,
  onClaimRevisionXp,
  onSaveToNotes,
  onStartQuickQuiz,
  mistakes = [],
  onSaveMistake,
  onDeleteMistake,
  onAwardRetestXp,
}) => {
  const initialSubject = syllabi[0]?.subject || profile.subjects[0] || 'Science';
  const initialChapter = syllabi[0]?.units?.[0]?.chapters?.[0]?.title || 'Core Concept';
  const [selectedSubject, setSelectedSubject] = useState(initialSubject);
  const [topicInput, setTopicInput] = useState(initialChapter);
  const [guide, setGuide] = useState<ConceptGuide | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [teachBackText, setTeachBackText] = useState('');
  const [teachBackEval, setTeachBackEval] = useState<TeachBackEval | null>(null);
  const [cheatSheet, setCheatSheet] = useState<QuickCheatSheet | null>(null);
  const [loadingMode, setLoadingMode] = useState<'explore' | 'teach_back' | 'cheat_sheet' | null>(null);
  const [lastActionMode, setLastActionMode] = useState<'explore' | 'teach_back' | 'cheat_sheet'>('explore');
  const [schedulingKey, setSchedulingKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scheduledNotice, setScheduledNotice] = useState<string | null>(null);
  const labRef = React.useRef<HTMLElement | null>(null);
  const t = getTranslations(profile.preferredLanguage);

  useEffect(() => {
    if (profile.subjects.length > 0 && !profile.subjects.includes(selectedSubject)) {
      const nextSub = profile.subjects[0];
      setSelectedSubject(nextSub);
      const nextSyl = syllabi.find((s) => s.subject === nextSub);
      const firstCh = nextSyl?.units?.[0]?.chapters?.[0]?.title;
      if (firstCh) setTopicInput(firstCh);
    }
  }, [profile.subjects, selectedSubject, syllabi]);

  const currentSubjectChapters =
    syllabi.find((s) => s.subject === selectedSubject)?.units.flatMap((u) => u.chapters.map((c) => c.title)) || [];

  const isScheduledForRevision = (sub: string, ch: string) =>
    studyPlans.some(
      (p) =>
        p.subject === sub &&
        p.chapterTitle.toLowerCase() === ch.toLowerCase() &&
        !p.completed
    );

  // Detect weaknesses from syllabus flags, low exam scores (< 70%), or fallback priority chapters
  const lowScoreExamChapters = exams
    .filter((e) => typeof e.percentage === 'number' && (e.percentage ?? 100) < 70)
    .flatMap((e) =>
      (e.chapters || []).map((ch) => ({
        subject: e.subject,
        chapter: ch,
        reason: `${Math.round(e.percentage || 0)}% in test`,
      }))
    );

  const flaggedWeakChapters = syllabi.flatMap((s) =>
    s.units.flatMap((u) =>
      u.chapters
        .filter((c) => progressMap[c.id]?.isWeak || (progressMap[c.id]?.understandingScore ?? 100) < 60)
        .map((c) => ({ subject: s.subject, chapter: c.title, reason: 'Needs clarity boost' }))
    )
  );

  const weakMap = new Map<string, { subject: string; chapter: string; reason: string }>();
  for (const item of [...flaggedWeakChapters, ...lowScoreExamChapters]) {
    const key = `${item.subject}::${item.chapter}`;
    if (!weakMap.has(key)) weakMap.set(key, item);
  }
  const weakChapters = Array.from(weakMap.values()).slice(0, 5);

  const repeatedMistakes = exams
    .flatMap((e) =>
      (e.evaluation?.questionResults || [])
        .filter((q) => q.conceptualMistake)
        .map((q) => ({ subject: e.subject, mistake: q.conceptualMistake! }))
    )
    .slice(0, 5);

  const fallbackConcepts = syllabi
    .flatMap((s) =>
      s.units.flatMap((u) =>
        u.chapters.slice(0, 2).map((c) => ({
          subject: s.subject,
          mistake: c.topics[0]?.concepts[0] || c.title,
        }))
      )
    )
    .slice(0, 4);

  const untestedChapters = syllabi
    .flatMap((s) =>
      s.units.flatMap((u) =>
        u.chapters
          .filter((c) => !exams.some((e) => e.chapters.includes(c.title)))
          .map((c) => ({ subject: s.subject, chapter: c.title }))
      )
    )
    .slice(0, 5);

  const runConceptAction = async (
    mode: 'explore' | 'teach_back' | 'cheat_sheet',
    overrideSubject?: string,
    overrideTopic?: string
  ) => {
    const activeSub = overrideSubject || selectedSubject;
    const activeTopic = (overrideTopic ?? topicInput).trim() || currentSubjectChapters[0] || activeSub;
    if (overrideSubject) setSelectedSubject(overrideSubject);
    if (overrideTopic !== undefined) setTopicInput(activeTopic);

    setLastActionMode(mode);
    setLoadingMode(mode);
    setErrorMsg(null);
    setShowHint(false);
    try {
      if (mode === 'cheat_sheet') {
        const sheet = await postAiJson<QuickCheatSheet>('/api/ai/quick-summary', {
          subject: activeSub,
          topic: activeTopic,
          classLevel: profile.classLevel,
          board: profile.board,
          language: profile.preferredLanguage,
        });
        setCheatSheet(sheet);
        return;
      }

      const data = await postAiJson<ConceptGuide | TeachBackEval>('/api/ai/understand-concept', {
        mode,
        subject: activeSub,
        chapter: activeTopic,
        classLevel: profile.classLevel,
        board: profile.board,
        language: profile.preferredLanguage,
        studentExplanation: teachBackText,
      });
      if (mode === 'explore') {
        setGuide(data as ConceptGuide);
      } else {
        setTeachBackEval(data as TeachBackEval);
        if ((data as TeachBackEval).masteryScore >= 65) {
          try {
            await onClaimRevisionXp(`teachback_${activeTopic.slice(0, 30)}_${new Date().toISOString().slice(0, 10)}`);
          } catch {
            // Keep evaluation visible even if cloud XP sync is temporarily unavailable
          }
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error contacting concept coach.');
    } finally {
      setLoadingMode(null);
    }
  };

  const handleReviseNow = (sub: string, ch: string) => {
    setScheduledNotice(null);
    labRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    void runConceptAction('explore', sub, ch);
  };

  const handleScheduleOnly = async (sub: string, ch: string) => {
    const key = `${sub}::${ch}`;
    setErrorMsg(null);
    setSchedulingKey(key);
    try {
      await onScheduleRevision(sub, ch);
      setScheduledNotice(`1. Scheduled "${ch}" (${sub}) in your Study Planner · 2. Tap "Revise Now" anytime to review its key points.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not schedule revision.');
    } finally {
      setSchedulingKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {t.sections.revisionTitle}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t.sections.revisionDesc}
        </p>
      </div>

      {/* Weakness Detector & Actionable 3-Column Revision Board */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Column 1 */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3">
          <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            1. Weak &amp; Priority Chapters
          </div>
          {weakChapters.length === 0 ? (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No chapters flagged weak yet. Start revising a key chapter right away:
              </p>
              {untestedChapters.slice(0, 3).map((uc) => (
                <div key={`p-${uc.subject}-${uc.chapter}`} className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-700 dark:text-slate-300 truncate">
                    <strong>{uc.subject}:</strong> {uc.chapter}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleReviseNow(uc.subject, uc.chapter)}
                    className="px-2.5 py-1 rounded-md bg-indigo-600 text-white text-[11px] font-semibold hover:bg-indigo-500 shrink-0 cursor-pointer"
                  >
                    Revise Now
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2.5">
              {weakChapters.map((wc) => {
                const key = `${wc.subject}::${wc.chapter}`;
                const planned = isScheduledForRevision(wc.subject, wc.chapter);
                return (
                  <div key={key} className="rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-slate-800 dark:text-slate-200 font-medium">
                        <strong>{wc.subject}:</strong> {wc.chapter}
                      </span>
                      <span className="text-[10px] text-amber-600 dark:text-amber-400 shrink-0">{wc.reason}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleReviseNow(wc.subject, wc.chapter)}
                        className="px-2.5 py-1 rounded-md bg-indigo-600 text-white text-[11px] font-semibold hover:bg-indigo-500 cursor-pointer"
                      >
                        Revise Now
                      </button>
                      <button
                        type="button"
                        disabled={planned || schedulingKey === key}
                        onClick={() => void handleScheduleOnly(wc.subject, wc.chapter)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 cursor-pointer disabled:opacity-60"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                        {planned ? '✓ Planned' : schedulingKey === key ? 'Adding...' : 'Schedule'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Column 2 */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3">
          <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4 text-indigo-500" />
            2. Concepts to Strengthen
          </div>
          {repeatedMistakes.length === 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Quick concept checks from your active syllabus (click any to revise):
              </p>
              {fallbackConcepts.map((fc, i) => (
                <div key={i} className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-700 dark:text-slate-300 truncate">
                    <strong>{fc.subject}:</strong> {fc.mistake}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleReviseNow(fc.subject, fc.mistake)}
                    className="text-indigo-600 dark:text-indigo-400 font-semibold shrink-0 cursor-pointer hover:underline"
                  >
                    Revise →
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              {repeatedMistakes.map((m, i) => (
                <li key={i} className="flex items-center justify-between gap-2">
                  <span className="truncate">
                    <strong>{m.subject}:</strong> {m.mistake}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleReviseNow(m.subject, m.mistake)}
                    className="text-indigo-600 dark:text-indigo-400 font-semibold shrink-0 cursor-pointer hover:underline"
                  >
                    Fix Now →
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Column 3 */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3">
          <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
            <RotateCcw className="w-4 h-4 text-emerald-500" />
            3. Chapters Due for Revision
          </div>
          {untestedChapters.length === 0 ? (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">
              Great work! You have tested all listed chapters. Use the Concept Lab below to deepen mastery.
            </p>
          ) : (
            <div className="space-y-2">
              {untestedChapters.map((uc) => {
                const key = `${uc.subject}::${uc.chapter}`;
                const planned = isScheduledForRevision(uc.subject, uc.chapter);
                return (
                  <div key={key} className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-700 dark:text-slate-300 truncate">
                      <strong>{uc.subject}:</strong> {uc.chapter}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleReviseNow(uc.subject, uc.chapter)}
                        className="px-2 py-1 rounded-md bg-indigo-600 text-white text-[11px] font-semibold hover:bg-indigo-500 cursor-pointer"
                      >
                        Revise
                      </button>
                      <button
                        type="button"
                        disabled={planned || schedulingKey === key}
                        onClick={() => void handleScheduleOnly(uc.subject, uc.chapter)}
                        className="text-indigo-600 dark:text-indigo-400 font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {planned ? '✓ Planned' : '+ Plan'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {scheduledNotice && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
          {scheduledNotice}
        </div>
      )}

      {/* UNDERSTAND, DON'T MEMORISE System */}
      <section
        ref={labRef}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-indigo-500" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Understand, Don’t Memorise — Point-Wise Revision &amp; Teach-Back Lab
            </h2>
          </div>
          <AiEngineSelector compact />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <select
            aria-label="Select subject to revise"
            value={selectedSubject}
            onChange={(e) => {
              const nextSub = e.target.value;
              setSelectedSubject(nextSub);
              const nextCh = syllabi.find((s) => s.subject === nextSub)?.units?.[0]?.chapters?.[0]?.title;
              if (nextCh) setTopicInput(nextCh);
            }}
            className="sm:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            {profile.subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {currentSubjectChapters.length > 0 && (
            <select
              aria-label="Choose syllabus chapter"
              value={currentSubjectChapters.includes(topicInput) ? topicInput : ''}
              onChange={(e) => {
                if (e.target.value) setTopicInput(e.target.value);
              }}
              className="sm:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="">Pick a chapter...</option>
              {currentSubjectChapters.map((chTitle) => (
                <option key={chTitle} value={chTitle}>{chTitle}</option>
              ))}
            </select>
          )}

          <input
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            placeholder="Or type any concept or law..."
            className={`${currentSubjectChapters.length > 0 ? 'sm:col-span-3' : 'sm:col-span-6'} rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm`}
          />
          <div className="sm:col-span-3 flex gap-2">
            <button
              type="button"
              onClick={() => void runConceptAction('explore')}
              disabled={loadingMode !== null}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {loadingMode === 'explore' ? 'Revising...' : 'Revise'}
            </button>
            <button
              type="button"
              onClick={() => void runConceptAction('cheat_sheet')}
              disabled={loadingMode !== null}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {loadingMode === 'cheat_sheet' ? 'Building...' : 'Cheat Sheet'}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-300 flex items-center justify-between gap-3">
            <span>{errorMsg}</span>
            <button
              type="button"
              disabled={loadingMode !== null}
              onClick={() => void runConceptAction(lastActionMode)}
              className="inline-flex items-center gap-1 font-semibold underline cursor-pointer shrink-0 disabled:opacity-50"
            >
              <RefreshCw className="w-3 h-3" /> Retry
            </button>
          </div>
        )}

        {cheatSheet && (
          <div className="rounded-2xl border border-sky-500/35 bg-sky-500/5 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-300">
                  1-Tap Exam Cheat Sheet · {cheatSheet.subject}
                </div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {cheatSheet.topic}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadCheatSheetPdf(cheatSheet, profile)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-white/80 dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/10 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Cheat Sheet PDF
                </button>
                {onSaveToNotes && (
                  <button
                    type="button"
                    onClick={async () => {
                      await onSaveToNotes({
                        id: `note_sheet_${Date.now()}`,
                        uid: profile.uid,
                        title: `Cheat Sheet: ${cheatSheet.topic}`,
                        subject: cheatSheet.subject,
                        chapter: cheatSheet.topic,
                        type: 'summary',
                        content: `TL;DR: ${cheatSheet.tldr}\n\nKey Formulas & Rules:\n${cheatSheet.keyFormulasOrRules
                          .map((r, i) => `${i + 1}. ${r}`)
                          .join('\n')}\n\nAvoid Common Mistakes:\n${cheatSheet.commonMistakes
                          .map((m) => `- ${m}`)
                          .join('\n')}\n\nExam Tip: ${cheatSheet.examTip}`,
                      });
                      setScheduledNotice(`Saved "${cheatSheet.topic}" Cheat Sheet to My Notes.`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-white/80 dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/10 cursor-pointer"
                  >
                    <BookMarked className="w-3.5 h-3.5" />
                    Save Cheat Sheet
                  </button>
                )}
              </div>
            </div>

            <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
              <FormattedStudyText content={cheatSheet.tldr} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 p-3.5 space-y-1.5">
                <div className="font-semibold text-indigo-600 dark:text-indigo-300">30-Second Recap</div>
                <ol className="list-decimal list-inside space-y-1 text-slate-700 dark:text-slate-200">
                  {cheatSheet.threeBulletRecap.map((b, i) => (
                    <li key={i}><FormattedStudyText inline content={b} /></li>
                  ))}
                </ol>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 p-3.5 space-y-1.5">
                <div className="font-semibold text-emerald-600 dark:text-emerald-300">Must-Know Formulas &amp; Rules</div>
                <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-200">
                  {cheatSheet.keyFormulasOrRules.map((f, i) => (
                    <li key={i}><FormattedStudyText inline content={f} /></li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 p-3.5 space-y-1.5">
                <div className="font-semibold text-amber-600 dark:text-amber-300">Common Exam Mistakes</div>
                <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-200">
                  {cheatSheet.commonMistakes.map((m, i) => (
                    <li key={i}><FormattedStudyText inline content={m} /></li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="text-xs text-slate-700 dark:text-slate-200">
              <strong>Top-Scorer Tip:</strong> <FormattedStudyText inline content={cheatSheet.examTip} />
            </div>
          </div>
        )}

        {guide && (
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-3 text-sm">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
                  <div className="text-xs font-semibold text-indigo-500 mb-2">Point-Wise Clear Explanation</div>
                  <ol className="space-y-1.5 text-slate-700 dark:text-slate-200 text-xs sm:text-sm leading-relaxed list-decimal list-inside">
                    {splitToPointWise(guide.intuitiveExplanation).map((pt, idx) => (
                      <li key={idx}>
                        <FormattedStudyText inline content={pt} />
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 text-xs sm:text-sm">
                  <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Real-Life Example</div>
                  <div className="text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
                    <FormattedStudyText content={guide.realLifeExample} />
                  </div>
                </div>
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 text-xs sm:text-sm space-y-1.5">
                  <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">Application Practice</div>
                  <div className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    <FormattedStudyText content={guide.applicationProblem} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="text-xs font-semibold text-amber-600 dark:text-amber-300 underline cursor-pointer"
                  >
                    {showHint ? 'Hide Hint' : 'Show Solution Hint'}
                  </button>
                  {showHint && (
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      <FormattedStudyText inline content={guide.applicationHint} />
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">Point-Wise Concept Flow</div>
                <div className="space-y-2">
                  {guide.conceptMap.map((edge, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs flex flex-wrap items-center gap-2"
                    >
                      <span className="font-bold text-indigo-500">{i + 1}.</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{edge.node}</span>
                      <span className="text-indigo-500">→ {edge.relationship} →</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{edge.connectsTo}</span>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-white">Why It Matters</div>
                  <p className="text-slate-600 dark:text-slate-300">
                    <FormattedStudyText inline content={guide.whyItMatters} />
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs">
                  <strong>Critical Thinking “What if?”:</strong>{' '}
                  <FormattedStudyText inline content={guide.criticalThinkingQuestion} />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              {onSaveToNotes && (
                <button
                  type="button"
                  onClick={async () => {
                    await onSaveToNotes({
                      id: `note_rev_${Date.now()}`,
                      uid: profile.uid,
                      title: `Revision: ${topicInput}`,
                      subject: selectedSubject,
                      chapter: topicInput,
                      type: 'summary',
                      content: `${splitToPointWise(guide.intuitiveExplanation)
                        .map((pt, i) => `${i + 1}. ${pt}`)
                        .join('\n')}\n\nReal-Life Example: ${guide.realLifeExample}`,
                    });
                    setScheduledNotice(`Saved "${topicInput}" revision points to My Notes.`);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <BookMarked className="w-3.5 h-3.5 text-indigo-500" />
                  Save Points to My Notes
                </button>
              )}
              {onStartQuickQuiz && (
                <button
                  type="button"
                  onClick={() => onStartQuickQuiz(selectedSubject, [topicInput])}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Practice 20-Question Quiz on This Topic
                </button>
              )}
            </div>
          </div>
        )}

        {/* Teach-Back Evaluator */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Teach-Back Activity: Explain “{topicInput}” in your own everyday words (AI checks true understanding vs rote memorisation)
          </label>
          <textarea
            rows={3}
            value={teachBackText}
            onChange={(e) => setTeachBackText(e.target.value)}
            placeholder="Imagine explaining this to a younger friend without textbook jargon..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm"
          />
          <button
            type="button"
            onClick={() => void runConceptAction('teach_back')}
            disabled={loadingMode !== null || !teachBackText.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {loadingMode === 'teach_back' ? 'Analysing Understanding...' : 'Check My Understanding (+10 XP)'}
          </button>

          {teachBackEval && (
            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between font-semibold">
                <span className="text-indigo-600 dark:text-indigo-300">
                  Verdict: {teachBackEval.understandingLevel}
                </span>
                <span className="tabular-nums">Mastery Score: {teachBackEval.masteryScore}%</span>
              </div>
              <FormattedStudyText content={teachBackEval.mentorTip} className="text-xs text-slate-700 dark:text-slate-200" />
              {teachBackEval.strengths?.length > 0 && (
                <div>
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400">What You Explained Well:</div>
                  <ol className="list-decimal list-inside space-y-0.5 text-slate-700 dark:text-slate-300 mt-1">
                    {teachBackEval.strengths.map((s, idx) => (
                      <li key={idx}>
                        <FormattedStudyText inline content={s} />
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {teachBackEval.missingLinks?.length > 0 && (
                <div>
                  <div className="font-semibold text-amber-600 dark:text-amber-400">Points to Strengthen:</div>
                  <ol className="list-decimal list-inside space-y-0.5 text-slate-700 dark:text-slate-300 mt-1">
                    {teachBackEval.missingLinks.map((m, idx) => (
                      <li key={idx}>
                        <FormattedStudyText inline content={m} />
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              <p className="text-slate-600 dark:text-slate-300">
                <strong>Deepening Question:</strong> <FormattedStudyText inline content={teachBackEval.followUpWhyQuestion} />
              </p>
            </div>
          )}
        </div>
      </section>

      <SpacedFlashcardDeck
        profile={profile}
        syllabi={syllabi}
        onSaveToNotes={onSaveToNotes}
        onClaimDeckXp={onClaimRevisionXp}
      />

      {onSaveMistake && onDeleteMistake && (
        <MistakeVaultPanel
          profile={profile}
          mistakes={mistakes}
          onSaveMistake={onSaveMistake}
          onDeleteMistake={onDeleteMistake}
          onAwardRetestXp={onAwardRetestXp}
        />
      )}

      <InteractiveStemSimulators />
    </div>
  );
};

interface NotesViewProps {
  profile: UserProfile;
  notes: StudyNote[];
  syllabi?: SubjectSyllabus[];
  exams?: ExamRecord[];
  progressMap?: Record<string, ChapterProgress>;
  mistakes?: MistakeVaultItem[];
  tutorSessions?: TutorSession[];
  onSaveNote: (note: StudyNote, isNew: boolean) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  onOpenSection?: (section: 'exams' | 'tutor' | 'videos' | 'results') => void;
  onStartTopicTutor?: (subject: string, prompt: string) => void;
  onOpenExamCentre?: (subject: string, chapters: string[]) => void;
}

export const NotesView: React.FC<NotesViewProps> = ({
  profile,
  notes,
  syllabi = [],
  exams = [],
  progressMap = {},
  mistakes = [],
  tutorSessions = [],
  onSaveNote,
  onDeleteNote,
  onOpenSection,
  onStartTopicTutor,
  onOpenExamCentre,
}) => {
  const [tab, setTab] = useState<'library' | 'content_centre' | 'personal_learning' | 'notes' | 'formulas' | 'flashcards'>('library');
  const [defaultSimpleEnglish] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ss_simple_english') === 'true';
    } catch {
      return false;
    }
  });
  const [search, setSearch] = useState('');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(profile.subjects[0] || 'Mathematics');
  const [type, setType] = useState<StudyNote['type']>('note');
  const [content, setContent] = useState('');
  const [flippedCard, setFlippedCard] = useState<Record<string, boolean>>({});
  const [noteError, setNoteError] = useState<string | null>(null);
  const t = getTranslations(profile.preferredLanguage);

  useEffect(() => {
    if (profile.subjects.length > 0 && !profile.subjects.includes(subject)) {
      setSubject(profile.subjects[0]);
    }
  }, [profile.subjects, subject]);

  const filteredNotes = notes.filter((n) =>
    `${n.title} ${n.subject} ${n.content}`.toLowerCase().includes(search.toLowerCase())
  );

  const filteredFormulas = FORMULA_LIBRARY.filter((f) =>
    `${f.subject} ${f.topic} ${f.formula} ${f.meaning}`.toLowerCase().includes(search.toLowerCase())
  );

  const flashcardDecks = notes.filter((n) => n.flashcards && n.flashcards.length > 0);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setNoteError(null);
    try {
      await onSaveNote(
        {
          id: `note_${Date.now()}`,
          uid: profile.uid,
          title: title.trim(),
          subject,
          type,
          content: content.trim(),
        },
        true
      );
      setTitle('');
      setContent('');
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Unable to save note.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.sections.notesTitle}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.sections.notesDesc}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(
            [
              ['library', 'Personal Library'],
              ['content_centre', 'AI Content Centre'],
              ['personal_learning', 'Personal Learning'],
              ['notes', 'Quick Notes'],
              ['formulas', 'Formulas'],
              ['flashcards', 'Flashcards'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                tab === id ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {noteError && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-600 dark:text-rose-300">
          {noteError}
        </div>
      )}

      {tab === 'library' && (
        <PersonalLibraryPanel
          profile={profile}
          notes={notes}
          exams={exams}
          tutorSessions={tutorSessions}
          onSaveNote={onSaveNote}
          onDeleteNote={onDeleteNote}
          onOpenSection={onOpenSection}
        />
      )}

      {tab === 'content_centre' && (
        <ContentGenerationCentrePanel
          profile={profile}
          syllabi={syllabi}
          onSaveNote={onSaveNote}
          onOpenExamCentre={onOpenExamCentre}
          defaultSimpleEnglish={defaultSimpleEnglish}
        />
      )}

      {tab === 'personal_learning' && (
        <PersonalLearningPanel
          profile={profile}
          syllabi={syllabi}
          exams={exams}
          progressMap={progressMap}
          mistakes={mistakes}
          onStartTopicTutor={onStartTopicTutor}
        />
      )}

      {(tab === 'notes' || tab === 'formulas' || tab === 'flashcards') && (
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search notes, formulas, or subjects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm"
          />
        </div>
      )}

      {tab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 ss-surface-notebook p-3 sm:p-4">
          <form
            onSubmit={handleAddNote}
            className="lg:col-span-4 rounded-2xl border border-indigo-200/70 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 space-y-3 h-fit"
          >
            <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-indigo-500" />
              Create Study Resource
            </div>
            <input
              type="text"
              required
              placeholder="Note title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs"
              >
                {profile.subjects.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as StudyNote['type'])}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs"
              >
                <option value="note">Personal Note</option>
                <option value="summary">Chapter Summary</option>
                <option value="formula">Formula Sheet</option>
                <option value="paper">Important Questions</option>
              </select>
            </div>
            <textarea
              rows={5}
              required
              placeholder="Write key concepts, derivations, or important questions..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
            >
              Save Resource
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {filteredNotes.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-8 text-center text-sm text-slate-500">
                No notes match your search yet. Create your first note or save an explanation from My AI Study Companion.
              </div>
            ) : (
              filteredNotes.map((n) => (
                <div
                  key={n.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500">
                        {n.subject} · {n.type}
                        {n.chapter ? ` · ${n.chapter}` : ''}
                      </div>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">{n.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        setNoteError(null);
                        try {
                          await onDeleteNote(n.id);
                        } catch (err) {
                          setNoteError(err instanceof Error ? err.message : 'Unable to delete note.');
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer"
                      aria-label="Delete note"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <FormattedStudyText
                    content={n.content}
                    className="text-slate-600 dark:text-slate-300"
                  />
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'formulas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredFormulas.map((f, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-2">
              <div className="text-xs text-slate-500">{f.subject} · {f.topic}</div>
              <div className="font-mono text-base font-semibold text-indigo-600 dark:text-indigo-300">{f.formula}</div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{f.meaning}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'flashcards' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 ss-surface-flashcards p-3 sm:p-4">
          {flashcardDecks.length === 0 ? (
            <p className="text-sm text-slate-500 col-span-3">
              Generate flashcards in My AI Study Companion or create a note with flashcards.
            </p>
          ) : (
            flashcardDecks.flatMap((deck) =>
              (deck.flashcards || []).map((card, i) => {
                const key = `${deck.id}_${i}`;
                const isFlipped = Boolean(flippedCard[key]);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFlippedCard((p) => ({ ...p, [key]: !isFlipped }))}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-5 text-left min-h-[140px] flex flex-col justify-between cursor-pointer hover:border-indigo-500 transition-colors"
                  >
                    <div className="text-xs text-indigo-500 font-medium">
                      {deck.subject} · {isFlipped ? 'Answer' : 'Prompt (Click to flip)'}
                    </div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white mt-2">
                      {isFlipped ? card.back : card.front}
                    </div>
                  </button>
                );
              })
            )
          )}
        </div>
      )}
    </div>
  );
};

interface AchievementsViewProps {
  profile: UserProfile;
  claims: AchievementClaim[];
  exams: ExamRecord[];
  studyPlans: StudyPlanItem[];
  subjectXp?: Record<string, number>;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  profile,
  claims,
  exams,
  studyPlans,
  subjectXp,
}) => {
  const t = getTranslations(profile.preferredLanguage);
  const unlockedIds = new Set(claims.map((c) => c.badgeId).filter(Boolean));
  const gardenStage =
    profile.xp >= 500
      ? 'Luminous Conservatory (Stage 4)'
      : profile.xp >= 250
      ? 'Blooming Knowledge Terrace (Stage 3)'
      : profile.xp >= 100
      ? 'Growing Sapling Pavilion (Stage 2)'
      : 'First Seedlings (Stage 1)';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {t.sections.achievementsTitle}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t.sections.achievementsDesc}
        </p>
      </div>

      {/* Virtual Study Garden */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 min-h-[220px] bg-slate-950">
          <img
            src="/src/assets/images/study_garden_sanctuary_1796216513533.jpg"
            alt="Study Sphere virtual study garden conservatory"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Flower2 className="w-4 h-4" />
                Virtual Study Garden · {gardenStage}
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1">
                Level {profile.level} · {profile.xp} Lifetime XP · {profile.sphereCoins ?? 0} Sphere Coins
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Every completed chapter, revision session, and genuine score improvement nurtures your conservatory without penalising rest days.
              </p>
            </div>
            <UserAvatar
              name={profile.nickname || profile.displayName}
              avatarDataUrl={profile.avatarDataUrl}
              avatarConfig={profile.avatarConfig}
              hue={profile.themePreferences?.accent}
              size="md"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs tabular-nums text-slate-500">
              <span>Progress to Level {profile.level + 1}</span>
              <span>{profile.xp % 100} / 100 XP</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full"
                style={{ width: `${profile.xp % 100}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <StreakHeatmapCard
        streakDays={profile.streakDays}
        lastStudyDate={profile.lastStudyDate}
        studyPlans={studyPlans}
        exams={exams}
        claims={claims}
      />

      <XpBreakdownBarChart claims={claims} subjectXp={subjectXp} totalXp={profile.xp} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Achievement Badges
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BADGE_CATALOG.map((b) => {
              const earned = unlockedIds.has(b.id) || (profile.xp >= 250 && b.id === 'first_exam');
              return (
                <div
                  key={b.id}
                  className={`rounded-xl border p-4 space-y-1 ${
                    earned
                      ? 'border-emerald-500/40 bg-emerald-500/5'
                      : 'border-slate-200 dark:border-slate-800 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-900 dark:text-white">{b.title}</span>
                    <span className={earned ? 'text-emerald-500' : 'text-slate-400'}>
                      {earned ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{b.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Transparent XP Scoring System
          </h3>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
            {XP_REWARD_TABLE.map((row) => (
              <div key={row.key} className="py-2.5 flex items-center justify-between">
                <span className="text-slate-700 dark:text-slate-300">{row.activity}</span>
                <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  +{row.xp} XP
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface SettingsViewProps {
  profile: UserProfile;
  isDemoMode: boolean;
  onUpdateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  onOpenAvatarStudio?: () => void;
  onExportBackup: () => void;
  onDeleteAccount: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  isDemoMode,
  onUpdateProfile,
  onOpenAvatarStudio,
  onExportBackup,
  onDeleteAccount,
  onSignOut,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'profile' | 'appearance' | 'alerts' | 'security'>('profile');
  const [savedToast, setSavedToast] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [sectionDraft, setSectionDraft] = useState(profile.section || 'A');
  const [nicknameDraft, setNicknameDraft] = useState(profile.nickname || profile.displayName);
  const [examNameDraft, setExamNameDraft] = useState(profile.targetExamName || '');
  const [examDateDraft, setExamDateDraft] = useState(profile.targetExamDate || '');
  const [targetPctDraft, setTargetPctDraft] = useState(profile.targetPercentage || 95);
  const [syllabusNoteDraft, setSyllabusNoteDraft] = useState(
    profile.customSyllabusTopicsNote || ''
  );
  const [filmIndustryDraft, setFilmIndustryDraft] = useState(profile.favoriteFilmIndustry || 'None');
  const [movieCharDraft, setMovieCharDraft] = useState(profile.favoriteMovieCharacter || '');
  const [copiedParentCode, setCopiedParentCode] = useState(false);
  const [notifMessage, setNotifMessage] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityBusy, setSecurityBusy] = useState<'verify' | 'reset' | 'password' | 'refresh' | null>(null);
  const [securityNotice, setSecurityNotice] = useState<string | null>(null);
  const [securityError, setSecurityError] = useState<string | null>(null);
  const [emailVerifiedLive, setEmailVerifiedLive] = useState<boolean>(
    () => Boolean(auth.currentUser?.emailVerified)
  );
  const [platformStatus, setPlatformStatus] = useState<{
    ok?: boolean;
    aiConfigured?: boolean;
    ttsConfigured?: boolean;
    uptimeSec?: number;
    models?: string[];
    safeguards?: string[];
  } | null>(null);
  const [platformStatusLoading, setPlatformStatusLoading] = useState(false);

  const loadPlatformStatus = async () => {
    setPlatformStatusLoading(true);
    try {
      const res = await fetch('/api/ecosystem/platform-status');
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean;
          aiConfigured?: boolean;
          ttsConfigured?: boolean;
          uptimeSec?: number;
          models?: string[];
          safeguards?: string[];
        };
        setPlatformStatus(data);
      }
    } catch {
      setPlatformStatus(null);
    } finally {
      setPlatformStatusLoading(false);
    }
  };

  useEffect(() => {
    void loadPlatformStatus();
  }, []);

  useEffect(() => {
    setEmailVerifiedLive(Boolean(!isDemoMode && auth.currentUser?.emailVerified));
  }, [profile.uid, isDemoMode]);

  const {
    reminders,
    settings: notifSettings,
    updateSettings: updateNotifSettings,
    enableNotifications,
    sendTestNotification,
  } = useStudyReminders(profile.uid);
  const t = getTranslations(profile.preferredLanguage);
  const availableSubjects = Array.from(
    new Set([...getSubjectsForBoardAndClass(profile.board, profile.classLevel), ...profile.subjects])
  );

  useEffect(() => {
    setSectionDraft(profile.section || 'A');
    setNicknameDraft(profile.nickname || profile.displayName);
    setExamNameDraft(profile.targetExamName || '');
    setExamDateDraft(profile.targetExamDate || '');
    setTargetPctDraft(profile.targetPercentage || 95);
    setSyllabusNoteDraft(profile.customSyllabusTopicsNote || '');
    setFilmIndustryDraft(profile.favoriteFilmIndustry || 'None');
    setMovieCharDraft(profile.favoriteMovieCharacter || '');
  }, [
    profile.section,
    profile.nickname,
    profile.displayName,
    profile.targetExamName,
    profile.targetExamDate,
    profile.targetPercentage,
    profile.customSyllabusTopicsNote,
    profile.favoriteFilmIndustry,
    profile.favoriteMovieCharacter,
  ]);

  const flashSaved = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const safeUpdate = async (patch: Partial<UserProfile>) => {
    setSaveError(null);
    try {
      await onUpdateProfile(patch);
      flashSaved();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save preferences.');
    }
  };

  const updateTheme = async (patch: Partial<UserProfile['themePreferences']>) => {
    await safeUpdate({
      themePreferences: { ...profile.themePreferences, ...patch },
    });
  };

  const handleToggleSubject = async (sub: string) => {
    const next = profile.subjects.includes(sub)
      ? profile.subjects.length > 1
        ? profile.subjects.filter((s) => s !== sub)
        : profile.subjects
      : [...profile.subjects, sub].slice(0, 10);
    await safeUpdate({ subjects: next });
  };

  const activeAuthUser = !isDemoMode ? auth.currentUser : null;
  const authProviders = activeAuthUser?.providerData?.map((p) => p.providerId) || [];
  const hasPasswordProvider = authProviders.includes('password');
  const hasGoogleProvider = authProviders.includes('google.com');

  const handleRefreshVerification = async () => {
    const user = auth.currentUser;
    if (!user) return;
    setSecurityBusy('refresh');
    setSecurityError(null);
    setSecurityNotice(null);
    try {
      await user.reload();
      await user.getIdToken(true);
      const verified = Boolean(auth.currentUser?.emailVerified);
      setEmailVerifiedLive(verified);
      setSecurityNotice(
        verified
          ? 'Email verified! Your profile sync and full account permissions are now active.'
          : 'Still awaiting email verification. Check your inbox (and spam folder) and click the link.'
      );
    } catch (err) {
      setSecurityError(err instanceof Error ? err.message : 'Unable to refresh verification status.');
    } finally {
      setSecurityBusy(null);
    }
  };

  const handleResendVerification = async () => {
    const user = auth.currentUser;
    if (!user || !user.email) return;
    setSecurityBusy('verify');
    setSecurityError(null);
    setSecurityNotice(null);
    try {
      await sendEmailVerification(user);
      setSecurityNotice(`Verification email sent to ${user.email}. Click the link, then tap "Refresh Status".`);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/too-many-requests') {
        setSecurityError('Too many verification requests. Please wait a few minutes and try again.');
      } else {
        setSecurityError(err instanceof Error ? err.message : 'Unable to send verification email.');
      }
    } finally {
      setSecurityBusy(null);
    }
  };

  const handleSendResetEmail = async () => {
    const user = auth.currentUser;
    const email = user?.email || profile.email;
    if (!email) return;
    setSecurityBusy('reset');
    setSecurityError(null);
    setSecurityNotice(null);
    try {
      await sendPasswordResetEmail(auth, email);
      setSecurityNotice(`Password reset link sent to ${email}. Check your inbox and spam folder.`);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/too-many-requests') {
        setSecurityError('Too many reset requests. Please wait a few minutes before retrying.');
      } else {
        setSecurityError(err instanceof Error ? err.message : 'Unable to send password reset email.');
      }
    } finally {
      setSecurityBusy(null);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return;
    setSecurityError(null);
    setSecurityNotice(null);
    if (newPassword.length < 6) {
      setSecurityError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setSecurityError('Passwords do not match.');
      return;
    }
    setSecurityBusy('password');
    try {
      await updatePassword(user, newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setSecurityNotice('Password updated successfully.');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/requires-recent-login') {
        setSecurityError(
          'For your security, please sign out and sign back in first, then change your password (or use "Send Password Reset Email").'
        );
      } else if (code === 'auth/weak-password') {
        setSecurityError('Choose a stronger password with at least 6 characters.');
      } else {
        setSecurityError(err instanceof Error ? err.message : 'Unable to update password.');
      }
    } finally {
      setSecurityBusy(null);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title={t.sections.settingsTitle}
        description={t.sections.settingsDesc}
        actions={<PWAInstallButton />}
      />

      <WorkspaceTabs
        variant="segmented"
        ariaLabel="Settings categories"
        activeId={settingsTab}
        onChange={setSettingsTab}
        tabs={[
          { id: 'profile', label: 'Profile & Academics', icon: User },
          { id: 'appearance', label: 'Appearance & Language', icon: Palette },
          { id: 'alerts', label: 'Reminders & Alerts', icon: BellRing },
          { id: 'security', label: 'Account & Security', icon: Shield },
        ]}
      />

      {savedToast && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-700 dark:text-emerald-300">
          {t.common.preferencesSaved}
        </div>
      )}

      {saveError && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-600 dark:text-rose-300">
          {saveError}
        </div>
      )}

      {settingsTab === 'profile' && (
        <div className="space-y-6">
      {/* Optional Profile Picture */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <UserAvatar
            name={profile.nickname || profile.displayName}
            avatarDataUrl={profile.avatarDataUrl}
            avatarConfig={profile.avatarConfig}
            hue={profile.themePreferences?.accent}
            size="lg"
          />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Digital Avatar &amp; Profile Photo
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Customize your Study Sphere digital scholar avatar in Avatar Studio or upload an optional photo for Class {profile.classLevel} · Section {profile.section || 'A'}.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenAvatarStudio && (
            <button
              type="button"
              onClick={onOpenAvatarStudio}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
            >
              Customize Digital Avatar
            </button>
          )}
          <label className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer whitespace-nowrap">
            {profile.avatarDataUrl ? 'Change Photo' : 'Upload Photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                try {
                  const dataUrl = await compressProfileAvatarFile(file);
                  await safeUpdate({ avatarDataUrl: dataUrl });
                } catch (err) {
                  setSaveError(err instanceof Error ? err.message : 'Unable to upload profile picture.');
                }
              }}
              className="hidden"
            />
          </label>
          {profile.avatarDataUrl && (
            <button
              type="button"
              onClick={() => void safeUpdate({ avatarDataUrl: '' })}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-500 cursor-pointer"
            >
              Remove
            </button>
          )}
        </div>
      </section>

      {/* Academic Board, Class & Subjects */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <BookMarked className="w-4 h-4 text-indigo-500" />
          {t.sections.academicProfileTitle}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs text-slate-500 mb-1">{t.boardLabel}</label>
            <BoardSelect
              value={profile.board}
              onChange={(nextBoard: EducationBoard) => {
                const nextSubjects = getSubjectsForBoardAndClass(nextBoard, profile.classLevel);
                const limit = profile.classLevel === '11' || profile.classLevel === '12' ? 6 : 10;
                void safeUpdate({
                  board: nextBoard,
                  subjects: nextSubjects.slice(0, Math.min(limit, nextSubjects.length)),
                  syllabusConfirmed: false,
                });
              }}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">{t.classLabel}</label>
            <select
              value={profile.classLevel}
              onChange={(e) => {
                const nextClass = e.target.value as ClassLevel;
                const nextSubjects = getSubjectsForBoardAndClass(profile.board, nextClass);
                const limit = nextClass === '11' || nextClass === '12' ? 6 : 10;
                void safeUpdate({
                  classLevel: nextClass,
                  subjects: nextSubjects.slice(0, Math.min(limit, nextSubjects.length)),
                  syllabusConfirmed: false,
                });
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              {(['6', '7', '8', '9', '10', '11', '12'] as ClassLevel[]).map((c) => (
                <option key={c} value={c}>{t.classLabel} {c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Academic Year</label>
            <select
              value={profile.academicYear || getCurrentAcademicYear()}
              onChange={(e) => {
                void safeUpdate({
                  academicYear: e.target.value,
                  syllabusConfirmed: false,
                });
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              {ACADEMIC_YEAR_OPTIONS.map((yr) => (
                <option key={yr} value={yr}>{yr}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Competitive Track</label>
            <select
              value={profile.competitiveMode}
              onChange={(e) => {
                void safeUpdate({ competitiveMode: e.target.value as CompetitiveMode });
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="None">Board Syllabus Focus</option>
              <option value="Foundation">Foundation</option>
              <option value="JEE">JEE (Engineering)</option>
              <option value="NEET">NEET (Medical)</option>
              <option value="Olympiad">Olympiads</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">{t.sectionLabel}</label>
            {isSriGowthamiClass10(profile.schoolId, profile.schoolName, profile.classLevel) ? (
              <select
                value={normalizeSectionForSchool(profile.section, profile.schoolId, profile.schoolName, profile.classLevel)}
                onChange={(e) => {
                  const nextSec = e.target.value;
                  setSectionDraft(nextSec);
                  void safeUpdate({ section: nextSec });
                }}
                className="w-full rounded-lg border border-indigo-400/60 dark:border-indigo-500/60 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold"
              >
                {getAllowedSectionsForSchool(profile.schoolId, profile.schoolName, profile.classLevel).map((sec) => (
                  <option key={sec} value={sec}>
                    Section {sec}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={sectionDraft}
                onChange={(e) => setSectionDraft(e.target.value.toUpperCase())}
                onBlur={() => {
                  const cleaned = sectionDraft.trim().toUpperCase() || 'A';
                  setSectionDraft(cleaned);
                  if (cleaned !== (profile.section || 'A')) {
                    void safeUpdate({ section: cleaned });
                  }
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs text-slate-500">Active Subjects</div>
          <div className="flex flex-wrap gap-2">
            {availableSubjects.map((sub) => {
              const active = profile.subjects.includes(sub);
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => void handleToggleSubject(sub)}
                  className={`px-3 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                    active
                      ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 font-semibold'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {active ? `✓ ${sub}` : sub}
                </button>
              );
            })}
          </div>
        </div>

        {(profile.role === 'teacher' || profile.role === 'school_admin') && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              <GraduationCap className="w-4 h-4 text-indigo-500" />
              Classes &amp; Sections You Teach (Teacher Portal Scope)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['6', '7', '8', '9', '10', '11', '12'] as ClassLevel[]).map((cls) => {
                const currentClasses =
                  profile.teachingClasses && profile.teachingClasses.length > 0
                    ? profile.teachingClasses
                    : [profile.classLevel];
                const active = currentClasses.includes(cls);
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => {
                      const next = active
                        ? currentClasses.length > 1
                          ? currentClasses.filter((c) => c !== cls)
                          : currentClasses
                        : [...currentClasses, cls].sort((a, b) => Number(a) - Number(b));
                      void safeUpdate({ teachingClasses: next });
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Class {cls}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500">Sections:</span>
              {['A', 'B', 'C', 'D'].map((sec) => {
                const currentSections =
                  profile.teachingSections && profile.teachingSections.length > 0
                    ? profile.teachingSections
                    : [profile.section || 'A'];
                const active = currentSections.includes(sec);
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => {
                      const next = active
                        ? currentSections.length > 1
                          ? currentSections.filter((s) => s !== sec)
                          : currentSections
                        : [...currentSections, sec].sort();
                      void safeUpdate({ teachingSections: next });
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Sec {sec}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <CalendarPlus className="w-4 h-4 text-indigo-500" />
              Exam Countdown, 95%+ Goal &amp; Syllabus Confirmation
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Status: {profile.syllabusConfirmed ? 'Syllabus Confirmed' : 'Confirmation Pending'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Exam Name</label>
              <input
                type="text"
                maxLength={80}
                placeholder="e.g. AP SSC Final Board Exams"
                value={examNameDraft}
                onChange={(e) => setExamNameDraft(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Starting Date of Exam</label>
              <input
                type="date"
                value={examDateDraft}
                onChange={(e) => setExamDateDraft(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Target % in Every Subject</label>
              <select
                value={targetPctDraft}
                onChange={(e) => setTargetPctDraft(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                <option value={85}>85%+</option>
                <option value={90}>90%+</option>
                <option value={95}>95%+ (Recommended)</option>
                <option value={98}>98%+</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
            <input
              type="text"
              maxLength={300}
              value={syllabusNoteDraft}
              onChange={(e) => setSyllabusNoteDraft(e.target.value)}
              placeholder="Custom syllabus / chapter scope note (optional)"
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => {
                if (examDateDraft && !/^\d{4}-\d{2}-\d{2}$/.test(examDateDraft)) {
                  setSaveError('Please select a valid Exam Starting Date or leave it empty.');
                  return;
                }
                void safeUpdate({
                  targetExamName: examNameDraft.trim().slice(0, 80),
                  targetExamDate: examDateDraft,
                  targetPercentage: Math.min(100, Math.max(50, Math.round(targetPctDraft || 95))),
                  customSyllabusTopicsNote: syllabusNoteDraft.trim().slice(0, 300),
                  syllabusConfirmed: true,
                });
              }}
              className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer shrink-0"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Save Exam Date &amp; Confirm Syllabus
            </button>
          </div>
        </div>
      </section>
        </div>
      )}

      {settingsTab === 'appearance' && (
        <div className="space-y-6">
      {/* Theme & Display Customization */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <Palette className="w-4 h-4 text-indigo-500" />
          {t.sections.appearanceTitle}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Mode</label>
            <select
              value={profile.themePreferences.mode}
              onChange={(e) => void updateTheme({ mode: e.target.value as 'dark' | 'light' })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="dark">Dark Mode</option>
              <option value="light">Light Mode</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Colour Theme</label>
            <select
              value={profile.themePreferences.preset}
              onChange={(e) => void updateTheme({ preset: e.target.value as ThemePreset })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="cosmic">Cosmic Navy (Default)</option>
              <option value="aurora">Aurora Teal</option>
              <option value="nebula">Violet Nebula</option>
              <option value="stadium">Floodlit Stadium</option>
              <option value="ocean">Deep Ocean</option>
              <option value="sunset">Golden Sunset</option>
              <option value="forest">Forest Study</option>
              <option value="solar">Solar Warm</option>
              <option value="minimal">Clean Minimal</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Accent Colour</label>
            <select
              value={profile.themePreferences.accent}
              onChange={(e) => void updateTheme({ accent: e.target.value as AccentColor })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="indigo">Indigo</option>
              <option value="sky">Cerulean Sky</option>
              <option value="emerald">Emerald</option>
              <option value="violet">Royal Violet</option>
              <option value="amber">Amber Gold</option>
              <option value="rose">Rose</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Font Size</label>
            <select
              value={profile.themePreferences.fontSize}
              onChange={(e) => void updateTheme({ fontSize: e.target.value as FontSizePref })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="sm">Compact</option>
              <option value="base">Standard</option>
              <option value="lg">Large</option>
              <option value="xl">Extra Large</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <BackgroundStudioPanel
            uid={profile.uid}
            prefs={profile.themePreferences}
            onUpdateTheme={updateTheme}
          />
        </div>

        <div className="flex flex-wrap gap-6 pt-2 text-xs text-slate-700 dark:text-slate-300">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.themePreferences.showStreakWidget}
              onChange={(e) => void updateTheme({ showStreakWidget: e.target.checked })}
            />
            Show Streak Widget on Dashboard
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.themePreferences.showRankWidget}
              onChange={(e) => void updateTheme({ showRankWidget: e.target.checked })}
            />
            Show Classroom Ranks on Dashboard
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(profile.themePreferences.dyslexiaFont)}
              onChange={(e) => void updateTheme({ dyslexiaFont: e.target.checked })}
            />
            Dyslexia-Friendly Reading Spacing
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(profile.themePreferences.reducedMotion)}
              onChange={(e) => void updateTheme({ reducedMotion: e.target.checked })}
            />
            Reduce Animations &amp; Motion
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              defaultChecked={
                typeof window !== 'undefined' &&
                localStorage.getItem('ss_high_contrast') === 'true'
              }
              onChange={(e) => {
                const enabled = e.target.checked;
                try {
                  localStorage.setItem('ss_high_contrast', enabled ? 'true' : 'false');
                } catch {
                  // Ignore
                }
                if (typeof document !== 'undefined') {
                  document.documentElement.setAttribute('data-high-contrast', enabled ? 'true' : 'false');
                }
              }}
            />
            High Contrast Display Mode
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              defaultChecked={
                typeof window !== 'undefined' &&
                localStorage.getItem('ss_simple_english') === 'true'
              }
              onChange={(e) => {
                try {
                  localStorage.setItem('ss_simple_english', e.target.checked ? 'true' : 'false');
                } catch {
                  // Ignore
                }
              }}
            />
            Simple English AI Explanations (Default)
          </label>
        </div>
      </section>

      {/* Language & Privacy */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{t.sections.languagePrivacyTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Preferred Language (UI + AI Tutor + Videos)</label>
            <select
              value={profile.preferredLanguage}
              onChange={(e) => {
                const nextLang = e.target.value as SupportedLanguage;
                try {
                  localStorage.setItem('ss_preferred_lang', nextLang);
                } catch {
                  // Ignore storage errors
                }
                void safeUpdate({ preferredLanguage: nextLang });
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Leaderboard Nickname</label>
            <input
              type="text"
              value={nicknameDraft}
              onChange={(e) => setNicknameDraft(e.target.value)}
              onBlur={() => {
                const cleaned = nicknameDraft.trim() || profile.displayName;
                setNicknameDraft(cleaned);
                if (cleaned !== (profile.nickname || profile.displayName)) {
                  void safeUpdate({ nickname: cleaned });
                }
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div>
            <label className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <Film className="w-3.5 h-3.5 text-indigo-500" />
              Favourite Cinema Industry (AI &amp; Video Theme)
            </label>
            <select
              value={filmIndustryDraft}
              onChange={(e) => {
                const nextInd = e.target.value;
                setFilmIndustryDraft(nextInd);
                void safeUpdate({
                  favoriteFilmIndustry: nextInd === 'None' ? '' : nextInd,
                });
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="None">None / Pure Academic Focus</option>
              <option value="Tollywood">Tollywood (Telugu Cinema)</option>
              <option value="Bollywood">Bollywood (Hindi Cinema)</option>
              <option value="Hollywood">Hollywood (Action / Sci-Fi)</option>
              <option value="Kollywood">Kollywood (Tamil Cinema)</option>
              <option value="Mollywood">Mollywood (Malayalam Cinema)</option>
              <option value="Anime / Animation">Anime / Animation</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Favourite Movie Character / Hero (Viggi &amp; Examples)
            </label>
            <input
              type="text"
              maxLength={60}
              value={movieCharDraft}
              onChange={(e) => setMovieCharDraft(e.target.value)}
              onBlur={() => {
                const cleaned = movieCharDraft.trim().slice(0, 60);
                setMovieCharDraft(cleaned);
                if (cleaned !== (profile.favoriteMovieCharacter || '')) {
                  void safeUpdate({ favoriteMovieCharacter: cleaned });
                }
              }}
              placeholder="e.g., Spider-Man, Baahubali, RRR, Iron Man"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.parentConsent}
              onChange={(e) => void safeUpdate({ parentConsent: e.target.checked })}
            />
            Allow Parent Progress Summary (Never shares private AI Study Companion chats)
          </label>
          <div className="inline-flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            <Shield className="w-3.5 h-3.5" />
            Public Classroom &amp; School Rankings: Enabled (everyone visible to everyone)
          </div>
        </div>

        {profile.role === 'student' && (() => {
          const effectiveCode = profile.parentLinkCode || generateStudentParentCode(profile.uid);
          return (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs">
                <KeyRound className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-emerald-500" />
                    Parent Progress Connect Code
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                    Share this code with your parent/guardian so they can link your progress dashboard (private AI Tutor chats stay locked).
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <code className="px-3 py-1.5 rounded-lg bg-slate-900 text-emerald-300 font-mono text-sm font-bold tracking-wider border border-emerald-500/35">
                  {effectiveCode}
                </code>
                <button
                  type="button"
                  onClick={async () => {
                    if (!profile.parentLinkCode) {
                      await safeUpdate({ parentLinkCode: effectiveCode });
                    }
                    try {
                      await navigator.clipboard?.writeText(effectiveCode);
                    } catch {
                      // Ignore clipboard restrictions
                    }
                    setCopiedParentCode(true);
                    setTimeout(() => setCopiedParentCode(false), 2000);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedParentCode ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          );
        })()}
      </section>
        </div>
      )}

      {settingsTab === 'alerts' && (
        <div className="space-y-6">
      {/* Study Reminders & Notifications */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <BellRing className="w-4 h-4 text-indigo-500" />
            Study Reminders &amp; Notifications
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                const res = await enableNotifications();
                setNotifMessage(res.message);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                notifSettings.notificationsEnabled
                  ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                  : 'bg-indigo-600 text-white hover:bg-indigo-500'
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
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Test App Alert
            </button>
          </div>
        </div>

        {notifMessage && (
          <div className="rounded-lg border border-indigo-500/35 bg-indigo-500/10 px-3.5 py-2 text-xs text-indigo-700 dark:text-indigo-300">
            {notifMessage}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="space-y-1">
            <label className="block text-slate-500">Daily Study Check-In Time</label>
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={notifSettings.dailyStudyReminderTime}
                onChange={(e) => updateNotifSettings({ dailyStudyReminderTime: e.target.value })}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm tabular-nums"
              />
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={notifSettings.dailyStudyReminderEnabled}
                  onChange={(e) => updateNotifSettings({ dailyStudyReminderEnabled: e.target.checked })}
                />
                Active
              </label>
            </div>
          </div>

          <div>
            <label className="block text-slate-500 mb-1">Remind Before Study Plan Task</label>
            <select
              value={notifSettings.planLeadMinutes}
              onChange={(e) =>
                updateNotifSettings({
                  planLeadMinutes: Number(e.target.value) as 0 | 5 | 10 | 15 | 30,
                })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value={0}>At start time</option>
              <option value={5}>5 minutes before</option>
              <option value={10}>10 minutes before</option>
              <option value={15}>15 minutes before</option>
              <option value={30}>30 minutes before</option>
            </select>
          </div>

          <div className="flex flex-col justify-end gap-2">
            <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={notifSettings.soundChimeEnabled}
                onChange={(e) => updateNotifSettings({ soundChimeEnabled: e.target.checked })}
              />
              Play gentle reminder chime
            </label>
            <span className="text-[11px] text-slate-500">
              {reminders.filter((r) => r.enabled).length} active custom reminder(s) · Delivery: Study Sphere In-App Alerts
            </span>
          </div>
        </div>
      </section>
        </div>
      )}

      {settingsTab === 'security' && (
        <div className="space-y-6">
      {/* Account Security & Recovery */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <Lock className="w-4 h-4 text-indigo-500" />
            Account Security &amp; Recovery
          </div>
          {activeAuthUser && (
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
                emailVerifiedLive
                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
              }`}
            >
              {emailVerifiedLive ? 'Email Verified' : 'Verification Pending'}
            </span>
          )}
        </div>

        {isDemoMode || !activeAuthUser ? (
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            You are currently browsing in Guest / Demo Mode. Sign in with Google or an email account to manage email verification, password recovery, and cloud profile sync.
          </p>
        ) : (
          <div className="space-y-5">
            {securityNotice && (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                {securityNotice}
              </div>
            )}
            {securityError && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-300">
                {securityError}
              </div>
            )}

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <MailCheck className={`w-4 h-4 shrink-0 mt-0.5 ${emailVerifiedLive ? 'text-emerald-500' : 'text-amber-500'}`} />
                <div className="text-xs min-w-0">
                  <div className="font-semibold text-slate-900 dark:text-white truncate">
                    {activeAuthUser.email || profile.email || 'Signed-in account'}
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    {emailVerifiedLive
                      ? 'Verified account. Full cloud profile updates and school features are enabled.'
                      : 'Verify your email address so Study Sphere security rules allow profile updates and cloud sync.'}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Sign-in method:{' '}
                    {hasGoogleProvider && hasPasswordProvider
                      ? 'Google + Email & Password'
                      : hasGoogleProvider
                      ? 'Google Sign-In'
                      : hasPasswordProvider
                      ? 'Email & Password'
                      : 'Connected Account'}
                  </p>
                </div>
              </div>
              {!emailVerifiedLive && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={securityBusy !== null}
                    onClick={() => void handleResendVerification()}
                    className="rounded-lg bg-amber-600 hover:bg-amber-500 px-3 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                  >
                    {securityBusy === 'verify' ? 'Sending...' : 'Resend Verification Email'}
                  </button>
                  <button
                    type="button"
                    disabled={securityBusy !== null}
                    onClick={() => void handleRefreshVerification()}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                  >
                    {securityBusy === 'refresh' ? 'Checking...' : 'Refresh Status'}
                  </button>
                </div>
              )}
            </div>

            {hasPasswordProvider ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <form onSubmit={(e) => void handleChangePassword(e)} className="space-y-3">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    Change Password
                  </div>
                  <input
                    type="password"
                    autoComplete="new-password"
                    placeholder="New password (min 6 characters)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                  <input
                    type="password"
                    autoComplete="new-password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={securityBusy !== null || !newPassword || !confirmPassword}
                    className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                  >
                    {securityBusy === 'password' ? 'Updating...' : 'Update Password'}
                  </button>
                </form>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Forgot Your Current Password?
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Send a secure Firebase password reset link directly to{' '}
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {activeAuthUser.email || profile.email}
                      </span>
                      .
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={securityBusy !== null}
                    onClick={() => void handleSendResetEmail()}
                    className="w-fit rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                  >
                    {securityBusy === 'reset' ? 'Sending...' : 'Send Password Reset Email'}
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                This account signs in through Google. Password changes and recovery are managed in your Google Account security settings.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Student Safety, DPDP Privacy Rights & Live Platform Status */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <Shield className="w-4 h-4 text-emerald-500" />
            Student Safeguarding, Privacy Rights &amp; Live System Status
          </div>
          <button
            type="button"
            onClick={() => void loadPlatformStatus()}
            disabled={platformStatusLoading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${platformStatusLoading ? 'animate-spin' : ''}`} />
            Refresh Status
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5">
            <div className="text-slate-500">AI Study &amp; Vision Engine</div>
            <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
              {platformStatus ? (platformStatus.aiConfigured ? 'Connected (Server Key Protected)' : 'AI Key Not Configured') : 'Checking...'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5">
            <div className="text-slate-500">Audio Narration (TTS)</div>
            <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
              {platformStatus ? (platformStatus.ttsConfigured ? 'Connected' : 'Browser Fallback Mode') : 'Checking...'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 tabular-nums">
            <div className="text-slate-500">Server Runtime Uptime</div>
            <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
              {platformStatus?.uptimeSec !== undefined ? `${Math.floor(platformStatus.uptimeSec / 60)}m ${platformStatus.uptimeSec % 60}s` : 'Checking...'}
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
          <div className="font-semibold text-slate-900 dark:text-white">
            Student Safeguarding &amp; India DPDP Self-Service Controls
          </div>
          <p>
            Study Sphere enforces child-safe educational AI instructions, isolates your private AI Tutor conversations from parent/leaderboard views, validates classroom membership via school verification codes, and lets you export or permanently erase your personal study data anytime below.
          </p>
          {platformStatus?.safeguards && platformStatus.safeguards.length > 0 && (
            <ul className="list-disc pl-5 space-y-0.5 text-slate-500 dark:text-slate-400">
              {platformStatus.safeguards.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Backup & Account Deletion */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export My Data Backup (JSON)
          </button>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {isDemoMode ? t.common.exitDemo : t.common.signOut}
          </button>
        </div>

        {!isDemoMode && (
          <div>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="text-xs font-semibold text-rose-500 hover:underline cursor-pointer"
              >
                Delete Account & Data
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void onDeleteAccount()}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  Confirm Permanent Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="text-xs text-slate-500 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </section>
        </div>
      )}
    </div>
  );
};
