import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Cn as FileText, Hn as ClipboardCheck, J as ShieldAlert, Mr as require_react, Nn as Download, Q as Search, ct as Plus, hr as BookmarkCheck, it as RefreshCw, k as Trash2, l as require_jsx_runtime, ot as Printer, pr as Bookmark, qn as CircleCheck, rr as Calendar, tn as ImagePlus, tr as ChartColumn, wn as FileSearch, y as Users, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { t as E } from "./vendor-pdf-Jli-gJ1J.js";
import { a as SurfaceCard, i as SectionHeading, n as MetricTile, o as WorkspaceTabs, r as PageHeader, t as EmptyState } from "./DesignSystem-C4yQRzn9.js";
// src/components/views/ExamPrepCentreView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var BOARDS = [
	"AP SSC",
	"Telangana SSC",
	"CBSE",
	"ICSE",
	"State Board",
	"IB / Cambridge"
];
var STARTER_BANK = [
	{
		id: "bk_1",
		board: "CBSE",
		grade: "10",
		subject: "Physics",
		chapter: "Electricity",
		topic: "Ohm's Law",
		type: "Numerical",
		difficulty: "Medium",
		sourceTag: "Important",
		prompt: "A conductor draws 0.4 A when connected to a 12 V supply. Find its resistance and the current if voltage drops to 6 V.",
		answer: "R = V/I = 12/0.4 = 30 Ω. At 6 V, I = 6/30 = 0.2 A."
	},
	{
		id: "bk_2",
		board: "AP SSC",
		grade: "10",
		subject: "Physics",
		chapter: "Reflection & Refraction",
		topic: "Lens Formula",
		type: "Short",
		difficulty: "Medium",
		sourceTag: "PYQ Pattern",
		prompt: "Distinguish between real and virtual images formed by a convex lens with one ray-position condition for each.",
		answer: "Real image forms on screen when object is beyond F; virtual erect magnified image forms when object is between F and optic centre O."
	},
	{
		id: "bk_3",
		board: "Telangana SSC",
		grade: "10",
		subject: "Chemistry",
		chapter: "Acids, Bases & Salts",
		topic: "pH Scale",
		type: "Competency",
		difficulty: "Easy",
		sourceTag: "Common Misconception",
		prompt: "Two solutions A (pH 2) and B (pH 5) are compared. Which has higher H+ ion concentration and by roughly how many times?",
		answer: "Solution A is stronger acid; each pH step is 10×, so 10^(5−2) = 1000× more H+ ions."
	},
	{
		id: "bk_4",
		board: "CBSE",
		grade: "10",
		subject: "Biology",
		chapter: "Life Processes",
		topic: "Photosynthesis",
		type: "MCQ",
		difficulty: "Easy",
		sourceTag: "Important",
		prompt: "During photosynthesis, oxygen gas is released primarily from the splitting of:",
		answer: "Water (H₂O) during the light-dependent photolysis reaction."
	},
	{
		id: "bk_5",
		board: "ICSE",
		grade: "10",
		subject: "Mathematics",
		chapter: "Quadratic Equations",
		topic: "Discriminant",
		type: "Short",
		difficulty: "Medium",
		sourceTag: "Common Misconception",
		prompt: "Find the nature of roots of 2x² − 4x + 3 = 0 without solving completely.",
		answer: "D = b² − 4ac = (−4)² − 4(2)(3) = 16 − 24 = −8 < 0, so no real roots."
	},
	{
		id: "bk_6",
		board: "CBSE",
		grade: "12",
		subject: "Physics",
		chapter: "Electrostatics",
		topic: "Gauss Law",
		type: "Long",
		difficulty: "Hard",
		sourceTag: "PYQ Pattern",
		prompt: "State Gauss’s Law and derive the electric field due to an infinitely long uniformly charged straight wire.",
		answer: "∮E·dA = q_enc/ε₀. Using a cylindrical Gaussian surface of radius r and length L: E = λ / (2πε₀r)."
	},
	{
		id: "bk_7",
		board: "CBSE",
		grade: "11",
		subject: "Chemistry",
		chapter: "Chemical Bonding",
		topic: "Hybridization",
		type: "Short",
		difficulty: "Medium",
		sourceTag: "Important",
		prompt: "Explain why water (H₂O) has a bent shape (~104.5°) while methane (CH₄) is tetrahedral (~109.5°).",
		answer: "Both are sp³ hybridized, but H₂O has 2 lone pairs causing greater lone-pair–lone-pair repulsion, compressing bond angle."
	},
	{
		id: "bk_8",
		board: "State Board",
		grade: "9",
		subject: "Mathematics",
		chapter: "Triangles",
		topic: "Congruence",
		type: "Competency",
		difficulty: "Easy",
		sourceTag: "Common Misconception",
		prompt: "Why is SSA (Side-Side-Angle) NOT a valid general congruence criterion for triangles?",
		answer: "Two sides and a non-included angle can sometimes form two distinct triangles (the ambiguous case)."
	}
];
function getPrepKey(uid) {
	return `ss_exam_prep_v1_${uid || "guest"}`;
}
function loadStore(uid) {
	try {
		const raw = localStorage.getItem(getPrepKey(uid));
		if (!raw) return {
			bookmarkedBankIds: [],
			customBankQuestions: [],
			revisionPlans: [],
			teacherExams: []
		};
		const p = JSON.parse(raw);
		return {
			bookmarkedBankIds: Array.isArray(p.bookmarkedBankIds) ? p.bookmarkedBankIds : [],
			customBankQuestions: Array.isArray(p.customBankQuestions) ? p.customBankQuestions : [],
			revisionPlans: Array.isArray(p.revisionPlans) ? p.revisionPlans : [],
			teacherExams: Array.isArray(p.teacherExams) ? p.teacherExams : []
		};
	} catch {
		return {
			bookmarkedBankIds: [],
			customBankQuestions: [],
			revisionPlans: [],
			teacherExams: []
		};
	}
}
function readImage(file) {
	return new Promise((resolve, reject) => {
		if (![
			"image/jpeg",
			"image/png",
			"image/webp"
		].includes(file.type)) {
			reject(/* @__PURE__ */ new Error("Upload a JPEG, PNG, or WebP photograph."));
			return;
		}
		if (file.size > 28e5) {
			reject(/* @__PURE__ */ new Error("Image must be under 2.8 MB."));
			return;
		}
		const reader = new FileReader();
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Could not read file."));
		reader.onload = () => resolve({
			dataUrl: String(reader.result || ""),
			mimeType: file.type
		});
		reader.readAsDataURL(file);
	});
}
function exportPdfDocument(title, meta, blocks, filename) {
	const doc = new E({
		unit: "pt",
		format: "a4"
	});
	const margin = 44;
	const maxW = doc.internal.pageSize.getWidth() - 88;
	const maxH = doc.internal.pageSize.getHeight() - margin;
	let y = margin;
	const ensure = (needed) => {
		if (y + needed > maxH) {
			doc.addPage();
			y = margin;
		}
	};
	doc.setFont("helvetica", "bold");
	doc.setFontSize(15);
	doc.text(title, margin, y);
	y += 18;
	doc.setFont("helvetica", "normal");
	doc.setFontSize(9.5);
	doc.setTextColor(100, 116, 139);
	doc.text(meta, margin, y);
	y += 16;
	doc.setDrawColor(203, 213, 225);
	doc.line(margin, y, margin + maxW, y);
	y += 18;
	doc.setTextColor(30, 41, 59);
	blocks.forEach((b) => {
		if (b.heading) {
			ensure(22);
			doc.setFont("helvetica", "bold");
			doc.setFontSize(11);
			doc.text(b.heading, margin, y);
			y += 15;
		}
		doc.setFont("helvetica", "normal");
		doc.setFontSize(10);
		doc.splitTextToSize(b.body || "", maxW).forEach((ln) => {
			ensure(14);
			doc.text(ln, margin, y);
			y += 13;
		});
		y += 8;
	});
	doc.save(filename);
}
async function postJson(url, body) {
	const res = await fetch(url, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body)
	});
	const data = await res.json().catch(() => ({}));
	if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
	return data;
}
var ExamPrepCentreView = ({ profile, syllabi, exams, progressMap, mistakeVault, onNavigate }) => {
	const [store, setStore] = (0, import_react.useState)(() => loadStore(profile.uid));
	const [activeTab, setActiveTab] = (0, import_react.useState)("generator");
	const [toast, setToast] = (0, import_react.useState)(null);
	const [genBoard, setGenBoard] = (0, import_react.useState)(profile.board || "CBSE");
	const [genGrade, setGenGrade] = (0, import_react.useState)(profile.classLevel || "10");
	const [genSubject, setGenSubject] = (0, import_react.useState)(profile.subjects?.[0] || "Science");
	const [genScope, setGenScope] = (0, import_react.useState)("Chapter-wise");
	const [genChapter, setGenChapter] = (0, import_react.useState)("");
	const [genDiff, setGenDiff] = (0, import_react.useState)("Standard");
	const [genTotalMarks, setGenTotalMarks] = (0, import_react.useState)(40);
	const [mcqCnt, setMcqCnt] = (0, import_react.useState)(5);
	const [shortCnt, setShortCnt] = (0, import_react.useState)(4);
	const [longCnt, setLongCnt] = (0, import_react.useState)(2);
	const [numCnt, setNumCnt] = (0, import_react.useState)(2);
	const [compCnt, setCompCnt] = (0, import_react.useState)(2);
	const [genPaper, setGenPaper] = (0, import_react.useState)(null);
	const [showAnswerKey, setShowAnswerKey] = (0, import_react.useState)(false);
	const [genLoading, setGenLoading] = (0, import_react.useState)(false);
	const [genError, setGenError] = (0, import_react.useState)(null);
	const [anSubject, setAnSubject] = (0, import_react.useState)(profile.subjects?.[0] || "Science");
	const [anText, setAnText] = (0, import_react.useState)("");
	const [anImg, setAnImg] = (0, import_react.useState)(null);
	const [anResult, setAnResult] = (0, import_react.useState)(null);
	const [anLoading, setAnLoading] = (0, import_react.useState)(false);
	const [anError, setAnError] = (0, import_react.useState)(null);
	const [hwQuestion, setHwQuestion] = (0, import_react.useState)("");
	const [hwScheme, setHwScheme] = (0, import_react.useState)("");
	const [hwMaxMarks, setHwMaxMarks] = (0, import_react.useState)(5);
	const [hwAnswerText, setHwAnswerText] = (0, import_react.useState)("");
	const [hwImg, setHwImg] = (0, import_react.useState)(null);
	const [hwEval, setHwEval] = (0, import_react.useState)(null);
	const [hwReevalNote, setHwReevalNote] = (0, import_react.useState)("");
	const [hwLoading, setHwLoading] = (0, import_react.useState)(false);
	const [hwError, setHwError] = (0, import_react.useState)(null);
	const [bkSearch, setBkSearch] = (0, import_react.useState)("");
	const [bkBoard, setBkBoard] = (0, import_react.useState)("All");
	const [bkDiff, setBkDiff] = (0, import_react.useState)("All");
	const [bkType, setBkType] = (0, import_react.useState)("All");
	const [bkOnlySaved, setBkOnlySaved] = (0, import_react.useState)(false);
	const [newQPrompt, setNewQPrompt] = (0, import_react.useState)("");
	const [newQAnswer, setNewQAnswer] = (0, import_react.useState)("");
	const [newQChapter, setNewQChapter] = (0, import_react.useState)("");
	const [revTopic, setRevTopic] = (0, import_react.useState)("");
	const [revSubject, setRevSubject] = (0, import_react.useState)(profile.subjects?.[0] || "Science");
	const [revDate, setRevDate] = (0, import_react.useState)("");
	const [tTitle, setTTitle] = (0, import_react.useState)("");
	const [tClass, setTClass] = (0, import_react.useState)(profile.classLevel || "10");
	const [tSection, setTSection] = (0, import_react.useState)("A");
	const [tSubject, setTSubject] = (0, import_react.useState)(profile.subjects?.[0] || "Science");
	const [tMarks, setTMarks] = (0, import_react.useState)(40);
	const [tMins, setTMins] = (0, import_react.useState)(60);
	(0, import_react.useEffect)(() => {
		setStore(loadStore(profile.uid));
	}, [profile.uid]);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(getPrepKey(profile.uid), JSON.stringify(store));
		} catch {}
	}, [profile.uid, store]);
	const flash = (msg) => {
		setToast(msg);
		window.setTimeout(() => setToast(null), 3e3);
	};
	const allBankQuestions = (0, import_react.useMemo)(() => [...store.customBankQuestions, ...STARTER_BANK], [store.customBankQuestions]);
	const filteredBank = (0, import_react.useMemo)(() => {
		const q = bkSearch.trim().toLowerCase();
		return allBankQuestions.filter((item) => {
			if (bkBoard !== "All" && item.board !== bkBoard) return false;
			if (bkDiff !== "All" && item.difficulty !== bkDiff) return false;
			if (bkType !== "All" && item.type !== bkType) return false;
			if (bkOnlySaved && !store.bookmarkedBankIds.includes(item.id)) return false;
			if (q && !`${item.prompt} ${item.chapter} ${item.topic} ${item.subject}`.toLowerCase().includes(q)) return false;
			return true;
		});
	}, [
		allBankQuestions,
		bkSearch,
		bkBoard,
		bkDiff,
		bkType,
		bkOnlySaved,
		store.bookmarkedBankIds
	]);
	const evaluatedExams = (0, import_react.useMemo)(() => exams.filter((e) => typeof e.evaluation?.percentage === "number"), [exams]);
	const subjectPerf = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		evaluatedExams.forEach((ex) => {
			const sub = ex.subject || "General";
			const cur = map.get(sub) || {
				subject: sub,
				sum: 0,
				count: 0,
				mistakes: 0
			};
			cur.sum += ex.evaluation?.percentage || 0;
			cur.count += 1;
			map.set(sub, cur);
		});
		mistakeVault.filter((m) => m.status !== "cleared").forEach((m) => {
			const cur = map.get(m.subject) || {
				subject: m.subject,
				sum: 0,
				count: 0,
				mistakes: 0
			};
			cur.mistakes += 1;
			map.set(m.subject, cur);
		});
		return Array.from(map.values()).map((r) => ({
			...r,
			avg: r.count > 0 ? Math.round(r.sum / r.count) : null
		}));
	}, [evaluatedExams, mistakeVault]);
	const weakChapters = (0, import_react.useMemo)(() => Object.values(progressMap).filter((p) => p.isWeak || p.understandingScore > 0 && p.understandingScore < 65).slice(0, 6), [progressMap]);
	const handleGeneratePaper = async () => {
		setGenLoading(true);
		setGenError(null);
		setShowAnswerKey(false);
		try {
			const data = await postJson("/api/exam-prep/generate-paper", {
				board: genBoard,
				classLevel: genGrade,
				subject: genSubject,
				scope: genScope,
				chapter: genChapter.trim() || "Full Syllabus",
				difficulty: genDiff,
				totalMarks: genTotalMarks,
				mcqCount: mcqCnt,
				shortCount: shortCnt,
				longCount: longCnt,
				numericalCount: numCnt,
				competencyCount: compCnt,
				language: profile.preferredLanguage || "English"
			});
			setGenPaper(data.paper);
			flash("Question paper & separate answer key generated.");
		} catch (err) {
			setGenError(err instanceof Error ? err.message : "Unable to generate question paper.");
		} finally {
			setGenLoading(false);
		}
	};
	const downloadPaperPdf = () => {
		if (!genPaper) return;
		const blocks = [{
			heading: "General Instructions",
			body: (genPaper.instructions || []).map((i, idx) => `${idx + 1}. ${i}`).join("\n")
		}, ...genPaper.sections.map((sec) => ({
			heading: sec.name,
			body: sec.questions.map((q) => `Q${q.number} [${q.marks}m · ${q.type}]: ${q.prompt}${q.options?.length ? `\n   ${q.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join("   ")}` : ""}`).join("\n\n")
		}))];
		exportPdfDocument(genPaper.title || `${genPaper.subject} Question Paper`, `${genPaper.board} · Class ${genGrade} · ${genPaper.totalMarks} Marks · ${genPaper.durationMins} mins`, blocks, `QuestionPaper_${genPaper.subject.replace(/\s+/g, "_")}.pdf`);
	};
	const downloadAnswerKeyPdf = () => {
		if (!genPaper) return;
		const blocks = (genPaper.answerKey || []).map((a) => ({
			heading: `Q${a.number} — Answer & Marking Scheme`,
			body: `Answer: ${a.answer}\nMarking Scheme: ${a.markingScheme}${a.commonMistake ? `\nCommon Mistake: ${a.commonMistake}` : ""}`
		}));
		exportPdfDocument(`${genPaper.title} — Answer Key & Rubric`, `${genPaper.board} · ${genPaper.subject} · Separate Evaluation Key`, blocks, `AnswerKey_${genPaper.subject.replace(/\s+/g, "_")}.pdf`);
	};
	const handleAnalyzePaper = async () => {
		if (!anText.trim() && !anImg) {
			setAnError("Upload an exam paper photo or paste paper text.");
			return;
		}
		setAnLoading(true);
		setAnError(null);
		try {
			const data = await postJson("/api/exam-prep/analyze-paper", {
				paperText: anText.trim(),
				imageBase64: anImg?.dataUrl || "",
				mimeType: anImg?.mimeType || "image/jpeg",
				board: profile.board,
				classLevel: profile.classLevel,
				subject: anSubject
			});
			setAnResult(data.analysis);
			flash("Exam paper analysis complete.");
		} catch (err) {
			setAnError(err instanceof Error ? err.message : "Unable to analyse paper.");
		} finally {
			setAnLoading(false);
		}
	};
	const handleEvaluateHandwritten = async (isReeval = false) => {
		if (!hwAnswerText.trim() && !hwImg) {
			setHwError("Upload a handwritten answer photo or type your answer.");
			return;
		}
		setHwLoading(true);
		setHwError(null);
		try {
			const data = await postJson("/api/exam-prep/evaluate-handwritten", {
				question: hwQuestion.trim(),
				markingScheme: hwScheme.trim(),
				maxMarks: hwMaxMarks,
				answerText: hwAnswerText.trim(),
				imageBase64: hwImg?.dataUrl || "",
				mimeType: hwImg?.mimeType || "image/jpeg",
				reevalNote: isReeval ? hwReevalNote.trim() : "",
				board: profile.board,
				classLevel: profile.classLevel
			});
			setHwEval(data.evaluation);
			flash(isReeval ? "Re-evaluation completed (provisional AI feedback)." : "Answer evaluated (provisional AI marks).");
		} catch (err) {
			setHwError(err instanceof Error ? err.message : "Unable to evaluate answer.");
		} finally {
			setHwLoading(false);
		}
	};
	const toggleBookmark = (id) => {
		setStore((prev) => ({
			...prev,
			bookmarkedBankIds: prev.bookmarkedBankIds.includes(id) ? prev.bookmarkedBankIds.filter((x) => x !== id) : [...prev.bookmarkedBankIds, id]
		}));
	};
	const handleAddBankQuestion = () => {
		if (!newQPrompt.trim()) return;
		const q = {
			id: `cbk_${Date.now().toString(36)}`,
			board: profile.board || "CBSE",
			grade: profile.classLevel || "10",
			subject: genSubject,
			chapter: newQChapter.trim() || "General",
			topic: newQChapter.trim() || "Custom",
			type: "Short",
			difficulty: "Medium",
			sourceTag: "Custom",
			prompt: newQPrompt.trim(),
			answer: newQAnswer.trim() || "Add model answer when ready."
		};
		setStore((prev) => ({
			...prev,
			customBankQuestions: [q, ...prev.customBankQuestions],
			bookmarkedBankIds: [q.id, ...prev.bookmarkedBankIds]
		}));
		setNewQPrompt("");
		setNewQAnswer("");
		setNewQChapter("");
		flash("Added & bookmarked question in your Smart Bank.");
	};
	const handleAddRevision = () => {
		if (!revTopic.trim()) return;
		setStore((prev) => ({
			...prev,
			revisionPlans: [{
				id: `rev_${Date.now().toString(36)}`,
				topic: revTopic.trim(),
				subject: revSubject,
				targetDate: revDate || "Flexible",
				done: false
			}, ...prev.revisionPlans]
		}));
		setRevTopic("");
		setRevDate("");
	};
	const handleCreateTeacherExam = () => {
		if (!tTitle.trim()) return;
		const ex = {
			id: `tex_${Date.now().toString(36)}`,
			title: tTitle.trim(),
			board: profile.board || "CBSE",
			classLevel: tClass,
			section: tSection,
			subject: tSubject,
			totalMarks: tMarks,
			durationMins: tMins,
			status: "Assigned",
			submissionsCount: 0,
			createdAtIso: (/* @__PURE__ */ new Date()).toISOString()
		};
		setStore((prev) => ({
			...prev,
			teacherExams: [ex, ...prev.teacherExams]
		}));
		setTTitle("");
		flash(`Assigned "${ex.title}" to Class ${tClass}-${tSection}.`);
	};
	const isTeacher = profile.role === "teacher" || profile.role === "school_admin";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				meta: `${profile.board} · Class ${profile.classLevel} · Phase 5 Preparation Suite`,
				title: "AI Exam & Preparation Centre",
				description: "Generate question papers with separate answer keys & PDFs, analyse uploaded exam papers, evaluate handwritten answers with re-evaluation, manage your smart question bank, track performance trends, and plan voluntary revision.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onNavigate("exams"),
						className: "min-h-[38px] px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer",
						children: "Timed Mock Exam"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onNavigate("pyqs"),
						className: "min-h-[38px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer",
						children: "PYQ Archive"
					})]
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
						label: "Evaluated Exams",
						value: evaluatedExams.length,
						helper: evaluatedExams.length ? `Latest: ${evaluatedExams[0].evaluation?.percentage ?? 0}%` : "Start a mock exam",
						icon: ClipboardCheck,
						onClick: () => onNavigate("exams")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Question Bank",
						value: allBankQuestions.length,
						helper: `${store.bookmarkedBankIds.length} bookmarked`,
						icon: BookmarkCheck,
						onClick: () => setActiveTab("bank")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Weak Chapters",
						value: weakChapters.length,
						helper: `${mistakeVault.filter((m) => m.status !== "cleared").length} open mistakes`,
						icon: RefreshCw,
						onClick: () => setActiveTab("analytics")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Revision Tasks",
						value: store.revisionPlans.filter((r) => !r.done).length,
						helper: "Self-paced (no forced daily rule)",
						icon: Calendar,
						onClick: () => setActiveTab("analytics")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceTabs, {
				activeId: activeTab,
				onChange: setActiveTab,
				ariaLabel: "AI Exam and Preparation tabs",
				tabs: [
					{
						id: "generator",
						label: "Paper Generator",
						icon: FileText
					},
					{
						id: "analyser",
						label: "Paper Analyser",
						icon: FileSearch
					},
					{
						id: "handwritten",
						label: "Handwritten Evaluator",
						icon: ImagePlus
					},
					{
						id: "bank",
						label: "Question Bank",
						icon: Bookmark,
						count: allBankQuestions.length
					},
					{
						id: "analytics",
						label: "Analytics & Revision",
						icon: ChartColumn
					},
					{
						id: "teacher",
						label: "Teacher Exams",
						icon: Users
					}
				]
			}),
			activeTab === "generator" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white",
							children: "Custom Question Paper & Separate Marking Scheme"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "space-y-1 block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
										children: "Board"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: genBoard,
										onChange: (e) => setGenBoard(e.target.value),
										className: "w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
										children: BOARDS.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: b }, b))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "space-y-1 block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
										children: "Grade / Level"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: genGrade,
										onChange: (e) => setGenGrade(e.target.value),
										className: "w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
										children: [
											"7",
											"8",
											"9",
											"10",
											"11",
											"12",
											"UG / Higher Ed"
										].map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: g }, g))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "space-y-1 block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
										children: "Subject"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: genSubject,
										onChange: (e) => setGenSubject(e.target.value),
										className: "w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "space-y-1 block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
										children: "Scope"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: genScope,
										onChange: (e) => setGenScope(e.target.value),
										className: "w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Chapter-wise" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Unit-wise" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Full Syllabus" })
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "space-y-1 block sm:col-span-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
										children: "Chapter / Unit Focus"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: genChapter,
										onChange: (e) => setGenChapter(e.target.value),
										placeholder: "Leave blank for full syllabus (or e.g., Electricity & Optics)",
										className: "w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "space-y-1 block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
										children: "Difficulty"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: genDiff,
										onChange: (e) => setGenDiff(e.target.value),
										className: "w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Foundation" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Standard" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Challenge / HOTS" })
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "space-y-1 block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
										children: "Target Marks"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 10,
										max: 100,
										value: genTotalMarks,
										onChange: (e) => setGenTotalMarks(Number(e.target.value)),
										className: "w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "MCQs" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 0,
										max: 15,
										value: mcqCnt,
										onChange: (e) => setMcqCnt(Number(e.target.value)),
										className: "w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Short Ans" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 0,
										max: 10,
										value: shortCnt,
										onChange: (e) => setShortCnt(Number(e.target.value)),
										className: "w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Long Ans" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 0,
										max: 6,
										value: longCnt,
										onChange: (e) => setLongCnt(Number(e.target.value)),
										className: "w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Numericals" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 0,
										max: 6,
										value: numCnt,
										onChange: (e) => setNumCnt(Number(e.target.value)),
										className: "w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Competency" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 0,
										max: 6,
										value: compCnt,
										onChange: (e) => setCompCnt(Number(e.target.value)),
										className: "w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleGeneratePaper,
							disabled: genLoading,
							className: "min-h-[42px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), genLoading ? "Generating Paper & Answer Key..." : "Generate Paper + Separate Key"]
						}),
						genError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-rose-600 dark:text-rose-400",
							children: genError
						})
					]
				}), genPaper && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-lg font-semibold text-slate-900 dark:text-white",
								children: genPaper.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500",
								children: [
									genPaper.board,
									" · ",
									genPaper.subject,
									" · ",
									genPaper.totalMarks,
									" Marks · ",
									genPaper.durationMins,
									" mins"
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: downloadPaperPdf,
										className: "min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), " Paper PDF"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: downloadAnswerKeyPdf,
										className: "min-h-[36px] px-3 py-1.5 rounded-lg border border-indigo-400 text-indigo-600 dark:text-indigo-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), " Answer Key PDF"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => window.print(),
										className: "min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), " Print"]
									})
								]
							})]
						}),
						genPaper.sections.map((sec) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-sm font-semibold text-indigo-600 dark:text-indigo-400",
								children: sec.name
							}), sec.questions.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs sm:text-sm space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-medium text-slate-900 dark:text-white",
									children: [
										"Q",
										q.number,
										". ",
										q.prompt,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-slate-500",
											children: [
												"[",
												q.marks,
												"m · ",
												q.chapter,
												"]"
											]
										})
									]
								}), q.options && q.options.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 dark:text-slate-300 pl-4",
									children: q.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join("   ·   ")
								})]
							}, q.number))]
						}, sec.name)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowAnswerKey((v) => !v),
								className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
								children: showAnswerKey ? "Hide Separate Answer Key & Marking Scheme" : `Reveal Separate Answer Key & Marking Scheme (${genPaper.answerKey?.length || 0} items)`
							}), showAnswerKey && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: (genPaper.answerKey || []).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-semibold text-slate-900 dark:text-white",
											children: [
												"Q",
												a.number,
												": ",
												a.answer
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-emerald-700 dark:text-emerald-300",
											children: ["Marking Scheme: ", a.markingScheme]
										}),
										a.commonMistake && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-amber-700 dark:text-amber-300",
											children: ["Avoid: ", a.commonMistake]
										})
									]
								}, a.number))
							})]
						})
					]
				})]
			}),
			activeTab === "analyser" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-2 rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 text-xs text-amber-900 dark:text-amber-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Analysis is strictly evidence-based from the paper you upload. Study Sphere never predicts or guarantees future exam questions." })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: anSubject,
								onChange: (e) => setAnSubject(e.target.value),
								placeholder: "Subject",
								className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "sm:col-span-2 min-h-[40px] px-3 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center gap-2 text-xs font-medium cursor-pointer hover:border-indigo-400",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "w-4 h-4 text-indigo-500" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: anImg ? "Exam paper photo attached (click to change)" : "Upload exam paper photo (JPEG / PNG / WebP)" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "image/jpeg,image/png,image/webp",
										className: "hidden",
										onChange: async (e) => {
											const f = e.target.files?.[0];
											if (!f) return;
											try {
												setAnImg(await readImage(f));
												setAnError(null);
											} catch (err) {
												setAnError(err instanceof Error ? err.message : "Invalid file");
											}
										}
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							rows: 4,
							value: anText,
							onChange: (e) => setAnText(e.target.value),
							placeholder: "Or paste exam paper questions here...",
							className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleAnalyzePaper,
							disabled: anLoading,
							className: "min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer",
							children: anLoading ? "Analysing Paper..." : "Analyse Exam Paper"
						}),
						anError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-rose-600 dark:text-rose-400",
							children: anError
						})
					]
				}), anResult && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							className: "space-y-2 text-xs sm:text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-semibold text-base text-slate-900 dark:text-white",
									children: "Analysis Summary"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-slate-700 dark:text-slate-200",
									children: anResult.summary
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-amber-700 dark:text-amber-300",
									children: anResult.disclaimer
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-slate-900 dark:text-white",
								children: "Evidence-Based Chapter Weightage"
							}), anResult.topicBreakdown.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-medium text-slate-900 dark:text-white",
											children: [
												t.chapter,
												" (",
												t.questionCount,
												" Q)"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular-nums font-semibold",
											children: [t.estimatedWeightagePct, "%"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-full bg-indigo-600 dark:bg-indigo-400",
											style: { width: `${Math.min(100, t.estimatedWeightagePct)}%` }
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500",
										children: t.evidenceNote
									})
								]
							}, t.chapter))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-slate-900 dark:text-white",
								children: "Similar Practice Questions"
							}), anResult.similarPracticeQuestions.map((sq, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-medium text-slate-900 dark:text-white",
									children: [
										i + 1,
										". ",
										sq.prompt,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-slate-500",
											children: [
												"[",
												sq.type,
												" · ",
												sq.marks,
												"m]"
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-slate-500",
									children: ["Hint: ", sq.hint]
								})]
							}, i))]
						})
					]
				})]
			}),
			activeTab === "handwritten" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-amber-800 dark:text-amber-300 flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-4 h-4 shrink-0" }), "Provisional AI evaluation only — never an official board mark. Unclear handwriting is flagged instead of guessed."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs sm:text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: hwQuestion,
								onChange: (e) => setHwQuestion(e.target.value),
								placeholder: "Question prompt",
								className: "sm:col-span-3 min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 1,
								max: 20,
								value: hwMaxMarks,
								onChange: (e) => setHwMaxMarks(Number(e.target.value)),
								"aria-label": "Maximum marks",
								className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "min-h-[42px] px-3.5 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center gap-2 text-xs font-medium cursor-pointer hover:border-indigo-400",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "w-4 h-4 text-indigo-500" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: hwImg ? "Handwritten photo selected (click to change)" : "Upload handwritten answer photo (JPEG / PNG / WebP)" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "file",
									accept: "image/jpeg,image/png,image/webp",
									className: "hidden",
									onChange: async (e) => {
										const f = e.target.files?.[0];
										if (!f) return;
										try {
											setHwImg(await readImage(f));
											setHwError(null);
										} catch (err) {
											setHwError(err instanceof Error ? err.message : "Invalid file");
										}
									}
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							rows: 2,
							value: hwScheme,
							onChange: (e) => setHwScheme(e.target.value),
							placeholder: "Optional marking scheme / key points to check...",
							className: "w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							rows: 3,
							value: hwAnswerText,
							onChange: (e) => setHwAnswerText(e.target.value),
							placeholder: "Optional: type your answer if not uploading a photo...",
							className: "w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => handleEvaluateHandwritten(false),
							disabled: hwLoading,
							className: "min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer",
							children: hwLoading ? "Evaluating..." : "Evaluate Answer"
						}),
						hwError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-rose-600 dark:text-rose-400",
							children: hwError
						})
					]
				}), hwEval && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-3 text-xs sm:text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "font-display text-base font-semibold text-slate-900 dark:text-white",
								children: [
									"Suggested Marks: ",
									hwEval.suggestedMarks,
									" / ",
									hwEval.maxMarks
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-amber-700 dark:text-amber-300 font-semibold",
								children: "Provisional AI Feedback"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "OCR / Read Text:" }),
							" ",
							hwEval.recognizedText
						] }),
						hwEval.unclearParts && hwEval.unclearParts !== "None" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-amber-700 dark:text-amber-300",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Unclear Parts Flagged:" }),
								" ",
								hwEval.unclearParts
							]
						}),
						hwEval.rubricBreakdown?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Rubric Breakdown:" }), hwEval.rubricBreakdown.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-600 dark:text-slate-300",
								children: [
									"• ",
									r.criterion,
									": ",
									r.awarded,
									"/",
									r.outOf,
									" — ",
									r.comment
								]
							}, i))]
						}),
						hwEval.missingPoints?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Missing Points:" }),
							" ",
							hwEval.missingPoints.join(" · ")
						] }),
						hwEval.improvementTips?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "How to Improve:" }),
							" ",
							hwEval.improvementTips.join(" · ")
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-slate-50 dark:bg-slate-900/70 p-3 border border-slate-200 dark:border-slate-800 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Model Answer:" }),
								" ",
								hwEval.modelAnswer
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: hwReevalNote,
								onChange: (e) => setHwReevalNote(e.target.value),
								placeholder: "Explain why you'd like a re-evaluation (optional note)...",
								className: "flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleEvaluateHandwritten(true),
								disabled: hwLoading,
								className: "px-4 py-1.5 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer",
								children: "Request Re-Evaluation"
							})]
						})
					]
				})]
			}),
			activeTab === "bank" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "lg:col-span-2 flex items-center gap-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: bkSearch,
									onChange: (e) => setBkSearch(e.target.value),
									placeholder: "Search topic, chapter, question...",
									className: "flex-1 py-2 bg-transparent focus:outline-none"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: bkBoard,
								onChange: (e) => setBkBoard(e.target.value),
								className: "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "All",
									children: "All Boards"
								}), BOARDS.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: b,
									children: b
								}, b))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: bkDiff,
								onChange: (e) => setBkDiff(e.target.value),
								className: "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "All",
										children: "All Difficulty"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Easy" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Medium" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Hard" })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: bkType,
								onChange: (e) => setBkType(e.target.value),
								className: "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "All",
										children: "All Types"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "MCQ" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Short" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Long" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Numerical" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Competency" })
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "inline-flex items-center gap-2 text-xs cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: bkOnlySaved,
							onChange: (e) => setBkOnlySaved(e.target.checked)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Show Bookmarked Questions Only (",
							store.bookmarkedBankIds.length,
							")"
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-3",
						children: filteredBank.map((q) => {
							const saved = store.bookmarkedBankIds.includes(q.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								padded: "sm",
								className: "space-y-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-slate-500",
											children: [
												q.board,
												" · Cl. ",
												q.grade,
												" · ",
												q.subject,
												" · ",
												q.chapter,
												" · ",
												q.difficulty,
												" · ",
												q.sourceTag
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => toggleBookmark(q.id),
											"aria-label": "Bookmark question",
											className: "cursor-pointer shrink-0",
											children: saved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkCheck, { className: "w-4 h-4 text-indigo-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "w-4 h-4 text-slate-400" })
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold text-slate-900 dark:text-white",
										children: q.prompt
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-slate-600 dark:text-slate-300",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Answer:" }),
											" ",
											q.answer
										]
									})
								]
							}, q.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						padded: "sm",
						className: "space-y-2.5 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-slate-900 dark:text-white",
							children: "Add Question to Personal Bank"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-3 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: newQChapter,
									onChange: (e) => setNewQChapter(e.target.value),
									placeholder: "Chapter / Topic",
									className: "px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: newQPrompt,
									onChange: (e) => setNewQPrompt(e.target.value),
									placeholder: "Question text",
									className: "sm:col-span-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: newQAnswer,
									onChange: (e) => setNewQAnswer(e.target.value),
									placeholder: "Model answer / hint",
									className: "sm:col-span-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleAddBankQuestion,
									className: "px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold inline-flex items-center justify-center gap-1 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), " Save Question"]
								})
							]
						})]
					})
				]
			}),
			activeTab === "analytics" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
						title: "Subject-Wise Examination Performance",
						subtitle: "Computed strictly from your evaluated attempts and open mistakes — no fabricated scores."
					}), subjectPerf.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						title: "No evaluated exams yet",
						description: "Complete a mock exam or upload an answer sheet to see real performance analytics.",
						icon: ChartColumn
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-3",
						children: subjectPerf.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							padded: "sm",
							className: "space-y-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-semibold text-slate-900 dark:text-white",
										children: s.subject
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tabular-nums font-bold",
										children: s.avg !== null ? `${s.avg}%` : "—"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full bg-indigo-600 dark:bg-indigo-400",
										style: { width: `${s.avg ?? 0}%` }
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-slate-500",
									children: [
										s.count,
										" exam(s) · ",
										s.mistakes,
										" open mistake(s)"
									]
								})
							]
						}, s.subject))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
							title: "Voluntary Revision Planner",
							subtitle: "You control your own schedule — zero forced daily-practice requirement."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: revSubject,
									onChange: (e) => setRevSubject(e.target.value),
									placeholder: "Subject",
									className: "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: revTopic,
									onChange: (e) => setRevTopic(e.target.value),
									placeholder: "Topic / formula sheet to revise",
									className: "sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "date",
										value: revDate,
										onChange: (e) => setRevDate(e.target.value),
										className: "flex-1 px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleAddRevision,
										className: "px-3 rounded-xl bg-indigo-600 text-white font-semibold cursor-pointer",
										children: "Add"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-1.5",
							children: store.revisionPlans.map((rp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: rp.done,
										onChange: () => setStore((prev) => ({
											...prev,
											revisionPlans: prev.revisionPlans.map((x) => x.id === rp.id ? {
												...x,
												done: !x.done
											} : x)
										}))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: rp.done ? "line-through text-slate-400" : "text-slate-900 dark:text-white font-medium",
										children: [
											rp.subject,
											" · ",
											rp.topic
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-500",
										children: rp.targetDate
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setStore((prev) => ({
											...prev,
											revisionPlans: prev.revisionPlans.filter((x) => x.id !== rp.id)
										})),
										className: "text-slate-400 hover:text-rose-500 cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
									})]
								})]
							}, rp.id))
						})
					]
				})]
			}),
			activeTab === "teacher" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [
					!isTeacher && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SurfaceCard, {
						padded: "sm",
						className: "border-sky-300/50 dark:border-sky-700/50 bg-sky-50/70 dark:bg-sky-950/20 text-xs text-sky-900 dark:text-sky-200",
						children: "Showing local teacher preview mode. Sign in with a verified Teacher / School Admin account to manage live classroom rosters inside Settings → Community Portals."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-slate-900 dark:text-white",
								children: "Create & Assign Class Examination"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: tTitle,
										onChange: (e) => setTTitle(e.target.value),
										placeholder: "Exam title",
										className: "sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: tSubject,
										onChange: (e) => setTSubject(e.target.value),
										placeholder: "Subject",
										className: "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: tClass,
										onChange: (e) => setTClass(e.target.value),
										placeholder: "Class",
										className: "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: tSection,
										onChange: (e) => setTSection(e.target.value),
										placeholder: "Section",
										className: "px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleCreateTeacherExam,
										className: "px-3 py-2 rounded-xl bg-indigo-600 text-white font-semibold cursor-pointer",
										children: "Assign Exam"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-3 text-xs text-slate-500",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "inline-flex items-center gap-1.5",
									children: ["Marks: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 10,
										max: 100,
										value: tMarks,
										onChange: (e) => setTMarks(Number(e.target.value)),
										className: "w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "inline-flex items-center gap-1.5",
									children: ["Duration (min): ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 15,
										max: 180,
										value: tMins,
										onChange: (e) => setTMins(Number(e.target.value)),
										className: "w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
									})]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2.5",
						children: store.teacherExams.map((ex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							padded: "sm",
							className: "flex flex-wrap items-center justify-between gap-3 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-slate-900 dark:text-white",
								children: ex.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-slate-500",
								children: [
									"Class ",
									ex.classLevel,
									"-",
									ex.section,
									" · ",
									ex.subject,
									" · ",
									ex.totalMarks,
									"m · ",
									ex.durationMins,
									" min · Status: ",
									ex.status
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setStore((prev) => ({
										...prev,
										teacherExams: prev.teacherExams.map((x) => x.id === ex.id ? {
											...x,
											status: x.status === "Published" ? "Assigned" : "Published"
										} : x)
									})),
									className: "px-3 py-1 rounded-lg border border-indigo-400 text-indigo-600 dark:text-indigo-300 font-semibold cursor-pointer",
									children: ex.status === "Published" ? "Unpublish" : "Publish Results"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setStore((prev) => ({
										...prev,
										teacherExams: prev.teacherExams.filter((x) => x.id !== ex.id)
									})),
									className: "text-slate-400 hover:text-rose-500 cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
								})]
							})]
						}, ex.id))
					})
				]
			})
		]
	});
};
export { ExamPrepCentreView };
