import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { $t as Inbox, At as MessageSquare, B as SlidersHorizontal, D as TriangleAlert, Dn as Eye, E as Trophy, Hn as ClipboardCheck, Mr as require_react, Mt as MessageCircle, N as Swords, On as EyeOff, Pt as Megaphone, Rn as Coins, Sr as BellOff, br as Bell, er as CheckCheck, gr as BookOpen, k as Trash2, l as require_jsx_runtime, p as X, rr as Calendar, xn as Film, xr as BellRing, y as Users, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { C as triggerNotificationChime, d as emitStudySphereNotice, f as getDisplayNotificationPreview } from "./notificationService-DmyzvEPz.js";
import { n as requestBrowserOsPushPermission } from "./studyReminders-DhS31cet.js";
// src/components/views/NotificationCentreView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function formatNotifTimestamp(ms) {
	if (!ms) return "Just now";
	const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1e3));
	if (diffSec < 60) return "Just now";
	const diffMin = Math.floor(diffSec / 60);
	if (diffMin < 60) return `${diffMin}m ago`;
	const diffHr = Math.floor(diffMin / 60);
	if (diffHr < 24) return `${diffHr}h ago`;
	const diffDays = Math.floor(diffHr / 24);
	if (diffDays < 7) return `${diffDays}d ago`;
	return new Date(ms).toLocaleDateString();
}
function getCategoryMeta(category) {
	switch (category) {
		case "direct_chat": return {
			label: "1-to-1 Chat",
			icon: MessageCircle,
			badgeCls: "border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
		};
		case "section_chat": return {
			label: "Section Group",
			icon: MessageSquare,
			badgeCls: "border-indigo-500/35 bg-indigo-500/12 text-indigo-700 dark:text-indigo-300"
		};
		case "class_chat": return {
			label: "Class Group",
			icon: MessageSquare,
			badgeCls: "border-sky-500/35 bg-sky-500/12 text-sky-700 dark:text-sky-300"
		};
		case "announcement": return {
			label: "School Announcement",
			icon: Megaphone,
			badgeCls: "border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300"
		};
		case "material": return {
			label: "Study Material",
			icon: BookOpen,
			badgeCls: "border-violet-500/35 bg-violet-500/12 text-violet-700 dark:text-violet-300"
		};
		case "video": return {
			label: "AI Video Lesson",
			icon: Film,
			badgeCls: "border-cyan-500/35 bg-cyan-500/12 text-cyan-700 dark:text-cyan-300"
		};
		case "exam":
		case "evaluation": return {
			label: category === "evaluation" ? "AI Evaluation" : "Exam Alert",
			icon: ClipboardCheck,
			badgeCls: "border-rose-500/35 bg-rose-500/12 text-rose-700 dark:text-rose-300"
		};
		case "planner": return {
			label: "Planner & Goals",
			icon: Calendar,
			badgeCls: "border-teal-500/35 bg-teal-500/12 text-teal-700 dark:text-teal-300"
		};
		case "friend_battle": return {
			label: "Quiz Battle Invite",
			icon: Swords,
			badgeCls: "border-rose-500/35 bg-rose-500/12 text-rose-700 dark:text-rose-300"
		};
		case "squad_challenge":
		case "tournament": return {
			label: category === "tournament" ? "Tournament" : "Squad Challenge",
			icon: Users,
			badgeCls: "border-indigo-500/35 bg-indigo-500/12 text-indigo-700 dark:text-indigo-300"
		};
		case "badge":
		case "level_up":
		case "tournament": return {
			label: category === "level_up" ? "Level Up" : "Achievement Badge",
			icon: Trophy,
			badgeCls: "border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300"
		};
		case "daily_mission":
		case "coin_reward": return {
			label: category === "coin_reward" ? "Sphere Coins" : "Daily Mission",
			icon: Coins,
			badgeCls: "border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300"
		};
		case "mistake_report": return {
			label: "Mistake Report",
			icon: TriangleAlert,
			badgeCls: "border-rose-500/40 bg-rose-500/12 text-rose-700 dark:text-rose-300"
		};
		default: return {
			label: "Update",
			icon: Sparkles,
			badgeCls: "border-slate-400/35 bg-slate-500/10 text-slate-700 dark:text-slate-300"
		};
	}
}
var NotificationCentreView = ({ uid, notifications, preferences, isOwner = false, openHelpReportsCount = 0, onSendTestAlert, onOpenOwnerInbox, onMarkRead, onMarkAllRead, onClearHistory, onUpdatePreferences, onOpenNotificationSource }) => {
	const [filterTab, setFilterTab] = (0, import_react.useState)("all");
	const [showPrefs, setShowPrefs] = (0, import_react.useState)(false);
	const [confirmClearOpen, setConfirmClearOpen] = (0, import_react.useState)(false);
	const [busyAction, setBusyAction] = (0, import_react.useState)(false);
	const [statusNotice, setStatusNotice] = (0, import_react.useState)(null);
	const counts = (0, import_react.useMemo)(() => {
		const unread = notifications.filter((n) => !n.isRead).length;
		const read = notifications.filter((n) => n.isRead).length;
		const mistakeReports = notifications.filter((n) => n.category === "mistake_report").length;
		const direct = notifications.filter((n) => n.category === "direct_chat").length;
		const groups = notifications.filter((n) => n.category === "section_chat" || n.category === "class_chat").length;
		const announcements = notifications.filter((n) => n.category === "announcement").length;
		const studyExams = notifications.filter((n) => [
			"material",
			"video",
			"exam",
			"evaluation",
			"planner",
			"system"
		].includes(n.category)).length;
		const rewards = notifications.filter((n) => [
			"badge",
			"level_up",
			"daily_mission",
			"coin_reward",
			"friend_battle",
			"squad_challenge",
			"tournament"
		].includes(n.category)).length;
		return {
			all: notifications.length,
			unread,
			read,
			mistakeReports,
			direct,
			groups,
			announcements,
			studyExams,
			rewards
		};
	}, [notifications]);
	const filteredList = (0, import_react.useMemo)(() => {
		switch (filterTab) {
			case "unread": return notifications.filter((n) => !n.isRead);
			case "read": return notifications.filter((n) => n.isRead);
			case "mistake_reports": return notifications.filter((n) => n.category === "mistake_report");
			case "direct_chat": return notifications.filter((n) => n.category === "direct_chat");
			case "section_groups": return notifications.filter((n) => n.category === "section_chat" || n.category === "class_chat");
			case "announcements": return notifications.filter((n) => n.category === "announcement");
			case "study_exams": return notifications.filter((n) => [
				"material",
				"video",
				"exam",
				"evaluation",
				"planner",
				"system"
			].includes(n.category));
			case "rewards": return notifications.filter((n) => [
				"badge",
				"level_up",
				"daily_mission",
				"coin_reward",
				"friend_battle",
				"squad_challenge",
				"tournament"
			].includes(n.category));
			default: return notifications;
		}
	}, [notifications, filterTab]);
	const FILTER_TABS = [
		{
			id: "all",
			label: "All",
			count: counts.all
		},
		{
			id: "unread",
			label: "Unread",
			count: counts.unread,
			highlightUnread: counts.unread > 0
		},
		...isOwner || counts.mistakeReports > 0 ? [{
			id: "mistake_reports",
			label: "Mistake Reports",
			count: counts.mistakeReports,
			highlightUnread: counts.mistakeReports > 0
		}] : [],
		{
			id: "read",
			label: "Read",
			count: counts.read
		},
		{
			id: "direct_chat",
			label: "Individual Chats",
			count: counts.direct
		},
		{
			id: "section_groups",
			label: "Section & Class Groups",
			count: counts.groups
		},
		{
			id: "announcements",
			label: "School Announcements",
			count: counts.announcements
		},
		{
			id: "study_exams",
			label: "Study & Exams",
			count: counts.studyExams
		},
		{
			id: "rewards",
			label: "Rewards & Duels",
			count: counts.rewards
		}
	];
	const handleToggleOptionalOsPush = async () => {
		if (preferences.pushEnabled) {
			await onUpdatePreferences({ pushEnabled: false });
			setStatusNotice("Optional Browser OS push turned off — Study Sphere in-app alert cards remain active.");
			return;
		}
		const res = await requestBrowserOsPushPermission(uid || preferences.uid || "guest");
		await onUpdatePreferences({ pushEnabled: res.ok });
		setStatusNotice(res.message);
	};
	const handleTestAppAlert = () => {
		if (onSendTestAlert) onSendTestAlert();
		else {
			triggerNotificationChime(preferences);
			emitStudySphereNotice({
				id: `ss_test_${Date.now()}`,
				title: "Study Sphere Alert Check",
				body: "Alerts appear directly inside Study Sphere with sound & badges — no Google/Chrome popup needed.",
				categoryLabel: "App Alerts",
				targetSection: "notifications"
			});
		}
		setStatusNotice("Sent a live Study Sphere in-app alert to the top-right dock.");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, { className: "w-6 h-6 text-indigo-500" }),
						"Notification Centre",
						counts.unread > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-full bg-red-600 text-white text-xs font-bold tabular-nums shadow-sm",
							children: [counts.unread, " unread"]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500 dark:text-slate-400 mt-1",
					children: "Real-time alerts for 1-to-1 chats, section groups, announcements, exams, and AI evaluations. Badges clear only when you read them."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleTestAppAlert,
							className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/12 px-3 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-4 h-4" }), "Test App Alert"]
						}),
						isOwner && onOpenOwnerInbox && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onOpenOwnerInbox,
							className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/12 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-200 hover:bg-amber-500/20 cursor-pointer",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inbox, { className: "w-4 h-4" }),
								"Owner Mistake Inbox",
								openHelpReportsCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-red-600 text-white px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
									children: openHelpReportsCount
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: counts.unread === 0 || busyAction,
							onClick: async () => {
								setBusyAction(true);
								try {
									await onMarkAllRead();
								} finally {
									setBusyAction(false);
								}
							},
							className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-45 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, { className: "w-4 h-4" }), "Mark All Read"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setShowPrefs((p) => !p),
							className: `min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${showPrefs ? "border-indigo-500 bg-indigo-600 text-white" : "border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-indigo-400"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "w-4 h-4" }), "Preferences"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: notifications.length === 0 || busyAction,
							onClick: () => setConfirmClearOpen(true),
							className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 disabled:opacity-45 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" }), "Clear History"]
						})
					]
				})]
			}),
			statusNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-indigo-500/35 bg-indigo-500/10 px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-indigo-800 dark:text-indigo-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: statusNotice }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setStatusNotice(null),
					className: "p-1 rounded hover:bg-indigo-500/15 cursor-pointer",
					"aria-label": "Dismiss status notice",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
				})]
			}),
			showPrefs && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "ss-glass-panel rounded-2xl p-5 space-y-4 ss-pop",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-bold text-slate-900 dark:text-white",
						children: "Notification & Privacy Preferences"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "Study Sphere sends branded in-app popups, sound chimes, and badge alerts directly inside the app — no Google or Chrome popups required."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setShowPrefs(false),
						className: "p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer",
						"aria-label": "Close preferences",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs",
					children: [
						[
							{
								key: "directChat",
								label: "1-to-1 Direct Chat Alerts"
							},
							{
								key: "sectionChat",
								label: "Section Group Alerts"
							},
							{
								key: "classChat",
								label: "Class Group Concept Alerts"
							},
							{
								key: "announcements",
								label: "School Announcements"
							},
							{
								key: "materials",
								label: "New Study Materials & Notes"
							},
							{
								key: "videos",
								label: "New Educational Videos"
							},
							{
								key: "exams",
								label: "Exam Schedule Reminders"
							},
							{
								key: "evaluations",
								label: "AI Evaluation Results"
							},
							{
								key: "planner",
								label: "Study Goals & Planner Alerts"
							},
							{
								key: "gamingRewards",
								label: "Badges, Level-Ups & Quiz Battles"
							},
							{
								key: "soundEnabled",
								label: "Notification Alert Chime"
							}
						].map(({ key, label }) => {
							const enabled = key === "gamingRewards" ? preferences[key] !== false : Boolean(preferences[key]);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/60 px-3 py-2.5 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium text-slate-800 dark:text-slate-200",
									children: label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: enabled,
									onChange: (e) => void onUpdatePreferences({ [key]: e.target.checked }),
									className: "h-4 w-4 accent-indigo-600 cursor-pointer"
								})]
							}, key);
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center justify-between gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2.5 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-semibold text-indigo-800 dark:text-indigo-200 flex items-center gap-1.5",
								children: [preferences.showMessagePreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5" }), "Show Chat Message Previews"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: preferences.showMessagePreview,
								onChange: (e) => void onUpdatePreferences({ showMessagePreview: e.target.checked }),
								className: "h-4 w-4 accent-indigo-600 cursor-pointer"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/60 px-3 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-medium text-slate-800 dark:text-slate-200",
								children: "Optional Browser OS Push"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[10px] text-slate-500 dark:text-slate-400",
								children: "Off by default (in-app cards always active)"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void handleToggleOptionalOsPush(),
								className: `px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer shrink-0 ${preferences.pushEnabled ? "bg-emerald-600 text-white" : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200"}`,
								children: preferences.pushEnabled ? "On" : "Off"
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-2 overflow-x-auto no-scrollbar pb-1",
				children: FILTER_TABS.map((t) => {
					const active = filterTab === t.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setFilterTab(t.id),
						className: `min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 shrink-0 cursor-pointer transition-colors ${active ? "border-indigo-500 bg-indigo-600 text-white shadow-sm" : "border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-indigo-400"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold tabular-nums ${t.highlightUnread ? "bg-red-600 text-white" : active ? "bg-white/20 text-white" : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"}`,
							children: t.count
						})]
					}, t.id);
				})
			}),
			filteredList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-10 text-center space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellOff, { className: "w-9 h-9 text-slate-400 mx-auto" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold text-slate-800 dark:text-white",
						children: filterTab === "unread" ? "You are all caught up — zero unread notifications!" : "No notifications in this view"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto",
						children: "New 1-to-1 messages, section group updates, school announcements, and study reminders appear here in real time."
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: filteredList.map((notif) => {
					const meta = getCategoryMeta(notif.category);
					const Icon = meta.icon;
					const preview = getDisplayNotificationPreview(notif, preferences);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `ss-glass-panel rounded-2xl p-4 transition-all ${!notif.isRead ? "border-red-500/45 bg-white/95 dark:bg-slate-900/90 shadow-md" : "opacity-85"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row sm:items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start gap-3 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative mt-0.5 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `w-10 h-10 rounded-xl border flex items-center justify-center ${meta.badgeCls}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4" })
									}), !notif.isRead && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-label": "Unread notification",
										className: "absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-600 ring-2 ring-white dark:ring-slate-950"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeCls}`,
													children: meta.label
												}),
												notif.senderName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400",
													children: ["From ", notif.senderName]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] text-slate-500 dark:text-slate-400 tabular-nums",
													children: formatNotifTimestamp(notif.createdAtMs)
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-bold text-slate-900 dark:text-white leading-snug",
											children: notif.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
											children: preview
										})
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 shrink-0 sm:pl-3",
								children: [!notif.isRead && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void onMarkRead(notif.id),
									className: "min-h-[36px] rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
									children: "Mark as read"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (!notif.isRead) onMarkRead(notif.id);
										onOpenNotificationSource(notif);
									},
									className: "min-h-[36px] rounded-xl ss-btn-primary px-3.5 py-1.5 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-3.5 h-3.5" }), "Open Source"]
								})]
							})]
						})
					}, notif.id);
				})
			}),
			confirmClearOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "dialog",
				"aria-modal": "true",
				className: "fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-2xl max-w-md w-full p-5 space-y-4 bg-white dark:bg-slate-900 ss-pop",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-bold text-slate-900 dark:text-white",
							children: "Clear Notification History?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
							children: [
								"This removes all ",
								notifications.length,
								" notifications from your Notification Centre and resets unread red badges to zero. Your chat messages, assignments, and exam records remain untouched."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-end gap-2 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setConfirmClearOpen(false),
								className: "min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: busyAction,
								onClick: async () => {
									setBusyAction(true);
									try {
										await onClearHistory();
										setConfirmClearOpen(false);
									} finally {
										setBusyAction(false);
									}
								},
								className: "min-h-[38px] rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50",
								children: "Clear All Notifications"
							})]
						})
					]
				})
			})
		]
	});
};
export { NotificationCentreView };
