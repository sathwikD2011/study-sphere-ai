export type QuestionDifficultyTier = 'Easy' | 'Medium' | 'Hard';

/**
 * Returns the per-question timer budget (in seconds) inside the Game Arena
 * strictly scaled to question / encounter difficulty:
 *  - Easy / Scout / Basic Practice -> 20s
 *  - Medium / Challenger / Board Standard -> 30s
 *  - Hard / Legend / Competitive -> 45s
 */
export function getArenaQuestionSeconds(difficulty?: string): number {
  const norm = (difficulty || '').toLowerCase();
  if (norm.includes('hard') || norm.includes('legend') || norm.includes('comp')) {
    return 45;
  }
  if (norm.includes('easy') || norm.includes('scout') || norm.includes('basic')) {
    return 20;
  }
  return 30;
}

export function getArenaDifficultyLabel(difficulty?: string): QuestionDifficultyTier {
  const norm = (difficulty || '').toLowerCase();
  if (norm.includes('hard') || norm.includes('legend') || norm.includes('comp')) {
    return 'Hard';
  }
  if (norm.includes('easy') || norm.includes('scout') || norm.includes('basic')) {
    return 'Easy';
  }
  return 'Medium';
}

/**
 * Computes per-question difficulty label inside Exams & Quizzes
 * combining exam difficulty & individual question type/marks.
 */
export function getQuestionDifficultyLabel(
  examDifficulty?: string,
  qType?: string,
  marks = 1
): QuestionDifficultyTier {
  const typeNorm = (qType || 'mcq').toLowerCase();
  const diffNorm = (examDifficulty || 'Board Standard').toLowerCase();

  if (
    typeNorm === 'long' ||
    typeNorm === 'application' ||
    typeNorm === 'critical_thinking' ||
    marks >= 4 ||
    (diffNorm.includes('comp') && typeNorm !== 'true_false')
  ) {
    return 'Hard';
  }
  if (
    diffNorm.includes('basic') &&
    (typeNorm === 'mcq' || typeNorm === 'true_false' || typeNorm === 'fill_blank') &&
    marks <= 1
  ) {
    return 'Easy';
  }
  if (typeNorm === 'true_false' && !diffNorm.includes('comp')) {
    return 'Easy';
  }
  return 'Medium';
}

/**
 * Computes recommended per-question countdown seconds in Exams
 * scaled cleanly by question difficulty and answer length format.
 */
export function getExamQuestionSeconds(
  examDifficulty?: string,
  qType?: string,
  marks = 1
): number {
  const typeNorm = (qType || 'mcq').toLowerCase();
  const tier = getQuestionDifficultyLabel(examDifficulty, qType, marks);

  if (typeNorm === 'long' || typeNorm === 'application' || typeNorm === 'critical_thinking' || marks >= 4) {
    return tier === 'Hard' ? 120 : tier === 'Medium' ? 90 : 60;
  }
  if (typeNorm === 'short' || typeNorm === 'numerical' || marks >= 2) {
    return tier === 'Hard' ? 60 : tier === 'Medium' ? 45 : 35;
  }
  // Objective / MCQ / True-False / Fill-in-blank
  return tier === 'Hard' ? 45 : tier === 'Medium' ? 30 : 20;
}

export function formatShortSeconds(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  if (safe < 60) return `${safe}s`;
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}
