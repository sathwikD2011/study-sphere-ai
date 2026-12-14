import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Copy,
  Download,
  FileCheck2,
  Flame,
  GraduationCap,
  KeyRound,
  Link2,
  Megaphone,
  School as SchoolIcon,
  Search,
  Shield,
  Sparkles,
  TrendingUp,
  Unlink,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { getSubjectsForBoardAndClass } from '../../data/verifiedSyllabi';
import { publishSchoolAnnouncement } from '../../lib/firestoreService';
import { UserAvatar } from '../UserAvatar';
import type {
  ClassLevel,
  ExamRecord,
  PublicProfile,
  SchoolAnnouncement,
  SchoolMember,
  SchoolSubmission,
  StudentProgressSummary,
  StudyPlanItem,
  UserProfile,
} from '../../types/studySphere';

const ALL_CLASSES: ClassLevel[] = ['6', '7', '8', '9', '10', '11', '12'];
const SECTION_OPTIONS = ['A', 'B', 'C', 'D'];

interface TeacherPortalPanelProps {
  profile: UserProfile;
  isDemoMode: boolean;
  members: SchoolMember[];
  announcements: SchoolAnnouncement[];
  submissions: SchoolSubmission[];
  leaderboard: PublicProfile[];
  studentSummaries: StudentProgressSummary[];
  onUpdateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  onApproveMember?: (memberUid: string, status: 'approved' | 'rejected') => Promise<void>;
  onReviewSubmission?: (
    submissionId: string,
    teacherMarks: number,
    teacherFeedback: string
  ) => Promise<void>;
  onAnnouncementPublished?: (announcement: {
    title: string;
    body: string;
    type: string;
    subject?: string;
    classLevel?: string;
  }) => void;
  onRefreshCommunity: () => Promise<void>;
}

export const TeacherPortalPanel: React.FC<TeacherPortalPanelProps> = ({
  profile,
  isDemoMode,
  members,
  announcements,
  submissions,
  leaderboard,
  studentSummaries,
  onUpdateProfile,
  onApproveMember,
  onReviewSubmission,
  onAnnouncementPublished,
  onRefreshCommunity,
}) => {
  const isTeacherOrAdmin = profile.role === 'teacher' || profile.role === 'school_admin';
  const [selectedClasses, setSelectedClasses] = useState<ClassLevel[]>(() =>
    profile.teachingClasses && profile.teachingClasses.length > 0
      ? profile.teachingClasses
      : [profile.classLevel || '10']
  );
  const [selectedSections, setSelectedSections] = useState<string[]>(() =>
    profile.teachingSections && profile.teachingSections.length > 0
      ? profile.teachingSections
      : [profile.section || 'A', 'B']
  );
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(() =>
    profile.teachingSubjects && profile.teachingSubjects.length > 0
      ? profile.teachingSubjects
      : profile.subjects.slice(0, 4)
  );
  const [savingClasses, setSavingClasses] = useState(false);

  const [filterClass, setFilterClass] = useState<string>('all_taught');
  const [filterSection, setFilterSection] = useState<string>('ALL');
  const [studentQuery, setStudentQuery] = useState('');
  const [expandedStudentUid, setExpandedStudentUid] = useState<string | null>(null);

  // Announcement form state (targets any class the teacher teaches)
  const [annType, setAnnType] = useState<'announcement' | 'assignment' | 'assessment'>('assignment');
  const [annClass, setAnnClass] = useState<ClassLevel>(() => selectedClasses[0] || profile.classLevel || '10');
  const [annSection, setAnnSection] = useState<string>('ALL');
  const [annSubject, setAnnSubject] = useState<string>(() => selectedSubjects[0] || profile.subjects[0] || 'Science');
  const [annDueDate, setAnnDueDate] = useState<string>('');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [publishingAnn, setPublishingAnn] = useState(false);

  // Submission grading drafts
  const [marksDrafts, setMarksDrafts] = useState<Record<string, string>>({});
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});
  const [savingSubId, setSavingSubId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<{ tone: 'info' | 'error'; text: string } | null>(null);

  const subjectChoices = useMemo(() => {
    const primary = selectedClasses[0] || profile.classLevel || '10';
    return Array.from(
      new Set([
        ...getSubjectsForBoardAndClass(profile.board, primary),
        ...profile.subjects,
        ...selectedSubjects,
      ])
    ).slice(0, 14);
  }, [profile.board, profile.classLevel, profile.subjects, selectedClasses, selectedSubjects]);

  const toggleClass = (cls: ClassLevel) => {
    setSelectedClasses((prev) => {
      if (prev.includes(cls)) {
        return prev.length > 1 ? prev.filter((c) => c !== cls) : prev;
      }
      return [...prev, cls].sort((a, b) => Number(a) - Number(b));
    });
  };

  const toggleSection = (sec: string) => {
    setSelectedSections((prev) => {
      if (prev.includes(sec)) {
        return prev.length > 1 ? prev.filter((s) => s !== sec) : prev;
      }
      return [...prev, sec];
    });
  };

  const toggleSubject = (subj: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subj)
        ? prev.length > 1
          ? prev.filter((s) => s !== subj)
          : prev
        : [...prev, subj].slice(0, 14)
    );
  };

  const handleSaveTeachingSetup = async () => {
    setSavingClasses(true);
    setActionNotice(null);
    try {
      await onUpdateProfile({
        teachingClasses: selectedClasses,
        teachingSections: selectedSections,
        teachingSubjects: selectedSubjects,
        classLevel: selectedClasses[0] || profile.classLevel,
      });
      if (!selectedClasses.includes(annClass)) {
        setAnnClass(selectedClasses[0] || '10');
      }
      setActionNotice({
        tone: 'info',
        text: `Saved teaching assignment: Classes ${selectedClasses.join(', ')} · Sections ${selectedSections.join(', ')} (${selectedSubjects.slice(0, 3).join(', ')}).`,
      });
    } catch (err) {
      setActionNotice({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Unable to save teaching classes.',
      });
    } finally {
      setSavingClasses(false);
    }
  };

  // Merge full StudentProgressSummary docs with approved school student members & leaderboard peers
  // so teachers see EVERY student even before a student takes their first exam.
  const unifiedStudents = useMemo(() => {
    const byUid = new Map<string, StudentProgressSummary>();
    for (const s of studentSummaries) {
      byUid.set(s.uid, s);
    }

    const peerMap = new Map(leaderboard.map((p) => [p.uid, p]));
    for (const m of members) {
      if (m.role !== 'student' || m.status !== 'approved') continue;
      if (byUid.has(m.uid)) continue;
      const peer = peerMap.get(m.uid);
      byUid.set(m.uid, {
        uid: m.uid,
        displayName: m.displayName || peer?.displayName || 'Student',
        nickname: peer?.nickname,
        avatarDataUrl: peer?.avatarDataUrl,
        avatarConfig: peer?.avatarConfig,
        schoolId: m.schoolId || profile.schoolId || '',
        schoolName: profile.schoolName,
        board: peer?.board || profile.board,
        classLevel: m.classLevel || peer?.classLevel || '10',
        section: m.section || peer?.section || 'A',
        academicYear: m.academicYear || profile.academicYear,
        xp: peer?.xp ?? 0,
        level: peer?.level ?? 1,
        streakDays: peer?.streakDays ?? 0,
        syllabusCompletedCount: 0,
        syllabusTotalCount: 0,
        syllabusPct: 0,
        completedGoalsCount: 0,
        totalGoalsCount: 0,
        examsEvaluatedCount: 0,
        avgExamPercentage: 0,
        recentExams: [],
        subjectMastery: [],
        weakSubjects: [],
        weakConcepts: [],
        badgesCount: peer?.badgesCount ?? 0,
        parentConsent: true,
        teacherShareEnabled: true,
      });
    }

    return Array.from(byUid.values()).sort((a, b) => {
      const clsDiff = Number(b.classLevel) - Number(a.classLevel);
      if (clsDiff !== 0) return clsDiff;
      return a.displayName.localeCompare(b.displayName);
    });
  }, [studentSummaries, members, leaderboard, profile]);

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    return unifiedStudents.filter((st) => {
      if (filterClass === 'all_taught') {
        if (!selectedClasses.includes(st.classLevel as ClassLevel)) return false;
      } else if (filterClass !== 'ALL' && st.classLevel !== filterClass) {
        return false;
      }
      if (filterSection !== 'ALL' && (st.section || 'A').toUpperCase() !== filterSection) {
        return false;
      }
      if (q) {
        const hay = `${st.displayName} ${st.nickname || ''} ${st.classLevel} ${st.section} ${st.weakSubjects.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [unifiedStudents, filterClass, filterSection, selectedClasses, studentQuery]);

  const pendingJoinRequests = useMemo(
    () =>
      members.filter(
        (m) =>
          m.status === 'pending' &&
          (selectedClasses.includes(m.classLevel as ClassLevel) || filterClass === 'ALL')
      ),
    [members, selectedClasses, filterClass]
  );

  const visibleSubmissions = useMemo(
    () =>
      submissions.filter((s) =>
        filterClass === 'all_taught'
          ? selectedClasses.includes(s.classLevel as ClassLevel)
          : filterClass === 'ALL' || s.classLevel === filterClass
      ),
    [submissions, filterClass, selectedClasses]
  );

  const kpis = useMemo(() => {
    const count = filteredStudents.length;
    const avgSyllabus =
      count > 0 ? Math.round(filteredStudents.reduce((a, s) => a + s.syllabusPct, 0) / count) : 0;
    const examStudents = filteredStudents.filter((s) => s.examsEvaluatedCount > 0);
    const avgScore =
      examStudents.length > 0
        ? Math.round(examStudents.reduce((a, s) => a + s.avgExamPercentage, 0) / examStudents.length)
        : 0;
    const attentionCount = filteredStudents.filter((s) => s.weakSubjects.length > 0).length;
    const pendingSubs = visibleSubmissions.filter((s) => s.status === 'pending_review').length;
    return { count, avgSyllabus, avgScore, attentionCount, pendingSubs };
  }, [filteredStudents, visibleSubmissions]);

  const handlePublishTargetedAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) {
      setActionNotice({ tone: 'error', text: 'Enter both a title and clear instructions for your class.' });
      return;
    }
    if (!isTeacherOrAdmin) {
      setActionNotice({
        tone: 'error',
        text: isDemoMode
          ? 'Switch to Teacher Preview above to publish classroom announcements.'
          : 'Publishing class announcements requires a Teacher account.',
      });
      return;
    }
    if (isDemoMode) {
      setActionNotice({
        tone: 'info',
        text: `Demo Preview: Published "${annTitle.trim()}" to Class ${annClass}${annSection === 'ALL' ? ' (All Sections)' : ` Section ${annSection}`}.`,
      });
      setAnnTitle('');
      setAnnBody('');
      return;
    }
    if (!profile.schoolId) {
      setActionNotice({
        tone: 'error',
        text: 'Select or register your school in the All-India Schools Directory above before publishing.',
      });
      return;
    }
    setPublishingAnn(true);
    setActionNotice(null);
    try {
      const targetSec = annSection === 'ALL' ? 'ALL' : annSection;
      await publishSchoolAnnouncement(profile.schoolId, {
        schoolId: profile.schoolId,
        title: annTitle.trim(),
        body: annBody.trim(),
        type: annType,
        subject: annSubject,
        classLevel: annClass,
        section: targetSec,
        dueDate: annDueDate || undefined,
        authorId: profile.uid,
        authorName: profile.displayName,
      });
      onAnnouncementPublished?.({
        title: annTitle.trim(),
        body: annBody.trim(),
        type: annType,
        subject: annSubject,
        classLevel: annClass,
      });
      setAnnTitle('');
      setAnnBody('');
      setActionNotice({
        tone: 'info',
        text: `Published to Class ${annClass}${targetSec === 'ALL' ? ' (All Sections)' : ` Section ${targetSec}`}.`,
      });
      await onRefreshCommunity();
    } catch (err) {
      setActionNotice({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Unable to publish announcement right now.',
      });
    } finally {
      setPublishingAnn(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Student Name',
      'Class',
      'Section',
      'Level',
      'XP',
      'Streak Days',
      'Syllabus %',
      'Goals Done',
      'Total Goals',
      'Exam Avg %',
      'Weak Subjects',
    ];
    const rows = filteredStudents.map((s) => [
      `"${s.displayName.replace(/"/g, '""')}"`,
      s.classLevel,
      s.section || 'A',
      String(s.level),
      String(s.xp),
      String(s.streakDays),
      String(s.syllabusPct),
      String(s.completedGoalsCount),
      String(s.totalGoalsCount),
      String(s.avgExamPercentage),
      `"${s.weakSubjects.join('; ').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `StudySphere_ClassProgress_${selectedClasses.join('-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Teacher Header & Demo Role Switcher */}
      <div className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <GraduationCap className="w-4 h-4" />
              <span>Teacher &amp; Faculty Classroom Workspace</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
              Select Classes Taught &amp; Monitor Every Student
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Choose the classes and sections you teach, inspect syllabus completion and test marks for every learner, grade submissions, and post targeted assignments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isDemoMode && (
              <button
                type="button"
                onClick={() =>
                  void onUpdateProfile({
                    role: isTeacherOrAdmin ? 'student' : 'teacher',
                  })
                }
                className={`min-h-[38px] px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                  isTeacherOrAdmin
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200'
                    : 'border-indigo-500 bg-indigo-600 text-white hover:bg-indigo-500'
                }`}
              >
                {isTeacherOrAdmin ? 'Teacher Mode Active (Switch to Student)' : 'Preview as Teacher Role'}
              </button>
            )}
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredStudents.length === 0}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {!isTeacherOrAdmin && !isDemoMode && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
            <Shield className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
            <span>
              Your account is registered as <strong>{profile.role}</strong>. Sign in with an account registered as <strong>Teacher</strong> to manage classroom rosters, approve requests, and inspect student progress summaries in your school.
            </span>
          </div>
        )}

        {actionNotice && (
          <div
            role="status"
            className={`rounded-xl border px-4 py-2.5 text-xs flex items-center justify-between gap-2 ${
              actionNotice.tone === 'error'
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
            }`}
          >
            <span>{actionNotice.text}</span>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              className="font-semibold hover:underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Teacher Class / Section / Subject Assignment Picker */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-900/60 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Which Classes, Sections &amp; Subjects Do You Teach?
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                School: {profile.schoolName || 'Select or Register a school above to load live classmates'} · Board: {profile.board}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleSaveTeachingSetup()}
              disabled={savingClasses || (!isTeacherOrAdmin && !isDemoMode)}
              className="min-h-[36px] px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-45"
            >
              {savingClasses ? 'Saving...' : 'Save Teaching Classes'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
                Classes Taught (Pick 1–7)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ALL_CLASSES.map((cls) => {
                  const active = selectedClasses.includes(cls);
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => toggleClass(cls)}
                      className={`min-h-[34px] px-3 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'border-indigo-500 bg-indigo-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                      }`}
                    >
                      Class {cls}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
                Sections
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SECTION_OPTIONS.map((sec) => {
                  const active = selectedSections.includes(sec);
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => toggleSection(sec)}
                      className={`min-h-[34px] px-3 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'border-sky-500 bg-sky-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-sky-400'
                      }`}
                    >
                      Sec {sec}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
                Subjects Taught
              </div>
              <div className="flex flex-wrap gap-1.5">
                {subjectChoices.map((subj) => {
                  const active = selectedSubjects.includes(subj);
                  return (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => toggleSubject(subj)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${
                        active
                          ? 'border-emerald-500 bg-emerald-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-emerald-400'
                      }`}
                    >
                      {subj}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* KPI Overview Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/60 p-3.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Students Tracked</div>
            <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
              {kpis.count}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/60 p-3.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Avg Syllabus Done</div>
            <div className="text-2xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400 mt-0.5">
              {kpis.avgSyllabus}%
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/60 p-3.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Avg Test Score</div>
            <div className="text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5">
              {kpis.avgScore}%
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/60 p-3.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Need Extra Support</div>
            <div className="text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400 mt-0.5">
              {kpis.attentionCount}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/60 p-3.5 col-span-2 sm:col-span-1">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Pending Reviews</div>
            <div className="text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400 mt-0.5">
              {kpis.pendingSubs + pendingJoinRequests.length}
            </div>
          </div>
        </div>
      </div>

      {/* Student Roster & Progress Inspector */}
      <div className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-500" />
              Every Student Progress &amp; Mastery Tracker
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Filter by class, section, or student name. Click Inspect Report to view subject-level marks and weak concepts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter students by class"
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium"
            >
              <option value="all_taught">My Classes ({selectedClasses.join(', ')})</option>
              {ALL_CLASSES.map((c) => (
                <option key={c} value={c}>Class {c}</option>
              ))}
              <option value="ALL">All School Classes</option>
            </select>

            <select
              aria-label="Filter students by section"
              value={filterSection}
              onChange={(e) => setFilterSection(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium"
            >
              <option value="ALL">All Sections</option>
              {SECTION_OPTIONS.map((sec) => (
                <option key={sec} value={sec}>Section {sec}</option>
              ))}
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
                placeholder="Search student..."
                className="w-44 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
          </div>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-2">
            <SchoolIcon className="w-8 h-8 text-slate-400 mx-auto" />
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              No students matched Classes {selectedClasses.join(', ')}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Ensure you selected your school above and saved your classes taught. Students who join your school and open their workspace automatically sync their progress here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredStudents.map((st) => {
              const isExpanded = expandedStudentUid === st.uid;
              const needsSupport = st.weakSubjects.length > 0 || (st.examsEvaluatedCount > 0 && st.avgExamPercentage < 60);
              const goalsPct = st.totalGoalsCount > 0 ? Math.round((st.completedGoalsCount / st.totalGoalsCount) * 100) : 0;

              return (
                <div
                  key={st.uid}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 p-4 transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <UserAvatar
                        name={st.displayName}
                        avatarDataUrl={st.avatarDataUrl}
                        avatarConfig={st.avatarConfig}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                            {st.displayName}
                          </span>
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Class {st.classLevel} · Sec {st.section || 'A'}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                          <span>Level {st.level} · {st.xp} XP</span>
                          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                            <Flame className="w-3.5 h-3.5" />
                            {st.streakDays}d streak
                          </span>
                          {needsSupport ? (
                            <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Needs support{st.weakSubjects.length ? `: ${st.weakSubjects.slice(0, 2).join(', ')}` : ''}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              On Track
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 sm:flex sm:items-center gap-4 sm:gap-6 shrink-0">
                      <div>
                        <div className="text-[10px] uppercase tracking-wide text-slate-500">Syllabus</div>
                        <div className="text-sm font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                          {st.syllabusPct}%
                        </div>
                        <div className="text-[10px] text-slate-400 tabular-nums">
                          {st.syllabusCompletedCount}/{st.syllabusTotalCount} ch
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-wide text-slate-500">Goals</div>
                        <div className="text-sm font-bold tabular-nums text-sky-600 dark:text-sky-400">
                          {st.completedGoalsCount}/{st.totalGoalsCount}
                        </div>
                        <div className="text-[10px] text-slate-400 tabular-nums">{goalsPct}% done</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-wide text-slate-500">Exam Avg</div>
                        <div className="text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                          {st.examsEvaluatedCount > 0 ? `${st.avgExamPercentage}%` : '—'}
                        </div>
                        <div className="text-[10px] text-slate-400 tabular-nums">
                          {st.examsEvaluatedCount} exam{st.examsEvaluatedCount === 1 ? '' : 's'}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setExpandedStudentUid(isExpanded ? null : st.uid)}
                        className="col-span-3 sm:col-span-1 min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide Report' : 'Inspect Report'}</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* Subject Mastery Breakdown */}
                      <div className="space-y-2.5">
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                          <BookOpenCheck className="w-3.5 h-3.5 text-indigo-500" />
                          Subject Mastery Breakdown
                        </div>
                        {st.subjectMastery.length === 0 ? (
                          <p className="text-xs text-slate-500">
                            No subject progress recorded yet.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {st.subjectMastery.map((sm) => (
                              <div key={sm.subject} className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-medium text-slate-800 dark:text-slate-200">
                                    {sm.subject}
                                  </span>
                                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                                    {sm.completedChapters}/{sm.totalChapters} ch · {sm.examsCount > 0 ? `Exam ${sm.avgExamPct}%` : 'No exam'} ·{' '}
                                    <strong
                                      className={
                                        sm.status === 'strong'
                                          ? 'text-emerald-600 dark:text-emerald-400'
                                          : sm.status === 'needs_attention'
                                            ? 'text-rose-600 dark:text-rose-400'
                                            : 'text-sky-600 dark:text-sky-400'
                                      }
                                    >
                                      {sm.masteryPct}%
                                    </strong>
                                  </span>
                                </div>
                                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      sm.status === 'strong'
                                        ? 'bg-emerald-500'
                                        : sm.status === 'needs_attention'
                                          ? 'bg-rose-500'
                                          : 'bg-indigo-500'
                                    }`}
                                    style={{ width: `${Math.max(4, sm.masteryPct)}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Recent Exams & Weak Concepts */}
                      <div className="space-y-3">
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                          <ClipboardCheck className="w-3.5 h-3.5 text-emerald-500" />
                          Recent Evaluated Tests &amp; Weak Areas
                        </div>
                        {st.recentExams.length > 0 ? (
                          <div className="space-y-1.5">
                            {st.recentExams.map((ex) => (
                              <div
                                key={ex.examId}
                                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-3 py-2 text-xs flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0 truncate">
                                  <span className="font-semibold text-slate-800 dark:text-slate-100">{ex.subject}</span>
                                  {ex.paperTitle ? ` · ${ex.paperTitle}` : ''}
                                </div>
                                <span className="font-mono font-bold tabular-nums shrink-0 text-emerald-600 dark:text-emerald-400">
                                  {ex.provisionalMarks}/{ex.totalMarks} ({ex.percentage}%)
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500">No evaluated exams recorded yet.</p>
                        )}

                        {st.weakConcepts.length > 0 && (
                          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs space-y-1">
                            <div className="font-semibold text-rose-700 dark:text-rose-300">
                              Weak Concepts Flagged for Revision
                            </div>
                            <ul className="list-disc pl-4 text-rose-700/90 dark:text-rose-200/90 space-y-0.5">
                              {st.weakConcepts.map((wc) => (
                                <li key={wc}>{wc}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Publish Announcement / Assignment + Pending Approvals + Exam Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-indigo-500" />
              Publish Targeted Assignment or Notice
            </h3>
            <span className="text-xs text-slate-500">{announcements.length} active</span>
          </div>

          <form onSubmit={handlePublishTargetedAnnouncement} className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Type</label>
                <select
                  value={annType}
                  onChange={(e) => setAnnType(e.target.value as 'announcement' | 'assignment' | 'assessment')}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs"
                >
                  <option value="assignment">Assignment</option>
                  <option value="assessment">Assessment</option>
                  <option value="announcement">Announcement</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Target Class</label>
                <select
                  value={annClass}
                  onChange={(e) => setAnnClass(e.target.value as ClassLevel)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs"
                >
                  {selectedClasses.map((c) => (
                    <option key={c} value={c}>Class {c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Section</label>
                <select
                  value={annSection}
                  onChange={(e) => setAnnSection(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs"
                >
                  <option value="ALL">All Sections</option>
                  {SECTION_OPTIONS.map((sec) => (
                    <option key={sec} value={sec}>Section {sec}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Subject</label>
                <select
                  value={annSubject}
                  onChange={(e) => setAnnSubject(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs"
                >
                  {subjectChoices.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-slate-500 mb-1">Title</label>
                <input
                  type="text"
                  maxLength={140}
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="e.g. Friday Ray Diagrams & Numerical Check"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Due Date (Optional)</label>
                <input
                  type="date"
                  value={annDueDate}
                  onChange={(e) => setAnnDueDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Instructions for Students</label>
              <textarea
                rows={2}
                maxLength={2000}
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder="Write chapter goals, test guidelines, or homework steps..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={publishingAnn || (!isTeacherOrAdmin && !isDemoMode)}
              className="min-h-[38px] px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-45"
            >
              {publishingAnn ? 'Publishing...' : `Publish to Class ${annClass}${annSection === 'ALL' ? '' : annSection}`}
            </button>
          </form>
        </div>

        {/* Pending Student Join Requests */}
        <div className="lg:col-span-5 ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-500" />
            Pending Join Requests ({pendingJoinRequests.length})
          </h3>
          {pendingJoinRequests.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All join requests for your classes have been reviewed.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {pendingJoinRequests.map((reqMember) => (
                <div
                  key={reqMember.uid}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 dark:text-white truncate">
                      {reqMember.displayName}
                    </div>
                    <div className="text-slate-500 capitalize">
                      {reqMember.role} · Class {reqMember.classLevel} {reqMember.section}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={!isTeacherOrAdmin && !isDemoMode}
                      onClick={() => void onApproveMember?.(reqMember.uid, 'approved')}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer disabled:opacity-40"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={!isTeacherOrAdmin && !isDemoMode}
                      onClick={() => void onApproveMember?.(reqMember.uid, 'rejected')}
                      className="px-2 py-1.5 rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 font-semibold cursor-pointer disabled:opacity-40"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Submitted Student Exams Verification & Teacher Feedback */}
      <div className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-indigo-500" />
              Student Exam Submissions for Teacher Review ({visibleSubmissions.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verify provisional AI marks and add final teacher comments for students in your selected classes.
            </p>
          </div>
        </div>

        {visibleSubmissions.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No student exam papers have been shared to your classes yet. Students can tap "Share with School Teacher" from any evaluated exam report.
          </p>
        ) : (
          <div className="space-y-3">
            {visibleSubmissions.map((sub) => {
              const draftMarks = marksDrafts[sub.id] ?? String(sub.teacherMarks ?? sub.provisionalMarks);
              const draftFeedback = feedbackDrafts[sub.id] ?? (sub.teacherFeedback || '');
              const isReviewed = sub.status === 'reviewed';
              return (
                <div
                  key={sub.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        {sub.studentName}
                      </span>{' '}
                      <span className="text-slate-500">
                        · Class {sub.classLevel}{sub.section} · {sub.subject}
                        {sub.chapters?.length ? ` (${sub.chapters.join(', ')})` : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs tabular-nums">
                      <span className="text-slate-600 dark:text-slate-300">
                        Provisional AI: <strong>{sub.provisionalMarks}/{sub.totalMarks}</strong>
                      </span>
                      {isReviewed ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Reviewed ({sub.teacherMarks}/{sub.totalMarks})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                          <TrendingUp className="w-3.5 h-3.5" />
                          Pending Teacher Review
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Final Marks (/{sub.totalMarks})
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={sub.totalMarks}
                        step="0.5"
                        value={draftMarks}
                        onChange={(e) =>
                          setMarksDrafts((prev) => ({ ...prev, [sub.id]: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-7">
                      <label className="block text-[11px] text-slate-500 mb-1">Teacher Remarks</label>
                      <input
                        type="text"
                        maxLength={300}
                        value={draftFeedback}
                        onChange={(e) =>
                          setFeedbackDrafts((prev) => ({ ...prev, [sub.id]: e.target.value }))
                        }
                        placeholder="e.g. Good derivation steps; double-check mirror sign convention."
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <button
                        type="button"
                        disabled={savingSubId === sub.id || (!isTeacherOrAdmin && !isDemoMode)}
                        onClick={async () => {
                          if (!onReviewSubmission) return;
                          setSavingSubId(sub.id);
                          try {
                            await onReviewSubmission(
                              sub.id,
                              Math.min(sub.totalMarks, Math.max(0, Number(draftMarks) || 0)),
                              draftFeedback || 'Verified by faculty.'
                            );
                            setActionNotice({
                              tone: 'info',
                              text: `Saved teacher grade for ${sub.studentName} (${sub.subject}).`,
                            });
                          } catch (err) {
                            setActionNotice({
                              tone: 'error',
                              text: err instanceof Error ? err.message : 'Unable to save review.',
                            });
                          } finally {
                            setSavingSubId(null);
                          }
                        }}
                        className="w-full min-h-[34px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-45"
                      >
                        {savingSubId === sub.id ? 'Saving...' : isReviewed ? 'Update Review' : 'Approve & Save'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

interface ParentPortalPanelProps {
  profile: UserProfile;
  isDemoMode: boolean;
  exams: ExamRecord[];
  studyPlans: StudyPlanItem[];
  announcements: SchoolAnnouncement[];
  linkedChildren: StudentProgressSummary[];
  linkedChildAnnouncements: Record<string, SchoolAnnouncement[]>;
  onUpdateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  onLinkChildByCode?: (code: string) => Promise<StudentProgressSummary | null>;
  onUnlinkChild?: (childUid: string) => Promise<void>;
}

export const ParentPortalPanel: React.FC<ParentPortalPanelProps> = ({
  profile,
  isDemoMode,
  exams,
  studyPlans,
  announcements,
  linkedChildren,
  linkedChildAnnouncements,
  onUpdateProfile,
  onLinkChildByCode,
  onUnlinkChild,
}) => {
  const [connectCodeInput, setConnectCodeInput] = useState('');
  const [linking, setLinking] = useState(false);
  const [selectedChildUid, setSelectedChildUid] = useState<string>(
    () => linkedChildren[0]?.uid || ''
  );
  const [copiedCode, setCopiedCode] = useState(false);
  const [parentNotice, setParentNotice] = useState<{ tone: 'info' | 'error'; text: string } | null>(
    null
  );

  const isParentRole = profile.role === 'parent';

  const activeChild: StudentProgressSummary | null = useMemo(() => {
    if (linkedChildren.length > 0) {
      return linkedChildren.find((c) => c.uid === selectedChildUid) || linkedChildren[0];
    }
    return null;
  }, [linkedChildren, selectedChildUid]);

  const activeAnnouncements = useMemo(() => {
    if (!activeChild) return [];
    const pool = linkedChildAnnouncements[activeChild.schoolId] || announcements;
    return pool.filter(
      (a) =>
        (!a.classLevel || a.classLevel === activeChild.classLevel) &&
        (!a.section || a.section === 'ALL' || a.section === activeChild.section)
    );
  }, [activeChild, linkedChildAnnouncements, announcements]);

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onLinkChildByCode || !connectCodeInput.trim()) return;
    setLinking(true);
    setParentNotice(null);
    try {
      const child = await onLinkChildByCode(connectCodeInput.trim());
      setConnectCodeInput('');
      if (child) {
        setSelectedChildUid(child.uid);
        setParentNotice({
          tone: 'info',
          text: `Connected to ${child.displayName} (Class ${child.classLevel} · Section ${child.section}).`,
        });
      }
    } catch (err) {
      setParentNotice({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Unable to link child right now.',
      });
    } finally {
      setLinking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <Shield className="w-4 h-4" />
              <span>Parent &amp; Guardian Progress Portal</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
              Track Your Child&apos;s Academic Mastery Safely
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Connect with your child&apos;s Student Parent Connect Code to view syllabus completion, evaluated marks, weekly goals, and school notices. Private AI Study Companion chats always remain confidential.
            </p>
          </div>

          {isDemoMode && (
            <button
              type="button"
              onClick={() =>
                void onUpdateProfile({
                  role: isParentRole ? 'student' : 'parent',
                })
              }
              className={`min-h-[38px] px-3.5 py-2 rounded-xl border text-xs font-semibold shrink-0 cursor-pointer ${
                isParentRole
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200'
                  : 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-500'
              }`}
            >
              {isParentRole ? 'Parent Mode Active (Switch to Student)' : 'Preview as Parent Role'}
            </button>
          )}
        </div>

        {/* If Student Account: Display Student's Parent Connect Code & Consent Switch */}
        {profile.role === 'student' && (
          <div className="rounded-xl border border-indigo-500/35 bg-indigo-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-indigo-500" />
                Your Parent Connect Code
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Share this code with your parent/guardian so they can link their Parent account and view your study progress.
                {!profile.parentConsent && ' Turn on Parent Consent in Settings to activate linking.'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <code className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-indigo-500/40 font-mono text-sm font-bold tracking-wider text-indigo-700 dark:text-indigo-300">
                {profile.parentLinkCode || 'Generating...'}
              </code>
              {profile.parentLinkCode && (
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(profile.parentLinkCode || '');
                    setCopiedCode(true);
                    window.setTimeout(() => setCopiedCode(false), 1800);
                  }}
                  className="min-h-[36px] inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedCode ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Connect Child Form (available to Parents or Demo Preview) */}
        {(isParentRole || isDemoMode) && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3">
            <form onSubmit={handleLinkSubmit} className="flex flex-col sm:flex-row gap-2.5 sm:items-end">
              <div className="flex-1">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Link a Child Using Their Student Parent Connect Code
                </label>
                <div className="relative">
                  <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={16}
                    value={connectCodeInput}
                    onChange={(e) => setConnectCodeInput(e.target.value.toUpperCase())}
                    placeholder={isDemoMode ? 'Try SS8K4M2P (Ananya) or SSROHN26 (Rohan)' : 'Enter 8-character code e.g. SS8K4M2P'}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm font-mono uppercase"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={linking || connectCodeInput.trim().length < 6}
                className="min-h-[38px] px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-45 shrink-0"
              >
                {linking ? 'Linking...' : 'Connect Child'}
              </button>
            </form>

            {isDemoMode && (
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span>Quick Demo Codes:</span>
                {['SSAARV26', 'SS8K4M2P', 'SSROHN26'].map((demoCode) => (
                  <button
                    key={demoCode}
                    type="button"
                    onClick={() => setConnectCodeInput(demoCode)}
                    className="font-mono px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 hover:border-emerald-500 cursor-pointer"
                  >
                    {demoCode}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {parentNotice && (
          <div
            role="status"
            className={`rounded-xl border px-4 py-2.5 text-xs flex items-center justify-between gap-2 ${
              parentNotice.tone === 'error'
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
            }`}
          >
            <span>{parentNotice.text}</span>
            <button
              type="button"
              onClick={() => setParentNotice(null)}
              className="font-semibold hover:underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Linked Children Selector Tabs */}
        {linkedChildren.length > 0 && (isParentRole || isDemoMode) && (
          <div className="flex flex-wrap items-center gap-2">
            {linkedChildren.map((child) => {
              const selected = activeChild?.uid === child.uid;
              return (
                <button
                  key={child.uid}
                  type="button"
                  onClick={() => setSelectedChildUid(child.uid)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                    selected
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <UserAvatar
                    name={child.displayName}
                    avatarDataUrl={child.avatarDataUrl}
                    avatarConfig={child.avatarConfig}
                    size="xs"
                  />
                  <span>{child.displayName}</span>
                  <span className="text-[11px] font-normal text-slate-500">
                    Cl {child.classLevel}{child.section}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Child Progress Report (for Parents & Demo Mode) */}
      {(isParentRole || isDemoMode) && activeChild ? (
        <div className="space-y-6">
          <div className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3.5">
                <UserAvatar
                  name={activeChild.displayName}
                  avatarDataUrl={activeChild.avatarDataUrl}
                  avatarConfig={activeChild.avatarConfig}
                  size="lg"
                />
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {activeChild.displayName}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeChild.board} · Class {activeChild.classLevel} · Section {activeChild.section || 'A'}
                    {activeChild.schoolName ? ` · ${activeChild.schoolName}` : ''}
                  </p>
                </div>
              </div>

              {onUnlinkChild && (
                <button
                  type="button"
                  onClick={() => void onUnlinkChild(activeChild.uid)}
                  className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-rose-500/50 hover:text-rose-600 cursor-pointer"
                >
                  <Unlink className="w-3.5 h-3.5" />
                  Unlink Child
                </button>
              )}
            </div>

            {/* 4 Key KPI Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4">
                <div className="text-xs text-slate-500">Syllabus Mastery</div>
                <div className="text-2xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400 mt-1">
                  {activeChild.syllabusPct}%
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                  {activeChild.syllabusCompletedCount} of {activeChild.syllabusTotalCount} chapters
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4">
                <div className="text-xs text-slate-500">Evaluated Exam Avg</div>
                <div className="text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
                  {activeChild.examsEvaluatedCount > 0 ? `${activeChild.avgExamPercentage}%` : '—'}
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                  Across {activeChild.examsEvaluatedCount} exam{activeChild.examsEvaluatedCount === 1 ? '' : 's'}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4">
                <div className="text-xs text-slate-500">Study Goals Completed</div>
                <div className="text-2xl font-bold tabular-nums text-sky-600 dark:text-sky-400 mt-1">
                  {activeChild.completedGoalsCount} / {activeChild.totalGoalsCount}
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                  Planner consistency
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4">
                <div className="text-xs text-slate-500">Streak &amp; Rank</div>
                <div className="text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400 mt-1">
                  {activeChild.streakDays} days
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums mt-0.5 flex items-center gap-1">
                  <Award className="w-3 h-3 text-indigo-500" />
                  Level {activeChild.level} · {activeChild.badgesCount} badges
                </div>
              </div>
            </div>

            {/* Subject-wise Breakdown + Focus Areas */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
              <div className="lg:col-span-7 space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Subject-Wise Performance
                </h4>
                {activeChild.subjectMastery.length === 0 ? (
                  <p className="text-xs text-slate-500">Subject breakdown appears as chapters &amp; quizzes are completed.</p>
                ) : (
                  <div className="space-y-2.5">
                    {activeChild.subjectMastery.map((sm) => (
                      <div
                        key={sm.subject}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/50 p-3 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-900 dark:text-white">{sm.subject}</span>
                          <div className="flex items-center gap-3 tabular-nums">
                            <span className="text-slate-500">
                              {sm.completedChapters}/{sm.totalChapters} chapters ·{' '}
                              {sm.examsCount > 0 ? `Tests ${sm.avgExamPct}%` : 'No tests yet'}
                            </span>
                            {sm.status === 'strong' ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Strong ({sm.masteryPct}%)
                              </span>
                            ) : sm.status === 'needs_attention' ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                Needs Attention ({sm.masteryPct}%)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400">
                                <Sparkles className="w-3.5 h-3.5" />
                                On Track ({sm.masteryPct}%)
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              sm.status === 'strong'
                                ? 'bg-emerald-500'
                                : sm.status === 'needs_attention'
                                  ? 'bg-rose-500'
                                  : 'bg-sky-500'
                            }`}
                            style={{ width: `${Math.max(4, sm.masteryPct)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Recent Exam Marks
                  </h4>
                  {activeChild.recentExams.length === 0 ? (
                    <p className="text-xs text-slate-500">No evaluated examinations yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {activeChild.recentExams.map((ex) => (
                        <div
                          key={ex.examId}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/50 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 dark:text-white truncate">
                              {ex.subject}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {ex.paperTitle || 'Chapter Assessment'} · {ex.date}
                            </div>
                          </div>
                          <div className="text-right font-mono font-bold tabular-nums shrink-0 text-emerald-600 dark:text-emerald-400">
                            {ex.provisionalMarks}/{ex.totalMarks} ({ex.percentage}%)
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {activeChild.weakConcepts.length > 0 && (
                  <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs space-y-1.5">
                    <div className="font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Topics Needing Revision Support
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-amber-900/90 dark:text-amber-100/90">
                      {activeChild.weakConcepts.map((wc) => (
                        <li key={wc}>{wc}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeAnnouncements.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Upcoming Class Notices ({activeAnnouncements.length})
                    </h4>
                    {activeAnnouncements.slice(0, 3).map((ann) => (
                      <div
                        key={ann.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/50 p-3 text-xs space-y-1"
                      >
                        <div className="font-semibold text-slate-900 dark:text-white">{ann.title}</div>
                        <div className="text-[11px] text-slate-500">{ann.body}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : isParentRole ? (
        <div className="ss-glass-panel rounded-2xl p-8 text-center space-y-2.5">
          <KeyRound className="w-8 h-8 text-emerald-500 mx-auto" />
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            No Child Account Linked Yet
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Ask your child to open Profile &amp; Settings (or this Parent Progress tab) on their Study Sphere account, enable Parent Consent, and share their 8-character Parent Connect Code with you.
          </p>
        </div>
      ) : (
        /* Student account quick self-preview of parent summary */
        <div className="ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              What Your Parent Sees (When Linked &amp; Consented)
            </h3>
            <span
              className={`text-xs font-semibold inline-flex items-center gap-1 ${
                profile.parentConsent
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {profile.parentConsent ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Enabled
                </>
              ) : (
                <>
                  <XCircle className="w-3.5 h-3.5" /> Paused in Settings
                </>
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">Completed Study Goals</div>
              <div className="text-2xl font-bold tabular-nums mt-1">
                {studyPlans.filter((t) => t.completed).length} / {studyPlans.length}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">Evaluated Examinations</div>
              <div className="text-2xl font-bold tabular-nums mt-1">
                {exams.filter((e) => e.evaluation || typeof e.percentage === 'number').length}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">Consistency Streak</div>
              <div className="text-2xl font-bold tabular-nums mt-1">{profile.streakDays} days</div>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Privacy Guarantee: Your private AI Study Companion chats are never shown to parents or teachers.
          </p>
        </div>
      )}
    </div>
  );
};
