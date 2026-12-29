import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Ft as getPreviousAcademicYear, Pt as getCurrentAcademicYear, ht as postAiJson } from "./index-5vbXhW2x.js";
import { $n as Check, Bn as Clock, D as TriangleAlert, Hn as ClipboardCheck, Mr as require_react, Sr as BellOff, br as Bell, ct as Plus, f as Zap, gr as BookOpen, j as Target, k as Trash2, l as require_jsx_runtime, ot as Printer, pt as PenLine, qn as CircleCheck, rr as Calendar, xn as Film, xr as BellRing, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { _ as sortExamSchedules, a as DEFAULT_DAILY_ROUTINE, c as buildDailyScheduleRoutine, h as saveDailyRoutinePrefs, l as computeDaysLeftToExam, p as loadDailyRoutinePrefs, s as buildChapterPracticeDirectory, t as getLocalDateStr } from "./studyReminders-DhS31cet.js";
import { n as downloadExamDateSheetPdf, s as downloadTimetablePdf } from "./pdfExport-CcFQefTL.js";
// src/lib/syllabusUpdater.ts
function getSyncStorageKey(uid) {
	return `ss_syllabus_sync_report_${uid}`;
}
function loadSyllabusSyncReport(uid) {
	if (!uid) return null;
	try {
		const raw = localStorage.getItem(getSyncStorageKey(uid));
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (parsed && Array.isArray(parsed.subjects) && parsed.academicYear) return parsed;
		return null;
	} catch {
		return null;
	}
}
function saveSyllabusSyncReport(uid, report) {
	if (!uid) return;
	try {
		localStorage.setItem(getSyncStorageKey(uid), JSON.stringify(report));
	} catch {}
}
function needsYearToYearSyllabusCheck(profile, lastReport) {
	const activeCalendarYear = getCurrentAcademicYear();
	const profileYear = (profile.academicYear || "").trim() || activeCalendarYear;
	const targetAcademicYear = activeCalendarYear > profileYear ? activeCalendarYear : profileYear;
	if (activeCalendarYear > profileYear) return {
		needed: true,
		reason: `New academic year ${activeCalendarYear} has started (profile is on ${profileYear}). Review year-to-year syllabus changes.`,
		targetAcademicYear
	};
	if (!lastReport) return {
		needed: false,
		reason: `Verify any ${profileYear} vs ${getPreviousAcademicYear(profileYear)} board syllabus updates anytime.`,
		targetAcademicYear
	};
	if (lastReport.board !== profile.board || lastReport.classLevel !== profile.classLevel || lastReport.academicYear !== targetAcademicYear) return {
		needed: true,
		reason: `Your board/class/year changed to ${profile.board} Class ${profile.classLevel} (${targetAcademicYear}).`,
		targetAcademicYear
	};
	const checkedMs = Date.parse(lastReport.checkedAt || "");
	if (Number.isFinite(checkedMs) && Date.now() - checkedMs > 10368e6) return {
		needed: true,
		reason: `Over 120 days since your last ${targetAcademicYear} syllabus update check.`,
		targetAcademicYear
	};
	return {
		needed: false,
		reason: `Synced for ${lastReport.academicYear} on ${lastReport.checkedAt.slice(0, 10)}.`,
		targetAcademicYear
	};
}
async function syncYearToYearSyllabi(params) {
	const academicYear = params.academicYear.trim() || getCurrentAcademicYear();
	const previousAcademicYear = getPreviousAcademicYear(academicYear);
	return postAiJson("/api/ai/syllabus-sync", {
		board: params.board,
		classLevel: params.classLevel,
		subjects: params.subjects.slice(0, 10),
		academicYear,
		previousAcademicYear,
		preferredLanguage: params.preferredLanguage
	}, { timeoutMs: 36e3 });
}
/**
* Merges synced official curriculum units while strictly preserving any custom chapters
* created by the student (`isCustom: true`).
*/
function mergeSyncedSyllabusPreservingCustom(params) {
	const { existingSyllabus, synced, board, classLevel, academicYear, competitiveMode } = params;
	const customChapters = existingSyllabus ? existingSyllabus.units.flatMap((u) => u.chapters.filter((ch) => Boolean(ch.isCustom))) : [];
	const nextUnits = [...synced.units];
	if (customChapters.length > 0) nextUnits.push({
		id: `custom-preserved-${synced.subject.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
		title: "Custom Student Chapters (Preserved)",
		chapters: customChapters
	});
	return {
		subject: existingSyllabus?.subject || synced.subject,
		board,
		classLevel,
		academicYear,
		sourceAttribution: synced.sourceAttribution,
		textbookName: synced.textbookName,
		competitiveTag: competitiveMode !== "None" ? competitiveMode : existingSyllabus?.competitiveTag,
		units: nextUnits
	};
}
function buildUpdatedCustomSyllabiMap(params) {
	const { currentCustomSyllabi, currentBaseSyllabi, report, board, classLevel, competitiveMode } = params;
	const nextMap = { ...currentCustomSyllabi };
	for (const synced of report.subjects) {
		const baseMatch = currentCustomSyllabi[synced.subject] || currentBaseSyllabi.find((s) => s.subject.toLowerCase() === synced.subject.toLowerCase());
		const key = baseMatch?.subject || synced.subject;
		nextMap[key] = mergeSyncedSyllabusPreservingCustom({
			existingSyllabus: baseMatch,
			synced,
			board,
			classLevel,
			academicYear: report.academicYear,
			competitiveMode
		});
	}
	return nextMap;
}
// src/components/ExamScheduleAndDailyRoutine.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var EXAM_NAME_PRESETS = [
	"Unit Test",
	"Monthly Test",
	"Mid-Term / Half-Yearly",
	"Pre-Board Exam",
	"Annual / Board Exam"
];
var REMINDER_DAY_OPTIONS = [
	{
		days: 14,
		label: "14d before"
	},
	{
		days: 7,
		label: "7d before"
	},
	{
		days: 3,
		label: "3d before"
	},
	{
		days: 1,
		label: "1d before"
	},
	{
		days: 0,
		label: "Exam Day"
	}
];
var UpcomingExamsManager = ({ profile, syllabi, progressMap, upcomingExams, onSaveExamSchedule, onDeleteExamSchedule, onBuildTimetableFromExams, onStartChapterPractice, buildingTimetable = false }) => {
	const defaultSubject = profile.subjects[0] || syllabi[0]?.subject || "Mathematics";
	const [editingId, setEditingId] = (0, import_react.useState)(null);
	const [examName, setExamName] = (0, import_react.useState)("Unit Test");
	const [subject, setSubject] = (0, import_react.useState)(defaultSubject);
	const [examDate, setExamDate] = (0, import_react.useState)(() => {
		const dt = /* @__PURE__ */ new Date();
		dt.setDate(dt.getDate() + 7);
		return getLocalDateStr(dt);
	});
	const [examTime, setExamTime] = (0, import_react.useState)("09:00");
	const [selectedChapters, setSelectedChapters] = (0, import_react.useState)([]);
	const [customTopicsNote, setCustomTopicsNote] = (0, import_react.useState)("");
	const [reminderDaysBefore, setReminderDaysBefore] = (0, import_react.useState)([
		14,
		7,
		3,
		1,
		0
	]);
	const [reminderEnabled, setReminderEnabled] = (0, import_react.useState)(true);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [feedback, setFeedback] = (0, import_react.useState)(null);
	const subjectOptions = (0, import_react.useMemo)(() => Array.from(/* @__PURE__ */ new Set([...profile.subjects, ...syllabi.map((s) => s.subject)])), [profile.subjects, syllabi]);
	const currentSubjectSyllabus = (0, import_react.useMemo)(() => syllabi.find((s) => s.subject.toLowerCase() === subject.toLowerCase()), [syllabi, subject]);
	const availableChapters = (0, import_react.useMemo)(() => {
		if (!currentSubjectSyllabus) return [];
		return currentSubjectSyllabus.units.flatMap((u) => u.chapters.map((ch) => ({
			id: ch.id,
			title: ch.title,
			completed: Boolean(progressMap[ch.id]?.completed),
			isWeak: Boolean(progressMap[ch.id]?.isWeak)
		})));
	}, [currentSubjectSyllabus, progressMap]);
	(0, import_react.useEffect)(() => {
		if (!editingId && availableChapters.length > 0 && selectedChapters.length === 0) setSelectedChapters(availableChapters.slice(0, 4).map((c) => c.title));
	}, [
		subject,
		editingId,
		availableChapters,
		selectedChapters.length
	]);
	const sortedExams = (0, import_react.useMemo)(() => sortExamSchedules(upcomingExams), [upcomingExams]);
	const resetForm = (nextSubject = defaultSubject) => {
		setEditingId(null);
		setExamName("Unit Test");
		setSubject(nextSubject);
		const dt = /* @__PURE__ */ new Date();
		dt.setDate(dt.getDate() + 7);
		setExamDate(getLocalDateStr(dt));
		setExamTime("09:00");
		setSelectedChapters([]);
		setCustomTopicsNote("");
		setReminderDaysBefore([
			14,
			7,
			3,
			1,
			0
		]);
		setReminderEnabled(true);
	};
	const handleEditExam = (item) => {
		setEditingId(item.id);
		setExamName(item.examName);
		setSubject(item.subject);
		setExamDate(item.examDate);
		setExamTime(item.examTime || "09:00");
		setSelectedChapters(item.syllabusChapters || []);
		setCustomTopicsNote(item.customTopicsNote || "");
		setReminderDaysBefore(item.reminderDaysBefore && item.reminderDaysBefore.length > 0 ? item.reminderDaysBefore : [
			14,
			7,
			3,
			1,
			0
		]);
		setReminderEnabled(item.reminderEnabled);
		setFeedback(null);
	};
	const handleToggleChapter = (title) => {
		setSelectedChapters((prev) => prev.includes(title) ? prev.filter((c) => c !== title) : [...prev, title].slice(0, 30));
	};
	const handleToggleReminderDay = (day) => {
		setReminderDaysBefore((prev) => prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => b - a));
	};
	const handleSubmitExam = async (e) => {
		e.preventDefault();
		if (!examName.trim() || !examDate) return;
		setSaving(true);
		setFeedback(null);
		try {
			const now = Date.now();
			const existing = editingId ? upcomingExams.find((x) => x.id === editingId) : void 0;
			const item = {
				id: existing?.id || `exsched_${now}_${Math.random().toString(36).slice(2, 6)}`,
				uid: profile.uid,
				examName: examName.trim().slice(0, 100),
				subject: subject.trim().slice(0, 64),
				examDate,
				examTime: examTime || "09:00",
				syllabusChapters: selectedChapters.slice(0, 30),
				customTopicsNote: customTopicsNote.trim().slice(0, 500),
				reminderDaysBefore: reminderDaysBefore.length > 0 ? reminderDaysBefore : [
					7,
					3,
					1,
					0
				],
				reminderEnabled,
				createdAtMs: existing?.createdAtMs || now,
				updatedAtMs: now
			};
			await onSaveExamSchedule(item, !existing);
			setFeedback(`Saved ${item.subject} (${item.examName}) on ${item.examDate} with ${item.syllabusChapters.length} syllabus chapters and automatic reminders ${item.reminderEnabled ? "ON" : "OFF"}.`);
			resetForm(subject);
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: handleSubmitExam,
			className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 text-indigo-500" }), editingId ? "Update Exam Date & Syllabus" : "Tell Us Your Upcoming Exam Dates & Syllabus"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5",
						children: "Enter your exam dates and tick the exact chapters in each exam. We will remind you automatically, organize your tabulated timetable, and unlock all-chapter practice!"
					})] }), editingId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => resetForm(),
						className: "self-start text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white underline cursor-pointer",
						children: "Cancel Edit"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-1.5 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-slate-500 dark:text-slate-400 mr-1",
						children: "Quick exam type:"
					}), EXAM_NAME_PRESETS.map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setExamName(preset),
						className: `px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${examName === preset ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 font-semibold" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
						children: preset
					}, preset))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
							children: "Exam Name *"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							required: true,
							maxLength: 100,
							placeholder: "e.g. Pre-Board 1 / Unit Test",
							value: examName,
							onChange: (e) => setExamName(e.target.value),
							className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
							children: "Subject *"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: subject,
							onChange: (e) => {
								setSubject(e.target.value);
								setSelectedChapters([]);
							},
							className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white",
							children: subjectOptions.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: sub,
								children: sub
							}, sub))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
							children: "Exam Date *"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "date",
							required: true,
							value: examDate,
							onChange: (e) => setExamDate(e.target.value),
							className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white tabular-nums"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
							children: "Exam Start Time"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "time",
							value: examTime,
							onChange: (e) => setExamTime(e.target.value),
							className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white tabular-nums"
						})] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-semibold text-slate-800 dark:text-slate-200",
								children: [
									"Select Exam Syllabus Chapters for ",
									subject,
									" (",
									selectedChapters.length,
									" selected)"
								]
							}), availableChapters.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setSelectedChapters(availableChapters.slice(0, 30).map((c) => c.title)),
										className: "text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer",
										children: "Select All"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-400",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setSelectedChapters(availableChapters.filter((c) => !c.completed || c.isWeak).slice(0, 30).map((c) => c.title)),
										className: "text-amber-600 dark:text-amber-300 font-semibold hover:underline cursor-pointer",
										children: "Unfinished / Weak Only"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-400",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setSelectedChapters([]),
										className: "text-slate-500 hover:underline cursor-pointer",
										children: "Clear"
									})
								]
							})]
						}),
						availableChapters.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: [
								"No pre-loaded chapter list found for ",
								subject,
								". Type your exam syllabus chapters below!"
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-1",
							children: availableChapters.map((ch) => {
								const checked = selectedChapters.includes(ch.title);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: `flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs cursor-pointer transition-colors ${checked ? "border-indigo-500 bg-indigo-500/12 text-slate-900 dark:text-white font-medium" : "border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked,
											onChange: () => handleToggleChapter(ch.title),
											className: "rounded border-slate-400 shrink-0"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate flex-1",
											children: ch.title
										}),
										ch.isWeak && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-semibold text-amber-600 dark:text-amber-300 shrink-0",
											children: "Weak"
										}),
										ch.completed && !ch.isWeak && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-500 shrink-0" })
									]
								}, ch.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs text-slate-500 dark:text-slate-400 mb-1",
							children: "Extra Custom Chapters / Specific School Topics (optional, comma separated)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							maxLength: 500,
							placeholder: "e.g. Ch 4 Quadratic Equations Word Problems, Map Work, Case Studies",
							value: customTopicsNote,
							onChange: (e) => setCustomTopicsNote(e.target.value),
							className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
						})] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border border-indigo-500/25 bg-indigo-500/5 px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: reminderEnabled,
									onChange: (e) => setReminderEnabled(e.target.checked),
									className: "rounded border-slate-400"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, { className: "w-3.5 h-3.5 text-indigo-500" }),
								"Remind me automatically before this exam"
							]
						}), reminderEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-1.5 pl-6",
							children: REMINDER_DAY_OPTIONS.map((opt) => {
								const active = reminderDaysBefore.includes(opt.days);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleToggleReminderDay(opt.days),
									className: `px-2 py-0.5 rounded-md border text-[11px] font-medium cursor-pointer ${active ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200" : "border-slate-300 dark:border-slate-700 text-slate-500"}`,
									children: opt.label
								}, opt.days);
							})
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "submit",
						disabled: saving,
						className: "min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), saving ? "Saving Exam..." : editingId ? "Update Exam Schedule" : "Save Exam & Syllabus"]
					})]
				}),
				feedback && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300",
					children: feedback
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-4 h-4 text-amber-500" }),
						"Your Exam Date Sheet & Syllabus Tracker (",
						sortedExams.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400",
					children: "Live countdowns, automatic reminder status, and one-click timetable generation from your exams."
				})] }), sortedExams.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => downloadExamDateSheetPdf(sortedExams, profile),
						className: "min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5 text-indigo-500" }), "Print Date Sheet PDF"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: buildingTimetable,
						onClick: () => void onBuildTimetableFromExams(),
						className: "min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), buildingTimetable ? "Building Timetable..." : "Build Tabulated Timetable From Exams"]
					})]
				})]
			}), sortedExams.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400",
				children: "No upcoming exams saved yet. Add your exam dates and syllabus chapters above to activate countdown reminders and exam-focused timetables."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left border-collapse text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Exam Date & Time"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Countdown"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Subject & Exam"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold",
								children: "Exam Syllabus Chapters"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Reminder"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold text-right whitespace-nowrap",
								children: "Actions"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y divide-slate-200 dark:divide-slate-800",
						children: sortedExams.map((ex) => {
							const meta = computeDaysLeftToExam(ex.examDate, ex.examTime);
							const chapters = ex.syllabusChapters || [];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-3 px-3 whitespace-nowrap tabular-nums",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-900 dark:text-white",
											children: ex.examDate
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[11px] text-slate-500 dark:text-slate-400",
											children: ex.examTime || "09:00"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-3 whitespace-nowrap tabular-nums",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${meta.status === "today" || meta.status === "tomorrow" ? "bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/35" : meta.status === "urgent" ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35" : meta.status === "past" ? "bg-slate-500/15 text-slate-500 border border-slate-500/25" : "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30"}`,
											children: meta.badgeLabel
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-3 px-3 whitespace-nowrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-slate-900 dark:text-white",
											children: ex.subject
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[11px] text-slate-500 dark:text-slate-400",
											children: ex.examName
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-3 px-3 min-w-[200px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-slate-800 dark:text-slate-200 font-medium",
											children: chapters.length > 0 ? `${chapters.slice(0, 3).join(", ")}${chapters.length > 3 ? ` +${chapters.length - 3} more` : ""}` : "Full subject syllabus"
										}), ex.customTopicsNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-xs",
											children: ["Topics: ", ex.customTopicsNote]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-3 whitespace-nowrap",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => void onSaveExamSchedule({
												...ex,
												reminderEnabled: !ex.reminderEnabled,
												updatedAtMs: Date.now()
											}, false),
											className: `inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${ex.reminderEnabled ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-slate-300 dark:border-slate-700 text-slate-500"}`,
											children: [ex.reminderEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellOff, { className: "w-3 h-3" }), ex.reminderEnabled ? "Active" : "Muted"]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-3 text-right whitespace-nowrap",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "inline-flex items-center gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => onStartChapterPractice(ex.subject, chapters.length > 0 ? chapters.slice(0, 3) : [ex.subject], true),
													className: "inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer",
													title: "Practice quiz for these exam chapters",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3 h-3" }), "Practice"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleEditExam(ex),
													className: "p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
													"aria-label": "Edit exam",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3.5 h-3.5" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => void onDeleteExamSchedule(ex.id),
													className: "p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer",
													"aria-label": "Delete exam",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
												})
											]
										})
									})
								]
							}, ex.id);
						})
					})]
				})
			})]
		})]
	});
};
var DailyScheduleTableSection = ({ profile, syllabi, progressMap, studyPlans, upcomingExams, onSaveTask, onSaveTaskBatch, onStartChapterPractice }) => {
	const todayStr = getLocalDateStr();
	const [routinePrefs, setRoutinePrefs] = (0, import_react.useState)(() => loadDailyRoutinePrefs(profile.uid));
	const [showRoutineEditor, setShowRoutineEditor] = (0, import_react.useState)(false);
	const [lockingToday, setLockingToday] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setRoutinePrefs(loadDailyRoutinePrefs(profile.uid));
	}, [profile.uid]);
	const rows = (0, import_react.useMemo)(() => buildDailyScheduleRoutine({
		todayStr,
		studyPlans,
		upcomingExams,
		syllabi,
		progressMap,
		routinePrefs,
		profileSubjects: profile.subjects
	}), [
		todayStr,
		studyPlans,
		upcomingExams,
		syllabi,
		progressMap,
		routinePrefs,
		profile.subjects
	]);
	const completedCount = rows.filter((r) => r.completed).length;
	const totalMinutes = rows.reduce((acc, r) => acc + r.durationMinutes, 0);
	const handleSavePrefs = (next) => {
		setRoutinePrefs(next);
		saveDailyRoutinePrefs(profile.uid, next);
	};
	const handleSaveSuggestedToPlan = async () => {
		const suggested = rows.filter((r) => r.isSuggested);
		if (suggested.length === 0) return;
		setLockingToday(true);
		try {
			await onSaveTaskBatch(suggested.map((row, idx) => ({
				id: `daily_${todayStr}_${Date.now()}_${idx}`,
				uid: profile.uid,
				date: todayStr,
				startTime: row.startTime,
				durationMinutes: row.durationMinutes,
				subject: row.subject,
				chapterTitle: row.chapterTitle,
				taskType: row.taskType,
				completed: false,
				source: "ai"
			})));
		} finally {
			setLockingToday(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4 text-indigo-500" }),
						"Today’s Daily Study Schedule (",
						todayStr,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums",
					children: [
						completedCount,
						" of ",
						rows.length,
						" daily blocks completed · ",
						totalMinutes,
						" total study minutes planned today"
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								const printableRows = rows.map((r) => ({
									slotLabel: r.slotLabel,
									startTime: r.startTime,
									endTime: r.endTime,
									durationMinutes: r.durationMinutes,
									subject: r.subject,
									chapterTitle: r.chapterTitle,
									focusGoal: r.focusGoal,
									completed: r.completed
								}));
								downloadTimetablePdf(studyPlans, printableRows, profile);
							},
							className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5 text-indigo-500" }), "Print Daily Schedule PDF"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setShowRoutineEditor((v) => !v),
							className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3.5 h-3.5" }), showRoutineEditor ? "Hide Routine Times" : "Customize Routine Times"]
						}),
						rows.some((r) => r.isSuggested) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: lockingToday,
							onClick: () => void handleSaveSuggestedToPlan(),
							className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }), lockingToday ? "Saving..." : "Save Today’s Schedule"]
						})
					]
				})]
			}),
			showRoutineEditor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-3.5 text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-slate-500 mb-1",
						children: "Morning Slot"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "time",
						value: routinePrefs.wakeTime,
						onChange: (e) => handleSavePrefs({
							...routinePrefs,
							wakeTime: e.target.value
						}),
						className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-slate-500 mb-1",
						children: "Afternoon Concept"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "time",
						value: routinePrefs.afternoonStartTime,
						onChange: (e) => handleSavePrefs({
							...routinePrefs,
							afternoonStartTime: e.target.value
						}),
						className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-slate-500 mb-1",
						children: "Evening Practice"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "time",
						value: routinePrefs.eveningStartTime,
						onChange: (e) => handleSavePrefs({
							...routinePrefs,
							eveningStartTime: e.target.value
						}),
						className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-slate-500 mb-1",
							children: "Night Exam Sprint"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "time",
								value: routinePrefs.nightRevisionTime,
								onChange: (e) => handleSavePrefs({
									...routinePrefs,
									nightRevisionTime: e.target.value
								}),
								className: "flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleSavePrefs(DEFAULT_DAILY_ROUTINE),
								className: "px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
								children: "Reset"
							})]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-full rounded-full ss-beam transition-all duration-300",
					style: { width: `${rows.length > 0 ? Math.round(completedCount / rows.length * 100) : 0}%` }
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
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
								children: "Time Slot"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Daily Block"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Subject"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold",
								children: "Chapter & Focus"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Exam Target"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold text-right whitespace-nowrap",
								children: "Practice"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y divide-slate-200 dark:divide-slate-800",
						children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: `transition-colors ${row.completed ? "bg-emerald-500/5 opacity-75" : "hover:bg-slate-50/80 dark:hover:bg-slate-800/35"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-3 px-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: row.completed,
										onChange: () => {
											if (row.sourceTask) onSaveTask({
												...row.sourceTask,
												completed: !row.sourceTask.completed
											}, false);
											else onSaveTask({
												id: `daily_${todayStr}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
												uid: profile.uid,
												date: todayStr,
												startTime: row.startTime,
												durationMinutes: row.durationMinutes,
												subject: row.subject,
												chapterTitle: row.chapterTitle,
												taskType: row.taskType,
												completed: true,
												source: "ai"
											}, true);
										},
										className: "rounded border-slate-400 cursor-pointer",
										"aria-label": `Mark ${row.chapterTitle} completed`
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-3 whitespace-nowrap tabular-nums",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-bold text-slate-900 dark:text-white",
										children: [
											row.startTime,
											" – ",
											row.endTime
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: [row.durationMinutes, " min"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-3 px-3 whitespace-nowrap",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "inline-flex rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300",
										children: row.slotLabel
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-3 px-3 whitespace-nowrap font-bold text-slate-900 dark:text-white",
									children: row.subject
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-3 min-w-[210px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `font-semibold ${row.completed ? "line-through text-slate-400" : "text-slate-900 dark:text-slate-100"}`,
										children: row.chapterTitle
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: row.focusGoal
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-3 px-3 whitespace-nowrap",
									children: row.linkedExamName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 rounded-md bg-amber-500/12 border border-amber-500/30 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300 tabular-nums",
										children: [
											row.linkedExamName,
											" (",
											row.linkedExamDaysLeft === 0 ? "Today" : `${row.linkedExamDaysLeft}d`,
											")"
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-400",
										children: "Board Mastery"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-3 px-3 text-right whitespace-nowrap",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onStartChapterPractice(row.subject, [row.chapterTitle.replace(/\s*\[[^\]]+\]\s*$/, "")], row.taskType === "daily_exam" || row.taskType === "practice"),
										className: "inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3 h-3" }), "Practice"]
									})
								})
							]
						}, row.id))
					})]
				})
			})
		]
	});
};
var ExamChapterPracticeSection = ({ profile, syllabi, progressMap, exams, upcomingExams, onStartChapterPractice, onExplainChapterVideo, onOpenExamSetup }) => {
	const [filterSubject, setFilterSubject] = (0, import_react.useState)("All");
	const [onlyExamSyllabus, setOnlyExamSyllabus] = (0, import_react.useState)(upcomingExams.length > 0);
	(0, import_react.useEffect)(() => {
		if (upcomingExams.length > 0) setOnlyExamSyllabus(true);
	}, [upcomingExams.length]);
	const subjectTabs = (0, import_react.useMemo)(() => ["All", ...Array.from(/* @__PURE__ */ new Set([...upcomingExams.map((e) => e.subject), ...profile.subjects]))], [upcomingExams, profile.subjects]);
	const rows = (0, import_react.useMemo)(() => buildChapterPracticeDirectory({
		upcomingExams,
		syllabi,
		progressMap,
		exams,
		filterSubject
	}), [
		upcomingExams,
		syllabi,
		progressMap,
		exams,
		filterSubject
	]);
	const visibleRows = (0, import_react.useMemo)(() => onlyExamSyllabus && upcomingExams.length > 0 ? rows.filter((r) => r.isInUserExamSyllabus) : rows, [
		rows,
		onlyExamSyllabus,
		upcomingExams.length
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-4 h-4 text-emerald-500" }),
						"All-Chapter Practice According to Your Exams (",
						visibleRows.length,
						" Chapters)"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5",
					children: "Practice every single chapter in your exam syllabus with instant 20-question quizzes, full chapter exams, and AI concept videos."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: upcomingExams.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setOnlyExamSyllabus((v) => !v),
						className: `min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${onlyExamSyllabus ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
						children: onlyExamSyllabus ? "Showing Exam Syllabus Only" : "Showing All Board Chapters"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onOpenExamSetup,
						className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-1.5 text-xs font-semibold cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), "Add Exam Dates & Syllabus"]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap items-center gap-1.5",
				children: subjectTabs.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setFilterSubject(sub),
					className: `px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${filterSubject === sub ? "border-indigo-500 bg-indigo-600 text-white" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
					children: sub
				}, sub))
			}),
			visibleRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center space-y-2 text-xs text-slate-500 dark:text-slate-400",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No chapters matched the selected filter yet." }), onlyExamSyllabus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setOnlyExamSyllabus(false),
					className: "text-indigo-600 dark:text-indigo-400 font-semibold underline cursor-pointer",
					children: "Show all board chapters instead"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left border-collapse text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Subject"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold",
								children: "Chapter Name"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Linked Exam"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold whitespace-nowrap",
								children: "Readiness & Score"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 font-semibold text-right whitespace-nowrap",
								children: "Practice This Chapter"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y divide-slate-200 dark:divide-slate-800",
						children: visibleRows.map((ch) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "hover:bg-slate-50/80 dark:hover:bg-slate-800/35",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-3 px-3 whitespace-nowrap font-bold text-slate-900 dark:text-white",
									children: ch.subject
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-3 min-w-[200px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold text-slate-900 dark:text-slate-100",
												children: ch.chapterTitle
											}),
											ch.completed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-500 shrink-0" }),
											ch.isWeak && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-3 h-3" }), " Weak"]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: [
											ch.topicsCount,
											" topics · ",
											ch.examAttemptsCount,
											" past test",
											ch.examAttemptsCount === 1 ? "" : "s"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-3 px-3 whitespace-nowrap",
									children: ch.linkedExam ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold border tabular-nums ${(ch.daysLeft ?? 99) <= 3 ? "border-rose-500/35 bg-rose-500/12 text-rose-600 dark:text-rose-300" : "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300"}`,
										children: [
											ch.linkedExam.examName,
											" · ",
											ch.daysLeft === 0 ? "Today!" : `${ch.daysLeft}d left`
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-400",
										children: "Board Syllabus"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-3 whitespace-nowrap tabular-nums",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-semibold text-slate-800 dark:text-slate-200",
										children: [
											"Clarity ",
											ch.understandingScore,
											"%"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: ch.lastExamPct !== null ? `Last Test: ${ch.lastExamPct}%` : "Not tested yet"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-3 px-3 text-right whitespace-nowrap",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "inline-flex flex-wrap justify-end items-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => onStartChapterPractice(ch.subject, [ch.chapterTitle], true),
												className: "inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3 h-3" }), "20-Q Quiz"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => onStartChapterPractice(ch.subject, [ch.chapterTitle], false),
												className: "inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "w-3 h-3" }), "Full Exam"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => onExplainChapterVideo(ch.subject, ch.chapterTitle, ch.chapterTitle),
												className: "inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 px-2 py-1.5 text-[11px] font-medium cursor-pointer",
												title: "Watch AI lesson video for this chapter",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-3 h-3 text-indigo-500" }), "Video"]
											})
										]
									})
								})
							]
						}, `${ch.subject}_${ch.id}`))
					})]
				})
			})
		]
	});
};
var ExamCountdownReminderStrip = ({ upcomingExams, onOpenExamSetup, onStartPractice }) => {
	const todayStr = getLocalDateStr();
	const activeExams = (0, import_react.useMemo)(() => sortExamSchedules(upcomingExams).filter((ex) => ex.examDate >= todayStr), [upcomingExams, todayStr]);
	if (activeExams.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, { className: "w-4 h-4 shrink-0" }), "Tell Us Your Upcoming Exam Dates & Syllabus"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-slate-700 dark:text-slate-300",
				children: "Add your exam dates and tick your syllabus chapters so Study Sphere reminds you before exams, generates a clear tabulated timetable, and prepares chapter-by-chapter practice."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: onOpenExamSetup,
			className: "min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), "Add Exam Dates & Syllabus"]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-300",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					"Upcoming Exam Reminders & Countdowns (",
					activeExams.length,
					")"
				] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onOpenExamSetup,
				className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
				children: "Manage Exam Dates & Syllabus"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-1 md:grid-cols-3 gap-3",
			children: activeExams.slice(0, 3).map((ex) => {
				const meta = computeDaysLeftToExam(ex.examDate, ex.examTime);
				const chCount = (ex.syllabusChapters || []).length;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${meta.status === "today" || meta.status === "tomorrow" ? "border-rose-500/45 bg-rose-500/10" : meta.status === "urgent" ? "border-amber-500/45 bg-amber-500/10" : "border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/60"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-bold text-slate-900 dark:text-white",
							children: [
								ex.subject,
								" · ",
								ex.examName
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-slate-500 dark:text-slate-400 tabular-nums",
							children: [
								ex.examDate,
								" at ",
								ex.examTime || "09:00",
								" · ",
								chCount || "All",
								" chapters"
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums shrink-0 ${meta.status === "today" || meta.status === "tomorrow" ? "bg-rose-600 text-white" : meta.status === "urgent" ? "bg-amber-500 text-slate-950" : "bg-indigo-600 text-white"}`,
							children: meta.badgeLabel
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 text-[11px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-flex items-center gap-1 text-slate-600 dark:text-slate-300",
							children: ex.reminderEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, { className: "w-3 h-3 text-emerald-500" }), " Reminders active"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellOff, { className: "w-3 h-3 text-slate-400" }), " Reminders paused"] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onStartPractice(ex.subject, ex.syllabusChapters.length > 0 ? ex.syllabusChapters.slice(0, 3) : [ex.subject]),
							className: "font-semibold text-indigo-600 dark:text-indigo-300 hover:underline cursor-pointer",
							children: "Practice Now →"
						})]
					})]
				}, ex.id);
			})
		})]
	});
};
export { buildUpdatedCustomSyllabiMap as a, saveSyllabusSyncReport as c, UpcomingExamsManager as i, syncYearToYearSyllabi as l, ExamChapterPracticeSection as n, loadSyllabusSyncReport as o, ExamCountdownReminderStrip as r, needsYearToYearSyllabusCheck as s, DailyScheduleTableSection as t };
