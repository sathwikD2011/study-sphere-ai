import { _ as writeBatch, a as deleteDoc, f as query, g as where, h as updateDoc, l as limit, m as setDoc, u as onSnapshot, v as collection, x as serverTimestamp, y as doc } from "./vendor-firebase-DHUIBZzk.js";
import { r as db } from "./firebase-C_T8Wmhd.js";
// src/lib/notificationService.ts
function defaultNotificationPreferences(uid) {
	return {
		uid,
		directChat: true,
		sectionChat: true,
		classChat: true,
		announcements: true,
		materials: true,
		videos: true,
		exams: true,
		evaluations: true,
		planner: true,
		gamingRewards: true,
		showMessagePreview: true,
		soundEnabled: true,
		pushEnabled: false
	};
}
function isCategoryEnabledInPrefs(prefs, category) {
	switch (category) {
		case "direct_chat": return prefs.directChat;
		case "section_chat": return prefs.sectionChat;
		case "class_chat": return prefs.classChat;
		case "announcement": return prefs.announcements;
		case "material": return prefs.materials;
		case "video": return prefs.videos;
		case "exam": return prefs.exams;
		case "evaluation": return prefs.evaluations;
		case "planner": return prefs.planner;
		case "badge":
		case "level_up":
		case "daily_mission":
		case "coin_reward":
		case "friend_battle":
		case "squad_challenge":
		case "tournament": return prefs.gamingRewards !== false;
		default: return true;
	}
}
function getDisplayNotificationPreview(notif, prefs) {
	if ((notif.category === "direct_chat" || notif.category === "section_chat" || notif.category === "class_chat") && !prefs.showMessagePreview) return "New message received (preview hidden by privacy settings)";
	return notif.bodyPreview;
}
var BASE_TITLE = "Study Sphere — Free AI Study Companion for Classes 6–12";
var originalFaviconHref = null;
function syncAppBadgeAndFavicon(unreadCount) {
	if (typeof document === "undefined") return;
	const safeCount = Math.max(0, Math.floor(unreadCount));
	document.title = safeCount > 0 ? `(${safeCount > 99 ? "99+" : String(safeCount)}) ${BASE_TITLE}` : BASE_TITLE;
	if (typeof navigator !== "undefined") {
		const navWithBadge = navigator;
		try {
			if (safeCount > 0 && typeof navWithBadge.setAppBadge === "function") navWithBadge.setAppBadge(safeCount).catch(() => void 0);
			else if (safeCount === 0 && typeof navWithBadge.clearAppBadge === "function") navWithBadge.clearAppBadge().catch(() => void 0);
		} catch {}
	}
	try {
		const iconLink = document.querySelector("link[rel=\"icon\"]");
		if (!iconLink) return;
		if (!originalFaviconHref) originalFaviconHref = iconLink.getAttribute("href") || "/pwa-192x192.png";
		if (safeCount === 0) {
			iconLink.href = originalFaviconHref;
			return;
		}
		const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#4f46e5"/>
          <stop offset="100%" stop-color="#0ea5e9"/>
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#g)"/>
      <text x="27" y="42" text-anchor="middle" font-family="system-ui,sans-serif" font-size="26" font-weight="800" fill="#ffffff">S</text>
      <circle cx="48" cy="16" r="14" fill="#ef4444" stroke="#ffffff" stroke-width="3"/>
      <text x="48" y="21" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="800" fill="#ffffff">${safeCount > 9 ? "9+" : String(safeCount)}</text>
    </svg>`;
		iconLink.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
	} catch {}
}
function triggerNotificationChime(prefs) {
	if (!prefs.soundEnabled || typeof window === "undefined") return;
	try {
		const AudioCtx = window.AudioContext || window.webkitAudioContext;
		if (!AudioCtx) return;
		const ctx = new AudioCtx();
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = "sine";
		osc.frequency.setValueAtTime(784, ctx.currentTime);
		osc.frequency.exponentialRampToValueAtTime(1046.5, ctx.currentTime + .12);
		gain.gain.setValueAtTime(.06, ctx.currentTime);
		gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .22);
		osc.connect(gain);
		gain.connect(ctx.destination);
		osc.start();
		osc.stop(ctx.currentTime + .23);
	} catch {}
}
var STUDY_SPHERE_TOAST_EVENT = "ss-app-notification-toast";
function emitStudySphereNotice(payload) {
	if (typeof window === "undefined") return;
	window.dispatchEvent(new CustomEvent(STUDY_SPHERE_TOAST_EVENT, { detail: payload }));
}
function dispatchBrowserPushNotice(title, body, prefs) {
	if (!prefs.pushEnabled || typeof window === "undefined" || !("Notification" in window)) return;
	if (window.Notification.permission !== "granted") return;
	const brandedTitle = title.startsWith("Study Sphere") ? title : `Study Sphere · ${title}`;
	(async () => {
		try {
			if ("serviceWorker" in navigator) {
				const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((resolve) => window.setTimeout(() => resolve(null), 900))]);
				if (reg && "showNotification" in reg) {
					await reg.showNotification(brandedTitle, {
						body,
						icon: "/pwa-192x192.png",
						badge: "/pwa-192x192.png",
						tag: "study-sphere-alert"
					});
					return;
				}
			}
			new window.Notification(brandedTitle, {
				body,
				icon: "/pwa-192x192.png"
			});
		} catch {}
	})();
}
function makeNotificationId(prefix = "ntf") {
	return `${prefix}_${String(Math.max(0, 0x9184e729fff - Date.now())).padStart(13, "0")}_${Math.random().toString(36).slice(2, 7)}`.replace(/[^a-zA-Z0-9_-]/g, "_");
}
var DEMO_NOTIF_KEY = (uid) => `ss_demo_notifications_${uid}`;
var DEMO_PREFS_KEY = (uid) => `ss_demo_notif_prefs_${uid}`;
function loadDemoNotifications(uid) {
	try {
		const raw = localStorage.getItem(DEMO_NOTIF_KEY(uid));
		if (raw) {
			const parsed = JSON.parse(raw);
			if (Array.isArray(parsed)) return parsed;
		}
	} catch {}
	const now = Date.now();
	const seeded = [
		{
			id: "demo_ntf_1",
			uid,
			senderUid: "demo-peer-1",
			senderName: "OrbitAce",
			category: "direct_chat",
			title: "1-to-1 message from OrbitAce",
			bodyPreview: "Hey! Have you revised the mirror formula sign convention numericals for today’s test?",
			sourceScope: "direct",
			peerUid: "demo-peer-1",
			targetSection: "community",
			isRead: false,
			createdAtMs: now - 24e4
		},
		{
			id: "demo_ntf_2",
			uid,
			senderUid: "demo-peer-3",
			senderName: "PrismMind",
			category: "section_chat",
			title: "Section A Group · PrismMind",
			bodyPreview: "Shared a quick ray diagram tip in Section A chat — check concave mirror focus cases!",
			sourceScope: "section",
			roomId: "demo-section-a",
			targetSection: "community",
			isRead: false,
			createdAtMs: now - 84e4
		},
		{
			id: "demo_ntf_3",
			uid,
			senderUid: "demo-teacher",
			senderName: "Mrs. Kavitha Rao",
			category: "announcement",
			title: "School Assignment · Optics & Quadratics",
			bodyPreview: "Complete both daily 2-chapter practice papers before Friday 6:00 PM with handwritten uploads.",
			sourceScope: "school",
			targetSection: "community",
			isRead: false,
			createdAtMs: now - 252e4
		},
		{
			id: "demo_ntf_4",
			uid,
			category: "planner",
			title: "Study Goal Reminder · Balance Weak Subject",
			bodyPreview: "Light — Reflection and Refraction has a 52% score. Watch a 2-min animated explainer video to boost to 95%+.",
			sourceScope: "study",
			targetSection: "videos",
			isRead: true,
			createdAtMs: now - 108e5,
			readAtMs: now - 72e5
		}
	];
	saveDemoNotifications(uid, seeded);
	return seeded;
}
function saveDemoNotifications(uid, list) {
	try {
		localStorage.setItem(DEMO_NOTIF_KEY(uid), JSON.stringify(list.slice(0, 120)));
	} catch {}
}
function loadDemoNotificationPrefs(uid) {
	try {
		const raw = localStorage.getItem(DEMO_PREFS_KEY(uid));
		if (raw) return {
			...defaultNotificationPreferences(uid),
			...JSON.parse(raw)
		};
	} catch {}
	return defaultNotificationPreferences(uid);
}
function saveDemoNotificationPrefs(uid, prefs) {
	try {
		localStorage.setItem(DEMO_PREFS_KEY(uid), JSON.stringify(prefs));
	} catch {}
}
function subscribeToNotifications(uid, onList) {
	const q = query(collection(db, "users", uid, "notifications"), where("uid", "==", uid), limit(120));
	return onSnapshot(q, (snap) => {
		onList(snap.docs.map((d) => ({
			id: d.id,
			...d.data()
		})).sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0)));
	}, () => {});
}
function subscribeToNotificationPreferences(uid, onPrefs) {
	const ref = doc(db, "users", uid, "notificationSettings", "default");
	return onSnapshot(ref, (snap) => {
		if (snap.exists()) onPrefs({
			...defaultNotificationPreferences(uid),
			...snap.data(),
			uid
		});
		else onPrefs(defaultNotificationPreferences(uid));
	}, () => {
		onPrefs(defaultNotificationPreferences(uid));
	});
}
async function saveNotificationPreferences(uid, prefs, isDemoMode) {
	const payload = {
		uid,
		directChat: Boolean(prefs.directChat),
		sectionChat: Boolean(prefs.sectionChat),
		classChat: Boolean(prefs.classChat),
		announcements: Boolean(prefs.announcements),
		materials: Boolean(prefs.materials),
		videos: Boolean(prefs.videos),
		exams: Boolean(prefs.exams),
		evaluations: Boolean(prefs.evaluations),
		planner: Boolean(prefs.planner),
		gamingRewards: prefs.gamingRewards !== false,
		showMessagePreview: Boolean(prefs.showMessagePreview),
		soundEnabled: Boolean(prefs.soundEnabled),
		pushEnabled: Boolean(prefs.pushEnabled)
	};
	if (isDemoMode) {
		saveDemoNotificationPrefs(uid, payload);
		return;
	}
	await setDoc(doc(db, "users", uid, "notificationSettings", "default"), {
		...payload,
		updatedAt: serverTimestamp()
	});
}
async function markNotificationReadInStore(uid, notifId) {
	try {
		await updateDoc(doc(db, "users", uid, "notifications", notifId), {
			isRead: true,
			readAtMs: Date.now()
		});
	} catch {}
}
async function markAllNotificationsReadInStore(uid, unreadIds) {
	if (unreadIds.length === 0) return;
	const now = Date.now();
	try {
		for (let i = 0; i < unreadIds.length; i += 350) {
			const batch = writeBatch(db);
			for (const id of unreadIds.slice(i, i + 350)) batch.update(doc(db, "users", uid, "notifications", id), {
				isRead: true,
				readAtMs: now
			});
			await batch.commit();
		}
	} catch {}
}
async function clearNotificationHistoryInStore(uid, notifIds) {
	if (notifIds.length === 0) return;
	try {
		for (let i = 0; i < notifIds.length; i += 350) {
			const batch = writeBatch(db);
			for (const id of notifIds.slice(i, i + 350)) batch.delete(doc(db, "users", uid, "notifications", id));
			await batch.commit();
		}
	} catch {
		for (const id of notifIds) await deleteDoc(doc(db, "users", uid, "notifications", id)).catch(() => void 0);
	}
}
async function dispatchDirectChatNotification(params) {
	const { sender, recipientUid, previewText, chatId } = params;
	if (!recipientUid || recipientUid === sender.uid || recipientUid.startsWith("demo-")) return;
	const senderName = (sender.nickname || sender.displayName).trim().slice(0, 80) || "Classmate";
	const id = makeNotificationId("dm");
	try {
		await setDoc(doc(db, "users", recipientUid, "notifications", id), {
			id,
			uid: recipientUid,
			senderUid: sender.uid,
			senderName,
			category: "direct_chat",
			title: `1-to-1 message from ${senderName}`,
			bodyPreview: previewText.trim().slice(0, 220) || "Sent a new message",
			sourceScope: "direct",
			sourceId: chatId.slice(0, 128),
			peerUid: sender.uid,
			targetSection: "community",
			isRead: false,
			createdAtMs: Date.now(),
			createdAt: serverTimestamp()
		});
	} catch {}
}
async function dispatchGroupChatNotifications(params) {
	const { sender, scope, roomId, roomLabel, eligibleRecipientUids, previewText } = params;
	const senderName = (sender.nickname || sender.displayName).trim().slice(0, 80) || "Classmate";
	const category = scope === "section" ? "section_chat" : "class_chat";
	const targets = Array.from(new Set(eligibleRecipientUids.filter((u) => Boolean(u) && u !== sender.uid && !u.startsWith("demo-")))).slice(0, 80);
	if (targets.length === 0) return;
	const title = `${roomLabel} · ${senderName}`.slice(0, 160);
	const body = previewText.trim().slice(0, 220) || "Sent a group message";
	const now = Date.now();
	await Promise.allSettled(targets.map((recipientUid) => {
		const id = makeNotificationId(scope === "section" ? "sec" : "cls");
		return setDoc(doc(db, "users", recipientUid, "notifications", id), {
			id,
			uid: recipientUid,
			senderUid: sender.uid,
			senderName,
			category,
			title,
			bodyPreview: body,
			sourceScope: scope,
			sourceId: roomId.slice(0, 128),
			roomId: roomId.slice(0, 128),
			targetSection: "community",
			isRead: false,
			createdAtMs: now,
			createdAt: serverTimestamp()
		});
	}));
}
async function dispatchSchoolAnnouncementNotifications(params) {
	const { sender, recipientUids, announcementTitle, announcementBody, announcementType } = params;
	const senderName = (sender.displayName || sender.nickname || "Faculty").trim().slice(0, 80);
	const targets = Array.from(new Set(recipientUids.filter((u) => Boolean(u) && u !== sender.uid && !u.startsWith("demo-")))).slice(0, 100);
	if (targets.length === 0) return;
	const prefix = announcementType === "assignment" ? "New Assignment" : announcementType === "assessment" ? "New Assessment" : "School Announcement";
	const now = Date.now();
	await Promise.allSettled(targets.map((recipientUid) => {
		const id = makeNotificationId("ann");
		return setDoc(doc(db, "users", recipientUid, "notifications", id), {
			id,
			uid: recipientUid,
			senderUid: sender.uid,
			senderName,
			category: "announcement",
			title: `${prefix}: ${announcementTitle}`.slice(0, 160),
			bodyPreview: announcementBody.trim().slice(0, 220),
			sourceScope: "school",
			targetSection: "community",
			isRead: false,
			createdAtMs: now,
			createdAt: serverTimestamp()
		});
	}));
}
async function createSelfStudyNotification(params) {
	const { uid, category, title, bodyPreview, targetSection, sourceId, prefs, isDemoMode } = params;
	if (category === "direct_chat" || category === "section_chat" || category === "class_chat") return null;
	if (!isCategoryEnabledInPrefs(prefs, category)) return null;
	const id = makeNotificationId("evt");
	const now = Date.now();
	const isGamingCat = category === "badge" || category === "level_up" || category === "daily_mission" || category === "coin_reward" || category === "friend_battle" || category === "squad_challenge" || category === "tournament";
	const notif = {
		id,
		uid,
		category,
		title: title.slice(0, 160),
		bodyPreview: bodyPreview.slice(0, 220),
		sourceScope: category === "announcement" ? "school" : isGamingCat ? "rewards" : "study",
		...sourceId ? { sourceId: sourceId.slice(0, 128) } : {},
		targetSection,
		isRead: false,
		createdAtMs: now
	};
	if (isDemoMode) {
		saveDemoNotifications(uid, [notif, ...loadDemoNotifications(uid)]);
		if (!Boolean(sourceId && (sourceId.startsWith("exam_due_") || sourceId.startsWith("plan_") || sourceId.startsWith("daily_") || sourceId.startsWith("rem_")))) {
			triggerNotificationChime(prefs);
			emitStudySphereNotice({
				id: notif.sourceId || notif.id,
				title: notif.title,
				body: notif.bodyPreview,
				categoryLabel: notif.category.replace(/_/g, " "),
				targetSection: notif.targetSection,
				notif
			});
		}
		return notif;
	}
	try {
		await setDoc(doc(db, "users", uid, "notifications", id), {
			...notif,
			createdAt: serverTimestamp()
		});
	} catch {}
	return notif;
}
async function dispatchQuizBattleNotification(params) {
	const { sender, recipientUid, battleId, roomCode, subject } = params;
	if (!recipientUid || recipientUid === sender.uid || recipientUid.startsWith("demo-")) return;
	const senderName = (sender.nickname || sender.displayName).trim().slice(0, 80) || "Classmate";
	const id = makeNotificationId("bat");
	try {
		await setDoc(doc(db, "users", recipientUid, "notifications", id), {
			id,
			uid: recipientUid,
			senderUid: sender.uid,
			senderName,
			category: "friend_battle",
			title: `Quiz Battle Challenge from ${senderName}`,
			bodyPreview: `${subject} live duel ready! Use room code ${roomCode} in Rewards & Quests to join.`,
			sourceScope: "rewards",
			sourceId: roomCode.slice(0, 24),
			roomId: battleId.slice(0, 128),
			targetSection: "rewards",
			isRead: false,
			createdAtMs: Date.now(),
			createdAt: serverTimestamp()
		});
	} catch {}
}
async function dispatchOwnerMistakeNotification(params) {
	const { ownerUid, sender, report } = params;
	if (!ownerUid || ownerUid.startsWith("demo-")) return;
	const senderName = (sender.displayName || sender.nickname || "User").trim().slice(0, 80);
	const notifId = `err_${report.id}`.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 128);
	const severityTag = report.severity === "high" ? "[URGENT] " : report.severity === "medium" ? "[Check] " : "";
	const subjectPart = report.subject ? ` (${report.subject})` : "";
	const title = `${severityTag}Mistake in ${report.section}${subjectPart}: ${report.title}`.slice(0, 160);
	const bodyPreview = `${senderName} (${sender.role}): ${report.description}`.slice(0, 220);
	try {
		await setDoc(doc(db, "users", ownerUid, "notifications", notifId), {
			id: notifId,
			uid: ownerUid,
			...sender.uid !== ownerUid ? { senderUid: sender.uid } : {},
			senderName,
			category: "mistake_report",
			title,
			bodyPreview,
			sourceScope: "system",
			sourceId: report.id.slice(0, 128),
			targetSection: "notifications",
			isRead: false,
			createdAtMs: Date.now(),
			createdAt: serverTimestamp()
		});
	} catch {}
}
export { triggerNotificationChime as C, syncAppBadgeAndFavicon as S, markNotificationReadInStore as _, dispatchBrowserPushNotice as a, subscribeToNotificationPreferences as b, dispatchOwnerMistakeNotification as c, emitStudySphereNotice as d, getDisplayNotificationPreview as f, markAllNotificationsReadInStore as g, loadDemoNotifications as h, defaultNotificationPreferences as i, dispatchQuizBattleNotification as l, loadDemoNotificationPrefs as m, clearNotificationHistoryInStore as n, dispatchDirectChatNotification as o, isCategoryEnabledInPrefs as p, createSelfStudyNotification as r, dispatchGroupChatNotifications as s, STUDY_SPHERE_TOAST_EVENT as t, dispatchSchoolAnnouncementNotifications as u, saveDemoNotifications as v, subscribeToNotifications as x, saveNotificationPreferences as y };
