import React, { useMemo, useState } from 'react';
import {
  Archive,
  BookOpen,
  ExternalLink,
  FileCheck2,
  Filter,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  getPyqPapersForScope,
  getPyqQuestionsForScope,
} from '../../data/pyqDatabase';
import { getSubjectsForBoardAndClass } from '../../data/verifiedSyllabi';
import { getBoardOfficialInfo } from '../../data/boardRegistry';
import { postAiJson } from '../../lib/aiClient';
import { BoardSelect } from '../BoardSelect';
import type {
  AiPracticeQuestion,
  ClassLevel,
  EducationBoard,
  PyqImportanceCategory,
  PyqQuestionType,
  SubjectSyllabus,
  UserProfile,
} from '../../types/studySphere';

interface PyqDashboardViewProps {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  onPracticeInExam: (subject: string, chapters: string[]) => void;
  onExplainConceptVideo: (subject: string, chapter: string, concept: string) => void;
}

const IMPORTANCE_ORDER: PyqImportanceCategory[] = [
  'Very frequently asked',
  'Frequently asked',
  'Occasionally asked',
  'Important concepts with limited appearances',
];

const QUESTION_TYPES: Array<'All' | PyqQuestionType> = [
  'All',
  'MCQ',
  'Short Answer',
  'Long Answer',
  'Definition',
  'Diagram',
  'Numerical',
];

export const PyqDashboardView: React.FC<PyqDashboardViewProps> = ({
  profile,
  syllabi,
  onPracticeInExam,
  onExplainConceptVideo,
}) => {
  const [board, setBoard] = useState<EducationBoard>(profile.board);
  const [classLevel, setClassLevel] = useState<ClassLevel>(profile.classLevel);
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [importanceFilter, setImportanceFilter] = useState<'All' | PyqImportanceCategory>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | PyqQuestionType>('All');
  const [chapterSearch, setChapterSearch] = useState('');
  const [showHistoricalDeleted, setShowHistoricalDeleted] = useState(false);
  const [activeTab, setActiveTab] = useState<'questions' | 'analysis' | 'papers' | 'ai_practice'>('questions');

  const [aiChapterInput, setAiChapterInput] = useState('');
  const [aiSubject, setAiSubject] = useState(profile.subjects[0] || 'Mathematics');
  const [aiQuestionType, setAiQuestionType] = useState<PyqQuestionType>('Long Answer');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiQuestions, setAiQuestions] = useState<AiPracticeQuestion[]>([]);

  const subjectChoices = useMemo(() => {
    const base = getSubjectsForBoardAndClass(board, classLevel);
    return Array.from(new Set([...base, ...profile.subjects]));
  }, [board, classLevel, profile.subjects]);

  const officialPortal = useMemo(() => getBoardOfficialInfo(board), [board]);

  const allPapers = useMemo(
    () =>
      getPyqPapersForScope(
        board,
        classLevel,
        subjectFilter === 'All' ? undefined : subjectFilter
      ),
    [board, classLevel, subjectFilter]
  );

  const previousYearPapers = useMemo(
    () => allPapers.filter((p) => p.paperCategory === 'Previous Year Paper'),
    [allPapers]
  );

  const officialModelPapers = useMemo(
    () => allPapers.filter((p) => p.paperCategory === 'Official Sample / Model Paper'),
    [allPapers]
  );

  const verifiedQuestions = useMemo(() => {
    const raw = getPyqQuestionsForScope(
      board,
      classLevel,
      subjectFilter === 'All' ? undefined : subjectFilter,
      showHistoricalDeleted
    );
    return raw
      .filter((q) => (importanceFilter === 'All' ? true : q.importanceCategory === importanceFilter))
      .filter((q) => (typeFilter === 'All' ? true : q.questionType === typeFilter))
      .filter((q) => {
        if (!chapterSearch.trim()) return true;
        const term = chapterSearch.trim().toLowerCase();
        return (
          q.chapterName.toLowerCase().includes(term) ||
          q.questionSummary.toLowerCase().includes(term) ||
          q.keyConcept.toLowerCase().includes(term)
        );
      })
      .sort((a, b) => b.verifiedAppearances - a.verifiedAppearances);
  }, [board, classLevel, subjectFilter, showHistoricalDeleted, importanceFilter, typeFilter, chapterSearch]);

  // Real frequency breakdown computed strictly from verified question entries (zero fabricated predictions)
  const chapterFrequencyStats = useMemo(() => {
    const activeOnly = getPyqQuestionsForScope(board, classLevel, undefined, false);
    const byChapter = new Map<
      string,
      {
        subject: string;
        chapterName: string;
        questionCount: number;
        totalVerifiedAppearances: number;
        types: Set<string>;
      }
    >();
    for (const q of activeOnly) {
      const key = `${q.subject}__${q.chapterName}`;
      const existing = byChapter.get(key) || {
        subject: q.subject,
        chapterName: q.chapterName,
        questionCount: 0,
        totalVerifiedAppearances: 0,
        types: new Set<string>(),
      };
      existing.questionCount += 1;
      existing.totalVerifiedAppearances += q.verifiedAppearances;
      existing.types.add(q.questionType);
      byChapter.set(key, existing);
    }
    return Array.from(byChapter.values()).sort(
      (a, b) => b.totalVerifiedAppearances - a.totalVerifiedAppearances
    );
  }, [board, classLevel]);

  const handleGenerateAiPractice = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiGenerating(true);
    setAiError(null);
    try {
      const matchedSyl = syllabi.find((s) => s.subject.toLowerCase() === aiSubject.toLowerCase());
      const res = await postAiJson<{ questions: AiPracticeQuestion[] }>('/api/ai/pyq-practice', {
        board,
        classLevel,
        subject: aiSubject,
        chapterName: aiChapterInput.trim() || `${aiSubject} Core Chapters`,
        questionType: aiQuestionType,
        preferredLanguage: profile.preferredLanguage,
        deletedTopics: matchedSyl?.deletedChapters || [],
      });
      setAiQuestions(res.questions || []);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Failed to generate AI practice questions.');
    } finally {
      setAiGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Previous Year Questions and Important Questions
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Most Important Questions – Board Exams 2027 · Verified official past papers & question frequencies kept strictly separate from AI practice.
          </p>
        </div>
        <a
          href={officialPortal.url}
          target="_blank"
          rel="noreferrer"
          className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3.5 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 self-start lg:self-auto"
        >
          Official {board} Portal <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Dashboard Title & Filter Controls */}
      <section className="ss-glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Most Important Questions – Board Exams 2027
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Starts deeply with AP SSC Class 10, TS SSC & CBSE. Deleted 2026–27 topics are excluded from recommendations unless historical archive is toggled on.
            </p>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
            {verifiedQuestions.length} verified PYQs · {previousYearPapers.length} past papers · {officialModelPapers.length} official model papers
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <BoardSelect
            value={board}
            onChange={(nextBoard) => setBoard(nextBoard)}
            className="min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
          />
          <select
            aria-label="Class Filter"
            value={classLevel}
            onChange={(e) => setClassLevel(e.target.value as ClassLevel)}
            className="min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
          >
            {(['6', '7', '8', '9', '10', '11', '12'] as ClassLevel[]).map((c) => (
              <option key={c} value={c}>Class {c}</option>
            ))}
          </select>
          <select
            aria-label="Subject Filter"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
          >
            <option value="All">All Subjects</option>
            {subjectChoices.map((sub) => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>
          <select
            aria-label="Importance Category"
            value={importanceFilter}
            onChange={(e) => setImportanceFilter(e.target.value as 'All' | PyqImportanceCategory)}
            className="min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
          >
            <option value="All">All Importance Levels</option>
            {IMPORTANCE_ORDER.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <select
            aria-label="Question Type Filter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | PyqQuestionType)}
            className="min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
          >
            {QUESTION_TYPES.map((qt) => (
              <option key={qt} value={qt}>{qt === 'All' ? 'All Question Types' : qt}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={chapterSearch}
              onChange={(e) => setChapterSearch(e.target.value)}
              placeholder="Search chapter, concept, or question keyword..."
              className="w-full min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-1.5 text-xs"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showHistoricalDeleted}
              onChange={(e) => setShowHistoricalDeleted(e.target.checked)}
              className="rounded border-slate-400"
            />
            <span>Include archived PYQs from deleted 2026–27 topics (historical reference only)</span>
          </label>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {[
          { id: 'questions', label: 'Important & Repeated Questions', icon: BookOpen },
          { id: 'analysis', label: 'Chapter & Subject Analysis', icon: TrendingUp },
          { id: 'papers', label: 'Past Papers vs Official Model Papers', icon: Archive },
          { id: 'ai_practice', label: 'AI Practice Generator (Non-PYQ)', icon: Sparkles },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id as typeof activeTab)}
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              activeTab === id
                ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: VERIFIED IMPORTANT & REPEATED QUESTIONS */}
      {activeTab === 'questions' && (
        <div className="space-y-3">
          {verifiedQuestions.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 text-center space-y-2">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                No curated PYQ records verified yet for {board} Class {classLevel}{subjectFilter !== 'All' ? ` — ${subjectFilter}` : ''}.
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
                We never invent past exam repetition counts or unverified marks. Check official question archives at{' '}
                <a href={officialPortal.url} target="_blank" rel="noreferrer" className="text-indigo-600 dark:text-indigo-400 underline">
                  {officialPortal.url}
                </a>{' '}
                or switch to the <strong>AI Practice Generator</strong> tab for syllabus-aligned preparation questions.
              </p>
            </div>
          ) : (
            verifiedQuestions.map((q) => (
              <article
                key={q.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-300">
                      {q.subject} · {q.chapterName}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span
                      className={
                        q.importanceCategory === 'Very frequently asked'
                          ? 'font-semibold text-emerald-700 dark:text-emerald-300'
                          : q.importanceCategory === 'Frequently asked'
                            ? 'font-semibold text-sky-700 dark:text-sky-300'
                            : 'text-amber-700 dark:text-amber-300'
                      }
                    >
                      {q.importanceCategory}
                    </span>
                    {q.isDeletedTopicHistoricalOnly && (
                      <>
                        <span className="text-slate-400">·</span>
                        <span className="font-semibold text-rose-600 dark:text-rose-300">
                          Historical Only (Deleted from 2026–27 Syllabus)
                        </span>
                      </>
                    )}
                  </div>
                  <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300 shrink-0 flex items-center gap-1">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    Verified Board PYQ
                  </div>
                </div>

                <p className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                  {q.questionSummary}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>Type: <strong>{q.questionType}</strong></span>
                    <span>· Marks: <strong>{q.verifiedMarks !== null ? `${q.verifiedMarks}M` : 'Not verified'}</strong></span>
                    <span>· Years Asked: <strong>{q.yearsAsked.join(', ')}</strong></span>
                    <span>· Verified Appearances: <strong>{q.verifiedAppearances}</strong></span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={q.sourcePaperUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 dark:text-indigo-400 underline inline-flex items-center gap-1"
                    >
                      Source <ExternalLink className="w-3 h-3" />
                    </a>
                    {!q.isDeletedTopicHistoricalOnly && (
                      <>
                        <button
                          type="button"
                          onClick={() => onExplainConceptVideo(q.subject, q.chapterName, q.keyConcept)}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Interactive Studio
                        </button>
                        <button
                          type="button"
                          onClick={() => onPracticeInExam(q.subject, [q.chapterName])}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          Practice in Exam
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* TAB 2: SUBJECT & FREQUENTLY TESTED CHAPTERS ANALYSIS */}
      {activeTab === 'analysis' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-4">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Frequently Tested Chapters ({board} Class {classLevel} — Active Syllabus Only)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Counts reflect only verified historical appearances listed in the database (deleted topics excluded).
            </p>
          </div>
          {chapterFrequencyStats.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No verified PYQ chapter breakdown stored for {board} Class {classLevel} yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-3 font-semibold">Subject</th>
                    <th className="py-2 pr-3 font-semibold">Chapter Name</th>
                    <th className="py-2 pr-3 font-semibold text-right">Verified Questions</th>
                    <th className="py-2 pr-3 font-semibold text-right">Total Verified Appearances</th>
                    <th className="py-2 font-semibold">Question Formats</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {chapterFrequencyStats.map((row) => (
                    <tr key={`${row.subject}-${row.chapterName}`}>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">{row.subject}</td>
                      <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-200">{row.chapterName}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">{row.questionCount}</td>
                      <td className="py-2.5 pr-3 text-right font-semibold tabular-nums text-indigo-600 dark:text-indigo-300">
                        {row.totalVerifiedAppearances}
                      </td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-300">
                        {Array.from(row.types).join(' · ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: PREVIOUS-YEAR PAPERS VS OFFICIAL SAMPLE/MODEL PAPERS (SEPARATE) */}
      {activeTab === 'papers' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Official Previous-Year Question Papers
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Historical board question papers published by {officialPortal.authority}.
            </p>
            {previousYearPapers.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No previous-year paper links indexed for this selection yet. Browse the official archive at{' '}
                <a href={officialPortal.url} target="_blank" rel="noreferrer" className="text-indigo-600 underline">
                  {officialPortal.url}
                </a>.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {previousYearPapers.map((p) => (
                  <div key={p.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white">{p.paperTitle}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {p.subject} · Year {p.year}{p.verifiedMarks ? ` · ${p.verifiedMarks} Marks` : ''}
                      </div>
                    </div>
                    <a
                      href={p.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 underline font-medium"
                    >
                      Official Link <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Official Sample & Model Question Papers (2026–27 Blueprints)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kept separate from actual past board papers — reflects latest 2026–27 official question pattern.
            </p>
            {officialModelPapers.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Check {officialPortal.authority} portal directly for newly released 2026–27 model papers.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {officialModelPapers.map((p) => (
                  <div key={p.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white">{p.paperTitle}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {p.subject} · Pattern {p.year}{p.verifiedMarks ? ` · ${p.verifiedMarks} Marks` : ''}
                      </div>
                      {p.verifiedNote && (
                        <div className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-0.5">
                          {p.verifiedNote}
                        </div>
                      )}
                    </div>
                    <a
                      href={p.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 underline font-medium"
                    >
                      Official Blueprint <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: AI-GENERATED PRACTICE QUESTIONS (STRICTLY SEPARATED FROM VERIFIED PYQs) */}
      {activeTab === 'ai_practice' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-4">
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3.5 text-xs text-indigo-800 dark:text-indigo-200">
            <strong>Notice:</strong> Questions generated here are <strong>AI-Generated Practice Questions</strong> aligned with your active 2026–27 syllabus (deleted topics excluded). They are NOT claimed to be previous board exam questions or predictions.
          </div>

          <form onSubmit={handleGenerateAiPractice} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <select
              aria-label="Practice Subject"
              value={aiSubject}
              onChange={(e) => setAiSubject(e.target.value)}
              className="min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
            >
              {subjectChoices.map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
            <input
              type="text"
              value={aiChapterInput}
              onChange={(e) => setAiChapterInput(e.target.value)}
              placeholder="Chapter name (e.g. Sets, Heat, Letter to God)"
              className="min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <select
              aria-label="Practice Question Type"
              value={aiQuestionType}
              onChange={(e) => setAiQuestionType(e.target.value as PyqQuestionType)}
              className="min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
            >
              {QUESTION_TYPES.filter((t): t is PyqQuestionType => t !== 'All').map((qt) => (
                <option key={qt} value={qt}>{qt}</option>
              ))}
            </select>
            <button
              type="submit"
              disabled={aiGenerating}
              className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {aiGenerating ? 'Generating...' : 'Generate AI Practice'}
            </button>
          </form>

          {aiError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
              {aiError}
            </div>
          )}

          {aiQuestions.length > 0 && (
            <div className="space-y-3">
              {aiQuestions.map((aq) => (
                <div
                  key={aq.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {aq.subject} · {aq.chapterName} · {aq.questionType}
                    </span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-300">
                      AI-Generated Practice Question (Not Verified PYQ)
                    </span>
                  </div>
                  <p className="text-sm text-slate-900 dark:text-white font-medium">{aq.prompt}</p>
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-950/70 p-3 text-slate-600 dark:text-slate-300">
                    <strong>Key Marking Points:</strong> {aq.suggestedAnswerOutline}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
