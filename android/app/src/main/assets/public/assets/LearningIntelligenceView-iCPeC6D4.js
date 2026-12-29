import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Dr as ArrowRight, Dt as Microscope, Jn as CircleAlert, Kt as Lightbulb, Mr as require_react, O as TrendingUp, Z as Send, it as RefreshCw, j as Target, l as require_jsx_runtime, qn as CircleCheck, rr as Calendar, ur as Brain, vn as FlaskConical, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { a as SurfaceCard, i as SectionHeading, n as MetricTile, o as WorkspaceTabs, r as PageHeader, t as EmptyState } from "./DesignSystem-C4yQRzn9.js";
// src/components/views/LearningIntelligenceView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function getIntelKey(uid) {
	return `ss_learning_intel_v1_${uid || "guest"}`;
}
function loadLabverseSummary(uid) {
	try {
		const raw = localStorage.getItem(`ss_labverse_v1_${uid || "guest"}`);
		if (!raw) return {
			completed: 0,
			revisionIds: [],
			exams: 0
		};
		const p = JSON.parse(raw);
		return {
			completed: Array.isArray(p.completedActivityIds) ? p.completedActivityIds.length : 0,
			revisionIds: Array.isArray(p.revisionActivityIds) ? p.revisionActivityIds : [],
			exams: Array.isArray(p.examHistory) ? p.examHistory.length : 0
		};
	} catch {
		return {
			completed: 0,
			revisionIds: [],
			exams: 0
		};
	}
}
function loadIntelState(uid) {
	try {
		const raw = localStorage.getItem(getIntelKey(uid));
		if (!raw) return {
			dueDates: {},
			academicGoal: "",
			preferredStyle: "Step-by-Step Examples",
			savedPaths: []
		};
		const p = JSON.parse(raw);
		return {
			dueDates: p.dueDates && typeof p.dueDates === "object" ? p.dueDates : {},
			academicGoal: typeof p.academicGoal === "string" ? p.academicGoal : "",
			preferredStyle: p.preferredStyle === "Visual & Diagrams" || p.preferredStyle === "Hands-On Labs" || p.preferredStyle === "Practice & Tests" ? p.preferredStyle : "Step-by-Step Examples",
			savedPaths: Array.isArray(p.savedPaths) ? p.savedPaths : []
		};
	} catch {
		return {
			dueDates: {},
			academicGoal: "",
			preferredStyle: "Step-by-Step Examples",
			savedPaths: []
		};
	}
}
function addDaysIso(days) {
	const d = /* @__PURE__ */ new Date();
	d.setDate(d.getDate() + days);
	return d.toISOString();
}
function mapStudioToSection(studio) {
	const s = (studio || "").toLowerCase();
	if (s.includes("lab")) return "labverse";
	if (s.includes("exam")) return "exams";
	if (s.includes("note")) return "notes";
	if (s.includes("rev")) return "revision";
	return "tutor";
}
var LearningIntelligenceView = ({ profile, syllabi, progressMap, exams, mistakeVault, notes, onNavigate }) => {
	const [state, setState] = (0, import_react.useState)(() => loadIntelState(profile.uid));
	const [activeTab, setActiveTab] = (0, import_react.useState)("profile");
	const [toast, setToast] = (0, import_react.useState)(null);
	const [coachMode, setCoachMode] = (0, import_react.useState)("hint_first");
	const [coachQ, setCoachQ] = (0, import_react.useState)("");
	const [coachReply, setCoachReply] = (0, import_react.useState)(null);
	const [coachLoading, setCoachLoading] = (0, import_react.useState)(false);
	const [coachError, setCoachError] = (0, import_react.useState)(null);
	const [pathSubject, setPathSubject] = (0, import_react.useState)(profile.subjects?.[0] || "Science");
	const [pathTopic, setPathTopic] = (0, import_react.useState)("");
	const [pathLoading, setPathLoading] = (0, import_react.useState)(false);
	const [pathError, setPathError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setState(loadIntelState(profile.uid));
	}, [profile.uid]);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(getIntelKey(profile.uid), JSON.stringify(state));
		} catch {}
	}, [profile.uid, state]);
	const flash = (msg) => {
		setToast(msg);
		window.setTimeout(() => setToast(null), 2800);
	};
	const labSummary = (0, import_react.useMemo)(() => loadLabverseSummary(profile.uid), [profile.uid]);
	const progressEntries = (0, import_react.useMemo)(() => Object.values(progressMap), [progressMap]);
	const strongTopics = (0, import_react.useMemo)(() => progressEntries.filter((p) => (p.understandingScore ?? 0) >= 80 || p.completed).slice(0, 8), [progressEntries]);
	const weakTopics = (0, import_react.useMemo)(() => progressEntries.filter((p) => p.isWeak || (p.understandingScore ?? 0) > 0 && (p.understandingScore ?? 0) < 60).slice(0, 8), [progressEntries]);
	const openMistakes = (0, import_react.useMemo)(() => mistakeVault.filter((m) => m.status !== "cleared"), [mistakeVault]);
	const evaluatedExams = (0, import_react.useMemo)(() => exams.filter((e) => typeof e.evaluation?.percentage === "number"), [exams]);
	const avgExamScore = (0, import_react.useMemo)(() => {
		if (evaluatedExams.length === 0) return null;
		return Math.round(evaluatedExams.reduce((acc, e) => acc + (e.evaluation?.percentage || 0), 0) / evaluatedExams.length);
	}, [evaluatedExams]);
	const subjectStats = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const s of syllabi) {
			const total = s.units.reduce((a, u) => a + u.chapters.length, 0);
			map.set(s.subject, {
				subject: s.subject,
				chaptersDone: 0,
				totalChapters: total,
				avgScore: null,
				scoreSum: 0,
				scoreCnt: 0,
				mistakes: 0
			});
		}
		for (const p of progressEntries) {
			const cur = map.get(p.subject) || {
				subject: p.subject,
				chaptersDone: 0,
				totalChapters: 0,
				avgScore: null,
				scoreSum: 0,
				scoreCnt: 0,
				mistakes: 0
			};
			if (p.completed) cur.chaptersDone += 1;
			if ((p.understandingScore ?? 0) > 0) {
				cur.scoreSum += p.understandingScore;
				cur.scoreCnt += 1;
			}
			map.set(p.subject, cur);
		}
		for (const m of openMistakes) {
			const cur = map.get(m.subject) || {
				subject: m.subject,
				chaptersDone: 0,
				totalChapters: 0,
				avgScore: null,
				scoreSum: 0,
				scoreCnt: 0,
				mistakes: 0
			};
			cur.mistakes += 1;
			map.set(m.subject, cur);
		}
		return Array.from(map.values()).map((row) => ({
			...row,
			avgScore: row.scoreCnt > 0 ? Math.round(row.scoreSum / row.scoreCnt) : null
		}));
	}, [
		syllabi,
		progressEntries,
		openMistakes
	]);
	const revisionQueue = (0, import_react.useMemo)(() => {
		const list = [];
		weakTopics.forEach((w) => list.push({
			id: `wk_${w.chapterId}`,
			title: w.chapterTitle,
			subject: w.subject,
			source: "Weak Topic",
			target: "tutor"
		}));
		openMistakes.slice(0, 10).forEach((m) => list.push({
			id: `mk_${m.id}`,
			title: m.chapter || m.questionPrompt.slice(0, 60),
			subject: m.subject,
			source: "Mistake Notebook",
			target: "revision"
		}));
		labSummary.revisionIds.forEach((lid) => list.push({
			id: `lv_${lid}`,
			title: lid.replace(/_/g, " "),
			subject: "LABVERSE Practical",
			source: "Lab Needs Revision",
			target: "labverse"
		}));
		return list;
	}, [
		weakTopics,
		openMistakes,
		labSummary.revisionIds
	]);
	const profileContextString = (0, import_react.useMemo)(() => {
		return [
			`Board: ${profile.board}, Class/Level: ${profile.classLevel}, Preferred Style: ${state.preferredStyle}`,
			state.academicGoal ? `Goal: ${state.academicGoal}` : "",
			strongTopics.length > 0 ? `Strong Topics: ${strongTopics.map((t) => t.chapterTitle).slice(0, 5).join(", ")}` : "",
			weakTopics.length > 0 ? `Needs Help: ${weakTopics.map((t) => t.chapterTitle).slice(0, 5).join(", ")}` : "",
			`Open Mistakes: ${openMistakes.length}, Evaluated Exams: ${evaluatedExams.length}, LABVERSE Practicals Done: ${labSummary.completed}`
		].filter(Boolean).join("\n");
	}, [
		profile.board,
		profile.classLevel,
		state.preferredStyle,
		state.academicGoal,
		strongTopics,
		weakTopics,
		openMistakes.length,
		evaluatedExams.length,
		labSummary.completed
	]);
	const handleAskCoach = async () => {
		if (!coachQ.trim()) {
			setCoachError("Ask a question or paste a confusing concept.");
			return;
		}
		setCoachLoading(true);
		setCoachError(null);
		try {
			const res = await fetch("/api/intelligence/coach", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					question: coachQ.trim(),
					mode: coachMode,
					profileContext: profileContextString,
					language: profile.preferredLanguage || "English"
				})
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
			setCoachReply(data.reply);
		} catch (err) {
			setCoachError(err instanceof Error ? err.message : "Unable to reach AI Teacher.");
		} finally {
			setCoachLoading(false);
		}
	};
	const handleGeneratePath = async (topicOverride, subjectOverride) => {
		const t = (topicOverride ?? pathTopic).trim();
		const s = (subjectOverride ?? pathSubject).trim() || "Science";
		if (!t) {
			setPathError("Enter or select a topic to build an 8-step learning path.");
			return;
		}
		setPathLoading(true);
		setPathError(null);
		try {
			const res = await fetch("/api/intelligence/learning-path", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					topic: t,
					subject: s,
					board: profile.board,
					classLevel: profile.classLevel,
					language: profile.preferredLanguage || "English",
					profileContext: profileContextString
				})
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
			const plan = {
				topic: t,
				subject: s,
				summary: data.path.summary || "",
				prerequisites: Array.isArray(data.path.prerequisites) ? data.path.prerequisites : [],
				steps: Array.isArray(data.path.steps) ? data.path.steps : [],
				nextUnlockTopic: data.path.nextUnlockTopic || "",
				cautionNote: data.path.cautionNote || "",
				doneStepOrders: []
			};
			setState((prev) => ({
				...prev,
				savedPaths: [plan, ...prev.savedPaths].slice(0, 10)
			}));
			setPathTopic("");
			setActiveTab("path");
			flash(`Created personalised 8-step path for "${t}".`);
		} catch (err) {
			setPathError(err instanceof Error ? err.message : "Failed to build learning path.");
		} finally {
			setPathLoading(false);
		}
	};
	const togglePathStep = (pathIdx, stepOrder) => {
		setState((prev) => ({
			...prev,
			savedPaths: prev.savedPaths.map((pl, i) => {
				if (i !== pathIdx) return pl;
				const done = pl.doneStepOrders.includes(stepOrder);
				return {
					...pl,
					doneStepOrders: done ? pl.doneStepOrders.filter((x) => x !== stepOrder) : [...pl.doneStepOrders, stepOrder]
				};
			})
		}));
	};
	const scheduleRevision = (itemId, days, label) => {
		setState((prev) => ({
			...prev,
			dueDates: {
				...prev.dueDates,
				[itemId]: addDaysIso(days)
			}
		}));
		flash(`Scheduled "${label}" for review in ${days} day(s).`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				meta: `${profile.board} · Class ${profile.classLevel} · Personalised AI Profile`,
				title: "AI Personal Learning Intelligence",
				description: "Your individual learning profile, adaptive hint-first AI teacher, 8-step personalised remediation paths, spaced-repetition revision engine, and multi-source performance analytics linked directly to LABVERSE and your exams.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onNavigate("labverse"),
					className: "min-h-[38px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Microscope, { className: "w-3.5 h-3.5 text-indigo-500" }), " Open LABVERSE"]
				})
			}),
			toast && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "status",
				className: "rounded-xl border border-emerald-300/60 dark:border-emerald-700/60 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-200 flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: toast })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Chapters Completed",
						value: strongTopics.length,
						helper: `${weakTopics.length} flagged weak`,
						icon: Target,
						onClick: () => setActiveTab("performance")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "LABVERSE Practicals",
						value: labSummary.completed,
						helper: `${labSummary.exams} practical exam(s)`,
						icon: FlaskConical,
						onClick: () => onNavigate("labverse")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Open Mistakes",
						value: openMistakes.length,
						helper: `${notes.length} saved notes`,
						icon: CircleAlert,
						onClick: () => setActiveTab("revision")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Exam Average",
						value: avgExamScore !== null ? `${avgExamScore}%` : "—",
						helper: evaluatedExams.length < 3 ? `${evaluatedExams.length} test(s) — take more for trend` : `${evaluatedExams.length} tests analysed`,
						icon: TrendingUp,
						onClick: () => setActiveTab("performance")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceTabs, {
				activeId: activeTab,
				onChange: setActiveTab,
				ariaLabel: "AI Learning Intelligence tabs",
				tabs: [
					{
						id: "profile",
						label: "AI Profile & Teacher",
						icon: Brain
					},
					{
						id: "path",
						label: "Learning Path",
						icon: Sparkles,
						count: state.savedPaths.length || void 0
					},
					{
						id: "revision",
						label: "Spaced Revision",
						icon: RefreshCw,
						count: revisionQueue.length || void 0
					},
					{
						id: "performance",
						label: "Performance Intel",
						icon: TrendingUp
					}
				]
			}),
			activeTab === "profile" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white",
							children: "Your Learning Preferences & Academic Goals"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1 block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
									children: "Academic Goal"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: state.academicGoal,
									onChange: (e) => setState((prev) => ({
										...prev,
										academicGoal: e.target.value
									})),
									placeholder: "e.g., Master Electricity & achieve strong conceptual clarity",
									className: "w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "space-y-1 block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
									children: "Preferred Teaching Style"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: state.preferredStyle,
									onChange: (e) => setState((prev) => ({
										...prev,
										preferredStyle: e.target.value
									})),
									className: "w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Step-by-Step Examples" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Visual & Diagrams" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Hands-On Labs" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Practice & Tests" })
									]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-semibold text-emerald-700 dark:text-emerald-300 mb-1",
								children: [
									"Strong / Completed Topics (",
									strongTopics.length,
									")"
								]
							}), strongTopics.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-slate-600 dark:text-slate-300",
								children: strongTopics.map((t) => t.chapterTitle).join(" · ")
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-slate-500",
								children: "Complete chapters or quizzes to surface strengths."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-semibold text-amber-700 dark:text-amber-300 mb-1",
								children: [
									"Focus Topics (",
									weakTopics.length,
									")"
								]
							}), weakTopics.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-1.5",
								children: weakTopics.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleGeneratePath(w.chapterTitle, w.subject),
									className: "px-2.5 py-1 rounded-lg bg-amber-500/12 text-amber-800 dark:text-amber-200 hover:underline cursor-pointer",
									children: ["Build Path: ", w.chapterTitle]
								}, w.chapterId))
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-slate-500",
								children: "No weak chapters flagged yet — try any topic in Learning Path."
							})] })]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "w-4 h-4 text-indigo-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white",
								children: "Adaptive AI Teacher (Uses Your Profile)"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: [
								{
									id: "hint_first",
									label: "Hint Before Answer"
								},
								{
									id: "simple",
									label: "Simpler Language"
								},
								{
									id: "misconception",
									label: "Find Misconception"
								},
								{
									id: "diagram",
									label: "Visual Diagram"
								}
							].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setCoachMode(m.id),
								className: `px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${coachMode === m.id ? "bg-indigo-600 text-white border-indigo-600" : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
								children: m.label
							}, m.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: coachQ,
								onChange: (e) => setCoachQ(e.target.value),
								onKeyDown: (e) => {
									if (e.key === "Enter") handleAskCoach();
								},
								placeholder: "Ask any tricky concept (e.g., Why does current stay same in series circuits?)...",
								className: "flex-1 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleAskCoach,
								disabled: coachLoading,
								className: "min-h-[40px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" }), " Ask"]
							})]
						}),
						coachLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "Adapting explanation to your profile..."
						}),
						coachError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-rose-600 dark:text-rose-400",
							children: coachError
						}),
						coachReply && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed font-mono sm:font-sans",
							children: coachReply
						})
					]
				})]
			}),
			activeTab === "path" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white",
							children: "Build an 8-Step Personalised Learning Path"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs sm:text-sm text-slate-600 dark:text-slate-300",
							children: "Struggling with a chapter (e.g., Electricity, Quadratic Equations, Organic Chemistry)? Generate a step-by-step path from missing fundamentals → interactive demo → textbook activity → practice → mastery unlock."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs sm:text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: pathSubject,
									onChange: (e) => setPathSubject(e.target.value),
									placeholder: "Subject",
									className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: pathTopic,
									onChange: (e) => setPathTopic(e.target.value),
									onKeyDown: (e) => {
										if (e.key === "Enter") handleGeneratePath();
									},
									placeholder: "Topic (e.g., Electricity & Ohm's Law)",
									className: "sm:col-span-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleGeneratePath(),
									disabled: pathLoading,
									className: "min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer",
									children: pathLoading ? "Planning..." : "Generate Path"
								})
							]
						}),
						pathError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-rose-600 dark:text-rose-400",
							children: pathError
						})
					]
				}), state.savedPaths.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					title: "No personalised paths yet",
					description: "Enter a topic above (like Electricity, Trigonometry, or Cell Division) to generate your step-by-step mastery path.",
					icon: Sparkles
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-4",
					children: state.savedPaths.map((plan, pIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-medium text-indigo-600 dark:text-indigo-400",
										children: plan.subject
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display text-base font-semibold text-slate-900 dark:text-white",
										children: plan.topic
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300 mt-0.5",
										children: plan.summary
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-semibold tabular-nums text-slate-500",
									children: [
										plan.doneStepOrders.length,
										"/",
										plan.steps.length,
										" done"
									]
								})]
							}),
							plan.prerequisites.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Fundamentals first:" }),
									" ",
									plan.prerequisites.join(" · ")
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: plan.steps.map((st) => {
									const done = plan.doneStepOrders.includes(st.order);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-start gap-2.5 flex-1 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: done,
												onChange: () => togglePathStep(pIdx, st.order),
												className: "mt-1"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-0.5 text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: `font-semibold text-sm ${done ? "line-through text-slate-400" : "text-slate-900 dark:text-white"}`,
														children: [
															st.order,
															". [",
															st.phase,
															"] ",
															st.title
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-slate-600 dark:text-slate-300",
														children: st.detail
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[11px] text-slate-500",
														children: [
															"~",
															st.estimatedMins || 10,
															" min"
														]
													})
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => onNavigate(mapStudioToSection(st.targetStudio)),
											className: "px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-indigo-600 dark:text-indigo-300 inline-flex items-center gap-1 shrink-0 cursor-pointer",
											children: ["Launch ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
										})]
									}, st.order);
								})
							}),
							plan.nextUnlockTopic && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-emerald-700 dark:text-emerald-300",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Next Unlock:" }),
									" ",
									plan.nextUnlockTopic
								]
							})
						]
					}, `${plan.topic}_${pIdx}`))
				})]
			}),
			activeTab === "revision" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
					title: "Spaced-Repetition Revision Queue",
					subtitle: "Automatically pulls weak chapters, open mistakes, and LABVERSE activities flagged Needs Revision."
				}), revisionQueue.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					title: "Revision queue is clear",
					description: "Flag chapters for revision, record mistakes from exams, or flag practicals inside LABVERSE to schedule spaced repetition here.",
					icon: Calendar
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2.5",
					children: revisionQueue.map((item) => {
						const due = state.dueDates[item.id];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							padded: "sm",
							className: "flex flex-col md:flex-row md:items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-0.5 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-slate-500 dark:text-slate-400",
									children: [
										item.subject,
										" · ",
										item.source,
										due ? ` · Next review: ${new Date(due).toLocaleDateString()}` : ""
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold text-slate-900 dark:text-white",
									children: item.title
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-1.5 shrink-0 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => scheduleRevision(item.id, 1, item.title),
										className: "px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 cursor-pointer",
										children: "Again (1d)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => scheduleRevision(item.id, 3, item.title),
										className: "px-2.5 py-1 rounded-lg border border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300 cursor-pointer",
										children: "Good (3d)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => scheduleRevision(item.id, 14, item.title),
										className: "px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 cursor-pointer",
										children: "Mastered (14d)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onNavigate(item.target),
										className: "px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-semibold cursor-pointer",
										children: "Open"
									})
								]
							})]
						}, item.id);
					})
				})]
			}),
			activeTab === "performance" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					padded: "sm",
					className: "border-indigo-300/40 dark:border-indigo-700/40 bg-indigo-50/60 dark:bg-indigo-950/20 text-xs sm:text-sm text-indigo-900 dark:text-indigo-100",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Fair Assessment Principle:" }), " Study Sphere never judges your ability from a single test. Insights combine chapter understanding, repeated exam evaluations, mistake recovery, and LABVERSE hands-on practicals."]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 md:grid-cols-2 gap-3.5",
					children: subjectStats.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						title: "No subject analytics recorded yet",
						description: "Start tracking chapters in Syllabus or complete an exam to see multi-source subject mastery here.",
						icon: TrendingUp
					}) : subjectStats.map((st) => {
						const pct = st.totalChapters > 0 ? Math.round(st.chaptersDone / st.totalChapters * 100) : 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							padded: "sm",
							className: "space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-semibold text-slate-900 dark:text-white",
										children: st.subject
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-medium text-slate-500 tabular-nums",
										children: [
											st.chaptersDone,
											"/",
											st.totalChapters || "?",
											" chapters"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full bg-indigo-600 dark:bg-indigo-400 transition-all",
										style: { width: `${pct}%` }
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap justify-between gap-2 text-xs text-slate-500 dark:text-slate-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Understanding avg: ", st.avgScore !== null ? `${st.avgScore}%` : "Insufficient data"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Open mistakes: ", st.mistakes] })]
								})
							]
						}, st.subject);
					})
				})]
			})
		]
	});
};
export { LearningIntelligenceView };
