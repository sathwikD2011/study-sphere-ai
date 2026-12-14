import { postAiJson } from './aiClient';
import { getCurrentAcademicYear, getPreviousAcademicYear } from '../data/verifiedSyllabi';
import type {
  ClassLevel,
  CompetitiveMode,
  EducationBoard,
  SubjectSyllabus,
  SyllabusChapter,
  UserProfile,
} from '../types/studySphere';

export interface SyncedSubjectResult {
  subject: string;
  textbookName: string;
  sourceAttribution: string;
  changesFromLastYear: string;
  addedTopics: string[];
  removedTopics: string[];
  units: SubjectSyllabus['units'];
}

export interface SyllabusSyncReport {
  academicYear: string;
  previousAcademicYear: string;
  board: string;
  classLevel: string;
  checkedAt: string;
  usedLiveSearch: boolean;
  overallYearDiffSummary: string;
  sourceCitations: Array<{ title: string; uri: string }>;
  subjects: SyncedSubjectResult[];
}

function getSyncStorageKey(uid: string): string {
  return `ss_syllabus_sync_report_${uid}`;
}

export function loadSyllabusSyncReport(uid?: string): SyllabusSyncReport | null {
  if (!uid) return null;
  try {
    const raw = localStorage.getItem(getSyncStorageKey(uid));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SyllabusSyncReport;
    if (parsed && Array.isArray(parsed.subjects) && parsed.academicYear) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveSyllabusSyncReport(uid: string | undefined, report: SyllabusSyncReport): void {
  if (!uid) return;
  try {
    localStorage.setItem(getSyncStorageKey(uid), JSON.stringify(report));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function needsYearToYearSyllabusCheck(
  profile: UserProfile,
  lastReport: SyllabusSyncReport | null
): { needed: boolean; reason: string; targetAcademicYear: string } {
  const activeCalendarYear = getCurrentAcademicYear();
  const profileYear = (profile.academicYear || '').trim() || activeCalendarYear;
  const targetAcademicYear =
    activeCalendarYear > profileYear ? activeCalendarYear : profileYear;

  if (activeCalendarYear > profileYear) {
    return {
      needed: true,
      reason: `New academic year ${activeCalendarYear} has started (profile is on ${profileYear}). Review year-to-year syllabus changes.`,
      targetAcademicYear,
    };
  }

  if (!lastReport) {
    return {
      needed: false,
      reason: `Verify any ${profileYear} vs ${getPreviousAcademicYear(profileYear)} board syllabus updates anytime.`,
      targetAcademicYear,
    };
  }

  if (
    lastReport.board !== profile.board ||
    lastReport.classLevel !== profile.classLevel ||
    lastReport.academicYear !== targetAcademicYear
  ) {
    return {
      needed: true,
      reason: `Your board/class/year changed to ${profile.board} Class ${profile.classLevel} (${targetAcademicYear}).`,
      targetAcademicYear,
    };
  }

  const checkedMs = Date.parse(lastReport.checkedAt || '');
  if (Number.isFinite(checkedMs) && Date.now() - checkedMs > 120 * 86_400_000) {
    return {
      needed: true,
      reason: `Over 120 days since your last ${targetAcademicYear} syllabus update check.`,
      targetAcademicYear,
    };
  }

  return {
    needed: false,
    reason: `Synced for ${lastReport.academicYear} on ${lastReport.checkedAt.slice(0, 10)}.`,
    targetAcademicYear,
  };
}

export async function syncYearToYearSyllabi(params: {
  board: EducationBoard;
  classLevel: ClassLevel;
  subjects: string[];
  academicYear: string;
  preferredLanguage: string;
}): Promise<SyllabusSyncReport> {
  const academicYear = params.academicYear.trim() || getCurrentAcademicYear();
  const previousAcademicYear = getPreviousAcademicYear(academicYear);
  return postAiJson<SyllabusSyncReport>(
    '/api/ai/syllabus-sync',
    {
      board: params.board,
      classLevel: params.classLevel,
      subjects: params.subjects.slice(0, 10),
      academicYear,
      previousAcademicYear,
      preferredLanguage: params.preferredLanguage,
    },
    { timeoutMs: 36_000 }
  );
}

/**
 * Merges synced official curriculum units while strictly preserving any custom chapters
 * created by the student (`isCustom: true`).
 */
export function mergeSyncedSyllabusPreservingCustom(params: {
  existingSyllabus?: SubjectSyllabus;
  synced: SyncedSubjectResult;
  board: EducationBoard;
  classLevel: ClassLevel;
  academicYear: string;
  competitiveMode: CompetitiveMode;
}): SubjectSyllabus {
  const { existingSyllabus, synced, board, classLevel, academicYear, competitiveMode } = params;
  const customChapters: SyllabusChapter[] = existingSyllabus
    ? existingSyllabus.units.flatMap((u) => u.chapters.filter((ch) => Boolean(ch.isCustom)))
    : [];

  const nextUnits = [...synced.units];
  if (customChapters.length > 0) {
    nextUnits.push({
      id: `custom-preserved-${synced.subject.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      title: 'Custom Student Chapters (Preserved)',
      chapters: customChapters,
    });
  }

  return {
    subject: existingSyllabus?.subject || synced.subject,
    board,
    classLevel,
    academicYear,
    sourceAttribution: synced.sourceAttribution,
    textbookName: synced.textbookName,
    competitiveTag: competitiveMode !== 'None' ? competitiveMode : existingSyllabus?.competitiveTag,
    units: nextUnits,
  };
}

export function buildUpdatedCustomSyllabiMap(params: {
  currentCustomSyllabi: Record<string, SubjectSyllabus>;
  currentBaseSyllabi: SubjectSyllabus[];
  report: SyllabusSyncReport;
  board: EducationBoard;
  classLevel: ClassLevel;
  competitiveMode: CompetitiveMode;
}): Record<string, SubjectSyllabus> {
  const { currentCustomSyllabi, currentBaseSyllabi, report, board, classLevel, competitiveMode } = params;
  const nextMap: Record<string, SubjectSyllabus> = { ...currentCustomSyllabi };

  for (const synced of report.subjects) {
    const baseMatch =
      currentCustomSyllabi[synced.subject] ||
      currentBaseSyllabi.find((s) => s.subject.toLowerCase() === synced.subject.toLowerCase());
    const key = baseMatch?.subject || synced.subject;
    nextMap[key] = mergeSyncedSyllabusPreservingCustom({
      existingSyllabus: baseMatch,
      synced,
      board,
      classLevel,
      academicYear: report.academicYear,
      competitiveMode,
    });
  }
  return nextMap;
}
