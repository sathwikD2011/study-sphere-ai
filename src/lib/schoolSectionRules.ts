export const SRI_GOWTHAMI_SRN_SCHOOL_ID = 'ind_ap_srigowthami_sriramnagar_rjy';
export const SRI_GOWTHAMI_CLASS10_SECTIONS = ['C1', 'C2'] as const;
export const DEFAULT_SCHOOL_SECTIONS = ['A', 'B', 'C', 'D'] as const;

export function isSriGowthamiSriRamNagar(schoolId?: string, schoolName?: string): boolean {
  const id = (schoolId || '').trim().toLowerCase();
  if (id === SRI_GOWTHAMI_SRN_SCHOOL_ID) return true;
  if (id.includes('srigowthami') && (id.includes('sriramnagar') || id.includes('sirramnagar'))) {
    return true;
  }
  const name = (schoolName || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return (
    name.includes('gowthami') &&
    (name.includes('sri ram nagar') || name.includes('sir ram nagar') || name.includes('sriram nagar') || name.includes('sriramnagar'))
  );
}

export function isSriGowthamiClass10(
  schoolId?: string,
  schoolName?: string,
  classLevel?: string
): boolean {
  return String(classLevel || '').trim() === '10' && isSriGowthamiSriRamNagar(schoolId, schoolName);
}

export function getAllowedSectionsForSchool(
  schoolId?: string,
  schoolName?: string,
  classLevel?: string
): string[] {
  if (isSriGowthamiClass10(schoolId, schoolName, classLevel)) {
    return [...SRI_GOWTHAMI_CLASS10_SECTIONS];
  }
  return [...DEFAULT_SCHOOL_SECTIONS];
}

export function normalizeSectionForSchool(
  section: string | undefined,
  schoolId?: string,
  schoolName?: string,
  classLevel?: string
): string {
  const raw = (section || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!isSriGowthamiClass10(schoolId, schoolName, classLevel)) {
    return raw || 'A';
  }
  if (raw === 'C2' || raw === 'CII' || raw === '2' || raw === 'B' || raw === 'D' || raw === 'SEC2') {
    return 'C2';
  }
  if (raw === 'C1' || raw === 'CI' || raw === '1' || raw === 'A' || raw === 'C' || raw === 'SEC1') {
    return 'C1';
  }
  return 'C1';
}

export function normalizeTeachingSectionsForSchool(
  sections: string[] | undefined,
  schoolId?: string,
  schoolName?: string,
  teachingClasses?: string[]
): string[] {
  const isGowthami = isSriGowthamiSriRamNagar(schoolId, schoolName);
  const includes10 = Array.isArray(teachingClasses) && teachingClasses.includes('10');
  if (isGowthami && includes10) {
    const mapped = new Set<string>();
    for (const sec of sections || []) {
      mapped.add(normalizeSectionForSchool(sec, schoolId, schoolName, '10'));
    }
    return mapped.size > 0 ? Array.from(mapped).sort() : [...SRI_GOWTHAMI_CLASS10_SECTIONS];
  }
  const clean = Array.from(
    new Set((sections || []).map((s) => s.trim().toUpperCase()).filter(Boolean))
  );
  return clean.length > 0 ? clean : ['A'];
}
