import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Mr as require_react } from "./vendor-ui-BomUguzy.js";
import { t as isSoundMuted } from "./gameAudio-rcH9TKOE.js";
import { d as emitStudySphereNotice } from "./notificationService-DmyzvEPz.js";
// src/lib/examScheduleService.ts
var EXAM_SCHEDULE_PREFIX = "ss_exam_schedules_v1_";
var DAILY_ROUTINE_PREFIX = "ss_daily_routine_prefs_v1_";
var DEFAULT_DAILY_ROUTINE = {
	wakeTime: "06:30",
	morningEndTime: "07:15",
	afternoonStartTime: "16:15",
	eveningStartTime: "18:00",
	nightRevisionTime: "20:15"
};
function loadLocalExamSchedules(uid) {
	if (!uid || typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(`${EXAM_SCHEDULE_PREFIX}${uid}`);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
function saveLocalExamSchedules(uid, list) {
	if (!uid || typeof window === "undefined") return;
	try {
		window.localStorage.setItem(`${EXAM_SCHEDULE_PREFIX}${uid}`, JSON.stringify(list.slice(0, 60)));
	} catch {}
}
function loadDailyRoutinePrefs(uid) {
	if (!uid || typeof window === "undefined") return DEFAULT_DAILY_ROUTINE;
	try {
		const raw = window.localStorage.getItem(`${DAILY_ROUTINE_PREFIX}${uid}`);
		if (!raw) return DEFAULT_DAILY_ROUTINE;
		return {
			...DEFAULT_DAILY_ROUTINE,
			...JSON.parse(raw)
		};
	} catch {
		return DEFAULT_DAILY_ROUTINE;
	}
}
function saveDailyRoutinePrefs(uid, prefs) {
	if (!uid || typeof window === "undefined") return;
	try {
		window.localStorage.setItem(`${DAILY_ROUTINE_PREFIX}${uid}`, JSON.stringify(prefs));
	} catch {}
}
function addMinutesToHHMM(hhmm, minutes) {
	const m = (hhmm || "16:00").match(/^(\d{1,2}):(\d{2})$/);
	if (!m) return hhmm;
	const totalMins = (Number(m[1]) * 60 + Number(m[2]) + minutes) % 1440;
	const hh = Math.floor((totalMins + 1440) % 1440 / 60);
	const mm = (totalMins % 60 + 60) % 60;
	return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}
function formatReadableDate(iso) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return {
		shortDate: iso,
		dayName: "",
		relativeTag: null
	};
	const [ty, tm, td] = getLocalDateStr().split("-").map(Number);
	const todayUtc = Date.UTC(ty, (tm || 1) - 1, td || 1);
	const [y, m, d] = iso.split("-").map(Number);
	const targetUtc = Date.UTC(y, (m || 1) - 1, d || 1);
	const diffDays = Math.round((targetUtc - todayUtc) / 864e5);
	const dt = new Date(y, (m || 1) - 1, d || 1);
	const dayName = dt.toLocaleDateString("en-US", { weekday: "short" });
	return {
		shortDate: dt.toLocaleDateString("en-US", {
			day: "numeric",
			month: "short"
		}),
		dayName,
		relativeTag: diffDays === 0 ? "Today" : diffDays === 1 ? "Tomorrow" : diffDays === -1 ? "Yesterday" : null
	};
}
function computeDaysLeftToExam(examDateIso, examTime = "09:00") {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(examDateIso)) return {
		daysLeft: 99,
		hoursLeft: 0,
		status: "upcoming",
		badgeLabel: "Date not set"
	};
	const [ty, tm, td] = getLocalDateStr().split("-").map(Number);
	const [ey, em, ed] = examDateIso.split("-").map(Number);
	const todayUtc = Date.UTC(ty, (tm || 1) - 1, td || 1);
	const examUtc = Date.UTC(ey, (em || 1) - 1, ed || 1);
	const calendarDays = Math.round((examUtc - todayUtc) / 864e5);
	const [hh, mm] = (examTime || "09:00").split(":").map(Number);
	const diffMs = new Date(ey, (em || 1) - 1, ed || 1, Number.isFinite(hh) ? hh : 9, Number.isFinite(mm) ? mm : 0).getTime() - Date.now();
	const hoursLeft = Math.max(0, Math.floor(diffMs % 864e5 / 36e5));
	if (calendarDays < 0) return {
		daysLeft: calendarDays,
		hoursLeft: 0,
		status: "past",
		badgeLabel: "Completed / Past"
	};
	if (calendarDays === 0) return {
		daysLeft: 0,
		hoursLeft,
		status: "today",
		badgeLabel: "EXAM TODAY!"
	};
	if (calendarDays === 1) return {
		daysLeft: 1,
		hoursLeft,
		status: "tomorrow",
		badgeLabel: "Tomorrow!"
	};
	if (calendarDays <= 5) return {
		daysLeft: calendarDays,
		hoursLeft,
		status: "urgent",
		badgeLabel: `${calendarDays} days left`
	};
	return {
		daysLeft: calendarDays,
		hoursLeft,
		status: "upcoming",
		badgeLabel: `${calendarDays} days left`
	};
}
function sortExamSchedules(list) {
	return [...list].sort((a, b) => a.examDate.localeCompare(b.examDate) || a.subject.localeCompare(b.subject));
}
function getNearestUpcomingExam(list) {
	const todayIso = getLocalDateStr();
	return sortExamSchedules(list).filter((e) => e.examDate >= todayIso)[0] || null;
}
function parseCustomChaptersNote(note) {
	if (!note || !note.trim()) return [];
	return note.split(/[\n,;]+/).map((x) => x.trim()).filter((x) => x.length >= 2).slice(0, 20);
}
function getExamAllChapters(exam, syllabi) {
	const fromSelection = (exam.syllabusChapters || []).map((c) => c.trim()).filter(Boolean);
	const fromCustom = parseCustomChaptersNote(exam.customTopicsNote);
	const combined = Array.from(/* @__PURE__ */ new Set([...fromSelection, ...fromCustom]));
	if (combined.length > 0) return combined;
	const matchedSyl = syllabi.find((s) => s.subject.toLowerCase() === exam.subject.toLowerCase());
	if (matchedSyl) return matchedSyl.units.flatMap((u) => u.chapters.map((c) => c.title));
	return [`${exam.subject} Core Revision`];
}
function addDaysIso(baseIso, days) {
	const [y, m, d] = (/^\d{4}-\d{2}-\d{2}$/.test(baseIso) ? baseIso : getLocalDateStr()).split("-").map(Number);
	return new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + days)).toISOString().slice(0, 10);
}
/**
* Generates an exam-driven 7-day study timetable prioritizing nearest upcoming exam dates,
* syllabus chapters specified for each exam, and weak/uncompleted chapters.
*/
function generateExamFocusedTimetable(params) {
	const { profile, syllabi, progressMap, upcomingExams, startDate, hoursPerDay } = params;
	const activeExams = sortExamSchedules(upcomingExams).filter((ex) => ex.examDate >= startDate);
	if (activeExams.length === 0) return {
		tasks: [],
		summary: ""
	};
	const chapterQueue = [];
	for (const ex of activeExams) {
		const meta = computeDaysLeftToExam(ex.examDate, ex.examTime);
		const syl = syllabi.find((s) => s.subject.toLowerCase() === ex.subject.toLowerCase());
		const allSylChs = syl ? syl.units.flatMap((u) => u.chapters) : [];
		getExamAllChapters(ex, syllabi).map((title) => {
			const chObj = allSylChs.find((c) => c.title.toLowerCase() === title.toLowerCase());
			const prog = chObj ? progressMap[chObj.id] : void 0;
			const isWeak = Boolean(prog?.isWeak || prog && prog.understandingScore < 65);
			const isDone = Boolean(prog?.completed);
			return {
				subject: ex.subject,
				chapter: title,
				examName: ex.examName,
				daysLeft: Math.max(0, meta.daysLeft),
				isWeak,
				isDone,
				priorityScore: (isWeak ? 0 : 10) + (isDone ? 20 : 0) + Math.min(30, meta.daysLeft)
			};
		}).sort((a, b) => a.priorityScore - b.priorityScore).forEach((r) => chapterQueue.push(r));
	}
	if (chapterQueue.length === 0) return {
		tasks: [],
		summary: ""
	};
	const slotsPerDay = Math.max(2, Math.min(4, Math.round(Math.max(2, hoursPerDay) / 1.2)));
	const blockMinutes = Math.max(30, Math.min(75, Math.round(Math.max(1.5, hoursPerDay) * 60 / slotsPerDay)));
	const dailyTimeSlots = [
		"06:45",
		"16:15",
		"17:30",
		"19:15",
		"20:30"
	];
	const tasks = [];
	const totalSlots = 7 * slotsPerDay;
	for (let idx = 0; idx < totalSlots; idx++) {
		const dayIdx = Math.floor(idx / slotsPerDay);
		const slotIdx = idx % slotsPerDay;
		const dateIso = addDaysIso(startDate, dayIdx);
		const eligible = chapterQueue.filter((item) => {
			const ex = activeExams.find((e) => e.subject === item.subject && e.examName === item.examName);
			return !ex || ex.examDate >= dateIso;
		});
		const pool = eligible.length > 0 ? eligible : chapterQueue;
		const pick = pool[idx % pool.length];
		let taskType = "practice";
		if (pick.daysLeft <= 2) taskType = idx % 2 === 0 ? "revision" : "exam_prep";
		else if (pick.isWeak) taskType = "learn";
		else if (slotIdx === slotsPerDay - 1) taskType = "daily_exam";
		const chapterTitle = `${pick.chapter} [${pick.examName}]`.slice(0, 155);
		tasks.push({
			id: `explan_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
			uid: profile.uid,
			date: dateIso,
			startTime: dailyTimeSlots[slotIdx % dailyTimeSlots.length],
			durationMinutes: blockMinutes,
			subject: pick.subject.slice(0, 64),
			chapterTitle,
			taskType,
			completed: false,
			source: "ai"
		});
	}
	const examNames = Array.from(new Set(activeExams.map((e) => `${e.subject} (${e.examDate})`))).slice(0, 4);
	return {
		tasks,
		summary: `Built ${tasks.length}-slot Exam Timetable targeting ${examNames.join(", ")} (${blockMinutes}m blocks across all exam syllabus chapters).`
	};
}
/**
* Builds Today's Daily Schedule Routine combining saved today blocks with structured exam-aligned slots.
*/
function buildDailyScheduleRoutine(params) {
	const { todayStr, studyPlans, upcomingExams, syllabi, progressMap, routinePrefs, profileSubjects } = params;
	const todaysPlans = [...studyPlans].filter((p) => p.date === todayStr).sort((a, b) => a.startTime.localeCompare(b.startTime));
	const findExamForSubject = (subject) => sortExamSchedules(upcomingExams).find((ex) => ex.examDate >= todayStr && ex.subject.toLowerCase() === subject.toLowerCase());
	if (todaysPlans.length > 0) return todaysPlans.map((task, idx) => {
		const matchedExam = findExamForSubject(task.subject);
		const examMeta = matchedExam ? computeDaysLeftToExam(matchedExam.examDate, matchedExam.examTime) : void 0;
		const startHour = Number((task.startTime || "16:00").split(":")[0]);
		const slotLabel = startHour < 11 ? `Morning Slot ${idx + 1}` : startHour < 16 ? `Afternoon Slot ${idx + 1}` : startHour < 20 ? `Evening Slot ${idx + 1}` : `Night Recall ${idx + 1}`;
		return {
			id: task.id,
			slotLabel,
			startTime: task.startTime,
			endTime: addMinutesToHHMM(task.startTime, task.durationMinutes),
			durationMinutes: task.durationMinutes,
			subject: task.subject,
			chapterTitle: task.chapterTitle,
			focusGoal: task.taskType === "learn" ? "Read core concepts & solve worked examples" : task.taskType === "practice" ? "Solve chapter questions & numericals" : task.taskType === "revision" ? "Active recall & weak-topic fixes" : "Timed chapter test & error check",
			taskType: task.taskType,
			linkedExamName: matchedExam?.examName,
			linkedExamDaysLeft: examMeta?.daysLeft,
			completed: task.completed,
			sourceTask: task,
			isSuggested: false
		};
	});
	const activeExams = sortExamSchedules(upcomingExams).filter((ex) => ex.examDate >= todayStr);
	const candidates = [];
	if (activeExams.length > 0) for (const ex of activeExams) {
		const chs = getExamAllChapters(ex, syllabi);
		const syl = syllabi.find((s) => s.subject.toLowerCase() === ex.subject.toLowerCase());
		const pending = chs.filter((title) => {
			const chObj = syl?.units.flatMap((u) => u.chapters).find((c) => c.title.toLowerCase() === title.toLowerCase());
			return !chObj || !progressMap[chObj.id]?.completed;
		});
		const meta = computeDaysLeftToExam(ex.examDate, ex.examTime);
		candidates.push({
			subject: ex.subject,
			chapter: pending[0] || chs[0] || `${ex.subject} Syllabus Revision`,
			examName: ex.examName,
			daysLeft: meta.daysLeft
		});
	}
	for (const sub of profileSubjects) {
		if (candidates.length >= 4) break;
		if (candidates.some((c) => c.subject === sub)) continue;
		const syl = syllabi.find((s) => s.subject.toLowerCase() === sub.toLowerCase());
		const chs = syl ? syl.units.flatMap((u) => u.chapters) : [];
		const pick = chs.find((c) => !progressMap[c.id]?.completed) || chs[0];
		candidates.push({
			subject: sub,
			chapter: pick?.title || `${sub} Core Chapter`
		});
	}
	if (candidates.length === 0) candidates.push({
		subject: "Mathematics",
		chapter: "Core Concepts Practice"
	});
	return [
		{
			slotLabel: "Morning Flash Recall",
			startTime: routinePrefs.wakeTime,
			durationMinutes: 35,
			taskType: "revision",
			focusGoal: "Revise key formulas, definitions & yesterday’s weak points"
		},
		{
			slotLabel: "Afternoon Concept Block",
			startTime: routinePrefs.afternoonStartTime,
			durationMinutes: 50,
			taskType: "learn",
			focusGoal: "Deep concept reading + textbook solved problems"
		},
		{
			slotLabel: "Evening Chapter Practice",
			startTime: routinePrefs.eveningStartTime,
			durationMinutes: 45,
			taskType: "practice",
			focusGoal: "Practice full chapter questions + timed MCQs"
		},
		{
			slotLabel: "Night Exam Sprint",
			startTime: routinePrefs.nightRevisionTime,
			durationMinutes: 30,
			taskType: "daily_exam",
			focusGoal: "Attempt 1 quick test + 2 long answers before sleep"
		}
	].map((tpl, idx) => {
		const pick = candidates[idx % candidates.length];
		return {
			id: `suggested_daily_${todayStr}_${idx}`,
			slotLabel: tpl.slotLabel,
			startTime: tpl.startTime,
			endTime: addMinutesToHHMM(tpl.startTime, tpl.durationMinutes),
			durationMinutes: tpl.durationMinutes,
			subject: pick.subject,
			chapterTitle: pick.chapter,
			focusGoal: tpl.focusGoal,
			taskType: tpl.taskType,
			linkedExamName: pick.examName,
			linkedExamDaysLeft: pick.daysLeft,
			completed: false,
			isSuggested: true
		};
	});
}
function buildChapterPracticeDirectory(params) {
	const { upcomingExams, syllabi, progressMap, exams, filterSubject } = params;
	const todayIso = getLocalDateStr();
	const activeExams = sortExamSchedules(upcomingExams).filter((ex) => ex.examDate >= todayIso);
	const rows = [];
	const seenKey = /* @__PURE__ */ new Set();
	const computePastAttempts = (subject, chapterTitle) => {
		const matching = exams.filter((ex) => ex.subject.toLowerCase() === subject.toLowerCase() && Array.isArray(ex.chapters) && ex.chapters.some((c) => c.toLowerCase() === chapterTitle.toLowerCase()));
		const evaluated = matching.filter((e) => typeof e.percentage === "number");
		return {
			count: matching.length,
			lastPct: evaluated.length > 0 ? Math.round(evaluated[0].percentage || 0) : null
		};
	};
	for (const ex of activeExams) {
		if (filterSubject && filterSubject !== "All" && ex.subject !== filterSubject) continue;
		const syl = syllabi.find((s) => s.subject.toLowerCase() === ex.subject.toLowerCase());
		const allSylChapters = syl ? syl.units.flatMap((u) => u.chapters) : [];
		const examChapters = getExamAllChapters(ex, syllabi);
		const meta = computeDaysLeftToExam(ex.examDate, ex.examTime);
		for (const chTitle of examChapters) {
			const key = `${ex.subject.toLowerCase()}__${chTitle.toLowerCase()}`;
			if (seenKey.has(key)) continue;
			seenKey.add(key);
			const sylMatch = allSylChapters.find((c) => c.title.toLowerCase() === chTitle.toLowerCase());
			const prog = sylMatch ? progressMap[sylMatch.id] : void 0;
			const past = computePastAttempts(ex.subject, chTitle);
			rows.push({
				id: sylMatch?.id || `exam_ch_${ex.id}_${chTitle.slice(0, 20)}`,
				subject: ex.subject,
				chapterTitle: chTitle,
				topicsCount: sylMatch?.topics.length || 1,
				completed: Boolean(prog?.completed),
				isWeak: Boolean(prog?.isWeak),
				understandingScore: prog?.understandingScore ?? 50,
				examAttemptsCount: past.count,
				lastExamPct: past.lastPct,
				linkedExam: ex,
				daysLeft: meta.daysLeft,
				isInUserExamSyllabus: true
			});
		}
	}
	for (const syl of syllabi) {
		if (filterSubject && filterSubject !== "All" && syl.subject !== filterSubject) continue;
		const matchedExam = activeExams.find((ex) => ex.subject.toLowerCase() === syl.subject.toLowerCase()) || null;
		const meta = matchedExam ? computeDaysLeftToExam(matchedExam.examDate, matchedExam.examTime) : null;
		for (const unit of syl.units) for (const ch of unit.chapters) {
			const key = `${syl.subject.toLowerCase()}__${ch.title.toLowerCase()}`;
			if (seenKey.has(key)) continue;
			seenKey.add(key);
			const prog = progressMap[ch.id];
			const past = computePastAttempts(syl.subject, ch.title);
			rows.push({
				id: ch.id,
				subject: syl.subject,
				chapterTitle: ch.title,
				topicsCount: ch.topics.length,
				completed: Boolean(prog?.completed),
				isWeak: Boolean(prog?.isWeak),
				understandingScore: prog?.understandingScore ?? 50,
				examAttemptsCount: past.count,
				lastExamPct: past.lastPct,
				linkedExam: matchedExam,
				daysLeft: meta ? meta.daysLeft : null,
				isInUserExamSyllabus: false
			});
		}
	}
	return rows;
}
// src/lib/studyReminders.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var REMINDERS_PREFIX = "ss_study_reminders_v1_";
var SETTINGS_PREFIX = "ss_notif_settings_v1_";
var FIRED_PREFIX = "ss_notif_fired_v1_";
var CHANGE_EVENT = "ss-study-reminders-updated";
var DEFAULT_SETTINGS = {
	notificationsEnabled: false,
	dailyStudyReminderEnabled: true,
	dailyStudyReminderTime: "18:00",
	planLeadMinutes: 10,
	soundChimeEnabled: true
};
function getLocalDateStr(d = /* @__PURE__ */ new Date()) {
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function getMinutesOfDay(hhmm) {
	const m = hhmm.match(/^(\d{1,2}):(\d{2})$/);
	if (!m) return null;
	const h = Number(m[1]);
	const min = Number(m[2]);
	if (!Number.isFinite(h) || !Number.isFinite(min) || h < 0 || h > 23 || min < 0 || min > 59) return null;
	return h * 60 + min;
}
function getNotificationPermissionState() {
	if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
	return window.Notification.permission;
}
function loadStudyReminders(uid) {
	if (!uid || typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(`${REMINDERS_PREFIX}${uid}`);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
function saveStudyReminders(uid, list) {
	if (!uid || typeof window === "undefined") return;
	try {
		window.localStorage.setItem(`${REMINDERS_PREFIX}${uid}`, JSON.stringify(list.slice(0, 120)));
		window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { uid } }));
	} catch {}
}
function loadNotificationSettings(uid) {
	if (!uid || typeof window === "undefined") return DEFAULT_SETTINGS;
	try {
		const raw = window.localStorage.getItem(`${SETTINGS_PREFIX}${uid}`);
		if (!raw) return DEFAULT_SETTINGS;
		const parsed = JSON.parse(raw);
		const lead = parsed.planLeadMinutes;
		return {
			notificationsEnabled: Boolean(parsed.notificationsEnabled),
			dailyStudyReminderEnabled: typeof parsed.dailyStudyReminderEnabled === "boolean" ? parsed.dailyStudyReminderEnabled : true,
			dailyStudyReminderTime: typeof parsed.dailyStudyReminderTime === "string" && getMinutesOfDay(parsed.dailyStudyReminderTime) !== null ? parsed.dailyStudyReminderTime : "18:00",
			planLeadMinutes: lead === 0 || lead === 5 || lead === 10 || lead === 15 || lead === 30 ? lead : 10,
			soundChimeEnabled: typeof parsed.soundChimeEnabled === "boolean" ? parsed.soundChimeEnabled : true
		};
	} catch {
		return DEFAULT_SETTINGS;
	}
}
function saveNotificationSettings(uid, settings) {
	if (!uid || typeof window === "undefined") return;
	try {
		window.localStorage.setItem(`${SETTINGS_PREFIX}${uid}`, JSON.stringify(settings));
		window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { uid } }));
	} catch {}
}
function loadFiredKeys(uid) {
	if (!uid || typeof window === "undefined") return {};
	try {
		const raw = window.localStorage.getItem(`${FIRED_PREFIX}${uid}`);
		if (!raw) return {};
		const parsed = JSON.parse(raw);
		return parsed && typeof parsed === "object" ? parsed : {};
	} catch {
		return {};
	}
}
function markKeyFired(uid, key) {
	if (!uid || typeof window === "undefined") return;
	try {
		const existing = loadFiredKeys(uid);
		existing[key] = Date.now();
		const entries = Object.entries(existing).sort((a, b) => b[1] - a[1]).slice(0, 150);
		window.localStorage.setItem(`${FIRED_PREFIX}${uid}`, JSON.stringify(Object.fromEntries(entries)));
	} catch {}
}
function playReminderChime() {
	if (typeof window === "undefined" || isSoundMuted()) return;
	try {
		const AudioCtx = window.AudioContext || window.webkitAudioContext;
		if (!AudioCtx) return;
		const ctx = new AudioCtx();
		const now = ctx.currentTime;
		[587.33, 880].forEach((freq, idx) => {
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(freq, now + idx * .14);
			gain.gain.setValueAtTime(1e-4, now + idx * .14);
			gain.gain.exponentialRampToValueAtTime(.08, now + idx * .14 + .02);
			gain.gain.exponentialRampToValueAtTime(1e-4, now + idx * .14 + .35);
			osc.connect(gain);
			gain.connect(ctx.destination);
			osc.start(now + idx * .14);
			osc.stop(now + idx * .14 + .38);
		});
		window.setTimeout(() => {
			ctx.close().catch(() => void 0);
		}, 900);
	} catch {}
}
async function showBrowserStudyNotification(title, body, tag = "study-sphere-reminder") {
	if (typeof window === "undefined" || !("Notification" in window)) return false;
	if (window.Notification.permission !== "granted") return false;
	try {
		if ("serviceWorker" in navigator) {
			const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((resolve) => window.setTimeout(() => resolve(null), 1200))]);
			if (reg && "showNotification" in reg) {
				await reg.showNotification(title, {
					body,
					icon: "/pwa-192x192.png",
					badge: "/pwa-192x192.png",
					tag
				});
				return true;
			}
		}
	} catch {}
	try {
		new window.Notification(title, {
			body,
			icon: "/pwa-192x192.png",
			tag
		});
		return true;
	} catch {
		return false;
	}
}
async function requestStudyNotificationPermission(uid) {
	saveNotificationSettings(uid, {
		...loadNotificationSettings(uid),
		notificationsEnabled: true
	});
	playReminderChime();
	emitStudySphereNotice({
		id: `ss_enabled_${Date.now()}`,
		title: "Study Sphere Alerts Activated",
		body: "Study Sphere will notify you directly inside the app for reminders, chats, exams, and rewards.",
		categoryLabel: "App Alerts",
		targetSection: "notifications"
	});
	return {
		ok: true,
		permission: getNotificationPermissionState(),
		message: "Study Sphere app alerts enabled! Reminders and updates will appear directly inside the app."
	};
}
async function requestBrowserOsPushPermission(uid) {
	if (typeof window === "undefined" || !("Notification" in window)) return {
		ok: false,
		permission: "unsupported",
		message: "This browser does not support background OS push banners; Study Sphere in-app alerts remain active."
	};
	let perm = window.Notification.permission;
	if (perm === "default") try {
		perm = await window.Notification.requestPermission();
	} catch {
		perm = window.Notification.permission;
	}
	saveNotificationSettings(uid, {
		...loadNotificationSettings(uid),
		notificationsEnabled: true
	});
	if (perm === "granted") {
		await showBrowserStudyNotification("Study Sphere Background Alerts Enabled", "Optional background alerts are now connected for minimized windows.", "ss-os-enabled");
		return {
			ok: true,
			permission: "granted",
			message: "Optional browser OS push enabled."
		};
	}
	return {
		ok: false,
		permission: perm,
		message: "Browser OS push skipped — Study Sphere direct in-app alerts stay active."
	};
}
function useStudyReminders(uid) {
	const [reminders, setReminders] = (0, import_react.useState)(() => uid ? loadStudyReminders(uid) : []);
	const [settings, setSettings] = (0, import_react.useState)(() => uid ? loadNotificationSettings(uid) : DEFAULT_SETTINGS);
	const [permission, setPermission] = (0, import_react.useState)(() => getNotificationPermissionState());
	const refresh = (0, import_react.useCallback)(() => {
		if (!uid) {
			setReminders([]);
			setSettings(DEFAULT_SETTINGS);
			return;
		}
		setReminders(loadStudyReminders(uid));
		setSettings(loadNotificationSettings(uid));
		setPermission(getNotificationPermissionState());
	}, [uid]);
	(0, import_react.useEffect)(() => {
		refresh();
		const onChange = () => refresh();
		window.addEventListener(CHANGE_EVENT, onChange);
		window.addEventListener("storage", onChange);
		window.addEventListener("focus", onChange);
		return () => {
			window.removeEventListener(CHANGE_EVENT, onChange);
			window.removeEventListener("storage", onChange);
			window.removeEventListener("focus", onChange);
		};
	}, [refresh]);
	return {
		reminders,
		settings,
		permission,
		addReminder: (0, import_react.useCallback)((input) => {
			if (!uid) return null;
			const item = {
				...input,
				id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
				uid,
				createdAt: (/* @__PURE__ */ new Date()).toISOString()
			};
			const next = [item, ...loadStudyReminders(uid)];
			saveStudyReminders(uid, next);
			setReminders(next);
			return item;
		}, [uid]),
		toggleReminder: (0, import_react.useCallback)((id) => {
			if (!uid) return;
			const next = loadStudyReminders(uid).map((r) => r.id === id ? {
				...r,
				enabled: !r.enabled
			} : r);
			saveStudyReminders(uid, next);
			setReminders(next);
		}, [uid]),
		deleteReminder: (0, import_react.useCallback)((id) => {
			if (!uid) return;
			const next = loadStudyReminders(uid).filter((r) => r.id !== id);
			saveStudyReminders(uid, next);
			setReminders(next);
		}, [uid]),
		updateSettings: (0, import_react.useCallback)((patch) => {
			if (!uid) return;
			const merged = {
				...loadNotificationSettings(uid),
				...patch
			};
			saveNotificationSettings(uid, merged);
			setSettings(merged);
		}, [uid]),
		enableNotifications: (0, import_react.useCallback)(async () => {
			if (!uid) return {
				ok: false,
				permission: getNotificationPermissionState(),
				message: "Sign in or enter Demo Mode first to save notification preferences."
			};
			const res = await requestStudyNotificationPermission(uid);
			refresh();
			return res;
		}, [uid, refresh]),
		sendTestNotification: (0, import_react.useCallback)(async (onInAppToast) => {
			const title = "Study Sphere Reminder Check";
			const body = "Your Study Sphere alerts, exam countdowns, and daily chimes are running directly inside the app.";
			if (settings.soundChimeEnabled) playReminderChime();
			emitStudySphereNotice({
				id: `ss_test_${Date.now()}`,
				title,
				body,
				categoryLabel: "App Alert",
				targetSection: "notifications"
			});
			onInAppToast?.({
				id: `test_${Date.now()}`,
				title,
				body,
				firedAt: (/* @__PURE__ */ new Date()).toISOString(),
				source: "test"
			});
			return true;
		}, [settings.soundChimeEnabled])
	};
}
function useStudyReminderEngine({ uid, studyPlans, upcomingExams = [], onAlert }) {
	(0, import_react.useEffect)(() => {
		if (!uid) return;
		const evaluate = () => {
			const now = /* @__PURE__ */ new Date();
			const todayStr = getLocalDateStr(now);
			const dayOfWeek = now.getDay();
			const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;
			const nowMinutes = now.getHours() * 60 + now.getMinutes();
			const settings = loadNotificationSettings(uid);
			const reminders = loadStudyReminders(uid);
			const fired = loadFiredKeys(uid);
			const trigger = (dedupeKey, title, body, source, subject) => {
				if (fired[dedupeKey]) return;
				markKeyFired(uid, dedupeKey);
				fired[dedupeKey] = Date.now();
				if (settings.soundChimeEnabled) playReminderChime();
				emitStudySphereNotice({
					id: dedupeKey,
					title,
					body,
					categoryLabel: source === "exam" ? "Exam Countdown" : source === "planner" ? "Study Schedule" : "Study Reminder",
					targetSection: "planner"
				});
				onAlert({
					id: dedupeKey,
					title,
					body,
					subject,
					firedAt: (/* @__PURE__ */ new Date()).toISOString(),
					source
				});
			};
			for (const r of reminders) {
				if (!r.enabled) continue;
				if (!(r.repeat === "daily" || r.repeat === "weekdays" && isWeekday || r.repeat === "once" && r.date === todayStr)) continue;
				const targetMins = getMinutesOfDay(r.time);
				if (targetMins === null) continue;
				if (nowMinutes >= targetMins && nowMinutes <= targetMins + 2) trigger(`rem_${r.id}_${todayStr}_${r.time}`, r.subject ? `${r.subject} Reminder` : "Study Reminder", `${r.title} (Scheduled ${r.time})`, "custom", r.subject);
			}
			for (const ex of upcomingExams) {
				if (!ex.reminderEnabled) continue;
				const meta = computeDaysLeftToExam(ex.examDate, ex.examTime);
				if (meta.status === "past") continue;
				if (!(Array.isArray(ex.reminderDaysBefore) && ex.reminderDaysBefore.length > 0 ? ex.reminderDaysBefore : [
					14,
					7,
					3,
					1,
					0
				]).includes(meta.daysLeft) && meta.daysLeft > 2) continue;
				const key = `exam_due_${ex.id}_${todayStr}_d${meta.daysLeft}`;
				const chCount = (ex.syllabusChapters || []).length;
				const chaptersSummary = chCount > 0 ? `${chCount} syllabus chapter${chCount === 1 ? "" : "s"}` : "syllabus ready";
				const urgencyText = meta.daysLeft === 0 ? `is TODAY at ${ex.examTime || "09:00"}! Do a quick formula scan.` : meta.daysLeft === 1 ? `is TOMORROW (${ex.examDate})! Revise weak topics & attempt 1 timed chapter check.` : `is in ${meta.daysLeft} days (${ex.examDate}) — practice your ${chaptersSummary}.`;
				trigger(key, `Exam Reminder: ${ex.subject} · ${ex.examName}`, `${ex.subject} (${ex.examName}) ${urgencyText}`, "exam", ex.subject);
			}
			if (settings.notificationsEnabled) {
				for (const task of studyPlans) {
					if (task.completed || task.date !== todayStr) continue;
					const startMins = getMinutesOfDay(task.startTime);
					if (startMins === null) continue;
					if (nowMinutes >= Math.max(0, startMins - settings.planLeadMinutes) && nowMinutes <= startMins + 1) {
						const key = `plan_${task.id}_${todayStr}_${task.startTime}`;
						const leadText = settings.planLeadMinutes > 0 && nowMinutes < startMins ? `Starts in ${startMins - nowMinutes} min (${task.startTime})` : `Scheduled now (${task.startTime})`;
						trigger(key, `Upcoming Study Block: ${task.subject}`, `${task.chapterTitle} — ${leadText}`, "planner", task.subject);
					}
				}
				if (settings.dailyStudyReminderEnabled) {
					const dailyMins = getMinutesOfDay(settings.dailyStudyReminderTime);
					if (dailyMins !== null && nowMinutes >= dailyMins && nowMinutes <= dailyMins + 2) trigger(`daily_${todayStr}_${settings.dailyStudyReminderTime}`, "Daily Study Sphere Check-In", "Time for your daily revision, flashcards, or 2-chapter practice exam to grow your streak!", "daily");
				}
			}
		};
		evaluate();
		const interval = window.setInterval(evaluate, 15e3);
		const onVisible = () => {
			if (document.visibilityState === "visible") evaluate();
		};
		document.addEventListener("visibilitychange", onVisible);
		return () => {
			window.clearInterval(interval);
			document.removeEventListener("visibilitychange", onVisible);
		};
	}, [
		uid,
		studyPlans,
		upcomingExams,
		onAlert
	]);
}
export { sortExamSchedules as _, DEFAULT_DAILY_ROUTINE as a, buildDailyScheduleRoutine as c, generateExamFocusedTimetable as d, getNearestUpcomingExam as f, saveLocalExamSchedules as g, saveDailyRoutinePrefs as h, useStudyReminders as i, computeDaysLeftToExam as l, loadLocalExamSchedules as m, requestBrowserOsPushPermission as n, addMinutesToHHMM as o, loadDailyRoutinePrefs as p, useStudyReminderEngine as r, buildChapterPracticeDirectory as s, getLocalDateStr as t, formatReadableDate as u };
