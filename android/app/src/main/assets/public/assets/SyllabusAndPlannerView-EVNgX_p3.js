import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { $n as Check, A as Timer, Jn as CircleAlert, Mr as require_react, Qn as ChevronDown, Sn as FileUp, Sr as BellOff, Xn as ChevronRight, _ as VolumeX, _r as BookOpenCheck, br as Bell, ct as Plus, f as Zap, j as Target, k as Trash2, l as require_jsx_runtime, lt as Play, mt as Pause, nt as RotateCcw, ot as Printer, qn as CircleCheck, rr as Calendar, v as Volume2, xr as BellRing, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { s as downloadTimetablePdf } from "./pdfExport-CcFQefTL.js";
import { t as InteractiveStemSimulators } from "./InteractiveStemSimulators-CEZu-fE6.js";
import { At as STATE_BOARD_AUTHORITIES, Dt as getSubjectsForBoardAndClass, Et as getInvalidSubjectsForBoardAndClass, Ft as getPreviousAcademicYear, H as computeExamCountdown, Nt as ACADEMIC_YEAR_OPTIONS, Ot as sanitizeSubjectsForBoardAndClass, Pt as getCurrentAcademicYear, U as computeSubjectMasteryAnalysis, W as generateBalanced95MasteryPlan, ht as postAiJson, jt as UNION_TERRITORY_AUTHORITIES, kt as NATIONAL_BOARD_AUTHORITIES, yt as getTranslations } from "./index-5vbXhW2x.js";
import { _ as sortExamSchedules, d as generateExamFocusedTimetable, i as useStudyReminders, o as addMinutesToHHMM, t as getLocalDateStr, u as formatReadableDate } from "./studyReminders-DhS31cet.js";
import { a as buildUpdatedCustomSyllabiMap, c as saveSyllabusSyncReport, i as UpcomingExamsManager, l as syncYearToYearSyllabi, n as ExamChapterPracticeSection, o as loadSyllabusSyncReport, r as ExamCountdownReminderStrip, s as needsYearToYearSyllabusCheck, t as DailyScheduleTableSection } from "./ExamScheduleAndDailyRoutine-BePjyHaY.js";
import { t as AiEngineSelector } from "./AiEngineSelector-BTZOXLNG.js";
import { t as BoardSelect } from "./BoardSelect-DwFJzXrz.js";
import { s as SyllabusUnitBars, t as DailyStudyBarChart } from "./Charts-vp2bkL1P.js";
import { h as stopFocusSoundscape, m as startFocusSoundscape, o as playFocusBellSound } from "./gameAudio-rcH9TKOE.js";
// src/components/FocusPomodoroTimer.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var PRESETS = [
	{
		id: "focus25",
		label: "25m Deep Focus",
		minutes: 25
	},
	{
		id: "marathon50",
		label: "50m Exam Block",
		minutes: 50
	},
	{
		id: "sprint15",
		label: "15m Quick Sprint",
		minutes: 15
	},
	{
		id: "break5",
		label: "5m Recharge",
		minutes: 5
	}
];
var SOUNDSCAPES = [
	{
		id: "off",
		label: "Silent"
	},
	{
		id: "rain",
		label: "Soft Rain"
	},
	{
		id: "brown",
		label: "Deep Focus"
	},
	{
		id: "cosmic",
		label: "Calm Tone"
	}
];
var FocusPomodoroTimer = ({ profile, syllabi, onLogCompletedSession }) => {
	const [presetMinutes, setPresetMinutes] = (0, import_react.useState)(25);
	const [secondsLeft, setSecondsLeft] = (0, import_react.useState)(1500);
	const [running, setRunning] = (0, import_react.useState)(false);
	const [soundscape, setSoundscape] = (0, import_react.useState)("off");
	const [selectedSubject, setSelectedSubject] = (0, import_react.useState)(profile.subjects[0] || "Mathematics");
	const [selectedChapter, setSelectedChapter] = (0, import_react.useState)("");
	const [completedNotice, setCompletedNotice] = (0, import_react.useState)(null);
	const [sessionsToday, setSessionsToday] = (0, import_react.useState)(0);
	const completionHandledRef = (0, import_react.useRef)(false);
	const chapterOptions = (0, import_react.useMemo)(() => {
		const syl = syllabi.find((s) => s.subject === selectedSubject);
		return syl ? syl.units.flatMap((u) => u.chapters.map((c) => c.title)) : [];
	}, [selectedSubject, syllabi]);
	(0, import_react.useEffect)(() => {
		if (profile.subjects.length > 0 && !profile.subjects.includes(selectedSubject)) setSelectedSubject(profile.subjects[0]);
	}, [profile.subjects, selectedSubject]);
	(0, import_react.useEffect)(() => {
		if (chapterOptions.length > 0 && (!selectedChapter || !chapterOptions.includes(selectedChapter))) setSelectedChapter(chapterOptions[0]);
	}, [chapterOptions, selectedChapter]);
	(0, import_react.useEffect)(() => {
		if (running && soundscape !== "off") startFocusSoundscape(soundscape);
		else stopFocusSoundscape();
		return () => {
			stopFocusSoundscape();
		};
	}, [running, soundscape]);
	(0, import_react.useEffect)(() => {
		if (!running) return;
		const id = window.setInterval(() => {
			setSecondsLeft((prev) => {
				if (prev <= 1) return 0;
				return prev - 1;
			});
		}, 1e3);
		return () => window.clearInterval(id);
	}, [running]);
	(0, import_react.useEffect)(() => {
		if (secondsLeft === 0 && running && !completionHandledRef.current) {
			completionHandledRef.current = true;
			setRunning(false);
			stopFocusSoundscape();
			playFocusBellSound();
			setSessionsToday((c) => c + 1);
			const now = /* @__PURE__ */ new Date();
			const startTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
			onLogCompletedSession({
				id: `pomo_${Date.now()}`,
				uid: profile.uid,
				date: getLocalDateStr(),
				startTime,
				durationMinutes: presetMinutes,
				subject: selectedSubject,
				chapterTitle: selectedChapter || `${selectedSubject} Deep Focus Session`,
				taskType: presetMinutes <= 5 ? "revision" : "practice",
				completed: true,
				source: "manual"
			}).catch(() => {});
			setCompletedNotice(`Completed ${presetMinutes} min focus session on ${selectedSubject} and logged to your Study Log.`);
		} else if (secondsLeft > 0) completionHandledRef.current = false;
	}, [
		onLogCompletedSession,
		presetMinutes,
		profile.uid,
		running,
		secondsLeft,
		selectedChapter,
		selectedSubject
	]);
	const selectPreset = (mins) => {
		setRunning(false);
		setPresetMinutes(mins);
		setSecondsLeft(mins * 60);
		setCompletedNotice(null);
	};
	const handleLogEarly = async () => {
		const elapsedMins = Math.max(1, Math.round((presetMinutes * 60 - secondsLeft) / 60));
		if (elapsedMins < 1) return;
		setRunning(false);
		stopFocusSoundscape();
		playFocusBellSound();
		setSessionsToday((c) => c + 1);
		const now = /* @__PURE__ */ new Date();
		const startTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
		await onLogCompletedSession({
			id: `pomo_${Date.now()}`,
			uid: profile.uid,
			date: getLocalDateStr(),
			startTime,
			durationMinutes: elapsedMins,
			subject: selectedSubject,
			chapterTitle: selectedChapter || `${selectedSubject} Focus Block`,
			taskType: "practice",
			completed: true,
			source: "manual"
		});
		setSecondsLeft(presetMinutes * 60);
		setCompletedNotice(`Logged ${elapsedMins} min of ${selectedSubject} study to your completed timetable.`);
	};
	const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
	const ss = String(secondsLeft % 60).padStart(2, "0");
	const pct = Math.min(100, Math.max(0, (presetMinutes * 60 - secondsLeft) / (presetMinutes * 60) * 100));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Timer, { className: "w-4 h-4" }), "Deep-Focus Pomodoro & Ambient Soundscapes"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5",
					children: "Focus Timer for Zero-Distraction Study"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400",
					children: "Pick your subject and soundscape. Finished focus blocks are automatically logged in your study timetable."
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-xs font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums",
				children: ["Focus Blocks Logged Here: ", sessionsToday]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 lg:grid-cols-12 gap-5 items-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:col-span-5 ss-glass-subtle rounded-2xl p-5 space-y-4 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap items-center justify-center gap-1.5",
						children: PRESETS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => selectPreset(p.minutes),
							className: `min-h-[34px] rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${presetMinutes === p.minutes ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
							children: p.label
						}, p.id))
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
						className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300",
							style: { width: `${pct}%` }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-center gap-2 pt-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setCompletedNotice(null);
									setRunning((r) => !r);
								},
								className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer",
								children: [running ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4" }), running ? "Pause Focus" : "Start Focus"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => selectPreset(presetMinutes),
								className: "min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), "Reset"]
							}),
							secondsLeft < presetMinutes * 60 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void handleLogEarly(),
								className: "min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), "Finish & Log"]
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:col-span-7 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1",
							children: "Active Focus Subject"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: selectedSubject,
							onChange: (e) => setSelectedSubject(e.target.value),
							className: "w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
							children: profile.subjects.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: sub,
								children: sub
							}, sub))
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1",
							children: "Target Chapter"
						}), chapterOptions.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: selectedChapter,
							onChange: (e) => setSelectedChapter(e.target.value),
							className: "w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
							children: chapterOptions.map((ch) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: ch,
								children: ch
							}, ch))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: selectedChapter,
							onChange: (e) => setSelectedChapter(e.target.value),
							placeholder: "Chapter or topic goal",
							className: "w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5",
							children: [soundscape === "off" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-3.5 h-3.5 text-slate-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5 text-indigo-500" }), "Ambient Soundscape (Plays While Timer Runs)"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 sm:grid-cols-4 gap-2",
							children: SOUNDSCAPES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSoundscape(s.id),
								className: `min-h-[40px] rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${soundscape === s.id ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
								children: s.label
							}, s.id))
						})]
					}),
					completedNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300",
						children: completedNotice
					})
				]
			})]
		})]
	});
};
// src/components/views/SyllabusAndPlannerView.tsx
var SyllabusView = ({ profile, syllabi, customSyllabi = {}, progressMap, exams = [], studyPlans = [], notes = [], onUpdateProfileScope, onSaveProgress, onAddCustomChapter, onImportSyllabusJson, onApplySyncedSyllabi, onExplainChapterVideo, onOpenChapterNotebook }) => {
	const [activeSubject, setActiveSubject] = (0, import_react.useState)(syllabi[0]?.subject || profile.subjects[0] || "Mathematics");
	const [expandedUnits, setExpandedUnits] = (0, import_react.useState)({});
	const [newChapterTitle, setNewChapterTitle] = (0, import_react.useState)("");
	const [newTopicTitle, setNewTopicTitle] = (0, import_react.useState)("");
	const [newConcepts, setNewConcepts] = (0, import_react.useState)("");
	const [importError, setImportError] = (0, import_react.useState)(null);
	const [syllabusNoteDraft, setSyllabusNoteDraft] = (0, import_react.useState)(profile.customSyllabusTopicsNote || "");
	const [savingSyllabusConfirm, setSavingSyllabusConfirm] = (0, import_react.useState)(false);
	const [syllabusConfirmedToast, setSyllabusConfirmedToast] = (0, import_react.useState)(null);
	const [syncingYearChanges, setSyncingYearChanges] = (0, import_react.useState)(false);
	const [syncError, setSyncError] = (0, import_react.useState)(null);
	const [lastSyncReport, setLastSyncReport] = (0, import_react.useState)(() => loadSyllabusSyncReport(profile.uid));
	const [pendingSyncReport, setPendingSyncReport] = (0, import_react.useState)(null);
	const [showBoardDirectory, setShowBoardDirectory] = (0, import_react.useState)(false);
	const [boardDirTab, setBoardDirTab] = (0, import_react.useState)("National");
	const t = getTranslations(profile.preferredLanguage);
	const countdown = (0, import_react.useMemo)(() => computeExamCountdown(profile.targetExamDate, profile.targetExamName), [profile.targetExamDate, profile.targetExamName]);
	const yearCheck = (0, import_react.useMemo)(() => needsYearToYearSyllabusCheck(profile, lastSyncReport), [profile, lastSyncReport]);
	const mastery = (0, import_react.useMemo)(() => computeSubjectMasteryAnalysis(syllabi, progressMap, exams, studyPlans, notes, profile.targetPercentage || 95), [
		syllabi,
		progressMap,
		exams,
		studyPlans,
		notes,
		profile.targetPercentage
	]);
	(0, import_react.useEffect)(() => {
		setSyllabusNoteDraft(profile.customSyllabusTopicsNote || "");
	}, [profile.customSyllabusTopicsNote]);
	(0, import_react.useEffect)(() => {
		setLastSyncReport(loadSyllabusSyncReport(profile.uid));
	}, [profile.uid]);
	(0, import_react.useEffect)(() => {
		if (syllabi.length > 0 && !syllabi.some((s) => s.subject === activeSubject)) setActiveSubject(syllabi[0].subject);
	}, [syllabi, activeSubject]);
	const currentSyllabus = syllabi.find((s) => s.subject === activeSubject) || syllabi[0];
	const boardSubjects = getSubjectsForBoardAndClass(profile.board, profile.classLevel);
	const invalidProfileSubjects = getInvalidSubjectsForBoardAndClass(profile.board, profile.classLevel, profile.subjects);
	const boardSubjectChoices = Array.from(/* @__PURE__ */ new Set([...boardSubjects, ...profile.subjects]));
	const handleToggleSubject = (sub) => {
		onUpdateProfileScope({
			subjects: profile.subjects.includes(sub) ? profile.subjects.length > 1 ? profile.subjects.filter((s) => s !== sub) : profile.subjects : [...profile.subjects, sub].slice(0, 12),
			syllabusConfirmed: false
		});
	};
	const handleCheckYearToYearChanges = async (targetYear) => {
		const yearToCheck = targetYear || yearCheck.targetAcademicYear || getCurrentAcademicYear();
		setSyncingYearChanges(true);
		setSyncError(null);
		try {
			const report = await syncYearToYearSyllabi({
				board: profile.board,
				classLevel: profile.classLevel,
				subjects: profile.subjects.length > 0 ? profile.subjects : [
					"Mathematics",
					"Science",
					"English"
				],
				academicYear: yearToCheck,
				preferredLanguage: profile.preferredLanguage
			});
			setPendingSyncReport(report);
		} catch (err) {
			setSyncError(err instanceof Error ? err.message : "Could not check live year-to-year syllabus changes right now. Built-in 2026–27 curriculum remains active.");
		} finally {
			setSyncingYearChanges(false);
		}
	};
	const handleApplySyncedReport = async () => {
		if (!pendingSyncReport) return;
		const nextCustom = buildUpdatedCustomSyllabiMap({
			currentCustomSyllabi: customSyllabi,
			currentBaseSyllabi: syllabi,
			report: pendingSyncReport,
			board: profile.board,
			classLevel: profile.classLevel,
			competitiveMode: profile.competitiveMode
		});
		if (onApplySyncedSyllabi) onApplySyncedSyllabi(nextCustom);
		saveSyllabusSyncReport(profile.uid, pendingSyncReport);
		setLastSyncReport(pendingSyncReport);
		if (pendingSyncReport.academicYear !== profile.academicYear) await onUpdateProfileScope({
			academicYear: pendingSyncReport.academicYear,
			syllabusConfirmed: true
		});
		else await onUpdateProfileScope({ syllabusConfirmed: true });
		setPendingSyncReport(null);
		setSyllabusConfirmedToast(`Applied ${pendingSyncReport.academicYear} syllabus updates across ${pendingSyncReport.subjects.length} subjects (custom chapters preserved).`);
		setTimeout(() => setSyllabusConfirmedToast(null), 4e3);
	};
	const handleToggleChapterComplete = async (subject, ch) => {
		const prev = progressMap[ch.id] || {
			uid: profile.uid,
			subject,
			chapterId: ch.id,
			chapterTitle: ch.title,
			completed: false,
			understandingScore: 50,
			isWeak: false,
			completedTopics: []
		};
		const nextCompleted = !prev.completed;
		await onSaveProgress({
			...prev,
			completed: nextCompleted,
			understandingScore: nextCompleted ? Math.max(prev.understandingScore, 80) : prev.understandingScore
		});
	};
	const handleToggleWeak = async (subject, ch) => {
		const prev = progressMap[ch.id] || {
			uid: profile.uid,
			subject,
			chapterId: ch.id,
			chapterTitle: ch.title,
			completed: false,
			understandingScore: 50,
			isWeak: false,
			completedTopics: []
		};
		await onSaveProgress({
			...prev,
			isWeak: !prev.isWeak
		});
	};
	const handleToggleTopic = async (subject, ch, topicId) => {
		const prev = progressMap[ch.id] || {
			uid: profile.uid,
			subject,
			chapterId: ch.id,
			chapterTitle: ch.title,
			completed: false,
			understandingScore: 50,
			isWeak: false,
			completedTopics: []
		};
		const topics = prev.completedTopics || [];
		const nextTopics = topics.includes(topicId) ? topics.filter((t) => t !== topicId) : [...topics, topicId];
		await onSaveProgress({
			...prev,
			completedTopics: nextTopics
		});
	};
	const handleUnderstandingChange = async (subject, ch, score) => {
		const prev = progressMap[ch.id] || {
			uid: profile.uid,
			subject,
			chapterId: ch.id,
			chapterTitle: ch.title,
			completed: false,
			understandingScore: 50,
			isWeak: false,
			completedTopics: []
		};
		await onSaveProgress({
			...prev,
			understandingScore: score,
			isWeak: score < 55 ? true : prev.isWeak
		});
	};
	const handleCreateChapter = (e) => {
		e.preventDefault();
		if (!newChapterTitle.trim() || !currentSyllabus) return;
		const id = `custom_${Date.now()}`;
		onAddCustomChapter(currentSyllabus.subject, {
			id,
			title: newChapterTitle.trim(),
			textbookRef: "Custom",
			isCustom: true,
			topics: [{
				id: `${id}_t1`,
				title: newTopicTitle.trim() || "Core Topic",
				concepts: newConcepts.split(",").map((x) => x.trim()).filter(Boolean)
			}]
		});
		setNewChapterTitle("");
		setNewTopicTitle("");
		setNewConcepts("");
	};
	const handleFileImport = async (e) => {
		setImportError(null);
		const file = e.target.files?.[0];
		if (!file) return;
		try {
			const text = await file.text();
			const parsed = JSON.parse(text);
			if (!parsed.subject || !Array.isArray(parsed.units)) {
				setImportError("Invalid syllabus JSON. Expected { subject, units: [...] }.");
				return;
			}
			onImportSyllabusJson(parsed);
			setActiveSubject(parsed.subject);
		} catch {
			setImportError("Could not parse JSON syllabus file.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
					children: t.sections.syllabusTitle
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500 dark:text-slate-400",
					children: t.sections.syllabusDesc
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoardSelect, {
							value: profile.board,
							onChange: (nextBoard) => {
								const nextSubjects = getSubjectsForBoardAndClass(nextBoard, profile.classLevel);
								const limit = profile.classLevel === "11" || profile.classLevel === "12" ? 6 : 10;
								onUpdateProfileScope({
									board: nextBoard,
									subjects: nextSubjects.slice(0, Math.min(limit, nextSubjects.length)),
									syllabusConfirmed: false
								});
							},
							className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium max-w-xs"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							"aria-label": t.classLabel,
							value: profile.classLevel,
							onChange: (e) => {
								const nextClass = e.target.value;
								const nextSubjects = getSubjectsForBoardAndClass(profile.board, nextClass);
								const limit = nextClass === "11" || nextClass === "12" ? 6 : 10;
								onUpdateProfileScope({
									classLevel: nextClass,
									subjects: nextSubjects.slice(0, Math.min(limit, nextSubjects.length)),
									syllabusConfirmed: false
								});
							},
							className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium",
							children: [
								"6",
								"7",
								"8",
								"9",
								"10",
								"11",
								"12"
							].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: c,
								children: [
									t.classLabel,
									" ",
									c
								]
							}, c))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							"aria-label": "Academic Year",
							value: profile.academicYear || getCurrentAcademicYear(),
							onChange: (e) => void onUpdateProfileScope({
								academicYear: e.target.value,
								syllabusConfirmed: false
							}),
							className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium tabular-nums",
							children: ACADEMIC_YEAR_OPTIONS.map((yr) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: yr,
								children: yr
							}, yr))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Competitive Exam Mode",
							value: profile.competitiveMode,
							onChange: (e) => void onUpdateProfileScope({ competitiveMode: e.target.value }),
							className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "None",
									children: "Board Mode"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Foundation",
									children: "Foundation"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "JEE",
									children: "JEE Mode"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "NEET",
									children: "NEET Mode"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Olympiad",
									children: "Olympiad Mode"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUp, { className: "w-3.5 h-3.5" }),
								"Import JSON",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "file",
									accept: ".json",
									onChange: handleFileImport,
									className: "hidden"
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-1.5 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-slate-500 dark:text-slate-400 mr-1 font-medium",
					children: [
						"Subjects (",
						profile.board,
						"):"
					]
				}), boardSubjectChoices.map((sub) => {
					const active = profile.subjects.includes(sub);
					const isExtraOtherBoard = !boardSubjects.includes(sub);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => handleToggleSubject(sub),
						className: `px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${isExtraOtherBoard ? "border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300 font-semibold" : active ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 font-semibold" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400"}`,
						children: isExtraOtherBoard ? `✕ ${sub}` : active ? `✓ ${sub}` : `+ ${sub}`
					}, sub);
				})]
			}),
			invalidProfileSubjects.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-amber-800 dark:text-amber-200",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
							"Extra non-",
							profile.board,
							" subjects detected:"
						] }),
						" ",
						invalidProfileSubjects.join(", "),
						". Clean your list so daily exams and mastery match Class ",
						profile.classLevel,
						" ",
						profile.board,
						"."
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => void onUpdateProfileScope({ subjects: sanitizeSubjectsForBoardAndClass(profile.board, profile.classLevel, profile.subjects) }),
					className: "min-h-[38px] rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-3.5 py-1.5 whitespace-nowrap shrink-0 cursor-pointer",
					children: [
						"Keep Only ",
						profile.board,
						" Subjects"
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "ss-glass-panel rounded-2xl p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col md:flex-row md:items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpenCheck, { className: "w-4 h-4 shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "What Syllabus Do You Have?" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-400",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: profile.syllabusConfirmed ? "text-emerald-600 dark:text-emerald-300" : "text-amber-600 dark:text-amber-300",
										children: profile.syllabusConfirmed ? "Confirmed" : "Needs Confirmation"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-600 dark:text-slate-300",
								children: [
									"Active syllabus: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: profile.board }),
									" · Class ",
									profile.classLevel,
									" ·",
									" ",
									profile.competitiveMode === "None" ? "Board Track" : `${profile.competitiveMode} Track`,
									" ·",
									" ",
									profile.subjects.length,
									" subjects aiming for ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [mastery.targetPct, "%+"] }),
									" in every subject."
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-3 text-xs tabular-nums",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/70 px-3 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400",
									children: countdown.examName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-slate-900 dark:text-white",
									children: countdown.hasExamDate ? `${countdown.daysLeft}d ${countdown.hoursLeft}h left` : "Set on Home / Settings"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/70 px-3 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400",
									children: "Practice Balance"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-slate-900 dark:text-white",
									children: [mastery.equityScorePct, "% equal"]
								})]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-indigo-500/30 bg-indigo-500/8 p-4 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-semibold text-indigo-700 dark:text-indigo-200 flex items-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5 shrink-0" }),
											"Year-to-Year Official Syllabus Change Tracker (",
											getPreviousAcademicYear(yearCheck.targetAcademicYear),
											" → ",
											yearCheck.targetAcademicYear,
											")"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300",
										children: yearCheck.reason
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: syncingYearChanges,
									onClick: () => void handleCheckYearToYearChanges(yearCheck.targetAcademicYear),
									className: "min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), syncingYearChanges ? `Checking ${yearCheck.targetAcademicYear} Changes...` : `Check & Review ${yearCheck.targetAcademicYear} Changes`]
								})]
							}),
							syncError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300",
								children: syncError
							}),
							pendingSyncReport && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-emerald-500/40 bg-white/85 dark:bg-slate-950/85 p-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs font-bold text-slate-900 dark:text-white",
											children: [
												"Review ",
												pendingSyncReport.board,
												" Class ",
												pendingSyncReport.classLevel,
												" (",
												pendingSyncReport.previousAcademicYear,
												" → ",
												pendingSyncReport.academicYear,
												") Updates"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-600 dark:text-slate-300 mt-0.5",
											children: pendingSyncReport.overallYearDiffSummary
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => void handleApplySyncedReport(),
												className: "min-h-[38px] rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer",
												children: "Apply Updates (Keep Custom Chapters)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setPendingSyncReport(null),
												className: "min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer",
												children: "Dismiss"
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-1 md:grid-cols-2 gap-2.5",
										children: pendingSyncReport.subjects.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 text-xs space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-semibold text-slate-900 dark:text-white",
													children: [
														sub.subject,
														" · ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-slate-500 dark:text-slate-400 font-normal",
															children: sub.textbookName
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-slate-600 dark:text-slate-300",
													children: sub.changesFromLastYear
												}),
												sub.addedTopics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] text-emerald-700 dark:text-emerald-300",
													children: ["+ Added: ", sub.addedTopics.join(", ")]
												}),
												sub.removedTopics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] text-amber-700 dark:text-amber-300",
													children: ["− Removed: ", sub.removedTopics.join(", ")]
												})
											]
										}, sub.subject))
									}),
									pendingSyncReport.sourceCitations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sources:" }), pendingSyncReport.sourceCitations.map((src) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: src.uri,
											target: "_blank",
											rel: "noreferrer",
											className: "text-indigo-600 dark:text-indigo-400 underline",
											children: src.title
										}, src.uri))]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2",
						children: mastery.subjects.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveSubject(sub.subject),
							className: `rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${activeSubject === sub.subject ? "border-indigo-500 bg-indigo-500/12" : "border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/50"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-semibold text-slate-900 dark:text-white truncate",
								children: sub.subject
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] tabular-nums text-slate-600 dark:text-slate-300 mt-0.5",
								children: [
									sub.readinessPct,
									"% · ",
									sub.statusLabel
								]
							})]
						}, sub.subject))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: async (e) => {
							e.preventDefault();
							setSavingSyllabusConfirm(true);
							try {
								await onUpdateProfileScope({
									customSyllabusTopicsNote: syllabusNoteDraft.trim().slice(0, 300),
									syllabusConfirmed: true
								});
								setSyllabusConfirmedToast("Syllabus scope confirmed for 95%+ study planning.");
								setTimeout(() => setSyllabusConfirmedToast(null), 3e3);
							} finally {
								setSavingSyllabusConfirm(false);
							}
						},
						className: "flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							maxLength: 300,
							value: syllabusNoteDraft,
							onChange: (e) => setSyllabusNoteDraft(e.target.value),
							placeholder: `Custom chapter scope, deleted portions, or textbook note for ${profile.academicYear || getCurrentAcademicYear()}`,
							className: "flex-1 min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: savingSyllabusConfirm,
							className: "min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), savingSyllabusConfirm ? "Saving..." : profile.syllabusConfirmed ? "Update & Confirm Syllabus" : "Confirm My Syllabus"]
						})]
					}),
					syllabusConfirmedToast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300",
						children: syllabusConfirmedToast
					})
				]
			}),
			importError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-600 dark:text-rose-300",
				children: importError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
				children: syllabi.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setActiveSubject(s.subject),
					className: `px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${currentSyllabus?.subject === s.subject ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
					children: s.subject
				}, s.subject))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setShowBoardDirectory((p) => !p),
					className: "w-full min-h-[48px] px-5 py-3 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-semibold text-slate-900 dark:text-white",
							children: "Official Indian Education Boards & Union Territory Authorities Directory (2026–27)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-slate-500 dark:text-slate-400",
							children: [
								NATIONAL_BOARD_AUTHORITIES.length,
								" National · ",
								STATE_BOARD_AUTHORITIES.length,
								" State Authorities · ",
								UNION_TERRITORY_AUTHORITIES.length,
								" Union Territories (verified examining affiliations)"
							]
						})]
					}), showBoardDirectory ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-4 h-4 text-slate-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4 text-slate-500" })]
				}), showBoardDirectory && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 pb-5 pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-1.5",
						children: [
							"National",
							"State",
							"Union Territory"
						].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setBoardDirTab(tab),
							className: `min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${boardDirTab === tab ? "bg-indigo-600 text-white" : "border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
							children: tab === "National" ? `National (${NATIONAL_BOARD_AUTHORITIES.length})` : tab === "State" ? `State Boards (${STATE_BOARD_AUTHORITIES.length})` : `Union Territories (${UNION_TERRITORY_AUTHORITIES.length})`
						}, tab))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-96 overflow-y-auto pr-1",
						children: (boardDirTab === "National" ? NATIONAL_BOARD_AUTHORITIES : boardDirTab === "State" ? STATE_BOARD_AUTHORITIES : UNION_TERRITORY_AUTHORITIES).map((auth) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-3 text-xs space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-slate-900 dark:text-white",
										children: auth.name
									}), auth.mappedBoardId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											const nextSubjects = getSubjectsForBoardAndClass(auth.mappedBoardId, profile.classLevel);
											onUpdateProfileScope({
												board: auth.mappedBoardId,
												subjects: nextSubjects.slice(0, Math.min(7, nextSubjects.length)),
												syllabusConfirmed: false
											});
										},
										className: "shrink-0 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
										children: "Select"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400",
									children: [
										auth.stateOrRegion,
										" · ",
										auth.supportedClasses,
										" · Media: ",
										auth.mediumOptions.join(", ")
									]
								}),
								auth.examiningBoardNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-amber-700 dark:text-amber-300",
									children: auth.examiningBoardNote
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-3 pt-0.5 text-[11px]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: auth.officialUrl,
											target: "_blank",
											rel: "noreferrer",
											className: "text-indigo-600 dark:text-indigo-400 underline",
											children: "Official Portal"
										}),
										auth.academicOrScertUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: auth.academicOrScertUrl,
											target: "_blank",
											rel: "noreferrer",
											className: "text-slate-600 dark:text-slate-300 underline",
											children: "Academic / SCERT Link"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-slate-400 tabular-nums",
											children: ["Verified ", auth.lastVerifiedDate]
										})
									]
								})
							]
						}, auth.id))
					})]
				})]
			}),
			currentSyllabus && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "font-display text-lg font-semibold text-slate-900 dark:text-white",
									children: [
										currentSyllabus.subject,
										" — Class ",
										currentSyllabus.classLevel,
										" (",
										currentSyllabus.board,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-slate-500 dark:text-slate-400",
									children: [
										currentSyllabus.sourceAttribution,
										" · Textbook: ",
										currentSyllabus.textbookName,
										" · Academic Year ",
										currentSyllabus.academicYear,
										currentSyllabus.subjectCode ? ` · Code: ${currentSyllabus.subjectCode}` : ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: currentSyllabus.verificationStatus === "unverified" ? "font-semibold text-amber-600 dark:text-amber-300" : currentSyllabus.verificationStatus === "partial" ? "font-semibold text-sky-600 dark:text-sky-300" : "font-semibold text-emerald-600 dark:text-emerald-300",
											children: currentSyllabus.verificationStatus === "unverified" ? "2026–27 Syllabus Unverified" : currentSyllabus.verificationStatus === "partial" ? "SCERT / NCERT Framework Aligned" : "Verified Official 2026–27"
										}),
										currentSyllabus.lastVerifiedDate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· Last checked: ", currentSyllabus.lastVerifiedDate] }),
										currentSyllabus.mediumOptions && currentSyllabus.mediumOptions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· Media: ", currentSyllabus.mediumOptions.join(", ")] }),
										currentSyllabus.officialSourceUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: currentSyllabus.officialSourceUrl,
											target: "_blank",
											rel: "noreferrer",
											className: "text-indigo-600 dark:text-indigo-400 underline",
											children: "Official Board Link"
										}),
										currentSyllabus.secondarySourceUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: currentSyllabus.secondarySourceUrl,
											target: "_blank",
											rel: "noreferrer",
											className: "text-indigo-600 dark:text-indigo-400 underline",
											children: "SCERT / Circular Portal"
										})
									]
								})
							]
						}), profile.role === "teacher" || profile.role === "school_admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-indigo-500 font-medium shrink-0",
							children: "Teacher / Admin Edit Access Enabled"
						}) : null]
					}),
					(currentSyllabus.assessmentPattern || currentSyllabus.marksDistribution?.length || currentSyllabus.practicalsAndProjects?.length || currentSyllabus.addedChapters?.length || currentSyllabus.deletedChapters?.length) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs",
						children: [(currentSyllabus.assessmentPattern || currentSyllabus.marksDistribution?.length) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-slate-900 dark:text-white",
									children: "Assessment Pattern & Marks Distribution"
								}),
								currentSyllabus.assessmentPattern && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-slate-600 dark:text-slate-300",
									children: currentSyllabus.assessmentPattern
								}),
								currentSyllabus.marksDistribution && currentSyllabus.marksDistribution.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-1 pt-1 border-t border-slate-200 dark:border-slate-800",
									children: currentSyllabus.marksDistribution.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-600 dark:text-slate-300",
											children: m.section
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-semibold tabular-nums text-slate-900 dark:text-white shrink-0",
											children: [
												m.marks,
												" Marks ",
												m.weightageNote ? `(${m.weightageNote})` : ""
											]
										})]
									}, m.section))
								})
							]
						}), (currentSyllabus.practicalsAndProjects?.length || currentSyllabus.addedChapters?.length || currentSyllabus.deletedChapters?.length) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 space-y-2",
							children: [
								currentSyllabus.practicalsAndProjects && currentSyllabus.practicalsAndProjects.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-slate-900 dark:text-white mb-1",
									children: "Practicals & Project Requirements"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "list-disc pl-4 space-y-0.5 text-[11px] text-slate-600 dark:text-slate-300",
									children: currentSyllabus.practicalsAndProjects.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item }, item))
								})] }),
								currentSyllabus.addedChapters && currentSyllabus.addedChapters.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-emerald-700 dark:text-emerald-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Added / Retained (2026–27):" }),
										" ",
										currentSyllabus.addedChapters.join(" · ")
									]
								}),
								currentSyllabus.deletedChapters && currentSyllabus.deletedChapters.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-amber-700 dark:text-amber-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Deleted / Rationalised:" }),
										" ",
										currentSyllabus.deletedChapters.join(" · ")
									]
								})
							]
						})]
					}),
					currentSyllabus.verificationStatus === "unverified" || currentSyllabus.units.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-amber-500/40 bg-amber-500/10 p-5 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm font-semibold text-amber-800 dark:text-amber-200 flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0" }), currentSyllabus.unverifiedMessage || "2026–27 syllabus not yet officially verified."]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-700 dark:text-slate-300",
							children: [
								"To keep academic accuracy strict and avoid mixing different state boards, we do not invent unverified chapters. You can check the official authority website",
								currentSyllabus.officialSourceUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									" ",
									"at",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: currentSyllabus.officialSourceUrl,
										target: "_blank",
										rel: "noreferrer",
										className: "text-indigo-600 dark:text-indigo-400 underline font-medium",
										children: currentSyllabus.officialSourceUrl
									})
								] }) : null,
								", import an official syllabus JSON above, or add your school’s verified chapters below."
							]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SyllabusUnitBars, {
						syllabus: currentSyllabus,
						progressMap
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-4",
						children: currentSyllabus.units.map((unit) => {
							const isExpanded = expandedUnits[unit.id] !== false;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setExpandedUnits((p) => ({
										...p,
										[unit.id]: !isExpanded
									})),
									className: "w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-left cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-semibold text-slate-900 dark:text-white",
										children: unit.title
									}), isExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })]
								}), isExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y divide-slate-200 dark:divide-slate-800",
									children: unit.chapters.map((ch) => {
										const prog = progressMap[ch.id];
										const isDone = Boolean(prog?.completed);
										const isWeak = Boolean(prog?.isWeak);
										const understanding = prog?.understandingScore ?? 50;
										const doneTopics = prog?.completedTopics || [];
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-4 space-y-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-col md:flex-row md:items-center justify-between gap-3",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-start gap-3",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => void handleToggleChapterComplete(currentSyllabus.subject, ch),
															className: `mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer ${isDone ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-400 dark:border-slate-600"}`,
															"aria-label": `Mark ${ch.title} complete`,
															children: isDone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" })
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "text-sm font-semibold text-slate-900 dark:text-white",
															children: ch.title
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-xs text-slate-500 dark:text-slate-400",
															children: [
																ch.textbookRef || "Unit Chapter",
																" · ",
																ch.topics.length,
																" topics",
																isDone ? " · Completed (+30 XP eligible)" : "",
																isWeak ? " · Flagged Weak" : ""
															]
														})] })]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex flex-wrap items-center gap-2",
														children: [
															onOpenChapterNotebook && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => onOpenChapterNotebook(currentSyllabus.subject, ch.id, ch.title),
																className: "px-2.5 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer",
																children: "AI Notebook"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => onExplainChapterVideo(currentSyllabus.subject, ch.title, ch.topics[0]?.concepts[0] || ch.title),
																className: "px-2.5 py-1.5 rounded-lg border border-indigo-500/40 text-xs font-medium text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/10 cursor-pointer",
																children: "Open Interactive Studio"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => void handleToggleWeak(currentSyllabus.subject, ch),
																className: `px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${isWeak ? "border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
																children: isWeak ? "Weak Chapter" : "Flag Weak"
															})
														]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-col sm:flex-row sm:items-center gap-3 pl-8",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
														className: "text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums",
														children: ["Concept Clarity: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
															className: "text-slate-800 dark:text-slate-200",
															children: [understanding, "%"]
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "range",
														min: 0,
														max: 100,
														step: 5,
														value: understanding,
														onChange: (e) => void handleUnderstandingChange(currentSyllabus.subject, ch, Number(e.target.value)),
														className: "w-full max-w-xs accent-indigo-600"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "pl-8 space-y-2",
													children: ch.topics.map((t) => {
														const topicDone = doneTopics.includes(t.id);
														return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-xs",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
																className: "inline-flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200 cursor-pointer",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																	type: "checkbox",
																	checked: topicDone,
																	onChange: () => void handleToggleTopic(currentSyllabus.subject, ch, t.id),
																	className: "rounded border-slate-400"
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: topicDone ? "line-through text-slate-400" : "",
																	children: t.title
																})]
															}), t.concepts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "pl-6 mt-0.5 text-slate-500 dark:text-slate-400",
																children: ["Concepts: ", t.concepts.join(" · ")]
															})]
														}, t.id);
													})
												})
											]
										}, ch.id);
									})
								})]
							}, unit.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleCreateChapter,
						className: "pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 text-indigo-500" }),
								"Add Custom Chapter to ",
								currentSyllabus.subject
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									placeholder: "Chapter title",
									value: newChapterTitle,
									onChange: (e) => setNewChapterTitle(e.target.value),
									className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									placeholder: "Primary topic",
									value: newTopicTitle,
									onChange: (e) => setNewTopicTitle(e.target.value),
									className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col sm:flex-row gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										placeholder: "Concepts (comma separated)",
										value: newConcepts,
										onChange: (e) => setNewConcepts(e.target.value),
										className: "flex-1 min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										className: "min-h-[42px] px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 whitespace-nowrap shrink-0 cursor-pointer",
										children: "Add"
									})]
								})
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InteractiveStemSimulators, {})
		]
	});
};
function addDaysToIso(baseIso, days) {
	const [y, m, d] = (/^\d{4}-\d{2}-\d{2}$/.test(baseIso) ? baseIso : getLocalDateStr()).split("-").map(Number);
	return new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + days)).toISOString().slice(0, 10);
}
var StudyPlannerView = ({ profile, syllabi = [], studyPlans, progressMap, exams = [], upcomingExams = [], notes = [], initialTab = "daily_schedule", onSaveTask, onSaveTaskBatch, onDeleteTask, onSaveExamSchedule, onDeleteExamSchedule, onStartChapterPractice, onExplainChapterVideo }) => {
	const [plannerTab, setPlannerTab] = (0, import_react.useState)(initialTab);
	const [viewMode, setViewMode] = (0, import_react.useState)("weekly");
	const [selectedDate, setSelectedDate] = (0, import_react.useState)(() => getLocalDateStr());
	const [hoursPerDay, setHoursPerDay] = (0, import_react.useState)(3);
	const [upcomingExam, setUpcomingExam] = (0, import_react.useState)(profile.targetExamName || "");
	const [priorities, setPriorities] = (0, import_react.useState)("Cover all exam syllabus chapters in a clean table and fix weak topics first");
	const [generating, setGenerating] = (0, import_react.useState)(false);
	const [aiMessage, setAiMessage] = (0, import_react.useState)(null);
	const [aiError, setAiError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setPlannerTab(initialTab);
	}, [initialTab]);
	const countdown = (0, import_react.useMemo)(() => computeExamCountdown(profile.targetExamDate, profile.targetExamName), [profile.targetExamDate, profile.targetExamName]);
	const mastery = (0, import_react.useMemo)(() => computeSubjectMasteryAnalysis(syllabi, progressMap, exams, studyPlans, notes, profile.targetPercentage || 95), [
		syllabi,
		progressMap,
		exams,
		studyPlans,
		notes,
		profile.targetPercentage
	]);
	(0, import_react.useEffect)(() => {
		if (profile.targetExamName) setUpcomingExam(profile.targetExamName);
	}, [profile.targetExamName]);
	const [manualSubject, setManualSubject] = (0, import_react.useState)(profile.subjects[0] || "Mathematics");
	const [manualChapter, setManualChapter] = (0, import_react.useState)("");
	const [manualTime, setManualTime] = (0, import_react.useState)("17:00");
	const [manualDuration, setManualDuration] = (0, import_react.useState)(45);
	const [manualType, setManualType] = (0, import_react.useState)("learn");
	const tr = getTranslations(profile.preferredLanguage);
	const { reminders, settings: notifSettings, addReminder, toggleReminder, deleteReminder, updateSettings: updateNotifSettings, enableNotifications, sendTestNotification } = useStudyReminders(profile.uid);
	const [remTitle, setRemTitle] = (0, import_react.useState)("");
	const [remSubject, setRemSubject] = (0, import_react.useState)(profile.subjects[0] || "Mathematics");
	const [remDate, setRemDate] = (0, import_react.useState)(() => getLocalDateStr());
	const [remTime, setRemTime] = (0, import_react.useState)("18:30");
	const [remRepeat, setRemRepeat] = (0, import_react.useState)("daily");
	const [notifFeedback, setNotifFeedback] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (profile.subjects.length > 0 && !profile.subjects.includes(remSubject)) setRemSubject(profile.subjects[0]);
	}, [profile.subjects, remSubject]);
	(0, import_react.useEffect)(() => {
		if (profile.subjects.length > 0 && !profile.subjects.includes(manualSubject)) setManualSubject(profile.subjects[0]);
	}, [profile.subjects, manualSubject]);
	const weakSubjects = Array.from(new Set(Object.values(progressMap).filter((p) => p.isWeak || p.understandingScore < 60).map((p) => p.subject)));
	const examDrivenChapterHints = (0, import_react.useMemo)(() => {
		const sorted = sortExamSchedules(upcomingExams).filter((ex) => ex.examDate >= getLocalDateStr());
		if (sorted.length > 0) {
			const hints = [];
			for (const ex of sorted) {
				const chs = ex.syllabusChapters || [];
				for (const ch of chs.slice(0, 5)) hints.push({
					subject: ex.subject,
					chapter: ch
				});
			}
			if (hints.length > 0) return hints.slice(0, 24);
		}
		return syllabi.flatMap((syl) => {
			const chs = syl.units.flatMap((u) => u.chapters);
			const pending = chs.filter((c) => !progressMap[c.id]?.completed);
			return (pending.length ? pending : chs).slice(0, 3).map((c) => ({
				subject: syl.subject,
				chapter: c.title
			}));
		});
	}, [
		upcomingExams,
		syllabi,
		progressMap
	]);
	const buildClientFallbackSchedule = (baseDate) => {
		const examPlan = generateExamFocusedTimetable({
			profile,
			syllabi,
			progressMap,
			upcomingExams,
			startDate: baseDate,
			hoursPerDay
		});
		if (examPlan.tasks.length > 0) return examPlan;
		const balanced = generateBalanced95MasteryPlan({
			profile,
			syllabi,
			progressMap,
			exams,
			notes,
			startDate: baseDate,
			hoursPerDay
		});
		return {
			tasks: balanced.tasks,
			summary: balanced.summary
		};
	};
	const handleBuildTimetableFromExams = async () => {
		setGenerating(true);
		setAiError(null);
		setAiMessage(null);
		const baseDate = /^\d{4}-\d{2}-\d{2}$/.test(selectedDate) ? selectedDate : getLocalDateStr();
		try {
			const built = buildClientFallbackSchedule(baseDate);
			if (built.tasks.length > 0) {
				await onSaveTaskBatch(built.tasks).catch(() => void 0);
				setAiMessage(built.summary || `Generated ${built.tasks.length} tabulated study blocks starting ${baseDate}.`);
				setPlannerTab("timetable");
				setViewMode("weekly");
			}
		} finally {
			setGenerating(false);
		}
	};
	const handleGenerateAiPlan = async () => {
		setGenerating(true);
		setAiError(null);
		setAiMessage(null);
		const baseDate = /^\d{4}-\d{2}-\d{2}$/.test(selectedDate) ? selectedDate : getLocalDateStr();
		if (baseDate !== selectedDate) setSelectedDate(baseDate);
		const validWindow = new Set(Array.from({ length: 7 }, (_, i) => addDaysToIso(baseDate, i)));
		let items = [];
		let summaryText = "";
		const activeExamSummary = sortExamSchedules(upcomingExams).filter((e) => e.examDate >= baseDate).map((e) => `${e.subject}: ${e.examName} on ${e.examDate} (${e.syllabusChapters.slice(0, 4).join(", ")})`).join(" | ");
		try {
			const data = await postAiJson("/api/ai/study-plan", {
				classLevel: profile.classLevel,
				board: profile.board,
				language: profile.preferredLanguage,
				availableHoursPerDay: hoursPerDay,
				subjects: profile.subjects.length > 0 ? profile.subjects : [
					"Mathematics",
					"Science",
					"English"
				],
				weakSubjects,
				laggingSubjects: mastery.laggingSubjects.map((l) => l.subject),
				weakConcepts: mastery.topWeakConcepts.map((w) => `${w.subject}: ${w.concept}`),
				targetPercentage: profile.targetPercentage || 95,
				targetExamDate: profile.targetExamDate,
				upcomingExam: activeExamSummary || upcomingExam,
				priorities,
				startDate: baseDate,
				chapterHints: examDrivenChapterHints
			}, { timeoutMs: 32e3 });
			if (Array.isArray(data.tasks) && data.tasks.length > 0) {
				items = data.tasks.map((t, idx) => {
					const rawDate = String(t.date || "").trim();
					const safeDate = validWindow.has(rawDate) ? rawDate : addDaysToIso(baseDate, Math.floor(idx / 2) % 7);
					const rawTime = String(t.startTime || "16:30").trim();
					const safeTime = /^\d{1,2}:\d{2}$/.test(rawTime) ? rawTime.padStart(5, "0") : "16:30";
					const rawDur = Math.round(Number(t.durationMinutes) || 45);
					const safeDur = Math.min(240, Math.max(15, Number.isFinite(rawDur) ? rawDur : 45));
					const safeSubject = String(t.subject || profile.subjects[0] || "General Studies").trim().slice(0, 64);
					const safeChapter = String(t.chapterTitle || `${safeSubject} Chapter Practice`).trim().slice(0, 160);
					return {
						id: `plan_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
						uid: profile.uid,
						date: safeDate,
						startTime: safeTime,
						durationMinutes: safeDur,
						subject: safeSubject || "General Studies",
						chapterTitle: safeChapter || "Chapter Review",
						taskType: [
							"learn",
							"practice",
							"revision",
							"exam_prep",
							"daily_exam"
						].includes(String(t.taskType)) ? t.taskType : "learn",
						completed: false,
						source: "ai"
					};
				});
				summaryText = data.summary || `Added ${items.length} personalised study blocks starting ${baseDate}.`;
			}
		} catch {}
		if (items.length === 0) {
			const fallback = buildClientFallbackSchedule(baseDate);
			items = fallback.tasks;
			summaryText = fallback.summary || `Generated ${items.length} curriculum-aligned study blocks for Class ${profile.classLevel} (${profile.board}) starting ${baseDate}.`;
		}
		try {
			await onSaveTaskBatch(items);
		} catch {}
		if (viewMode === "daily") setViewMode("weekly");
		setAiMessage(summaryText);
		setGenerating(false);
	};
	const handleAddManual = async (e) => {
		e.preventDefault();
		if (!manualChapter.trim()) return;
		await onSaveTask({
			id: `plan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			uid: profile.uid,
			date: selectedDate,
			startTime: manualTime,
			durationMinutes: manualDuration,
			subject: manualSubject,
			chapterTitle: manualChapter.trim(),
			taskType: manualType,
			completed: false,
			source: "manual"
		}, true);
		setManualChapter("");
	};
	const sortedTasks = [...studyPlans.filter((t) => {
		if (viewMode === "all") return true;
		if (viewMode === "daily") return t.date === selectedDate;
		if (viewMode === "weekly") {
			const endIso = addDaysToIso(selectedDate, 7);
			return t.date >= selectedDate && t.date <= endIso;
		}
		return t.date.slice(0, 7) === selectedDate.slice(0, 7);
	})].sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
	const handleEnableNotifs = async () => {
		const res = await enableNotifications();
		setNotifFeedback(res.message);
	};
	const handleCreateReminder = (e) => {
		e.preventDefault();
		if (!remTitle.trim()) return;
		addReminder({
			title: remTitle.trim(),
			subject: remSubject,
			date: remDate,
			time: remTime,
			repeat: remRepeat,
			enabled: true
		});
		if (!notifSettings.notificationsEnabled) updateNotifSettings({ notificationsEnabled: true });
		setRemTitle("");
		setNotifFeedback(`Reminder scheduled for ${remTime} (${remRepeat}).`);
	};
	const handleAddTaskReminder = (task) => {
		const existing = reminders.find((r) => r.linkedPlanId === task.id);
		if (existing) {
			toggleReminder(existing.id);
			setNotifFeedback(existing.enabled ? `Paused reminder for "${task.chapterTitle}".` : `Resumed reminder for "${task.chapterTitle}".`);
			return;
		}
		addReminder({
			title: `${task.chapterTitle} (${task.durationMinutes}m)`,
			subject: task.subject,
			date: task.date,
			time: task.startTime,
			repeat: "once",
			enabled: true,
			linkedPlanId: task.id
		});
		if (!notifSettings.notificationsEnabled) updateNotifSettings({ notificationsEnabled: true });
		setNotifFeedback(`Reminder added for ${task.subject} on ${task.date} at ${task.startTime}.`);
	};
	const launchChapterPractice = (subjectName, chaptersList, quizMode = true) => {
		if (onStartChapterPractice) onStartChapterPractice(subjectName, chaptersList, quizMode);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
					children: tr.sections.plannerTitle
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500 dark:text-slate-400",
					children: "Daily schedule, clear tabulated study timetable, exam syllabus dates & reminders, and chapter-by-chapter practice."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiEngineSelector, { compact: true })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExamCountdownReminderStrip, {
				upcomingExams,
				onOpenExamSetup: () => setPlannerTab("exams_reminders"),
				onStartPractice: (sub, chs) => launchChapterPractice(sub, chs, true)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-slate-200/75 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800",
				children: [
					{
						id: "daily_schedule",
						label: "Daily Schedule"
					},
					{
						id: "timetable",
						label: `Tabulated Timetable (${studyPlans.length})`
					},
					{
						id: "chapter_practice",
						label: "Exam Chapter Practice"
					},
					{
						id: "exams_reminders",
						label: `Exam Dates & Reminders (${upcomingExams.length})`
					}
				].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setPlannerTab(tab.id),
					className: `px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${plannerTab === tab.id ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
					children: tab.label
				}, tab.id))
			}),
			plannerTab === "daily_schedule" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DailyScheduleTableSection, {
						profile,
						syllabi,
						progressMap,
						studyPlans,
						upcomingExams,
						onSaveTask,
						onSaveTaskBatch,
						onStartChapterPractice: (sub, chs, quiz) => launchChapterPractice(sub, chs, quiz)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FocusPomodoroTimer, {
						profile,
						syllabi,
						onLogCompletedSession: (task) => onSaveTask(task, true)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleAddManual,
						className: "ss-glass-panel rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs text-slate-500 mb-1",
								children: "Subject"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: manualSubject,
								onChange: (e) => setManualSubject(e.target.value),
								className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm",
								children: profile.subjects.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: s,
									children: s
								}, s))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sm:col-span-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs text-slate-500 mb-1",
									children: "Chapter / Daily Goal"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									placeholder: "e.g. Quadratic Equations Word Problems",
									value: manualChapter,
									onChange: (e) => setManualChapter(e.target.value),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs text-slate-500 mb-1",
								children: "Time & Type"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "time",
									value: manualTime,
									onChange: (e) => setManualTime(e.target.value),
									className: "w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: manualType,
									onChange: (e) => setManualType(e.target.value),
									className: "flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "learn",
											children: "Learn"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "practice",
											children: "Practice"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "revision",
											children: "Revision"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "exam_prep",
											children: "Exam Prep"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "daily_exam",
											children: "Daily Exam"
										})
									]
								})]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs text-slate-500 mb-1",
								children: "Duration (min)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 10,
								max: 240,
								value: manualDuration,
								onChange: (e) => setManualDuration(Number(e.target.value)),
								className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								className: "inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2 text-xs font-semibold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), "Add Block"]
							})
						]
					})
				]
			}),
			plannerTab === "timetable" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "ss-glass-panel rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "w-4 h-4 shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Goal: ",
										mastery.targetPct,
										"%+ in Every Subject"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-400",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tabular-nums text-slate-700 dark:text-slate-200",
										children: countdown.hasExamDate ? `${countdown.daysLeft}d ${countdown.hoursLeft}h to ${countdown.examName}` : "Add exam date in Exam Dates tab"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-600 dark:text-slate-300",
								children: mastery.laggingSubjects.length > 0 ? `Lagging subjects boosted automatically: ${mastery.laggingSubjects.map((l) => l.subject).join(", ")}. Weak concepts prioritized across all ${mastery.totalSubjects} subjects.` : `All ${mastery.totalSubjects} subjects are scheduled with balanced rotation while prioritizing upcoming exam syllabus chapters.`
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-semibold tabular-nums text-slate-900 dark:text-white shrink-0",
							children: [
								"Practice Equity: ",
								mastery.equityScorePct,
								"%"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "ss-glass-panel rounded-2xl p-6 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-indigo-500" }), "Exam & Syllabus Timetable Generator"]
								}), upcomingExams.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void handleBuildTimetableFromExams(),
									disabled: generating,
									className: "inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3.5 h-3.5" }),
										"Build Directly From My ",
										upcomingExams.length,
										" Exam Dates"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs text-slate-500 dark:text-slate-400 mb-1",
										children: "Start Date"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "date",
										value: selectedDate,
										onChange: (e) => setSelectedDate(e.target.value),
										className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-xs text-slate-500 dark:text-slate-400 mb-1",
										children: [
											"Study Hours (",
											hoursPerDay,
											" hrs/day)"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: 1,
										max: 10,
										value: hoursPerDay,
										onChange: (e) => setHoursPerDay(Number(e.target.value)),
										className: "w-full accent-indigo-600 mt-2"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs text-slate-500 dark:text-slate-400 mb-1",
										children: "Upcoming Exam Target"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: upcomingExam,
										onChange: (e) => setUpcomingExam(e.target.value),
										placeholder: "e.g. Pre-Board / Mid-Term",
										className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs text-slate-500 dark:text-slate-400 mb-1",
										children: "Your Priorities"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: priorities,
										onChange: (e) => setPriorities(e.target.value),
										className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-slate-500 dark:text-slate-400",
									children: ["Weak subjects prioritised automatically: ", weakSubjects.length ? weakSubjects.join(", ") : "Balanced across all exam subjects"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void handleGenerateAiPlan(),
									disabled: generating,
									className: "inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-60",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), generating ? "Generating Timetable..." : "Generate 7-Day AI Timetable"]
								})]
							}),
							aiError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0" }), aiError]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void handleGenerateAiPlan(),
									disabled: generating,
									className: "inline-flex items-center gap-1 rounded-md border border-rose-400/50 px-2.5 py-1 font-semibold hover:bg-rose-500/15 cursor-pointer shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3 h-3" }), " Retry"]
								})]
							}),
							aiMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-700 dark:text-emerald-300",
								children: aiMessage
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 text-indigo-500" }),
									"Study Timetable (Tabulated View · ",
									sortedTasks.length,
									" Blocks)"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums",
								children: viewMode === "all" ? "Showing all saved study blocks" : `Showing ${viewMode} window starting ${selectedDate}`
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [(sortedTasks.length > 0 || studyPlans.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => downloadTimetablePdf(sortedTasks.length > 0 ? sortedTasks : studyPlans, [], profile),
									className: "min-h-[34px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5 text-indigo-500" }), "Print Timetable PDF"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
									children: [
										"daily",
										"weekly",
										"monthly",
										"all"
									].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setViewMode(m),
										className: `px-3 py-1.5 rounded-md text-xs font-semibold capitalize cursor-pointer ${viewMode === m ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
										children: m === "all" ? "All" : m
									}, m))
								})]
							})]
						}), sortedTasks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-10 text-center space-y-3 text-sm text-slate-500 dark:text-slate-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"No study blocks in this ",
								viewMode,
								" view yet. Click ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Generate 7-Day AI Timetable" }),
								" above or switch to ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "All" }),
								"."
							] }), studyPlans.length > 0 && viewMode !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setViewMode("all"),
								className: "inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3.5 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 cursor-pointer",
								children: [
									"Show All ",
									studyPlans.length,
									" Saved Blocks"
								]
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full text-left border-collapse text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2.5 px-3 font-semibold w-10",
											children: "Done"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2.5 px-3 font-semibold whitespace-nowrap",
											children: "Day & Date"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2.5 px-3 font-semibold whitespace-nowrap",
											children: "Time Slot"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2.5 px-3 font-semibold whitespace-nowrap",
											children: "Subject"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2.5 px-3 font-semibold",
											children: "Chapter & Syllabus Focus"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2.5 px-3 font-semibold whitespace-nowrap",
											children: "Study Type"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2.5 px-3 font-semibold text-right whitespace-nowrap",
											children: "Actions"
										})
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
									className: "divide-y divide-slate-200 dark:divide-slate-800",
									children: sortedTasks.map((task) => {
										const dateMeta = formatReadableDate(task.date);
										const endTime = addMinutesToHHMM(task.startTime, task.durationMinutes);
										const remActive = reminders.some((r) => r.linkedPlanId === task.id && r.enabled);
										const cleanChapter = task.chapterTitle.replace(/\s*\[[^\]]+\]\s*$/, "");
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: `transition-colors ${task.completed ? "bg-emerald-500/5 opacity-75" : "hover:bg-slate-50/80 dark:hover:bg-slate-800/35"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-3 px-3",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "checkbox",
														checked: task.completed,
														onChange: () => void onSaveTask({
															...task,
															completed: !task.completed
														}, false),
														className: "rounded border-slate-400 cursor-pointer",
														"aria-label": `Mark ${task.chapterTitle} completed`
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
													className: "py-3 px-3 whitespace-nowrap tabular-nums",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "font-bold text-slate-900 dark:text-white flex items-center gap-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: dateMeta.dayName ? `${dateMeta.dayName}, ${dateMeta.shortDate}` : task.date }), dateMeta.relativeTag && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-600 dark:text-indigo-300",
															children: dateMeta.relativeTag
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[11px] text-slate-500 dark:text-slate-400",
														children: task.date
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
													className: "py-3 px-3 whitespace-nowrap tabular-nums",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "font-semibold text-slate-900 dark:text-slate-100",
														children: [
															task.startTime,
															" – ",
															endTime
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-[11px] text-slate-500 dark:text-slate-400",
														children: [task.durationMinutes, " min"]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-3 px-3 whitespace-nowrap font-bold text-slate-900 dark:text-white",
													children: task.subject
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-3 px-3 min-w-[200px]",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: `font-semibold ${task.completed ? "line-through text-slate-400" : "text-slate-900 dark:text-slate-100"}`,
														children: task.chapterTitle
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-3 px-3 whitespace-nowrap",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: `inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize border ${task.taskType === "daily_exam" || task.taskType === "exam_prep" ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300" : task.taskType === "revision" ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300" : task.taskType === "practice" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300"}`,
														children: task.taskType.replace("_", " ")
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-3 px-3 text-right whitespace-nowrap",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "inline-flex items-center gap-1.5",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																type: "button",
																onClick: () => launchChapterPractice(task.subject, [cleanChapter], task.taskType === "practice" || task.taskType === "daily_exam"),
																className: "inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer",
																title: "Practice this chapter right now",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3 h-3" }), "Practice"]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => handleAddTaskReminder(task),
																title: remActive ? "Reminder active — click to pause" : "Set reminder alert",
																className: `p-1.5 rounded-lg border cursor-pointer transition-colors ${remActive ? "border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300" : "border-slate-300 dark:border-slate-700 text-slate-500 hover:text-indigo-500"}`,
																"aria-label": "Toggle reminder for study task",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-3.5 h-3.5" })
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																type: "time",
																value: task.startTime,
																onChange: (e) => void onSaveTask({
																	...task,
																	startTime: e.target.value
																}, false),
																className: "rounded-md border border-slate-300 dark:border-slate-700 bg-transparent px-1.5 py-1 text-[11px] tabular-nums",
																"aria-label": "Edit task time"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => void onDeleteTask(task.id),
																className: "p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer",
																"aria-label": "Delete study task",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
															})
														]
													})
												})
											]
										}, task.id);
									})
								})]
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "ss-glass-panel rounded-2xl p-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DailyStudyBarChart, {
							studyPlans,
							exams
						})
					})
				]
			}),
			plannerTab === "chapter_practice" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExamChapterPracticeSection, {
				profile,
				syllabi,
				progressMap,
				exams,
				upcomingExams,
				onStartChapterPractice: (sub, chs, quiz) => launchChapterPractice(sub, chs, quiz),
				onExplainChapterVideo: (sub, ch, concept) => onExplainChapterVideo?.(sub, ch, concept),
				onOpenExamSetup: () => setPlannerTab("exams_reminders")
			}),
			plannerTab === "exams_reminders" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UpcomingExamsManager, {
					profile,
					syllabi,
					progressMap,
					upcomingExams,
					onSaveExamSchedule: async (sched, isNew) => {
						if (onSaveExamSchedule) await onSaveExamSchedule(sched, isNew);
					},
					onDeleteExamSchedule: async (id) => {
						if (onDeleteExamSchedule) await onDeleteExamSchedule(id);
					},
					onBuildTimetableFromExams: handleBuildTimetableFromExams,
					onStartChapterPractice: (sub, chs, quiz) => launchChapterPractice(sub, chs, quiz),
					buildingTimetable: generating
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					id: "planner-reminders",
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, { className: "w-4 h-4 text-indigo-500" }), "Exam & Daily Study Alarm Settings"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5",
								children: "Delivered directly by Study Sphere inside the app with gentle chimes — fires automatic alerts for upcoming exam countdowns and daily study blocks."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void handleEnableNotifs(),
									className: `inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${notifSettings.notificationsEnabled ? "bg-emerald-600 text-white hover:bg-emerald-500" : "ss-btn-primary"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-3.5 h-3.5" }), notifSettings.notificationsEnabled ? "App Alerts Active" : "Enable App Alerts"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void sendTestNotification(),
									className: "inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
									children: "Test App Alert"
								})]
							})]
						}),
						notifFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-lg border border-indigo-500/35 bg-indigo-500/10 px-3.5 py-2 text-xs text-indigo-700 dark:text-indigo-300",
							children: notifFeedback
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center justify-between gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-slate-700 dark:text-slate-200",
										children: "Daily Study Check-In"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "time",
											value: notifSettings.dailyStudyReminderTime,
											onChange: (e) => updateNotifSettings({ dailyStudyReminderTime: e.target.value }),
											className: "rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs tabular-nums"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: notifSettings.dailyStudyReminderEnabled,
											onChange: (e) => updateNotifSettings({ dailyStudyReminderEnabled: e.target.checked }),
											className: "rounded border-slate-400"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-slate-700 dark:text-slate-200",
										children: "Planner Alert Lead"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: notifSettings.planLeadMinutes,
										onChange: (e) => updateNotifSettings({ planLeadMinutes: Number(e.target.value) }),
										className: "rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: 0,
												children: "At start time"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: 5,
												children: "5 min before"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: 10,
												children: "10 min before"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: 15,
												children: "15 min before"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: 30,
												children: "30 min before"
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center justify-between gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-slate-700 dark:text-slate-200",
										children: "Gentle Reminder Chime"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: notifSettings.soundChimeEnabled,
										onChange: (e) => updateNotifSettings({ soundChimeEnabled: e.target.checked }),
										className: "rounded border-slate-400"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleCreateReminder,
							className: "grid grid-cols-1 sm:grid-cols-6 gap-3 items-end",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "sm:col-span-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs text-slate-500 mb-1",
										children: "Custom Reminder Note"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										placeholder: "e.g. Revise Trigonometry Formulas",
										value: remTitle,
										onChange: (e) => setRemTitle(e.target.value),
										className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs text-slate-500 mb-1",
									children: "Subject"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: remSubject,
									onChange: (e) => setRemSubject(e.target.value),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm",
									children: [profile.subjects.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: s,
										children: s
									}, s)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "General",
										children: "General"
									})]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs text-slate-500 mb-1",
									children: "Repeat & Date"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: remRepeat,
										onChange: (e) => setRemRepeat(e.target.value),
										className: "flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "daily",
												children: "Daily"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "weekdays",
												children: "Mon–Fri"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "once",
												children: "Once"
											})
										]
									}), remRepeat === "once" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "date",
										value: remDate,
										onChange: (e) => setRemDate(e.target.value),
										className: "w-28 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs"
									})]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs text-slate-500 mb-1",
									children: "Time"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "time",
									required: true,
									value: remTime,
									onChange: (e) => setRemTime(e.target.value),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm tabular-nums"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									className: "inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), "Add Reminder"]
								})
							]
						}),
						reminders.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-slate-200 dark:divide-slate-800",
							children: reminders.map((rem) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `text-sm font-medium truncate ${rem.enabled ? "text-slate-900 dark:text-white" : "text-slate-400 line-through"}`,
										children: [rem.subject ? `${rem.subject}: ` : "", rem.title]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-slate-500 dark:text-slate-400 tabular-nums",
										children: [
											rem.time,
											" · ",
											rem.repeat === "once" ? rem.date : rem.repeat === "daily" ? "Every day" : "Mon–Fri"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => toggleReminder(rem.id),
										className: `inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${rem.enabled ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-slate-300 dark:border-slate-700 text-slate-500"}`,
										children: [rem.enabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellOff, { className: "w-3 h-3" }), rem.enabled ? "On" : "Paused"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => deleteReminder(rem.id),
										className: "p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer",
										"aria-label": "Delete reminder",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
									})]
								})]
							}, rem.id))
						})
					]
				})]
			})
		]
	});
};
export { StudyPlannerView, SyllabusView };
