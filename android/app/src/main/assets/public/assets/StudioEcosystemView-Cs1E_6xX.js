import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { $n as Check, An as Expand, At as MessageSquare, Bn as Clock, Cn as FileText, D as TriangleAlert, Dr as ArrowRight, Et as Minimize2, F as StickyNote, Ft as Maximize2, Gn as CircleX, Gt as Link2, Hn as ClipboardCheck, Ht as LoaderCircle, I as Star, In as Copy, Kn as CircleQuestionMark, Kt as Lightbulb, Ln as Compass, Mr as require_react, Nn as Download, O as TrendingUp, Or as ArrowLeft, Q as Search, Qn as ChevronDown, S as Upload, Tn as FilePlus2, Tr as Atom, U as Sigma, W as Shuffle, Xn as ChevronRight, Xt as Layers, Z as Send, Zn as ChevronLeft, Zt as Languages, cn as Globe, ct as Plus, d as ZoomIn, dr as Box, dt as Pencil, et as Save, fr as Bot, ft as PenTool, gn as FolderOpen, gr as BookOpen, it as RefreshCw, j as Target, k as Trash2, kn as ExternalLink, l as require_jsx_runtime, ln as GraduationCap, lt as Play, m as Wrench, mr as BookmarkPlus, mt as Pause, on as Headphones, ot as Printer, pr as Bookmark, q as ShieldCheck, qn as CircleCheck, rr as Calendar, sr as Calculator, st as Presentation, u as ZoomOut, un as GitBranch, ur as Brain, v as Volume2, vn as FlaskConical, vt as Palette, xn as Film, xt as Network, yr as BookImage, z as Sparkles, zn as CodeXml } from "./vendor-ui-BomUguzy.js";
import { Ct as FORMULA_LIBRARY, I as applyPitchPreservation, P as STUDIO_AI_VOICES, R as fetchStudioTtsEntry, U as computeSubjectMasteryAnalysis, et as EXTRA_STUDIO_CATALOG, ht as postAiJson, i as createMistakeVaultEntry, mt as getSavedAiEngine, st as isFirestoreOfflineOrNetworkError, wt as LANGUAGE_OPTIONS } from "./index-5vbXhW2x.js";
import { t as FormattedStudyText } from "./FormattedStudyText-Cvvhp5Bb.js";
import { r as PageHeader } from "./DesignSystem-C4yQRzn9.js";
import { c as getDocs, f as query, g as where, h as updateDoc, m as setDoc, v as collection, x as serverTimestamp, y as doc } from "./vendor-firebase-DHUIBZzk.js";
import { a as handleFirestoreError, r as db, t as OperationType } from "./firebase-C_T8Wmhd.js";
import { t as getLocalDateStr } from "./studyReminders-DhS31cet.js";
import { a as downloadResearchWorksheetPdf, o as downloadSlidesPdf, r as downloadLearningTwinReportPdf } from "./pdfExport-CcFQefTL.js";
import { n as drawSubjectVisualStage, r as detectSubjectDomain, t as StudioVideoCanvas } from "./StudioVideoCanvas-jWnCml7x.js";
// src/components/studios/CareerScholarshipStudio.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var INTEREST_OPTIONS = [
	"Software & AI",
	"Medicine & Healthcare",
	"Engineering & Robotics",
	"Pure Science & Research",
	"Law & Civil Services",
	"Business & Finance",
	"Design & Architecture",
	"Teaching & Education",
	"Environment & Agriculture",
	"Media & Storytelling"
];
var OFFICIAL_PORTALS = [
	{
		label: "National Scholarship Portal (India)",
		url: "https://scholarships.gov.in"
	},
	{
		label: "NTA Official Entrance Exams",
		url: "https://nta.ac.in"
	},
	{
		label: "NCERT Textbooks & Syllabi",
		url: "https://ncert.nic.in"
	},
	{
		label: "SWAYAM Free Courses",
		url: "https://swayam.gov.in"
	}
];
var CareerScholarshipStudio = ({ profile, onSaveToNotes }) => {
	const [selectedInterests, setSelectedInterests] = (0, import_react.useState)(["Software & AI"]);
	const [strengths, setStrengths] = (0, import_react.useState)("");
	const [dreamGoal, setDreamGoal] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [roadmap, setRoadmap] = (0, import_react.useState)(null);
	const [savedNotice, setSavedNotice] = (0, import_react.useState)(false);
	const toggleInterest = (interest) => {
		setSelectedInterests((prev) => prev.includes(interest) ? prev.filter((item) => item !== interest) : prev.length < 8 ? [...prev, interest] : prev);
	};
	const handleExplore = async () => {
		if (selectedInterests.length === 0 && !strengths.trim() && !dreamGoal.trim()) {
			setError("Tap at least one interest or enter your strengths/goal.");
			return;
		}
		setLoading(true);
		setError(null);
		setSavedNotice(false);
		try {
			const res = await fetch("/api/ecosystem/career-navigator", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					board: profile.board,
					classLevel: profile.classLevel,
					language: profile.preferredLanguage || "English",
					subjects: profile.subjects,
					interests: selectedInterests,
					strengths: strengths.trim(),
					dreamGoal: dreamGoal.trim(),
					aiEngine: getSavedAiEngine()
				})
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok || !Array.isArray(data.pathways)) throw new Error(data.error || "Could not generate career roadmap right now.");
			setRoadmap(data);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to reach career navigator.");
		} finally {
			setLoading(false);
		}
	};
	const handleSaveRoadmap = async () => {
		if (!roadmap) return;
		const text = [
			`# Career & Future Roadmap`,
			roadmap.overview,
			"",
			...roadmap.pathways.map((p) => `## ${p.title} (${p.streamFit})\n${p.whyItFitsYou}\n- Subjects: ${p.keySubjectsNeeded.join(", ")}\n- Exams/Paths: ${p.entranceExamsOrPaths.join(", ")}\n- Skills to build: ${p.skillGapsToBuild.join(", ")}\n- School Mini Project: ${p.miniProjectForSchool}\n- 12-Month Plan: ${p.timeline12Months}`),
			"",
			`## Next 7 Days`,
			...roadmap.next7DaysAction.map((a) => `- ${a}`),
			"",
			`Note: ${roadmap.honestyDisclaimer}`
		].join("\n");
		await onSaveToNotes({
			id: `career_${Date.now()}`,
			uid: profile.uid,
			title: `Career Roadmap (${selectedInterests.slice(0, 2).join(", ") || "Custom"})`,
			subject: "Career & Future",
			chapter: "Career & Scholarship Explorer",
			type: "note",
			content: text
		});
		setSavedNotice(true);
		window.setTimeout(() => setSavedNotice(false), 2500);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5 ss-surface-career p-2 sm:p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-500",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "w-3.5 h-3.5" }), " Career & Scholarship Centre"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5",
							children: "Explore Verified Pathways & Build a Roadmap"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: [
								"Tailored for Class ",
								profile.classLevel,
								" (",
								profile.board,
								"). Always confirm scholarship deadlines and eligibility on official portals below."
							]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: INTEREST_OPTIONS.map((interest) => {
							const active = selectedInterests.includes(interest);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => toggleInterest(interest),
								className: `min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-semibold border cursor-pointer touch-manipulation select-none active:scale-[0.98] transition-colors ${active ? "border-indigo-500 bg-indigo-600 text-white" : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"}`,
								children: interest
							}, interest);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: strengths,
							onChange: (e) => setStrengths(e.target.value),
							placeholder: "Your strengths (e.g., Math puzzles, drawing, helping others)",
							className: "min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-white"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: dreamGoal,
							onChange: (e) => setDreamGoal(e.target.value),
							placeholder: "Optional dream goal (e.g., ISRO scientist, doctor, designer)",
							className: "min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-white"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: loading,
							onClick: () => void handleExplore(),
							className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer touch-manipulation disabled:opacity-60",
							children: [loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), loading ? "Building Roadmap..." : "Explore Career Pathways"]
						}), error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-rose-600 dark:text-rose-300",
							children: error
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-5 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-emerald-500" }), "Official Sources for Scholarships, Exams & Free Courses"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
					children: OFFICIAL_PORTALS.map((portal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: portal.url,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer touch-manipulation",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: portal.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5 shrink-0 text-indigo-500" })]
					}, portal.url))
				})]
			}),
			roadmap && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-5 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display text-base font-bold text-slate-900 dark:text-white",
									children: "Your Personalized Pathway Overview"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void handleSaveRoadmap(),
									className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer touch-manipulation",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePlus2, { className: "w-3.5 h-3.5" }), savedNotice ? "Saved to Notes!" : "Save Roadmap"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-600 dark:text-slate-300 leading-relaxed",
								children: roadmap.overview
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2",
								children: roadmap.honestyDisclaimer
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-4",
						children: roadmap.pathways.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ss-glass-panel rounded-2xl p-5 space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-display text-base font-bold text-slate-900 dark:text-white",
										children: p.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-semibold text-indigo-500 shrink-0",
										children: p.streamFit
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 dark:text-slate-300",
									children: p.whyItFitsYou
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs space-y-1 text-slate-600 dark:text-slate-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Subjects:" }),
											" ",
											p.keySubjectsNeeded.join(", ")
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Exams / Paths:" }),
											" ",
											p.entranceExamsOrPaths.join(", ")
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Skills to build:" }),
											" ",
											p.skillGapsToBuild.join(", ")
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "School Mini Project:" }),
											" ",
											p.miniProjectForSchool
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "12-Month Plan:" }),
											" ",
											p.timeline12Months
										] })
									]
								})
							]
						}, p.title))
					}),
					roadmap.next7DaysAction.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-5 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "font-display text-sm font-bold text-slate-900 dark:text-white",
							children: "Your Next 7 Days Action Checklist"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "list-disc pl-5 text-xs text-slate-600 dark:text-slate-300 space-y-1",
							children: roadmap.next7DaysAction.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item }, item))
						})]
					})
				]
			})
		]
	});
};
// src/components/studios/CodingStudio.tsx
var STARTER_TEMPLATES = {
	"Physics Calculator (HTML/JS)": `<!doctype html>
<html>
<head>
  <style>
    body { font-family: system-ui; background: #0f172a; color: #f8fafc; padding: 20px; }
    input, button { padding: 8px 12px; border-radius: 8px; border: 1px solid #334155; }
    button { background: #6366f1; color: white; cursor: pointer; font-weight: 600; }
  </style>
</head>
<body>
  <h2>Ohm's Law Calculator (V = I × R)</h2>
  <label>Current (A): <input id="i" type="number" value="2" /></label><br/><br/>
  <label>Resistance (Ω): <input id="r" type="number" value="5" /></label><br/><br/>
  <button onclick="calc()">Calculate Voltage</button>
  <h3 id="out"></h3>
  <script>
    function calc() {
      const i = Number(document.getElementById('i').value);
      const r = Number(document.getElementById('r').value);
      document.getElementById('out').textContent = 'Voltage = ' + (i * r) + ' Volts';
    }
    calc();
  <\/script>
</body>
</html>`,
	"Prime Number Checker": `<!doctype html>
<html>
<body style="font-family:system-ui;background:#0f172a;color:#f8fafc;padding:20px;">
  <h2>Prime Number Checker</h2>
  <input id="n" type="number" value="17" style="padding:8px;border-radius:8px;" />
  <button onclick="check()" style="padding:8px 14px;border-radius:8px;background:#10b981;color:#fff;border:none;">Check</button>
  <p id="res"></p>
  <script>
    function isPrime(num) {
      if (num < 2) return false;
      for (let i = 2; i <= Math.sqrt(num); i++) if (num % i === 0) return false;
      return true;
    }
    function check() {
      const v = Number(document.getElementById('n').value);
      document.getElementById('res').textContent = v + (isPrime(v) ? ' is Prime!' : ' is Composite.');
    }
    check();
  <\/script>
</body>
</html>`
};
var CodingStudio = ({ profile }) => {
	const storageKey = `ss_studio_code_${profile.uid}`;
	const [savedSnippets, setSavedSnippets] = (0, import_react.useState)(() => {
		try {
			const raw = localStorage.getItem(storageKey);
			return raw ? JSON.parse(raw) : [];
		} catch {
			return [];
		}
	});
	const [name, setName] = (0, import_react.useState)("Ohms Law Calculator");
	const [code, setCode] = (0, import_react.useState)(STARTER_TEMPLATES["Physics Calculator (HTML/JS)"]);
	const [previewSrc, setPreviewSrc] = (0, import_react.useState)(STARTER_TEMPLATES["Physics Calculator (HTML/JS)"]);
	const [aiReply, setAiReply] = (0, import_react.useState)("");
	const [loadingAi, setLoadingAi] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(storageKey, JSON.stringify(savedSnippets.slice(0, 20)));
		} catch {}
	}, [savedSnippets, storageKey]);
	const handleAskAi = async (mode) => {
		setLoadingAi(true);
		setNotice(null);
		try {
			const res = await postAiJson("/api/ai/tutor", {
				message: mode === "explain" ? `Explain this HTML/JS code step by step in beginner-friendly language for a Class ${profile.classLevel} student:\n\n\`\`\`html\n${code.slice(0, 1800)}\n\`\`\`` : `Review this HTML/JS code for bugs and suggest 3 concise improvements for a Class ${profile.classLevel} student:\n\n\`\`\`html\n${code.slice(0, 1800)}\n\`\`\``,
				classLevel: profile.classLevel,
				board: profile.board,
				language: profile.preferredLanguage,
				subject: "Computer Science",
				mode: "explain",
				agentRole: "coding"
			});
			setAiReply(res.reply || "");
		} catch (err) {
			setNotice(err instanceof Error ? err.message : "Unable to reach AI Coding Mentor.");
		} finally {
			setLoadingAi(false);
		}
	};
	const handleDownload = () => {
		const blob = new Blob([code], { type: "text/html;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${name.replace(/[^a-z0-9_-]/gi, "_").slice(0, 40) || "project"}.html`;
		a.click();
		URL.revokeObjectURL(url);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: name,
						onChange: (e) => setName(e.target.value),
						className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold",
						"aria-label": "Project name"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						onChange: (e) => {
							const tpl = STARTER_TEMPLATES[e.target.value];
							if (tpl) {
								setName(e.target.value);
								setCode(tpl);
								setPreviewSrc(tpl);
							}
						},
						defaultValue: "",
						className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							disabled: true,
							children: "Load Template..."
						}), Object.keys(STARTER_TEMPLATES).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: k,
							children: k
						}, k))]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setPreviewSrc(code),
							className: "inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5" }), " Run Code"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: loadingAi,
							onClick: () => void handleAskAi("explain"),
							className: "inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }),
								" ",
								loadingAi ? "Thinking..." : "AI Explain"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: loadingAi,
							onClick: () => void handleAskAi("improve"),
							className: "inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/50 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer",
							children: "Debug"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setSavedSnippets((prev) => [{
									id: `code_${Date.now()}`,
									name,
									code
								}, ...prev].slice(0, 20));
								setNotice("Project saved locally.");
							},
							className: "inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), " Save"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleDownload,
							className: "inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-1.5 text-xs font-semibold cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), " .HTML"]
						})
					]
				})]
			}),
			notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-indigo-600 dark:text-indigo-300 font-medium",
				children: notice
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-2xl p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2",
						children: "Code Editor (HTML / CSS / JS)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						rows: 18,
						value: code,
						onChange: (e) => setCode(e.target.value),
						spellCheck: false,
						className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 text-emerald-200 p-3.5 text-xs font-mono leading-relaxed"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-2xl p-3 flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2",
						children: "Sandboxed Live Output"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
						title: "Study Sphere Coding Preview",
						sandbox: "allow-scripts",
						srcDoc: previewSrc,
						className: "w-full flex-1 min-h-[380px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950"
					})]
				})]
			}),
			aiReply && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-5 space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs font-semibold uppercase tracking-wider text-indigo-500",
					children: "AI Coding Mentor"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: aiReply })]
			}),
			savedSnippets.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4 flex flex-wrap gap-2 items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-semibold text-slate-500",
					children: "Saved Projects:"
				}), savedSnippets.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						setName(s.name);
						setCode(s.code);
						setPreviewSrc(s.code);
					},
					className: "rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-medium hover:border-indigo-500 cursor-pointer",
					children: s.name
				}, s.id))]
			})
		]
	});
};
// src/components/studios/DocumentStudio.tsx
var DOC_TEMPLATES = {
	"Revision Sheet": "# Topic Revision Sheet\n\n## Core Definitions\n- \n\n## Important Formulas\n- \n\n## Quick Exam Tips\n- ",
	"Lab Report": "# Science Lab Report\n\n## Aim\n\n## Apparatus Required\n\n## Procedure\n1. \n\n## Observation & Result\n\n## Conclusion\n",
	"Essay": "# Essay Title\n\n## Introduction\n\n## Key Arguments\n\n## Conclusion\n",
	"Lesson Plan (Teacher)": "# Lesson Plan\n\n## Learning Objectives\n- \n\n## Teaching Steps (40 min)\n1. Warm-up\n2. Core Concept\n3. Practice Activity\n\n## Homework & Assessment\n"
};
var DocumentStudio = ({ profile, onSaveToNotes }) => {
	const storageKey = `ss_studio_docs_${profile.uid}`;
	const [savedDocs, setSavedDocs] = (0, import_react.useState)(() => {
		try {
			const raw = localStorage.getItem(storageKey);
			return raw ? JSON.parse(raw) : [];
		} catch {
			return [];
		}
	});
	const [title, setTitle] = (0, import_react.useState)("My Study Document");
	const [docType, setDocType] = (0, import_react.useState)("Revision Sheet");
	const [subject, setSubject] = (0, import_react.useState)(profile.subjects[0] || "Science");
	const [body, setBody] = (0, import_react.useState)(DOC_TEMPLATES["Revision Sheet"]);
	const [prompt, setPrompt] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(storageKey, JSON.stringify(savedDocs.slice(0, 20)));
		} catch {}
	}, [savedDocs, storageKey]);
	const handleAiAssist = async (action) => {
		const requestText = action === "draft" ? `Write a clean, well-structured Markdown ${docType} on "${prompt.trim() || title}" for Class ${profile.classLevel} ${subject} (${profile.board}). Include headings and bullet points.` : `Polish, fix grammar, and improve academic clarity of this ${docType} while keeping Markdown formatting:\n\n${body.slice(0, 2e3)}`;
		setLoading(true);
		setNotice(null);
		try {
			const res = await postAiJson("/api/ai/tutor", {
				message: requestText,
				classLevel: profile.classLevel,
				board: profile.board,
				language: profile.preferredLanguage,
				subject,
				mode: "explain",
				agentRole: "study"
			});
			if (res.reply) {
				setBody(res.reply);
				if (action === "draft" && prompt.trim()) setTitle(prompt.trim().slice(0, 64));
				setNotice(action === "draft" ? "AI draft created." : "Document polished by AI.");
			}
		} catch (err) {
			setNotice(err instanceof Error ? err.message : "Unable to reach AI right now.");
		} finally {
			setLoading(false);
		}
	};
	const handleSave = () => {
		const entry = {
			id: `doc_${Date.now()}`,
			title: title.trim() || "Untitled Document",
			docType,
			subject,
			body,
			updatedAt: Date.now()
		};
		setSavedDocs((prev) => [entry, ...prev].slice(0, 20));
		setNotice("Saved to your Document Library.");
		if (onSaveToNotes) onSaveToNotes({
			id: `doc_note_${Date.now().toString(36)}`,
			uid: profile.uid,
			title: `${docType} · ${entry.title}`,
			subject,
			chapter: entry.title,
			type: "summary",
			content: body
		});
	};
	const handleDownloadTxt = () => {
		const blob = new Blob([`${title}\n${subject} · ${docType}\n\n${body}`], { type: "text/markdown;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${title.replace(/[^a-z0-9_-]/gi, "_").slice(0, 48) || "document"}.md`;
		a.click();
		URL.revokeObjectURL(url);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 md:grid-cols-12 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: prompt,
								onChange: (e) => setPrompt(e.target.value),
								placeholder: "Topic for AI draft (e.g., Acids, Bases & Salts Lab Report)",
								className: "md:col-span-5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: docType,
								onChange: (e) => {
									const next = e.target.value;
									setDocType(next);
									if (!body.trim() || Object.values(DOC_TEMPLATES).includes(body)) setBody(DOC_TEMPLATES[next] || "");
								},
								className: "md:col-span-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
								children: Object.keys(DOC_TEMPLATES).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: k,
									children: k
								}, k))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: loading,
								onClick: () => void handleAiAssist("draft"),
								className: "md:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3 py-2 text-xs font-semibold text-white cursor-pointer",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }),
									" ",
									loading ? "Writing..." : "AI Draft"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: loading,
								onClick: () => void handleAiAssist("polish"),
								className: "md:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-400/50 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer",
								children: "Polish"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: title,
								onChange: (e) => setTitle(e.target.value),
								className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold",
								"aria-label": "Document title"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: subject,
								onChange: (e) => setSubject(e.target.value),
								className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs",
								children: (profile.subjects.length ? profile.subjects : [
									"Science",
									"Mathematics",
									"English"
								]).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: s,
									children: s
								}, s))
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleSave,
									className: "inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), " Save"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleDownloadTxt,
									className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), " Export .MD"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => window.print(),
									className: "inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-1.5 text-xs font-semibold cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), " Print / PDF"]
								})
							]
						})]
					}),
					notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-indigo-600 dark:text-indigo-300 font-medium",
						children: notice
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-2xl p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2",
						children: "Editor (Markdown)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						rows: 16,
						value: body,
						onChange: (e) => setBody(e.target.value),
						className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-3 text-sm font-mono leading-relaxed"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ss-glass-panel rounded-2xl p-5 overflow-y-auto max-h-[460px]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3",
							children: "Live Formatted Preview"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-bold text-slate-900 dark:text-white mb-1",
							children: title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-500 mb-4",
							children: [
								subject,
								" · ",
								docType,
								" · Class ",
								profile.classLevel
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: body })
					]
				})]
			}),
			savedDocs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2",
					children: "Saved Documents"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: savedDocs.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setTitle(d.title);
							setDocType(d.docType);
							setSubject(d.subject);
							setBody(d.body);
						},
						className: "rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:border-indigo-500 cursor-pointer",
						children: [
							d.title,
							" (",
							d.docType,
							")"
						]
					}, d.id))
				})]
			})
		]
	});
};
// src/components/studios/GraphicDesignStudio.tsx
var POSTER_PRESETS = [
	{
		name: "Cosmic Night",
		bg: "#0B1120",
		accent: "#6366F1"
	},
	{
		name: "Science Lab",
		bg: "#052E2B",
		accent: "#10B981"
	},
	{
		name: "Solar Gold",
		bg: "#1F1307",
		accent: "#F59E0B"
	},
	{
		name: "Clean Paper",
		bg: "#F8FAFC",
		accent: "#4F46E5"
	}
];
var GraphicDesignStudio = ({ profile }) => {
	const storageKey = `ss_studio_designs_${profile.uid}`;
	const canvasRef = (0, import_react.useRef)(null);
	const [savedPosters, setSavedPosters] = (0, import_react.useState)(() => {
		try {
			const raw = localStorage.getItem(storageKey);
			return raw ? JSON.parse(raw) : [];
		} catch {
			return [];
		}
	});
	const [posterName, setPosterName] = (0, import_react.useState)("Study Concept Poster");
	const [bgColor, setBgColor] = (0, import_react.useState)("#0B1120");
	const [accentColor, setAccentColor] = (0, import_react.useState)("#6366F1");
	const [topicPrompt, setTopicPrompt] = (0, import_react.useState)("");
	const [generating, setGenerating] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	const [elements, setElements] = (0, import_react.useState)([
		{
			id: "el_badge",
			kind: "badge",
			text: `CLASS ${profile.classLevel} · STUDY SPHERE`,
			x: 48,
			y: 64,
			color: "#818CF8",
			fontSize: 18
		},
		{
			id: "el_title",
			kind: "title",
			text: "Ohm’s Law",
			x: 48,
			y: 150,
			color: "#FFFFFF",
			fontSize: 54
		},
		{
			id: "el_formula",
			kind: "title",
			text: "V = I × R",
			x: 48,
			y: 245,
			color: "#38BDF8",
			fontSize: 44
		},
		{
			id: "el_body",
			kind: "body",
			text: "Voltage across a conductor is directly proportional to current at constant temperature.",
			x: 48,
			y: 330,
			color: "#CBD5E1",
			fontSize: 22
		}
	]);
	const [selectedId, setSelectedId] = (0, import_react.useState)("el_title");
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(storageKey, JSON.stringify(savedPosters.slice(0, 16)));
		} catch {}
	}, [savedPosters, storageKey]);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const w = canvas.width;
		const h = canvas.height;
		ctx.fillStyle = bgColor;
		ctx.fillRect(0, 0, w, h);
		ctx.fillStyle = accentColor;
		ctx.fillRect(0, 0, w, 12);
		ctx.globalAlpha = .16;
		ctx.beginPath();
		ctx.arc(w - 90, h - 80, 170, 0, Math.PI * 2);
		ctx.fill();
		ctx.globalAlpha = 1;
		ctx.strokeStyle = accentColor;
		ctx.lineWidth = 2;
		ctx.strokeRect(24, 24, w - 48, h - 48);
		for (const el of elements) {
			ctx.fillStyle = el.color;
			ctx.font = el.kind === "title" ? `700 ${el.fontSize}px system-ui, sans-serif` : el.kind === "badge" ? `700 ${el.fontSize}px monospace` : `400 ${el.fontSize}px system-ui, sans-serif`;
			const maxWidth = w - el.x - 48;
			const words = el.text.split(" ");
			let line = "";
			let y = el.y;
			const lineHeight = el.fontSize * 1.3;
			for (const word of words) {
				const test = line ? `${line} ${word}` : word;
				if (ctx.measureText(test).width > maxWidth && line) {
					ctx.fillText(line, el.x, y);
					line = word;
					y += lineHeight;
				} else line = test;
			}
			if (line) ctx.fillText(line, el.x, y);
		}
		ctx.fillStyle = bgColor === "#F8FAFC" ? "#64748B" : "#94A3B8";
		ctx.font = "600 14px system-ui, sans-serif";
		ctx.fillText("Created in Study Sphere Graphic Design Studio", 48, h - 44);
	}, [
		elements,
		bgColor,
		accentColor
	]);
	const selected = elements.find((e) => e.id === selectedId) || elements[0];
	const handleGenerateCopy = async () => {
		const clean = topicPrompt.trim();
		if (!clean) {
			setNotice("Enter a topic or formula to design.");
			return;
		}
		setGenerating(true);
		setNotice(null);
		try {
			const res = await postAiJson("/api/ai/tutor", {
				message: `Create a punchy educational poster summary for "${clean}" (Class ${profile.classLevel} ${profile.board}). Reply ONLY with JSON: {"title":"max 5 words","highlight":"key formula or 4-word fact","body":"one clear sentence max 22 words"}.`,
				classLevel: profile.classLevel,
				board: profile.board,
				language: profile.preferredLanguage,
				subject: profile.subjects[0] || "Science",
				mode: "explain"
			});
			const match = (res.reply || "").match(/\{[\s\S]*\}/);
			if (match) {
				const data = JSON.parse(match[0]);
				const isLight = bgColor === "#F8FAFC";
				setElements([
					{
						id: "el_badge",
						kind: "badge",
						text: `CLASS ${profile.classLevel} · QUICK REVISION`,
						x: 48,
						y: 64,
						color: accentColor,
						fontSize: 18
					},
					{
						id: "el_title",
						kind: "title",
						text: String(data.title || clean).slice(0, 50),
						x: 48,
						y: 150,
						color: isLight ? "#0F172A" : "#FFFFFF",
						fontSize: 50
					},
					{
						id: "el_formula",
						kind: "title",
						text: String(data.highlight || "").slice(0, 42),
						x: 48,
						y: 245,
						color: isLight ? accentColor : "#38BDF8",
						fontSize: 38
					},
					{
						id: "el_body",
						kind: "body",
						text: String(data.body || res.reply).slice(0, 220),
						x: 48,
						y: 330,
						color: isLight ? "#334155" : "#CBD5E1",
						fontSize: 22
					}
				]);
				setPosterName(String(data.title || clean).slice(0, 48));
				setSelectedId("el_title");
				setNotice("AI poster copy applied! Adjust positions/colors or download PNG.");
			} else setNotice("AI replied without JSON — updated body text directly.");
		} catch (err) {
			setNotice(err instanceof Error ? err.message : "Unable to generate poster copy.");
		} finally {
			setGenerating(false);
		}
	};
	const updateSelected = (patch) => {
		if (!selected) return;
		setElements((prev) => prev.map((e) => e.id === selected.id ? {
			...e,
			...patch
		} : e));
	};
	const handleDownloadPng = () => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const link = document.createElement("a");
		link.download = `${posterName.replace(/[^a-z0-9_-]/gi, "_").slice(0, 48) || "poster"}.png`;
		link.href = canvas.toDataURL("image/png");
		link.click();
	};
	const handleSave = () => {
		setSavedPosters((prev) => [{
			id: `poster_${Date.now()}`,
			name: posterName,
			bgColor,
			accentColor,
			elements
		}, ...prev].slice(0, 16));
		setNotice("Poster saved locally in your Studio Library.");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: topicPrompt,
								onChange: (e) => setTopicPrompt(e.target.value),
								placeholder: "Design topic (e.g., Newton's Second Law or Photosynthesis)",
								className: "flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: generating,
								onClick: () => void handleGenerateCopy(),
								className: "inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), generating ? "Designing..." : "Generate Copy with AI"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleSave,
								className: "inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), " Save"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleDownloadPng,
								className: "inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3.5 py-2 text-xs font-semibold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), " PNG"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] font-semibold text-slate-500",
							children: "Presets:"
						}), POSTER_PRESETS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setBgColor(p.bg);
								setAccentColor(p.accent);
							},
							className: "rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium hover:border-indigo-500 cursor-pointer",
							children: p.name
						}, p.name))]
					}),
					notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-indigo-600 dark:text-indigo-300 font-medium",
						children: notice
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-8 ss-glass-panel rounded-2xl p-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
						ref: canvasRef,
						width: 960,
						height: 540,
						className: "w-full h-auto rounded-xl border border-slate-200 dark:border-slate-800"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-4 ss-glass-panel rounded-2xl p-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-semibold uppercase tracking-wider text-slate-500",
								children: "Layers"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									const id = `el_${Date.now()}`;
									setElements((prev) => [...prev, {
										id,
										kind: "body",
										text: "New Study Label",
										x: 48,
										y: 420,
										color: "#FFFFFF",
										fontSize: 22
									}]);
									setSelectedId(id);
								},
								className: "inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3" }), " Text"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: elements.map((el) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSelectedId(el.id),
								className: `rounded-lg px-2.5 py-1 text-[11px] font-medium border cursor-pointer truncate max-w-[140px] ${el.id === selectedId ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200" : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
								children: el.text || el.kind
							}, el.id))
						}),
						selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									rows: 2,
									value: selected.text,
									onChange: (e) => updateSelected({ text: e.target.value }),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
										"X Position (",
										selected.x,
										")",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: 24,
											max: 700,
											value: selected.x,
											onChange: (e) => updateSelected({ x: Number(e.target.value) }),
											className: "w-full"
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
										"Y Position (",
										selected.y,
										")",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: 40,
											max: 490,
											value: selected.y,
											onChange: (e) => updateSelected({ y: Number(e.target.value) }),
											className: "w-full"
										})
									] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2 text-xs items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
										"Size (",
										selected.fontSize,
										"px)",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: 14,
											max: 72,
											value: selected.fontSize,
											onChange: (e) => updateSelected({ fontSize: Number(e.target.value) }),
											className: "w-full"
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-2",
										children: ["Color", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "color",
											value: selected.color,
											onChange: (e) => updateSelected({ color: e.target.value })
										})]
									})]
								}),
								elements.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const next = elements.filter((e) => e.id !== selected.id);
										setElements(next);
										setSelectedId(next[0].id);
									},
									className: "inline-flex items-center gap-1 text-xs text-rose-500 font-semibold cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), " Remove Layer"]
								})
							]
						})
					]
				})]
			}),
			savedPosters.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2",
					children: "Saved Posters"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: savedPosters.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setPosterName(p.name);
							setBgColor(p.bgColor);
							setAccentColor(p.accentColor);
							setElements(p.elements);
						},
						className: "rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:border-indigo-500 cursor-pointer",
						children: p.name
					}, p.id))
				})]
			})
		]
	});
};
// src/components/studios/MindMapStudio.tsx
var MindMapStudio = ({ profile, onSaveNote }) => {
	const storageKey = `ss_studio_mindmaps_${profile.uid}`;
	const [savedMaps, setSavedMaps] = (0, import_react.useState)(() => {
		try {
			const raw = localStorage.getItem(storageKey);
			return raw ? JSON.parse(raw) : [];
		} catch {
			return [];
		}
	});
	const [title, setTitle] = (0, import_react.useState)("Electricity");
	const [nodes, setNodes] = (0, import_react.useState)([
		{
			id: "root",
			label: "Electricity",
			parentId: null
		},
		{
			id: "n1",
			label: "Ohm’s Law (V = IR)",
			parentId: "root"
		},
		{
			id: "n2",
			label: "Series vs Parallel Circuits",
			parentId: "root"
		},
		{
			id: "n3",
			label: "Electric Power (P = VI)",
			parentId: "root"
		},
		{
			id: "n4",
			label: "Heating Effect (H = I²Rt)",
			parentId: "root"
		}
	]);
	const [selectedId, setSelectedId] = (0, import_react.useState)("root");
	const [newNodeLabel, setNewNodeLabel] = (0, import_react.useState)("");
	const [editNodeLabel, setEditNodeLabel] = (0, import_react.useState)("Electricity");
	const [zoom, setZoom] = (0, import_react.useState)(1);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const sel = nodes.find((n) => n.id === selectedId);
		if (sel) setEditNodeLabel(sel.label);
	}, [selectedId, nodes]);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(storageKey, JSON.stringify(savedMaps.slice(0, 16)));
		} catch {}
	}, [savedMaps, storageKey]);
	const handleGenerateAi = async () => {
		const clean = title.trim();
		if (!clean) {
			setNotice("Enter a chapter or topic first.");
			return;
		}
		setLoading(true);
		setNotice(null);
		try {
			const match = ((await postAiJson("/api/ai/tutor", {
				message: `Create a mind map for "${clean}" (Class ${profile.classLevel} ${profile.board}). Reply ONLY with a JSON array of nodes like [{"id":"root","label":"${clean}","parentId":null},{"id":"b1","label":"Subtopic","parentId":"root"},...]. Include 1 root node, 4-5 main branches, and 2 sub-concepts under key branches (max 14 nodes total).`,
				classLevel: profile.classLevel,
				board: profile.board,
				language: profile.preferredLanguage,
				subject: profile.subjects[0] || "Science",
				mode: "explain"
			})).reply || "").match(/\[[\s\S]*\]/);
			if (match) {
				const parsed = JSON.parse(match[0]);
				if (Array.isArray(parsed) && parsed.length > 0) {
					const safe = parsed.slice(0, 16).map((n, i) => ({
						id: String(n.id || `n_${i}`),
						label: String(n.label || `Concept ${i + 1}`).slice(0, 42),
						parentId: i === 0 ? null : n.parentId || "root"
					}));
					setNodes(safe);
					setSelectedId(safe[0].id);
					setNotice(`Generated ${safe.length} connected mind-map nodes.`);
				}
			}
		} catch (err) {
			setNotice(err instanceof Error ? err.message : "Unable to generate mind map right now.");
		} finally {
			setLoading(false);
		}
	};
	const cx = 460;
	const cy = 260;
	const rootNode = nodes.find((n) => n.parentId === null) || nodes[0];
	const primary = nodes.filter((n) => n.parentId === rootNode?.id);
	const coords = /* @__PURE__ */ new Map();
	if (rootNode) coords.set(rootNode.id, {
		x: cx,
		y: cy
	});
	primary.forEach((p, idx) => {
		const angle = idx / Math.max(1, primary.length) * Math.PI * 2 - Math.PI / 2;
		const px = cx + Math.cos(angle) * 195;
		const py = cy + Math.sin(angle) * 145;
		coords.set(p.id, {
			x: px,
			y: py
		});
		const children = nodes.filter((c) => c.parentId === p.id);
		children.forEach((c, cIdx) => {
			const spread = (cIdx - (children.length - 1) / 2) * .42;
			const ca = angle + spread;
			coords.set(c.id, {
				x: px + Math.cos(ca) * 135,
				y: py + Math.sin(ca) * 95
			});
		});
	});
	const handleAddNode = () => {
		const label = newNodeLabel.trim();
		if (!label) return;
		const id = `n_${Date.now()}`;
		setNodes((prev) => [...prev, {
			id,
			label: label.slice(0, 42),
			parentId: selectedId || rootNode?.id || null
		}]);
		setNewNodeLabel("");
	};
	const handleRenameSelected = () => {
		const clean = editNodeLabel.trim();
		if (!clean) return;
		setNodes((prev) => prev.map((n) => n.id === selectedId ? {
			...n,
			label: clean.slice(0, 42)
		} : n));
		setNotice(`Renamed node to "${clean.slice(0, 42)}".`);
	};
	const handleSaveToLibrary = async () => {
		if (!onSaveNote) return;
		const renderBranch = (parentId, depth) => {
			return nodes.filter((n) => n.parentId === parentId).flatMap((n) => [`${"  ".repeat(depth)}- ${n.label}`, ...renderBranch(n.id, depth + 1)]);
		};
		const root = nodes.find((n) => n.parentId === null) || nodes[0];
		const outline = root ? [
			`# ${title.trim() || root.label} (Mind Map)`,
			"",
			`- **${root.label}**`,
			...renderBranch(root.id, 1)
		].join("\n") : `# ${title.trim() || "Mind Map"}`;
		try {
			await onSaveNote({
				id: `mm_note_${Date.now()}`,
				uid: profile.uid,
				title: `Mind Map · ${title.trim() || "Concept Map"}`,
				subject: profile.subjects[0] || "General Studies",
				chapter: title.trim() || void 0,
				type: "note",
				content: outline
			});
			setNotice("Mind map outline saved to your Personal Library.");
		} catch (err) {
			setNotice(err instanceof Error ? err.message : "Unable to save to Personal Library.");
		}
	};
	const handleExportSvg = () => {
		const svgEl = document.getElementById("ss-mindmap-svg");
		if (!svgEl) return;
		const blob = new Blob([svgEl.outerHTML], { type: "image/svg+xml;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${title.replace(/[^a-z0-9_-]/gi, "_").slice(0, 40) || "mindmap"}.svg`;
		a.click();
		URL.revokeObjectURL(url);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: title,
								onChange: (e) => setTitle(e.target.value),
								placeholder: "Chapter title",
								className: "flex-1 min-w-[200px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: loading,
								onClick: () => void handleGenerateAi(),
								className: "inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white cursor-pointer",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }),
									" ",
									loading ? "Mapping..." : "Generate with AI"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setZoom((z) => Math.min(1.6, z + .15)),
								className: "rounded-xl border border-slate-300 dark:border-slate-700 p-2 cursor-pointer",
								"aria-label": "Zoom in",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomIn, { className: "w-4 h-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setZoom((z) => Math.max(.6, z - .15)),
								className: "rounded-xl border border-slate-300 dark:border-slate-700 p-2 cursor-pointer",
								"aria-label": "Zoom out",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomOut, { className: "w-4 h-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setSavedMaps((prev) => [{
										id: `mm_${Date.now()}`,
										title,
										nodes
									}, ...prev].slice(0, 16));
									setNotice("Mind map saved locally.");
								},
								className: "inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), " Save"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleExportSvg,
								className: "inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-2 text-xs font-semibold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), " SVG"]
							}),
							onSaveNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void handleSaveToLibrary(),
								className: "inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkPlus, { className: "w-3.5 h-3.5" }), " Library"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: editNodeLabel,
								onChange: (e) => setEditNodeLabel(e.target.value),
								placeholder: "Edit selected node label...",
								className: "flex-1 min-w-[180px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleRenameSelected,
								className: "inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "w-3.5 h-3.5" }), " Update Label"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: newNodeLabel,
								onChange: (e) => setNewNodeLabel(e.target.value),
								placeholder: "Add branch under selected node...",
								className: "flex-1 min-w-[180px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleAddNode,
								className: "inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), " Add Node"]
							}),
							selectedId !== rootNode?.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setNodes((prev) => prev.filter((n) => n.id !== selectedId && n.parentId !== selectedId));
									setSelectedId(rootNode?.id || "root");
								},
								className: "inline-flex items-center gap-1 rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs font-semibold text-rose-500 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), " Delete Selected"]
							})
						]
					}),
					notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-indigo-600 dark:text-indigo-300 font-medium",
						children: notice
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ss-glass-panel ss-surface-mindmap rounded-2xl p-3 overflow-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					id: "ss-mindmap-svg",
					viewBox: "0 0 920 520",
					className: "w-full h-[460px] rounded-xl bg-transparent",
					style: {
						transform: `scale(${zoom})`,
						transformOrigin: "center center"
					},
					children: [nodes.map((node) => {
						if (!node.parentId) return null;
						const from = coords.get(node.parentId);
						const to = coords.get(node.id);
						if (!from || !to) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: from.x,
							y1: from.y,
							x2: to.x,
							y2: to.y,
							stroke: "#6366F1",
							strokeOpacity: .65,
							strokeWidth: 2.5
						}, `e_${node.id}`);
					}), nodes.map((node) => {
						const pt = coords.get(node.id);
						if (!pt) return null;
						const isRoot = node.parentId === null;
						const isSel = node.id === selectedId;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							onClick: () => setSelectedId(node.id),
							className: "cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: pt.x - (isRoot ? 90 : 76),
								y: pt.y - 20,
								width: isRoot ? 180 : 152,
								height: 40,
								rx: 12,
								fill: isRoot ? "#4F46E5" : isSel ? "#0EA5E9" : "#1E293B",
								stroke: isSel ? "#38BDF8" : "#6366F1",
								strokeWidth: isSel ? 3 : 1.5
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								x: pt.x,
								y: pt.y + 5,
								textAnchor: "middle",
								fill: "#FFFFFF",
								fontSize: isRoot ? 13 : 11,
								fontWeight: isRoot ? "700" : "600",
								fontFamily: "system-ui, sans-serif",
								children: node.label.length > 22 ? `${node.label.slice(0, 21)}…` : node.label
							})]
						}, node.id);
					})]
				})
			}),
			savedMaps.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4 flex flex-wrap gap-2 items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-semibold text-slate-500",
					children: "Saved Maps:"
				}), savedMaps.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						setTitle(m.title);
						setNodes(m.nodes);
						setSelectedId(m.nodes[0]?.id || "root");
					},
					className: "rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-medium hover:border-indigo-500 cursor-pointer",
					children: m.title
				}, m.id))]
			})
		]
	});
};
// src/components/studios/PresentationStudio.tsx
var DECK_THEMES = {
	cosmic: {
		label: "Cosmic Indigo",
		bg: "bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900",
		text: "text-white",
		accent: "text-indigo-300",
		bullet: "text-slate-200",
		border: "border-indigo-500/40"
	},
	emerald: {
		label: "Science Emerald",
		bg: "bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900",
		text: "text-white",
		accent: "text-emerald-300",
		bullet: "text-slate-200",
		border: "border-emerald-500/40"
	},
	amber: {
		label: "Scholar Amber",
		bg: "bg-gradient-to-br from-slate-950 via-amber-950/80 to-slate-900",
		text: "text-white",
		accent: "text-amber-300",
		bullet: "text-slate-200",
		border: "border-amber-500/40"
	},
	light: {
		label: "Clean Classroom",
		bg: "bg-gradient-to-br from-white via-slate-50 to-indigo-50",
		text: "text-slate-900",
		accent: "text-indigo-700",
		bullet: "text-slate-700",
		border: "border-indigo-200"
	}
};
function parseAiSlides(reply, topic) {
	const jsonMatch = reply.match(/\[[\s\S]*\]/);
	if (jsonMatch) try {
		const parsed = JSON.parse(jsonMatch[0]);
		if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, 10).map((s, idx) => ({
			id: `slide_${Date.now()}_${idx}`,
			title: String(s.title || `Slide ${idx + 1}`).slice(0, 90),
			bullets: Array.isArray(s.bullets) ? s.bullets.map((b) => String(b).trim()).filter(Boolean).slice(0, 6) : ["Key concept explained clearly"],
			speakerNotes: String(s.speakerNotes || "").slice(0, 400)
		}));
	} catch {}
	const lines = reply.split("\n").map((l) => l.trim()).filter(Boolean);
	const slides = [];
	let current = null;
	for (const line of lines) if (/^(#+\s*|slide\s*\d+[:.-]?)/i.test(line)) {
		if (current) slides.push(current);
		current = {
			id: `slide_${Date.now()}_${slides.length}`,
			title: line.replace(/^(#+\s*|slide\s*\d+[:.-]?\s*)/i, "").trim() || `Slide ${slides.length + 1}`,
			bullets: [],
			speakerNotes: ""
		};
	} else if (current) current.bullets.push(line.replace(/^[-*•]\s*/, ""));
	if (current) slides.push(current);
	return slides.length > 0 ? slides.slice(0, 10) : [{
		id: `slide_${Date.now()}_0`,
		title: topic || "Lesson Overview",
		bullets: lines.slice(0, 5),
		speakerNotes: "Generated from Study Sphere AI."
	}];
}
function escapeHtml(raw) {
	return raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
var PresentationStudio = ({ profile, onSaveToNotes }) => {
	const storageKey = `ss_studio_decks_${profile.uid}`;
	const [savedDecks, setSavedDecks] = (0, import_react.useState)(() => {
		try {
			const raw = localStorage.getItem(storageKey);
			return raw ? JSON.parse(raw) : [];
		} catch {
			return [];
		}
	});
	const [deckName, setDeckName] = (0, import_react.useState)("Chapter Presentation");
	const [subject, setSubject] = (0, import_react.useState)(profile.subjects[0] || "Science");
	const [topicPrompt, setTopicPrompt] = (0, import_react.useState)("");
	const [theme, setTheme] = (0, import_react.useState)("cosmic");
	const [slides, setSlides] = (0, import_react.useState)([{
		id: "s_intro",
		title: "Welcome to Study Sphere Presentation Studio",
		bullets: [
			"Enter any chapter or topic above and click Generate with AI.",
			"Edit slide titles, bullet points, and speaker notes directly.",
			"Present fullscreen or export as a standalone HTML slideshow."
		],
		speakerNotes: "Tip: Teachers can also use this to prepare lesson decks."
	}]);
	const [activeIdx, setActiveIdx] = (0, import_react.useState)(0);
	const [presenting, setPresenting] = (0, import_react.useState)(false);
	const [generating, setGenerating] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(storageKey, JSON.stringify(savedDecks.slice(0, 20)));
		} catch {}
	}, [savedDecks, storageKey]);
	const activeSlide = slides[activeIdx] || slides[0];
	const themeStyle = DECK_THEMES[theme];
	const handleGenerate = async () => {
		const cleanTopic = topicPrompt.trim();
		if (!cleanTopic) {
			setNotice("Enter a chapter or topic first.");
			return;
		}
		setGenerating(true);
		setNotice(null);
		try {
			const built = parseAiSlides((await postAiJson("/api/ai/tutor", {
				message: `Create a crisp 6-slide educational presentation on "${cleanTopic}" for Class ${profile.classLevel} ${subject} (${profile.board}). Reply ONLY with a JSON array of objects, each having "title" (string), "bullets" (array of 3-4 short strings), and "speakerNotes" (1-2 sentence string).`,
				classLevel: profile.classLevel,
				board: profile.board,
				language: profile.preferredLanguage,
				subject,
				mode: "explain",
				agentRole: "study"
			})).reply || "", cleanTopic);
			setSlides(built);
			setDeckName(cleanTopic.slice(0, 60));
			setActiveIdx(0);
			setNotice(`Generated ${built.length} slides with Study Sphere AI.`);
		} catch (err) {
			setNotice(err instanceof Error ? err.message : "Unable to generate presentation right now.");
		} finally {
			setGenerating(false);
		}
	};
	const updateActiveSlide = (patch) => {
		setSlides((prev) => prev.map((s, i) => i === activeIdx ? {
			...s,
			...patch
		} : s));
	};
	const handleAddSlide = () => {
		const newSlide = {
			id: `slide_${Date.now()}`,
			title: `New Slide ${slides.length + 1}`,
			bullets: ["Add your key point here"],
			speakerNotes: ""
		};
		setSlides((prev) => [...prev, newSlide]);
		setActiveIdx(slides.length);
	};
	const handleDeleteSlide = (idx) => {
		if (slides.length <= 1) return;
		setSlides((prev) => prev.filter((_, i) => i !== idx));
		setActiveIdx((prev) => Math.max(0, Math.min(prev, slides.length - 2)));
	};
	const handleSaveDeck = () => {
		const entry = {
			id: `deck_${Date.now()}`,
			name: deckName.trim() || "Untitled Deck",
			subject,
			theme,
			slides,
			updatedAt: Date.now()
		};
		setSavedDecks((prev) => [entry, ...prev].slice(0, 20));
		setNotice("Presentation saved to your Studio Library.");
		if (onSaveToNotes) {
			const content = slides.map((s, i) => `### Slide ${i + 1}: ${s.title}\n${s.bullets.map((b) => `- ${b}`).join("\n")}${s.speakerNotes ? `\n_Speaker Notes:_ ${s.speakerNotes}` : ""}`).join("\n\n");
			onSaveToNotes({
				id: `pres_note_${Date.now().toString(36)}`,
				uid: profile.uid,
				title: `Slides · ${entry.name}`,
				subject,
				chapter: entry.name,
				type: "summary",
				content
			});
		}
	};
	const handleExportHtml = () => {
		const slidesHtml = slides.map((s, i) => `
      <section class="slide">
        <div class="meta">Slide ${i + 1} / ${slides.length} · ${escapeHtml(subject)}</div>
        <h1>${escapeHtml(s.title)}</h1>
        <ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>
        ${s.speakerNotes ? `<p class="notes"><strong>Notes:</strong> ${escapeHtml(s.speakerNotes)}</p>` : ""}
      </section>`).join("\n");
		const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"/><title>${escapeHtml(deckName)}</title><style>body{margin:0;font-family:system-ui,sans-serif;background:#070B16;color:#f8fafc;padding:24px}.slide{max-width:960px;margin:0 auto 24px;padding:40px;border-radius:20px;background:#0f172a;border:1px solid #334155;page-break-after:always}.meta{font-size:12px;color:#818cf8;margin-bottom:12px;text-transform:uppercase;letter-spacing:.08em}h1{font-size:32px;margin:0 0 20px}ul{font-size:19px;line-height:1.7}li{margin-bottom:10px}.notes{margin-top:24px;padding-top:14px;border-top:1px solid #1e293b;font-size:13px;color:#94a3b8}@media print{body{background:#fff;color:#0f172a}.slide{background:#fff;border-color:#cbd5e1}}</style></head><body>${slidesHtml}</body></html>`;
		const blob = new Blob([html], { type: "text/html;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${deckName.replace(/[^a-z0-9_-]/gi, "_").slice(0, 48) || "presentation"}.html`;
		a.click();
		URL.revokeObjectURL(url);
	};
	if (presenting && activeSlide) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 bg-slate-950/95 flex flex-col p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between text-xs text-slate-300 mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					deckName,
					" · Slide ",
					activeIdx + 1,
					" / ",
					slides.length
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setPresenting(false),
					className: "inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-white cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, { className: "w-3.5 h-3.5" }), "Exit Fullscreen"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `flex-1 rounded-3xl border p-8 sm:p-14 flex flex-col justify-center ${themeStyle.bg} ${themeStyle.border}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `text-xs font-semibold uppercase tracking-widest mb-3 ${themeStyle.accent}`,
						children: [
							subject,
							" · Class ",
							profile.classLevel
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: `font-display text-3xl sm:text-5xl font-bold mb-8 ${themeStyle.text}`,
						children: activeSlide.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: `space-y-4 text-lg sm:text-2xl list-disc pl-7 ${themeStyle.bullet}`,
						children: activeSlide.bullets.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: b }, i))
					}),
					activeSlide.speakerNotes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-10 text-xs sm:text-sm text-slate-400 border-t border-white/10 pt-4",
						children: ["Speaker Notes: ", activeSlide.speakerNotes]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: activeIdx === 0,
					onClick: () => setActiveIdx((i) => Math.max(0, i - 1)),
					className: "inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 px-4 py-2 text-sm text-white cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4" }), " Previous"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: activeIdx >= slides.length - 1,
					onClick: () => setActiveIdx((i) => Math.min(slides.length - 1, i + 1)),
					className: "inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 px-4 py-2 text-sm text-white cursor-pointer",
					children: ["Next ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })]
				})]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 md:grid-cols-12 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: topicPrompt,
								onChange: (e) => setTopicPrompt(e.target.value),
								placeholder: "Topic (e.g., Ohm's Law & Parallel Circuits)",
								className: "md:col-span-5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: subject,
								onChange: (e) => setSubject(e.target.value),
								className: "md:col-span-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm",
								children: (profile.subjects.length ? profile.subjects : [
									"Science",
									"Mathematics",
									"English",
									"Social Studies"
								]).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: s,
									children: s
								}, s))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: theme,
								onChange: (e) => setTheme(e.target.value),
								className: "md:col-span-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm",
								children: Object.entries(DECK_THEMES).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: k,
									children: v.label
								}, k))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: generating,
								onClick: () => void handleGenerate(),
								className: "md:col-span-3 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), generating ? "Generating..." : "Generate with AI"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: deckName,
									onChange: (e) => setDeckName(e.target.value),
									className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium",
									"aria-label": "Deck title"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleAddSlide,
									className: "inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), " Add Slide"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleSaveDeck,
									className: "inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), " Save Deck"]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setPresenting(true),
								className: "inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-1.5 text-xs font-semibold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "w-3.5 h-3.5" }), " Present"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleExportHtml,
								className: "inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/50 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), " Export HTML"]
							})]
						})]
					}),
					notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-indigo-600 dark:text-indigo-300 font-medium",
						children: notice
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-3 space-y-2 max-h-[480px] overflow-y-auto pr-1",
					children: slides.map((s, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onClick: () => setActiveIdx(idx),
						className: `rounded-xl border p-3 cursor-pointer transition-colors ${idx === activeIdx ? "border-indigo-500 bg-indigo-500/10" : "border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 hover:border-indigo-400/50"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-[11px] text-slate-500 mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Slide ", idx + 1] }), slides.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: (e) => {
									e.stopPropagation();
									handleDeleteSlide(idx);
								},
								className: "text-rose-500 hover:text-rose-400 cursor-pointer",
								"aria-label": "Delete slide",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-semibold text-slate-900 dark:text-white truncate",
							children: s.title
						})]
					}, s.id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-9 space-y-4",
					children: activeSlide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `rounded-2xl border p-6 sm:p-10 min-h-[260px] flex flex-col justify-center ${themeStyle.bg} ${themeStyle.border}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `text-[11px] font-semibold uppercase tracking-widest mb-2 ${themeStyle.accent}`,
								children: [
									subject,
									" · Slide ",
									activeIdx + 1,
									" of ",
									slides.length
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: `font-display text-2xl sm:text-3xl font-bold mb-4 ${themeStyle.text}`,
								children: activeSlide.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: `list-disc pl-6 space-y-2 text-sm sm:text-base ${themeStyle.bullet}`,
								children: activeSlide.bullets.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: b }, i))
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-4 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-500 mb-1",
								children: "Slide Title"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: activeSlide.title,
								onChange: (e) => updateActiveSlide({ title: e.target.value }),
								className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-500 mb-1",
								children: "Bullet Points (one per line)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								rows: 4,
								value: activeSlide.bullets.join("\n"),
								onChange: (e) => updateActiveSlide({ bullets: e.target.value.split("\n").slice(0, 8) }),
								className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-500 mb-1",
								children: "Speaker Notes"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								rows: 2,
								value: activeSlide.speakerNotes,
								onChange: (e) => updateActiveSlide({ speakerNotes: e.target.value }),
								className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
							})] })
						]
					})] })
				})]
			}),
			savedDecks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2",
					children: "Saved Presentations"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: savedDecks.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setDeckName(d.name);
							setSubject(d.subject);
							setTheme(d.theme);
							setSlides(d.slides);
							setActiveIdx(0);
						},
						className: "rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:border-indigo-500 cursor-pointer",
						children: [
							d.name,
							" (",
							d.slides.length,
							" slides)"
						]
					}, d.id))
				})]
			})
		]
	});
};
// src/components/studios/UniversalAiStudio.tsx
var UniversalAiStudio = ({ profile, preset, onSaveToNotes }) => {
	const [topic, setTopic] = (0, import_react.useState)("");
	const [extraInstructions, setExtraInstructions] = (0, import_react.useState)("");
	const [difficulty, setDifficulty] = (0, import_react.useState)("standard");
	const [language, setLanguage] = (0, import_react.useState)(profile.preferredLanguage || "English");
	const [output, setOutput] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [savedNotice, setSavedNotice] = (0, import_react.useState)(false);
	const handleGenerate = async (overrideTopic) => {
		const activeTopic = (overrideTopic ?? topic).trim();
		if (!activeTopic) {
			setError("Enter a topic, chapter, or prompt first.");
			return;
		}
		if (overrideTopic) setTopic(overrideTopic);
		setLoading(true);
		setError(null);
		setSavedNotice(false);
		try {
			const prompt = [
				preset.promptPrefix,
				`Topic / Request: ${activeTopic}`,
				`Student Context: ${profile.board}, Class ${profile.classLevel}, Role: ${profile.role}, Difficulty: ${difficulty}.`,
				`Language: Respond clearly in ${language}.`,
				extraInstructions.trim() ? `Extra Instructions: ${extraInstructions.trim()}` : "",
				"Format clearly with headings, bullet points, worked examples, and key takeaways. Never invent official exam dates or fake textbook page numbers."
			].filter(Boolean).join("\n");
			const res = await fetch("/api/ai/tutor", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					message: prompt,
					board: profile.board,
					classLevel: profile.classLevel,
					language,
					mode: difficulty === "simple" ? "simple" : difficulty === "advanced" ? "exam" : "socratic",
					aiEngine: getSavedAiEngine()
				})
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok || !data.reply) throw new Error(data.error || "Could not generate studio output right now. Check your internet connection.");
			setOutput(data.reply);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to reach AI studio service.");
		} finally {
			setLoading(false);
		}
	};
	const handleCopy = async () => {
		if (!output) return;
		try {
			await navigator.clipboard.writeText(output);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1800);
		} catch {}
	};
	const handleDownload = () => {
		if (!output) return;
		const blob = new Blob([`# ${preset.title}\nTopic: ${topic}\n\n${output}`], { type: "text/markdown;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${preset.id}-${(topic || "study-sheet").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.md`;
		a.click();
		URL.revokeObjectURL(url);
	};
	const handleSave = async () => {
		if (!output) return;
		const noteType = preset.id.includes("formula") ? "formula" : preset.id.includes("worksheet") || preset.id.includes("paper") ? "paper" : preset.id.includes("revision") ? "summary" : "note";
		await onSaveToNotes({
			id: `studio_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			uid: profile.uid,
			title: `${preset.title}: ${topic.slice(0, 60) || "Session"}`,
			subject: preset.defaultSubject || profile.subjects[0] || "General",
			chapter: preset.modeLabel,
			type: noteType,
			content: output
		});
		setSavedNotice(true);
		window.setTimeout(() => setSavedNotice(false), 2500);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ss-glass-panel rounded-2xl p-5 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-500",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }),
								" ",
								preset.modeLabel
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5",
							children: preset.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: preset.subtitle
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] font-medium text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1",
						children: "Requires internet · Saves to My Notes"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5",
							children: "Topic, Chapter, or Prompt"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: topic,
							onChange: (e) => setTopic(e.target.value),
							placeholder: preset.placeholder,
							className: "w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-white"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5",
							children: "Level"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: difficulty,
							onChange: (e) => setDifficulty(e.target.value),
							className: "w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs text-slate-900 dark:text-white",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "simple",
									children: "Simple"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "standard",
									children: "Standard"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "advanced",
									children: "Exam / Deep"
								})
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5",
							children: "Language"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: language,
							onChange: (e) => setLanguage(e.target.value),
							className: "w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs text-slate-900 dark:text-white",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "English",
									children: "English"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Telugu",
									children: "Telugu"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Hindi",
									children: "Hindi"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Tamil",
									children: "Tamil"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Kannada",
									children: "Kannada"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Marathi",
									children: "Marathi"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Bengali",
									children: "Bengali"
								})
							]
						})] })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5",
					children: "Optional Details (word count, marks, format, or question count)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: extraInstructions,
					onChange: (e) => setExtraInstructions(e.target.value),
					rows: 2,
					placeholder: "e.g., Include 5 practice questions with answers, or keep suitable for a 10-minute revision...",
					className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: preset.quickTopics.map((qt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: loading,
						onClick: () => void handleGenerate(qt),
						className: "min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer touch-manipulation select-none active:scale-[0.98]",
						children: qt
					}, qt))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: loading,
						onClick: () => void handleGenerate(),
						className: "min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl ss-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer touch-manipulation disabled:opacity-60",
						children: [loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), loading ? "Generating..." : "Generate with AI"]
					}), error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-rose-600 dark:text-rose-300",
						children: error
					})]
				})
			]
		}), output && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ss-glass-panel rounded-2xl p-5 space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-display text-sm font-bold text-slate-900 dark:text-white",
					children: ["Generated Output — ", topic]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 no-print",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void handleSave(),
							className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer touch-manipulation",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePlus2, { className: "w-3.5 h-3.5" }), savedNotice ? "Saved to Notes!" : "Save to My Notes"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void handleCopy(),
							className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer touch-manipulation",
							children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-emerald-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" }), copied ? "Copied" : "Copy"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleDownload,
							className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer touch-manipulation",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Download"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => window.print(),
							className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer touch-manipulation",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), "Print / PDF"]
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "prose prose-sm dark:prose-invert max-w-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: output })
			})]
		})]
	});
};
// src/lib/notebookService.ts
var NOTEBOOKS_STORAGE_PREFIX = "ss_ai_notebooks_v1_";
var AUDIO_CACHE_DB_NAME = "StudySphereStudioAudioDB";
var AUDIO_CACHE_STORE = "audio_overviews";
function safeSlug(raw, maxLen = 36) {
	return raw.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, maxLen) || "item";
}
function buildChapterNotebookId(board, classLevel, subject, chapterId) {
	return `nb_${safeSlug(board, 16)}_${safeSlug(classLevel, 6)}_${safeSlug(subject, 24)}_${safeSlug(chapterId, 48)}`.slice(0, 120);
}
function buildOfficialSyllabusSourceText(syllabus, unitTitle, chapter) {
	const lines = [
		`Official Syllabus & Textbook Record`,
		`Board: ${syllabus.board} | Class: ${syllabus.classLevel} | Academic Year: ${syllabus.academicYear}`,
		`Subject: ${syllabus.subject}${syllabus.subjectCode ? ` (${syllabus.subjectCode})` : ""}`,
		`Textbook: ${syllabus.textbookName}`,
		`Attribution: ${syllabus.sourceAttribution}`,
		`Unit: ${unitTitle}`,
		`Chapter: ${chapter.title}${chapter.textbookRef ? ` (${chapter.textbookRef})` : ""}`,
		"",
		"Topics & Core Concepts:"
	];
	chapter.topics.forEach((topic, idx) => {
		lines.push(`${idx + 1}. ${topic.title}`);
		if (topic.concepts && topic.concepts.length > 0) lines.push(`   Key Concepts: ${topic.concepts.join("; ")}`);
	});
	const chLower = `${chapter.title} ${chapter.topics.map((t) => `${t.title} ${t.concepts.join(" ")}`).join(" ")}`.toLowerCase();
	const matchingFormulas = FORMULA_LIBRARY.filter((f) => {
		if (!(f.subject.toLowerCase() === syllabus.subject.toLowerCase() || syllabus.subject.toLowerCase().includes("science") && [
			"science",
			"physics",
			"chemistry",
			"biology"
		].includes(f.subject.toLowerCase()))) return false;
		return f.topic.toLowerCase().split(/\W+/).filter((w) => w.length >= 4).some((w) => chLower.includes(w));
	});
	if (matchingFormulas.length > 0) {
		lines.push("", "Verified Core Formulas & Principles:");
		matchingFormulas.forEach((f) => {
			lines.push(`- ${f.topic}: ${f.formula} — ${f.meaning}`);
		});
	}
	return lines.join("\n");
}
function buildInitialChapterNotebook(profile, syllabus, unitTitle, chapter, existing) {
	const id = buildChapterNotebookId(syllabus.board || profile.board, syllabus.classLevel || profile.classLevel, syllabus.subject, chapter.id);
	const now = Date.now();
	if (existing) return {
		...existing,
		topics: chapter.topics,
		textbookRef: chapter.textbookRef || existing.textbookRef,
		textbookName: syllabus.textbookName || existing.textbookName,
		sourceAttribution: syllabus.sourceAttribution || existing.sourceAttribution,
		lastOpenedAtMs: now
	};
	return {
		id,
		uid: profile.uid,
		board: syllabus.board || profile.board,
		classLevel: syllabus.classLevel || profile.classLevel,
		subject: syllabus.subject,
		unitTitle,
		chapterId: chapter.id,
		chapterTitle: chapter.title,
		textbookRef: chapter.textbookRef,
		textbookName: syllabus.textbookName,
		sourceAttribution: syllabus.sourceAttribution,
		topics: chapter.topics,
		additionalSources: [],
		personalNotes: [],
		chatMessages: [],
		lastOpenedAtMs: now,
		createdAtMs: now,
		updatedAtMs: now
	};
}
function buildSourcesPayloadForNotebook(notebook, syllabus, chapter) {
	const officialText = syllabus && chapter ? buildOfficialSyllabusSourceText(syllabus, notebook.unitTitle, chapter) : [
		`Subject: ${notebook.subject} | Class ${notebook.classLevel} (${notebook.board})`,
		`Textbook: ${notebook.textbookName}`,
		`Unit: ${notebook.unitTitle} | Chapter: ${notebook.chapterTitle} (${notebook.textbookRef || "Official Chapter"})`,
		...notebook.topics.map((t, idx) => `${idx + 1}. ${t.title}: ${(t.concepts || []).join(", ")}`)
	].join("\n");
	const sources = [{
		id: `official_${notebook.chapterId}`,
		kind: "textbook",
		origin: "official_syllabus",
		title: `${notebook.chapterTitle} (${notebook.textbookName})`,
		textContent: officialText,
		textbookRef: notebook.textbookRef || notebook.unitTitle,
		enabled: true
	}];
	for (const src of notebook.additionalSources) {
		if (!src.enabled || !src.textContent.trim()) continue;
		sources.push({
			id: src.id,
			kind: src.kind,
			origin: src.origin || "supplementary_upload",
			title: src.title,
			textContent: src.textContent,
			textbookRef: src.textbookRef || src.url || "Uploaded Source",
			url: src.url,
			enabled: true
		});
	}
	for (const note of notebook.personalNotes) {
		if (!note.content.trim()) continue;
		sources.push({
			id: `pnote_${note.id}`,
			kind: "note",
			origin: "personal_note",
			title: note.title || "Personal Study Note",
			textContent: note.content,
			textbookRef: "Personal Note",
			enabled: true
		});
	}
	return sources;
}
function loadLocalNotebooks(uid) {
	if (!uid || typeof localStorage === "undefined") return [];
	try {
		const raw = localStorage.getItem(`${NOTEBOOKS_STORAGE_PREFIX}${uid}`);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
function saveLocalNotebooks(uid, list) {
	if (!uid || typeof localStorage === "undefined") return;
	try {
		const trimmed = [...list].sort((a, b) => (b.lastOpenedAtMs || 0) - (a.lastOpenedAtMs || 0)).slice(0, 60);
		localStorage.setItem(`${NOTEBOOKS_STORAGE_PREFIX}${uid}`, JSON.stringify(trimmed));
	} catch {}
}
function sanitizeNotebookForFirestore(nb, uid) {
	const safeSources = (nb.additionalSources || []).slice(0, 16).map((s) => ({
		id: String(s.id).slice(0, 80),
		kind: s.kind,
		origin: s.origin === "official_syllabus" || s.origin === "personal_note" ? s.origin : "supplementary_upload",
		title: String(s.title || "Source").slice(0, 160),
		textContent: String(s.textContent || "").slice(0, 2e4),
		...s.url ? { url: String(s.url).slice(0, 500) } : {},
		...s.textbookRef ? { textbookRef: String(s.textbookRef).slice(0, 120) } : {},
		...typeof s.pageCount === "number" ? { pageCount: Math.max(0, Math.round(s.pageCount)) } : {},
		enabled: Boolean(s.enabled),
		addedAtMs: Math.max(0, Math.round(s.addedAtMs || Date.now()))
	}));
	const safeNotes = (nb.personalNotes || []).slice(0, 50).map((n) => ({
		id: String(n.id).slice(0, 80),
		title: String(n.title || "Note").slice(0, 160),
		content: String(n.content || "").slice(0, 8e3),
		...n.sourceMessageId ? { sourceMessageId: String(n.sourceMessageId).slice(0, 80) } : {},
		...n.bookmarkedExplanation !== void 0 ? { bookmarkedExplanation: Boolean(n.bookmarkedExplanation) } : {},
		createdAtMs: Math.max(0, Math.round(n.createdAtMs || Date.now())),
		updatedAtMs: Math.max(0, Math.round(n.updatedAtMs || Date.now()))
	}));
	const safeMessages = (nb.chatMessages || []).slice(-60).map((m) => ({
		id: String(m.id).slice(0, 80),
		role: m.role === "user" ? "user" : "model",
		text: String(m.text || "").slice(0, 8e3),
		...m.depth ? { depth: m.depth } : {},
		...m.detailLevel ? { detailLevel: m.detailLevel } : {},
		...Array.isArray(m.citations) ? { citations: m.citations.slice(0, 6) } : {},
		...Array.isArray(m.followUpSuggestions) ? { followUpSuggestions: m.followUpSuggestions.slice(0, 4).map((x) => String(x).slice(0, 220)) } : {},
		...m.bookmarked !== void 0 ? { bookmarked: Boolean(m.bookmarked) } : {},
		timestamp: String(m.timestamp || (/* @__PURE__ */ new Date()).toISOString()).slice(0, 40)
	}));
	const payload = {
		id: nb.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120),
		uid,
		board: String(nb.board || "CBSE").slice(0, 48),
		classLevel: nb.classLevel,
		subject: String(nb.subject || "Science").slice(0, 64),
		unitTitle: String(nb.unitTitle || "Unit").slice(0, 160),
		chapterId: String(nb.chapterId || "ch").slice(0, 80),
		chapterTitle: String(nb.chapterTitle || "Chapter").slice(0, 180),
		...nb.textbookRef ? { textbookRef: String(nb.textbookRef).slice(0, 120) } : {},
		textbookName: String(nb.textbookName || "NCERT").slice(0, 160),
		sourceAttribution: String(nb.sourceAttribution || "Official Curriculum").slice(0, 220),
		topics: (nb.topics || []).slice(0, 25),
		additionalSources: safeSources,
		personalNotes: safeNotes,
		chatMessages: safeMessages,
		lastOpenedAtMs: Math.max(0, Math.round(nb.lastOpenedAtMs || Date.now())),
		createdAtMs: Math.max(0, Math.round(nb.createdAtMs || Date.now())),
		updatedAtMs: Math.max(0, Math.round(nb.updatedAtMs || Date.now())),
		updatedAt: serverTimestamp()
	};
	if (nb.studyGuide) payload.studyGuide = nb.studyGuide;
	if (nb.audioOverviewMeta) payload.audioOverviewMeta = nb.audioOverviewMeta;
	if (nb.mindMap) payload.mindMap = nb.mindMap;
	if (nb.flashcards) payload.flashcards = nb.flashcards.slice(0, 35);
	if (nb.lastQuizQuestions) payload.lastQuizQuestions = nb.lastQuizQuestions.slice(0, 25);
	if (nb.lastQuizAttempt) payload.lastQuizAttempt = nb.lastQuizAttempt;
	if (nb.presentation) payload.presentation = nb.presentation;
	if (nb.researchTools) payload.researchTools = nb.researchTools;
	return payload;
}
async function loadUserNotebooksFromStore(uid) {
	const path = `users/${uid}/aiNotebooks`;
	try {
		const q = query(collection(db, "users", uid, "aiNotebooks"), where("uid", "==", uid));
		return (await getDocs(q)).docs.map((d) => d.data()).sort((a, b) => (b.lastOpenedAtMs || 0) - (a.lastOpenedAtMs || 0));
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, path);
	}
}
async function saveUserNotebookToStore(uid, notebook) {
	const safeId = notebook.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
	const path = `users/${uid}/aiNotebooks/${safeId}`;
	const docRef = doc(db, "users", uid, "aiNotebooks", safeId);
	try {
		const cleanPayload = sanitizeNotebookForFirestore(notebook, uid);
		const { id: _id, uid: _uid, board: _board, classLevel: _classLevel, subject: _subject, unitTitle: _unitTitle, chapterId: _chapterId, chapterTitle: _chapterTitle, createdAtMs: _createdAtMs, ...mutableFields } = cleanPayload;
		try {
			await updateDoc(docRef, mutableFields);
		} catch (updateErr) {
			const msg = updateErr instanceof Error ? updateErr.message.toLowerCase() : "";
			if (msg.includes("not-found") || msg.includes("no document to update")) {
				await setDoc(docRef, {
					...cleanPayload,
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
function openAudioDb() {
	if (typeof indexedDB === "undefined") return Promise.resolve(null);
	return new Promise((resolve) => {
		try {
			const req = indexedDB.open(AUDIO_CACHE_DB_NAME, 1);
			req.onupgradeneeded = () => {
				const dbInst = req.result;
				if (!dbInst.objectStoreNames.contains(AUDIO_CACHE_STORE)) dbInst.createObjectStore(AUDIO_CACHE_STORE, { keyPath: "id" });
			};
			req.onsuccess = () => resolve(req.result);
			req.onerror = () => resolve(null);
		} catch {
			resolve(null);
		}
	});
}
async function saveCachedPodcastAudio(cacheKey, audioBase64, mimeType) {
	const dbInst = await openAudioDb();
	if (!dbInst) return;
	try {
		await new Promise((resolve) => {
			const tx = dbInst.transaction(AUDIO_CACHE_STORE, "readwrite");
			tx.objectStore(AUDIO_CACHE_STORE).put({
				id: cacheKey,
				audioBase64,
				mimeType,
				savedAtMs: Date.now()
			});
			tx.oncomplete = () => resolve();
			tx.onerror = () => resolve();
		});
	} catch {}
}
async function loadCachedPodcastAudio(cacheKey) {
	const dbInst = await openAudioDb();
	if (!dbInst) return null;
	try {
		return await new Promise((resolve) => {
			const req = dbInst.transaction(AUDIO_CACHE_STORE, "readonly").objectStore(AUDIO_CACHE_STORE).get(cacheKey);
			req.onsuccess = () => {
				const val = req.result;
				if (val?.audioBase64) resolve({
					audioBase64: val.audioBase64,
					mimeType: val.mimeType || "audio/wav"
				});
				else resolve(null);
			};
			req.onerror = () => resolve(null);
		});
	} catch {
		return null;
	}
}
// src/lib/learningTwinService.ts
function addDaysToIso(baseIso, offsetDays) {
	const d = /* @__PURE__ */ new Date(`${baseIso}T12:00:00Z`);
	d.setUTCDate(d.getUTCDate() + offsetDays);
	return d.toISOString().slice(0, 10);
}
function computeLearningTwinSnapshot(params) {
	const { profile, syllabi, progressMap, exams, upcomingExams, studyPlans, notes, mistakeVault, notebooks } = params;
	const targetPct = profile.targetPercentage || 95;
	const masteryAnalysis = computeSubjectMasteryAnalysis(syllabi, progressMap, exams, studyPlans, notes, targetPct);
	const todayIso = getLocalDateStr();
	const activeMistakes = mistakeVault.filter((m) => m.status === "active");
	const clearedMistakes = mistakeVault.filter((m) => m.status === "cleared");
	const globalStrong = [];
	const globalWeak = [];
	const calendarItems = [];
	const subjectInsights = syllabi.map((syl) => {
		const subjMastery = masteryAnalysis.subjects.find((s) => s.subject === syl.subject);
		const subjMistakes = activeMistakes.filter((m) => m.subject.toLowerCase() === syl.subject.toLowerCase());
		const allChapters = syl.units.flatMap((u) => u.chapters.map((ch) => ({
			unitTitle: u.title,
			ch
		})));
		const strongConcepts = [];
		const weakConcepts = [];
		for (const { ch } of allChapters) {
			const p = progressMap[ch.id];
			if (p?.isWeak || p && p.understandingScore < 60) {
				weakConcepts.push(ch.title);
				if (globalWeak.length < 10) globalWeak.push(`${syl.subject}: ${ch.title}`);
			} else if (p?.completed && (p.understandingScore ?? 0) >= 75) {
				strongConcepts.push(ch.title);
				if (globalStrong.length < 10) globalStrong.push(`${syl.subject}: ${ch.title}`);
			}
		}
		for (const m of subjMistakes.slice(0, 4)) {
			const label = `${m.chapter}`;
			if (!weakConcepts.includes(label)) weakConcepts.push(label);
			if (globalWeak.length < 10 && !globalWeak.includes(`${syl.subject}: ${label}`)) globalWeak.push(`${syl.subject}: ${label}`);
		}
		const masteryScore = subjMastery?.readinessPct ?? 0;
		const status = masteryScore >= 75 && subjMistakes.length === 0 ? "strong" : masteryScore < 55 || subjMistakes.length >= 2 ? "needs_boost" : "steady";
		const recommendedDepth = masteryScore >= 78 ? "advanced" : masteryScore >= 48 ? "intermediate" : "beginner";
		const prioritizedChapter = [...allChapters].sort((a, b) => {
			const ap = progressMap[a.ch.id];
			const bp = progressMap[b.ch.id];
			return (ap?.isWeak ? -30 : 0) + (ap?.completed ? 25 : 0) + (ap?.understandingScore ?? 50) - ((bp?.isWeak ? -30 : 0) + (bp?.completed ? 25 : 0) + (bp?.understandingScore ?? 50));
		})[0];
		const nearestExam = upcomingExams.filter((e) => e.subject.toLowerCase() === syl.subject.toLowerCase()).sort((a, b) => a.examDate.localeCompare(b.examDate))[0];
		const daysUntilExam = nearestExam ? Math.max(0, Math.round((Date.parse(`${nearestExam.examDate}T00:00:00Z`) - Date.parse(`${todayIso}T00:00:00Z`)) / 864e5)) : void 0;
		const targetRevChapters = allChapters.filter(({ ch }) => {
			const p = progressMap[ch.id];
			return p?.isWeak || p && p.understandingScore < 70 || subjMistakes.some((m) => m.chapter.toLowerCase() === ch.title.toLowerCase()) || nearestExam?.syllabusChapters.includes(ch.title);
		}).slice(0, 2);
		(targetRevChapters.length > 0 ? targetRevChapters : prioritizedChapter ? [prioritizedChapter] : []).forEach(({ ch }, idx) => {
			const hasMistake = subjMistakes.some((m) => m.chapter.toLowerCase() === ch.title.toLowerCase());
			const isUrgentExam = typeof daysUntilExam === "number" && daysUntilExam <= 10;
			const offsetDays = hasMistake || isUrgentExam ? idx : idx * 2 + 1;
			const intervalLabel = hasMistake ? "24h Error Reset" : isUrgentExam ? "Exam Countdown" : idx === 0 ? "3-Day Spaced Recall" : "7-Day Retention";
			calendarItems.push({
				id: `rev_${syl.subject}_${ch.id}_${offsetDays}`.replace(/[^a-zA-Z0-9_-]/g, "_"),
				date: addDaysToIso(todayIso, offsetDays),
				subject: syl.subject,
				chapterTitle: ch.title,
				chapterId: ch.id,
				reason: hasMistake ? "Recurring mistake in quiz/exam — quick AI Notebook recap + practice recommended" : isUrgentExam ? `Upcoming ${nearestExam?.examName || "exam"} in ${daysUntilExam}d` : "Spaced repetition review to lock long-term retention",
				priority: hasMistake || isUrgentExam ? "high" : status === "needs_boost" ? "medium" : "normal",
				durationMinutes: hasMistake || status === "needs_boost" ? 35 : 25,
				intervalLabel,
				examProximityDays: daysUntilExam
			});
		});
		return {
			subject: syl.subject,
			masteryScore,
			status,
			recommendedDepth,
			strongConcepts: strongConcepts.slice(0, 5),
			weakConcepts: weakConcepts.slice(0, 5),
			activeMistakesCount: subjMistakes.length,
			suggestedNextChapter: prioritizedChapter ? {
				chapterId: prioritizedChapter.ch.id,
				chapterTitle: prioritizedChapter.ch.title,
				unitTitle: prioritizedChapter.unitTitle,
				reason: subjMistakes.length > 0 ? "Active mistakes need concept fix" : progressMap[prioritizedChapter.ch.id]?.isWeak ? "Marked as weak chapter" : "Next uncompleted syllabus priority"
			} : void 0
		};
	});
	const overallMasteryPct = subjectInsights.length > 0 ? Math.round(subjectInsights.reduce((acc, s) => acc + s.masteryScore, 0) / subjectInsights.length) : 0;
	const recommendedDepth = overallMasteryPct >= 78 ? "advanced" : overallMasteryPct >= 48 ? "intermediate" : "beginner";
	const evaluatedCount = exams.filter((e) => typeof e.percentage === "number").length;
	const learningVelocityLabel = (profile.streakDays || 0) >= 7 && evaluatedCount >= 3 ? "High Momentum Scholar" : (profile.streakDays || 0) >= 2 || notebooks.length >= 2 ? "Consistent Builder" : "Getting Started";
	const topWeakSubj = [...subjectInsights].sort((a, b) => a.masteryScore - b.masteryScore)[0];
	const adaptiveTeacherBrief = activeMistakes.length > 0 ? `Focus first on clearing ${activeMistakes.length} active mistake${activeMistakes.length > 1 ? "s" : ""}${topWeakSubj ? ` starting with ${topWeakSubj.subject}` : ""}. Your AI explanations are tuned to ${recommendedDepth} clarity.` : topWeakSubj && topWeakSubj.suggestedNextChapter ? `Your fastest score gain right now is mastering "${topWeakSubj.suggestedNextChapter.chapterTitle}" in ${topWeakSubj.subject} at ${topWeakSubj.recommendedDepth} depth.` : `You are pacing smoothly at ${overallMasteryPct}% overall syllabus readiness towards your ${targetPct}% board target.`;
	calendarItems.sort((a, b) => {
		const pOrder = {
			high: 0,
			medium: 1,
			normal: 2
		};
		if (a.date !== b.date) return a.date.localeCompare(b.date);
		return pOrder[a.priority] - pOrder[b.priority];
	});
	return {
		overallMasteryPct,
		learningVelocityLabel,
		recommendedDepth,
		strongConcepts: globalStrong,
		weakConcepts: globalWeak,
		activeMistakeCount: activeMistakes.length,
		clearedMistakeCount: clearedMistakes.length,
		notebooksActiveCount: notebooks.filter((n) => n.chatMessages.length > 0 || n.personalNotes.length > 0 || n.additionalSources.length > 0 || Boolean(n.studyGuide) || Boolean(n.mindMap) || Boolean(n.flashcards?.length) || Boolean(n.presentation)).length,
		subjectInsights,
		smartRevisionCalendar: calendarItems.slice(0, 14),
		adaptiveTeacherBrief
	};
}
// src/components/studio/LearningTwinPanel.tsx
var LearningTwinPanel = ({ profile, syllabi, progressMap, exams, upcomingExams, studyPlans, notes, mistakeVault, notebooks, onOpenChapterNotebook, onSyncRevisionCalendarToPlanner, onNavigate }) => {
	const [syncingCalendar, setSyncingCalendar] = (0, import_react.useState)(false);
	const [calendarSyncedMsg, setCalendarSyncedMsg] = (0, import_react.useState)(null);
	const twin = (0, import_react.useMemo)(() => computeLearningTwinSnapshot({
		profile,
		syllabi,
		progressMap,
		exams,
		upcomingExams,
		studyPlans,
		notes,
		mistakeVault,
		notebooks
	}), [
		profile,
		syllabi,
		progressMap,
		exams,
		upcomingExams,
		studyPlans,
		notes,
		mistakeVault,
		notebooks
	]);
	const handleSyncCalendar = async () => {
		if (twin.smartRevisionCalendar.length === 0) return;
		setSyncingCalendar(true);
		setCalendarSyncedMsg(null);
		try {
			const existingKeys = new Set(studyPlans.map((p) => `${p.date}|${p.subject}|${p.chapterTitle}`.toLowerCase()));
			const newTasks = twin.smartRevisionCalendar.filter((item) => !existingKeys.has(`${item.date}|${item.subject}|${item.chapterTitle}`.toLowerCase())).slice(0, 8).map((item, idx) => ({
				id: `twin_rev_${Date.now()}_${idx}`,
				uid: profile.uid,
				date: item.date,
				startTime: idx % 2 === 0 ? "17:30" : "19:15",
				durationMinutes: item.durationMinutes,
				subject: item.subject,
				chapterTitle: `${item.chapterTitle} (${item.intervalLabel})`,
				taskType: "revision",
				completed: false,
				source: "ai"
			}));
			if (newTasks.length === 0) setCalendarSyncedMsg("All Smart Revision slots are already scheduled in your Study Planner.");
			else {
				await onSyncRevisionCalendarToPlanner(newTasks);
				setCalendarSyncedMsg(`Added ${newTasks.length} spaced-repetition revision sessions to your Study Planner.`);
			}
		} finally {
			setSyncingCalendar(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-2xl border border-indigo-500/35 bg-gradient-to-br from-indigo-600/12 via-sky-500/8 to-emerald-500/8 p-5 space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col md:flex-row md:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brain, { className: "w-4 h-4" }), "Personal AI Learning Twin · Adaptive Intelligence"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-lg sm:text-xl font-bold text-slate-900 dark:text-white",
							children: [
								profile.displayName,
								"'s Real-Time Learning Profile (",
								twin.overallMasteryPct,
								"% Mastery)"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs sm:text-sm text-slate-700 dark:text-slate-300 max-w-3xl",
							children: twin.adaptiveTeacherBrief
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => downloadLearningTwinReportPdf({
							overallMasteryPct: twin.overallMasteryPct,
							learningVelocityLabel: twin.learningVelocityLabel,
							adaptiveTeacherBrief: twin.adaptiveTeacherBrief,
							activeMistakeCount: twin.activeMistakeCount,
							clearedMistakeCount: twin.clearedMistakeCount,
							strongConcepts: twin.strongConcepts,
							weakConcepts: twin.weakConcepts,
							subjectInsights: twin.subjectInsights,
							revisionSchedule: twin.smartRevisionCalendar
						}, profile),
						className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3.5 py-2 text-xs font-semibold hover:opacity-90 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Download Learning Report PDF"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onNavigate("revision"),
						className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200 px-3.5 py-2 text-xs font-semibold hover:bg-amber-500/20 cursor-pointer",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-3.5 h-3.5" }),
							"Mistake Notebook (",
							twin.activeMistakeCount,
							")"
						]
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-slate-500 dark:text-slate-400",
								children: "Overall Readiness"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5",
								children: [twin.overallMasteryPct, "%"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] text-indigo-600 dark:text-indigo-300 font-medium",
								children: [
									"Goal: ",
									profile.targetPercentage || 95,
									"%+"
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-slate-500 dark:text-slate-400",
								children: "Adaptive AI Depth"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-lg font-bold text-slate-900 dark:text-white capitalize mt-0.5",
								children: twin.recommendedDepth
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-emerald-600 dark:text-emerald-300 font-medium",
								children: "Auto-tuned for your scores"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-slate-500 dark:text-slate-400",
								children: "Mistake Resolution"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5",
								children: [
									twin.clearedMistakeCount,
									" Cleared · ",
									twin.activeMistakeCount,
									" Active"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-amber-600 dark:text-amber-300 font-medium",
								children: "Synced across Exams & Studio"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-slate-500 dark:text-slate-400",
								children: "Learning Velocity"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-lg font-bold text-slate-900 dark:text-white mt-0.5 truncate",
								children: twin.learningVelocityLabel
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] text-sky-600 dark:text-sky-300 font-medium",
								children: [twin.notebooksActiveCount, " Active AI Notebooks"]
							})
						]
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 lg:grid-cols-12 gap-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/75 p-4 sm:p-5 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
						className: "text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-4 h-4 text-indigo-500" }), "Subject Mastery & Adaptive Recommendations"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[11px] text-slate-500 dark:text-slate-400",
						children: [twin.subjectInsights.length, " subjects tracked"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2.5 max-h-[420px] overflow-y-auto pr-1",
					children: twin.subjectInsights.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-xs sm:text-sm text-slate-900 dark:text-white",
											children: sub.subject
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${sub.status === "strong" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : sub.status === "needs_boost" ? "bg-rose-500/15 text-rose-700 dark:text-rose-300" : "bg-sky-500/15 text-sky-700 dark:text-sky-300"}`,
											children: sub.status === "strong" ? "Strong" : sub.status === "needs_boost" ? "Needs Boost" : "Steady"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] text-slate-500 dark:text-slate-400 capitalize",
											children: ["Depth: ", sub.recommendedDepth]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-bold tabular-nums text-slate-900 dark:text-white",
									children: [sub.masteryScore, "%"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `h-full rounded-full ${sub.status === "strong" ? "bg-emerald-500" : sub.status === "needs_boost" ? "bg-amber-500" : "bg-indigo-500"}`,
									style: { width: `${Math.max(4, sub.masteryScore)}%` }
								})
							}),
							sub.suggestedNextChapter && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 pt-1 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-slate-600 dark:text-slate-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "w-3.5 h-3.5 inline mr-1 text-indigo-500" }),
										"Next: ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: sub.suggestedNextChapter.chapterTitle }),
										" (",
										sub.suggestedNextChapter.reason,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => onOpenChapterNotebook(sub.subject, sub.suggestedNextChapter.chapterId),
									className: "inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3 h-3" }),
										"Open Notebook",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3 h-3" })
									]
								})]
							})
						]
					}, sub.subject))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "lg:col-span-5 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/75 p-4 sm:p-5 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 text-emerald-500" }), "Smart Spaced Revision Calendar"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: syncingCalendar || twin.smartRevisionCalendar.length === 0,
								onClick: () => void handleSyncCalendar(),
								className: "inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3 h-3 ${syncingCalendar ? "animate-spin" : ""}` }), "Sync to Study Planner"]
							})]
						}),
						calendarSyncedMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-700 dark:text-emerald-300",
							children: calendarSyncedMsg
						}),
						twin.smartRevisionCalendar.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: "Complete a chapter quiz or add upcoming exams to populate automatic spaced revision dates."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2 max-h-[260px] overflow-y-auto pr-1",
							children: twin.smartRevisionCalendar.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-2.5 flex items-start justify-between gap-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 space-y-0.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/12 text-indigo-700 dark:text-indigo-300",
												children: item.date
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `text-[10px] font-semibold px-1.5 py-0.5 rounded ${item.priority === "high" ? "bg-rose-500/15 text-rose-700 dark:text-rose-300" : "bg-sky-500/15 text-sky-700 dark:text-sky-300"}`,
												children: item.intervalLabel
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-semibold text-slate-900 dark:text-white truncate",
											children: [
												item.subject,
												": ",
												item.chapterTitle
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] text-slate-500 dark:text-slate-400",
											children: [
												item.reason,
												" (",
												item.durationMinutes,
												" min)"
											]
										})
									]
								}), item.chapterId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onOpenChapterNotebook(item.subject, item.chapterId),
									className: "shrink-0 rounded-lg border border-indigo-500/40 px-2 py-1 text-[10px] font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/10 cursor-pointer",
									children: "Study"
								})]
							}, item.id))
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/75 p-4 space-y-2.5 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-bold text-slate-900 dark:text-white flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "w-4 h-4 text-amber-500" }), "Concept Strengths vs Focus Priorities"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 mb-1 flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }),
								"Strong Mastered Chapters (",
								twin.strongConcepts.length,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-slate-600 dark:text-slate-300",
							children: twin.strongConcepts.length > 0 ? twin.strongConcepts.join(" · ") : "Complete chapters with 75%+ clarity to highlight your strongest topics."
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-2 border-t border-slate-200 dark:border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] font-semibold text-rose-700 dark:text-rose-300 mb-1 flex items-center gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }),
									"Priority Focus Concepts (",
									twin.weakConcepts.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-600 dark:text-slate-300",
								children: twin.weakConcepts.length > 0 ? twin.weakConcepts.join(" · ") : "No weak concepts flagged right now — keep challenging yourself with HOTS quizzes!"
							})]
						})
					]
				})]
			})]
		})]
	});
};
// src/lib/lessonVideoExporter.ts
function wrapCanvasText(ctx, text, maxWidth) {
	const words = text.replace(/\$/g, "").split(/\s+/).filter(Boolean);
	const lines = [];
	let line = "";
	for (const w of words) {
		const candidate = line ? `${line} ${w}` : w;
		if (ctx.measureText(candidate).width <= maxWidth) line = candidate;
		else {
			if (line) lines.push(line);
			line = w;
		}
	}
	if (line) lines.push(line);
	return lines;
}
function drawHdDiagram(ctx, domain, visualType, labels, progress, meta) {
	const sx = 54;
	const sy = 158;
	const sw = 544;
	const sh = 382;
	const cx = 326;
	const cy = 335;
	const phase = progress * Math.PI * 2;
	ctx.save();
	const stageBg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 320);
	stageBg.addColorStop(0, domain === "history" ? "#241B35" : "#12214A");
	stageBg.addColorStop(1, "#080F24");
	ctx.fillStyle = stageBg;
	ctx.strokeStyle = "rgba(99, 102, 241, 0.45)";
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.roundRect(sx, sy, sw, sh, 20);
	ctx.fill();
	ctx.stroke();
	drawSubjectVisualStage({
		domain,
		visualType,
		labels,
		phase,
		sx,
		sy,
		sw,
		sh: 330,
		keyFigure: meta.keyFigure,
		isAiReconstruction: meta.isAiReconstruction,
		equation: meta.equation,
		actors: meta.actors,
		characterAction: meta.characterAction,
		cameraShot: meta.cameraShot,
		settingBackdrop: meta.settingBackdrop,
		showLabels: true
	}, ctx);
	ctx.textAlign = "center";
	ctx.font = "600 14px system-ui, sans-serif";
	labels.slice(0, 3).forEach((lbl, idx) => {
		const lx = 150 + idx * 176;
		ctx.fillStyle = "rgba(30, 41, 59, 0.94)";
		ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
		ctx.lineWidth = 1;
		ctx.beginPath();
		ctx.roundRect(lx - 78, 494, 156, 32, 8);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#E2E8F0";
		ctx.fillText(lbl.slice(0, 18), lx, 515);
	});
	ctx.restore();
}
function playSoftSceneChime(ctx, destination) {
	try {
		const now = ctx.currentTime;
		[523.25, 659.25].forEach((freq, idx) => {
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(freq, now + idx * .08);
			gain.gain.setValueAtTime(.001, now + idx * .08);
			gain.gain.exponentialRampToValueAtTime(.06, now + idx * .08 + .03);
			gain.gain.exponentialRampToValueAtTime(1e-4, now + idx * .08 + .28);
			osc.connect(gain);
			gain.connect(destination);
			osc.start(now + idx * .08);
			osc.stop(now + idx * .08 + .3);
		});
	} catch {}
}
async function exportVideoLessonToWebM(lesson, options = {}) {
	if (typeof window === "undefined" || typeof MediaRecorder === "undefined") throw new Error("Video recording is not supported in this browser. Try Chrome, Edge, or Firefox.");
	const scenes = lesson.scenes || [];
	const speed = Math.min(1.5, Math.max(.65, options.playbackSpeed ?? .85));
	const language = options.language || "English";
	const voiceName = options.voiceName || "Kore";
	const resolvedDomain = detectSubjectDomain(options.subject || "", options.chapter || lesson.title, options.concept || "", lesson.subjectDomain);
	let audioCtx = null;
	let audioDest = null;
	const decodedSceneAudio = Array.from({ length: scenes.length }, () => null);
	try {
		const Ctor = window.AudioContext || window.webkitAudioContext;
		if (Ctor) {
			audioCtx = new Ctor();
			if (audioCtx.state === "suspended") await audioCtx.resume().catch(() => void 0);
			audioDest = audioCtx.createMediaStreamDestination();
			for (let i = 0; i < scenes.length; i++) {
				options.onProgress?.(Math.round((i + .4) / Math.max(1, scenes.length) * 18), `Preparing crisp ${language} AI voice (${voiceName}) for scene ${i + 1}/${scenes.length}...`);
				const entry = await fetchStudioTtsEntry(scenes[i].narrationScript, language, 9500, voiceName);
				if (entry && audioCtx) try {
					const copy = entry.arrayBuffer.slice(0);
					decodedSceneAudio[i] = await audioCtx.decodeAudioData(copy);
				} catch {
					decodedSceneAudio[i] = null;
				}
			}
		}
	} catch {
		audioCtx = null;
		audioDest = null;
	}
	const width = 1280;
	const height = 720;
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx || typeof canvas.captureStream !== "function") {
		if (audioCtx && audioCtx.state !== "closed") audioCtx.close().catch(() => void 0);
		throw new Error("Canvas video capture is unavailable in this browser.");
	}
	const fps = 30;
	const videoStream = canvas.captureStream(fps);
	const combinedTracks = [...videoStream.getVideoTracks(), ...audioDest ? audioDest.stream.getAudioTracks() : []];
	const combinedStream = new MediaStream(combinedTracks);
	const supportedMime = (audioDest ? [
		"video/webm;codecs=vp9,opus",
		"video/webm;codecs=vp8,opus",
		"video/webm"
	] : [
		"video/webm;codecs=vp9",
		"video/webm;codecs=vp8",
		"video/webm"
	]).find((m) => MediaRecorder.isTypeSupported(m)) || "";
	const recorderOptions = {
		videoBitsPerSecond: 32e5,
		...audioDest ? { audioBitsPerSecond: 128e3 } : {},
		...supportedMime ? { mimeType: supportedMime } : {}
	};
	let recorder;
	try {
		recorder = new MediaRecorder(combinedStream, recorderOptions);
	} catch {
		recorder = new MediaRecorder(videoStream, { videoBitsPerSecond: 32e5 });
	}
	const chunks = [];
	recorder.ondataavailable = (ev) => {
		if (ev.data && ev.data.size > 0) chunks.push(ev.data);
	};
	const stopPromise = new Promise((resolve, reject) => {
		recorder.onstop = () => {
			resolve(new Blob(chunks, { type: supportedMime || "video/webm" }));
		};
		recorder.onerror = () => reject(/* @__PURE__ */ new Error("Failed while encoding HD video frames."));
	});
	const sceneFrameCounts = scenes.map((_, idx) => {
		const audioBuf = decodedSceneAudio[idx];
		if (audioBuf && audioBuf.duration > 1.2) return Math.min(28, Math.max(4.5, audioBuf.duration / speed + .55));
		return Math.round(4.5 / speed * 10) / 10;
	}).map((sec) => Math.max(30, Math.round(sec * fps)));
	const totalFrames = Math.max(1, sceneFrameCounts.reduce((a, b) => a + b, 0));
	let keepAliveOsc = null;
	let masterFilter = null;
	if (audioCtx && audioDest) try {
		masterFilter = audioCtx.createBiquadFilter();
		masterFilter.type = "highpass";
		masterFilter.frequency.value = 75;
		const comp = audioCtx.createDynamicsCompressor();
		comp.threshold.value = -16;
		comp.ratio.value = 3;
		masterFilter.connect(comp);
		comp.connect(audioDest);
		keepAliveOsc = audioCtx.createOscillator();
		const silentGain = audioCtx.createGain();
		silentGain.gain.value = 1e-5;
		keepAliveOsc.connect(silentGain);
		silentGain.connect(audioDest);
		keepAliveOsc.start();
	} catch {
		masterFilter = null;
	}
	recorder.start(250);
	let renderedFrames = 0;
	for (let sIdx = 0; sIdx < scenes.length; sIdx++) {
		const scene = scenes[sIdx];
		const framesPerScene = sceneFrameCounts[sIdx];
		const steps = (scene.teachingSteps?.length ? scene.teachingSteps : [scene.onScreenBullet]).map((st) => st.replace(/^\d+[\).\s-]+/, "").trim()).filter(Boolean).slice(0, 4);
		if (audioCtx && audioDest) {
			const targetNode = masterFilter || audioDest;
			playSoftSceneChime(audioCtx, targetNode);
			const audioBuf = decodedSceneAudio[sIdx];
			if (audioBuf) try {
				const src = audioCtx.createBufferSource();
				src.buffer = audioBuf;
				src.playbackRate.value = speed;
				src.connect(targetNode);
				src.start(audioCtx.currentTime + .15);
			} catch {}
		}
		for (let f = 0; f < framesPerScene; f++) {
			const progress = f / framesPerScene;
			const activeStep = Math.min(steps.length - 1, Math.floor(progress * steps.length));
			const bg = ctx.createRadialGradient(width * .35, 140, 40, width * .5, height * .5, width * .85);
			bg.addColorStop(0, "#0D1838");
			bg.addColorStop(1, "#040713");
			ctx.fillStyle = bg;
			ctx.fillRect(0, 0, width, height);
			ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
			ctx.lineWidth = 1;
			for (let gx = 0; gx < width; gx += 48) {
				ctx.beginPath();
				ctx.moveTo(gx, 0);
				ctx.lineTo(gx, height);
				ctx.stroke();
			}
			for (let gy = 0; gy < height; gy += 48) {
				ctx.beginPath();
				ctx.moveTo(0, gy);
				ctx.lineTo(width, gy);
				ctx.stroke();
			}
			ctx.fillStyle = "#818CF8";
			ctx.font = "bold 16px system-ui, sans-serif";
			ctx.textAlign = "left";
			ctx.fillText(`STUDY SPHERE HD LESSON · WITH VIGGI · SCENE ${sIdx + 1} OF ${scenes.length}`, 54, 52);
			ctx.fillStyle = "#FFFFFF";
			ctx.font = "bold 34px system-ui, sans-serif";
			ctx.fillText(`${scene.sceneNumber}. ${scene.heading}`.slice(0, 58), 54, 96);
			ctx.fillStyle = "#38BDF8";
			ctx.font = "500 19px system-ui, sans-serif";
			ctx.fillText(scene.onScreenBullet.replace(/\$/g, "").slice(0, 92), 54, 130);
			drawHdDiagram(ctx, resolvedDomain, scene.visualType, scene.diagramLabels || [], progress, {
				keyFigure: lesson.keyFigure,
				isAiReconstruction: lesson.isAiReconstruction,
				equation: scene.keyEquationOrRule,
				actors: scene.actors,
				characterAction: scene.characterAction,
				cameraShot: scene.cameraShot,
				settingBackdrop: scene.settingBackdrop
			});
			let ty = 158;
			steps.forEach((step, idx) => {
				const isCurrent = idx === activeStep;
				ctx.font = isCurrent ? "600 19px system-ui, sans-serif" : "400 18px system-ui, sans-serif";
				const wrapped = wrapCanvasText(ctx, `${idx + 1}. ${step}`, 560).slice(0, 3);
				const boxH = Math.max(66, wrapped.length * 26 + 24);
				ctx.fillStyle = isCurrent ? "rgba(99, 102, 241, 0.26)" : "rgba(15, 23, 42, 0.85)";
				ctx.strokeStyle = isCurrent ? "#818CF8" : "rgba(148, 163, 184, 0.22)";
				ctx.lineWidth = isCurrent ? 2.5 : 1.2;
				ctx.beginPath();
				ctx.roundRect(628, ty, 598, boxH, 14);
				ctx.fill();
				ctx.stroke();
				ctx.fillStyle = isCurrent ? "#FFFFFF" : "#CBD5E1";
				ctx.textAlign = "left";
				wrapped.forEach((ln, li) => {
					ctx.fillText(ln, 648, ty + 32 + li * 26);
				});
				ty += boxH + 14;
			});
			ctx.fillStyle = "rgba(16, 185, 129, 0.14)";
			ctx.strokeStyle = "rgba(16, 185, 129, 0.42)";
			ctx.lineWidth = 1.5;
			ctx.beginPath();
			ctx.roundRect(54, 574, 1172, 68, 14);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#6EE7B7";
			ctx.font = "bold 18px system-ui, sans-serif";
			const footerLabel = scene.keyEquationOrRule ? `Key Rule: ${scene.keyEquationOrRule.replace(/\$/g, "")}` : `Everyday Analogy: ${scene.analogyNote || lesson.realLifeExample}`;
			ctx.fillText(footerLabel.slice(0, 104), 76, 615);
			const overallPct = Math.min(1, (renderedFrames + 1) / totalFrames);
			ctx.fillStyle = "#1E293B";
			ctx.beginPath();
			ctx.roundRect(54, 668, 1172, 10, 5);
			ctx.fill();
			const barGrad = ctx.createLinearGradient(54, 0, 1226, 0);
			barGrad.addColorStop(0, "#6366F1");
			barGrad.addColorStop(1, "#38BDF8");
			ctx.fillStyle = barGrad;
			ctx.beginPath();
			ctx.roundRect(54, 668, Math.max(12, Math.round(1172 * overallPct)), 10, 5);
			ctx.fill();
			renderedFrames += 1;
			if (f % 8 === 0) options.onProgress?.(18 + Math.round(overallPct * 82), `Encoding HD Video + Audio · Scene ${sIdx + 1}/${scenes.length}: ${scene.heading}`);
			await new Promise((r) => window.setTimeout(r, Math.round(1e3 / fps)));
		}
	}
	recorder.stop();
	const blob = await stopPromise;
	if (keepAliveOsc) try {
		keepAliveOsc.stop();
	} catch {}
	if (audioCtx && audioCtx.state !== "closed") audioCtx.close().catch(() => void 0);
	return {
		blob,
		filename: `${lesson.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "study-sphere-hd-lesson"}.webm`,
		mimeType: supportedMime || "video/webm"
	};
}
// src/components/studio/StudioMindMapViewer.tsx
var NODE_BADGE_STYLE = {
	root: {
		bg: "bg-indigo-600 text-white",
		border: "border-indigo-500 shadow-indigo-500/20",
		label: "Chapter Core"
	},
	concept: {
		bg: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
		border: "border-sky-500/40",
		label: "Concept"
	},
	subtopic: {
		bg: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
		border: "border-violet-500/40",
		label: "Subtopic"
	},
	definition: {
		bg: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
		border: "border-emerald-500/40",
		label: "Definition"
	},
	formula: {
		bg: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
		border: "border-amber-500/40",
		label: "Formula"
	},
	example: {
		bg: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
		border: "border-rose-500/40",
		label: "Example"
	}
};
function collectAllNodeIds(node, depth = 0, out = {}) {
	if (node.children && node.children.length > 0) {
		out[node.id] = depth < 2;
		node.children.forEach((child) => collectAllNodeIds(child, depth + 1, out));
	}
	return out;
}
var StudioMindMapViewer = ({ mindMap }) => {
	const [zoom, setZoom] = (0, import_react.useState)(1);
	const [expandedMap, setExpandedMap] = (0, import_react.useState)(() => collectAllNodeIds(mindMap.root));
	const [selectedNode, setSelectedNode] = (0, import_react.useState)(mindMap.root);
	const toggleExpand = (id) => {
		setExpandedMap((prev) => ({
			...prev,
			[id]: !(prev[id] ?? true)
		}));
	};
	const setAllExpanded = (open) => {
		const next = {};
		const walk = (n) => {
			if (n.children && n.children.length > 0) {
				next[n.id] = n.nodeType === "root" ? true : open;
				n.children.forEach(walk);
			}
		};
		walk(mindMap.root);
		setExpandedMap(next);
	};
	const renderBranch = (node, depth = 0) => {
		const style = NODE_BADGE_STYLE[node.nodeType] || NODE_BADGE_STYLE.concept;
		const hasChildren = Boolean(node.children && node.children.length > 0);
		const isExpanded = expandedMap[node.id] ?? depth < 2;
		const isSelected = selectedNode?.id === node.id;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: depth > 0 ? "relative pl-5 sm:pl-7 mt-2.5" : "space-y-2",
			children: [
				depth > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "absolute left-2 top-0 bottom-0 w-px bg-indigo-500/25 dark:bg-indigo-400/25"
				}),
				depth > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "absolute left-2 top-5 w-3 sm:w-5 h-px bg-indigo-500/35 dark:bg-indigo-400/35"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `rounded-xl border p-3 transition-all shadow-sm ${node.nodeType === "root" ? "bg-gradient-to-br from-indigo-600/15 via-sky-500/10 to-transparent border-indigo-500/50" : isSelected ? "bg-indigo-500/10 border-indigo-500 ring-1 ring-indigo-500/40" : `bg-white/90 dark:bg-slate-900/80 ${style.border} hover:border-indigo-400`}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setSelectedNode(node),
							className: "text-left flex-1 min-w-0 cursor-pointer",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-1.5 mb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${style.bg}`,
										children: style.label
									}), node.relationshipLabel && depth > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] font-medium text-slate-500 dark:text-slate-400 italic",
										children: ["↳ ", node.relationshipLabel]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
										inline: true,
										content: node.label
									})
								}),
								node.formula && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-1.5 inline-flex items-center gap-1 rounded-lg bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 font-mono text-[11px] text-amber-800 dark:text-amber-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sigma, { className: "w-3 h-3 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
										inline: true,
										content: node.formula
									})]
								})
							]
						}), hasChildren && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => toggleExpand(node.id),
							"aria-label": isExpanded ? "Collapse branch" : "Expand branch",
							className: "p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0",
							children: isExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5" })
						})]
					})
				}),
				hasChildren && isExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: node.children.map((child) => renderBranch(child, depth + 1))
				})
			]
		}, node.id);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 px-3 py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 truncate",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-indigo-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate",
						children: mindMap.title
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setZoom((z) => Math.max(.7, Number((z - .1).toFixed(2)))),
							title: "Zoom out",
							className: "p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomOut, { className: "w-3.5 h-3.5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300 min-w-[38px] text-center",
							children: [Math.round(zoom * 100), "%"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setZoom((z) => Math.min(1.4, Number((z + .1).toFixed(2)))),
							title: "Zoom in",
							className: "p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomIn, { className: "w-3.5 h-3.5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setZoom(1),
							title: "Reset zoom",
							className: "px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Expand, { className: "w-3 h-3 inline mr-1" }), "100%"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setAllExpanded(true),
							title: "Expand all branches",
							className: "px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "w-3 h-3 inline mr-1" }), "Expand"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setAllExpanded(false),
							title: "Collapse branches",
							className: "px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, { className: "w-3 h-3 inline mr-1" }), "Collapse"]
						})
					]
				})]
			}),
			selectedNode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-indigo-500/35 bg-indigo-500/8 p-3.5 space-y-1.5 text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-bold text-indigo-700 dark:text-indigo-200 flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3.5 h-3.5 shrink-0" }), selectedNode.label]
						}), selectedNode.sourceRef && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] font-medium text-slate-500 dark:text-slate-400",
							children: ["Source: ", selectedNode.sourceRef]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-slate-700 dark:text-slate-200 leading-relaxed",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
							inline: true,
							content: selectedNode.summary
						})
					}),
					selectedNode.formula && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "font-mono text-xs text-amber-800 dark:text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1.5",
						children: ["Formula: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
							inline: true,
							content: selectedNode.formula
						})]
					}),
					selectedNode.example && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-emerald-800 dark:text-emerald-200 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "w-3.5 h-3.5 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Example:" }),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
								inline: true,
								content: selectedNode.example
							})
						] })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 max-h-[520px] overflow-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					style: {
						transform: `scale(${zoom})`,
						transformOrigin: "top left",
						width: `${Math.round(100 / zoom)}%`
					},
					children: renderBranch(mindMap.root, 0)
				})
			})
		]
	});
};
// src/components/studio/StudioOutputsPanel.tsx
var ALL_QUIZ_TYPES = [
	{
		id: "mcq",
		label: "MCQ"
	},
	{
		id: "true_false",
		label: "True/False"
	},
	{
		id: "fill_blank",
		label: "Fill Blank"
	},
	{
		id: "match_following",
		label: "Match Pairs"
	},
	{
		id: "short",
		label: "Short Answer"
	},
	{
		id: "application",
		label: "Application"
	},
	{
		id: "hots",
		label: "HOTS"
	}
];
var RESEARCH_TOOLS_LIST = [
	{
		id: "compare_chapters",
		label: "Compare Two Chapters",
		desc: "Compare this chapter with any syllabus chapter"
	},
	{
		id: "concept_diff",
		label: "Compare Two Concepts",
		desc: "Clear point-by-point distinction table"
	},
	{
		id: "extract_formulas",
		label: "Extract All Formulas",
		desc: "Formulas, constants, units & when to apply"
	},
	{
		id: "timeline",
		label: "Chronology & Timeline",
		desc: "Sequential events, derivations & milestones"
	},
	{
		id: "confused_concepts",
		label: "Frequently Confused Pairs",
		desc: "Common traps and how examiners test them"
	},
	{
		id: "real_world_apps",
		label: "Real-World Applications",
		desc: "Everyday life & industry connections"
	},
	{
		id: "revision_schedule",
		label: "7-Day Revision Plan",
		desc: "Structured daily plan syncable to Planner"
	},
	{
		id: "practice_worksheet",
		label: "Practice Worksheet + PDF",
		desc: "Structured worksheet with printable PDF"
	}
];
function base64ToBlobUrl(base64, mimeType) {
	const binary = window.atob(base64.replace(/\s+/g, ""));
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
	const blob = new Blob([bytes], { type: mimeType || "audio/wav" });
	return URL.createObjectURL(blob);
}
function downloadBlob(blob, filename) {
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
var StudioOutputsPanel = ({ profile, notebook, syllabi, currentSyllabus, currentChapter, activeTab, onTabChange, onUpdateNotebook, onSaveToNotes, onSavePlanBatch, onCaptureMistake }) => {
	const [busyAction, setBusyAction] = (0, import_react.useState)(null);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [statusToast, setStatusToast] = (0, import_react.useState)(null);
	const sourcesPayload = (0, import_react.useMemo)(() => buildSourcesPayloadForNotebook(notebook, currentSyllabus, currentChapter), [
		notebook,
		currentSyllabus,
		currentChapter
	]);
	const [podcastLang, setPodcastLang] = (0, import_react.useState)(notebook.audioOverviewMeta?.language || profile.preferredLanguage || "English");
	const [podcastAudioUrl, setPodcastAudioUrl] = (0, import_react.useState)(null);
	const [podcastAudioBase64, setPodcastAudioBase64] = (0, import_react.useState)(null);
	const [podcastMime, setPodcastMime] = (0, import_react.useState)("audio/wav");
	const [podcastPlaying, setPodcastPlaying] = (0, import_react.useState)(false);
	const [podcastSpeed, setPodcastSpeed] = (0, import_react.useState)(1);
	const [podcastTime, setPodcastTime] = (0, import_react.useState)(0);
	const [podcastDuration, setPodcastDuration] = (0, import_react.useState)(0);
	const audioRef = (0, import_react.useRef)(null);
	const [videoDurationPreset, setVideoDurationPreset] = (0, import_react.useState)("2min");
	const [videoVoice, setVideoVoice] = (0, import_react.useState)("Kore");
	const [videoLesson, setVideoLesson] = (0, import_react.useState)(null);
	const [videoSceneIdx, setVideoSceneIdx] = (0, import_react.useState)(0);
	const [videoPlaying, setVideoPlaying] = (0, import_react.useState)(false);
	const [videoShowCaptions, setVideoShowCaptions] = (0, import_react.useState)(true);
	const [videoExportPct, setVideoExportPct] = (0, import_react.useState)(null);
	const [videoExportLabel, setVideoExportLabel] = (0, import_react.useState)("");
	const [videoQuizAnswers, setVideoQuizAnswers] = (0, import_react.useState)({});
	const sceneAudioRef = (0, import_react.useRef)(null);
	const [fcDifficultyFilter, setFcDifficultyFilter] = (0, import_react.useState)("all");
	const [fcIndex, setFcIndex] = (0, import_react.useState)(0);
	const [fcFlipped, setFcFlipped] = (0, import_react.useState)(false);
	const [fcRevisionMode, setFcRevisionMode] = (0, import_react.useState)(false);
	const [fcOrder, setFcOrder] = (0, import_react.useState)([]);
	const [quizDifficulty, setQuizDifficulty] = (0, import_react.useState)("mixed");
	const [quizCount, setQuizCount] = (0, import_react.useState)(7);
	const [quizTypes, setQuizTypes] = (0, import_react.useState)([
		"mcq",
		"true_false",
		"fill_blank",
		"match_following",
		"short",
		"application",
		"hots"
	]);
	const [quizAnswers, setQuizAnswers] = (0, import_react.useState)({});
	const [matchSelections, setMatchSelections] = (0, import_react.useState)({});
	const [slideIdx, setSlideIdx] = (0, import_react.useState)(0);
	const [showSpeakerNotes, setShowSpeakerNotes] = (0, import_react.useState)(true);
	const [selectedTool, setSelectedTool] = (0, import_react.useState)("compare_chapters");
	const [compareChapterKey, setCompareChapterKey] = (0, import_react.useState)("");
	const [conceptA, setConceptA] = (0, import_react.useState)("");
	const [conceptB, setConceptB] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		let active = true;
		setErrorMsg(null);
		setStatusToast(null);
		setPodcastPlaying(false);
		setPodcastTime(0);
		setPodcastDuration(0);
		setVideoPlaying(false);
		setVideoLesson(null);
		setVideoSceneIdx(0);
		setFcIndex(0);
		setFcFlipped(false);
		setSlideIdx(0);
		loadCachedPodcastAudio(`${notebook.id}_${notebook.audioOverviewMeta?.language || "English"}`).then((cached) => {
			if (!active) return;
			if (cached?.audioBase64) {
				setPodcastAudioBase64(cached.audioBase64);
				setPodcastMime(cached.mimeType);
				setPodcastAudioUrl((prev) => {
					if (prev) URL.revokeObjectURL(prev);
					return base64ToBlobUrl(cached.audioBase64, cached.mimeType);
				});
			} else {
				setPodcastAudioBase64(null);
				setPodcastAudioUrl((prev) => {
					if (prev) URL.revokeObjectURL(prev);
					return null;
				});
			}
		});
		return () => {
			active = false;
		};
	}, [notebook.id]);
	(0, import_react.useEffect)(() => {
		if (audioRef.current) {
			applyPitchPreservation(audioRef.current);
			audioRef.current.playbackRate = podcastSpeed;
		}
	}, [podcastSpeed, podcastAudioUrl]);
	(0, import_react.useEffect)(() => {
		if (sceneAudioRef.current) {
			sceneAudioRef.current.pause();
			sceneAudioRef.current = null;
		}
		if (!videoPlaying || !videoLesson) return;
		const scene = videoLesson.scenes[videoSceneIdx];
		if (!scene?.narrationScript) return;
		let cancelled = false;
		fetchStudioTtsEntry(scene.narrationScript, profile.preferredLanguage, 11e3, videoVoice).then((entry) => {
			if (cancelled || !entry) return;
			const audio = new Audio(entry.blobUrl);
			applyPitchPreservation(audio);
			audio.playbackRate = .95;
			sceneAudioRef.current = audio;
			audio.onended = () => {
				if (cancelled) return;
				if (videoSceneIdx + 1 < videoLesson.scenes.length) setVideoSceneIdx((idx) => idx + 1);
				else setVideoPlaying(false);
			};
			audio.play().catch(() => {});
		});
		return () => {
			cancelled = true;
			if (sceneAudioRef.current) {
				sceneAudioRef.current.pause();
				sceneAudioRef.current = null;
			}
		};
	}, [
		videoPlaying,
		videoLesson,
		videoSceneIdx,
		profile.preferredLanguage,
		videoVoice
	]);
	const notify = (msg) => {
		setStatusToast(msg);
		window.setTimeout(() => setStatusToast((cur) => cur === msg ? null : cur), 4e3);
	};
	const handleGenerateStudyGuide = async () => {
		setBusyAction("study_guide");
		setErrorMsg(null);
		try {
			const data = await postAiJson("/api/studio/study-guide", {
				board: notebook.board,
				classLevel: notebook.classLevel,
				subject: notebook.subject,
				chapter: notebook.chapterTitle,
				language: profile.preferredLanguage,
				sources: sourcesPayload
			});
			onUpdateNotebook((prev) => ({
				...prev,
				studyGuide: {
					...data,
					generatedAtMs: Date.now()
				},
				updatedAtMs: Date.now()
			}));
			notify("Study Guide generated from your syllabus & notebook sources.");
		} catch (e) {
			setErrorMsg(e instanceof Error ? e.message : "Unable to generate study guide.");
		} finally {
			setBusyAction(null);
		}
	};
	const handleSaveStudyGuideToNotes = async () => {
		if (!notebook.studyGuide) return;
		const g = notebook.studyGuide;
		const text = [
			`## Summary\n${g.summary}`,
			g.importantConcepts.length > 0 ? `## Key Concepts\n${g.importantConcepts.map((c) => `- **${c.title}**: ${c.explanation} (${c.sourceRef})`).join("\n")}` : "",
			g.importantFormulas.length > 0 ? `## Important Formulas\n${g.importantFormulas.map((f) => `- **${f.name}**: ${f.formula} (${f.variables})`).join("\n")}` : "",
			g.lastMinuteRevision.length > 0 ? `## Last-Minute Revision\n${g.lastMinuteRevision.map((x) => `- ${x}`).join("\n")}` : ""
		].filter(Boolean).join("\n\n");
		await onSaveToNotes({
			id: `sg_${notebook.id}_${Date.now()}`,
			uid: profile.uid,
			title: `Study Guide: ${notebook.chapterTitle}`,
			subject: notebook.subject,
			chapter: notebook.chapterTitle,
			type: "summary",
			content: text.slice(0, 9500)
		});
		notify("Saved Study Guide to My Notes!");
	};
	const handleGenerateAudioOverview = async () => {
		setBusyAction("audio_overview");
		setErrorMsg(null);
		setPodcastPlaying(false);
		try {
			const { audioBase64, mimeType, ...meta } = await postAiJson("/api/studio/audio-overview", {
				board: notebook.board,
				classLevel: notebook.classLevel,
				subject: notebook.subject,
				chapter: notebook.chapterTitle,
				language: podcastLang,
				sources: sourcesPayload
			});
			onUpdateNotebook((prev) => ({
				...prev,
				audioOverviewMeta: {
					...meta,
					generatedAtMs: Date.now()
				},
				updatedAtMs: Date.now()
			}));
			if (audioBase64) {
				const mime = mimeType || "audio/wav";
				setPodcastAudioBase64(audioBase64);
				setPodcastMime(mime);
				setPodcastAudioUrl((prev) => {
					if (prev) URL.revokeObjectURL(prev);
					return base64ToBlobUrl(audioBase64, mime);
				});
				saveCachedPodcastAudio(`${notebook.id}_${podcastLang}`, audioBase64, mime);
				notify("Two-host Audio Overview synthesized and ready to play!");
			} else setErrorMsg("Audio dialogue transcript generated, but voice audio synthesis returned empty. Try regenerating.");
		} catch (e) {
			setErrorMsg(e instanceof Error ? e.message : "Unable to generate Audio Overview.");
		} finally {
			setBusyAction(null);
		}
	};
	const handleDownloadPodcastWav = () => {
		if (!podcastAudioBase64) return;
		const binary = window.atob(podcastAudioBase64.replace(/\s+/g, ""));
		const bytes = new Uint8Array(binary.length);
		for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
		const slug = notebook.chapterTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 32);
		downloadBlob(new Blob([bytes], { type: podcastMime || "audio/wav" }), `${slug}-audio-overview.wav`);
	};
	const handleGenerateVideoExplainer = async () => {
		setBusyAction(null);
		setErrorMsg("AI Video Generation has been removed. Please use the Interactive Learning Studio for 3D models, simulations, and visual concept demonstrations.");
	};
	const handleExportVideoWebM = async () => {
		if (!videoLesson) return;
		setVideoExportPct(1);
		setVideoExportLabel("Preparing scenes & Gemini TTS audio...");
		setErrorMsg(null);
		try {
			const { blob, filename } = await exportVideoLessonToWebM(videoLesson, {
				playbackSpeed: .9,
				language: profile.preferredLanguage,
				voiceName: videoVoice,
				subject: notebook.subject,
				chapter: notebook.chapterTitle,
				concept: notebook.chapterTitle,
				onProgress: (pct, label) => {
					setVideoExportPct(pct);
					setVideoExportLabel(label);
				}
			});
			downloadBlob(blob, filename);
			notify("Exported 720p HD Video Explainer (.webm) with narration!");
		} catch (e) {
			setErrorMsg(e instanceof Error ? e.message : "Video export failed in this browser.");
		} finally {
			setVideoExportPct(null);
			setVideoExportLabel("");
		}
	};
	const handleGenerateMindMap = async () => {
		setBusyAction("mind_map");
		setErrorMsg(null);
		try {
			const data = await postAiJson("/api/studio/mind-map", {
				board: notebook.board,
				classLevel: notebook.classLevel,
				subject: notebook.subject,
				chapter: notebook.chapterTitle,
				language: profile.preferredLanguage,
				sources: sourcesPayload
			});
			onUpdateNotebook((prev) => ({
				...prev,
				mindMap: {
					...data,
					generatedAtMs: Date.now()
				},
				updatedAtMs: Date.now()
			}));
			notify("Interactive Mind Map created.");
		} catch (e) {
			setErrorMsg(e instanceof Error ? e.message : "Unable to generate Mind Map.");
		} finally {
			setBusyAction(null);
		}
	};
	const handleGenerateFlashcards = async () => {
		setBusyAction("flashcards");
		setErrorMsg(null);
		try {
			const cards = (await postAiJson("/api/studio/flashcards", {
				board: notebook.board,
				classLevel: notebook.classLevel,
				subject: notebook.subject,
				chapter: notebook.chapterTitle,
				language: profile.preferredLanguage,
				count: 14,
				sources: sourcesPayload
			})).cards || [];
			setFcOrder(cards.map((c) => c.id));
			setFcIndex(0);
			setFcFlipped(false);
			onUpdateNotebook((prev) => ({
				...prev,
				flashcards: cards,
				updatedAtMs: Date.now()
			}));
			notify(`Generated ${cards.length} chapter flashcards across Easy, Medium & Difficult tiers.`);
		} catch (e) {
			setErrorMsg(e instanceof Error ? e.message : "Unable to generate flashcards.");
		} finally {
			setBusyAction(null);
		}
	};
	const handleSaveFlashcardsToNotes = async () => {
		const cards = notebook.flashcards || [];
		if (cards.length === 0) return;
		await onSaveToNotes({
			id: `fc_${notebook.id}_${Date.now()}`,
			uid: profile.uid,
			title: `Flashcards: ${notebook.chapterTitle}`,
			subject: notebook.subject,
			chapter: notebook.chapterTitle,
			type: "flashcard",
			content: `${cards.length} AI Research Studio cards (${notebook.subject})`,
			flashcards: cards.map((c) => ({
				front: c.front,
				back: c.back
			}))
		});
		notify("Saved Flashcard deck to My Notes!");
	};
	const handleGenerateQuiz = async () => {
		if (quizTypes.length === 0) {
			setErrorMsg("Select at least one question format.");
			return;
		}
		setBusyAction("quiz");
		setErrorMsg(null);
		setQuizAnswers({});
		setMatchSelections({});
		try {
			const data = await postAiJson("/api/studio/quiz", {
				board: notebook.board,
				classLevel: notebook.classLevel,
				subject: notebook.subject,
				chapter: notebook.chapterTitle,
				language: profile.preferredLanguage,
				difficulty: quizDifficulty,
				count: quizCount,
				questionTypes: quizTypes,
				sources: sourcesPayload
			});
			onUpdateNotebook((prev) => ({
				...prev,
				lastQuizQuestions: data.questions || [],
				lastQuizAttempt: void 0,
				updatedAtMs: Date.now()
			}));
			notify("Chapter Quiz ready! Complete every question to get AI grading & weak-topic diagnostics.");
		} catch (e) {
			setErrorMsg(e instanceof Error ? e.message : "Unable to generate quiz.");
		} finally {
			setBusyAction(null);
		}
	};
	const handleSubmitQuiz = async () => {
		const questions = notebook.lastQuizQuestions || [];
		if (questions.length === 0) return;
		setBusyAction("evaluate_quiz");
		setErrorMsg(null);
		try {
			const finalAnswers = { ...quizAnswers };
			for (const q of questions) if (q.type === "match_following" && q.matchPairs?.length) {
				const sel = matchSelections[q.id] || {};
				finalAnswers[q.id] = q.matchPairs.map((p) => `${p.left} -> ${sel[p.left] || "(unmatched)"}`).join("; ");
			}
			const result = await postAiJson("/api/studio/evaluate-quiz", {
				subject: notebook.subject,
				chapter: notebook.chapterTitle,
				language: profile.preferredLanguage,
				questions,
				studentAnswers: finalAnswers
			});
			const attemptWithTime = {
				...result,
				completedAtMs: Date.now()
			};
			onUpdateNotebook((prev) => ({
				...prev,
				lastQuizAttempt: attemptWithTime,
				updatedAtMs: Date.now()
			}));
			for (const item of result.breakdown) if (!item.isCorrect) {
				const origQ = questions.find((q) => q.id === item.questionId);
				if (origQ) onCaptureMistake(createMistakeVaultEntry({
					uid: profile.uid,
					subject: notebook.subject,
					chapter: notebook.chapterTitle,
					source: "studio_quiz",
					questionPrompt: origQ.prompt,
					studentAnswer: item.studentAnswer || "(Skipped)",
					correctAnswer: item.correctAnswer || origQ.correctAnswer,
					options: origQ.options,
					explanation: item.explanation
				}));
			}
			notify(`Quiz Evaluated: ${result.score}/${result.total} (${result.percentage}%)`);
		} catch (e) {
			setErrorMsg(e instanceof Error ? e.message : "Unable to evaluate quiz.");
		} finally {
			setBusyAction(null);
		}
	};
	const handleGeneratePresentation = async () => {
		setBusyAction("presentation");
		setErrorMsg(null);
		setSlideIdx(0);
		try {
			const data = await postAiJson("/api/studio/presentation", {
				board: notebook.board,
				classLevel: notebook.classLevel,
				subject: notebook.subject,
				chapter: notebook.chapterTitle,
				language: profile.preferredLanguage,
				sources: sourcesPayload
			});
			onUpdateNotebook((prev) => ({
				...prev,
				presentation: {
					...data,
					generatedAtMs: Date.now()
				},
				updatedAtMs: Date.now()
			}));
			notify(`Created ${data.slides?.length || 0}-slide presentation.`);
		} catch (e) {
			setErrorMsg(e instanceof Error ? e.message : "Unable to create presentation.");
		} finally {
			setBusyAction(null);
		}
	};
	const handleDownloadSlidesHtml = () => {
		const pres = notebook.presentation;
		if (!pres) return;
		const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
		const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>${esc(pres.title)}</title>
<style>
body{font-family:system-ui,-apple-system,sans-serif;background:#0f172a;color:#f8fafc;margin:0;padding:32px}
.slide{background:#1e293b;border:1px solid #334155;border-radius:16px;padding:32px;margin:0 auto 28px;max-width:900px}
.tag{font-size:11px;text-transform:uppercase;color:#38bdf8;font-weight:700;letter-spacing:.08em}
h1,h2{margin:8px 0 14px} ul{line-height:1.7}
.box{background:#0f172a;border:1px solid #475569;border-radius:10px;padding:14px;margin-top:14px}
.notes{font-size:13px;color:#cbd5e1;margin-top:16px;border-top:1px solid #334155;padding-top:10px}
</style></head><body>
<div style="max-width:900px;margin:0 auto 24px"><h1>${esc(pres.title)}</h1><p>${esc(pres.subtitle)}</p></div>
${pres.slides.map((s) => `<section class="slide">
  <div class="tag">Slide ${s.slideNumber} · ${esc(s.slideType)} · ${esc(s.sourceRef)}</div>
  <h2>${esc(s.title)}</h2>
  <ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
  ${s.visualDiagramSpec ? `<div class="box"><strong>Diagram: ${esc(s.visualDiagramSpec.diagramTitle)}</strong><br/>${s.visualDiagramSpec.elements.map(esc).join(" → ")}<br/><em>${esc(s.visualDiagramSpec.relationship)}</em></div>` : ""}
  ${s.exampleBox ? `<div class="box"><strong>Example:</strong> ${esc(s.exampleBox)}</div>` : ""}
  <div class="notes"><strong>Speaker Notes:</strong> ${esc(s.speakerNotes)}</div>
</section>`).join("\n")}
</body></html>`;
		const slug = pres.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 32) || "deck";
		downloadBlob(new Blob([html], { type: "text/html;charset=utf-8" }), `${slug}-slides.html`);
	};
	const otherChapters = (0, import_react.useMemo)(() => {
		const out = [];
		syllabi.forEach((s) => {
			s.units.forEach((u) => {
				u.chapters.forEach((ch) => {
					if (ch.id === notebook.chapterId && s.subject === notebook.subject) return;
					out.push({
						key: `${s.subject}::${ch.id}`,
						label: `${s.subject} → ${ch.title}`,
						summary: `Subject: ${s.subject}\nUnit: ${u.title}\nChapter: ${ch.title} (${ch.textbookRef || ""})\nTopics:\n${ch.topics.map((t, i) => `${i + 1}. ${t.title}: ${t.concepts.join(", ")}`).join("\n")}`
					});
				});
			});
		});
		return out;
	}, [
		syllabi,
		notebook.chapterId,
		notebook.subject
	]);
	const handleRunResearchTool = async () => {
		setBusyAction("research_tools");
		setErrorMsg(null);
		try {
			const targetChapterObj = otherChapters.find((c) => c.key === compareChapterKey) || otherChapters[0];
			const data = await postAiJson("/api/studio/research-tool", {
				toolType: selectedTool,
				board: notebook.board,
				classLevel: notebook.classLevel,
				subject: notebook.subject,
				chapter: notebook.chapterTitle,
				language: profile.preferredLanguage,
				conceptA: conceptA.trim() || void 0,
				conceptB: conceptB.trim() || void 0,
				secondChapterTitle: targetChapterObj?.label,
				secondChapterContent: targetChapterObj?.summary,
				sources: sourcesPayload
			});
			onUpdateNotebook((prev) => ({
				...prev,
				researchTools: {
					...prev.researchTools || {},
					[selectedTool]: {
						...data,
						generatedAtMs: Date.now()
					}
				},
				updatedAtMs: Date.now()
			}));
			notify(`Completed ${RESEARCH_TOOLS_LIST.find((t) => t.id === selectedTool)?.label || "Research Tool"}.`);
		} catch (e) {
			setErrorMsg(e instanceof Error ? e.message : "Unable to run research tool.");
		} finally {
			setBusyAction(null);
		}
	};
	const activeResearchOutput = notebook.researchTools?.[selectedTool];
	const filteredFlashcards = (0, import_react.useMemo)(() => {
		const all = notebook.flashcards || [];
		const byDiff = fcDifficultyFilter === "all" ? all : all.filter((c) => c.difficulty === fcDifficultyFilter);
		if (fcRevisionMode) {
			const unmastered = byDiff.filter((c) => !c.mastered);
			const pool = unmastered.length > 0 ? unmastered : byDiff;
			if (fcOrder.length > 0) {
				const orderMap = new Map(fcOrder.map((id, i) => [id, i]));
				return [...pool].sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
			}
			return pool;
		}
		return byDiff;
	}, [
		notebook.flashcards,
		fcDifficultyFilter,
		fcRevisionMode,
		fcOrder
	]);
	const currentCard = filteredFlashcards[Math.min(fcIndex, Math.max(0, filteredFlashcards.length - 1))];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col h-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/80 overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1",
					children: [
						{
							id: "study_guide",
							label: "Study Guide",
							icon: FileText
						},
						{
							id: "audio_overview",
							label: "Audio Podcast",
							icon: Headphones
						},
						{
							id: "video_explainer",
							label: "Video Lesson",
							icon: Film
						},
						{
							id: "mind_map",
							label: "Mind Map",
							icon: GitBranch
						},
						{
							id: "flashcards",
							label: "Flashcards",
							icon: Layers
						},
						{
							id: "quiz",
							label: "Quiz",
							icon: CircleQuestionMark
						},
						{
							id: "presentation",
							label: "Slides",
							icon: Presentation
						},
						{
							id: "research_tools",
							label: "Research Lab",
							icon: FlaskConical
						}
					].map(({ id, label, icon: Icon }) => {
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onTabChange(id),
							className: `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${activeTab === id ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
						}, id);
					})
				})
			}),
			(errorMsg || statusToast) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-3.5 pt-2.5",
				children: [errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300",
					children: errorMsg
				}), statusToast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300",
					children: statusToast
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-4",
				children: [
					activeTab === "study_guide" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-sm font-bold text-slate-900 dark:text-white",
								children: "AI Study Guide Generator"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400",
								children: "Summary, formulas, definitions, Q&As, revision sheet & exam traps from your sources"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [notebook.studyGuide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void handleSaveStudyGuideToNotes(),
									className: "inline-flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), "Save Note"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: busyAction !== null,
									onClick: () => void handleGenerateStudyGuide(),
									className: "inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer",
									children: [busyAction === "study_guide" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), notebook.studyGuide ? "Regenerate Guide" : "Generate Study Guide"]
								})]
							})]
						}), !notebook.studyGuide ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400",
							children: [
								"Click ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Generate Study Guide" }),
								" to build a structured revision master guide grounded in",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: notebook.chapterTitle }),
								"."
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-indigo-500/30 bg-indigo-500/8 p-3.5 space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-indigo-700 dark:text-indigo-200",
										children: "Chapter Overview"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-800 dark:text-slate-100 leading-relaxed",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: notebook.studyGuide.summary })
									})]
								}),
								notebook.studyGuide.importantConcepts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-slate-900 dark:text-white",
										children: "Core Concepts"
									}), notebook.studyGuide.importantConcepts.map((c, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-slate-900 dark:text-white",
												children: c.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-slate-500",
												children: c.sourceRef
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-slate-700 dark:text-slate-300",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: c.explanation })
										})]
									}, idx))]
								}),
								notebook.studyGuide.keyDefinitions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-slate-900 dark:text-white",
										children: "Key Definitions"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-1 gap-2",
										children: notebook.studyGuide.keyDefinitions.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-2.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
													className: "text-indigo-700 dark:text-indigo-300",
													children: [d.term, ": "]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-slate-700 dark:text-slate-300",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
														inline: true,
														content: d.definition
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "ml-2 text-[10px] text-slate-400",
													children: [
														"(",
														d.sourceRef,
														")"
													]
												})
											]
										}, i))
									})]
								}),
								notebook.studyGuide.importantFormulas.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-slate-900 dark:text-white",
										children: "Important Formulas & Laws"
									}), notebook.studyGuide.importantFormulas.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-amber-500/35 bg-amber-500/8 p-3 space-y-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-bold text-amber-800 dark:text-amber-200",
												children: f.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-mono text-xs text-slate-900 dark:text-white",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
													inline: true,
													content: f.formula
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] text-slate-600 dark:text-slate-300",
												children: [
													f.variables,
													" ",
													f.unit ? `· Unit: ${f.unit}` : "",
													" · ",
													f.sourceRef
												]
											})
										]
									}, i))]
								}),
								notebook.studyGuide.datesAndEvents.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-slate-900 dark:text-white",
										children: "Important Dates & Milestones"
									}), notebook.studyGuide.datesAndEvents.map((ev, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-lg border border-slate-200 dark:border-slate-800 p-2.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-bold text-sky-700 dark:text-sky-300",
												children: [ev.dateOrPeriod, ": "]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium text-slate-900 dark:text-white",
												children: ev.event
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-slate-600 dark:text-slate-400",
												children: [" — ", ev.significance]
											})
										]
									}, i))]
								}),
								notebook.studyGuide.importantQAs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-slate-900 dark:text-white",
										children: "Exam Questions & Model Answers"
									}), notebook.studyGuide.importantQAs.map((qa, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between gap-2 font-semibold text-slate-900 dark:text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Q",
												i + 1,
												". ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
													inline: true,
													content: qa.question
												})
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 shrink-0",
												children: qa.marksHint
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-slate-700 dark:text-slate-300",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: qa.answer })
										})]
									}, i))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 md:grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-slate-900 dark:text-white",
											children: "Short-Answer Notes"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300",
											children: notebook.studyGuide.shortNotes.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: s
											}) }, i))
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-3 space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-emerald-800 dark:text-emerald-200",
											children: "Last-Minute Revision Crib Sheet"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-200",
											children: notebook.studyGuide.lastMinuteRevision.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: s
											}) }, i))
										})]
									})]
								}),
								notebook.studyGuide.longNotes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-slate-900 dark:text-white",
										children: "Long-Answer Study Notes"
									}), notebook.studyGuide.longNotes.map((ln, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-slate-900 dark:text-white",
											children: ln.heading
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300",
											children: ln.points.map((pt, j) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: pt
											}) }, j))
										})]
									}, i))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-violet-500/30 bg-violet-500/8 p-3.5 space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-violet-800 dark:text-violet-200",
											children: "Exam Preparation Guide"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "High Weightage:" }),
											" ",
											notebook.studyGuide.examPrepGuide.highWeightageTopics.join(" · ")
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Common Traps:" }),
											" ",
											notebook.studyGuide.examPrepGuide.commonTraps.join(" · ")
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Revision Checklist:" }),
											" ",
											notebook.studyGuide.examPrepGuide.checklist.join(" · ")
										] })
									]
								})
							]
						})]
					}),
					activeTab === "audio_overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-sm font-bold text-slate-900 dark:text-white",
									children: "AI Audio Overview (2-Host Podcast)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-500 dark:text-slate-400",
									children: "Real synthesized conversation between hosts Aarav & Meera in your chosen language"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: podcastLang,
										onChange: (e) => setPodcastLang(e.target.value),
										"aria-label": "Audio Overview Language",
										className: "rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-white",
										children: LANGUAGE_OPTIONS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: l.id,
											children: l.nativeLabel
										}, l.id))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: busyAction !== null,
										onClick: () => void handleGenerateAudioOverview(),
										className: "inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer",
										children: [busyAction === "audio_overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, { className: "w-3.5 h-3.5" }), notebook.audioOverviewMeta ? "Regenerate Audio" : "Generate Podcast Audio"]
									})]
								})]
							}),
							podcastAudioUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-indigo-500/40 bg-gradient-to-br from-indigo-950/90 to-slate-950 text-white p-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
										ref: audioRef,
										src: podcastAudioUrl,
										onLoadedMetadata: (e) => setPodcastDuration(e.currentTarget.duration || 0),
										onTimeUpdate: (e) => setPodcastTime(e.currentTarget.currentTime || 0),
										onPlay: () => setPodcastPlaying(true),
										onPause: () => setPodcastPlaying(false),
										onEnded: () => setPodcastPlaying(false)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-xs font-bold text-indigo-300 uppercase tracking-wider",
												children: [
													notebook.audioOverviewMeta?.hostAName || "Aarav",
													" & ",
													notebook.audioOverviewMeta?.hostBName || "Meera"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-sm font-bold truncate",
												children: notebook.audioOverviewMeta?.title || `${notebook.chapterTitle} Overview`
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: podcastSpeed,
												onChange: (e) => setPodcastSpeed(Number(e.target.value)),
												"aria-label": "Playback Speed",
												className: "rounded-lg bg-slate-800 border border-slate-700 px-2 py-1 text-xs font-semibold text-white",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: .75,
														children: "0.75x"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: 1,
														children: "1.0x"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: 1.25,
														children: "1.25x"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: 1.5,
														children: "1.5x"
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: handleDownloadPodcastWav,
												title: "Download WAV audio",
												className: "inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "WAV"]
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													if (!audioRef.current) return;
													if (podcastPlaying) audioRef.current.pause();
													else audioRef.current.play();
												},
												className: "w-10 h-10 rounded-full bg-indigo-500 hover:bg-indigo-400 flex items-center justify-center shrink-0 cursor-pointer",
												"aria-label": podcastPlaying ? "Pause audio" : "Play audio",
												children: podcastPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 ml-0.5" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "range",
												min: 0,
												max: Math.max(1, Math.round(podcastDuration)),
												value: Math.min(Math.round(podcastTime), Math.max(1, Math.round(podcastDuration))),
												onChange: (e) => {
													const val = Number(e.target.value);
													if (audioRef.current) audioRef.current.currentTime = val;
													setPodcastTime(val);
												},
												className: "flex-1 accent-indigo-400",
												"aria-label": "Audio seekbar"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono text-[11px] text-slate-300 tabular-nums shrink-0",
												children: [
													Math.floor(podcastTime / 60),
													":",
													String(Math.floor(podcastTime % 60)).padStart(2, "0"),
													" /",
													" ",
													Math.floor(podcastDuration / 60),
													":",
													String(Math.floor(podcastDuration % 60)).padStart(2, "0")
												]
											})
										]
									})
								]
							}),
							notebook.audioOverviewMeta ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [notebook.audioOverviewMeta.highlights.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 text-xs space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-slate-900 dark:text-white",
										children: "Key Takeaways Covered"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300",
										children: notebook.audioOverviewMeta.highlights.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: h }, i))
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2 max-h-[360px] overflow-y-auto pr-1",
									children: notebook.audioOverviewMeta.turns.map((turn, idx) => {
										const isA = turn.speaker === notebook.audioOverviewMeta?.hostAName;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `rounded-xl border p-3 text-xs ${isA ? "border-indigo-500/30 bg-indigo-500/8" : "border-emerald-500/30 bg-emerald-500/8"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: `font-bold mb-0.5 ${isA ? "text-indigo-700 dark:text-indigo-300" : "text-emerald-700 dark:text-emerald-300"}`,
												children: turn.speaker
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-slate-800 dark:text-slate-200 leading-relaxed",
												children: turn.text
											})]
										}, idx);
									})
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400",
								children: [
									"Click ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Generate Podcast Audio" }),
									" to synthesize a genuine multi-speaker audio explanation of",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: notebook.chapterTitle }),
									"."
								]
							})
						]
					}),
					activeTab === "video_explainer" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-sm font-bold text-slate-900 dark:text-white",
								children: "AI Video Lesson Explainer"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400",
								children: "Real animated Canvas scenes, Gemini TTS narration, captions & 720p WebM video export"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: videoDurationPreset,
										onChange: (e) => setVideoDurationPreset(e.target.value),
										"aria-label": "Video Length",
										className: "rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-white",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "1min",
												children: "~1 min Brief"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "2min",
												children: "~2 min Lesson"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "3min",
												children: "~3 min Deep"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: videoVoice,
										onChange: (e) => setVideoVoice(e.target.value),
										"aria-label": "Narrator Voice",
										className: "rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-white",
										children: STUDIO_AI_VOICES.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: v.id,
											children: v.label
										}, v.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: busyAction !== null,
										onClick: () => void handleGenerateVideoExplainer(),
										className: "inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer",
										children: [busyAction === "video_explainer" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-3.5 h-3.5" }), videoLesson ? "Regenerate Video" : "Create Video Explainer"]
									})
								]
							})]
						}), videoLesson && videoLesson.scenes[videoSceneIdx] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioVideoCanvas, {
									visualType: videoLesson.scenes[videoSceneIdx].visualType,
									labels: videoLesson.scenes[videoSceneIdx].diagramLabels,
									equation: videoLesson.scenes[videoSceneIdx].keyEquationOrRule,
									activeCaption: videoLesson.scenes[videoSceneIdx].narrationScript,
									sceneHeading: videoLesson.scenes[videoSceneIdx].heading,
									sceneIndex: videoSceneIdx,
									totalScenes: videoLesson.scenes.length,
									playing: videoPlaying,
									compact: true,
									subjectDomain: videoLesson.subjectDomain,
									subject: notebook.subject,
									chapter: notebook.chapterTitle,
									visualEnvironment: videoLesson.visualEnvironment,
									keyFigure: videoLesson.keyFigure,
									isAiReconstruction: videoLesson.isAiReconstruction,
									visualElements: videoLesson.visualElements,
									actors: videoLesson.scenes[videoSceneIdx].actors,
									characterAction: videoLesson.scenes[videoSceneIdx].characterAction,
									cameraShot: videoLesson.scenes[videoSceneIdx].cameraShot,
									settingBackdrop: videoLesson.scenes[videoSceneIdx].settingBackdrop,
									showCaptions: videoShowCaptions,
									onReplayScene: () => {
										setVideoPlaying(false);
										window.setTimeout(() => setVideoPlaying(true), 60);
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setVideoPlaying((p) => !p),
												className: "inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer",
												children: [videoPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5" }), videoPlaying ? "Pause" : "Play + AI Voice"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: videoSceneIdx <= 0,
												onClick: () => setVideoSceneIdx((i) => Math.max(0, i - 1)),
												className: "p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: videoSceneIdx + 1 >= videoLesson.scenes.length,
												onClick: () => setVideoSceneIdx((i) => Math.min(videoLesson.scenes.length - 1, i + 1)),
												className: "p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 cursor-pointer ml-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "checkbox",
													checked: videoShowCaptions,
													onChange: (e) => setVideoShowCaptions(e.target.checked)
												}), "Captions"]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: videoExportPct !== null,
										onClick: () => void handleExportVideoWebM(),
										className: "inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), videoExportPct !== null ? `Rendering ${videoExportPct}%` : "Export 720p WebM"]
									})]
								}),
								videoExportPct !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-indigo-500/35 bg-indigo-500/10 p-3 text-xs space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between font-semibold text-indigo-700 dark:text-indigo-200",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: videoExportLabel }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [videoExportPct, "%"] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-full bg-indigo-500 transition-all",
											style: { width: `${videoExportPct}%` }
										})
									})]
								}),
								(() => {
									const activeScene = videoLesson.scenes[videoSceneIdx];
									if (!activeScene) return null;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-bold text-slate-900 dark:text-white",
												children: [
													"Scene ",
													videoSceneIdx + 1,
													": ",
													activeScene.heading
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
												className: "list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300",
												children: (activeScene.teachingSteps || []).map((st, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
													inline: true,
													content: st
												}) }, idx))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-emerald-700 dark:text-emerald-300 font-medium",
												children: ["Analogy: ", activeScene.analogyNote]
											})
										]
									});
								})(),
								videoLesson.followUpQuestions?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-slate-900 dark:text-white",
										children: "Quick Concept Check"
									}), videoLesson.followUpQuestions.map((fq, qIdx) => {
										const chosen = videoQuizAnswers[qIdx];
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5 pt-1 border-t border-slate-200 dark:border-slate-800 first:border-t-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-medium text-slate-900 dark:text-white",
													children: fq.question
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "grid grid-cols-1 sm:grid-cols-2 gap-1.5",
													children: fq.options.map((opt) => {
														const selected = chosen === opt;
														const isCorrect = opt.trim().toLowerCase() === fq.correctAnswer.trim().toLowerCase();
														return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => setVideoQuizAnswers((p) => ({
																...p,
																[qIdx]: opt
															})),
															className: `text-left rounded-lg border px-2.5 py-1.5 cursor-pointer ${chosen ? isCorrect ? "border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200" : selected ? "border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200" : "border-slate-200 dark:border-slate-800 opacity-70" : "border-slate-200 dark:border-slate-700 hover:border-indigo-400"}`,
															children: opt
														}, opt);
													})
												}),
												chosen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-600 dark:text-slate-300",
													children: fq.explanation
												})
											]
										}, qIdx);
									})]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400",
							children: [
								"Click ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Create Video Explainer" }),
								" to build a multi-scene animated video lesson strictly grounded in your chapter and uploaded sources."
							]
						})]
					}),
					activeTab === "mind_map" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-sm font-bold text-slate-900 dark:text-white",
								children: "Interactive Chapter Mind Map"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400",
								children: "Click any node to inspect definitions, formulas & examples; zoom or expand branches"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: busyAction !== null,
								onClick: () => void handleGenerateMindMap(),
								className: "inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer",
								children: [busyAction === "mind_map" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitBranch, { className: "w-3.5 h-3.5" }), notebook.mindMap ? "Regenerate Mind Map" : "Generate Mind Map"]
							})]
						}), notebook.mindMap ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioMindMapViewer, { mindMap: notebook.mindMap }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400",
							children: [
								"Click ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Generate Mind Map" }),
								" to map all concepts, subtopics, formulas, and examples of",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: notebook.chapterTitle }),
								"."
							]
						})]
					}),
					activeTab === "flashcards" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-sm font-bold text-slate-900 dark:text-white",
								children: "AI Flashcard Deck"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400",
								children: "Flip cards, filter Easy/Medium/Difficult, run Revision Mode & track mastery"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [notebook.flashcards && notebook.flashcards.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void handleSaveFlashcardsToNotes(),
									className: "inline-flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), "Save Deck"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: busyAction !== null,
									onClick: () => void handleGenerateFlashcards(),
									className: "inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer",
									children: [busyAction === "flashcards" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-3.5 h-3.5" }), notebook.flashcards?.length ? "Regenerate Cards" : "Generate Flashcards"]
								})]
							})]
						}), notebook.flashcards && notebook.flashcards.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1",
										children: [
											"all",
											"easy",
											"medium",
											"difficult"
										].map((tier) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setFcDifficultyFilter(tier);
												setFcIndex(0);
												setFcFlipped(false);
											},
											className: `px-2.5 py-1 rounded-lg font-semibold capitalize cursor-pointer ${fcDifficultyFilter === tier ? "bg-indigo-600 text-white" : "border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
											children: tier
										}, tier))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setFcRevisionMode((r) => !r);
												setFcIndex(0);
												setFcFlipped(false);
											},
											className: `px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${fcRevisionMode ? "bg-amber-600 text-white" : "border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
											children: ["Revision Mode ", fcRevisionMode ? "ON" : "OFF"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												const ids = (notebook.flashcards || []).map((c) => c.id);
												setFcOrder([...ids].sort(() => Math.random() - .5));
												setFcIndex(0);
												setFcFlipped(false);
											},
											className: "p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer",
											title: "Shuffle deck",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shuffle, { className: "w-3.5 h-3.5" })
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Mastered: ",
										notebook.flashcards.filter((c) => c.mastered).length,
										"/",
										notebook.flashcards.length
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Card ",
										filteredFlashcards.length > 0 ? fcIndex + 1 : 0,
										" of ",
										filteredFlashcards.length
									] })]
								}),
								currentCard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onClick: () => setFcFlipped((f) => !f),
										role: "button",
										tabIndex: 0,
										onKeyDown: (e) => {
											if (e.key === "Enter" || e.key === " ") {
												e.preventDefault();
												setFcFlipped((f) => !f);
											}
										},
										className: "min-h-[210px] rounded-2xl border-2 border-indigo-500/40 bg-gradient-to-br from-slate-50 to-indigo-50/70 dark:from-slate-900 dark:to-indigo-950/40 p-5 flex flex-col justify-between cursor-pointer select-none shadow-sm hover:border-indigo-500 transition-all",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2 text-[11px]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "px-2 py-0.5 rounded-md font-bold uppercase bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
													children: [
														fcFlipped ? "Answer" : "Question",
														" · ",
														currentCard.difficulty
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-slate-500 dark:text-slate-400",
													children: [
														currentCard.conceptTag,
														" · ",
														currentCard.sourceRef
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "my-4 text-center text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: fcFlipped ? currentCard.back : currentCard.front })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: !fcFlipped && currentCard.hint ? `Hint: ${currentCard.hint}` : "Click card to flip" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: currentCard.mastered ? "text-emerald-600 dark:text-emerald-300 font-bold" : "",
													children: currentCard.mastered ? "✓ Mastered" : "Learning"
												})]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: fcIndex <= 0,
												onClick: () => {
													setFcIndex((i) => Math.max(0, i - 1));
													setFcFlipped(false);
												},
												className: "px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 cursor-pointer",
												children: "Previous"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: fcIndex + 1 >= filteredFlashcards.length,
												onClick: () => {
													setFcIndex((i) => Math.min(filteredFlashcards.length - 1, i + 1));
													setFcFlipped(false);
												},
												className: "px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 cursor-pointer",
												children: "Next"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													onUpdateNotebook((prev) => ({
														...prev,
														flashcards: (prev.flashcards || []).map((c) => c.id === currentCard.id ? {
															...c,
															mastered: false
														} : c),
														updatedAtMs: Date.now()
													}));
													if (fcIndex + 1 < filteredFlashcards.length) {
														setFcIndex((i) => i + 1);
														setFcFlipped(false);
													}
												},
												className: "px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200 text-xs font-semibold cursor-pointer",
												children: "Needs Practice"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													onUpdateNotebook((prev) => ({
														...prev,
														flashcards: (prev.flashcards || []).map((c) => c.id === currentCard.id ? {
															...c,
															mastered: true
														} : c),
														updatedAtMs: Date.now()
													}));
													if (fcIndex + 1 < filteredFlashcards.length) {
														setFcIndex((i) => i + 1);
														setFcFlipped(false);
													}
												},
												className: "px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer",
												children: "Mark Mastered"
											})]
										})]
									})]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400",
							children: [
								"Click ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Generate Flashcards" }),
								" to create chapter flashcards across Easy, Medium & Difficult levels."
							]
						})]
					}),
					activeTab === "quiz" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 space-y-2.5 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-slate-900 dark:text-white",
										children: "AI Syllabus Quiz Generator"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: quizDifficulty,
												onChange: (e) => setQuizDifficulty(e.target.value),
												className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "mixed",
														children: "Mixed Difficulty"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "easy",
														children: "Easy"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "medium",
														children: "Medium"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "difficult",
														children: "Difficult / HOTS"
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: quizCount,
												onChange: (e) => setQuizCount(Number(e.target.value)),
												className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: 5,
														children: "5 Qs"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: 7,
														children: "7 Qs"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: 10,
														children: "10 Qs"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: 14,
														children: "14 Qs"
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: busyAction !== null,
												onClick: () => void handleGenerateQuiz(),
												className: "inline-flex items-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer",
												children: [busyAction === "quiz" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), notebook.lastQuizQuestions?.length ? "New Quiz" : "Generate Quiz"]
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-1.5",
									children: ALL_QUIZ_TYPES.map((qt) => {
										const active = quizTypes.includes(qt.id);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setQuizTypes((prev) => prev.includes(qt.id) ? prev.filter((x) => x !== qt.id) : [...prev, qt.id]),
											className: `px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${active ? "bg-indigo-500/20 text-indigo-700 dark:text-indigo-200 border border-indigo-500/40" : "border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400"}`,
											children: qt.label
										}, qt.id);
									})
								})]
							}),
							notebook.lastQuizAttempt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between font-bold text-emerald-800 dark:text-emerald-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Score: ",
										notebook.lastQuizAttempt.score,
										"/",
										notebook.lastQuizAttempt.total,
										" (",
										notebook.lastQuizAttempt.percentage,
										"%)"
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Auto-synced mistakes to Mistake Bank" })]
								}), notebook.lastQuizAttempt.weakTopics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-amber-800 dark:text-amber-200",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Weak Topics Detected:" }),
										" ",
										notebook.lastQuizAttempt.weakTopics.join(", ")
									]
								})]
							}),
							notebook.lastQuizQuestions && notebook.lastQuizQuestions.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [notebook.lastQuizQuestions.map((q, idx) => {
									const resultItem = notebook.lastQuizAttempt?.breakdown.find((b) => b.questionId === q.id);
									const rightPool = q.matchPairs ? [...q.matchPairs.map((p) => p.right)].sort() : [];
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `rounded-xl border p-3.5 text-xs space-y-2 ${resultItem ? resultItem.isCorrect ? "border-emerald-500/40 bg-emerald-500/5" : "border-rose-500/40 bg-rose-500/5" : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50"}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center justify-between gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-indigo-700 dark:text-indigo-300 uppercase text-[10px]",
													children: [
														"Q",
														idx + 1,
														" · ",
														q.type.replace("_", " "),
														" · ",
														q.difficulty,
														" · ",
														q.conceptTag
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-slate-400",
													children: q.sourceRef
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-semibold text-slate-900 dark:text-white leading-snug",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: q.prompt })
											}),
											q.type === "mcq" && q.options && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "grid grid-cols-1 sm:grid-cols-2 gap-1.5",
												children: q.options.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: Boolean(resultItem),
													onClick: () => setQuizAnswers((p) => ({
														...p,
														[q.id]: opt
													})),
													className: `text-left rounded-lg border px-2.5 py-1.5 cursor-pointer ${quizAnswers[q.id] === opt ? "border-indigo-500 bg-indigo-500/15 font-semibold" : "border-slate-200 dark:border-slate-700 hover:border-indigo-400"}`,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
														inline: true,
														content: opt
													})
												}, opt))
											}),
											q.type === "true_false" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex gap-2",
												children: ["True", "False"].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: Boolean(resultItem),
													onClick: () => setQuizAnswers((p) => ({
														...p,
														[q.id]: opt
													})),
													className: `px-4 py-1.5 rounded-lg border font-semibold cursor-pointer ${quizAnswers[q.id] === opt ? "border-indigo-500 bg-indigo-500/15" : "border-slate-300 dark:border-slate-700"}`,
													children: opt
												}, opt))
											}),
											q.type === "match_following" && q.matchPairs && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "space-y-1.5",
												children: q.matchPairs.map((pair, pIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid grid-cols-1 sm:grid-cols-2 gap-2 items-center",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "rounded-lg bg-slate-100 dark:bg-slate-900 px-2.5 py-1.5 font-medium",
														children: [
															pIdx + 1,
															". ",
															pair.left
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
														disabled: Boolean(resultItem),
														value: matchSelections[q.id]?.[pair.left] || "",
														onChange: (e) => setMatchSelections((prev) => ({
															...prev,
															[q.id]: {
																...prev[q.id] || {},
																[pair.left]: e.target.value
															}
														})),
														className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "",
															children: "Select match..."
														}), rightPool.map((rOpt, rIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: rOpt,
															children: rOpt
														}, rIdx))]
													})]
												}, pIdx))
											}),
											[
												"fill_blank",
												"short",
												"application",
												"hots"
											].includes(q.type) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
												rows: q.type === "fill_blank" ? 1 : 2,
												disabled: Boolean(resultItem),
												value: quizAnswers[q.id] || "",
												onChange: (e) => setQuizAnswers((p) => ({
													...p,
													[q.id]: e.target.value
												})),
												placeholder: q.type === "fill_blank" ? "Type the missing word or value..." : "Write your step-by-step explanation / answer...",
												className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
											}),
											resultItem && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "pt-1.5 border-t border-slate-200 dark:border-slate-800 space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex items-center gap-1.5 font-bold",
													children: resultItem.isCorrect ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-emerald-600 dark:text-emerald-300 flex items-center gap-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), " Correct"]
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-rose-600 dark:text-rose-300 flex items-center gap-1",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-3.5 h-3.5" }),
															" Correct Answer: ",
															resultItem.correctAnswer
														]
													})
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-slate-600 dark:text-slate-300",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
														inline: true,
														content: resultItem.explanation
													})
												})]
											})
										]
									}, q.id);
								}), !notebook.lastQuizAttempt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: busyAction !== null,
									onClick: () => void handleSubmitQuiz(),
									className: "w-full min-h-[42px] rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-xs font-bold text-white cursor-pointer",
									children: busyAction === "evaluate_quiz" ? "Evaluating with AI..." : "Submit & Auto-Grade Quiz"
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400",
								children: [
									"Choose question formats above and click ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Generate Quiz" }),
									" to test your syllabus mastery."
								]
							})
						]
					}),
					activeTab === "presentation" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-sm font-bold text-slate-900 dark:text-white",
								children: "AI Presentation Generator"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400",
								children: "Intro, concepts, visual diagram specs, worked examples & PDF/HTML slide deck export"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [notebook.presentation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => downloadSlidesPdf(notebook.presentation, profile),
									className: "inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "PDF Slides"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleDownloadSlidesHtml,
									className: "inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "HTML Deck"]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: busyAction !== null,
									onClick: () => void handleGeneratePresentation(),
									className: "inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer",
									children: [busyAction === "presentation" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Presentation, { className: "w-3.5 h-3.5" }), notebook.presentation ? "Regenerate Deck" : "Generate Presentation"]
								})]
							})]
						}), notebook.presentation && notebook.presentation.slides[slideIdx] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								(() => {
									const slide = notebook.presentation.slides[slideIdx];
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border border-indigo-500/40 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-5 space-y-3 shadow-lg",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-[11px] text-sky-300",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "uppercase font-bold tracking-wider",
													children: [
														"Slide ",
														slide.slideNumber,
														" of ",
														notebook.presentation.slides.length,
														" · ",
														slide.slideType
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-slate-400",
													children: slide.sourceRef
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
												className: "text-base sm:text-lg font-bold text-white leading-snug",
												children: slide.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
												className: "space-y-1.5 text-xs sm:text-sm text-slate-200 list-disc pl-4",
												children: slide.bullets.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
													inline: true,
													content: b
												}) }, i))
											}),
											slide.visualDiagramSpec && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-sky-400/35 bg-sky-500/10 p-3 text-xs space-y-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "font-bold text-sky-300",
														children: ["Diagram: ", slide.visualDiagramSpec.diagramTitle]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex flex-wrap items-center gap-1.5",
														children: slide.visualDiagramSpec.elements.map((el, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "px-2 py-0.5 rounded bg-slate-900/90 border border-sky-500/40 font-medium",
															children: el
														}), i + 1 < slide.visualDiagramSpec.elements.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-sky-400",
															children: "→"
														})] }, i))
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-slate-300",
														children: slide.visualDiagramSpec.relationship
													})
												]
											}),
											slide.exampleBox && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs text-emerald-100",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Worked Example:" }),
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
														inline: true,
														content: slide.exampleBox
													})
												]
											})
										]
									});
								})(),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: slideIdx <= 0,
											onClick: () => setSlideIdx((i) => Math.max(0, i - 1)),
											className: "px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer",
											children: "Prev Slide"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: slideIdx + 1 >= notebook.presentation.slides.length,
											onClick: () => setSlideIdx((i) => Math.min(notebook.presentation.slides.length - 1, i + 1)),
											className: "px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer",
											children: "Next Slide"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowSpeakerNotes((s) => !s),
										className: "text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer",
										children: showSpeakerNotes ? "Hide Speaker Notes" : "Show Speaker Notes"
									})]
								}),
								showSpeakerNotes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 text-xs text-slate-700 dark:text-slate-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Speaker Notes:" }),
										" ",
										notebook.presentation.slides[slideIdx].speakerNotes
									]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400",
							children: [
								"Click ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Generate Presentation" }),
								" to build visually structured teaching slides with diagram blueprints & PDF export."
							]
						})]
					}),
					activeTab === "research_tools" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-sm font-bold text-slate-900 dark:text-white",
								children: "Advanced AI Research Suite"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400",
								children: "Compare chapters, extract formulas, timelines, confused concepts, worksheets & revision plans"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 sm:grid-cols-4 gap-1.5",
								children: RESEARCH_TOOLS_LIST.map((tool) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSelectedTool(tool.id),
									className: `text-left rounded-xl border p-2 text-[11px] cursor-pointer transition-colors ${selectedTool === tool.id ? "border-indigo-500 bg-indigo-500/12 text-indigo-700 dark:text-indigo-200 font-bold" : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400"}`,
									children: tool.label
								}, tool.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 space-y-2.5 text-xs",
								children: [
									selectedTool === "compare_chapters" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "font-semibold text-slate-700 dark:text-slate-200",
											children: [
												"Select Second Chapter to Compare with “",
												notebook.chapterTitle,
												"”"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: compareChapterKey || otherChapters[0]?.key || "",
											onChange: (e) => setCompareChapterKey(e.target.value),
											className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs",
											children: otherChapters.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: c.key,
												children: c.label
											}, c.key))
										})]
									}),
									selectedTool === "concept_diff" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											placeholder: "Concept A (e.g. Series Circuit)",
											value: conceptA,
											onChange: (e) => setConceptA(e.target.value),
											className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											placeholder: "Concept B (e.g. Parallel Circuit)",
											value: conceptB,
											onChange: (e) => setConceptB(e.target.value),
											className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: busyAction !== null,
										onClick: () => void handleRunResearchTool(),
										className: "w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer",
										children: [
											busyAction === "research_tools" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "w-3.5 h-3.5" }),
											"Run ",
											RESEARCH_TOOLS_LIST.find((t) => t.id === selectedTool)?.label
										]
									})
								]
							}),
							activeResearchOutput && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-3 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-sm text-slate-900 dark:text-white",
											children: activeResearchOutput.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [activeResearchOutput.worksheetQuestions && activeResearchOutput.worksheetQuestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => downloadResearchWorksheetPdf({
													title: activeResearchOutput.title,
													subject: notebook.subject,
													chapter: notebook.chapterTitle,
													summary: activeResearchOutput.summary,
													questions: activeResearchOutput.worksheetQuestions
												}, profile),
												className: "inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-2.5 py-1 text-[11px] font-semibold cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3 h-3" }), "Download Worksheet PDF"]
											}), activeResearchOutput.scheduleBlocks && activeResearchOutput.scheduleBlocks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													const today = /* @__PURE__ */ new Date(`${getLocalDateStr()}T12:00:00Z`);
													onSavePlanBatch(activeResearchOutput.scheduleBlocks.map((b, i) => {
														const d = new Date(today);
														d.setUTCDate(d.getUTCDate() + Math.max(0, b.dayOffset));
														return {
															id: `res_sched_${Date.now()}_${i}`,
															uid: profile.uid,
															date: d.toISOString().slice(0, 10),
															startTime: "18:00",
															durationMinutes: b.durationMinutes || 35,
															subject: notebook.subject,
															chapterTitle: `${notebook.chapterTitle}: ${b.focusTopic}`,
															taskType: b.taskType || "revision",
															completed: false,
															source: "ai"
														};
													})).then(() => notify("Added schedule blocks to Study Planner!"));
												},
												className: "inline-flex items-center gap-1 rounded-lg bg-emerald-600 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3 h-3" }), "Sync to Study Planner"]
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-slate-700 dark:text-slate-300 leading-relaxed",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: activeResearchOutput.summary })
									}),
									activeResearchOutput.sections.map((sec, sIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-bold text-indigo-700 dark:text-indigo-300",
												children: sec.heading
											}),
											sec.comparisonRows && sec.comparisonRows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "overflow-x-auto",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
													className: "w-full text-left border-collapse text-[11px]",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
														className: "border-b border-slate-300 dark:border-slate-700",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																className: "py-1.5 pr-2 font-bold",
																children: "Aspect"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																className: "py-1.5 pr-2 font-bold",
																children: "Item A"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																className: "py-1.5 font-bold",
																children: "Item B"
															})
														]
													}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
														className: "divide-y divide-slate-200 dark:divide-slate-800",
														children: sec.comparisonRows.map((row, rIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "py-1.5 pr-2 font-semibold",
																children: row.aspect
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "py-1.5 pr-2",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
																	inline: true,
																	content: row.itemA
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "py-1.5",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
																	inline: true,
																	content: row.itemB
																})
															})
														] }, rIdx))
													})]
												})
											}),
											sec.items.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
												className: "list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300",
												children: sec.items.map((it, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
													inline: true,
													content: it
												}) }, i))
											})
										]
									}, sIdx)),
									activeResearchOutput.worksheetQuestions && activeResearchOutput.worksheetQuestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-slate-900 dark:text-white",
											children: "Generated Worksheet Questions"
										}), activeResearchOutput.worksheetQuestions.map((wq) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg bg-slate-50 dark:bg-slate-950/60 p-2.5 space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-semibold",
												children: [
													"Q",
													wq.number,
													" [",
													wq.section,
													" · ",
													wq.marks,
													"M]: ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
														inline: true,
														content: wq.prompt
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] text-slate-500",
												children: ["Hint: ", wq.answerHint]
											})]
										}, wq.number))]
									}),
									activeResearchOutput.scheduleBlocks && activeResearchOutput.scheduleBlocks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-slate-900 dark:text-white",
											children: "Daily Revision Roadmap"
										}), activeResearchOutput.scheduleBlocks.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-950/60 px-2.5 py-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
													"Day ",
													b.dayOffset + 1,
													":"
												] }),
												" ",
												b.focusTopic,
												" (",
												b.taskType,
												")"
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono text-[11px] text-indigo-600 dark:text-indigo-300",
												children: [b.durationMinutes, "m"]
											})]
										}, i))]
									})
								]
							})
						]
					})
				]
			})
		]
	});
};
// src/components/views/ResearchStudioView.tsx
function fileToBase64(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			const result = String(reader.result || "");
			const commaIdx = result.indexOf(",");
			resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
		};
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Could not read file."));
		reader.readAsDataURL(file);
	});
}
var ResearchStudioView = ({ profile, isDemoMode, syllabi, progressMap, exams, upcomingExams, studyPlans, notes, mistakeVault, preselectedChapter, onClearPreselectedChapter, onSaveToNotes, onSavePlanBatch, onCaptureMistake, onNavigate }) => {
	const [mainTab, setMainTab] = (0, import_react.useState)("notebooks");
	const [selectedSubjectFilter, setSelectedSubjectFilter] = (0, import_react.useState)("All");
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [notebooksById, setNotebooksById] = (0, import_react.useState)(() => {
		const local = loadLocalNotebooks(profile.uid);
		return Object.fromEntries(local.map((n) => [n.id, n]));
	});
	const [activeNotebookId, setActiveNotebookId] = (0, import_react.useState)(null);
	const [mobilePane, setMobilePane] = (0, import_react.useState)("chat");
	const [studioOutputTab, setStudioOutputTab] = (0, import_react.useState)("study_guide");
	const [chatInput, setChatInput] = (0, import_react.useState)("");
	const [chatDepth, setChatDepth] = (0, import_react.useState)("intermediate");
	const [chatLength, setChatLength] = (0, import_react.useState)("detailed");
	const [sendingChat, setSendingChat] = (0, import_react.useState)(false);
	const [chatError, setChatError] = (0, import_react.useState)(null);
	const [playingMessageId, setPlayingMessageId] = (0, import_react.useState)(null);
	const msgAudioRef = (0, import_react.useRef)(null);
	const chatEndRef = (0, import_react.useRef)(null);
	const [sourceAddMode, setSourceAddMode] = (0, import_react.useState)("none");
	const [urlInput, setUrlInput] = (0, import_react.useState)("");
	const [textTitleInput, setTextTitleInput] = (0, import_react.useState)("");
	const [textBodyInput, setTextBodyInput] = (0, import_react.useState)("");
	const [noteTitleInput, setNoteTitleInput] = (0, import_react.useState)("");
	const [noteBodyInput, setNoteBodyInput] = (0, import_react.useState)("");
	const [extractingSource, setExtractingSource] = (0, import_react.useState)(false);
	const [sourceMsg, setSourceMsg] = (0, import_react.useState)(null);
	const fileInputRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const local = loadLocalNotebooks(profile.uid);
		setNotebooksById(Object.fromEntries(local.map((n) => [n.id, n])));
		if (isDemoMode || !profile.uid) return;
		let cancelled = false;
		loadUserNotebooksFromStore(profile.uid).then((remote) => {
			if (cancelled || remote.length === 0) return;
			setNotebooksById((prev) => {
				const merged = { ...prev };
				for (const r of remote) {
					const cur = merged[r.id];
					if (!cur || (r.updatedAtMs || 0) >= (cur.updatedAtMs || 0)) merged[r.id] = r;
				}
				saveLocalNotebooks(profile.uid, Object.values(merged));
				return merged;
			});
		}).catch(() => {});
		return () => {
			cancelled = true;
		};
	}, [profile.uid, isDemoMode]);
	const catalogEntries = (0, import_react.useMemo)(() => {
		const list = [];
		for (const syl of syllabi) for (const unit of syl.units) for (const chapter of unit.chapters) {
			const notebookId = buildChapterNotebookId(syl.board || profile.board, syl.classLevel || profile.classLevel, syl.subject, chapter.id);
			list.push({
				notebookId,
				syllabus: syl,
				unitTitle: unit.title,
				chapter,
				progress: progressMap[chapter.id]
			});
		}
		return list;
	}, [
		syllabi,
		profile.board,
		profile.classLevel,
		progressMap
	]);
	const persistNotebook = (nextNotebook) => {
		setNotebooksById((prev) => {
			const nextMap = {
				...prev,
				[nextNotebook.id]: nextNotebook
			};
			saveLocalNotebooks(profile.uid, Object.values(nextMap));
			return nextMap;
		});
		if (!isDemoMode && profile.uid) saveUserNotebookToStore(profile.uid, nextNotebook).catch((err) => {
			if (!isFirestoreOfflineOrNetworkError(err)) {}
		});
	};
	const openChapterNotebook = (syllabus, unitTitle, chapter) => {
		const nbId = buildChapterNotebookId(syllabus.board || profile.board, syllabus.classLevel || profile.classLevel, syllabus.subject, chapter.id);
		const initialized = buildInitialChapterNotebook(profile, syllabus, unitTitle, chapter, notebooksById[nbId]);
		persistNotebook(initialized);
		setActiveNotebookId(initialized.id);
		setMainTab("workspace");
		setMobilePane("chat");
		setChatError(null);
		setSourceMsg(null);
	};
	(0, import_react.useEffect)(() => {
		if (!preselectedChapter) return;
		const fallbackSubj = catalogEntries.find((entry) => {
			if (!(entry.syllabus.subject.toLowerCase() === preselectedChapter.subject.toLowerCase())) return false;
			if (preselectedChapter.chapterId && entry.chapter.id === preselectedChapter.chapterId) return true;
			if (preselectedChapter.chapterTitle && entry.chapter.title.toLowerCase() === preselectedChapter.chapterTitle.toLowerCase()) return true;
			return false;
		}) || catalogEntries.find((e) => e.syllabus.subject.toLowerCase() === preselectedChapter.subject.toLowerCase());
		if (fallbackSubj) openChapterNotebook(fallbackSubj.syllabus, fallbackSubj.unitTitle, fallbackSubj.chapter);
		onClearPreselectedChapter?.();
	}, [preselectedChapter, catalogEntries]);
	const activeEntry = (0, import_react.useMemo)(() => catalogEntries.find((e) => e.notebookId === activeNotebookId), [catalogEntries, activeNotebookId]);
	const activeNotebook = activeNotebookId ? notebooksById[activeNotebookId] : void 0;
	const updateActiveNotebook = (updater) => {
		if (!activeNotebook) return;
		const updated = updater(activeNotebook);
		persistNotebook(updated);
	};
	const allSavedNotebooks = (0, import_react.useMemo)(() => Object.values(notebooksById).sort((a, b) => (b.lastOpenedAtMs || 0) - (a.lastOpenedAtMs || 0)), [notebooksById]);
	const recentNotebooks = (0, import_react.useMemo)(() => allSavedNotebooks.slice(0, 6), [allSavedNotebooks]);
	const continueLearningNotebook = (0, import_react.useMemo)(() => allSavedNotebooks.find((n) => n.chatMessages.length > 0 || n.personalNotes.length > 0 || Boolean(n.studyGuide) || Boolean(n.mindMap)) || recentNotebooks[0], [allSavedNotebooks, recentNotebooks]);
	const recentGeneratedAssets = (0, import_react.useMemo)(() => {
		const items = [];
		for (const nb of allSavedNotebooks) {
			if (nb.studyGuide) items.push({
				id: `${nb.id}_sg`,
				notebookId: nb.id,
				subject: nb.subject,
				chapterTitle: nb.chapterTitle,
				assetType: "Study Guide",
				tab: "study_guide",
				atMs: nb.studyGuide.generatedAtMs || nb.updatedAtMs
			});
			if (nb.audioOverviewMeta) items.push({
				id: `${nb.id}_ao`,
				notebookId: nb.id,
				subject: nb.subject,
				chapterTitle: nb.chapterTitle,
				assetType: "Audio Podcast",
				tab: "audio_overview",
				atMs: nb.audioOverviewMeta.generatedAtMs || nb.updatedAtMs
			});
			if (nb.mindMap) items.push({
				id: `${nb.id}_mm`,
				notebookId: nb.id,
				subject: nb.subject,
				chapterTitle: nb.chapterTitle,
				assetType: "Mind Map",
				tab: "mind_map",
				atMs: nb.mindMap.generatedAtMs || nb.updatedAtMs
			});
			if (nb.flashcards?.length) items.push({
				id: `${nb.id}_fc`,
				notebookId: nb.id,
				subject: nb.subject,
				chapterTitle: nb.chapterTitle,
				assetType: `${nb.flashcards.length} Flashcards`,
				tab: "flashcards",
				atMs: nb.updatedAtMs
			});
			if (nb.presentation) items.push({
				id: `${nb.id}_pr`,
				notebookId: nb.id,
				subject: nb.subject,
				chapterTitle: nb.chapterTitle,
				assetType: `${nb.presentation.slides.length}-Slide Deck`,
				tab: "presentation",
				atMs: nb.presentation.generatedAtMs || nb.updatedAtMs
			});
		}
		return items.sort((a, b) => b.atMs - a.atMs).slice(0, 8);
	}, [allSavedNotebooks]);
	const filteredCatalog = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		return catalogEntries.filter((entry) => {
			if (selectedSubjectFilter !== "All" && entry.syllabus.subject !== selectedSubjectFilter) return false;
			if (!q) return true;
			const nb = notebooksById[entry.notebookId];
			const hay = [
				entry.syllabus.subject,
				entry.unitTitle,
				entry.chapter.title,
				entry.chapter.textbookRef || "",
				...entry.chapter.topics.flatMap((t) => [t.title, ...t.concepts]),
				...nb?.personalNotes.map((pn) => `${pn.title} ${pn.content}`) || [],
				...nb?.additionalSources.map((src) => `${src.title} ${src.textContent.slice(0, 600)}`) || []
			].join(" ").toLowerCase();
			return q.split(/\s+/).every((word) => hay.includes(word));
		});
	}, [
		catalogEntries,
		selectedSubjectFilter,
		searchQuery,
		notebooksById
	]);
	const handleSendChat = async (overridePrompt) => {
		if (!activeNotebook) return;
		const question = (overridePrompt ?? chatInput).trim();
		if (!question || sendingChat) return;
		setSendingChat(true);
		setChatError(null);
		if (!overridePrompt) setChatInput("");
		const userMsg = {
			id: `u_${Date.now()}`,
			role: "user",
			text: question,
			depth: chatDepth,
			detailLevel: chatLength,
			timestamp: (/* @__PURE__ */ new Date()).toISOString()
		};
		const nextHistory = [...activeNotebook.chatMessages, userMsg];
		updateActiveNotebook((prev) => ({
			...prev,
			chatMessages: nextHistory,
			updatedAtMs: Date.now()
		}));
		try {
			const sources = buildSourcesPayloadForNotebook(activeNotebook, activeEntry?.syllabus, activeEntry?.chapter);
			const result = await postAiJson("/api/studio/rag-chat", {
				question,
				board: activeNotebook.board,
				classLevel: activeNotebook.classLevel,
				subject: activeNotebook.subject,
				chapter: activeNotebook.chapterTitle,
				language: profile.preferredLanguage,
				depth: chatDepth,
				detailLevel: chatLength,
				sources,
				history: nextHistory.slice(-10).map((m) => ({
					role: m.role,
					text: m.text
				}))
			});
			const modelMsg = {
				id: `m_${Date.now()}`,
				role: "model",
				text: result.answer,
				depth: chatDepth,
				detailLevel: chatLength,
				citations: result.citations || [],
				followUpSuggestions: result.followUpSuggestions || [],
				bookmarked: false,
				timestamp: (/* @__PURE__ */ new Date()).toISOString()
			};
			updateActiveNotebook((prev) => ({
				...prev,
				chatMessages: [...prev.chatMessages, modelMsg],
				updatedAtMs: Date.now()
			}));
			window.setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 60);
		} catch (e) {
			setChatError(e instanceof Error ? e.message : "Unable to answer question right now.");
		} finally {
			setSendingChat(false);
		}
	};
	const handleFileUpload = async (files) => {
		if (!files || files.length === 0 || !activeNotebook) return;
		const file = files[0];
		setExtractingSource(true);
		setSourceMsg(null);
		try {
			const ext = file.name.split(".").pop()?.toLowerCase() || "";
			const kind = ext === "pdf" ? "pdf" : ext === "docx" || ext === "doc" ? "docx" : ext === "pptx" || ext === "ppt" ? "pptx" : "text";
			const base64 = kind === "text" ? void 0 : await fileToBase64(file);
			const rawText = kind === "text" ? await file.text() : void 0;
			const extracted = await postAiJson("/api/studio/extract-source", {
				kind,
				title: file.name,
				mimeType: file.type,
				dataBase64: base64,
				textContent: rawText
			});
			const newDoc = {
				id: `src_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
				kind: extracted.kind || kind,
				origin: "supplementary_upload",
				title: extracted.title || file.name,
				textContent: extracted.textContent,
				pageCount: extracted.pageCount,
				enabled: true,
				addedAtMs: Date.now()
			};
			updateActiveNotebook((prev) => ({
				...prev,
				additionalSources: [...prev.additionalSources, newDoc],
				updatedAtMs: Date.now()
			}));
			setSourceMsg(`Added supplementary source "${newDoc.title}" (${newDoc.textContent.length} chars indexed).`);
		} catch (e) {
			setSourceMsg(e instanceof Error ? e.message : "Could not extract file content.");
		} finally {
			setExtractingSource(false);
			if (fileInputRef.current) fileInputRef.current.value = "";
		}
	};
	const handleAddUrlSource = async () => {
		if (!activeNotebook || !urlInput.trim()) return;
		setExtractingSource(true);
		setSourceMsg(null);
		try {
			const extracted = await postAiJson("/api/studio/extract-source", {
				kind: "url",
				url: urlInput.trim()
			});
			const newDoc = {
				id: `url_${Date.now()}`,
				kind: "url",
				origin: "supplementary_upload",
				title: extracted.title || urlInput.trim(),
				textContent: extracted.textContent,
				url: extracted.url || urlInput.trim(),
				enabled: true,
				addedAtMs: Date.now()
			};
			updateActiveNotebook((prev) => ({
				...prev,
				additionalSources: [...prev.additionalSources, newDoc],
				updatedAtMs: Date.now()
			}));
			setUrlInput("");
			setSourceAddMode("none");
			setSourceMsg(`Indexed website reference "${newDoc.title}".`);
		} catch (e) {
			setSourceMsg(e instanceof Error ? e.message : "Could not fetch URL content.");
		} finally {
			setExtractingSource(false);
		}
	};
	const handleAddTextSource = () => {
		if (!activeNotebook || !textBodyInput.trim()) return;
		const newDoc = {
			id: `txt_${Date.now()}`,
			kind: "text",
			origin: "supplementary_upload",
			title: textTitleInput.trim() || "Pasted Study Material",
			textContent: textBodyInput.trim().slice(0, 22e3),
			enabled: true,
			addedAtMs: Date.now()
		};
		updateActiveNotebook((prev) => ({
			...prev,
			additionalSources: [...prev.additionalSources, newDoc],
			updatedAtMs: Date.now()
		}));
		setTextTitleInput("");
		setTextBodyInput("");
		setSourceAddMode("none");
		setSourceMsg(`Added supplementary text source "${newDoc.title}".`);
	};
	const handleSavePersonalNote = async () => {
		if (!activeNotebook || !noteBodyInput.trim()) return;
		const noteObj = {
			id: `pn_${Date.now()}`,
			title: noteTitleInput.trim() || `${activeNotebook.chapterTitle} Note`,
			content: noteBodyInput.trim().slice(0, 8e3),
			createdAtMs: Date.now(),
			updatedAtMs: Date.now()
		};
		updateActiveNotebook((prev) => ({
			...prev,
			personalNotes: [noteObj, ...prev.personalNotes],
			updatedAtMs: Date.now()
		}));
		setNoteTitleInput("");
		setNoteBodyInput("");
		setSourceAddMode("none");
		setSourceMsg("Saved personal note into this chapter notebook & AI context.");
	};
	const handlePlayMessageTts = async (msg) => {
		if (msgAudioRef.current) {
			msgAudioRef.current.pause();
			msgAudioRef.current = null;
		}
		if (playingMessageId === msg.id) {
			setPlayingMessageId(null);
			return;
		}
		setPlayingMessageId(msg.id);
		const entry = await fetchStudioTtsEntry(msg.text.slice(0, 1e3), profile.preferredLanguage, 11e3, "Kore");
		if (!entry) {
			setPlayingMessageId(null);
			return;
		}
		const audio = new Audio(entry.blobUrl);
		applyPitchPreservation(audio);
		msgAudioRef.current = audio;
		audio.onended = () => setPlayingMessageId(null);
		audio.play().catch(() => setPlayingMessageId(null));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-600/12 via-sky-500/8 to-violet-500/10 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300 flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), "Study Sphere – AI Research Studio & Personal Learning Intelligence"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg sm:text-xl font-bold text-slate-900 dark:text-white",
						children: mainTab === "workspace" && activeNotebook ? `${activeNotebook.subject} · ${activeNotebook.chapterTitle}` : mainTab === "learning_twin" ? "Personal AI Learning Twin & Smart Revision Engine" : `Class ${profile.classLevel} (${profile.board}) Chapter AI Notebooks`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-600 dark:text-slate-300 mt-0.5",
						children: "Powered directly by your verified Study Sphere syllabus, supplementary sources, and personal notes."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-1.5 shrink-0",
					children: [
						mainTab === "workspace" && activeNotebook && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setMainTab("notebooks"),
							className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), "All Notebooks"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setMainTab("notebooks"),
							className: `min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${mainTab === "notebooks" ? "bg-indigo-600 text-white" : "border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "w-3.5 h-3.5" }),
								"My AI Notebooks (",
								catalogEntries.length,
								")"
							]
						}),
						activeNotebook && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setMainTab("workspace"),
							className: `min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${mainTab === "workspace" ? "bg-indigo-600 text-white" : "border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3.5 h-3.5" }), "Active Workspace"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setMainTab("learning_twin"),
							className: `min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${mainTab === "learning_twin" ? "bg-emerald-600 text-white" : "border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brain, { className: "w-3.5 h-3.5" }), "AI Learning Twin"]
						})
					]
				})]
			}),
			mainTab === "notebooks" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/75 p-4 sm:p-5 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" }), "Continue Learning & Recent Notebooks"]
							}),
							continueLearningNotebook ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-xl border border-indigo-500/40 bg-indigo-500/8 p-3.5 space-y-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] font-semibold text-indigo-600 dark:text-indigo-300",
											children: [
												continueLearningNotebook.subject,
												" · ",
												continueLearningNotebook.unitTitle
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-sm font-bold text-slate-900 dark:text-white",
											children: continueLearningNotebook.chapterTitle
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] text-slate-500 dark:text-slate-400",
											children: [
												continueLearningNotebook.chatMessages.length,
												" chat messages ·",
												" ",
												continueLearningNotebook.personalNotes.length,
												" notes ·",
												" ",
												continueLearningNotebook.additionalSources.length,
												" uploads"
											]
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setActiveNotebookId(continueLearningNotebook.id);
											setMainTab("workspace");
										},
										className: "rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer shrink-0",
										children: "Resume"
									})]
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: "Pick any syllabus chapter below to open its instant AI Research Notebook."
							}),
							recentNotebooks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-semibold text-slate-500 dark:text-slate-400",
									children: "Recent Chapters"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-1.5",
									children: recentNotebooks.slice(0, 4).map((nb) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setActiveNotebookId(nb.id);
											setMainTab("workspace");
										},
										className: "text-left rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-2 hover:border-indigo-400 text-xs cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-900 dark:text-white truncate",
											children: nb.chapterTitle
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-slate-500 truncate",
											children: nb.subject
										})]
									}, nb.id))
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/75 p-4 sm:p-5 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300 flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-3.5 h-3.5" }), "Recently Generated Studio Materials"]
						}), recentGeneratedAssets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-5 text-center text-xs text-slate-500 dark:text-slate-400",
							children: "Study Guides, Audio Podcasts, Mind Maps, Flashcards, Presentations, and Quizzes generated in any chapter appear here for 1-click revision."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
							children: recentGeneratedAssets.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setActiveNotebookId(item.notebookId);
									setStudioOutputTab(item.tab);
									setMainTab("workspace");
									setMobilePane("studio");
								},
								className: "text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 hover:border-indigo-400 cursor-pointer flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-300",
										children: [
											item.assetType,
											" · ",
											item.subject
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-semibold text-slate-900 dark:text-white truncate",
										children: item.chapterTitle
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 shrink-0",
									children: "Open →"
								})]
							}, item.id))
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/75 p-4 sm:p-5 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col md:flex-row md:items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: "Cross-chapter search: search any concept, formula, chapter, or personal note...",
								className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: ["All", ...syllabi.map((s) => s.subject)].map((subj) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSelectedSubjectFilter(subj),
								className: `px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${selectedSubjectFilter === subj ? "bg-indigo-600 text-white" : "border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
								children: subj
							}, subj))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3",
						children: filteredCatalog.map((entry) => {
							const nb = notebooksById[entry.notebookId];
							const isWeak = Boolean(entry.progress?.isWeak);
							const isDone = Boolean(entry.progress?.completed);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 flex flex-col justify-between gap-3 hover:border-indigo-400 transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wide",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-indigo-600 dark:text-indigo-300 truncate",
												children: [
													entry.syllabus.subject,
													" · Class ",
													entry.syllabus.classLevel
												]
											}), isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-emerald-600 dark:text-emerald-300 flex items-center gap-0.5 shrink-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3" }), " Done"]
											}) : isWeak ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-amber-600 dark:text-amber-300 shrink-0",
												children: "Weak Focus"
											}) : null]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-bold text-slate-900 dark:text-white leading-snug",
											children: entry.chapter.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] text-slate-500 dark:text-slate-400",
											children: [
												entry.unitTitle,
												" · ",
												entry.chapter.textbookRef || entry.syllabus.textbookName
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2",
											children: entry.chapter.topics.map((t) => t.title).join(" · ")
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-500 dark:text-slate-400",
										children: nb ? `${nb.chatMessages.length} chats · ${nb.personalNotes.length} notes · ${nb.additionalSources.length} files` : `${entry.chapter.topics.length} syllabus topics ready`
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => openChapterNotebook(entry.syllabus, entry.unitTitle, entry.chapter),
										className: "rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer shrink-0",
										children: "Open Notebook"
									})]
								})]
							}, entry.notebookId);
						})
					})]
				})]
			}),
			mainTab === "learning_twin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LearningTwinPanel, {
				profile,
				syllabi,
				progressMap,
				exams,
				upcomingExams,
				studyPlans,
				notes,
				mistakeVault,
				notebooks: allSavedNotebooks,
				onOpenChapterNotebook: (subject, chapterId) => {
					const found = catalogEntries.find((e) => e.syllabus.subject === subject && e.chapter.id === chapterId);
					if (found) openChapterNotebook(found.syllabus, found.unitTitle, found.chapter);
				},
				onSyncRevisionCalendarToPlanner: onSavePlanBatch,
				onNavigate
			}),
			mainTab === "workspace" && activeNotebook && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "xl:hidden flex gap-1.5 p-1 rounded-xl bg-slate-200/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
					children: [
						{
							id: "sources",
							label: "1. Sources & Notes",
							icon: FileText
						},
						{
							id: "chat",
							label: "2. Ask Syllabus AI",
							icon: MessageSquare
						},
						{
							id: "studio",
							label: "3. Studio Outputs",
							icon: Sparkles
						}
					].map(({ id, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setMobilePane(id),
						className: `flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer ${mobilePane === id ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-300"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: label
						})]
					}, id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch xl:min-h-[720px]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
							className: `xl:col-span-3 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/80 overflow-hidden xl:max-h-[760px] ${mobilePane === "sources" ? "block" : "hidden xl:flex"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-4 h-4 text-indigo-500" }), "Sources & Saved Notes"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-semibold text-slate-500",
									children: [1 + activeNotebook.additionalSources.filter((s) => s.enabled).length, " active"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 overflow-y-auto p-3.5 space-y-3.5 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-emerald-500/40 bg-emerald-500/8 p-3 space-y-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold uppercase",
													children: "Official Syllabus"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold",
													children: "Primary Truth"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-bold text-slate-900 dark:text-white",
												children: activeNotebook.chapterTitle
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] text-slate-600 dark:text-slate-300",
												children: [
													activeNotebook.textbookName,
													" · ",
													activeNotebook.textbookRef || activeNotebook.unitTitle
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "pt-1 space-y-1",
												children: activeNotebook.topics.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] text-slate-700 dark:text-slate-200",
													children: [
														"• ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: t.title }),
														t.concepts.length > 0 ? `: ${t.concepts.slice(0, 4).join(", ")}` : ""
													]
												}, t.id))
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-bold text-slate-900 dark:text-white flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add Supplementary Material" }), extractingSource && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin text-indigo-500" })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												ref: fileInputRef,
												type: "file",
												accept: ".pdf,.docx,.pptx,.ppt,.txt,.md",
												className: "hidden",
												onChange: (e) => void handleFileUpload(e.target.files)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														disabled: extractingSource,
														onClick: () => fileInputRef.current?.click(),
														className: "inline-flex items-center justify-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200 px-2 py-1.5 text-[11px] font-semibold cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3 h-3" }), "PDF/DOCX/PPTX"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setSourceAddMode((m) => m === "url" ? "none" : "url"),
														className: "inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1.5 text-[11px] font-semibold cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3 h-3" }), "Website URL"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setSourceAddMode((m) => m === "text" ? "none" : "text"),
														className: "inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1.5 text-[11px] font-semibold cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePlus2, { className: "w-3 h-3" }), "Paste Text"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setSourceAddMode((m) => m === "note" ? "none" : "note"),
														className: "inline-flex items-center justify-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200 px-2 py-1.5 text-[11px] font-semibold cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, { className: "w-3 h-3" }), "Write Note"]
													})
												]
											}),
											sourceMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-1.5 text-[11px] text-sky-700 dark:text-sky-200",
												children: sourceMsg
											}),
											sourceAddMode === "url" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "url",
													value: urlInput,
													onChange: (e) => setUrlInput(e.target.value),
													placeholder: "https://ncert.nic.in/...",
													className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: extractingSource || !urlInput.trim(),
													onClick: () => void handleAddUrlSource(),
													className: "w-full rounded-lg bg-indigo-600 text-white py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50",
													children: "Fetch & Index Page"
												})]
											}),
											sourceAddMode === "text" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 space-y-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "text",
														value: textTitleInput,
														onChange: (e) => setTextTitleInput(e.target.value),
														placeholder: "Source Title (e.g. Teacher Handout)",
														className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
														rows: 4,
														value: textBodyInput,
														onChange: (e) => setTextBodyInput(e.target.value),
														placeholder: "Paste chapter extract, coaching notes, or derivation...",
														className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: !textBodyInput.trim(),
														onClick: handleAddTextSource,
														className: "w-full rounded-lg bg-indigo-600 text-white py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50",
														children: "Add Supplementary Source"
													})
												]
											}),
											sourceAddMode === "note" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-amber-500/40 p-2.5 space-y-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "text",
														value: noteTitleInput,
														onChange: (e) => setNoteTitleInput(e.target.value),
														placeholder: "Note Heading",
														className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
														rows: 3,
														value: noteBodyInput,
														onChange: (e) => setNoteBodyInput(e.target.value),
														placeholder: "Write your personal study summary or doubt...",
														className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: !noteBodyInput.trim(),
														onClick: () => void handleSavePersonalNote(),
														className: "w-full rounded-lg bg-amber-600 text-white py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50",
														children: "Save Note to Notebook"
													})
												]
											})
										]
									}),
									activeNotebook.additionalSources.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-bold text-slate-900 dark:text-white",
											children: [
												"Uploaded Sources (",
												activeNotebook.additionalSources.length,
												")"
											]
										}), activeNotebook.additionalSources.map((src) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg border border-slate-200 dark:border-slate-800 p-2 flex items-start justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "flex items-start gap-2 min-w-0 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "checkbox",
													checked: src.enabled,
													onChange: () => updateActiveNotebook((prev) => ({
														...prev,
														additionalSources: prev.additionalSources.map((s) => s.id === src.id ? {
															...s,
															enabled: !s.enabled
														} : s),
														updatedAtMs: Date.now()
													})),
													className: "mt-0.5"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-semibold text-slate-900 dark:text-white truncate",
														children: src.title
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-[10px] text-sky-600 dark:text-sky-300 uppercase",
														children: ["Supplementary · ", src.kind]
													})]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => updateActiveNotebook((prev) => ({
													...prev,
													additionalSources: prev.additionalSources.filter((s) => s.id !== src.id),
													updatedAtMs: Date.now()
												})),
												"aria-label": `Remove ${src.title}`,
												className: "text-slate-400 hover:text-rose-500 p-0.5 cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
											})]
										}, src.id))]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-bold text-slate-900 dark:text-white flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Saved Notebook Notes (",
												activeNotebook.personalNotes.length,
												")"
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setSourceAddMode("note"),
												className: "text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-0.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3" }), " Add"]
											})]
										}), activeNotebook.personalNotes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500",
											children: "Bookmark any AI explanation or write quick notes to keep them attached to this chapter."
										}) : activeNotebook.personalNotes.map((pn) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg border border-amber-500/30 bg-amber-500/6 p-2.5 space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-start justify-between gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-semibold text-slate-900 dark:text-white truncate",
													children: [pn.bookmarkedExplanation ? "🔖 " : "", pn.title]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => updateActiveNotebook((prev) => ({
														...prev,
														personalNotes: prev.personalNotes.filter((x) => x.id !== pn.id),
														updatedAtMs: Date.now()
													})),
													className: "text-slate-400 hover:text-rose-500 cursor-pointer",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3" })
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px] text-slate-700 dark:text-slate-300 line-clamp-3",
												children: pn.content
											})]
										}, pn.id))]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: `xl:col-span-4 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/80 overflow-hidden xl:max-h-[760px] ${mobilePane === "chat" ? "flex" : "hidden xl:flex"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3.5 border-b border-slate-200 dark:border-slate-800 space-y-2 bg-slate-50/80 dark:bg-slate-950/60",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "w-4 h-4 text-indigo-500" }), "Ask Your Syllabus AI"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
											children: profile.preferredLanguage
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2 text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-center gap-1",
											children: [
												"beginner",
												"intermediate",
												"advanced"
											].map((lvl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setChatDepth(lvl),
												className: `px-2 py-1 rounded-lg capitalize font-semibold cursor-pointer ${chatDepth === lvl ? "bg-indigo-600 text-white" : "border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
												children: lvl
											}, lvl))
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-center gap-1",
											children: ["short", "detailed"].map((len) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setChatLength(len),
												className: `px-2 py-1 rounded-lg capitalize font-semibold cursor-pointer ${chatLength === len ? "bg-emerald-600 text-white" : "border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
												children: len
											}, len))
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 overflow-y-auto p-3.5 space-y-3 min-h-[340px]",
									children: [
										activeNotebook.chatMessages.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-indigo-500/25 bg-indigo-500/5 p-4 space-y-3 text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-bold text-slate-900 dark:text-white",
													children: ["Grounded in ", activeNotebook.chapterTitle]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-slate-600 dark:text-slate-300",
													children: "Ask any concept question, derivation, real-life example, diagram explanation, or numerical step. Citations show exact syllabus vs uploaded sources without ever inventing page numbers."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex flex-wrap gap-1.5",
													children: [
														`Explain the main ideas of ${activeNotebook.chapterTitle} step-by-step`,
														`Give real-life examples for ${activeNotebook.topics[0]?.title || activeNotebook.chapterTitle}`,
														`What are the key formulas or rules here?`
													].map((prompt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => void handleSendChat(prompt),
														className: "text-left rounded-lg border border-indigo-500/35 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/10 cursor-pointer",
														children: prompt
													}, prompt))
												})
											]
										}),
										activeNotebook.chatMessages.map((msg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `rounded-xl p-3 text-xs space-y-2 ${msg.role === "user" ? "ml-6 bg-indigo-600 text-white" : "mr-2 border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-slate-800 dark:text-slate-100"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "leading-relaxed",
													children: msg.role === "user" ? msg.text : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, { content: msg.text })
												}),
												msg.citations && msg.citations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400",
														children: "Grounded Sources"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex flex-wrap gap-1",
														children: msg.citations.map((cit, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															title: cit.excerpt,
															className: `inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ${cit.origin === "official_syllabus" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : cit.origin === "personal_note" ? "bg-amber-500/15 text-amber-800 dark:text-amber-200" : "bg-sky-500/15 text-sky-700 dark:text-sky-300"}`,
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "w-2.5 h-2.5 shrink-0" }),
																cit.sourceLabel,
																" (",
																cit.pageOrRef,
																")"
															]
														}, i))
													})]
												}),
												msg.role === "model" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] text-slate-500 dark:text-slate-400",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-2",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																type: "button",
																onClick: () => void handlePlayMessageTts(msg),
																className: "inline-flex items-center gap-1 hover:text-indigo-500 cursor-pointer",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3 h-3" }), playingMessageId === msg.id ? "Stop Audio" : "Listen"]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																type: "button",
																onClick: () => {
																	const already = Boolean(msg.bookmarked);
																	updateActiveNotebook((prev) => ({
																		...prev,
																		chatMessages: prev.chatMessages.map((m) => m.id === msg.id ? {
																			...m,
																			bookmarked: !already
																		} : m),
																		personalNotes: !already ? [{
																			id: `bm_${msg.id}`,
																			title: `Bookmarked: ${activeNotebook.chapterTitle}`,
																			content: msg.text.slice(0, 5e3),
																			sourceMessageId: msg.id,
																			bookmarkedExplanation: true,
																			createdAtMs: Date.now(),
																			updatedAtMs: Date.now()
																		}, ...prev.personalNotes.filter((n) => n.sourceMessageId !== msg.id)] : prev.personalNotes,
																		updatedAtMs: Date.now()
																	}));
																},
																className: `inline-flex items-center gap-1 cursor-pointer ${msg.bookmarked ? "text-amber-600 dark:text-amber-300 font-bold" : "hover:text-amber-500"}`,
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "w-3 h-3" }), msg.bookmarked ? "Bookmarked" : "Bookmark"]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => void onSaveToNotes({
																	id: `chatnote_${Date.now()}`,
																	uid: profile.uid,
																	title: `${activeNotebook.chapterTitle} Explanation`,
																	subject: activeNotebook.subject,
																	chapter: activeNotebook.chapterTitle,
																	type: "note",
																	content: msg.text.slice(0, 8e3)
																}),
																className: "hover:text-emerald-500 cursor-pointer",
																children: "+ My Notes"
															})
														]
													})
												}),
												msg.role === "model" && msg.followUpSuggestions && msg.followUpSuggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex flex-wrap gap-1 pt-1",
													children: msg.followUpSuggestions.map((fup, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => void handleSendChat(fup),
														className: "text-left rounded-lg border border-indigo-500/30 bg-indigo-500/8 px-2 py-1 text-[10px] text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/15 cursor-pointer",
														children: ["↳ ", fup]
													}, idx))
												})
											]
										}, msg.id)),
										sendingChat && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 text-xs text-slate-500 flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin text-indigo-500" }), "Searching textbook & uploaded sources..."]
										}),
										chatError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300",
											children: chatError
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: chatEndRef })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: (e) => {
										e.preventDefault();
										handleSendChat();
									},
									className: "p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: chatInput,
										onChange: (e) => setChatInput(e.target.value),
										placeholder: `Ask about ${activeNotebook.chapterTitle}...`,
										className: "flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										disabled: sendingChat || !chatInput.trim(),
										className: "min-h-[36px] min-w-[36px] rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white flex items-center justify-center px-3 cursor-pointer",
										"aria-label": "Send question",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" })
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
							className: `xl:col-span-5 xl:max-h-[760px] ${mobilePane === "studio" ? "block" : "hidden xl:block"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioOutputsPanel, {
								profile,
								notebook: activeNotebook,
								syllabi,
								currentSyllabus: activeEntry?.syllabus,
								currentChapter: activeEntry?.chapter,
								activeTab: studioOutputTab,
								onTabChange: setStudioOutputTab,
								onUpdateNotebook: updateActiveNotebook,
								onSaveToNotes,
								onSavePlanBatch,
								onCaptureMistake
							})
						})
					]
				})]
			})
		]
	});
};
// src/components/views/StudioEcosystemView.tsx
var ALL_ROLES = [
	"student",
	"teacher",
	"parent",
	"school_admin",
	"platform_admin"
];
var STUDIO_CATALOG = [
	{
		id: "virtual-lab",
		title: "AI Virtual Laboratory Studio",
		subtitle: "Interactive physics, chemistry & biology simulations",
		category: "STEM & Math",
		icon: FlaskConical,
		accent: "from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-500",
		action: {
			kind: "nav",
			target: "ecosystem"
		},
		roles: ALL_ROLES,
		tip: "Experiment safely with pH, kinematics & science labs"
	},
	{
		id: "studio-3d",
		title: "3D Learning Studio",
		subtitle: "Interactive 3D geometry solids & atomic models",
		category: "STEM & Math",
		icon: Box,
		accent: "from-sky-500/20 to-cyan-500/10 border-sky-500/30 text-sky-500",
		action: {
			kind: "nav",
			target: "ecosystem"
		},
		roles: ALL_ROLES,
		tip: "Rotate Euler solids and orbital shells"
	},
	{
		id: "whiteboard",
		title: "AI Smart Whiteboard Studio",
		subtitle: "Draw equations, diagrams & get AI vision feedback",
		category: "AI Learning",
		icon: PenTool,
		accent: "from-indigo-500/20 to-violet-500/10 border-indigo-500/30 text-indigo-500",
		action: {
			kind: "nav",
			target: "ecosystem"
		},
		roles: [
			"student",
			"teacher",
			"school_admin",
			"platform_admin"
		],
		tip: "Sketch solutions & export PNG or save to Notes",
		offlineCapable: true
	},
	{
		id: "video-studio",
		title: "Interactive Learning Studio",
		subtitle: "3D models, STEM simulations, diagrams & visual concept explorer",
		category: "STEM & Math",
		icon: Film,
		accent: "from-rose-500/20 to-orange-500/10 border-rose-500/30 text-rose-500",
		action: {
			kind: "nav",
			target: "videos"
		},
		roles: ALL_ROLES,
		tip: "Explore 3D models, labs & interactive demonstrations"
	},
	{
		id: "comic-studio",
		title: "AI Comic Creation Studio",
		subtitle: "Educational comics, scripts & story universes",
		category: "Create & Design",
		icon: BookImage,
		accent: "from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-500",
		action: {
			kind: "nav",
			target: "comics"
		},
		roles: ALL_ROLES,
		tip: "Turn tricky chapters into illustrated comic books"
	},
	{
		id: "notes-studio",
		title: "AI Notes & Research Studio",
		subtitle: "Chapter notebooks, study guides & source-grounded chat",
		category: "AI Learning",
		icon: BookOpen,
		accent: "from-blue-500/20 to-indigo-500/10 border-blue-500/30 text-blue-500",
		action: {
			kind: "embed",
			tab: "research"
		},
		roles: ALL_ROLES,
		tip: "Ask questions directly from your syllabus",
		offlineCapable: true
	},
	{
		id: "flashcard-studio",
		title: "AI Flashcard & Revision Studio",
		subtitle: "Spaced-repetition active recall decks & revision",
		category: "Revision",
		icon: Layers,
		accent: "from-purple-500/20 to-fuchsia-500/10 border-purple-500/30 text-purple-500",
		action: {
			kind: "nav",
			target: "revision"
		},
		roles: ALL_ROLES,
		tip: "Drill definitions, formulas & dates daily",
		offlineCapable: true
	},
	{
		id: "presentation-studio",
		title: "AI Presentation Studio",
		subtitle: "AI slide deck builder, speaker notes & HTML export",
		category: "Create & Design",
		icon: Presentation,
		accent: "from-indigo-500/20 to-sky-500/10 border-indigo-500/30 text-indigo-400",
		action: {
			kind: "embed",
			tab: "presentation"
		},
		roles: [
			"student",
			"teacher",
			"school_admin",
			"platform_admin"
		],
		tip: "Present fullscreen or export standalone slides"
	},
	{
		id: "graphic-studio",
		title: "AI Graphic Design & Poster Studio",
		subtitle: "Formula cards, infographics, posters & PNG export",
		category: "Create & Design",
		icon: Palette,
		accent: "from-pink-500/20 to-rose-500/10 border-pink-500/30 text-pink-500",
		action: {
			kind: "embed",
			tab: "graphic"
		},
		roles: [
			"student",
			"teacher",
			"school_admin",
			"platform_admin"
		],
		tip: "Design revision posters & export PNG",
		offlineCapable: true
	},
	{
		id: "document-studio",
		title: "AI Document & PDF Studio",
		subtitle: "Lab reports, essays, lesson plans & print-ready PDF",
		category: "Create & Design",
		icon: FileText,
		accent: "from-teal-500/20 to-emerald-500/10 border-teal-500/30 text-teal-500",
		action: {
			kind: "embed",
			tab: "document"
		},
		roles: ALL_ROLES,
		tip: "Draft with AI & print to clean PDF"
	},
	{
		id: "mindmap-studio",
		title: "AI Mind Map Studio",
		subtitle: "Interactive radial concept maps with SVG export",
		category: "Revision",
		icon: Network,
		accent: "from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-500",
		action: {
			kind: "embed",
			tab: "mindmap"
		},
		roles: ALL_ROLES,
		tip: "Map chapters visually & zoom subtopics",
		offlineCapable: true
	},
	{
		id: "coding-studio",
		title: "AI Coding Studio",
		subtitle: "Sandboxed HTML/CSS/JS runner & AI code mentor",
		category: "Coding & Tech",
		icon: CodeXml,
		accent: "from-emerald-500/20 to-lime-500/10 border-emerald-500/30 text-emerald-400",
		action: {
			kind: "embed",
			tab: "coding"
		},
		roles: [
			"student",
			"teacher",
			"school_admin",
			"platform_admin"
		],
		tip: "Run code safely & debug with AI",
		offlineCapable: true
	},
	{
		id: "career-studio",
		title: "Career & Scholarship Studio",
		subtitle: "Pathways, roadmaps & official scholarship portals",
		category: "Career & Future",
		icon: Compass,
		accent: "from-amber-500/20 to-yellow-500/10 border-amber-500/30 text-amber-500",
		action: {
			kind: "embed",
			tab: "career"
		},
		roles: ALL_ROLES,
		tip: "Plan streams, exams & verified official portals"
	},
	{
		id: "math-formula-studio",
		title: "Mathematics & Formula Explorer",
		subtitle: "Step-by-step proofs, algebra, geometry & numericals",
		category: "STEM & Math",
		icon: Calculator,
		accent: "from-blue-500/20 to-cyan-500/10 border-blue-500/30 text-blue-500",
		action: {
			kind: "preset",
			preset: {
				id: "math-formula",
				title: "Mathematics & Formula Explorer",
				subtitle: "Derive formulas, solve numericals step by step & practice similar board questions",
				placeholder: "e.g., Quadratic Formula, Trigonometry Identities, Surface Areas & Volumes",
				defaultSubject: "Mathematics",
				modeLabel: "STEM & Math Studio",
				promptPrefix: "Act as an expert Mathematics tutor. Show the core formula, variable meanings, derivation intuition, 2 worked numericals step-by-step, and 3 practice problems with answers.",
				quickTopics: [
					"Quadratic Formula",
					"Trigonometric Identities",
					"Arithmetic Progressions",
					"Circle Theorems"
				]
			}
		},
		roles: ALL_ROLES,
		tip: "Worked examples + practice problems in one sheet"
	},
	{
		id: "science-experiment-studio",
		title: "Science Experiment Planner",
		subtitle: "Aim, apparatus, procedure, observations & viva prep",
		category: "STEM & Math",
		icon: Wrench,
		accent: "from-teal-500/20 to-green-500/10 border-teal-500/30 text-teal-500",
		action: {
			kind: "preset",
			preset: {
				id: "science-exp",
				title: "Science Experiment Planner",
				subtitle: "Structured Physics, Chemistry & Biology lab write-ups with safety checks and viva questions",
				placeholder: "e.g., Ohm’s Law Verification, Acid-Base Indicators, Stomata Slide Observation",
				defaultSubject: "Science",
				modeLabel: "Science Lab Studio",
				promptPrefix: "Act as a practical Science lab instructor. Produce a clean lab manual entry: Aim, Apparatus/Materials, Safety Precautions, Procedure, Observation Table template, Expected Conclusion, and 5 viva Q&As.",
				quickTopics: [
					"Ohm’s Law Circuit",
					"Refraction via Glass Slab",
					"pH of Household Solutions",
					"Photosynthesis Leaf Test"
				]
			}
		},
		roles: ALL_ROLES,
		tip: "Generate clean lab records & viva prep"
	},
	{
		id: "language-writing-studio",
		title: "Languages, Grammar & Writing Studio",
		subtitle: "English, Telugu & Hindi essays, letters, grammar & translation",
		category: "Languages",
		icon: Languages,
		accent: "from-violet-500/20 to-purple-500/10 border-violet-500/30 text-violet-500",
		action: {
			kind: "preset",
			preset: {
				id: "language-writing",
				title: "Languages, Grammar & Writing Studio",
				subtitle: "Essays, formal/informal letters, grammar drills, vocabulary & bilingual translation",
				placeholder: "e.g., Formal letter to Principal, Active vs Passive Voice, Translate paragraph to Telugu",
				defaultSubject: "English",
				modeLabel: "Language Studio",
				promptPrefix: "Act as a multilingual Language & Writing coach. Give clear grammar rules, model writing/translation, key vocabulary meanings, and common mistakes to avoid.",
				quickTopics: [
					"Formal Letter Format",
					"Essay on Renewable Energy",
					"Tenses Quick Drill",
					"Bilingual Vocabulary List"
				]
			}
		},
		roles: ALL_ROLES,
		tip: "Supports English, Telugu, Hindi & more"
	},
	{
		id: "worksheet-exam-studio",
		title: "Worksheet & Question Paper Studio",
		subtitle: "Structured MCQs, short/long answers & marking schemes",
		category: "Exams & Prep",
		icon: ClipboardCheck,
		accent: "from-rose-500/20 to-pink-500/10 border-rose-500/30 text-rose-500",
		action: {
			kind: "preset",
			preset: {
				id: "worksheet-maker",
				title: "Worksheet & Question Paper Studio",
				subtitle: "Generate chapter worksheets with answer keys and step-wise marking schemes",
				placeholder: "e.g., Class 10 Electricity 25-mark worksheet with MCQs and numericals",
				defaultSubject: "Science",
				modeLabel: "Exam Prep Studio",
				promptPrefix: "Create a balanced printable practice worksheet/question paper with Sections A (MCQ), B (Short Answer), C (Long Answer/Numerical), followed by a separate Answer Key and Marking Scheme.",
				quickTopics: [
					"Light Reflection 20-Mark Test",
					"Real Numbers Practice Sheet",
					"Chemical Equations Quiz",
					"Nationalism in India Revision"
				]
			}
		},
		roles: ALL_ROLES,
		tip: "Print to PDF or save straight to My Notes"
	},
	{
		id: "exam-centre-studio",
		title: "Mock Exam & AI Evaluator Centre",
		subtitle: "Timed tests & handwritten answer-sheet grading",
		category: "Exams & Prep",
		icon: ClipboardCheck,
		accent: "from-orange-500/20 to-red-500/10 border-orange-500/30 text-orange-500",
		action: {
			kind: "nav",
			target: "exams"
		},
		roles: ALL_ROLES,
		tip: "Practice under real exam timer & get feedback"
	},
	{
		id: "python-logic-studio",
		title: "Python, AI & Logic Builder Studio",
		subtitle: "Beginner-to-pro Python programs, algorithms & AI concepts",
		category: "Coding & Tech",
		icon: CodeXml,
		accent: "from-sky-500/20 to-indigo-500/10 border-sky-500/30 text-sky-500",
		action: {
			kind: "preset",
			preset: {
				id: "python-logic",
				title: "Python, AI & Logic Builder Studio",
				subtitle: "Learn Python syntax, flowcharts, problem decomposition & beginner AI concepts",
				placeholder: "e.g., Prime number checker in Python, Explain how Neural Networks work",
				defaultSubject: "Computer Science",
				modeLabel: "Coding & Tech Studio",
				promptPrefix: "Act as a friendly Computer Science & Python mentor. Provide step-by-step logic, clean commented Python code, dry-run trace, time complexity intuition, and 2 mini challenges.",
				quickTopics: [
					"Python Loops & Lists",
					"Binary Search Explained",
					"How Machine Learning Works",
					"Build a Calculator Logic"
				]
			}
		},
		roles: [
			"student",
			"teacher",
			"school_admin",
			"platform_admin"
		],
		tip: "Clear commented code + dry-run walkthroughs"
	},
	{
		id: "teacher-lesson-studio",
		title: "Teacher Lesson & Assignment Studio",
		subtitle: "45-minute lesson plans, rubrics & classroom quizzes",
		category: "Teacher & School",
		icon: GraduationCap,
		accent: "from-emerald-500/20 to-blue-500/10 border-emerald-500/30 text-emerald-600",
		action: {
			kind: "preset",
			preset: {
				id: "teacher-lesson",
				title: "Teacher Lesson & Assignment Studio",
				subtitle: "Structured lesson plans, board activities, homework prompts & grading rubrics",
				placeholder: "e.g., 45-min lesson plan on Carbon and its Compounds for Class 10",
				defaultSubject: "Science",
				modeLabel: "Teacher Studio",
				promptPrefix: "Act as an experienced curriculum designer. Create a practical 45-minute classroom lesson plan: Learning Objectives, Warm-Up (5m), Core Concept Teaching (20m), Activity/Board Work (10m), Quick Exit Quiz (5m), Homework & Rubric.",
				quickTopics: [
					"Class 10 Electricity Lesson Plan",
					"Triangles Proof Activity",
					"Democracy Case Study Debate",
					"5-Question Exit Ticket"
				]
			}
		},
		roles: [
			"teacher",
			"school_admin",
			"platform_admin"
		],
		tip: "Save reusable lesson sheets & print PDFs"
	},
	{
		id: "quick-revision-studio",
		title: "Last-Minute Quick Revision Studio",
		subtitle: "1-page cheat sheets, key dates, definitions & traps",
		category: "Revision",
		icon: Sparkles,
		accent: "from-fuchsia-500/20 to-pink-500/10 border-fuchsia-500/30 text-fuchsia-500",
		action: {
			kind: "preset",
			preset: {
				id: "quick-revision",
				title: "Last-Minute Quick Revision Studio",
				subtitle: "High-yield 1-page summaries, formulas, common mistakes & rapid self-check",
				placeholder: "e.g., Acids Bases and Salts 1-page exam revision sheet",
				defaultSubject: "Science",
				modeLabel: "Revision Studio",
				promptPrefix: "Create a high-yield 1-page rapid revision sheet: Must-Know Definitions, Formulas/Key Dates, Top 5 Exam Traps to Avoid, Mnemonics/Memory Tricks, and 5 Rapid-Fire Check Questions with answers.",
				quickTopics: [
					"Life Processes Cheat Sheet",
					"Quadratic Equations Summary",
					"Metals & Non-Metals Key Points",
					"Power Sharing Rapid Notes"
				]
			}
		},
		roles: ALL_ROLES,
		tip: "High-yield summary before any class test"
	},
	{
		id: "interview-skill-studio",
		title: "Interview & Communication Studio",
		subtitle: "Viva practice, presentations, debates & speech coaching",
		category: "Career & Future",
		icon: GraduationCap,
		accent: "from-indigo-500/20 to-purple-500/10 border-indigo-500/30 text-indigo-500",
		action: {
			kind: "preset",
			preset: {
				id: "interview-skills",
				title: "Interview & Communication Studio",
				subtitle: "Practice viva answers, scholarship interviews, debates & confident speech scripts",
				placeholder: "e.g., Scholarship interview practice for Class 10 student, 2-min speech on AI",
				defaultSubject: "English",
				modeLabel: "Career & Communication Studio",
				promptPrefix: "Act as a supportive communication & interview coach. Provide likely questions, strong sample answers, body-language/delivery tips, and a short practice drill.",
				quickTopics: [
					"Science Fair Viva Prep",
					"Scholarship Interview Q&A",
					"2-Minute School Speech",
					"Debate Opening Statement"
				]
			}
		},
		roles: ALL_ROLES,
		tip: "Build confidence for vivas, speeches & interviews"
	}
];
var CATEGORY_TABS = [
	"All",
	"Favorites",
	"Recent",
	"AI Learning",
	"Exams & Prep",
	"Create & Design",
	"STEM & Math",
	"Languages",
	"Coding & Tech",
	"Revision",
	"Creative",
	"Teacher & School",
	"Career & Future"
];
function loadIdList(key) {
	try {
		const parsed = JSON.parse(window.localStorage.getItem(key) || "[]");
		return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
	} catch {
		return [];
	}
}
var StudioEcosystemView = ({ profile, isDemoMode, syllabi, progressMap, exams, upcomingExams, studyPlans, notes, mistakeVault, preselectedChapter, onClearPreselectedChapter, onSaveToNotes, onSavePlanBatch, onCaptureMistake, onNavigate }) => {
	const favKey = `ss_studio_favs_v1_${profile.uid}`;
	const recentKey = `ss_studio_recent_v1_${profile.uid}`;
	const [activeStudio, setActiveStudio] = (0, import_react.useState)(preselectedChapter ? "research" : "hub");
	const [activePreset, setActivePreset] = (0, import_react.useState)(null);
	const [categoryFilter, setCategoryFilter] = (0, import_react.useState)("All");
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [favorites, setFavorites] = (0, import_react.useState)(() => loadIdList(favKey));
	const [recents, setRecents] = (0, import_react.useState)(() => loadIdList(recentKey));
	typeof navigator !== "undefined" && navigator.onLine;
	const accessibleStudios = (0, import_react.useMemo)(() => {
		return [...STUDIO_CATALOG, ...EXTRA_STUDIO_CATALOG.map((item) => ({
			id: item.id,
			title: item.title,
			subtitle: item.subtitle,
			category: item.category,
			icon: item.icon,
			accent: item.accent,
			action: {
				kind: "preset",
				preset: item.preset
			},
			roles: item.roles,
			tip: item.tip
		}))].filter((s) => s.roles.includes(profile.role));
	}, [profile.role]);
	const toggleFavorite = (studioId, e) => {
		e.stopPropagation();
		setFavorites((prev) => {
			const next = prev.includes(studioId) ? prev.filter((id) => id !== studioId) : [studioId, ...prev];
			try {
				window.localStorage.setItem(favKey, JSON.stringify(next));
			} catch {}
			return next;
		});
	};
	const openStudioCard = (studio) => {
		setRecents((prev) => {
			const next = [studio.id, ...prev.filter((id) => id !== studio.id)].slice(0, 8);
			try {
				window.localStorage.setItem(recentKey, JSON.stringify(next));
			} catch {}
			return next;
		});
		if (studio.action.kind === "embed") {
			setActivePreset(null);
			setActiveStudio(studio.action.tab);
		} else if (studio.action.kind === "preset") {
			setActivePreset(studio.action.preset);
			setActiveStudio("preset");
		} else onNavigate(studio.action.target);
	};
	const filteredStudios = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		return accessibleStudios.filter((s) => {
			if (categoryFilter === "Favorites") return favorites.includes(s.id);
			if (categoryFilter === "Recent") return recents.includes(s.id);
			if (categoryFilter !== "All" && s.category !== categoryFilter) return false;
			return true;
		}).filter((s) => {
			if (!q) return true;
			return s.title.toLowerCase().includes(q) || s.subtitle.toLowerCase().includes(q) || s.category.toLowerCase().includes(q) || s.tip.toLowerCase().includes(q);
		}).sort((a, b) => {
			if (categoryFilter === "Recent") return recents.indexOf(a.id) - recents.indexOf(b.id);
			return 0;
		});
	}, [
		accessibleStudios,
		categoryFilter,
		searchQuery,
		favorites,
		recents
	]);
	const renderEmbeddedHeader = (title, subtitle) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200/75 dark:border-slate-800/75",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => {
					setActiveStudio("hub");
					setActivePreset(null);
				},
				className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 transition-colors",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Studios" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white truncate",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate",
					children: subtitle
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "shrink-0 flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: "ss-studio-switch",
				className: "sr-only",
				children: "Switch studio workspace"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				id: "ss-studio-switch",
				value: activeStudio === "preset" ? "hub" : activeStudio,
				onChange: (e) => {
					const next = e.target.value;
					setActivePreset(null);
					setActiveStudio(next);
				},
				className: "min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "hub",
						children: "Switch Studio..."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "research",
						children: "AI Notes & Research"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "presentation",
						children: "Presentation Studio"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "graphic",
						children: "Graphic Design Studio"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "document",
						children: "Document Studio"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "mindmap",
						children: "Mind Map Studio"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "coding",
						children: "Coding Studio"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "career",
						children: "Career & Scholarships"
					})
				]
			})]
		})]
	});
	if (activeStudio === "research") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [renderEmbeddedHeader("AI Notes & Research Studio", "Source-grounded notebooks, study guides & syllabus chat"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResearchStudioView, {
			profile,
			isDemoMode,
			syllabi,
			progressMap,
			exams,
			upcomingExams,
			studyPlans,
			notes,
			mistakeVault,
			preselectedChapter,
			onClearPreselectedChapter,
			onSaveToNotes,
			onSavePlanBatch,
			onCaptureMistake,
			onNavigate
		})]
	});
	if (activeStudio === "presentation") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [renderEmbeddedHeader("AI Presentation Studio", "Build, present fullscreen & export multi-slide decks"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresentationStudio, {
		profile,
		onSaveToNotes
	})] });
	if (activeStudio === "graphic") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [renderEmbeddedHeader("AI Graphic Design Studio", "Create formula cards, study posters & download PNG"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraphicDesignStudio, { profile })] });
	if (activeStudio === "document") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [renderEmbeddedHeader("AI Document Studio", "Lab reports, essays, lesson plans & print-ready PDF"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocumentStudio, {
		profile,
		onSaveToNotes
	})] });
	if (activeStudio === "mindmap") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [renderEmbeddedHeader("AI Mind Map Studio", "Interactive concept maps with zoom & SVG export"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MindMapStudio, {
		profile,
		onSaveNote: onSaveToNotes
	})] });
	if (activeStudio === "coding") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [renderEmbeddedHeader("AI Coding Studio", "Sandboxed HTML/CSS/JS playground & AI code mentor"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodingStudio, { profile })] });
	if (activeStudio === "career") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [renderEmbeddedHeader("Career & Scholarship Centre", "Pathways, roadmaps & verified official portals"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CareerScholarshipStudio, {
		profile,
		onSaveToNotes
	})] });
	if (activeStudio === "preset" && activePreset) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [renderEmbeddedHeader(activePreset.title, activePreset.subtitle), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UniversalAiStudio, {
		profile,
		preset: activePreset,
		onSaveToNotes
	})] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: "Study Studios",
				description: `${accessibleStudios.length} dedicated workspaces for ${profile.role.replace("_", " ")} learning — search, favorite, and open any studio.`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "search",
						value: searchQuery,
						onChange: (e) => setSearchQuery(e.target.value),
						placeholder: "Search studios (e.g., Math, Coding, Telugu, Worksheet, Career, Lesson Plan...)",
						"aria-label": "Search studios",
						className: "w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 text-sm text-slate-900 dark:text-white"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1.5",
					children: CATEGORY_TABS.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setCategoryFilter(cat),
						className: `min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer touch-manipulation select-none active:scale-[0.98] transition-transform ${categoryFilter === cat ? "bg-indigo-600 text-white" : "bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}`,
						children: [
							cat === "Favorites" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3 h-3" }),
							cat === "Recent" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: cat })
						]
					}, cat))
				})]
			}),
			filteredStudios.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-8 text-center space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-base font-bold text-slate-900 dark:text-white",
					children: "No studios match this filter"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400",
					children: "Tap “All” or clear your search to explore every available Study Sphere studio."
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
				children: filteredStudios.map((studio) => {
					const Icon = studio.icon;
					const isFav = favorites.includes(studio.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative group",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => openStudioCard(studio),
							className: "ss-glass-panel ss-glass-interactive w-full h-full rounded-2xl p-5 pr-12 text-left border border-slate-200/70 dark:border-slate-800 flex flex-col gap-3 cursor-pointer touch-manipulation select-none active:scale-[0.985]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between w-full gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `w-11 h-11 rounded-xl border bg-gradient-to-br flex items-center justify-center shrink-0 ${studio.accent}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-5 h-5" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-semibold text-slate-400 text-right",
										children: studio.category
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-base font-bold text-slate-900 dark:text-white",
										children: studio.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400 mt-1",
										children: studio.subtitle
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full mt-auto pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-indigo-600 dark:text-indigo-300 font-semibold gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: studio.tip
									}), studio.offlineCapable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-emerald-600 dark:text-emerald-400 shrink-0",
										children: "Offline OK"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Atom, { className: "w-3.5 h-3.5 shrink-0 opacity-70" })]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": isFav ? `Remove ${studio.title} from favorites` : `Save ${studio.title} to favorites`,
							onClick: (e) => toggleFavorite(studio.id, e),
							className: "absolute top-3.5 right-3.5 min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center text-slate-400 hover:text-amber-500 cursor-pointer touch-manipulation select-none",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-4 h-4 ${isFav ? "fill-amber-400 text-amber-400" : ""}` })
						})]
					}, studio.id);
				})
			})
		]
	});
};
export { StudioEcosystemView };
