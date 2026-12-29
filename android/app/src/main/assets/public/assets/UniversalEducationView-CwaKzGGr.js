import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Dr as ArrowRight, Dt as Microscope, Ln as Compass, Mr as require_react, Nn as Download, Q as Search, Vn as ClipboardList, Xt as Layers, Z as Send, Zt as Languages, ct as Plus, gr as BookOpen, in as History, k as Trash2, l as require_jsx_runtime, ln as GraduationCap, lr as Briefcase, q as ShieldCheck, qn as CircleCheck, vn as FlaskConical, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { $ as getStageMeta, J as EDUCATION_PROGRAMMES, Q as UNIVERSAL_STUDIOS, X as HIGHER_ED_PRACTICAL_MODULES, Y as EDUCATION_STAGES, Z as MULTILINGUAL_OPTIONS, q as COUNTRIES_AND_SYSTEMS } from "./index-5vbXhW2x.js";
import { a as SurfaceCard, i as SectionHeading, n as MetricTile, o as WorkspaceTabs, r as PageHeader, t as EmptyState } from "./DesignSystem-C4yQRzn9.js";
// src/components/views/UniversalEducationView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var SUPPORT_BADGES = {
	core_ready: {
		label: "Core Ready",
		cls: "text-emerald-700 dark:text-emerald-300"
	},
	partial_support: {
		label: "Partially Supported",
		cls: "text-amber-700 dark:text-amber-300"
	},
	custom_ready: {
		label: "Custom Syllabus Ready",
		cls: "text-sky-700 dark:text-sky-300"
	}
};
var DEFAULT_STORE = {
	version: 1,
	active: null,
	history: [],
	customProgrammes: [],
	customBoardsOrUniversities: [],
	syllabi: [],
	assignments: [],
	researchProjects: [],
	completedHigherEdIds: [],
	learningHoursLogged: 0
};
function storageKey(uid) {
	return `ss_universal_edu_v1_${uid || "guest"}`;
}
function loadState(uid, profile) {
	try {
		const raw = localStorage.getItem(storageKey(uid));
		if (raw) {
			const p = JSON.parse(raw);
			return {
				version: 1,
				active: p.active ?? null,
				history: Array.isArray(p.history) ? p.history : [],
				customProgrammes: Array.isArray(p.customProgrammes) ? p.customProgrammes : [],
				customBoardsOrUniversities: Array.isArray(p.customBoardsOrUniversities) ? p.customBoardsOrUniversities : [],
				syllabi: Array.isArray(p.syllabi) ? p.syllabi : [],
				assignments: Array.isArray(p.assignments) ? p.assignments : [],
				researchProjects: Array.isArray(p.researchProjects) ? p.researchProjects : [],
				completedHigherEdIds: Array.isArray(p.completedHigherEdIds) ? p.completedHigherEdIds : [],
				learningHoursLogged: typeof p.learningHoursLogged === "number" ? p.learningHoursLogged : 0
			};
		}
	} catch {}
	const classNum = Number(profile.classLevel);
	const initialProgId = classNum >= 11 ? "sch_11_12" : classNum >= 9 ? "sch_9_10" : classNum >= 6 ? "sch_6_8" : "sch_1_5";
	const initialProg = EDUCATION_PROGRAMMES.find((x) => x.id === initialProgId) || EDUCATION_PROGRAMMES[3];
	return {
		...DEFAULT_STORE,
		active: {
			country: profile.country || "India",
			system: "CBSE / NCERT",
			stage: "school",
			boardOrUniversity: profile.board || "CBSE",
			programmeId: initialProg.id,
			programmeTitle: initialProg.title,
			yearOrSemester: `Class ${profile.classLevel || "10"}`,
			branch: initialProg.branches[0] || "General",
			subjects: profile.subjects?.length ? [...profile.subjects] : [...initialProg.sampleSubjects],
			language: profile.preferredLanguage || "English",
			preserveTerminology: true,
			updatedAtIso: (/* @__PURE__ */ new Date()).toISOString()
		}
	};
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
var UniversalEducationView = ({ profile, onNavigate }) => {
	const [store, setStore] = (0, import_react.useState)(() => loadState(profile.uid, profile));
	const [activeTab, setActiveTab] = (0, import_react.useState)("pathway");
	const [toast, setToast] = (0, import_react.useState)(null);
	const activeProgDefault = store.active?.programmeId || "sch_9_10";
	const [onbCountry, setOnbCountry] = (0, import_react.useState)(store.active?.country || "India");
	const [onbSystem, setOnbSystem] = (0, import_react.useState)(store.active?.system || "CBSE / NCERT");
	const [onbStage, setOnbStage] = (0, import_react.useState)(store.active?.stage || "school");
	const [onbBoard, setOnbBoard] = (0, import_react.useState)(store.active?.boardOrUniversity || profile.board || "CBSE");
	const [onbProgId, setOnbProgId] = (0, import_react.useState)(activeProgDefault);
	const [onbYear, setOnbYear] = (0, import_react.useState)(store.active?.yearOrSemester || `Class ${profile.classLevel}`);
	const [onbBranch, setOnbBranch] = (0, import_react.useState)(store.active?.branch || "");
	const [onbSubjectsText, setOnbSubjectsText] = (0, import_react.useState)((store.active?.subjects || []).join(", "));
	const [onbLang, setOnbLang] = (0, import_react.useState)(store.active?.language || profile.preferredLanguage || "English");
	const [onbPreserveTerms, setOnbPreserveTerms] = (0, import_react.useState)(store.active?.preserveTerminology ?? true);
	const [onbCompExamId, setOnbCompExamId] = (0, import_react.useState)(store.active?.separateCompetitiveExamId || "");
	const [catalogSearch, setCatalogSearch] = (0, import_react.useState)("");
	const [newSylSubject, setNewSylSubject] = (0, import_react.useState)("");
	const [newSylTerm, setNewSylTerm] = (0, import_react.useState)("");
	const [newSylSource, setNewSylSource] = (0, import_react.useState)("Starter Framework (Verify Edition)");
	const [newUnitTitle, setNewUnitTitle] = (0, import_react.useState)("");
	const [newUnitTopics, setNewUnitTopics] = (0, import_react.useState)("");
	const [newUnitObj, setNewUnitObj] = (0, import_react.useState)("");
	const [activeSylId, setActiveSylId] = (0, import_react.useState)("");
	const [ccStage, setCcStage] = (0, import_react.useState)("ug");
	const [ccTitle, setCcTitle] = (0, import_react.useState)("");
	const [ccBoard, setCcBoard] = (0, import_react.useState)("");
	const [ccBranch, setCcBranch] = (0, import_react.useState)("");
	const [ccSubjects, setCcSubjects] = (0, import_react.useState)("");
	const [teacherQ, setTeacherQ] = (0, import_react.useState)("");
	const [teacherSubject, setTeacherSubject] = (0, import_react.useState)("");
	const [teacherReply, setTeacherReply] = (0, import_react.useState)(null);
	const [teacherLoading, setTeacherLoading] = (0, import_react.useState)(false);
	const [teacherError, setTeacherError] = (0, import_react.useState)(null);
	const [studioFilterStage, setStudioFilterStage] = (0, import_react.useState)("all");
	const [heDisciplineFilter, setHeDisciplineFilter] = (0, import_react.useState)("All");
	const [heSelectedId, setHeSelectedId] = (0, import_react.useState)(HIGHER_ED_PRACTICAL_MODULES[0].id);
	const [heInput, setHeInput] = (0, import_react.useState)("");
	const [heReply, setHeReply] = (0, import_react.useState)(null);
	const [heLoading, setHeLoading] = (0, import_react.useState)(false);
	const [heError, setHeError] = (0, import_react.useState)(null);
	const [workMode, setWorkMode] = (0, import_react.useState)("assignment");
	const [asgTitle, setAsgTitle] = (0, import_react.useState)("");
	const [asgType, setAsgType] = (0, import_react.useState)("Assignment");
	const [asgAction, setAsgAction] = (0, import_react.useState)("plan");
	const [asgBrief, setAsgBrief] = (0, import_react.useState)("");
	const [asgLoading, setAsgLoading] = (0, import_react.useState)(false);
	const [asgError, setAsgError] = (0, import_react.useState)(null);
	const [resTopic, setResTopic] = (0, import_react.useState)("");
	const [resQuestion, setResQuestion] = (0, import_react.useState)("");
	const [resAction, setResAction] = (0, import_react.useState)("question");
	const [resContext, setResContext] = (0, import_react.useState)("");
	const [resReply, setResReply] = (0, import_react.useState)(null);
	const [resLoading, setResLoading] = (0, import_react.useState)(false);
	const [resError, setResError] = (0, import_react.useState)(null);
	const [litTitle, setLitTitle] = (0, import_react.useState)("");
	const [litAuthors, setLitAuthors] = (0, import_react.useState)("");
	const [litYear, setLitYear] = (0, import_react.useState)("");
	const [litFinding, setLitFinding] = (0, import_react.useState)("");
	const [activeResearchId, setActiveResearchId] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setStore(loadState(profile.uid, profile));
	}, [profile.uid]);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(storageKey(profile.uid), JSON.stringify(store));
		} catch {}
	}, [profile.uid, store]);
	const flash = (msg) => {
		setToast(msg);
		window.setTimeout(() => setToast(null), 3200);
	};
	const allProgrammes = (0, import_react.useMemo)(() => [...store.customProgrammes, ...EDUCATION_PROGRAMMES], [store.customProgrammes]);
	(0, import_react.useMemo)(() => allProgrammes.filter((p) => !p.isCompetitiveExam), [allProgrammes]);
	const competitiveExamProgrammes = (0, import_react.useMemo)(() => allProgrammes.filter((p) => p.isCompetitiveExam), [allProgrammes]);
	const stageProgrammes = (0, import_react.useMemo)(() => allProgrammes.filter((p) => p.stage === onbStage), [allProgrammes, onbStage]);
	const selectedProg = (0, import_react.useMemo)(() => stageProgrammes.find((p) => p.id === onbProgId) || stageProgrammes[0] || allProgrammes[0], [
		stageProgrammes,
		onbProgId,
		allProgrammes
	]);
	const countrySystems = (0, import_react.useMemo)(() => {
		return COUNTRIES_AND_SYSTEMS.find((c) => c.country === onbCountry)?.systems || COUNTRIES_AND_SYSTEMS[0].systems;
	}, [onbCountry]);
	(0, import_react.useEffect)(() => {
		if (!stageProgrammes.some((p) => p.id === onbProgId) && stageProgrammes[0]) {
			const next = stageProgrammes[0];
			setOnbProgId(next.id);
			setOnbBoard(next.boardsOrUniversities[0] || "");
			setOnbYear(next.yearsOrSemesters[0] || "");
			setOnbBranch(next.branches[0] || "");
			setOnbSubjectsText(next.sampleSubjects.join(", "));
		}
	}, [
		onbStage,
		stageProgrammes,
		onbProgId
	]);
	const activeStageMeta = getStageMeta(store.active?.stage || "school");
	const filteredCatalog = (0, import_react.useMemo)(() => {
		const q = catalogSearch.trim().toLowerCase();
		if (!q) return [];
		return allProgrammes.filter((p) => `${p.title} ${p.shortCode} ${p.category} ${p.branches.join(" ")} ${p.sampleSubjects.join(" ")}`.toLowerCase().includes(q));
	}, [allProgrammes, catalogSearch]);
	const saveEducationProfile = () => {
		const parsedSubjects = onbSubjectsText.split(",").map((s) => s.trim()).filter(Boolean);
		const compExam = competitiveExamProgrammes.find((c) => c.id === onbCompExamId);
		const nextActive = {
			country: onbCountry,
			system: onbSystem,
			stage: onbStage,
			boardOrUniversity: onbBoard.trim() || selectedProg.boardsOrUniversities[0] || "Custom",
			programmeId: selectedProg.id,
			programmeTitle: selectedProg.title,
			yearOrSemester: onbYear.trim() || selectedProg.yearsOrSemesters[0] || "Year 1",
			branch: onbBranch.trim() || selectedProg.branches[0] || "General",
			subjects: parsedSubjects.length > 0 ? parsedSubjects : [...selectedProg.sampleSubjects],
			language: onbLang,
			preserveTerminology: onbPreserveTerms,
			separateCompetitiveExamId: compExam?.id,
			separateCompetitiveExamTitle: compExam?.title,
			updatedAtIso: (/* @__PURE__ */ new Date()).toISOString()
		};
		setStore((prev) => {
			const nextHistory = [...prev.history];
			if (prev.active && (prev.active.programmeId !== nextActive.programmeId || prev.active.yearOrSemester !== nextActive.yearOrSemester || prev.active.stage !== nextActive.stage)) {
				const archived = {
					id: `hist_${Date.now().toString(36)}`,
					stage: prev.active.stage,
					country: prev.active.country,
					system: prev.active.system,
					boardOrUniversity: prev.active.boardOrUniversity,
					programmeId: prev.active.programmeId,
					programmeTitle: prev.active.programmeTitle,
					yearOrSemester: prev.active.yearOrSemester,
					branch: prev.active.branch,
					subjects: prev.active.subjects,
					language: prev.active.language,
					startedAtIso: prev.active.updatedAtIso,
					archivedAtIso: (/* @__PURE__ */ new Date()).toISOString(),
					note: "Preserved automatically when advancing / switching programme."
				};
				nextHistory.unshift(archived);
			}
			return {
				...prev,
				active: nextActive,
				history: nextHistory.slice(0, 30)
			};
		});
		flash(`Saved pathway: ${nextActive.programmeTitle} (${nextActive.yearOrSemester}). Previous records preserved.`);
	};
	const handleCreateCustomProgramme = () => {
		if (!ccTitle.trim()) return;
		const prog = {
			id: `custom_prog_${Date.now().toString(36)}`,
			stage: ccStage,
			category: "Custom Institution Programme",
			title: ccTitle.trim(),
			shortCode: ccTitle.trim().slice(0, 14),
			boardsOrUniversities: [ccBoard.trim() || "Custom University / Board"],
			termMode: ccStage === "school" ? "annual" : "semester",
			yearsOrSemesters: [
				"Year 1 / Sem 1",
				"Year 1 / Sem 2",
				"Year 2 / Sem 3",
				"Year 2 / Sem 4"
			],
			branches: ccBranch.split(",").map((b) => b.trim()).filter(Boolean).concat(ccBranch.trim() ? [] : ["General"]),
			sampleSubjects: ccSubjects.split(",").map((s) => s.trim()).filter(Boolean),
			supportStatus: "custom_ready",
			verificationNote: "Added via Educator/Learner Custom Course Engine. Verify with your official handbook.",
			isCustom: true
		};
		setStore((prev) => ({
			...prev,
			customProgrammes: [prog, ...prev.customProgrammes],
			customBoardsOrUniversities: ccBoard.trim() ? Array.from(/* @__PURE__ */ new Set([ccBoard.trim(), ...prev.customBoardsOrUniversities])) : prev.customBoardsOrUniversities
		}));
		setCcTitle("");
		setCcBoard("");
		setCcBranch("");
		setCcSubjects("");
		flash(`Added custom course "${prog.title}" to catalogue.`);
	};
	const handleAddSyllabus = () => {
		if (!newSylSubject.trim()) return;
		const active = store.active;
		const syl = {
			id: `syl_${Date.now().toString(36)}`,
			programmeId: active?.programmeId || selectedProg.id,
			programmeTitle: active?.programmeTitle || selectedProg.title,
			boardOrUniversity: active?.boardOrUniversity || onbBoard,
			termLabel: newSylTerm.trim() || active?.yearOrSemester || "Current Term",
			subject: newSylSubject.trim(),
			academicYear: profile.academicYear || String((/* @__PURE__ */ new Date()).getFullYear()),
			sourceLabel: newSylSource,
			units: [],
			updatedAtIso: (/* @__PURE__ */ new Date()).toISOString()
		};
		setStore((prev) => ({
			...prev,
			syllabi: [syl, ...prev.syllabi]
		}));
		setActiveSylId(syl.id);
		setNewSylSubject("");
		setNewSylTerm("");
		flash(`Created syllabus tracker for ${syl.subject}.`);
	};
	const handleAddUnit = (sylId) => {
		if (!newUnitTitle.trim()) return;
		setStore((prev) => ({
			...prev,
			syllabi: prev.syllabi.map((s) => s.id === sylId ? {
				...s,
				updatedAtIso: (/* @__PURE__ */ new Date()).toISOString(),
				units: [...s.units, {
					id: `u_${Date.now().toString(36)}`,
					title: newUnitTitle.trim(),
					topics: newUnitTopics.split(",").map((t) => t.trim()).filter(Boolean),
					learningObjective: newUnitObj.trim() || "Master core concepts and applied exercises.",
					completed: false
				}]
			} : s)
		}));
		setNewUnitTitle("");
		setNewUnitTopics("");
		setNewUnitObj("");
	};
	const toggleUnitDone = (sylId, unitId) => {
		setStore((prev) => ({
			...prev,
			syllabi: prev.syllabi.map((s) => s.id === sylId ? {
				...s,
				units: s.units.map((u) => u.id === unitId ? {
					...u,
					completed: !u.completed
				} : u)
			} : s)
		}));
	};
	const exportSyllabiJson = () => {
		const blob = new Blob([JSON.stringify(store.syllabi, null, 2)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "studysphere_syllabi.json";
		a.click();
		URL.revokeObjectURL(url);
	};
	const handleAskAdaptiveTeacher = async () => {
		if (!teacherQ.trim()) {
			setTeacherError("Enter a concept, problem, or research question.");
			return;
		}
		setTeacherLoading(true);
		setTeacherError(null);
		try {
			const active = store.active;
			const data = await postJson("/api/education/adaptive-teach", {
				question: teacherQ.trim(),
				stage: active?.stage || "school",
				programme: active?.programmeTitle || "General Studies",
				branch: active?.branch || "",
				subject: teacherSubject || active?.subjects[0] || "",
				boardOrUniversity: active?.boardOrUniversity || profile.board,
				yearOrSemester: active?.yearOrSemester || `Class ${profile.classLevel}`,
				language: active?.language || profile.preferredLanguage || "English",
				preserveTerminology: active?.preserveTerminology ?? true
			});
			setTeacherReply(data.reply);
		} catch (err) {
			setTeacherError(err instanceof Error ? err.message : "Unable to reach AI Teacher.");
		} finally {
			setTeacherLoading(false);
		}
	};
	const selectedHigherEd = (0, import_react.useMemo)(() => HIGHER_ED_PRACTICAL_MODULES.find((m) => m.id === heSelectedId) || HIGHER_ED_PRACTICAL_MODULES[0], [heSelectedId]);
	const handleRunHigherEdLab = async () => {
		const prompt = heInput.trim() || selectedHigherEd.sampleScenarioPrompt;
		setHeLoading(true);
		setHeError(null);
		try {
			const data = await postJson("/api/education/higher-ed-lab", {
				discipline: selectedHigherEd.discipline,
				moduleTitle: selectedHigherEd.title,
				studentInput: prompt,
				stage: store.active?.stage || "ug",
				language: store.active?.language || profile.preferredLanguage || "English"
			});
			setHeReply(data.reply);
			if (!store.completedHigherEdIds.includes(selectedHigherEd.id)) setStore((prev) => ({
				...prev,
				learningHoursLogged: Number((prev.learningHoursLogged + .5).toFixed(1))
			}));
		} catch (err) {
			setHeError(err instanceof Error ? err.message : "Unable to run higher-ed simulation.");
		} finally {
			setHeLoading(false);
		}
	};
	const handleRunAssignment = async () => {
		if (!asgTitle.trim() && !asgBrief.trim()) {
			setAsgError("Enter a title or paste your assignment/project brief.");
			return;
		}
		setAsgLoading(true);
		setAsgError(null);
		try {
			const data = await postJson("/api/education/assignment-project", {
				action: asgAction,
				type: asgType,
				title: asgTitle.trim(),
				brief: asgBrief.trim(),
				courseContext: `${store.active?.programmeTitle || "Course"} (${store.active?.yearOrSemester || ""})`,
				language: store.active?.language || profile.preferredLanguage || "English"
			});
			const rec = {
				id: `asg_${Date.now().toString(36)}`,
				title: asgTitle.trim() || `${asgType} Plan`,
				type: asgType,
				courseContext: store.active?.programmeTitle || "General",
				brief: asgBrief.trim(),
				aiGuidance: data.guidance,
				integrityConfirmed: true,
				createdAtIso: (/* @__PURE__ */ new Date()).toISOString()
			};
			setStore((prev) => ({
				...prev,
				assignments: [rec, ...prev.assignments]
			}));
			flash("Saved assignment mentor plan (original work required).");
		} catch (err) {
			setAsgError(err instanceof Error ? err.message : "Unable to reach Assignment Mentor.");
		} finally {
			setAsgLoading(false);
		}
	};
	const handleRunResearch = async () => {
		if (!resTopic.trim() && !resQuestion.trim() && !resContext.trim()) {
			setResError("Enter a research topic, question, or thesis outline.");
			return;
		}
		setResLoading(true);
		setResError(null);
		try {
			const data = await postJson("/api/education/research-thesis", {
				action: resAction,
				topic: resTopic.trim(),
				researchQuestion: resQuestion.trim(),
				context: resContext.trim(),
				discipline: store.active?.branch || store.active?.programmeTitle || "Interdisciplinary Research",
				language: store.active?.language || profile.preferredLanguage || "English"
			});
			setResReply(data.guidance);
			if (!activeResearchId && resTopic.trim()) {
				const proj = {
					id: `res_${Date.now().toString(36)}`,
					topic: resTopic.trim(),
					researchQuestion: resQuestion.trim(),
					methodology: resAction,
					sources: [],
					thesisChapters: [
						{
							title: "1. Abstract & Introduction",
							status: "Planned"
						},
						{
							title: "2. Literature Review",
							status: "Planned"
						},
						{
							title: "3. Research Methodology",
							status: "Planned"
						},
						{
							title: "4. Results & Analysis",
							status: "Planned"
						},
						{
							title: "5. Discussion & Conclusion",
							status: "Planned"
						}
					],
					aiNotes: data.guidance,
					updatedAtIso: (/* @__PURE__ */ new Date()).toISOString()
				};
				setStore((prev) => ({
					...prev,
					researchProjects: [proj, ...prev.researchProjects]
				}));
				setActiveResearchId(proj.id);
			} else if (activeResearchId) setStore((prev) => ({
				...prev,
				researchProjects: prev.researchProjects.map((r) => r.id === activeResearchId ? {
					...r,
					aiNotes: data.guidance,
					updatedAtIso: (/* @__PURE__ */ new Date()).toISOString()
				} : r)
			}));
		} catch (err) {
			setResError(err instanceof Error ? err.message : "Unable to reach Research & Thesis Studio.");
		} finally {
			setResLoading(false);
		}
	};
	const handleAddVerifiedSource = () => {
		if (!litTitle.trim()) return;
		let targetId = activeResearchId || store.researchProjects[0]?.id;
		const entry = {
			id: `lit_${Date.now().toString(36)}`,
			title: litTitle.trim(),
			authors: litAuthors.trim() || "Unspecified",
			year: litYear.trim() || "Verify Year",
			venueOrPublisher: "Learner-verified source",
			keyFinding: litFinding.trim(),
			verifiedByLearner: true
		};
		if (!targetId) {
			const proj = {
				id: `res_${Date.now().toString(36)}`,
				topic: resTopic.trim() || "My Research Project",
				researchQuestion: resQuestion.trim(),
				methodology: "Mixed / To Define",
				sources: [entry],
				thesisChapters: [
					{
						title: "1. Abstract & Introduction",
						status: "Planned"
					},
					{
						title: "2. Literature Review",
						status: "Drafting"
					},
					{
						title: "3. Research Methodology",
						status: "Planned"
					},
					{
						title: "4. Results & Analysis",
						status: "Planned"
					},
					{
						title: "5. Discussion & Conclusion",
						status: "Planned"
					}
				],
				aiNotes: "",
				updatedAtIso: (/* @__PURE__ */ new Date()).toISOString()
			};
			setStore((prev) => ({
				...prev,
				researchProjects: [proj, ...prev.researchProjects]
			}));
			setActiveResearchId(proj.id);
		} else setStore((prev) => ({
			...prev,
			researchProjects: prev.researchProjects.map((r) => r.id === targetId ? {
				...r,
				sources: [entry, ...r.sources],
				updatedAtIso: (/* @__PURE__ */ new Date()).toISOString()
			} : r)
		}));
		setLitTitle("");
		setLitAuthors("");
		setLitYear("");
		setLitFinding("");
		flash("Added learner-verified reference to literature matrix.");
	};
	const totalUnits = store.syllabi.reduce((acc, s) => acc + s.units.length, 0);
	const doneUnits = store.syllabi.reduce((acc, s) => acc + s.units.filter((u) => u.completed).length, 0);
	const activeSyl = store.syllabi.find((s) => s.id === activeSylId) || store.syllabi[0] || null;
	const activeResearch = store.researchProjects.find((r) => r.id === activeResearchId) || store.researchProjects[0] || null;
	const filteredStudios = (0, import_react.useMemo)(() => {
		if (studioFilterStage === "all") return UNIVERSAL_STUDIOS;
		return UNIVERSAL_STUDIOS.filter((s) => s.recommendedStages.includes(studioFilterStage));
	}, [studioFilterStage]);
	const filteredHigherEd = (0, import_react.useMemo)(() => {
		if (heDisciplineFilter === "All") return HIGHER_ED_PRACTICAL_MODULES;
		return HIGHER_ED_PRACTICAL_MODULES.filter((m) => m.discipline === heDisciplineFilter);
	}, [heDisciplineFilter]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				meta: `${activeStageMeta.shortTitle} · ${store.active?.programmeTitle || "Universal Ecosystem"} · ${store.active?.language || "English"}`,
				title: "Universal Education & All-Degrees Hub",
				description: "One scalable learning ecosystem from early childhood & school boards through diplomas, undergraduate & postgraduate degrees, doctoral research, professional qualifications, and separate competitive exam preparation.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onNavigate("labverse"),
						className: "min-h-[38px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Microscope, { className: "w-3.5 h-3.5 text-indigo-500" }), " Open LABVERSE"]
					})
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
						label: "Active Programme",
						value: store.active?.yearOrSemester || "Setup",
						helper: store.active?.programmeTitle || "Configure pathway",
						icon: GraduationCap,
						onClick: () => setActiveTab("pathway")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Syllabus Modules",
						value: `${doneUnits}/${totalUnits}`,
						helper: `${store.syllabi.length} tracked subject(s)`,
						icon: BookOpen,
						onClick: () => setActiveTab("syllabus")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "Higher-Ed Labs",
						value: `${store.completedHigherEdIds.length}/${HIGHER_ED_PRACTICAL_MODULES.length}`,
						helper: `${store.learningHoursLogged}h session estimate`,
						icon: FlaskConical,
						onClick: () => setActiveTab("practicals")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
						label: "History Preserved",
						value: store.history.length,
						helper: store.active?.separateCompetitiveExamTitle ? `Exam: ${store.active.separateCompetitiveExamTitle.slice(0, 18)}` : "Zero data loss on upgrade",
						icon: History,
						onClick: () => setActiveTab("pathway")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceTabs, {
				activeId: activeTab,
				onChange: setActiveTab,
				ariaLabel: "Universal Education workspace",
				tabs: [
					{
						id: "pathway",
						label: "Pathway & Onboarding",
						icon: Compass
					},
					{
						id: "syllabus",
						label: "Syllabus & Courses",
						icon: BookOpen,
						count: store.syllabi.length || void 0
					},
					{
						id: "studios",
						label: "AI Teacher & 20 Studios",
						icon: Sparkles
					},
					{
						id: "practicals",
						label: "Higher-Ed Practicals",
						icon: FlaskConical
					},
					{
						id: "research",
						label: "Projects & Thesis",
						icon: ClipboardList
					}
				]
			}),
			activeTab === "pathway" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						padded: "sm",
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-indigo-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: catalogSearch,
								onChange: (e) => setCatalogSearch(e.target.value),
								placeholder: "Search any degree, branch, exam, or level (e.g. MBBS, B.Tech, CA, Ph.D., LLB, MBA, NEET, ITI)...",
								className: "flex-1 bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none"
							})]
						}), filteredCatalog.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800",
							children: filteredCatalog.slice(0, 9).map((p) => {
								const badge = SUPPORT_BADGES[p.supportStatus];
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setOnbStage(p.stage);
										setOnbProgId(p.id);
										setOnbBoard(p.boardsOrUniversities[0] || "");
										setOnbYear(p.yearsOrSemesters[0] || "");
										setOnbBranch(p.branches[0] || "");
										setOnbSubjectsText(p.sampleSubjects.join(", "));
										setCatalogSearch("");
										flash(`Loaded "${p.title}" into the selector below.`);
									},
									className: "text-left p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 transition cursor-pointer space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-500 dark:text-slate-400",
											children: p.category
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `font-semibold ${badge.cls}`,
											children: badge.label
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs sm:text-sm font-semibold text-slate-900 dark:text-white",
										children: p.title
									})]
								}, p.id);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
							title: "1. Choose Your Education Level",
							subtitle: "Only relevant boards, universities, degrees, years, and subjects appear below. Competitive exam prep stays separate from degrees."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-2.5",
							children: EDUCATION_STAGES.map((st) => {
								const selected = onbStage === st.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setOnbStage(st.id),
									className: `p-3 rounded-xl border text-left transition cursor-pointer space-y-1 ${selected ? "border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/40" : "border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/50 hover:border-indigo-300"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-slate-900 dark:text-white leading-snug",
										children: st.shortTitle
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2",
										children: st.aiPersona
									})]
								}, st.id);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white",
									children: "Smart Education Onboarding & Pathway Selector"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400",
									children: "Switching your course or academic year archives your current stage safely — notes, XP & history are preserved."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `text-xs font-semibold ${SUPPORT_BADGES[selectedProg.supportStatus].cls}`,
									children: SUPPORT_BADGES[selectedProg.supportStatus].label
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs sm:text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 block",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
											children: "1. Country"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: onbCountry,
											onChange: (e) => {
												const nextC = e.target.value;
												setOnbCountry(nextC);
												const sys = COUNTRIES_AND_SYSTEMS.find((c) => c.country === nextC)?.systems[0];
												if (sys) setOnbSystem(sys);
											},
											className: "w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
											children: COUNTRIES_AND_SYSTEMS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: c.country,
												children: c.country
											}, c.country))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 block",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
											children: "2. Education System"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: onbSystem,
											onChange: (e) => setOnbSystem(e.target.value),
											className: "w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
											children: countrySystems.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: s,
												children: s
											}, s))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 block",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
											children: "3. Course / Degree / Track"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: selectedProg.id,
											onChange: (e) => {
												const p = stageProgrammes.find((x) => x.id === e.target.value);
												if (!p) return;
												setOnbProgId(p.id);
												setOnbBoard(p.boardsOrUniversities[0] || "");
												setOnbYear(p.yearsOrSemesters[0] || "");
												setOnbBranch(p.branches[0] || "");
												setOnbSubjectsText(p.sampleSubjects.join(", "));
											},
											className: "w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
											children: stageProgrammes.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: p.id,
												children: p.title
											}, p.id))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 block",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
												children: "4. Board / University / Institute"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												list: "ue-boards-list",
												value: onbBoard,
												onChange: (e) => setOnbBoard(e.target.value),
												placeholder: "Type or select board / university",
												className: "w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
												id: "ue-boards-list",
												children: [...selectedProg.boardsOrUniversities, ...store.customBoardsOrUniversities].map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: b }, b))
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 block",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
											children: [
												"5. Academic Year / Semester (",
												selectedProg.termMode,
												")"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: onbYear,
											onChange: (e) => setOnbYear(e.target.value),
											className: "w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
											children: selectedProg.yearsOrSemesters.map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: y,
												children: y
											}, y))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 block",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
												children: "6. Branch / Stream / Specialisation"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												list: "ue-branch-list",
												value: onbBranch,
												onChange: (e) => setOnbBranch(e.target.value),
												className: "w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
												id: "ue-branch-list",
												children: selectedProg.branches.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: b }, b))
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 block md:col-span-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
											children: "7. Subjects / Papers (comma separated)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: onbSubjectsText,
											onChange: (e) => setOnbSubjectsText(e.target.value),
											className: "w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 block",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
											children: "8. Preferred Explanation Language"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: onbLang,
											onChange: (e) => setOnbLang(e.target.value),
											className: "w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
											children: MULTILINGUAL_OPTIONS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: l,
												children: l
											}, l))
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: onbPreserveTerms,
												onChange: (e) => setOnbPreserveTerms(e.target.checked)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Languages, { className: "w-3.5 h-3.5 text-indigo-500" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Keep official subject terminology unchanged while translating explanations" })
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-slate-600 dark:text-slate-300",
											children: "Optional Separate Competitive Exam Track:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: onbCompExamId,
											onChange: (e) => setOnbCompExamId(e.target.value),
											className: "px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: "None (Degree / Course only)"
											}), competitiveExamProgrammes.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: c.id,
												children: c.title
											}, c.id))]
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: saveEducationProfile,
									className: "min-h-[42px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold cursor-pointer shrink-0",
									children: "Save Active Pathway"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Transparency Note:" }),
									" ",
									selectedProg.verificationNote
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
							title: "Education Continuity Timeline",
							subtitle: "Progress smoothly across stages (e.g., Class 10 → Class 12 → B.Tech → M.Tech → Ph.D.) with all prior records preserved."
						}), store.history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
							title: "Your current programme is your first saved milestone",
							description: "Whenever you advance to the next class, entrance exam, or degree above, your completed stage is archived here automatically.",
							icon: History
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3",
							children: store.history.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								padded: "sm",
								className: "space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-xs text-slate-500 dark:text-slate-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: getStageMeta(h.stage).shortTitle }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: new Date(h.archivedAtIso || h.startedAtIso).toLocaleDateString() })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-semibold text-slate-900 dark:text-white",
										children: h.programmeTitle
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300",
										children: [
											h.yearOrSemester,
											" · ",
											h.branch,
											" · ",
											h.boardOrUniversity
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: ["Subjects: ", h.subjects.slice(0, 4).join(", ")]
									})
								]
							}, h.id))
						})]
					})
				]
			}),
			activeTab === "syllabus" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					padded: "sm",
					className: "border-indigo-300/40 dark:border-indigo-700/40 bg-indigo-50/60 dark:bg-indigo-950/20 text-xs sm:text-sm text-indigo-900 dark:text-indigo-100",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Accuracy Policy:" }), " Study Sphere never claims an entire university or board syllabus is verified unless you import or confirm your official regulation/edition below."]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-5 items-start",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:col-span-5 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							padded: "sm",
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-semibold text-slate-900 dark:text-white",
										children: "Add Subject / Course Syllabus"
									}), store.syllabi.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: exportSyllabiJson,
										className: "text-xs font-medium text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), " Export JSON"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: newSylSubject,
									onChange: (e) => setNewSylSubject(e.target.value),
									placeholder: "Subject / Paper name (e.g., Data Structures, Anatomy)",
									className: "w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: newSylTerm,
										onChange: (e) => setNewSylTerm(e.target.value),
										placeholder: "Sem / Year",
										className: "min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: newSylSource,
										onChange: (e) => setNewSylSource(e.target.value),
										className: "min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Starter Framework (Verify Edition)",
												children: "Starter (Verify)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Official Curriculum Verified by Learner",
												children: "Official Verified"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Custom Educator Syllabus",
												children: "Custom Educator"
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleAddSyllabus,
									className: "w-full min-h-[38px] px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), " Create Subject Syllabus"]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2.5",
							children: store.syllabi.map((s) => {
								const done = s.units.filter((u) => u.completed).length;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
									padded: "sm",
									interactive: true,
									onClick: () => setActiveSylId(s.id),
									className: activeSyl?.id === s.id ? "ring-2 ring-indigo-500/60 space-y-1" : "space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-xs text-slate-500 dark:text-slate-400",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.termLabel }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular-nums",
												children: [
													done,
													"/",
													s.units.length,
													" units"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-sm font-semibold text-slate-900 dark:text-white",
											children: s.subject
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500 dark:text-slate-400",
											children: s.sourceLabel
										})
									]
								}, s.id);
							})
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:col-span-7 space-y-4",
						children: [!activeSyl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
							title: "No custom syllabus added yet",
							description: "Add any school, diploma, university semester, or professional qualification subject on the left to organize units, topics, learning objectives, and completion.",
							icon: BookOpen
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display text-base font-semibold text-slate-900 dark:text-white",
										children: activeSyl.subject
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400",
										children: [
											activeSyl.programmeTitle,
											" · ",
											activeSyl.boardOrUniversity,
											" · ",
											activeSyl.termLabel,
											" · ",
											activeSyl.sourceLabel
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": "Delete syllabus",
										onClick: () => {
											setStore((prev) => ({
												...prev,
												syllabi: prev.syllabi.filter((x) => x.id !== activeSyl.id)
											}));
											setActiveSylId("");
										},
										className: "text-slate-400 hover:text-rose-500 p-1 cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2",
									children: activeSyl.units.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-start gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: u.completed,
											onChange: () => toggleUnitDone(activeSyl.id, u.id),
											className: "mt-1 cursor-pointer"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1 space-y-0.5 text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: `font-semibold text-sm ${u.completed ? "line-through text-slate-400" : "text-slate-900 dark:text-white"}`,
													children: u.title
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-slate-600 dark:text-slate-300",
													children: ["Objective: ", u.learningObjective]
												}),
												u.topics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-slate-500 dark:text-slate-400",
													children: ["Topics: ", u.topics.join(" · ")]
												})
											]
										})]
									}, u.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-3 border-t border-slate-200/70 dark:border-slate-800 space-y-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-xs font-semibold text-slate-700 dark:text-slate-200",
											children: "Add Unit / Module"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: newUnitTitle,
											onChange: (e) => setNewUnitTitle(e.target.value),
											placeholder: "Unit title (e.g., Unit 1: Trees & Graphs)",
											className: "w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: newUnitTopics,
											onChange: (e) => setNewUnitTopics(e.target.value),
											placeholder: "Topics (comma separated)",
											className: "w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: newUnitObj,
											onChange: (e) => setNewUnitObj(e.target.value),
											placeholder: "Learning objective",
											className: "w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleAddUnit(activeSyl.id),
											className: "min-h-[36px] px-4 py-1.5 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer",
											children: "Add Unit"
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-4 h-4 text-indigo-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-semibold text-slate-900 dark:text-white",
										children: "Expandable Course Engine (Add Custom Degree / Branch / University)"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: ccStage,
											onChange: (e) => setCcStage(e.target.value),
											className: "min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
											children: EDUCATION_STAGES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: s.id,
												children: s.title
											}, s.id))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: ccTitle,
											onChange: (e) => setCcTitle(e.target.value),
											placeholder: "Degree / Course title (e.g., B.Sc. Forensic Science)",
											className: "min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: ccBoard,
											onChange: (e) => setCcBoard(e.target.value),
											placeholder: "Board / University / Institute",
											className: "min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: ccBranch,
											onChange: (e) => setCcBranch(e.target.value),
											placeholder: "Branches / Specialisations (comma separated)",
											className: "min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: ccSubjects,
											onChange: (e) => setCcSubjects(e.target.value),
											placeholder: "Starter subjects (comma separated)",
											className: "sm:col-span-2 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleCreateCustomProgramme,
									className: "min-h-[38px] px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer",
									children: [
										"Add to Universal Catalogue (",
										store.customProgrammes.length,
										" custom added)"
									]
								})
							]
						})]
					})]
				})]
			}),
			activeTab === "studios" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white",
								children: ["Adaptive AI Teacher — ", activeStageMeta.aiPersona]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-600 dark:text-slate-300",
								children: [
									activeStageMeta.teachingStyle,
									" Active language: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: store.active?.language || "English" }),
									store.active?.preserveTerminology ? " (official academic terms preserved)" : "",
									"."
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onNavigate("tutor"),
								className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1 cursor-pointer hover:underline",
								children: ["Full Chat Tutor ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-4 gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: teacherSubject,
									onChange: (e) => setTeacherSubject(e.target.value),
									placeholder: "Subject (optional)",
									className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: teacherQ,
									onChange: (e) => setTeacherQ(e.target.value),
									onKeyDown: (e) => {
										if (e.key === "Enter") handleAskAdaptiveTeacher();
									},
									placeholder: "Ask any topic tailored to your education level...",
									className: "sm:col-span-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleAskAdaptiveTeacher,
									disabled: teacherLoading,
									className: "min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" }), teacherLoading ? "Teaching..." : "Explain"]
								})
							]
						}),
						teacherError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-rose-600 dark:text-rose-400",
							children: teacherError
						}),
						teacherReply && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto",
							children: teacherReply
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row sm:items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
							title: "20 Universal Learning Studios",
							subtitle: "Every studio launches an active Study Sphere environment and adapts guidance to your level."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: studioFilterStage,
							onChange: (e) => setStudioFilterStage(e.target.value),
							className: "min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All Levels (20 Studios)"
							}), EDUCATION_STAGES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s.id,
								children: s.title
							}, s.id))]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3",
						children: filteredStudios.map((st) => {
							const adaptText = st.levelAdaptation?.[store.active?.stage || "ug"] || st.description;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								padded: "sm",
								interactive: true,
								onClick: () => {
									if (st.targetSection === "education") setActiveTab(st.id === "u_project" ? "research" : "practicals");
									else onNavigate(st.targetSection);
								},
								className: "space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] font-medium text-indigo-600 dark:text-indigo-400 tabular-nums",
										children: ["Studio ", st.number]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-semibold text-slate-900 dark:text-white leading-snug",
										children: st.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
										children: adaptText
									})
								]
							}, st.id);
						})
					})]
				})]
			}),
			activeTab === "practicals" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: heDisciplineFilter,
						onChange: (e) => setHeDisciplineFilter(e.target.value),
						className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: "All",
								children: [
									"All Disciplines (",
									HIGHER_ED_PRACTICAL_MODULES.length,
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "Engineering",
								children: "Engineering"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "Computer Science",
								children: "Computer Science"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "Medical & Healthcare",
								children: "Medical & Healthcare"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "Business & Finance",
								children: "Business & Finance"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "Law",
								children: "Law"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "Advanced Science",
								children: "Advanced Science"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onNavigate("labverse"),
						className: "min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Microscope, { className: "w-4 h-4 text-indigo-500" }), " Open 3D School & Core Science Labs (LABVERSE)"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-5 items-start",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lg:col-span-5 space-y-2.5",
						children: filteredHigherEd.map((m) => {
							const done = store.completedHigherEdIds.includes(m.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								padded: "sm",
								interactive: true,
								onClick: () => {
									setHeSelectedId(m.id);
									setHeInput(m.sampleScenarioPrompt);
									setHeReply(null);
									setHeError(null);
								},
								className: heSelectedId === m.id ? "ring-2 ring-indigo-500/60 space-y-1" : "space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: m.discipline }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: done ? "Completed" : m.levelTag })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-semibold text-slate-900 dark:text-white",
										children: m.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300 line-clamp-2",
										children: m.summary
									})
								]
							}, m.id);
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lg:col-span-7",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-medium text-indigo-600 dark:text-indigo-400",
										children: [
											selectedHigherEd.discipline,
											" · ",
											selectedHigherEd.levelTag
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white",
										children: selectedHigherEd.title
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setStore((prev) => ({
											...prev,
											completedHigherEdIds: prev.completedHigherEdIds.includes(selectedHigherEd.id) ? prev.completedHigherEdIds.filter((x) => x !== selectedHigherEd.id) : [...prev.completedHigherEdIds, selectedHigherEd.id]
										})),
										className: "min-h-[34px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer text-slate-700 dark:text-slate-200",
										children: store.completedHigherEdIds.includes(selectedHigherEd.id) ? "Completed" : "Mark Completed"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedHigherEd.simulationDisclaimer })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									rows: 4,
									value: heInput,
									onChange: (e) => setHeInput(e.target.value),
									placeholder: selectedHigherEd.sampleScenarioPrompt,
									className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleRunHigherEdLab,
										disabled: heLoading,
										className: "min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer",
										children: heLoading ? "Running Simulation..." : "Run Interactive Scenario"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setHeInput(selectedHigherEd.sampleScenarioPrompt),
										className: "min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer",
										children: "Load Sample Case"
									})]
								}),
								heError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-rose-600 dark:text-rose-400",
									children: heError
								}),
								heReply && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto",
									children: heReply
								})
							]
						})
					})]
				})]
			}),
			activeTab === "research" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "inline-flex rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setWorkMode("assignment"),
						className: `px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer inline-flex items-center gap-1.5 ${workMode === "assignment" ? "bg-indigo-600 text-white" : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "w-3.5 h-3.5" }), " Assignment & Project Studio"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setWorkMode("research"),
						className: `px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer inline-flex items-center gap-1.5 ${workMode === "research" ? "bg-indigo-600 text-white" : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraduationCap, { className: "w-3.5 h-3.5" }), " Research & Thesis Studio"]
					})]
				}), workMode === "assignment" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-600 dark:text-slate-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Academic Integrity Policy:" }), " This mentor helps break down requirements, plan milestones, analyze datasets, and review your drafts. Write and cite your own original submission."]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: asgTitle,
									onChange: (e) => setAsgTitle(e.target.value),
									placeholder: "Assignment / Project title",
									className: "sm:col-span-2 min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: asgType,
									onChange: (e) => setAsgType(e.target.value),
									className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Assignment" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Project" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Presentation" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Case Study" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Lab Report" })
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-1.5",
								children: [
									{
										id: "plan",
										label: "Break Down & Plan"
									},
									{
										id: "feedback",
										label: "Draft Feedback"
									},
									{
										id: "dataset",
										label: "Data Analysis Guide"
									},
									{
										id: "diagram",
										label: "Diagram & Slide Outline"
									}
								].map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setAsgAction(a.id),
									className: `px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${asgAction === a.id ? "bg-indigo-600 text-white border-indigo-600" : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
									children: a.label
								}, a.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								rows: 4,
								value: asgBrief,
								onChange: (e) => setAsgBrief(e.target.value),
								placeholder: "Paste assignment rubric, project problem statement, or draft section for constructive feedback...",
								className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleRunAssignment,
								disabled: asgLoading,
								className: "min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer",
								children: asgLoading ? "Generating Guidance..." : "Generate Mentor Plan"
							}),
							asgError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-rose-600 dark:text-rose-400",
								children: asgError
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: store.assignments.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							padded: "sm",
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs text-slate-500 dark:text-slate-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										item.type,
										" · ",
										item.courseContext
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: new Date(item.createdAtIso).toLocaleDateString() })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-sm font-semibold text-slate-900 dark:text-white",
									children: item.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto",
									children: item.aiGuidance
								})
							]
						}, item.id))
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 text-xs text-amber-900 dark:text-amber-200",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Strict Anti-Fabrication Policy:" }), " This Research & Thesis Studio NEVER invents papers, authors, DOIs, datasets, or citations. Log only verified sources you actually read in the Literature Matrix below."]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: resTopic,
									onChange: (e) => setResTopic(e.target.value),
									placeholder: "Research topic",
									className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: resQuestion,
									onChange: (e) => setResQuestion(e.target.value),
									placeholder: "Working research question (optional)",
									className: "min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-1.5",
								children: [
									{
										id: "question",
										label: "Research Questions"
									},
									{
										id: "methodology",
										label: "Methodology Design"
									},
									{
										id: "stats",
										label: "Statistical Tests"
									},
									{
										id: "literature",
										label: "Literature Matrix Guide"
									},
									{
										id: "thesis",
										label: "Thesis Blueprint"
									}
								].map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setResAction(a.id),
									className: `px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${resAction === a.id ? "bg-indigo-600 text-white border-indigo-600" : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
									children: a.label
								}, a.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								rows: 3,
								value: resContext,
								onChange: (e) => setResContext(e.target.value),
								placeholder: "Optional: describe your variables, sample type, or paste notes from verified papers you have read...",
								className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleRunResearch,
								disabled: resLoading,
								className: "min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer",
								children: resLoading ? "Analyzing..." : "Get Research Guidance"
							}),
							resError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-rose-600 dark:text-rose-400",
								children: resError
							}),
							resReply && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto",
								children: resReply
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-slate-900 dark:text-white",
								children: "Verified Literature Matrix (Manual Citation Log)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: litTitle,
										onChange: (e) => setLitTitle(e.target.value),
										placeholder: "Paper / Book title",
										className: "sm:col-span-2 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: litAuthors,
										onChange: (e) => setLitAuthors(e.target.value),
										placeholder: "Authors",
										className: "min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: litYear,
										onChange: (e) => setLitYear(e.target.value),
										placeholder: "Year",
										className: "min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: litFinding,
										onChange: (e) => setLitFinding(e.target.value),
										placeholder: "Key finding / gap observed by you",
										className: "sm:col-span-3 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleAddVerifiedSource,
										className: "min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white font-semibold cursor-pointer",
										children: "Log Source"
									})
								]
							}),
							activeResearch && activeResearch.sources.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full text-xs text-left",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
										className: "bg-slate-100 dark:bg-slate-800/70",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "px-3 py-2 font-semibold",
												children: "Title"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "px-3 py-2 font-semibold",
												children: "Authors"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "px-3 py-2 font-semibold",
												children: "Year"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "px-3 py-2 font-semibold",
												children: "Key Finding"
											})
										] })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
										className: "divide-y divide-slate-200/70 dark:divide-slate-800",
										children: activeResearch.sources.map((src) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-3 py-2 font-medium text-slate-900 dark:text-white",
												children: src.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-3 py-2 text-slate-600 dark:text-slate-300",
												children: src.authors
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-3 py-2 tabular-nums",
												children: src.year
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-3 py-2 text-slate-600 dark:text-slate-300",
												children: src.keyFinding || "—"
											})
										] }, src.id))
									})]
								})
							})
						]
					})]
				})]
			})
		]
	});
};
export { UniversalEducationView };
