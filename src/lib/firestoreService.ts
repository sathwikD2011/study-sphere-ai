import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { normalizeSectionForSchool } from './schoolSectionRules';
import type {
  AchievementClaim,
  AdventureProgressRecord,
  CertificateRecord,
  ChapterProgress,
  ChatAttachmentMeta,
  ChatLinkPreview,
  ChatMessageType,
  ClassLevel,
  CoinTransaction,
  CommunityPost,
  DirectChatThread,
  DirectMessage,
  ExamRecord,
  MistakeVaultItem,
  ParentLinkCodeRecord,
  PublicProfile,
  School,
  SchoolAnnouncement,
  SchoolMember,
  SchoolSubmission,
  SectionMessage,
  StudentProgressSummary,
  StudentSubjectMasterySummary,
  StudyNote,
  StudyPlanItem,
  SubjectSyllabus,
  TutorSession,
  UpcomingExamSchedule,
  UserProfile,
} from '../types/studySphere';

export const CURRENT_XP_RESET_EPOCH = '2026-12-season7-zero-all';
const XP_COIN_RESET_AT_MS = Date.UTC(2026, 11, 23, 12, 31, 0);

function getTimestampMs(val: unknown): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: unknown }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  if (val && typeof val === 'object' && 'seconds' in val && typeof (val as { seconds: unknown }).seconds === 'number') {
    return (val as { seconds: number }).seconds * 1000;
  }
  return 0;
}

function normalizeStudentSummaryEpoch(summary: StudentProgressSummary): StudentProgressSummary {
  const updatedMs = getTimestampMs(summary.updatedAt);
  if (updatedMs > 0 && updatedMs >= XP_COIN_RESET_AT_MS) return summary;
  return {
    ...summary,
    xp: 0,
    level: 1,
    streakDays: 0,
    badgesCount: 0,
  };
}

export function computeLevelFromXp(xp: number): number {
  return Math.max(1, Math.floor(xp / 100) + 1);
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

async function deleteSubcollectionDocsBounded(
  uid: string,
  subcollection: 'achievements' | 'syllabusProgress' | 'coinLedger'
): Promise<void> {
  const colRef = collection(db, 'users', uid, subcollection);
  for (let round = 0; round < 5; round += 1) {
    const snap = await getDocs(query(colRef, limit(300)));
    if (snap.empty) break;
    const batch = writeBatch(db);
    for (const d of snap.docs) {
      batch.delete(d.ref);
    }
    await batch.commit();
    if (snap.size < 300) break;
  }
}

export async function ensureUserXpResetEpoch(profile: UserProfile): Promise<UserProfile> {
  const safeXp = Math.max(0, Math.round(Number(profile.xp) || 0));
  const safeWeekly = Math.max(0, Math.round(Number(profile.weeklyXp) || 0));
  const safeMonthly = Math.max(0, Math.round(Number(profile.monthlyXp) || 0));
  const safeLevel = computeLevelFromXp(safeXp);

  // Within the current epoch, never reset or decrease XP; only repair level if out of sync
  if (profile.xpResetEpoch === CURRENT_XP_RESET_EPOCH) {
    if (profile.level === safeLevel) return profile;
    const repaired: UserProfile = {
      ...profile,
      xp: safeXp,
      weeklyXp: safeWeekly,
      monthlyXp: safeMonthly,
      level: safeLevel,
    };
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        level: safeLevel,
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Non-blocking
    }
    return repaired;
  }

  // Epoch rollover: restart XP points & Sphere Coins fresh while keeping the entire account intact
  const resetProfile: UserProfile = {
    ...profile,
    xp: 0,
    weeklyXp: 0,
    monthlyXp: 0,
    level: 1,
    sphereCoins: 0,
    lifetimeCoinsEarned: 0,
    streakDays: 0,
    lastStudyDate: '',
    xpResetEpoch: CURRENT_XP_RESET_EPOCH,
  };

  try {
    await updateDoc(doc(db, 'users', profile.uid), {
      xp: 0,
      weeklyXp: 0,
      monthlyXp: 0,
      level: 1,
      sphereCoins: 0,
      lifetimeCoinsEarned: 0,
      streakDays: 0,
      lastStudyDate: '',
      xpResetEpoch: CURRENT_XP_RESET_EPOCH,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking: continue resetting publicProfiles and local state
  }

  try {
    const pubSnap = await getDoc(doc(db, 'publicProfiles', profile.uid)).catch(() => null);
    if (pubSnap?.exists()) {
      await updateDoc(doc(db, 'publicProfiles', profile.uid), {
        xp: 0,
        weeklyXp: 0,
        monthlyXp: 0,
        level: 1,
        streakDays: 0,
        subjectXp: {},
        badgesCount: 0,
        xpResetEpoch: CURRENT_XP_RESET_EPOCH,
        isOnline: true,
        lastActiveMs: Date.now(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch {
    // Non-blocking
  }

  await deleteSubcollectionDocsBounded(profile.uid, 'achievements').catch(() => undefined);
  await deleteSubcollectionDocsBounded(profile.uid, 'coinLedger').catch(() => undefined);
  return resetProfile;
}

const VALID_CLASSES = new Set<ClassLevel>(['6', '7', '8', '9', '10', '11', '12']);
const VALID_COMPETITIVE = new Set(['None', 'JEE', 'NEET', 'Foundation', 'CUET', 'Olympiad']);

function sanitizeAvatarDataUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().slice(0, 65000);
  if (!trimmed) return '';
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed) ? trimmed : '';
}

function sanitizeSubjectsList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return ['Mathematics', 'Science', 'English'];
  const cleaned = raw
    .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
    .map((s) => s.trim().slice(0, 64))
    .slice(0, 12);
  return cleaned;
}

export async function createOrUpdateUserProfile(profile: UserProfile, isNew: boolean): Promise<void> {
  const userPath = `users/${profile.uid}`;
  const pubPath = `publicProfiles/${profile.uid}`;
  try {
    const cleanDisplayName = (profile.displayName || '').trim().slice(0, 80) || 'Student';
    const cleanNickname = (profile.nickname || '').trim().slice(0, 40) || cleanDisplayName.slice(0, 40) || 'Scholar';
    const cleanCountry = (profile.country || '').trim().slice(0, 64) || 'India';
    const cleanBoard = (profile.board || '').trim().length >= 2 ? profile.board.trim().slice(0, 48) : 'State Board';
    const rawYear = (profile.academicYear || '').trim();
    const cleanAcademicYear = rawYear.length >= 4 ? rawYear.slice(0, 16) : '2026-27';
    const cleanClassLevel: ClassLevel = VALID_CLASSES.has(profile.classLevel) ? profile.classLevel : '10';
    const cleanLanguage = VALID_LANGUAGES.has(profile.preferredLanguage) ? profile.preferredLanguage : 'English';
    const cleanSchoolId = (profile.schoolId || '').trim().slice(0, 128);
    const cleanSchoolName = (profile.schoolName || '').trim().slice(0, 120);
    const cleanSection = normalizeSectionForSchool(
      profile.section,
      cleanSchoolId,
      cleanSchoolName,
      cleanClassLevel
    ).slice(0, 16);
    const cleanSubjects = sanitizeSubjectsList(profile.subjects);
    const cleanAvatarDataUrl = sanitizeAvatarDataUrl(profile.avatarDataUrl);
    const cleanCompetitive = VALID_COMPETITIVE.has(String(profile.competitiveMode || 'None'))
      ? (profile.competitiveMode || 'None')
      : 'None';

    const existingUserSnap = await getDoc(doc(db, 'users', profile.uid)).catch(() => null);
    const existingData = existingUserSnap?.exists()
      ? (existingUserSnap.data() as Partial<UserProfile>)
      : null;
    const effectiveIsNew = isNew && !existingData;

    const existingXp = Math.max(0, Math.round(Number(existingData?.xp || 0)));
    const clientXp = Math.max(0, Math.round(Number(profile.xp || 0)));
    const safeXp = effectiveIsNew
      ? 0
      : existingData
        ? Math.max(existingXp, Math.min(existingXp + 250, clientXp))
        : clientXp;
    const existingWeekly = Math.max(0, Math.round(Number(existingData?.weeklyXp || 0)));
    const safeWeeklyXp = effectiveIsNew
      ? 0
      : Math.max(existingWeekly, Math.round(Number(profile.weeklyXp || 0)));
    const existingMonthly = Math.max(0, Math.round(Number(existingData?.monthlyXp || 0)));
    const safeMonthlyXp = effectiveIsNew
      ? 0
      : Math.max(existingMonthly, Math.round(Number(profile.monthlyXp || 0)));
    const safeLevel = effectiveIsNew ? 1 : computeLevelFromXp(safeXp);

    const existingCoins =
      typeof existingData?.sphereCoins === 'number'
        ? Math.max(0, Math.round(existingData.sphereCoins))
        : undefined;
    const safeCoins =
      typeof profile.sphereCoins === 'number'
        ? existingCoins !== undefined
          ? Math.min(existingCoins + 250, Math.max(0, Math.round(profile.sphereCoins)))
          : Math.max(0, Math.round(profile.sphereCoins))
        : undefined;

    const cleanTeachingClasses = Array.isArray(profile.teachingClasses)
      ? Array.from(
          new Set(
            profile.teachingClasses.filter((c): c is ClassLevel =>
              ['6', '7', '8', '9', '10', '11', '12'].includes(String(c))
            )
          )
        ).slice(0, 7)
      : undefined;
    const cleanTeachingSections = Array.isArray(profile.teachingSections)
      ? Array.from(
          new Set(
            profile.teachingSections
              .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
              .map((s) => s.trim().slice(0, 16))
          )
        ).slice(0, 12)
      : undefined;
    const cleanTeachingSubjects = Array.isArray(profile.teachingSubjects)
      ? Array.from(
          new Set(
            profile.teachingSubjects
              .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
              .map((s) => s.trim().slice(0, 64))
          )
        ).slice(0, 14)
      : undefined;
    const cleanLinkedChildren = Array.isArray(profile.linkedChildrenUids)
      ? Array.from(
          new Set(
            profile.linkedChildrenUids
              .filter((id): id is string => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(id))
          )
        ).slice(0, 8)
      : undefined;
    const effectiveParentCode =
      profile.role === 'student'
        ? ((profile.parentLinkCode || generateStudentParentCode(profile.uid))
            .trim()
            .toUpperCase()
            .replace(/[^A-Z0-9-]/g, '')
            .slice(0, 16) || generateStudentParentCode(profile.uid))
        : (profile.parentLinkCode || '')
            .trim()
            .toUpperCase()
            .replace(/[^A-Z0-9-]/g, '')
            .slice(0, 16);

    const userPayload: Record<string, unknown> = {
      uid: profile.uid,
      email: (profile.email || '').trim().slice(0, 256),
      displayName: cleanDisplayName,
      nickname: cleanNickname,
      role: effectiveIsNew && !['student', 'teacher', 'parent'].includes(profile.role) ? 'student' : profile.role,
      country: cleanCountry,
      board: cleanBoard,
      classLevel: cleanClassLevel,
      academicYear: cleanAcademicYear,
      schoolId: cleanSchoolId,
      schoolName: cleanSchoolName,
      section: cleanSection,
      preferredLanguage: cleanLanguage,
      subjects: cleanSubjects,
      competitiveMode: cleanCompetitive,
      avatarDataUrl: cleanAvatarDataUrl,
      ...(profile.avatarConfig ? { avatarConfig: profile.avatarConfig } : {}),
      themePreferences: profile.themePreferences,
      parentConsent: Boolean(profile.parentConsent),
      ...(cleanTeachingClasses ? { teachingClasses: cleanTeachingClasses } : {}),
      ...(cleanTeachingSections ? { teachingSections: cleanTeachingSections } : {}),
      ...(cleanTeachingSubjects ? { teachingSubjects: cleanTeachingSubjects } : {}),
      ...(effectiveParentCode ? { parentLinkCode: effectiveParentCode } : {}),
      ...(cleanLinkedChildren ? { linkedChildrenUids: cleanLinkedChildren } : {}),
      xp: safeXp,
      weeklyXp: safeWeeklyXp,
      monthlyXp: safeMonthlyXp,
      level: safeLevel,
      ...(effectiveIsNew
        ? { sphereCoins: 0, lifetimeCoinsEarned: 0 }
        : {
            ...(safeCoins !== undefined ? { sphereCoins: safeCoins } : {}),
            ...(typeof profile.lifetimeCoinsEarned === 'number'
              ? {
                  lifetimeCoinsEarned: Math.max(
                    Math.round(Number(existingData?.lifetimeCoinsEarned || 0)),
                    Math.round(profile.lifetimeCoinsEarned)
                  ),
                }
              : {}),
          }),
      ...(Array.isArray(profile.unlockedItemIds)
        ? { unlockedItemIds: profile.unlockedItemIds.slice(0, 120) }
        : {}),
      ...(profile.profileTheme ? { profileTheme: profile.profileTheme.slice(0, 48) } : {}),
      leaderboardVisible: true,
      ...(typeof profile.improvementScore === 'number'
        ? { improvementScore: Math.max(0, Math.round(profile.improvementScore)) }
        : {}),
      ...(profile.squadId ? { squadId: profile.squadId.slice(0, 128) } : {}),
      ...(profile.squadName ? { squadName: profile.squadName.slice(0, 64) } : {}),
      streakDays: Math.max(0, Math.round(profile.streakDays || 0)),
      lastStudyDate: (profile.lastStudyDate || new Date().toISOString().slice(0, 10)).slice(0, 32),
      ...(profile.lastStreakPenaltyDate
        ? { lastStreakPenaltyDate: profile.lastStreakPenaltyDate.slice(0, 32) }
        : {}),
      ...(profile.targetExamDate !== undefined
        ? { targetExamDate: String(profile.targetExamDate || '').trim().slice(0, 16) }
        : {}),
      ...(profile.targetExamName !== undefined
        ? { targetExamName: String(profile.targetExamName || '').trim().slice(0, 80) }
        : {}),
      ...(typeof profile.targetPercentage === 'number' && Number.isFinite(profile.targetPercentage)
        ? { targetPercentage: Math.min(100, Math.max(50, Math.round(profile.targetPercentage))) }
        : {}),
      ...(typeof profile.syllabusConfirmed === 'boolean'
        ? { syllabusConfirmed: profile.syllabusConfirmed }
        : {}),
      ...(profile.customSyllabusTopicsNote !== undefined
        ? { customSyllabusTopicsNote: String(profile.customSyllabusTopicsNote || '').trim().slice(0, 300) }
        : {}),
      ...(profile.favoriteFilmIndustry !== undefined
        ? { favoriteFilmIndustry: String(profile.favoriteFilmIndustry || '').trim().slice(0, 64) }
        : {}),
      ...(profile.favoriteMovieCharacter !== undefined
        ? { favoriteMovieCharacter: String(profile.favoriteMovieCharacter || '').trim().slice(0, 80) }
        : {}),
      xpResetEpoch: profile.xpResetEpoch || CURRENT_XP_RESET_EPOCH,
      updatedAt: serverTimestamp(),
    };
    if (effectiveIsNew) {
      userPayload.createdAt = serverTimestamp();
    }

    const pubPayload: Record<string, unknown> = {
      uid: profile.uid,
      displayName: cleanDisplayName,
      nickname: cleanNickname,
      avatarHue: (profile.themePreferences?.accent || 'indigo').slice(0, 24),
      avatarDataUrl: cleanAvatarDataUrl,
      ...(profile.avatarConfig ? { avatarConfig: profile.avatarConfig } : {}),
      board: cleanBoard,
      classLevel: cleanClassLevel,
      academicYear: cleanAcademicYear,
      schoolId: cleanSchoolId,
      section: cleanSection,
      xp: safeXp,
      weeklyXp: safeWeeklyXp,
      monthlyXp: safeMonthlyXp,
      level: safeLevel,
      streakDays: Math.max(0, Math.round(profile.streakDays || 0)),
      leaderboardVisible: true,
      ...(typeof profile.improvementScore === 'number'
        ? { improvementScore: Math.max(0, Math.min(10000, Math.round(profile.improvementScore))) }
        : {}),
      ...(profile.squadId ? { squadId: profile.squadId.slice(0, 128) } : {}),
      ...(profile.squadName ? { squadName: profile.squadName.slice(0, 64) } : {}),
      xpResetEpoch: profile.xpResetEpoch || CURRENT_XP_RESET_EPOCH,
      isOnline: true,
      lastActiveMs: Date.now(),
      updatedAt: serverTimestamp(),
    };
    if (effectiveIsNew) {
      pubPayload.badgesCount = 0;
    }

    if (effectiveIsNew) {
      const batch = writeBatch(db);
      batch.set(doc(db, 'users', profile.uid), userPayload);
      batch.set(doc(db, 'publicProfiles', profile.uid), pubPayload);
      await batch.commit();
    } else {
      const { role: _ignoredRole, uid: _ignoredUid, createdAt: _ignoredCreated, ...updatableUserFields } = userPayload;
      await updateDoc(doc(db, 'users', profile.uid), updatableUserFields);

      // Sync publicProfiles safely without blocking or rolling back users/{uid}
      const pubRef = doc(db, 'publicProfiles', profile.uid);
      const pubSnap = await getDoc(pubRef).catch(() => null);
      if (pubSnap?.exists()) {
        const pubExistingXp = Math.max(0, Math.round(Number(pubSnap.data()?.xp || 0)));
        const boundedPubXp = Math.max(pubExistingXp, Math.min(pubExistingXp + 250, safeXp));
        await updateDoc(pubRef, {
          ...pubPayload,
          xp: boundedPubXp,
          weeklyXp: boundedPubXp < safeXp ? boundedPubXp : safeWeeklyXp,
          monthlyXp: boundedPubXp < safeXp ? boundedPubXp : safeMonthlyXp,
          level: computeLevelFromXp(boundedPubXp),
        }).catch(() => undefined);
        if (boundedPubXp < safeXp) {
          void stepPublicProfileToTarget(profile.uid, profile, safeXp, safeWeeklyXp, safeMonthlyXp, boundedPubXp);
        }
      } else {
        await setDoc(pubRef, {
          ...pubPayload,
          xp: 0,
          weeklyXp: 0,
          monthlyXp: 0,
          level: 1,
        }).catch(() => undefined);
        if (safeXp > 0) {
          void stepPublicProfileToTarget(profile.uid, profile, safeXp, safeWeeklyXp, safeMonthlyXp, 0);
        }
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${userPath} & ${pubPath}`);
  }
}

export async function loadUserSubcollection<T>(
  uid: string,
  subcollection: string
): Promise<T[]> {
  const path = `users/${uid}/${subcollection}`;
  try {
    const q = query(collection(db, 'users', uid, subcollection), where('uid', '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as object) }) as T);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveChapterProgress(uid: string, progress: ChapterProgress): Promise<void> {
  const id = progress.chapterId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `users/${uid}/syllabusProgress/${id}`;
  try {
    await setDoc(
      doc(db, 'users', uid, 'syllabusProgress', id),
      {
        uid,
        subject: progress.subject.slice(0, 64),
        chapterId: id,
        chapterTitle: progress.chapterTitle.slice(0, 160),
        completed: Boolean(progress.completed),
        understandingScore: Math.min(100, Math.max(0, Math.round(progress.understandingScore))),
        isWeak: Boolean(progress.isWeak),
        completedTopics: (progress.completedTopics || []).slice(0, 50),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveStudyPlanItem(uid: string, item: StudyPlanItem, isNew: boolean): Promise<void> {
  const id = item.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `users/${uid}/studyPlans/${id}`;
  const docRef = doc(db, 'users', uid, 'studyPlans', id);
  const payload: Record<string, unknown> = {
    uid,
    date: item.date.slice(0, 16),
    startTime: item.startTime.slice(0, 16),
    durationMinutes: Math.min(480, Math.max(5, Math.round(item.durationMinutes))),
    subject: item.subject.slice(0, 64),
    chapterTitle: item.chapterTitle.slice(0, 160),
    taskType: item.taskType,
    completed: Boolean(item.completed),
    source: item.source,
    updatedAt: serverTimestamp(),
  };
  const updateFields = {
    date: payload.date,
    startTime: payload.startTime,
    durationMinutes: payload.durationMinutes,
    subject: payload.subject,
    chapterTitle: payload.chapterTitle,
    taskType: payload.taskType,
    completed: payload.completed,
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      try {
        await setDoc(docRef, { ...payload, createdAt: serverTimestamp() });
      } catch (createErr) {
        const msg = createErr instanceof Error ? createErr.message.toLowerCase() : '';
        if (!msg.includes('offline') && !msg.includes('unavailable')) {
          const snap = await getDoc(docRef).catch(() => null);
          if (snap?.exists()) {
            await updateDoc(docRef, updateFields);
            return;
          }
        }
        throw createErr;
      }
    } else {
      try {
        await updateDoc(docRef, updateFields);
      } catch (updateErr) {
        const msg = updateErr instanceof Error ? updateErr.message.toLowerCase() : '';
        if (msg.includes('not-found') || msg.includes('no document to update')) {
          await setDoc(docRef, { ...payload, createdAt: serverTimestamp() });
          return;
        }
        throw updateErr;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveStudyPlanBatch(uid: string, items: StudyPlanItem[]): Promise<void> {
  if (items.length === 0) return;
  const path = `users/${uid}/studyPlans`;
  try {
    const batch = writeBatch(db);
    for (const item of items.slice(0, 50)) {
      const id = item.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
      batch.set(doc(db, 'users', uid, 'studyPlans', id), {
        uid,
        date: item.date.slice(0, 16),
        startTime: item.startTime.slice(0, 16),
        durationMinutes: Math.min(480, Math.max(5, Math.round(item.durationMinutes))),
        subject: item.subject.slice(0, 64),
        chapterTitle: item.chapterTitle.slice(0, 160),
        taskType: item.taskType,
        completed: Boolean(item.completed),
        source: item.source,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeStudyPlanItem(uid: string, id: string): Promise<void> {
  const path = `users/${uid}/studyPlans/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'studyPlans', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveExamSchedule(
  uid: string,
  schedule: UpcomingExamSchedule,
  isNew: boolean
): Promise<void> {
  const id = schedule.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || `exsched_${Date.now()}`;
  const path = `users/${uid}/examSchedules/${id}`;
  const docRef = doc(db, 'users', uid, 'examSchedules', id);
  const safeExamDate = /^\d{4}-\d{2}-\d{2}$/.test(schedule.examDate)
    ? schedule.examDate
    : new Date().toISOString().slice(0, 10);
  const safeChapters = (schedule.syllabusChapters || [])
    .map((c) => String(c || '').trim().slice(0, 160))
    .filter(Boolean)
    .slice(0, 30);
  const safeReminderDays = Array.isArray(schedule.reminderDaysBefore)
    ? schedule.reminderDaysBefore
        .map((n) => Math.max(0, Math.min(90, Math.round(Number(n)))))
        .filter((n) => Number.isFinite(n))
        .slice(0, 8)
    : [14, 7, 3, 1, 0];

  const nowMs = Date.now();
  const baseFields: Record<string, unknown> = {
    examName: (schedule.examName || 'Upcoming Exam').trim().slice(0, 100) || 'Upcoming Exam',
    subject: (schedule.subject || 'Mathematics').trim().slice(0, 64) || 'Mathematics',
    examDate: safeExamDate,
    examTime: (schedule.examTime || '09:00').trim().slice(0, 8) || '09:00',
    syllabusChapters: safeChapters,
    ...(schedule.customTopicsNote !== undefined
      ? { customTopicsNote: String(schedule.customTopicsNote || '').trim().slice(0, 500) }
      : {}),
    reminderDaysBefore: safeReminderDays,
    reminderEnabled: Boolean(schedule.reminderEnabled),
    updatedAtMs: Math.max(0, Math.round(schedule.updatedAtMs || nowMs)),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      try {
        await setDoc(docRef, {
          id,
          uid,
          ...baseFields,
          createdAtMs: Math.max(0, Math.round(schedule.createdAtMs || nowMs)),
          createdAt: serverTimestamp(),
        });
      } catch (createErr) {
        const msg = createErr instanceof Error ? createErr.message.toLowerCase() : '';
        if (!msg.includes('offline') && !msg.includes('unavailable')) {
          const snap = await getDoc(docRef).catch(() => null);
          if (snap?.exists()) {
            await updateDoc(docRef, baseFields);
            return;
          }
        }
        throw createErr;
      }
    } else {
      try {
        await updateDoc(docRef, baseFields);
      } catch (updateErr) {
        const msg = updateErr instanceof Error ? updateErr.message.toLowerCase() : '';
        if (msg.includes('not-found') || msg.includes('no document to update')) {
          await setDoc(docRef, {
            id,
            uid,
            ...baseFields,
            createdAtMs: Math.max(0, Math.round(schedule.createdAtMs || nowMs)),
            createdAt: serverTimestamp(),
          });
          return;
        }
        throw updateErr;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeExamSchedule(uid: string, id: string): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `users/${uid}/examSchedules/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'examSchedules', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveMistakeVaultItem(
  uid: string,
  item: MistakeVaultItem,
  isNew: boolean
): Promise<void> {
  const id = item.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || `mst_${Date.now()}`;
  const path = `users/${uid}/mistakeVault/${id}`;
  const docRef = doc(db, 'users', uid, 'mistakeVault', id);
  const safeOptions = Array.isArray(item.options)
    ? item.options
        .map((o) => String(o || '').trim().slice(0, 300))
        .filter(Boolean)
        .slice(0, 6)
    : undefined;
  const nowMs = Date.now();
  const validCategories = ['conceptual', 'calculation', 'incomplete', 'memory', 'diagram_units', 'misread'];
  const safeErrorCategory =
    item.errorCategory && validCategories.includes(item.errorCategory)
      ? item.errorCategory
      : undefined;
  const safeFields: Record<string, unknown> = {
    studentAnswer: String(item.studentAnswer || '').trim().slice(0, 800),
    correctAnswer: String(item.correctAnswer || 'Review textbook concept').trim().slice(0, 800) || 'Review textbook concept',
    ...(safeOptions !== undefined ? { options: safeOptions } : {}),
    ...(safeErrorCategory ? { errorCategory: safeErrorCategory } : {}),
    explanation: String(item.explanation || '').trim().slice(0, 1200),
    mistakeCount: Math.max(1, Math.min(1000, Math.round(Number(item.mistakeCount) || 1))),
    clearedCount: Math.max(0, Math.min(1000, Math.round(Number(item.clearedCount) || 0))),
    status: item.status === 'cleared' ? 'cleared' : 'active',
    updatedAtMs: Math.max(0, Math.round(item.updatedAtMs || nowMs)),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(docRef, {
        id,
        uid,
        subject: (item.subject || 'Science').trim().slice(0, 64) || 'Science',
        chapter: (item.chapter || 'Core Concept').trim().slice(0, 160) || 'Core Concept',
        source:
          item.source === 'arena' || item.source === 'viva' || item.source === 'studio_quiz'
            ? item.source
            : 'exam',
        questionPrompt: (item.questionPrompt || 'Review question').trim().slice(0, 1200) || 'Review question',
        ...safeFields,
        createdAtMs: Math.max(0, Math.round(item.createdAtMs || nowMs)),
        createdAt: serverTimestamp(),
      });
    } else {
      try {
        await updateDoc(docRef, safeFields);
      } catch (updateErr) {
        const msg = updateErr instanceof Error ? updateErr.message.toLowerCase() : '';
        if (msg.includes('not-found') || msg.includes('no document to update')) {
          await setDoc(docRef, {
            id,
            uid,
            subject: (item.subject || 'Science').trim().slice(0, 64) || 'Science',
            chapter: (item.chapter || 'Core Concept').trim().slice(0, 160) || 'Core Concept',
            source:
              item.source === 'arena' || item.source === 'viva' || item.source === 'studio_quiz'
                ? item.source
                : 'exam',
            questionPrompt: (item.questionPrompt || 'Review question').trim().slice(0, 1200) || 'Review question',
            ...safeFields,
            createdAtMs: Math.max(0, Math.round(item.createdAtMs || nowMs)),
            createdAt: serverTimestamp(),
          });
          return;
        }
        throw updateErr;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeMistakeVaultItem(uid: string, id: string): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `users/${uid}/mistakeVault/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'mistakeVault', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveExamRecord(uid: string, exam: ExamRecord, isNew: boolean): Promise<void> {
  const id = exam.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || `exam_${Date.now()}`;
  const path = `users/${uid}/exams/${id}`;
  const docRef = doc(db, 'users', uid, 'exams', id);
  const safeChapters = (Array.isArray(exam.chapters) ? exam.chapters : [])
    .map((c) => String(c || '').trim().slice(0, 160))
    .filter(Boolean)
    .slice(0, 10);
  if (safeChapters.length === 0) {
    safeChapters.push('General Revision');
  }
  const safeSubject = (exam.subject || 'General Studies').trim().slice(0, 64) || 'General Studies';
  const safeTotalMarks = Math.min(500, Math.max(1, Math.round(Number(exam.totalMarks) || 20)));
  const safeDuration = Math.min(240, Math.max(5, Math.round(Number(exam.durationMinutes) || 30)));
  const safeMode = exam.mode === 'written' ? 'written' : 'online';
  const validDiffs = new Set(['Easy', 'Medium', 'Hard', 'Board Standard', 'Competitive']);
  const safeDifficulty = validDiffs.has(exam.difficulty) ? exam.difficulty : 'Board Standard';
  const validStatuses = new Set(['assigned', 'in_progress', 'submitted', 'evaluated', 'recheck_requested', 'teacher_reviewed']);
  const safeStatus = validStatuses.has(exam.status) ? exam.status : 'evaluated';

  const createPayload: Record<string, unknown> = {
    uid,
    subject: safeSubject,
    chapters: safeChapters,
    mode: safeMode,
    difficulty: safeDifficulty,
    totalMarks: safeTotalMarks,
    durationMinutes: safeDuration,
    ...(exam.paperTitle ? { paperTitle: String(exam.paperTitle).slice(0, 200) } : {}),
    ...(exam.instructions ? { instructions: String(exam.instructions).slice(0, 1000) } : {}),
    questions: (Array.isArray(exam.questions) ? exam.questions : []).slice(0, 50),
    studentAnswers: exam.studentAnswers && typeof exam.studentAnswers === 'object' ? exam.studentAnswers : {},
    ...(exam.evaluation && typeof exam.evaluation === 'object' ? { evaluation: exam.evaluation } : {}),
    ...(Array.isArray(exam.recheckHistory) ? { recheckHistory: exam.recheckHistory.slice(0, 10) } : {}),
    ...(typeof exam.provisionalMarks === 'number' && Number.isFinite(exam.provisionalMarks)
      ? { provisionalMarks: Math.min(500, Math.max(0, exam.provisionalMarks)) }
      : {}),
    ...(typeof exam.percentage === 'number' && Number.isFinite(exam.percentage)
      ? { percentage: Math.min(100, Math.max(0, exam.percentage)) }
      : {}),
    status: safeStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const updatePayload: Record<string, unknown> = {
    status: safeStatus,
    updatedAt: serverTimestamp(),
  };
  if (exam.studentAnswers && typeof exam.studentAnswers === 'object') updatePayload.studentAnswers = exam.studentAnswers;
  if (exam.evaluation && typeof exam.evaluation === 'object') updatePayload.evaluation = exam.evaluation;
  if (Array.isArray(exam.recheckHistory)) updatePayload.recheckHistory = exam.recheckHistory.slice(0, 10);
  if (typeof exam.provisionalMarks === 'number' && Number.isFinite(exam.provisionalMarks)) {
    updatePayload.provisionalMarks = Math.min(500, Math.max(0, exam.provisionalMarks));
  }
  if (typeof exam.percentage === 'number' && Number.isFinite(exam.percentage)) {
    updatePayload.percentage = Math.min(100, Math.max(0, exam.percentage));
  }

  try {
    if (isNew) {
      try {
        await setDoc(docRef, createPayload);
      } catch (createErr) {
        const msg = createErr instanceof Error ? createErr.message.toLowerCase() : '';
        if (!msg.includes('offline') && !msg.includes('unavailable')) {
          const snap = await getDoc(docRef).catch(() => null);
          if (snap?.exists()) {
            if (snap.data()?.status === 'teacher_reviewed') return;
            await updateDoc(docRef, updatePayload);
            return;
          }
        }
        throw createErr;
      }
    } else {
      try {
        await updateDoc(docRef, updatePayload);
      } catch (updateErr) {
        const msg = updateErr instanceof Error ? updateErr.message.toLowerCase() : '';
        if (msg.includes('not-found') || msg.includes('no document to update')) {
          await setDoc(docRef, createPayload);
          return;
        }
        if (msg.includes('permission') || msg.includes('insufficient')) {
          const snap = await getDoc(docRef).catch(() => null);
          if (snap?.exists() && snap.data()?.status === 'teacher_reviewed') {
            return;
          }
        }
        throw updateErr;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveStudyNote(uid: string, note: StudyNote, isNew: boolean): Promise<void> {
  const id = note.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `users/${uid}/notes/${id}`;
  const docRef = doc(db, 'users', uid, 'notes', id);
  const safeTitle = note.title.trim().slice(0, 160) || 'Study Note';
  const safeSubject = note.subject.trim().slice(0, 64) || 'General Studies';
  const updatePayload = {
    title: safeTitle,
    subject: safeSubject,
    chapter: (note.chapter || '').slice(0, 160),
    type: note.type,
    content: note.content.slice(0, 12000),
    flashcards: (note.flashcards || []).slice(0, 40),
    updatedAt: serverTimestamp(),
  };
  const createPayload = {
    uid,
    ...updatePayload,
    createdAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      try {
        await setDoc(docRef, createPayload);
      } catch (createErr) {
        const msg = createErr instanceof Error ? createErr.message.toLowerCase() : '';
        if (!msg.includes('offline') && !msg.includes('unavailable')) {
          const snap = await getDoc(docRef).catch(() => null);
          if (snap?.exists()) {
            await updateDoc(docRef, updatePayload);
            return;
          }
        }
        throw createErr;
      }
    } else {
      try {
        await updateDoc(docRef, updatePayload);
      } catch (updateErr) {
        const msg = updateErr instanceof Error ? updateErr.message.toLowerCase() : '';
        if (msg.includes('not-found') || msg.includes('no document to update')) {
          await setDoc(docRef, createPayload);
          return;
        }
        throw updateErr;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeStudyNote(uid: string, id: string): Promise<void> {
  const path = `users/${uid}/notes/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'notes', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveTutorSession(uid: string, session: TutorSession, isNew: boolean): Promise<void> {
  const id = session.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `users/${uid}/tutorSessions/${id}`;
  const docRef = doc(db, 'users', uid, 'tutorSessions', id);
  const safeTitle = session.title.trim().slice(0, 140) || 'Study Companion Chat';
  const safeSubject = (session.subject || 'General Studies').trim().slice(0, 64) || 'General Studies';
  const updatePayload = {
    title: safeTitle,
    subject: safeSubject,
    messages: session.messages.slice(-80),
    updatedAt: serverTimestamp(),
  };
  const createPayload = {
    uid,
    ...updatePayload,
    createdAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      try {
        await setDoc(docRef, createPayload);
      } catch (createErr) {
        const msg = createErr instanceof Error ? createErr.message.toLowerCase() : '';
        if (!msg.includes('offline') && !msg.includes('unavailable')) {
          const snap = await getDoc(docRef).catch(() => null);
          if (snap?.exists()) {
            await updateDoc(docRef, updatePayload);
            return;
          }
        }
        throw createErr;
      }
    } else {
      try {
        await updateDoc(docRef, updatePayload);
      } catch (updateErr) {
        const msg = updateErr instanceof Error ? updateErr.message.toLowerCase() : '';
        if (msg.includes('not-found') || msg.includes('no document to update')) {
          await setDoc(docRef, createPayload);
          return;
        }
        throw updateErr;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCoinTransactionToStore(
  uid: string,
  tx: CoinTransaction
): Promise<void> {
  const id = tx.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  try {
    await setDoc(doc(db, 'users', uid, 'coinLedger', id), {
      id,
      uid,
      delta: Math.round(tx.delta),
      balanceAfter: Math.max(0, Math.round(tx.balanceAfter)),
      reason: tx.reason.slice(0, 160),
      kind: tx.kind,
      claimKey: tx.claimKey.slice(0, 160),
      createdAtMs: tx.createdAtMs,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking fallback when offline or demo
  }
}

export async function saveCertificateToStore(
  uid: string,
  cert: CertificateRecord
): Promise<void> {
  const id = cert.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  try {
    await setDoc(doc(db, 'users', uid, 'certificates', id), {
      id,
      certificateCode: cert.certificateCode.slice(0, 40),
      uid,
      studentName: cert.studentName.slice(0, 100),
      board: cert.board.slice(0, 48),
      classLevel: cert.classLevel.slice(0, 8),
      achievementTitle: cert.achievementTitle.slice(0, 140),
      category: cert.category,
      ...(cert.scoreDetail ? { scoreDetail: cert.scoreDetail.slice(0, 80) } : {}),
      issuedAtMs: cert.issuedAtMs,
      verificationHash: cert.verificationHash.slice(0, 64),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking fallback
  }
}

export async function saveAdventureProgressToStore(
  uid: string,
  record: AdventureProgressRecord
): Promise<void> {
  const worldId = record.worldId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
  try {
    await setDoc(
      doc(db, 'users', uid, 'adventureProgress', worldId),
      {
        uid,
        worldId,
        completedStageIds: record.completedStageIds.slice(0, 30),
        starsByStage: record.starsByStage,
        updatedAtMs: Date.now(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // Non-blocking fallback
  }
}

const VALID_LANGUAGES = new Set([
  'English',
  'Hindi',
  'Telugu',
  'Tamil',
  'Kannada',
  'Marathi',
  'Bengali',
  'Gujarati',
  'Malayalam',
  'Punjabi',
  'Odia',
]);

async function stepPublicProfileToTarget(
  uid: string,
  profile: UserProfile,
  targetXp: number,
  targetWeeklyXp: number,
  targetMonthlyXp: number,
  startXp: number
): Promise<void> {
  const pubRef = doc(db, 'publicProfiles', uid);
  const cleanClassLevel: ClassLevel = VALID_CLASSES.has(profile.classLevel) ? profile.classLevel : '10';
  let cursor = Math.max(0, Math.round(startXp));
  while (cursor < targetXp) {
    const nextStep = Math.min(targetXp, cursor + 250);
    await updateDoc(pubRef, {
      xp: nextStep,
      weeklyXp: nextStep === targetXp ? Math.max(nextStep, targetWeeklyXp) : nextStep,
      monthlyXp: nextStep === targetXp ? Math.max(nextStep, targetMonthlyXp) : nextStep,
      level: computeLevelFromXp(nextStep),
      schoolId: (profile.schoolId || '').trim().slice(0, 128),
      section: (profile.section || '').trim().slice(0, 16) || 'A',
      classLevel: cleanClassLevel,
      xpResetEpoch: CURRENT_XP_RESET_EPOCH,
      isOnline: true,
      lastActiveMs: Date.now(),
      updatedAt: serverTimestamp(),
    }).catch(() => undefined);
    cursor = nextStep;
  }
}

async function syncPublicProfileAfterReward(
  uid: string,
  profile: UserProfile,
  targetXp: number,
  targetWeeklyXp: number,
  targetMonthlyXp: number,
  newImprovementScore: number,
  xpDelta: number,
  subjectName?: string
): Promise<void> {
  const pubRef = doc(db, 'publicProfiles', uid);
  const cleanDisplayName = (profile.displayName || '').trim().slice(0, 80) || 'Student';
  const cleanNickname = (profile.nickname || cleanDisplayName).trim().slice(0, 40) || 'Scholar';
  const cleanBoard = (profile.board || '').trim().length >= 2 ? profile.board.trim().slice(0, 48) : 'State Board';
  const cleanAcademicYear = sanitizeAcademicYear(profile.academicYear);
  const cleanClassLevel: ClassLevel = VALID_CLASSES.has(profile.classLevel) ? profile.classLevel : '10';
  const cleanAvatarDataUrl = sanitizeAvatarDataUrl(profile.avatarDataUrl);
  const safeStreak = Math.max(0, Math.min(10000, Math.round(Number(profile.streakDays || 0))));

  try {
    const pubSnap = await getDoc(pubRef).catch(() => null);
    const existingSubjectXp: Record<string, number> =
      pubSnap?.exists() && pubSnap.data()?.subjectXp && typeof pubSnap.data()?.subjectXp === 'object'
        ? { ...(pubSnap.data()?.subjectXp as Record<string, number>) }
        : {};
    if (subjectName && xpDelta > 0) {
      existingSubjectXp[subjectName] = (existingSubjectXp[subjectName] || 0) + xpDelta;
    }

    if (pubSnap?.exists()) {
      const pubExistingXp = Math.max(0, Math.round(Number(pubSnap.data()?.xp || 0)));
      const boundedPubXp = Math.max(pubExistingXp, Math.min(pubExistingXp + 250, targetXp));
      await updateDoc(pubRef, {
        displayName: cleanDisplayName,
        nickname: cleanNickname,
        avatarHue: (profile.themePreferences?.accent || 'indigo').slice(0, 24),
        avatarDataUrl: cleanAvatarDataUrl,
        ...(profile.avatarConfig ? { avatarConfig: profile.avatarConfig } : {}),
        board: cleanBoard,
        classLevel: cleanClassLevel,
        academicYear: cleanAcademicYear,
        schoolId: (profile.schoolId || '').trim().slice(0, 128),
        section: (profile.section || '').trim().slice(0, 16) || 'A',
        xp: boundedPubXp,
        weeklyXp: boundedPubXp < targetXp ? boundedPubXp : Math.max(targetWeeklyXp, boundedPubXp),
        monthlyXp: boundedPubXp < targetXp ? boundedPubXp : Math.max(targetMonthlyXp, boundedPubXp),
        level: computeLevelFromXp(boundedPubXp),
        streakDays: safeStreak,
        improvementScore: Math.max(0, Math.min(10000, Math.round(newImprovementScore))),
        leaderboardVisible: true,
        subjectXp: existingSubjectXp,
        xpResetEpoch: CURRENT_XP_RESET_EPOCH,
        isOnline: true,
        lastActiveMs: Date.now(),
        updatedAt: serverTimestamp(),
      });
      if (boundedPubXp < targetXp) {
        void stepPublicProfileToTarget(uid, profile, targetXp, targetWeeklyXp, targetMonthlyXp, boundedPubXp);
      }
    } else {
      await setDoc(pubRef, {
        uid,
        displayName: cleanDisplayName,
        nickname: cleanNickname,
        avatarHue: (profile.themePreferences?.accent || 'indigo').slice(0, 24),
        avatarDataUrl: cleanAvatarDataUrl,
        ...(profile.avatarConfig ? { avatarConfig: profile.avatarConfig } : {}),
        board: cleanBoard,
        classLevel: cleanClassLevel,
        academicYear: cleanAcademicYear,
        schoolId: (profile.schoolId || '').trim().slice(0, 128),
        section: (profile.section || '').trim().slice(0, 16) || 'A',
        xp: 0,
        weeklyXp: 0,
        monthlyXp: 0,
        level: 1,
        streakDays: safeStreak,
        improvementScore: Math.max(0, Math.min(10000, Math.round(newImprovementScore))),
        leaderboardVisible: true,
        subjectXp: existingSubjectXp,
        xpResetEpoch: CURRENT_XP_RESET_EPOCH,
        isOnline: true,
        lastActiveMs: Date.now(),
        updatedAt: serverTimestamp(),
      });
      if (targetXp > 0) {
        void stepPublicProfileToTarget(uid, profile, targetXp, targetWeeklyXp, targetMonthlyXp, 0);
      }
    }
  } catch {
    // Non-blocking: leaderboard also overlays live user XP on client; never abort user XP save
  }
}

const VALID_ACTIVITY_TYPES = new Set<AchievementClaim['activityType']>([
  'daily_exam',
  'score_80',
  'score_90',
  'improvement',
  'revision',
  'chapter_complete',
  'challenge',
  'daily_mission',
  'adventure_stage',
  'quiz_battle',
  'squad_challenge',
  'level_bonus',
]);

export async function claimXpReward(
  uid: string,
  profile: UserProfile,
  claimKey: string,
  activityType: AchievementClaim['activityType'],
  xpAwarded: number,
  badgeId?: string,
  subjectName?: string,
  extras?: { coinsAwarded?: number; receiptSignature?: string; improvementIncrement?: number }
): Promise<{
  awarded: boolean;
  newXp: number;
  newLevel: number;
  newWeeklyXp: number;
  newMonthlyXp: number;
  newCoins: number;
  newLifetimeCoins: number;
  newImprovementScore: number;
}> {
  const cleanKey = claimKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || `claim_${Date.now()}`;
  const cleanActivityType: AchievementClaim['activityType'] = VALID_ACTIVITY_TYPES.has(activityType)
    ? activityType
    : 'challenge';
  const cleanXp = Math.max(0, Math.min(100, Math.round(Number(xpAwarded) || 0)));
  const coinsDelta = Math.max(0, Math.min(250, Math.round(Number(extras?.coinsAwarded) || 0)));
  const impInc = Math.max(
    0,
    Math.min(
      100,
      Math.round(Number(extras?.improvementIncrement ?? (cleanActivityType === 'improvement' ? 15 : 0)) || 0)
    )
  );
  const claimPath = `users/${uid}/achievements/${cleanKey}`;

  try {
    const claimRef = doc(db, 'users', uid, 'achievements', cleanKey);
    const userRef = doc(db, 'users', uid);

    // Ensure users/{uid} exists before transaction (rule allow create requires xp == 0, level == 1).
    // Do not swallow creation errors so we never write an orphaned claim without updating XP.
    const preUserSnap = await getDoc(userRef);
    if (!preUserSnap.exists()) {
      await createOrUpdateUserProfile(
        { ...profile, xp: 0, weeklyXp: 0, monthlyXp: 0, level: 1, sphereCoins: 0 },
        true
      );
    }

    const txResult = await runTransaction(db, async (tx) => {
      const [claimSnap, userSnap] = await Promise.all([
        tx.get(claimRef),
        tx.get(userRef),
      ]);

      if (!userSnap.exists()) {
        throw new Error('Profile document is missing. Please refresh and try again.');
      }

      const userData = userSnap.data() as Partial<UserProfile>;
      const serverXp = Math.max(0, Math.min(10_000_000, Math.round(Number(userData.xp ?? 0) || 0)));
      const serverWeeklyXp = Math.max(0, Math.min(1_000_000, Math.round(Number(userData.weeklyXp ?? 0) || 0)));
      const serverMonthlyXp = Math.max(0, Math.min(5_000_000, Math.round(Number(userData.monthlyXp ?? 0) || 0)));
      const serverCoins = Math.max(0, Math.min(1_000_000, Math.round(Number(userData.sphereCoins ?? 0) || 0)));
      const serverLifetimeCoins = Math.max(
        serverCoins,
        Math.min(1_000_000, Math.round(Number(userData.lifetimeCoinsEarned ?? serverCoins) || serverCoins))
      );
      const serverImp = Math.max(
        0,
        Math.min(10_000, Math.round(Number(userData.improvementScore ?? 0) || 0))
      );

      if (claimSnap.exists()) {
        return {
          awarded: false,
          newXp: serverXp,
          newLevel: Math.min(500, computeLevelFromXp(serverXp)),
          newWeeklyXp: serverWeeklyXp,
          newMonthlyXp: serverMonthlyXp,
          newCoins: serverCoins,
          newLifetimeCoins: serverLifetimeCoins,
          newImprovementScore: serverImp,
        };
      }

      const newXp = Math.min(10_000_000, serverXp + cleanXp);
      const newWeeklyXp = Math.min(1_000_000, serverWeeklyXp + cleanXp);
      const newMonthlyXp = Math.min(5_000_000, serverMonthlyXp + cleanXp);
      const newLevel = Math.min(500, computeLevelFromXp(newXp));
      const newCoins = Math.min(1_000_000, serverCoins + coinsDelta);
      const newLifetimeCoins = Math.min(1_000_000, Math.max(newCoins, serverLifetimeCoins + coinsDelta));
      const newImprovementScore = Math.min(10_000, serverImp + impInc);

      tx.set(claimRef, {
        uid,
        claimKey: cleanKey,
        activityType: cleanActivityType,
        xpAwarded: cleanXp,
        ...(coinsDelta > 0 ? { coinsAwarded: coinsDelta } : {}),
        ...(badgeId ? { badgeId: badgeId.slice(0, 64) } : {}),
        ...(extras?.receiptSignature ? { receiptSignature: extras.receiptSignature.slice(0, 64) } : {}),
        createdAt: serverTimestamp(),
      });

      // Update strictly reward fields so concurrent profile edits are never overwritten
      // and unrelated stale fields cannot cause Firestore rule rejection.
      const rewardPatch: Record<string, unknown> = {
        xp: newXp,
        weeklyXp: newWeeklyXp,
        monthlyXp: newMonthlyXp,
        level: newLevel,
        sphereCoins: newCoins,
        lifetimeCoinsEarned: newLifetimeCoins,
        improvementScore: newImprovementScore,
        xpResetEpoch: CURRENT_XP_RESET_EPOCH,
        updatedAt: serverTimestamp(),
      };
      tx.update(userRef, rewardPatch);

      return {
        awarded: true,
        newXp,
        newLevel,
        newWeeklyXp,
        newMonthlyXp,
        newCoins,
        newLifetimeCoins,
        newImprovementScore,
      };
    });

    await syncPublicProfileAfterReward(
      uid,
      profile,
      txResult.newXp,
      txResult.newWeeklyXp,
      txResult.newMonthlyXp,
      txResult.newImprovementScore,
      txResult.awarded ? cleanXp : 0,
      subjectName
    );

    return txResult;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, claimPath);
  }
}

export async function recoverResetXpFromClaims(
  profile: UserProfile,
  claims: AchievementClaim[],
  externalMinimumXp = 0
): Promise<UserProfile> {
  if (!profile?.uid) return profile;
  // Never resurrect pre-reset XP while waiting for the current epoch reset to complete
  if (profile.xpResetEpoch !== CURRENT_XP_RESET_EPOCH) return profile;

  const totalEarnedFromClaims = claims.reduce(
    (sum, c) => sum + Math.max(0, Math.min(100, Math.round(Number(c.xpAwarded) || 0))),
    0
  );
  const currentXp = Math.max(0, Math.round(Number(profile.xp) || 0));
  const safeExternalXp = Math.max(0, Math.round(Number(externalMinimumXp) || 0));
  const userRef = doc(db, 'users', profile.uid);
  const pubRef = doc(db, 'publicProfiles', profile.uid);

  const [userSnap, pubSnap] = await Promise.all([
    getDoc(userRef).catch(() => null),
    getDoc(pubRef).catch(() => null),
  ]);

  const remoteUserData = userSnap?.exists() ? userSnap.data() : null;
  const remoteUserMatchesEpoch = remoteUserData?.xpResetEpoch === CURRENT_XP_RESET_EPOCH;
  if (remoteUserData && !remoteUserMatchesEpoch) {
    // Remote user doc is still on an older epoch — reset it instead of resurrecting stale XP!
    return ensureUserXpResetEpoch({ ...profile, xpResetEpoch: String(remoteUserData.xpResetEpoch || '') });
  }
  const pubData = pubSnap?.exists() ? pubSnap.data() : null;
  const pubMatchesEpoch = pubData?.xpResetEpoch === CURRENT_XP_RESET_EPOCH;

  const remoteUserXp = remoteUserMatchesEpoch
    ? Math.max(0, Math.round(Number(remoteUserData?.xp || 0)))
    : 0;
  const pubXp = pubMatchesEpoch
    ? Math.max(0, Math.round(Number(pubData?.xp || 0)))
    : 0;

  const targetXp = Math.max(currentXp, remoteUserXp, totalEarnedFromClaims, safeExternalXp, pubXp);
  const needsUserBootstrap = Boolean(userSnap && !userSnap.exists());
  const needsUserRecovery = needsUserBootstrap || remoteUserXp < targetXp;
  const needsPubRecovery = !pubSnap?.exists() || !pubMatchesEpoch || pubXp < targetXp;

  if (!needsUserRecovery && !needsPubRecovery) {
    return profile;
  }

  const targetWeeklyXp = Math.max(Math.round(Number(profile.weeklyXp) || 0), targetXp);
  const targetMonthlyXp = Math.max(Math.round(Number(profile.monthlyXp) || 0), targetXp);
  const targetLevel = computeLevelFromXp(targetXp);
  const cleanDisplayName = (profile.displayName || '').trim().slice(0, 80) || 'Student';
  const cleanNickname = (profile.nickname || cleanDisplayName).trim().slice(0, 40) || 'Scholar';
  const cleanBoard = (profile.board || '').trim().length >= 2 ? profile.board.trim().slice(0, 48) : 'State Board';
  const cleanAcademicYear = sanitizeAcademicYear(profile.academicYear);
  const cleanClassLevel: ClassLevel = VALID_CLASSES.has(profile.classLevel) ? profile.classLevel : '10';
  const cleanAvatarDataUrl = sanitizeAvatarDataUrl(userSnap?.exists() ? userSnap.data()?.avatarDataUrl ?? profile.avatarDataUrl : profile.avatarDataUrl);
  const cleanSchoolId = (profile.schoolId || '').trim().slice(0, 128);
  const cleanSection = (profile.section || '').trim().slice(0, 16) || 'A';

  try {
    let cursor = remoteUserXp;
    if (needsUserBootstrap) {
      await createOrUpdateUserProfile(
        { ...profile, xp: 0, weeklyXp: 0, monthlyXp: 0, level: 1, sphereCoins: 0 },
        true
      );
      cursor = 0;
    }

    // Step in <=250 increments from actual Firestore user XP up to targetXp using minimal reward fields
    while (cursor < targetXp) {
      const nextStep = Math.min(targetXp, cursor + 250);
      await updateDoc(userRef, {
        xp: nextStep,
        weeklyXp: nextStep === targetXp ? targetWeeklyXp : nextStep,
        monthlyXp: nextStep === targetXp ? targetMonthlyXp : nextStep,
        level: Math.min(500, computeLevelFromXp(nextStep)),
        xpResetEpoch: CURRENT_XP_RESET_EPOCH,
        updatedAt: serverTimestamp(),
      });
      cursor = nextStep;
    }

    let pubCursor = pubXp;
    if (!pubSnap?.exists()) {
      await setDoc(pubRef, {
        uid: profile.uid,
        displayName: cleanDisplayName,
        nickname: cleanNickname,
        avatarHue: (profile.themePreferences?.accent || 'indigo').slice(0, 24),
        avatarDataUrl: cleanAvatarDataUrl,
        ...(profile.avatarConfig ? { avatarConfig: profile.avatarConfig } : {}),
        board: cleanBoard,
        classLevel: cleanClassLevel,
        academicYear: cleanAcademicYear,
        schoolId: (profile.schoolId || '').trim().slice(0, 128),
        section: (profile.section || '').trim().slice(0, 16) || 'A',
        xp: 0,
        weeklyXp: 0,
        monthlyXp: 0,
        level: 1,
        streakDays: Math.max(0, Math.round(profile.streakDays || 0)),
        leaderboardVisible: true,
        xpResetEpoch: CURRENT_XP_RESET_EPOCH,
        isOnline: true,
        lastActiveMs: Date.now(),
        updatedAt: serverTimestamp(),
      }).catch(() => undefined);
      pubCursor = 0;
    }
    if (pubCursor < targetXp) {
      await stepPublicProfileToTarget(
        profile.uid,
        profile,
        targetXp,
        targetWeeklyXp,
        targetMonthlyXp,
        pubCursor
      );
    }

    return {
      ...profile,
      xp: targetXp,
      weeklyXp: targetWeeklyXp,
      monthlyXp: targetMonthlyXp,
      level: targetLevel,
      xpResetEpoch: CURRENT_XP_RESET_EPOCH,
    };
  } catch {
    return profile;
  }
}

export async function fetchSchoolsDirectory(): Promise<School[]> {
  try {
    const q = query(collection(db, 'schools'), where('verified', 'in', [false, true]), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<School, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'schools');
  }
}

function sanitizeVerificationCode(raw: string | undefined, fallback = 'SCH-2026'): string {
  const cleaned = (raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 24);
  if (cleaned.length >= 4) return cleaned;
  if (cleaned.length > 0) return `${cleaned}-2026`.slice(0, 24);
  return fallback;
}

function sanitizeAcademicYear(raw: string | undefined): string {
  const trimmed = (raw || '').trim();
  return trimmed.length >= 4 ? trimmed.slice(0, 16) : '2026-27';
}

export async function registerSchool(
  school: Omit<School, 'id' | 'verified'>,
  creatorProfile: UserProfile
): Promise<School> {
  const schoolId = `sch_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `schools/${schoolId}`;
  const rawName = (school.name || '').trim().slice(0, 120);
  const cleanName = rawName.length >= 2 ? rawName : `${rawName || 'My'} School`.trim().slice(0, 120);
  const cleanCity = (school.city || '').trim().slice(0, 64) || (school.state || '').trim().slice(0, 64) || 'India';
  const cleanCountry = (school.country || '').trim().slice(0, 64) || 'India';
  const cleanBoard = (school.board || '').trim().length >= 2 ? school.board.trim().slice(0, 48) : 'State Board';
  const cleanCode = sanitizeVerificationCode(school.verificationCode, 'SCH-2026');
  const cleanDisplayName = (creatorProfile.displayName || '').trim().slice(0, 80) || 'Student';
  const cleanSection = (creatorProfile.section || '').trim().slice(0, 16) || 'A';
  const cleanAcademicYear = sanitizeAcademicYear(creatorProfile.academicYear);

  try {
    await setDoc(doc(db, 'schools', schoolId), {
      name: cleanName,
      city: cleanCity,
      state: (school.state || '').trim().slice(0, 64),
      country: cleanCountry,
      board: cleanBoard,
      verificationCode: cleanCode,
      createdBy: creatorProfile.uid,
      verified: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'schools', schoolId, 'members', creatorProfile.uid), {
      uid: creatorProfile.uid,
      schoolId,
      displayName: cleanDisplayName,
      role: creatorProfile.role === 'teacher' ? 'school_admin' : creatorProfile.role,
      classLevel: creatorProfile.classLevel,
      section: cleanSection,
      academicYear: cleanAcademicYear,
      status: 'approved',
      requestedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      ...school,
      name: cleanName,
      city: cleanCity,
      country: cleanCountry,
      board: cleanBoard,
      verificationCode: cleanCode,
      id: schoolId,
      verified: false,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function joinSchoolWithCode(
  schoolId: string,
  profile: UserProfile,
  verificationCode?: string
): Promise<'approved' | 'pending'> {
  const path = `schools/${schoolId}/members/${profile.uid}`;
  const cleanDisplayName = (profile.displayName || '').trim().slice(0, 80) || 'Student';
  const cleanSection = (profile.section || '').trim().slice(0, 16) || 'A';
  const cleanAcademicYear = sanitizeAcademicYear(profile.academicYear);
  const memberRef = doc(db, 'schools', schoolId, 'members', profile.uid);

  try {
    const schoolSnap = await getDoc(doc(db, 'schools', schoolId));
    if (!schoolSnap.exists()) {
      throw new Error('Selected school does not exist.');
    }
    const existingMemberSnap = await getDoc(memberRef).catch(() => null);
    if (existingMemberSnap?.exists()) {
      const existingData = existingMemberSnap.data() as SchoolMember;
      await updateDoc(memberRef, {
        displayName: cleanDisplayName,
        classLevel: profile.classLevel,
        section: cleanSection,
        academicYear: cleanAcademicYear,
        updatedAt: serverTimestamp(),
      });
      return existingData.status === 'approved' ? 'approved' : 'pending';
    }

    const schoolData = schoolSnap.data() as School;
    const trimmedCode = (verificationCode || '').trim().toUpperCase().slice(0, 24);
    const codeMatch = Boolean(
      trimmedCode &&
        trimmedCode === (schoolData.verificationCode || '').toUpperCase()
    );
    const status: 'approved' | 'pending' = codeMatch ? 'approved' : 'pending';
    await setDoc(memberRef, {
      uid: profile.uid,
      schoolId,
      displayName: cleanDisplayName,
      role: profile.role === 'teacher' ? 'teacher' : profile.role === 'parent' ? 'parent' : 'student',
      classLevel: profile.classLevel,
      section: cleanSection,
      academicYear: cleanAcademicYear,
      status,
      ...(trimmedCode ? { providedCode: trimmedCode } : {}),
      requestedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return status;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function joinDirectorySchool(
  school: School,
  profile: UserProfile,
  verificationCode?: string
): Promise<'approved' | 'pending'> {
  const cleanId = school.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || `sch_${Date.now()}`;
  const schoolPath = `schools/${cleanId}`;
  const memberPath = `schools/${cleanId}/members/${profile.uid}`;
  const rawName = (school.name || '').trim().slice(0, 120);
  const cleanName = rawName.length >= 2 ? rawName : `${rawName || 'My'} School`.trim().slice(0, 120);
  const cleanCity = (school.city || '').trim().slice(0, 64) || (school.state || '').trim().slice(0, 64) || 'India';
  const cleanCountry = (school.country || '').trim().slice(0, 64) || 'India';
  const cleanBoard = (school.board || '').trim().length >= 2 ? school.board.trim().slice(0, 48) : 'State Board';
  const cleanCode = sanitizeVerificationCode(school.verificationCode, 'INDIA-2026');
  const cleanDisplayName = (profile.displayName || '').trim().slice(0, 80) || 'Student';
  const cleanSection = (profile.section || '').trim().slice(0, 16) || 'A';
  const cleanAcademicYear = sanitizeAcademicYear(profile.academicYear);

  try {
    const existingSnap = await getDoc(doc(db, 'schools', cleanId));
    if (!existingSnap.exists()) {
      await setDoc(doc(db, 'schools', cleanId), {
        name: cleanName,
        city: cleanCity,
        state: (school.state || '').trim().slice(0, 64),
        country: cleanCountry,
        board: cleanBoard,
        verificationCode: cleanCode,
        createdBy: profile.uid,
        verified: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'schools', cleanId, 'members', profile.uid), {
        uid: profile.uid,
        schoolId: cleanId,
        displayName: cleanDisplayName,
        role: profile.role === 'teacher' ? 'teacher' : profile.role === 'parent' ? 'parent' : 'student',
        classLevel: profile.classLevel,
        section: cleanSection,
        academicYear: cleanAcademicYear,
        status: 'approved',
        providedCode: ((verificationCode || '').trim() || cleanCode).toUpperCase().slice(0, 24),
        requestedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return 'approved';
    }

    const schoolDocData = existingSnap.data() as Partial<School>;
    const resolvedDirectoryCode =
      verificationCode?.trim() ||
      (schoolDocData.verificationCode || '').trim() ||
      cleanCode;
    return await joinSchoolWithCode(cleanId, profile, resolvedDirectoryCode);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${schoolPath} & ${memberPath}`);
  }
}

export async function requestNewSchoolAddition(
  uid: string,
  payload: { schoolName: string; city: string; country: string; board: string }
): Promise<void> {
  const id = `req_${Date.now()}_${uid.slice(0, 6)}`;
  const path = `schoolRequests/${id}`;
  const rawName = (payload.schoolName || '').trim().slice(0, 120);
  const cleanName = rawName.length >= 2 ? rawName : `${rawName || 'My'} School`.trim().slice(0, 120);
  const cleanCity = (payload.city || '').trim().slice(0, 64) || 'India';
  const cleanCountry = (payload.country || '').trim().slice(0, 64) || 'India';
  const cleanBoard = (payload.board || '').trim().length >= 2 ? payload.board.trim().slice(0, 48) : 'State Board';
  try {
    await setDoc(doc(db, 'schoolRequests', id), {
      schoolName: cleanName,
      city: cleanCity,
      country: cleanCountry,
      board: cleanBoard,
      requestedBy: uid,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchSchoolWorkspaceData(
  schoolId: string,
  uid: string,
  role?: string
): Promise<{
  members: SchoolMember[];
  announcements: SchoolAnnouncement[];
  posts: CommunityPost[];
  submissions: SchoolSubmission[];
}> {
  const isStaff = role === 'teacher' || role === 'school_admin';
  try {
    const membersPromise = isStaff
      ? getDocs(query(collection(db, 'schools', schoolId, 'members'), where('schoolId', '==', schoolId))).catch(
          () => getDocs(query(collection(db, 'schools', schoolId, 'members'), where('status', '==', 'approved')))
        )
      : getDocs(query(collection(db, 'schools', schoolId, 'members'), where('status', '==', 'approved')));

    const submissionsPromise = isStaff
      ? getDocs(query(collection(db, 'schools', schoolId, 'submissions'), where('schoolId', '==', schoolId))).catch(
          () => null
        )
      : getDocs(query(collection(db, 'schools', schoolId, 'submissions'), where('studentUid', '==', uid))).catch(
          () => null
        );

    const [membersSnap, annSnap, postsSnap, subSnap] = await Promise.all([
      membersPromise,
      getDocs(query(collection(db, 'schools', schoolId, 'announcements'), where('schoolId', '==', schoolId))),
      getDocs(query(collection(db, 'schools', schoolId, 'communityPosts'), where('schoolId', '==', schoolId))),
      submissionsPromise,
    ]);
    return {
      members: membersSnap.docs.map((d) => d.data() as SchoolMember),
      announcements: annSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SchoolAnnouncement, 'id'>) })),
      posts: postsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CommunityPost, 'id'>) })),
      submissions: subSnap ? subSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SchoolSubmission, 'id'>) })) : [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `schools/${schoolId}`);
  }
}

function normalizePublicPeerEpoch(peer: PublicProfile): PublicProfile {
  // Any peer not yet migrated to the current reset epoch starts fresh at 0 XP on leaderboards
  if (peer.xpResetEpoch !== CURRENT_XP_RESET_EPOCH) {
    return {
      ...peer,
      xp: 0,
      weeklyXp: 0,
      monthlyXp: 0,
      level: 1,
      streakDays: 0,
      subjectXp: {},
      badgesCount: 0,
      xpResetEpoch: CURRENT_XP_RESET_EPOCH,
    };
  }
  const safeXp = Math.max(0, Math.round(Number(peer.xp) || 0));
  return {
    ...peer,
    xp: safeXp,
    weeklyXp: Math.max(0, Math.round(Number(peer.weeklyXp) || 0)),
    monthlyXp: Math.max(0, Math.round(Number(peer.monthlyXp) || 0)),
    level: computeLevelFromXp(safeXp),
  };
}

export async function fetchLeaderboardProfiles(academicYear: string): Promise<PublicProfile[]> {
  try {
    const q = query(
      collection(db, 'publicProfiles'),
      where('academicYear', '==', academicYear),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => normalizePublicPeerEpoch(d.data() as PublicProfile))
      .sort((a, b) => (b.xp || 0) - (a.xp || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'publicProfiles');
  }
}

export function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeStreakUpdate(profile: UserProfile): {
  streakDays: number;
  lastStudyDate: string;
  changed: boolean;
} {
  const today = getLocalDateString();
  const current = Math.max(0, Math.round(profile.streakDays || 0));
  const last = (profile.lastStudyDate || '').slice(0, 10);

  if (last === today) {
    const nextStreak = Math.max(1, current);
    return { streakDays: nextStreak, lastStudyDate: today, changed: nextStreak !== current };
  }

  if (last) {
    const todayMs = Date.parse(`${today}T00:00:00Z`);
    const lastMs = Date.parse(`${last}T00:00:00Z`);
    if (Number.isFinite(todayMs) && Number.isFinite(lastMs)) {
      const diffDays = Math.round((todayMs - lastMs) / 86_400_000);
      if (diffDays === 1) {
        return { streakDays: Math.max(1, current + 1), lastStudyDate: today, changed: true };
      }
      if (diffDays < 1) {
        return { streakDays: Math.max(1, current), lastStudyDate: last, changed: false };
      }
    }
  }

  return { streakDays: 1, lastStudyDate: today, changed: current !== 1 || last !== today };
}

export function computeMissedStreakPenalty(profile: UserProfile): {
  shouldPenalize: boolean;
  daysMissed: number;
  penaltyXp: number;
  newXp: number;
  newWeeklyXp: number;
  newMonthlyXp: number;
  newLevel: number;
  today: string;
} {
  const today = getLocalDateString();
  const currentXp = Math.max(0, Math.round(profile.xp || 0));
  const currentWeekly = Math.max(0, Math.round(profile.weeklyXp || 0));
  const currentMonthly = Math.max(0, Math.round(profile.monthlyXp || 0));
  const currentStreak = Math.max(0, Math.round(profile.streakDays || 0));
  const last = (profile.lastStudyDate || '').slice(0, 10);

  const noPenalty = {
    shouldPenalize: false,
    daysMissed: 0,
    penaltyXp: 0,
    newXp: currentXp,
    newWeeklyXp: currentWeekly,
    newMonthlyXp: currentMonthly,
    newLevel: computeLevelFromXp(currentXp),
    today,
  };

  if (!last || currentStreak <= 0 || profile.lastStreakPenaltyDate === today) {
    return noPenalty;
  }

  const todayMs = Date.parse(`${today}T00:00:00Z`);
  const lastMs = Date.parse(`${last}T00:00:00Z`);
  if (!Number.isFinite(todayMs) || !Number.isFinite(lastMs)) {
    return noPenalty;
  }

  const diffDays = Math.round((todayMs - lastMs) / 86_400_000);
  if (diffDays < 2) {
    return noPenalty;
  }

  const currentLevel = computeLevelFromXp(currentXp);

  // Never decrease student XP points
  return {
    shouldPenalize: false,
    daysMissed: 0,
    penaltyXp: 0,
    newXp: currentXp,
    newWeeklyXp: currentWeekly,
    newMonthlyXp: currentMonthly,
    newLevel: currentLevel,
    today,
  };
}

export async function applyMissedStreakPenalty(
  _uid: string,
  profile: UserProfile
): Promise<{
  penalized: boolean;
  daysMissed: number;
  penaltyXp: number;
  newXp: number;
  newWeeklyXp: number;
  newMonthlyXp: number;
  newLevel: number;
  penaltyDate: string;
}> {
  const safeXp = Math.max(0, Math.round(Number(profile.xp) || 0));
  return {
    penalized: false,
    daysMissed: 0,
    penaltyXp: 0,
    newXp: safeXp,
    newWeeklyXp: Math.max(0, Math.round(Number(profile.weeklyXp) || 0)),
    newMonthlyXp: Math.max(0, Math.round(Number(profile.monthlyXp) || 0)),
    newLevel: computeLevelFromXp(safeXp),
    penaltyDate: new Date().toISOString().slice(0, 10),
  };
}

export async function applyLongAnswerPenalty(
  _uid: string,
  _stats: { newXp: number; newWeeklyXp: number; newMonthlyXp: number; newLevel: number }
): Promise<void> {
  // Disabled intentionally: student XP points must never decrease.
}

export async function recordDailyStudyActivity(
  uid: string,
  profile: UserProfile
): Promise<{ streakDays: number; lastStudyDate: string }> {
  const next = computeStreakUpdate(profile);
  if (!next.changed) {
    return { streakDays: next.streakDays, lastStudyDate: next.lastStudyDate };
  }
  const path = `users/${uid}`;
  const cleanDisplayName = (profile.displayName || '').trim().slice(0, 80) || 'Student';
  const cleanNickname = (profile.nickname || cleanDisplayName).trim().slice(0, 40) || 'Scholar';
  const cleanCountry = (profile.country || '').trim().slice(0, 64) || 'India';
  const cleanBoard = (profile.board || '').trim().length >= 2 ? profile.board.trim().slice(0, 48) : 'State Board';
  const cleanAcademicYear = sanitizeAcademicYear(profile.academicYear);
  const cleanClassLevel: ClassLevel = VALID_CLASSES.has(profile.classLevel) ? profile.classLevel : '10';
  const cleanLanguage = VALID_LANGUAGES.has(profile.preferredLanguage) ? profile.preferredLanguage : 'English';
  const cleanAvatarDataUrl = sanitizeAvatarDataUrl(profile.avatarDataUrl);

  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: cleanDisplayName,
      nickname: cleanNickname,
      country: cleanCountry,
      board: cleanBoard,
      classLevel: cleanClassLevel,
      academicYear: cleanAcademicYear,
      preferredLanguage: cleanLanguage,
      avatarDataUrl: cleanAvatarDataUrl,
      streakDays: next.streakDays,
      lastStudyDate: next.lastStudyDate,
      updatedAt: serverTimestamp(),
    });
    const pubSnap = await getDoc(doc(db, 'publicProfiles', uid)).catch(() => null);
    if (pubSnap?.exists()) {
      await updateDoc(doc(db, 'publicProfiles', uid), {
        streakDays: next.streakDays,
        isOnline: true,
        lastActiveMs: Date.now(),
        updatedAt: serverTimestamp(),
      }).catch(() => undefined);
    }
    return { streakDays: next.streakDays, lastStudyDate: next.lastStudyDate };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createCommunityPost(
  schoolId: string,
  post: Omit<CommunityPost, 'id' | 'helpfulCount' | 'createdAt'>
): Promise<void> {
  const id = `post_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `schools/${schoolId}/communityPosts/${id}`;
  try {
    await setDoc(doc(db, 'schools', schoolId, 'communityPosts', id), {
      ...post,
      helpfulCount: 0,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function publishSchoolAnnouncement(
  schoolId: string,
  ann: Omit<SchoolAnnouncement, 'id' | 'createdAt'>
): Promise<void> {
  const id = `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `schools/${schoolId}/announcements/${id}`;
  try {
    await setDoc(doc(db, 'schools', schoolId, 'announcements', id), {
      ...ann,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function shareExamForTeacherReview(
  schoolId: string,
  profile: UserProfile,
  exam: ExamRecord
): Promise<void> {
  const id = `sub_${exam.id}`;
  const path = `schools/${schoolId}/submissions/${id}`;
  try {
    await setDoc(doc(db, 'schools', schoolId, 'submissions', id), {
      schoolId,
      studentUid: profile.uid,
      studentName: profile.displayName.slice(0, 80),
      classLevel: profile.classLevel,
      section: profile.section || 'A',
      examId: exam.id,
      subject: exam.subject,
      chapters: exam.chapters.slice(0, 10),
      provisionalMarks: exam.provisionalMarks || 0,
      totalMarks: exam.totalMarks,
      status: 'pending_review',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteMyAccountData(uid: string): Promise<void> {
  const subcollections = [
    'syllabusProgress',
    'studyPlans',
    'exams',
    'notes',
    'tutorSessions',
    'achievements',
    'coinLedger',
    'certificates',
    'adventureProgress',
    'savedChatItems',
    'blockedPeers',
    'watchedVideos',
    'notifications',
    'notificationSettings',
    'chatReadStates',
    'examSchedules',
    'mistakeVault',
    'aiNotebooks',
  ];
  try {
    for (const sub of subcollections) {
      const snap = await getDocs(query(collection(db, 'users', uid, sub), where('uid', '==', uid)));
      for (const d of snap.docs) {
        await deleteDoc(d.ref);
      }
    }
    await deleteDoc(doc(db, 'publicProfiles', uid));
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
  }
}

export const ONLINE_WINDOW_MS = 3 * 60 * 1000;

export function isPeerCurrentlyAvailable(
  peer: Pick<PublicProfile, 'isOnline' | 'lastActiveMs'>
): boolean {
  if (!peer.isOnline || typeof peer.lastActiveMs !== 'number') return false;
  return Date.now() - peer.lastActiveMs <= ONLINE_WINDOW_MS;
}

export function formatPeerAvailability(
  peer: Pick<PublicProfile, 'isOnline' | 'lastActiveMs'>
): string {
  if (isPeerCurrentlyAvailable(peer)) return 'Available now';
  if (typeof peer.lastActiveMs === 'number' && peer.lastActiveMs > 0) {
    const diffMins = Math.max(1, Math.floor((Date.now() - peer.lastActiveMs) / 60_000));
    if (diffMins < 60) return `Active ${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `Active ${diffHours}h ago`;
  }
  return 'Offline';
}

export async function updateUserPresence(uid: string, isOnline: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, 'publicProfiles', uid), {
      isOnline,
      lastActiveMs: Date.now(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Best-effort heartbeat; skip silently if offline or profile is not yet created
  }
}

export function subscribeToUserProfile(
  uid: string,
  onProfile: (profile: UserProfile | null) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snapshot) => {
      onProfile(snapshot.exists() ? (snapshot.data() as UserProfile) : null);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.GET, path);
      }
    }
  );
}

export function subscribeToUserClaims(
  uid: string,
  onClaims: (claims: AchievementClaim[]) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = `users/${uid}/achievements`;
  const q = query(collection(db, 'users', uid, 'achievements'), where('uid', '==', uid), limit(300));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as object) }) as AchievementClaim);
      onClaims(list);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export function subscribeToUserSubcollection<T>(
  uid: string,
  subcollection: string,
  onItems: (items: T[]) => void,
  maxLimit = 200,
  onError?: (error: unknown) => void
): () => void {
  const path = `users/${uid}/${subcollection}`;
  const q = query(
    collection(db, 'users', uid, subcollection),
    where('uid', '==', uid),
    limit(Math.max(1, Math.min(300, maxLimit)))
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as object) }) as T);
      onItems(list);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export function subscribeToAcademicYearPeers(
  academicYear: string,
  onPeers: (peers: PublicProfile[]) => void
): () => void {
  const path = 'publicProfiles';
  const q = query(
    collection(db, 'publicProfiles'),
    where('academicYear', '==', academicYear),
    limit(150)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => normalizePublicPeerEpoch(d.data() as PublicProfile))
        .sort((a, b) => (b.xp || 0) - (a.xp || 0));
      onPeers(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeToSchoolPeers(
  schoolId: string,
  onPeers: (peers: PublicProfile[]) => void
): () => void {
  const path = `publicProfiles(schoolId=${schoolId})`;
  const q = query(
    collection(db, 'publicProfiles'),
    where('schoolId', '==', schoolId),
    limit(250)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => normalizePublicPeerEpoch(d.data() as PublicProfile))
        .sort((a, b) => (b.xp || 0) - (a.xp || 0));
      onPeers(list);
    },
    () => {
      onPeers([]);
    }
  );
}

export function subscribeToSchoolMembers(
  schoolId: string,
  role: string | undefined,
  onMembers: (members: SchoolMember[]) => void
): () => void {
  const isStaff = role === 'teacher' || role === 'school_admin';
  const q = isStaff
    ? query(collection(db, 'schools', schoolId, 'members'), where('schoolId', '==', schoolId), limit(250))
    : query(collection(db, 'schools', schoolId, 'members'), where('status', '==', 'approved'), limit(250));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as SchoolMember);
      onMembers(list);
    },
    () => {
      // Non-fatal fallback
    }
  );
}

export function getClassAndSchoolPeers(
  allPeers: PublicProfile[],
  profile: UserProfile
): PublicProfile[] {
  const hasRealSchool = Boolean(profile.schoolId && profile.schoolId !== 'demo_school');
  const mySection = (profile.section || 'A').trim().toUpperCase();
  return allPeers
    .filter((p) => {
      if (p.classLevel !== profile.classLevel) return false;
      if (hasRealSchool) {
        return p.schoolId === profile.schoolId;
      }
      if (profile.schoolId === 'demo_school' && p.schoolId === 'demo_school') {
        return true;
      }
      return p.board === profile.board;
    })
    .sort((a, b) => {
      const aOnline = isPeerCurrentlyAvailable(a) ? 1 : 0;
      const bOnline = isPeerCurrentlyAvailable(b) ? 1 : 0;
      if (bOnline !== aOnline) return bOnline - aOnline;
      const aSameSec = (a.section || 'A').trim().toUpperCase() === mySection ? 1 : 0;
      const bSameSec = (b.section || 'A').trim().toUpperCase() === mySection ? 1 : 0;
      if (bSameSec !== aSameSec) return bSameSec - aSameSec;
      return (b.xp || 0) - (a.xp || 0);
    });
}

export function buildSectionRoomId(profile: UserProfile): string {
  const rawScope =
    profile.schoolId && profile.schoolId !== 'demo_school'
      ? profile.schoolId
      : profile.board || 'CBSE';
  const cleanScope = rawScope
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64) || 'school';
  const cleanClass = String(profile.classLevel || '10').replace(/[^0-9]/g, '') || '10';
  const cleanSection =
    (profile.section || 'A')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '')
      .slice(0, 12) || 'A';
  const cleanYear = (profile.academicYear || '2026-27').replace(/[^a-zA-Z0-9]+/g, '').slice(0, 12) || '202627';
  return `sec_${cleanScope}_c${cleanClass}_s${cleanSection}_${cleanYear}`.slice(0, 120);
}

export function buildClassRoomId(profile: UserProfile): string {
  const rawScope =
    profile.schoolId && profile.schoolId !== 'demo_school'
      ? profile.schoolId
      : profile.board || 'CBSE';
  const cleanScope = rawScope
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64) || 'school';
  const cleanClass = String(profile.classLevel || '10').replace(/[^0-9]/g, '') || '10';
  const cleanYear = (profile.academicYear || '2026-27').replace(/[^a-zA-Z0-9]+/g, '').slice(0, 12) || '202627';
  return `cls_${cleanScope}_c${cleanClass}_${cleanYear}`.slice(0, 120);
}

export async function ensureSectionRoom(
  roomId: string,
  profile: UserProfile,
  sectionOverride?: string
): Promise<void> {
  const path = `sectionRooms/${roomId}`;
  try {
    const roomRef = doc(db, 'sectionRooms', roomId);
    const snap = await getDoc(roomRef);
    if (!snap.exists()) {
      await setDoc(roomRef, {
        roomId,
        schoolId: (profile.schoolId || '').slice(0, 128),
        schoolName: (profile.schoolName || '').slice(0, 120),
        board: profile.board.slice(0, 48),
        classLevel: profile.classLevel,
        section: (sectionOverride || profile.section || 'A').trim().toUpperCase().slice(0, 16) || 'A',
        academicYear: profile.academicYear.slice(0, 16),
        createdBy: profile.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToSectionMessages(
  roomId: string,
  onMessages: (msgs: SectionMessage[]) => void
): () => void {
  const path = `sectionRooms/${roomId}/messages`;
  const q = query(
    collection(db, 'sectionRooms', roomId, 'messages'),
    where('roomId', '==', roomId),
    limit(160)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SectionMessage, 'id'>),
      }));
      // Doc IDs are prefixed with inverse timestamp so newest come first from Firestore;
      // sort oldest -> newest chronologically for natural chat rendering.
      list.sort((a, b) => b.id.localeCompare(a.id));
      onMessages(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function sendSectionChatMessage(
  roomId: string,
  profile: UserProfile,
  text: string,
  options?: {
    sectionOverride?: string;
    conceptTag?: string;
    sessionDate?: string;
    messageType?: ChatMessageType;
    attachment?: ChatAttachmentMeta;
    linkPreview?: ChatLinkPreview;
  }
): Promise<string> {
  const fallbackLabel =
    options?.attachment?.name ||
    options?.linkPreview?.url ||
    (options?.messageType === 'voice' ? 'Voice message' : '');
  const trimmed = (text.trim() || fallbackLabel).slice(0, 1000);
  if (!trimmed) return '';
  const cleanSection = (options?.sectionOverride || profile.section || 'A').trim().toUpperCase().slice(0, 16) || 'A';
  const cleanTag = (options?.conceptTag || '').trim().slice(0, 64);
  const cleanSessionDate = (options?.sessionDate || getLocalDateString()).slice(0, 16);
  const cleanMessageType: ChatMessageType = options?.messageType || (options?.linkPreview ? 'link' : 'text');
  await ensureSectionRoom(roomId, profile, cleanSection);
  const invTs = String(Math.max(0, 9999999999999 - Date.now())).padStart(13, '0');
  const msgId = `msg_${invTs}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `sectionRooms/${roomId}/messages/${msgId}`;
  try {
    await setDoc(doc(db, 'sectionRooms', roomId, 'messages', msgId), {
      roomId,
      classLevel: profile.classLevel,
      section: cleanSection,
      authorId: profile.uid,
      authorName: (profile.nickname || profile.displayName).slice(0, 80),
      ...(profile.avatarDataUrl ? { authorAvatarUrl: profile.avatarDataUrl.slice(0, 65000) } : {}),
      ...(cleanTag ? { conceptTag: cleanTag } : {}),
      sessionDate: cleanSessionDate,
      messageType: cleanMessageType,
      ...(options?.attachment ? { attachment: options.attachment } : {}),
      ...(options?.linkPreview ? { linkPreview: options.linkPreview } : {}),
      text: trimmed,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'sectionRooms', roomId), {
      lastMessageText: trimmed.slice(0, 200),
      lastSenderId: profile.uid,
      lastSenderName: (profile.nickname || profile.displayName).slice(0, 80),
      lastMessageAtMs: Date.now(),
      updatedAt: serverTimestamp(),
    }).catch(() => undefined);
    return msgId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSectionChatMessage(roomId: string, messageId: string): Promise<void> {
  const path = `sectionRooms/${roomId}/messages/${messageId}`;
  try {
    await deleteDoc(doc(db, 'sectionRooms', roomId, 'messages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchSectionFriends(profile: UserProfile): Promise<PublicProfile[]> {
  const all = await fetchLeaderboardProfiles(profile.academicYear);
  const mySection = (profile.section || 'A').trim().toUpperCase();
  return all.filter(
    (p) =>
      (!profile.schoolId || profile.schoolId === 'demo_school' || p.schoolId === profile.schoolId) &&
      p.classLevel === profile.classLevel &&
      (p.section || 'A').trim().toUpperCase() === mySection
  );
}

export function buildDirectChatId(uid1: string, uid2: string): string {
  const [a, b] = uid1 < uid2 ? [uid1, uid2] : [uid2, uid1];
  return `${a}__${b}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
}

export async function ensureDirectChatThread(
  myProfile: UserProfile,
  peerUid: string,
  peerSchoolId?: string,
  peerClassLevel?: string
): Promise<string> {
  const [participantA, participantB] =
    myProfile.uid < peerUid ? [myProfile.uid, peerUid] : [peerUid, myProfile.uid];
  const chatId = buildDirectChatId(participantA, participantB);
  const path = `directChats/${chatId}`;
  try {
    const ref = doc(db, 'directChats', chatId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        chatId,
        participantA,
        participantB,
        participants: [participantA, participantB],
        schoolId: (myProfile.schoolId || peerSchoolId || '').slice(0, 128),
        classLevel: (myProfile.classLevel || peerClassLevel || '10').slice(0, 8),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return chatId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToMyDirectChats(
  uid: string,
  onThreads: (threads: DirectChatThread[]) => void
): () => void {
  const path = 'directChats';
  const q = query(
    collection(db, 'directChats'),
    where('participants', 'array-contains', uid),
    limit(60)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const threads = snapshot.docs.map((d) => d.data() as DirectChatThread);
      threads.sort((a, b) => {
        const getMs = (raw: unknown) => {
          if (raw && typeof raw === 'object' && 'toMillis' in raw && typeof (raw as { toMillis: () => number }).toMillis === 'function') {
            return (raw as { toMillis: () => number }).toMillis();
          }
          return 0;
        };
        return getMs(b.updatedAt) - getMs(a.updatedAt);
      });
      onThreads(threads);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeToDirectMessages(
  chatId: string,
  onMessages: (msgs: DirectMessage[]) => void
): () => void {
  const path = `directChats/${chatId}/messages`;
  const q = query(
    collection(db, 'directChats', chatId, 'messages'),
    where('chatId', '==', chatId),
    limit(160)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<DirectMessage, 'id'>),
      }));
      list.sort((a, b) => b.id.localeCompare(a.id));
      onMessages(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function sendDirectChatMessage(
  myProfile: UserProfile,
  recipient: { uid: string; schoolId?: string; classLevel?: string },
  text: string,
  conceptTag?: string,
  richOptions?: {
    sessionDate?: string;
    messageType?: ChatMessageType;
    attachment?: ChatAttachmentMeta;
    linkPreview?: ChatLinkPreview;
  }
): Promise<{ chatId: string; messageId: string }> {
  const fallbackLabel =
    richOptions?.attachment?.name ||
    richOptions?.linkPreview?.url ||
    (richOptions?.messageType === 'voice' ? 'Voice message' : '');
  const trimmed = (text.trim() || fallbackLabel).slice(0, 1000);
  if (!trimmed || recipient.uid === myProfile.uid) return { chatId: '', messageId: '' };
  const chatId = await ensureDirectChatThread(
    myProfile,
    recipient.uid,
    recipient.schoolId,
    recipient.classLevel
  );
  const cleanTag = (conceptTag || '').trim().slice(0, 64);
  const cleanSessionDate = (richOptions?.sessionDate || getLocalDateString()).slice(0, 16);
  const cleanMessageType: ChatMessageType = richOptions?.messageType || (richOptions?.linkPreview ? 'link' : 'text');
  const invTs = String(Math.max(0, 9999999999999 - Date.now())).padStart(13, '0');
  const msgId = `dmsg_${invTs}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `directChats/${chatId}/messages/${msgId}`;
  try {
    await setDoc(doc(db, 'directChats', chatId, 'messages', msgId), {
      chatId,
      senderId: myProfile.uid,
      senderName: (myProfile.nickname || myProfile.displayName).slice(0, 80),
      ...(myProfile.avatarDataUrl ? { senderAvatarUrl: myProfile.avatarDataUrl.slice(0, 65000) } : {}),
      recipientId: recipient.uid,
      ...(cleanTag ? { conceptTag: cleanTag } : {}),
      sessionDate: cleanSessionDate,
      messageType: cleanMessageType,
      ...(richOptions?.attachment ? { attachment: richOptions.attachment } : {}),
      ...(richOptions?.linkPreview ? { linkPreview: richOptions.linkPreview } : {}),
      text: trimmed,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'directChats', chatId), {
      lastMessageText: trimmed.slice(0, 200),
      lastSenderId: myProfile.uid,
      lastSenderName: (myProfile.nickname || myProfile.displayName).slice(0, 80),
      lastMessageAtMs: Date.now(),
      updatedAt: serverTimestamp(),
    }).catch(() => undefined);
    return { chatId, messageId: msgId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteDirectChatMessage(chatId: string, messageId: string): Promise<void> {
  const path = `directChats/${chatId}/messages/${messageId}`;
  try {
    await deleteDoc(doc(db, 'directChats', chatId, 'messages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function generateStudentParentCode(uid: string): string {
  const clean = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  let hash = 5381;
  for (let i = 0; i < uid.length; i++) {
    hash = (hash * 33) ^ uid.charCodeAt(i);
  }
  const suffix = Math.abs(hash).toString(36).toUpperCase().replace(/[^A-Z0-9]/g, '').padStart(4, '7').slice(0, 4);
  const head = (clean.slice(0, 2) || 'ST').padStart(2, 'S');
  return `SS${head}${suffix}`.slice(0, 12);
}

export function buildStudentProgressSummary(params: {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  studyPlans: StudyPlanItem[];
  exams: ExamRecord[];
  badgesCount: number;
}): StudentProgressSummary {
  const { profile, syllabi, progressMap, studyPlans, exams, badgesCount } = params;
  const allChapters = syllabi.flatMap((s) =>
    s.units.flatMap((u) => u.chapters.map((c) => ({ subject: s.subject, chapter: c })))
  );
  const syllabusTotalCount = allChapters.length;
  const syllabusCompletedCount = allChapters.filter(({ chapter }) => progressMap[chapter.id]?.completed).length;
  const syllabusPct =
    syllabusTotalCount > 0 ? Math.round((syllabusCompletedCount / syllabusTotalCount) * 100) : 0;

  const totalGoalsCount = studyPlans.length;
  const completedGoalsCount = studyPlans.filter((t) => t.completed).length;

  const evaluatedExams = exams.filter(
    (e) =>
      typeof e.percentage === 'number' ||
      e.status === 'evaluated' ||
      e.status === 'teacher_reviewed'
  );
  const examsEvaluatedCount = evaluatedExams.length;
  const avgExamPercentage =
    examsEvaluatedCount > 0
      ? Number(
          (
            evaluatedExams.reduce((sum, e) => sum + Number(e.percentage ?? 0), 0) /
            examsEvaluatedCount
          ).toFixed(1)
        )
      : 0;

  const recentExams = evaluatedExams.slice(0, 6).map((e) => ({
    examId: e.id.slice(0, 80),
    subject: e.subject.slice(0, 64),
    paperTitle: (e.paperTitle || `${e.subject} Exam`).slice(0, 120),
    percentage: Math.min(100, Math.max(0, Math.round(e.percentage ?? 0))),
    provisionalMarks: Number(e.provisionalMarks ?? 0),
    totalMarks: Math.max(1, Number(e.totalMarks ?? 20)),
    date: (typeof e.createdAt === 'string' ? e.createdAt : new Date().toISOString()).slice(0, 16),
  }));

  const subjectNames = Array.from(
    new Set([...(profile.subjects || []), ...syllabi.map((s) => s.subject)])
  ).slice(0, 14);

  const subjectMastery: StudentSubjectMasterySummary[] = subjectNames.map((subj) => {
    const subChapters = allChapters.filter((item) => item.subject === subj);
    const totalChapters = subChapters.length;
    const completedChapters = subChapters.filter((item) => progressMap[item.chapter.id]?.completed).length;
    const subExams = evaluatedExams.filter((e) => e.subject === subj);
    const examsCount = subExams.length;
    const avgSubExamPct =
      examsCount > 0
        ? Math.round(subExams.reduce((acc, e) => acc + Number(e.percentage ?? 0), 0) / examsCount)
        : 0;
    const chPct = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;
    const masteryPct =
      examsCount > 0 && totalChapters > 0
        ? Math.round(chPct * 0.45 + avgSubExamPct * 0.55)
        : examsCount > 0
          ? avgSubExamPct
          : chPct;
    const hasWeakMarker = subChapters.some((item) => progressMap[item.chapter.id]?.isWeak);
    const status: StudentSubjectMasterySummary['status'] =
      masteryPct >= 75 && !hasWeakMarker
        ? 'strong'
        : (examsCount > 0 && avgSubExamPct < 55) || hasWeakMarker
          ? 'needs_attention'
          : 'on_track';
    return {
      subject: subj.slice(0, 64),
      completedChapters,
      totalChapters,
      masteryPct: Math.min(100, Math.max(0, masteryPct)),
      examsCount,
      avgExamPct: Math.min(100, Math.max(0, avgSubExamPct)),
      status,
    };
  });

  const weakSubjects = subjectMastery
    .filter((s) => s.status === 'needs_attention')
    .map((s) => s.subject)
    .slice(0, 12);

  const weakConceptSet = new Set<string>();
  for (const ch of Object.values(progressMap)) {
    if (ch.isWeak && ch.chapterTitle) weakConceptSet.add(`${ch.subject}: ${ch.chapterTitle}`.slice(0, 80));
  }
  for (const ex of evaluatedExams) {
    for (const cp of ex.evaluation?.chapterPerformance || []) {
      const lowPct = cp.totalMarks > 0 && cp.marksObtained / cp.totalMarks < 0.7;
      if (lowPct || /weak|need|revise/i.test(cp.masteryStatus || '')) {
        if (cp.chapterOrConcept) weakConceptSet.add(`${ex.subject}: ${cp.chapterOrConcept}`.slice(0, 80));
      }
    }
    for (const qr of ex.evaluation?.questionResults || []) {
      if (qr.conceptualMistake) {
        weakConceptSet.add(qr.conceptualMistake.slice(0, 80));
      }
    }
  }

  return {
    uid: profile.uid,
    displayName: (profile.displayName || 'Student').trim().slice(0, 80) || 'Student',
    nickname: (profile.nickname || profile.displayName || 'Scholar').trim().slice(0, 40),
    ...(profile.avatarDataUrl ? { avatarDataUrl: profile.avatarDataUrl.slice(0, 65000) } : {}),
    ...(profile.avatarConfig ? { avatarConfig: profile.avatarConfig } : {}),
    schoolId: (profile.schoolId || '').trim().slice(0, 128),
    ...(profile.schoolName ? { schoolName: profile.schoolName.trim().slice(0, 120) } : {}),
    board: (profile.board || 'CBSE').trim().slice(0, 48),
    classLevel: profile.classLevel || '10',
    section: (profile.section || 'A').trim().slice(0, 16) || 'A',
    academicYear: (profile.academicYear || '2026-27').trim().slice(0, 16),
    xp: Math.max(0, Math.round(profile.xp || 0)),
    level: Math.max(1, computeLevelFromXp(profile.xp || 0)),
    streakDays: Math.max(0, Math.round(profile.streakDays || 0)),
    syllabusCompletedCount,
    syllabusTotalCount,
    syllabusPct: Math.min(100, Math.max(0, syllabusPct)),
    completedGoalsCount,
    totalGoalsCount,
    examsEvaluatedCount,
    avgExamPercentage: Math.min(100, Math.max(0, avgExamPercentage)),
    recentExams,
    subjectMastery,
    weakSubjects,
    weakConcepts: Array.from(weakConceptSet).slice(0, 12),
    badgesCount: Math.max(0, Math.round(badgesCount)),
    parentConsent: Boolean(profile.parentConsent),
    teacherShareEnabled: true,
  };
}

export async function syncStudentProgressSummaryAndInvite(params: {
  profile: UserProfile;
  syllabi: SubjectSyllabus[];
  progressMap: Record<string, ChapterProgress>;
  studyPlans: StudyPlanItem[];
  exams: ExamRecord[];
  badgesCount: number;
}): Promise<string | undefined> {
  const { profile } = params;
  if (profile.role !== 'student' || !profile.uid) return undefined;
  const summary = buildStudentProgressSummary(params);
  const code = (profile.parentLinkCode || generateStudentParentCode(profile.uid))
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 16);

  try {
    const summaryRef = doc(db, 'studentProgressSummaries', profile.uid);
    await setDoc(summaryRef, {
      ...summary,
      updatedAt: serverTimestamp(),
    });

    if (code.length >= 6) {
      const codeRef = doc(db, 'parentLinkCodes', code);
      const existingCodeSnap = await getDoc(codeRef).catch(() => null);
      const existingCreatedAt = existingCodeSnap?.exists() ? existingCodeSnap.data().createdAt : null;
      await setDoc(codeRef, {
        code,
        studentUid: profile.uid,
        studentName: summary.displayName,
        board: summary.board,
        classLevel: summary.classLevel,
        section: summary.section,
        schoolId: summary.schoolId,
        enabled: Boolean(profile.parentConsent),
        createdAt: existingCreatedAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return code;
  } catch {
    return code;
  }
}

export async function fetchSchoolStudentSummaries(schoolId: string): Promise<StudentProgressSummary[]> {
  if (!schoolId) return [];
  const path = 'studentProgressSummaries';
  try {
    const q = query(
      collection(db, 'studentProgressSummaries'),
      where('schoolId', '==', schoolId),
      limit(120)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => normalizeStudentSummaryEpoch(d.data() as StudentProgressSummary));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function approveOrRejectSchoolMember(
  schoolId: string,
  memberUid: string,
  reviewerUid: string,
  status: 'approved' | 'rejected'
): Promise<void> {
  const path = `schools/${schoolId}/members/${memberUid}`;
  try {
    await updateDoc(doc(db, 'schools', schoolId, 'members', memberUid), {
      status,
      reviewedBy: reviewerUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function reviewSchoolSubmission(
  schoolId: string,
  submissionId: string,
  teacherMarks: number,
  teacherFeedback: string
): Promise<void> {
  const path = `schools/${schoolId}/submissions/${submissionId}`;
  try {
    await updateDoc(doc(db, 'schools', schoolId, 'submissions', submissionId), {
      teacherMarks: Math.max(0, Number(teacherMarks) || 0),
      teacherFeedback: teacherFeedback.trim().slice(0, 2000),
      status: 'reviewed',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function linkChildByParentCode(
  parentProfile: UserProfile,
  rawCode: string
): Promise<{
  linkCodeData: ParentLinkCodeRecord;
  summary: StudentProgressSummary | null;
  nextLinkedUids: string[];
}> {
  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16);
  if (code.length < 6) {
    throw new Error('Enter a valid Parent Connect Code (at least 6 letters/numbers, e.g. SS8K4M2P).');
  }
  const codeSnap = await getDoc(doc(db, 'parentLinkCodes', code));
  if (!codeSnap.exists()) {
    throw new Error('No student account found for this Parent Connect Code. Ask your child to check Profile & Settings.');
  }
  const codeData = codeSnap.data() as ParentLinkCodeRecord;
  if (!codeData.enabled) {
    throw new Error('Parent Progress visibility is turned off on this student account. Ask your child to enable Parent Consent in Settings.');
  }
  const linkRef = doc(db, 'studentProgressSummaries', codeData.studentUid, 'parentLinks', parentProfile.uid);
  const existingLink = await getDoc(linkRef).catch(() => null);
  if (!existingLink?.exists()) {
    await setDoc(linkRef, {
      studentUid: codeData.studentUid,
      parentUid: parentProfile.uid,
      linkCode: code,
      studentName: codeData.studentName,
      createdAt: serverTimestamp(),
    });
  }
  const nextLinkedUids = Array.from(
    new Set([...(parentProfile.linkedChildrenUids || []), codeData.studentUid])
  ).slice(0, 8);
  await updateDoc(doc(db, 'users', parentProfile.uid), {
    linkedChildrenUids: nextLinkedUids,
    updatedAt: serverTimestamp(),
  });
  const summarySnap = await getDoc(doc(db, 'studentProgressSummaries', codeData.studentUid)).catch(() => null);
  const summary = summarySnap?.exists() ? (summarySnap.data() as StudentProgressSummary) : null;
  return { linkCodeData: codeData, summary, nextLinkedUids };
}

export async function unlinkChildFromParent(
  parentProfile: UserProfile,
  childUid: string
): Promise<string[]> {
  const nextLinkedUids = (parentProfile.linkedChildrenUids || []).filter((id) => id !== childUid);
  await deleteDoc(doc(db, 'studentProgressSummaries', childUid, 'parentLinks', parentProfile.uid)).catch(() => undefined);
  await updateDoc(doc(db, 'users', parentProfile.uid), {
    linkedChildrenUids: nextLinkedUids,
    updatedAt: serverTimestamp(),
  });
  return nextLinkedUids;
}

export async function fetchLinkedChildrenProgress(
  linkedUids: string[]
): Promise<{
  children: StudentProgressSummary[];
  announcementsBySchool: Record<string, SchoolAnnouncement[]>;
}> {
  if (!linkedUids.length) {
    return { children: [], announcementsBySchool: {} };
  }
  const snaps = await Promise.all(
    linkedUids.slice(0, 8).map((childUid) =>
      getDoc(doc(db, 'studentProgressSummaries', childUid)).catch(() => null)
    )
  );
  const children = snaps
    .filter((s): s is NonNullable<typeof s> => Boolean(s && s.exists()))
    .map((s) => normalizeStudentSummaryEpoch(s.data() as StudentProgressSummary));

  const uniqueSchoolIds = Array.from(
    new Set(children.map((c) => c.schoolId).filter((sid) => sid && sid.length > 0))
  );
  const announcementsBySchool: Record<string, SchoolAnnouncement[]> = {};
  await Promise.all(
    uniqueSchoolIds.map(async (sid) => {
      try {
        const annSnap = await getDocs(
          query(collection(db, 'schools', sid, 'announcements'), where('schoolId', '==', sid), limit(20))
        );
        announcementsBySchool[sid] = annSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SchoolAnnouncement, 'id'>),
        }));
      } catch {
        announcementsBySchool[sid] = [];
      }
    })
  );
  return { children, announcementsBySchool };
}

