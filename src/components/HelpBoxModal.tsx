import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Crown,
  HelpCircle,
  Inbox,
  LifeBuoy,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  OWNER_EMAIL,
  buildOwnerMailtoUrl,
  submitHelpMistakeReport,
  updateHelpMistakeReportStatus,
} from '../lib/helpReportsService';
import type {
  HelpMistakeReport,
  HelpReportCategory,
  HelpReportSeverity,
  HelpReportStatus,
  UserProfile,
} from '../types/studySphere';

export type HelpBoxTab = 'report' | 'guide' | 'my_reports' | 'owner_inbox';

interface HelpBoxModalProps {
  open: boolean;
  initialTab?: HelpBoxTab;
  currentSection: string;
  profile: UserProfile;
  isDemoMode: boolean;
  isOwner: boolean;
  myReports: HelpMistakeReport[];
  ownerReports: HelpMistakeReport[];
  onReportSubmitted?: (report: HelpMistakeReport) => void;
  onReportUpdated?: () => void;
  onClose: () => void;
}

const CATEGORY_OPTIONS: Array<{
  id: HelpReportCategory;
  label: string;
  hint: string;
}> = [
  { id: 'ai_mistake', label: 'AI Answer / Explanation Mistake', hint: 'Wrong formula, off-topic answer, or language issue' },
  { id: 'syllabus_error', label: 'Syllabus / Textbook Error', hint: 'Missing chapter, deleted topic, or wrong marks weightage' },
  { id: 'video_topic_error', label: 'Video Lesson Wrong Topic', hint: 'Video explained a different chapter or topic' },
  { id: 'ui_bug', label: 'App Bug / Button Not Working', hint: 'Page glitch, upload failure, or broken navigation' },
  { id: 'account_help', label: 'Account / Parent / Teacher Help', hint: 'School linking, Parent Connect Code, or role access' },
  { id: 'other', label: 'Other Suggestion or Issue', hint: 'General feedback or question for Study Sphere Owner' },
];

const SECTION_LABELS: Array<{ id: string; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'tutor', label: 'AI Study Companion' },
  { id: 'videos', label: 'Interactive Learning Studio' },
  { id: 'exams', label: 'Exams & AI Evaluation' },
  { id: 'syllabus', label: 'Syllabus & Chapter Tracker' },
  { id: 'pyqs', label: 'Important & Previous Year Questions' },
  { id: 'teacher_portal', label: 'Teacher Classroom Portal' },
  { id: 'parent_portal', label: 'Parent Progress Portal' },
  { id: 'community', label: 'School & Classmates Chat' },
  { id: 'rewards', label: 'Rewards, Missions & Quiz Battles' },
  { id: 'arena', label: 'Play Arena' },
  { id: 'settings', label: 'Settings & Profile' },
];

const QUICK_FAQS: Array<{
  audience: string;
  question: string;
  answer: string;
}> = [
  {
    audience: 'Students',
    question: 'How do I get exact chapter videos and answers in Telugu, Hindi, or English?',
    answer:
      'Pick your Board, Class, and Preferred Language in the top bar or Settings, then pick the exact Subject and Chapter before generating a lesson. If any lesson goes off-topic, click Report Mistake so the Owner fixes it immediately.',
  },
  {
    audience: 'Parents',
    question: 'How does a Parent view their child’s progress safely?',
    answer:
      'Students generate a one-time Parent Connect Code inside Settings -> Parent Connect Code. Parents open the Parent Portal, enter that code, and can immediately view syllabus mastery, exam scores, weak chapters, and XP.',
  },
  {
    audience: 'Teachers',
    question: 'How do Teachers select classes and track students?',
    answer:
      'Teachers can pick any Classes (6–12) and Sections they teach directly inside Teacher Portal -> Classes & Sections I Teach, and inspect class-wise averages, weak concepts, and individual student exam records.',
  },
  {
    audience: 'Everyone',
    question: 'What happens when I submit a Mistake Report?',
    answer:
      'Every submitted mistake is logged in your "My Reports" tab and triggers an instant real-time alert directly to the Study Sphere Owner account so it can be reviewed and fixed.',
  },
];

function formatDateTime(ms: number): string {
  if (!ms) return 'Just now';
  try {
    return new Date(ms).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recent';
  }
}

function getStatusStyles(status: HelpReportStatus): { label: string; cls: string } {
  switch (status) {
    case 'reviewing':
      return {
        label: 'Owner Reviewing',
        cls: 'border-amber-500/40 bg-amber-500/12 text-amber-700 dark:text-amber-300',
      };
    case 'resolved':
      return {
        label: 'Fixed / Resolved',
        cls: 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
      };
    case 'dismissed':
      return {
        label: 'Closed',
        cls: 'border-slate-400/40 bg-slate-500/10 text-slate-600 dark:text-slate-300',
      };
    default:
      return {
        label: 'Open · Sent to Owner',
        cls: 'border-rose-500/40 bg-rose-500/12 text-rose-700 dark:text-rose-300',
      };
  }
}

export const HelpBoxModal: React.FC<HelpBoxModalProps> = ({
  open,
  initialTab = 'report',
  currentSection,
  profile,
  isDemoMode,
  isOwner,
  myReports,
  ownerReports,
  onReportSubmitted,
  onReportUpdated,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<HelpBoxTab>(initialTab);
  const [category, setCategory] = useState<HelpReportCategory>('ai_mistake');
  const [severity, setSeverity] = useState<HelpReportSeverity>('medium');
  const [section, setSection] = useState<string>(currentSection || 'dashboard');
  const [subject, setSubject] = useState<string>(profile.subjects[0] || '');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [lastSubmittedMailto, setLastSubmittedMailto] = useState<string | null>(null);

  // Owner Inbox triage state
  const [inboxFilter, setInboxFilter] = useState<'all' | HelpReportStatus>('all');
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [busyReportId, setBusyReportId] = useState<string | null>(null);
  const [emailAlertStatus, setEmailAlertStatus] = useState<{
    configured: boolean;
    provider: string;
    targetEmail: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setActiveTab(initialTab === 'owner_inbox' && !isOwner ? 'report' : initialTab);
    setSection(currentSection || 'dashboard');
    setErrorMsg(null);
    setSuccessMsg(null);
    setLastSubmittedMailto(null);
    if (isOwner) {
      void fetch('/api/help-reports/email-status')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d && typeof d.configured === 'boolean') setEmailAlertStatus(d);
        })
        .catch(() => undefined);
    }
  }, [open, initialTab, currentSection, isOwner]);

  const openOwnerCount = useMemo(
    () => ownerReports.filter((r) => r.status === 'open' || r.status === 'reviewing').length,
    [ownerReports]
  );

  const filteredOwnerReports = useMemo(() => {
    if (inboxFilter === 'all') return ownerReports;
    return ownerReports.filter((r) => r.status === inboxFilter);
  }, [ownerReports, inboxFilter]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const created = await submitHelpMistakeReport({
        profile,
        isDemoMode,
        category,
        severity,
        section,
        subject,
        title,
        description,
        contextNote: `Board: ${profile.board} | Class ${profile.classLevel} | Lang: ${profile.preferredLanguage} | Role: ${profile.role}`,
      });
      setTitle('');
      setDescription('');
      const emailSent = Boolean(created.emailAlert?.emailed);
      setLastSubmittedMailto(emailSent ? null : buildOwnerMailtoUrl(created));
      setSuccessMsg(
        emailSent
          ? `Report submitted! The Study Sphere Owner has been notified in real time and emailed at ${created.emailAlert?.targetEmail || OWNER_EMAIL}.`
          : `Report submitted to the Owner Inbox in real time. Automated email requires RESEND_API_KEY in server secrets, or tap "Send via Email" below to email ${OWNER_EMAIL}.`
      );
      onReportSubmitted?.(created);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not send report. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTriage = async (report: HelpMistakeReport, status: HelpReportStatus) => {
    if (!isOwner) return;
    setBusyReportId(report.id);
    setErrorMsg(null);
    try {
      const note =
        draftNotes[report.id] !== undefined
          ? draftNotes[report.id]
          : report.ownerNotes || '';
      await updateHelpMistakeReportStatus({
        reportId: report.id,
        status,
        ownerNotes: note,
        ownerUid: profile.uid,
        isDemoMode,
      });
      onReportUpdated?.();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to update report status.'
      );
    } finally {
      setBusyReportId(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Study Sphere Help Box and Mistake Reporting"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-3xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <LifeBuoy className="w-5 h-5 text-indigo-500 shrink-0" />
              <span>Study Sphere Help Box</span>
              {isOwner && (
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/12 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                  <Crown className="w-3 h-3" />
                  Owner
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Need help or spotted a mistake in an AI answer, video, or exam? Report it directly to the Study Sphere Owner.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Help Box"
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar bg-white dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setActiveTab('report')}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
              activeTab === 'report'
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Report a Mistake
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
              activeTab === 'guide'
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Help &amp; Quick Guide
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('my_reports')}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
              activeTab === 'my_reports'
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            My Reports
            {myReports.length > 0 && (
              <span className="ml-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-1.5 py-0.5 text-[10px] font-bold tabular-nums">
                {myReports.length}
              </span>
            )}
          </button>

          {isOwner && (
            <button
              type="button"
              onClick={() => setActiveTab('owner_inbox')}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                activeTab === 'owner_inbox'
                  ? 'border-amber-500 bg-amber-600 text-white'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200 hover:bg-amber-500/20'
              }`}
            >
              <Inbox className="w-3.5 h-3.5" />
              Owner Mistake Inbox
              {openOwnerCount > 0 && (
                <span className="ml-0.5 rounded-full bg-red-600 text-white px-1.5 py-0.5 text-[10px] font-bold tabular-nums">
                  {openOwnerCount}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2 min-w-0 flex-1">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {lastSubmittedMailto && (
                  <a
                    href={lastSubmittedMailto}
                    className="rounded-lg border border-emerald-600/40 bg-emerald-600 text-white px-2.5 py-1 text-[11px] font-semibold hover:bg-emerald-700 transition-colors"
                  >
                    Send via Email
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab('my_reports')}
                  className="shrink-0 underline font-semibold cursor-pointer"
                >
                  View status
                </button>
              </div>
            </div>
          )}

          {activeTab === 'report' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  What kind of mistake or help do you want to report?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CATEGORY_OPTIONS.map((opt) => {
                    const selected = category === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCategory(opt.id)}
                        className={`text-left rounded-xl border px-3 py-2.5 transition-colors cursor-pointer ${
                          selected
                            ? 'border-indigo-500 bg-indigo-500/12 text-slate-900 dark:text-white'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {opt.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    App Section
                  </label>
                  <select
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-800 dark:text-slate-100"
                  >
                    {SECTION_LABELS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Subject / Topic (optional)
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Science · Light"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Priority
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as HelpReportSeverity)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-800 dark:text-slate-100"
                  >
                    <option value="low">Low — Minor typo or idea</option>
                    <option value="medium">Medium — Wrong detail or display issue</option>
                    <option value="high">High — Urgent error / broken feature</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Short Summary Title
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={160}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Example: Concave mirror sign convention was reversed in quiz Q3"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Describe the mistake or help needed
                </label>
                <textarea
                  required
                  minLength={5}
                  maxLength={2000}
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell the Owner exactly what you saw and what it should be..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Auto-context attached: {profile.board} · Class {profile.classLevel} · {profile.preferredLanguage}
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[40px] inline-flex items-center justify-center gap-2 rounded-xl ss-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? 'Sending Alert...' : 'Send Report to Owner'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'guide' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {QUICK_FAQS.map((item) => (
                  <div
                    key={item.question}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5"
                  >
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      <BookOpen className="w-3.5 h-3.5" />
                      {item.audience}
                    </span>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.question}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-700 dark:text-slate-200">
                    Spot a wrong formula, off-topic video, or bug? Report it in 10 seconds and the Study Sphere Owner gets notified immediately.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('report')}
                  className="min-h-[38px] shrink-0 rounded-xl ss-btn-primary px-4 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  Report a Mistake
                </button>
              </div>
            </div>
          )}

          {activeTab === 'my_reports' && (
            <div className="space-y-3">
              {myReports.length === 0 ? (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-2">
                  <ShieldCheck className="w-8 h-8 text-emerald-500 mx-auto" />
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    You have not submitted any mistake reports yet.
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    If you ever spot an error anywhere in Study Sphere, report it and track the Owner’s fix status here.
                  </p>
                </div>
              ) : (
                myReports.map((rep) => {
                  const st = getStatusStyles(rep.status);
                  return (
                    <div
                      key={rep.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${st.cls}`}>
                          {st.label}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatDateTime(rep.createdAtMs)}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {rep.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {rep.description}
                      </p>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap gap-3">
                        <span>Area: {rep.section}</span>
                        {rep.subject && <span>Subject: {rep.subject}</span>}
                        <span>Priority: {rep.severity}</span>
                      </div>
                      {rep.ownerNotes && (
                        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-200">
                          <span className="font-semibold">Owner Reply: </span>
                          {rep.ownerNotes}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'owner_inbox' && isOwner && (
            <div className="space-y-4">
              {emailAlertStatus && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 ${
                    emailAlertStatus.configured
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                      : 'border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                  }`}
                >
                  <span>
                    {emailAlertStatus.configured
                      ? `Live email alerts active (${emailAlertStatus.provider}) → ${emailAlertStatus.targetEmail}`
                      : `Email alerts awaiting secret setup: add RESEND_API_KEY in Settings → Secrets to auto-email ${emailAlertStatus.targetEmail}.`}
                  </span>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['all', 'open', 'reviewing', 'resolved', 'dismissed'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setInboxFilter(status)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold capitalize cursor-pointer ${
                        inboxFilter === status
                          ? 'border-indigo-500 bg-indigo-600 text-white'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {filteredOwnerReports.length} report{filteredOwnerReports.length === 1 ? '' : 's'}
                </span>
              </div>

              {filteredOwnerReports.length === 0 ? (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Zero reports in this filter
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Whenever any student, teacher, or parent spots a mistake anywhere in Study Sphere, it arrives here with an instant notification.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredOwnerReports.map((rep) => {
                    const st = getStatusStyles(rep.status);
                    const isBusy = busyReportId === rep.id;
                    const noteValue =
                      draftNotes[rep.id] !== undefined
                        ? draftNotes[rep.id]
                        : rep.ownerNotes || '';
                    return (
                      <div
                        key={rep.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${st.cls}`}>
                              {st.label}
                            </span>
                            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                              {rep.reporterName} ({rep.reporterRole})
                            </span>
                            {rep.severity === 'high' && (
                              <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                                HIGH PRIORITY
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                            {formatDateTime(rep.createdAtMs)}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            {rep.title}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                            {rep.description}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                            Section: {rep.section}
                            {rep.subject ? ` · Subject: ${rep.subject}` : ''}
                            {rep.reporterBoard ? ` · ${rep.reporterBoard}` : ''}
                            {rep.reporterClass ? ` · Class ${rep.reporterClass}` : ''}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                          <input
                            type="text"
                            maxLength={1000}
                            value={noteValue}
                            onChange={(e) =>
                              setDraftNotes((prev) => ({
                                ...prev,
                                [rep.id]: e.target.value,
                              }))
                            }
                            placeholder="Write an Owner note / fix update visible to the reporter..."
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleTriage(rep, 'reviewing')}
                              className="min-h-[34px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-800 dark:text-amber-200 hover:bg-amber-500/20 cursor-pointer disabled:opacity-50"
                            >
                              Mark Reviewing
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleTriage(rep, 'resolved')}
                              className="min-h-[34px] rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                            >
                              Mark Fixed / Resolved
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleTriage(rep, 'dismissed')}
                              className="min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                            >
                              Dismiss
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
