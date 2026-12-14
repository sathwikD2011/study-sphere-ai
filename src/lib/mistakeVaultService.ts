import type { ExamRecord, MistakeErrorCategory, MistakeVaultItem } from '../types/studySphere';

export const MISTAKE_CATEGORY_LABELS: Record<MistakeErrorCategory, string> = {
  conceptual: 'Conceptual Gap',
  calculation: 'Calculation / Sign',
  incomplete: 'Incomplete / Skipped',
  memory: 'Definition / Date Recall',
  diagram_units: 'Units / Diagram Label',
  misread: 'Question Misread',
};

export function classifyMistakeCategory(params: {
  subject?: string;
  questionPrompt: string;
  studentAnswer: string;
  correctAnswer: string;
  explanation?: string;
}): MistakeErrorCategory {
  const stu = (params.studentAnswer || '').trim().toLowerCase();
  const cor = (params.correctAnswer || '').trim().toLowerCase();
  const q = (params.questionPrompt || '').toLowerCase();
  const exp = (params.explanation || '').toLowerCase();
  const combined = `${q} ${exp}`;

  if (!stu || stu.includes('skipped') || stu.includes('no answer') || stu.length < 3) {
    return 'incomplete';
  }
  if (/(unit|si unit|diagram|label|circuit|ray diagram|graph|axis|slope|scale)/.test(combined)) {
    return 'diagram_units';
  }
  if (/(misread|instead of|not asking|except|false|incorrect statement)/.test(exp)) {
    return 'misread';
  }
  const hasDigits = /\d/.test(cor) && /\d/.test(stu);
  if (
    hasDigits ||
    /(calculate|solve|value of|find x|minus|sign error|arithmetic|decimal|fraction|formula substitution)/.test(combined)
  ) {
    return 'calculation';
  }
  if (/(year|date|who |invented|discovered|define|definition|monomer|capital|treaty|article)/.test(combined)) {
    return 'memory';
  }
  return 'conceptual';
}

const MISTAKE_VAULT_STORAGE_PREFIX = 'ss_mistake_vault_v1_';

function hashPromptKey(subject: string, prompt: string): string {
  const input = `${subject.toLowerCase().trim()}::${prompt.toLowerCase().replace(/\s+/g, ' ').trim()}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `mst_${(hash >>> 0).toString(36)}`;
}

export function loadLocalMistakeVault(uid?: string): MistakeVaultItem[] {
  if (!uid || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${MISTAKE_VAULT_STORAGE_PREFIX}${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MistakeVaultItem[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalMistakeVault(uid: string | undefined, items: MistakeVaultItem[]): void {
  if (!uid || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(`${MISTAKE_VAULT_STORAGE_PREFIX}${uid}`, JSON.stringify(items.slice(0, 180)));
  } catch {
    // Ignore quota issues
  }
}

export function createMistakeVaultEntry(params: {
  uid: string;
  subject: string;
  chapter: string;
  source: 'exam' | 'arena' | 'viva' | 'studio_quiz';
  questionPrompt: string;
  studentAnswer: string;
  correctAnswer: string;
  options?: string[];
  explanation: string;
  errorCategory?: MistakeErrorCategory;
}): MistakeVaultItem {
  const now = Date.now();
  const errorCategory =
    params.errorCategory ||
    classifyMistakeCategory({
      subject: params.subject,
      questionPrompt: params.questionPrompt,
      studentAnswer: params.studentAnswer,
      correctAnswer: params.correctAnswer,
      explanation: params.explanation,
    });
  return {
    id: hashPromptKey(params.subject, params.questionPrompt),
    uid: params.uid,
    subject: (params.subject || 'Science').trim().slice(0, 64) || 'Science',
    chapter: (params.chapter || 'Core Concept').trim().slice(0, 160) || 'Core Concept',
    source: params.source,
    errorCategory,
    questionPrompt: params.questionPrompt.trim().slice(0, 1200),
    studentAnswer: (params.studentAnswer || '(Skipped)').trim().slice(0, 800) || '(Skipped)',
    correctAnswer: (params.correctAnswer || 'Review core concept').trim().slice(0, 800),
    options:
      Array.isArray(params.options) && params.options.length > 0
        ? params.options.map((o) => String(o).trim().slice(0, 300)).filter(Boolean).slice(0, 6)
        : undefined,
    explanation: (params.explanation || 'Review the highlighted concept carefully.').trim().slice(0, 1200),
    mistakeCount: 1,
    clearedCount: 0,
    status: 'active',
    createdAtMs: now,
    updatedAtMs: now,
  };
}

export function mergeMistakeIntoList(
  existingList: MistakeVaultItem[],
  incoming: MistakeVaultItem
): { nextList: MistakeVaultItem[]; savedItem: MistakeVaultItem; isNew: boolean } {
  const found = existingList.find((m) => m.id === incoming.id);
  if (found) {
    const updated: MistakeVaultItem = {
      ...found,
      errorCategory: incoming.errorCategory || found.errorCategory,
      studentAnswer: incoming.studentAnswer || found.studentAnswer,
      correctAnswer: incoming.correctAnswer || found.correctAnswer,
      options: incoming.options && incoming.options.length > 0 ? incoming.options : found.options,
      explanation: incoming.explanation || found.explanation,
      mistakeCount: Math.min(1000, (found.mistakeCount || 1) + 1),
      status: 'active',
      updatedAtMs: Date.now(),
    };
    const nextList = [updated, ...existingList.filter((m) => m.id !== updated.id)];
    return { nextList, savedItem: updated, isNew: false };
  }
  const nextList = [incoming, ...existingList];
  return { nextList, savedItem: incoming, isNew: true };
}

export function extractMistakesFromEvaluatedExam(
  uid: string,
  exam: ExamRecord
): MistakeVaultItem[] {
  const evalResults = exam.evaluation?.questionResults || [];
  if (evalResults.length === 0) return [];
  const extracted: MistakeVaultItem[] = [];

  for (const res of evalResults) {
    const q = exam.questions.find((item) => item.number === res.questionNumber);
    if (!q) continue;
    const isLowScore = res.maxMarks > 0 && res.marksAwarded / res.maxMarks < 0.65;
    if (!isLowScore && res.status === 'correct') continue;

    const studentAns = exam.studentAnswers?.[String(q.number)] || '(No answer submitted)';
    const correctAns =
      q.correctAnswer ||
      q.markingScheme ||
      res.conceptualMistake ||
      'Review step-by-step marking scheme';
    const explanation = [res.feedback, res.conceptualMistake ? `Key Fix: ${res.conceptualMistake}` : '']
      .filter(Boolean)
      .join(' · ');

    extracted.push(
      createMistakeVaultEntry({
        uid,
        subject: exam.subject,
        chapter: exam.chapters[0] || exam.subject,
        source: 'exam',
        questionPrompt: q.prompt,
        studentAnswer: studentAns,
        correctAnswer: correctAns,
        options: q.options,
        explanation,
      })
    );
  }

  return extracted;
}
