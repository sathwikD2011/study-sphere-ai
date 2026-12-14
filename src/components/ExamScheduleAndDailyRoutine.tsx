import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BellOff,
  BellRing,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Edit3,
  Film,
  Plus,
  Printer,
  Sparkles,
  Target,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  downloadExamDateSheetPdf,
  downloadTimetablePdf,
  type PrintableRoutineRow,
} from '../lib/pdfExport';
import {
  buildChapterPracticeDirectory,
  buildDailyScheduleRoutine,
  computeDaysLeftToExam,
  DEFAULT_DAILY_ROUTINE,
  loadDailyRoutinePrefs,
  saveDailyRoutinePrefs,
  sortExamSchedules,
  type DailyRoutinePreferences,
} from '../lib/examScheduleService';
import { getLocalDateStr } from '../lib/studyReminders';
import type {
  ChapterProgress,
  ExamRecord,
  StudyPlanItem,
  StudyTaskType,
  SubjectSyllabus,
  UpcomingExamSchedule,
  UserProfile,
} from '../types/studySphere';

const EXAM_NAME_PRESETS = [
  'Unit Test',
  'Monthly Test',
  'Mid-Term / Half-Yearly',
  'Pre-Board Exam',
  'Annual / Board Exam',
];

const REMINDER_DAY_OPTIONS = [
  { days: 14, label: '14d before' },
  { days: 7, label: '7d before' },
  { days: 3, label: '3d before' },
  { days: 1, label: '1d before' },
  { days: 0, label: 'Exam Day' },
];

interface UpcomingExamsManagerProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  upcomingExams: UpcomingExamSchedule[];
  onSaveExamSchedule: (schedule: UpcomingExamSchedule, isNew: boolean) => Promise<void>;
  onDeleteExamSchedule: (id: string) => Promise<void>;
  onBuildTimetableFromExams: () => Promise<void>;
  onStartChapterPractice: (subject: string, chapters: string[], quizMode?: boolean) => void;
  buildingTimetable?: boolean;
}

export const UpcomingExamsManager: React.FC<UpcomingExamsManagerProps> = ({
  profile,
  syllabi,
  progressMap,
  upcomingExams,
  onSaveExamSchedule,
  onDeleteExamSchedule,
  onBuildTimetableFromExams,
  onStartChapterPractice,
  buildingTimetable = false,
}) => {
  const defaultSubject = profile.subjects[0] || syllabi[0]?.subject || 'Mathematics';
  const [editingId, setEditingId] = useState<string | null>(null);
  const [examName, setExamName] = useState('Unit Test');
  const [subject, setSubject] = useState(defaultSubject);
  const [examDate, setExamDate] = useState(() => {
    const dt = new Date();
    dt.setDate(dt.getDate() + 7);
    return getLocalDateStr(dt);
  });
  const [examTime, setExamTime] = useState('09:00');
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [customTopicsNote, setCustomTopicsNote] = useState('');
  const [reminderDaysBefore, setReminderDaysBefore] = useState<number[]>([14, 7, 3, 1, 0]);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const subjectOptions = useMemo(
    () => Array.from(new Set([...profile.subjects, ...syllabi.map((s) => s.subject)])),
    [profile.subjects, syllabi]
  );

  const currentSubjectSyllabus = useMemo(
    () => syllabi.find((s) => s.subject.toLowerCase() === subject.toLowerCase()),
    [syllabi, subject]
  );

  const availableChapters = useMemo(() => {
    if (!currentSubjectSyllabus) return [];
    return currentSubjectSyllabus.units.flatMap((u) =>
      u.chapters.map((ch) => ({
        id: ch.id,
        title: ch.title,
        completed: Boolean(progressMap[ch.id]?.completed),
        isWeak: Boolean(progressMap[ch.id]?.isWeak),
      }))
    );
  }, [currentSubjectSyllabus, progressMap]);

  useEffect(() => {
    if (!editingId && availableChapters.length > 0 && selectedChapters.length === 0) {
      setSelectedChapters(availableChapters.slice(0, 4).map((c) => c.title));
    }
  }, [subject, editingId, availableChapters, selectedChapters.length]);

  const sortedExams = useMemo(() => sortExamSchedules(upcomingExams), [upcomingExams]);

  const resetForm = (nextSubject = defaultSubject) => {
    setEditingId(null);
    setExamName('Unit Test');
    setSubject(nextSubject);
    const dt = new Date();
    dt.setDate(dt.getDate() + 7);
    setExamDate(getLocalDateStr(dt));
    setExamTime('09:00');
    setSelectedChapters([]);
    setCustomTopicsNote('');
    setReminderDaysBefore([14, 7, 3, 1, 0]);
    setReminderEnabled(true);
  };

  const handleEditExam = (item: UpcomingExamSchedule) => {
    setEditingId(item.id);
    setExamName(item.examName);
    setSubject(item.subject);
    setExamDate(item.examDate);
    setExamTime(item.examTime || '09:00');
    setSelectedChapters(item.syllabusChapters || []);
    setCustomTopicsNote(item.customTopicsNote || '');
    setReminderDaysBefore(
      item.reminderDaysBefore && item.reminderDaysBefore.length > 0
        ? item.reminderDaysBefore
        : [14, 7, 3, 1, 0]
    );
    setReminderEnabled(item.reminderEnabled);
    setFeedback(null);
  };

  const handleToggleChapter = (title: string) => {
    setSelectedChapters((prev) =>
      prev.includes(title) ? prev.filter((c) => c !== title) : [...prev, title].slice(0, 30)
    );
  };

  const handleToggleReminderDay = (day: number) => {
    setReminderDaysBefore((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => b - a)
    );
  };

  const handleSubmitExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examName.trim() || !examDate) return;
    setSaving(true);
    setFeedback(null);
    try {
      const now = Date.now();
      const existing = editingId ? upcomingExams.find((x) => x.id === editingId) : undefined;
      const item: UpcomingExamSchedule = {
        id: existing?.id || `exsched_${now}_${Math.random().toString(36).slice(2, 6)}`,
        uid: profile.uid,
        examName: examName.trim().slice(0, 100),
        subject: subject.trim().slice(0, 64),
        examDate,
        examTime: examTime || '09:00',
        syllabusChapters: selectedChapters.slice(0, 30),
        customTopicsNote: customTopicsNote.trim().slice(0, 500),
        reminderDaysBefore: reminderDaysBefore.length > 0 ? reminderDaysBefore : [7, 3, 1, 0],
        reminderEnabled,
        createdAtMs: existing?.createdAtMs || now,
        updatedAtMs: now,
      };
      await onSaveExamSchedule(item, !existing);
      setFeedback(
        `Saved ${item.subject} (${item.examName}) on ${item.examDate} with ${
          item.syllabusChapters.length
        } syllabus chapters and automatic reminders ${item.reminderEnabled ? 'ON' : 'OFF'}.`
      );
      resetForm(subject);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Exam Questionnaire Form */}
      <form onSubmit={handleSubmitExam} className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Calendar className="w-4 h-4 text-indigo-500" />
              {editingId ? 'Update Exam Date & Syllabus' : 'Tell Us Your Upcoming Exam Dates & Syllabus'}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Enter your exam dates and tick the exact chapters in each exam. We will remind you automatically, organize your tabulated timetable, and unlock all-chapter practice!
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={() => resetForm()}
              className="self-start text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white underline cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {/* Presets & Fields */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 dark:text-slate-400 mr-1">Quick exam type:</span>
          {EXAM_NAME_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setExamName(preset)}
              className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                examName === preset
                  ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 font-semibold'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Exam Name *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              placeholder="e.g. Pre-Board 1 / Unit Test"
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Subject *
            </label>
            <select
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setSelectedChapters([]);
              }}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              {subjectOptions.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Exam Date *
            </label>
            <input
              type="date"
              required
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Exam Start Time
            </label>
            <input
              type="time"
              value={examTime}
              onChange={(e) => setExamTime(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white tabular-nums"
            />
          </div>
        </div>

        {/* Exam Syllabus Chapters Selection */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Select Exam Syllabus Chapters for {subject} ({selectedChapters.length} selected)
            </div>
            {availableChapters.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedChapters(availableChapters.slice(0, 30).map((c) => c.title))}
                  className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                >
                  Select All
                </button>
                <span className="text-slate-400">·</span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedChapters(
                      availableChapters.filter((c) => !c.completed || c.isWeak).slice(0, 30).map((c) => c.title)
                    )
                  }
                  className="text-amber-600 dark:text-amber-300 font-semibold hover:underline cursor-pointer"
                >
                  Unfinished / Weak Only
                </button>
                <span className="text-slate-400">·</span>
                <button
                  type="button"
                  onClick={() => setSelectedChapters([])}
                  className="text-slate-500 hover:underline cursor-pointer"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {availableChapters.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No pre-loaded chapter list found for {subject}. Type your exam syllabus chapters below!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-1">
              {availableChapters.map((ch) => {
                const checked = selectedChapters.includes(ch.title);
                return (
                  <label
                    key={ch.id}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'border-indigo-500 bg-indigo-500/12 text-slate-900 dark:text-white font-medium'
                        : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleChapter(ch.title)}
                      className="rounded border-slate-400 shrink-0"
                    />
                    <span className="truncate flex-1">{ch.title}</span>
                    {ch.isWeak && (
                      <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-300 shrink-0">
                        Weak
                      </span>
                    )}
                    {ch.completed && !ch.isWeak && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    )}
                  </label>
                );
              })}
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
              Extra Custom Chapters / Specific School Topics (optional, comma separated)
            </label>
            <input
              type="text"
              maxLength={500}
              placeholder="e.g. Ch 4 Quadratic Equations Word Problems, Map Work, Case Studies"
              value={customTopicsNote}
              onChange={(e) => setCustomTopicsNote(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Exam Reminder Options */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border border-indigo-500/25 bg-indigo-500/5 px-4 py-3">
          <div className="space-y-1.5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer">
              <input
                type="checkbox"
                checked={reminderEnabled}
                onChange={(e) => setReminderEnabled(e.target.checked)}
                className="rounded border-slate-400"
              />
              <BellRing className="w-3.5 h-3.5 text-indigo-500" />
              Remind me automatically before this exam
            </label>
            {reminderEnabled && (
              <div className="flex flex-wrap items-center gap-1.5 pl-6">
                {REMINDER_DAY_OPTIONS.map((opt) => {
                  const active = reminderDaysBefore.includes(opt.days);
                  return (
                    <button
                      key={opt.days}
                      type="button"
                      onClick={() => handleToggleReminderDay(opt.days)}
                      className={`px-2 py-0.5 rounded-md border text-[11px] font-medium cursor-pointer ${
                        active
                          ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                          : 'border-slate-300 dark:border-slate-700 text-slate-500'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60 shrink-0"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'Saving Exam...' : editingId ? 'Update Exam Schedule' : 'Save Exam & Syllabus'}
          </button>
        </div>

        {feedback && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
            {feedback}
          </div>
        )}
      </form>

      {/* Saved Exams Schedule Table + Quick Actions */}
      <section className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-500" />
              Your Exam Date Sheet &amp; Syllabus Tracker ({sortedExams.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live countdowns, automatic reminder status, and one-click timetable generation from your exams.
            </p>
          </div>
          {sortedExams.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => downloadExamDateSheetPdf(sortedExams, profile)}
                className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-indigo-500" />
                Print Date Sheet PDF
              </button>
              <button
                type="button"
                disabled={buildingTimetable}
                onClick={() => void onBuildTimetableFromExams()}
                className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {buildingTimetable ? 'Building Timetable...' : 'Build Tabulated Timetable From Exams'}
              </button>
            </div>
          )}
        </div>

        {sortedExams.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
            No upcoming exams saved yet. Add your exam dates and syllabus chapters above to activate countdown reminders and exam-focused timetables.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Exam Date &amp; Time</th>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Countdown</th>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Subject &amp; Exam</th>
                  <th className="py-2.5 px-3 font-semibold">Exam Syllabus Chapters</th>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Reminder</th>
                  <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {sortedExams.map((ex) => {
                  const meta = computeDaysLeftToExam(ex.examDate, ex.examTime);
                  const chapters = ex.syllabusChapters || [];
                  return (
                    <tr
                      key={ex.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors"
                    >
                      <td className="py-3 px-3 whitespace-nowrap tabular-nums">
                        <div className="font-semibold text-slate-900 dark:text-white">{ex.examDate}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{ex.examTime || '09:00'}</div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap tabular-nums">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                            meta.status === 'today' || meta.status === 'tomorrow'
                              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/35'
                              : meta.status === 'urgent'
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35'
                                : meta.status === 'past'
                                  ? 'bg-slate-500/15 text-slate-500 border border-slate-500/25'
                                  : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30'
                          }`}
                        >
                          {meta.badgeLabel}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-bold text-slate-900 dark:text-white">{ex.subject}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{ex.examName}</div>
                      </td>
                      <td className="py-3 px-3 min-w-[200px]">
                        <div className="text-slate-800 dark:text-slate-200 font-medium">
                          {chapters.length > 0
                            ? `${chapters.slice(0, 3).join(', ')}${chapters.length > 3 ? ` +${chapters.length - 3} more` : ''}`
                            : 'Full subject syllabus'}
                        </div>
                        {ex.customTopicsNote && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-xs">
                            Topics: {ex.customTopicsNote}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            void onSaveExamSchedule(
                              { ...ex, reminderEnabled: !ex.reminderEnabled, updatedAtMs: Date.now() },
                              false
                            )
                          }
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                            ex.reminderEnabled
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'border-slate-300 dark:border-slate-700 text-slate-500'
                          }`}
                        >
                          {ex.reminderEnabled ? <Bell className="w-3 h-3" /> : <BellOff className="w-3 h-3" />}
                          {ex.reminderEnabled ? 'Active' : 'Muted'}
                        </button>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onStartChapterPractice(
                                ex.subject,
                                chapters.length > 0 ? chapters.slice(0, 3) : [ex.subject],
                                true
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                            title="Practice quiz for these exam chapters"
                          >
                            <Zap className="w-3 h-3" />
                            Practice
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditExam(ex)}
                            className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            aria-label="Edit exam"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteExamSchedule(ex.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                            aria-label="Delete exam"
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
    </div>
  );
};

interface DailyScheduleTableSectionProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  studyPlans: StudyPlanItem[];
  upcomingExams: UpcomingExamSchedule[];
  onSaveTask: (task: StudyPlanItem, isNew: boolean) => Promise<void>;
  onSaveTaskBatch: (tasks: StudyPlanItem[]) => Promise<void>;
  onStartChapterPractice: (subject: string, chapters: string[], quizMode?: boolean) => void;
}

export const DailyScheduleTableSection: React.FC<DailyScheduleTableSectionProps> = ({
  profile,
  syllabi,
  progressMap,
  studyPlans,
  upcomingExams,
  onSaveTask,
  onSaveTaskBatch,
  onStartChapterPractice,
}) => {
  const todayStr = getLocalDateStr();
  const [routinePrefs, setRoutinePrefs] = useState<DailyRoutinePreferences>(() =>
    loadDailyRoutinePrefs(profile.uid)
  );
  const [showRoutineEditor, setShowRoutineEditor] = useState(false);
  const [lockingToday, setLockingToday] = useState(false);

  useEffect(() => {
    setRoutinePrefs(loadDailyRoutinePrefs(profile.uid));
  }, [profile.uid]);

  const rows = useMemo(
    () =>
      buildDailyScheduleRoutine({
        todayStr,
        studyPlans,
        upcomingExams,
        syllabi,
        progressMap,
        routinePrefs,
        profileSubjects: profile.subjects,
      }),
    [todayStr, studyPlans, upcomingExams, syllabi, progressMap, routinePrefs, profile.subjects]
  );

  const completedCount = rows.filter((r) => r.completed).length;
  const totalMinutes = rows.reduce((acc, r) => acc + r.durationMinutes, 0);

  const handleSavePrefs = (next: DailyRoutinePreferences) => {
    setRoutinePrefs(next);
    saveDailyRoutinePrefs(profile.uid, next);
  };

  const handleSaveSuggestedToPlan = async () => {
    const suggested = rows.filter((r) => r.isSuggested);
    if (suggested.length === 0) return;
    setLockingToday(true);
    try {
      const batch: StudyPlanItem[] = suggested.map((row, idx) => ({
        id: `daily_${todayStr}_${Date.now()}_${idx}`,
        uid: profile.uid,
        date: todayStr,
        startTime: row.startTime,
        durationMinutes: row.durationMinutes,
        subject: row.subject,
        chapterTitle: row.chapterTitle,
        taskType: row.taskType,
        completed: false,
        source: 'ai',
      }));
      await onSaveTaskBatch(batch);
    } finally {
      setLockingToday(false);
    }
  };

  return (
    <section className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-500" />
            Today’s Daily Study Schedule ({todayStr})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {completedCount} of {rows.length} daily blocks completed · {totalMinutes} total study minutes planned today
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const printableRows: PrintableRoutineRow[] = rows.map((r) => ({
                slotLabel: r.slotLabel,
                startTime: r.startTime,
                endTime: r.endTime,
                durationMinutes: r.durationMinutes,
                subject: r.subject,
                chapterTitle: r.chapterTitle,
                focusGoal: r.focusGoal,
                completed: r.completed,
              }));
              downloadTimetablePdf(studyPlans, printableRows, profile);
            }}
            className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-indigo-500" />
            Print Daily Schedule PDF
          </button>
          <button
            type="button"
            onClick={() => setShowRoutineEditor((v) => !v)}
            className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            {showRoutineEditor ? 'Hide Routine Times' : 'Customize Routine Times'}
          </button>
          {rows.some((r) => r.isSuggested) && (
            <button
              type="button"
              disabled={lockingToday}
              onClick={() => void handleSaveSuggestedToPlan()}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              <Check className="w-3.5 h-3.5" />
              {lockingToday ? 'Saving...' : 'Save Today’s Schedule'}
            </button>
          )}
        </div>
      </div>

      {showRoutineEditor && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-3.5 text-xs">
          <div>
            <label className="block text-slate-500 mb-1">Morning Slot</label>
            <input
              type="time"
              value={routinePrefs.wakeTime}
              onChange={(e) => handleSavePrefs({ ...routinePrefs, wakeTime: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Afternoon Concept</label>
            <input
              type="time"
              value={routinePrefs.afternoonStartTime}
              onChange={(e) => handleSavePrefs({ ...routinePrefs, afternoonStartTime: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Evening Practice</label>
            <input
              type="time"
              value={routinePrefs.eveningStartTime}
              onChange={(e) => handleSavePrefs({ ...routinePrefs, eveningStartTime: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
            />
          </div>
          <div className="flex flex-col justify-between">
            <label className="block text-slate-500 mb-1">Night Exam Sprint</label>
            <div className="flex items-center gap-1.5">
              <input
                type="time"
                value={routinePrefs.nightRevisionTime}
                onChange={(e) => handleSavePrefs({ ...routinePrefs, nightRevisionTime: e.target.value })}
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
              />
              <button
                type="button"
                onClick={() => handleSavePrefs(DEFAULT_DAILY_ROUTINE)}
                className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Daily Schedule Progress Bar */}
      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full ss-beam transition-all duration-300"
          style={{ width: `${rows.length > 0 ? Math.round((completedCount / rows.length) * 100) : 0}%` }}
        />
      </div>

      {/* Tabulated Daily Schedule */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
              <th className="py-2.5 px-3 font-semibold w-10">Done</th>
              <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Time Slot</th>
              <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Daily Block</th>
              <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Subject</th>
              <th className="py-2.5 px-3 font-semibold">Chapter &amp; Focus</th>
              <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Exam Target</th>
              <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">Practice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {rows.map((row) => (
              <tr
                key={row.id}
                className={`transition-colors ${
                  row.completed
                    ? 'bg-emerald-500/5 opacity-75'
                    : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/35'
                }`}
              >
                <td className="py-3 px-3">
                  <input
                    type="checkbox"
                    checked={row.completed}
                    onChange={() => {
                      if (row.sourceTask) {
                        void onSaveTask({ ...row.sourceTask, completed: !row.sourceTask.completed }, false);
                      } else {
                        void onSaveTask(
                          {
                            id: `daily_${todayStr}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                            uid: profile.uid,
                            date: todayStr,
                            startTime: row.startTime,
                            durationMinutes: row.durationMinutes,
                            subject: row.subject,
                            chapterTitle: row.chapterTitle,
                            taskType: row.taskType,
                            completed: true,
                            source: 'ai',
                          },
                          true
                        );
                      }
                    }}
                    className="rounded border-slate-400 cursor-pointer"
                    aria-label={`Mark ${row.chapterTitle} completed`}
                  />
                </td>
                <td className="py-3 px-3 whitespace-nowrap tabular-nums">
                  <div className="font-bold text-slate-900 dark:text-white">
                    {row.startTime} – {row.endTime}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{row.durationMinutes} min</div>
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  <span className="inline-flex rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                    {row.slotLabel}
                  </span>
                </td>
                <td className="py-3 px-3 whitespace-nowrap font-bold text-slate-900 dark:text-white">
                  {row.subject}
                </td>
                <td className="py-3 px-3 min-w-[210px]">
                  <div
                    className={`font-semibold ${
                      row.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {row.chapterTitle}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{row.focusGoal}</div>
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  {row.linkedExamName ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/12 border border-amber-500/30 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
                      {row.linkedExamName} ({row.linkedExamDaysLeft === 0 ? 'Today' : `${row.linkedExamDaysLeft}d`})
                    </span>
                  ) : (
                    <span className="text-slate-400">Board Mastery</span>
                  )}
                </td>
                <td className="py-3 px-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() =>
                      onStartChapterPractice(
                        row.subject,
                        [row.chapterTitle.replace(/\s*\[[^\]]+\]\s*$/, '')],
                        row.taskType === 'daily_exam' || row.taskType === 'practice'
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                  >
                    <Zap className="w-3 h-3" />
                    Practice
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

interface ExamChapterPracticeSectionProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  exams: ExamRecord[];
  upcomingExams: UpcomingExamSchedule[];
  onStartChapterPractice: (subject: string, chapters: string[], quizMode?: boolean) => void;
  onExplainChapterVideo: (subject: string, chapter: string, concept: string) => void;
  onOpenExamSetup: () => void;
}

export const ExamChapterPracticeSection: React.FC<ExamChapterPracticeSectionProps> = ({
  profile,
  syllabi,
  progressMap,
  exams,
  upcomingExams,
  onStartChapterPractice,
  onExplainChapterVideo,
  onOpenExamSetup,
}) => {
  const [filterSubject, setFilterSubject] = useState<string>('All');
  const [onlyExamSyllabus, setOnlyExamSyllabus] = useState<boolean>(upcomingExams.length > 0);

  useEffect(() => {
    if (upcomingExams.length > 0) {
      setOnlyExamSyllabus(true);
    }
  }, [upcomingExams.length]);

  const subjectTabs = useMemo(
    () => ['All', ...Array.from(new Set([...upcomingExams.map((e) => e.subject), ...profile.subjects]))],
    [upcomingExams, profile.subjects]
  );

  const rows = useMemo(
    () =>
      buildChapterPracticeDirectory({
        upcomingExams,
        syllabi,
        progressMap,
        exams,
        filterSubject,
      }),
    [upcomingExams, syllabi, progressMap, exams, filterSubject]
  );

  const visibleRows = useMemo(
    () => (onlyExamSyllabus && upcomingExams.length > 0 ? rows.filter((r) => r.isInUserExamSyllabus) : rows),
    [rows, onlyExamSyllabus, upcomingExams.length]
  );

  return (
    <section className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-500" />
            All-Chapter Practice According to Your Exams ({visibleRows.length} Chapters)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Practice every single chapter in your exam syllabus with instant 20-question quizzes, full chapter exams, and AI concept videos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {upcomingExams.length > 0 ? (
            <button
              type="button"
              onClick={() => setOnlyExamSyllabus((v) => !v)}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                onlyExamSyllabus
                  ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {onlyExamSyllabus ? 'Showing Exam Syllabus Only' : 'Showing All Board Chapters'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenExamSetup}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Exam Dates &amp; Syllabus
            </button>
          )}
        </div>
      </div>

      {/* Subject Filter Strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        {subjectTabs.map((sub) => (
          <button
            key={sub}
            type="button"
            onClick={() => setFilterSubject(sub)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
              filterSubject === sub
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {sub}
          </button>
        ))}
      </div>

      {visibleRows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center space-y-2 text-xs text-slate-500 dark:text-slate-400">
          <p>No chapters matched the selected filter yet.</p>
          {onlyExamSyllabus && (
            <button
              type="button"
              onClick={() => setOnlyExamSyllabus(false)}
              className="text-indigo-600 dark:text-indigo-400 font-semibold underline cursor-pointer"
            >
              Show all board chapters instead
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Subject</th>
                <th className="py-2.5 px-3 font-semibold">Chapter Name</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Linked Exam</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Readiness &amp; Score</th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">Practice This Chapter</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {visibleRows.map((ch) => (
                <tr key={`${ch.subject}_${ch.id}`} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/35">
                  <td className="py-3 px-3 whitespace-nowrap font-bold text-slate-900 dark:text-white">
                    {ch.subject}
                  </td>
                  <td className="py-3 px-3 min-w-[200px]">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">{ch.chapterTitle}</span>
                      {ch.completed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                      {ch.isWeak && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300">
                          <AlertTriangle className="w-3 h-3" /> Weak
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {ch.topicsCount} topics · {ch.examAttemptsCount} past test{ch.examAttemptsCount === 1 ? '' : 's'}
                    </div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    {ch.linkedExam ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold border tabular-nums ${
                          (ch.daysLeft ?? 99) <= 3
                            ? 'border-rose-500/35 bg-rose-500/12 text-rose-600 dark:text-rose-300'
                            : 'border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                        }`}
                      >
                        {ch.linkedExam.examName} · {ch.daysLeft === 0 ? 'Today!' : `${ch.daysLeft}d left`}
                      </span>
                    ) : (
                      <span className="text-slate-400">Board Syllabus</span>
                    )}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap tabular-nums">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      Clarity {ch.understandingScore}%
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {ch.lastExamPct !== null ? `Last Test: ${ch.lastExamPct}%` : 'Not tested yet'}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <div className="inline-flex flex-wrap justify-end items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onStartChapterPractice(ch.subject, [ch.chapterTitle], true)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                      >
                        <Zap className="w-3 h-3" />
                        20-Q Quiz
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartChapterPractice(ch.subject, [ch.chapterTitle], false)}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                      >
                        <ClipboardCheck className="w-3 h-3" />
                        Full Exam
                      </button>
                      <button
                        type="button"
                        onClick={() => onExplainChapterVideo(ch.subject, ch.chapterTitle, ch.chapterTitle)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 px-2 py-1.5 text-[11px] font-medium cursor-pointer"
                        title="Watch AI lesson video for this chapter"
                      >
                        <Film className="w-3 h-3 text-indigo-500" />
                        Video
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export const ExamCountdownReminderStrip: React.FC<{
  upcomingExams: UpcomingExamSchedule[];
  onOpenExamSetup: () => void;
  onStartPractice: (subject: string, chapters: string[]) => void;
}> = ({ upcomingExams, onOpenExamSetup, onStartPractice }) => {
  const todayStr = getLocalDateStr();
  const activeExams = useMemo(
    () => sortExamSchedules(upcomingExams).filter((ex) => ex.examDate >= todayStr),
    [upcomingExams, todayStr]
  );

  if (activeExams.length === 0) {
    return (
      <section className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-200">
            <BellRing className="w-4 h-4 shrink-0" />
            Tell Us Your Upcoming Exam Dates &amp; Syllabus
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300">
            Add your exam dates and tick your syllabus chapters so Study Sphere reminds you before exams, generates a clear tabulated timetable, and prepares chapter-by-chapter practice.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenExamSetup}
          className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Exam Dates &amp; Syllabus
        </button>
      </section>
    );
  }

  return (
    <section className="ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-300">
          <Target className="w-4 h-4 shrink-0" />
          <span>Upcoming Exam Reminders &amp; Countdowns ({activeExams.length})</span>
        </div>
        <button
          type="button"
          onClick={onOpenExamSetup}
          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
        >
          Manage Exam Dates &amp; Syllabus
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {activeExams.slice(0, 3).map((ex) => {
          const meta = computeDaysLeftToExam(ex.examDate, ex.examTime);
          const chCount = (ex.syllabusChapters || []).length;
          return (
            <div
              key={ex.id}
              className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${
                meta.status === 'today' || meta.status === 'tomorrow'
                  ? 'border-rose-500/45 bg-rose-500/10'
                  : meta.status === 'urgent'
                    ? 'border-amber-500/45 bg-amber-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {ex.subject} · {ex.examName}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {ex.examDate} at {ex.examTime || '09:00'} · {chCount || 'All'} chapters
                  </div>
                </div>
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums shrink-0 ${
                    meta.status === 'today' || meta.status === 'tomorrow'
                      ? 'bg-rose-600 text-white'
                      : meta.status === 'urgent'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-indigo-600 text-white'
                  }`}
                >
                  {meta.badgeLabel}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                  {ex.reminderEnabled ? (
                    <>
                      <BellRing className="w-3 h-3 text-emerald-500" /> Reminders active
                    </>
                  ) : (
                    <>
                      <BellOff className="w-3 h-3 text-slate-400" /> Reminders paused
                    </>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onStartPractice(
                      ex.subject,
                      ex.syllabusChapters.length > 0 ? ex.syllabusChapters.slice(0, 3) : [ex.subject]
                    )
                  }
                  className="font-semibold text-indigo-600 dark:text-indigo-300 hover:underline cursor-pointer"
                >
                  Practice Now →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
