import { postAiJson } from './aiClient';
import type { EducationBoard, School } from '../types/studySphere';

export interface LiveSchoolSearchResponse {
  schools: School[];
  sources: { title: string; uri: string }[];
}

const clientSchoolSearchCache = new Map<string, LiveSchoolSearchResponse>();

export function mergeUniqueSchools(...lists: School[][]): School[] {
  const seen = new Set<string>();
  const merged: School[] = [];
  for (const list of lists) {
    for (const s of list) {
      if (!s || !s.id || seen.has(s.id)) continue;
      seen.add(s.id);
      merged.push(s);
    }
  }
  return merged;
}

const GENERIC_QUERY_WORDS = new Set([
  'school',
  'schools',
  'high',
  'public',
  'english',
  'medium',
  'em',
  'vidyalaya',
  'india',
  'board',
  'and',
  'in',
  'of',
]);

function normalizeSearchText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\bst\./g, 'saint ')
    .replace(/\bz\.?p\.?h\.?s\.?\b/g, 'zphs zilla parishad high school ')
    .replace(/\bk\.?v\.?s?\.?\b/g, 'kvs kendriya vidyalaya ')
    .replace(/\bj\.?n\.?v\.?\b/g, 'jnv jawahar navodaya vidyalaya ')
    .replace(/\bd\.?p\.?s\.?\b/g, 'dps delhi public school ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function filterSchoolsByQuery(schools: School[], query: string, stateFilter: string): School[] {
  const normalizedQ = normalizeSearchText(query);
  const terms = normalizedQ.split(/\s+/).filter(Boolean);
  const stateMatched = stateFilter === 'All' ? schools : schools.filter((s) => s.state === stateFilter);
  if (terms.length === 0) return stateMatched;

  const getHaystack = (s: School) =>
    normalizeSearchText(
      `${s.name} ${s.city} ${s.district || ''} ${s.state || ''} ${s.board} ${s.schoolType || ''} ${s.udiseCode || ''}`
    );

  const scored: Array<{ school: School; score: number }> = [];

  for (const s of stateMatched) {
    const nameNorm = normalizeSearchText(s.name);
    const cityNorm = normalizeSearchText(`${s.city} ${s.district || ''}`);
    const fullHaystack = `${nameNorm} ${cityNorm} ${normalizeSearchText(`${s.state || ''} ${s.board} ${s.schoolType || ''} ${s.udiseCode || ''}`)}`;

    const matchesAllTerms = terms.every((t) => fullHaystack.includes(t));
    if (matchesAllTerms) {
      let rank = 100;
      if (nameNorm === normalizedQ) rank += 200;
      else if (nameNorm.startsWith(normalizedQ)) rank += 120;
      else if (nameNorm.includes(normalizedQ)) rank += 75;
      else if (cityNorm.startsWith(terms[0])) rank += 45;
      scored.push({ school: s, score: rank });
      continue;
    }

    // Multi-keyword / partial fallback
    const meaningfulTerms = terms.filter((t) => !GENERIC_QUERY_WORDS.has(t) && t.length >= 2);
    const activeTerms = meaningfulTerms.length > 0 ? meaningfulTerms : terms;
    const hitCount = activeTerms.reduce((acc, t) => (fullHaystack.includes(t) ? acc + 1 : acc), 0);
    if (hitCount > 0) {
      let rank = hitCount * 20;
      if (nameNorm.includes(activeTerms[0])) rank += 15;
      scored.push({ school: s, score: rank });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.school.name.localeCompare(b.school.name))
    .map((item) => item.school);
}

export async function searchLiveIndianSchools(
  query: string,
  stateFilter = 'All'
): Promise<LiveSchoolSearchResponse> {
  const cleanQ = query.trim();
  const cacheKey = `${cleanQ.toLowerCase()}|${stateFilter.toLowerCase()}`;
  const cached = clientSchoolSearchCache.get(cacheKey);
  if (cached) return cached;

  const res = await postAiJson<LiveSchoolSearchResponse>('/api/schools/search', {
    query: cleanQ,
    state: stateFilter,
  });
  clientSchoolSearchCache.set(cacheKey, res);
  if (clientSchoolSearchCache.size > 120) {
    const firstKey = clientSchoolSearchCache.keys().next().value;
    if (firstKey) clientSchoolSearchCache.delete(firstKey);
  }
  return res;
}

export function buildInstantCustomSchool(params: {
  query: string;
  state?: string;
  board?: EducationBoard | string;
  city?: string;
}): School {
  const cleanName = params.query.trim().slice(0, 110);
  const slug =
    cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 48) || 'school';
  const state = params.state && params.state !== 'All' ? params.state : 'India';
  return {
    id: `custom-${slug}`,
    name: cleanName,
    city: (params.city || (state !== 'India' ? state : 'Local Branch')).slice(0, 60),
    state,
    country: 'India',
    board: (params.board as EducationBoard) || 'CBSE',
    schoolType: 'Student Added School',
    verificationCode: 'SCH-2026',
    createdBy: 'student-quick-add',
    verified: false,
  };
}
