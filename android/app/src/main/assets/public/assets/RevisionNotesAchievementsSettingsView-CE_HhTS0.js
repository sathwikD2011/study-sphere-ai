import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { $n as Check, At as MessageSquare, B as SlidersHorizontal, Bt as Lock, Cn as FileText, D as TriangleAlert, Gn as CircleX, Hn as ClipboardCheck, Ht as LoaderCircle, I as Star, In as Copy, Jn as CircleAlert, K as Shield, Kt as Lightbulb, Ln as Compass, Mr as require_react, Nn as Download, Q as Search, Qt as KeyRound, Rt as MailCheck, Ut as List, W as Shuffle, Xt as Layers, Yt as LayoutGrid, Z as Send, _n as Flower2, b as User, br as Bell, ct as Plus, dt as Pencil, et as Save, gr as BookOpen, hn as FolderPlus, in as History, ir as CalendarPlus, it as RefreshCw, k as Trash2, l as require_jsx_runtime, ln as GraduationCap, lt as Play, m as Wrench, mn as Folder, nt as RotateCcw, ot as Printer, p as X, pt as PenLine, q as ShieldCheck, qn as CircleCheck, tr as ChartColumn, ur as Brain, vr as BookMarked, vt as Palette, xn as Film, xr as BellRing, yn as Flame, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { D as sendEmailVerification, M as updatePassword, O as sendPasswordResetEmail } from "./vendor-firebase-DHUIBZzk.js";
import { n as auth } from "./firebase-C_T8Wmhd.js";
import { n as MetricTile, o as WorkspaceTabs, r as PageHeader } from "./DesignSystem-C4yQRzn9.js";
import { t as downloadCheatSheetPdf } from "./pdfExport-CcFQefTL.js";
import { Ct as FORMULA_LIBRARY, Dt as getSubjectsForBoardAndClass, K as UserAvatar, Nt as ACADEMIC_YEAR_OPTIONS, Pt as getCurrentAcademicYear, Tt as XP_REWARD_TABLE, bt as BADGE_CATALOG, ht as postAiJson, n as MISTAKE_CATEGORY_LABELS, ot as PWAInstallButton, r as classifyMistakeCategory, wt as LANGUAGE_OPTIONS, yt as getTranslations, zt as BackgroundStudioPanel } from "./index-5vbXhW2x.js";
import { t as compressProfileAvatarFile } from "./avatarHelper-BhMos0UH.js";
import { ht as normalizeSectionForSchool, mt as isSriGowthamiClass10, pt as getAllowedSectionsForSchool, w as generateStudentParentCode } from "./firestoreService-CEUAs1Ht.js";
import { i as useStudyReminders, t as getLocalDateStr } from "./studyReminders-DhS31cet.js";
import { t as AiEngineSelector } from "./AiEngineSelector-BTZOXLNG.js";
import { t as BoardSelect } from "./BoardSelect-DwFJzXrz.js";
import { c as XpBreakdownBarChart, i as StreakHeatmapCard } from "./Charts-vp2bkL1P.js";
import { t as FormattedStudyText } from "./FormattedStudyText-Cvvhp5Bb.js";
import { t as InteractiveStemSimulators } from "./InteractiveStemSimulators-CEZu-fE6.js";
import { f as playWrongSound, i as playCorrectSound, r as playClickSound, u as playVictorySound } from "./gameAudio-rcH9TKOE.js";
import { t as VoiceReadAloudBar } from "./VoiceReadAloudBar-DiAGEIjW.js";
// src/components/MistakeVaultPanel.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var MistakeVaultPanel = ({ profile, mistakes, onSaveMistake, onDeleteMistake, onAwardRetestXp }) => {
	const [filterSubject, setFilterSubject] = (0, import_react.useState)("ALL");
	const [filterCategory, setFilterCategory] = (0, import_react.useState)("ALL");
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("active");
	const [retestQueue, setRetestQueue] = (0, import_react.useState)([]);
	const [retestIndex, setRetestIndex] = (0, import_react.useState)(0);
	const [selectedChoice, setSelectedChoice] = (0, import_react.useState)("");
	const [typedRecall, setTypedRecall] = (0, import_react.useState)("");
	const [checkedState, setCheckedState] = (0, import_react.useState)("idle");
	const [clearedInRun, setClearedInRun] = (0, import_react.useState)(0);
	const [retestDone, setRetestDone] = (0, import_react.useState)(false);
	const [repairItem, setRepairItem] = (0, import_react.useState)(null);
	const [repairLoading, setRepairLoading] = (0, import_react.useState)(false);
	const [repairError, setRepairError] = (0, import_react.useState)(null);
	const [repairData, setRepairData] = (0, import_react.useState)(null);
	const [repairChoice, setRepairChoice] = (0, import_react.useState)("");
	const [repairChecked, setRepairChecked] = (0, import_react.useState)("idle");
	const getCategory = (item) => item.errorCategory || classifyMistakeCategory({
		subject: item.subject,
		questionPrompt: item.questionPrompt,
		studentAnswer: item.studentAnswer,
		correctAnswer: item.correctAnswer,
		explanation: item.explanation
	});
	const activeCount = (0, import_react.useMemo)(() => mistakes.filter((m) => m.status === "active").length, [mistakes]);
	const clearedCount = (0, import_react.useMemo)(() => mistakes.filter((m) => m.status === "cleared").length, [mistakes]);
	const subjectOptions = (0, import_react.useMemo)(() => Array.from(new Set(mistakes.map((m) => m.subject))).sort(), [mistakes]);
	const visibleMistakes = (0, import_react.useMemo)(() => mistakes.filter((m) => statusFilter === "all" ? true : m.status === statusFilter).filter((m) => filterSubject === "ALL" ? true : m.subject === filterSubject).filter((m) => filterCategory === "ALL" ? true : getCategory(m) === filterCategory).sort((a, b) => b.updatedAtMs - a.updatedAtMs), [
		mistakes,
		statusFilter,
		filterSubject,
		filterCategory
	]);
	const startRepairDrill = async (item) => {
		playClickSound();
		const cat = getCategory(item);
		setRepairItem(item);
		setRepairData(null);
		setRepairError(null);
		setRepairChoice("");
		setRepairChecked("idle");
		setRepairLoading(true);
		try {
			const result = await postAiJson("/api/ecosystem/mistake-repair", {
				board: profile.board,
				classLevel: profile.classLevel,
				language: profile.preferredLanguage,
				subject: item.subject,
				chapter: item.chapter,
				errorCategory: cat,
				questionPrompt: item.questionPrompt,
				studentAnswer: item.studentAnswer,
				correctAnswer: item.correctAnswer
			});
			setRepairData(result);
		} catch (err) {
			setRepairError(err instanceof Error ? err.message : "Unable to generate repair drill right now.");
		} finally {
			setRepairLoading(false);
		}
	};
	const handleCheckRepairMcq = async () => {
		if (!repairItem || !repairData?.repairCheckQuestion || !repairChoice) return;
		const chosen = repairChoice.trim().toLowerCase();
		const expected = repairData.repairCheckQuestion.correctAnswer.trim().toLowerCase();
		if (chosen === expected || chosen.length > 2 && expected.includes(chosen)) {
			playCorrectSound();
			setRepairChecked("correct");
			await onSaveMistake({
				...repairItem,
				errorCategory: getCategory(repairItem),
				clearedCount: (repairItem.clearedCount || 0) + 1,
				status: "cleared",
				updatedAtMs: Date.now()
			}, false);
			if (onAwardRetestXp) await onAwardRetestXp(`mistake_repair_${profile.uid}_${repairItem.id}_${Date.now()}`, 10, repairItem.subject);
		} else {
			playWrongSound();
			setRepairChecked("wrong");
		}
	};
	const startRetest = (items) => {
		const target = items.filter((m) => m.status === "active").slice(0, 12);
		const pool = target.length > 0 ? target : items.slice(0, 12);
		if (pool.length === 0) return;
		playClickSound();
		setRetestQueue(pool);
		setRetestIndex(0);
		setSelectedChoice("");
		setTypedRecall("");
		setCheckedState("idle");
		setClearedInRun(0);
		setRetestDone(false);
	};
	const currentItem = retestQueue[retestIndex] || null;
	const handleVerifyAnswer = async (selfMarkedRight) => {
		if (!currentItem) return;
		const hasOptions = Array.isArray(currentItem.options) && currentItem.options.length >= 2;
		let isRight = Boolean(selfMarkedRight);
		if (hasOptions) {
			const normalizedChosen = selectedChoice.trim().toLowerCase();
			const normalizedExpected = currentItem.correctAnswer.trim().toLowerCase();
			isRight = normalizedChosen === normalizedExpected || normalizedExpected.includes(normalizedChosen) && normalizedChosen.length > 2;
		} else if (selfMarkedRight === void 0) {
			setCheckedState("wrong");
			return;
		}
		if (isRight) {
			playCorrectSound();
			setCheckedState("correct");
			setClearedInRun((c) => c + 1);
			await onSaveMistake({
				...currentItem,
				errorCategory: getCategory(currentItem),
				clearedCount: (currentItem.clearedCount || 0) + 1,
				status: "cleared",
				updatedAtMs: Date.now()
			}, false);
		} else {
			playWrongSound();
			setCheckedState("wrong");
			await onSaveMistake({
				...currentItem,
				errorCategory: getCategory(currentItem),
				mistakeCount: (currentItem.mistakeCount || 1) + 1,
				status: "active",
				updatedAtMs: Date.now()
			}, false);
		}
	};
	const handleNextRetest = async () => {
		playClickSound();
		if (retestIndex + 1 >= retestQueue.length) {
			setRetestDone(true);
			playVictorySound();
			if (clearedInRun > 0 && onAwardRetestXp) await onAwardRetestXp(`mistake_retest_${profile.uid}_${Date.now()}`, Math.min(40, clearedInRun * 8), retestQueue[0]?.subject);
			return;
		}
		setRetestIndex((i) => i + 1);
		setSelectedChoice("");
		setTypedRecall("");
		setCheckedState("idle");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-5 h-5 text-amber-500" }), "Mistake Bank & Auto-Retest Vault"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5",
					children: "Every wrong answer is classified by error type and backed by AI Targeted Repair drills until mastery hits 100%."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-slate-600 dark:text-slate-300 tabular-nums",
						children: [
							activeCount,
							" to fix · ",
							clearedCount,
							" cleared"
						]
					}), visibleMistakes.length > 0 && retestQueue.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => startRetest(visibleMistakes),
						className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 text-xs font-bold whitespace-nowrap cursor-pointer",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5" }),
							"Start Auto-Retest (",
							Math.min(12, visibleMistakes.filter((m) => m.status === "active").length || visibleMistakes.length),
							")"
						]
					})]
				})]
			}),
			repairItem && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-emerald-500/35 bg-emerald-500/5 p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-semibold text-emerald-700 dark:text-emerald-300",
							children: [
								"AI Targeted Repair Drill · ",
								repairItem.subject,
								" · ",
								MISTAKE_CATEGORY_LABELS[getCategory(repairItem)]
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-1",
							children: repairItem.chapter
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setRepairItem(null),
							className: "text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer",
							children: "Close Drill"
						})]
					}),
					repairLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 py-4 text-xs text-slate-600 dark:text-slate-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin text-emerald-500" }), "Diagnosing root cause and preparing a parallel check question..."]
					}),
					repairError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: repairError }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void startRepairDrill(repairItem),
							className: "rounded-lg bg-rose-600 hover:bg-rose-500 text-white px-3 py-1 font-semibold cursor-pointer shrink-0",
							children: "Retry"
						})]
					}),
					repairData && !repairLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 md:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 p-3.5 space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-slate-900 dark:text-white",
										children: "Why the Mistake Happened"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-600 dark:text-slate-300 leading-relaxed",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: repairData.whyMistakeHappened })
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 p-3.5 space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-slate-900 dark:text-white",
										children: "Core Textbook Rule / Formula"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-600 dark:text-slate-300 leading-relaxed",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: repairData.rootRule })
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 p-3.5 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-slate-900 dark:text-white",
									children: "Parallel Worked Example"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-slate-600 dark:text-slate-300 leading-relaxed",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: repairData.workedParallelExample })
								})]
							}),
							repairData.repairCheckQuestion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-indigo-500/30 bg-white/90 dark:bg-slate-950/80 p-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-indigo-700 dark:text-indigo-300",
										children: "Fresh Parallel Check (+10 XP & Clear Mistake)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-sm font-medium text-slate-900 dark:text-white",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: repairData.repairCheckQuestion.prompt })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
										children: (repairData.repairCheckQuestion.options || []).map((opt) => {
											const picked = repairChoice === opt;
											const isRightOpt = opt.trim().toLowerCase() === repairData.repairCheckQuestion.correctAnswer.trim().toLowerCase();
											let style = "border-slate-300 dark:border-slate-700 hover:border-indigo-500";
											if (repairChecked !== "idle") {
												if (isRightOpt) style = "border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200";
												else if (picked) style = "border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200";
											} else if (picked) style = "border-indigo-600 bg-indigo-500/15 text-indigo-800 dark:text-indigo-200";
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: repairChecked !== "idle",
												onClick: () => setRepairChoice(opt),
												className: `min-h-[40px] rounded-xl border px-3 py-2 text-left text-xs font-medium cursor-pointer ${style}`,
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
													inline: true,
													content: opt
												})
											}, opt);
										})
									}),
									repairChecked === "idle" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: !repairChoice,
										onClick: () => void handleCheckRepairMcq(),
										className: "min-h-[36px] rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50",
										children: "Verify Repair Check"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-slate-700 dark:text-slate-200 leading-relaxed pt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold mr-1",
											children: repairChecked === "correct" ? "Mastered & Cleared (+10 XP)!" : "Review Explanation:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: repairData.repairCheckQuestion.explanation
										})]
									})
								]
							})
						]
					})
				]
			}),
			retestQueue.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-2xl border border-indigo-500/35 bg-indigo-500/5 p-5 space-y-4",
				children: retestDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center space-y-3 py-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-8 h-8 text-emerald-500 mx-auto" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-display text-lg font-bold text-slate-900 dark:text-white",
							children: "Auto-Retest Complete!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-600 dark:text-slate-300 tabular-nums",
							children: [
								"You cleared ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: clearedInRun }),
								" out of ",
								retestQueue.length,
								" saved mistakes",
								clearedInRun > 0 ? ` (+${Math.min(40, clearedInRun * 8)} XP earned!)` : "."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setRetestQueue([]),
							className: "min-h-[38px] rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer",
							children: "Back to Mistake Bank"
						})
					]
				}) : currentItem ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-semibold text-indigo-600 dark:text-indigo-300",
							children: [
								"Retest Question ",
								retestIndex + 1,
								" of ",
								retestQueue.length,
								" · ",
								currentItem.subject,
								" · ",
								currentItem.chapter
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setRetestQueue([]),
							className: "text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer",
							children: "Exit Retest"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm font-semibold text-slate-900 dark:text-white leading-relaxed",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: currentItem.questionPrompt })
					}),
					Array.isArray(currentItem.options) && currentItem.options.length >= 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
						children: currentItem.options.map((opt) => {
							const isPicked = selectedChoice === opt;
							const isCorrectOpt = opt.trim().toLowerCase() === currentItem.correctAnswer.trim().toLowerCase();
							let style = "border-slate-300 dark:border-slate-700 hover:border-indigo-500";
							if (checkedState !== "idle") {
								if (isCorrectOpt) style = "border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200";
								else if (isPicked) style = "border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200";
							} else if (isPicked) style = "border-indigo-600 bg-indigo-500/15 text-indigo-800 dark:text-indigo-200";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: checkedState !== "idle",
								onClick: () => setSelectedChoice(opt),
								className: `min-h-[42px] rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${style}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
									inline: true,
									content: opt
								})
							}, opt);
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							rows: 3,
							value: typedRecall,
							onChange: (e) => setTypedRecall(e.target.value),
							disabled: checkedState !== "idle",
							placeholder: "Write your corrected answer from memory before checking...",
							className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
						})
					}),
					checkedState === "idle" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: Array.isArray(currentItem.options) && currentItem.options.length >= 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: !selectedChoice,
							onClick: () => void handleVerifyAnswer(),
							className: "min-h-[38px] rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50",
							children: "Check Answer"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void handleVerifyAnswer(true),
							className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), "I Got It Right Now (Clear Mistake)"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void handleVerifyAnswer(false),
							className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer",
							children: "Show Correct Answer & Keep Active"
						})] })
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `rounded-xl border p-3.5 text-xs space-y-1.5 ${checkedState === "correct" ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200" : "border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-100"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold flex items-center gap-1.5",
								children: checkedState === "correct" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-500" }), "Cleared! Moved out of active mistakes."] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4 text-rose-500" }),
									"Correct Answer: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
										inline: true,
										content: currentItem.correctAnswer
									})
								] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-slate-700 dark:text-slate-200 leading-relaxed",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
									inline: true,
									content: currentItem.explanation
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pt-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void handleNextRetest(),
									className: "min-h-[36px] rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 text-xs font-semibold cursor-pointer",
									children: retestIndex + 1 >= retestQueue.length ? "Finish Retest" : "Next Mistake →"
								})
							})
						]
					})
				] }) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs",
					children: [
						"active",
						"cleared",
						"all"
					].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setStatusFilter(tab),
						className: `px-3 py-1.5 rounded-lg font-semibold cursor-pointer whitespace-nowrap ${statusFilter === tab ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
						children: tab === "active" ? `To Fix (${activeCount})` : tab === "cleared" ? `Cleared (${clearedCount})` : `All (${mistakes.length})`
					}, tab))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Filter mistakes by error category",
						value: filterCategory,
						onChange: (e) => setFilterCategory(e.target.value),
						className: "min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "ALL",
							children: "All Error Types"
						}), Object.keys(MISTAKE_CATEGORY_LABELS).map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: cat,
							children: MISTAKE_CATEGORY_LABELS[cat]
						}, cat))]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Filter mistakes by subject",
						value: filterSubject,
						onChange: (e) => setFilterSubject(e.target.value),
						className: "min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "ALL",
							children: "All Subjects"
						}), subjectOptions.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: sub,
							children: sub
						}, sub))]
					})]
				})]
			}),
			visibleMistakes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400",
				children: mistakes.length === 0 ? "Your Mistake Bank is currently empty! Any wrong answers from Daily Exams, Arena Quizzes, or Oral Vivas are saved here automatically for targeted re-practice." : "No mistakes match this filter — great work clearing your weak spots!"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left border-collapse text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3",
								children: "Subject & Classification"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3",
								children: "Question"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3",
								children: "Your Answer vs Correct Fix"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 whitespace-nowrap",
								children: "Source"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2.5 px-3 text-right whitespace-nowrap",
								children: "Actions"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y divide-slate-200/70 dark:divide-slate-800/70",
						children: visibleMistakes.map((item) => {
							const categoryLabel = MISTAKE_CATEGORY_LABELS[getCategory(item)];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "hover:bg-slate-50/70 dark:hover:bg-slate-900/40 align-top",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-3 px-3 whitespace-nowrap",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-semibold text-indigo-600 dark:text-indigo-300",
												children: item.subject
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px] text-slate-500 dark:text-slate-400 max-w-[160px] truncate",
												title: item.chapter,
												children: item.chapter
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums",
												children: [
													categoryLabel,
													" · ",
													item.status === "cleared" ? "Cleared" : `Missed ${item.mistakeCount}x`
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-3 max-w-[260px] text-slate-800 dark:text-slate-100",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: item.questionPrompt })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-3 px-3 max-w-[260px] space-y-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-rose-600 dark:text-rose-400 flex items-start gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-3.5 h-3.5 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.studentAnswer })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-emerald-700 dark:text-emerald-300 font-medium",
												children: ["Fix: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
													inline: true,
													content: item.correctAnswer
												})]
											}),
											item.explanation && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px] text-slate-500 dark:text-slate-400",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
													inline: true,
													content: item.explanation
												})
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-3 whitespace-nowrap text-slate-500 dark:text-slate-400 capitalize",
										children: item.source
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3 px-3 text-right whitespace-nowrap",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "inline-flex items-center gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => void startRepairDrill(item),
													title: "AI Targeted Repair Drill",
													className: "inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { className: "w-3 h-3" }), "Repair"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => startRetest([item]),
													className: "rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer",
													children: "Retest"
												}),
												item.status === "cleared" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => void onSaveMistake({
														...item,
														status: "active",
														updatedAtMs: Date.now()
													}, false),
													title: "Reactivate for practice",
													className: "p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => void onDeleteMistake(item.id),
													title: "Remove from Mistake Bank",
													className: "p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
												})
											]
										})
									})
								]
							}, item.id);
						})
					})]
				})
			})
		]
	});
};
// src/components/SpacedFlashcardDeck.tsx
function addDays(baseIso, days) {
	const [y, m, d] = baseIso.split("-").map(Number);
	return new Date(Date.UTC(y || 2026, (m || 1) - 1, (d || 1) + days)).toISOString().slice(0, 10);
}
var SpacedFlashcardDeck = ({ profile, syllabi, onSaveToNotes, onClaimDeckXp }) => {
	const storageKey = `ss_spaced_flashcards_v1_${profile.uid}`;
	const aiDeckStorageKey = `ss_ai_flashcards_v1_${profile.uid}`;
	const today = getLocalDateStr();
	const [selectedSubject, setSelectedSubject] = (0, import_react.useState)("All");
	const [flipped, setFlipped] = (0, import_react.useState)(false);
	const [dueOnly, setDueOnly] = (0, import_react.useState)(false);
	const [shuffleSeed, setShuffleSeed] = (0, import_react.useState)(0);
	const [cursor, setCursor] = (0, import_react.useState)(0);
	const [savedNotice, setSavedNotice] = (0, import_react.useState)(null);
	const [aiTopicInput, setAiTopicInput] = (0, import_react.useState)("");
	const [aiGenSubject, setAiGenSubject] = (0, import_react.useState)(profile.subjects[0] || "Science");
	const [generatingAi, setGeneratingAi] = (0, import_react.useState)(false);
	const [aiError, setAiError] = (0, import_react.useState)(null);
	const [aiCards, setAiCards] = (0, import_react.useState)(() => {
		try {
			const raw = localStorage.getItem(aiDeckStorageKey);
			return raw ? JSON.parse(raw) : [];
		} catch {
			return [];
		}
	});
	const [scheduleMap, setScheduleMap] = (0, import_react.useState)(() => {
		try {
			const raw = localStorage.getItem(storageKey);
			return raw ? JSON.parse(raw) : {};
		} catch {
			return {};
		}
	});
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(storageKey, JSON.stringify(scheduleMap));
		} catch {}
	}, [scheduleMap, storageKey]);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(aiDeckStorageKey, JSON.stringify(aiCards.slice(0, 40)));
		} catch {}
	}, [aiCards, aiDeckStorageKey]);
	const allCards = (0, import_react.useMemo)(() => {
		const allowedSubjects = new Set(profile.subjects.map((s) => s.toLowerCase()));
		const cards = [...aiCards];
		const seenIds = new Set(aiCards.map((c) => c.id));
		FORMULA_LIBRARY.forEach((f, idx) => {
			const matchSubj = profile.subjects.find((ps) => ps.toLowerCase() === f.subject.toLowerCase() || ps.toLowerCase().includes(f.subject.toLowerCase()) || f.subject.toLowerCase() === "physics" && ps.toLowerCase().includes("science") || f.subject.toLowerCase() === "chemistry" && ps.toLowerCase().includes("science"));
			if (!matchSubj && allowedSubjects.size > 0) return;
			const id = `formula_${f.subject}_${idx}`;
			if (seenIds.has(id)) return;
			seenIds.add(id);
			cards.push({
				id,
				subject: matchSubj || f.subject,
				topic: f.topic,
				front: `${f.topic}\nWhat is the exact formula / principle?`,
				back: `${f.formula}\n\nMeaning: ${f.meaning}`,
				sourceLabel: "Formula Vault"
			});
		});
		syllabi.forEach((syl) => {
			syl.units.forEach((u) => {
				u.chapters.slice(0, 8).forEach((ch) => {
					const concepts = ch.topics.flatMap((t) => t.concepts).filter(Boolean).slice(0, 4);
					if (concepts.length === 0) return;
					const id = `syl_${syl.subject}_${ch.id}`;
					if (seenIds.has(id)) return;
					seenIds.add(id);
					cards.push({
						id,
						subject: syl.subject,
						topic: ch.title,
						front: `${ch.title}\nRecall the core board concepts and definitions in this chapter.`,
						back: concepts.map((c, i) => `${i + 1}. ${c}`).join("\n"),
						sourceLabel: `${profile.board} Ch.`
					});
				});
			});
		});
		return cards;
	}, [
		aiCards,
		profile.board,
		profile.subjects,
		syllabi
	]);
	const subjectFiltered = (0, import_react.useMemo)(() => {
		const base = selectedSubject === "All" ? allCards : selectedSubject === "AI Generated" ? allCards.filter((c) => c.isAi) : allCards.filter((c) => c.subject.toLowerCase() === selectedSubject.toLowerCase());
		const list = dueOnly ? (() => {
			const due = base.filter((c) => {
				const st = scheduleMap[c.id];
				return !st || st.nextDueDate <= today;
			});
			return due.length > 0 ? due : base;
		})() : [...base];
		if (shuffleSeed > 0 && list.length > 1) return [...list].sort((a, b) => {
			return (a.id.charCodeAt(0) + shuffleSeed * 31) % 97 - (b.id.charCodeAt(0) + shuffleSeed * 17) % 97;
		});
		return list;
	}, [
		allCards,
		dueOnly,
		scheduleMap,
		selectedSubject,
		shuffleSeed,
		today
	]);
	const safeIdx = subjectFiltered.length > 0 ? cursor % subjectFiltered.length : 0;
	const activeCard = subjectFiltered[safeIdx];
	const stats = (0, import_react.useMemo)(() => {
		let mastered = 0;
		let dueCount = 0;
		allCards.forEach((c) => {
			const st = scheduleMap[c.id];
			if (!st || st.nextDueDate <= today) dueCount += 1;
			if (st?.box === 3) mastered += 1;
		});
		return {
			total: allCards.length,
			mastered,
			dueCount
		};
	}, [
		allCards,
		scheduleMap,
		today
	]);
	const handleGenerateAiDeck = async (e) => {
		e.preventDefault();
		const topic = aiTopicInput.trim() || `${aiGenSubject} Key Concepts`;
		setGeneratingAi(true);
		setAiError(null);
		setSavedNotice(null);
		try {
			const incoming = ((await postAiJson("/api/ai/flashcards", {
				subject: aiGenSubject,
				topic,
				classLevel: profile.classLevel,
				board: profile.board,
				language: profile.preferredLanguage,
				count: 8
			})).cards || []).map((c, idx) => ({
				id: c.id || `aifc_${Date.now()}_${idx}`,
				subject: aiGenSubject,
				topic,
				front: c.front,
				back: c.back,
				memoryHook: c.memoryHook,
				difficulty: c.difficulty,
				sourceLabel: "AI Deck",
				isAi: true
			}));
			if (incoming.length > 0) {
				setAiCards((prev) => [...incoming, ...prev].slice(0, 40));
				setSelectedSubject("AI Generated");
				setCursor(0);
				setFlipped(false);
				setAiTopicInput("");
				setSavedNotice(`Created ${incoming.length} AI flashcards for "${topic}"!`);
			}
		} catch (err) {
			setAiError(err instanceof Error ? err.message : "Unable to generate AI flashcards right now.");
		} finally {
			setGeneratingAi(false);
		}
	};
	const rateCard = (0, import_react.useCallback)((rating) => {
		if (!activeCard) return;
		const prev = scheduleMap[activeCard.id];
		const nextBox = rating === "again" ? 1 : rating === "hard" ? 2 : prev?.box === 2 || prev?.box === 3 ? 3 : 2;
		const nextDueDate = addDays(today, rating === "again" ? 0 : rating === "hard" ? 1 : nextBox === 3 ? 5 : 2);
		const totalReviewsAfter = Object.values(scheduleMap).reduce((s, r) => s + r.reviews, 0) + 1;
		setScheduleMap((curr) => ({
			...curr,
			[activeCard.id]: {
				box: nextBox,
				nextDueDate,
				reviews: (prev?.reviews || 0) + 1
			}
		}));
		if (totalReviewsAfter % 5 === 0 && onClaimDeckXp) onClaimDeckXp(`flashcard_${today}_${Math.floor(totalReviewsAfter / 5)}`);
		setFlipped(false);
		setSavedNotice(null);
		setCursor((c) => c + 1);
	}, [
		activeCard,
		onClaimDeckXp,
		scheduleMap,
		today
	]);
	const handleSaveCardToNotes = async () => {
		if (!activeCard || !onSaveToNotes) return;
		await onSaveToNotes({
			id: `flash_${activeCard.id}_${Date.now()}`,
			uid: profile.uid,
			title: `${activeCard.topic} — Flashcard Note`,
			subject: activeCard.subject,
			type: "flashcard",
			content: `${activeCard.front}\n\nAnswer:\n${activeCard.back}${activeCard.memoryHook ? `\n\nMemory Trick: ${activeCard.memoryHook}` : ""}`,
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		});
		setSavedNotice("Saved card to My Notes.");
	};
	if (allCards.length === 0) return null;
	const activeSchedule = activeCard ? scheduleMap[activeCard.id] : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-4 h-4" }), "Spaced-Repetition Active Recall"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5",
						children: "AI & Board Formula Flashcard Studio"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "Generate instant AI flashcards on any topic or drill board formulas. Rate recall so due cards return automatically."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 text-xs tabular-nums",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-200",
						children: ["Due Today: ", stats.dueCount]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }),
							"Mastered: ",
							stats.mastered,
							"/",
							stats.total
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleGenerateAiDeck,
				className: "rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						"aria-label": "Subject for AI flashcards",
						value: aiGenSubject,
						onChange: (e) => setAiGenSubject(e.target.value),
						className: "sm:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium",
						children: profile.subjects.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: s,
							children: s
						}, s))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: aiTopicInput,
						onChange: (e) => setAiTopicInput(e.target.value),
						placeholder: "Type any topic for 8 instant AI flashcards (e.g. Quadratic Formula, Photosynthesis)...",
						className: "sm:col-span-6 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "submit",
						disabled: generatingAi,
						className: "sm:col-span-3 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg ss-btn-primary px-3.5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60",
						children: [generatingAi ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), generatingAi ? "Generating..." : "Generate 8 AI Cards"]
					})
				]
			}),
			aiError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300",
				children: aiError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1.5",
					children: [
						"All",
						...aiCards.length > 0 ? ["AI Generated"] : [],
						...profile.subjects
					].map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setSelectedSubject(sub);
							setCursor(0);
							setFlipped(false);
						},
						className: `min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap ${selectedSubject === sub ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
						children: [sub, sub === "AI Generated" ? ` (${aiCards.length})` : ""]
					}, sub))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setShuffleSeed((s) => s + 1);
								setCursor(0);
								setFlipped(false);
							},
							className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shuffle, { className: "w-3.5 h-3.5" }), "Shuffle"]
						}),
						aiCards.length > 0 && selectedSubject === "AI Generated" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setAiCards([]);
								setSelectedSubject("All");
								setCursor(0);
							},
							className: "min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-rose-400/40 px-2.5 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/10 cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), "Clear AI"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setDueOnly((d) => !d);
								setCursor(0);
								setFlipped(false);
							},
							className: `min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${dueOnly ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-3.5 h-3.5" }), dueOnly ? "Showing Due Cards" : "Show Due Only"]
						})
					]
				})]
			}),
			activeCard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "button",
						tabIndex: 0,
						"aria-label": flipped ? "Show question prompt" : "Flip card to reveal answer",
						onClick: () => setFlipped((f) => !f),
						onKeyDown: (e) => {
							if (e.key === " " || e.key === "Enter") {
								e.preventDefault();
								setFlipped((f) => !f);
							}
						},
						className: `rounded-2xl border p-6 sm:p-8 min-h-[220px] flex flex-col justify-between cursor-pointer transition-all select-none ${flipped ? "border-emerald-500/50 bg-emerald-500/10" : "border-indigo-500/35 ss-glass-subtle hover:border-indigo-500/70"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold text-indigo-600 dark:text-indigo-300 flex items-center gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3.5 h-3.5" }),
										activeCard.subject,
										" · ",
										activeCard.sourceLabel,
										activeCard.difficulty ? ` · ${activeCard.difficulty}` : ""
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-slate-500 dark:text-slate-400 tabular-nums",
									children: [
										"Card ",
										safeIdx + 1,
										" / ",
										subjectFiltered.length,
										activeSchedule ? ` · Box ${activeSchedule.box}` : " · New"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-4 text-center max-w-2xl mx-auto space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400",
										children: flipped ? "Model Answer & Key Facts" : "Active Recall Prompt (Tap to Flip)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: flipped ? activeCard.back : activeCard.front })
									}),
									flipped && activeCard.memoryHook && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-medium text-emerald-700 dark:text-emerald-300 pt-1",
										children: ["Memory Hook: ", activeCard.memoryHook]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-center text-[11px] font-medium text-slate-500 dark:text-slate-400 gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), flipped ? "Tap card to flip back" : "Press Space or tap card to reveal answer"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2 flex-1 min-w-[260px]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => rateCard("again"),
									className: "min-h-[44px] rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-200 cursor-pointer",
									children: "Needs Practice"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => rateCard("hard"),
									className: "min-h-[44px] rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-200 cursor-pointer",
									children: "Hard (1d)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => rateCard("easy"),
									className: "min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-xs font-semibold text-white cursor-pointer flex items-center justify-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), "Got It!"]
								})
							]
						}), onSaveToNotes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void handleSaveCardToNotes(),
							className: "min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), "Save to Notes"]
						})]
					}),
					savedNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-semibold text-emerald-600 dark:text-emerald-400",
						children: savedNotice
					})
				]
			})
		]
	});
};
// src/components/ContentGenerationCentrePanel.tsx
var FORMAT_OPTIONS = [
	{
		id: "complete_chapter_notes",
		label: "Complete Chapter Notes",
		group: "Notes",
		noteType: "summary"
	},
	{
		id: "short_notes",
		label: "Short Notes",
		group: "Notes",
		noteType: "summary"
	},
	{
		id: "detailed_notes",
		label: "Detailed Notes",
		group: "Notes",
		noteType: "note"
	},
	{
		id: "revision_sheet",
		label: "Revision Sheet",
		group: "Notes",
		noteType: "summary"
	},
	{
		id: "formula_sheet",
		label: "Formula Sheet",
		group: "Notes",
		noteType: "formula"
	},
	{
		id: "flashcards",
		label: "Flashcards",
		group: "Notes",
		noteType: "flashcard"
	},
	{
		id: "mind_map",
		label: "Mind Map",
		group: "Notes",
		noteType: "note"
	},
	{
		id: "question_bank",
		label: "Question Bank",
		group: "Questions & Papers",
		noteType: "paper"
	},
	{
		id: "mcqs",
		label: "MCQs",
		group: "Questions & Papers",
		noteType: "paper"
	},
	{
		id: "very_short_answers",
		label: "Very Short Answers",
		group: "Questions & Papers",
		noteType: "paper"
	},
	{
		id: "short_answers",
		label: "Short Answers",
		group: "Questions & Papers",
		noteType: "paper"
	},
	{
		id: "long_answers",
		label: "Long Answers",
		group: "Questions & Papers",
		noteType: "paper"
	},
	{
		id: "important_questions",
		label: "Important Questions",
		group: "Questions & Papers",
		noteType: "paper"
	},
	{
		id: "model_paper",
		label: "Model Paper",
		group: "Questions & Papers",
		noteType: "paper"
	},
	{
		id: "mock_examination",
		label: "Mock Examination",
		group: "Questions & Papers",
		noteType: "paper"
	},
	{
		id: "practice_worksheet",
		label: "Practice Worksheet",
		group: "Questions & Papers",
		noteType: "paper"
	},
	{
		id: "presentation",
		label: "Educational Presentation",
		group: "Visual & Scripts",
		noteType: "note"
	},
	{
		id: "comic_script",
		label: "Educational Comic",
		group: "Visual & Scripts",
		noteType: "note"
	},
	{
		id: "video_script",
		label: "Interactive Lesson Outline",
		group: "Visual & Scripts",
		noteType: "note"
	}
];
var ContentGenerationCentrePanel = ({ profile, syllabi, onSaveNote, onOpenExamCentre, defaultSimpleEnglish = false }) => {
	const [formatId, setFormatId] = (0, import_react.useState)("complete_chapter_notes");
	const [subject, setSubject] = (0, import_react.useState)(syllabi[0]?.subject || profile.subjects[0] || "Mathematics");
	const [chapter, setChapter] = (0, import_react.useState)("");
	const [topic, setTopic] = (0, import_react.useState)("");
	const [difficulty, setDifficulty] = (0, import_react.useState)("standard");
	const [language, setLanguage] = (0, import_react.useState)(profile.preferredLanguage || "English");
	const [simpleEnglish, setSimpleEnglish] = (0, import_react.useState)(defaultSimpleEnglish);
	const [customInstructions, setCustomInstructions] = (0, import_react.useState)("");
	const [generating, setGenerating] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [generatedTitle, setGeneratedTitle] = (0, import_react.useState)("");
	const [generatedContent, setGeneratedContent] = (0, import_react.useState)("");
	const [modelUsed, setModelUsed] = (0, import_react.useState)("");
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [savedNotice, setSavedNotice] = (0, import_react.useState)(null);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const chapterSuggestions = (0, import_react.useMemo)(() => {
		const match = syllabi.find((s) => s.subject === subject);
		return match ? match.units.flatMap((u) => u.chapters.map((c) => c.title)) : [];
	}, [syllabi, subject]);
	const activeFormat = FORMAT_OPTIONS.find((f) => f.id === formatId) || FORMAT_OPTIONS[0];
	const handleGenerate = async () => {
		if (!chapter.trim() && !topic.trim()) {
			setError("Please pick a chapter or enter a topic to generate content.");
			return;
		}
		setGenerating(true);
		setError(null);
		setSavedNotice(null);
		try {
			const data = await postAiJson("/api/ai/content-studio", {
				format: formatId,
				board: profile.board,
				classLevel: profile.classLevel,
				subject,
				chapter: chapter.trim(),
				topic: topic.trim(),
				difficulty,
				language,
				simpleEnglish,
				customInstructions: customInstructions.trim()
			});
			setGeneratedTitle(data.title || `${activeFormat.label}: ${chapter || topic}`);
			setGeneratedContent(data.content || "");
			setModelUsed(data.modelUsed || "");
			setEditing(false);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to generate content right now. Please try again.");
		} finally {
			setGenerating(false);
		}
	};
	const handleSaveToLibrary = async () => {
		if (!generatedContent.trim()) return;
		setError(null);
		try {
			await onSaveNote({
				id: `gen_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
				uid: profile.uid,
				title: (generatedTitle || `${activeFormat.label}: ${chapter || topic}`).slice(0, 140),
				subject,
				chapter: (chapter || topic).slice(0, 100),
				type: activeFormat.noteType,
				content: generatedContent.trim()
			}, true);
			setSavedNotice("Saved to your Personal Library.");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to save to Personal Library.");
		}
	};
	const handleDownloadMd = () => {
		if (!generatedContent.trim()) return;
		const blob = new Blob([`# ${generatedTitle}\n\n${generatedContent}`], { type: "text/markdown;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${(generatedTitle || "study-sphere-content").replace(/[^a-z0-9-_]+/gi, "_")}.md`;
		a.click();
		URL.revokeObjectURL(url);
	};
	const handlePrintPdf = () => {
		if (!generatedContent.trim()) return;
		const lines = generatedContent.split("\n").map((l) => l.trim()).filter(Boolean);
		downloadCheatSheetPdf({
			topic: generatedTitle || `${activeFormat.label} - ${subject}`,
			subject,
			tldr: lines.slice(0, 6).join(" ").slice(0, 600),
			threeBulletRecap: lines.slice(0, 20),
			keyFormulasOrRules: lines.filter((l) => l.includes("=") || l.includes("$")).slice(0, 12),
			commonMistakes: lines.filter((l) => /mistake|note|confirm|trap/i.test(l)).slice(0, 8),
			examTip: `${profile.board} · Class ${profile.classLevel} · Generated with Study Sphere AI Content Centre`
		}, profile);
	};
	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(generatedContent);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1800);
		} catch {}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ss-glass-panel rounded-2xl p-4 sm:p-6 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-5 h-5 text-indigo-500" }), "AI Content Generation Centre (19 Formats)"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400 mt-1",
						children: [
							"Syllabus-grounded generation for ",
							profile.board,
							" Class ",
							profile.classLevel,
							" with math & marking-scheme quality checks, honest uncertainty notes, inline editing, voice playback, and export."
						]
					})] }), modelUsed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[10px] font-semibold px-2.5 py-1 rounded-full bg-indigo-500/12 border border-indigo-500/30 text-indigo-700 dark:text-indigo-300",
						children: ["Generated with ", modelUsed]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: [
						"Notes",
						"Questions & Papers",
						"Visual & Scripts"
					].map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] font-bold uppercase tracking-wider text-slate-500",
							children: group
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: FORMAT_OPTIONS.filter((f) => f.group === group).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setFormatId(f.id),
								className: `px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${formatId === f.id ? "bg-indigo-600 text-white shadow-sm" : "border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"}`,
								children: f.label
							}, f.id))
						})]
					}, group))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs text-slate-500 mb-1",
							children: "Subject"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: subject,
							onChange: (e) => {
								setSubject(e.target.value);
								setChapter("");
							},
							className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs",
							children: Array.from(/* @__PURE__ */ new Set([
								...syllabi.map((s) => s.subject),
								...profile.subjects || [],
								"General Studies"
							])).map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: sub,
								children: sub
							}, sub))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs text-slate-500 mb-1",
								children: "Chapter (optional picker)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								list: "content-centre-chapters",
								value: chapter,
								onChange: (e) => setChapter(e.target.value),
								placeholder: "e.g. Quadratic Equations",
								className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
								id: "content-centre-chapters",
								children: chapterSuggestions.map((ch) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: ch }, ch))
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs text-slate-500 mb-1",
							children: "Difficulty Depth"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: difficulty,
							onChange: (e) => setDifficulty(e.target.value),
							className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "beginner",
									children: "Beginner (Simple Basics)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "standard",
									children: "Standard (Board Level)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "advanced",
									children: "Advanced (Deep & Analytical)"
								})
							]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs text-slate-500 mb-1",
							children: "Output Language"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: language,
							onChange: (e) => setLanguage(e.target.value),
							className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs",
							children: LANGUAGE_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: opt.id,
								children: opt.label
							}, opt.id))
						})] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid sm:grid-cols-2 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-xs text-slate-500 mb-1",
						children: "Specific Topic / Subtopic Focus"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: topic,
						onChange: (e) => setTopic(e.target.value),
						placeholder: "e.g. Completing the square & discriminant examples",
						className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-xs text-slate-500 mb-1",
						children: "Custom Instructions (optional)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: customInstructions,
						onChange: (e) => setCustomInstructions(e.target.value),
						placeholder: "e.g. Total 40 marks, include everyday Indian examples",
						className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: simpleEnglish,
							onChange: (e) => setSimpleEnglish(e.target.checked)
						}), "Simple English mode (easier textbook wording)"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: generating,
						onClick: () => void handleGenerate(),
						className: "min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer",
						children: [generating ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), generating ? "Generating..." : `Generate ${activeFormat.label}`]
					})]
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
				}),
				savedNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-700 dark:text-emerald-200",
					children: savedNotice
				})
			]
		}), generatedContent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ss-glass-panel rounded-2xl p-4 sm:p-6 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: generatedTitle,
						onChange: (e) => setGeneratedTitle(e.target.value),
						className: "flex-1 min-w-[200px] font-display text-base font-bold bg-transparent border-b border-transparent focus:border-indigo-500 focus:outline-none text-slate-900 dark:text-white"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setEditing((v) => !v),
								className: "inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3.5 h-3.5" }), editing ? "Preview" : "Edit"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void handleSaveToLibrary(),
								className: "inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), "Save to Library"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void handleCopy(),
								className: "inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" }), copied ? "Copied" : "Copy"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleDownloadMd,
								className: "inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), ".md"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handlePrintPdf,
								className: "inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), "PDF"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: generating,
								onClick: () => void handleGenerate(),
								className: "inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 disabled:opacity-50 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" }), "Regenerate"]
							}),
							onOpenExamCentre && activeFormat.group === "Questions & Papers" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onOpenExamCentre(subject, chapter.trim() ? [chapter.trim()] : topic.trim() ? [topic.trim()] : []),
								className: "inline-flex items-center gap-1 rounded-lg bg-amber-500/90 px-2.5 py-1.5 text-[11px] font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5" }), "Send to Exam Centre"]
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceReadAloudBar, {
					text: generatedContent,
					defaultLanguage: language,
					compact: true
				}),
				editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: generatedContent,
					onChange: (e) => setGeneratedContent(e.target.value),
					rows: 18,
					className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-xs font-mono leading-relaxed"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4 sm:p-5 text-sm leading-relaxed",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: generatedContent })
				})
			]
		})]
	});
};
// src/components/PersonalLibraryPanel.tsx
var DEFAULT_FOLDERS = [
	"General",
	"Exam Prep",
	"Revision",
	"Important"
];
function loadLibraryMeta(uid) {
	try {
		const raw = localStorage.getItem(`ss_library_meta_v1_${uid}`);
		if (raw) {
			const parsed = JSON.parse(raw);
			const folders = Array.isArray(parsed.folders) && parsed.folders.length > 0 ? Array.from(/* @__PURE__ */ new Set([...DEFAULT_FOLDERS, ...parsed.folders.filter((x) => typeof x === "string" && x.trim())])) : DEFAULT_FOLDERS;
			const favoriteIds = Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds.filter((x) => typeof x === "string") : [];
			return {
				folders,
				folderByNoteId: parsed.folderByNoteId && typeof parsed.folderByNoteId === "object" ? parsed.folderByNoteId : {},
				favoriteIds
			};
		}
	} catch {}
	return {
		folders: DEFAULT_FOLDERS,
		folderByNoteId: {},
		favoriteIds: []
	};
}
function saveLibraryMeta(uid, meta) {
	try {
		localStorage.setItem(`ss_library_meta_v1_${uid}`, JSON.stringify(meta));
	} catch {}
}
var PersonalLibraryPanel = ({ profile, notes, exams = [], tutorSessions = [], onSaveNote, onDeleteNote, onOpenSection }) => {
	const [meta, setMeta] = (0, import_react.useState)(() => loadLibraryMeta(profile.uid));
	const [activeFolder, setActiveFolder] = (0, import_react.useState)("All");
	const [showFavoritesOnly, setShowFavoritesOnly] = (0, import_react.useState)(false);
	const [viewMode, setViewMode] = (0, import_react.useState)("list");
	const [newFolderName, setNewFolderName] = (0, import_react.useState)("");
	const [search, setSearch] = (0, import_react.useState)("");
	const [sortBy, setSortBy] = (0, import_react.useState)("newest");
	const [categoryFilter, setCategoryFilter] = (0, import_react.useState)("all");
	const [selectedNoteId, setSelectedNoteId] = (0, import_react.useState)(null);
	const [renamingId, setRenamingId] = (0, import_react.useState)(null);
	const [renameDraft, setRenameDraft] = (0, import_react.useState)("");
	const [confirmDeleteId, setConfirmDeleteId] = (0, import_react.useState)(null);
	const [statusError, setStatusError] = (0, import_react.useState)(null);
	const favoriteSet = (0, import_react.useMemo)(() => new Set(meta.favoriteIds || []), [meta.favoriteIds]);
	const updateMeta = (next) => {
		setMeta(next);
		saveLibraryMeta(profile.uid, next);
	};
	const handleToggleFavorite = (noteId) => {
		const current = meta.favoriteIds || [];
		const next = current.includes(noteId) ? current.filter((id) => id !== noteId) : [...current, noteId];
		updateMeta({
			...meta,
			favoriteIds: next
		});
	};
	const handleAddFolder = () => {
		const clean = newFolderName.trim().slice(0, 32);
		if (!clean || meta.folders.includes(clean)) return;
		updateMeta({
			...meta,
			folders: [...meta.folders, clean]
		});
		setNewFolderName("");
	};
	const handleAssignFolder = (noteId, folder) => {
		updateMeta({
			...meta,
			folderByNoteId: {
				...meta.folderByNoteId,
				[noteId]: folder
			}
		});
	};
	const filteredNotes = (0, import_react.useMemo)(() => {
		const q = search.trim().toLowerCase();
		return [...notes.filter((n) => {
			if (showFavoritesOnly && !favoriteSet.has(n.id)) return false;
			if (categoryFilter !== "all" && n.type !== categoryFilter) return false;
			const f = meta.folderByNoteId[n.id] || "General";
			if (activeFolder !== "All" && f !== activeFolder) return false;
			if (q && !`${n.title} ${n.subject} ${n.chapter || ""} ${n.content}`.toLowerCase().includes(q)) return false;
			return true;
		})].sort((a, b) => {
			if (sortBy === "title") return a.title.localeCompare(b.title);
			if (sortBy === "subject") return a.subject.localeCompare(b.subject);
			const aId = a.id || "";
			const bId = b.id || "";
			return sortBy === "oldest" ? aId.localeCompare(bId) : bId.localeCompare(aId);
		});
	}, [
		notes,
		meta.folderByNoteId,
		activeFolder,
		search,
		sortBy,
		categoryFilter,
		showFavoritesOnly,
		favoriteSet
	]);
	const selectedNote = filteredNotes.find((n) => n.id === selectedNoteId) || filteredNotes[0] || null;
	const handleRenameConfirm = async (note) => {
		const nextTitle = renameDraft.trim().slice(0, 140);
		if (!nextTitle) {
			setRenamingId(null);
			return;
		}
		setStatusError(null);
		try {
			await onSaveNote({
				...note,
				title: nextTitle
			}, false);
			setRenamingId(null);
		} catch (err) {
			setStatusError(err instanceof Error ? err.message : "Unable to rename item.");
		}
	};
	const handleDeleteConfirmed = async (id) => {
		setStatusError(null);
		try {
			await onDeleteNote(id);
			setConfirmDeleteId(null);
			if (selectedNoteId === id) setSelectedNoteId(null);
		} catch (err) {
			setStatusError(err instanceof Error ? err.message : "Unable to delete item.");
		}
	};
	const handleExportMd = (note) => {
		const blob = new Blob([`# ${note.title}\n\nSubject: ${note.subject}\n\n${note.content}`], { type: "text/markdown;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${note.title.replace(/[^a-z0-9-_]+/gi, "_")}.md`;
		a.click();
		URL.revokeObjectURL(url);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5 ss-surface-library p-2 sm:p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Saved Materials",
						value: notes.length,
						icon: FileText
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Library Folders",
						value: meta.folders.length,
						icon: Folder
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Question Papers",
						value: exams.length,
						icon: ClipboardCheck,
						onClick: () => onOpenSection?.("exams")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "AI Conversations",
						value: tutorSessions.length,
						icon: MessageSquare,
						onClick: () => onOpenSection?.("tutor")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowFavoritesOnly((prev) => !prev),
								className: `inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${showFavoritesOnly ? "bg-amber-500 text-slate-950" : "border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-3 h-3 ${showFavoritesOnly ? "fill-current" : ""}` }), "Favorites"]
							}),
							["All", ...meta.folders].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveFolder(f),
								className: `inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${activeFolder === f ? "bg-indigo-600 text-white" : "border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, { className: "w-3 h-3" }), f]
							}, f)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1 ml-auto",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: newFolderName,
									onChange: (e) => setNewFolderName(e.target.value),
									onKeyDown: (e) => e.key === "Enter" && handleAddFolder(),
									placeholder: "New folder...",
									className: "w-28 sm:w-36 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-[11px]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleAddFolder,
									className: "inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-2 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-200 cursor-pointer",
									"aria-label": "Create folder",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, { className: "w-3.5 h-3.5" })
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex-1 min-w-[180px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: search,
									onChange: (e) => setSearch(e.target.value),
									placeholder: "Search library items...",
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Filter by material type",
								value: categoryFilter,
								onChange: (e) => setCategoryFilter(e.target.value),
								className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "All Material Types"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "note",
										children: "Notes & Mind Maps"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "summary",
										children: "Summaries & Revision Sheets"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "formula",
										children: "Formula Sheets"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "flashcard",
										children: "Flashcards"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "paper",
										children: "Question Papers & Banks"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Sort library items",
								value: sortBy,
								onChange: (e) => setSortBy(e.target.value),
								className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "newest",
										children: "Sort: Newest First"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "oldest",
										children: "Sort: Oldest First"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "title",
										children: "Sort: Title A–Z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "subject",
										children: "Sort: Subject"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden shrink-0",
								role: "group",
								"aria-label": "View mode",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setViewMode("list"),
									"aria-label": "List view",
									title: "List view",
									className: `p-1.5 cursor-pointer ${viewMode === "list" ? "bg-indigo-600 text-white" : "bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, { className: "w-3.5 h-3.5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setViewMode("grid"),
									"aria-label": "Grid view",
									title: "Grid view",
									className: `p-1.5 cursor-pointer border-l border-slate-300 dark:border-slate-700 ${viewMode === "grid" ? "bg-indigo-600 text-white" : "bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, { className: "w-3.5 h-3.5" })
								})]
							})
						]
					}),
					statusError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300",
						children: statusError
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid lg:grid-cols-12 gap-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `lg:col-span-5 max-h-[540px] overflow-y-auto pr-1 ${viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start" : "space-y-2"}`,
					children: filteredNotes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `ss-glass-panel rounded-2xl p-6 text-center text-xs text-slate-500 ${viewMode === "grid" ? "sm:col-span-2" : ""}`,
						children: showFavoritesOnly ? "No favorited items match this filter yet. Click the star icon on any material to favorite it." : "No saved items match this filter yet. Generate materials in the AI Content Centre or create a note!"
					}) : filteredNotes.map((note) => {
						const folder = meta.folderByNoteId[note.id] || "General";
						const isSelected = selectedNote?.id === note.id;
						const isFav = favoriteSet.has(note.id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							onClick: () => setSelectedNoteId(note.id),
							className: `rounded-xl border p-3 cursor-pointer transition-colors ${isSelected ? "border-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/15" : "border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 hover:bg-slate-50 dark:hover:bg-slate-800/70"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [renamingId === note.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1",
										onClick: (e) => e.stopPropagation(),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: renameDraft,
												onChange: (e) => setRenameDraft(e.target.value),
												onKeyDown: (e) => e.key === "Enter" && void handleRenameConfirm(note),
												className: "flex-1 rounded border border-indigo-500 bg-white dark:bg-slate-950 px-2 py-0.5 text-xs",
												autoFocus: true
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => void handleRenameConfirm(note),
												className: "p-1 text-emerald-600 cursor-pointer",
												"aria-label": "Confirm rename",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setRenamingId(null),
												className: "p-1 text-slate-400 cursor-pointer",
												"aria-label": "Cancel rename",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
											})
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-bold text-slate-900 dark:text-white truncate",
										children: note.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-slate-500 mt-0.5 truncate",
										children: [
											note.subject,
											" · ",
											note.type,
											" · ",
											folder
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-0.5 shrink-0",
									onClick: (e) => e.stopPropagation(),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleToggleFavorite(note.id),
											className: "p-1 rounded hover:bg-amber-500/15 cursor-pointer",
											"aria-label": isFav ? "Remove from favorites" : "Add to favorites",
											title: isFav ? "Remove from favorites" : "Add to favorites",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-3 h-3 ${isFav ? "text-amber-500 fill-amber-500" : "text-slate-400"}` })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setRenamingId(note.id);
												setRenameDraft(note.title);
											},
											className: "p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer",
											"aria-label": "Rename item",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "w-3 h-3 text-slate-500" })
										}),
										confirmDeleteId === note.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => void handleDeleteConfirmed(note.id),
											className: "px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold cursor-pointer",
											children: "Delete"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setConfirmDeleteId(null),
											className: "px-1 py-0.5 rounded border border-slate-300 dark:border-slate-600 text-[10px] cursor-pointer",
											children: "No"
										})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setConfirmDeleteId(note.id),
											className: "p-1 rounded hover:bg-rose-500/15 cursor-pointer",
											"aria-label": "Delete item",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3 text-rose-500" })
										})
									]
								})]
							})
						}, note.id);
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-7",
					children: selectedNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display text-base font-bold text-slate-900 dark:text-white truncate",
										children: selectedNote.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-slate-500",
										children: [
											selectedNote.subject,
											" ",
											selectedNote.chapter ? `· ${selectedNote.chapter}` : ""
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => handleToggleFavorite(selectedNote.id),
											className: `inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold cursor-pointer ${favoriteSet.has(selectedNote.id) ? "border-amber-500/50 bg-amber-500/15 text-amber-600 dark:text-amber-300" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-3 h-3 ${favoriteSet.has(selectedNote.id) ? "fill-current" : ""}` }), favoriteSet.has(selectedNote.id) ? "Starred" : "Star"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											"aria-label": "Move to folder",
											value: meta.folderByNoteId[selectedNote.id] || "General",
											onChange: (e) => handleAssignFolder(selectedNote.id, e.target.value),
											className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-[11px]",
											children: meta.folders.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value: f,
												children: ["Folder: ", f]
											}, f))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => handleExportMd(selectedNote),
											className: "inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3 h-3" }), " .md"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												const lines = selectedNote.content.split("\n").map((l) => l.trim()).filter(Boolean);
												downloadCheatSheetPdf({
													topic: selectedNote.title,
													subject: selectedNote.subject,
													tldr: lines.slice(0, 6).join(" ").slice(0, 600),
													threeBulletRecap: lines.slice(0, 20),
													keyFormulasOrRules: lines.filter((l) => l.includes("=") || l.includes("$")).slice(0, 12),
													commonMistakes: lines.filter((l) => /mistake|note|confirm|trap/i.test(l)).slice(0, 8),
													examTip: `${profile.board} · Class ${profile.classLevel} · Personal Library Export`
												}, profile);
											},
											className: "inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3 h-3" }), " PDF"]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceReadAloudBar, {
								text: selectedNote.content,
								defaultLanguage: profile.preferredLanguage,
								compact: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4 max-h-[420px] overflow-y-auto text-sm leading-relaxed",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: selectedNote.content })
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "ss-glass-panel rounded-2xl p-8 text-center text-xs text-slate-500",
						children: "Select a saved item from your Personal Library to read, listen aloud, organize into folders, or export."
					})
				})]
			})
		]
	});
};
// src/components/PersonalLearningPanel.tsx
var PersonalLearningPanel = ({ profile, syllabi, exams, progressMap, mistakes = [], onStartTopicTutor }) => {
	const storageKey = `ss_personal_level_v1_${profile.uid}`;
	const [preferredLevel, setPreferredLevel] = (0, import_react.useState)(() => {
		try {
			const raw = localStorage.getItem(storageKey);
			if (raw === "beginner" || raw === "standard" || raw === "advanced") return raw;
		} catch {}
		return "standard";
	});
	const handleLevelChange = (next) => {
		setPreferredLevel(next);
		try {
			localStorage.setItem(storageKey, next);
		} catch {}
	};
	const subjectAnalytics = (0, import_react.useMemo)(() => {
		return Array.from(/* @__PURE__ */ new Set([
			...profile.subjects || [],
			...syllabi.map((s) => s.subject),
			...exams.map((e) => e.subject)
		])).filter(Boolean).map((sub) => {
			const subExams = exams.filter((e) => e.subject === sub && e.status === "evaluated");
			const avgPct = subExams.length > 0 ? Math.round(subExams.reduce((sum, e) => {
				if (typeof e.percentage === "number" && Number.isFinite(e.percentage)) return sum + Math.min(100, Math.max(0, e.percentage));
				const marks = Number(e.totalMarks) || 1;
				const scored = Number(e.evaluation?.marksObtained ?? e.provisionalMarks ?? 0);
				return sum + Math.min(100, Math.max(0, scored / marks * 100));
			}, 0) / subExams.length) : null;
			const syl = syllabi.find((s) => s.subject === sub);
			const totalChapters = syl ? syl.units.reduce((sum, u) => sum + u.chapters.length, 0) : 0;
			const completedChapters = syl ? syl.units.reduce((sum, u) => sum + u.chapters.filter((ch) => Boolean(progressMap[`${sub}::${ch.id}`]?.completed)).length, 0) : 0;
			const subMistakes = mistakes.filter((m) => m.subject === sub).length;
			let band = "Not Tested Yet";
			if (avgPct !== null) {
				if (avgPct >= 80) band = "Strong";
				else if (avgPct >= 55) band = "Building";
				else band = "Needs Focus";
			}
			return {
				subject: sub,
				examsCount: subExams.length,
				avgPct,
				totalChapters,
				completedChapters,
				subMistakes,
				band
			};
		});
	}, [
		profile.subjects,
		syllabi,
		exams,
		progressMap,
		mistakes
	]);
	const recommendations = (0, import_react.useMemo)(() => {
		const list = [];
		for (const s of subjectAnalytics) if (s.band === "Needs Focus") list.push({
			title: `Review core basics in ${s.subject}`,
			reason: `Recent average is ${s.avgPct}% (${s.subMistakes} saved mistake${s.subMistakes === 1 ? "" : "s"}). Optional foundational recap can help.`,
			subject: s.subject,
			prompt: `Explain the core foundational concepts of ${s.subject} for Class ${profile.classLevel} (${profile.board}) at ${preferredLevel} level with real-life examples.`
		});
		else if (s.subMistakes >= 2) list.push({
			title: `Revisit ${s.subMistakes} saved mistakes in ${s.subject}`,
			reason: "Clarifying recurring gaps turns mistakes into easy marks whenever you are ready.",
			subject: s.subject,
			prompt: `Help me understand common mistakes and easy memory tricks in ${s.subject} for Class ${profile.classLevel}.`
		});
		if (list.length === 0 && subjectAnalytics[0]) {
			const first = subjectAnalytics[0];
			list.push({
				title: `Explore an optional deep-dive in ${first.subject}`,
				reason: "Learn at your own pace—no daily targets or compulsory tasks.",
				subject: first.subject,
				prompt: `Give me an engaging ${preferredLevel}-level overview of an important topic in ${first.subject} with a real-life example.`
			});
		}
		return list.slice(0, 5);
	}, [
		subjectAnalytics,
		profile.board,
		profile.classLevel,
		preferredLevel
	]);
	const recentHistory = (0, import_react.useMemo)(() => {
		return [...exams].slice(0, 8).map((e) => ({
			id: e.id,
			label: e.paperTitle || `${e.subject} Paper`,
			subject: e.subject,
			detail: e.status === "evaluated" ? `Scored ${e.evaluation?.marksObtained ?? e.provisionalMarks ?? 0}/${e.totalMarks}` : e.status === "in_progress" ? "In progress" : "Saved paper"
		}));
	}, [exams]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4 sm:p-6 flex flex-wrap items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "w-5 h-5 text-indigo-500" }), "Personal Learning Insights (Optional & Self-Paced)"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400 mt-1",
					children: "Topic understanding analytics, optional difficulty tuning, and concept-based suggestions derived from your own Study Sphere history—zero compulsory daily activities."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "w-4 h-4 text-slate-400" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-xs text-slate-500",
							children: "Preferred depth:"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: preferredLevel,
							onChange: (e) => handleLevelChange(e.target.value),
							className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "beginner",
									children: "Beginner"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "standard",
									children: "Standard"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "advanced",
									children: "Advanced"
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid lg:grid-cols-2 gap-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "w-4 h-4 text-emerald-500" }), "Subject-Wise Understanding"]
					}), subjectAnalytics.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500",
						children: "Complete an optional quiz or exam to see subject analytics here."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: subjectAnalytics.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-slate-800 dark:text-slate-100",
									children: s.subject
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] text-slate-500",
									children: [s.avgPct !== null ? `${s.avgPct}% avg (${s.examsCount} test${s.examsCount === 1 ? "" : "s"})` : "No tests yet", s.totalChapters > 0 ? ` · ${s.completedChapters}/${s.totalChapters} ch` : ""]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `h-full rounded-full transition-all ${s.band === "Strong" ? "bg-emerald-500" : s.band === "Building" ? "bg-amber-500" : s.band === "Needs Focus" ? "bg-rose-500" : "bg-indigo-400/50"}`,
									style: { width: `${s.avgPct !== null ? Math.max(6, s.avgPct) : s.totalChapters > 0 ? Math.round(s.completedChapters / s.totalChapters * 100) : 4}%` }
								})
							})]
						}, s.subject))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "w-4 h-4 text-amber-500" }), "Optional Concept Recommendations"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2.5",
						children: recommendations.map((rec, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/60 p-3 flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs font-semibold text-slate-900 dark:text-white",
									children: rec.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 mt-0.5",
									children: rec.reason
								})]
							}), onStartTopicTutor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onStartTopicTutor(rec.subject, rec.prompt),
								className: "inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-500 cursor-pointer shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3 h-3" }), "Ask AI Teacher"]
							})]
						}, idx))
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-4 h-4 text-sky-500" }), "Personal Learning History"]
				}), recentHistory.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500",
					children: "Your papers, quizzes, and optional revisions will appear here as you study."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5",
					children: recentHistory.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/50 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-semibold text-slate-900 dark:text-white truncate",
							children: h.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-slate-500 mt-0.5",
							children: [
								h.subject,
								" · ",
								h.detail
							]
						})]
					}, h.id))
				})]
			})
		]
	});
};
// src/components/views/RevisionNotesAchievementsSettingsView.tsx
function splitToPointWise(text) {
	const lines = text.split(/\n+/).map((l) => l.replace(/^\d+[\).\s-]+/, "").replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
	if (lines.length >= 2) return lines;
	return text.split(/(?<=[.!?।])\s+/).map((s) => s.trim()).filter((s) => s.length > 4);
}
var RevisionView = ({ profile, syllabi, progressMap, studyPlans, exams, onScheduleRevision, onClaimRevisionXp, onSaveToNotes, onStartQuickQuiz, mistakes = [], onSaveMistake, onDeleteMistake, onAwardRetestXp }) => {
	const initialSubject = syllabi[0]?.subject || profile.subjects[0] || "Science";
	const initialChapter = syllabi[0]?.units?.[0]?.chapters?.[0]?.title || "Core Concept";
	const [selectedSubject, setSelectedSubject] = (0, import_react.useState)(initialSubject);
	const [topicInput, setTopicInput] = (0, import_react.useState)(initialChapter);
	const [guide, setGuide] = (0, import_react.useState)(null);
	const [showHint, setShowHint] = (0, import_react.useState)(false);
	const [teachBackText, setTeachBackText] = (0, import_react.useState)("");
	const [teachBackEval, setTeachBackEval] = (0, import_react.useState)(null);
	const [cheatSheet, setCheatSheet] = (0, import_react.useState)(null);
	const [loadingMode, setLoadingMode] = (0, import_react.useState)(null);
	const [lastActionMode, setLastActionMode] = (0, import_react.useState)("explore");
	const [schedulingKey, setSchedulingKey] = (0, import_react.useState)(null);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [scheduledNotice, setScheduledNotice] = (0, import_react.useState)(null);
	const labRef = import_react.useRef(null);
	const t = getTranslations(profile.preferredLanguage);
	(0, import_react.useEffect)(() => {
		if (profile.subjects.length > 0 && !profile.subjects.includes(selectedSubject)) {
			const nextSub = profile.subjects[0];
			setSelectedSubject(nextSub);
			const firstCh = syllabi.find((s) => s.subject === nextSub)?.units?.[0]?.chapters?.[0]?.title;
			if (firstCh) setTopicInput(firstCh);
		}
	}, [
		profile.subjects,
		selectedSubject,
		syllabi
	]);
	const currentSubjectChapters = syllabi.find((s) => s.subject === selectedSubject)?.units.flatMap((u) => u.chapters.map((c) => c.title)) || [];
	const isScheduledForRevision = (sub, ch) => studyPlans.some((p) => p.subject === sub && p.chapterTitle.toLowerCase() === ch.toLowerCase() && !p.completed);
	const lowScoreExamChapters = exams.filter((e) => typeof e.percentage === "number" && (e.percentage ?? 100) < 70).flatMap((e) => (e.chapters || []).map((ch) => ({
		subject: e.subject,
		chapter: ch,
		reason: `${Math.round(e.percentage || 0)}% in test`
	})));
	const flaggedWeakChapters = syllabi.flatMap((s) => s.units.flatMap((u) => u.chapters.filter((c) => progressMap[c.id]?.isWeak || (progressMap[c.id]?.understandingScore ?? 100) < 60).map((c) => ({
		subject: s.subject,
		chapter: c.title,
		reason: "Needs clarity boost"
	}))));
	const weakMap = /* @__PURE__ */ new Map();
	for (const item of [...flaggedWeakChapters, ...lowScoreExamChapters]) {
		const key = `${item.subject}::${item.chapter}`;
		if (!weakMap.has(key)) weakMap.set(key, item);
	}
	const weakChapters = Array.from(weakMap.values()).slice(0, 5);
	const repeatedMistakes = exams.flatMap((e) => (e.evaluation?.questionResults || []).filter((q) => q.conceptualMistake).map((q) => ({
		subject: e.subject,
		mistake: q.conceptualMistake
	}))).slice(0, 5);
	const fallbackConcepts = syllabi.flatMap((s) => s.units.flatMap((u) => u.chapters.slice(0, 2).map((c) => ({
		subject: s.subject,
		mistake: c.topics[0]?.concepts[0] || c.title
	})))).slice(0, 4);
	const untestedChapters = syllabi.flatMap((s) => s.units.flatMap((u) => u.chapters.filter((c) => !exams.some((e) => e.chapters.includes(c.title))).map((c) => ({
		subject: s.subject,
		chapter: c.title
	})))).slice(0, 5);
	const runConceptAction = async (mode, overrideSubject, overrideTopic) => {
		const activeSub = overrideSubject || selectedSubject;
		const activeTopic = (overrideTopic ?? topicInput).trim() || currentSubjectChapters[0] || activeSub;
		if (overrideSubject) setSelectedSubject(overrideSubject);
		if (overrideTopic !== void 0) setTopicInput(activeTopic);
		setLastActionMode(mode);
		setLoadingMode(mode);
		setErrorMsg(null);
		setShowHint(false);
		try {
			if (mode === "cheat_sheet") {
				const sheet = await postAiJson("/api/ai/quick-summary", {
					subject: activeSub,
					topic: activeTopic,
					classLevel: profile.classLevel,
					board: profile.board,
					language: profile.preferredLanguage
				});
				setCheatSheet(sheet);
				return;
			}
			const data = await postAiJson("/api/ai/understand-concept", {
				mode,
				subject: activeSub,
				chapter: activeTopic,
				classLevel: profile.classLevel,
				board: profile.board,
				language: profile.preferredLanguage,
				studentExplanation: teachBackText
			});
			if (mode === "explore") setGuide(data);
			else {
				setTeachBackEval(data);
				if (data.masteryScore >= 65) try {
					await onClaimRevisionXp(`teachback_${activeTopic.slice(0, 30)}_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`);
				} catch {}
			}
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Network error contacting concept coach.");
		} finally {
			setLoadingMode(null);
		}
	};
	const handleReviseNow = (sub, ch) => {
		setScheduledNotice(null);
		labRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
		runConceptAction("explore", sub, ch);
	};
	const handleScheduleOnly = async (sub, ch) => {
		const key = `${sub}::${ch}`;
		setErrorMsg(null);
		setSchedulingKey(key);
		try {
			await onScheduleRevision(sub, ch);
			setScheduledNotice(`1. Scheduled "${ch}" (${sub}) in your Study Planner · 2. Tap "Revise Now" anytime to review its key points.`);
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Could not schedule revision.");
		} finally {
			setSchedulingKey(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
				children: t.sections.revisionTitle
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-slate-500 dark:text-slate-400",
				children: t.sections.revisionDesc
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-3 gap-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-amber-500" }), "1. Weak & Priority Chapters"]
						}), weakChapters.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: "No chapters flagged weak yet. Start revising a key chapter right away:"
							}), untestedChapters.slice(0, 3).map((uc) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-slate-700 dark:text-slate-300 truncate",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [uc.subject, ":"] }),
										" ",
										uc.chapter
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleReviseNow(uc.subject, uc.chapter),
									className: "px-2.5 py-1 rounded-md bg-indigo-600 text-white text-[11px] font-semibold hover:bg-indigo-500 shrink-0 cursor-pointer",
									children: "Revise Now"
								})]
							}, `p-${uc.subject}-${uc.chapter}`))]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2.5",
							children: weakChapters.map((wc) => {
								const key = `${wc.subject}::${wc.chapter}`;
								const planned = isScheduledForRevision(wc.subject, wc.chapter);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 space-y-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-slate-800 dark:text-slate-200 font-medium",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [wc.subject, ":"] }),
												" ",
												wc.chapter
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-amber-600 dark:text-amber-400 shrink-0",
											children: wc.reason
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleReviseNow(wc.subject, wc.chapter),
											className: "px-2.5 py-1 rounded-md bg-indigo-600 text-white text-[11px] font-semibold hover:bg-indigo-500 cursor-pointer",
											children: "Revise Now"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: planned || schedulingKey === key,
											onClick: () => void handleScheduleOnly(wc.subject, wc.chapter),
											className: "inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 cursor-pointer disabled:opacity-60",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarPlus, { className: "w-3.5 h-3.5" }), planned ? "✓ Planned" : schedulingKey === key ? "Adding..." : "Schedule"]
										})]
									})]
								}, key);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "w-4 h-4 text-indigo-500" }), "2. Concepts to Strengthen"]
						}), repeatedMistakes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: "Quick concept checks from your active syllabus (click any to revise):"
							}), fallbackConcepts.map((fc, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-slate-700 dark:text-slate-300 truncate",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [fc.subject, ":"] }),
										" ",
										fc.mistake
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleReviseNow(fc.subject, fc.mistake),
									className: "text-indigo-600 dark:text-indigo-400 font-semibold shrink-0 cursor-pointer hover:underline",
									children: "Revise →"
								})]
							}, i))]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-2 text-xs text-slate-600 dark:text-slate-300",
							children: repeatedMistakes.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "truncate",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [m.subject, ":"] }),
										" ",
										m.mistake
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleReviseNow(m.subject, m.mistake),
									className: "text-indigo-600 dark:text-indigo-400 font-semibold shrink-0 cursor-pointer hover:underline",
									children: "Fix Now →"
								})]
							}, i))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4 text-emerald-500" }), "3. Chapters Due for Revision"]
						}), untestedChapters.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-emerald-600 dark:text-emerald-400",
							children: "Great work! You have tested all listed chapters. Use the Concept Lab below to deepen mastery."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: untestedChapters.map((uc) => {
								const key = `${uc.subject}::${uc.chapter}`;
								const planned = isScheduledForRevision(uc.subject, uc.chapter);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-slate-700 dark:text-slate-300 truncate",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [uc.subject, ":"] }),
											" ",
											uc.chapter
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleReviseNow(uc.subject, uc.chapter),
											className: "px-2 py-1 rounded-md bg-indigo-600 text-white text-[11px] font-semibold hover:bg-indigo-500 cursor-pointer",
											children: "Revise"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: planned || schedulingKey === key,
											onClick: () => void handleScheduleOnly(uc.subject, uc.chapter),
											className: "text-indigo-600 dark:text-indigo-400 font-semibold cursor-pointer disabled:opacity-60",
											children: planned ? "✓ Planned" : "+ Plan"
										})]
									})]
								}, key);
							})
						})]
					})
				]
			}),
			scheduledNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300",
				children: scheduledNotice
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				ref: labRef,
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brain, { className: "w-5 h-5 text-indigo-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg font-bold text-slate-900 dark:text-white",
								children: "Understand, Don’t Memorise — Point-Wise Revision & Teach-Back Lab"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiEngineSelector, { compact: true })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-12 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								"aria-label": "Select subject to revise",
								value: selectedSubject,
								onChange: (e) => {
									const nextSub = e.target.value;
									setSelectedSubject(nextSub);
									const nextCh = syllabi.find((s) => s.subject === nextSub)?.units?.[0]?.chapters?.[0]?.title;
									if (nextCh) setTopicInput(nextCh);
								},
								className: "sm:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
								children: profile.subjects.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: s,
									children: s
								}, s))
							}),
							currentSubjectChapters.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Choose syllabus chapter",
								value: currentSubjectChapters.includes(topicInput) ? topicInput : "",
								onChange: (e) => {
									if (e.target.value) setTopicInput(e.target.value);
								},
								className: "sm:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Pick a chapter..."
								}), currentSubjectChapters.map((chTitle) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: chTitle,
									children: chTitle
								}, chTitle))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: topicInput,
								onChange: (e) => setTopicInput(e.target.value),
								placeholder: "Or type any concept or law...",
								className: `${currentSubjectChapters.length > 0 ? "sm:col-span-3" : "sm:col-span-6"} rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sm:col-span-3 flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void runConceptAction("explore"),
									disabled: loadingMode !== null,
									className: "flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-60 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "w-3.5 h-3.5" }), loadingMode === "explore" ? "Revising..." : "Revise"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void runConceptAction("cheat_sheet"),
									disabled: loadingMode !== null,
									className: "flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 cursor-pointer disabled:opacity-60 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), loadingMode === "cheat_sheet" ? "Building..." : "Cheat Sheet"]
								})]
							})
						]
					}),
					errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-300 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMsg }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: loadingMode !== null,
							onClick: () => void runConceptAction(lastActionMode),
							className: "inline-flex items-center gap-1 font-semibold underline cursor-pointer shrink-0 disabled:opacity-50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3 h-3" }), " Retry"]
						})]
					}),
					cheatSheet && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-sky-500/35 bg-sky-500/5 p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-300",
									children: ["1-Tap Exam Cheat Sheet · ", cheatSheet.subject]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display text-base font-bold text-slate-900 dark:text-white",
									children: cheatSheet.topic
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => downloadCheatSheetPdf(cheatSheet, profile),
										className: "inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-white/80 dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/10 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), "Print Cheat Sheet PDF"]
									}), onSaveToNotes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: async () => {
											await onSaveToNotes({
												id: `note_sheet_${Date.now()}`,
												uid: profile.uid,
												title: `Cheat Sheet: ${cheatSheet.topic}`,
												subject: cheatSheet.subject,
												chapter: cheatSheet.topic,
												type: "summary",
												content: `TL;DR: ${cheatSheet.tldr}\n\nKey Formulas & Rules:\n${cheatSheet.keyFormulasOrRules.map((r, i) => `${i + 1}. ${r}`).join("\n")}\n\nAvoid Common Mistakes:\n${cheatSheet.commonMistakes.map((m) => `- ${m}`).join("\n")}\n\nExam Tip: ${cheatSheet.examTip}`
											});
											setScheduledNotice(`Saved "${cheatSheet.topic}" Cheat Sheet to My Notes.`);
										},
										className: "inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-white/80 dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/10 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookMarked, { className: "w-3.5 h-3.5" }), "Save Cheat Sheet"]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-medium leading-relaxed",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: cheatSheet.tldr })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 md:grid-cols-3 gap-3 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 p-3.5 space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-indigo-600 dark:text-indigo-300",
											children: "30-Second Recap"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
											className: "list-decimal list-inside space-y-1 text-slate-700 dark:text-slate-200",
											children: cheatSheet.threeBulletRecap.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: b
											}) }, i))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 p-3.5 space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-emerald-600 dark:text-emerald-300",
											children: "Must-Know Formulas & Rules"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "list-disc list-inside space-y-1 text-slate-700 dark:text-slate-200",
											children: cheatSheet.keyFormulasOrRules.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: f
											}) }, i))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 p-3.5 space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-amber-600 dark:text-amber-300",
											children: "Common Exam Mistakes"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "list-disc list-inside space-y-1 text-slate-700 dark:text-slate-200",
											children: cheatSheet.commonMistakes.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: m
											}) }, i))
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-slate-700 dark:text-slate-200",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Top-Scorer Tip:" }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
										inline: true,
										content: cheatSheet.examTip
									})
								]
							})
						]
					}),
					guide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 lg:grid-cols-2 gap-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-semibold text-indigo-500 mb-2",
											children: "Point-Wise Clear Explanation"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
											className: "space-y-1.5 text-slate-700 dark:text-slate-200 text-xs sm:text-sm leading-relaxed list-decimal list-inside",
											children: splitToPointWise(guide.intuitiveExplanation).map((pt, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: pt
											}) }, idx))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 text-xs sm:text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-semibold text-emerald-600 dark:text-emerald-400",
											children: "Real-Life Example"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-slate-700 dark:text-slate-200 mt-1 leading-relaxed",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: guide.realLifeExample })
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 text-xs sm:text-sm space-y-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-semibold text-amber-600 dark:text-amber-400",
												children: "Application Practice"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-slate-700 dark:text-slate-200 leading-relaxed",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: guide.applicationProblem })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setShowHint((h) => !h),
												className: "text-xs font-semibold text-amber-600 dark:text-amber-300 underline cursor-pointer",
												children: showHint ? "Hide Hint" : "Show Solution Hint"
											}),
											showHint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-slate-600 dark:text-slate-300",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
													inline: true,
													content: guide.applicationHint
												})
											})
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-semibold text-slate-700 dark:text-slate-200",
										children: "Point-Wise Concept Flow"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-2",
										children: guide.conceptMap.map((edge, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs flex flex-wrap items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-indigo-500",
													children: [i + 1, "."]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold text-slate-900 dark:text-white",
													children: edge.node
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-indigo-500",
													children: [
														"→ ",
														edge.relationship,
														" →"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold text-slate-900 dark:text-white",
													children: edge.connectsTo
												})
											]
										}, i))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-900 dark:text-white",
											children: "Why It Matters"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-slate-600 dark:text-slate-300",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: guide.whyItMatters
											})
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Critical Thinking “What if?”:" }),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: guide.criticalThinkingQuestion
											})
										]
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-800",
							children: [onSaveToNotes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: async () => {
									await onSaveToNotes({
										id: `note_rev_${Date.now()}`,
										uid: profile.uid,
										title: `Revision: ${topicInput}`,
										subject: selectedSubject,
										chapter: topicInput,
										type: "summary",
										content: `${splitToPointWise(guide.intuitiveExplanation).map((pt, i) => `${i + 1}. ${pt}`).join("\n")}\n\nReal-Life Example: ${guide.realLifeExample}`
									});
									setScheduledNotice(`Saved "${topicInput}" revision points to My Notes.`);
								},
								className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookMarked, { className: "w-3.5 h-3.5 text-indigo-500" }), "Save Points to My Notes"]
							}), onStartQuickQuiz && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onStartQuickQuiz(selectedSubject, [topicInput]),
								className: "inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), "Practice 20-Question Quiz on This Topic"]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-semibold text-slate-700 dark:text-slate-200",
								children: [
									"Teach-Back Activity: Explain “",
									topicInput,
									"” in your own everyday words (AI checks true understanding vs rote memorisation)"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								rows: 3,
								value: teachBackText,
								onChange: (e) => setTeachBackText(e.target.value),
								placeholder: "Imagine explaining this to a younger friend without textbook jargon...",
								className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void runConceptAction("teach_back"),
								disabled: loadingMode !== null || !teachBackText.trim(),
								className: "inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer disabled:opacity-50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), loadingMode === "teach_back" ? "Analysing Understanding..." : "Check My Understanding (+10 XP)"]
							}),
							teachBackEval && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4 space-y-3 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between font-semibold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-indigo-600 dark:text-indigo-300",
											children: ["Verdict: ", teachBackEval.understandingLevel]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular-nums",
											children: [
												"Mastery Score: ",
												teachBackEval.masteryScore,
												"%"
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
										content: teachBackEval.mentorTip,
										className: "text-xs text-slate-700 dark:text-slate-200"
									}),
									teachBackEval.strengths?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-emerald-600 dark:text-emerald-400",
										children: "What You Explained Well:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
										className: "list-decimal list-inside space-y-0.5 text-slate-700 dark:text-slate-300 mt-1",
										children: teachBackEval.strengths.map((s, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: s
										}) }, idx))
									})] }),
									teachBackEval.missingLinks?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-amber-600 dark:text-amber-400",
										children: "Points to Strengthen:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
										className: "list-decimal list-inside space-y-0.5 text-slate-700 dark:text-slate-300 mt-1",
										children: teachBackEval.missingLinks.map((m, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: m
										}) }, idx))
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-slate-600 dark:text-slate-300",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Deepening Question:" }),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: teachBackEval.followUpWhyQuestion
											})
										]
									})
								]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpacedFlashcardDeck, {
				profile,
				syllabi,
				onSaveToNotes,
				onClaimDeckXp: onClaimRevisionXp
			}),
			onSaveMistake && onDeleteMistake && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MistakeVaultPanel, {
				profile,
				mistakes,
				onSaveMistake,
				onDeleteMistake,
				onAwardRetestXp
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InteractiveStemSimulators, {})
		]
	});
};
var NotesView = ({ profile, notes, syllabi = [], exams = [], progressMap = {}, mistakes = [], tutorSessions = [], onSaveNote, onDeleteNote, onOpenSection, onStartTopicTutor, onOpenExamCentre }) => {
	const [tab, setTab] = (0, import_react.useState)("library");
	const [defaultSimpleEnglish] = (0, import_react.useState)(() => {
		try {
			return localStorage.getItem("ss_simple_english") === "true";
		} catch {
			return false;
		}
	});
	const [search, setSearch] = (0, import_react.useState)("");
	const [title, setTitle] = (0, import_react.useState)("");
	const [subject, setSubject] = (0, import_react.useState)(profile.subjects[0] || "Mathematics");
	const [type, setType] = (0, import_react.useState)("note");
	const [content, setContent] = (0, import_react.useState)("");
	const [flippedCard, setFlippedCard] = (0, import_react.useState)({});
	const [noteError, setNoteError] = (0, import_react.useState)(null);
	const t = getTranslations(profile.preferredLanguage);
	(0, import_react.useEffect)(() => {
		if (profile.subjects.length > 0 && !profile.subjects.includes(subject)) setSubject(profile.subjects[0]);
	}, [profile.subjects, subject]);
	const filteredNotes = notes.filter((n) => `${n.title} ${n.subject} ${n.content}`.toLowerCase().includes(search.toLowerCase()));
	const filteredFormulas = FORMULA_LIBRARY.filter((f) => `${f.subject} ${f.topic} ${f.formula} ${f.meaning}`.toLowerCase().includes(search.toLowerCase()));
	const flashcardDecks = notes.filter((n) => n.flashcards && n.flashcards.length > 0);
	const handleAddNote = async (e) => {
		e.preventDefault();
		if (!title.trim() || !content.trim()) return;
		setNoteError(null);
		try {
			await onSaveNote({
				id: `note_${Date.now()}`,
				uid: profile.uid,
				title: title.trim(),
				subject,
				type,
				content: content.trim()
			}, true);
			setTitle("");
			setContent("");
		} catch (err) {
			setNoteError(err instanceof Error ? err.message : "Unable to save note.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
					children: t.sections.notesTitle
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500 dark:text-slate-400",
					children: t.sections.notesDesc
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
					children: [
						["library", "Personal Library"],
						["content_centre", "AI Content Centre"],
						["personal_learning", "Personal Learning"],
						["notes", "Quick Notes"],
						["formulas", "Formulas"],
						["flashcards", "Flashcards"]
					].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setTab(id),
						className: `px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${tab === id ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400"}`,
						children: label
					}, id))
				})]
			}),
			noteError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-600 dark:text-rose-300",
				children: noteError
			}),
			tab === "library" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonalLibraryPanel, {
				profile,
				notes,
				exams,
				tutorSessions,
				onSaveNote,
				onDeleteNote,
				onOpenSection
			}),
			tab === "content_centre" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentGenerationCentrePanel, {
				profile,
				syllabi,
				onSaveNote,
				onOpenExamCentre,
				defaultSimpleEnglish
			}),
			tab === "personal_learning" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonalLearningPanel, {
				profile,
				syllabi,
				exams,
				progressMap,
				mistakes,
				onStartTopicTutor
			}),
			(tab === "notes" || tab === "formulas" || tab === "flashcards") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3.5 top-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "text",
					placeholder: "Search notes, formulas, or subjects...",
					value: search,
					onChange: (e) => setSearch(e.target.value),
					className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm"
				})]
			}),
			tab === "notes" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6 ss-surface-notebook p-3 sm:p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleAddNote,
					className: "lg:col-span-4 rounded-2xl border border-indigo-200/70 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 space-y-3 h-fit",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 text-indigo-500" }), "Create Study Resource"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							required: true,
							placeholder: "Note title",
							value: title,
							onChange: (e) => setTitle(e.target.value),
							className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: subject,
								onChange: (e) => setSubject(e.target.value),
								className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs",
								children: profile.subjects.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: s,
									children: s
								}, s))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: type,
								onChange: (e) => setType(e.target.value),
								className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "note",
										children: "Personal Note"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "summary",
										children: "Chapter Summary"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "formula",
										children: "Formula Sheet"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "paper",
										children: "Important Questions"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							rows: 5,
							required: true,
							placeholder: "Write key concepts, derivations, or important questions...",
							value: content,
							onChange: (e) => setContent(e.target.value),
							className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer",
							children: "Save Resource"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-8 space-y-3",
					children: filteredNotes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-8 text-center text-sm text-slate-500",
						children: "No notes match your search yet. Create your first note or save an explanation from My AI Study Companion."
					}) : filteredNotes.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-slate-500",
								children: [
									n.subject,
									" · ",
									n.type,
									n.chapter ? ` · ${n.chapter}` : ""
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-semibold text-slate-900 dark:text-white",
								children: n.title
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: async () => {
									setNoteError(null);
									try {
										await onDeleteNote(n.id);
									} catch (err) {
										setNoteError(err instanceof Error ? err.message : "Unable to delete note.");
									}
								},
								className: "p-1.5 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer",
								"aria-label": "Delete note",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
							content: n.content,
							className: "text-slate-600 dark:text-slate-300"
						})]
					}, n.id))
				})]
			}),
			tab === "formulas" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-4",
				children: filteredFormulas.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-slate-500",
							children: [
								f.subject,
								" · ",
								f.topic
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-mono text-base font-semibold text-indigo-600 dark:text-indigo-300",
							children: f.formula
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-600 dark:text-slate-300",
							children: f.meaning
						})
					]
				}, i))
			}),
			tab === "flashcards" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 md:grid-cols-3 gap-4 ss-surface-flashcards p-3 sm:p-4",
				children: flashcardDecks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500 col-span-3",
					children: "Generate flashcards in My AI Study Companion or create a note with flashcards."
				}) : flashcardDecks.flatMap((deck) => (deck.flashcards || []).map((card, i) => {
					const key = `${deck.id}_${i}`;
					const isFlipped = Boolean(flippedCard[key]);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setFlippedCard((p) => ({
							...p,
							[key]: !isFlipped
						})),
						className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-5 text-left min-h-[140px] flex flex-col justify-between cursor-pointer hover:border-indigo-500 transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-indigo-500 font-medium",
							children: [
								deck.subject,
								" · ",
								isFlipped ? "Answer" : "Prompt (Click to flip)"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-medium text-slate-900 dark:text-white mt-2",
							children: isFlipped ? card.back : card.front
						})]
					}, key);
				}))
			})
		]
	});
};
var AchievementsView = ({ profile, claims, exams, studyPlans, subjectXp }) => {
	const t = getTranslations(profile.preferredLanguage);
	const unlockedIds = new Set(claims.map((c) => c.badgeId).filter(Boolean));
	const gardenStage = profile.xp >= 500 ? "Luminous Conservatory (Stage 4)" : profile.xp >= 250 ? "Blooming Knowledge Terrace (Stage 3)" : profile.xp >= 100 ? "Growing Sapling Pavilion (Stage 2)" : "First Seedlings (Stage 1)";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
				children: t.sections.achievementsTitle
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-slate-500 dark:text-slate-400",
				children: t.sections.achievementsDesc
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-5 min-h-[220px] bg-slate-950",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "/src/assets/images/study_garden_sanctuary_1796216513533.jpg",
						alt: "Study Sphere virtual study garden conservatory",
						referrerPolicy: "no-referrer",
						className: "w-full h-full object-cover"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-7 p-6 flex flex-col justify-between space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flower2, { className: "w-4 h-4" }),
										"Virtual Study Garden · ",
										gardenStage
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "font-display text-xl font-bold text-slate-900 dark:text-white mt-1",
									children: [
										"Level ",
										profile.level,
										" · ",
										profile.xp,
										" Lifetime XP · ",
										profile.sphereCoins ?? 0,
										" Sphere Coins"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-slate-600 dark:text-slate-300 mt-1",
									children: "Every completed chapter, revision session, and genuine score improvement nurtures your conservatory without penalising rest days."
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
							name: profile.nickname || profile.displayName,
							avatarDataUrl: profile.avatarDataUrl,
							avatarConfig: profile.avatarConfig,
							hue: profile.themePreferences?.accent,
							size: "md"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between text-xs tabular-nums text-slate-500",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Progress to Level ", profile.level + 1] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [profile.xp % 100, " / 100 XP"] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full bg-emerald-500 rounded-full",
								style: { width: `${profile.xp % 100}%` }
							})
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StreakHeatmapCard, {
				streakDays: profile.streakDays,
				lastStudyDate: profile.lastStudyDate,
				studyPlans,
				exams,
				claims
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XpBreakdownBarChart, {
				claims,
				subjectXp,
				totalXp: profile.xp
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-base font-semibold text-slate-900 dark:text-white",
						children: "Achievement Badges"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: BADGE_CATALOG.map((b) => {
							const earned = unlockedIds.has(b.id) || profile.xp >= 250 && b.id === "first_exam";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `rounded-xl border p-4 space-y-1 ${earned ? "border-emerald-500/40 bg-emerald-500/5" : "border-slate-200 dark:border-slate-800 opacity-75"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-900 dark:text-white",
										children: b.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: earned ? "text-emerald-500" : "text-slate-400",
										children: earned ? "Unlocked" : "Locked"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400",
									children: b.description
								})]
							}, b.id);
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-base font-semibold text-slate-900 dark:text-white",
						children: "Transparent XP Scoring System"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-slate-200 dark:divide-slate-800 text-xs",
						children: XP_REWARD_TABLE.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-2.5 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-slate-700 dark:text-slate-300",
								children: row.activity
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums",
								children: [
									"+",
									row.xp,
									" XP"
								]
							})]
						}, row.key))
					})]
				})]
			})
		]
	});
};
var SettingsView = ({ profile, isDemoMode, onUpdateProfile, onOpenAvatarStudio, onExportBackup, onDeleteAccount, onSignOut }) => {
	const [confirmDelete, setConfirmDelete] = (0, import_react.useState)(false);
	const [settingsTab, setSettingsTab] = (0, import_react.useState)("profile");
	const [savedToast, setSavedToast] = (0, import_react.useState)(false);
	const [saveError, setSaveError] = (0, import_react.useState)(null);
	const [sectionDraft, setSectionDraft] = (0, import_react.useState)(profile.section || "A");
	const [nicknameDraft, setNicknameDraft] = (0, import_react.useState)(profile.nickname || profile.displayName);
	const [examNameDraft, setExamNameDraft] = (0, import_react.useState)(profile.targetExamName || "");
	const [examDateDraft, setExamDateDraft] = (0, import_react.useState)(profile.targetExamDate || "");
	const [targetPctDraft, setTargetPctDraft] = (0, import_react.useState)(profile.targetPercentage || 95);
	const [syllabusNoteDraft, setSyllabusNoteDraft] = (0, import_react.useState)(profile.customSyllabusTopicsNote || "");
	const [filmIndustryDraft, setFilmIndustryDraft] = (0, import_react.useState)(profile.favoriteFilmIndustry || "None");
	const [movieCharDraft, setMovieCharDraft] = (0, import_react.useState)(profile.favoriteMovieCharacter || "");
	const [copiedParentCode, setCopiedParentCode] = (0, import_react.useState)(false);
	const [notifMessage, setNotifMessage] = (0, import_react.useState)(null);
	const [newPassword, setNewPassword] = (0, import_react.useState)("");
	const [confirmPassword, setConfirmPassword] = (0, import_react.useState)("");
	const [securityBusy, setSecurityBusy] = (0, import_react.useState)(null);
	const [securityNotice, setSecurityNotice] = (0, import_react.useState)(null);
	const [securityError, setSecurityError] = (0, import_react.useState)(null);
	const [emailVerifiedLive, setEmailVerifiedLive] = (0, import_react.useState)(() => Boolean(auth.currentUser?.emailVerified));
	const [platformStatus, setPlatformStatus] = (0, import_react.useState)(null);
	const [platformStatusLoading, setPlatformStatusLoading] = (0, import_react.useState)(false);
	const loadPlatformStatus = async () => {
		setPlatformStatusLoading(true);
		try {
			const res = await fetch("/api/ecosystem/platform-status");
			if (res.ok) {
				const data = await res.json();
				setPlatformStatus(data);
			}
		} catch {
			setPlatformStatus(null);
		} finally {
			setPlatformStatusLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		loadPlatformStatus();
	}, []);
	(0, import_react.useEffect)(() => {
		setEmailVerifiedLive(Boolean(!isDemoMode && auth.currentUser?.emailVerified));
	}, [profile.uid, isDemoMode]);
	const { reminders, settings: notifSettings, updateSettings: updateNotifSettings, enableNotifications, sendTestNotification } = useStudyReminders(profile.uid);
	const t = getTranslations(profile.preferredLanguage);
	const availableSubjects = Array.from(/* @__PURE__ */ new Set([...getSubjectsForBoardAndClass(profile.board, profile.classLevel), ...profile.subjects]));
	(0, import_react.useEffect)(() => {
		setSectionDraft(profile.section || "A");
		setNicknameDraft(profile.nickname || profile.displayName);
		setExamNameDraft(profile.targetExamName || "");
		setExamDateDraft(profile.targetExamDate || "");
		setTargetPctDraft(profile.targetPercentage || 95);
		setSyllabusNoteDraft(profile.customSyllabusTopicsNote || "");
		setFilmIndustryDraft(profile.favoriteFilmIndustry || "None");
		setMovieCharDraft(profile.favoriteMovieCharacter || "");
	}, [
		profile.section,
		profile.nickname,
		profile.displayName,
		profile.targetExamName,
		profile.targetExamDate,
		profile.targetPercentage,
		profile.customSyllabusTopicsNote,
		profile.favoriteFilmIndustry,
		profile.favoriteMovieCharacter
	]);
	const flashSaved = () => {
		setSavedToast(true);
		setTimeout(() => setSavedToast(false), 2e3);
	};
	const safeUpdate = async (patch) => {
		setSaveError(null);
		try {
			await onUpdateProfile(patch);
			flashSaved();
		} catch (err) {
			setSaveError(err instanceof Error ? err.message : "Unable to save preferences.");
		}
	};
	const updateTheme = async (patch) => {
		await safeUpdate({ themePreferences: {
			...profile.themePreferences,
			...patch
		} });
	};
	const handleToggleSubject = async (sub) => {
		const next = profile.subjects.includes(sub) ? profile.subjects.length > 1 ? profile.subjects.filter((s) => s !== sub) : profile.subjects : [...profile.subjects, sub].slice(0, 10);
		await safeUpdate({ subjects: next });
	};
	const activeAuthUser = !isDemoMode ? auth.currentUser : null;
	const authProviders = activeAuthUser?.providerData?.map((p) => p.providerId) || [];
	const hasPasswordProvider = authProviders.includes("password");
	const hasGoogleProvider = authProviders.includes("google.com");
	const handleRefreshVerification = async () => {
		const user = auth.currentUser;
		if (!user) return;
		setSecurityBusy("refresh");
		setSecurityError(null);
		setSecurityNotice(null);
		try {
			await user.reload();
			await user.getIdToken(true);
			const verified = Boolean(auth.currentUser?.emailVerified);
			setEmailVerifiedLive(verified);
			setSecurityNotice(verified ? "Email verified! Your profile sync and full account permissions are now active." : "Still awaiting email verification. Check your inbox (and spam folder) and click the link.");
		} catch (err) {
			setSecurityError(err instanceof Error ? err.message : "Unable to refresh verification status.");
		} finally {
			setSecurityBusy(null);
		}
	};
	const handleResendVerification = async () => {
		const user = auth.currentUser;
		if (!user || !user.email) return;
		setSecurityBusy("verify");
		setSecurityError(null);
		setSecurityNotice(null);
		try {
			await sendEmailVerification(user);
			setSecurityNotice(`Verification email sent to ${user.email}. Click the link, then tap "Refresh Status".`);
		} catch (err) {
			if ((err?.code || "") === "auth/too-many-requests") setSecurityError("Too many verification requests. Please wait a few minutes and try again.");
			else setSecurityError(err instanceof Error ? err.message : "Unable to send verification email.");
		} finally {
			setSecurityBusy(null);
		}
	};
	const handleSendResetEmail = async () => {
		const email = auth.currentUser?.email || profile.email;
		if (!email) return;
		setSecurityBusy("reset");
		setSecurityError(null);
		setSecurityNotice(null);
		try {
			await sendPasswordResetEmail(auth, email);
			setSecurityNotice(`Password reset link sent to ${email}. Check your inbox and spam folder.`);
		} catch (err) {
			if ((err?.code || "") === "auth/too-many-requests") setSecurityError("Too many reset requests. Please wait a few minutes before retrying.");
			else setSecurityError(err instanceof Error ? err.message : "Unable to send password reset email.");
		} finally {
			setSecurityBusy(null);
		}
	};
	const handleChangePassword = async (e) => {
		e.preventDefault();
		const user = auth.currentUser;
		if (!user) return;
		setSecurityError(null);
		setSecurityNotice(null);
		if (newPassword.length < 6) {
			setSecurityError("New password must be at least 6 characters.");
			return;
		}
		if (newPassword !== confirmPassword) {
			setSecurityError("Passwords do not match.");
			return;
		}
		setSecurityBusy("password");
		try {
			await updatePassword(user, newPassword);
			setNewPassword("");
			setConfirmPassword("");
			setSecurityNotice("Password updated successfully.");
		} catch (err) {
			const code = err?.code || "";
			if (code === "auth/requires-recent-login") setSecurityError("For your security, please sign out and sign back in first, then change your password (or use \"Send Password Reset Email\").");
			else if (code === "auth/weak-password") setSecurityError("Choose a stronger password with at least 6 characters.");
			else setSecurityError(err instanceof Error ? err.message : "Unable to update password.");
		} finally {
			setSecurityBusy(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 max-w-4xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: t.sections.settingsTitle,
				description: t.sections.settingsDesc,
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PWAInstallButton, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceTabs, {
				variant: "segmented",
				ariaLabel: "Settings categories",
				activeId: settingsTab,
				onChange: setSettingsTab,
				tabs: [
					{
						id: "profile",
						label: "Profile & Academics",
						icon: User
					},
					{
						id: "appearance",
						label: "Appearance & Language",
						icon: Palette
					},
					{
						id: "alerts",
						label: "Reminders & Alerts",
						icon: BellRing
					},
					{
						id: "security",
						label: "Account & Security",
						icon: Shield
					}
				]
			}),
			savedToast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-700 dark:text-emerald-300",
				children: t.common.preferencesSaved
			}),
			saveError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-600 dark:text-rose-300",
				children: saveError
			}),
			settingsTab === "profile" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 flex flex-wrap items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
							name: profile.nickname || profile.displayName,
							avatarDataUrl: profile.avatarDataUrl,
							avatarConfig: profile.avatarConfig,
							hue: profile.themePreferences?.accent,
							size: "lg"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-sm font-semibold text-slate-900 dark:text-white",
								children: "Digital Avatar & Profile Photo"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: [
									"Customize your Study Sphere digital scholar avatar in Avatar Studio or upload an optional photo for Class ",
									profile.classLevel,
									" · Section ",
									profile.section || "A",
									"."
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 shrink-0",
						children: [
							onOpenAvatarStudio && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onOpenAvatarStudio,
								className: "rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer whitespace-nowrap",
								children: "Customize Digital Avatar"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer whitespace-nowrap",
								children: [profile.avatarDataUrl ? "Change Photo" : "Upload Photo", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "file",
									accept: "image/jpeg,image/png,image/webp",
									onChange: async (e) => {
										const file = e.target.files?.[0];
										e.target.value = "";
										if (!file) return;
										try {
											const dataUrl = await compressProfileAvatarFile(file);
											await safeUpdate({ avatarDataUrl: dataUrl });
										} catch (err) {
											setSaveError(err instanceof Error ? err.message : "Unable to upload profile picture.");
										}
									},
									className: "hidden"
								})]
							}),
							profile.avatarDataUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void safeUpdate({ avatarDataUrl: "" }),
								className: "rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-500 cursor-pointer",
								children: "Remove"
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookMarked, { className: "w-4 h-4 text-indigo-500" }), t.sections.academicProfileTitle]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-4 gap-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "sm:col-span-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs text-slate-500 mb-1",
										children: t.boardLabel
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoardSelect, {
										value: profile.board,
										onChange: (nextBoard) => {
											const nextSubjects = getSubjectsForBoardAndClass(nextBoard, profile.classLevel);
											const limit = profile.classLevel === "11" || profile.classLevel === "12" ? 6 : 10;
											safeUpdate({
												board: nextBoard,
												subjects: nextSubjects.slice(0, Math.min(limit, nextSubjects.length)),
												syllabusConfirmed: false
											});
										}
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs text-slate-500 mb-1",
									children: t.classLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: profile.classLevel,
									onChange: (e) => {
										const nextClass = e.target.value;
										const nextSubjects = getSubjectsForBoardAndClass(profile.board, nextClass);
										const limit = nextClass === "11" || nextClass === "12" ? 6 : 10;
										safeUpdate({
											classLevel: nextClass,
											subjects: nextSubjects.slice(0, Math.min(limit, nextSubjects.length)),
											syllabusConfirmed: false
										});
									},
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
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
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs text-slate-500 mb-1",
									children: "Academic Year"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: profile.academicYear || getCurrentAcademicYear(),
									onChange: (e) => {
										safeUpdate({
											academicYear: e.target.value,
											syllabusConfirmed: false
										});
									},
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
									children: ACADEMIC_YEAR_OPTIONS.map((yr) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: yr,
										children: yr
									}, yr))
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs text-slate-500 mb-1",
								children: "Competitive Track"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: profile.competitiveMode,
								onChange: (e) => {
									safeUpdate({ competitiveMode: e.target.value });
								},
								className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "None",
										children: "Board Syllabus Focus"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Foundation",
										children: "Foundation"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "JEE",
										children: "JEE (Engineering)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "NEET",
										children: "NEET (Medical)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Olympiad",
										children: "Olympiads"
									})
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs text-slate-500 mb-1",
								children: t.sectionLabel
							}), isSriGowthamiClass10(profile.schoolId, profile.schoolName, profile.classLevel) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: normalizeSectionForSchool(profile.section, profile.schoolId, profile.schoolName, profile.classLevel),
								onChange: (e) => {
									const nextSec = e.target.value;
									setSectionDraft(nextSec);
									safeUpdate({ section: nextSec });
								},
								className: "w-full rounded-lg border border-indigo-400/60 dark:border-indigo-500/60 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold",
								children: getAllowedSectionsForSchool(profile.schoolId, profile.schoolName, profile.classLevel).map((sec) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: sec,
									children: ["Section ", sec]
								}, sec))
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: sectionDraft,
								onChange: (e) => setSectionDraft(e.target.value.toUpperCase()),
								onBlur: () => {
									const cleaned = sectionDraft.trim().toUpperCase() || "A";
									setSectionDraft(cleaned);
									if (cleaned !== (profile.section || "A")) safeUpdate({ section: cleaned });
								},
								className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-slate-500",
								children: "Active Subjects"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: availableSubjects.map((sub) => {
									const active = profile.subjects.includes(sub);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void handleToggleSubject(sub),
										className: `px-3 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${active ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 font-semibold" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400"}`,
										children: active ? `✓ ${sub}` : sub
									}, sub);
								})
							})]
						}),
						(profile.role === "teacher" || profile.role === "school_admin") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraduationCap, { className: "w-4 h-4 text-indigo-500" }), "Classes & Sections You Teach (Teacher Portal Scope)"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-1.5",
									children: [
										"6",
										"7",
										"8",
										"9",
										"10",
										"11",
										"12"
									].map((cls) => {
										const currentClasses = profile.teachingClasses && profile.teachingClasses.length > 0 ? profile.teachingClasses : [profile.classLevel];
										const active = currentClasses.includes(cls);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												const next = active ? currentClasses.length > 1 ? currentClasses.filter((c) => c !== cls) : currentClasses : [...currentClasses, cls].sort((a, b) => Number(a) - Number(b));
												safeUpdate({ teachingClasses: next });
											},
											className: `px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${active ? "bg-indigo-600 text-white border-indigo-600" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
											children: ["Class ", cls]
										}, cls);
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-slate-500",
										children: "Sections:"
									}), [
										"A",
										"B",
										"C",
										"D"
									].map((sec) => {
										const currentSections = profile.teachingSections && profile.teachingSections.length > 0 ? profile.teachingSections : [profile.section || "A"];
										const active = currentSections.includes(sec);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												const next = active ? currentSections.length > 1 ? currentSections.filter((s) => s !== sec) : currentSections : [...currentSections, sec].sort();
												safeUpdate({ teachingSections: next });
											},
											className: `px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${active ? "bg-emerald-600 text-white border-emerald-600" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
											children: ["Sec ", sec]
										}, sec);
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarPlus, { className: "w-4 h-4 text-indigo-500" }), "Exam Countdown, 95%+ Goal & Syllabus Confirmation"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] font-medium text-slate-500 dark:text-slate-400",
										children: ["Status: ", profile.syllabusConfirmed ? "Syllabus Confirmed" : "Confirmation Pending"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs text-slate-500 mb-1",
											children: "Exam Name"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											maxLength: 80,
											placeholder: "e.g. AP SSC Final Board Exams",
											value: examNameDraft,
											onChange: (e) => setExamNameDraft(e.target.value),
											className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs text-slate-500 mb-1",
											children: "Starting Date of Exam"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "date",
											value: examDateDraft,
											onChange: (e) => setExamDateDraft(e.target.value),
											className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs text-slate-500 mb-1",
											children: "Target % in Every Subject"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: targetPctDraft,
											onChange: (e) => setTargetPctDraft(Number(e.target.value)),
											className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: 85,
													children: "85%+"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: 90,
													children: "90%+"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: 95,
													children: "95%+ (Recommended)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: 98,
													children: "98%+"
												})
											]
										})] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										maxLength: 300,
										value: syllabusNoteDraft,
										onChange: (e) => setSyllabusNoteDraft(e.target.value),
										placeholder: "Custom syllabus / chapter scope note (optional)",
										className: "flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											if (examDateDraft && !/^\d{4}-\d{2}-\d{2}$/.test(examDateDraft)) {
												setSaveError("Please select a valid Exam Starting Date or leave it empty.");
												return;
											}
											safeUpdate({
												targetExamName: examNameDraft.trim().slice(0, 80),
												targetExamDate: examDateDraft,
												targetPercentage: Math.min(100, Math.max(50, Math.round(targetPctDraft || 95))),
												customSyllabusTopicsNote: syllabusNoteDraft.trim().slice(0, 300),
												syllabusConfirmed: true
											});
										},
										className: "min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), "Save Exam Date & Confirm Syllabus"]
									})]
								})
							]
						})
					]
				})]
			}),
			settingsTab === "appearance" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, { className: "w-4 h-4 text-indigo-500" }), t.sections.appearanceTitle]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs text-slate-500 mb-1",
									children: "Mode"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: profile.themePreferences.mode,
									onChange: (e) => void updateTheme({ mode: e.target.value }),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "dark",
										children: "Dark Mode"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "light",
										children: "Light Mode"
									})]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs text-slate-500 mb-1",
									children: "Colour Theme"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: profile.themePreferences.preset,
									onChange: (e) => void updateTheme({ preset: e.target.value }),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "cosmic",
											children: "Cosmic Navy (Default)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "aurora",
											children: "Aurora Teal"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "nebula",
											children: "Violet Nebula"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "stadium",
											children: "Floodlit Stadium"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "ocean",
											children: "Deep Ocean"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "sunset",
											children: "Golden Sunset"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "forest",
											children: "Forest Study"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "solar",
											children: "Solar Warm"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "minimal",
											children: "Clean Minimal"
										})
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs text-slate-500 mb-1",
									children: "Accent Colour"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: profile.themePreferences.accent,
									onChange: (e) => void updateTheme({ accent: e.target.value }),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "indigo",
											children: "Indigo"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "sky",
											children: "Cerulean Sky"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "emerald",
											children: "Emerald"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "violet",
											children: "Royal Violet"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "amber",
											children: "Amber Gold"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "rose",
											children: "Rose"
										})
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs text-slate-500 mb-1",
									children: "Font Size"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: profile.themePreferences.fontSize,
									onChange: (e) => void updateTheme({ fontSize: e.target.value }),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "sm",
											children: "Compact"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "base",
											children: "Standard"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "lg",
											children: "Large"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "xl",
											children: "Extra Large"
										})
									]
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pt-4 border-t border-slate-200 dark:border-slate-800",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackgroundStudioPanel, {
								uid: profile.uid,
								prefs: profile.themePreferences,
								onUpdateTheme: updateTheme
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-6 pt-2 text-xs text-slate-700 dark:text-slate-300",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "inline-flex items-center gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: profile.themePreferences.showStreakWidget,
										onChange: (e) => void updateTheme({ showStreakWidget: e.target.checked })
									}), "Show Streak Widget on Dashboard"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "inline-flex items-center gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: profile.themePreferences.showRankWidget,
										onChange: (e) => void updateTheme({ showRankWidget: e.target.checked })
									}), "Show Classroom Ranks on Dashboard"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "inline-flex items-center gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: Boolean(profile.themePreferences.dyslexiaFont),
										onChange: (e) => void updateTheme({ dyslexiaFont: e.target.checked })
									}), "Dyslexia-Friendly Reading Spacing"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "inline-flex items-center gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: Boolean(profile.themePreferences.reducedMotion),
										onChange: (e) => void updateTheme({ reducedMotion: e.target.checked })
									}), "Reduce Animations & Motion"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "inline-flex items-center gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										defaultChecked: typeof window !== "undefined" && localStorage.getItem("ss_high_contrast") === "true",
										onChange: (e) => {
											const enabled = e.target.checked;
											try {
												localStorage.setItem("ss_high_contrast", enabled ? "true" : "false");
											} catch {}
											if (typeof document !== "undefined") document.documentElement.setAttribute("data-high-contrast", enabled ? "true" : "false");
										}
									}), "High Contrast Display Mode"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "inline-flex items-center gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										defaultChecked: typeof window !== "undefined" && localStorage.getItem("ss_simple_english") === "true",
										onChange: (e) => {
											try {
												localStorage.setItem("ss_simple_english", e.target.checked ? "true" : "false");
											} catch {}
										}
									}), "Simple English AI Explanations (Default)"]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold text-slate-900 dark:text-white",
							children: t.sections.languagePrivacyTitle
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs text-slate-500 mb-1",
								children: "Preferred Language (UI + AI Tutor + Videos)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: profile.preferredLanguage,
								onChange: (e) => {
									const nextLang = e.target.value;
									try {
										localStorage.setItem("ss_preferred_lang", nextLang);
									} catch {}
									safeUpdate({ preferredLanguage: nextLang });
								},
								className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
								children: LANGUAGE_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: opt.id,
									children: opt.label
								}, opt.id))
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs text-slate-500 mb-1",
								children: "Leaderboard Nickname"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: nicknameDraft,
								onChange: (e) => setNicknameDraft(e.target.value),
								onBlur: () => {
									const cleaned = nicknameDraft.trim() || profile.displayName;
									setNicknameDraft(cleaned);
									if (cleaned !== (profile.nickname || profile.displayName)) safeUpdate({ nickname: cleaned });
								},
								className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-1.5 text-xs text-slate-500 mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-3.5 h-3.5 text-indigo-500" }), "Favourite Cinema Industry (AI & Video Theme)"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: filmIndustryDraft,
								onChange: (e) => {
									const nextInd = e.target.value;
									setFilmIndustryDraft(nextInd);
									safeUpdate({ favoriteFilmIndustry: nextInd === "None" ? "" : nextInd });
								},
								className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "None",
										children: "None / Pure Academic Focus"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Tollywood",
										children: "Tollywood (Telugu Cinema)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Bollywood",
										children: "Bollywood (Hindi Cinema)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Hollywood",
										children: "Hollywood (Action / Sci-Fi)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Kollywood",
										children: "Kollywood (Tamil Cinema)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Mollywood",
										children: "Mollywood (Malayalam Cinema)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Anime / Animation",
										children: "Anime / Animation"
									})
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs text-slate-500 mb-1",
								children: "Favourite Movie Character / Hero (Viggi & Examples)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								maxLength: 60,
								value: movieCharDraft,
								onChange: (e) => setMovieCharDraft(e.target.value),
								onBlur: () => {
									const cleaned = movieCharDraft.trim().slice(0, 60);
									setMovieCharDraft(cleaned);
									if (cleaned !== (profile.favoriteMovieCharacter || "")) safeUpdate({ favoriteMovieCharacter: cleaned });
								},
								placeholder: "e.g., Spider-Man, Baahubali, RRR, Iron Man",
								className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-6 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: profile.parentConsent,
									onChange: (e) => void safeUpdate({ parentConsent: e.target.checked })
								}), "Allow Parent Progress Summary (Never shares private AI Study Companion chats)"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-3.5 h-3.5" }), "Public Classroom & School Rankings: Enabled (everyone visible to everyone)"]
							})]
						}),
						profile.role === "student" && (() => {
							const effectiveCode = profile.parentLinkCode || generateStudentParentCode(profile.uid);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-2.5 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-4 h-4 text-emerald-500 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-semibold text-slate-900 dark:text-white flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-3.5 h-3.5 text-emerald-500" }), "Parent Progress Connect Code"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-slate-600 dark:text-slate-300 mt-0.5",
										children: "Share this code with your parent/guardian so they can link your progress dashboard (private AI Tutor chats stay locked)."
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "px-3 py-1.5 rounded-lg bg-slate-900 text-emerald-300 font-mono text-sm font-bold tracking-wider border border-emerald-500/35",
										children: effectiveCode
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: async () => {
											if (!profile.parentLinkCode) await safeUpdate({ parentLinkCode: effectiveCode });
											try {
												await navigator.clipboard?.writeText(effectiveCode);
											} catch {}
											setCopiedParentCode(true);
											setTimeout(() => setCopiedParentCode(false), 2e3);
										},
										className: "inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" }), copiedParentCode ? "Copied" : "Copy"]
									})]
								})]
							});
						})()
					]
				})]
			}),
			settingsTab === "alerts" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, { className: "w-4 h-4 text-indigo-500" }), "Study Reminders & Notifications"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: async () => {
										const res = await enableNotifications();
										setNotifMessage(res.message);
									},
									className: `inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${notifSettings.notificationsEnabled ? "bg-emerald-600 text-white hover:bg-emerald-500" : "bg-indigo-600 text-white hover:bg-indigo-500"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-3.5 h-3.5" }), notifSettings.notificationsEnabled ? "App Alerts Active" : "Enable App Alerts"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void sendTestNotification(),
									className: "rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
									children: "Test App Alert"
								})]
							})]
						}),
						notifMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-lg border border-indigo-500/35 bg-indigo-500/10 px-3.5 py-2 text-xs text-indigo-700 dark:text-indigo-300",
							children: notifMessage
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-slate-500",
										children: "Daily Study Check-In Time"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "time",
											value: notifSettings.dailyStudyReminderTime,
											onChange: (e) => updateNotifSettings({ dailyStudyReminderTime: e.target.value }),
											className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm tabular-nums"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "inline-flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: notifSettings.dailyStudyReminderEnabled,
												onChange: (e) => updateNotifSettings({ dailyStudyReminderEnabled: e.target.checked })
											}), "Active"]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-slate-500 mb-1",
									children: "Remind Before Study Plan Task"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: notifSettings.planLeadMinutes,
									onChange: (e) => updateNotifSettings({ planLeadMinutes: Number(e.target.value) }),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 0,
											children: "At start time"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 5,
											children: "5 minutes before"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 10,
											children: "10 minutes before"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 15,
											children: "15 minutes before"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 30,
											children: "30 minutes before"
										})
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col justify-end gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "inline-flex items-center gap-2 text-slate-700 dark:text-slate-200 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: notifSettings.soundChimeEnabled,
											onChange: (e) => updateNotifSettings({ soundChimeEnabled: e.target.checked })
										}), "Play gentle reminder chime"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] text-slate-500",
										children: [reminders.filter((r) => r.enabled).length, " active custom reminder(s) · Delivery: Study Sphere In-App Alerts"]
									})]
								})
							]
						})
					]
				})
			}),
			settingsTab === "security" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 text-indigo-500" }), "Account Security & Recovery"]
							}), activeAuthUser && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-xs font-semibold px-2.5 py-1 rounded-lg ${emailVerifiedLive ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/12 text-amber-700 dark:text-amber-300"}`,
								children: emailVerifiedLive ? "Email Verified" : "Verification Pending"
							})]
						}), isDemoMode || !activeAuthUser ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
							children: "You are currently browsing in Guest / Demo Mode. Sign in with Google or an email account to manage email verification, password recovery, and cloud profile sync."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-5",
							children: [
								securityNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-700 dark:text-emerald-300",
									children: securityNotice
								}),
								securityError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-300",
									children: securityError
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-2.5 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailCheck, { className: `w-4 h-4 shrink-0 mt-0.5 ${emailVerifiedLive ? "text-emerald-500" : "text-amber-500"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-semibold text-slate-900 dark:text-white truncate",
													children: activeAuthUser.email || profile.email || "Signed-in account"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-slate-500 dark:text-slate-400 mt-0.5",
													children: emailVerifiedLive ? "Verified account. Full cloud profile updates and school features are enabled." : "Verify your email address so Study Sphere security rules allow profile updates and cloud sync."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-slate-500 dark:text-slate-400 mt-1",
													children: [
														"Sign-in method:",
														" ",
														hasGoogleProvider && hasPasswordProvider ? "Google + Email & Password" : hasGoogleProvider ? "Google Sign-In" : hasPasswordProvider ? "Email & Password" : "Connected Account"
													]
												})
											]
										})]
									}), !emailVerifiedLive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: securityBusy !== null,
											onClick: () => void handleResendVerification(),
											className: "rounded-lg bg-amber-600 hover:bg-amber-500 px-3 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50",
											children: securityBusy === "verify" ? "Sending..." : "Resend Verification Email"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: securityBusy !== null,
											onClick: () => void handleRefreshVerification(),
											className: "rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50",
											children: securityBusy === "refresh" ? "Checking..." : "Refresh Status"
										})]
									})]
								}),
								hasPasswordProvider ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 md:grid-cols-2 gap-4 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										onSubmit: (e) => void handleChangePassword(e),
										className: "space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-semibold text-slate-900 dark:text-white",
												children: "Change Password"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "password",
												autoComplete: "new-password",
												placeholder: "New password (min 6 characters)",
												value: newPassword,
												onChange: (e) => setNewPassword(e.target.value),
												className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "password",
												autoComplete: "new-password",
												placeholder: "Confirm new password",
												value: confirmPassword,
												onChange: (e) => setConfirmPassword(e.target.value),
												className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												disabled: securityBusy !== null || !newPassword || !confirmPassword,
												className: "rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50",
												children: securityBusy === "password" ? "Updating..." : "Update Password"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-4 flex flex-col justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-semibold text-slate-900 dark:text-white",
												children: "Forgot Your Current Password?"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-slate-500 dark:text-slate-400 leading-relaxed",
												children: [
													"Send a secure Firebase password reset link directly to",
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-medium text-slate-700 dark:text-slate-200",
														children: activeAuthUser.email || profile.email
													}),
													"."
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: securityBusy !== null,
											onClick: () => void handleSendResetEmail(),
											className: "w-fit rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50",
											children: securityBusy === "reset" ? "Sending..." : "Send Password Reset Email"
										})]
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400 leading-relaxed",
									children: "This account signs in through Google. Password changes and recovery are managed in your Google Account security settings."
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-4 h-4 text-emerald-500" }), "Student Safeguarding, Privacy Rights & Live System Status"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void loadPlatformStatus(),
									disabled: platformStatusLoading,
									className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${platformStatusLoading ? "animate-spin" : ""}` }), "Refresh Status"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-slate-500",
											children: "AI Study & Vision Engine"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-900 dark:text-white mt-0.5",
											children: platformStatus ? platformStatus.aiConfigured ? "Connected (Server Key Protected)" : "AI Key Not Configured" : "Checking..."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-slate-500",
											children: "Audio Narration (TTS)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-900 dark:text-white mt-0.5",
											children: platformStatus ? platformStatus.ttsConfigured ? "Connected" : "Browser Fallback Mode" : "Checking..."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 tabular-nums",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-slate-500",
											children: "Server Runtime Uptime"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-900 dark:text-white mt-0.5",
											children: platformStatus?.uptimeSec !== void 0 ? `${Math.floor(platformStatus.uptimeSec / 60)}m ${platformStatus.uptimeSec % 60}s` : "Checking..."
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-slate-900 dark:text-white",
										children: "Student Safeguarding & India DPDP Self-Service Controls"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Study Sphere enforces child-safe educational AI instructions, isolates your private AI Tutor conversations from parent/leaderboard views, validates classroom membership via school verification codes, and lets you export or permanently erase your personal study data anytime below." }),
									platformStatus?.safeguards && platformStatus.safeguards.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "list-disc pl-5 space-y-0.5 text-slate-500 dark:text-slate-400",
										children: platformStatus.safeguards.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item }, item))
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 flex flex-wrap items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onExportBackup,
								className: "inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Export My Data Backup (JSON)"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void onSignOut(),
								className: "rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
								children: isDemoMode ? t.common.exitDemo : t.common.signOut
							})]
						}), !isDemoMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: !confirmDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setConfirmDelete(true),
							className: "text-xs font-semibold text-rose-500 hover:underline cursor-pointer",
							children: "Delete Account & Data"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void onDeleteAccount(),
								className: "rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer",
								children: "Confirm Permanent Delete"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setConfirmDelete(false),
								className: "text-xs text-slate-500 cursor-pointer",
								children: "Cancel"
							})]
						}) })]
					})
				]
			})
		]
	});
};
export { AchievementsView, NotesView, RevisionView, SettingsView };
