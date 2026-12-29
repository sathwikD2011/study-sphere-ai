import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Bn as Clock, Bt as Lock, D as TriangleAlert, En as FileCheck2, Er as ArrowUp, Ft as Maximize2, J as ShieldAlert, Kt as Lightbulb, Mr as require_react, Nn as Download, Ot as Mic, S as Upload, Vn as ClipboardList, Wt as ListChecks, Xn as ChevronRight, Z as Send, Zn as ChevronLeft, _ as VolumeX, f as Zap, it as RefreshCw, j as Target, k as Trash2, kr as ArrowDown, kt as MicOff, l as require_jsx_runtime, lt as Play, nr as Camera, ot as Printer, p as X, q as ShieldCheck, qn as CircleCheck, tt as RotateCw, v as Volume2, yn as Flame, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { H as computeExamCountdown, N as ViggiMascot, U as computeSubjectMasteryAnalysis, at as recordCompletedLongAnswers, gt as recordDevicePhotosSent, ht as postAiJson, i as createMistakeVaultEntry, it as isLongAnswerQuestion, nt as countAttemptedLongAnswersInExam, pt as getDevicePhotosSentToday, rt as getDailyLongAnswerCount, yt as getTranslations } from "./index-5vbXhW2x.js";
import { f as playWrongSound, i as playCorrectSound, r as playClickSound } from "./gameAudio-rcH9TKOE.js";
import { i as downloadQuestionPaperPdf } from "./pdfExport-CcFQefTL.js";
import { a as getQuestionDifficultyLabel, i as getExamQuestionSeconds, t as formatShortSeconds } from "./questionTimer-BO-JJzvn.js";
import { t as AiEngineSelector } from "./AiEngineSelector-BTZOXLNG.js";
import { n as ExamAccuracyInfographic } from "./Charts-vp2bkL1P.js";
import { t as FormattedStudyText } from "./FormattedStudyText-Cvvhp5Bb.js";
import { o as WorkspaceTabs, r as PageHeader } from "./DesignSystem-C4yQRzn9.js";
// src/components/NotebookPhotoGraderCard.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
async function compressNotebookImage(dataUrl, rotationDeg) {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => {
			const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
			const w = Math.max(1, Math.round(img.width * scale));
			const h = Math.max(1, Math.round(img.height * scale));
			const canvas = document.createElement("canvas");
			const swap = rotationDeg % 180 !== 0;
			canvas.width = swap ? h : w;
			canvas.height = swap ? w : h;
			const ctx = canvas.getContext("2d");
			if (!ctx) {
				reject(/* @__PURE__ */ new Error("Canvas unavailable"));
				return;
			}
			ctx.translate(canvas.width / 2, canvas.height / 2);
			ctx.rotate(rotationDeg * Math.PI / 180);
			ctx.drawImage(img, -w / 2, -h / 2, w, h);
			resolve({
				mimeType: "image/jpeg",
				data: canvas.toDataURL("image/jpeg", .78).split(",")[1] || ""
			});
		};
		img.onerror = () => reject(/* @__PURE__ */ new Error("Could not process notebook photo"));
		img.src = dataUrl;
	});
}
var NotebookPhotoGraderCard = ({ profile, syllabi, onLongAnswerCredited }) => {
	const [expanded, setExpanded] = (0, import_react.useState)(false);
	const [subject, setSubject] = (0, import_react.useState)(profile.subjects[0] || "Mathematics");
	const [chapter, setChapter] = (0, import_react.useState)("");
	const [questionPrompt, setQuestionPrompt] = (0, import_react.useState)("");
	const [maxMarks, setMaxMarks] = (0, import_react.useState)(4);
	const [pages, setPages] = (0, import_react.useState)([]);
	const [grading, setGrading] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [result, setResult] = (0, import_react.useState)(null);
	const chapterList = (0, import_react.useMemo)(() => {
		const syl = syllabi.find((s) => s.subject === subject);
		return syl ? syl.units.flatMap((u) => u.chapters.map((c) => c.title)) : [];
	}, [subject, syllabi]);
	const handleFilesSelected = async (files) => {
		if (!files || files.length === 0) return;
		setErrorMsg(null);
		const additions = [];
		for (const file of Array.from(files).slice(0, Math.max(0, 4 - pages.length))) {
			if (!file.type.startsWith("image/")) continue;
			const dataUrl = await new Promise((resolve, reject) => {
				const reader = new FileReader();
				reader.onload = () => resolve(String(reader.result || ""));
				reader.onerror = () => reject(/* @__PURE__ */ new Error("Failed to read photo file"));
				reader.readAsDataURL(file);
			});
			additions.push({
				id: `nb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
				name: file.name,
				dataUrl,
				rotation: 0
			});
		}
		if (additions.length > 0) {
			setPages((prev) => [...prev, ...additions].slice(0, 4));
			setResult(null);
		}
	};
	const handleGradePhotos = async () => {
		if (pages.length === 0) {
			setErrorMsg("Please attach at least one handwritten notebook photo first.");
			return;
		}
		setGrading(true);
		setErrorMsg(null);
		try {
			const encodedPages = await Promise.all(pages.map((p) => compressNotebookImage(p.dataUrl, p.rotation)));
			const data = await postAiJson("/api/ai/grade-notebook-photo", {
				board: profile.board,
				classLevel: profile.classLevel,
				subject,
				chapter: chapter || chapterList[0] || subject,
				questionPrompt: questionPrompt.trim(),
				maxMarks,
				language: profile.preferredLanguage,
				pages: encodedPages
			});
			setResult(data);
			recordDevicePhotosSent(encodedPages.length);
			if (maxMarks >= 4) {
				recordCompletedLongAnswers(profile.uid, 1);
				onLongAnswerCredited?.();
			}
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Unable to grade handwritten notebook photo right now.");
		} finally {
			setGrading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ss-glass-panel rounded-2xl p-5 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-0.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-semibold text-sky-600 dark:text-sky-400 flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4" }), "Instant Handwritten Notebook Grader (No Full Exam Required)"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white",
						children: "Snap Any Notebook Answer for Board Step-Marking"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "Upload a photo of homework or a long-answer derivation to check Given, Formula, Working Steps, and Units marks."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setExpanded((e) => !e),
				className: "min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer shrink-0 whitespace-nowrap",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCheck2, { className: "w-4 h-4" }), expanded ? "Hide Photo Grader" : "Grade Notebook Photo"]
			})]
		}), expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pt-3 border-t border-slate-200/80 dark:border-slate-800/80 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
							children: "Subject"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: subject,
							onChange: (e) => {
								setSubject(e.target.value);
								setChapter("");
							},
							className: "w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs",
							children: profile.subjects.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: sub,
								children: sub
							}, sub))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
							children: "Chapter (Optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: chapter,
							onChange: (e) => setChapter(e.target.value),
							className: "w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Auto-detect / Core Syllabus"
							}), chapterList.map((ch) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: ch,
								children: ch
							}, ch))]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
							children: "Question Marks Scale"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: maxMarks,
							onChange: (e) => setMaxMarks(Number(e.target.value)),
							className: "w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: 2,
									children: "2 Marks (Short Answer)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: 4,
									children: "4 Marks (Long Answer)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: 5,
									children: "5 Marks (Long Answer)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: 8,
									children: "8 Marks (Essay / Proof)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: 10,
									children: "10 Marks (Full Problem)"
								})
							]
						})] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
					children: "Question Prompt or Topic (Optional — leave blank if written inside photo)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "text",
					value: questionPrompt,
					onChange: (e) => setQuestionPrompt(e.target.value),
					placeholder: "e.g. Derive mirror formula 1/f = 1/v + 1/u or Solve quadratic equation by completing square",
					className: "w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-dashed border-sky-500/50 bg-sky-500/10 hover:bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-700 dark:text-sky-200 cursor-pointer",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-4 h-4" }),
							"Attach Notebook Photo (",
							pages.length,
							"/4)",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								accept: "image/*",
								capture: "environment",
								multiple: true,
								className: "hidden",
								onChange: (e) => void handleFilesSelected(e.target.files)
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: grading || pages.length === 0,
						onClick: () => void handleGradePhotos(),
						className: "min-h-[42px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), grading ? "Checking Handwriting & Steps..." : "Evaluate Step Marks"]
					})]
				}),
				pages.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
					children: pages.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-subtle rounded-xl p-2 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "aspect-[4/3] rounded-lg overflow-hidden bg-slate-900 flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: p.dataUrl,
								alt: `Notebook page ${idx + 1}`,
								className: "max-h-full max-w-full object-contain transition-transform",
								style: { transform: `rotate(${p.rotation}deg)` }
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-1 text-[11px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "truncate text-slate-600 dark:text-slate-300",
								children: ["Page ", idx + 1]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": `Rotate page ${idx + 1}`,
									onClick: () => setPages((prev) => prev.map((item) => item.id === p.id ? {
										...item,
										rotation: (item.rotation + 90) % 360
									} : item)),
									className: "p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCw, { className: "w-3.5 h-3.5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": `Remove page ${idx + 1}`,
									onClick: () => setPages((prev) => prev.filter((item) => item.id !== p.id)),
									className: "p-1 rounded text-rose-500 hover:bg-rose-500/10 cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
								})]
							})]
						})]
					}, p.id))
				}),
				errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMsg })]
				}),
				result && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-emerald-500/35 bg-emerald-500/5 p-4 sm:p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-emerald-500/20",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-semibold text-emerald-700 dark:text-emerald-300",
								children: [
									"Handwriting: ",
									result.handwritingClarity,
									" · Question: ",
									result.detectedQuestion
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xl font-display font-bold tabular-nums text-slate-900 dark:text-white",
								children: [
									result.totalAwarded,
									" / ",
									result.maxMarks,
									" Marks"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5",
							children: [
								{
									label: "Given / Diagram",
									item: result.rubricBreakdown.given
								},
								{
									label: "Formula / Law",
									item: result.rubricBreakdown.formula
								},
								{
									label: "Working Steps",
									item: result.rubricBreakdown.steps
								},
								{
									label: "Units & Conclusion",
									item: result.rubricBreakdown.unitsConclusion
								}
							].map((box) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ss-glass-subtle rounded-xl p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 dark:text-slate-400",
									children: box.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-sm font-bold tabular-nums text-slate-900 dark:text-white mt-0.5",
									children: [
										box.item.score,
										" / ",
										box.item.max
									]
								})]
							}, box.label))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-slate-700 dark:text-slate-200 space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-semibold",
								children: "Detected Solution Summary"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
								content: result.detectedStepsSummary,
								className: "text-xs"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 md:grid-cols-2 gap-4 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), "What You Did Right"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "list-disc list-inside space-y-1 text-slate-700 dark:text-slate-200",
									children: result.strengths.map((s, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: s }, idx))
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-amber-800 dark:text-amber-300",
									children: "Recover Missing Half-Marks"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "list-disc list-inside space-y-1 text-slate-700 dark:text-slate-200",
									children: result.missingMarksHints.map((m, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: m }, idx))
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-3.5 text-xs space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-semibold text-indigo-700 dark:text-indigo-300",
								children: "Board Top-Scorer Model Presentation"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
								content: result.improvedModelAnswer,
								className: "text-xs text-slate-700 dark:text-slate-200"
							})]
						})
					]
				})
			]
		})]
	});
};
// src/components/OralVivaLab.tsx
function getSpeechRecognitionCtor() {
	if (typeof window === "undefined") return null;
	const w = window;
	return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}
var OralVivaLab = ({ profile, syllabi, onCaptureMistake, onAwardVivaXp }) => {
	const defaultSubject = syllabi[0]?.subject || profile.subjects[0] || "Science";
	const [subject, setSubject] = (0, import_react.useState)(defaultSubject);
	const [chapter, setChapter] = (0, import_react.useState)(syllabi[0]?.units?.[0]?.chapters?.[0]?.title || "Core Concept");
	const [questions, setQuestions] = (0, import_react.useState)([]);
	const [activeIdx, setActiveIdx] = (0, import_react.useState)(0);
	const [transcript, setTranscript] = (0, import_react.useState)("");
	const [isListening, setIsListening] = (0, import_react.useState)(false);
	const [voiceOutputOn, setVoiceOutputOn] = (0, import_react.useState)(true);
	const [showHint, setShowHint] = (0, import_react.useState)(false);
	const [loadingGen, setLoadingGen] = (0, import_react.useState)(false);
	const [loadingEval, setLoadingEval] = (0, import_react.useState)(false);
	const [evaluation, setEvaluation] = (0, import_react.useState)(null);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const recognitionRef = (0, import_react.useRef)(null);
	const chapterOptions = (0, import_react.useMemo)(() => {
		const syl = syllabi.find((s) => s.subject === subject);
		return syl ? syl.units.flatMap((u) => u.chapters.map((c) => c.title)) : [];
	}, [syllabi, subject]);
	(0, import_react.useEffect)(() => {
		if (chapterOptions.length > 0 && !chapterOptions.includes(chapter)) setChapter(chapterOptions[0]);
	}, [chapterOptions, chapter]);
	(0, import_react.useEffect)(() => {
		return () => {
			try {
				recognitionRef.current?.stop();
			} catch {}
			if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
		};
	}, []);
	const speakPrompt = (text) => {
		if (!voiceOutputOn || typeof window === "undefined" || !("speechSynthesis" in window)) return;
		try {
			window.speechSynthesis.cancel();
			const utter = new SpeechSynthesisUtterance(text);
			utter.rate = .98;
			utter.pitch = 1.05;
			window.speechSynthesis.speak(utter);
		} catch {}
	};
	const handleStartViva = async () => {
		playClickSound();
		setLoadingGen(true);
		setErrorMsg(null);
		setEvaluation(null);
		setTranscript("");
		setShowHint(false);
		try {
			const res = await postAiJson("/api/ai/oral-viva", {
				action: "generate",
				subject,
				chapter,
				classLevel: profile.classLevel,
				board: profile.board,
				language: profile.preferredLanguage
			});
			const qs = Array.isArray(res.questions) ? res.questions : [];
			if (qs.length === 0) throw new Error("Could not prepare oral viva questions.");
			setQuestions(qs);
			setActiveIdx(0);
			speakPrompt(qs[0].prompt);
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Unable to start oral viva.");
		} finally {
			setLoadingGen(false);
		}
	};
	const toggleMicListening = () => {
		if (isListening) {
			try {
				recognitionRef.current?.stop();
			} catch {}
			setIsListening(false);
			return;
		}
		const Ctor = getSpeechRecognitionCtor();
		if (!Ctor) {
			setErrorMsg("Voice microphone dictation is not supported in this browser — type your viva answer below.");
			return;
		}
		setErrorMsg(null);
		const rec = new Ctor();
		rec.continuous = true;
		rec.interimResults = true;
		rec.lang = "en-IN";
		rec.onresult = (event) => {
			let combined = "";
			for (let i = 0; i < event.results.length; i += 1) combined += `${event.results[i][0]?.transcript || ""} `;
			setTranscript(combined.trim());
		};
		rec.onerror = () => {
			setIsListening(false);
		};
		rec.onend = () => {
			setIsListening(false);
		};
		recognitionRef.current = rec;
		try {
			rec.start();
			setIsListening(true);
		} catch {
			setIsListening(false);
			setErrorMsg("Could not access microphone. Check browser mic permission or type your answer below.");
		}
	};
	const handleEvaluateSpoken = async () => {
		const q = questions[activeIdx];
		if (!q || !transcript.trim()) return;
		if (isListening) {
			try {
				recognitionRef.current?.stop();
			} catch {}
			setIsListening(false);
		}
		setLoadingEval(true);
		setErrorMsg(null);
		try {
			const res = await postAiJson("/api/ai/oral-viva", {
				action: "evaluate",
				subject,
				chapter,
				classLevel: profile.classLevel,
				board: profile.board,
				language: profile.preferredLanguage,
				question: q.prompt,
				expectedKeyPoints: q.expectedKeyPoints,
				spokenTranscript: transcript.trim()
			});
			setEvaluation(res);
			if (res.totalScore >= 7) {
				playCorrectSound();
				if (onAwardVivaXp) await onAwardVivaXp(`viva_${q.id}_${Date.now()}`, 12, subject);
			} else {
				playWrongSound();
				if (onCaptureMistake) await onCaptureMistake(createMistakeVaultEntry({
					uid: profile.uid,
					subject,
					chapter,
					source: "viva",
					questionPrompt: q.prompt,
					studentAnswer: transcript.trim(),
					correctAnswer: res.modelVivaAnswer || q.expectedKeyPoints,
					explanation: `Viva Missing Points: ${res.missingKeywords.join(", ") || res.verdict}`
				}));
			}
			speakPrompt(`${res.verdict}. Score ${res.totalScore} out of 10. ${res.followUpQuestion}`);
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Unable to grade viva response.");
		} finally {
			setLoadingEval(false);
		}
	};
	const activeQ = questions[activeIdx] || null;
	const speechSupported = Boolean(getSpeechRecognitionCtor());
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ViggiMascot, {
						size: 46,
						mood: isListening ? "competitive" : "guiding",
						talking: isListening
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-4 h-4 text-indigo-500" }), "Oral Viva & Voice Exam Mode"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "Viggi asks board-style viva questions aloud. Speak your answer into your microphone and get instant oral examiner feedback!"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setVoiceOutputOn((v) => !v),
						className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer",
						children: [voiceOutputOn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5 text-emerald-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-3.5 h-3.5 text-slate-400" }), voiceOutputOn ? "Voice On" : "Voice Muted"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiEngineSelector, { compact: true })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-12 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						"aria-label": "Viva Subject",
						value: subject,
						onChange: (e) => setSubject(e.target.value),
						className: "sm:col-span-4 min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
						children: Array.from(/* @__PURE__ */ new Set([...profile.subjects, ...syllabi.map((s) => s.subject)])).map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: sub,
							children: sub
						}, sub))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						"aria-label": "Viva Chapter",
						value: chapter,
						onChange: (e) => setChapter(e.target.value),
						className: "sm:col-span-5 min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
						children: (chapterOptions.length > 0 ? chapterOptions : [chapter]).map((ch) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: ch,
							children: ch
						}, ch))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: loadingGen,
						onClick: () => void handleStartViva(),
						className: "sm:col-span-3 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap",
						children: [loadingGen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5" }), loadingGen ? "Preparing Viva..." : questions.length > 0 ? "New Viva Set" : "Start Oral Viva"]
					})
				]
			}),
			errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300",
				children: errorMsg
			}),
			activeQ && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-semibold text-indigo-600 dark:text-indigo-300 tabular-nums",
							children: [
								"Viva Question ",
								activeIdx + 1,
								" of ",
								questions.length,
								" · ",
								subject
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => speakPrompt(activeQ.prompt),
								className: "inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5" }), " Read Question Aloud"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowHint((h) => !h),
								className: "inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-300 hover:underline cursor-pointer",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "w-3.5 h-3.5" }),
									" ",
									showHint ? "Hide Hint" : "Hint"
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-base font-semibold text-slate-900 dark:text-white leading-relaxed",
						children: [
							"“",
							activeQ.prompt,
							"”"
						]
					}),
					showHint && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200",
						children: ["Hint: ", activeQ.hint]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: toggleMicListening,
									className: `min-h-[42px] inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer transition-colors ${isListening ? "bg-rose-600 hover:bg-rose-500 text-white" : "bg-indigo-600 hover:bg-indigo-500 text-white"}`,
									children: [isListening ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-4 h-4" }), isListening ? "Stop Speaking (Listening...)" : speechSupported ? "Speak Your Answer" : "Mic Unavailable (Type Below)"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] text-slate-500 dark:text-slate-400",
									children: isListening ? "Microphone live — speak naturally as to your teacher." : "You can speak aloud or edit your transcript before grading."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								rows: 3,
								value: transcript,
								onChange: (e) => setTranscript(e.target.value),
								placeholder: "Your spoken viva transcript will appear here (or type/edit your explanation directly)...",
								className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: loadingEval || !transcript.trim(),
									onClick: () => void handleEvaluateSpoken(),
									className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), loadingEval ? "Grading Viva..." : "Submit Spoken Answer"]
								}), activeIdx + 1 < questions.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										const next = activeIdx + 1;
										setActiveIdx(next);
										setTranscript("");
										setEvaluation(null);
										setShowHint(false);
										speakPrompt(questions[next].prompt);
									},
									className: "min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
									children: "Next Viva Question →"
								})]
							})
						]
					}),
					evaluation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-indigo-500/35 bg-white/80 dark:bg-slate-900/90 p-4 space-y-3 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: `w-4 h-4 ${evaluation.totalScore >= 7 ? "text-emerald-500" : "text-amber-500"}` }), evaluation.verdict]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-mono tabular-nums font-bold text-indigo-600 dark:text-indigo-300",
									children: [
										evaluation.totalScore,
										"/10 (Clarity ",
										evaluation.clarityScore,
										"/3 · Accuracy ",
										evaluation.accuracyScore,
										"/4 · Depth ",
										evaluation.depthScore,
										"/3)"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 md:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-emerald-600 dark:text-emerald-400 mb-1",
									children: "Spoken Strengths"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "list-disc list-inside space-y-0.5 text-slate-700 dark:text-slate-200",
									children: evaluation.strengths.map((s, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: s }, idx))
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-amber-600 dark:text-amber-400 mb-1",
									children: "Keywords to Add Next Time"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "list-disc list-inside space-y-0.5 text-slate-700 dark:text-slate-200",
									children: evaluation.missingKeywords.length > 0 ? evaluation.missingKeywords.map((k, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: k }, idx)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "All key terms covered accurately!" })
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg bg-slate-100 dark:bg-slate-950 p-3 text-slate-700 dark:text-slate-200",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Model Oral Viva Answer:" }),
									" ",
									evaluation.modelVivaAnswer
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-indigo-600 dark:text-indigo-300 font-medium",
								children: ["Follow-Up Challenge: ", evaluation.followUpQuestion]
							})
						]
					})
				]
			})
		]
	});
};
// src/components/views/ExamsAndResultsView.tsx
async function rotateAndCompressImage(dataUrl, rotationDeg) {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => {
			const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
			const w = Math.max(1, Math.round(img.width * scale));
			const h = Math.max(1, Math.round(img.height * scale));
			const canvas = document.createElement("canvas");
			const swap = rotationDeg % 180 !== 0;
			canvas.width = swap ? h : w;
			canvas.height = swap ? w : h;
			const ctx = canvas.getContext("2d");
			if (!ctx) {
				reject(/* @__PURE__ */ new Error("Canvas unavailable"));
				return;
			}
			ctx.translate(canvas.width / 2, canvas.height / 2);
			ctx.rotate(rotationDeg * Math.PI / 180);
			ctx.drawImage(img, -w / 2, -h / 2, w, h);
			resolve({
				mimeType: "image/jpeg",
				data: canvas.toDataURL("image/jpeg", .78).split(",")[1] || ""
			});
		};
		img.onerror = () => reject(/* @__PURE__ */ new Error("Failed to load uploaded image"));
		img.src = dataUrl;
	});
}
var DailyExamsView = ({ profile, syllabi, progressMap, exams, studyPlans = [], notes = [], preselectedExam, onSaveExam, onEvaluationComplete, onOpenResults, onExamFocusLockChange, onCaptureMistake, onAwardVivaXp }) => {
	const [examChannel, setExamChannel] = (0, import_react.useState)("written_online");
	(0, import_react.useEffect)(() => {
		if (preselectedExam) setExamChannel("written_online");
	}, [preselectedExam]);
	const [selectedSubject, setSelectedSubject] = (0, import_react.useState)(preselectedExam?.subject || syllabi[0]?.subject || profile.subjects[0] || "Mathematics");
	const countdown = (0, import_react.useMemo)(() => computeExamCountdown(profile.targetExamDate, profile.targetExamName), [profile.targetExamDate, profile.targetExamName]);
	const mastery = (0, import_react.useMemo)(() => computeSubjectMasteryAnalysis(syllabi, progressMap, exams, studyPlans, notes, profile.targetPercentage || 95), [
		syllabi,
		progressMap,
		exams,
		studyPlans,
		notes,
		profile.targetPercentage
	]);
	const subjectSyllabus = syllabi.find((s) => s.subject === selectedSubject) || syllabi[0];
	const allSubjectChapters = subjectSyllabus ? subjectSyllabus.units.flatMap((u) => u.chapters.map((c) => c.title)) : ["General Chapter 1", "General Chapter 2"];
	const recommendedChapters = (() => {
		if (!subjectSyllabus) return allSubjectChapters.slice(0, 2);
		return [...subjectSyllabus.units.flatMap((u) => u.chapters)].sort((a, b) => {
			const aWeak = progressMap[a.id]?.isWeak ? -2 : 0;
			const bWeak = progressMap[b.id]?.isWeak ? -2 : 0;
			const aDone = progressMap[a.id]?.completed ? 1 : 0;
			const bDone = progressMap[b.id]?.completed ? 1 : 0;
			return aWeak + aDone - (bWeak + bDone);
		}).slice(0, 2).map((c) => c.title);
	})();
	const [chapterChoiceMode, setChapterChoiceMode] = (0, import_react.useState)("accept_ai");
	const [selectedChapters, setSelectedChapters] = (0, import_react.useState)(preselectedExam?.chapters || recommendedChapters);
	const [difficulty, setDifficulty] = (0, import_react.useState)("Board Standard");
	const [totalMarks, setTotalMarks] = (0, import_react.useState)(preselectedExam?.quizMode ? 20 : preselectedExam?.longAnswerMode ? 10 : 25);
	const [durationMinutes, setDurationMinutes] = (0, import_react.useState)(preselectedExam?.quizMode ? 20 : preselectedExam?.longAnswerMode ? 15 : 30);
	const [questionCount, setQuestionCount] = (0, import_react.useState)(preselectedExam?.quizMode ? 20 : preselectedExam?.longAnswerMode ? 3 : 8);
	const [examMode, setExamMode] = (0, import_react.useState)(preselectedExam?.quizMode ? "quiz20" : "online");
	const [selectedFormats, setSelectedFormats] = (0, import_react.useState)(preselectedExam?.quizMode ? ["mcq", "true_false"] : preselectedExam?.longAnswerMode ? ["long", "application"] : [
		"mcq",
		"fill_blank",
		"true_false",
		"short",
		"long",
		"numerical",
		"application",
		"critical_thinking"
	]);
	const [activeExam, setActiveExam] = (0, import_react.useState)(null);
	const [isQuizSession, setIsQuizSession] = (0, import_react.useState)(false);
	const [arcadeComboMode, setArcadeComboMode] = (0, import_react.useState)(true);
	const [quizCombo, setQuizCombo] = (0, import_react.useState)(0);
	const [lockedQuizAnswers, setLockedQuizAnswers] = (0, import_react.useState)({});
	const [currentQIndex, setCurrentQIndex] = (0, import_react.useState)(0);
	const [showAllQuizQuestions, setShowAllQuizQuestions] = (0, import_react.useState)(false);
	const [secondsLeft, setSecondsLeft] = (0, import_react.useState)(null);
	const [questionSecondsLeft, setQuestionSecondsLeft] = (0, import_react.useState)(null);
	const [questionTotalSeconds, setQuestionTotalSeconds] = (0, import_react.useState)(30);
	const [answers, setAnswers] = (0, import_react.useState)({});
	const [sheetPages, setSheetPages] = (0, import_react.useState)([]);
	const [generating, setGenerating] = (0, import_react.useState)(false);
	const [evaluating, setEvaluating] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [devicePhotosToday, setDevicePhotosToday] = (0, import_react.useState)(() => getDevicePhotosSentToday());
	const [focusWarnings, setFocusWarnings] = (0, import_react.useState)(0);
	const [focusViolationReason, setFocusViolationReason] = (0, import_react.useState)(null);
	const [isFullscreenActive, setIsFullscreenActive] = (0, import_react.useState)(false);
	const [confirmExitOpen, setConfirmExitOpen] = (0, import_react.useState)(false);
	const filePickerGraceUntilRef = (0, import_react.useRef)(0);
	const lastViolationAtRef = (0, import_react.useRef)(0);
	const focusWarningsRef = (0, import_react.useRef)(0);
	const autoSubmitLockRef = (0, import_react.useRef)(false);
	const t = getTranslations(profile.preferredLanguage);
	const requestExamFullscreen = (0, import_react.useCallback)(() => {
		try {
			const el = document.documentElement;
			if (el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => void 0);
		} catch {}
	}, []);
	const exitExamFullscreen = (0, import_react.useCallback)(() => {
		try {
			if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => void 0);
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		onExamFocusLockChange?.(Boolean(activeExam));
		return () => {
			onExamFocusLockChange?.(false);
		};
	}, [activeExam, onExamFocusLockChange]);
	(0, import_react.useEffect)(() => {
		const onFullscreenChange = () => {
			setIsFullscreenActive(Boolean(document.fullscreenElement));
		};
		document.addEventListener("fullscreenchange", onFullscreenChange);
		return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
	}, []);
	(0, import_react.useEffect)(() => {
		if (preselectedExam) {
			setSelectedSubject(preselectedExam.subject);
			if (preselectedExam.chapters.length > 0) {
				setSelectedChapters(preselectedExam.chapters);
				setChapterChoiceMode("manual");
			}
			if (preselectedExam.quizMode) {
				setExamMode("quiz20");
				setQuestionCount(20);
				setTotalMarks(20);
				setDurationMinutes(20);
				setSelectedFormats(["mcq", "true_false"]);
			} else if (preselectedExam.longAnswerMode) {
				setExamMode("online");
				setQuestionCount(3);
				setTotalMarks(15);
				setDurationMinutes(20);
				setSelectedFormats(["long", "application"]);
			} else {
				setExamMode("online");
				setQuestionCount(8);
				setTotalMarks(25);
				setDurationMinutes(30);
				setSelectedFormats([
					"mcq",
					"short",
					"long"
				]);
			}
			setActiveExam(null);
			setIsQuizSession(false);
			setSecondsLeft(null);
			setErrorMsg(null);
			setFocusWarnings(0);
			focusWarningsRef.current = 0;
			setFocusViolationReason(null);
			setConfirmExitOpen(false);
			autoSubmitLockRef.current = false;
		}
	}, [preselectedExam]);
	(0, import_react.useEffect)(() => {
		if (!activeExam || secondsLeft === null || secondsLeft <= 0) return;
		const timer = window.setInterval(() => {
			setSecondsLeft((prev) => prev !== null && prev > 0 ? prev - 1 : 0);
		}, 1e3);
		return () => window.clearInterval(timer);
	}, [activeExam, secondsLeft]);
	const focusedQuestion = activeExam?.questions[currentQIndex];
	const focusedQKey = focusedQuestion ? String(focusedQuestion.number) : "";
	const focusedQLocked = Boolean(focusedQKey && isQuizSession && arcadeComboMode && lockedQuizAnswers[focusedQKey]);
	(0, import_react.useEffect)(() => {
		if (!activeExam || !focusedQuestion) {
			setQuestionSecondsLeft(null);
			return;
		}
		const budget = getExamQuestionSeconds(activeExam.difficulty, focusedQuestion.type, focusedQuestion.marks || 1);
		setQuestionTotalSeconds(budget);
		setQuestionSecondsLeft(budget);
	}, [
		activeExam,
		currentQIndex,
		focusedQuestion
	]);
	(0, import_react.useEffect)(() => {
		if (!activeExam || !isQuizSession || showAllQuizQuestions || evaluating || focusedQLocked || questionSecondsLeft === null) return;
		if (questionSecondsLeft <= 0) {
			if (focusedQuestion && !lockedQuizAnswers[focusedQKey]) {
				if (arcadeComboMode) {
					playWrongSound();
					setQuizCombo(0);
					setLockedQuizAnswers((p) => ({
						...p,
						[focusedQKey]: true
					}));
				} else if (currentQIndex < activeExam.questions.length - 1) setCurrentQIndex((i) => Math.min(activeExam.questions.length - 1, i + 1));
			}
			return;
		}
		const timer = window.setInterval(() => {
			setQuestionSecondsLeft((prev) => prev !== null && prev > 0 ? prev - 1 : 0);
		}, 1e3);
		return () => window.clearInterval(timer);
	}, [
		activeExam,
		isQuizSession,
		showAllQuizQuestions,
		evaluating,
		focusedQLocked,
		focusedQuestion,
		focusedQKey,
		questionSecondsLeft,
		arcadeComboMode,
		lockedQuizAnswers,
		currentQIndex
	]);
	(0, import_react.useEffect)(() => {
		if (!profile.subjects.includes(selectedSubject) && profile.subjects.length > 0) {
			const nextSub = syllabi[0]?.subject || profile.subjects[0];
			setSelectedSubject(nextSub);
			const syl = syllabi.find((s) => s.subject === nextSub);
			const chs = syl ? syl.units.flatMap((u) => u.chapters.map((c) => c.title)).slice(0, 2) : [];
			setSelectedChapters(chs);
			setChapterChoiceMode("accept_ai");
		}
	}, [
		profile.subjects,
		syllabi,
		selectedSubject
	]);
	const handleSubjectChange = (sub) => {
		setSelectedSubject(sub);
		const syl = syllabi.find((s) => s.subject === sub);
		const prioritized = [...syl ? syl.units.flatMap((u) => u.chapters) : []].sort((a, b) => {
			const pa = progressMap[a.id];
			const pb = progressMap[b.id];
			return (pa?.isWeak ? -100 : 0) + (pa?.understandingScore ?? 50) + (pa?.completed ? 25 : 0) - ((pb?.isWeak ? -100 : 0) + (pb?.understandingScore ?? 50) + (pb?.completed ? 25 : 0));
		}).slice(0, 2).map((c) => c.title);
		setSelectedChapters(prioritized);
		setChapterChoiceMode("accept_ai");
	};
	const toggleFormat = (fmt) => {
		setSelectedFormats((prev) => prev.includes(fmt) ? prev.length > 1 ? prev.filter((x) => x !== fmt) : prev : [...prev, fmt]);
	};
	const toggleManualChapter = (title) => {
		setSelectedChapters((prev) => prev.includes(title) ? prev.length > 1 ? prev.filter((c) => c !== title) : prev : [...prev, title].slice(0, 4));
	};
	const applyModeSelection = (mode) => {
		setExamMode(mode);
		if (mode === "quiz20") {
			setQuestionCount(20);
			setTotalMarks(20);
			setDurationMinutes(20);
			setSelectedFormats(["mcq", "true_false"]);
		} else if (questionCount === 20 && totalMarks === 20) {
			setQuestionCount(8);
			setTotalMarks(25);
			setDurationMinutes(30);
			setSelectedFormats([
				"mcq",
				"fill_blank",
				"true_false",
				"short",
				"long",
				"numerical",
				"application",
				"critical_thinking"
			]);
		}
	};
	const todayLongAnswerCount = (0, import_react.useMemo)(() => getDailyLongAnswerCount(profile.uid, exams), [profile.uid, exams]);
	const handleStartDailyLongAnswers = async () => {
		setExamMode("online");
		setQuestionCount(3);
		setTotalMarks(15);
		setDurationMinutes(20);
		setSelectedFormats(["long", "application"]);
		setGenerating(true);
		setErrorMsg(null);
		const chaptersToTest = chapterChoiceMode === "accept_ai" ? recommendedChapters : selectedChapters.length ? selectedChapters : recommendedChapters;
		try {
			const data = await postAiJson("/api/ai/generate-exam", {
				classLevel: profile.classLevel,
				board: profile.board,
				subject: selectedSubject,
				chapters: chaptersToTest.length > 0 ? chaptersToTest : ["General"],
				difficulty,
				quizMode: false,
				totalMarks: 15,
				questionCount: 3,
				questionTypes: ["long", "application"],
				language: profile.preferredLanguage,
				avoidPrompts: []
			});
			if (!Array.isArray(data.questions) || data.questions.length === 0) {
				setErrorMsg("The AI returned an incomplete paper. Please tap Retry.");
				return;
			}
			const computedMarks = Number(data.computedTotalMarks) || data.questions.reduce((acc, q) => acc + (Number(q.marks) || 5), 0) || 15;
			const newExam = {
				id: `exam_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
				uid: profile.uid,
				subject: selectedSubject,
				chapters: chaptersToTest.length > 0 ? chaptersToTest : ["General"],
				mode: "online",
				difficulty,
				totalMarks: computedMarks,
				durationMinutes: 20,
				paperTitle: (data.paperTitle || `${selectedSubject} Long-Answer Practice`).slice(0, 190),
				instructions: (data.instructions || "Write clear, step-by-step detailed answers for each long-answer question.").slice(0, 900),
				questions: data.questions,
				studentAnswers: {},
				status: "in_progress"
			};
			setActiveExam(newExam);
			setIsQuizSession(false);
			setQuizCombo(0);
			setLockedQuizAnswers({});
			setCurrentQIndex(0);
			setShowAllQuizQuestions(false);
			setSecondsLeft(1200);
			setAnswers({});
			setSheetPages([]);
			setFocusWarnings(0);
			focusWarningsRef.current = 0;
			setFocusViolationReason(null);
			setConfirmExitOpen(false);
			autoSubmitLockRef.current = false;
			requestExamFullscreen();
			try {
				await onSaveExam(newExam, true);
			} catch {}
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Unable to start long-answer practice.");
		} finally {
			setGenerating(false);
		}
	};
	const handleGeneratePaper = async (forceQuizMode = false) => {
		const isQuiz = forceQuizMode || examMode === "quiz20";
		if (forceQuizMode) {
			setExamMode("quiz20");
			setQuestionCount(20);
			setTotalMarks(20);
			setDurationMinutes(20);
			setSelectedFormats(["mcq", "true_false"]);
		}
		setGenerating(true);
		setErrorMsg(null);
		const chaptersToTest = chapterChoiceMode === "accept_ai" ? recommendedChapters : selectedChapters.length ? selectedChapters : recommendedChapters;
		const recentPrompts = exams.filter((e) => e.subject === selectedSubject).flatMap((e) => e.questions.map((q) => q.prompt.slice(0, 80))).slice(0, 10);
		const effectiveCount = isQuiz ? 20 : Math.min(25, Math.max(3, Math.round(Number(questionCount) || 8)));
		const effectiveMarks = isQuiz ? 20 : Math.min(100, Math.max(effectiveCount, Math.round(Number(totalMarks) || 25)));
		const effectiveDuration = Math.min(240, Math.max(5, Math.round(Number(isQuiz ? 20 : durationMinutes) || 20)));
		try {
			const data = await postAiJson("/api/ai/generate-exam", {
				classLevel: profile.classLevel,
				board: profile.board,
				subject: selectedSubject,
				chapters: chaptersToTest.length > 0 ? chaptersToTest : ["General"],
				difficulty,
				quizMode: isQuiz,
				totalMarks: effectiveMarks,
				questionCount: effectiveCount,
				questionTypes: isQuiz ? ["mcq", "true_false"] : selectedFormats,
				language: profile.preferredLanguage,
				avoidPrompts: recentPrompts
			});
			if (!Array.isArray(data.questions) || data.questions.length === 0) {
				setErrorMsg("The AI returned an incomplete paper without questions. Please tap Retry.");
				return;
			}
			const computedMarks = Number(data.computedTotalMarks) || data.questions.reduce((acc, q) => acc + (Number(q.marks) || 1), 0) || effectiveMarks;
			const newExam = {
				id: `exam_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
				uid: profile.uid,
				subject: selectedSubject,
				chapters: chaptersToTest.length > 0 ? chaptersToTest : ["General"],
				mode: examMode === "written" && !forceQuizMode ? "written" : "online",
				difficulty,
				totalMarks: computedMarks,
				durationMinutes: effectiveDuration,
				paperTitle: (data.paperTitle || (isQuiz ? `${selectedSubject} 20-Question Quiz` : `${selectedSubject} Daily Exam`)).slice(0, 190),
				instructions: (data.instructions || "Answer all questions carefully.").slice(0, 900),
				questions: data.questions,
				studentAnswers: {},
				status: "in_progress"
			};
			const allObjective = newExam.mode === "online" && newExam.questions.every((q) => Array.isArray(q.options) && q.options.length > 0);
			setActiveExam(newExam);
			setIsQuizSession(isQuiz || allObjective);
			setQuizCombo(0);
			setLockedQuizAnswers({});
			setCurrentQIndex(0);
			setShowAllQuizQuestions(false);
			setSecondsLeft(effectiveDuration * 60);
			setAnswers({});
			setSheetPages([]);
			setFocusWarnings(0);
			focusWarningsRef.current = 0;
			setFocusViolationReason(null);
			setConfirmExitOpen(false);
			autoSubmitLockRef.current = false;
			requestExamFullscreen();
			try {
				await onSaveExam(newExam, true);
			} catch {}
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Network error while generating exam paper.");
		} finally {
			setGenerating(false);
		}
	};
	const handleUploadPhotos = async (e) => {
		setErrorMsg(null);
		const remainingSlots = Math.max(0, 25 - sheetPages.length);
		if (remainingSlots === 0) {
			setErrorMsg("Maximum 25 pages per exam reached. Remove a page if you want to add another.");
			e.target.value = "";
			return;
		}
		const files = Array.from(e.target.files || []).slice(0, remainingSlots);
		for (const file of files) {
			if (![
				"image/jpeg",
				"image/png",
				"image/webp"
			].includes(file.type)) {
				setErrorMsg("Only JPEG, PNG, or WebP photographs are supported.");
				continue;
			}
			if (file.size > 0xc00000) {
				setErrorMsg(`"${file.name}" exceeds 12MB raw image limit.`);
				continue;
			}
			try {
				const dataUrl = await new Promise((resolve, reject) => {
					const reader = new FileReader();
					reader.onload = () => resolve(String(reader.result));
					reader.onerror = () => reject(/* @__PURE__ */ new Error("Read error"));
					reader.readAsDataURL(file);
				});
				setSheetPages((prev) => [...prev, {
					id: `pg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
					name: file.name,
					dataUrl,
					rotation: 0
				}]);
			} catch {
				setErrorMsg(`Could not read "${file.name}". Please try another photo.`);
			}
		}
		e.target.value = "";
	};
	const handleReplacePhoto = async (pageId, file) => {
		if (!file) return;
		const dataUrl = await new Promise((resolve) => {
			const reader = new FileReader();
			reader.onload = () => resolve(String(reader.result));
			reader.readAsDataURL(file);
		});
		setSheetPages((prev) => prev.map((p) => p.id === pageId ? {
			...p,
			name: file.name,
			dataUrl,
			rotation: 0
		} : p));
	};
	const movePage = (idx, dir) => {
		const target = idx + dir;
		if (target < 0 || target >= sheetPages.length) return;
		const copy = [...sheetPages];
		const [removed] = copy.splice(idx, 1);
		copy.splice(target, 0, removed);
		setSheetPages(copy);
	};
	const buildInstantQuizReport = (exam) => {
		const norm = (s) => (s || "").trim().toLowerCase().replace(/\s+/g, " ");
		let marksObtained = 0;
		let totalMarksCalc = 0;
		const tagMap = {};
		const weakTags = /* @__PURE__ */ new Set();
		const questionResults = exam.questions.map((q) => {
			const maxM = Number(q.marks) || 1;
			totalMarksCalc += maxM;
			const given = answers[String(q.number)] || "";
			const expected = q.correctAnswer || "";
			const isCorrect = Boolean(given) && norm(given) === norm(expected);
			const awarded = isCorrect ? maxM : 0;
			marksObtained += awarded;
			const tag = q.conceptTag || exam.subject;
			if (!tagMap[tag]) tagMap[tag] = {
				marks: 0,
				total: 0
			};
			tagMap[tag].marks += awarded;
			tagMap[tag].total += maxM;
			if (!isCorrect) weakTags.add(tag);
			return {
				questionNumber: q.number,
				status: isCorrect ? "correct" : "incorrect",
				marksAwarded: awarded,
				maxMarks: maxM,
				detectedAnswerSummary: given ? given : "Unattempted",
				feedback: isCorrect ? `Correct! ${q.markingScheme}` : `Correct answer: ${expected}. ${q.markingScheme}`,
				...isCorrect ? {} : { conceptualMistake: tag },
				handwritingUnclear: false
			};
		});
		const pct = totalMarksCalc > 0 ? Math.round(marksObtained / totalMarksCalc * 100) : 0;
		const chapterPerformance = Object.entries(tagMap).map(([chapterOrConcept, val]) => {
			const ratio = val.total > 0 ? val.marks / val.total : 0;
			return {
				chapterOrConcept,
				marksObtained: val.marks,
				totalMarks: val.total,
				masteryStatus: ratio >= .8 ? "Strong" : ratio >= .5 ? "Developing" : "Needs Revision"
			};
		});
		return {
			totalMarks: totalMarksCalc,
			marksObtained,
			percentage: pct,
			overallFeedback: `Interactive Quiz Score: ${marksObtained}/${totalMarksCalc} (${pct}%). ${pct >= 80 ? "Strong conceptual grasp across most items!" : "Review the highlighted concept gaps below and use Understand, Don’t Memorise to strengthen weak areas."}`,
			handwritingFlagged: false,
			improvementSuggestions: weakTags.size > 0 ? Array.from(weakTags).slice(0, 4).map((tag) => `Revise concept: ${tag}`) : ["Attempt a harder Board Standard or Competitive quiz next to stretch your understanding."],
			chapterPerformance,
			questionResults,
			isProvisional: true,
			evaluatedAt: (/* @__PURE__ */ new Date()).toISOString()
		};
	};
	const handleSubmitForEvaluation = async (autoTriggered = false) => {
		if (!activeExam) return;
		setErrorMsg(null);
		const hasLongQuestions = activeExam.questions.some((q) => isLongAnswerQuestion(q));
		if ((activeExam.mode === "written" || hasLongQuestions) && sheetPages.length === 0) {
			if (autoTriggered) {
				exitExamFullscreen();
				setActiveExam(null);
				setIsQuizSession(false);
				setSecondsLeft(null);
				setFocusViolationReason(null);
				setErrorMsg("Exam closed by Focus Guard after 3 website/tab-switch violations without a handwritten notebook photo upload. Please stay inside Study Sphere during active exams.");
				return;
			}
			setErrorMsg(hasLongQuestions && activeExam.mode === "online" ? "Long-answer questions must be written by hand in your notebook and uploaded as clear photo(s) below before submitting." : "Please upload at least one photograph of your written answer sheet.");
			return;
		}
		setEvaluating(true);
		try {
			const allObjectiveOnline = activeExam.mode === "online" && activeExam.questions.length > 0 && activeExam.questions.every((q) => Array.isArray(q.options) && q.options.length > 0);
			let evalReport;
			if (allObjectiveOnline && (isQuizSession || autoTriggered)) evalReport = buildInstantQuizReport(activeExam);
			else {
				const compressedImages = sheetPages.length > 0 ? await Promise.all(sheetPages.map((p) => rotateAndCompressImage(p.dataUrl, p.rotation))) : [];
				evalReport = await postAiJson("/api/ai/evaluate-sheet", {
					subject: activeExam.subject,
					classLevel: profile.classLevel,
					board: profile.board,
					language: profile.preferredLanguage,
					questions: activeExam.questions,
					typedAnswers: answers,
					images: compressedImages
				}, { timeoutMs: 12e4 });
				if (compressedImages.length > 0) setDevicePhotosToday(recordDevicePhotosSent(compressedImages.length));
			}
			const completedExam = {
				...activeExam,
				studentAnswers: answers,
				evaluation: {
					...evalReport,
					isProvisional: true,
					...autoTriggered ? { overallFeedback: `[Auto-submitted by Focus Guard after 3 external tab/website-switch warnings] ${evalReport.overallFeedback}` } : {}
				},
				provisionalMarks: evalReport.marksObtained,
				percentage: evalReport.percentage,
				status: "evaluated"
			};
			const longDone = countAttemptedLongAnswersInExam(completedExam);
			if (longDone > 0) recordCompletedLongAnswers(profile.uid, longDone);
			try {
				await onEvaluationComplete(completedExam);
			} catch {}
			exitExamFullscreen();
			setActiveExam(null);
			setIsQuizSession(false);
			setSecondsLeft(null);
			setFocusViolationReason(null);
			onOpenResults();
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Unable to evaluate submission.");
		} finally {
			setEvaluating(false);
			autoSubmitLockRef.current = false;
		}
	};
	const handleSubmitRef = (0, import_react.useRef)(handleSubmitForEvaluation);
	handleSubmitRef.current = handleSubmitForEvaluation;
	(0, import_react.useEffect)(() => {
		if (!activeExam || evaluating) return;
		const triggerViolation = (reason) => {
			const now = Date.now();
			if (now - lastViolationAtRef.current < 1200) return;
			lastViolationAtRef.current = now;
			playWrongSound();
			const nextCount = focusWarningsRef.current + 1;
			focusWarningsRef.current = nextCount;
			setFocusWarnings(nextCount);
			setFocusViolationReason(reason);
			if (nextCount >= 3 && !autoSubmitLockRef.current) {
				autoSubmitLockRef.current = true;
				window.setTimeout(() => {
					handleSubmitRef.current(true);
				}, 1200);
			}
		};
		const onBeforeUnload = (e) => {
			e.preventDefault();
			e.returnValue = "";
		};
		const onVisibilityChange = () => {
			if (document.hidden) triggerViolation("You switched to another tab or external website while an exam is active.");
		};
		const onWindowBlur = () => {
			if (Date.now() < filePickerGraceUntilRef.current) return;
			window.setTimeout(() => {
				if (Date.now() < filePickerGraceUntilRef.current) return;
				if (!document.hasFocus() || document.hidden) triggerViolation("External window or website focus was detected during your active exam.");
			}, 220);
		};
		const onBlockClipboardOrMenu = (e) => {
			const target = e.target;
			if (target && (target.tagName === "TEXTAREA" || target.tagName === "INPUT") && e.type === "paste") {
				e.preventDefault();
				triggerViolation("Pasting external text is disabled during active exams.");
				return;
			}
			e.preventDefault();
		};
		const onKeyDown = (e) => {
			const key = e.key.toLowerCase();
			if (e.key === "F12" || e.altKey && e.key === "Tab") {
				e.preventDefault();
				triggerViolation("Developer tools and window switching are blocked during active exams.");
				return;
			}
			if ((e.ctrlKey || e.metaKey) && [
				"c",
				"v",
				"x",
				"t",
				"n",
				"w",
				"l",
				"u"
			].includes(key)) {
				e.preventDefault();
				if ([
					"t",
					"n",
					"w",
					"l"
				].includes(key)) triggerViolation("Opening a new tab, window, or external URL is blocked while an exam is running.");
			}
		};
		const onCaptureLinkClick = (e) => {
			const anchor = e.target?.closest("a");
			if (anchor) {
				const href = anchor.getAttribute("href") || "";
				if (href && !href.startsWith("#") && !href.startsWith("blob:")) {
					e.preventDefault();
					e.stopPropagation();
					triggerViolation("External website links are blocked until you submit or exit your exam.");
				}
			}
		};
		window.addEventListener("beforeunload", onBeforeUnload);
		document.addEventListener("visibilitychange", onVisibilityChange);
		window.addEventListener("blur", onWindowBlur);
		document.addEventListener("copy", onBlockClipboardOrMenu);
		document.addEventListener("cut", onBlockClipboardOrMenu);
		document.addEventListener("paste", onBlockClipboardOrMenu);
		document.addEventListener("contextmenu", onBlockClipboardOrMenu);
		window.addEventListener("keydown", onKeyDown, true);
		document.addEventListener("click", onCaptureLinkClick, true);
		return () => {
			window.removeEventListener("beforeunload", onBeforeUnload);
			document.removeEventListener("visibilitychange", onVisibilityChange);
			window.removeEventListener("blur", onWindowBlur);
			document.removeEventListener("copy", onBlockClipboardOrMenu);
			document.removeEventListener("cut", onBlockClipboardOrMenu);
			document.removeEventListener("paste", onBlockClipboardOrMenu);
			document.removeEventListener("contextmenu", onBlockClipboardOrMenu);
			window.removeEventListener("keydown", onKeyDown, true);
			document.removeEventListener("click", onCaptureLinkClick, true);
		};
	}, [activeExam, evaluating]);
	const answeredCount = activeExam ? activeExam.questions.filter((q) => Boolean(answers[String(q.number)]?.trim())).length : 0;
	const formattedTimer = secondsLeft !== null ? `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}` : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: t.sections.examsTitle,
				description: t.sections.examsDesc,
				actions: !activeExam ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: generating,
					onClick: () => void handleStartDailyLongAnswers(),
					className: "min-h-[38px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 disabled:opacity-60 whitespace-nowrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "w-4 h-4 text-indigo-500" }), todayLongAnswerCount > 0 ? `Long Answers (${todayLongAnswerCount})` : "Long Answers"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: generating,
					onClick: () => void handleGeneratePaper(true),
					className: "min-h-[38px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold text-white cursor-pointer shrink-0 disabled:opacity-60 whitespace-nowrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-4 h-4" }), generating && examMode === "quiz20" ? "Generating Quiz..." : "Quick 20-Q Quiz"]
				})] }) : void 0
			}),
			errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMsg })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: generating || evaluating,
					onClick: () => void (activeExam ? handleSubmitForEvaluation() : handleGeneratePaper()),
					className: "inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs font-semibold hover:bg-rose-500/15 cursor-pointer shrink-0 disabled:opacity-50",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" }), "Retry"]
				})]
			}),
			!activeExam ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceTabs, {
					variant: "segmented",
					ariaLabel: "Examination workspace mode",
					activeId: examChannel,
					onChange: setExamChannel,
					tabs: [{
						id: "written_online",
						label: "Written & Online Exams",
						icon: ClipboardList
					}, {
						id: "oral_viva",
						label: "Oral Viva Lab",
						icon: Mic
					}]
				}), examChannel === "oral_viva" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OralVivaLab, {
					profile,
					syllabi,
					onCaptureMistake,
					onAwardVivaXp
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "w-4 h-4 shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "95%+ Subject Equalizer" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-400",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tabular-nums text-slate-700 dark:text-slate-200",
										children: countdown.hasExamDate ? `${countdown.daysLeft}d ${countdown.hoursLeft}h to ${countdown.examName}` : "Exam starting date not set"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-400",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "tabular-nums text-slate-600 dark:text-slate-300",
										children: [
											"Equity ",
											mastery.equityScorePct,
											"%"
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-600 dark:text-slate-300",
								children: mastery.mostUrgentSubject ? `${mastery.mostUrgentSubject.subject} (${mastery.mostUrgentSubject.readinessPct}% ready · ${mastery.mostUrgentSubject.statusLabel}) needs attention next${mastery.mostUrgentSubject.weakConcepts[0] ? ` — focus on ${mastery.mostUrgentSubject.weakConcepts[0]}` : ""}.` : `All subjects are tracked toward ${mastery.targetPct}%+ mastery.`
							})]
						}), mastery.mostUrgentSubject && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => handleSubjectChange(mastery.mostUrgentSubject.subject),
							className: "min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer shrink-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3.5 h-3.5" }),
								"Balance ",
								mastery.mostUrgentSubject.subject,
								" Now"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPhotoGraderCard, {
						profile,
						syllabi,
						onLongAnswerCredited: () => setDevicePhotosToday(getDevicePhotosSentToday())
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-8 ss-glass-panel rounded-2xl p-6 space-y-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2",
									children: [
										"1. Choose Subject (Keep Every Subject Balanced at ",
										mastery.targetPct,
										"%+)"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-2",
									children: profile.subjects.map((sub) => {
										const subReport = mastery.subjects.find((s) => s.subject === sub);
										const isLagging = subReport?.isLaggingPractice;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => handleSubjectChange(sub),
											className: `px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer tabular-nums ${selectedSubject === sub ? "bg-indigo-600 border-indigo-600 text-white" : isLagging ? "border-amber-500/60 bg-amber-500/10 text-amber-800 dark:text-amber-200" : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
											children: [sub, subReport ? ` · ${subReport.readinessPct}%` : ""]
										}, sub);
									})
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "block text-xs font-semibold text-slate-600 dark:text-slate-300",
											children: [
												"2. Select Two Chapters for Today’s ",
												selectedSubject,
												" Test"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-1 sm:grid-cols-3 gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														setChapterChoiceMode("accept_ai");
														setSelectedChapters(recommendedChapters);
													},
													className: `px-3 py-2.5 rounded-xl border text-left text-xs cursor-pointer ${chapterChoiceMode === "accept_ai" ? "border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200 font-semibold" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400"}`,
													children: "1. Accept AI Recommendations"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														setChapterChoiceMode("swap");
														const alt = allSubjectChapters.filter((c) => !recommendedChapters.includes(c)).slice(0, 2);
														setSelectedChapters(alt.length ? alt : recommendedChapters);
													},
													className: `px-3 py-2.5 rounded-xl border text-left text-xs cursor-pointer ${chapterChoiceMode === "swap" ? "border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200 font-semibold" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400"}`,
													children: "2. Change Recommended Chapters"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setChapterChoiceMode("manual"),
													className: `px-3 py-2.5 rounded-xl border text-left text-xs cursor-pointer ${chapterChoiceMode === "manual" ? "border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200 font-semibold" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400"}`,
													children: "3. Select Chapters Manually"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2",
											children: chapterChoiceMode === "accept_ai" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-xs text-slate-600 dark:text-slate-300",
												children: ["AI Recommended Chapters: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: recommendedChapters.join(" & ") })]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-2",
												children: allSubjectChapters.map((chTitle) => {
													const active = selectedChapters.includes(chTitle);
													return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => toggleManualChapter(chTitle),
														className: `px-3 py-1.5 rounded-lg text-xs border cursor-pointer ${active ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
														children: chTitle
													}, chTitle);
												})
											})
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2",
										children: "3. Choose Format & Parameters"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4",
										children: [
											{
												id: "quiz20",
												title: "20-Question Quiz",
												desc: "20 MCQs & True/False · Instant grading"
											},
											{
												id: "online",
												title: "Daily Chapter Exam",
												desc: "Mixed interactive paper + AI feedback"
											},
											{
												id: "written",
												title: "Written Paper + Photos",
												desc: "Printable PDF + handwritten upload"
											}
										].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => applyModeSelection(m.id),
											className: `rounded-xl border p-3 text-left cursor-pointer transition-colors ${examMode === m.id ? "border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-semibold",
												children: m.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px] opacity-80 mt-0.5",
												children: m.desc
											})]
										}, m.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 sm:grid-cols-4 gap-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block text-xs text-slate-500 mb-1",
												children: "Difficulty"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: difficulty,
												onChange: (e) => setDifficulty(e.target.value),
												className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "Easy",
														children: "Easy"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "Medium",
														children: "Medium"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "Board Standard",
														children: "Board Standard"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "Hard",
														children: "Hard"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "Competitive",
														children: "Competitive (JEE/NEET)"
													})
												]
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block text-xs text-slate-500 mb-1",
												children: "Total Marks"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "number",
												min: 5,
												max: 100,
												step: 5,
												disabled: examMode === "quiz20",
												value: examMode === "quiz20" ? 20 : totalMarks,
												onChange: (e) => setTotalMarks(Number(e.target.value)),
												className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums disabled:opacity-60"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block text-xs text-slate-500 mb-1",
												children: "Questions"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "number",
												min: 3,
												max: 25,
												disabled: examMode === "quiz20",
												value: examMode === "quiz20" ? 20 : questionCount,
												onChange: (e) => setQuestionCount(Number(e.target.value)),
												className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums disabled:opacity-60"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block text-xs text-slate-500 mb-1",
												children: "Duration (mins)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "number",
												min: 5,
												max: 180,
												value: durationMinutes,
												onChange: (e) => setDurationMinutes(Number(e.target.value)),
												className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums"
											})] })
										]
									})
								] }),
								examMode !== "quiz20" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2",
									children: "Question Formats Included"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-2",
									children: [
										["mcq", "MCQs"],
										["fill_blank", "Fill in Blanks"],
										["true_false", "True / False"],
										["short", "Short Answer"],
										["long", "Long Answer"],
										["numerical", "Numericals"],
										["application", "Application-Based"],
										["critical_thinking", "Critical Thinking"]
									].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => toggleFormat(key),
										className: `px-2.5 py-1 rounded-lg text-xs border cursor-pointer ${selectedFormats.includes(key) ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-transparent font-medium" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400"}`,
										children: label
									}, key))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiEngineSelector, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => void handleGeneratePaper(false),
										disabled: generating,
										className: "inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-60",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), generating ? examMode === "quiz20" ? "Preparing 20-Question Quiz..." : "Generating Question Paper..." : examMode === "quiz20" ? "Start 20-Question Quiz" : "Generate Question Paper"]
									}), examMode !== "quiz20" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => void handleGeneratePaper(true),
										disabled: generating,
										className: "inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer disabled:opacity-60",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, { className: "w-4 h-4" }), "Quick 20-Question Quiz"]
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-4 ss-glass-panel rounded-2xl p-6 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4 text-indigo-500" }), "Written Paper & Photo Grading"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
									className: "text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed list-decimal pl-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Generate a board-aligned question paper and download the printable PDF." }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Write answers neatly on physical paper with clear question numbers." }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Photograph each page, preview, rotate, reorder pages, and submit." }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "AI awards partial step marks, flags unclear handwriting (never inventing text), and marks scores as provisional." })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400",
									children: "XP Rewards: +10 XP on completion, +20 XP at 80%+, +30 XP at 90%+, +15 XP on improvement."
								})
							]
						})]
					})
				] })]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-6 space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `rounded-xl border px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs no-print ${focusWarnings > 0 ? "border-amber-500/45 bg-amber-500/12 text-amber-800 dark:text-amber-200" : "border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 shrink-0" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: "Exam Focus Lock Active:"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "opacity-90 truncate sm:whitespace-normal",
									children: [
										"Switching websites, opening tabs, or pasting external answers is blocked (",
										focusWarnings,
										"/3 warnings)."
									]
								})
							]
						}), !isFullscreenActive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: requestExamFullscreen,
							className: "inline-flex items-center gap-1.5 rounded-lg border border-current/25 px-2.5 py-1 text-[11px] font-semibold hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "w-3.5 h-3.5" }), "Enter Fullscreen Lock"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: [
								activeExam.subject,
								" · ",
								activeExam.difficulty,
								" · ",
								activeExam.totalMarks,
								" Marks · ",
								activeExam.durationMinutes,
								" min"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5",
							children: activeExam.paperTitle
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								formattedTimer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200 tabular-nums",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" }), formattedTimer]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums px-2",
									children: [
										answeredCount,
										"/",
										activeExam.questions.length,
										" Answered"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										filePickerGraceUntilRef.current = Date.now() + 4e3;
										downloadQuestionPaperPdf(activeExam, profile);
									},
									className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Download PDF Paper"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										filePickerGraceUntilRef.current = Date.now() + 8e3;
										window.print();
									},
									className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer no-print",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), "Print"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setConfirmExitOpen(true),
									className: "px-3 py-2 rounded-lg text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer",
									children: "Exit"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-600 dark:text-slate-300",
						children: activeExam.instructions
					}),
					isQuizSession && activeExam.questions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-3 no-print",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-semibold text-slate-800 dark:text-slate-100",
									children: [
										"Quiz Navigator (",
										answeredCount,
										"/",
										activeExam.questions.length,
										" answered)"
									]
								}), arcadeComboMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-3.5 h-3.5" }),
										"Combo Streak: ",
										quizCombo,
										" (x",
										Math.min(4, 1 + Math.floor(quizCombo / 2)),
										")"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										playClickSound();
										setArcadeComboMode((v) => !v);
									},
									className: "text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer",
									children: ["Arcade Instant Check: ", arcadeComboMode ? "On" : "Off"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowAllQuizQuestions((p) => !p),
									className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
									children: showAllQuizQuestions ? "Switch to One-by-One Focus" : `Show All ${activeExam.questions.length} Questions`
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: activeExam.questions.map((q, idx) => {
								const isAnswered = Boolean(answers[String(q.number)]?.trim());
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setShowAllQuizQuestions(false);
										setCurrentQIndex(idx);
									},
									className: `w-10 h-10 sm:w-8 sm:h-8 rounded-lg text-xs font-semibold tabular-nums border cursor-pointer transition-colors ${!showAllQuizQuestions && idx === currentQIndex ? "bg-indigo-600 border-indigo-600 text-white" : isAnswered ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"}`,
									children: q.number
								}, q.id);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-5",
						children: (isQuizSession && !showAllQuizQuestions ? activeExam.questions.slice(currentQIndex, currentQIndex + 1) : activeExam.questions).map((q) => {
							const qDiffLabel = getQuestionDifficultyLabel(activeExam.difficulty, q.type, q.marks || 1);
							const qBudgetSecs = getExamQuestionSeconds(activeExam.difficulty, q.type, q.marks || 1);
							const isFocusedLive = isQuizSession && !showAllQuizQuestions && q.number === focusedQuestion?.number && questionSecondsLeft !== null;
							const liveSecs = isFocusedLive ? questionSecondsLeft ?? qBudgetSecs : qBudgetSecs;
							const livePct = Math.max(0, Math.min(100, liveSecs / Math.max(1, isFocusedLive ? questionTotalSeconds : qBudgetSecs) * 100));
							const diffClass = qDiffLabel === "Hard" ? "bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30" : qDiffLabel === "Medium" ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30" : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-semibold text-slate-900 dark:text-white",
												children: [
													"Question ",
													q.number,
													" of ",
													activeExam.questions.length,
													" · ",
													q.type.replace("_", " ")
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: `px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wider tabular-nums ${diffClass}`,
												children: [
													qDiffLabel,
													" · ",
													formatShortSeconds(qBudgetSecs)
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2.5",
											children: [isFocusedLive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: `inline-flex items-center gap-1 font-bold tabular-nums ${liveSecs <= 5 ? "text-rose-600 dark:text-rose-400 ss-combo-flare" : liveSecs <= 10 ? "text-amber-600 dark:text-amber-400" : "text-indigo-600 dark:text-indigo-300"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" }), liveSecs === 0 ? "Time Up" : `${formatShortSeconds(liveSecs)} left`]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular-nums font-medium",
												children: [
													q.marks,
													" ",
													q.marks === 1 ? "Mark" : "Marks"
												]
											})]
										})]
									}),
									isFocusedLive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden no-print",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `h-full transition-all duration-500 ${liveSecs <= 5 ? "bg-rose-500" : liveSecs <= 10 ? "bg-amber-500" : "bg-indigo-500"}`,
											style: { width: `${livePct}%` }
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-800 dark:text-slate-100 leading-relaxed",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: q.prompt
										})
									}),
									activeExam.mode === "online" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-3",
										children: q.options && q.options.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1",
											children: q.options.map((opt) => {
												const key = String(q.number);
												const chosen = answers[key] === opt;
												const isLocked = Boolean(isQuizSession && arcadeComboMode && lockedQuizAnswers[key]);
												const isCorrectOpt = opt.trim().toLowerCase() === (q.correctAnswer || "").trim().toLowerCase();
												let cardClass = chosen ? "border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200 font-medium" : "border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40";
												if (isLocked) {
													if (isCorrectOpt) cardClass = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200 font-semibold ss-pop";
													else if (chosen) cardClass = "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-200 ss-shake";
												}
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: `min-h-[48px] flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm cursor-pointer transition-colors ${cardClass}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "radio",
														name: `q_${q.number}`,
														checked: chosen,
														disabled: isLocked,
														onChange: () => {
															setAnswers((p) => ({
																...p,
																[key]: opt
															}));
															if (isQuizSession && arcadeComboMode && !lockedQuizAnswers[key]) {
																setLockedQuizAnswers((p) => ({
																	...p,
																	[key]: true
																}));
																if (isCorrectOpt) {
																	const nextC = quizCombo + 1;
																	setQuizCombo(nextC);
																	playCorrectSound(nextC);
																} else {
																	setQuizCombo(0);
																	playWrongSound();
																}
															} else playClickSound();
														}
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
														inline: true,
														content: opt
													}) })]
												}, opt);
											})
										}), isQuizSession && arcadeComboMode && lockedQuizAnswers[String(q.number)] && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `rounded-lg border px-3 py-2 text-xs ${(answers[String(q.number)] || "").trim().toLowerCase() === (q.correctAnswer || "").trim().toLowerCase() ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200" : "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: (answers[String(q.number)] || "").trim().toLowerCase() === (q.correctAnswer || "").trim().toLowerCase() ? "Correct!" : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
													"Answer: ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
														inline: true,
														content: q.correctAnswer || ""
													}),
													"."
												] }) }),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
													inline: true,
													content: q.markingScheme || ""
												})
											]
										})] }) : isLongAnswerQuestion(q) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-amber-500/35 bg-amber-500/8 px-3.5 py-3 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4 shrink-0 mt-0.5 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-semibold",
												children: "Handwritten Notebook Solution Required (No Typing Box)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-0.5 opacity-90",
												children: [
													"Write Question ",
													q.number,
													" neatly step-by-step in your notebook with diagrams/formulas and upload the page photo(s) in the Answer Sheet Upload section below."
												]
											})] })]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											rows: 3,
											placeholder: "Write your concise step-by-step answer here...",
											value: answers[String(q.number)] || "",
											onChange: (e) => setAnswers((p) => ({
												...p,
												[String(q.number)]: e.target.value
											})),
											className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
										})
									})
								]
							}, q.id);
						})
					}),
					isQuizSession && !showAllQuizQuestions && activeExam.questions.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2.5 sm:gap-3 pt-1 no-print",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: currentQIndex === 0,
							onClick: () => setCurrentQIndex((i) => Math.max(0, i - 1)),
							className: "min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Previous" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: currentQIndex >= activeExam.questions.length - 1,
							onClick: () => setCurrentQIndex((i) => Math.min(activeExam.questions.length - 1, i + 1)),
							className: "min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Next" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })]
						})]
					}),
					(activeExam.mode === "written" || activeExam.questions.some((q) => isLongAnswerQuestion(q))) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-indigo-500/35 bg-indigo-500/5 p-5 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-sm font-semibold text-slate-900 dark:text-white",
								children: [
									"Upload Handwritten Notebook / Answer Sheet Photos (",
									sheetPages.length,
									"/25 pages)"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: [
									"Reads every handwriting style & all printed fonts accurately with step marks · Sent from this device today: ",
									devicePhotosToday,
									" (20+ free photos/day supported)."
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								onClick: () => {
									filePickerGraceUntilRef.current = Date.now() + 25e3;
								},
								className: "inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shrink-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3.5 h-3.5" }),
									"Add Page Photo(s)",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "image/jpeg,image/png,image/webp",
										multiple: true,
										onChange: (e) => {
											filePickerGraceUntilRef.current = Date.now() + 500;
											handleUploadPhotos(e);
										},
										className: "hidden"
									})
								]
							})]
						}), sheetPages.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
							children: sheetPages.map((page, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2 bg-slate-50 dark:bg-slate-950",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-xs font-medium",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Page ", idx + 1] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => movePage(idx, -1),
													disabled: idx === 0,
													className: "p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer",
													title: "Move up",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "w-4 h-4 sm:w-3.5 sm:h-3.5" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => movePage(idx, 1),
													disabled: idx === sheetPages.length - 1,
													className: "p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer",
													title: "Move down",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "w-4 h-4 sm:w-3.5 sm:h-3.5" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setSheetPages((p) => p.map((item) => item.id === page.id ? {
														...item,
														rotation: (item.rotation + 90) % 360
													} : item)),
													className: "p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer",
													title: "Rotate 90 degrees",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCw, { className: "w-4 h-4 sm:w-3.5 sm:h-3.5" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setSheetPages((p) => p.filter((item) => item.id !== page.id)),
													className: "p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer",
													title: "Remove page",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4 sm:w-3.5 sm:h-3.5" })
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-44 rounded-lg overflow-hidden bg-slate-900 flex items-center justify-center",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: page.dataUrl,
											alt: `Answer sheet page ${idx + 1}`,
											style: { transform: `rotate(${page.rotation}deg)` },
											className: "max-h-full max-w-full object-contain transition-transform"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										onClick: () => {
											filePickerGraceUntilRef.current = Date.now() + 25e3;
										},
										className: "block text-center text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
										children: ["Replace Photo", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "file",
											accept: "image/jpeg,image/png,image/webp",
											onChange: (e) => {
												filePickerGraceUntilRef.current = Date.now() + 500;
												handleReplacePhoto(page.id, e.target.files?.[0]);
											},
											className: "hidden"
										})]
									})
								]
							}, page.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:items-end gap-2 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void handleSubmitForEvaluation(),
							disabled: evaluating,
							className: "w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-500 cursor-pointer disabled:opacity-60",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" }), evaluating ? "Evaluating Handwritten/Printed Answers..." : isQuizSession ? "Submit Quiz & View Instant Score" : "Submit for Provisional AI Evaluation"]
						}), evaluating && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: "Reading all handwriting & fonts carefully — results arrive well within 20 minutes (usually 5–25 seconds)."
						})]
					}),
					focusViolationReason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "alertdialog",
						"aria-modal": "true",
						className: "fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 no-print",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-md w-full rounded-2xl border border-rose-500/45 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-11 h-11 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-6 h-6" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400",
											children: [
												"Exam Focus Guard · Warning ",
												Math.min(focusWarnings, 3),
												" of 3"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-display text-lg font-bold text-slate-900 dark:text-white",
											children: focusWarnings >= 3 ? "Exam Auto-Submitting" : "Stay Inside Your Exam"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-slate-600 dark:text-slate-300 leading-relaxed",
									children: focusViolationReason
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400",
									children: focusWarnings >= 3 ? "You reached 3 website/tab-switch warnings. Submitting your current exam state now." : "Visiting another website, switching tabs, or pasting external answers is not allowed during an exam. On 3 warnings your exam closes automatically."
								}),
								focusWarnings < 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setFocusViolationReason(null);
										requestExamFullscreen();
									},
									className: "w-full min-h-[44px] rounded-xl ss-btn-primary px-4 py-2.5 text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4" }), "Return to Exam & Enable Fullscreen"]
								})
							]
						})
					}),
					confirmExitOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "dialog",
						"aria-modal": "true",
						className: "fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 no-print",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-sm w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xl space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display text-base font-bold text-slate-900 dark:text-white",
										children: "Exit Active Exam?"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setConfirmExitOpen(false),
										className: "p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
									children: "Leaving now will close this active test session without grading your unanswered questions. You can submit your answers for evaluation instead."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setConfirmExitOpen(false),
										className: "flex-1 min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer",
										children: "Keep Writing"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											exitExamFullscreen();
											setConfirmExitOpen(false);
											setActiveExam(null);
											setIsQuizSession(false);
											setSecondsLeft(null);
											setFocusViolationReason(null);
										},
										className: "flex-1 min-h-[42px] rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer",
										children: "Exit Exam"
									})]
								})
							]
						})
					})
				]
			})
		]
	});
};
var ResultsView = ({ profile, exams, onSaveExam, onShareForTeacherReview, onAskCompanionAboutMistake }) => {
	const evaluated = exams.filter((e) => e.evaluation);
	const [selectedId, setSelectedId] = (0, import_react.useState)(evaluated[0]?.id || "");
	const selected = evaluated.find((e) => e.id === selectedId) || evaluated[0];
	(0, import_react.useEffect)(() => {
		if (evaluated.length > 0 && !evaluated.some((e) => e.id === selectedId)) setSelectedId(evaluated[0].id);
	}, [evaluated, selectedId]);
	const [recheckReason, setRecheckReason] = (0, import_react.useState)("");
	const [rechecking, setRechecking] = (0, import_react.useState)(false);
	const [statusNotice, setStatusNotice] = (0, import_react.useState)(null);
	const [recheckError, setRecheckError] = (0, import_react.useState)(null);
	const t = getTranslations(profile.preferredLanguage);
	const handleRequestRecheck = async () => {
		if (!selected || !selected.evaluation || !recheckReason.trim()) return;
		setRechecking(true);
		setStatusNotice(null);
		setRecheckError(null);
		try {
			const revised = await postAiJson("/api/ai/evaluate-sheet", {
				subject: selected.subject,
				classLevel: profile.classLevel,
				board: profile.board,
				language: profile.preferredLanguage,
				questions: selected.questions,
				typedAnswers: selected.studentAnswers || {},
				images: [],
				recheckNote: recheckReason.trim()
			});
			const original = selected.evaluation;
			const historyItem = {
				requestedAt: (/* @__PURE__ */ new Date()).toISOString(),
				reason: recheckReason.trim(),
				originalMarks: original.marksObtained,
				revisedMarks: revised.marksObtained,
				originalReport: original,
				revisedReport: {
					...revised,
					isProvisional: true
				}
			};
			await onSaveExam({
				...selected,
				evaluation: {
					...revised,
					isProvisional: true
				},
				recheckHistory: [...selected.recheckHistory || [], historyItem],
				provisionalMarks: revised.marksObtained,
				percentage: revised.percentage,
				status: "recheck_requested"
			}, false);
			setRecheckReason("");
			setStatusNotice("Recheck completed! Original and revised evaluations are shown below.");
		} catch (err) {
			setRecheckError(err instanceof Error ? err.message : "Network error while requesting recheck.");
		} finally {
			setRechecking(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
			children: t.sections.resultsTitle
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-slate-500 dark:text-slate-400",
			children: t.sections.resultsDesc
		})] }), evaluated.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-10 text-center space-y-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "w-8 h-8 text-slate-400 mx-auto" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-sm font-semibold text-slate-800 dark:text-slate-200",
					children: "No evaluated examinations yet"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400",
					children: "Complete a Daily Exam online or upload handwritten answer-sheet photos to view your detailed report."
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lg:col-span-4 space-y-2",
				children: evaluated.map((ex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setSelectedId(ex.id),
					className: `w-full text-left rounded-xl border p-4 transition-colors cursor-pointer ${selected?.id === ex.id ? "border-indigo-500 bg-indigo-500/10" : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-slate-900 dark:text-white",
								children: ex.subject
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums font-bold text-indigo-600 dark:text-indigo-400",
								children: [Math.round(ex.percentage ?? 0), "%"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-slate-500 dark:text-slate-400 mt-1 truncate",
							children: ex.chapters.join(", ")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-slate-400 mt-1",
							children: [
								ex.mode === "written" ? "Written Photo" : "Online",
								" ·",
								" ",
								ex.status === "teacher_reviewed" ? "Teacher Verified" : "Provisional AI Marks"
							]
						})
					]
				}, ex.id))
			}), selected?.evaluation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-medium text-amber-600 dark:text-amber-400",
							children: selected.status === "teacher_reviewed" ? "Teacher Verified Evaluation" : "Provisional AI Evaluation — Teacher Review Available"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5",
							children: [
								selected.subject,
								": ",
								selected.evaluation.marksObtained,
								" / ",
								selected.evaluation.totalMarks,
								" (",
								Math.round(selected.evaluation.percentage),
								"%)"
							]
						})] }), profile.schoolId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: async () => {
								setRecheckError(null);
								try {
									await onShareForTeacherReview(selected);
									setStatusNotice("Shared with your school teacher for review.");
								} catch (err) {
									setRecheckError(err instanceof Error ? err.message : "Unable to share with teacher.");
								}
							},
							className: "px-3.5 py-2 rounded-lg border border-indigo-500/40 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/10 cursor-pointer shrink-0",
							children: "Send for Teacher Review"
						})]
					}),
					selected.evaluation.handwritingFlagged && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Handwriting Clarity Flag:" }),
							" ",
							selected.evaluation.handwritingNote || "Some handwritten sections were unclear. Unreadable answers were flagged rather than guessed."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm text-slate-700 dark:text-slate-200 leading-relaxed",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: selected.evaluation.overallFeedback })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExamAccuracyInfographic, { evaluation: selected.evaluation }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-slate-900 dark:text-white",
							children: "Question-Wise Evaluation"
						}), selected.evaluation.questionResults.map((qr) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1.5 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-semibold text-slate-900 dark:text-white",
										children: [
											"Q",
											qr.questionNumber,
											" · Status: ",
											qr.status.toUpperCase(),
											qr.handwritingUnclear ? " · Handwriting Unclear" : ""
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "tabular-nums font-bold",
										children: [
											qr.marksAwarded,
											" / ",
											qr.maxMarks
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-slate-600 dark:text-slate-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Detected Answer:" }),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: qr.detectedAnswerSummary
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-slate-600 dark:text-slate-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Feedback:" }),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: qr.feedback
										})
									]
								}),
								qr.conceptualMistake && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-amber-600 dark:text-amber-300",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Concept Gap:" }),
											" ",
											qr.conceptualMistake
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onAskCompanionAboutMistake(selected.subject, `In Q${qr.questionNumber}, I had this conceptual mistake: ${qr.conceptualMistake}. Please explain it step-by-step.`),
										className: "text-indigo-600 dark:text-indigo-400 font-semibold hover:underline shrink-0 cursor-pointer",
										children: "Explain Mistake →"
									})]
								})
							]
						}, qr.questionNumber))]
					}),
					selected.recheckHistory && selected.recheckHistory.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4 space-y-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-semibold text-slate-900 dark:text-white",
							children: "Recheck Comparison (Original vs Revised)"
						}), selected.recheckHistory.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg border border-slate-200 dark:border-slate-800 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-semibold",
									children: [
										"Original Provisional: ",
										r.originalMarks,
										" marks"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-slate-500 mt-1",
									children: r.originalReport.overallFeedback
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg border border-indigo-500/30 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-semibold",
									children: [
										"Revised Provisional: ",
										r.revisedMarks,
										" marks"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-slate-500 mt-1",
									children: r.revisedReport.overallFeedback
								})]
							})]
						}, i))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-700 dark:text-slate-200",
								children: "Dispute or Request AI Recheck"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									placeholder: "Specify question number & why you believe partial/step marks apply...",
									value: recheckReason,
									onChange: (e) => setRecheckReason(e.target.value),
									className: "flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void handleRequestRecheck(),
									disabled: rechecking || !recheckReason.trim(),
									className: "inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" }), rechecking ? "Rechecking..." : "Request Recheck"]
								})]
							}),
							statusNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-indigo-600 dark:text-indigo-400",
								children: statusNotice
							}),
							recheckError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: recheckError }), recheckReason.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void handleRequestRecheck(),
									className: "font-semibold underline cursor-pointer shrink-0",
									children: "Retry"
								})]
							})
						]
					})
				]
			})]
		})]
	});
};
export { DailyExamsView, ResultsView };
