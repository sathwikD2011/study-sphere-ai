import { jsPDF } from 'jspdf';
import type { ExamRecord, UserProfile } from '../types/studySphere';

function cleanTextForPdf(raw: string): string {
  return raw
    .replace(/\$\$/g, '')
    .replace(/\$/g, '')
    .replace(/\\(?:text|mathrm|textbf|mathbf)\{([^}]*)\}/g, '$1')
    .replace(/\\(?:d|t)?frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
    .replace(/\\sqrt\{([^}]+)\}/g, 'sqrt($1)')
    .replace(/\\pm\b/g, '±')
    .replace(/\\times\b/g, '×')
    .replace(/\\div\b/g, '÷')
    .replace(/\\leq?\b/g, '<=')
    .replace(/\\geq?\b/g, '>=')
    .replace(/\\neq?\b/g, '!=')
    .replace(/\\approx\b/g, '~=')
    .replace(/\\(?:rightarrow|to)\b/g, '->')
    .replace(/\\pi\b/g, 'pi')
    .replace(/\\theta\b/g, 'theta')
    .replace(/\\alpha\b/g, 'alpha')
    .replace(/\\beta\b/g, 'beta')
    .replace(/\\Delta\b/g, 'Delta')
    .replace(/\\circ\b/g, '°')
    .replace(/\\left|\\right|\\displaystyle/g, '')
    .replace(/\\forall\b|∀/g, 'for all ')
    .replace(/\\exists\b|∃/g, 'there exists ')
    .replace(/\\therefore\b|∴/g, 'Therefore, ')
    .replace(/\\because\b|∵/g, 'Because ')
    .replace(/\\implies\b|⇒/g, ' implies ')
    .replace(/\\iff\b|⇔/g, ' if and only if ')
    .replace(/\\land\b|∧/g, ' and ')
    .replace(/\\lor\b|∨/g, ' or ')
    .replace(/\\neg\b|¬/g, 'not ')
    .replace(/−/g, '-')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/≠/g, '!=')
    .replace(/≈/g, '~=')
    .replace(/→/g, '->')
    .replace(/√/g, 'sqrt')
    .replace(/π/g, 'pi')
    .replace(/θ/g, 'theta')
    .replace(/\^2\b/g, '²')
    .replace(/\^3\b/g, '³')
    .replace(/\^\{([^}]+)\}/g, '^$1')
    .replace(/\{|\}/g, '')
    .replace(/\*\*/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function downloadQuestionPaperPdf(exam: ExamRecord, profile: UserProfile): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 52;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('STUDY SPHERE - PRINTABLE QUESTION PAPER', margin, y);
  y += 20;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    cleanTextForPdf(
      `Student: ${profile.displayName}   |   Class ${profile.classLevel} (${profile.board})   |   Subject: ${exam.subject}`
    ),
    margin,
    y
  );
  y += 15;
  doc.text(
    cleanTextForPdf(
      `Chapters: ${exam.chapters.join(', ')}   |   Max Marks: ${exam.totalMarks}   |   Duration: ${exam.durationMinutes} min`
    ),
    margin,
    y
  );
  y += 14;
  doc.setDrawColor(180);
  doc.line(margin, y, pageWidth - margin, y);
  y += 18;

  if (exam.instructions) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9.5);
    const instLines = doc.splitTextToSize(`Instructions: ${cleanTextForPdf(exam.instructions)}`, maxWidth);
    doc.text(instLines, margin, y);
    y += instLines.length * 13 + 10;
  }

  for (const q of exam.questions) {
    ensureSpace(70);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    const header = `Q${q.number}. [${q.marks} Marks - ${q.type.replace('_', ' ')}]`;
    doc.text(header, margin, y);
    y += 15;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    const promptLines = doc.splitTextToSize(cleanTextForPdf(q.prompt), maxWidth);
    ensureSpace(promptLines.length * 14 + 20);
    doc.text(promptLines, margin, y);
    y += promptLines.length * 14 + 6;

    if (q.options && q.options.length > 0) {
      q.options.forEach((opt, idx) => {
        ensureSpace(18);
        const label = `${String.fromCharCode(65 + idx)}) ${cleanTextForPdf(opt)}`;
        const optLines = doc.splitTextToSize(label, maxWidth - 16);
        doc.text(optLines, margin + 14, y);
        y += optLines.length * 13 + 2;
      });
    }
    y += 12;
  }

  ensureSpace(40);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.text(
    'Write your answers neatly on ruled/plain paper with clear question numbers (Q1, Q2...), photograph each page, and upload in Daily Exams for provisional AI evaluation.',
    margin,
    y,
    { maxWidth }
  );

  const safeSubject = exam.subject.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`study-sphere-${safeSubject}-class-${profile.classLevel}.pdf`);
}

export interface PrintableRoutineRow {
  slotLabel: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  subject: string;
  chapterTitle: string;
  focusGoal: string;
  completed?: boolean;
}

export function downloadTimetablePdf(
  studyPlans: Array<{
    date: string;
    startTime: string;
    durationMinutes: number;
    subject: string;
    chapterTitle: string;
    taskType: string;
    completed: boolean;
  }>,
  routineRows: PrintableRoutineRow[],
  profile: UserProfile
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const maxWidth = pageWidth - margin * 2;
  let y = 46;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 46;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('STUDY SPHERE - STUDY WALL TIMETABLE & DAILY SCHEDULE', margin, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    cleanTextForPdf(
      `Student: ${profile.displayName}  |  Class ${profile.classLevel} (${profile.board})  |  Goal: ${profile.targetPercentage || 95}%+`
    ),
    margin,
    y
  );
  y += 14;
  doc.setDrawColor(180);
  doc.line(margin, y, pageWidth - margin, y);
  y += 18;

  if (routineRows.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text("TODAY'S DAILY ROUTINE BLOCKS", margin, y);
    y += 14;

    doc.setFontSize(9);
    doc.text('TIME SLOT', margin, y);
    doc.text('SUBJECT', margin + 125, y);
    doc.text('CHAPTER & FOCUS', margin + 225, y);
    doc.text('DONE', pageWidth - margin - 30, y);
    y += 6;
    doc.line(margin, y, pageWidth - margin, y);
    y += 13;

    doc.setFont('helvetica', 'normal');
    for (const row of routineRows) {
      const chLines = doc.splitTextToSize(
        cleanTextForPdf(`${row.chapterTitle} (${row.focusGoal})`),
        maxWidth - 268
      );
      ensureSpace(chLines.length * 12 + 12);
      doc.text(`${row.startTime}-${row.endTime} (${row.durationMinutes}m)`, margin, y);
      doc.text(cleanTextForPdf(row.subject).slice(0, 18), margin + 125, y);
      doc.text(chLines, margin + 225, y);
      doc.text(row.completed ? '[X]' : '[ ]', pageWidth - margin - 26, y);
      y += Math.max(15, chLines.length * 12 + 6);
    }
    y += 12;
  }

  ensureSpace(60);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('TABULATED WEEKLY STUDY TIMETABLE', margin, y);
  y += 14;

  const sorted = [...studyPlans].sort((a, b) => `${a.date}_${a.startTime}`.localeCompare(`${b.date}_${b.startTime}`)).slice(0, 40);
  if (sorted.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    doc.text('No timetable slots saved yet. Generate your timetable in the Study Planner.', margin, y);
  } else {
    doc.setFontSize(9);
    doc.text('DATE', margin, y);
    doc.text('TIME', margin + 74, y);
    doc.text('SUBJECT', margin + 146, y);
    doc.text('CHAPTER & TASK', margin + 240, y);
    doc.text('DONE', pageWidth - margin - 30, y);
    y += 6;
    doc.line(margin, y, pageWidth - margin, y);
    y += 13;

    doc.setFont('helvetica', 'normal');
    for (const item of sorted) {
      const desc = `${item.chapterTitle} [${item.taskType.replace('_', ' ')}]`;
      const lines = doc.splitTextToSize(cleanTextForPdf(desc), maxWidth - 280);
      ensureSpace(lines.length * 12 + 10);
      doc.text(item.date, margin, y);
      doc.text(`${item.startTime} (${item.durationMinutes}m)`, margin + 74, y);
      doc.text(cleanTextForPdf(item.subject).slice(0, 16), margin + 146, y);
      doc.text(lines, margin + 240, y);
      doc.text(item.completed ? '[X]' : '[ ]', pageWidth - margin - 26, y);
      y += Math.max(15, lines.length * 12 + 6);
    }
  }

  doc.save(`study-sphere-timetable-class-${profile.classLevel}.pdf`);
}

export function downloadExamDateSheetPdf(
  upcomingExams: Array<{
    examName: string;
    subject: string;
    examDate: string;
    examTime?: string;
    syllabusChapters: string[];
    customTopicsNote?: string;
  }>,
  profile: UserProfile
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 48;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('STUDY SPHERE - EXAM DATE-SHEET & SYLLABUS CHECKLIST', margin, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    cleanTextForPdf(
      `Student: ${profile.displayName}  |  Class ${profile.classLevel} (${profile.board})  |  Academic Year: ${profile.academicYear}`
    ),
    margin,
    y
  );
  y += 14;
  doc.setDrawColor(180);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;

  const sorted = [...upcomingExams].sort((a, b) => `${a.examDate}_${a.examTime || '09:00'}`.localeCompare(`${b.examDate}_${b.examTime || '09:00'}`));
  if (sorted.length === 0) {
    doc.text('No upcoming exams added yet. Enter your exam dates & syllabus in Study Planner.', margin, y);
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('DATE & TIME', margin, y);
    doc.text('EXAM & SUBJECT', margin + 105, y);
    doc.text('SYLLABUS CHAPTERS TO REVISE', margin + 250, y);
    y += 6;
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;

    doc.setFont('helvetica', 'normal');
    for (const ex of sorted) {
      const chaptersText = [
        ...(ex.syllabusChapters || []),
        ...(ex.customTopicsNote ? [`Note: ${ex.customTopicsNote}`] : []),
      ].join(', ') || 'Full syllabus';
      const chLines = doc.splitTextToSize(cleanTextForPdf(chaptersText), maxWidth - 252);
      ensureSpace(chLines.length * 13 + 16);
      doc.setFont('helvetica', 'bold');
      doc.text(`${ex.examDate} ${ex.examTime || '09:00'}`, margin, y);
      doc.text(cleanTextForPdf(`${ex.subject} (${ex.examName})`).slice(0, 26), margin + 105, y);
      doc.setFont('helvetica', 'normal');
      doc.text(chLines, margin + 250, y);
      y += Math.max(20, chLines.length * 13 + 10);
      doc.setDrawColor(230);
      doc.line(margin, y - 4, pageWidth - margin, y - 4);
    }
  }

  doc.save(`study-sphere-exam-datesheet-class-${profile.classLevel}.pdf`);
}

export function downloadCheatSheetPdf(
  sheet: {
    topic: string;
    subject: string;
    tldr: string;
    threeBulletRecap: string[];
    keyFormulasOrRules: string[];
    commonMistakes: string[];
    examTip: string;
  },
  profile: UserProfile
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 50;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 50) {
      doc.addPage();
      y = 50;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(cleanTextForPdf(`EXAM CHEAT SHEET: ${sheet.topic.toUpperCase()}`), margin, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    cleanTextForPdf(
      `${sheet.subject}  |  Class ${profile.classLevel} (${profile.board})  |  Student: ${profile.displayName}`
    ),
    margin,
    y
  );
  y += 14;
  doc.setDrawColor(170);
  doc.line(margin, y, pageWidth - margin, y);
  y += 18;

  const writeSection = (heading: string, lines: string[]) => {
    ensureSpace(44);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.text(heading, margin, y);
    y += 15;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    for (const line of lines) {
      const wrapped = doc.splitTextToSize(`• ${cleanTextForPdf(line)}`, maxWidth - 8);
      ensureSpace(wrapped.length * 13 + 8);
      doc.text(wrapped, margin + 6, y);
      y += wrapped.length * 13 + 5;
    }
    y += 10;
  };

  writeSection('BIG IDEA SUMMARY', [sheet.tldr]);
  writeSection('30-SECOND RECAP', sheet.threeBulletRecap || []);
  writeSection('MUST-KNOW FORMULAS & RULES', sheet.keyFormulasOrRules || []);
  writeSection('COMMON EXAM MISTAKES TO AVOID', sheet.commonMistakes || []);
  writeSection('TOP-SCORER EXAM TIP', [sheet.examTip]);

  const safeSlug = sheet.topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'topic';
  doc.save(`study-sphere-cheatsheet-${safeSlug}.pdf`);
}

export function downloadLearningTwinReportPdf(
  params: {
    overallMasteryPct: number;
    learningVelocityLabel: string;
    adaptiveTeacherBrief: string;
    activeMistakeCount: number;
    clearedMistakeCount: number;
    strongConcepts: string[];
    weakConcepts: string[];
    subjectInsights: Array<{
      subject: string;
      masteryScore: number;
      status: string;
      recommendedDepth: string;
      activeMistakesCount: number;
      suggestedNextChapter?: { chapterTitle: string; reason: string };
    }>;
    revisionSchedule: Array<{
      date: string;
      subject: string;
      chapterTitle: string;
      intervalLabel: string;
      durationMinutes: number;
    }>;
  },
  profile: UserProfile
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 42;
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 48;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('STUDY SPHERE - PERSONAL AI LEARNING INTELLIGENCE REPORT', margin, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    cleanTextForPdf(
      `Student: ${profile.displayName}  |  Class ${profile.classLevel} (${profile.board})  |  Generated: ${new Date().toLocaleDateString()}`
    ),
    margin,
    y
  );
  y += 14;
  doc.text(
    cleanTextForPdf(
      `Overall Mastery: ${params.overallMasteryPct}%  |  Pace: ${params.learningVelocityLabel}  |  Target: ${profile.targetPercentage || 95}%+`
    ),
    margin,
    y
  );
  y += 12;
  doc.setDrawColor(170);
  doc.line(margin, y, pageWidth - margin, y);
  y += 18;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('ADAPTIVE AI TEACHER DIAGNOSIS', margin, y);
  y += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const briefLines = doc.splitTextToSize(cleanTextForPdf(params.adaptiveTeacherBrief), maxWidth);
  doc.text(briefLines, margin, y);
  y += briefLines.length * 13 + 14;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('SUBJECT-WISE MASTERY & NEXT ACTIONS', margin, y);
  y += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  for (const s of params.subjectInsights) {
    ensureSpace(36);
    const nextTxt = s.suggestedNextChapter
      ? `Next: ${s.suggestedNextChapter.chapterTitle} (${s.suggestedNextChapter.reason})`
      : 'Maintain revision cadence';
    const row = `${s.subject}: ${s.masteryScore}% mastery [${s.status.toUpperCase()}] | Level: ${s.recommendedDepth} | Open Mistakes: ${s.activeMistakesCount} | ${nextTxt}`;
    const lines = doc.splitTextToSize(cleanTextForPdf(row), maxWidth);
    doc.text(lines, margin, y);
    y += lines.length * 12 + 6;
  }
  y += 10;

  if (params.weakConcepts.length > 0 || params.strongConcepts.length > 0) {
    ensureSpace(64);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.text(`STRENGTHS & FOCUS AREAS (Cleared Mistakes: ${params.clearedMistakeCount}, Active: ${params.activeMistakeCount})`, margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    if (params.strongConcepts.length > 0) {
      const sLines = doc.splitTextToSize(cleanTextForPdf(`Strong Concepts: ${params.strongConcepts.join(', ')}`), maxWidth);
      doc.text(sLines, margin, y);
      y += sLines.length * 12 + 6;
    }
    if (params.weakConcepts.length > 0) {
      const wLines = doc.splitTextToSize(cleanTextForPdf(`Needs Priority Revision: ${params.weakConcepts.join(', ')}`), maxWidth);
      doc.text(wLines, margin, y);
      y += wLines.length * 12 + 10;
    }
  }

  if (params.revisionSchedule.length > 0) {
    ensureSpace(60);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.text('SMART SPACED REVISION CALENDAR', margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    for (const item of params.revisionSchedule.slice(0, 12)) {
      ensureSpace(24);
      const ln = `${item.date}  |  ${item.subject} — ${item.chapterTitle}  [${item.intervalLabel}, ${item.durationMinutes}m]`;
      const wrapped = doc.splitTextToSize(cleanTextForPdf(ln), maxWidth);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 12 + 4;
    }
  }

  doc.save(`study-sphere-learning-report-class-${profile.classLevel}.pdf`);
}

export function downloadResearchWorksheetPdf(
  params: {
    title: string;
    subject: string;
    chapter: string;
    summary: string;
    questions: Array<{ number: number; section: string; prompt: string; marks: number; answerHint: string }>;
  },
  profile: UserProfile
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 42;
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 48;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(cleanTextForPdf(params.title || `PRACTICE WORKSHEET: ${params.chapter}`), margin, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    cleanTextForPdf(`Class ${profile.classLevel} (${profile.board})  |  ${params.subject}  |  ${params.chapter}`),
    margin,
    y
  );
  y += 14;
  doc.line(margin, y, pageWidth - margin, y);
  y += 16;

  if (params.summary) {
    const sLines = doc.splitTextToSize(cleanTextForPdf(params.summary), maxWidth);
    doc.text(sLines, margin, y);
    y += sLines.length * 13 + 12;
  }

  for (const q of params.questions) {
    const promptLines = doc.splitTextToSize(
      cleanTextForPdf(`Q${q.number}. [${q.section} · ${q.marks}M] ${q.prompt}`),
      maxWidth
    );
    const hintLines = doc.splitTextToSize(cleanTextForPdf(`Hint: ${q.answerHint}`), maxWidth - 16);
    ensureSpace((promptLines.length + hintLines.length) * 13 + 22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(promptLines, margin, y);
    y += promptLines.length * 14 + 2;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.text(hintLines, margin + 12, y);
    y += hintLines.length * 12 + 12;
  }

  const slug = params.chapter.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36) || 'worksheet';
  doc.save(`study-sphere-worksheet-${slug}.pdf`);
}

export function downloadSlidesPdf(
  presentation: {
    title: string;
    subtitle: string;
    slides: Array<{
      slideNumber: number;
      slideType: string;
      title: string;
      bullets: string[];
      exampleBox?: string;
      speakerNotes: string;
    }>;
  },
  profile: UserProfile
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'landscape' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;

  presentation.slides.forEach((slide, idx) => {
    if (idx > 0) doc.addPage();
    let y = 56;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(
      cleanTextForPdf(`${presentation.title}  |  Slide ${slide.slideNumber} (${slide.slideType.toUpperCase()})  |  Class ${profile.classLevel}`),
      margin,
      y
    );
    y += 26;
    doc.setFontSize(20);
    const titleLines = doc.splitTextToSize(cleanTextForPdf(slide.title), maxWidth);
    doc.text(titleLines, margin, y);
    y += titleLines.length * 24 + 12;
    doc.setDrawColor(160);
    doc.line(margin, y, pageWidth - margin, y);
    y += 24;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(13);
    for (const b of slide.bullets) {
      const bLines = doc.splitTextToSize(`• ${cleanTextForPdf(b)}`, maxWidth - 16);
      doc.text(bLines, margin + 10, y);
      y += bLines.length * 18 + 8;
    }

    if (slide.exampleBox) {
      y += 10;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11.5);
      const exLines = doc.splitTextToSize(cleanTextForPdf(`Example: ${slide.exampleBox}`), maxWidth - 20);
      doc.text(exLines, margin + 10, y);
      y += exLines.length * 15 + 10;
    }

    if (slide.speakerNotes) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9.5);
      const noteLines = doc.splitTextToSize(cleanTextForPdf(`Speaker Notes: ${slide.speakerNotes}`), maxWidth);
      doc.text(noteLines, margin, doc.internal.pageSize.getHeight() - 56);
    }
  });

  const slug = presentation.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36) || 'slides';
  doc.save(`study-sphere-slides-${slug}.pdf`);
}


