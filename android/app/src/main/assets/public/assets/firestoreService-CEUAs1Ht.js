import { _ as writeBatch, a as deleteDoc, c as getDocs, f as query, g as where, h as updateDoc, l as limit, m as setDoc, o as getDoc, p as runTransaction, u as onSnapshot, v as collection, x as serverTimestamp, y as doc } from "./vendor-firebase-DHUIBZzk.js";
import { a as handleFirestoreError, r as db, t as OperationType } from "./firebase-C_T8Wmhd.js";
var SRI_GOWTHAMI_CLASS10_SECTIONS = ["C1", "C2"];
var DEFAULT_SCHOOL_SECTIONS = [
	"A",
	"B",
	"C",
	"D"
];
function isSriGowthamiSriRamNagar(schoolId, schoolName) {
	const id = (schoolId || "").trim().toLowerCase();
	if (id === "ind_ap_srigowthami_sriramnagar_rjy") return true;
	if (id.includes("srigowthami") && (id.includes("sriramnagar") || id.includes("sirramnagar"))) return true;
	const name = (schoolName || "").trim().toLowerCase().replace(/\s+/g, " ");
	return name.includes("gowthami") && (name.includes("sri ram nagar") || name.includes("sir ram nagar") || name.includes("sriram nagar") || name.includes("sriramnagar"));
}
function isSriGowthamiClass10(schoolId, schoolName, classLevel) {
	return String(classLevel || "").trim() === "10" && isSriGowthamiSriRamNagar(schoolId, schoolName);
}
function getAllowedSectionsForSchool(schoolId, schoolName, classLevel) {
	if (isSriGowthamiClass10(schoolId, schoolName, classLevel)) return [...SRI_GOWTHAMI_CLASS10_SECTIONS];
	return [...DEFAULT_SCHOOL_SECTIONS];
}
function normalizeSectionForSchool(section, schoolId, schoolName, classLevel) {
	const raw = (section || "").trim().toUpperCase().replace(/\s+/g, "");
	if (!isSriGowthamiClass10(schoolId, schoolName, classLevel)) return raw || "A";
	if (raw === "C2" || raw === "CII" || raw === "2" || raw === "B" || raw === "D" || raw === "SEC2") return "C2";
	if (raw === "C1" || raw === "CI" || raw === "1" || raw === "A" || raw === "C" || raw === "SEC1") return "C1";
	return "C1";
}
// src/lib/firestoreService.ts
var CURRENT_XP_RESET_EPOCH = "2026-12-season7-zero-all";
var XP_COIN_RESET_AT_MS = Date.UTC(2026, 11, 23, 12, 31, 0);
function getTimestampMs(val) {
	if (typeof val === "number" && Number.isFinite(val)) return val;
	if (typeof val === "string") {
		const parsed = Date.parse(val);
		return Number.isFinite(parsed) ? parsed : 0;
	}
	if (val && typeof val === "object" && "toMillis" in val && typeof val.toMillis === "function") return val.toMillis();
	if (val && typeof val === "object" && "seconds" in val && typeof val.seconds === "number") return val.seconds * 1e3;
	return 0;
}
function normalizeStudentSummaryEpoch(summary) {
	const updatedMs = getTimestampMs(summary.updatedAt);
	if (updatedMs > 0 && updatedMs >= XP_COIN_RESET_AT_MS) return summary;
	return {
		...summary,
		xp: 0,
		level: 1,
		streakDays: 0,
		badgesCount: 0
	};
}
function computeLevelFromXp(xp) {
	return Math.max(1, Math.floor(xp / 100) + 1);
}
async function fetchUserProfile(uid) {
	const path = `users/${uid}`;
	try {
		const snap = await getDoc(doc(db, "users", uid));
		return snap.exists() ? snap.data() : null;
	} catch (error) {
		handleFirestoreError(error, OperationType.GET, path);
	}
}
async function deleteSubcollectionDocsBounded(uid, subcollection) {
	const colRef = collection(db, "users", uid, subcollection);
	for (let round = 0; round < 5; round += 1) {
		const snap = await getDocs(query(colRef, limit(300)));
		if (snap.empty) break;
		const batch = writeBatch(db);
		for (const d of snap.docs) batch.delete(d.ref);
		await batch.commit();
		if (snap.size < 300) break;
	}
}
async function ensureUserXpResetEpoch(profile) {
	const safeXp = Math.max(0, Math.round(Number(profile.xp) || 0));
	const safeWeekly = Math.max(0, Math.round(Number(profile.weeklyXp) || 0));
	const safeMonthly = Math.max(0, Math.round(Number(profile.monthlyXp) || 0));
	const safeLevel = computeLevelFromXp(safeXp);
	if (profile.xpResetEpoch === "2026-12-season7-zero-all") {
		if (profile.level === safeLevel) return profile;
		const repaired = {
			...profile,
			xp: safeXp,
			weeklyXp: safeWeekly,
			monthlyXp: safeMonthly,
			level: safeLevel
		};
		try {
			await updateDoc(doc(db, "users", profile.uid), {
				level: safeLevel,
				updatedAt: serverTimestamp()
			});
		} catch {}
		return repaired;
	}
	const resetProfile = {
		...profile,
		xp: 0,
		weeklyXp: 0,
		monthlyXp: 0,
		level: 1,
		sphereCoins: 0,
		lifetimeCoinsEarned: 0,
		streakDays: 0,
		lastStudyDate: "",
		xpResetEpoch: CURRENT_XP_RESET_EPOCH
	};
	try {
		await updateDoc(doc(db, "users", profile.uid), {
			xp: 0,
			weeklyXp: 0,
			monthlyXp: 0,
			level: 1,
			sphereCoins: 0,
			lifetimeCoinsEarned: 0,
			streakDays: 0,
			lastStudyDate: "",
			xpResetEpoch: CURRENT_XP_RESET_EPOCH,
			updatedAt: serverTimestamp()
		});
	} catch {}
	try {
		if ((await getDoc(doc(db, "publicProfiles", profile.uid)).catch(() => null))?.exists()) await updateDoc(doc(db, "publicProfiles", profile.uid), {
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
			updatedAt: serverTimestamp()
		});
	} catch {}
	await deleteSubcollectionDocsBounded(profile.uid, "achievements").catch(() => void 0);
	await deleteSubcollectionDocsBounded(profile.uid, "coinLedger").catch(() => void 0);
	return resetProfile;
}
var VALID_CLASSES = /* @__PURE__ */ new Set([
	"6",
	"7",
	"8",
	"9",
	"10",
	"11",
	"12"
]);
var VALID_COMPETITIVE = /* @__PURE__ */ new Set([
	"None",
	"JEE",
	"NEET",
	"Foundation",
	"CUET",
	"Olympiad"
]);
function sanitizeAvatarDataUrl(raw) {
	if (typeof raw !== "string") return "";
	const trimmed = raw.trim().slice(0, 65e3);
	if (!trimmed) return "";
	return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed) ? trimmed : "";
}
function sanitizeSubjectsList(raw) {
	if (!Array.isArray(raw)) return [
		"Mathematics",
		"Science",
		"English"
	];
	return raw.filter((s) => typeof s === "string" && s.trim().length > 0).map((s) => s.trim().slice(0, 64)).slice(0, 12);
}
async function createOrUpdateUserProfile(profile, isNew) {
	const userPath = `users/${profile.uid}`;
	const pubPath = `publicProfiles/${profile.uid}`;
	try {
		const cleanDisplayName = (profile.displayName || "").trim().slice(0, 80) || "Student";
		const cleanNickname = (profile.nickname || "").trim().slice(0, 40) || cleanDisplayName.slice(0, 40) || "Scholar";
		const cleanCountry = (profile.country || "").trim().slice(0, 64) || "India";
		const cleanBoard = (profile.board || "").trim().length >= 2 ? profile.board.trim().slice(0, 48) : "State Board";
		const rawYear = (profile.academicYear || "").trim();
		const cleanAcademicYear = rawYear.length >= 4 ? rawYear.slice(0, 16) : "2026-27";
		const cleanClassLevel = VALID_CLASSES.has(profile.classLevel) ? profile.classLevel : "10";
		const cleanLanguage = VALID_LANGUAGES.has(profile.preferredLanguage) ? profile.preferredLanguage : "English";
		const cleanSchoolId = (profile.schoolId || "").trim().slice(0, 128);
		const cleanSchoolName = (profile.schoolName || "").trim().slice(0, 120);
		const cleanSection = normalizeSectionForSchool(profile.section, cleanSchoolId, cleanSchoolName, cleanClassLevel).slice(0, 16);
		const cleanSubjects = sanitizeSubjectsList(profile.subjects);
		const cleanAvatarDataUrl = sanitizeAvatarDataUrl(profile.avatarDataUrl);
		const cleanCompetitive = VALID_COMPETITIVE.has(String(profile.competitiveMode || "None")) ? profile.competitiveMode || "None" : "None";
		const existingUserSnap = await getDoc(doc(db, "users", profile.uid)).catch(() => null);
		const existingData = existingUserSnap?.exists() ? existingUserSnap.data() : null;
		const effectiveIsNew = isNew && !existingData;
		const existingXp = Math.max(0, Math.round(Number(existingData?.xp || 0)));
		const clientXp = Math.max(0, Math.round(Number(profile.xp || 0)));
		const safeXp = effectiveIsNew ? 0 : existingData ? Math.max(existingXp, Math.min(existingXp + 250, clientXp)) : clientXp;
		const existingWeekly = Math.max(0, Math.round(Number(existingData?.weeklyXp || 0)));
		const safeWeeklyXp = effectiveIsNew ? 0 : Math.max(existingWeekly, Math.round(Number(profile.weeklyXp || 0)));
		const existingMonthly = Math.max(0, Math.round(Number(existingData?.monthlyXp || 0)));
		const safeMonthlyXp = effectiveIsNew ? 0 : Math.max(existingMonthly, Math.round(Number(profile.monthlyXp || 0)));
		const safeLevel = effectiveIsNew ? 1 : computeLevelFromXp(safeXp);
		const existingCoins = typeof existingData?.sphereCoins === "number" ? Math.max(0, Math.round(existingData.sphereCoins)) : void 0;
		const safeCoins = typeof profile.sphereCoins === "number" ? existingCoins !== void 0 ? Math.min(existingCoins + 250, Math.max(0, Math.round(profile.sphereCoins))) : Math.max(0, Math.round(profile.sphereCoins)) : void 0;
		const cleanTeachingClasses = Array.isArray(profile.teachingClasses) ? Array.from(new Set(profile.teachingClasses.filter((c) => [
			"6",
			"7",
			"8",
			"9",
			"10",
			"11",
			"12"
		].includes(String(c))))).slice(0, 7) : void 0;
		const cleanTeachingSections = Array.isArray(profile.teachingSections) ? Array.from(new Set(profile.teachingSections.filter((s) => typeof s === "string" && s.trim().length > 0).map((s) => s.trim().slice(0, 16)))).slice(0, 12) : void 0;
		const cleanTeachingSubjects = Array.isArray(profile.teachingSubjects) ? Array.from(new Set(profile.teachingSubjects.filter((s) => typeof s === "string" && s.trim().length > 0).map((s) => s.trim().slice(0, 64)))).slice(0, 14) : void 0;
		const cleanLinkedChildren = Array.isArray(profile.linkedChildrenUids) ? Array.from(new Set(profile.linkedChildrenUids.filter((id) => typeof id === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(id)))).slice(0, 8) : void 0;
		const effectiveParentCode = profile.role === "student" ? (profile.parentLinkCode || generateStudentParentCode(profile.uid)).trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16) || generateStudentParentCode(profile.uid) : (profile.parentLinkCode || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16);
		const userPayload = {
			uid: profile.uid,
			email: (profile.email || "").trim().slice(0, 256),
			displayName: cleanDisplayName,
			nickname: cleanNickname,
			role: effectiveIsNew && ![
				"student",
				"teacher",
				"parent"
			].includes(profile.role) ? "student" : profile.role,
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
			...profile.avatarConfig ? { avatarConfig: profile.avatarConfig } : {},
			themePreferences: profile.themePreferences,
			parentConsent: Boolean(profile.parentConsent),
			...cleanTeachingClasses ? { teachingClasses: cleanTeachingClasses } : {},
			...cleanTeachingSections ? { teachingSections: cleanTeachingSections } : {},
			...cleanTeachingSubjects ? { teachingSubjects: cleanTeachingSubjects } : {},
			...effectiveParentCode ? { parentLinkCode: effectiveParentCode } : {},
			...cleanLinkedChildren ? { linkedChildrenUids: cleanLinkedChildren } : {},
			xp: safeXp,
			weeklyXp: safeWeeklyXp,
			monthlyXp: safeMonthlyXp,
			level: safeLevel,
			...effectiveIsNew ? {
				sphereCoins: 0,
				lifetimeCoinsEarned: 0
			} : {
				...safeCoins !== void 0 ? { sphereCoins: safeCoins } : {},
				...typeof profile.lifetimeCoinsEarned === "number" ? { lifetimeCoinsEarned: Math.max(Math.round(Number(existingData?.lifetimeCoinsEarned || 0)), Math.round(profile.lifetimeCoinsEarned)) } : {}
			},
			...Array.isArray(profile.unlockedItemIds) ? { unlockedItemIds: profile.unlockedItemIds.slice(0, 120) } : {},
			...profile.profileTheme ? { profileTheme: profile.profileTheme.slice(0, 48) } : {},
			leaderboardVisible: true,
			...typeof profile.improvementScore === "number" ? { improvementScore: Math.max(0, Math.round(profile.improvementScore)) } : {},
			...profile.squadId ? { squadId: profile.squadId.slice(0, 128) } : {},
			...profile.squadName ? { squadName: profile.squadName.slice(0, 64) } : {},
			streakDays: Math.max(0, Math.round(profile.streakDays || 0)),
			lastStudyDate: (profile.lastStudyDate || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)).slice(0, 32),
			...profile.lastStreakPenaltyDate ? { lastStreakPenaltyDate: profile.lastStreakPenaltyDate.slice(0, 32) } : {},
			...profile.targetExamDate !== void 0 ? { targetExamDate: String(profile.targetExamDate || "").trim().slice(0, 16) } : {},
			...profile.targetExamName !== void 0 ? { targetExamName: String(profile.targetExamName || "").trim().slice(0, 80) } : {},
			...typeof profile.targetPercentage === "number" && Number.isFinite(profile.targetPercentage) ? { targetPercentage: Math.min(100, Math.max(50, Math.round(profile.targetPercentage))) } : {},
			...typeof profile.syllabusConfirmed === "boolean" ? { syllabusConfirmed: profile.syllabusConfirmed } : {},
			...profile.customSyllabusTopicsNote !== void 0 ? { customSyllabusTopicsNote: String(profile.customSyllabusTopicsNote || "").trim().slice(0, 300) } : {},
			...profile.favoriteFilmIndustry !== void 0 ? { favoriteFilmIndustry: String(profile.favoriteFilmIndustry || "").trim().slice(0, 64) } : {},
			...profile.favoriteMovieCharacter !== void 0 ? { favoriteMovieCharacter: String(profile.favoriteMovieCharacter || "").trim().slice(0, 80) } : {},
			xpResetEpoch: profile.xpResetEpoch || "2026-12-season7-zero-all",
			updatedAt: serverTimestamp()
		};
		if (effectiveIsNew) userPayload.createdAt = serverTimestamp();
		const pubPayload = {
			uid: profile.uid,
			displayName: cleanDisplayName,
			nickname: cleanNickname,
			avatarHue: (profile.themePreferences?.accent || "indigo").slice(0, 24),
			avatarDataUrl: cleanAvatarDataUrl,
			...profile.avatarConfig ? { avatarConfig: profile.avatarConfig } : {},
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
			...typeof profile.improvementScore === "number" ? { improvementScore: Math.max(0, Math.min(1e4, Math.round(profile.improvementScore))) } : {},
			...profile.squadId ? { squadId: profile.squadId.slice(0, 128) } : {},
			...profile.squadName ? { squadName: profile.squadName.slice(0, 64) } : {},
			xpResetEpoch: profile.xpResetEpoch || "2026-12-season7-zero-all",
			isOnline: true,
			lastActiveMs: Date.now(),
			updatedAt: serverTimestamp()
		};
		if (effectiveIsNew) pubPayload.badgesCount = 0;
		if (effectiveIsNew) {
			const batch = writeBatch(db);
			batch.set(doc(db, "users", profile.uid), userPayload);
			batch.set(doc(db, "publicProfiles", profile.uid), pubPayload);
			await batch.commit();
		} else {
			const { role: _ignoredRole, uid: _ignoredUid, createdAt: _ignoredCreated, ...updatableUserFields } = userPayload;
			await updateDoc(doc(db, "users", profile.uid), updatableUserFields);
			const pubRef = doc(db, "publicProfiles", profile.uid);
			const pubSnap = await getDoc(pubRef).catch(() => null);
			if (pubSnap?.exists()) {
				const pubExistingXp = Math.max(0, Math.round(Number(pubSnap.data()?.xp || 0)));
				const boundedPubXp = Math.max(pubExistingXp, Math.min(pubExistingXp + 250, safeXp));
				await updateDoc(pubRef, {
					...pubPayload,
					xp: boundedPubXp,
					weeklyXp: boundedPubXp < safeXp ? boundedPubXp : safeWeeklyXp,
					monthlyXp: boundedPubXp < safeXp ? boundedPubXp : safeMonthlyXp,
					level: computeLevelFromXp(boundedPubXp)
				}).catch(() => void 0);
				if (boundedPubXp < safeXp) stepPublicProfileToTarget(profile.uid, profile, safeXp, safeWeeklyXp, safeMonthlyXp, boundedPubXp);
			} else {
				await setDoc(pubRef, {
					...pubPayload,
					xp: 0,
					weeklyXp: 0,
					monthlyXp: 0,
					level: 1
				}).catch(() => void 0);
				if (safeXp > 0) stepPublicProfileToTarget(profile.uid, profile, safeXp, safeWeeklyXp, safeMonthlyXp, 0);
			}
		}
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, `${userPath} & ${pubPath}`);
	}
}
async function loadUserSubcollection(uid, subcollection) {
	const path = `users/${uid}/${subcollection}`;
	try {
		const q = query(collection(db, "users", uid, subcollection), where("uid", "==", uid));
		return (await getDocs(q)).docs.map((d) => ({
			id: d.id,
			...d.data()
		}));
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, path);
	}
}
async function saveChapterProgress(uid, progress) {
	const id = progress.chapterId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
	const path = `users/${uid}/syllabusProgress/${id}`;
	try {
		await setDoc(doc(db, "users", uid, "syllabusProgress", id), {
			uid,
			subject: progress.subject.slice(0, 64),
			chapterId: id,
			chapterTitle: progress.chapterTitle.slice(0, 160),
			completed: Boolean(progress.completed),
			understandingScore: Math.min(100, Math.max(0, Math.round(progress.understandingScore))),
			isWeak: Boolean(progress.isWeak),
			completedTopics: (progress.completedTopics || []).slice(0, 50),
			updatedAt: serverTimestamp()
		}, { merge: true });
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function saveStudyPlanItem(uid, item, isNew) {
	const id = item.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
	const path = `users/${uid}/studyPlans/${id}`;
	const docRef = doc(db, "users", uid, "studyPlans", id);
	const payload = {
		uid,
		date: item.date.slice(0, 16),
		startTime: item.startTime.slice(0, 16),
		durationMinutes: Math.min(480, Math.max(5, Math.round(item.durationMinutes))),
		subject: item.subject.slice(0, 64),
		chapterTitle: item.chapterTitle.slice(0, 160),
		taskType: item.taskType,
		completed: Boolean(item.completed),
		source: item.source,
		updatedAt: serverTimestamp()
	};
	const updateFields = {
		date: payload.date,
		startTime: payload.startTime,
		durationMinutes: payload.durationMinutes,
		subject: payload.subject,
		chapterTitle: payload.chapterTitle,
		taskType: payload.taskType,
		completed: payload.completed,
		updatedAt: serverTimestamp()
	};
	try {
		if (isNew) try {
			await setDoc(docRef, {
				...payload,
				createdAt: serverTimestamp()
			});
		} catch (createErr) {
			const msg = createErr instanceof Error ? createErr.message.toLowerCase() : "";
			if (!msg.includes("offline") && !msg.includes("unavailable")) {
				if ((await getDoc(docRef).catch(() => null))?.exists()) {
					await updateDoc(docRef, updateFields);
					return;
				}
			}
			throw createErr;
		}
		else try {
			await updateDoc(docRef, updateFields);
		} catch (updateErr) {
			const msg = updateErr instanceof Error ? updateErr.message.toLowerCase() : "";
			if (msg.includes("not-found") || msg.includes("no document to update")) {
				await setDoc(docRef, {
					...payload,
					createdAt: serverTimestamp()
				});
				return;
			}
			throw updateErr;
		}
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function saveStudyPlanBatch(uid, items) {
	if (items.length === 0) return;
	const path = `users/${uid}/studyPlans`;
	try {
		const batch = writeBatch(db);
		for (const item of items.slice(0, 50)) {
			const id = item.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
			batch.set(doc(db, "users", uid, "studyPlans", id), {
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
				updatedAt: serverTimestamp()
			});
		}
		await batch.commit();
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function removeStudyPlanItem(uid, id) {
	const path = `users/${uid}/studyPlans/${id}`;
	try {
		await deleteDoc(doc(db, "users", uid, "studyPlans", id));
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, path);
	}
}
async function saveExamSchedule(uid, schedule, isNew) {
	const id = schedule.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120) || `exsched_${Date.now()}`;
	const path = `users/${uid}/examSchedules/${id}`;
	const docRef = doc(db, "users", uid, "examSchedules", id);
	const safeExamDate = /^\d{4}-\d{2}-\d{2}$/.test(schedule.examDate) ? schedule.examDate : (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const safeChapters = (schedule.syllabusChapters || []).map((c) => String(c || "").trim().slice(0, 160)).filter(Boolean).slice(0, 30);
	const safeReminderDays = Array.isArray(schedule.reminderDaysBefore) ? schedule.reminderDaysBefore.map((n) => Math.max(0, Math.min(90, Math.round(Number(n))))).filter((n) => Number.isFinite(n)).slice(0, 8) : [
		14,
		7,
		3,
		1,
		0
	];
	const nowMs = Date.now();
	const baseFields = {
		examName: (schedule.examName || "Upcoming Exam").trim().slice(0, 100) || "Upcoming Exam",
		subject: (schedule.subject || "Mathematics").trim().slice(0, 64) || "Mathematics",
		examDate: safeExamDate,
		examTime: (schedule.examTime || "09:00").trim().slice(0, 8) || "09:00",
		syllabusChapters: safeChapters,
		...schedule.customTopicsNote !== void 0 ? { customTopicsNote: String(schedule.customTopicsNote || "").trim().slice(0, 500) } : {},
		reminderDaysBefore: safeReminderDays,
		reminderEnabled: Boolean(schedule.reminderEnabled),
		updatedAtMs: Math.max(0, Math.round(schedule.updatedAtMs || nowMs)),
		updatedAt: serverTimestamp()
	};
	try {
		if (isNew) try {
			await setDoc(docRef, {
				id,
				uid,
				...baseFields,
				createdAtMs: Math.max(0, Math.round(schedule.createdAtMs || nowMs)),
				createdAt: serverTimestamp()
			});
		} catch (createErr) {
			const msg = createErr instanceof Error ? createErr.message.toLowerCase() : "";
			if (!msg.includes("offline") && !msg.includes("unavailable")) {
				if ((await getDoc(docRef).catch(() => null))?.exists()) {
					await updateDoc(docRef, baseFields);
					return;
				}
			}
			throw createErr;
		}
		else try {
			await updateDoc(docRef, baseFields);
		} catch (updateErr) {
			const msg = updateErr instanceof Error ? updateErr.message.toLowerCase() : "";
			if (msg.includes("not-found") || msg.includes("no document to update")) {
				await setDoc(docRef, {
					id,
					uid,
					...baseFields,
					createdAtMs: Math.max(0, Math.round(schedule.createdAtMs || nowMs)),
					createdAt: serverTimestamp()
				});
				return;
			}
			throw updateErr;
		}
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function removeExamSchedule(uid, id) {
	const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
	const path = `users/${uid}/examSchedules/${safeId}`;
	try {
		await deleteDoc(doc(db, "users", uid, "examSchedules", safeId));
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, path);
	}
}
async function saveMistakeVaultItem(uid, item, isNew) {
	const id = item.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120) || `mst_${Date.now()}`;
	const path = `users/${uid}/mistakeVault/${id}`;
	const docRef = doc(db, "users", uid, "mistakeVault", id);
	const safeOptions = Array.isArray(item.options) ? item.options.map((o) => String(o || "").trim().slice(0, 300)).filter(Boolean).slice(0, 6) : void 0;
	const nowMs = Date.now();
	const safeErrorCategory = item.errorCategory && [
		"conceptual",
		"calculation",
		"incomplete",
		"memory",
		"diagram_units",
		"misread"
	].includes(item.errorCategory) ? item.errorCategory : void 0;
	const safeFields = {
		studentAnswer: String(item.studentAnswer || "").trim().slice(0, 800),
		correctAnswer: String(item.correctAnswer || "Review textbook concept").trim().slice(0, 800) || "Review textbook concept",
		...safeOptions !== void 0 ? { options: safeOptions } : {},
		...safeErrorCategory ? { errorCategory: safeErrorCategory } : {},
		explanation: String(item.explanation || "").trim().slice(0, 1200),
		mistakeCount: Math.max(1, Math.min(1e3, Math.round(Number(item.mistakeCount) || 1))),
		clearedCount: Math.max(0, Math.min(1e3, Math.round(Number(item.clearedCount) || 0))),
		status: item.status === "cleared" ? "cleared" : "active",
		updatedAtMs: Math.max(0, Math.round(item.updatedAtMs || nowMs)),
		updatedAt: serverTimestamp()
	};
	try {
		if (isNew) await setDoc(docRef, {
			id,
			uid,
			subject: (item.subject || "Science").trim().slice(0, 64) || "Science",
			chapter: (item.chapter || "Core Concept").trim().slice(0, 160) || "Core Concept",
			source: item.source === "arena" || item.source === "viva" || item.source === "studio_quiz" ? item.source : "exam",
			questionPrompt: (item.questionPrompt || "Review question").trim().slice(0, 1200) || "Review question",
			...safeFields,
			createdAtMs: Math.max(0, Math.round(item.createdAtMs || nowMs)),
			createdAt: serverTimestamp()
		});
		else try {
			await updateDoc(docRef, safeFields);
		} catch (updateErr) {
			const msg = updateErr instanceof Error ? updateErr.message.toLowerCase() : "";
			if (msg.includes("not-found") || msg.includes("no document to update")) {
				await setDoc(docRef, {
					id,
					uid,
					subject: (item.subject || "Science").trim().slice(0, 64) || "Science",
					chapter: (item.chapter || "Core Concept").trim().slice(0, 160) || "Core Concept",
					source: item.source === "arena" || item.source === "viva" || item.source === "studio_quiz" ? item.source : "exam",
					questionPrompt: (item.questionPrompt || "Review question").trim().slice(0, 1200) || "Review question",
					...safeFields,
					createdAtMs: Math.max(0, Math.round(item.createdAtMs || nowMs)),
					createdAt: serverTimestamp()
				});
				return;
			}
			throw updateErr;
		}
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function removeMistakeVaultItem(uid, id) {
	const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
	const path = `users/${uid}/mistakeVault/${safeId}`;
	try {
		await deleteDoc(doc(db, "users", uid, "mistakeVault", safeId));
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, path);
	}
}
async function saveExamRecord(uid, exam, isNew) {
	const id = exam.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120) || `exam_${Date.now()}`;
	const path = `users/${uid}/exams/${id}`;
	const docRef = doc(db, "users", uid, "exams", id);
	const safeChapters = (Array.isArray(exam.chapters) ? exam.chapters : []).map((c) => String(c || "").trim().slice(0, 160)).filter(Boolean).slice(0, 10);
	if (safeChapters.length === 0) safeChapters.push("General Revision");
	const safeSubject = (exam.subject || "General Studies").trim().slice(0, 64) || "General Studies";
	const safeTotalMarks = Math.min(500, Math.max(1, Math.round(Number(exam.totalMarks) || 20)));
	const safeDuration = Math.min(240, Math.max(5, Math.round(Number(exam.durationMinutes) || 30)));
	const safeMode = exam.mode === "written" ? "written" : "online";
	const safeDifficulty = (/* @__PURE__ */ new Set([
		"Easy",
		"Medium",
		"Hard",
		"Board Standard",
		"Competitive"
	])).has(exam.difficulty) ? exam.difficulty : "Board Standard";
	const safeStatus = (/* @__PURE__ */ new Set([
		"assigned",
		"in_progress",
		"submitted",
		"evaluated",
		"recheck_requested",
		"teacher_reviewed"
	])).has(exam.status) ? exam.status : "evaluated";
	const createPayload = {
		uid,
		subject: safeSubject,
		chapters: safeChapters,
		mode: safeMode,
		difficulty: safeDifficulty,
		totalMarks: safeTotalMarks,
		durationMinutes: safeDuration,
		...exam.paperTitle ? { paperTitle: String(exam.paperTitle).slice(0, 200) } : {},
		...exam.instructions ? { instructions: String(exam.instructions).slice(0, 1e3) } : {},
		questions: (Array.isArray(exam.questions) ? exam.questions : []).slice(0, 50),
		studentAnswers: exam.studentAnswers && typeof exam.studentAnswers === "object" ? exam.studentAnswers : {},
		...exam.evaluation && typeof exam.evaluation === "object" ? { evaluation: exam.evaluation } : {},
		...Array.isArray(exam.recheckHistory) ? { recheckHistory: exam.recheckHistory.slice(0, 10) } : {},
		...typeof exam.provisionalMarks === "number" && Number.isFinite(exam.provisionalMarks) ? { provisionalMarks: Math.min(500, Math.max(0, exam.provisionalMarks)) } : {},
		...typeof exam.percentage === "number" && Number.isFinite(exam.percentage) ? { percentage: Math.min(100, Math.max(0, exam.percentage)) } : {},
		status: safeStatus,
		createdAt: serverTimestamp(),
		updatedAt: serverTimestamp()
	};
	const updatePayload = {
		status: safeStatus,
		updatedAt: serverTimestamp()
	};
	if (exam.studentAnswers && typeof exam.studentAnswers === "object") updatePayload.studentAnswers = exam.studentAnswers;
	if (exam.evaluation && typeof exam.evaluation === "object") updatePayload.evaluation = exam.evaluation;
	if (Array.isArray(exam.recheckHistory)) updatePayload.recheckHistory = exam.recheckHistory.slice(0, 10);
	if (typeof exam.provisionalMarks === "number" && Number.isFinite(exam.provisionalMarks)) updatePayload.provisionalMarks = Math.min(500, Math.max(0, exam.provisionalMarks));
	if (typeof exam.percentage === "number" && Number.isFinite(exam.percentage)) updatePayload.percentage = Math.min(100, Math.max(0, exam.percentage));
	try {
		if (isNew) try {
			await setDoc(docRef, createPayload);
		} catch (createErr) {
			const msg = createErr instanceof Error ? createErr.message.toLowerCase() : "";
			if (!msg.includes("offline") && !msg.includes("unavailable")) {
				const snap = await getDoc(docRef).catch(() => null);
				if (snap?.exists()) {
					if (snap.data()?.status === "teacher_reviewed") return;
					await updateDoc(docRef, updatePayload);
					return;
				}
			}
			throw createErr;
		}
		else try {
			await updateDoc(docRef, updatePayload);
		} catch (updateErr) {
			const msg = updateErr instanceof Error ? updateErr.message.toLowerCase() : "";
			if (msg.includes("not-found") || msg.includes("no document to update")) {
				await setDoc(docRef, createPayload);
				return;
			}
			if (msg.includes("permission") || msg.includes("insufficient")) {
				const snap = await getDoc(docRef).catch(() => null);
				if (snap?.exists() && snap.data()?.status === "teacher_reviewed") return;
			}
			throw updateErr;
		}
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function saveStudyNote(uid, note, isNew) {
	const id = note.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
	const path = `users/${uid}/notes/${id}`;
	const docRef = doc(db, "users", uid, "notes", id);
	const updatePayload = {
		title: note.title.trim().slice(0, 160) || "Study Note",
		subject: note.subject.trim().slice(0, 64) || "General Studies",
		chapter: (note.chapter || "").slice(0, 160),
		type: note.type,
		content: note.content.slice(0, 12e3),
		flashcards: (note.flashcards || []).slice(0, 40),
		updatedAt: serverTimestamp()
	};
	const createPayload = {
		uid,
		...updatePayload,
		createdAt: serverTimestamp()
	};
	try {
		if (isNew) try {
			await setDoc(docRef, createPayload);
		} catch (createErr) {
			const msg = createErr instanceof Error ? createErr.message.toLowerCase() : "";
			if (!msg.includes("offline") && !msg.includes("unavailable")) {
				if ((await getDoc(docRef).catch(() => null))?.exists()) {
					await updateDoc(docRef, updatePayload);
					return;
				}
			}
			throw createErr;
		}
		else try {
			await updateDoc(docRef, updatePayload);
		} catch (updateErr) {
			const msg = updateErr instanceof Error ? updateErr.message.toLowerCase() : "";
			if (msg.includes("not-found") || msg.includes("no document to update")) {
				await setDoc(docRef, createPayload);
				return;
			}
			throw updateErr;
		}
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function removeStudyNote(uid, id) {
	const path = `users/${uid}/notes/${id}`;
	try {
		await deleteDoc(doc(db, "users", uid, "notes", id));
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, path);
	}
}
async function saveTutorSession(uid, session, isNew) {
	const id = session.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
	const path = `users/${uid}/tutorSessions/${id}`;
	const docRef = doc(db, "users", uid, "tutorSessions", id);
	const updatePayload = {
		title: session.title.trim().slice(0, 140) || "Study Companion Chat",
		subject: (session.subject || "General Studies").trim().slice(0, 64) || "General Studies",
		messages: session.messages.slice(-80),
		updatedAt: serverTimestamp()
	};
	const createPayload = {
		uid,
		...updatePayload,
		createdAt: serverTimestamp()
	};
	try {
		if (isNew) try {
			await setDoc(docRef, createPayload);
		} catch (createErr) {
			const msg = createErr instanceof Error ? createErr.message.toLowerCase() : "";
			if (!msg.includes("offline") && !msg.includes("unavailable")) {
				if ((await getDoc(docRef).catch(() => null))?.exists()) {
					await updateDoc(docRef, updatePayload);
					return;
				}
			}
			throw createErr;
		}
		else try {
			await updateDoc(docRef, updatePayload);
		} catch (updateErr) {
			const msg = updateErr instanceof Error ? updateErr.message.toLowerCase() : "";
			if (msg.includes("not-found") || msg.includes("no document to update")) {
				await setDoc(docRef, createPayload);
				return;
			}
			throw updateErr;
		}
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function saveCoinTransactionToStore(uid, tx) {
	const id = tx.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
	try {
		await setDoc(doc(db, "users", uid, "coinLedger", id), {
			id,
			uid,
			delta: Math.round(tx.delta),
			balanceAfter: Math.max(0, Math.round(tx.balanceAfter)),
			reason: tx.reason.slice(0, 160),
			kind: tx.kind,
			claimKey: tx.claimKey.slice(0, 160),
			createdAtMs: tx.createdAtMs,
			createdAt: serverTimestamp()
		});
	} catch {}
}
async function saveCertificateToStore(uid, cert) {
	const id = cert.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
	try {
		await setDoc(doc(db, "users", uid, "certificates", id), {
			id,
			certificateCode: cert.certificateCode.slice(0, 40),
			uid,
			studentName: cert.studentName.slice(0, 100),
			board: cert.board.slice(0, 48),
			classLevel: cert.classLevel.slice(0, 8),
			achievementTitle: cert.achievementTitle.slice(0, 140),
			category: cert.category,
			...cert.scoreDetail ? { scoreDetail: cert.scoreDetail.slice(0, 80) } : {},
			issuedAtMs: cert.issuedAtMs,
			verificationHash: cert.verificationHash.slice(0, 64),
			createdAt: serverTimestamp()
		});
	} catch {}
}
async function saveAdventureProgressToStore(uid, record) {
	const worldId = record.worldId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64);
	try {
		await setDoc(doc(db, "users", uid, "adventureProgress", worldId), {
			uid,
			worldId,
			completedStageIds: record.completedStageIds.slice(0, 30),
			starsByStage: record.starsByStage,
			updatedAtMs: Date.now(),
			updatedAt: serverTimestamp()
		}, { merge: true });
	} catch {}
}
var VALID_LANGUAGES = /* @__PURE__ */ new Set([
	"English",
	"Hindi",
	"Telugu",
	"Tamil",
	"Kannada",
	"Marathi",
	"Bengali",
	"Gujarati",
	"Malayalam",
	"Punjabi",
	"Odia"
]);
async function stepPublicProfileToTarget(uid, profile, targetXp, targetWeeklyXp, targetMonthlyXp, startXp) {
	const pubRef = doc(db, "publicProfiles", uid);
	const cleanClassLevel = VALID_CLASSES.has(profile.classLevel) ? profile.classLevel : "10";
	let cursor = Math.max(0, Math.round(startXp));
	while (cursor < targetXp) {
		const nextStep = Math.min(targetXp, cursor + 250);
		await updateDoc(pubRef, {
			xp: nextStep,
			weeklyXp: nextStep === targetXp ? Math.max(nextStep, targetWeeklyXp) : nextStep,
			monthlyXp: nextStep === targetXp ? Math.max(nextStep, targetMonthlyXp) : nextStep,
			level: computeLevelFromXp(nextStep),
			schoolId: (profile.schoolId || "").trim().slice(0, 128),
			section: (profile.section || "").trim().slice(0, 16) || "A",
			classLevel: cleanClassLevel,
			xpResetEpoch: CURRENT_XP_RESET_EPOCH,
			isOnline: true,
			lastActiveMs: Date.now(),
			updatedAt: serverTimestamp()
		}).catch(() => void 0);
		cursor = nextStep;
	}
}
async function syncPublicProfileAfterReward(uid, profile, targetXp, targetWeeklyXp, targetMonthlyXp, newImprovementScore, xpDelta, subjectName) {
	const pubRef = doc(db, "publicProfiles", uid);
	const cleanDisplayName = (profile.displayName || "").trim().slice(0, 80) || "Student";
	const cleanNickname = (profile.nickname || cleanDisplayName).trim().slice(0, 40) || "Scholar";
	const cleanBoard = (profile.board || "").trim().length >= 2 ? profile.board.trim().slice(0, 48) : "State Board";
	const cleanAcademicYear = sanitizeAcademicYear(profile.academicYear);
	const cleanClassLevel = VALID_CLASSES.has(profile.classLevel) ? profile.classLevel : "10";
	const cleanAvatarDataUrl = sanitizeAvatarDataUrl(profile.avatarDataUrl);
	const safeStreak = Math.max(0, Math.min(1e4, Math.round(Number(profile.streakDays || 0))));
	try {
		const pubSnap = await getDoc(pubRef).catch(() => null);
		const existingSubjectXp = pubSnap?.exists() && pubSnap.data()?.subjectXp && typeof pubSnap.data()?.subjectXp === "object" ? { ...pubSnap.data()?.subjectXp } : {};
		if (subjectName && xpDelta > 0) existingSubjectXp[subjectName] = (existingSubjectXp[subjectName] || 0) + xpDelta;
		if (pubSnap?.exists()) {
			const pubExistingXp = Math.max(0, Math.round(Number(pubSnap.data()?.xp || 0)));
			const boundedPubXp = Math.max(pubExistingXp, Math.min(pubExistingXp + 250, targetXp));
			await updateDoc(pubRef, {
				displayName: cleanDisplayName,
				nickname: cleanNickname,
				avatarHue: (profile.themePreferences?.accent || "indigo").slice(0, 24),
				avatarDataUrl: cleanAvatarDataUrl,
				...profile.avatarConfig ? { avatarConfig: profile.avatarConfig } : {},
				board: cleanBoard,
				classLevel: cleanClassLevel,
				academicYear: cleanAcademicYear,
				schoolId: (profile.schoolId || "").trim().slice(0, 128),
				section: (profile.section || "").trim().slice(0, 16) || "A",
				xp: boundedPubXp,
				weeklyXp: boundedPubXp < targetXp ? boundedPubXp : Math.max(targetWeeklyXp, boundedPubXp),
				monthlyXp: boundedPubXp < targetXp ? boundedPubXp : Math.max(targetMonthlyXp, boundedPubXp),
				level: computeLevelFromXp(boundedPubXp),
				streakDays: safeStreak,
				improvementScore: Math.max(0, Math.min(1e4, Math.round(newImprovementScore))),
				leaderboardVisible: true,
				subjectXp: existingSubjectXp,
				xpResetEpoch: CURRENT_XP_RESET_EPOCH,
				isOnline: true,
				lastActiveMs: Date.now(),
				updatedAt: serverTimestamp()
			});
			if (boundedPubXp < targetXp) stepPublicProfileToTarget(uid, profile, targetXp, targetWeeklyXp, targetMonthlyXp, boundedPubXp);
		} else {
			await setDoc(pubRef, {
				uid,
				displayName: cleanDisplayName,
				nickname: cleanNickname,
				avatarHue: (profile.themePreferences?.accent || "indigo").slice(0, 24),
				avatarDataUrl: cleanAvatarDataUrl,
				...profile.avatarConfig ? { avatarConfig: profile.avatarConfig } : {},
				board: cleanBoard,
				classLevel: cleanClassLevel,
				academicYear: cleanAcademicYear,
				schoolId: (profile.schoolId || "").trim().slice(0, 128),
				section: (profile.section || "").trim().slice(0, 16) || "A",
				xp: 0,
				weeklyXp: 0,
				monthlyXp: 0,
				level: 1,
				streakDays: safeStreak,
				improvementScore: Math.max(0, Math.min(1e4, Math.round(newImprovementScore))),
				leaderboardVisible: true,
				subjectXp: existingSubjectXp,
				xpResetEpoch: CURRENT_XP_RESET_EPOCH,
				isOnline: true,
				lastActiveMs: Date.now(),
				updatedAt: serverTimestamp()
			});
			if (targetXp > 0) stepPublicProfileToTarget(uid, profile, targetXp, targetWeeklyXp, targetMonthlyXp, 0);
		}
	} catch {}
}
var VALID_ACTIVITY_TYPES = /* @__PURE__ */ new Set([
	"daily_exam",
	"score_80",
	"score_90",
	"improvement",
	"revision",
	"chapter_complete",
	"challenge",
	"daily_mission",
	"adventure_stage",
	"quiz_battle",
	"squad_challenge",
	"level_bonus"
]);
async function claimXpReward(uid, profile, claimKey, activityType, xpAwarded, badgeId, subjectName, extras) {
	const cleanKey = claimKey.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120) || `claim_${Date.now()}`;
	const cleanActivityType = VALID_ACTIVITY_TYPES.has(activityType) ? activityType : "challenge";
	const cleanXp = Math.max(0, Math.min(100, Math.round(Number(xpAwarded) || 0)));
	const coinsDelta = Math.max(0, Math.min(250, Math.round(Number(extras?.coinsAwarded) || 0)));
	const impInc = Math.max(0, Math.min(100, Math.round(Number(extras?.improvementIncrement ?? (cleanActivityType === "improvement" ? 15 : 0)) || 0)));
	const claimPath = `users/${uid}/achievements/${cleanKey}`;
	try {
		const claimRef = doc(db, "users", uid, "achievements", cleanKey);
		const userRef = doc(db, "users", uid);
		if (!(await getDoc(userRef)).exists()) await createOrUpdateUserProfile({
			...profile,
			xp: 0,
			weeklyXp: 0,
			monthlyXp: 0,
			level: 1,
			sphereCoins: 0
		}, true);
		const txResult = await runTransaction(db, async (tx) => {
			const [claimSnap, userSnap] = await Promise.all([tx.get(claimRef), tx.get(userRef)]);
			if (!userSnap.exists()) throw new Error("Profile document is missing. Please refresh and try again.");
			const userData = userSnap.data();
			const serverXp = Math.max(0, Math.min(1e7, Math.round(Number(userData.xp ?? 0) || 0)));
			const serverWeeklyXp = Math.max(0, Math.min(1e6, Math.round(Number(userData.weeklyXp ?? 0) || 0)));
			const serverMonthlyXp = Math.max(0, Math.min(5e6, Math.round(Number(userData.monthlyXp ?? 0) || 0)));
			const serverCoins = Math.max(0, Math.min(1e6, Math.round(Number(userData.sphereCoins ?? 0) || 0)));
			const serverLifetimeCoins = Math.max(serverCoins, Math.min(1e6, Math.round(Number(userData.lifetimeCoinsEarned ?? serverCoins) || serverCoins)));
			const serverImp = Math.max(0, Math.min(1e4, Math.round(Number(userData.improvementScore ?? 0) || 0)));
			if (claimSnap.exists()) return {
				awarded: false,
				newXp: serverXp,
				newLevel: Math.min(500, computeLevelFromXp(serverXp)),
				newWeeklyXp: serverWeeklyXp,
				newMonthlyXp: serverMonthlyXp,
				newCoins: serverCoins,
				newLifetimeCoins: serverLifetimeCoins,
				newImprovementScore: serverImp
			};
			const newXp = Math.min(1e7, serverXp + cleanXp);
			const newWeeklyXp = Math.min(1e6, serverWeeklyXp + cleanXp);
			const newMonthlyXp = Math.min(5e6, serverMonthlyXp + cleanXp);
			const newLevel = Math.min(500, computeLevelFromXp(newXp));
			const newCoins = Math.min(1e6, serverCoins + coinsDelta);
			const newLifetimeCoins = Math.min(1e6, Math.max(newCoins, serverLifetimeCoins + coinsDelta));
			const newImprovementScore = Math.min(1e4, serverImp + impInc);
			tx.set(claimRef, {
				uid,
				claimKey: cleanKey,
				activityType: cleanActivityType,
				xpAwarded: cleanXp,
				...coinsDelta > 0 ? { coinsAwarded: coinsDelta } : {},
				...badgeId ? { badgeId: badgeId.slice(0, 64) } : {},
				...extras?.receiptSignature ? { receiptSignature: extras.receiptSignature.slice(0, 64) } : {},
				createdAt: serverTimestamp()
			});
			const rewardPatch = {
				xp: newXp,
				weeklyXp: newWeeklyXp,
				monthlyXp: newMonthlyXp,
				level: newLevel,
				sphereCoins: newCoins,
				lifetimeCoinsEarned: newLifetimeCoins,
				improvementScore: newImprovementScore,
				xpResetEpoch: CURRENT_XP_RESET_EPOCH,
				updatedAt: serverTimestamp()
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
				newImprovementScore
			};
		});
		await syncPublicProfileAfterReward(uid, profile, txResult.newXp, txResult.newWeeklyXp, txResult.newMonthlyXp, txResult.newImprovementScore, txResult.awarded ? cleanXp : 0, subjectName);
		return txResult;
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, claimPath);
	}
}
async function recoverResetXpFromClaims(profile, claims, externalMinimumXp = 0) {
	if (!profile?.uid) return profile;
	if (profile.xpResetEpoch !== "2026-12-season7-zero-all") return profile;
	const totalEarnedFromClaims = claims.reduce((sum, c) => sum + Math.max(0, Math.min(100, Math.round(Number(c.xpAwarded) || 0))), 0);
	const currentXp = Math.max(0, Math.round(Number(profile.xp) || 0));
	const safeExternalXp = Math.max(0, Math.round(Number(externalMinimumXp) || 0));
	const userRef = doc(db, "users", profile.uid);
	const pubRef = doc(db, "publicProfiles", profile.uid);
	const [userSnap, pubSnap] = await Promise.all([getDoc(userRef).catch(() => null), getDoc(pubRef).catch(() => null)]);
	const remoteUserData = userSnap?.exists() ? userSnap.data() : null;
	const remoteUserMatchesEpoch = remoteUserData?.xpResetEpoch === CURRENT_XP_RESET_EPOCH;
	if (remoteUserData && !remoteUserMatchesEpoch) return ensureUserXpResetEpoch({
		...profile,
		xpResetEpoch: String(remoteUserData.xpResetEpoch || "")
	});
	const pubData = pubSnap?.exists() ? pubSnap.data() : null;
	const pubMatchesEpoch = pubData?.xpResetEpoch === CURRENT_XP_RESET_EPOCH;
	const remoteUserXp = remoteUserMatchesEpoch ? Math.max(0, Math.round(Number(remoteUserData?.xp || 0))) : 0;
	const pubXp = pubMatchesEpoch ? Math.max(0, Math.round(Number(pubData?.xp || 0))) : 0;
	const targetXp = Math.max(currentXp, remoteUserXp, totalEarnedFromClaims, safeExternalXp, pubXp);
	const needsUserBootstrap = Boolean(userSnap && !userSnap.exists());
	const needsUserRecovery = needsUserBootstrap || remoteUserXp < targetXp;
	const needsPubRecovery = !pubSnap?.exists() || !pubMatchesEpoch || pubXp < targetXp;
	if (!needsUserRecovery && !needsPubRecovery) return profile;
	const targetWeeklyXp = Math.max(Math.round(Number(profile.weeklyXp) || 0), targetXp);
	const targetMonthlyXp = Math.max(Math.round(Number(profile.monthlyXp) || 0), targetXp);
	const targetLevel = computeLevelFromXp(targetXp);
	const cleanDisplayName = (profile.displayName || "").trim().slice(0, 80) || "Student";
	const cleanNickname = (profile.nickname || cleanDisplayName).trim().slice(0, 40) || "Scholar";
	const cleanBoard = (profile.board || "").trim().length >= 2 ? profile.board.trim().slice(0, 48) : "State Board";
	const cleanAcademicYear = sanitizeAcademicYear(profile.academicYear);
	const cleanClassLevel = VALID_CLASSES.has(profile.classLevel) ? profile.classLevel : "10";
	const cleanAvatarDataUrl = sanitizeAvatarDataUrl(userSnap?.exists() ? userSnap.data()?.avatarDataUrl ?? profile.avatarDataUrl : profile.avatarDataUrl);
	(profile.schoolId || "").trim().slice(0, 128);
	(profile.section || "").trim().slice(0, 16);
	try {
		let cursor = remoteUserXp;
		if (needsUserBootstrap) {
			await createOrUpdateUserProfile({
				...profile,
				xp: 0,
				weeklyXp: 0,
				monthlyXp: 0,
				level: 1,
				sphereCoins: 0
			}, true);
			cursor = 0;
		}
		while (cursor < targetXp) {
			const nextStep = Math.min(targetXp, cursor + 250);
			await updateDoc(userRef, {
				xp: nextStep,
				weeklyXp: nextStep === targetXp ? targetWeeklyXp : nextStep,
				monthlyXp: nextStep === targetXp ? targetMonthlyXp : nextStep,
				level: Math.min(500, computeLevelFromXp(nextStep)),
				xpResetEpoch: CURRENT_XP_RESET_EPOCH,
				updatedAt: serverTimestamp()
			});
			cursor = nextStep;
		}
		let pubCursor = pubXp;
		if (!pubSnap?.exists()) {
			await setDoc(pubRef, {
				uid: profile.uid,
				displayName: cleanDisplayName,
				nickname: cleanNickname,
				avatarHue: (profile.themePreferences?.accent || "indigo").slice(0, 24),
				avatarDataUrl: cleanAvatarDataUrl,
				...profile.avatarConfig ? { avatarConfig: profile.avatarConfig } : {},
				board: cleanBoard,
				classLevel: cleanClassLevel,
				academicYear: cleanAcademicYear,
				schoolId: (profile.schoolId || "").trim().slice(0, 128),
				section: (profile.section || "").trim().slice(0, 16) || "A",
				xp: 0,
				weeklyXp: 0,
				monthlyXp: 0,
				level: 1,
				streakDays: Math.max(0, Math.round(profile.streakDays || 0)),
				leaderboardVisible: true,
				xpResetEpoch: CURRENT_XP_RESET_EPOCH,
				isOnline: true,
				lastActiveMs: Date.now(),
				updatedAt: serverTimestamp()
			}).catch(() => void 0);
			pubCursor = 0;
		}
		if (pubCursor < targetXp) await stepPublicProfileToTarget(profile.uid, profile, targetXp, targetWeeklyXp, targetMonthlyXp, pubCursor);
		return {
			...profile,
			xp: targetXp,
			weeklyXp: targetWeeklyXp,
			monthlyXp: targetMonthlyXp,
			level: targetLevel,
			xpResetEpoch: CURRENT_XP_RESET_EPOCH
		};
	} catch {
		return profile;
	}
}
async function fetchSchoolsDirectory() {
	try {
		const q = query(collection(db, "schools"), where("verified", "in", [false, true]), limit(50));
		return (await getDocs(q)).docs.map((d) => ({
			id: d.id,
			...d.data()
		}));
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, "schools");
	}
}
function sanitizeVerificationCode(raw, fallback = "SCH-2026") {
	const cleaned = (raw || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
	if (cleaned.length >= 4) return cleaned;
	if (cleaned.length > 0) return `${cleaned}-2026`.slice(0, 24);
	return fallback;
}
function sanitizeAcademicYear(raw) {
	const trimmed = (raw || "").trim();
	return trimmed.length >= 4 ? trimmed.slice(0, 16) : "2026-27";
}
async function registerSchool(school, creatorProfile) {
	const schoolId = `sch_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
	const path = `schools/${schoolId}`;
	const rawName = (school.name || "").trim().slice(0, 120);
	const cleanName = rawName.length >= 2 ? rawName : `${rawName || "My"} School`.trim().slice(0, 120);
	const cleanCity = (school.city || "").trim().slice(0, 64) || (school.state || "").trim().slice(0, 64) || "India";
	const cleanCountry = (school.country || "").trim().slice(0, 64) || "India";
	const cleanBoard = (school.board || "").trim().length >= 2 ? school.board.trim().slice(0, 48) : "State Board";
	const cleanCode = sanitizeVerificationCode(school.verificationCode, "SCH-2026");
	const cleanDisplayName = (creatorProfile.displayName || "").trim().slice(0, 80) || "Student";
	const cleanSection = (creatorProfile.section || "").trim().slice(0, 16) || "A";
	const cleanAcademicYear = sanitizeAcademicYear(creatorProfile.academicYear);
	try {
		await setDoc(doc(db, "schools", schoolId), {
			name: cleanName,
			city: cleanCity,
			state: (school.state || "").trim().slice(0, 64),
			country: cleanCountry,
			board: cleanBoard,
			verificationCode: cleanCode,
			createdBy: creatorProfile.uid,
			verified: false,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		await setDoc(doc(db, "schools", schoolId, "members", creatorProfile.uid), {
			uid: creatorProfile.uid,
			schoolId,
			displayName: cleanDisplayName,
			role: creatorProfile.role === "teacher" ? "school_admin" : creatorProfile.role,
			classLevel: creatorProfile.classLevel,
			section: cleanSection,
			academicYear: cleanAcademicYear,
			status: "approved",
			requestedAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		return {
			...school,
			name: cleanName,
			city: cleanCity,
			country: cleanCountry,
			board: cleanBoard,
			verificationCode: cleanCode,
			id: schoolId,
			verified: false
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.CREATE, path);
	}
}
async function joinSchoolWithCode(schoolId, profile, verificationCode) {
	const path = `schools/${schoolId}/members/${profile.uid}`;
	const cleanDisplayName = (profile.displayName || "").trim().slice(0, 80) || "Student";
	const cleanSection = (profile.section || "").trim().slice(0, 16) || "A";
	const cleanAcademicYear = sanitizeAcademicYear(profile.academicYear);
	const memberRef = doc(db, "schools", schoolId, "members", profile.uid);
	try {
		const schoolSnap = await getDoc(doc(db, "schools", schoolId));
		if (!schoolSnap.exists()) throw new Error("Selected school does not exist.");
		const existingMemberSnap = await getDoc(memberRef).catch(() => null);
		if (existingMemberSnap?.exists()) {
			const existingData = existingMemberSnap.data();
			await updateDoc(memberRef, {
				displayName: cleanDisplayName,
				classLevel: profile.classLevel,
				section: cleanSection,
				academicYear: cleanAcademicYear,
				updatedAt: serverTimestamp()
			});
			return existingData.status === "approved" ? "approved" : "pending";
		}
		const schoolData = schoolSnap.data();
		const trimmedCode = (verificationCode || "").trim().toUpperCase().slice(0, 24);
		const status = Boolean(trimmedCode && trimmedCode === (schoolData.verificationCode || "").toUpperCase()) ? "approved" : "pending";
		await setDoc(memberRef, {
			uid: profile.uid,
			schoolId,
			displayName: cleanDisplayName,
			role: profile.role === "teacher" ? "teacher" : profile.role === "parent" ? "parent" : "student",
			classLevel: profile.classLevel,
			section: cleanSection,
			academicYear: cleanAcademicYear,
			status,
			...trimmedCode ? { providedCode: trimmedCode } : {},
			requestedAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		return status;
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function joinDirectorySchool(school, profile, verificationCode) {
	const cleanId = school.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120) || `sch_${Date.now()}`;
	const schoolPath = `schools/${cleanId}`;
	const memberPath = `schools/${cleanId}/members/${profile.uid}`;
	const rawName = (school.name || "").trim().slice(0, 120);
	const cleanName = rawName.length >= 2 ? rawName : `${rawName || "My"} School`.trim().slice(0, 120);
	const cleanCity = (school.city || "").trim().slice(0, 64) || (school.state || "").trim().slice(0, 64) || "India";
	const cleanCountry = (school.country || "").trim().slice(0, 64) || "India";
	const cleanBoard = (school.board || "").trim().length >= 2 ? school.board.trim().slice(0, 48) : "State Board";
	const cleanCode = sanitizeVerificationCode(school.verificationCode, "INDIA-2026");
	const cleanDisplayName = (profile.displayName || "").trim().slice(0, 80) || "Student";
	const cleanSection = (profile.section || "").trim().slice(0, 16) || "A";
	const cleanAcademicYear = sanitizeAcademicYear(profile.academicYear);
	try {
		const existingSnap = await getDoc(doc(db, "schools", cleanId));
		if (!existingSnap.exists()) {
			await setDoc(doc(db, "schools", cleanId), {
				name: cleanName,
				city: cleanCity,
				state: (school.state || "").trim().slice(0, 64),
				country: cleanCountry,
				board: cleanBoard,
				verificationCode: cleanCode,
				createdBy: profile.uid,
				verified: false,
				createdAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
			await setDoc(doc(db, "schools", cleanId, "members", profile.uid), {
				uid: profile.uid,
				schoolId: cleanId,
				displayName: cleanDisplayName,
				role: profile.role === "teacher" ? "teacher" : profile.role === "parent" ? "parent" : "student",
				classLevel: profile.classLevel,
				section: cleanSection,
				academicYear: cleanAcademicYear,
				status: "approved",
				providedCode: ((verificationCode || "").trim() || cleanCode).toUpperCase().slice(0, 24),
				requestedAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
			return "approved";
		}
		const schoolDocData = existingSnap.data();
		return await joinSchoolWithCode(cleanId, profile, verificationCode?.trim() || (schoolDocData.verificationCode || "").trim() || cleanCode);
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, `${schoolPath} & ${memberPath}`);
	}
}
async function requestNewSchoolAddition(uid, payload) {
	const id = `req_${Date.now()}_${uid.slice(0, 6)}`;
	const path = `schoolRequests/${id}`;
	const rawName = (payload.schoolName || "").trim().slice(0, 120);
	const cleanName = rawName.length >= 2 ? rawName : `${rawName || "My"} School`.trim().slice(0, 120);
	const cleanCity = (payload.city || "").trim().slice(0, 64) || "India";
	const cleanCountry = (payload.country || "").trim().slice(0, 64) || "India";
	const cleanBoard = (payload.board || "").trim().length >= 2 ? payload.board.trim().slice(0, 48) : "State Board";
	try {
		await setDoc(doc(db, "schoolRequests", id), {
			schoolName: cleanName,
			city: cleanCity,
			country: cleanCountry,
			board: cleanBoard,
			requestedBy: uid,
			status: "pending",
			createdAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.CREATE, path);
	}
}
async function fetchSchoolWorkspaceData(schoolId, uid, role) {
	const isStaff = role === "teacher" || role === "school_admin";
	try {
		const membersPromise = isStaff ? getDocs(query(collection(db, "schools", schoolId, "members"), where("schoolId", "==", schoolId))).catch(() => getDocs(query(collection(db, "schools", schoolId, "members"), where("status", "==", "approved")))) : getDocs(query(collection(db, "schools", schoolId, "members"), where("status", "==", "approved")));
		const submissionsPromise = isStaff ? getDocs(query(collection(db, "schools", schoolId, "submissions"), where("schoolId", "==", schoolId))).catch(() => null) : getDocs(query(collection(db, "schools", schoolId, "submissions"), where("studentUid", "==", uid))).catch(() => null);
		const [membersSnap, annSnap, postsSnap, subSnap] = await Promise.all([
			membersPromise,
			getDocs(query(collection(db, "schools", schoolId, "announcements"), where("schoolId", "==", schoolId))),
			getDocs(query(collection(db, "schools", schoolId, "communityPosts"), where("schoolId", "==", schoolId))),
			submissionsPromise
		]);
		return {
			members: membersSnap.docs.map((d) => d.data()),
			announcements: annSnap.docs.map((d) => ({
				id: d.id,
				...d.data()
			})),
			posts: postsSnap.docs.map((d) => ({
				id: d.id,
				...d.data()
			})),
			submissions: subSnap ? subSnap.docs.map((d) => ({
				id: d.id,
				...d.data()
			})) : []
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, `schools/${schoolId}`);
	}
}
function normalizePublicPeerEpoch(peer) {
	if (peer.xpResetEpoch !== "2026-12-season7-zero-all") return {
		...peer,
		xp: 0,
		weeklyXp: 0,
		monthlyXp: 0,
		level: 1,
		streakDays: 0,
		subjectXp: {},
		badgesCount: 0,
		xpResetEpoch: CURRENT_XP_RESET_EPOCH
	};
	const safeXp = Math.max(0, Math.round(Number(peer.xp) || 0));
	return {
		...peer,
		xp: safeXp,
		weeklyXp: Math.max(0, Math.round(Number(peer.weeklyXp) || 0)),
		monthlyXp: Math.max(0, Math.round(Number(peer.monthlyXp) || 0)),
		level: computeLevelFromXp(safeXp)
	};
}
async function fetchLeaderboardProfiles(academicYear) {
	try {
		const q = query(collection(db, "publicProfiles"), where("academicYear", "==", academicYear), limit(100));
		return (await getDocs(q)).docs.map((d) => normalizePublicPeerEpoch(d.data())).sort((a, b) => (b.xp || 0) - (a.xp || 0));
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, "publicProfiles");
	}
}
function getLocalDateString(date = /* @__PURE__ */ new Date()) {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function computeStreakUpdate(profile) {
	const today = getLocalDateString();
	const current = Math.max(0, Math.round(profile.streakDays || 0));
	const last = (profile.lastStudyDate || "").slice(0, 10);
	if (last === today) {
		const nextStreak = Math.max(1, current);
		return {
			streakDays: nextStreak,
			lastStudyDate: today,
			changed: nextStreak !== current
		};
	}
	if (last) {
		const todayMs = Date.parse(`${today}T00:00:00Z`);
		const lastMs = Date.parse(`${last}T00:00:00Z`);
		if (Number.isFinite(todayMs) && Number.isFinite(lastMs)) {
			const diffDays = Math.round((todayMs - lastMs) / 864e5);
			if (diffDays === 1) return {
				streakDays: Math.max(1, current + 1),
				lastStudyDate: today,
				changed: true
			};
			if (diffDays < 1) return {
				streakDays: Math.max(1, current),
				lastStudyDate: last,
				changed: false
			};
		}
	}
	return {
		streakDays: 1,
		lastStudyDate: today,
		changed: current !== 1 || last !== today
	};
}
async function recordDailyStudyActivity(uid, profile) {
	const next = computeStreakUpdate(profile);
	if (!next.changed) return {
		streakDays: next.streakDays,
		lastStudyDate: next.lastStudyDate
	};
	const path = `users/${uid}`;
	const cleanDisplayName = (profile.displayName || "").trim().slice(0, 80) || "Student";
	const cleanNickname = (profile.nickname || cleanDisplayName).trim().slice(0, 40) || "Scholar";
	const cleanCountry = (profile.country || "").trim().slice(0, 64) || "India";
	const cleanBoard = (profile.board || "").trim().length >= 2 ? profile.board.trim().slice(0, 48) : "State Board";
	const cleanAcademicYear = sanitizeAcademicYear(profile.academicYear);
	const cleanClassLevel = VALID_CLASSES.has(profile.classLevel) ? profile.classLevel : "10";
	const cleanLanguage = VALID_LANGUAGES.has(profile.preferredLanguage) ? profile.preferredLanguage : "English";
	const cleanAvatarDataUrl = sanitizeAvatarDataUrl(profile.avatarDataUrl);
	try {
		await updateDoc(doc(db, "users", uid), {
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
			updatedAt: serverTimestamp()
		});
		if ((await getDoc(doc(db, "publicProfiles", uid)).catch(() => null))?.exists()) await updateDoc(doc(db, "publicProfiles", uid), {
			streakDays: next.streakDays,
			isOnline: true,
			lastActiveMs: Date.now(),
			updatedAt: serverTimestamp()
		}).catch(() => void 0);
		return {
			streakDays: next.streakDays,
			lastStudyDate: next.lastStudyDate
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function createCommunityPost(schoolId, post) {
	const id = `post_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
	const path = `schools/${schoolId}/communityPosts/${id}`;
	try {
		await setDoc(doc(db, "schools", schoolId, "communityPosts", id), {
			...post,
			helpfulCount: 0,
			createdAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.CREATE, path);
	}
}
async function publishSchoolAnnouncement(schoolId, ann) {
	const id = `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
	const path = `schools/${schoolId}/announcements/${id}`;
	try {
		await setDoc(doc(db, "schools", schoolId, "announcements", id), {
			...ann,
			createdAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.CREATE, path);
	}
}
async function shareExamForTeacherReview(schoolId, profile, exam) {
	const id = `sub_${exam.id}`;
	const path = `schools/${schoolId}/submissions/${id}`;
	try {
		await setDoc(doc(db, "schools", schoolId, "submissions", id), {
			schoolId,
			studentUid: profile.uid,
			studentName: profile.displayName.slice(0, 80),
			classLevel: profile.classLevel,
			section: profile.section || "A",
			examId: exam.id,
			subject: exam.subject,
			chapters: exam.chapters.slice(0, 10),
			provisionalMarks: exam.provisionalMarks || 0,
			totalMarks: exam.totalMarks,
			status: "pending_review",
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.CREATE, path);
	}
}
async function deleteMyAccountData(uid) {
	const subcollections = [
		"syllabusProgress",
		"studyPlans",
		"exams",
		"notes",
		"tutorSessions",
		"achievements",
		"coinLedger",
		"certificates",
		"adventureProgress",
		"savedChatItems",
		"blockedPeers",
		"watchedVideos",
		"notifications",
		"notificationSettings",
		"chatReadStates",
		"examSchedules",
		"mistakeVault",
		"aiNotebooks"
	];
	try {
		for (const sub of subcollections) {
			const snap = await getDocs(query(collection(db, "users", uid, sub), where("uid", "==", uid)));
			for (const d of snap.docs) await deleteDoc(d.ref);
		}
		await deleteDoc(doc(db, "publicProfiles", uid));
		await deleteDoc(doc(db, "users", uid));
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
	}
}
var ONLINE_WINDOW_MS = 18e4;
function isPeerCurrentlyAvailable(peer) {
	if (!peer.isOnline || typeof peer.lastActiveMs !== "number") return false;
	return Date.now() - peer.lastActiveMs <= ONLINE_WINDOW_MS;
}
function formatPeerAvailability(peer) {
	if (isPeerCurrentlyAvailable(peer)) return "Available now";
	if (typeof peer.lastActiveMs === "number" && peer.lastActiveMs > 0) {
		const diffMins = Math.max(1, Math.floor((Date.now() - peer.lastActiveMs) / 6e4));
		if (diffMins < 60) return `Active ${diffMins}m ago`;
		const diffHours = Math.floor(diffMins / 60);
		if (diffHours < 24) return `Active ${diffHours}h ago`;
	}
	return "Offline";
}
async function updateUserPresence(uid, isOnline) {
	try {
		await updateDoc(doc(db, "publicProfiles", uid), {
			isOnline,
			lastActiveMs: Date.now(),
			updatedAt: serverTimestamp()
		});
	} catch {}
}
function subscribeToUserProfile(uid, onProfile, onError) {
	const path = `users/${uid}`;
	return onSnapshot(doc(db, "users", uid), (snapshot) => {
		onProfile(snapshot.exists() ? snapshot.data() : null);
	}, (error) => {
		if (onError) onError(error);
		else handleFirestoreError(error, OperationType.GET, path);
	});
}
function subscribeToUserClaims(uid, onClaims, onError) {
	const path = `users/${uid}/achievements`;
	const q = query(collection(db, "users", uid, "achievements"), where("uid", "==", uid), limit(300));
	return onSnapshot(q, (snapshot) => {
		onClaims(snapshot.docs.map((d) => ({
			id: d.id,
			...d.data()
		})));
	}, (error) => {
		if (onError) onError(error);
		else handleFirestoreError(error, OperationType.LIST, path);
	});
}
function subscribeToUserSubcollection(uid, subcollection, onItems, maxLimit = 200, onError) {
	const path = `users/${uid}/${subcollection}`;
	const q = query(collection(db, "users", uid, subcollection), where("uid", "==", uid), limit(Math.max(1, Math.min(300, maxLimit))));
	return onSnapshot(q, (snapshot) => {
		onItems(snapshot.docs.map((d) => ({
			id: d.id,
			...d.data()
		})));
	}, (error) => {
		if (onError) onError(error);
		else handleFirestoreError(error, OperationType.LIST, path);
	});
}
function subscribeToAcademicYearPeers(academicYear, onPeers) {
	const path = "publicProfiles";
	const q = query(collection(db, "publicProfiles"), where("academicYear", "==", academicYear), limit(150));
	return onSnapshot(q, (snapshot) => {
		onPeers(snapshot.docs.map((d) => normalizePublicPeerEpoch(d.data())).sort((a, b) => (b.xp || 0) - (a.xp || 0)));
	}, (error) => {
		handleFirestoreError(error, OperationType.LIST, path);
	});
}
function subscribeToSchoolPeers(schoolId, onPeers) {
	`${schoolId}`;
	const q = query(collection(db, "publicProfiles"), where("schoolId", "==", schoolId), limit(250));
	return onSnapshot(q, (snapshot) => {
		onPeers(snapshot.docs.map((d) => normalizePublicPeerEpoch(d.data())).sort((a, b) => (b.xp || 0) - (a.xp || 0)));
	}, () => {
		onPeers([]);
	});
}
function subscribeToSchoolMembers(schoolId, role, onMembers) {
	const q = role === "teacher" || role === "school_admin" ? query(collection(db, "schools", schoolId, "members"), where("schoolId", "==", schoolId), limit(250)) : query(collection(db, "schools", schoolId, "members"), where("status", "==", "approved"), limit(250));
	return onSnapshot(q, (snapshot) => {
		onMembers(snapshot.docs.map((d) => d.data()));
	}, () => {});
}
function buildSectionRoomId(profile) {
	return `sec_${(profile.schoolId && profile.schoolId !== "demo_school" ? profile.schoolId : profile.board || "CBSE").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 64) || "school"}_c${String(profile.classLevel || "10").replace(/[^0-9]/g, "") || "10"}_s${(profile.section || "A").trim().toUpperCase().replace(/[^A-Z0-9]+/g, "").slice(0, 12) || "A"}_${(profile.academicYear || "2026-27").replace(/[^a-zA-Z0-9]+/g, "").slice(0, 12) || "202627"}`.slice(0, 120);
}
function buildClassRoomId(profile) {
	return `cls_${(profile.schoolId && profile.schoolId !== "demo_school" ? profile.schoolId : profile.board || "CBSE").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 64) || "school"}_c${String(profile.classLevel || "10").replace(/[^0-9]/g, "") || "10"}_${(profile.academicYear || "2026-27").replace(/[^a-zA-Z0-9]+/g, "").slice(0, 12) || "202627"}`.slice(0, 120);
}
async function ensureSectionRoom(roomId, profile, sectionOverride) {
	const path = `sectionRooms/${roomId}`;
	try {
		const roomRef = doc(db, "sectionRooms", roomId);
		if (!(await getDoc(roomRef)).exists()) await setDoc(roomRef, {
			roomId,
			schoolId: (profile.schoolId || "").slice(0, 128),
			schoolName: (profile.schoolName || "").slice(0, 120),
			board: profile.board.slice(0, 48),
			classLevel: profile.classLevel,
			section: (sectionOverride || profile.section || "A").trim().toUpperCase().slice(0, 16) || "A",
			academicYear: profile.academicYear.slice(0, 16),
			createdBy: profile.uid,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
function subscribeToSectionMessages(roomId, onMessages) {
	const path = `sectionRooms/${roomId}/messages`;
	const q = query(collection(db, "sectionRooms", roomId, "messages"), where("roomId", "==", roomId), limit(160));
	return onSnapshot(q, (snapshot) => {
		const list = snapshot.docs.map((d) => ({
			id: d.id,
			...d.data()
		}));
		list.sort((a, b) => b.id.localeCompare(a.id));
		onMessages(list);
	}, (error) => {
		handleFirestoreError(error, OperationType.LIST, path);
	});
}
async function sendSectionChatMessage(roomId, profile, text, options) {
	const fallbackLabel = options?.attachment?.name || options?.linkPreview?.url || (options?.messageType === "voice" ? "Voice message" : "");
	const trimmed = (text.trim() || fallbackLabel).slice(0, 1e3);
	if (!trimmed) return "";
	const cleanSection = (options?.sectionOverride || profile.section || "A").trim().toUpperCase().slice(0, 16) || "A";
	const cleanTag = (options?.conceptTag || "").trim().slice(0, 64);
	const cleanSessionDate = (options?.sessionDate || getLocalDateString()).slice(0, 16);
	const cleanMessageType = options?.messageType || (options?.linkPreview ? "link" : "text");
	await ensureSectionRoom(roomId, profile, cleanSection);
	const msgId = `msg_${String(Math.max(0, 0x9184e729fff - Date.now())).padStart(13, "0")}_${Math.random().toString(36).slice(2, 6)}`;
	const path = `sectionRooms/${roomId}/messages/${msgId}`;
	try {
		await setDoc(doc(db, "sectionRooms", roomId, "messages", msgId), {
			roomId,
			classLevel: profile.classLevel,
			section: cleanSection,
			authorId: profile.uid,
			authorName: (profile.nickname || profile.displayName).slice(0, 80),
			...profile.avatarDataUrl ? { authorAvatarUrl: profile.avatarDataUrl.slice(0, 65e3) } : {},
			...cleanTag ? { conceptTag: cleanTag } : {},
			sessionDate: cleanSessionDate,
			messageType: cleanMessageType,
			...options?.attachment ? { attachment: options.attachment } : {},
			...options?.linkPreview ? { linkPreview: options.linkPreview } : {},
			text: trimmed,
			createdAt: serverTimestamp()
		});
		await updateDoc(doc(db, "sectionRooms", roomId), {
			lastMessageText: trimmed.slice(0, 200),
			lastSenderId: profile.uid,
			lastSenderName: (profile.nickname || profile.displayName).slice(0, 80),
			lastMessageAtMs: Date.now(),
			updatedAt: serverTimestamp()
		}).catch(() => void 0);
		return msgId;
	} catch (error) {
		handleFirestoreError(error, OperationType.CREATE, path);
	}
}
async function deleteSectionChatMessage(roomId, messageId) {
	const path = `sectionRooms/${roomId}/messages/${messageId}`;
	try {
		await deleteDoc(doc(db, "sectionRooms", roomId, "messages", messageId));
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, path);
	}
}
async function fetchSectionFriends(profile) {
	const all = await fetchLeaderboardProfiles(profile.academicYear);
	const mySection = (profile.section || "A").trim().toUpperCase();
	return all.filter((p) => (!profile.schoolId || profile.schoolId === "demo_school" || p.schoolId === profile.schoolId) && p.classLevel === profile.classLevel && (p.section || "A").trim().toUpperCase() === mySection);
}
function buildDirectChatId(uid1, uid2) {
	const [a, b] = uid1 < uid2 ? [uid1, uid2] : [uid2, uid1];
	return `${a}__${b}`.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
}
async function ensureDirectChatThread(myProfile, peerUid, peerSchoolId, peerClassLevel) {
	const [participantA, participantB] = myProfile.uid < peerUid ? [myProfile.uid, peerUid] : [peerUid, myProfile.uid];
	const chatId = buildDirectChatId(participantA, participantB);
	const path = `directChats/${chatId}`;
	try {
		const ref = doc(db, "directChats", chatId);
		if (!(await getDoc(ref)).exists()) await setDoc(ref, {
			chatId,
			participantA,
			participantB,
			participants: [participantA, participantB],
			schoolId: (myProfile.schoolId || peerSchoolId || "").slice(0, 128),
			classLevel: (myProfile.classLevel || peerClassLevel || "10").slice(0, 8),
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		return chatId;
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
function subscribeToMyDirectChats(uid, onThreads) {
	const path = "directChats";
	const q = query(collection(db, "directChats"), where("participants", "array-contains", uid), limit(60));
	return onSnapshot(q, (snapshot) => {
		const threads = snapshot.docs.map((d) => d.data());
		threads.sort((a, b) => {
			const getMs = (raw) => {
				if (raw && typeof raw === "object" && "toMillis" in raw && typeof raw.toMillis === "function") return raw.toMillis();
				return 0;
			};
			return getMs(b.updatedAt) - getMs(a.updatedAt);
		});
		onThreads(threads);
	}, (error) => {
		handleFirestoreError(error, OperationType.LIST, path);
	});
}
function subscribeToDirectMessages(chatId, onMessages) {
	const path = `directChats/${chatId}/messages`;
	const q = query(collection(db, "directChats", chatId, "messages"), where("chatId", "==", chatId), limit(160));
	return onSnapshot(q, (snapshot) => {
		const list = snapshot.docs.map((d) => ({
			id: d.id,
			...d.data()
		}));
		list.sort((a, b) => b.id.localeCompare(a.id));
		onMessages(list);
	}, (error) => {
		handleFirestoreError(error, OperationType.LIST, path);
	});
}
async function sendDirectChatMessage(myProfile, recipient, text, conceptTag, richOptions) {
	const fallbackLabel = richOptions?.attachment?.name || richOptions?.linkPreview?.url || (richOptions?.messageType === "voice" ? "Voice message" : "");
	const trimmed = (text.trim() || fallbackLabel).slice(0, 1e3);
	if (!trimmed || recipient.uid === myProfile.uid) return {
		chatId: "",
		messageId: ""
	};
	const chatId = await ensureDirectChatThread(myProfile, recipient.uid, recipient.schoolId, recipient.classLevel);
	const cleanTag = (conceptTag || "").trim().slice(0, 64);
	const cleanSessionDate = (richOptions?.sessionDate || getLocalDateString()).slice(0, 16);
	const cleanMessageType = richOptions?.messageType || (richOptions?.linkPreview ? "link" : "text");
	const msgId = `dmsg_${String(Math.max(0, 0x9184e729fff - Date.now())).padStart(13, "0")}_${Math.random().toString(36).slice(2, 6)}`;
	const path = `directChats/${chatId}/messages/${msgId}`;
	try {
		await setDoc(doc(db, "directChats", chatId, "messages", msgId), {
			chatId,
			senderId: myProfile.uid,
			senderName: (myProfile.nickname || myProfile.displayName).slice(0, 80),
			...myProfile.avatarDataUrl ? { senderAvatarUrl: myProfile.avatarDataUrl.slice(0, 65e3) } : {},
			recipientId: recipient.uid,
			...cleanTag ? { conceptTag: cleanTag } : {},
			sessionDate: cleanSessionDate,
			messageType: cleanMessageType,
			...richOptions?.attachment ? { attachment: richOptions.attachment } : {},
			...richOptions?.linkPreview ? { linkPreview: richOptions.linkPreview } : {},
			text: trimmed,
			createdAt: serverTimestamp()
		});
		await updateDoc(doc(db, "directChats", chatId), {
			lastMessageText: trimmed.slice(0, 200),
			lastSenderId: myProfile.uid,
			lastSenderName: (myProfile.nickname || myProfile.displayName).slice(0, 80),
			lastMessageAtMs: Date.now(),
			updatedAt: serverTimestamp()
		}).catch(() => void 0);
		return {
			chatId,
			messageId: msgId
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.CREATE, path);
	}
}
async function deleteDirectChatMessage(chatId, messageId) {
	const path = `directChats/${chatId}/messages/${messageId}`;
	try {
		await deleteDoc(doc(db, "directChats", chatId, "messages", messageId));
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, path);
	}
}
function generateStudentParentCode(uid) {
	const clean = uid.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
	let hash = 5381;
	for (let i = 0; i < uid.length; i++) hash = hash * 33 ^ uid.charCodeAt(i);
	const suffix = Math.abs(hash).toString(36).toUpperCase().replace(/[^A-Z0-9]/g, "").padStart(4, "7").slice(0, 4);
	return `SS${(clean.slice(0, 2) || "ST").padStart(2, "S")}${suffix}`.slice(0, 12);
}
function buildStudentProgressSummary(params) {
	const { profile, syllabi, progressMap, studyPlans, exams, badgesCount } = params;
	const allChapters = syllabi.flatMap((s) => s.units.flatMap((u) => u.chapters.map((c) => ({
		subject: s.subject,
		chapter: c
	}))));
	const syllabusTotalCount = allChapters.length;
	const syllabusCompletedCount = allChapters.filter(({ chapter }) => progressMap[chapter.id]?.completed).length;
	const syllabusPct = syllabusTotalCount > 0 ? Math.round(syllabusCompletedCount / syllabusTotalCount * 100) : 0;
	const totalGoalsCount = studyPlans.length;
	const completedGoalsCount = studyPlans.filter((t) => t.completed).length;
	const evaluatedExams = exams.filter((e) => typeof e.percentage === "number" || e.status === "evaluated" || e.status === "teacher_reviewed");
	const examsEvaluatedCount = evaluatedExams.length;
	const avgExamPercentage = examsEvaluatedCount > 0 ? Number((evaluatedExams.reduce((sum, e) => sum + Number(e.percentage ?? 0), 0) / examsEvaluatedCount).toFixed(1)) : 0;
	const recentExams = evaluatedExams.slice(0, 6).map((e) => ({
		examId: e.id.slice(0, 80),
		subject: e.subject.slice(0, 64),
		paperTitle: (e.paperTitle || `${e.subject} Exam`).slice(0, 120),
		percentage: Math.min(100, Math.max(0, Math.round(e.percentage ?? 0))),
		provisionalMarks: Number(e.provisionalMarks ?? 0),
		totalMarks: Math.max(1, Number(e.totalMarks ?? 20)),
		date: (typeof e.createdAt === "string" ? e.createdAt : (/* @__PURE__ */ new Date()).toISOString()).slice(0, 16)
	}));
	const subjectMastery = Array.from(/* @__PURE__ */ new Set([...profile.subjects || [], ...syllabi.map((s) => s.subject)])).slice(0, 14).map((subj) => {
		const subChapters = allChapters.filter((item) => item.subject === subj);
		const totalChapters = subChapters.length;
		const completedChapters = subChapters.filter((item) => progressMap[item.chapter.id]?.completed).length;
		const subExams = evaluatedExams.filter((e) => e.subject === subj);
		const examsCount = subExams.length;
		const avgSubExamPct = examsCount > 0 ? Math.round(subExams.reduce((acc, e) => acc + Number(e.percentage ?? 0), 0) / examsCount) : 0;
		const chPct = totalChapters > 0 ? Math.round(completedChapters / totalChapters * 100) : 0;
		const masteryPct = examsCount > 0 && totalChapters > 0 ? Math.round(chPct * .45 + avgSubExamPct * .55) : examsCount > 0 ? avgSubExamPct : chPct;
		const hasWeakMarker = subChapters.some((item) => progressMap[item.chapter.id]?.isWeak);
		const status = masteryPct >= 75 && !hasWeakMarker ? "strong" : examsCount > 0 && avgSubExamPct < 55 || hasWeakMarker ? "needs_attention" : "on_track";
		return {
			subject: subj.slice(0, 64),
			completedChapters,
			totalChapters,
			masteryPct: Math.min(100, Math.max(0, masteryPct)),
			examsCount,
			avgExamPct: Math.min(100, Math.max(0, avgSubExamPct)),
			status
		};
	});
	const weakSubjects = subjectMastery.filter((s) => s.status === "needs_attention").map((s) => s.subject).slice(0, 12);
	const weakConceptSet = /* @__PURE__ */ new Set();
	for (const ch of Object.values(progressMap)) if (ch.isWeak && ch.chapterTitle) weakConceptSet.add(`${ch.subject}: ${ch.chapterTitle}`.slice(0, 80));
	for (const ex of evaluatedExams) {
		for (const cp of ex.evaluation?.chapterPerformance || []) if (cp.totalMarks > 0 && cp.marksObtained / cp.totalMarks < .7 || /weak|need|revise/i.test(cp.masteryStatus || "")) {
			if (cp.chapterOrConcept) weakConceptSet.add(`${ex.subject}: ${cp.chapterOrConcept}`.slice(0, 80));
		}
		for (const qr of ex.evaluation?.questionResults || []) if (qr.conceptualMistake) weakConceptSet.add(qr.conceptualMistake.slice(0, 80));
	}
	return {
		uid: profile.uid,
		displayName: (profile.displayName || "Student").trim().slice(0, 80) || "Student",
		nickname: (profile.nickname || profile.displayName || "Scholar").trim().slice(0, 40),
		...profile.avatarDataUrl ? { avatarDataUrl: profile.avatarDataUrl.slice(0, 65e3) } : {},
		...profile.avatarConfig ? { avatarConfig: profile.avatarConfig } : {},
		schoolId: (profile.schoolId || "").trim().slice(0, 128),
		...profile.schoolName ? { schoolName: profile.schoolName.trim().slice(0, 120) } : {},
		board: (profile.board || "CBSE").trim().slice(0, 48),
		classLevel: profile.classLevel || "10",
		section: (profile.section || "A").trim().slice(0, 16) || "A",
		academicYear: (profile.academicYear || "2026-27").trim().slice(0, 16),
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
		teacherShareEnabled: true
	};
}
async function syncStudentProgressSummaryAndInvite(params) {
	const { profile } = params;
	if (profile.role !== "student" || !profile.uid) return void 0;
	const summary = buildStudentProgressSummary(params);
	const code = (profile.parentLinkCode || generateStudentParentCode(profile.uid)).trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16);
	try {
		const summaryRef = doc(db, "studentProgressSummaries", profile.uid);
		await setDoc(summaryRef, {
			...summary,
			updatedAt: serverTimestamp()
		});
		if (code.length >= 6) {
			const codeRef = doc(db, "parentLinkCodes", code);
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
				updatedAt: serverTimestamp()
			});
		}
		return code;
	} catch {
		return code;
	}
}
async function fetchSchoolStudentSummaries(schoolId) {
	if (!schoolId) return [];
	const path = "studentProgressSummaries";
	try {
		const q = query(collection(db, "studentProgressSummaries"), where("schoolId", "==", schoolId), limit(120));
		return (await getDocs(q)).docs.map((d) => normalizeStudentSummaryEpoch(d.data()));
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, path);
	}
}
async function approveOrRejectSchoolMember(schoolId, memberUid, reviewerUid, status) {
	const path = `schools/${schoolId}/members/${memberUid}`;
	try {
		await updateDoc(doc(db, "schools", schoolId, "members", memberUid), {
			status,
			reviewedBy: reviewerUid,
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.UPDATE, path);
	}
}
async function reviewSchoolSubmission(schoolId, submissionId, teacherMarks, teacherFeedback) {
	const path = `schools/${schoolId}/submissions/${submissionId}`;
	try {
		await updateDoc(doc(db, "schools", schoolId, "submissions", submissionId), {
			teacherMarks: Math.max(0, Number(teacherMarks) || 0),
			teacherFeedback: teacherFeedback.trim().slice(0, 2e3),
			status: "reviewed",
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.UPDATE, path);
	}
}
async function linkChildByParentCode(parentProfile, rawCode) {
	const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16);
	if (code.length < 6) throw new Error("Enter a valid Parent Connect Code (at least 6 letters/numbers, e.g. SS8K4M2P).");
	const codeSnap = await getDoc(doc(db, "parentLinkCodes", code));
	if (!codeSnap.exists()) throw new Error("No student account found for this Parent Connect Code. Ask your child to check Profile & Settings.");
	const codeData = codeSnap.data();
	if (!codeData.enabled) throw new Error("Parent Progress visibility is turned off on this student account. Ask your child to enable Parent Consent in Settings.");
	const linkRef = doc(db, "studentProgressSummaries", codeData.studentUid, "parentLinks", parentProfile.uid);
	if (!(await getDoc(linkRef).catch(() => null))?.exists()) await setDoc(linkRef, {
		studentUid: codeData.studentUid,
		parentUid: parentProfile.uid,
		linkCode: code,
		studentName: codeData.studentName,
		createdAt: serverTimestamp()
	});
	const nextLinkedUids = Array.from(/* @__PURE__ */ new Set([...parentProfile.linkedChildrenUids || [], codeData.studentUid])).slice(0, 8);
	await updateDoc(doc(db, "users", parentProfile.uid), {
		linkedChildrenUids: nextLinkedUids,
		updatedAt: serverTimestamp()
	});
	const summarySnap = await getDoc(doc(db, "studentProgressSummaries", codeData.studentUid)).catch(() => null);
	return {
		linkCodeData: codeData,
		summary: summarySnap?.exists() ? summarySnap.data() : null,
		nextLinkedUids
	};
}
async function unlinkChildFromParent(parentProfile, childUid) {
	const nextLinkedUids = (parentProfile.linkedChildrenUids || []).filter((id) => id !== childUid);
	await deleteDoc(doc(db, "studentProgressSummaries", childUid, "parentLinks", parentProfile.uid)).catch(() => void 0);
	await updateDoc(doc(db, "users", parentProfile.uid), {
		linkedChildrenUids: nextLinkedUids,
		updatedAt: serverTimestamp()
	});
	return nextLinkedUids;
}
async function fetchLinkedChildrenProgress(linkedUids) {
	if (!linkedUids.length) return {
		children: [],
		announcementsBySchool: {}
	};
	const children = (await Promise.all(linkedUids.slice(0, 8).map((childUid) => getDoc(doc(db, "studentProgressSummaries", childUid)).catch(() => null)))).filter((s) => Boolean(s && s.exists())).map((s) => normalizeStudentSummaryEpoch(s.data()));
	const uniqueSchoolIds = Array.from(new Set(children.map((c) => c.schoolId).filter((sid) => sid && sid.length > 0)));
	const announcementsBySchool = {};
	await Promise.all(uniqueSchoolIds.map(async (sid) => {
		try {
			const annSnap = await getDocs(query(collection(db, "schools", sid, "announcements"), where("schoolId", "==", sid), limit(20)));
			announcementsBySchool[sid] = annSnap.docs.map((d) => ({
				id: d.id,
				...d.data()
			}));
		} catch {
			announcementsBySchool[sid] = [];
		}
	}));
	return {
		children,
		announcementsBySchool
	};
}
export { sendSectionChatMessage as $, loadUserSubcollection as A, reviewSchoolSubmission as B, formatPeerAvailability as C, joinDirectorySchool as D, isPeerCurrentlyAvailable as E, removeExamSchedule as F, saveExamRecord as G, saveCertificateToStore as H, removeMistakeVaultItem as I, saveStudyNote as J, saveExamSchedule as K, removeStudyNote as L, recordDailyStudyActivity as M, recoverResetXpFromClaims as N, joinSchoolWithCode as O, registerSchool as P, sendDirectChatMessage as Q, removeStudyPlanItem as R, fetchUserProfile as S, getLocalDateString as T, saveChapterProgress as U, saveAdventureProgressToStore as V, saveCoinTransactionToStore as W, saveStudyPlanItem as X, saveStudyPlanBatch as Y, saveTutorSession as Z, fetchLinkedChildrenProgress as _, buildSectionRoomId as a, subscribeToSchoolPeers as at, fetchSchoolsDirectory as b, computeStreakUpdate as c, subscribeToUserProfile as ct, deleteDirectChatMessage as d, unlinkChildFromParent as dt, shareExamForTeacherReview as et, deleteMyAccountData as f, updateUserPresence as ft, fetchLeaderboardProfiles as g, ensureUserXpResetEpoch as h, normalizeSectionForSchool as ht, buildDirectChatId as i, subscribeToSchoolMembers as it, publishSchoolAnnouncement as j, linkChildByParentCode as k, createCommunityPost as l, subscribeToUserSubcollection as lt, ensureDirectChatThread as m, isSriGowthamiClass10 as mt, approveOrRejectSchoolMember as n, subscribeToDirectMessages as nt, claimXpReward as o, subscribeToSectionMessages as ot, deleteSectionChatMessage as p, getAllowedSectionsForSchool as pt, saveMistakeVaultItem as q, buildClassRoomId as r, subscribeToMyDirectChats as rt, computeLevelFromXp as s, subscribeToUserClaims as st, CURRENT_XP_RESET_EPOCH as t, subscribeToAcademicYearPeers as tt, createOrUpdateUserProfile as u, syncStudentProgressSummaryAndInvite as ut, fetchSchoolStudentSummaries as v, generateStudentParentCode as w, fetchSectionFriends as x, fetchSchoolWorkspaceData as y, requestNewSchoolAddition as z };
