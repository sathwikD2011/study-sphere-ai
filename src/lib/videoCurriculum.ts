import type {
  ChapterProgress,
  ExamRecord,
  SubjectSyllabus,
  UserProfile,
  VideoSubjectDomain,
  WatchedVideoRecord,
} from '../types/studySphere';

/**
 * Generates a deterministic Firestore-safe key (max 64 chars) identifying a concept video
 * scoped by board, class, subject, chapter, and concept.
 */
export function buildVideoKey(
  board: string,
  classLevel: string,
  subject: string,
  chapter: string,
  concept: string
): string {
  const full = `${board}_${classLevel}_${subject}_${chapter}_${concept}`.trim().toLowerCase();
  // Always compute hash from full Unicode text so Telugu/Hindi/Devanagari titles stay unique
  let hash = 2166136261;
  for (let i = 0; i < full.length; i++) {
    hash ^= full.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const suffix = (hash >>> 0).toString(36);
  const raw = full
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!raw) return `study_video_${suffix}`;
  if (raw.length <= 44 && !/[\u0900-\u0DFF]/.test(full)) return `${raw}_${suffix}`.slice(0, 60);
  return `${raw.slice(0, 40)}_${suffix}`;
}

/**
 * Classifies subject + chapter + concept into a subject-authentic visual rendering domain
 * so History shows kingdoms/rulers/monuments, Math shows equations/geometry, Science shows
 * labs/cells/physics apparatus, Geography shows globes/landforms, and Languages show authors/literary scenes.
 */
export function detectSubjectDomain(
  subject: string,
  chapter: string,
  concept: string,
  explicitDomain?: string
): VideoSubjectDomain {
  const allowed: VideoSubjectDomain[] = [
    'history',
    'mathematics',
    'physics',
    'chemistry',
    'biology',
    'geography',
    'language',
    'general',
  ];
  if (explicitDomain && allowed.includes(explicitDomain as VideoSubjectDomain)) {
    return explicitDomain as VideoSubjectDomain;
  }

  const subLower = (subject || '').toLowerCase();
  // Explicit language subject takes highest precedence so poem titles mentioning river/light/sky stay in Literature & Language stage
  if (
    /\b(english|telugu|hindi|sanskrit|tamil|kannada|marathi|bengali|gujarati|malayalam|punjabi|odia|oriya|urdu|first language|second language|third language|literature)\b/.test(
      subLower
    )
  ) {
    return 'language';
  }
  if (/\b(math|mathematics|algebra|geometry|trigonometry|calculus|reasoning|aptitude|mental ability)\b/.test(subLower)) {
    return 'mathematics';
  }
  if (/\b(physics)\b/.test(subLower)) return 'physics';
  if (/\b(chemistry)\b/.test(subLower)) return 'chemistry';
  if (/\b(biology|botany|zoology)\b/.test(subLower)) return 'biology';
  if (/\b(history|civics|polity|political science|social)\b/.test(subLower)) return 'history';
  if (/\b(geography)\b/.test(subLower)) return 'geography';

  const textOnly = `${chapter} ${concept}`;
  const hay = `${subject} ${chapter} ${concept}`.toLowerCase();

  // Telugu / Devanagari script without explicit STEM subject indicates regional language / literature lesson
  if (/[\u0C00-\u0C7F\u0900-\u097F]/.test(textOnly) && !/\b(science|physics|chemistry|biology|math|mathematics|social)\b/.test(subLower)) {
    return 'language';
  }

  if (
    /\b(history|social|civics|polity|empire|dynasty|king|queen|ruler|mughal|vijayanagara|ashoka|maurya|chola|maratha|freedom struggle|gandhi|revolt|1857|nationalism|constitution|parliament|revolution|french revolution|world war|civilization|harappa|vedic)\b/.test(
      hay
    )
  ) {
    return 'history';
  }

  if (
    /\b(geography|climate|monsoon|river|soil|plate tectonic|latitude|longitude|resource|mineral|agriculture|map|plateau|mountain|biosphere|drainage|weather)\b/.test(
      hay
    )
  ) {
    return 'geography';
  }

  if (
    /\b(math|mathematics|algebra|geometry|trigonometry|calculus|polynomial|quadratic|triangle|circle|coordinate|statistics|probability|matrix|matrices|vector|real numbers|mensuration|theorem|pythagoras|linear equation|arithmetic|reasoning|logical|aptitude|syllogism|coding|decoding|puzzle|seating|mirror image|dice)\b/.test(
      hay
    )
  ) {
    return 'mathematics';
  }

  if (
    /\b(biology|cell|mitochondria|photosynthesis|respiration|digestion|heart|kidney|brain|neuron|genetics|heredity|dna|evolution|ecology|ecosystem|plant|animal|tissue|reproduction|microorganism|enzyme|nutrition)\b/.test(
      hay
    )
  ) {
    return 'biology';
  }

  if (
    /\b(chemistry|chemical|acid|base|salt|atom|molecule|periodic|metal|non-metal|carbon|hydrocarbon|mole|stoichiometry|thermodynamics|equilibrium|solution|electrochemistry|reaction|valency|bond|ion)\b/.test(
      hay
    )
  ) {
    return 'chemistry';
  }

  if (
    /\b(physics|light|refraction|reflection|optics|lens|mirror|snell|wave|sound|electricity|circuit|ohm|magnet|electromagnetic|force|motion|newton|gravity|gravitation|work|energy|quantum|semiconductor|ray|prism)\b/.test(
      hay
    )
  ) {
    return 'physics';
  }

  if (
    /\b(english|telugu|hindi|sanskrit|tamil|kannada|marathi|bengali|poem|poetry|prose|grammar|letter writing|essay|story|author|poet|novel|literature|comprehension|tense|voice|narration|figurative)\b/.test(
      hay
    )
  ) {
    return 'language';
  }

  if (/\b(science)\b/.test(hay)) {
    return 'physics';
  }

  return 'general';
}

export interface VideoRecommendation {
  id: string;
  subject: string;
  chapter: string;
  concept: string;
  reason: string;
  priority: 'weak_concept' | 'low_exam_score' | 'next_syllabus';
}

export function buildPersonalizedVideoRecommendations(params: {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  exams: ExamRecord[];
  watchedVideos: WatchedVideoRecord[];
}): VideoRecommendation[] {
  const { profile, syllabi, progressMap, exams, watchedVideos } = params;
  const watchedKeys = new Set(watchedVideos.map((w) => w.videoKey));
  const recs: VideoRecommendation[] = [];
  const seen = new Set<string>();

  const subjectExamAvg = new Map<string, number>();
  const subjectExamCounts = new Map<string, number>();
  for (const ex of exams) {
    if (typeof ex.percentage === 'number') {
      subjectExamAvg.set(ex.subject, (subjectExamAvg.get(ex.subject) || 0) + ex.percentage);
      subjectExamCounts.set(ex.subject, (subjectExamCounts.get(ex.subject) || 0) + 1);
    }
  }
  const avgBySubject = new Map<string, number>();
  subjectExamAvg.forEach((total, sub) => {
    avgBySubject.set(sub, Math.round(total / Math.max(1, subjectExamCounts.get(sub) || 1)));
  });

  // 1. Weak chapters flagged in ChapterProgress
  for (const prog of Object.values(progressMap)) {
    if (!prog.isWeak && prog.understandingScore >= 65) continue;
    const key = buildVideoKey(profile.board, profile.classLevel, prog.subject, prog.chapterTitle, prog.chapterTitle);
    if (seen.has(key)) continue;
    seen.add(key);
    recs.push({
      id: key,
      subject: prog.subject,
      chapter: prog.chapterTitle,
      concept: prog.chapterTitle,
      reason: `Weak chapter (${prog.understandingScore}% understanding) — boost toward 95%+`,
      priority: 'weak_concept',
    });
  }

  // 2. Subjects with low recent exam score (< 75%)
  for (const syl of syllabi) {
    const avg = avgBySubject.get(syl.subject);
    if (avg === undefined || avg >= 75) continue;
    const firstChapter = syl.units?.[0]?.chapters?.[0];
    if (!firstChapter) continue;
    const concept = firstChapter.topics?.[0]?.title || firstChapter.title;
    const key = buildVideoKey(profile.board, profile.classLevel, syl.subject, firstChapter.title, concept);
    if (seen.has(key)) continue;
    seen.add(key);
    recs.push({
      id: key,
      subject: syl.subject,
      chapter: firstChapter.title,
      concept,
      reason: `Recent ${syl.subject} test avg is ${avg}% — reinforce fundamentals`,
      priority: 'low_exam_score',
    });
  }

  // 3. Unwatched syllabus chapters balanced across all student subjects
  for (const syl of syllabi) {
    for (const unit of syl.units || []) {
      for (const ch of unit.chapters || []) {
        const prog = progressMap[ch.id];
        if (prog?.completed) continue;
        const concept = ch.topics?.[0]?.title || ch.title;
        const key = buildVideoKey(profile.board, profile.classLevel, syl.subject, ch.title, concept);
        if (seen.has(key) || watchedKeys.has(key)) continue;
        seen.add(key);
        recs.push({
          id: key,
          subject: syl.subject,
          chapter: ch.title,
          concept,
          reason: `Next ${profile.board} Class ${profile.classLevel} chapter in ${syl.subject}`,
          priority: 'next_syllabus',
        });
        break;
      }
      if (recs.length >= 9) break;
    }
    if (recs.length >= 9) break;
  }

  return recs.slice(0, 6);
}
