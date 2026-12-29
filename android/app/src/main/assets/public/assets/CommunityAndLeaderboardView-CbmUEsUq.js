import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { $ as School, $n as Check, A as Timer, At as MessageSquare, Bn as Clock, Bt as Lock, C as Unlink, Cn as FileText, Cr as Ban, D as TriangleAlert, E as Trophy, En as FileCheck2, Et as Minimize2, Ft as Maximize2, Gn as CircleX, Gt as Link2, Hn as ClipboardCheck, In as Copy, It as MapPin, K as Shield, L as Square, M as Tag, Mr as require_react, Mt as MessageCircle, N as Swords, Nn as Download, O as TrendingUp, Or as ArrowLeft, Ot as Mic, Pn as Crown, Pt as Megaphone, Q as Search, Qn as ChevronDown, Qt as KeyRound, St as Navigation, Yn as ChevronUp, Z as Send, _ as VolumeX, _r as BookOpenCheck, ar as CalendarDays, bn as Flag, cr as Building2, ct as Plus, en as Image$1, er as CheckCheck, ht as Paperclip, in as History, it as RefreshCw, k as Trash2, kn as ExternalLink, l as require_jsx_runtime, ln as GraduationCap, lt as Play, mt as Pause, nr as Camera, nt as RotateCcw, on as Headphones, or as CalendarClock, p as X, pr as Bookmark, q as ShieldCheck, qn as CircleCheck, wr as Award, x as UserCheck, y as Users, yn as Flame, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { Dt as getSubjectsForBoardAndClass, It as ALL_INDIA_SCHOOLS, K as UserAvatar, Lt as INDIAN_STATES_AND_UTS, Rt as INDIA_UDISE_SCALE_SUMMARY, ct as buildInstantCustomSchool, dt as searchLiveIndianSchools, lt as filterSchoolsByQuery, ut as mergeUniqueSchools, yt as getTranslations } from "./index-5vbXhW2x.js";
import { t as compressProfileAvatarFile } from "./avatarHelper-BhMos0UH.js";
import { a as deleteDoc, f as query, g as where, i as uploadBytesResumable, l as limit, m as setDoc, r as ref, t as getDownloadURL, u as onSnapshot, v as collection, x as serverTimestamp, y as doc } from "./vendor-firebase-DHUIBZzk.js";
import { a as handleFirestoreError, o as storage, r as db, t as OperationType } from "./firebase-C_T8Wmhd.js";
import { $ as sendSectionChatMessage, C as formatPeerAvailability, D as joinDirectorySchool, E as isPeerCurrentlyAvailable, O as joinSchoolWithCode, P as registerSchool, Q as sendDirectChatMessage, T as getLocalDateString, a as buildSectionRoomId, b as fetchSchoolsDirectory, d as deleteDirectChatMessage, i as buildDirectChatId, j as publishSchoolAnnouncement, l as createCommunityPost, m as ensureDirectChatThread, nt as subscribeToDirectMessages, ot as subscribeToSectionMessages, p as deleteSectionChatMessage, r as buildClassRoomId, rt as subscribeToMyDirectChats, x as fetchSectionFriends } from "./firestoreService-CEUAs1Ht.js";
import { h as stopFocusSoundscape, m as startFocusSoundscape, o as playFocusBellSound, r as playClickSound } from "./gameAudio-rcH9TKOE.js";
// src/data/leagueSeasons.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var DIVISION_THRESHOLDS = [
	{
		tier: "Bronze",
		minPoints: 0,
		nextTier: "Silver",
		nextMin: 500
	},
	{
		tier: "Silver",
		minPoints: 500,
		nextTier: "Gold",
		nextMin: 1200
	},
	{
		tier: "Gold",
		minPoints: 1200,
		nextTier: "Diamond",
		nextMin: 2500
	},
	{
		tier: "Diamond",
		minPoints: 2500,
		nextTier: "Grandmaster",
		nextMin: 4500
	},
	{
		tier: "Grandmaster",
		minPoints: 4500
	}
];
function resolveLeagueDivision(points) {
	if (points >= 4500) return "Grandmaster";
	if (points >= 2500) return "Diamond";
	if (points >= 1200) return "Gold";
	if (points >= 500) return "Silver";
	return "Bronze";
}
function getDivisionProgress(points) {
	const tier = resolveLeagueDivision(points);
	const meta = DIVISION_THRESHOLDS.find((d) => d.tier === tier) || DIVISION_THRESHOLDS[0];
	if (!meta.nextTier || meta.nextMin === void 0) return {
		currentTier: tier,
		nextTier: null,
		pointsToNext: 0,
		progressPct: 100
	};
	const span = Math.max(1, meta.nextMin - meta.minPoints);
	const earnedInTier = Math.max(0, points - meta.minPoints);
	return {
		currentTier: tier,
		nextTier: meta.nextTier,
		pointsToNext: Math.max(0, meta.nextMin - points),
		progressPct: Math.min(100, Math.round(earnedInTier / span * 100))
	};
}
function getCurrentLeagueSeason(now = /* @__PURE__ */ new Date()) {
	const startOfYear = new Date(now.getFullYear(), 0, 1);
	const dayOfYear = Math.floor((now.getTime() - startOfYear.getTime()) / 864e5) + 1;
	const weekOfYear = Math.max(1, Math.ceil(dayOfYear / 7));
	const dayOfWeek = now.getDay();
	const daysRemaining = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
	const monthLabel = [
		"January",
		"February",
		"March",
		"April",
		"May",
		"June",
		"July",
		"August",
		"September",
		"October",
		"November",
		"December"
	][now.getMonth()] || "Current";
	return {
		seasonNumber: Math.max(1, now.getMonth() + 1),
		title: `Season ${now.getMonth() + 1} · ${monthLabel} Scholars Premier League`,
		subtitle: "Weekly inter-school & inter-section championship powered by XP, streaks, and Arena Qualifier matches.",
		weekLabel: `Week ${weekOfYear} Matchday`,
		daysRemaining,
		qualifierXpBonus: 80
	};
}
function formatSchoolDisplayName(schoolId, fallbackName) {
	if (fallbackName && fallbackName.trim()) return fallbackName.trim();
	const raw = (schoolId || "").trim();
	if (!raw || raw === "independent" || raw === "demo-school") return raw === "demo-school" ? "Study Sphere Demo Academy" : "Independent Scholars Guild";
	return raw.replace(/[_-]+/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
}
function buildCombinedScholarPool(leaderboard, profile) {
	const seen = /* @__PURE__ */ new Set();
	const list = [];
	for (const peer of leaderboard) {
		if (!peer?.uid || seen.has(peer.uid)) continue;
		seen.add(peer.uid);
		list.push(peer);
	}
	if (!seen.has(profile.uid)) list.push({
		uid: profile.uid,
		displayName: profile.displayName,
		nickname: profile.nickname,
		avatarDataUrl: profile.avatarDataUrl,
		avatarConfig: profile.avatarConfig,
		board: profile.board,
		classLevel: profile.classLevel,
		academicYear: profile.academicYear,
		schoolId: profile.schoolId,
		section: profile.section || "A",
		xp: profile.xp || 0,
		weeklyXp: profile.weeklyXp || 0,
		monthlyXp: profile.monthlyXp || 0,
		level: profile.level || 1,
		streakDays: profile.streakDays || 0,
		improvementScore: profile.improvementScore || 0,
		leaderboardVisible: profile.leaderboardVisible !== false
	});
	return list;
}
function computeSchoolLeagueStandings(leaderboard, profile) {
	const pool = buildCombinedScholarPool(leaderboard, profile);
	const mySchoolKey = (profile.schoolId || "").trim() || "independent";
	const bySchool = /* @__PURE__ */ new Map();
	for (const scholar of pool) {
		const key = (scholar.schoolId || "").trim() || "independent";
		const existing = bySchool.get(key) || {
			id: key,
			schoolName: formatSchoolDisplayName(key, key === mySchoolKey ? profile.schoolName : void 0),
			board: scholar.board || profile.board,
			totalXp: 0,
			weeklyXp: 0,
			levelSum: 0,
			count: 0
		};
		existing.totalXp += scholar.xp || 0;
		existing.weeklyXp += scholar.weeklyXp || 0;
		existing.levelSum += scholar.level || 1;
		existing.count += 1;
		bySchool.set(key, existing);
	}
	const realStandings = Array.from(bySchool.values()).map((entry) => {
		const avgLevel = Number((entry.levelSum / Math.max(1, entry.count)).toFixed(1));
		const leaguePoints = Math.round(entry.weeklyXp + entry.totalXp * .15 + entry.count * 45);
		return {
			id: entry.id,
			schoolName: entry.schoolName,
			board: entry.board,
			scholarsCount: entry.count,
			totalXp: entry.totalXp,
			weeklyXp: entry.weeklyXp,
			avgLevel,
			leaguePoints,
			division: resolveLeagueDivision(leaguePoints),
			isUserSchool: entry.id === mySchoolKey
		};
	});
	if (realStandings.length < 4) {
		const userPoints = realStandings.find((s) => s.isUserSchool)?.leaguePoints || 400;
		const rivals = [
			{
				id: "rival_nalanda",
				name: "Nalanda STEM Academy",
				factor: 1.28,
				scholars: 18,
				board: profile.board
			},
			{
				id: "rival_ramanujan",
				name: "Ramanujan Science High",
				factor: 1.06,
				scholars: 15,
				board: profile.board
			},
			{
				id: "rival_vikramshila",
				name: "Vikramshila Scholars Guild",
				factor: .88,
				scholars: 12,
				board: "CBSE"
			},
			{
				id: "rival_aryabhatta",
				name: "Aryabhatta Public School",
				factor: .72,
				scholars: 10,
				board: "ICSE"
			}
		];
		for (const r of rivals) {
			if (realStandings.length >= 5) break;
			const pts = Math.max(360, Math.round(userPoints * r.factor + 280));
			const weekly = Math.round(pts * .58);
			const total = Math.round((pts - weekly) / .15);
			realStandings.push({
				id: r.id,
				schoolName: r.name,
				board: r.board,
				scholarsCount: r.scholars,
				totalXp: total,
				weeklyXp: weekly,
				avgLevel: Math.max(2, Math.min(18, Math.round(pts / 260))),
				leaguePoints: pts,
				division: resolveLeagueDivision(pts),
				isUserSchool: false,
				isBenchmark: true
			});
		}
	}
	return realStandings.sort((a, b) => b.leaguePoints - a.leaguePoints);
}
function computeClassLeagueStandings(leaderboard, profile) {
	const pool = buildCombinedScholarPool(leaderboard, profile);
	const mySection = (profile.section || "A").trim().toUpperCase();
	const myClassKey = `${profile.classLevel}::${mySection}`;
	const sameSchoolPool = profile.schoolId ? pool.filter((p) => !p.schoolId || p.schoolId === profile.schoolId) : pool;
	const activePool = sameSchoolPool.length > 0 ? sameSchoolPool : pool;
	const byClass = /* @__PURE__ */ new Map();
	for (const scholar of activePool) {
		const sec = (scholar.section || "A").trim().toUpperCase();
		const key = `${scholar.classLevel || profile.classLevel}::${sec}`;
		const existing = byClass.get(key) || {
			id: key,
			classLabel: `Class ${scholar.classLevel || profile.classLevel} · Section ${sec}`,
			schoolLabel: profile.schoolName || formatSchoolDisplayName(scholar.schoolId),
			totalXp: 0,
			weeklyXp: 0,
			levelSum: 0,
			count: 0
		};
		existing.totalXp += scholar.xp || 0;
		existing.weeklyXp += scholar.weeklyXp || 0;
		existing.levelSum += scholar.level || 1;
		existing.count += 1;
		byClass.set(key, existing);
	}
	const standings = Array.from(byClass.values()).map((entry) => {
		const avgLevel = Number((entry.levelSum / Math.max(1, entry.count)).toFixed(1));
		const leaguePoints = Math.round(entry.weeklyXp + entry.totalXp * .15 + entry.count * 40);
		return {
			id: entry.id,
			classLabel: entry.classLabel,
			schoolLabel: entry.schoolLabel,
			scholarsCount: entry.count,
			totalXp: entry.totalXp,
			weeklyXp: entry.weeklyXp,
			avgLevel,
			leaguePoints,
			division: resolveLeagueDivision(leaguePoints),
			isUserClass: entry.id === myClassKey
		};
	});
	if (standings.length < 3) {
		const basePts = standings.find((s) => s.isUserClass)?.leaguePoints || 320;
		[
			"A",
			"B",
			"C",
			"D"
		].filter((s) => s !== mySection).slice(0, 3 - standings.length + 1).forEach((sec, idx) => {
			const pts = Math.max(240, Math.round(basePts * (idx === 0 ? 1.15 : idx === 1 ? .92 : .78) + 140));
			const weekly = Math.round(pts * .55);
			standings.push({
				id: `${profile.classLevel}::${sec}::bench`,
				classLabel: `Class ${profile.classLevel} · Section ${sec}`,
				schoolLabel: profile.schoolName || formatSchoolDisplayName(profile.schoolId),
				scholarsCount: 8 + (3 - idx) * 2,
				totalXp: Math.round((pts - weekly) / .15),
				weeklyXp: weekly,
				avgLevel: Math.max(2, Math.round(pts / 250)),
				leaguePoints: pts,
				division: resolveLeagueDivision(pts),
				isUserClass: false,
				isBenchmark: true
			});
		});
	}
	return standings.sort((a, b) => b.leaguePoints - a.leaguePoints);
}
// src/components/LeagueSeasonsPanel.tsx
var import_jsx_runtime = require_jsx_runtime();
var DIVISION_STYLE = {
	Bronze: "text-amber-700 dark:text-amber-300",
	Silver: "text-slate-600 dark:text-slate-300",
	Gold: "text-yellow-600 dark:text-yellow-300",
	Diamond: "text-sky-600 dark:text-sky-300",
	Grandmaster: "text-fuchsia-600 dark:text-fuchsia-300"
};
var LeagueSeasonsPanel = ({ profile, leaderboard, onPlayQualifier }) => {
	const [leagueTab, setLeagueTab] = (0, import_react.useState)("schools");
	const season = (0, import_react.useMemo)(() => getCurrentLeagueSeason(), []);
	const schoolStandings = (0, import_react.useMemo)(() => computeSchoolLeagueStandings(leaderboard, profile), [leaderboard, profile]);
	const classStandings = (0, import_react.useMemo)(() => computeClassLeagueStandings(leaderboard, profile), [leaderboard, profile]);
	const userSchoolStanding = schoolStandings.find((s) => s.isUserSchool) || schoolStandings[0];
	const userSchoolRank = schoolStandings.findIndex((s) => s.isUserSchool) >= 0 ? schoolStandings.findIndex((s) => s.isUserSchool) + 1 : 1;
	const userClassStanding = classStandings.find((c) => c.isUserClass) || classStandings[0];
	const userClassRank = classStandings.findIndex((c) => c.isUserClass) >= 0 ? classStandings.findIndex((c) => c.isUserClass) + 1 : 1;
	const activeStandingPoints = leagueTab === "schools" ? userSchoolStanding?.leaguePoints || 0 : userClassStanding?.leaguePoints || 0;
	const divisionProgress = (0, import_react.useMemo)(() => getDivisionProgress(activeStandingPoints), [activeStandingPoints]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300 uppercase tracking-wider",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-3.5 h-3.5 text-amber-500" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: season.title }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-slate-400",
									children: "·"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 tabular-nums text-slate-600 dark:text-slate-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarClock, { className: "w-3.5 h-3.5 text-sky-500" }),
										season.weekLabel,
										" (",
										season.daysRemaining,
										"d left)"
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white",
							children: "School-vs-School & Class League Standings"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: season.subtitle
						})
					]
				}), onPlayQualifier && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onPlayQualifier("tournament"),
						className: "min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Swords, { className: "w-4 h-4" }), "Play League Qualifier Match"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onPlayQualifier("boss"),
						className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-3.5 h-3.5 text-amber-500" }), "Boss Arena Qualifier"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 md:grid-cols-3 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4 space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "w-3.5 h-3.5 text-indigo-500" }), "Your School Standing"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-base font-bold text-slate-900 dark:text-white truncate",
								children: [
									"#",
									userSchoolRank,
									" · ",
									userSchoolStanding?.schoolName
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-semibold tabular-nums flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: DIVISION_STYLE[userSchoolStanding?.division || "Bronze"],
										children: [userSchoolStanding?.division, " Division"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-400",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-slate-600 dark:text-slate-300",
										children: [userSchoolStanding?.leaguePoints.toLocaleString(), " LP"]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4 space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-3.5 h-3.5 text-emerald-500" }), "Your Class Division"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-base font-bold text-slate-900 dark:text-white truncate",
								children: [
									"#",
									userClassRank,
									" · ",
									userClassStanding?.classLabel
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-semibold tabular-nums flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: DIVISION_STYLE[userClassStanding?.division || "Bronze"],
										children: [userClassStanding?.division, " Division"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-400",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-slate-600 dark:text-slate-300",
										children: [userClassStanding?.weeklyXp.toLocaleString(), " Weekly XP"]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-slate-500 dark:text-slate-400 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-3.5 h-3.5 text-sky-500" }), "Promotion Tracker"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `font-bold ${DIVISION_STYLE[divisionProgress.currentTier]}`,
									children: divisionProgress.currentTier
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 transition-all",
									style: { width: `${divisionProgress.progressPct}%` }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-slate-500 dark:text-slate-400 tabular-nums",
								children: divisionProgress.nextTier ? `${divisionProgress.pointsToNext.toLocaleString()} LP needed for ${divisionProgress.nextTier} Division` : "Top Grandmaster Division unlocked!"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setLeagueTab("schools"),
						className: `min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${leagueTab === "schools" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
						children: "School-vs-School Premier League"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setLeagueTab("classes"),
						className: `min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${leagueTab === "classes" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
						children: "Class-vs-Class Division"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "w-3.5 h-3.5 text-amber-500" }), "Weekly League Points = Weekly XP + 15% Total XP + Active Scholars"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800",
				children: leagueTab === "schools" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left border-collapse text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Rank"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold",
								children: "School & Board"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Division"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Scholars"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Avg Level"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold text-right whitespace-nowrap",
								children: "Weekly XP"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold text-right whitespace-nowrap",
								children: "League Points"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y divide-slate-200 dark:divide-slate-800",
						children: schoolStandings.map((row, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: row.isUserSchool ? "bg-indigo-500/10 dark:bg-indigo-500/15 font-medium" : "hover:bg-slate-50/70 dark:hover:bg-slate-800/30",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-3 font-bold tabular-nums text-slate-900 dark:text-white",
									children: ["#", idx + 1]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-semibold text-slate-900 dark:text-white flex flex-wrap items-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.schoolName }),
											row.isUserSchool && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-semibold text-indigo-600 dark:text-indigo-300",
												children: "· Your School"
											}),
											row.isBenchmark && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-slate-500 dark:text-slate-400",
												children: "· Regional Rival"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: row.board
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `py-3 px-3 font-bold whitespace-nowrap ${DIVISION_STYLE[row.division]}`,
									children: row.division
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-3 px-3 tabular-nums text-slate-700 dark:text-slate-300",
									children: row.scholarsCount
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-3 tabular-nums text-slate-700 dark:text-slate-300",
									children: ["Lv.", row.avgLevel]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-3 text-right tabular-nums text-slate-700 dark:text-slate-300",
									children: [row.weeklyXp.toLocaleString(), " XP"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-3 text-right font-bold tabular-nums text-indigo-600 dark:text-indigo-300",
									children: [row.leaguePoints.toLocaleString(), " LP"]
								})
							]
						}, row.id))
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left border-collapse text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Rank"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold",
								children: "Class & Section"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Division"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Scholars"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Avg Level"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold text-right whitespace-nowrap",
								children: "Weekly XP"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold text-right whitespace-nowrap",
								children: "League Points"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y divide-slate-200 dark:divide-slate-800",
						children: classStandings.map((row, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: row.isUserClass ? "bg-emerald-500/10 dark:bg-emerald-500/15 font-medium" : "hover:bg-slate-50/70 dark:hover:bg-slate-800/30",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-3 font-bold tabular-nums text-slate-900 dark:text-white",
									children: ["#", idx + 1]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-semibold text-slate-900 dark:text-white flex flex-wrap items-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.classLabel }),
											row.isUserClass && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-semibold text-emerald-600 dark:text-emerald-300",
												children: "· Your Class"
											}),
											row.isBenchmark && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-slate-500 dark:text-slate-400",
												children: "· Peer Division"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: row.schoolLabel
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `py-3 px-3 font-bold whitespace-nowrap ${DIVISION_STYLE[row.division]}`,
									children: row.division
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-3 px-3 tabular-nums text-slate-700 dark:text-slate-300",
									children: row.scholarsCount
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-3 tabular-nums text-slate-700 dark:text-slate-300",
									children: ["Lv.", row.avgLevel]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-3 text-right tabular-nums text-slate-700 dark:text-slate-300",
									children: [row.weeklyXp.toLocaleString(), " XP"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-3 text-right font-bold tabular-nums text-emerald-600 dark:text-emerald-300",
									children: [row.leaguePoints.toLocaleString(), " LP"]
								})
							]
						}, row.id))
					})]
				})
			})
		]
	});
};
// src/lib/chatMedia.ts
var MAX_IMAGE_RAW_BYTES = 5242880;
var MAX_DOCUMENT_RAW_BYTES = 5242880;
var MAX_VOICE_RAW_BYTES = 3145728;
var ALLOWED_IMAGE_MIMES = /* @__PURE__ */ new Set([
	"image/jpeg",
	"image/jpg",
	"image/png",
	"image/webp",
	"image/gif"
]);
var ALLOWED_DOC_MIMES = /* @__PURE__ */ new Set([
	"application/pdf",
	"text/plain",
	"application/msword",
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
	"application/vnd.ms-powerpoint",
	"application/vnd.openxmlformats-officedocument.presentationml.presentation",
	"application/vnd.ms-excel",
	"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
]);
var ALLOWED_DOC_EXTENSIONS = /* @__PURE__ */ new Set([
	".pdf",
	".txt",
	".doc",
	".docx",
	".ppt",
	".pptx",
	".xls",
	".xlsx"
]);
var ALLOWED_VOICE_MIMES = /* @__PURE__ */ new Set([
	"audio/webm",
	"audio/ogg",
	"audio/mp4",
	"audio/mpeg",
	"audio/wav",
	"audio/x-m4a",
	"audio/aac"
]);
/**
* Canonical YYYY-MM-DD session date derived from explicit sessionDate or Firestore/ISO timestamp.
* Uses local calendar date consistently so daily refreshes align with the student's day.
*/
function getChatSessionDate(rawCreatedAt, explicitSessionDate) {
	if (explicitSessionDate && /^\d{4}-\d{2}-\d{2}$/.test(explicitSessionDate)) return explicitSessionDate;
	const toLocalDateStr = (d) => {
		return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
	};
	if (rawCreatedAt && typeof rawCreatedAt === "object" && "toDate" in rawCreatedAt && typeof rawCreatedAt.toDate === "function") return toLocalDateStr(rawCreatedAt.toDate());
	if (typeof rawCreatedAt === "string" || typeof rawCreatedAt === "number") {
		const parsed = new Date(rawCreatedAt);
		if (!Number.isNaN(parsed.getTime())) return toLocalDateStr(parsed);
	}
	return toLocalDateStr(/* @__PURE__ */ new Date());
}
function formatSessionDateHeading(sessionDate, todayDate) {
	if (sessionDate === todayDate) return `Today · ${sessionDate}`;
	const parsed = /* @__PURE__ */ new Date(`${sessionDate}T12:00:00`);
	if (!Number.isNaN(parsed.getTime())) return `${parsed.toLocaleDateString(void 0, {
		weekday: "short",
		month: "short",
		day: "numeric",
		year: "numeric"
	})} (${sessionDate})`;
	return sessionDate;
}
/**
* Validates URLs strictly to http: or https:, blocking javascript:, data:, vbscript:, file:, etc.
*/
function validateSafeExternalUrl(rawUrl) {
	const trimmed = rawUrl.trim();
	if (!trimmed) return {
		valid: false,
		reason: "Empty URL"
	};
	const lower = trimmed.toLowerCase();
	if (lower.startsWith("javascript:") || lower.startsWith("data:") || lower.startsWith("vbscript:") || lower.startsWith("file:") || lower.startsWith("blob:")) return {
		valid: false,
		reason: "Unsafe link protocol blocked for student safety."
	};
	const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
	try {
		const urlObj = new URL(candidate);
		if (urlObj.protocol !== "http:" && urlObj.protocol !== "https:") return {
			valid: false,
			reason: "Only http:// and https:// website links are supported."
		};
		if (!urlObj.hostname || !urlObj.hostname.includes(".")) return {
			valid: false,
			reason: "Enter a complete website domain (e.g. https://ncert.nic.in)."
		};
		return {
			valid: true,
			normalized: urlObj.toString(),
			hostname: urlObj.hostname.replace(/^www\./i, "")
		};
	} catch {
		return {
			valid: false,
			reason: "Invalid URL format."
		};
	}
}
function extractSafeLinks(text) {
	if (!text) return [];
	const matches = text.match(/\bhttps?:\/\/[^\s<>()"'`]+/gi) || [];
	const seen = /* @__PURE__ */ new Set();
	const previews = [];
	for (const raw of matches) {
		const checked = validateSafeExternalUrl(raw.replace(/[.,;!?]+$/, ""));
		if (checked.valid && checked.normalized && checked.hostname && !seen.has(checked.normalized)) {
			seen.add(checked.normalized);
			previews.push({
				url: checked.normalized,
				hostname: checked.hostname,
				title: checked.hostname
			});
		}
	}
	return previews;
}
function formatBytes(bytes) {
	if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / 1048576).toFixed(2)} MB`;
}
function formatDurationSeconds(sec) {
	const s = Math.max(0, Math.round(sec || 0));
	const m = Math.floor(s / 60);
	const rem = s % 60;
	return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}
function validateChatFile(file, kind) {
	const nameLower = (file.name || "").toLowerCase();
	const mimeLower = (file.type || "").toLowerCase().split(";")[0].trim();
	if (kind === "image") {
		if (file.size > 5242880) return {
			valid: false,
			error: `Image exceeds ${formatBytes(MAX_IMAGE_RAW_BYTES)} limit.`
		};
		if (mimeLower && !ALLOWED_IMAGE_MIMES.has(mimeLower)) return {
			valid: false,
			error: "Unsupported image format. Use JPEG, PNG, WebP, or GIF."
		};
		return { valid: true };
	}
	if (kind === "document") {
		if (file.size > 5242880) return {
			valid: false,
			error: `Document exceeds ${formatBytes(MAX_DOCUMENT_RAW_BYTES)} limit.`
		};
		const extMatch = Array.from(ALLOWED_DOC_EXTENSIONS).some((ext) => nameLower.endsWith(ext));
		const mimeMatch = Boolean(mimeLower && ALLOWED_DOC_MIMES.has(mimeLower));
		if (!extMatch && !mimeMatch) return {
			valid: false,
			error: "Unsupported file type. Allowed: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, TXT."
		};
		return { valid: true };
	}
	if (file.size > 3145728) return {
		valid: false,
		error: `Voice recording exceeds ${formatBytes(MAX_VOICE_RAW_BYTES)} limit.`
	};
	if (mimeLower && !ALLOWED_VOICE_MIMES.has(mimeLower) && !mimeLower.startsWith("audio/")) return {
		valid: false,
		error: "Unsupported audio recording format."
	};
	return { valid: true };
}
function blobToDataUrl(blob) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result || ""));
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Failed to read attachment bytes."));
		reader.readAsDataURL(blob);
	});
}
async function compressChatImageBlob(file) {
	if (file.type === "image/gif" && file.size <= 16e4) return file;
	const srcUrl = URL.createObjectURL(file);
	try {
		const img = await new Promise((resolve, reject) => {
			const el = new Image();
			el.onload = () => resolve(el);
			el.onerror = () => reject(/* @__PURE__ */ new Error("Unable to decode image file."));
			el.src = srcUrl;
		});
		const scale = Math.min(1, 960 / Math.max(img.width || 1, img.height || 1));
		const w = Math.max(1, Math.round((img.width || 640) * scale));
		const h = Math.max(1, Math.round((img.height || 480) * scale));
		const canvas = document.createElement("canvas");
		canvas.width = w;
		canvas.height = h;
		const ctx = canvas.getContext("2d");
		if (!ctx) return file;
		ctx.drawImage(img, 0, 0, w, h);
		let quality = .78;
		for (let attempt = 0; attempt < 4; attempt++) {
			const out = await new Promise((res) => canvas.toBlob(res, "image/jpeg", quality));
			if (out && out.size <= 145e3) return out;
			quality -= .16;
		}
		return await new Promise((res) => canvas.toBlob(res, "image/jpeg", .45)) || file;
	} finally {
		URL.revokeObjectURL(srcUrl);
	}
}
async function prepareAndUploadChatMedia(params) {
	const { file, uid, scopeId, kind, isDemoMode, durationSec, onProgress } = params;
	const check = validateChatFile(file, kind);
	if (!check.valid) throw new Error(check.error || "Invalid attachment.");
	onProgress?.(10);
	const uploadBlob = kind === "image" ? await compressChatImageBlob(file) : file;
	const cleanName = (file.name || `${kind}_${Date.now()}`).replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 96);
	const attId = `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
	const mimeType = (uploadBlob.type || file.type || (kind === "voice" ? "audio/webm" : "application/octet-stream")).split(";")[0];
	if (isDemoMode) {
		onProgress?.(60);
		const dataUrl = await blobToDataUrl(uploadBlob);
		onProgress?.(100);
		return {
			id: attId,
			name: cleanName,
			mimeType,
			sizeBytes: uploadBlob.size,
			inlineDataUrl: dataUrl,
			...typeof durationSec === "number" ? { durationSec: Math.max(1, Math.round(durationSec)) } : {}
		};
	}
	const storagePath = `chatMedia/${uid}/${scopeId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64)}/${attId}_${cleanName}`;
	const storageRef = ref(storage, storagePath);
	try {
		const downloadUrl = await new Promise((resolve, reject) => {
			const task = uploadBytesResumable(storageRef, uploadBlob, { contentType: mimeType });
			const timeoutId = window.setTimeout(() => {
				try {
					task.cancel();
				} catch {}
				reject(/* @__PURE__ */ new Error("Storage upload timed out."));
			}, 15e3);
			task.on("state_changed", (snapshot) => {
				if (snapshot.totalBytes > 0) {
					const pct = Math.min(95, Math.max(15, Math.round(snapshot.bytesTransferred / snapshot.totalBytes * 90) + 10));
					onProgress?.(pct);
				}
			}, (err) => {
				window.clearTimeout(timeoutId);
				reject(err);
			}, async () => {
				window.clearTimeout(timeoutId);
				try {
					resolve(await getDownloadURL(task.snapshot.ref));
				} catch (urlErr) {
					reject(urlErr);
				}
			});
		});
		onProgress?.(100);
		return {
			id: attId,
			name: cleanName,
			mimeType,
			sizeBytes: uploadBlob.size,
			storageUrl: downloadUrl,
			storagePath,
			...typeof durationSec === "number" ? { durationSec: Math.max(1, Math.round(durationSec)) } : {}
		};
	} catch {
		const dataUrl = await blobToDataUrl(uploadBlob);
		if (dataUrl.length <= 26e4) {
			onProgress?.(100);
			return {
				id: attId,
				name: cleanName,
				mimeType,
				sizeBytes: uploadBlob.size,
				inlineDataUrl: dataUrl,
				...typeof durationSec === "number" ? { durationSec: Math.max(1, Math.round(durationSec)) } : {}
			};
		}
		throw new Error(`File "${cleanName}" (${formatBytes(uploadBlob.size)}) requires Firebase Cloud Storage (Blaze plan) or must be under 190 KB on the free Spark tier.`);
	}
}
// src/lib/savedItemsService.ts
function buildSavedItemId(uid, sourceMessageId, category) {
	return `sav_${category}_${sourceMessageId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80)}`.slice(0, 120);
}
function inferSavedCategoryFromMessage(msg) {
	if (msg.messageType === "image" || msg.attachment?.mimeType?.startsWith("image/")) return "photos";
	if (msg.messageType === "voice" || msg.attachment?.mimeType?.startsWith("audio/")) return "voice";
	if (msg.messageType === "pdf" || msg.messageType === "document" || msg.attachment) return "documents";
	if (msg.messageType === "link" || msg.linkPreview?.url) return "links";
	if (extractSafeLinks(msg.text || "").length > 0) return "links";
	return null;
}
function buildSavedItemFromGroupMessage(uid, scope, roomId, msg) {
	const category = inferSavedCategoryFromMessage(msg);
	if (!category) return null;
	const links = extractSafeLinks(msg.text || "");
	const linkUrl = msg.linkPreview?.url || links[0]?.url;
	return {
		id: buildSavedItemId(uid, msg.id, category),
		uid,
		category,
		sourceScope: scope,
		sourceRoomOrChatId: roomId,
		sourceMessageId: msg.id,
		sessionDate: getChatSessionDate(msg.createdAt, msg.sessionDate),
		senderId: msg.authorId,
		senderName: msg.authorName,
		text: (msg.text || "").slice(0, 1e3),
		...linkUrl ? { linkUrl: linkUrl.slice(0, 500) } : {},
		...msg.attachment ? { attachment: msg.attachment } : {},
		...msg.conceptTag ? { conceptTag: msg.conceptTag } : {},
		savedAtMs: Date.now()
	};
}
function buildSavedItemFromDirectMessage(uid, chatId, peerUid, peerName, msg) {
	const category = inferSavedCategoryFromMessage(msg);
	if (!category) return null;
	const links = extractSafeLinks(msg.text || "");
	const linkUrl = msg.linkPreview?.url || links[0]?.url;
	return {
		id: buildSavedItemId(uid, msg.id, category),
		uid,
		category,
		sourceScope: "direct",
		sourceRoomOrChatId: chatId,
		sourceMessageId: msg.id,
		peerUid,
		peerName,
		sessionDate: getChatSessionDate(msg.createdAt, msg.sessionDate),
		senderId: msg.senderId,
		senderName: msg.senderName,
		text: (msg.text || "").slice(0, 1e3),
		...linkUrl ? { linkUrl: linkUrl.slice(0, 500) } : {},
		...msg.attachment ? { attachment: msg.attachment } : {},
		...msg.conceptTag ? { conceptTag: msg.conceptTag } : {},
		savedAtMs: Date.now()
	};
}
function subscribeToSavedChatItems(uid, onItems) {
	const path = `users/${uid}/savedChatItems`;
	const q = query(collection(db, "users", uid, "savedChatItems"), where("uid", "==", uid), limit(200));
	return onSnapshot(q, (snap) => {
		onItems(snap.docs.map((d) => ({
			id: d.id,
			...d.data()
		})).sort((a, b) => (b.savedAtMs || 0) - (a.savedAtMs || 0)));
	}, (error) => {
		handleFirestoreError(error, OperationType.LIST, path);
	});
}
async function saveChatItemToFirestore(uid, item) {
	const path = `users/${uid}/savedChatItems/${item.id}`;
	try {
		await setDoc(doc(db, "users", uid, "savedChatItems", item.id), {
			...item,
			uid,
			createdAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function removeSavedChatItemFromFirestore(uid, itemId) {
	const path = `users/${uid}/savedChatItems/${itemId}`;
	try {
		await deleteDoc(doc(db, "users", uid, "savedChatItems", itemId));
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, path);
	}
}
function subscribeToBlockedPeers(uid, onBlocked) {
	const path = `users/${uid}/blockedPeers`;
	const q = query(collection(db, "users", uid, "blockedPeers"), where("uid", "==", uid), limit(100));
	return onSnapshot(q, (snap) => {
		onBlocked(snap.docs.map((d) => d.data()));
	}, (error) => {
		handleFirestoreError(error, OperationType.LIST, path);
	});
}
async function blockPeerInFirestore(uid, peerUid, peerName) {
	const cleanPeer = peerUid.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 128);
	const path = `users/${uid}/blockedPeers/${cleanPeer}`;
	try {
		await setDoc(doc(db, "users", uid, "blockedPeers", cleanPeer), {
			uid,
			peerUid,
			peerName: peerName.slice(0, 80),
			blockedAtMs: Date.now(),
			createdAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function unblockPeerInFirestore(uid, peerUid) {
	const cleanPeer = peerUid.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 128);
	const path = `users/${uid}/blockedPeers/${cleanPeer}`;
	try {
		await deleteDoc(doc(db, "users", uid, "blockedPeers", cleanPeer));
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, path);
	}
}
async function submitChatReportToFirestore(reporterProfile, payload) {
	const reportId = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
	const path = `chatReports/${reportId}`;
	try {
		await setDoc(doc(db, "chatReports", reportId), {
			id: reportId,
			reporterUid: reporterProfile.uid,
			reporterName: (reporterProfile.nickname || reporterProfile.displayName).slice(0, 80),
			reportedUid: payload.reportedUid,
			reportedName: payload.reportedName.slice(0, 80),
			sourceScope: payload.sourceScope,
			roomOrChatId: payload.roomOrChatId.slice(0, 128),
			messageId: payload.messageId.slice(0, 128),
			reason: payload.reason,
			...payload.details ? { details: payload.details.trim().slice(0, 500) } : {},
			messageExcerpt: (payload.messageExcerpt || "[attachment]").slice(0, 200),
			status: "open",
			createdAt: serverTimestamp()
		});
		return reportId;
	} catch (error) {
		handleFirestoreError(error, OperationType.CREATE, path);
	}
}
// src/components/chat/ChatMessageBubble.tsx
function renderTextWithSafeLinks(text, isMe, onOpenExternalUrl) {
	const links = extractSafeLinks(text);
	if (links.length === 0) return text;
	return text.split(/(\bhttps?:\/\/[^\s<>()"'`]+)/gi).map((part, idx) => {
		const matched = links.find((l) => part.startsWith(l.url) || part.replace(/[.,;!?]+$/, "") === l.url);
		if (matched) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: () => onOpenExternalUrl(matched.url),
			className: `underline font-medium break-all text-left cursor-pointer ${isMe ? "text-white hover:text-indigo-100" : "text-indigo-600 dark:text-indigo-300 hover:text-indigo-500"}`,
			children: part
		}, idx);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: part }, idx);
	});
}
var ChatMessageBubble = ({ message, isMe, isOnline, isDirect, isSaved, isHighlighted, isDemoMode, onToggleSave, onDelete, onReport, onBlockPeer, onOpenExternalUrl, onPreviewImage }) => {
	const [copied, setCopied] = (0, import_react.useState)(false);
	const mediaUrl = message.attachment?.storageUrl || message.attachment?.inlineDataUrl;
	const detectedLinks = extractSafeLinks(message.text);
	const primaryLink = message.linkPreview || detectedLinks[0];
	const saveableCategory = inferSavedCategoryFromMessage({
		messageType: message.messageType,
		attachment: message.attachment,
		linkPreview: message.linkPreview,
		text: message.text
	});
	const handleCopy = async () => {
		const payload = primaryLink?.url || message.text || message.attachment?.name || "";
		if (!payload || typeof navigator === "undefined" || !navigator.clipboard) return;
		try {
			await navigator.clipboard.writeText(payload);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1600);
		} catch {}
	};
	const bubbleColors = isMe ? isDirect ? "bg-emerald-600 text-white" : "bg-indigo-600 text-white" : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		id: `chat-msg-${message.id}`,
		className: `flex items-end gap-2 sm:gap-2.5 rounded-2xl p-1 transition-colors ${isMe ? "flex-row-reverse" : "flex-row"} ${isHighlighted ? "ring-2 ring-amber-400 bg-amber-400/15" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
			name: message.senderName,
			avatarDataUrl: message.senderAvatarUrl,
			avatarConfig: message.senderAvatarConfig,
			size: "sm",
			isOnline
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `max-w-[85%] sm:max-w-[78%] rounded-2xl px-3.5 py-2.5 text-xs space-y-2 ${bubbleColors}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `flex items-center justify-between gap-3 text-[10px] ${isMe ? isDirect ? "text-emerald-100" : "text-indigo-100" : "text-slate-400"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-semibold truncate",
						children: [isMe ? `${message.senderName} (You)` : message.senderName, message.sectionLabel ? ` · Sec ${message.sectionLabel}` : ""]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1 shrink-0 tabular-nums",
						children: [message.timeLabel, isMe && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							message.deliveryStatus === "sending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }),
							message.deliveryStatus === "sent" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3" }),
							(!message.deliveryStatus || message.deliveryStatus === "delivered") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, { className: "w-3 h-3" })
						] })]
					})]
				}),
				message.conceptTag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${isMe ? isDirect ? "bg-emerald-700/80 text-white" : "bg-indigo-700/80 text-white" : "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, { className: "w-2.5 h-2.5" }), message.conceptTag]
				}),
				(message.messageType === "image" || message.attachment?.mimeType?.startsWith("image/")) && mediaUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onPreviewImage(mediaUrl, message.attachment?.name || "Shared photo"),
						className: "block w-full overflow-hidden rounded-xl border border-black/10 dark:border-white/15 cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: mediaUrl,
							alt: message.attachment?.name || "Chat photo",
							className: "max-h-64 w-full object-cover"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-[10px] opacity-85",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: message.attachment?.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: mediaUrl,
							download: message.attachment?.name || "photo.jpg",
							className: "inline-flex items-center gap-1 font-semibold hover:underline shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3 h-3" }), "Download"]
						})]
					})]
				}),
				(message.messageType === "voice" || message.attachment?.mimeType?.startsWith("audio/")) && message.attachment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `rounded-xl p-2.5 space-y-1.5 ${isMe ? "bg-black/20" : "bg-slate-100 dark:bg-slate-900"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-[11px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 font-semibold",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-3.5 h-3.5" }),
								"Voice Message · ",
								formatDurationSeconds(message.attachment.durationSec)
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "opacity-80 tabular-nums",
							children: formatBytes(message.attachment.sizeBytes)
						})]
					}), mediaUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
						controls: true,
						preload: "metadata",
						src: mediaUrl,
						className: "w-full h-9"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] opacity-80",
						children: "Audio stream unavailable."
					})]
				}),
				(message.messageType === "pdf" || message.messageType === "document" || message.attachment && !message.attachment.mimeType.startsWith("image/") && !message.attachment.mimeType.startsWith("audio/")) && message.attachment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `rounded-xl p-2.5 flex items-center justify-between gap-2.5 ${isMe ? "bg-black/20" : "bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-5 h-5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-semibold truncate",
								children: message.attachment.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[10px] opacity-80",
								children: [
									message.attachment.mimeType === "application/pdf" ? "PDF Document" : "Document",
									" ·",
									" ",
									formatBytes(message.attachment.sizeBytes)
								]
							})]
						})]
					}), mediaUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: mediaUrl,
						download: message.attachment.name,
						target: "_blank",
						rel: "noreferrer",
						className: `px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 ${isMe ? "bg-white text-slate-900" : "bg-indigo-600 text-white"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3 h-3" }), "Open"]
					})]
				}),
				message.text && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs leading-relaxed whitespace-pre-wrap break-words",
					children: renderTextWithSafeLinks(message.text, isMe, onOpenExternalUrl)
				}),
				primaryLink && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onOpenExternalUrl(primaryLink.url),
					className: `w-full text-left rounded-xl p-2 flex items-center justify-between gap-2 cursor-pointer transition-colors ${isMe ? "bg-black/20 hover:bg-black/30 text-white" : "bg-slate-100 dark:bg-slate-900 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] font-semibold truncate",
							children: primaryLink.hostname
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] opacity-80 truncate",
							children: primaryLink.url
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5 shrink-0" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `flex flex-wrap items-center gap-2 pt-1 text-[10px] border-t ${isMe ? "border-white/20 text-white/90" : "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"}`,
					children: [
						saveableCategory && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onToggleSave,
							className: `inline-flex items-center gap-1 font-semibold cursor-pointer hover:underline ${isSaved ? isMe ? "text-amber-200" : "text-indigo-600 dark:text-indigo-300" : ""}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: `w-3 h-3 ${isSaved ? "fill-current" : ""}` }), isSaved ? "Saved" : "Save"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void handleCopy(),
							className: "inline-flex items-center gap-1 font-medium cursor-pointer hover:underline",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3 h-3" }), copied ? "Copied" : "Copy"]
						}),
						isMe && onDelete && !isDemoMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onDelete,
							className: "inline-flex items-center gap-1 font-medium cursor-pointer hover:underline ml-auto",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3" }), "Delete"]
						}),
						!isMe && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-2.5 ml-auto",
							children: [onReport && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onReport,
								className: "inline-flex items-center gap-1 font-medium hover:text-amber-600 dark:hover:text-amber-300 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-3 h-3" }), "Report"]
							}), onBlockPeer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onBlockPeer,
								className: "inline-flex items-center gap-1 font-medium hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "w-3 h-3" }), "Block"]
							})]
						})
					]
				})
			]
		})]
	});
};
// src/components/chat/ChatModals.tsx
var ExternalLinkModal = ({ url, onClose }) => {
	if (!url) return null;
	let hostname = url;
	try {
		hostname = new URL(url).hostname;
	} catch {}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 shrink-0" }), "Leaving Study Sphere"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close warning",
						className: "p-1 text-slate-400 hover:text-slate-600 cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
					children: [
						"You are opening an external website shared in chat. Study Sphere is not responsible for third-party content on",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-slate-900 dark:text-white",
							children: hostname
						}),
						". Never share passwords or personal details externally."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-[11px] font-mono break-all text-slate-700 dark:text-slate-300",
					children: url
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-end gap-2 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer",
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: url,
						target: "_blank",
						rel: "noopener noreferrer",
						onClick: onClose,
						className: "min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5",
						children: ["Open Website", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5" })]
					})]
				})
			]
		})
	});
};
var ImageLightboxModal = ({ image, onClose }) => {
	if (!image) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[70] flex flex-col bg-slate-950/90 p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3 text-white pb-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs font-semibold truncate",
				children: image.title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: image.url,
					download: image.title || "study-sphere-photo.jpg",
					className: "min-h-[40px] px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Download"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close preview",
					className: "min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex-1 flex items-center justify-center overflow-hidden",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: image.url,
				alt: image.title,
				className: "max-w-full max-h-full object-contain rounded-xl"
			})
		})]
	});
};
var ReportMessageModal = ({ target, submitting, onClose, onSubmit }) => {
	const [reason, setReason] = (0, import_react.useState)("inappropriate_media");
	const [details, setDetails] = (0, import_react.useState)("");
	if (!target) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: (e) => {
				e.preventDefault();
				onSubmit(reason, details);
			},
			className: "w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-4 h-4 shrink-0" }),
							"Report Message from ",
							target.reportedName
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "p-1 text-slate-400 hover:text-slate-600 cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 line-clamp-2",
					children: [
						"“",
						target.excerpt,
						"”"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-200",
						children: "Reason"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: reason,
						onChange: (e) => setReason(e.target.value),
						className: "w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "spam",
								children: "Spam or unrelated advertising"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "harassment",
								children: "Harassment, bullying, or disrespectful language"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "inappropriate_media",
								children: "Inappropriate photo, audio, link, or file"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "academic_dishonesty",
								children: "Cheating / exam leak / unsafe link"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "other",
								children: "Other safety concern"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-xs font-medium text-slate-700 dark:text-slate-200",
						children: "Optional note for safety review"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						rows: 3,
						maxLength: 500,
						value: details,
						onChange: (e) => setDetails(e.target.value),
						placeholder: "Describe why this message should be reviewed...",
						className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer",
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: submitting,
						className: "min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-60",
						children: submitting ? "Submitting..." : "Submit Report"
					})]
				})
			]
		})
	});
};
var BlockedPeersModal = ({ open, blockedPeers, onClose, onUnblock }) => {
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-2xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-slate-900 dark:text-white font-semibold text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "w-4 h-4 text-rose-500" }),
						"Blocked Users (",
						blockedPeers.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "p-1 text-slate-400 hover:text-slate-600 cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), blockedPeers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "py-6 text-center space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-7 h-7 text-emerald-500 mx-auto" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-600 dark:text-slate-300",
					children: "You have not blocked any classmates."
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-slate-200 dark:divide-slate-800 max-h-72 overflow-y-auto",
				children: blockedPeers.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-2.5 flex items-center justify-between gap-3 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-slate-800 dark:text-slate-100",
						children: b.peerName
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => void onUnblock(b.peerUid),
						className: "min-h-[34px] px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer",
						children: "Unblock"
					})]
				}, b.peerUid))
			})]
		})
	});
};
// src/components/chat/SavedItemsDrawer.tsx
var CATEGORIES = [
	{
		id: "links",
		label: "Saved Links",
		emptyText: "No saved website links yet. Click Save on any chat message containing a study link.",
		Icon: Link2
	},
	{
		id: "photos",
		label: "Saved Photos",
		emptyText: "No saved photos yet. Bookmark diagrams, notes photos, or textbook snapshots from chat.",
		Icon: Image$1
	},
	{
		id: "documents",
		label: "Saved Documents",
		emptyText: "No saved PDFs or documents yet. Bookmark shared study sheets or question papers.",
		Icon: FileText
	},
	{
		id: "voice",
		label: "Saved Voice Messages",
		emptyText: "No saved voice messages yet. Bookmark helpful audio explanations from classmates.",
		Icon: Mic
	}
];
var SavedItemsDrawer = ({ open, items, onClose, onJumpToMessage, onRemoveItem, onOpenExternalUrl, onPreviewImage }) => {
	const [activeCategory, setActiveCategory] = (0, import_react.useState)("links");
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const counts = (0, import_react.useMemo)(() => {
		const map = {
			links: 0,
			photos: 0,
			documents: 0,
			voice: 0
		};
		for (const item of items) map[item.category] = (map[item.category] || 0) + 1;
		return map;
	}, [items]);
	const filtered = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		return items.filter((item) => {
			if (item.category !== activeCategory) return false;
			if (!q) return true;
			return item.senderName.toLowerCase().includes(q) || item.sessionDate.toLowerCase().includes(q) || item.text.toLowerCase().includes(q) || (item.linkUrl || "").toLowerCase().includes(q) || (item.attachment?.name || "").toLowerCase().includes(q) || (item.conceptTag || "").toLowerCase().includes(q);
		});
	}, [
		items,
		activeCategory,
		searchQuery
	]);
	if (!open) return null;
	const activeMeta = CATEGORIES.find((c) => c.id === activeCategory) || CATEGORIES[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[60] flex justify-end bg-slate-950/60 backdrop-blur-xs",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-xl h-[100dvh] bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "w-4 h-4 text-indigo-500" }),
							"Saved Chat Items (",
							items.length,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "Persists across daily chat refreshes. Removing a bookmark keeps the original chat message intact."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close Saved Items",
						className: "min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 sm:px-5 border-b border-slate-200 dark:border-slate-800 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 sm:grid-cols-4 gap-1.5",
						children: CATEGORIES.map(({ id, label, Icon }) => {
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveCategory(id),
								className: `min-h-[42px] px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${activeCategory === id ? "border-indigo-500 bg-indigo-600 text-white" : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-indigo-400"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5 shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: label.replace("Saved ", "")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "tabular-nums opacity-80",
										children: [
											"(",
											counts[id],
											")"
										]
									})
								]
							}, id);
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: searchQuery,
							onChange: (e) => setSearchQuery(e.target.value),
							placeholder: `Search ${activeMeta.label.toLowerCase()} by sender, date, or title...`,
							className: "w-full min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-xs"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto p-4 sm:p-5 space-y-3",
					children: filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-12 text-center space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(activeMeta.Icon, { className: "w-8 h-8 text-slate-400 mx-auto" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-slate-700 dark:text-slate-200",
								children: activeMeta.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto",
								children: activeMeta.emptyText
							})
						]
					}) : filtered.map((item) => {
						const mediaUrl = item.attachment?.storageUrl || item.attachment?.inlineDataUrl;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-3.5 space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-start justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-slate-800 dark:text-slate-100",
											children: item.senderName
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [" · ", item.sessionDate] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											" ",
											"·",
											" ",
											item.sourceScope === "direct" ? `1-to-1${item.peerName ? ` (${item.peerName})` : ""}` : item.sourceScope === "class" ? "Class Group" : "Section Group"
										] }),
										item.conceptTag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [" · ", item.conceptTag] })
									] })
								}),
								item.category === "links" && item.linkUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => onOpenExternalUrl(item.linkUrl),
									className: "w-full text-left rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/15 flex items-center justify-between gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate font-medium",
										children: item.linkUrl
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5 shrink-0" })]
								}),
								item.category === "photos" && mediaUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onPreviewImage(mediaUrl, item.attachment?.name || "Saved photo"),
									className: "block w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: mediaUrl,
										alt: item.attachment?.name || "Saved chat photo",
										className: "w-full max-h-48 object-cover"
									})
								}),
								item.category === "documents" && item.attachment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-800 dark:text-slate-100 truncate",
											children: item.attachment.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] text-slate-500",
											children: [
												item.attachment.mimeType,
												" · ",
												formatBytes(item.attachment.sizeBytes)
											]
										})]
									}), mediaUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: mediaUrl,
										download: item.attachment.name,
										target: "_blank",
										rel: "noreferrer",
										className: "min-h-[36px] px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0",
										children: "Open"
									})]
								}),
								item.category === "voice" && item.attachment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5 space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-[11px] text-slate-500",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Voice Note · ", formatDurationSeconds(item.attachment.durationSec)] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatBytes(item.attachment.sizeBytes) })]
									}), mediaUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
										controls: true,
										preload: "metadata",
										src: mediaUrl,
										className: "w-full h-9"
									})]
								}),
								item.text && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 dark:text-slate-300 line-clamp-2 break-words",
									children: item.text
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70 dark:border-slate-800/70",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onJumpToMessage(item),
										className: "min-h-[36px] px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-indigo-500/25 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { className: "w-3.5 h-3.5" }), "Open Original Message"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onRemoveItem(item.id),
										className: "min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 inline-flex items-center gap-1 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), "Remove Bookmark"]
									})]
								})
							]
						}, item.id);
					})
				})
			]
		})
	});
};
// src/components/views/RolePortalsSection.tsx
var ALL_CLASSES = [
	"6",
	"7",
	"8",
	"9",
	"10",
	"11",
	"12"
];
var SECTION_OPTIONS = [
	"A",
	"B",
	"C",
	"D"
];
var TeacherPortalPanel = ({ profile, isDemoMode, members, announcements, submissions, leaderboard, studentSummaries, onUpdateProfile, onApproveMember, onReviewSubmission, onAnnouncementPublished, onRefreshCommunity }) => {
	const isTeacherOrAdmin = profile.role === "teacher" || profile.role === "school_admin";
	const [selectedClasses, setSelectedClasses] = (0, import_react.useState)(() => profile.teachingClasses && profile.teachingClasses.length > 0 ? profile.teachingClasses : [profile.classLevel || "10"]);
	const [selectedSections, setSelectedSections] = (0, import_react.useState)(() => profile.teachingSections && profile.teachingSections.length > 0 ? profile.teachingSections : [profile.section || "A", "B"]);
	const [selectedSubjects, setSelectedSubjects] = (0, import_react.useState)(() => profile.teachingSubjects && profile.teachingSubjects.length > 0 ? profile.teachingSubjects : profile.subjects.slice(0, 4));
	const [savingClasses, setSavingClasses] = (0, import_react.useState)(false);
	const [filterClass, setFilterClass] = (0, import_react.useState)("all_taught");
	const [filterSection, setFilterSection] = (0, import_react.useState)("ALL");
	const [studentQuery, setStudentQuery] = (0, import_react.useState)("");
	const [expandedStudentUid, setExpandedStudentUid] = (0, import_react.useState)(null);
	const [annType, setAnnType] = (0, import_react.useState)("assignment");
	const [annClass, setAnnClass] = (0, import_react.useState)(() => selectedClasses[0] || profile.classLevel || "10");
	const [annSection, setAnnSection] = (0, import_react.useState)("ALL");
	const [annSubject, setAnnSubject] = (0, import_react.useState)(() => selectedSubjects[0] || profile.subjects[0] || "Science");
	const [annDueDate, setAnnDueDate] = (0, import_react.useState)("");
	const [annTitle, setAnnTitle] = (0, import_react.useState)("");
	const [annBody, setAnnBody] = (0, import_react.useState)("");
	const [publishingAnn, setPublishingAnn] = (0, import_react.useState)(false);
	const [marksDrafts, setMarksDrafts] = (0, import_react.useState)({});
	const [feedbackDrafts, setFeedbackDrafts] = (0, import_react.useState)({});
	const [savingSubId, setSavingSubId] = (0, import_react.useState)(null);
	const [actionNotice, setActionNotice] = (0, import_react.useState)(null);
	const subjectChoices = (0, import_react.useMemo)(() => {
		const primary = selectedClasses[0] || profile.classLevel || "10";
		return Array.from(/* @__PURE__ */ new Set([
			...getSubjectsForBoardAndClass(profile.board, primary),
			...profile.subjects,
			...selectedSubjects
		])).slice(0, 14);
	}, [
		profile.board,
		profile.classLevel,
		profile.subjects,
		selectedClasses,
		selectedSubjects
	]);
	const toggleClass = (cls) => {
		setSelectedClasses((prev) => {
			if (prev.includes(cls)) return prev.length > 1 ? prev.filter((c) => c !== cls) : prev;
			return [...prev, cls].sort((a, b) => Number(a) - Number(b));
		});
	};
	const toggleSection = (sec) => {
		setSelectedSections((prev) => {
			if (prev.includes(sec)) return prev.length > 1 ? prev.filter((s) => s !== sec) : prev;
			return [...prev, sec];
		});
	};
	const toggleSubject = (subj) => {
		setSelectedSubjects((prev) => prev.includes(subj) ? prev.length > 1 ? prev.filter((s) => s !== subj) : prev : [...prev, subj].slice(0, 14));
	};
	const handleSaveTeachingSetup = async () => {
		setSavingClasses(true);
		setActionNotice(null);
		try {
			await onUpdateProfile({
				teachingClasses: selectedClasses,
				teachingSections: selectedSections,
				teachingSubjects: selectedSubjects,
				classLevel: selectedClasses[0] || profile.classLevel
			});
			if (!selectedClasses.includes(annClass)) setAnnClass(selectedClasses[0] || "10");
			setActionNotice({
				tone: "info",
				text: `Saved teaching assignment: Classes ${selectedClasses.join(", ")} · Sections ${selectedSections.join(", ")} (${selectedSubjects.slice(0, 3).join(", ")}).`
			});
		} catch (err) {
			setActionNotice({
				tone: "error",
				text: err instanceof Error ? err.message : "Unable to save teaching classes."
			});
		} finally {
			setSavingClasses(false);
		}
	};
	const unifiedStudents = (0, import_react.useMemo)(() => {
		const byUid = /* @__PURE__ */ new Map();
		for (const s of studentSummaries) byUid.set(s.uid, s);
		const peerMap = new Map(leaderboard.map((p) => [p.uid, p]));
		for (const m of members) {
			if (m.role !== "student" || m.status !== "approved") continue;
			if (byUid.has(m.uid)) continue;
			const peer = peerMap.get(m.uid);
			byUid.set(m.uid, {
				uid: m.uid,
				displayName: m.displayName || peer?.displayName || "Student",
				nickname: peer?.nickname,
				avatarDataUrl: peer?.avatarDataUrl,
				avatarConfig: peer?.avatarConfig,
				schoolId: m.schoolId || profile.schoolId || "",
				schoolName: profile.schoolName,
				board: peer?.board || profile.board,
				classLevel: m.classLevel || peer?.classLevel || "10",
				section: m.section || peer?.section || "A",
				academicYear: m.academicYear || profile.academicYear,
				xp: peer?.xp ?? 0,
				level: peer?.level ?? 1,
				streakDays: peer?.streakDays ?? 0,
				syllabusCompletedCount: 0,
				syllabusTotalCount: 0,
				syllabusPct: 0,
				completedGoalsCount: 0,
				totalGoalsCount: 0,
				examsEvaluatedCount: 0,
				avgExamPercentage: 0,
				recentExams: [],
				subjectMastery: [],
				weakSubjects: [],
				weakConcepts: [],
				badgesCount: peer?.badgesCount ?? 0,
				parentConsent: true,
				teacherShareEnabled: true
			});
		}
		return Array.from(byUid.values()).sort((a, b) => {
			const clsDiff = Number(b.classLevel) - Number(a.classLevel);
			if (clsDiff !== 0) return clsDiff;
			return a.displayName.localeCompare(b.displayName);
		});
	}, [
		studentSummaries,
		members,
		leaderboard,
		profile
	]);
	const filteredStudents = (0, import_react.useMemo)(() => {
		const q = studentQuery.trim().toLowerCase();
		return unifiedStudents.filter((st) => {
			if (filterClass === "all_taught") {
				if (!selectedClasses.includes(st.classLevel)) return false;
			} else if (filterClass !== "ALL" && st.classLevel !== filterClass) return false;
			if (filterSection !== "ALL" && (st.section || "A").toUpperCase() !== filterSection) return false;
			if (q) {
				if (!`${st.displayName} ${st.nickname || ""} ${st.classLevel} ${st.section} ${st.weakSubjects.join(" ")}`.toLowerCase().includes(q)) return false;
			}
			return true;
		});
	}, [
		unifiedStudents,
		filterClass,
		filterSection,
		selectedClasses,
		studentQuery
	]);
	const pendingJoinRequests = (0, import_react.useMemo)(() => members.filter((m) => m.status === "pending" && (selectedClasses.includes(m.classLevel) || filterClass === "ALL")), [
		members,
		selectedClasses,
		filterClass
	]);
	const visibleSubmissions = (0, import_react.useMemo)(() => submissions.filter((s) => filterClass === "all_taught" ? selectedClasses.includes(s.classLevel) : filterClass === "ALL" || s.classLevel === filterClass), [
		submissions,
		filterClass,
		selectedClasses
	]);
	const kpis = (0, import_react.useMemo)(() => {
		const count = filteredStudents.length;
		const avgSyllabus = count > 0 ? Math.round(filteredStudents.reduce((a, s) => a + s.syllabusPct, 0) / count) : 0;
		const examStudents = filteredStudents.filter((s) => s.examsEvaluatedCount > 0);
		return {
			count,
			avgSyllabus,
			avgScore: examStudents.length > 0 ? Math.round(examStudents.reduce((a, s) => a + s.avgExamPercentage, 0) / examStudents.length) : 0,
			attentionCount: filteredStudents.filter((s) => s.weakSubjects.length > 0).length,
			pendingSubs: visibleSubmissions.filter((s) => s.status === "pending_review").length
		};
	}, [filteredStudents, visibleSubmissions]);
	const handlePublishTargetedAnnouncement = async (e) => {
		e.preventDefault();
		if (!annTitle.trim() || !annBody.trim()) {
			setActionNotice({
				tone: "error",
				text: "Enter both a title and clear instructions for your class."
			});
			return;
		}
		if (!isTeacherOrAdmin) {
			setActionNotice({
				tone: "error",
				text: isDemoMode ? "Switch to Teacher Preview above to publish classroom announcements." : "Publishing class announcements requires a Teacher account."
			});
			return;
		}
		if (isDemoMode) {
			setActionNotice({
				tone: "info",
				text: `Demo Preview: Published "${annTitle.trim()}" to Class ${annClass}${annSection === "ALL" ? " (All Sections)" : ` Section ${annSection}`}.`
			});
			setAnnTitle("");
			setAnnBody("");
			return;
		}
		if (!profile.schoolId) {
			setActionNotice({
				tone: "error",
				text: "Select or register your school in the All-India Schools Directory above before publishing."
			});
			return;
		}
		setPublishingAnn(true);
		setActionNotice(null);
		try {
			const targetSec = annSection === "ALL" ? "ALL" : annSection;
			await publishSchoolAnnouncement(profile.schoolId, {
				schoolId: profile.schoolId,
				title: annTitle.trim(),
				body: annBody.trim(),
				type: annType,
				subject: annSubject,
				classLevel: annClass,
				section: targetSec,
				dueDate: annDueDate || void 0,
				authorId: profile.uid,
				authorName: profile.displayName
			});
			onAnnouncementPublished?.({
				title: annTitle.trim(),
				body: annBody.trim(),
				type: annType,
				subject: annSubject,
				classLevel: annClass
			});
			setAnnTitle("");
			setAnnBody("");
			setActionNotice({
				tone: "info",
				text: `Published to Class ${annClass}${targetSec === "ALL" ? " (All Sections)" : ` Section ${targetSec}`}.`
			});
			await onRefreshCommunity();
		} catch (err) {
			setActionNotice({
				tone: "error",
				text: err instanceof Error ? err.message : "Unable to publish announcement right now."
			});
		} finally {
			setPublishingAnn(false);
		}
	};
	const handleExportCsv = () => {
		const headers = [
			"Student Name",
			"Class",
			"Section",
			"Level",
			"XP",
			"Streak Days",
			"Syllabus %",
			"Goals Done",
			"Total Goals",
			"Exam Avg %",
			"Weak Subjects"
		];
		const rows = filteredStudents.map((s) => [
			`"${s.displayName.replace(/"/g, "\"\"")}"`,
			s.classLevel,
			s.section || "A",
			String(s.level),
			String(s.xp),
			String(s.streakDays),
			String(s.syllabusPct),
			String(s.completedGoalsCount),
			String(s.totalGoalsCount),
			String(s.avgExamPercentage),
			`"${s.weakSubjects.join("; ").replace(/"/g, "\"\"")}"`
		]);
		const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `StudySphere_ClassProgress_${selectedClasses.join("-")}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraduationCap, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Teacher & Faculty Classroom Workspace" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5",
								children: "Select Classes Taught & Monitor Every Student"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1",
								children: "Choose the classes and sections you teach, inspect syllabus completion and test marks for every learner, grade submissions, and post targeted assignments."
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 shrink-0",
							children: [isDemoMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void onUpdateProfile({ role: isTeacherOrAdmin ? "student" : "teacher" }),
								className: `min-h-[38px] px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${isTeacherOrAdmin ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200" : "border-indigo-500 bg-indigo-600 text-white hover:bg-indigo-500"}`,
								children: isTeacherOrAdmin ? "Teacher Mode Active (Switch to Student)" : "Preview as Teacher Role"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleExportCsv,
								disabled: filteredStudents.length === 0,
								className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-40",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Export CSV"]
							})]
						})]
					}),
					!isTeacherOrAdmin && !isDemoMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-4 h-4 shrink-0 mt-0.5 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Your account is registered as ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: profile.role }),
							". Sign in with an account registered as ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Teacher" }),
							" to manage classroom rosters, approve requests, and inspect student progress summaries in your school."
						] })]
					}),
					actionNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "status",
						className: `rounded-xl border px-4 py-2.5 text-xs flex items-center justify-between gap-2 ${actionNotice.tone === "error" ? "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200" : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: actionNotice.text }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setActionNotice(null),
							className: "font-semibold hover:underline cursor-pointer shrink-0",
							children: "Dismiss"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-900/60 p-4 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-semibold text-slate-900 dark:text-white",
								children: "Which Classes, Sections & Subjects Do You Teach?"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] text-slate-500 dark:text-slate-400",
								children: [
									"School: ",
									profile.schoolName || "Select or Register a school above to load live classmates",
									" · Board: ",
									profile.board
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void handleSaveTeachingSetup(),
								disabled: savingClasses || !isTeacherOrAdmin && !isDemoMode,
								className: "min-h-[36px] px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-45",
								children: savingClasses ? "Saving..." : "Save Teaching Classes"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 lg:grid-cols-3 gap-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2",
									children: "Classes Taught (Pick 1–7)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-1.5",
									children: ALL_CLASSES.map((cls) => {
										const active = selectedClasses.includes(cls);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => toggleClass(cls),
											className: `min-h-[34px] px-3 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${active ? "border-indigo-500 bg-indigo-600 text-white" : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-indigo-400"}`,
											children: ["Class ", cls]
										}, cls);
									})
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2",
									children: "Sections"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-1.5",
									children: SECTION_OPTIONS.map((sec) => {
										const active = selectedSections.includes(sec);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => toggleSection(sec),
											className: `min-h-[34px] px-3 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${active ? "border-sky-500 bg-sky-600 text-white" : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-sky-400"}`,
											children: ["Sec ", sec]
										}, sec);
									})
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2",
									children: "Subjects Taught"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-1.5",
									children: subjectChoices.map((subj) => {
										const active = selectedSubjects.includes(subj);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => toggleSubject(subj),
											className: `px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${active ? "border-emerald-500 bg-emerald-600 text-white" : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-emerald-400"}`,
											children: subj
										}, subj);
									})
								})] })
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 sm:grid-cols-5 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/60 p-3.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400",
									children: "Students Tracked"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5",
									children: kpis.count
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/60 p-3.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400",
									children: "Avg Syllabus Done"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-2xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400 mt-0.5",
									children: [kpis.avgSyllabus, "%"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/60 p-3.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400",
									children: "Avg Test Score"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5",
									children: [kpis.avgScore, "%"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/60 p-3.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400",
									children: "Need Extra Support"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400 mt-0.5",
									children: kpis.attentionCount
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/60 p-3.5 col-span-2 sm:col-span-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400",
									children: "Pending Reviews"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400 mt-0.5",
									children: kpis.pendingSubs + pendingJoinRequests.length
								})]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col md:flex-row md:items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-display text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4 text-indigo-500" }), "Every Student Progress & Mastery Tracker"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "Filter by class, section, or student name. Click Inspect Report to view subject-level marks and weak concepts."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Filter students by class",
								value: filterClass,
								onChange: (e) => setFilterClass(e.target.value),
								className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: "all_taught",
										children: [
											"My Classes (",
											selectedClasses.join(", "),
											")"
										]
									}),
									ALL_CLASSES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: c,
										children: ["Class ", c]
									}, c)),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "ALL",
										children: "All School Classes"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Filter students by section",
								value: filterSection,
								onChange: (e) => setFilterSection(e.target.value),
								className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "ALL",
									children: "All Sections"
								}), SECTION_OPTIONS.map((sec) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: sec,
									children: ["Section ", sec]
								}, sec))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: studentQuery,
									onChange: (e) => setStudentQuery(e.target.value),
									placeholder: "Search student...",
									className: "w-44 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs"
								})]
							})
						]
					})]
				}), filteredStudents.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(School, { className: "w-8 h-8 text-slate-400 mx-auto" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm font-semibold text-slate-800 dark:text-slate-100",
							children: ["No students matched Classes ", selectedClasses.join(", ")]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto",
							children: "Ensure you selected your school above and saved your classes taught. Students who join your school and open their workspace automatically sync their progress here."
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: filteredStudents.map((st) => {
						const isExpanded = expandedStudentUid === st.uid;
						const needsSupport = st.weakSubjects.length > 0 || st.examsEvaluatedCount > 0 && st.avgExamPercentage < 60;
						const goalsPct = st.totalGoalsCount > 0 ? Math.round(st.completedGoalsCount / st.totalGoalsCount * 100) : 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 p-4 transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
										name: st.displayName,
										avatarDataUrl: st.avatarDataUrl,
										avatarConfig: st.avatarConfig,
										size: "md"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold text-sm text-slate-900 dark:text-white truncate",
												children: st.displayName
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[11px] font-medium text-slate-500 dark:text-slate-400",
												children: [
													"Class ",
													st.classLevel,
													" · Sec ",
													st.section || "A"
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Level ",
													st.level,
													" · ",
													st.xp,
													" XP"
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-3.5 h-3.5" }),
														st.streakDays,
														"d streak"
													]
												}),
												needsSupport ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-3.5 h-3.5" }),
														"Needs support",
														st.weakSubjects.length ? `: ${st.weakSubjects.slice(0, 2).join(", ")}` : ""
													]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), "On Track"]
												})
											]
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-3 sm:flex sm:items-center gap-4 sm:gap-6 shrink-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] uppercase tracking-wide text-slate-500",
												children: "Syllabus"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-sm font-bold tabular-nums text-indigo-600 dark:text-indigo-400",
												children: [st.syllabusPct, "%"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[10px] text-slate-400 tabular-nums",
												children: [
													st.syllabusCompletedCount,
													"/",
													st.syllabusTotalCount,
													" ch"
												]
											})
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] uppercase tracking-wide text-slate-500",
												children: "Goals"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-sm font-bold tabular-nums text-sky-600 dark:text-sky-400",
												children: [
													st.completedGoalsCount,
													"/",
													st.totalGoalsCount
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[10px] text-slate-400 tabular-nums",
												children: [goalsPct, "% done"]
											})
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] uppercase tracking-wide text-slate-500",
												children: "Exam Avg"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400",
												children: st.examsEvaluatedCount > 0 ? `${st.avgExamPercentage}%` : "—"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[10px] text-slate-400 tabular-nums",
												children: [
													st.examsEvaluatedCount,
													" exam",
													st.examsEvaluatedCount === 1 ? "" : "s"
												]
											})
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setExpandedStudentUid(isExpanded ? null : st.uid),
											className: "col-span-3 sm:col-span-1 min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isExpanded ? "Hide Report" : "Inspect Report" }), isExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-3.5 h-3.5" })]
										})
									]
								})]
							}), isExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpenCheck, { className: "w-3.5 h-3.5 text-indigo-500" }), "Subject Mastery Breakdown"]
									}), st.subjectMastery.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "No subject progress recorded yet."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-2",
										children: st.subjectMastery.map((sm) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-medium text-slate-800 dark:text-slate-200",
													children: sm.subject
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-slate-500 dark:text-slate-400 tabular-nums",
													children: [
														sm.completedChapters,
														"/",
														sm.totalChapters,
														" ch · ",
														sm.examsCount > 0 ? `Exam ${sm.avgExamPct}%` : "No exam",
														" ·",
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
															className: sm.status === "strong" ? "text-emerald-600 dark:text-emerald-400" : sm.status === "needs_attention" ? "text-rose-600 dark:text-rose-400" : "text-sky-600 dark:text-sky-400",
															children: [sm.masteryPct, "%"]
														})
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: `h-full rounded-full ${sm.status === "strong" ? "bg-emerald-500" : sm.status === "needs_attention" ? "bg-rose-500" : "bg-indigo-500"}`,
													style: { width: `${Math.max(4, sm.masteryPct)}%` }
												})
											})]
										}, sm.subject))
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "w-3.5 h-3.5 text-emerald-500" }), "Recent Evaluated Tests & Weak Areas"]
										}),
										st.recentExams.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-1.5",
											children: st.recentExams.map((ex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-3 py-2 text-xs flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 truncate",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-semibold text-slate-800 dark:text-slate-100",
														children: ex.subject
													}), ex.paperTitle ? ` · ${ex.paperTitle}` : ""]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-mono font-bold tabular-nums shrink-0 text-emerald-600 dark:text-emerald-400",
													children: [
														ex.provisionalMarks,
														"/",
														ex.totalMarks,
														" (",
														ex.percentage,
														"%)"
													]
												})]
											}, ex.examId))
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-500",
											children: "No evaluated exams recorded yet."
										}),
										st.weakConcepts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-semibold text-rose-700 dark:text-rose-300",
												children: "Weak Concepts Flagged for Revision"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
												className: "list-disc pl-4 text-rose-700/90 dark:text-rose-200/90 space-y-0.5",
												children: st.weakConcepts.map((wc) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: wc }, wc))
											})]
										})
									]
								})]
							})]
						}, st.uid);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-7 ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, { className: "w-4 h-4 text-indigo-500" }), "Publish Targeted Assignment or Notice"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-slate-500",
							children: [announcements.length, " active"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handlePublishTargetedAnnouncement,
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] text-slate-500 mb-1",
										children: "Type"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: annType,
										onChange: (e) => setAnnType(e.target.value),
										className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "assignment",
												children: "Assignment"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "assessment",
												children: "Assessment"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "announcement",
												children: "Announcement"
											})
										]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] text-slate-500 mb-1",
										children: "Target Class"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: annClass,
										onChange: (e) => setAnnClass(e.target.value),
										className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs",
										children: selectedClasses.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: c,
											children: ["Class ", c]
										}, c))
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] text-slate-500 mb-1",
										children: "Section"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: annSection,
										onChange: (e) => setAnnSection(e.target.value),
										className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "ALL",
											children: "All Sections"
										}), SECTION_OPTIONS.map((sec) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: sec,
											children: ["Section ", sec]
										}, sec))]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] text-slate-500 mb-1",
										children: "Subject"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: annSubject,
										onChange: (e) => setAnnSubject(e.target.value),
										className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs",
										children: subjectChoices.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: s,
											children: s
										}, s))
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "sm:col-span-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] text-slate-500 mb-1",
										children: "Title"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										maxLength: 140,
										value: annTitle,
										onChange: (e) => setAnnTitle(e.target.value),
										placeholder: "e.g. Friday Ray Diagrams & Numerical Check",
										className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-[11px] text-slate-500 mb-1",
									children: "Due Date (Optional)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									value: annDueDate,
									onChange: (e) => setAnnDueDate(e.target.value),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-[11px] text-slate-500 mb-1",
								children: "Instructions for Students"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								rows: 2,
								maxLength: 2e3,
								value: annBody,
								onChange: (e) => setAnnBody(e.target.value),
								placeholder: "Write chapter goals, test guidelines, or homework steps...",
								className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: publishingAnn || !isTeacherOrAdmin && !isDemoMode,
								className: "min-h-[38px] px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-45",
								children: publishingAnn ? "Publishing..." : `Publish to Class ${annClass}${annSection === "ALL" ? "" : annSection}`
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-5 ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "w-4 h-4 text-emerald-500" }),
							"Pending Join Requests (",
							pendingJoinRequests.length,
							")"
						]
					}), pendingJoinRequests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "All join requests for your classes have been reviewed."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2.5 max-h-72 overflow-y-auto pr-1",
						children: pendingJoinRequests.map((reqMember) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-3 flex items-center justify-between gap-2 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-slate-900 dark:text-white truncate",
									children: reqMember.displayName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-slate-500 capitalize",
									children: [
										reqMember.role,
										" · Class ",
										reqMember.classLevel,
										" ",
										reqMember.section
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: !isTeacherOrAdmin && !isDemoMode,
									onClick: () => void onApproveMember?.(reqMember.uid, "approved"),
									className: "px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer disabled:opacity-40",
									children: "Approve"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: !isTeacherOrAdmin && !isDemoMode,
									onClick: () => void onApproveMember?.(reqMember.uid, "rejected"),
									className: "px-2 py-1.5 rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 font-semibold cursor-pointer disabled:opacity-40",
									children: "Decline"
								})]
							})]
						}, reqMember.uid))
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCheck2, { className: "w-4 h-4 text-indigo-500" }),
							"Student Exam Submissions for Teacher Review (",
							visibleSubmissions.length,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "Verify provisional AI marks and add final teacher comments for students in your selected classes."
					})] })
				}), visibleSubmissions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400",
					children: "No student exam papers have been shared to your classes yet. Students can tap \"Share with School Teacher\" from any evaluated exam report."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: visibleSubmissions.map((sub) => {
						const draftMarks = marksDrafts[sub.id] ?? String(sub.teacherMarks ?? sub.provisionalMarks);
						const draftFeedback = feedbackDrafts[sub.id] ?? (sub.teacherFeedback || "");
						const isReviewed = sub.status === "reviewed";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-sm text-slate-900 dark:text-white",
											children: sub.studentName
										}),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-slate-500",
											children: [
												"· Class ",
												sub.classLevel,
												sub.section,
												" · ",
												sub.subject,
												sub.chapters?.length ? ` (${sub.chapters.join(", ")})` : ""
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 text-xs tabular-nums",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-slate-600 dark:text-slate-300",
										children: ["Provisional AI: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
											sub.provisionalMarks,
											"/",
											sub.totalMarks
										] })]
									}), isReviewed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }),
											"Reviewed (",
											sub.teacherMarks,
											"/",
											sub.totalMarks,
											")"
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-3.5 h-3.5" }), "Pending Teacher Review"]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "block text-[11px] text-slate-500 mb-1",
											children: [
												"Final Marks (/",
												sub.totalMarks,
												")"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: 0,
											max: sub.totalMarks,
											step: "0.5",
											value: draftMarks,
											onChange: (e) => setMarksDrafts((prev) => ({
												...prev,
												[sub.id]: e.target.value
											})),
											className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs tabular-nums"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "sm:col-span-7",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-[11px] text-slate-500 mb-1",
											children: "Teacher Remarks"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											maxLength: 300,
											value: draftFeedback,
											onChange: (e) => setFeedbackDrafts((prev) => ({
												...prev,
												[sub.id]: e.target.value
											})),
											placeholder: "e.g. Good derivation steps; double-check mirror sign convention.",
											className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "sm:col-span-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: savingSubId === sub.id || !isTeacherOrAdmin && !isDemoMode,
											onClick: async () => {
												if (!onReviewSubmission) return;
												setSavingSubId(sub.id);
												try {
													await onReviewSubmission(sub.id, Math.min(sub.totalMarks, Math.max(0, Number(draftMarks) || 0)), draftFeedback || "Verified by faculty.");
													setActionNotice({
														tone: "info",
														text: `Saved teacher grade for ${sub.studentName} (${sub.subject}).`
													});
												} catch (err) {
													setActionNotice({
														tone: "error",
														text: err instanceof Error ? err.message : "Unable to save review."
													});
												} finally {
													setSavingSubId(null);
												}
											},
											className: "w-full min-h-[34px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-45",
											children: savingSubId === sub.id ? "Saving..." : isReviewed ? "Update Review" : "Approve & Save"
										})
									})
								]
							})]
						}, sub.id);
					})
				})]
			})
		]
	});
};
var ParentPortalPanel = ({ profile, isDemoMode, exams, studyPlans, announcements, linkedChildren, linkedChildAnnouncements, onUpdateProfile, onLinkChildByCode, onUnlinkChild }) => {
	const [connectCodeInput, setConnectCodeInput] = (0, import_react.useState)("");
	const [linking, setLinking] = (0, import_react.useState)(false);
	const [selectedChildUid, setSelectedChildUid] = (0, import_react.useState)(() => linkedChildren[0]?.uid || "");
	const [copiedCode, setCopiedCode] = (0, import_react.useState)(false);
	const [parentNotice, setParentNotice] = (0, import_react.useState)(null);
	const isParentRole = profile.role === "parent";
	const activeChild = (0, import_react.useMemo)(() => {
		if (linkedChildren.length > 0) return linkedChildren.find((c) => c.uid === selectedChildUid) || linkedChildren[0];
		return null;
	}, [linkedChildren, selectedChildUid]);
	const activeAnnouncements = (0, import_react.useMemo)(() => {
		if (!activeChild) return [];
		return (linkedChildAnnouncements[activeChild.schoolId] || announcements).filter((a) => (!a.classLevel || a.classLevel === activeChild.classLevel) && (!a.section || a.section === "ALL" || a.section === activeChild.section));
	}, [
		activeChild,
		linkedChildAnnouncements,
		announcements
	]);
	const handleLinkSubmit = async (e) => {
		e.preventDefault();
		if (!onLinkChildByCode || !connectCodeInput.trim()) return;
		setLinking(true);
		setParentNotice(null);
		try {
			const child = await onLinkChildByCode(connectCodeInput.trim());
			setConnectCodeInput("");
			if (child) {
				setSelectedChildUid(child.uid);
				setParentNotice({
					tone: "info",
					text: `Connected to ${child.displayName} (Class ${child.classLevel} · Section ${child.section}).`
				});
			}
		} catch (err) {
			setParentNotice({
				tone: "error",
				text: err instanceof Error ? err.message : "Unable to link child right now."
			});
		} finally {
			setLinking(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Parent & Guardian Progress Portal" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5",
							children: "Track Your Child's Academic Mastery Safely"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1",
							children: "Connect with your child's Student Parent Connect Code to view syllabus completion, evaluated marks, weekly goals, and school notices. Private AI Study Companion chats always remain confidential."
						})
					] }), isDemoMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => void onUpdateProfile({ role: isParentRole ? "student" : "parent" }),
						className: `min-h-[38px] px-3.5 py-2 rounded-xl border text-xs font-semibold shrink-0 cursor-pointer ${isParentRole ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200" : "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-500"}`,
						children: isParentRole ? "Parent Mode Active (Switch to Student)" : "Preview as Parent Role"
					})]
				}),
				profile.role === "student" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-indigo-500/35 bg-indigo-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-4 h-4 text-indigo-500" }), "Your Parent Connect Code"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-600 dark:text-slate-300",
							children: ["Share this code with your parent/guardian so they can link their Parent account and view your study progress.", !profile.parentConsent && " Turn on Parent Consent in Settings to activate linking."]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-indigo-500/40 font-mono text-sm font-bold tracking-wider text-indigo-700 dark:text-indigo-300",
							children: profile.parentLinkCode || "Generating..."
						}), profile.parentLinkCode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								navigator.clipboard?.writeText(profile.parentLinkCode || "");
								setCopiedCode(true);
								window.setTimeout(() => setCopiedCode(false), 1800);
							},
							className: "min-h-[36px] inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" }), copiedCode ? "Copied" : "Copy"]
						})]
					})]
				}),
				(isParentRole || isDemoMode) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleLinkSubmit,
						className: "flex flex-col sm:flex-row gap-2.5 sm:items-end",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
								children: "Link a Child Using Their Student Parent Connect Code"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									maxLength: 16,
									value: connectCodeInput,
									onChange: (e) => setConnectCodeInput(e.target.value.toUpperCase()),
									placeholder: isDemoMode ? "Try SS8K4M2P (Ananya) or SSROHN26 (Rohan)" : "Enter 8-character code e.g. SS8K4M2P",
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm font-mono uppercase"
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: linking || connectCodeInput.trim().length < 6,
							className: "min-h-[38px] px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-45 shrink-0",
							children: linking ? "Linking..." : "Connect Child"
						})]
					}), isDemoMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Quick Demo Codes:" }), [
							"SSAARV26",
							"SS8K4M2P",
							"SSROHN26"
						].map((demoCode) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setConnectCodeInput(demoCode),
							className: "font-mono px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 hover:border-emerald-500 cursor-pointer",
							children: demoCode
						}, demoCode))]
					})]
				}),
				parentNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "status",
					className: `rounded-xl border px-4 py-2.5 text-xs flex items-center justify-between gap-2 ${parentNotice.tone === "error" ? "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200" : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: parentNotice.text }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setParentNotice(null),
						className: "font-semibold hover:underline cursor-pointer shrink-0",
						children: "Dismiss"
					})]
				}),
				linkedChildren.length > 0 && (isParentRole || isDemoMode) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: linkedChildren.map((child) => {
						const selected = activeChild?.uid === child.uid;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setSelectedChildUid(child.uid),
							className: `inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${selected ? "border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200" : "border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 text-slate-700 dark:text-slate-300"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
									name: child.displayName,
									avatarDataUrl: child.avatarDataUrl,
									avatarConfig: child.avatarConfig,
									size: "xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: child.displayName }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] font-normal text-slate-500",
									children: [
										"Cl ",
										child.classLevel,
										child.section
									]
								})
							]
						}, child.uid);
					})
				})
			]
		}), (isParentRole || isDemoMode) && activeChild ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
								name: activeChild.displayName,
								avatarDataUrl: activeChild.avatarDataUrl,
								avatarConfig: activeChild.avatarConfig,
								size: "lg"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-lg font-bold text-slate-900 dark:text-white",
								children: activeChild.displayName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: [
									activeChild.board,
									" · Class ",
									activeChild.classLevel,
									" · Section ",
									activeChild.section || "A",
									activeChild.schoolName ? ` · ${activeChild.schoolName}` : ""
								]
							})] })]
						}), onUnlinkChild && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void onUnlinkChild(activeChild.uid),
							className: "self-start sm:self-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-rose-500/50 hover:text-rose-600 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Unlink, { className: "w-3.5 h-3.5" }), "Unlink Child"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 lg:grid-cols-4 gap-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-slate-500",
										children: "Syllabus Mastery"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-2xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400 mt-1",
										children: [activeChild.syllabusPct, "%"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-slate-500 tabular-nums mt-0.5",
										children: [
											activeChild.syllabusCompletedCount,
											" of ",
											activeChild.syllabusTotalCount,
											" chapters"
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-slate-500",
										children: "Evaluated Exam Avg"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400 mt-1",
										children: activeChild.examsEvaluatedCount > 0 ? `${activeChild.avgExamPercentage}%` : "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-slate-500 tabular-nums mt-0.5",
										children: [
											"Across ",
											activeChild.examsEvaluatedCount,
											" exam",
											activeChild.examsEvaluatedCount === 1 ? "" : "s"
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-slate-500",
										children: "Study Goals Completed"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-2xl font-bold tabular-nums text-sky-600 dark:text-sky-400 mt-1",
										children: [
											activeChild.completedGoalsCount,
											" / ",
											activeChild.totalGoalsCount
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-500 tabular-nums mt-0.5",
										children: "Planner consistency"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-slate-500",
										children: "Streak & Rank"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400 mt-1",
										children: [activeChild.streakDays, " days"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-slate-500 tabular-nums mt-0.5 flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "w-3 h-3 text-indigo-500" }),
											"Level ",
											activeChild.level,
											" · ",
											activeChild.badgesCount,
											" badges"
										]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-7 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
								children: "Subject-Wise Performance"
							}), activeChild.subjectMastery.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: "Subject breakdown appears as chapters & quizzes are completed."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2.5",
								children: activeChild.subjectMastery.map((sm) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/50 p-3 space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-slate-900 dark:text-white",
											children: sm.subject
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 tabular-nums",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-slate-500",
												children: [
													sm.completedChapters,
													"/",
													sm.totalChapters,
													" chapters ·",
													" ",
													sm.examsCount > 0 ? `Tests ${sm.avgExamPct}%` : "No tests yet"
												]
											}), sm.status === "strong" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }),
													"Strong (",
													sm.masteryPct,
													"%)"
												]
											}) : sm.status === "needs_attention" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-3.5 h-3.5" }),
													"Needs Attention (",
													sm.masteryPct,
													"%)"
												]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }),
													"On Track (",
													sm.masteryPct,
													"%)"
												]
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `h-full rounded-full ${sm.status === "strong" ? "bg-emerald-500" : sm.status === "needs_attention" ? "bg-rose-500" : "bg-sky-500"}`,
											style: { width: `${Math.max(4, sm.masteryPct)}%` }
										})
									})]
								}, sm.subject))
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-5 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
										children: "Recent Exam Marks"
									}), activeChild.recentExams.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "No evaluated examinations yet."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-2",
										children: activeChild.recentExams.map((ex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/50 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-semibold text-slate-900 dark:text-white truncate",
													children: ex.subject
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] text-slate-500 truncate",
													children: [
														ex.paperTitle || "Chapter Assessment",
														" · ",
														ex.date
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-right font-mono font-bold tabular-nums shrink-0 text-emerald-600 dark:text-emerald-400",
												children: [
													ex.provisionalMarks,
													"/",
													ex.totalMarks,
													" (",
													ex.percentage,
													"%)"
												]
											})]
										}, ex.examId))
									})]
								}),
								activeChild.weakConcepts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-3.5 h-3.5" }), "Topics Needing Revision Support"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "list-disc pl-4 space-y-0.5 text-amber-900/90 dark:text-amber-100/90",
										children: activeChild.weakConcepts.map((wc) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: wc }, wc))
									})]
								}),
								activeAnnouncements.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
										className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
										children: [
											"Upcoming Class Notices (",
											activeAnnouncements.length,
											")"
										]
									}), activeAnnouncements.slice(0, 3).map((ann) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/50 p-3 text-xs space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-900 dark:text-white",
											children: ann.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[11px] text-slate-500",
											children: ann.body
										})]
									}, ann.id))]
								})
							]
						})]
					})
				]
			})
		}) : isParentRole ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ss-glass-panel rounded-2xl p-8 text-center space-y-2.5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-8 h-8 text-emerald-500 mx-auto" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-sm font-semibold text-slate-900 dark:text-white",
					children: "No Child Account Linked Yet"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto",
					children: "Ask your child to open Profile & Settings (or this Parent Progress tab) on their Study Sphere account, enable Parent Consent, and share their 8-character Parent Connect Code with you."
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-base font-semibold text-slate-900 dark:text-white",
						children: "What Your Parent Sees (When Linked & Consented)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `text-xs font-semibold inline-flex items-center gap-1 ${profile.parentConsent ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`,
						children: profile.parentConsent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), " Enabled"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-3.5 h-3.5" }), " Paused in Settings"] })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-800 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-slate-500",
								children: "Completed Study Goals"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-2xl font-bold tabular-nums mt-1",
								children: [
									studyPlans.filter((t) => t.completed).length,
									" / ",
									studyPlans.length
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-800 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-slate-500",
								children: "Evaluated Examinations"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-2xl font-bold tabular-nums mt-1",
								children: exams.filter((e) => e.evaluation || typeof e.percentage === "number").length
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-800 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-slate-500",
								children: "Consistency Streak"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-2xl font-bold tabular-nums mt-1",
								children: [profile.streakDays, " days"]
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400",
					children: "Privacy Guarantee: Your private AI Study Companion chats are never shown to parents or teachers."
				})
			]
		})]
	});
};
// src/components/CoStudyFocusRoom.tsx
var CHEER_PRESETS = [
	"Stay Locked In",
	"Great Streak",
	"Halfway There",
	"Water Break Ready",
	"Topic Mastered"
];
var CoStudyFocusRoom = ({ profile }) => {
	const sectionLabel = (profile.section || "A").trim().toUpperCase();
	const sectionRoomId = `focus_${(profile.schoolId || "open").replace(/[^a-zA-Z0-9_-]/g, "")}_c${profile.classLevel}_s${sectionLabel}`;
	const boardRoomId = `focus_board_${profile.board.replace(/[^a-zA-Z0-9]/g, "")}_c${profile.classLevel}`;
	const [roomScope, setRoomScope] = (0, import_react.useState)("section");
	const activeRoomId = roomScope === "section" ? sectionRoomId : boardRoomId;
	const [subject, setSubject] = (0, import_react.useState)(profile.subjects[0] || "Mathematics");
	const [chapter, setChapter] = (0, import_react.useState)("Focused Problem Practice");
	const [status, setStatus] = (0, import_react.useState)("studying");
	const [roomState, setRoomState] = (0, import_react.useState)(null);
	const [displaySeconds, setDisplaySeconds] = (0, import_react.useState)(1500);
	const [connected, setConnected] = (0, import_react.useState)(false);
	const [actionBusy, setActionBusy] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [soundscape, setSoundscape] = (0, import_react.useState)("off");
	const bellPlayedForEndMsRef = import_react.useRef(null);
	(0, import_react.useEffect)(() => {
		return () => {
			stopFocusSoundscape();
		};
	}, []);
	const handleSelectSoundscape = (kind) => {
		playClickSound();
		if (kind === "off") {
			stopFocusSoundscape();
			setSoundscape("off");
			return;
		}
		const ok = startFocusSoundscape(kind);
		setSoundscape(ok ? kind : "off");
	};
	const sendRoomAction = (0, import_react.useCallback)(async (action, extra = {}) => {
		try {
			const res = await fetch("/api/focus-room/action", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					roomId: activeRoomId,
					action,
					uid: profile.uid,
					displayName: profile.displayName,
					subject,
					chapter,
					status,
					avatarDataUrl: profile.avatarDataUrl,
					...extra
				})
			});
			if (!res.ok) return;
			const snapshot = await res.json();
			setRoomState(snapshot);
			setErrorMsg(null);
		} catch {
			setErrorMsg("Unable to sync with Co-Study Room right now.");
		}
	}, [
		activeRoomId,
		chapter,
		profile.avatarDataUrl,
		profile.displayName,
		profile.uid,
		status,
		subject
	]);
	(0, import_react.useEffect)(() => {
		const source = new EventSource(`/api/focus-room/stream?roomId=${encodeURIComponent(activeRoomId)}`);
		source.onopen = () => {
			setConnected(true);
			setErrorMsg(null);
		};
		source.onmessage = (evt) => {
			try {
				const parsed = JSON.parse(evt.data);
				setRoomState(parsed);
			} catch {}
		};
		source.onerror = () => {
			setConnected(false);
		};
		sendRoomAction("join");
		const hb = window.setInterval(() => {
			sendRoomAction("heartbeat");
		}, 18e3);
		return () => {
			window.clearInterval(hb);
			source.close();
			fetch("/api/focus-room/action", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					roomId: activeRoomId,
					action: "leave",
					uid: profile.uid
				}),
				keepalive: true
			}).catch(() => {});
		};
	}, [
		activeRoomId,
		profile.uid,
		sendRoomAction
	]);
	(0, import_react.useEffect)(() => {
		if (!roomState) return;
		const syncClock = () => {
			if (roomState.timerStatus === "running" && roomState.timerEndMs !== null) {
				const left = Math.max(0, Math.ceil((roomState.timerEndMs - Date.now()) / 1e3));
				setDisplaySeconds(left);
				if (left === 0 && bellPlayedForEndMsRef.current !== roomState.timerEndMs) {
					bellPlayedForEndMsRef.current = roomState.timerEndMs;
					playFocusBellSound();
				}
			} else setDisplaySeconds(roomState.remainingSec);
		};
		syncClock();
		const id = window.setInterval(syncClock, 500);
		return () => window.clearInterval(id);
	}, [roomState]);
	const sortedPeers = (0, import_react.useMemo)(() => {
		return [...roomState?.participants || []].sort((a, b) => a.uid === profile.uid ? -1 : b.uid === profile.uid ? 1 : a.displayName.localeCompare(b.displayName));
	}, [profile.uid, roomState?.participants]);
	const mm = String(Math.floor(displaySeconds / 60)).padStart(2, "0");
	const ss = String(displaySeconds % 60).padStart(2, "0");
	const triggerTimerAction = async (action, extra = {}) => {
		setActionBusy(true);
		try {
			await sendRoomAction(action, extra);
		} finally {
			setActionBusy(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4" }),
								"Real-Time Silent Study Table · ",
								connected ? "Live Sync Active" : "Connecting..."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5",
							children: "Classmate Co-Study Focus Room"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5",
							children: "Study quietly together on a shared countdown clock with live connected classmates — zero distractions."
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setRoomScope("section"),
							className: `min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${roomScope === "section" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400"}`,
							children: [
								"Class ",
								profile.classLevel,
								"-",
								sectionLabel,
								" Table"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setRoomScope("board"),
							className: `min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${roomScope === "board" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400"}`,
							children: [profile.board, " Hall"]
						})]
					})]
				}),
				errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-700 dark:text-rose-200",
					children: errorMsg
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:col-span-5 ss-glass-subtle rounded-2xl p-5 flex flex-col justify-between gap-4 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs text-slate-500 dark:text-slate-400",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Timer, { className: "w-3.5 h-3.5" }), roomState?.timerStatus === "running" ? `Started by ${roomState.hostName}` : roomState?.timerStatus === "paused" ? "Timer Paused" : "Ready to Start Block"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tabular-nums font-semibold",
									children: ["Completed: ", roomState?.completedBlocks ?? 0]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-display text-5xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white py-2",
								children: [
									mm,
									":",
									ss
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap items-center justify-center gap-1.5",
								children: [
									15,
									25,
									45,
									50
								].map((mins) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: actionBusy,
									onClick: () => void triggerTimerAction("preset", { minutes: mins }),
									className: `min-h-[34px] px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer tabular-nums ${(roomState?.presetMinutes ?? 25) === mins ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
									children: [mins, "m"]
								}, mins))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-center gap-2 pt-1",
								children: [roomState?.timerStatus === "running" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: actionBusy,
									onClick: () => void triggerTimerAction("pause"),
									className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-500 px-5 py-2 text-xs font-semibold text-white cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-4 h-4" }), "Pause Shared Clock"]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: actionBusy,
									onClick: () => void triggerTimerAction("start"),
									className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4" }), "Start Together"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: actionBusy,
									onClick: () => void triggerTimerAction("reset"),
									className: "min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), "Reset"]
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:col-span-7 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1",
										children: "Your Study Subject"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: subject,
										onChange: (e) => setSubject(e.target.value),
										className: "w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs",
										children: profile.subjects.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: sub,
											children: sub
										}, sub))
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1",
										children: "Current Topic Note"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: chapter,
										onChange: (e) => setChapter(e.target.value),
										placeholder: "e.g. Trigonometry Proofs",
										className: "w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1",
										children: "Desk Status"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: status,
										onChange: (e) => setStatus(e.target.value),
										className: "w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "studying",
												children: "Deep Studying"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "ready",
												children: "Ready to Start"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "break",
												children: "Short Break"
											})
										]
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-amber-500" }), "Send Distraction-Free Encouragement Pulse"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-2",
									children: CHEER_PRESETS.map((badge) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: actionBusy,
										onClick: () => void triggerTimerAction("cheer", { badge }),
										className: "min-h-[36px] rounded-xl border border-indigo-500/35 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-200 cursor-pointer",
										children: badge
									}, badge))
								})]
							}),
							roomState && roomState.cheers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ss-glass-subtle rounded-xl p-3 space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-semibold text-slate-500 dark:text-slate-400",
									children: "Recent Study Table Cheers"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-2",
									children: roomState.cheers.slice(-4).map((ch) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-200",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-3 h-3 text-amber-500" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [ch.fromName, ":"] }),
											" ",
											ch.badge
										]
									}, ch.id))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ss-glass-subtle rounded-xl p-3.5 space-y-2.5 border border-sky-500/20",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, { className: "w-4 h-4 text-sky-500" }), "Ambient Study Soundscape"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: soundscape === "off" ? "Silent" : `Playing: ${soundscape === "rain" ? "Soft Rain" : soundscape === "brown" ? "Warm Brown Noise" : "Cosmic Drone"}`
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 sm:grid-cols-4 gap-2",
									children: [
										{
											id: "off",
											label: "Off",
											desc: "Silent Desk"
										},
										{
											id: "rain",
											label: "Soft Rain",
											desc: "Crisp Calming"
										},
										{
											id: "brown",
											label: "Brown Noise",
											desc: "Deep Concentration"
										},
										{
											id: "cosmic",
											label: "Cosmic Hum",
											desc: "Warm Ambient"
										}
									].map((item) => {
										const active = soundscape === item.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => handleSelectSoundscape(item.id),
											className: `min-h-[44px] rounded-xl border px-3 py-1.5 text-left cursor-pointer transition-colors ${active ? "border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-200" : "border-slate-300/80 dark:border-slate-700/80 hover:border-sky-400 text-slate-700 dark:text-slate-300"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-xs font-semibold flex items-center gap-1.5",
												children: [item.id === "off" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-3.5 h-3.5 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.label })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] opacity-75",
												children: item.desc
											})]
										}, item.id);
									})
								})]
							})
						]
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-display text-base font-bold text-slate-900 dark:text-white",
					children: [
						"Active Study Desks Right Now (",
						sortedPeers.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-slate-500 dark:text-slate-400",
					children: "Updates live as classmates join or switch subjects"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
				children: sortedPeers.map((peer) => {
					const isMe = peer.uid === profile.uid;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `ss-glass-subtle rounded-xl p-3.5 flex items-center gap-3 border ${isMe ? "border-indigo-500/45 bg-indigo-500/5" : "border-slate-200/70 dark:border-slate-800"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
							name: peer.displayName,
							avatarDataUrl: peer.avatarDataUrl,
							size: "sm"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-bold text-slate-900 dark:text-white truncate",
										children: [
											peer.displayName,
											" ",
											isMe ? "(You)" : ""
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-[10px] font-semibold px-2 py-0.5 rounded-md ${peer.status === "studying" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : peer.status === "break" ? "bg-amber-500/15 text-amber-700 dark:text-amber-300" : "bg-sky-500/15 text-sky-700 dark:text-sky-300"}`,
										children: peer.status === "studying" ? "Focusing" : peer.status === "break" ? "Break" : "Ready"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-medium text-indigo-600 dark:text-indigo-300 truncate mt-0.5",
									children: peer.subject
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 truncate",
									children: peer.chapter
								})
							]
						})]
					}, peer.uid);
				})
			})]
		})]
	});
};
// src/components/views/CommunityAndLeaderboardView.tsx
function formatChatTime(raw) {
	if (!raw) return "Just now";
	if (typeof raw === "object" && raw !== null && "toDate" in raw && typeof raw.toDate === "function") return raw.toDate().toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit"
	});
	if (typeof raw === "string" || typeof raw === "number") {
		const d = new Date(raw);
		if (!Number.isNaN(d.getTime())) return d.toLocaleTimeString([], {
			hour: "2-digit",
			minute: "2-digit"
		});
	}
	return "Just now";
}
var CommunityView = ({ profile, isDemoMode, members, announcements, posts, submissions, leaderboard, exams, studyPlans, studentSummaries = [], linkedChildren = [], linkedChildAnnouncements = {}, tabJump, onClearTabJump, notifications = [], chatDeepLink, onClearChatDeepLink, onConversationViewed, onDirectMessageSent, onGroupMessageSent, onAnnouncementPublished, onApproveMember, onReviewSubmission, onLinkChildByCode, onUnlinkChild, onUpdateProfileSchool, onUpdateProfile, onRefreshCommunity, onChallengePeer }) => {
	const [tab, setTab] = (0, import_react.useState)(() => profile.role === "teacher" || profile.role === "school_admin" ? "teacher" : profile.role === "parent" ? "parent" : "classroom");
	const [postTitle, setPostTitle] = (0, import_react.useState)("");
	const [postBody, setPostBody] = (0, import_react.useState)("");
	const [postSubject, setPostSubject] = (0, import_react.useState)(profile.subjects[0] || "Mathematics");
	const [chatScope, setChatScope] = (0, import_react.useState)("class");
	const [selectedConceptTag, setSelectedConceptTag] = (0, import_react.useState)("");
	const [sectionMessages, setSectionMessages] = (0, import_react.useState)([]);
	const [classMessages, setClassMessages] = (0, import_react.useState)([]);
	const [demoSectionMessages, setDemoSectionMessages] = (0, import_react.useState)([]);
	const [demoClassMessages, setDemoClassMessages] = (0, import_react.useState)([]);
	const [selectedPeerUid, setSelectedPeerUid] = (0, import_react.useState)(null);
	const [directThreads, setDirectThreads] = (0, import_react.useState)([]);
	const [readyDirectChatIds, setReadyDirectChatIds] = (0, import_react.useState)({});
	const [directMessages, setDirectMessages] = (0, import_react.useState)([]);
	const [demoDirectMessages, setDemoDirectMessages] = (0, import_react.useState)({});
	const [sectionFriends, setSectionFriends] = (0, import_react.useState)([]);
	const [peerFilter, setPeerFilter] = (0, import_react.useState)("school");
	const [peerSearch, setPeerSearch] = (0, import_react.useState)("");
	const [presenceTick, setPresenceTick] = (0, import_react.useState)(0);
	const [chatText, setChatText] = (0, import_react.useState)("");
	const [sendingChat, setSendingChat] = (0, import_react.useState)(false);
	const [avatarUploading, setAvatarUploading] = (0, import_react.useState)(false);
	const chatBottomRef = (0, import_react.useRef)(null);
	const chatPanelRef = (0, import_react.useRef)(null);
	const [todaySessionDate, setTodaySessionDate] = (0, import_react.useState)(() => getLocalDateString());
	const [selectedSessionDate, setSelectedSessionDate] = (0, import_react.useState)(() => getLocalDateString());
	const [showAllDays, setShowAllDays] = (0, import_react.useState)(false);
	const [isFullscreenChat, setIsFullscreenChat] = (0, import_react.useState)(false);
	const [chatSearchQuery, setChatSearchQuery] = (0, import_react.useState)("");
	const [showChatSearch, setShowChatSearch] = (0, import_react.useState)(false);
	const [highlightedMessageId, setHighlightedMessageId] = (0, import_react.useState)(null);
	const [stagedFile, setStagedFile] = (0, import_react.useState)(null);
	const [stagedLinkUrl, setStagedLinkUrl] = (0, import_react.useState)("");
	const [showLinkInput, setShowLinkInput] = (0, import_react.useState)(false);
	const [uploadProgressPct, setUploadProgressPct] = (0, import_react.useState)(null);
	const [failedChatRetry, setFailedChatRetry] = (0, import_react.useState)(null);
	const [isRecordingVoice, setIsRecordingVoice] = (0, import_react.useState)(false);
	const [voiceElapsedSec, setVoiceElapsedSec] = (0, import_react.useState)(0);
	const mediaRecorderRef = (0, import_react.useRef)(null);
	const voiceChunksRef = (0, import_react.useRef)([]);
	const voiceTimerRef = (0, import_react.useRef)(null);
	const voiceElapsedRef = (0, import_react.useRef)(0);
	const [savedItems, setSavedItems] = (0, import_react.useState)([]);
	const [savedDrawerOpen, setSavedDrawerOpen] = (0, import_react.useState)(false);
	const [blockedPeers, setBlockedPeers] = (0, import_react.useState)([]);
	const [blockedModalOpen, setBlockedModalOpen] = (0, import_react.useState)(false);
	const [externalLinkConfirm, setExternalLinkConfirm] = (0, import_react.useState)(null);
	const [lightboxImage, setLightboxImage] = (0, import_react.useState)(null);
	const [reportTarget, setReportTarget] = (0, import_react.useState)(null);
	const [submittingReport, setSubmittingReport] = (0, import_react.useState)(false);
	const [schools, setSchools] = (0, import_react.useState)([]);
	const [liveSchools, setLiveSchools] = (0, import_react.useState)([]);
	const [liveSources, setLiveSources] = (0, import_react.useState)([]);
	const [searchingLive, setSearchingLive] = (0, import_react.useState)(false);
	const [stateFilter, setStateFilter] = (0, import_react.useState)("All");
	const [schoolQuery, setSchoolQuery] = (0, import_react.useState)("");
	const [showAllIndiaBrowser, setShowAllIndiaBrowser] = (0, import_react.useState)(false);
	const [joinCode, setJoinCode] = (0, import_react.useState)("");
	const [selectedSchoolId, setSelectedSchoolId] = (0, import_react.useState)(profile.schoolId || "");
	const [newSchoolName, setNewSchoolName] = (0, import_react.useState)("");
	const [newSchoolCity, setNewSchoolCity] = (0, import_react.useState)("");
	const [newSchoolState, setNewSchoolState] = (0, import_react.useState)("Andhra Pradesh");
	const [newSchoolCode, setNewSchoolCode] = (0, import_react.useState)("STUDY-2026");
	const [notice, setNotice] = (0, import_react.useState)(null);
	const t = getTranslations(profile.preferredLanguage);
	const sectionRoomId = (0, import_react.useMemo)(() => buildSectionRoomId(profile), [profile]);
	const classRoomId = (0, import_react.useMemo)(() => buildClassRoomId(profile), [profile]);
	const mySectionLabel = (profile.section || "A").trim().toUpperCase();
	const { unreadClassCount, unreadSectionCount, unreadDirectTotal, unreadDirectByPeer } = (0, import_react.useMemo)(() => {
		let classCnt = 0;
		let secCnt = 0;
		let dmTotal = 0;
		const byPeer = /* @__PURE__ */ new Map();
		for (const n of notifications) {
			if (n.isRead || n.uid !== profile.uid) continue;
			if (n.category === "class_chat") classCnt += 1;
			else if (n.category === "section_chat") secCnt += 1;
			else if (n.category === "direct_chat") {
				dmTotal += 1;
				if (n.senderUid) byPeer.set(n.senderUid, (byPeer.get(n.senderUid) || 0) + 1);
			}
		}
		return {
			unreadClassCount: classCnt,
			unreadSectionCount: secCnt,
			unreadDirectTotal: dmTotal,
			unreadDirectByPeer: byPeer
		};
	}, [notifications, profile.uid]);
	(0, import_react.useEffect)(() => {
		if (!chatDeepLink) return;
		setTab("classroom");
		if (chatDeepLink.scope === "direct" && chatDeepLink.peerUid) {
			setChatScope("direct");
			setSelectedPeerUid(chatDeepLink.peerUid);
			if (!isDemoMode) {
				const peer = leaderboard.find((p) => p.uid === chatDeepLink.peerUid);
				ensureDirectChatThread(profile, chatDeepLink.peerUid, peer?.schoolId, peer?.classLevel).catch(() => void 0);
			}
		} else if (chatDeepLink.scope === "section") setChatScope("section");
		else if (chatDeepLink.scope === "class") setChatScope("class");
		onClearChatDeepLink?.();
	}, [
		chatDeepLink,
		isDemoMode,
		leaderboard,
		onClearChatDeepLink,
		profile
	]);
	(0, import_react.useEffect)(() => {
		if (!tabJump) return;
		if (tabJump.tab === "teacher") setTab("teacher");
		else if (tabJump.tab === "parent") setTab("parent");
		else {
			setTab("classroom");
			if (tabJump.tab === "section_chat") setChatScope("section");
			else if (tabJump.tab === "class_chat") setChatScope("class");
			else if (tabJump.tab === "direct_chat") setChatScope("direct");
		}
		onClearTabJump?.();
	}, [tabJump, onClearTabJump]);
	(0, import_react.useEffect)(() => {
		if (tab !== "classroom" || !onConversationViewed) return;
		if (chatScope === "class" && unreadClassCount > 0) onConversationViewed("class", classRoomId);
		else if (chatScope === "section" && unreadSectionCount > 0) onConversationViewed("section", sectionRoomId);
		else if (chatScope === "direct" && selectedPeerUid && (unreadDirectByPeer.get(selectedPeerUid) || 0) > 0) onConversationViewed("direct", selectedPeerUid);
	}, [
		tab,
		chatScope,
		selectedPeerUid,
		classRoomId,
		sectionRoomId,
		unreadClassCount,
		unreadSectionCount,
		unreadDirectByPeer,
		onConversationViewed
	]);
	(0, import_react.useEffect)(() => {
		const id = window.setInterval(() => {
			setPresenceTick((n) => n + 1);
			const nowDate = getLocalDateString();
			setTodaySessionDate((prev) => {
				if (prev !== nowDate) {
					setSelectedSessionDate((sel) => sel === prev ? nowDate : sel);
					return nowDate;
				}
				return prev;
			});
		}, 3e4);
		return () => window.clearInterval(id);
	}, []);
	(0, import_react.useEffect)(() => {
		return () => {
			if (voiceTimerRef.current) window.clearInterval(voiceTimerRef.current);
			if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") try {
				mediaRecorderRef.current.stop();
			} catch {}
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (isDemoMode) {
			try {
				const rawSaved = localStorage.getItem(`ss_saved_items_${profile.uid}`);
				if (rawSaved) setSavedItems(JSON.parse(rawSaved));
				const rawBlocked = localStorage.getItem(`ss_blocked_peers_${profile.uid}`);
				if (rawBlocked) setBlockedPeers(JSON.parse(rawBlocked));
			} catch {}
			return;
		}
		const unsubSaved = subscribeToSavedChatItems(profile.uid, setSavedItems);
		const unsubBlocked = subscribeToBlockedPeers(profile.uid, setBlockedPeers);
		return () => {
			unsubSaved();
			unsubBlocked();
		};
	}, [isDemoMode, profile.uid]);
	(0, import_react.useEffect)(() => {
		if (!isDemoMode) return;
		const yesterday = /* @__PURE__ */ new Date(Date.now() - 864e5);
		const yDate = getLocalDateString(yesterday);
		setDemoClassMessages((prev) => {
			if (prev.length > 0) return prev;
			return [{
				id: `demo_arch_${yDate}_1`,
				roomId: classRoomId,
				classLevel: profile.classLevel,
				section: "A",
				authorId: "demo-peer-1",
				authorName: "OrbitAce",
				conceptTag: "Science",
				sessionDate: yDate,
				messageType: "link",
				linkPreview: {
					url: "https://ncert.nic.in/textbook.php",
					hostname: "ncert.nic.in",
					title: "ncert.nic.in"
				},
				text: "Here is the official NCERT textbook portal for quick revision: https://ncert.nic.in/textbook.php",
				createdAt: yesterday.toISOString()
			}];
		});
	}, [
		isDemoMode,
		classRoomId,
		profile.classLevel
	]);
	(0, import_react.useEffect)(() => {
		if (profile.subjects.length > 0 && !profile.subjects.includes(postSubject)) setPostSubject(profile.subjects[0]);
	}, [profile.subjects, postSubject]);
	(0, import_react.useEffect)(() => {
		if (!isDemoMode) fetchSchoolsDirectory().then(setSchools).catch(() => setSchools([]));
	}, [isDemoMode]);
	(0, import_react.useEffect)(() => {
		if (isDemoMode) {
			setSectionFriends(leaderboard.filter((p) => p.classLevel === profile.classLevel && (p.section || "A").trim().toUpperCase() === mySectionLabel));
			return;
		}
		const unsubSection = subscribeToSectionMessages(sectionRoomId, setSectionMessages);
		const unsubClass = subscribeToSectionMessages(classRoomId, setClassMessages);
		const unsubDirectThreads = subscribeToMyDirectChats(profile.uid, setDirectThreads);
		fetchSectionFriends(profile).then(setSectionFriends).catch(() => {
			setSectionFriends(leaderboard.filter((p) => (!profile.schoolId || p.schoolId === profile.schoolId) && p.classLevel === profile.classLevel && (p.section || "A").trim().toUpperCase() === mySectionLabel));
		});
		return () => {
			unsubSection();
			unsubClass();
			unsubDirectThreads();
		};
	}, [
		isDemoMode,
		sectionRoomId,
		classRoomId,
		profile,
		leaderboard,
		mySectionLabel
	]);
	const blockedPeerUidSet = (0, import_react.useMemo)(() => new Set(blockedPeers.map((b) => b.peerUid)), [blockedPeers]);
	const memberRoleByUid = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const m of members) if (m.status !== "rejected") map.set(m.uid, m.role);
		map.set(profile.uid, profile.role);
		return map;
	}, [
		members,
		profile.uid,
		profile.role
	]);
	const sameSchoolAllPeers = (0, import_react.useMemo)(() => {
		const hasRealSchool = Boolean(profile.schoolId && profile.schoolId !== "demo_school");
		const mergedMap = /* @__PURE__ */ new Map();
		const upsertPublic = (peer) => {
			const existing = mergedMap.get(peer.uid);
			if (!existing) {
				mergedMap.set(peer.uid, peer);
				return;
			}
			const bestXp = Math.max(existing.xp || 0, peer.xp || 0);
			const base = (peer.lastActiveMs || 0) >= (existing.lastActiveMs || 0) ? peer : existing;
			mergedMap.set(peer.uid, {
				...base,
				xp: bestXp,
				weeklyXp: Math.max(existing.weeklyXp || 0, peer.weeklyXp || 0),
				monthlyXp: Math.max(existing.monthlyXp || 0, peer.monthlyXp || 0),
				level: Math.max(existing.level || 1, peer.level || 1),
				streakDays: Math.max(existing.streakDays || 0, peer.streakDays || 0)
			});
		};
		for (const peer of [...leaderboard, ...sectionFriends]) {
			if (peer.uid === profile.uid) continue;
			if (hasRealSchool) {
				if (peer.schoolId !== profile.schoolId) continue;
			} else if (profile.schoolId === "demo_school") {
				if (peer.schoolId && peer.schoolId !== "demo_school") continue;
			} else if (peer.board !== profile.board) continue;
			upsertPublic(peer);
		}
		for (const m of members) {
			if (m.status === "rejected") continue;
			if (hasRealSchool && m.schoolId && m.schoolId !== profile.schoolId) continue;
			if (!mergedMap.has(m.uid)) upsertPublic({
				uid: m.uid,
				displayName: m.displayName,
				nickname: m.displayName,
				board: profile.board,
				classLevel: m.classLevel || profile.classLevel,
				academicYear: m.academicYear || profile.academicYear,
				schoolId: m.schoolId || profile.schoolId || "",
				section: m.section || "A",
				xp: 0,
				weeklyXp: 0,
				monthlyXp: 0,
				level: 1,
				streakDays: 0,
				isOnline: false
			});
		}
		const existingMe = mergedMap.get(profile.uid);
		const myBestXp = Math.max(existingMe?.xp || 0, profile.xp || 0);
		mergedMap.set(profile.uid, {
			...existingMe || {},
			uid: profile.uid,
			displayName: profile.displayName,
			nickname: profile.nickname || profile.displayName,
			avatarHue: profile.themePreferences?.accent || existingMe?.avatarHue || "indigo",
			avatarDataUrl: profile.avatarDataUrl ?? existingMe?.avatarDataUrl,
			avatarConfig: profile.avatarConfig ?? existingMe?.avatarConfig,
			board: profile.board,
			classLevel: profile.classLevel,
			academicYear: profile.academicYear,
			schoolId: profile.schoolId || "",
			section: profile.section || "A",
			xp: myBestXp,
			weeklyXp: Math.max(existingMe?.weeklyXp || 0, profile.weeklyXp || 0),
			monthlyXp: Math.max(existingMe?.monthlyXp || 0, profile.monthlyXp || 0),
			level: Math.max(existingMe?.level || 1, profile.level || 1),
			streakDays: Math.max(existingMe?.streakDays || 0, profile.streakDays || 0),
			isOnline: true,
			lastActiveMs: Math.max(existingMe?.lastActiveMs || 0, Date.now())
		});
		const list = Array.from(mergedMap.values());
		list.sort((a, b) => {
			const aOnline = a.uid === profile.uid || isPeerCurrentlyAvailable(a) ? 1 : 0;
			const bOnline = b.uid === profile.uid || isPeerCurrentlyAvailable(b) ? 1 : 0;
			if (bOnline !== aOnline) return bOnline - aOnline;
			const aSameClass = a.classLevel === profile.classLevel ? 1 : 0;
			const bSameClass = b.classLevel === profile.classLevel ? 1 : 0;
			if (bSameClass !== aSameClass) return bSameClass - aSameClass;
			const aSameSec = (a.section || "A").trim().toUpperCase() === mySectionLabel ? 1 : 0;
			const bSameSec = (b.section || "A").trim().toUpperCase() === mySectionLabel ? 1 : 0;
			if (bSameSec !== aSameSec) return bSameSec - aSameSec;
			return (b.xp || 0) - (a.xp || 0);
		});
		return list;
	}, [
		leaderboard,
		sectionFriends,
		members,
		profile,
		mySectionLabel,
		presenceTick
	]);
	const classAndSchoolPeers = (0, import_react.useMemo)(() => sameSchoolAllPeers.filter((p) => p.classLevel === profile.classLevel), [sameSchoolAllPeers, profile.classLevel]);
	const otherClassmates = (0, import_react.useMemo)(() => sameSchoolAllPeers.filter((p) => p.uid !== profile.uid && !blockedPeerUidSet.has(p.uid)), [
		sameSchoolAllPeers,
		profile.uid,
		blockedPeerUidSet
	]);
	const onlineOtherPeers = (0, import_react.useMemo)(() => otherClassmates.filter((p) => isPeerCurrentlyAvailable(p)), [otherClassmates, presenceTick]);
	const mySectionOnlyPeers = (0, import_react.useMemo)(() => classAndSchoolPeers.filter((p) => (p.section || "A").trim().toUpperCase() === mySectionLabel), [classAndSchoolPeers, mySectionLabel]);
	const displayedPeers = (0, import_react.useMemo)(() => {
		const base = peerFilter === "available" ? sameSchoolAllPeers.filter((p) => p.uid === profile.uid || isPeerCurrentlyAvailable(p)) : peerFilter === "class" ? classAndSchoolPeers : peerFilter === "section" ? mySectionOnlyPeers : sameSchoolAllPeers;
		const q = peerSearch.trim().toLowerCase();
		if (!q) return base;
		return base.filter((p) => {
			const name = (p.nickname || p.displayName).toLowerCase();
			const sec = (p.section || "A").toLowerCase();
			const cls = `class ${p.classLevel}`.toLowerCase();
			const roleStr = (memberRoleByUid.get(p.uid) || "student").replace("_", " ").toLowerCase();
			return name.includes(q) || sec.includes(q) || `section ${sec}`.includes(q) || cls.includes(q) || p.classLevel.toLowerCase() === q || roleStr.includes(q);
		});
	}, [
		peerFilter,
		sameSchoolAllPeers,
		classAndSchoolPeers,
		mySectionOnlyPeers,
		profile.uid,
		peerSearch,
		memberRoleByUid,
		presenceTick
	]);
	const selectedPeer = (0, import_react.useMemo)(() => {
		if (!selectedPeerUid) return null;
		return sameSchoolAllPeers.find((p) => p.uid === selectedPeerUid) || leaderboard.find((p) => p.uid === selectedPeerUid) || null;
	}, [
		selectedPeerUid,
		sameSchoolAllPeers,
		leaderboard
	]);
	const activeDirectChatId = (0, import_react.useMemo)(() => {
		if (!selectedPeerUid || selectedPeerUid === profile.uid) return "";
		return buildDirectChatId(profile.uid, selectedPeerUid);
	}, [profile.uid, selectedPeerUid]);
	const activeDirectThreadReady = (0, import_react.useMemo)(() => {
		if (!activeDirectChatId) return false;
		return Boolean(readyDirectChatIds[activeDirectChatId]) || directThreads.some((th) => th.chatId === activeDirectChatId);
	}, [
		activeDirectChatId,
		readyDirectChatIds,
		directThreads
	]);
	(0, import_react.useEffect)(() => {
		if (isDemoMode || chatScope !== "direct" || !activeDirectChatId || !activeDirectThreadReady) {
			setDirectMessages([]);
			return;
		}
		const unsub = subscribeToDirectMessages(activeDirectChatId, setDirectMessages);
		return () => {
			unsub();
		};
	}, [
		isDemoMode,
		chatScope,
		activeDirectChatId,
		activeDirectThreadReady
	]);
	const activeGroupMessages = (0, import_react.useMemo)(() => {
		return (chatScope === "section" ? isDemoMode ? demoSectionMessages : sectionMessages : isDemoMode ? demoClassMessages : classMessages).filter((m) => !blockedPeerUidSet.has(m.authorId));
	}, [
		chatScope,
		isDemoMode,
		demoSectionMessages,
		sectionMessages,
		demoClassMessages,
		classMessages,
		blockedPeerUidSet
	]);
	const activeDirectMessages = (0, import_react.useMemo)(() => {
		if (!activeDirectChatId) return [];
		return (isDemoMode ? demoDirectMessages[activeDirectChatId] || [] : directMessages).filter((m) => m.senderId === profile.uid || !blockedPeerUidSet.has(m.senderId));
	}, [
		activeDirectChatId,
		isDemoMode,
		demoDirectMessages,
		directMessages,
		profile.uid,
		blockedPeerUidSet
	]);
	const dailySessionMeta = (0, import_react.useMemo)(() => {
		const counts = /* @__PURE__ */ new Map();
		counts.set(todaySessionDate, 0);
		const list = chatScope === "direct" ? activeDirectMessages : activeGroupMessages;
		for (const m of list) {
			const d = getChatSessionDate(m.createdAt, m.sessionDate);
			counts.set(d, (counts.get(d) || 0) + 1);
		}
		const sortedDates = Array.from(counts.keys()).sort((a, b) => b.localeCompare(a));
		return {
			sortedDates,
			archivedDates: sortedDates.filter((d) => d !== todaySessionDate),
			counts
		};
	}, [
		chatScope,
		activeDirectMessages,
		activeGroupMessages,
		todaySessionDate
	]);
	const filteredSessionGroupMessages = (0, import_react.useMemo)(() => {
		const q = chatSearchQuery.trim().toLowerCase();
		return activeGroupMessages.filter((m) => {
			const msgDate = getChatSessionDate(m.createdAt, m.sessionDate);
			if (!showAllDays && !q && msgDate !== selectedSessionDate) return false;
			if (!q) return true;
			return m.text.toLowerCase().includes(q) || m.authorName.toLowerCase().includes(q) || (m.conceptTag || "").toLowerCase().includes(q) || (m.attachment?.name || "").toLowerCase().includes(q);
		});
	}, [
		activeGroupMessages,
		selectedSessionDate,
		showAllDays,
		chatSearchQuery
	]);
	const filteredSessionDirectMessages = (0, import_react.useMemo)(() => {
		const q = chatSearchQuery.trim().toLowerCase();
		return activeDirectMessages.filter((m) => {
			const msgDate = getChatSessionDate(m.createdAt, m.sessionDate);
			if (!showAllDays && !q && msgDate !== selectedSessionDate) return false;
			if (!q) return true;
			return m.text.toLowerCase().includes(q) || m.senderName.toLowerCase().includes(q) || (m.conceptTag || "").toLowerCase().includes(q) || (m.attachment?.name || "").toLowerCase().includes(q);
		});
	}, [
		activeDirectMessages,
		selectedSessionDate,
		showAllDays,
		chatSearchQuery
	]);
	(0, import_react.useEffect)(() => {
		if (!highlightedMessageId) chatBottomRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "nearest"
		});
	}, [
		chatScope,
		filteredSessionGroupMessages.length,
		filteredSessionDirectMessages.length,
		selectedPeerUid,
		selectedSessionDate,
		highlightedMessageId
	]);
	const peerByUid = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const p of [
			...leaderboard,
			...sectionFriends,
			...sameSchoolAllPeers
		]) map.set(p.uid, p);
		return map;
	}, [
		leaderboard,
		sectionFriends,
		sameSchoolAllPeers
	]);
	const avatarByUid = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const p of [
			...leaderboard,
			...sectionFriends,
			...sameSchoolAllPeers
		]) if (p.avatarDataUrl) map.set(p.uid, p.avatarDataUrl);
		if (profile.avatarDataUrl) map.set(profile.uid, profile.avatarDataUrl);
		return map;
	}, [
		leaderboard,
		sectionFriends,
		sameSchoolAllPeers,
		profile.uid,
		profile.avatarDataUrl
	]);
	const avatarConfigByUid = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const p of [
			...leaderboard,
			...sectionFriends,
			...sameSchoolAllPeers
		]) if (p.avatarConfig) map.set(p.uid, p.avatarConfig);
		if (profile.avatarConfig) map.set(profile.uid, profile.avatarConfig);
		return map;
	}, [
		leaderboard,
		sectionFriends,
		sameSchoolAllPeers,
		profile.uid,
		profile.avatarConfig
	]);
	const savedBySourceMsgId = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const item of savedItems) map.set(item.sourceMessageId, item);
		return map;
	}, [savedItems]);
	const conceptOptions = (0, import_react.useMemo)(() => [
		"",
		"Doubt",
		"Exam Prep",
		...profile.subjects
	], [profile.subjects]);
	const handleStartDirectChat = async (peer) => {
		if (peer.uid === profile.uid) return;
		if (blockedPeerUidSet.has(peer.uid)) {
			setNotice(`Unblock ${peer.nickname || peer.displayName} in Blocked Users before starting a 1-to-1 chat.`);
			return;
		}
		setNotice(null);
		setSelectedPeerUid(peer.uid);
		setChatScope("direct");
		chatPanelRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "nearest"
		});
		if (isDemoMode) return;
		const chatId = buildDirectChatId(profile.uid, peer.uid);
		if (!directThreads.some((th) => th.chatId === chatId) && !readyDirectChatIds[chatId]) try {
			await ensureDirectChatThread(profile, peer.uid, peer.schoolId, peer.classLevel);
			setReadyDirectChatIds((prev) => ({
				...prev,
				[chatId]: true
			}));
		} catch (err) {
			setNotice(err instanceof Error ? err.message : "Unable to open 1-to-1 chat.");
		}
	};
	const handleAvatarUpload = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		setNotice(null);
		setAvatarUploading(true);
		try {
			await onUpdateProfile({ avatarDataUrl: await compressProfileAvatarFile(file) });
			setNotice("Profile picture updated! Classmates in your school and class can now see it.");
		} catch (err) {
			setNotice(err instanceof Error ? err.message : "Unable to upload profile picture.");
		} finally {
			setAvatarUploading(false);
		}
	};
	const clearStagedAttachment = () => {
		if (stagedFile?.previewUrl) URL.revokeObjectURL(stagedFile.previewUrl);
		setStagedFile(null);
	};
	const handleSelectChatFile = (e, kind) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		clearStagedAttachment();
		const previewUrl = kind === "image" ? URL.createObjectURL(file) : void 0;
		setStagedFile({
			file,
			kind,
			previewUrl
		});
		setFailedChatRetry(null);
	};
	const handleStartVoiceRecording = async () => {
		if (isRecordingVoice) {
			mediaRecorderRef.current?.stop();
			return;
		}
		if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
			setNotice("Voice recording requires a browser with microphone and MediaRecorder support.");
			return;
		}
		setNotice(null);
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			const mimeType = [
				"audio/webm;codecs=opus",
				"audio/webm",
				"audio/ogg",
				"audio/mp4"
			].find((t) => MediaRecorder.isTypeSupported(t)) || "";
			const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
			voiceChunksRef.current = [];
			voiceElapsedRef.current = 0;
			setVoiceElapsedSec(0);
			recorder.ondataavailable = (ev) => {
				if (ev.data && ev.data.size > 0) voiceChunksRef.current.push(ev.data);
			};
			recorder.onstop = () => {
				stream.getTracks().forEach((tr) => tr.stop());
				if (voiceTimerRef.current) {
					window.clearInterval(voiceTimerRef.current);
					voiceTimerRef.current = null;
				}
				setIsRecordingVoice(false);
				const blobType = recorder.mimeType || "audio/webm";
				const blob = new Blob(voiceChunksRef.current, { type: blobType });
				if (blob.size < 200) return;
				const ext = blobType.includes("ogg") ? "ogg" : blobType.includes("mp4") ? "m4a" : "webm";
				const voiceFile = new File([blob], `voice_note_${Date.now()}.${ext}`, { type: blobType.split(";")[0] });
				clearStagedAttachment();
				setStagedFile({
					file: voiceFile,
					kind: "voice",
					previewUrl: URL.createObjectURL(blob),
					durationSec: Math.max(1, voiceElapsedRef.current)
				});
			};
			mediaRecorderRef.current = recorder;
			recorder.start(250);
			setIsRecordingVoice(true);
			voiceTimerRef.current = window.setInterval(() => {
				voiceElapsedRef.current += 1;
				setVoiceElapsedSec(voiceElapsedRef.current);
				if (voiceElapsedRef.current >= 90) recorder.stop();
			}, 1e3);
		} catch {
			setNotice("Microphone permission was denied. Allow mic access in browser settings to record voice messages.");
		}
	};
	const handleToggleSaveGroupMessage = async (msg) => {
		const existing = savedBySourceMsgId.get(msg.id);
		if (existing) {
			setSavedItems((prev) => {
				const next = prev.filter((item) => item.id !== existing.id);
				if (isDemoMode) localStorage.setItem(`ss_saved_items_${profile.uid}`, JSON.stringify(next));
				return next;
			});
			if (!isDemoMode) await removeSavedChatItemFromFirestore(profile.uid, existing.id);
			return;
		}
		const scope = chatScope === "section" ? "section" : "class";
		const roomId = scope === "section" ? sectionRoomId : classRoomId;
		const item = buildSavedItemFromGroupMessage(profile.uid, scope, roomId, msg);
		if (!item) return;
		setSavedItems((prev) => {
			const next = [item, ...prev.filter((i) => i.id !== item.id)];
			if (isDemoMode) localStorage.setItem(`ss_saved_items_${profile.uid}`, JSON.stringify(next));
			return next;
		});
		if (!isDemoMode) await saveChatItemToFirestore(profile.uid, item);
	};
	const handleToggleSaveDirectMessage = async (msg) => {
		const existing = savedBySourceMsgId.get(msg.id);
		if (existing) {
			setSavedItems((prev) => {
				const next = prev.filter((item) => item.id !== existing.id);
				if (isDemoMode) localStorage.setItem(`ss_saved_items_${profile.uid}`, JSON.stringify(next));
				return next;
			});
			if (!isDemoMode) await removeSavedChatItemFromFirestore(profile.uid, existing.id);
			return;
		}
		if (!selectedPeer) return;
		const item = buildSavedItemFromDirectMessage(profile.uid, activeDirectChatId, selectedPeer.uid, selectedPeer.nickname || selectedPeer.displayName, msg);
		if (!item) return;
		setSavedItems((prev) => {
			const next = [item, ...prev.filter((i) => i.id !== item.id)];
			if (isDemoMode) localStorage.setItem(`ss_saved_items_${profile.uid}`, JSON.stringify(next));
			return next;
		});
		if (!isDemoMode) await saveChatItemToFirestore(profile.uid, item);
	};
	const handleRemoveSavedItem = async (itemId) => {
		setSavedItems((prev) => {
			const next = prev.filter((i) => i.id !== itemId);
			if (isDemoMode) localStorage.setItem(`ss_saved_items_${profile.uid}`, JSON.stringify(next));
			return next;
		});
		if (!isDemoMode) await removeSavedChatItemFromFirestore(profile.uid, itemId);
	};
	const handleJumpToSavedMessage = (item) => {
		setSavedDrawerOpen(false);
		setChatSearchQuery("");
		setShowAllDays(false);
		setSelectedSessionDate(item.sessionDate || todaySessionDate);
		if (item.sourceScope === "direct" && item.peerUid) {
			setChatScope("direct");
			setSelectedPeerUid(item.peerUid);
		} else if (item.sourceScope === "section") setChatScope("section");
		else setChatScope("class");
		setHighlightedMessageId(item.sourceMessageId);
		window.setTimeout(() => {
			const el = document.getElementById(`chat-msg-${item.sourceMessageId}`);
			if (el) el.scrollIntoView({
				behavior: "smooth",
				block: "center"
			});
		}, 180);
		window.setTimeout(() => setHighlightedMessageId(null), 3200);
	};
	const handleBlockPeer = async (peerUid, peerName) => {
		if (peerUid === profile.uid) return;
		const rec = {
			uid: profile.uid,
			peerUid,
			peerName,
			blockedAtMs: Date.now()
		};
		setBlockedPeers((prev) => {
			const next = [rec, ...prev.filter((p) => p.peerUid !== peerUid)];
			if (isDemoMode) localStorage.setItem(`ss_blocked_peers_${profile.uid}`, JSON.stringify(next));
			return next;
		});
		if (selectedPeerUid === peerUid) setSelectedPeerUid(null);
		setNotice(`Blocked ${peerName}. Their messages are hidden; manage blocked classmates anytime in Blocked Users.`);
		if (!isDemoMode) await blockPeerInFirestore(profile.uid, peerUid, peerName);
	};
	const handleUnblockPeer = async (peerUid) => {
		setBlockedPeers((prev) => {
			const next = prev.filter((p) => p.peerUid !== peerUid);
			if (isDemoMode) localStorage.setItem(`ss_blocked_peers_${profile.uid}`, JSON.stringify(next));
			return next;
		});
		if (!isDemoMode) await unblockPeerInFirestore(profile.uid, peerUid);
	};
	const handleSubmitMessageReport = async (reason, details) => {
		if (!reportTarget) return;
		setSubmittingReport(true);
		try {
			const roomOrChatId = chatScope === "direct" ? activeDirectChatId : chatScope === "section" ? sectionRoomId : classRoomId;
			if (!isDemoMode) await submitChatReportToFirestore(profile, {
				reportedUid: reportTarget.reportedUid,
				reportedName: reportTarget.reportedName,
				sourceScope: chatScope,
				roomOrChatId,
				messageId: reportTarget.messageId,
				reason,
				details,
				messageExcerpt: reportTarget.excerpt
			});
			setNotice(`Safety report submitted against message from ${reportTarget.reportedName}.`);
			setReportTarget(null);
		} catch (err) {
			setNotice(err instanceof Error ? err.message : "Unable to submit safety report.");
		} finally {
			setSubmittingReport(false);
		}
	};
	const handleSendChatMessage = async (e, overrideText) => {
		e.preventDefault();
		const rawText = (overrideText ?? chatText).trim();
		const hasLinkInput = Boolean(stagedLinkUrl.trim());
		if (!rawText && !stagedFile && !hasLinkInput || sendingChat) return;
		if (chatScope === "direct" && !selectedPeer) {
			setNotice("Choose a classmate from the Available or Same Class list to send a 1-to-1 message.");
			return;
		}
		if (chatScope === "direct" && selectedPeer && blockedPeerUidSet.has(selectedPeer.uid)) {
			setNotice("This classmate is blocked. Unblock them first to send a direct message.");
			return;
		}
		let validatedLink;
		if (hasLinkInput) {
			const check = validateSafeExternalUrl(stagedLinkUrl);
			if (!check.valid || !check.normalized || !check.hostname) {
				setNotice(check.reason || "Please enter a valid http:// or https:// website URL.");
				return;
			}
			validatedLink = {
				url: check.normalized,
				hostname: check.hostname,
				title: check.hostname
			};
		} else {
			const inlineLinks = extractSafeLinks(rawText);
			if (inlineLinks.length > 0) validatedLink = inlineLinks[0];
		}
		const composedText = validatedLink && !rawText.includes(validatedLink.url) ? rawText ? `${rawText}\n${validatedLink.url}` : validatedLink.url : rawText;
		setNotice(null);
		setFailedChatRetry(null);
		setSendingChat(true);
		const activeToday = getLocalDateString();
		setTodaySessionDate(activeToday);
		setSelectedSessionDate(activeToday);
		setShowAllDays(false);
		try {
			let uploadedAttachment;
			let messageType = validatedLink ? "link" : "text";
			if (stagedFile) {
				setUploadProgressPct(5);
				const scopeId = chatScope === "direct" ? activeDirectChatId || "direct" : chatScope === "class" ? classRoomId : sectionRoomId;
				uploadedAttachment = await prepareAndUploadChatMedia({
					file: stagedFile.file,
					uid: profile.uid,
					scopeId,
					kind: stagedFile.kind,
					isDemoMode,
					durationSec: stagedFile.durationSec,
					onProgress: (pct) => setUploadProgressPct(pct)
				});
				messageType = stagedFile.kind === "image" ? "image" : stagedFile.kind === "voice" ? "voice" : uploadedAttachment.mimeType === "application/pdf" ? "pdf" : "document";
			}
			if (chatScope === "direct" && selectedPeer) {
				if (isDemoMode) {
					const chatId = buildDirectChatId(profile.uid, selectedPeer.uid);
					const myMsg = {
						id: `demo_dm_${Date.now()}`,
						chatId,
						senderId: profile.uid,
						senderName: profile.nickname || profile.displayName,
						...profile.avatarDataUrl ? { senderAvatarUrl: profile.avatarDataUrl } : {},
						recipientId: selectedPeer.uid,
						...selectedConceptTag ? { conceptTag: selectedConceptTag } : {},
						sessionDate: activeToday,
						messageType,
						...uploadedAttachment ? { attachment: uploadedAttachment } : {},
						...validatedLink ? { linkPreview: validatedLink } : {},
						deliveryStatus: "delivered",
						text: composedText || uploadedAttachment?.name || "Attachment",
						createdAt: (/* @__PURE__ */ new Date()).toISOString()
					};
					setDemoDirectMessages((prev) => ({
						...prev,
						[chatId]: [...prev[chatId] || [], myMsg]
					}));
				} else {
					const res = await sendDirectChatMessage(profile, {
						uid: selectedPeer.uid,
						schoolId: selectedPeer.schoolId,
						classLevel: selectedPeer.classLevel
					}, composedText, selectedConceptTag || void 0, {
						sessionDate: activeToday,
						messageType,
						attachment: uploadedAttachment,
						linkPreview: validatedLink
					});
					if (res.chatId) setReadyDirectChatIds((prev) => ({
						...prev,
						[res.chatId]: true
					}));
					onDirectMessageSent?.(selectedPeer, res.chatId || buildDirectChatId(profile.uid, selectedPeer.uid), composedText || uploadedAttachment?.name || "Attachment");
				}
				if (isDemoMode) onDirectMessageSent?.(selectedPeer, buildDirectChatId(profile.uid, selectedPeer.uid), composedText || uploadedAttachment?.name || "Attachment");
			} else {
				const isClassScope = chatScope === "class";
				const targetRoomId = isClassScope ? classRoomId : sectionRoomId;
				const roomSection = isClassScope ? "ALL" : mySectionLabel;
				if (isDemoMode) {
					const demoMsg = {
						id: `demo_msg_${Date.now()}`,
						roomId: targetRoomId,
						classLevel: profile.classLevel,
						section: mySectionLabel,
						authorId: profile.uid,
						authorName: profile.nickname || profile.displayName,
						...profile.avatarDataUrl ? { authorAvatarUrl: profile.avatarDataUrl } : {},
						...selectedConceptTag ? { conceptTag: selectedConceptTag } : {},
						sessionDate: activeToday,
						messageType,
						...uploadedAttachment ? { attachment: uploadedAttachment } : {},
						...validatedLink ? { linkPreview: validatedLink } : {},
						deliveryStatus: "delivered",
						text: composedText || uploadedAttachment?.name || "Attachment",
						createdAt: (/* @__PURE__ */ new Date()).toISOString()
					};
					if (isClassScope) setDemoClassMessages((prev) => [...prev, demoMsg]);
					else setDemoSectionMessages((prev) => [...prev, demoMsg]);
					onGroupMessageSent?.(isClassScope ? "class" : "section", targetRoomId, composedText || uploadedAttachment?.name || "Attachment");
				} else {
					await sendSectionChatMessage(targetRoomId, profile, composedText, {
						sectionOverride: roomSection,
						conceptTag: selectedConceptTag || void 0,
						sessionDate: activeToday,
						messageType,
						attachment: uploadedAttachment,
						linkPreview: validatedLink
					});
					onGroupMessageSent?.(isClassScope ? "class" : "section", targetRoomId, composedText || uploadedAttachment?.name || "Attachment");
				}
			}
			setChatText("");
			setStagedLinkUrl("");
			setShowLinkInput(false);
			clearStagedAttachment();
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Unable to send message.";
			setFailedChatRetry({
				text: rawText,
				error: msg
			});
			setNotice(msg);
		} finally {
			setSendingChat(false);
			setUploadProgressPct(null);
		}
	};
	const handlePublishPost = async (e) => {
		e.preventDefault();
		if (!postTitle.trim() || !postBody.trim()) return;
		if (isDemoMode || !profile.schoolId) {
			setNotice("Sign in with a verified school membership to publish posts to your private classroom.");
			return;
		}
		setNotice(null);
		try {
			await createCommunityPost(profile.schoolId, {
				schoolId: profile.schoolId,
				classLevel: profile.classLevel,
				section: profile.section || "A",
				subject: postSubject,
				title: postTitle.trim(),
				body: postBody.trim(),
				authorId: profile.uid,
				authorName: profile.nickname || profile.displayName
			});
			setPostTitle("");
			setPostBody("");
			await onRefreshCommunity();
			setNotice("Study discussion published to your classroom.");
		} catch (err) {
			setNotice(err instanceof Error ? err.message : "Unable to publish discussion post.");
		}
	};
	const allCombinedSchools = (0, import_react.useMemo)(() => mergeUniqueSchools(liveSchools, schools, ALL_INDIA_SCHOOLS), [liveSchools, schools]);
	const filteredDirectorySchools = (0, import_react.useMemo)(() => filterSchoolsByQuery(allCombinedSchools, schoolQuery, stateFilter), [
		allCombinedSchools,
		schoolQuery,
		stateFilter
	]);
	const lastAutoSchoolSearchRef = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		const q = schoolQuery.trim();
		if (q.length < 2) return;
		const key = `${q.toLowerCase()}|${stateFilter}`;
		if (lastAutoSchoolSearchRef.current === key) return;
		const timer = window.setTimeout(() => {
			lastAutoSchoolSearchRef.current = key;
			setSearchingLive(true);
			searchLiveIndianSchools(q, stateFilter).then((res) => {
				if (res.schools?.length) setLiveSchools((prev) => mergeUniqueSchools(res.schools || [], prev));
				if (res.sources?.length) setLiveSources(res.sources);
			}).catch(() => {}).finally(() => {
				setSearchingLive(false);
			});
		}, 280);
		return () => window.clearTimeout(timer);
	}, [schoolQuery, stateFilter]);
	const handleLiveIndiaSearch = async (overrideQuery) => {
		const q = (overrideQuery ?? schoolQuery).trim();
		if (overrideQuery !== void 0) setSchoolQuery(overrideQuery);
		if (q.length < 2 && stateFilter === "All") {
			setNotice("Type a school name, town, mandal, PIN code, or district (or choose a State) to search all 14.9 lakh Indian schools.");
			return;
		}
		setSearchingLive(true);
		setNotice(null);
		try {
			const res = await searchLiveIndianSchools(q, stateFilter);
			setLiveSchools((prev) => mergeUniqueSchools(res.schools || [], prev));
			setLiveSources(res.sources || []);
			if (res.schools?.length) setNotice(`Found ${res.schools.length} live schools matching "${q || stateFilter}". Tap "Connect" on your school or register any unlisted branch below.`);
			else setNotice(`No live results found for "${q}". Use the "Add & Connect Now" card or the Register form below.`);
		} catch (err) {
			setNotice(err instanceof Error ? err.message : "Live school lookup failed.");
		} finally {
			setSearchingLive(false);
		}
	};
	const handleJoinSchool = async (targetSchoolId) => {
		const idToJoin = targetSchoolId || selectedSchoolId;
		if (!idToJoin) return;
		const chosen = allCombinedSchools.find((s) => s.id === idToJoin);
		if (isDemoMode) {
			await onUpdateProfileSchool(idToJoin, chosen?.name || "School");
			setNotice(`Demo preview switched to "${chosen?.name || "School"}".`);
			return;
		}
		setNotice(null);
		try {
			const alreadyInFirestore = schools.some((s) => s.id === idToJoin);
			const status = chosen && !alreadyInFirestore ? await joinDirectorySchool(chosen, profile, joinCode) : await joinSchoolWithCode(idToJoin, profile, joinCode);
			await onUpdateProfileSchool(idToJoin, chosen?.name || "School");
			setNotice(status === "approved" ? `Connected to ${chosen?.name || "your school"}! Welcome to your private classroom.` : "Membership request submitted for teacher/school admin approval.");
			await onRefreshCommunity();
		} catch (err) {
			setNotice(err instanceof Error ? err.message : "Could not join school.");
		}
	};
	const handleCreateSchool = async (e) => {
		e.preventDefault();
		if (!newSchoolName.trim() || !newSchoolCity.trim() || isDemoMode) return;
		setNotice(null);
		try {
			const created = await registerSchool({
				name: newSchoolName.trim(),
				city: newSchoolCity.trim(),
				state: newSchoolState,
				country: profile.country || "India",
				board: profile.board,
				verificationCode: newSchoolCode.trim() || "STUDY-2026",
				createdBy: profile.uid
			}, profile);
			await onUpdateProfileSchool(created.id, created.name);
			setNotice(`Registered "${created.name}" (${newSchoolCity.trim()}, ${newSchoolState}) with verification code ${created.verificationCode}.`);
			setSchools((p) => [created, ...p]);
			setNewSchoolName("");
			setNewSchoolCity("");
			await onRefreshCommunity();
		} catch (err) {
			setNotice(err instanceof Error ? err.message : "Could not register school.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
					children: t.sections.communityTitle
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-slate-500 dark:text-slate-400",
					children: [
						t.sections.communityDesc,
						" · ",
						profile.schoolName || "School",
						" · ",
						t.classLabel,
						" ",
						profile.classLevel,
						" · ",
						t.sectionLabel,
						" ",
						mySectionLabel,
						" · ",
						profile.academicYear
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setTab("classroom"),
							className: `px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${tab === "classroom" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400"}`,
							children: "Classmates & Chat"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setTab("focus"),
							className: `px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${tab === "focus" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400"}`,
							children: "Co-Study Room"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setTab("teacher"),
							className: `px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${tab === "teacher" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400"}`,
							children: "Teacher Portal"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setTab("parent"),
							className: `px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${tab === "parent" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400"}`,
							children: "Parent Progress"
						})
					]
				})]
			}),
			notice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-4 py-2.5 text-xs text-indigo-800 dark:text-indigo-200 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: notice }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setNotice(null),
					className: "font-semibold hover:underline cursor-pointer shrink-0",
					children: "Dismiss"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-5 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-4 h-4 text-indigo-500" }),
							"All-India Schools Directory (",
							INDIA_UDISE_SCALE_SUMMARY.totalSchoolsLabel,
							" UDISE+ Coverage · ",
							allCombinedSchools.length,
							" Loaded + Live Search)"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: profile.schoolName ? `Current School: ${profile.schoolName} — connect with all Class ${profile.classLevel} classmates here` : "Search Rajahmundry schools (Tirumala, Sri Gowthami, Bhashyam, ZPHS) or run a live search across all 14.9 lakh+ Indian schools."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setShowAllIndiaBrowser((p) => !p),
						className: "px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0",
						children: showAllIndiaBrowser || !profile.schoolId ? "Hide Directory" : "Browse All-India Schools"
					})]
				}), (showAllIndiaBrowser || !profile.schoolId) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 pt-3 border-t border-slate-200 dark:border-slate-800",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-12 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "sm:col-span-6 relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: schoolQuery,
										onChange: (e) => setSchoolQuery(e.target.value),
										onKeyDown: (e) => {
											if (e.key === "Enter") {
												e.preventDefault();
												handleLiveIndiaSearch();
											}
										},
										placeholder: "Search school, town, mandal, district (e.g. Tirumala, Sri Gowthami, Rajahmundry)...",
										className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Filter schools by State or UT",
									value: stateFilter,
									onChange: (e) => setStateFilter(e.target.value),
									className: "sm:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "All",
										children: "All 28 States & 8 UTs"
									}), INDIAN_STATES_AND_UTS.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: st,
										children: st
									}, st))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void handleLiveIndiaSearch(),
									disabled: searchingLive,
									className: "sm:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-60",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5" }), searchingLive ? "Searching India..." : "Search 14.9L+ Live"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 text-[11px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-slate-500 dark:text-slate-400",
								children: "Quick find:"
							}), [
								"Rajahmundry",
								"Tirumala",
								"Sri Gowthami",
								"Kakinada",
								"Vijayawada",
								"Hyderabad",
								"Kendriya Vidyalaya"
							].map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSchoolQuery(preset),
								className: "px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer",
								children: preset
							}, preset))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1",
							children: [
								filteredDirectorySchools.slice(0, 60).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-semibold text-slate-900 dark:text-white",
											children: s.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] text-slate-500 dark:text-slate-400 mt-0.5",
											children: [
												s.city,
												s.district && s.district !== s.city ? ` (${s.district})` : "",
												", ",
												s.state || s.country
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5",
											children: [
												s.board,
												" · ",
												s.schoolType || "Verified School",
												s.udiseCode ? ` · UDISE ${s.udiseCode}` : ""
											]
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70 dark:border-slate-800/70",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono text-[10px] text-slate-500",
											children: s.verificationCode
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => void handleJoinSchool(s.id),
											className: "px-2.5 py-1 rounded-md bg-indigo-600 text-white text-[11px] font-semibold hover:bg-indigo-500 cursor-pointer",
											children: profile.schoolId === s.id ? "Connected" : "Connect"
										})]
									})]
								}, s.id)),
								schoolQuery.trim().length >= 2 && !filteredDirectorySchools.some((s) => s.name.toLowerCase() === schoolQuery.trim().toLowerCase()) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-emerald-500/40 bg-emerald-500/8 p-3.5 flex flex-col justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-semibold text-emerald-700 dark:text-emerald-300",
										children: ["+ ", schoolQuery.trim()]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-600 dark:text-slate-300 mt-0.5",
										children: searchingLive ? "Checking live directory..." : "Can’t see your exact branch? Add & connect immediately!"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											const custom = buildInstantCustomSchool({
												query: schoolQuery,
												state: stateFilter,
												board: profile.board
											});
											setLiveSchools((prev) => mergeUniqueSchools([custom], prev));
											setSelectedSchoolId(custom.id);
											if (isDemoMode) {
												onUpdateProfileSchool(custom.id, custom.name);
												setNotice(`Switched preview school to "${custom.name}".`);
											} else {
												joinDirectorySchool(custom, profile, "SCH-2026").then(() => onUpdateProfileSchool(custom.id, custom.name));
												setNotice(`Added and connected to "${custom.name}" immediately!`);
											}
										},
										className: "px-3 py-1.5 rounded-md bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-500 cursor-pointer self-start",
										children: "Add & Connect Now"
									})]
								}),
								filteredDirectorySchools.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "col-span-full rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: searchingLive ? `Searching India's directory for "${schoolQuery}"...` : `No exact local match for "${schoolQuery}".` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void handleLiveIndiaSearch(),
										disabled: searchingLive,
										className: "px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-500 cursor-pointer",
										children: searchingLive ? "Searching..." : "Search 14.9L+ Live Directory"
									})]
								})
							]
						}),
						liveSources.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Verified sources:" }), liveSources.map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: src.uri,
								target: "_blank",
								rel: "noreferrer",
								className: "text-indigo-600 dark:text-indigo-400 hover:underline",
								children: src.title
							}, i))]
						})
					]
				})]
			}),
			!profile.schoolId && !isDemoMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "w-4 h-4 text-indigo-500" }), "Join With Teacher Verification Code"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: selectedSchoolId,
							onChange: (e) => setSelectedSchoolId(e.target.value),
							className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Select school..."
							}), filteredDirectorySchools.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: s.id,
								children: [
									s.name,
									" — ",
									s.city,
									s.state ? `, ${s.state}` : "",
									" (",
									s.board,
									")"
								]
							}, s.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								placeholder: "School Verification Code (optional for Directory)",
								value: joinCode,
								onChange: (e) => setJoinCode(e.target.value.toUpperCase()),
								className: "flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void handleJoinSchool(),
								className: "px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer",
								children: "Join"
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleCreateSchool,
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 text-indigo-500" }), "Register Any Unlisted School in India"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-3 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									placeholder: "School Full Name",
									value: newSchoolName,
									onChange: (e) => setNewSchoolName(e.target.value),
									className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									placeholder: "City / Town / Village",
									value: newSchoolCity,
									onChange: (e) => setNewSchoolCity(e.target.value),
									className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": "Select School State or UT",
									value: newSchoolState,
									onChange: (e) => setNewSchoolState(e.target.value),
									className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
									children: INDIAN_STATES_AND_UTS.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: st,
										children: st
									}, st))
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								placeholder: "Unique Code (e.g. TPS-10A)",
								value: newSchoolCode,
								onChange: (e) => setNewSchoolCode(e.target.value.toUpperCase()),
								className: "flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold cursor-pointer",
								children: "Register & Connect"
							})]
						})
					]
				})]
			}),
			tab === "classroom" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-8 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							ref: chatPanelRef,
							className: isFullscreenChat ? "fixed inset-0 z-50 flex flex-col h-[100dvh] w-screen bg-white dark:bg-slate-950" : "ss-glass-panel rounded-2xl overflow-hidden flex flex-col",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3.5 sm:p-5 border-b border-slate-200/80 dark:border-slate-800/80 space-y-3 shrink-0 bg-white/95 dark:bg-slate-950/95",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2.5 min-w-0",
												children: [isFullscreenChat && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setIsFullscreenChat(false),
													className: "min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer shrink-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), "Back"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
														className: "font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2 truncate",
														children: [chatScope === "direct" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 text-emerald-500 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-4 h-4 text-indigo-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "truncate",
															children: chatScope === "direct" ? selectedPeer ? `1-to-1 Chat · ${selectedPeer.nickname || selectedPeer.displayName}` : "Individual 1-to-1 Direct Chat" : chatScope === "class" ? `Class ${profile.classLevel} · ${profile.schoolName || profile.board} Concept Group` : `Class ${profile.classLevel} · Section ${mySectionLabel} Group`
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate",
														children: chatScope === "direct" ? selectedPeer ? `${formatPeerAvailability(selectedPeer)} · Class ${selectedPeer.classLevel} Sec ${selectedPeer.section || "A"}` : "Pick any available or same-class classmate for a private 1-to-1 chat." : chatScope === "class" ? `${profile.schoolName || profile.board} · Class ${profile.classLevel} across all sections` : `${profile.schoolName || profile.board} · Class ${profile.classLevel}${mySectionLabel}`
													})]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-1.5 shrink-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setShowChatSearch((p) => !p),
														title: "Search chat messages",
														className: `min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${showChatSearch ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200" : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "hidden sm:inline",
															children: "Search"
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setSavedDrawerOpen(true),
														className: "min-h-[38px] px-2.5 py-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 text-xs font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 inline-flex items-center gap-1.5 cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
															"Saved (",
															savedItems.length,
															")"
														] })]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setBlockedModalOpen(true),
														title: "Manage blocked users",
														className: "min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 inline-flex items-center gap-1 cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "hidden md:inline",
															children: [
																"Blocked (",
																blockedPeers.length,
																")"
															]
														})]
													}),
													!isFullscreenChat && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
														className: "hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5" }),
															avatarUploading ? "Saving..." : "Pic",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																type: "file",
																accept: "image/jpeg,image/png,image/webp",
																disabled: avatarUploading,
																onChange: (e) => void handleAvatarUpload(e),
																className: "hidden"
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setIsFullscreenChat((p) => !p),
														className: "min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer",
														children: [isFullscreenChat ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isFullscreenChat ? "Exit Full Screen" : "Full Screen" })]
													})
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setChatScope("class"),
													className: `min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-colors ${chatScope === "class" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-3.5 h-3.5 shrink-0" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "truncate",
															children: [
																"Class ",
																profile.classLevel,
																" Group"
															]
														}),
														unreadClassCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums",
															children: unreadClassCount > 99 ? "99+" : unreadClassCount
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setChatScope("section"),
													className: `min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-colors ${chatScope === "section" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-3.5 h-3.5 shrink-0" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "truncate",
															children: ["Section ", mySectionLabel]
														}),
														unreadSectionCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums",
															children: unreadSectionCount > 99 ? "99+" : unreadSectionCount
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setChatScope("direct"),
													className: `min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-colors ${chatScope === "direct" ? "bg-white dark:bg-emerald-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-3.5 h-3.5 shrink-0" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "truncate",
															children: "1-to-1 Private"
														}),
														unreadDirectTotal > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums",
															children: unreadDirectTotal > 99 ? "99+" : unreadDirectTotal
														})
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 text-slate-700 dark:text-slate-200 font-semibold",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "w-3.5 h-3.5 text-indigo-500" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: showAllDays ? "All Days History" : formatSessionDateHeading(selectedSessionDate, todaySessionDate) }),
													!showAllDays && selectedSessionDate === todaySessionDate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] font-medium text-emerald-600 dark:text-emerald-400",
														children: "· Fresh Daily Session"
													}),
													!showAllDays && selectedSessionDate !== todaySessionDate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] font-medium text-amber-600 dark:text-amber-400",
														children: "· Archived Session (Preserved)"
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => {
															setShowAllDays(false);
															setSelectedSessionDate(todaySessionDate);
														},
														className: `px-2.5 py-1 rounded-lg border font-semibold cursor-pointer shrink-0 ${!showAllDays && selectedSessionDate === todaySessionDate ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200" : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
														children: [
															"Today (",
															dailySessionMeta.counts.get(todaySessionDate) || 0,
															")"
														]
													}),
													dailySessionMeta.archivedDates.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
														"aria-label": "Open Archived Day Chat",
														value: !showAllDays && selectedSessionDate !== todaySessionDate ? selectedSessionDate : "",
														onChange: (e) => {
															if (!e.target.value) return;
															setShowAllDays(false);
															setSelectedSessionDate(e.target.value);
														},
														className: "px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-medium cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
															value: "",
															children: [
																"Archived Days (",
																dailySessionMeta.archivedDates.length,
																")"
															]
														}), dailySessionMeta.archivedDates.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
															value: d,
															children: [
																d,
																" (",
																dailySessionMeta.counts.get(d) || 0,
																" msgs)"
															]
														}, d))]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setShowAllDays((p) => !p),
														className: `px-2.5 py-1 rounded-lg border font-medium cursor-pointer shrink-0 inline-flex items-center gap-1 ${showAllDays ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200" : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-3 h-3" }), "All Days"]
													})
												]
											})]
										}),
										showChatSearch && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "text",
													value: chatSearchQuery,
													onChange: (e) => setChatSearchQuery(e.target.value),
													placeholder: "Search messages, files, senders, or concept tags across all days...",
													className: "w-full min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-8 py-1.5 text-xs"
												}),
												chatSearchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setChatSearchQuery(""),
													"aria-label": "Clear search",
													className: "absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-emerald-500" }),
													"Available now (",
													onlineOtherPeers.length,
													"):"
												]
											}), onlineOtherPeers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-slate-500 dark:text-slate-400",
												children: "No other classmates active in the last 3m — start a group note or pick a classmate from the right panel."
											}) : onlineOtherPeers.map((peer) => {
												const isSelected = chatScope === "direct" && selectedPeerUid === peer.uid;
												const peerUnread = unreadDirectByPeer.get(peer.uid) || 0;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => void handleStartDirectChat(peer),
													className: `inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium shrink-0 cursor-pointer transition-colors ${isSelected ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200" : "border-slate-200 dark:border-slate-700 bg-white/75 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-emerald-500/60"}`,
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
															name: peer.nickname || peer.displayName,
															avatarDataUrl: peer.avatarDataUrl,
															avatarConfig: peer.avatarConfig,
															hue: peer.avatarHue,
															size: "xs",
															isOnline: true
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: peer.nickname || peer.displayName }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[10px] text-slate-400",
															children: ["Sec ", peer.section || "A"]
														}),
														peerUnread > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums",
															children: peerUnread
														})
													]
												}, peer.uid);
											})]
										}),
										chatScope === "direct" && (directThreads.length > 0 || otherClassmates.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-slate-200/70 dark:border-slate-800/70",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0",
												children: "1-to-1 Classmates:"
											}), otherClassmates.slice(0, 12).map((peer) => {
												const online = isPeerCurrentlyAvailable(peer);
												const active = selectedPeerUid === peer.uid;
												const peerUnread = unreadDirectByPeer.get(peer.uid) || 0;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => void handleStartDirectChat(peer),
													className: `px-2.5 py-1 rounded-lg border text-[11px] font-medium shrink-0 cursor-pointer flex items-center gap-1.5 ${active ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200" : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 hover:border-indigo-400"}`,
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `w-1.5 h-1.5 rounded-full ${online ? "bg-emerald-500" : "bg-slate-400"}` }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: peer.nickname || peer.displayName }),
														peerUnread > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums",
															children: peerUnread
														})
													]
												}, peer.uid);
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `p-3.5 sm:p-5 space-y-3 overflow-y-auto bg-slate-50/55 dark:bg-slate-950/40 ${isFullscreenChat ? "flex-1 min-h-0" : "max-h-[48dvh] sm:max-h-[28rem] min-h-[240px]"}`,
									children: [chatScope === "direct" ? !selectedPeer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "py-10 text-center space-y-2.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-8 h-8 text-emerald-500 mx-auto" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold text-slate-700 dark:text-slate-200",
												children: "Select a classmate to chat 1-to-1"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-slate-500 dark:text-slate-400 max-w-md mx-auto",
												children: [
													"Tap anyone in the Available now bar above or pick a Class ",
													profile.classLevel,
													" classmate to start."
												]
											})
										]
									}) : filteredSessionDirectMessages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "py-10 text-center space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-7 h-7 text-emerald-500 mx-auto" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-medium text-slate-700 dark:text-slate-200",
												children: chatSearchQuery ? `No direct messages matching "${chatSearchQuery}"` : selectedSessionDate === todaySessionDate ? `Fresh daily session (${todaySessionDate}) with ${selectedPeer.nickname || selectedPeer.displayName}` : `No messages on ${selectedSessionDate}`
											}),
											dailySessionMeta.archivedDates.length > 0 && selectedSessionDate === todaySessionDate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													setShowAllDays(false);
													setSelectedSessionDate(dailySessionMeta.archivedDates[0]);
												},
												className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
												children: ["View archived messages from ", dailySessionMeta.archivedDates[0]]
											})
										]
									}) : filteredSessionDirectMessages.map((msg) => {
										const isMe = msg.senderId === profile.uid;
										const resolvedAvatar = msg.senderAvatarUrl || avatarByUid.get(msg.senderId);
										const bubbleMsg = {
											id: msg.id,
											senderId: msg.senderId,
											senderName: msg.senderName,
											senderAvatarUrl: resolvedAvatar,
											senderAvatarConfig: isMe ? profile.avatarConfig : avatarConfigByUid.get(msg.senderId),
											conceptTag: msg.conceptTag,
											messageType: msg.messageType,
											attachment: msg.attachment,
											linkPreview: msg.linkPreview,
											deliveryStatus: msg.deliveryStatus,
											text: msg.text,
											timeLabel: formatChatTime(msg.createdAt)
										};
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatMessageBubble, {
											message: bubbleMsg,
											isMe,
											isDirect: true,
											isSaved: savedBySourceMsgId.has(msg.id),
											isHighlighted: highlightedMessageId === msg.id,
											isDemoMode,
											onToggleSave: () => void handleToggleSaveDirectMessage(msg),
											onDelete: isMe ? () => void deleteDirectChatMessage(activeDirectChatId, msg.id) : void 0,
											onReport: !isMe ? () => setReportTarget({
												messageId: msg.id,
												reportedUid: msg.senderId,
												reportedName: msg.senderName,
												excerpt: msg.text || msg.attachment?.name || "Shared item"
											}) : void 0,
											onBlockPeer: !isMe ? () => void handleBlockPeer(msg.senderId, msg.senderName) : void 0,
											onOpenExternalUrl: (url) => setExternalLinkConfirm(url),
											onPreviewImage: (url, title) => setLightboxImage({
												url,
												title
											})
										}, msg.id);
									}) : filteredSessionGroupMessages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "py-10 text-center space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-7 h-7 text-indigo-400 mx-auto" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-medium text-slate-700 dark:text-slate-200",
												children: chatSearchQuery ? `No messages matching "${chatSearchQuery}"` : selectedSessionDate === todaySessionDate ? `Fresh daily session (${todaySessionDate}) — no messages sent today yet` : `No archived messages on ${selectedSessionDate}`
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-slate-500 dark:text-slate-400 max-w-md mx-auto",
												children: "Send text, study photos, voice explanations, PDFs, or safe resource links below. Past days remain archived in the date selector above."
											}),
											dailySessionMeta.archivedDates.length > 0 && selectedSessionDate === todaySessionDate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													setShowAllDays(false);
													setSelectedSessionDate(dailySessionMeta.archivedDates[0]);
												},
												className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
												children: [
													"Open previous day (",
													dailySessionMeta.archivedDates[0],
													")"
												]
											})
										]
									}) : filteredSessionGroupMessages.map((msg) => {
										const isMe = msg.authorId === profile.uid;
										const resolvedAvatar = msg.authorAvatarUrl || avatarByUid.get(msg.authorId);
										const authorPeer = peerByUid.get(msg.authorId);
										const authorSec = authorPeer?.section || (msg.section !== "ALL" ? msg.section : "");
										const currentRoomId = chatScope === "class" ? classRoomId : sectionRoomId;
										const bubbleMsg = {
											id: msg.id,
											senderId: msg.authorId,
											senderName: msg.authorName,
											senderAvatarUrl: resolvedAvatar,
											senderAvatarConfig: isMe ? profile.avatarConfig : avatarConfigByUid.get(msg.authorId),
											sectionLabel: chatScope === "class" ? authorSec : void 0,
											conceptTag: msg.conceptTag,
											messageType: msg.messageType,
											attachment: msg.attachment,
											linkPreview: msg.linkPreview,
											deliveryStatus: msg.deliveryStatus,
											text: msg.text,
											timeLabel: formatChatTime(msg.createdAt)
										};
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatMessageBubble, {
											message: bubbleMsg,
											isMe,
											isOnline: isMe || (authorPeer ? isPeerCurrentlyAvailable(authorPeer) : void 0),
											isSaved: savedBySourceMsgId.has(msg.id),
											isHighlighted: highlightedMessageId === msg.id,
											isDemoMode,
											onToggleSave: () => void handleToggleSaveGroupMessage(msg),
											onDelete: isMe ? () => void deleteSectionChatMessage(currentRoomId, msg.id) : void 0,
											onReport: !isMe ? () => setReportTarget({
												messageId: msg.id,
												reportedUid: msg.authorId,
												reportedName: msg.authorName,
												excerpt: msg.text || msg.attachment?.name || "Shared item"
											}) : void 0,
											onBlockPeer: !isMe ? () => void handleBlockPeer(msg.authorId, msg.authorName) : void 0,
											onOpenExternalUrl: (url) => setExternalLinkConfirm(url),
											onPreviewImage: (url, title) => setLightboxImage({
												url,
												title
											})
										}, msg.id);
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: chatBottomRef })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border-t border-slate-200/80 dark:border-slate-800/80 p-3 sm:p-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2.5 shrink-0 bg-white/95 dark:bg-slate-950/95",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, { className: "w-3 h-3" }), "Concept:"]
											}), conceptOptions.map((tag) => {
												const label = tag || "General";
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setSelectedConceptTag(tag),
													className: `px-2.5 py-1 rounded-md text-[11px] font-medium shrink-0 cursor-pointer border transition-colors ${selectedConceptTag === tag ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200" : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-400"}`,
													children: label
												}, label);
											})]
										}),
										uploadProgressPct !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-[11px] text-indigo-600 dark:text-indigo-300 font-semibold",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Uploading attachment..." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "tabular-nums",
													children: [uploadProgressPct, "%"]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-full bg-indigo-600 transition-all duration-150",
													style: { width: `${uploadProgressPct}%` }
												})
											})]
										}),
										failedChatRetry && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-700 dark:text-rose-200 flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "truncate",
												children: ["Failed: ", failedChatRetry.error]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: (ev) => void handleSendChatMessage(ev, failedChatRetry.text),
												className: "font-semibold underline shrink-0 cursor-pointer",
												children: "Retry"
											})]
										}),
										stagedFile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-2.5 flex items-center justify-between gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2.5 min-w-0",
												children: [stagedFile.kind === "image" && stagedFile.previewUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: stagedFile.previewUrl,
													alt: stagedFile.file.name,
													className: "w-11 h-11 rounded-lg object-cover shrink-0"
												}) : stagedFile.kind === "voice" && stagedFile.previewUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
													controls: true,
													src: stagedFile.previewUrl,
													className: "h-8 max-w-[200px]"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-6 h-6 text-indigo-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 text-xs",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-semibold text-slate-900 dark:text-white truncate",
														children: stagedFile.file.name
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-[11px] text-slate-500 tabular-nums",
														children: [stagedFile.kind === "voice" ? `${formatDurationSeconds(stagedFile.durationSec)} · ` : "", formatBytes(stagedFile.file.size)]
													})]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: clearStagedAttachment,
												"aria-label": "Remove staged attachment",
												className: "p-1.5 rounded-lg text-slate-500 hover:text-rose-500 cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
											})]
										}),
										showLinkInput && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "w-4 h-4 text-indigo-500 shrink-0" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "url",
													value: stagedLinkUrl,
													onChange: (e) => setStagedLinkUrl(e.target.value),
													placeholder: "Paste safe study URL (https://ncert.nic.in/...)",
													className: "flex-1 min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														setShowLinkInput(false);
														setStagedLinkUrl("");
													},
													"aria-label": "Close link input",
													className: "p-1.5 text-slate-400 hover:text-slate-600 cursor-pointer",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
											onSubmit: (e) => void handleSendChatMessage(e),
											className: "flex items-center gap-1.5 sm:gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													title: "Attach Photo",
													className: "min-h-[44px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-500 cursor-pointer shrink-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image$1, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "file",
														accept: "image/jpeg,image/png,image/webp,image/gif",
														disabled: sendingChat,
														onChange: (e) => handleSelectChatFile(e, "image"),
														className: "hidden"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													title: "Attach PDF or Document",
													className: "min-h-[44px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-500 cursor-pointer shrink-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "file",
														accept: ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,application/pdf",
														disabled: sendingChat,
														onChange: (e) => handleSelectChatFile(e, "document"),
														className: "hidden"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => void handleStartVoiceRecording(),
													title: isRecordingVoice ? "Stop voice recording" : "Record voice message",
													className: `min-h-[44px] px-2.5 inline-flex items-center justify-center gap-1 rounded-xl border text-xs font-semibold cursor-pointer shrink-0 ${isRecordingVoice ? "border-rose-500 bg-rose-600 text-white" : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-500"}`,
													children: [isRecordingVoice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "w-3.5 h-3.5 fill-current" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-4 h-4" }), isRecordingVoice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "tabular-nums",
														children: formatDurationSeconds(voiceElapsedSec)
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setShowLinkInput((p) => !p),
													title: "Share website link",
													className: `min-h-[44px] min-w-[40px] inline-flex items-center justify-center rounded-xl border cursor-pointer shrink-0 ${showLinkInput ? "border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300" : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-500"}`,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "w-4 h-4" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "text",
													maxLength: 1e3,
													value: chatText,
													onChange: (e) => setChatText(e.target.value),
													disabled: chatScope === "direct" && !selectedPeer,
													placeholder: chatScope === "direct" ? selectedPeer ? `Message ${selectedPeer.nickname || selectedPeer.displayName}...` : "Pick a classmate first..." : chatScope === "class" ? `Discuss a concept with Class ${profile.classLevel}...` : `Message Section ${mySectionLabel}...`,
													className: "flex-1 min-w-0 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs disabled:opacity-60"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "submit",
													disabled: sendingChat || !chatText.trim() && !stagedFile && !stagedLinkUrl.trim() || chatScope === "direct" && !selectedPeer,
													className: `min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50 shrink-0 ${chatScope === "direct" ? "bg-emerald-600 hover:bg-emerald-500" : "bg-indigo-600 hover:bg-indigo-500"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4 sm:w-3.5 sm:h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "hidden sm:inline",
														children: sendingChat ? "Sending..." : "Send"
													})]
												})
											]
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ss-glass-panel rounded-2xl p-6 space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base font-semibold text-slate-900 dark:text-white",
								children: "Classroom Announcements & Assignments"
							}), announcements.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: [
									"No announcements yet for Class ",
									profile.classLevel,
									" Section ",
									mySectionLabel,
									"."
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-slate-200 dark:divide-slate-800",
								children: announcements.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-3 space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-xs text-slate-500 dark:text-slate-400",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												a.type.toUpperCase(),
												" · ",
												a.subject || "General"
											] }), a.dueDate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Due: ", a.dueDate] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-sm font-semibold text-slate-900 dark:text-white",
											children: a.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
											children: a.body
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] text-slate-400",
											children: ["Posted by ", a.authorName]
										})
									]
								}, a.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ss-glass-panel rounded-2xl p-6 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-4 h-4 text-indigo-500" }),
										"Class ",
										profile.classLevel,
										" Concept Discussion Board"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: handlePublishPost,
									className: "space-y-2 pb-4 border-b border-slate-200 dark:border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col sm:flex-row gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: postSubject,
											onChange: (e) => setPostSubject(e.target.value),
											className: "min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs",
											children: profile.subjects.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: s,
												children: s
											}, s))
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											placeholder: "Share a concept insight or study doubt with classmates...",
											value: postTitle,
											onChange: (e) => setPostTitle(e.target.value),
											className: "flex-1 min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col sm:flex-row gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											placeholder: "Explain what you tried or share your intuition...",
											value: postBody,
											onChange: (e) => setPostBody(e.target.value),
											className: "flex-1 min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "submit",
											className: "min-h-[42px] px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer",
											children: "Post"
										})]
									})]
								}),
								posts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400",
									children: "Start a structured topic thread for your verified school classmates here, or use Group & 1-to-1 Chat above for live conversation."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-3",
									children: posts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-xs text-slate-500",
												children: [
													p.subject,
													" · by ",
													p.authorName
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-sm font-semibold text-slate-900 dark:text-white",
												children: p.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-600 dark:text-slate-300",
												children: p.body
											})
										]
									}, p.id))
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-4 space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-start justify-between gap-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4 text-emerald-500" }),
										profile.schoolName ? `${profile.schoolName} Members` : "Same School Roster",
										" (",
										sameSchoolAllPeers.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 mt-0.5",
									children: [onlineOtherPeers.length, " online right now · All classes, sections & staff updated live"]
								})] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-200/75 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-[11px]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setPeerFilter("school"),
										className: `min-h-[34px] px-1.5 py-1 rounded-md font-semibold cursor-pointer truncate tabular-nums ${peerFilter === "school" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
										children: [
											"All (",
											sameSchoolAllPeers.length,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setPeerFilter("available"),
										className: `min-h-[34px] px-1.5 py-1 rounded-md font-semibold cursor-pointer truncate tabular-nums ${peerFilter === "available" ? "bg-white dark:bg-emerald-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
										children: [
											"Live (",
											sameSchoolAllPeers.filter((p) => p.uid === profile.uid || isPeerCurrentlyAvailable(p)).length,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setPeerFilter("class"),
										className: `min-h-[34px] px-1.5 py-1 rounded-md font-semibold cursor-pointer truncate tabular-nums ${peerFilter === "class" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
										children: [
											"Cls ",
											profile.classLevel,
											" (",
											classAndSchoolPeers.length,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setPeerFilter("section"),
										className: `min-h-[34px] px-1.5 py-1 rounded-md font-semibold cursor-pointer truncate tabular-nums ${peerFilter === "section" ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
										children: [
											"Sec ",
											mySectionLabel,
											" (",
											mySectionOnlyPeers.length,
											")"
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: peerSearch,
									onChange: (e) => setPeerSearch(e.target.value),
									placeholder: "Find member by name, class, section, or role...",
									className: "w-full min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs"
								})]
							}),
							displayedPeers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400 py-2",
								children: peerFilter === "available" ? "No school members currently active in the last 3m. Switch to \"All\" to view or message everyone in your school." : `No matching members found. Invite classmates & teachers to join ${profile.schoolName || "your school"}!`
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-slate-200 dark:divide-slate-800 max-h-[28rem] overflow-y-auto pr-1",
								children: displayedPeers.map((friend) => {
									const isMe = friend.uid === profile.uid;
									const online = isMe || isPeerCurrentlyAvailable(friend);
									const statusLabel = isMe ? "Available now (You)" : formatPeerAvailability(friend);
									const display = friend.nickname || friend.displayName;
									const isDmActive = chatScope === "direct" && selectedPeerUid === friend.uid;
									const peerUnread = !isMe ? unreadDirectByPeer.get(friend.uid) || 0 : 0;
									const roleSlug = memberRoleByUid.get(friend.uid) || "student";
									const roleLabel = roleSlug === "school_admin" ? "Admin" : roleSlug.charAt(0).toUpperCase() + roleSlug.slice(1);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "py-2.5 flex items-center justify-between gap-2 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2.5 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
												name: display,
												avatarDataUrl: friend.avatarDataUrl,
												avatarConfig: friend.avatarConfig,
												hue: friend.avatarHue,
												size: "sm",
												isOnline: online
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-medium text-slate-800 dark:text-slate-100 truncate flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "truncate",
														children: [
															display,
															" ",
															isMe ? "(You)" : ""
														]
													}), roleSlug !== "student" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[10px] font-semibold shrink-0",
														children: roleLabel
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-slate-500 dark:text-slate-400",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: online ? "text-emerald-600 dark:text-emerald-400 font-medium" : "",
															children: statusLabel
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
															"· Cls ",
															friend.classLevel,
															friend.section || "A"
														] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums",
															children: [
																"· Lv.",
																friend.level,
																" · ",
																(friend.xp || 0).toLocaleString(),
																" XP"
															]
														}),
														(friend.streakDays || 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "tabular-nums",
															children: [
																"· ",
																friend.streakDays,
																"d"
															]
														})
													]
												})]
											})]
										}), !isMe && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 shrink-0",
											children: [onChallengePeer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => onChallengePeer(friend),
												title: `Challenge ${display} to a Live Quiz Battle`,
												className: "min-h-[36px] px-2.5 py-1.5 rounded-lg border border-amber-500/45 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 whitespace-nowrap",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Swords, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Duel" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => void handleStartDirectChat(friend),
												className: `relative min-h-[36px] px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer shrink-0 inline-flex items-center gap-1 transition-colors ${isDmActive ? "bg-emerald-600 text-white" : "border border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20"}`,
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-3 h-3" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isDmActive ? "Chatting" : "Chat 1:1" }),
													peerUnread > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums",
														children: peerUnread
													})
												]
											})]
										})]
									}, friend.uid);
								})
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-6 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "w-4 h-4 text-emerald-500" }),
									"Full School Directory (",
									sameSchoolAllPeers.length,
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: "Every student, teacher, and parent in your school with live level, XP, and availability."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-slate-200 dark:divide-slate-800 max-h-80 overflow-y-auto pr-1",
								children: sameSchoolAllPeers.map((peer) => {
									const isMe = peer.uid === profile.uid;
									const roleLabel = (memberRoleByUid.get(peer.uid) || "student").replace("_", " ");
									const online = isMe || isPeerCurrentlyAvailable(peer);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "py-2.5 flex items-center justify-between gap-2 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
												name: peer.nickname || peer.displayName,
												avatarDataUrl: peer.avatarDataUrl || avatarByUid.get(peer.uid),
												avatarConfig: peer.avatarConfig || avatarConfigByUid.get(peer.uid),
												hue: peer.avatarHue,
												size: "xs",
												isOnline: online
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-medium text-slate-800 dark:text-slate-100 truncate",
													children: [
														peer.nickname || peer.displayName,
														" ",
														isMe ? "(You)" : ""
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400 capitalize truncate",
													children: [
														roleLabel,
														" · Class ",
														peer.classLevel,
														peer.section || "A"
													]
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-right shrink-0 tabular-nums",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-semibold text-indigo-600 dark:text-indigo-400",
												children: [
													"Lv.",
													peer.level,
													" · ",
													(peer.xp || 0).toLocaleString(),
													" XP"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: `text-[10px] ${online ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"}`,
												children: isMe ? "Online" : formatPeerAvailability(peer)
											})]
										})]
									}, peer.uid);
								})
							})
						]
					})]
				})]
			}),
			tab === "focus" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoStudyFocusRoom, { profile }),
			tab === "teacher" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeacherPortalPanel, {
				profile,
				isDemoMode,
				members,
				announcements,
				submissions,
				leaderboard,
				studentSummaries,
				onUpdateProfile,
				onApproveMember,
				onReviewSubmission,
				onAnnouncementPublished,
				onRefreshCommunity
			}),
			tab === "parent" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParentPortalPanel, {
				profile,
				isDemoMode,
				exams,
				studyPlans,
				announcements,
				linkedChildren,
				linkedChildAnnouncements,
				onUpdateProfile,
				onLinkChildByCode,
				onUnlinkChild
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SavedItemsDrawer, {
				open: savedDrawerOpen,
				items: savedItems,
				onClose: () => setSavedDrawerOpen(false),
				onJumpToMessage: handleJumpToSavedMessage,
				onRemoveItem: (id) => void handleRemoveSavedItem(id),
				onOpenExternalUrl: (url) => setExternalLinkConfirm(url),
				onPreviewImage: (url, title) => setLightboxImage({
					url,
					title
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLinkModal, {
				url: externalLinkConfirm,
				onClose: () => setExternalLinkConfirm(null)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLightboxModal, {
				image: lightboxImage,
				onClose: () => setLightboxImage(null)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportMessageModal, {
				target: reportTarget,
				submitting: submittingReport,
				onClose: () => setReportTarget(null),
				onSubmit: handleSubmitMessageReport
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BlockedPeersModal, {
				open: blockedModalOpen,
				blockedPeers,
				onClose: () => setBlockedModalOpen(false),
				onUnblock: handleUnblockPeer
			})
		]
	});
};
var LeaderboardsView = ({ profile, leaderboard, onOpenSquads, onPlayLeagueQualifier, onRefreshAllXp }) => {
	const [scope, setScope] = (0, import_react.useState)(profile.schoolId ? "school" : "section");
	const [refreshingXp, setRefreshingXp] = (0, import_react.useState)(false);
	const [selectedSubject, setSelectedSubject] = (0, import_react.useState)(profile.subjects[0] || "Mathematics");
	const [squads, setSquads] = (0, import_react.useState)([]);
	const t = getTranslations(profile.preferredLanguage);
	(0, import_react.useEffect)(() => {
		if (profile.subjects.length > 0 && !profile.subjects.includes(selectedSubject)) setSelectedSubject(profile.subjects[0]);
	}, [profile.subjects, selectedSubject]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		fetch(`/api/squads/list?schoolId=${encodeURIComponent(profile.schoolId || "")}&classLevel=${encodeURIComponent(profile.classLevel)}`).then((res) => res.ok ? res.json() : null).then((data) => {
			if (!cancelled && data && Array.isArray(data.squads)) setSquads(data.squads);
		}).catch(() => void 0);
		return () => {
			cancelled = true;
		};
	}, [profile.schoolId, profile.classLevel]);
	const visiblePeers = (0, import_react.useMemo)(() => leaderboard, [leaderboard]);
	const sorted = [...visiblePeers.filter((p) => {
		if (scope === "section") return (!profile.schoolId || p.schoolId === profile.schoolId) && p.classLevel === profile.classLevel && (p.section || "A").trim().toUpperCase() === (profile.section || "A").trim().toUpperCase();
		if (scope === "class") return (!profile.schoolId || p.schoolId === profile.schoolId) && p.classLevel === profile.classLevel;
		if (scope === "school" && profile.schoolId) return p.schoolId === profile.schoolId;
		return true;
	})].sort((a, b) => {
		if (scope === "weekly") return b.weeklyXp - a.weeklyXp;
		if (scope === "monthly") return b.monthlyXp - a.monthlyXp;
		if (scope === "improvement") return (b.improvementScore || 0) - (a.improvementScore || 0);
		if (scope === "subject") return (b.subjectXp?.[selectedSubject] || 0) - (a.subjectXp?.[selectedSubject] || 0);
		return b.xp - a.xp;
	});
	const getScore = (entry) => scope === "weekly" ? entry.weeklyXp : scope === "monthly" ? entry.monthlyXp : scope === "improvement" ? entry.improvementScore || 0 : scope === "subject" ? entry.subjectXp?.[selectedSubject] || 0 : entry.xp;
	const scoreUnitLabel = scope === "improvement" ? "% Boost" : " XP";
	const topMaxXp = Math.max(20, ...sorted.slice(0, 5).map(getScore));
	const championForSubject = (sub) => {
		const top = [...visiblePeers].sort((a, b) => (b.subjectXp?.[sub] || 0) - (a.subjectXp?.[sub] || 0))[0];
		return top && (top.subjectXp?.[sub] || 0) > 0 ? `${top.nickname || top.displayName} (${top.subjectXp?.[sub]} XP)` : "Open for Champion";
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
					children: t.sections.leaderboardsTitle
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500 dark:text-slate-400",
					children: t.sections.leaderboardsDesc
				})] }), onRefreshAllXp && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: refreshingXp,
					onClick: () => {
						setRefreshingXp(true);
						Promise.resolve(onRefreshAllXp()).finally(() => setRefreshingXp(false));
					},
					className: "inline-flex items-center gap-2 rounded-xl border border-indigo-400/50 bg-indigo-500/10 hover:bg-indigo-500/20 px-4 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300 cursor-pointer disabled:opacity-60",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${refreshingXp ? "animate-spin" : ""}` }), refreshingXp ? "Refreshing XP..." : "Refresh Everyone’s XP"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeagueSeasonsPanel, {
				profile,
				leaderboard: visiblePeers,
				onPlayQualifier: onPlayLeagueQualifier
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
				children: (profile.subjects.length ? profile.subjects.slice(0, 4) : [
					"Mathematics",
					"Science",
					"English",
					"Social Science"
				]).map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-xl p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "w-3.5 h-3.5 text-amber-500" }),
							sub,
							" Champion"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm font-semibold text-slate-900 dark:text-white mt-1 truncate",
						children: championForSubject(sub)
					})]
				}, sub))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar max-w-full",
					children: [
						["section", "Section"],
						["class", "Class"],
						["school", "School"],
						["weekly", "Weekly"],
						["monthly", "Monthly"],
						["subject", "Subject-Wise"],
						["improvement", "Most Improved"]
					].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setScope(id),
						className: `min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${scope === id ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
						children: label
					}, id))
				}), scope === "subject" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: selectedSubject,
					onChange: (e) => setSelectedSubject(e.target.value),
					className: "min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium",
					children: profile.subjects.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: s,
						children: s
					}, s))
				})]
			}),
			sorted.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "ss-glass-panel rounded-2xl p-6 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-semibold text-slate-900 dark:text-white flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-4 h-4 text-amber-500" }), "Top Scholars Comparison"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-slate-500 dark:text-slate-400",
						children: scope === "weekly" ? "Weekly XP" : scope === "monthly" ? "Monthly XP" : scope === "improvement" ? "Score Improvement %" : scope === "subject" ? `${selectedSubject} XP` : "Total XP"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2.5",
					children: sorted.slice(0, 5).map((entry, idx) => {
						const score = getScore(entry);
						const pct = Math.max(4, Math.round(score / topMaxXp * 100));
						const isMe = entry.uid === profile.uid;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-medium text-slate-800 dark:text-slate-100",
									children: [
										"#",
										idx + 1,
										" ",
										entry.nickname || entry.displayName,
										" ",
										isMe ? "(You)" : ""
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono font-semibold tabular-nums text-indigo-600 dark:text-indigo-400",
									children: [
										scope === "improvement" ? `+${score}% Boost` : `${score} XP`,
										" · ",
										entry.streakDays,
										"d streak"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `h-full rounded-full transition-all duration-500 ${isMe ? "bg-indigo-500" : idx === 0 ? "bg-amber-500" : "bg-sky-500"}`,
									style: { width: `${pct}%` }
								})
							})]
						}, entry.uid);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "md:hidden divide-y divide-slate-200 dark:divide-slate-800",
					children: sorted.map((entry, idx) => {
						const isMe = entry.uid === profile.uid;
						const online = isMe || isPeerCurrentlyAvailable(entry);
						const score = getScore(entry);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `p-3.5 flex items-center justify-between gap-3 ${isMe ? "bg-indigo-500/10" : ""}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "w-7 text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400 shrink-0",
										children: ["#", idx + 1]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
										name: entry.nickname || entry.displayName,
										avatarDataUrl: entry.avatarDataUrl,
										avatarConfig: entry.avatarConfig,
										hue: entry.avatarHue,
										size: "sm",
										isOnline: online
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-sm font-semibold text-slate-900 dark:text-white truncate",
											children: [
												entry.nickname || entry.displayName,
												" ",
												isMe ? "(You)" : ""
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] text-slate-500 dark:text-slate-400 truncate",
											children: [
												"Class ",
												entry.classLevel,
												entry.section || "A",
												" · ",
												entry.board,
												entry.squadName ? ` · ${entry.squadName}` : ""
											]
										})]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-bold tabular-nums text-indigo-600 dark:text-indigo-400",
									children: [score, scoreUnitLabel]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 tabular-nums",
									children: ["Lv.", entry.level]
								})]
							})]
						}, entry.uid);
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden md:block overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left border-collapse",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 font-medium",
									children: "Rank"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 font-medium",
									children: "Scholar"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 font-medium",
									children: "Class / Squad"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 font-medium text-right",
									children: "Level"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 font-medium text-right",
									children: scope === "weekly" ? "Weekly XP" : scope === "monthly" ? "Monthly XP" : scope === "improvement" ? "Improvement Boost" : scope === "subject" ? `${selectedSubject} XP` : "Total XP"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-slate-200 dark:divide-slate-800 text-sm",
							children: sorted.map((entry, idx) => {
								const isMe = entry.uid === profile.uid;
								const online = isMe || isPeerCurrentlyAvailable(entry);
								const score = getScore(entry);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: isMe ? "bg-indigo-500/10 font-semibold" : "hover:bg-slate-50 dark:hover:bg-slate-800/40",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "py-3 px-4 tabular-nums",
											children: ["#", idx + 1]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-3 px-4",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
													name: entry.nickname || entry.displayName,
													avatarDataUrl: entry.avatarDataUrl,
													avatarConfig: entry.avatarConfig,
													hue: entry.avatarHue,
													size: "xs",
													isOnline: online
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													entry.nickname || entry.displayName,
													" ",
													isMe ? "(You)" : ""
												] })]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "py-3 px-4 text-xs text-slate-500 dark:text-slate-400",
											children: [
												"Class ",
												entry.classLevel,
												entry.section || "A",
												" · ",
												entry.board,
												entry.squadName ? ` · ${entry.squadName}` : ""
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "py-3 px-4 text-right tabular-nums",
											children: ["Lv.", entry.level]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "py-3 px-4 text-right tabular-nums text-indigo-600 dark:text-indigo-400 font-semibold",
											children: [score, scoreUnitLabel]
										})
									]
								}, entry.uid);
							})
						})]
					})
				})]
			}),
			squads.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "ss-glass-panel rounded-2xl p-6 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4 text-indigo-500" }),
							"Study Squad Team Leaderboard · Class ",
							profile.classLevel
						]
					}), onOpenSquads && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onOpenSquads,
						className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
						children: "Manage My Squad"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 md:grid-cols-2 gap-3",
					children: squads.slice(0, 4).map((sq, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-bold text-indigo-600 dark:text-indigo-400",
									children: [
										"#",
										idx + 1,
										" Squad · ",
										sq.members.length,
										" Scholars"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-bold text-slate-900 dark:text-white truncate",
									children: sq.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 truncate",
									children: sq.teamBadges.join(" · ")
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right shrink-0 tabular-nums",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-sm font-extrabold text-emerald-600 dark:text-emerald-400",
								children: [sq.weeklyScore, " pts"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-slate-500",
								children: "this week"
							})]
						})]
					}, sq.squadId))
				})]
			})
		]
	});
};
export { CommunityView, LeaderboardsView };
