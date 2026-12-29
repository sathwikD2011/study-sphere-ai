import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Mr as require_react, Q as Search, Qt as KeyRound, cr as Building2, l as require_jsx_runtime, ln as GraduationCap, qn as CircleCheck, rr as Calendar, xn as Film, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { Bt as AnimatedBackdrop, Dt as getSubjectsForBoardAndClass, It as ALL_INDIA_SCHOOLS, Lt as INDIAN_STATES_AND_UTS, Nt as ACADEMIC_YEAR_OPTIONS, Pt as getCurrentAcademicYear, Rt as INDIA_UDISE_SCALE_SUMMARY, ct as buildInstantCustomSchool, dt as searchLiveIndianSchools, lt as filterSchoolsByQuery, ut as mergeUniqueSchools, wt as LANGUAGE_OPTIONS, xt as DEMO_SCHOOL } from "./index-5vbXhW2x.js";
import { D as joinDirectorySchool, O as joinSchoolWithCode, P as registerSchool, b as fetchSchoolsDirectory, ht as normalizeSectionForSchool, mt as isSriGowthamiClass10, pt as getAllowedSectionsForSchool, t as CURRENT_XP_RESET_EPOCH, z as requestNewSchoolAddition } from "./firestoreService-CEUAs1Ht.js";
import { t as BoardSelect } from "./BoardSelect-DwFJzXrz.js";
// src/components/AuthAndOnboarding.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function formatFriendlyOnboardingError(err) {
	const raw = err instanceof Error ? err.message : String(err || "");
	if (!raw) return "Unable to save your profile right now. Please try again.";
	if (raw.startsWith("{")) try {
		const parsed = JSON.parse(raw);
		const inner = (parsed.error || "").toLowerCase();
		if (inner.includes("permission") || inner.includes("insufficient")) return "Account permission check failed. Please make sure your Google account email is verified, or try signing out and signing back in with Google.";
		if (inner.includes("offline") || inner.includes("network") || inner.includes("unavailable")) return "Your connection looks offline or unstable. Please check internet access and tap Launch Study Sphere again.";
		if (parsed.error) return parsed.error;
	} catch {}
	const lower = raw.toLowerCase();
	if (lower.includes("permission") || lower.includes("insufficient")) return "Unable to save right now due to an account permission check. Try signing out and signing back in with a verified Google account.";
	if (lower.includes("offline") || lower.includes("network") || lower.includes("unavailable")) return "Network connection interrupted. Please check your internet and try again.";
	return raw;
}
var OnboardingWizard = ({ uid, email, initialName, emailVerified = true, defaultLanguage = "English", onSwitchAccount, onComplete }) => {
	const cleanedInitialName = initialName.trim() || "Student";
	const defaultNickname = (cleanedInitialName.split(/\s+/)[0] || "Scholar").slice(0, 40);
	const isVerifiedOwnerEmail = email.trim().toLowerCase() === "paparao.dvks@gmail.com" && emailVerified;
	const [displayName, setDisplayName] = (0, import_react.useState)(cleanedInitialName);
	const [nickname, setNickname] = (0, import_react.useState)(defaultNickname);
	const [role, setRole] = (0, import_react.useState)(isVerifiedOwnerEmail ? "platform_admin" : "student");
	const [country, setCountry] = (0, import_react.useState)("India");
	const [board, setBoard] = (0, import_react.useState)("AP SSC");
	const [classLevel, setClassLevel] = (0, import_react.useState)("10");
	const [academicYear, setAcademicYear] = (0, import_react.useState)(() => getCurrentAcademicYear());
	const [section, setSection] = (0, import_react.useState)("A");
	const [preferredLanguage, setPreferredLanguage] = (0, import_react.useState)(defaultLanguage);
	const [competitiveMode, setCompetitiveMode] = (0, import_react.useState)("None");
	const [subjects, setSubjects] = (0, import_react.useState)(getSubjectsForBoardAndClass("AP SSC", "10").slice(0, 8));
	const [targetExamName, setTargetExamName] = (0, import_react.useState)("");
	const [targetExamDate, setTargetExamDate] = (0, import_react.useState)("");
	const [examDateNotAnnounced, setExamDateNotAnnounced] = (0, import_react.useState)(isVerifiedOwnerEmail);
	const [targetPercentage, setTargetPercentage] = (0, import_react.useState)(95);
	const [customSyllabusTopicsNote, setCustomSyllabusTopicsNote] = (0, import_react.useState)("");
	const [syllabusReviewed, setSyllabusReviewed] = (0, import_react.useState)(false);
	const [favoriteFilmIndustry, setFavoriteFilmIndustry] = (0, import_react.useState)("None");
	const [favoriteMovieCharacter, setFavoriteMovieCharacter] = (0, import_react.useState)("");
	const [parentConsent, setParentConsent] = (0, import_react.useState)(true);
	const [teachingClasses, setTeachingClasses] = (0, import_react.useState)(["9", "10"]);
	const [teachingSections, setTeachingSections] = (0, import_react.useState)(["A", "B"]);
	const [schools, setSchools] = (0, import_react.useState)([]);
	const [liveSchools, setLiveSchools] = (0, import_react.useState)([]);
	const [searchingLive, setSearchingLive] = (0, import_react.useState)(false);
	const [stateFilter, setStateFilter] = (0, import_react.useState)("All");
	const [schoolSearch, setSchoolSearch] = (0, import_react.useState)("");
	const [selectedSchoolId, setSelectedSchoolId] = (0, import_react.useState)("");
	const [verificationCode, setVerificationCode] = (0, import_react.useState)("");
	const [schoolMode, setSchoolMode] = (0, import_react.useState)("join");
	const [newSchoolName, setNewSchoolName] = (0, import_react.useState)("");
	const [newSchoolCity, setNewSchoolCity] = (0, import_react.useState)("");
	const [newSchoolState, setNewSchoolState] = (0, import_react.useState)("Andhra Pradesh");
	const [newSchoolCode, setNewSchoolCode] = (0, import_react.useState)("SCH-2026");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [statusMessage, setStatusMessage] = (0, import_react.useState)(null);
	const [statusTone, setStatusTone] = (0, import_react.useState)("info");
	(0, import_react.useEffect)(() => {
		fetchSchoolsDirectory().then((list) => setSchools(list)).catch(() => setSchools([]));
	}, []);
	(0, import_react.useEffect)(() => {
		const boardSubjects = getSubjectsForBoardAndClass(board, classLevel);
		const limit = classLevel === "11" || classLevel === "12" ? 6 : 10;
		setSubjects(boardSubjects.slice(0, Math.min(limit, boardSubjects.length)));
		setSyllabusReviewed(false);
	}, [board, classLevel]);
	const combinedSchools = import_react.useMemo(() => mergeUniqueSchools([DEMO_SCHOOL], schools, liveSchools, ALL_INDIA_SCHOOLS), [schools, liveSchools]);
	const filteredSchools = import_react.useMemo(() => filterSchoolsByQuery(combinedSchools, schoolSearch, stateFilter), [
		combinedSchools,
		schoolSearch,
		stateFilter
	]);
	const lastAutoSearchRef = import_react.useRef("");
	(0, import_react.useEffect)(() => {
		const q = schoolSearch.trim();
		if (q.length < 2) return;
		const key = `${q.toLowerCase()}|${stateFilter}`;
		if (lastAutoSearchRef.current === key) return;
		const timer = window.setTimeout(() => {
			lastAutoSearchRef.current = key;
			setSearchingLive(true);
			searchLiveIndianSchools(q, stateFilter).then((res) => {
				if (res.schools?.length) setLiveSchools((prev) => mergeUniqueSchools(res.schools || [], prev));
			}).catch(() => {}).finally(() => {
				setSearchingLive(false);
			});
		}, 280);
		return () => window.clearTimeout(timer);
	}, [schoolSearch, stateFilter]);
	const handleLiveSchoolLookup = async () => {
		if (schoolSearch.trim().length < 2 && stateFilter === "All") {
			setStatusTone("info");
			setStatusMessage("Type your school name, town, mandal, or city (or pick a State) to search all 14.9 lakh Indian schools.");
			return;
		}
		setSearchingLive(true);
		setStatusMessage(null);
		try {
			const res = await searchLiveIndianSchools(schoolSearch, stateFilter);
			setLiveSchools((prev) => mergeUniqueSchools(res.schools || [], prev));
			if (res.schools?.length) {
				setSelectedSchoolId(res.schools[0].id);
				setStatusTone("info");
				setStatusMessage(`Found ${res.schools.length} live schools matching "${schoolSearch || stateFilter}". Pick yours from the list or click Register School.`);
			} else {
				setStatusTone("info");
				setStatusMessage("No additional live matches returned. Tap \"Use My School Now\" or switch to Register School.");
			}
		} catch (err) {
			setStatusTone("error");
			setStatusMessage(err instanceof Error ? err.message : "Live school lookup failed.");
		} finally {
			setSearchingLive(false);
		}
	};
	const toggleSubject = (sub) => {
		setSubjects((prev) => prev.includes(sub) ? prev.length > 1 ? prev.filter((x) => x !== sub) : prev : [...prev, sub].slice(0, 10));
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		setStatusMessage(null);
		const cleanDisplayName = displayName.trim();
		const cleanNickname = nickname.trim() || cleanDisplayName;
		const cleanCountry = country.trim() || "India";
		const cleanYear = academicYear.trim() || "2026-27";
		const chosenSchoolObj = combinedSchools.find((s) => s.id === selectedSchoolId);
		const cleanSection = normalizeSectionForSchool(section, selectedSchoolId, schoolMode === "create" || schoolMode === "request" ? newSchoolName : chosenSchoolObj?.name, classLevel);
		if (!cleanDisplayName) {
			setStatusTone("error");
			setStatusMessage("Please enter your Display Name.");
			return;
		}
		if (cleanYear.length < 4) {
			setStatusTone("error");
			setStatusMessage("Academic Year must be at least 4 characters (for example, 2026-27).");
			return;
		}
		if (subjects.length === 0) {
			setStatusTone("error");
			setStatusMessage("Please select at least 1 subject.");
			return;
		}
		const hasValidExamDate = /^\d{4}-\d{2}-\d{2}$/.test(targetExamDate);
		if (!examDateNotAnnounced && !hasValidExamDate) {
			setStatusTone("error");
			setStatusMessage("Please enter your Exam Starting Date (or check \"My exam starting date is not announced yet\"). Study Sphere will never guess a date for you.");
			return;
		}
		if (!syllabusReviewed) {
			setStatusTone("error");
			setStatusMessage("Please review your Board, Class, Academic Year, and Subjects & Languages, then check the Syllabus confirmation box.");
			return;
		}
		if ((schoolMode === "create" || schoolMode === "request") && newSchoolName.trim().length === 1) {
			setStatusTone("error");
			setStatusMessage("Please enter your full school name (at least 2 characters), or switch to Find School.");
			return;
		}
		setSaving(true);
		setStatusTone("info");
		try {
			let finalSchoolId = selectedSchoolId;
			let finalSchoolName = (combinedSchools.find((s) => s.id === selectedSchoolId)?.name || "").slice(0, 120);
			const draftProfile = {
				uid,
				email,
				displayName: cleanDisplayName.slice(0, 80),
				nickname: cleanNickname.slice(0, 40),
				role: isVerifiedOwnerEmail && role === "platform_admin" ? "platform_admin" : role === "school_admin" || role === "platform_admin" ? "student" : role,
				country: cleanCountry.slice(0, 64),
				board,
				classLevel,
				academicYear: cleanYear.slice(0, 16),
				schoolId: "",
				schoolName: "",
				section: cleanSection.slice(0, 16),
				preferredLanguage,
				subjects: subjects.slice(0, 12),
				competitiveMode,
				themePreferences: {
					mode: "dark",
					preset: "cosmic",
					accent: "indigo",
					fontSize: "base",
					showStreakWidget: true,
					showRankWidget: true,
					showGardenWidget: true
				},
				parentConsent,
				xp: 0,
				weeklyXp: 0,
				monthlyXp: 0,
				level: 1,
				streakDays: 1,
				lastStudyDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
				targetExamName: targetExamName.trim().slice(0, 80),
				targetExamDate: examDateNotAnnounced ? "" : targetExamDate,
				targetPercentage: Math.min(100, Math.max(50, Math.round(targetPercentage || 95))),
				syllabusConfirmed: syllabusReviewed,
				customSyllabusTopicsNote: customSyllabusTopicsNote.trim().slice(0, 300),
				favoriteFilmIndustry: favoriteFilmIndustry !== "None" ? favoriteFilmIndustry : void 0,
				favoriteMovieCharacter: favoriteMovieCharacter.trim().slice(0, 60) || void 0,
				...role === "teacher" ? {
					teachingClasses: teachingClasses.length > 0 ? teachingClasses : [classLevel],
					teachingSections: teachingSections.length > 0 ? teachingSections : [cleanSection],
					teachingSubjects: subjects.slice(0, 10)
				} : {},
				xpResetEpoch: CURRENT_XP_RESET_EPOCH
			};
			if (schoolMode === "create" && newSchoolName.trim().length >= 2) try {
				const created = await registerSchool({
					name: newSchoolName.trim(),
					city: newSchoolCity.trim() || newSchoolState || "India",
					state: newSchoolState,
					country: cleanCountry,
					board,
					verificationCode: newSchoolCode.trim() || "SCH-2026",
					createdBy: uid
				}, draftProfile);
				finalSchoolId = created.id;
				finalSchoolName = created.name.slice(0, 120);
			} catch {
				finalSchoolId = "";
				finalSchoolName = newSchoolName.trim().slice(0, 120);
			}
			else if (schoolMode === "request" && newSchoolName.trim().length >= 2) {
				try {
					await requestNewSchoolAddition(uid, {
						schoolName: newSchoolName.trim(),
						city: newSchoolCity.trim() || newSchoolState || "India",
						country: cleanCountry,
						board
					});
				} catch {}
				finalSchoolId = "";
				finalSchoolName = `${newSchoolName.trim().slice(0, 96)} (Pending Verification)`.slice(0, 120);
			} else if (finalSchoolId && finalSchoolId !== DEMO_SCHOOL.id) {
				const existsInFirestore = schools.some((s) => s.id === finalSchoolId);
				const chosenSchool = combinedSchools.find((s) => s.id === finalSchoolId);
				try {
					const joinStatus = chosenSchool && !existsInFirestore ? await joinDirectorySchool(chosenSchool, draftProfile, verificationCode) : await joinSchoolWithCode(finalSchoolId, draftProfile, verificationCode);
					setStatusMessage(joinStatus === "approved" ? "School connected!" : "Membership request sent for teacher approval.");
				} catch {
					finalSchoolId = "";
				}
			}
			draftProfile.schoolId = finalSchoolId.slice(0, 128);
			draftProfile.schoolName = finalSchoolName.slice(0, 120);
			await onComplete(draftProfile);
		} catch (err) {
			setStatusTone("error");
			setStatusMessage(formatFriendlyOnboardingError(err));
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative min-h-screen ss-canvas ss-surface-auth text-slate-900 dark:text-slate-100 py-6 sm:py-10 px-3.5 sm:px-4 pb-safe",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedBackdrop, {
			preset: "cosmic",
			variant: "auth"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 max-w-3xl mx-auto ss-glass-panel rounded-2xl p-5 sm:p-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3 pb-5 border-b border-slate-200 dark:border-slate-800",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white",
							children: "Complete Your Study Sphere Profile"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1",
							children: "Personalise your board syllabus, preferred language, and classroom community."
						}),
						email && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-500 dark:text-slate-400 mt-1",
							children: ["Signed in as ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-slate-700 dark:text-slate-200",
								children: email
							})]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 shrink-0",
						children: [onSwitchAccount && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void onSwitchAccount(),
							className: "min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
							children: "Switch Account"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-6 h-6 text-indigo-500 shrink-0 hidden sm:block" })]
					})]
				}),
				!emailVerified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200",
					children: "Your signed-in email is marked unverified by the authentication provider. If saving fails, tap Switch Account and sign in with a verified Gmail / Google account."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSubmit,
					noValidate: true,
					className: "space-y-5 sm:space-y-6 mt-5 sm:mt-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
								children: "Display Name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								maxLength: 80,
								value: displayName,
								onChange: (e) => setDisplayName(e.target.value),
								className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
								children: "Leaderboard Nickname (Privacy-safe)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								maxLength: 40,
								value: nickname,
								onChange: (e) => setNickname(e.target.value),
								className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
									children: "Role"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: role,
									onChange: (e) => {
										const nextRole = e.target.value;
										setRole(nextRole);
										if ((nextRole === "teacher" || nextRole === "parent" || nextRole === "platform_admin") && !targetExamDate) setExamDateNotAnnounced(true);
									},
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
									children: [
										isVerifiedOwnerEmail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "platform_admin",
											children: "Study Sphere Owner"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "student",
											children: "Student"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "teacher",
											children: "Teacher"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "parent",
											children: "Parent / Guardian"
										})
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
									children: "Country"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: country,
									onChange: (e) => setCountry(e.target.value),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
									children: "Preferred Language"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: preferredLanguage,
									onChange: (e) => setPreferredLanguage(e.target.value),
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
									children: LANGUAGE_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: opt.id,
										children: opt.label
									}, opt.id))
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-4 gap-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "sm:col-span-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
										children: "Board / State Board"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoardSelect, {
										value: board,
										onChange: setBoard
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
									children: "Class"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: classLevel,
									onChange: (e) => setClassLevel(e.target.value),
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
										children: ["Class ", c]
									}, c))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
									children: "Section"
								}), (() => {
									const chosenSchoolName = schoolMode === "create" || schoolMode === "request" ? newSchoolName : combinedSchools.find((s) => s.id === selectedSchoolId)?.name;
									if (isSriGowthamiClass10(selectedSchoolId, chosenSchoolName, classLevel)) {
										const activeSec = normalizeSectionForSchool(section, selectedSchoolId, chosenSchoolName, classLevel);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: activeSec,
											onChange: (e) => setSection(e.target.value),
											className: "w-full rounded-lg border border-indigo-400/60 dark:border-indigo-500/60 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold",
											children: getAllowedSectionsForSchool(selectedSchoolId, chosenSchoolName, classLevel).map((sec) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value: sec,
												children: [
													"Section ",
													sec,
													" (Sri Gowthami)"
												]
											}, sec))
										});
									}
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										maxLength: 12,
										value: section,
										onChange: (e) => setSection(e.target.value.toUpperCase()),
										className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
									});
								})()] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
									children: "Academic Year"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: academicYear,
									onChange: (e) => {
										setAcademicYear(e.target.value);
										setSyllabusReviewed(false);
									},
									className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
									children: ACADEMIC_YEAR_OPTIONS.map((yr) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: yr,
										children: yr
									}, yr))
								})] })
							]
						}),
						role === "teacher" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-indigo-500/30 bg-indigo-500/8 p-4 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraduationCap, { className: "w-4 h-4 text-indigo-500" }), "Select Classes & Sections You Teach (Teacher Workspace Filter)"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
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
										const active = teachingClasses.includes(cls);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setTeachingClasses((prev) => prev.includes(cls) ? prev.length > 1 ? prev.filter((c) => c !== cls) : prev : [...prev, cls].sort((a, b) => Number(a) - Number(b))),
											className: `px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${active ? "bg-indigo-600 text-white border-indigo-600" : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
											children: ["Class ", cls]
										}, cls);
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-slate-500 dark:text-slate-400 mr-1",
										children: "Sections:"
									}), [
										"A",
										"B",
										"C",
										"D"
									].map((sec) => {
										const active = teachingSections.includes(sec);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setTeachingSections((prev) => prev.includes(sec) ? prev.length > 1 ? prev.filter((s) => s !== sec) : prev : [...prev, sec].sort()),
											className: `px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${active ? "bg-emerald-600 text-white border-emerald-600" : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
											children: ["Sec ", sec]
										}, sec);
									})]
								})]
							})]
						}),
						role === "parent" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 flex items-start gap-2.5 text-xs text-emerald-900 dark:text-emerald-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-4 h-4 text-emerald-500 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Parent / Guardian Setup:" }),
								" Select your child's board and primary class above. After launching, open the ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Parent Progress" }),
								" tab and enter your child's 8-character Student Parent Connect Code to view their syllabus mastery, exam marks, and class notices."
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between mb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-medium text-slate-600 dark:text-slate-300",
								children: role === "teacher" ? "Select Subjects You Teach" : "Select Your Subjects (Daily Exams generate 2 chapters per subject)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: competitiveMode,
								onChange: (e) => setCompetitiveMode(e.target.value),
								className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "None",
										children: "Board Track Only"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Foundation",
										children: "Foundation Track"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "JEE",
										children: "JEE Preparation"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "NEET",
										children: "NEET Preparation"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Olympiad",
										children: "Olympiad Track"
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: getSubjectsForBoardAndClass(board, classLevel).map((sub) => {
								const active = subjects.includes(sub);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => toggleSubject(sub),
									className: `px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${active ? "bg-indigo-600 text-white border-indigo-600" : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
									children: sub
								}, sub);
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 text-indigo-500" }), "Exam Starting Date & Your Syllabus Choice (Required — We Never Guess)"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs text-slate-500 dark:text-slate-400 mb-1",
											children: "Exam Name (Which exam is next?)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											maxLength: 80,
											value: targetExamName,
											onChange: (e) => setTargetExamName(e.target.value),
											placeholder: "e.g. AP SSC Final Board Exams / Term 1",
											className: "w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs text-slate-500 dark:text-slate-400 mb-1",
											children: "Starting Date of Exam"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "date",
											disabled: examDateNotAnnounced,
											value: examDateNotAnnounced ? "" : targetExamDate,
											onChange: (e) => setTargetExamDate(e.target.value),
											className: "w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums disabled:opacity-50"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs text-slate-500 dark:text-slate-400 mb-1",
											children: "Score Goal in Every Subject"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: targetPercentage,
											onChange: (e) => setTargetPercentage(Number(e.target.value)),
											className: "w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: 85,
													children: "85%+ Mastery"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: 90,
													children: "90%+ Distinction"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: 95,
													children: "95%+ Topper Target"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: 98,
													children: "98%+ State Ranker"
												})
											]
										})] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: examDateNotAnnounced,
										onChange: (e) => {
											const checked = e.target.checked;
											setExamDateNotAnnounced(checked);
											if (checked) setTargetExamDate("");
										},
										className: "mt-0.5 rounded border-slate-400"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "My school or board has not announced the exam starting date yet (leave countdown unset until I enter it)." })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs text-slate-500 dark:text-slate-400 mb-1",
									children: "What syllabus or custom chapter portion do you have? (Optional notes)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									maxLength: 300,
									value: customSyllabusTopicsNote,
									onChange: (e) => setCustomSyllabusTopicsNote(e.target.value),
									placeholder: `e.g. Full ${academicYear} ${board} Class ${classLevel} textbooks + extra problem sets`,
									className: "w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-start gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer rounded-xl border border-indigo-500/30 bg-indigo-500/8 px-3 py-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: syllabusReviewed,
										onChange: (e) => setSyllabusReviewed(e.target.checked),
										className: "mt-0.5 rounded border-indigo-500"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"I confirm my syllabus selection: ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: board }),
										" · Class ",
										classLevel,
										" · Academic Year",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: academicYear }),
										" across ",
										subjects.length,
										" subjects/languages (",
										subjects.join(", "),
										")."
									] })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-950/20 p-4 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-xs font-semibold text-indigo-800 dark:text-indigo-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-4 h-4 text-indigo-500" }), "Movie & Character Study Theme (Optional Fun Analogies)"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-600 dark:text-slate-300",
									children: "Optional: pick your favourite cinema industry and hero/character so AI Tutor, Study Videos, Arena challenges, and Viggi use fun examples alongside pure syllabus accuracy."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] text-slate-500 mb-1",
										children: "Favourite Cinema Industry"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: favoriteFilmIndustry,
										onChange: (e) => setFavoriteFilmIndustry(e.target.value),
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
										className: "block text-[11px] text-slate-500 mb-1",
										children: "Favourite Movie Character / Hero (Optional)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										maxLength: 60,
										value: favoriteMovieCharacter,
										onChange: (e) => setFavoriteMovieCharacter(e.target.value),
										placeholder: "e.g., Spider-Man, Baahubali, RRR, Iron Man",
										className: "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
									})] })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "w-4 h-4 text-indigo-500" }), "School Connection"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800",
									children: [
										"join",
										"request",
										"create"
									].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setSchoolMode(m),
										className: `px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${schoolMode === m ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`,
										children: m === "join" ? "Find School" : m === "request" ? "Request School" : "Register School"
									}, m))
								})]
							}), schoolMode === "join" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-12 gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												"aria-label": "Filter by Indian State or UT",
												value: stateFilter,
												onChange: (e) => setStateFilter(e.target.value),
												className: "sm:col-span-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
													value: "All",
													children: [
														"All 28 States & 8 UTs (",
														INDIA_UDISE_SCALE_SUMMARY.totalSchoolsLabel,
														")"
													]
												}), INDIAN_STATES_AND_UTS.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: st,
													children: st
												}, st))]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												placeholder: "Search school, city, mandal (e.g. Tirumala, Sri Gowthami, Rajahmundry)...",
												value: schoolSearch,
												onChange: (e) => setSchoolSearch(e.target.value),
												className: "sm:col-span-5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => void handleLiveSchoolLookup(),
												disabled: searchingLive,
												className: "sm:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer disabled:opacity-60",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5" }), searchingLive ? "Searching..." : "Search 14.9L Live"]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: selectedSchoolId,
											onChange: (e) => setSelectedSchoolId(e.target.value),
											className: "w-full min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: "Independent Learner (Join school later)"
											}), filteredSchools.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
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
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											placeholder: "Verification Code (optional for Directory schools)",
											value: verificationCode,
											onChange: (e) => setVerificationCode(e.target.value.toUpperCase()),
											className: "w-full min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
										})]
									}),
									schoolSearch.trim().length >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-1.5 pt-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-slate-500 dark:text-slate-400",
												children: searchingLive ? "Searching India schools..." : filteredSchools.length > 0 ? "Instant matches:" : "Not listed yet?"
											}),
											filteredSchools.slice(0, 5).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setSelectedSchoolId(s.id),
												className: `px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${selectedSchoolId === s.id ? "bg-indigo-600 text-white border-indigo-600" : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
												children: [
													s.name,
													" · ",
													s.city
												]
											}, s.id)),
											!filteredSchools.some((s) => s.name.toLowerCase() === schoolSearch.trim().toLowerCase()) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													const instant = buildInstantCustomSchool({
														query: schoolSearch,
														state: stateFilter,
														board
													});
													setLiveSchools((prev) => mergeUniqueSchools([instant], prev));
													setSelectedSchoolId(instant.id);
													setStatusTone("info");
													setStatusMessage(`Selected "${instant.name}" immediately!`);
												},
												className: "px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-emerald-500/45 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer",
												children: [
													"+ Use “",
													schoolSearch.trim(),
													"” immediately"
												]
											})
										]
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										placeholder: "School Full Name",
										value: newSchoolName,
										onChange: (e) => setNewSchoolName(e.target.value),
										className: "min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										placeholder: "City / Town / Village",
										value: newSchoolCity,
										onChange: (e) => setNewSchoolCity(e.target.value),
										className: "min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										"aria-label": "School State or UT",
										value: newSchoolState,
										onChange: (e) => setNewSchoolState(e.target.value),
										className: "min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
										children: INDIAN_STATES_AND_UTS.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: st,
											children: st
										}, st))
									}),
									schoolMode === "create" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										placeholder: "Set Code (e.g. TPS-2026)",
										value: newSchoolCode,
										onChange: (e) => setNewSchoolCode(e.target.value.toUpperCase()),
										className: "min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: parentConsent,
								onChange: (e) => setParentConsent(e.target.checked),
								className: "mt-0.5 rounded border-slate-400"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "I confirm appropriate student/guardian consent for academic progress tracking. Private AI tutor chats and answer-sheet photographs stay private and are never publicly shared." })]
						}),
						statusMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							role: statusTone === "error" ? "alert" : "status",
							className: `rounded-lg border px-3.5 py-2.5 text-xs ${statusTone === "error" ? "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200" : "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300"}`,
							children: statusMessage
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-end pt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								disabled: saving,
								className: "w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl ss-btn-primary px-6 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }), saving ? "Setting Up Workspace..." : "Launch Study Sphere"]
							})
						})
					]
				})
			]
		})]
	});
};
export { OnboardingWizard };
