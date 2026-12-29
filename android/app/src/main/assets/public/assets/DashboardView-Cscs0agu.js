import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { B as SlidersHorizontal, Bn as Clock, Cn as FileText, D as TriangleAlert, Dr as ArrowRight, E as Trophy, En as FileCheck2, Gn as CircleX, Hn as ClipboardCheck, K as Shield, Ln as Compass, Mr as require_react, N as Swords, O as TrendingUp, Qt as KeyRound, Rn as Coins, Vt as LockOpen, Xn as ChevronRight, Zn as ChevronLeft, _ as VolumeX, _r as BookOpenCheck, cn as Globe, f as Zap, fn as Gamepad2, fr as Bot, ft as PenTool, gr as BookOpen, j as Target, l as require_jsx_runtime, ln as GraduationCap, lt as Play, mt as Pause, qn as CircleCheck, qt as Library, rr as Calendar, tr as ChartColumn, v as Volume2, vn as FlaskConical, wr as Award, xn as Film, y as Users, yn as Flame, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { a as SurfaceCard, i as SectionHeading, n as MetricTile, o as WorkspaceTabs } from "./DesignSystem-C4yQRzn9.js";
import { B as prefetchStudioTts, D as buildDynamicSyllabusQuestions, Dt as getSubjectsForBoardAndClass, Et as getInvalidSubjectsForBoardAndClass, F as STUDIO_SPEECH_LANG_MAP, H as computeExamCountdown, I as applyPitchPreservation, L as connectStudioVocalEnhancer, Nt as ACADEMIC_YEAR_OPTIONS, O as getScholarRank, Ot as sanitizeSubjectsForBoardAndClass, P as STUDIO_AI_VOICES, Pt as getCurrentAcademicYear, R as fetchStudioTtsEntry, U as computeSubjectMasteryAnalysis, V as selectNaturalBrowserVoice, W as generateBalanced95MasteryPlan, _ as computeDailyMissionsStatus, b as BOSS_ENCOUNTERS, rt as getDailyLongAnswerCount, tt as RulesBoardSection, v as getLocalDateKey, w as SPORTS_KNOWLEDGE_POOL, wt as LANGUAGE_OPTIONS, y as getProfileThemeMeta, yt as getTranslations, z as getStudioVoiceOption } from "./index-5vbXhW2x.js";
import { f as playWrongSound, l as playVaultUnlockSound, r as playClickSound, u as playVictorySound } from "./gameAudio-rcH9TKOE.js";
import { c as buildDailyScheduleRoutine, p as loadDailyRoutinePrefs, t as getLocalDateStr } from "./studyReminders-DhS31cet.js";
import { o as loadSyllabusSyncReport, r as ExamCountdownReminderStrip, s as needsYearToYearSyllabusCheck } from "./ExamScheduleAndDailyRoutine-BePjyHaY.js";
import { t as BoardSelect } from "./BoardSelect-DwFJzXrz.js";
import { a as SubjectProgressGroupedBars, i as StreakHeatmapCard, o as SyllabusRingChart, r as ScoreTrendChart, t as DailyStudyBarChart } from "./Charts-vp2bkL1P.js";
import { t as FormattedStudyText } from "./FormattedStudyText-Cvvhp5Bb.js";
import { t as StudioVideoCanvas } from "./StudioVideoCanvas-jWnCml7x.js";
import { t as InteractiveConceptLab } from "./InteractiveConceptLab-CAXJjmeQ.js";
// src/components/DailyMysteryChest.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var CHEST_XP = 25;
var CHEST_COINS = 20;
function hashDateSeed(seed) {
	let h = 0x811c9dc5;
	for (let i = 0; i < seed.length; i += 1) {
		h ^= seed.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return Math.abs(h);
}
var DailyMysteryChest = ({ todayStr, syllabi, claims, onClaimMysteryReward, onOpenArenaHotSeat }) => {
	const claimKey = `daily_mystery_chest_${todayStr}`;
	const alreadyClaimedInLedger = claims.some((c) => c.claimKey === claimKey);
	const [panelOpen, setPanelOpen] = (0, import_react.useState)(false);
	const [localClaimed, setLocalClaimed] = (0, import_react.useState)(false);
	const [claiming, setClaiming] = (0, import_react.useState)(false);
	const [feedback, setFeedback] = (0, import_react.useState)(null);
	const isOpened = alreadyClaimedInLedger || localClaimed;
	const dailyRiddle = (0, import_react.useMemo)(() => {
		const combined = [
			...buildDynamicSyllabusQuestions(syllabi),
			...SPORTS_KNOWLEDGE_POOL,
			...BOSS_ENCOUNTERS.flatMap((b) => b.questions)
		].filter((q) => Array.isArray(q.options) && q.options.length >= 2);
		return combined[hashDateSeed(`chest_${todayStr}`) % Math.max(1, combined.length)] || {
			id: `chest_fallback_${todayStr}`,
			subject: "Science",
			prompt: "Which gas released during photosynthesis is essential for aerobic respiration?",
			options: [
				"Oxygen",
				"Nitrogen",
				"Carbon monoxide",
				"Argon"
			],
			correctAnswer: "Oxygen",
			explanation: "Green plants release oxygen as a by-product during photosynthesis.",
			hint: "Plants release this gas during daylight.",
			conceptTag: "Life Processes"
		};
	}, [syllabi, todayStr]);
	const handlePickOption = async (chosen) => {
		if (claiming || isOpened) return;
		if (chosen === dailyRiddle.correctAnswer) {
			setClaiming(true);
			try {
				let saved = true;
				if (onClaimMysteryReward) {
					const res = await onClaimMysteryReward(claimKey, CHEST_XP, "daily_challenger", CHEST_COINS);
					if (res && typeof res === "object" && res.awarded === false) saved = false;
				}
				if (saved) {
					playVaultUnlockSound();
					playVictorySound();
					setLocalClaimed(true);
					setFeedback({
						ok: true,
						text: `Chest Unlocked! +${CHEST_XP} XP & +${CHEST_COINS} Sphere Coins claimed. ${dailyRiddle.explanation}`
					});
				} else setFeedback({
					ok: false,
					text: "Could not verify your reward save right now — please retry in a moment."
				});
			} catch (err) {
				setFeedback({
					ok: false,
					text: err instanceof Error ? err.message : "Unable to unlock the chest right now."
				});
			} finally {
				setClaiming(false);
			}
		} else {
			playWrongSound();
			setFeedback({
				ok: false,
				text: `Locked tight! Clue: ${dailyRiddle.hint || "Read the core keyword carefully and try another option."}`
			});
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ss-glass-panel rounded-2xl p-4 sm:p-5 space-y-4 border border-amber-500/30",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col md:flex-row md:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-4 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-950 via-slate-900 to-indigo-950 border border-amber-400/40 flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							viewBox: "0 0 64 64",
							className: `w-12 h-12 ${isOpened ? "" : "ss-boss-idle"}`,
							"aria-hidden": "true",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: "10",
									y: "30",
									width: "44",
									height: "24",
									rx: "5",
									fill: "#92400e",
									stroke: "#fbbf24",
									strokeWidth: "2.5"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: "28",
									y: "30",
									width: "8",
									height: "24",
									fill: "#fbbf24",
									opacity: "0.85"
								}),
								isOpened ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
									transform: "translate(0, -10) rotate(-14 14 26)",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										d: "M 10 28 C 10 14, 54 14, 54 28 Z",
										fill: "#b45309",
										stroke: "#fbbf24",
										strokeWidth: "2.5"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: "32",
										cy: "24",
										r: "4",
										fill: "#34d399"
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d: "M 10 30 C 10 16, 54 16, 54 30 Z",
									fill: "#b45309",
									stroke: "#fbbf24",
									strokeWidth: "2.5"
								}),
								isOpened ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: "24",
										cy: "28",
										r: "3.5",
										fill: "#38bdf8"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: "32",
										cy: "26",
										r: "4.5",
										fill: "#fde047"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: "40",
										cy: "28",
										r: "3.5",
										fill: "#f472b6"
									})
								] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: "27",
									y: "26",
									width: "10",
									height: "11",
									rx: "2.5",
									fill: "#fde047",
									stroke: "#78350f",
									strokeWidth: "1.5"
								})
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-semibold text-amber-600 dark:text-amber-300 flex items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Daily Mystery Treasure Chest" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "tabular-nums",
										children: [
											"+",
											CHEST_XP,
											" XP / +",
											CHEST_COINS,
											" Coins"
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate",
								children: isOpened ? "Today’s Treasure Chest Unlocked!" : "Crack Today’s 1-Question Mystery Riddle"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed",
								children: isOpened ? "Bonus XP & Sphere Coins are banked in your Scholar profile. Come back tomorrow for a new mystery chest!" : `Solve a quick ${dailyRiddle.subject} brain-teaser to unlock today’s sealed reward chest.`
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 shrink-0",
					children: [!isOpened ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							playClickSound();
							setPanelOpen((o) => !o);
						},
						className: "min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 text-xs font-extrabold cursor-pointer whitespace-nowrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-4 h-4" }), panelOpen ? "Hide Riddle" : "Unlock Mystery Chest →"]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-300 tabular-nums",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, { className: "w-4 h-4" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Claimed +",
								CHEST_XP,
								" XP"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coins, { className: "w-3.5 h-3.5 text-amber-500" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"+",
								CHEST_COINS,
								" Coins"
							] })
						]
					}), onOpenArenaHotSeat && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							playClickSound();
							onOpenArenaHotSeat();
						},
						className: "min-h-[42px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap",
						children: "Play Arena Games →"
					})]
				})]
			}),
			panelOpen && !isOpened && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-subtle rounded-2xl p-4 sm:p-5 space-y-3.5 border border-amber-500/25",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-semibold text-indigo-600 dark:text-indigo-300",
							children: [
								dailyRiddle.subject,
								" · ",
								dailyRiddle.conceptTag
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tabular-nums",
							children: ["Daily Chest · ", todayStr]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
							content: dailyRiddle.prompt,
							inline: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
						children: dailyRiddle.options.map((opt, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: claiming,
							onClick: () => void handlePickOption(opt),
							className: "min-h-[44px] rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 hover:border-amber-500 hover:bg-amber-500/10 p-3 text-left text-xs font-semibold text-slate-900 dark:text-white transition-colors cursor-pointer flex items-center gap-2.5 disabled:opacity-50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-6 h-6 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[11px] font-bold flex items-center justify-center shrink-0",
								children: String.fromCharCode(65 + idx)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
								content: opt,
								inline: true
							}) })]
						}, opt))
					}),
					feedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${feedback.ok ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200" : "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200"}`,
						children: [feedback.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 mt-0.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: feedback.text })]
					})
				]
			}),
			isOpened && feedback?.ok && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-200 flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: feedback.text })]
			})
		]
	});
};
// src/data/demoWalkthroughVideo.ts
var DEMO_WALKTHROUGH_LESSON = {
	title: "How to Use Study Sphere — Complete Demo Class AI Guide",
	durationLabel: "~2.5 mins · 5 Guided Scenes",
	simpleSummary: "A calm, step-by-step walkthrough showing how to take daily quizzes, grade handwritten notebook photos, ask the AI Tutor, watch free concept videos in any language, chat with section friends, and sign in to save your progress.",
	realLifeExample: "Think of Study Sphere as your personal study desk, AI private tutor, and classroom study group combined in one free app — ready 24/7 on phone or laptop.",
	scenes: [
		{
			sceneNumber: 1,
			heading: "Welcome & Home Dashboard",
			durationSeconds: 30,
			visualType: "orbit",
			keyEquationOrRule: "Home -> Daily 2 Chapters + XP + Study Reminders",
			diagramLabels: [
				"2 Daily Chapters",
				"Study Streak & XP",
				"Bottom Phone Tabs"
			],
			teachingSteps: [
				"Start on your Home Dashboard to see today’s recommended 2 chapters per subject and your XP level.",
				"On a phone, use the bottom bar to jump quickly between Home, Exams, AI Tutor, Chat, and More.",
				"Tap the Bell icon in the top bar anytime to turn on study reminders and daily notifications."
			],
			analogyNote: "Just like opening your school diary each morning, the Home screen shows your exact plan for today.",
			narrationScript: "Welcome to Study Sphere Demo Class! Start on your Home Dashboard to see today’s recommended two chapters per subject. On your phone, tap the bottom bar to switch between Home, Exams, AI Tutor, Chat, and More in one thumb tap.",
			onScreenBullet: "Home Dashboard shows today’s 2 chapters, XP level, and quick launch buttons."
		},
		{
			sceneNumber: 2,
			heading: "Daily Exams & Handwritten Grading",
			durationSeconds: 32,
			visualType: "flow",
			keyEquationOrRule: "20-Q Quiz (Instant) OR Upload Answer Photos (20+/day)",
			diagramLabels: [
				"Pick Subject & Mode",
				"Answer or Upload Photos",
				"Step-by-Step Marks"
			],
			teachingSteps: [
				"Tap Exam in the top bar (or 20-Q Quiz on Home) to start a 20-question interactive quiz with instant arcade feedback.",
				"For written board practice, choose Written Paper mode and upload photos of your handwritten notebook sheets.",
				"Gemini AI reads every handwriting style and printed font, giving step-by-step marks within minutes."
			],
			analogyNote: "Like having an attentive teacher check every line of your notebook right after you finish writing.",
			narrationScript: "Next, tap Daily Exam at the top. You can take a twenty question interactive quiz for instant scoring, or upload photos of your handwritten notebook answers. Our free AI reads every handwriting style and grades each step accurately.",
			onScreenBullet: "Take 20-Q Quizzes or upload 20+ handwritten notebook photos/day for step marking."
		},
		{
			sceneNumber: 3,
			heading: "AI Tutor & Multilingual Videos",
			durationSeconds: 32,
			visualType: "prism",
			keyEquationOrRule: "Type · Camera Photo · Voice · Free Animated Videos",
			diagramLabels: [
				"Snap Textbook Photo",
				"Ask by Voice or Text",
				"Hindi / Telugu / English Videos"
			],
			teachingSteps: [
				"Open AI Tutor to ask doubts by typing, speaking with Voice Command, or taking a photo of any textbook question.",
				"Every question you ask is saved in the Asked tab so you can revise it before exams.",
				"Open AI Video Explanations to generate animated concept videos and slow voice narration in Hindi, Telugu, English, Tamil, and more."
			],
			analogyNote: "Whenever a textbook paragraph feels confusing, switch to an animated video in your own language.",
			narrationScript: "Stuck on a tricky question? Open AI Tutor to snap a photo of the problem, speak using Voice Command, or type your doubt. You can also open AI Video Explanations to watch animated lessons in Hindi, Telugu, English, or any supported language.",
			onScreenBullet: "Ask doubts via text, photo, or voice — and play concept videos in 11 Indian languages."
		},
		{
			sceneNumber: 4,
			heading: "Section Chat, Arena & Notes",
			durationSeconds: 28,
			visualType: "balance",
			keyEquationOrRule: "Same-Section Chat + Study Game Arena + Offline Sync",
			diagramLabels: [
				"Section Friends Chat",
				"Game Arena Bosses",
				"Offline Auto-Sync"
			],
			teachingSteps: [
				"Tap Chat to message friends in your exact Class and Section, share homework tips, and optionally add a profile photo.",
				"Play Study Game Arena for Boss Battles, Fact-or-Myth sprints, and Memory Match quests to earn bonus XP.",
				"Even if your internet disconnects, progress queues safely offline and syncs automatically once you are back online."
			],
			analogyNote: "Study together like a friendly classroom study table while keeping progress safe even offline.",
			narrationScript: "Open Chat to talk with friends in your class and section, and optionally upload a profile picture so classmates recognize you. Need a fun revision break? Play Study Game Arena for boss battles and sprints.",
			onScreenBullet: "Message section classmates, battle AI bosses in Game Arena, and study offline safely."
		},
		{
			sceneNumber: 5,
			heading: "Sign In Anytime to Save Everything",
			durationSeconds: 26,
			visualType: "wave",
			keyEquationOrRule: "Top Bar -> Daily Exam -> Sign In (Save Forever Free)",
			diagramLabels: [
				"Explore Demo Freely",
				"Tap Sign In at Top",
				"Sync Across Devices"
			],
			teachingSteps: [
				"Demo Class lets you explore every feature freely before creating an account.",
				"When you are ready to save your real progress, streaks, notes, and school leaderboard rank, tap Sign In in the top bar right after Exam.",
				"Choose your real Class, Board, School, and Section once — and Study Sphere stays 100% free forever."
			],
			analogyNote: "Demo Class is your test drive; signing in turns it into your permanent personal study room.",
			narrationScript: "When you are ready to save your progress across devices, simply tap the Sign In button at the top right next to Daily Exam. Select your real class, board, and section once, and enjoy Study Sphere completely free forever!",
			onScreenBullet: "Tap Sign In right after Daily Exam at the top anytime to save your real progress."
		}
	],
	followUpQuestions: [{
		question: "Where do you tap in Demo Class when you are ready to sign in with Google and save your real progress?",
		options: [
			"The Sign In button in the top bar right after Daily Exam",
			"Only after deleting the app",
			"You must finish 100 chapters first",
			"Sign in is paid only"
		],
		correctAnswer: "The Sign In button in the top bar right after Daily Exam",
		explanation: "You can tap the Sign In button right after Daily Exam in the top bar (or inside the More menu) anytime."
	}, {
		question: "How can you ask a question or check answers in Study Sphere?",
		options: [
			"Type, use Voice Command, or upload photos of textbook questions & handwritten sheets",
			"Only by typing English essays",
			"Only on desktop computers",
			"Only once per month"
		],
		correctAnswer: "Type, use Voice Command, or upload photos of textbook questions & handwritten sheets",
		explanation: "Study Sphere supports typing, camera/gallery photos, voice commands, and 20+ free handwritten sheet photos per day."
	}]
};
// src/components/DemoGuideVideoCard.tsx
var SPEECH_LANG_MAP = {
	English: "en-IN",
	Hindi: "hi-IN",
	Telugu: "te-IN",
	Tamil: "ta-IN",
	Kannada: "kn-IN",
	Marathi: "mr-IN",
	Bengali: "bn-IN",
	Gujarati: "gu-IN",
	Malayalam: "ml-IN",
	Punjabi: "pa-IN",
	Odia: "or-IN"
};
var DemoGuideVideoCard = ({ preferredLanguage, classLevel, board, onOpenFullVideoStudio }) => {
	const [language, setLanguage] = (0, import_react.useState)(preferredLanguage);
	const [lesson, setLesson] = (0, import_react.useState)(DEMO_WALKTHROUGH_LESSON);
	const [sceneIdx, setSceneIdx] = (0, import_react.useState)(0);
	const [playing, setPlaying] = (0, import_react.useState)(false);
	const [muted, setMuted] = (0, import_react.useState)(false);
	const [speed, setSpeed] = (0, import_react.useState)(.85);
	const [voiceName, setVoiceName] = (0, import_react.useState)("Kore");
	const [loadingLang, setLoadingLang] = (0, import_react.useState)(false);
	const [statusText, setStatusText] = (0, import_react.useState)("Tap Play AI Guide for a 2-minute narrated tour");
	const [activeStepIdx, setActiveStepIdx] = (0, import_react.useState)(0);
	const audioRef = (0, import_react.useRef)(null);
	const audioCleanupRef = (0, import_react.useRef)(null);
	const timerRef = (0, import_react.useRef)(null);
	const tokenRef = (0, import_react.useRef)(0);
	const stopAudio = () => {
		tokenRef.current += 1;
		if (timerRef.current) {
			window.clearTimeout(timerRef.current);
			timerRef.current = null;
		}
		if (audioCleanupRef.current) {
			audioCleanupRef.current();
			audioCleanupRef.current = null;
		}
		if (audioRef.current) {
			audioRef.current.onended = null;
			audioRef.current.onerror = null;
			audioRef.current.pause();
			audioRef.current = null;
		}
		if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
	};
	(0, import_react.useEffect)(() => () => stopAudio(), []);
	(0, import_react.useEffect)(() => {
		setLanguage(preferredLanguage);
	}, [preferredLanguage]);
	const currentScene = lesson.scenes[sceneIdx] || lesson.scenes[0];
	const steps = currentScene.teachingSteps || [currentScene.onScreenBullet];
	(0, import_react.useEffect)(() => {
		setActiveStepIdx(0);
		if (!playing || steps.length <= 1) return;
		const msPerStep = Math.max(2500, Math.round(4200 / speed));
		const interval = window.setInterval(() => {
			setActiveStepIdx((prev) => prev < steps.length - 1 ? prev + 1 : prev);
		}, msPerStep);
		return () => window.clearInterval(interval);
	}, [
		playing,
		sceneIdx,
		speed,
		steps.length
	]);
	const playScene = async (idx, targetLesson, targetLang, pace, activeVoice = voiceName) => {
		const sc = targetLesson.scenes[idx];
		if (!sc) return;
		stopAudio();
		const myToken = tokenRef.current;
		const advanceNext = () => {
			if (tokenRef.current !== myToken) return;
			if (idx < targetLesson.scenes.length - 1) timerRef.current = window.setTimeout(() => {
				if (tokenRef.current !== myToken) return;
				const next = idx + 1;
				setSceneIdx(next);
				playScene(next, targetLesson, targetLang, pace, activeVoice);
			}, 1200);
			else {
				setPlaying(false);
				setStatusText("Walkthrough complete — explore any tab or tap Sign In at the top!");
			}
		};
		if (muted) {
			setStatusText(`Scene ${idx + 1}/${targetLesson.scenes.length} · Silent captions mode`);
			timerRef.current = window.setTimeout(advanceNext, Math.max(5e3, Math.round(steps.length * 4e3 / pace)));
			return;
		}
		setStatusText(`Loading ${targetLang} (${activeVoice}) HD voice (${pace}x)...`);
		const nextScene = targetLesson.scenes[idx + 1];
		if (nextScene) prefetchStudioTts(nextScene.narrationScript, targetLang, activeVoice);
		try {
			const ttsEntry = await fetchStudioTtsEntry(sc.narrationScript, targetLang, 12e3, activeVoice);
			if (tokenRef.current !== myToken) return;
			if (ttsEntry) {
				const audio = new Audio(ttsEntry.blobUrl);
				audio.playbackRate = pace;
				applyPitchPreservation(audio);
				audioCleanupRef.current = connectStudioVocalEnhancer(audio);
				audioRef.current = audio;
				setStatusText(`Playing ${targetLang} · ${activeVoice} Voice · Scene ${idx + 1}/${targetLesson.scenes.length}`);
				audio.onended = advanceNext;
				await audio.play();
				return;
			}
		} catch {}
		if (tokenRef.current !== myToken) return;
		if (typeof window !== "undefined" && "speechSynthesis" in window) {
			const targetCode = SPEECH_LANG_MAP[targetLang] || STUDIO_SPEECH_LANG_MAP[targetLang] || "en-IN";
			setStatusText(`Playing ${targetLang} (${activeVoice}) guide · Scene ${idx + 1}/${targetLesson.scenes.length}`);
			const utter = new SpeechSynthesisUtterance(sc.narrationScript);
			utter.lang = targetCode;
			utter.rate = Math.max(.78, Math.min(1.08, pace));
			utter.pitch = getStudioVoiceOption(activeVoice).pitchHint;
			const voices = window.speechSynthesis.getVoices?.() || [];
			const match = selectNaturalBrowserVoice(voices, targetCode, activeVoice);
			if (match) utter.voice = match;
			utter.onend = advanceNext;
			window.speechSynthesis.speak(utter);
		} else {
			setStatusText(`Scene ${idx + 1}/${targetLesson.scenes.length} · Follow the steps below`);
			timerRef.current = window.setTimeout(advanceNext, 8e3);
		}
	};
	const handleTogglePlay = () => {
		if (playing) {
			stopAudio();
			setPlaying(false);
			setStatusText("Paused");
		} else {
			setPlaying(true);
			playScene(sceneIdx, lesson, language, speed, voiceName);
		}
	};
	const handleLanguageSwitch = async (nextLang) => {
		setLanguage(nextLang);
		stopAudio();
		setPlaying(false);
		if (nextLang === "English") {
			setLesson(DEMO_WALKTHROUGH_LESSON);
			setSceneIdx(0);
			setStatusText("Loaded English AI Walkthrough Guide — tap Play AI Guide.");
			return;
		}
		setLoadingLang(false);
		setLesson(DEMO_WALKTHROUGH_LESSON);
		setSceneIdx(0);
		setStatusText(`Guided tour ready in ${nextLang} — tap Play AI Guide for voice narration (AI video generation has been replaced by the Interactive Learning Studio).`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ss-glass-panel rounded-2xl p-4 sm:p-6 space-y-4 border border-indigo-500/30",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }),
						"Demo Class Quick Tour · Free AI Narrated Video (",
						lesson.scenes.length,
						" Scenes)"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5",
					children: "How to Use Study Sphere — AI Video Guide"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							"aria-label": "Choose walkthrough AI voice",
							value: voiceName,
							onChange: (e) => {
								const nextVoice = e.target.value;
								setVoiceName(nextVoice);
								if (playing) playScene(sceneIdx, lesson, language, speed, nextVoice);
							},
							className: "min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 cursor-pointer",
							children: STUDIO_AI_VOICES.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: v.id,
								children: ["Voice: ", v.label]
							}, v.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-2.5 py-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5 text-indigo-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								"aria-label": "Choose walkthrough video language",
								value: language,
								disabled: loadingLang,
								onChange: (e) => void handleLanguageSwitch(e.target.value),
								className: "bg-transparent text-xs font-medium text-slate-800 dark:text-slate-100 cursor-pointer focus:outline-none",
								children: LANGUAGE_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: opt.id,
									className: "bg-white dark:bg-slate-900",
									children: opt.label
								}, opt.id))
							})]
						}),
						onOpenFullVideoStudio && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onOpenFullVideoStudio,
							className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20 cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-3.5 h-3.5" }), "Full Video Studio"]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1",
				children: lesson.scenes.map((sc, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						stopAudio();
						setSceneIdx(idx);
						if (playing) playScene(idx, lesson, language, speed);
					},
					className: `min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${idx === sceneIdx ? "bg-indigo-600 text-white" : "border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
					children: [
						idx + 1,
						". ",
						sc.heading
					]
				}, sc.sceneNumber))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioVideoCanvas, {
						visualType: currentScene.visualType,
						labels: currentScene.diagramLabels,
						equation: currentScene.keyEquationOrRule,
						activeCaption: steps[activeStepIdx] || currentScene.onScreenBullet,
						sceneHeading: currentScene.heading,
						sceneIndex: sceneIdx,
						totalScenes: lesson.scenes.length,
						playing,
						compact: true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-6 flex flex-col justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-semibold text-indigo-600 dark:text-indigo-400",
								children: [
									"Scene ",
									sceneIdx + 1,
									" of ",
									lesson.scenes.length,
									" · ",
									currentScene.heading
								]
							}), currentScene.keyEquationOrRule && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline font-mono text-[11px] text-slate-500 dark:text-slate-400",
								children: currentScene.keyEquationOrRule
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "space-y-1.5",
							children: steps.map((step, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								onClick: () => setActiveStepIdx(idx),
								className: `rounded-xl border px-3 py-2 text-xs leading-relaxed cursor-pointer transition-colors ${playing && idx === activeStepIdx ? "border-indigo-500 bg-indigo-500/12 text-slate-900 dark:text-white font-medium" : "border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-bold text-indigo-600 dark:text-indigo-400 mr-1.5",
									children: [idx + 1, "."]
								}), step]
							}, idx))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: sceneIdx === 0,
									onClick: () => {
										stopAudio();
										setPlaying(false);
										setSceneIdx((i) => Math.max(0, i - 1));
									},
									"aria-label": "Previous walkthrough scene",
									className: "min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: loadingLang,
									onClick: handleTogglePlay,
									className: "min-h-[42px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60",
									children: [playing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4" }), playing ? "Pause AI Guide" : "Play AI Guide"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: sceneIdx >= lesson.scenes.length - 1,
									onClick: () => {
										stopAudio();
										setPlaying(false);
										setSceneIdx((i) => Math.min(lesson.scenes.length - 1, i + 1));
									},
									"aria-label": "Next walkthrough scene",
									className: "min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 disabled:opacity-40 cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										stopAudio();
										setPlaying(false);
										setMuted((m) => !m);
									},
									"aria-label": "Toggle guide audio",
									className: "min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 cursor-pointer",
									children: muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Walkthrough playback speed",
									value: speed,
									onChange: (e) => setSpeed(Number(e.target.value)),
									className: "min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium cursor-pointer",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: .75,
											children: "0.75x Slow"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: .85,
											children: "0.85x Calm"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 1,
											children: "1.0x Normal"
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] text-slate-500 dark:text-slate-400",
							children: statusText
						})]
					})]
				})]
			})
		]
	});
};
// src/components/views/DashboardView.tsx
var DashboardView = ({ profile, isDemoMode, syllabi, progressMap, studyPlans, exams, upcomingExams = [], notes = [], claims, leaderboard, coinsBalance, completedStageIds = [], onNavigate, onOpenPlannerTab, onOpenRewards, onOpenRolePortal, onQuickStartDailyExam, onQuickStartLongAnswers, onTogglePlanTask, onUpdateProfile, onSavePlanBatch, onAskTutorAboutConcept, onClaimQuestXp }) => {
	const t = getTranslations(profile.preferredLanguage);
	const [dashTab, setDashTab] = (0, import_react.useState)("overview");
	const rank = getScholarRank(profile.level);
	const xpIntoLevel = profile.xp % 100;
	const allChapters = syllabi.flatMap((s) => s.units.flatMap((u) => u.chapters.map((c) => ({
		...c,
		subject: s.subject
	}))));
	const completedCount = allChapters.filter((c) => progressMap[c.id]?.completed).length;
	const syllabusPct = allChapters.length > 0 ? Math.round(completedCount / allChapters.length * 100) : 0;
	const todayD = /* @__PURE__ */ new Date();
	const todayStr = `${todayD.getFullYear()}-${String(todayD.getMonth() + 1).padStart(2, "0")}-${String(todayD.getDate()).padStart(2, "0")}`;
	const routineRows = (0, import_react.useMemo)(() => buildDailyScheduleRoutine({
		todayStr,
		studyPlans,
		upcomingExams,
		syllabi,
		progressMap,
		routinePrefs: loadDailyRoutinePrefs(profile.uid),
		profileSubjects: profile.subjects
	}), [
		todayStr,
		studyPlans,
		upcomingExams,
		syllabi,
		progressMap,
		profile.uid,
		profile.subjects
	]);
	const openPlannerTab = (tab) => {
		if (onOpenPlannerTab) onOpenPlannerTab(tab);
		else onNavigate("planner");
	};
	const evaluatedExams = exams.filter((e) => typeof e.percentage === "number");
	const recentResults = evaluatedExams.slice(0, 4);
	const subjectGroupedStats = syllabi.map((s) => {
		const chs = s.units.flatMap((u) => u.chapters);
		const done = chs.filter((c) => progressMap[c.id]?.completed).length;
		const sylPct = chs.length > 0 ? done / chs.length * 100 : 0;
		const clarityPct = chs.length > 0 ? chs.reduce((acc, c) => acc + (progressMap[c.id]?.understandingScore ?? 50), 0) / chs.length : 50;
		const subExams = evaluatedExams.filter((e) => e.subject === s.subject);
		const examAvgPct = subExams.length > 0 ? subExams.reduce((acc, e) => acc + (e.percentage || 0), 0) / subExams.length : null;
		return {
			subject: s.subject,
			syllabusPct: sylPct,
			clarityPct,
			examAvgPct,
			examCount: subExams.length
		};
	});
	const weakSubjects = subjectGroupedStats.filter((s) => s.examCount > 0 && (s.examAvgPct ?? 100) < 65);
	const weakFlaggedChapters = allChapters.filter((c) => progressMap[c.id]?.isWeak);
	const sortedSchool = [...leaderboard].filter((p) => !profile.schoolId || p.schoolId === profile.schoolId).sort((a, b) => b.xp - a.xp);
	const sortedClass = sortedSchool.filter((p) => p.classLevel === profile.classLevel);
	const sortedSection = sortedClass.filter((p) => (p.section || "A") === (profile.section || "A"));
	const findRank = (list) => {
		const idx = list.findIndex((p) => p.uid === profile.uid);
		return idx >= 0 ? `#${idx + 1}` : "—";
	};
	const dailyRecommendations = syllabi.map((s) => {
		const prioritized = [...s.units.flatMap((u) => u.chapters)].sort((a, b) => {
			const aWeak = progressMap[a.id]?.isWeak ? -2 : 0;
			const bWeak = progressMap[b.id]?.isWeak ? -2 : 0;
			const aDone = progressMap[a.id]?.completed ? 1 : 0;
			const bDone = progressMap[b.id]?.completed ? 1 : 0;
			return aWeak + aDone - (bWeak + bDone);
		});
		return {
			subject: s.subject,
			chapters: prioritized.slice(0, 2).map((c) => c.title)
		};
	});
	const trendPoints = [...evaluatedExams].slice(0, 6).reverse().map((e, i) => ({
		label: `${e.subject.slice(0, 4)} #${i + 1}`,
		score: e.percentage || 0
	}));
	const targetPct = profile.targetPercentage || 95;
	const countdown = (0, import_react.useMemo)(() => computeExamCountdown(profile.targetExamDate, profile.targetExamName), [profile.targetExamDate, profile.targetExamName]);
	const mastery = (0, import_react.useMemo)(() => computeSubjectMasteryAnalysis(syllabi, progressMap, exams, studyPlans, notes, targetPct), [
		syllabi,
		progressMap,
		exams,
		studyPlans,
		notes,
		targetPct
	]);
	const todayLongCount = (0, import_react.useMemo)(() => getDailyLongAnswerCount(profile.uid, exams, todayStr), [
		profile.uid,
		exams,
		todayStr
	]);
	const [editingCountdown, setEditingCountdown] = (0, import_react.useState)(!profile.targetExamDate);
	const [examNameDraft, setExamNameDraft] = (0, import_react.useState)(profile.targetExamName || "");
	const [examDateDraft, setExamDateDraft] = (0, import_react.useState)(profile.targetExamDate || "");
	const [targetPctDraft, setTargetPctDraft] = (0, import_react.useState)(targetPct);
	const [savingGoal, setSavingGoal] = (0, import_react.useState)(false);
	const [showSyllabusSetup, setShowSyllabusSetup] = (0, import_react.useState)(!profile.syllabusConfirmed);
	const [draftBoard, setDraftBoard] = (0, import_react.useState)(profile.board);
	const [draftClass, setDraftClass] = (0, import_react.useState)(profile.classLevel);
	const [draftAcademicYear, setDraftAcademicYear] = (0, import_react.useState)(profile.academicYear || getCurrentAcademicYear());
	const [draftTrack, setDraftTrack] = (0, import_react.useState)(profile.competitiveMode);
	const [draftSubjects, setDraftSubjects] = (0, import_react.useState)(profile.subjects);
	const [draftSyllabusNote, setDraftSyllabusNote] = (0, import_react.useState)(profile.customSyllabusTopicsNote || "");
	const [savingSyllabus, setSavingSyllabus] = (0, import_react.useState)(false);
	const [goalFeedback, setGoalFeedback] = (0, import_react.useState)(null);
	const [balancingPlan, setBalancingPlan] = (0, import_react.useState)(false);
	const yearCheck = (0, import_react.useMemo)(() => needsYearToYearSyllabusCheck(profile, loadSyllabusSyncReport(profile.uid)), [profile]);
	(0, import_react.useEffect)(() => {
		setExamNameDraft(profile.targetExamName || "");
		setExamDateDraft(profile.targetExamDate || "");
		setTargetPctDraft(profile.targetPercentage || 95);
		setDraftBoard(profile.board);
		setDraftClass(profile.classLevel);
		setDraftAcademicYear(profile.academicYear || getCurrentAcademicYear());
		setDraftTrack(profile.competitiveMode);
		setDraftSubjects(profile.subjects);
		setDraftSyllabusNote(profile.customSyllabusTopicsNote || "");
		if (!profile.targetExamDate) setEditingCountdown(true);
		if (profile.syllabusConfirmed === false) setShowSyllabusSetup(true);
	}, [
		profile.targetExamName,
		profile.targetExamDate,
		profile.targetPercentage,
		profile.board,
		profile.classLevel,
		profile.academicYear,
		profile.competitiveMode,
		profile.subjects,
		profile.customSyllabusTopicsNote,
		profile.syllabusConfirmed
	]);
	const syllabusSubjectOptions = (0, import_react.useMemo)(() => Array.from(/* @__PURE__ */ new Set([...getSubjectsForBoardAndClass(draftBoard, draftClass), ...draftSubjects])), [
		draftBoard,
		draftClass,
		draftSubjects
	]);
	const invalidProfileSubjects = (0, import_react.useMemo)(() => getInvalidSubjectsForBoardAndClass(profile.board, profile.classLevel, profile.subjects), [
		profile.board,
		profile.classLevel,
		profile.subjects
	]);
	const handleSaveExamCountdown = async (e) => {
		e.preventDefault();
		if (!onUpdateProfile) return;
		if (!/^\d{4}-\d{2}-\d{2}$/.test(examDateDraft)) {
			setGoalFeedback("Please pick your Exam Starting Date before saving (we never choose one automatically).");
			return;
		}
		setSavingGoal(true);
		try {
			await onUpdateProfile({
				targetExamName: examNameDraft.trim().slice(0, 80) || `${profile.board} Class ${profile.classLevel} Exams`,
				targetExamDate: examDateDraft,
				targetPercentage: Math.min(100, Math.max(50, Math.round(targetPctDraft)))
			});
			setEditingCountdown(false);
			setGoalFeedback("Exam starting date and 95%+ score target saved.");
		} finally {
			setSavingGoal(false);
		}
	};
	const handleClearExamDate = async () => {
		if (!onUpdateProfile) return;
		setSavingGoal(true);
		try {
			setExamDateDraft("");
			await onUpdateProfile({
				targetExamName: examNameDraft.trim().slice(0, 80),
				targetExamDate: "",
				targetPercentage: Math.min(100, Math.max(50, Math.round(targetPctDraft)))
			});
			setGoalFeedback("Exam starting date cleared. Enter your starting date whenever announced.");
		} finally {
			setSavingGoal(false);
		}
	};
	const handleConfirmSyllabus = async (e) => {
		e.preventDefault();
		if (!onUpdateProfile) return;
		setSavingSyllabus(true);
		try {
			const safeSubjects = draftSubjects.length > 0 ? draftSubjects.slice(0, 12) : profile.subjects;
			await onUpdateProfile({
				board: draftBoard,
				classLevel: draftClass,
				academicYear: draftAcademicYear.trim().slice(0, 16) || getCurrentAcademicYear(),
				competitiveMode: draftTrack,
				subjects: safeSubjects,
				customSyllabusTopicsNote: draftSyllabusNote.trim().slice(0, 300),
				syllabusConfirmed: true
			});
			setShowSyllabusSetup(false);
			setGoalFeedback(`Confirmed ${draftBoard} Class ${draftClass} (${draftAcademicYear}) syllabus across ${safeSubjects.length} subjects.`);
		} finally {
			setSavingSyllabus(false);
		}
	};
	const handleAutoBalanceAllSubjects = async () => {
		if (!onSavePlanBatch) {
			onNavigate("planner");
			return;
		}
		setBalancingPlan(true);
		try {
			playClickSound();
			const { summary, tasks } = generateBalanced95MasteryPlan({
				profile,
				syllabi,
				progressMap,
				exams,
				notes,
				startDate: getLocalDateStr(),
				hoursPerDay: 3
			});
			await onSavePlanBatch(tasks);
			setGoalFeedback(summary);
		} finally {
			setBalancingPlan(false);
		}
	};
	const activeProfileTheme = getProfileThemeMeta(profile.profileTheme);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 sm:space-y-7",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: `ss-glass-panel rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch ${activeProfileTheme ? activeProfileTheme.panelClasses : ""}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-8 p-5 sm:p-8 flex flex-col justify-between gap-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-medium text-indigo-600 dark:text-indigo-300",
								children: [
									t.classLabel,
									" ",
									profile.classLevel,
									" · ",
									profile.board,
									" · ",
									t.sectionLabel,
									" ",
									profile.section || "A",
									" · ",
									profile.academicYear,
									isDemoMode ? ` · ${t.demoModeLabel}` : ""
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight",
								children: [
									t.welcomeBack,
									", ",
									profile.displayName
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed",
								children: [
									"Pick up where you left off across ",
									profile.subjects.length,
									" subjects at your own pace — no forced daily rules or penalties."
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onNavigate("syllabus"),
							className: "min-h-[42px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue Learning" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onNavigate("tutor"),
							className: "min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/75 dark:bg-slate-900/60 px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "w-4 h-4 text-indigo-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ask AI Tutor" })]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-4 min-h-[190px] relative bg-slate-950 border-t lg:border-t-0 lg:border-l border-slate-800/70",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "/src/assets/images/futuristic_book_devices_emblem_1796733533362.jpg",
						alt: "Study Sphere cosmic learning emblem",
						referrerPolicy: "no-referrer",
						className: "w-full h-full object-cover"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute inset-0 bg-gradient-to-t from-[#050814]/95 via-[#050814]/45 to-transparent flex items-end p-5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full space-y-2 text-xs text-slate-200",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-semibold text-white",
										children: [
											"Level ",
											profile.level,
											" · ",
											rank.title
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "tabular-nums text-sky-300 font-medium",
										children: [xpIntoLevel, "/100 XP"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-1.5 rounded-full bg-white/15 overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full ss-beam transition-all duration-300",
										style: { width: `${Math.max(4, xpIntoLevel)}%` }
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 tabular-nums text-slate-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [profile.xp, " Total XP"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [syllabusPct, "% syllabus complete"] })]
								})
							]
						})
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				"aria-label": "Quick Actions",
				className: "grid grid-cols-2 lg:grid-cols-4 gap-3",
				children: [
					{
						label: "Ask AI",
						subtitle: "Doubts & explanations",
						icon: Bot,
						target: "tutor"
					},
					{
						label: "Create Notes",
						subtitle: "Personal Library & sheets",
						icon: FileText,
						target: "notes"
					},
					{
						label: "Generate Paper",
						subtitle: "Mock exams & evaluation",
						icon: ClipboardCheck,
						target: "exams"
					},
					{
						label: "Open Studios",
						subtitle: "Labs, 3D & Whiteboard",
						icon: PenTool,
						target: "ecosystem"
					}
				].map(({ label, subtitle, icon: Icon, target }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
					padded: "sm",
					interactive: true,
					onClick: () => onNavigate(target),
					className: "flex items-center gap-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-5 h-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-semibold text-slate-900 dark:text-white truncate",
							children: label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-slate-500 dark:text-slate-400 truncate",
							children: subtitle
						})]
					})]
				}, label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceTabs, {
				variant: "underline",
				ariaLabel: "Dashboard workspace views",
				activeId: dashTab,
				onChange: setDashTab,
				tabs: [
					{
						id: "overview",
						label: "Overview"
					},
					{
						id: "analytics",
						label: "Analytics & Mastery"
					},
					{
						id: "exams_plan",
						label: "Exams & Plan"
					},
					{
						id: "rewards_labs",
						label: "Rewards & Labs"
					}
				]
			}),
			dashTab === "overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					(profile.role === "teacher" || profile.role === "school_admin" || profile.role === "parent" || isDemoMode) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
						padded: "sm",
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0",
								children: profile.role === "parent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraduationCap, { className: "w-4 h-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-semibold text-slate-900 dark:text-white truncate",
									children: profile.role === "teacher" || profile.role === "school_admin" ? `Teacher Portal · Classes ${(profile.teachingClasses && profile.teachingClasses.length > 0 ? profile.teachingClasses : [profile.classLevel]).join(", ")}` : profile.role === "parent" ? `Parent Progress · ${profile.linkedChildrenUids?.length || 0} Child Linked` : "Teacher & Parent Portals"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400 truncate",
									children: "Track student mastery, review marks, and view class progress."
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 shrink-0",
							children: [(profile.role === "teacher" || profile.role === "school_admin" || isDemoMode) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onOpenRolePortal?.("teacher"),
								className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-lg ss-btn-primary px-3.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap",
								children: "Teacher Portal"
							}), (profile.role === "parent" || isDemoMode) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onOpenRolePortal?.("parent"),
								className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap",
								children: "Parent Portal"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
								label: "Level & XP",
								value: `Lv.${profile.level}`,
								helper: `${profile.xp} total XP`,
								icon: Sparkles,
								onClick: () => setDashTab("analytics")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
								label: "Syllabus Done",
								value: `${syllabusPct}%`,
								helper: `${completedCount} of ${allChapters.length} chapters`,
								icon: BookOpenCheck,
								onClick: () => onNavigate("syllabus")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
								label: "Exams Completed",
								value: evaluatedExams.length,
								helper: evaluatedExams.length > 0 ? `${Math.round(evaluatedExams.reduce((s, e) => s + (e.percentage || 0), 0) / evaluatedExams.length)}% avg score` : "Take your first test",
								icon: ClipboardCheck,
								onClick: () => onNavigate("results")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricTile, {
								label: "Personal Library",
								value: notes.length,
								helper: "Notes, sheets & papers",
								icon: Library,
								onClick: () => onNavigate("notes")
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
							className: "lg:col-span-7 space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
								title: "My Subjects",
								subtitle: `${profile.board} · Class ${profile.classLevel} syllabus progress`,
								action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onNavigate("syllabus"),
									className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap",
									children: "View Syllabus"
								})
							}), subjectGroupedStats.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-500 dark:text-slate-400 py-4",
								children: "No subjects loaded yet. Visit My Syllabus or Settings to configure your board and subjects."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-slate-200/75 dark:divide-slate-800/75",
								children: subjectGroupedStats.slice(0, 6).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => onNavigate("syllabus"),
									className: "w-full py-3.5 flex items-center justify-between gap-4 text-left hover:opacity-85 transition-opacity cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1 space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-semibold text-slate-900 dark:text-white truncate",
												children: item.subject
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0",
												children: [Math.round(item.syllabusPct), "% complete"]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full rounded-full ss-beam transition-all duration-300",
												style: { width: `${Math.max(item.syllabusPct > 0 ? 4 : 0, Math.min(100, item.syllabusPct))}%` }
											})
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4 text-slate-400 shrink-0" })]
								}, item.subject))
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-5 space-y-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								className: "space-y-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
									title: "Examination Centre",
									subtitle: "Papers, mock tests & evaluation",
									action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onNavigate("exams"),
										className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap",
										children: "Open"
									})
								}), recentResults.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-500 dark:text-slate-400 leading-relaxed",
										children: "Generate a question paper or practice a quick quiz whenever you feel ready."
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onNavigate("exams"),
										className: "min-h-[38px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "w-4 h-4" }), "Start an Exam"]
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y divide-slate-200/75 dark:divide-slate-800/75",
									children: recentResults.slice(0, 3).map((ex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "py-2.5 flex items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-sm font-medium text-slate-900 dark:text-white truncate",
												children: ex.subject
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-slate-500 dark:text-slate-400 truncate",
												children: ex.chapters.join(", ")
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-right tabular-nums shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-sm font-semibold text-slate-900 dark:text-white",
												children: [Math.round(ex.percentage ?? 0), "%"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-xs text-slate-500 dark:text-slate-400",
												children: [
													ex.provisionalMarks ?? 0,
													"/",
													ex.totalMarks
												]
											})]
										})]
									}, ex.id))
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								className: "space-y-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
									title: "Personal Library",
									subtitle: "Saved notes, sheets & summaries",
									action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onNavigate("notes"),
										className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap",
										children: "Open Library"
									})
								}), notes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-slate-500 dark:text-slate-400 leading-relaxed",
									children: "Save generated notes, mind maps, and study sheets from AI Assistant or Studios to organize them in folders."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y divide-slate-200/75 dark:divide-slate-800/75",
									children: notes.slice(0, 3).map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onNavigate("notes"),
										className: "w-full py-2.5 flex items-center justify-between gap-3 text-left hover:opacity-80 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-sm font-medium text-slate-900 dark:text-white truncate",
												children: n.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-xs text-slate-500 dark:text-slate-400 truncate",
												children: [
													n.subject,
													" · ",
													n.type
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5 text-slate-400 shrink-0" })]
									}, n.id))
								})]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
							title: "Study Studios",
							subtitle: "Launch dedicated workspaces for creative and practical learning",
							action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onNavigate("ecosystem"),
								className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap",
								children: "All Studios"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
							children: [
								{
									title: "Interactive Learning",
									desc: "3D models & virtual labs",
									icon: FlaskConical,
									target: "videos"
								},
								{
									title: "Studio Ecosystem",
									desc: "Slides, Mind Maps & Coding",
									icon: Compass,
									target: "ecosystem"
								},
								{
									title: "Comics Studio",
									desc: "Visual story lessons",
									icon: BookOpen,
									target: "comics"
								},
								{
									title: "Practice Arena",
									desc: "Optional quizzes & challenges",
									icon: Gamepad2,
									target: "arena"
								}
							].map(({ title, desc, icon: Icon, target }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SurfaceCard, {
								padded: "sm",
								interactive: true,
								onClick: () => onNavigate(target),
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-semibold text-slate-900 dark:text-white",
									children: title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-slate-500 dark:text-slate-400",
									children: desc
								})] })]
							}, title))
						})]
					})
				]
			}),
			dashTab === "rewards_labs" && (() => {
				const effectiveCoins = coinsBalance ?? profile.sphereCoins ?? 0;
				const dailySummary = computeDailyMissionsStatus({
					dateKey: getLocalDateKey(),
					studyPlans,
					exams,
					claims,
					dailyMetrics: { lessonsCompleted: completedStageIds.length + completedCount }
				});
				const missionsDone = dailySummary.filter((m) => m.completed || m.claimed).length;
				const openRewards = (tab) => {
					if (onOpenRewards) onOpenRewards(tab);
					else onNavigate("rewards");
				};
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "ss-glass-panel rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-4 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coins, { className: "w-4 h-4 text-amber-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-bold text-slate-900 dark:text-white tabular-nums",
									children: [effectiveCoins, " Sphere Coins"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "text-slate-300 dark:text-slate-700",
								children: "|"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "w-4 h-4 text-emerald-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold text-slate-700 dark:text-slate-200 tabular-nums",
									children: [
										"Daily Missions: ",
										missionsDone,
										"/",
										dailySummary.length,
										" Ready"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "text-slate-300 dark:text-slate-700",
								children: "|"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4 text-indigo-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-slate-700 dark:text-slate-200",
									children: profile.squadName || "Join a Study Squad"
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => openRewards("missions"),
								className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 border border-amber-500/35 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 cursor-pointer whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), "Daily Spin & Missions"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onNavigate("arena"),
								className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gamepad2, { className: "w-3.5 h-3.5 text-sky-500" }), "Vault & Sports Arena"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => openRewards("adventure"),
								className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "w-3.5 h-3.5 text-indigo-500" }),
									"Adventure (",
									completedStageIds.length,
									" Stages)"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => openRewards("battles"),
								className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Swords, { className: "w-3.5 h-3.5 text-rose-500" }), "Live Battle"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => openRewards("avatar"),
								className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-violet-500" }), "Avatar & Shop"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => openRewards("certificates"),
								className: "min-h-[36px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCheck2, { className: "w-3.5 h-3.5 text-emerald-500" }), "Certificates"]
							})
						]
					})]
				});
			})(),
			dashTab === "rewards_labs" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DailyMysteryChest, {
				todayStr,
				syllabi,
				claims,
				onClaimMysteryReward: onClaimQuestXp,
				onOpenArenaHotSeat: () => onNavigate("arena")
			}),
			dashTab === "exams_plan" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-1 md:grid-cols-3 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-slate-600 dark:text-slate-300",
										children: "Long-Answer Practice"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400",
										children: [todayLongCount, " Today · Optional"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full rounded-full ss-beam transition-all duration-300",
										style: { width: `${todayLongCount > 0 ? Math.min(100, Math.round(todayLongCount / 2 * 100)) : 0}%` }
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 leading-snug",
									children: "Optional descriptive practice whenever you want. No daily requirement and no XP penalties for missed days."
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								const rec = dailyRecommendations[0];
								if (onQuickStartLongAnswers && rec) onQuickStartLongAnswers(rec.subject, rec.chapters);
								else onNavigate("exams");
							},
							className: "min-h-[38px] inline-flex items-center justify-between gap-2 rounded-xl ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Practice Long Answer" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-slate-600 dark:text-slate-300",
										children: "Syllabus & Exam Telemetry"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono font-bold tabular-nums text-sky-600 dark:text-sky-400",
										children: [syllabusPct, "% Done"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full rounded-full ss-beam transition-all duration-300",
										style: { width: `${Math.max(4, syllabusPct)}%` }
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 leading-snug tabular-nums",
									children: [
										completedCount,
										" of ",
										allChapters.length,
										" chapters mastered · Goal: ",
										targetPct,
										"%+ (“Aim Full, Get Full”)."
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onNavigate("videos"),
								className: "min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap",
								children: "Interactive Studio"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onNavigate("pyqs"),
								className: "min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap",
								children: "Board PYQs"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-slate-600 dark:text-slate-300",
									children: "Rapid Subject Command"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] text-amber-600 dark:text-amber-300 font-semibold",
									children: [profile.subjects.length, " Active"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-1.5 pt-0.5",
								children: profile.subjects.slice(0, 6).map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onQuickStartDailyExam(sub, dailyRecommendations.find((r) => r.subject === sub)?.chapters || [sub], true);
									},
									className: "rounded-lg border border-slate-300/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/75 hover:border-indigo-400 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 cursor-pointer transition-colors",
									title: `Launch fast 20-question quiz in ${sub}`,
									children: sub
								}, sub))
							})]
						}), onAskTutorAboutConcept && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onAskTutorAboutConcept(mastery.laggingSubjects[0]?.subject || profile.subjects[0] || "Science", `Help me master ${mastery.laggingSubjects[0]?.weakConcepts[0] || dailyRecommendations[0]?.chapters[0] || "today’s priority concept"} step by step to score 100%.`),
							className: "min-h-[38px] inline-flex items-center justify-between gap-2 rounded-xl ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300 cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ask Viggi Alien Tutor" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
						})]
					})
				]
			}),
			dashTab === "rewards_labs" && isDemoMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoGuideVideoCard, {
				preferredLanguage: profile.preferredLanguage,
				classLevel: profile.classLevel,
				board: profile.board,
				onOpenFullVideoStudio: () => onNavigate("videos")
			}),
			dashTab === "exams_plan" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExamCountdownReminderStrip, {
				upcomingExams,
				onOpenExamSetup: () => openPlannerTab("exams_reminders"),
				onStartPractice: (subject, chapters) => onQuickStartDailyExam(subject, chapters, true)
			}),
			dashTab === "analytics" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 text-xs text-indigo-600 dark:text-indigo-300 font-medium",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5 shrink-0" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Exam Countdown" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-600 dark:text-slate-300",
											children: countdown.examName
										}),
										countdown.hasExamDate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "·"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "tabular-nums text-slate-500 dark:text-slate-400",
											children: countdown.examDateIso
										})] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight",
									children: countdown.hasExamDate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular-nums text-amber-600 dark:text-amber-400",
											children: [
												countdown.daysLeft,
												" Days ",
												countdown.hoursLeft,
												"h"
											]
										}),
										" ",
										"left · Goal: ",
										mastery.targetPct,
										"%+ in Every Subject"
									] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-amber-600 dark:text-amber-400",
											children: "Set Your Exam Starting Date"
										}),
										" ",
										"· Goal: ",
										mastery.targetPct,
										"%+ in Every Subject"
									] })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-600 dark:text-slate-300",
									children: [
										"Practice all ",
										mastery.totalSubjects,
										" subjects equally while fixing weak concepts first so no subject lags behind."
									]
								}),
								yearCheck.needed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-1 flex flex-wrap items-center gap-2 text-xs text-amber-700 dark:text-amber-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: yearCheck.reason }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onNavigate("syllabus"),
										className: "font-semibold underline cursor-pointer",
										children: "Check Year-to-Year Syllabus Changes"
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2.5 shrink-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setEditingCountdown((v) => !v),
									className: "min-h-[42px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "w-3.5 h-3.5 text-indigo-500" }), editingCountdown ? "Close Date Editor" : countdown.hasExamDate ? "Edit Exam Date" : "Set Exam Starting Date"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setShowSyllabusSetup((v) => !v),
									className: "min-h-[42px] inline-flex items-center gap-1.5 rounded-xl ss-glass-subtle ss-glass-interactive px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpenCheck, { className: "w-3.5 h-3.5 text-emerald-500" }), profile.syllabusConfirmed ? "Edit Syllabus" : "Confirm Your Syllabus"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: balancingPlan,
									onClick: () => void handleAutoBalanceAllSubjects(),
									className: "min-h-[42px] inline-flex items-center gap-1.5 rounded-xl ss-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "w-3.5 h-3.5" }), balancingPlan ? "Balancing Timetable..." : `Auto-Balance for ${mastery.targetPct}%+`]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 lg:grid-cols-4 gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: "Overall Readiness"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5",
								children: [
									mastery.overallReadinessPct,
									"%",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-medium text-slate-500 dark:text-slate-400",
										children: [
											"/ ",
											mastery.targetPct,
											"% goal"
										]
									})
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: [
									"Subjects at ",
									mastery.targetPct,
									"%+"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5",
								children: [
									mastery.subjectsAtTargetCount,
									" of ",
									mastery.totalSubjects
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: "Equal-Practice Balance"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5",
								children: [
									mastery.equityScorePct,
									"%",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-medium text-slate-500 dark:text-slate-400",
										children: mastery.laggingSubjects.length === 0 ? "· Balanced" : `· ${mastery.laggingSubjects.length} lagging`
									})
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: "Priority Weak Concepts"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xl font-bold tabular-nums text-amber-600 dark:text-amber-400 mt-0.5",
								children: [mastery.topWeakConcepts.length, " flagged"]
							})] })
						]
					}),
					goalFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300 flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: goalFeedback }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onNavigate("planner"),
							className: "font-semibold underline cursor-pointer shrink-0",
							children: "View 7-Day Balanced Timetable"
						})]
					}),
					invalidProfileSubjects.length > 0 && onUpdateProfile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-amber-800 dark:text-amber-200",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
									"Non-",
									profile.board,
									" subjects detected:"
								] }),
								" ",
								invalidProfileSubjects.join(", "),
								". Clean your list so practice balance and exams stay strictly aligned with Class ",
								profile.classLevel,
								" ",
								profile.board,
								"."
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void onUpdateProfile({ subjects: sanitizeSubjectsForBoardAndClass(profile.board, profile.classLevel, profile.subjects) }),
							className: "min-h-[38px] rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-3.5 py-1.5 whitespace-nowrap shrink-0 cursor-pointer",
							children: [
								"Keep Only ",
								profile.board,
								" Subjects"
							]
						})]
					}),
					editingCountdown && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSaveExamCountdown,
						className: "pt-2 pb-4 border-b border-slate-200/80 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sm:col-span-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
									children: "Upcoming Exam Name (Which exam is starting?)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									maxLength: 80,
									value: examNameDraft,
									onChange: (e) => setExamNameDraft(e.target.value),
									placeholder: "e.g. AP SSC Final Board Exams / Term 1",
									className: "w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
								children: "Starting Date of Exam"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								required: true,
								value: examDateDraft,
								onChange: (e) => setExamDateDraft(e.target.value),
								className: "w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-end gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1",
											children: [
												"Target % (",
												targetPctDraft,
												"%)"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: targetPctDraft,
											onChange: (e) => setTargetPctDraft(Number(e.target.value)),
											className: "w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm tabular-nums",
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
													children: "95%+ (Main Goal)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: 98,
													children: "98%+ Topper"
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										disabled: savingGoal,
										className: "min-h-[42px] rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0",
										children: savingGoal ? "Saving..." : "Save Date"
									}),
									profile.targetExamDate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: savingGoal,
										onClick: () => void handleClearExamDate(),
										className: "min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0",
										children: "Clear"
									})
								]
							})
						]
					}),
					showSyllabusSetup && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleConfirmSyllabus,
						className: "py-4 border-b border-slate-200/80 dark:border-slate-800/80 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display text-base font-semibold text-slate-900 dark:text-white",
									children: "What syllabus do you have for your exams?"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400",
									children: "Confirm your exact academic year, board, class, subjects/languages, and any custom chapter range — we never decide silently for you."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onNavigate("syllabus"),
									className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
									children: "Check Year-to-Year Changes / Custom Chapters"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-4 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs text-slate-500 dark:text-slate-400 mb-1",
										children: "Board / Curriculum"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoardSelect, {
										value: draftBoard,
										onChange: (nextBoard) => {
											setDraftBoard(nextBoard);
											const suggested = getSubjectsForBoardAndClass(nextBoard, draftClass);
											const limit = draftClass === "11" || draftClass === "12" ? 6 : 10;
											setDraftSubjects(suggested.slice(0, Math.min(limit, suggested.length)));
										}
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs text-slate-500 dark:text-slate-400 mb-1",
										children: "Class"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: draftClass,
										onChange: (e) => {
											const nextClass = e.target.value;
											setDraftClass(nextClass);
											const suggested = getSubjectsForBoardAndClass(draftBoard, nextClass);
											const limit = nextClass === "11" || nextClass === "12" ? 6 : 10;
											setDraftSubjects(suggested.slice(0, Math.min(limit, suggested.length)));
										},
										className: "w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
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
										className: "block text-xs text-slate-500 dark:text-slate-400 mb-1",
										children: "Academic Year"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: draftAcademicYear,
										onChange: (e) => setDraftAcademicYear(e.target.value),
										className: "w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
										children: ACADEMIC_YEAR_OPTIONS.map((yr) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: yr,
											children: yr
										}, yr))
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs text-slate-500 dark:text-slate-400 mb-1",
										children: "Exam Track"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: draftTrack,
										onChange: (e) => setDraftTrack(e.target.value),
										className: "w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "None",
												children: "Board / School Syllabus Only"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Foundation",
												children: "Foundation Track"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "JEE",
												children: "JEE Track"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "NEET",
												children: "NEET Track"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "CUET",
												children: "CUET Track"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Olympiad",
												children: "Olympiad Track"
											})
										]
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-slate-500 dark:text-slate-400",
									children: "Your Active Subjects (all will be practiced equally):"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-2",
									children: syllabusSubjectOptions.map((sub) => {
										const active = draftSubjects.includes(sub);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setDraftSubjects((prev) => prev.includes(sub) ? prev.length > 1 ? prev.filter((x) => x !== sub) : prev : [...prev, sub].slice(0, 12)),
											className: `min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${active ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`,
											children: active ? `✓ ${sub}` : `+ ${sub}`
										}, sub);
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row gap-3 items-stretch sm:items-end",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs text-slate-500 dark:text-slate-400 mb-1",
										children: "Syllabus Portion / Custom Chapters Note (optional)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										maxLength: 300,
										value: draftSyllabusNote,
										onChange: (e) => setDraftSyllabusNote(e.target.value),
										placeholder: "e.g. Full textbook Ch. 1–10; omit deleted portions in Geometry",
										className: "w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: savingSyllabus,
									className: "min-h-[42px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0",
									children: savingSyllabus ? "Confirming..." : "Confirm My Syllabus"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-slate-900 dark:text-white",
								children: "Subject-by-Subject 95%+ Readiness & Practice Balance"
							}), profile.customSyllabusTopicsNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-slate-500 dark:text-slate-400 truncate max-w-md",
								children: ["Portion note: ", profile.customSyllabusTopicsNote]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 divide-y md:divide-y-0 divide-slate-200/70 dark:divide-slate-800/70",
							children: mastery.subjects.map((sub) => {
								const isOnTrack = sub.statusLabel === "On Track 95%+";
								const isLagging = sub.statusLabel === "Lagging Practice";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-3 md:pt-0 md:pb-3 md:border-b border-slate-200/70 dark:border-slate-800/70 space-y-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-semibold text-sm text-slate-900 dark:text-white truncate",
												children: sub.subject
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: `inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap ${isOnTrack ? "text-emerald-600 dark:text-emerald-400" : isLagging ? "text-rose-600 dark:text-rose-400" : "text-amber-600 dark:text-amber-400"}`,
												children: [isOnTrack ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: sub.statusLabel })]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: `h-full rounded-full transition-all duration-300 ${isOnTrack ? "bg-emerald-500" : isLagging ? "bg-rose-500" : "bg-amber-500"}`,
													style: { width: `${Math.min(100, Math.max(4, sub.readinessPct))}%` }
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													"aria-hidden": "true",
													className: "absolute top-0 bottom-0 w-0.5 bg-slate-900/60 dark:bg-white/75",
													style: { left: `${mastery.targetPct}%` }
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														"Readiness ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
															className: "text-slate-800 dark:text-slate-200",
															children: [sub.readinessPct, "%"]
														}),
														" / ",
														mastery.targetPct,
														"%"
													] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														children: "·"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														"Practice share ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
															className: "text-slate-800 dark:text-slate-200",
															children: [sub.practiceSharePct, "%"]
														}),
														" (target ",
														sub.equalTargetSharePct,
														"%)"
													] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														children: "·"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Exam avg ", sub.examAvgPct !== null ? `${sub.examAvgPct}%` : "No exam yet"] })
												]
											})]
										}),
										(sub.lagReason || sub.weakConcepts.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-slate-600 dark:text-slate-300",
											children: [sub.lagReason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-rose-600 dark:text-rose-300 font-medium",
												children: [sub.lagReason, sub.weakConcepts.length > 0 ? " · " : ""]
											}), sub.weakConcepts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Weak concepts: ", sub.weakConcepts.slice(0, 2).join(", ")] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => onQuickStartDailyExam(sub.subject, sub.nextPriorityChapters, true),
												className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-lg ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 cursor-pointer",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3.5 h-3.5" }),
													"Practice ",
													sub.subject,
													" (20-Q Quiz)"
												]
											}), sub.weakConcepts.length > 0 && onAskTutorAboutConcept && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => onAskTutorAboutConcept(sub.subject, `Help me master these weak concepts in ${sub.subject} so I can score ${mastery.targetPct}%+: ${sub.weakConcepts.slice(0, 3).join(", ")}. Explain intuitively with examples and quick practice checks.`),
												className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), "Fix Weak Concepts"]
											})]
										})
									]
								}, sub.subject);
							})
						})]
					})
				]
			}),
			dashTab === "exams_plan" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RulesBoardSection, {
				todayLongCount,
				onStartLongAnswers: () => {
					const prioritySub = mastery.mostUrgentSubject?.subject || syllabi[0]?.subject || profile.subjects[0] || "Mathematics";
					const priorityChs = mastery.mostUrgentSubject?.nextPriorityChapters || dailyRecommendations.find((d) => d.subject === prioritySub)?.chapters || [];
					if (onQuickStartLongAnswers) onQuickStartLongAnswers(prioritySub, priorityChs);
					else onQuickStartDailyExam(prioritySub, priorityChs, false);
				}
			}),
			dashTab === "analytics" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel ss-glass-interactive rounded-xl p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: "Long Answers (Optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400 mt-1",
							children: [
								todayLongCount,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-medium text-slate-500 dark:text-slate-400",
									children: "today"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel ss-glass-interactive rounded-xl p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: t.dashboard.xpAndLevel
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1",
							children: [
								profile.xp,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-sm font-medium text-indigo-500 dark:text-indigo-400",
									children: ["Lv.", profile.level]
								})
							]
						})]
					}),
					profile.themePreferences?.showStreakWidget !== false && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel ss-glass-interactive rounded-xl p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-3.5 h-3.5 text-amber-500" }),
								" ",
								t.dashboard.studyStreak
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1",
							children: [
								profile.streakDays,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-normal text-slate-500",
									children: t.dashboard.days
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel ss-glass-interactive rounded-xl p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: t.dashboard.syllabusDone
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1",
							children: [syllabusPct, "%"]
						})]
					}),
					profile.themePreferences?.showRankWidget !== false && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ss-glass-panel ss-glass-interactive rounded-xl p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: t.dashboard.sectionRank
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1",
								children: findRank(sortedSection)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ss-glass-panel ss-glass-interactive rounded-xl p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: t.dashboard.classRank
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1",
								children: findRank(sortedClass)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ss-glass-panel ss-glass-interactive rounded-xl p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: t.dashboard.schoolRank
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1",
								children: findRank(sortedSchool)
							})]
						})
					] })
				]
			}),
			dashTab === "rewards_labs" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InteractiveConceptLab, {
				todayStr,
				claims,
				onClaimQuestXp,
				onAskTutorAboutConcept
			}),
			(dashTab === "exams_plan" || dashTab === "analytics") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
				children: [dashTab === "exams_plan" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-12 space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-4 mb-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg font-semibold text-slate-900 dark:text-white",
								children: t.dashboard.todaysDailyExams
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: t.dashboard.todaysDailyExamsDesc
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onNavigate("exams"),
								className: "text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer",
								children: t.dashboard.customizeChapters
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-slate-200/80 dark:divide-slate-800/80",
							children: dailyRecommendations.map((rec) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-semibold text-slate-900 dark:text-white",
									children: rec.subject
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5",
									children: rec.chapters.join(" · ")
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => onQuickStartDailyExam(rec.subject, rec.chapters),
									className: "inline-flex items-center gap-1.5 rounded-lg ss-glass-subtle ss-glass-interactive px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 whitespace-nowrap shrink-0 cursor-pointer",
									children: [t.dashboard.takeTwoChapterTest, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
								})]
							}, rec.subject))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl p-6 space-y-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 text-indigo-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-lg font-semibold text-slate-900 dark:text-white",
										children: t.dashboard.todaysSchedule
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2.5 text-xs font-medium",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => openPlannerTab("daily_schedule"),
											className: "text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
											children: "Daily Schedule"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-300 dark:text-slate-700",
											children: "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => openPlannerTab("timetable"),
											className: "text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
											children: "Tabulated Timetable"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-300 dark:text-slate-700",
											children: "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => openPlannerTab("chapter_practice"),
											className: "text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer",
											children: "All Chapters Practice"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full text-left border-collapse text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-2.5 px-3 w-10 text-center",
												children: "Done"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-2.5 px-3",
												children: "Slot & Time"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-2.5 px-3",
												children: "Subject"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-2.5 px-3",
												children: "Chapter / Focus"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-2.5 px-3 text-right",
												children: "Practice"
											})
										]
									}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
										className: "divide-y divide-slate-200/70 dark:divide-slate-800/70",
										children: routineRows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: row.completed ? "bg-emerald-500/5 text-slate-400" : "hover:bg-slate-50/70 dark:hover:bg-slate-900/40",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-2.5 px-3 text-center",
													children: row.sourceTask ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "checkbox",
														checked: row.completed,
														onChange: () => row.sourceTask && onTogglePlanTask(row.sourceTask),
														"aria-label": `Mark ${row.chapterTitle} complete`,
														className: "rounded border-slate-400 cursor-pointer"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														title: "Open Daily Schedule tab to save & check off",
														className: "inline-block w-3.5 h-3.5 rounded border border-dashed border-slate-400/70"
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
													className: "py-2.5 px-3 whitespace-nowrap",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-semibold text-slate-800 dark:text-slate-200",
														children: row.slotLabel
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-[11px] text-slate-500 dark:text-slate-400 tabular-nums",
														children: [
															row.startTime,
															"–",
															row.endTime,
															" (",
															row.durationMinutes,
															"m)"
														]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-2.5 px-3 font-semibold text-indigo-600 dark:text-indigo-300 whitespace-nowrap",
													children: row.subject
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
													className: `py-2.5 px-3 max-w-[200px] ${row.completed ? "line-through" : "text-slate-800 dark:text-slate-100"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-medium truncate",
														title: row.chapterTitle,
														children: row.chapterTitle
													}), row.linkedExamName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-[10px] font-semibold text-amber-600 dark:text-amber-400",
														children: [row.linkedExamName, typeof row.linkedExamDaysLeft === "number" ? row.linkedExamDaysLeft === 0 ? " · Exam Today" : ` · ${row.linkedExamDaysLeft}d left` : ""]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-2.5 px-3 text-right whitespace-nowrap",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => onQuickStartDailyExam(row.subject, [row.chapterTitle], true),
														className: "inline-flex items-center gap-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer",
														children: "Quiz"
													})
												})
											]
										}, row.id))
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-4 border-t border-slate-200 dark:border-slate-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 mb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "w-4 h-4 text-indigo-500" }), "7-Day Study Activity & Focus Minutes"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DailyStudyBarChart, {
									studyPlans,
									exams
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-4 h-4 text-amber-500" }), "Daily Quests & Bonus XP (Point-Wise Checklist)"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onNavigate("achievements"),
										className: "text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
										children: t.dashboard.viewGardenBadges
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
									className: "space-y-2",
									children: [
										{
											num: 1,
											key: `quest_arena_${todayStr}`,
											title: "Complete a Battle or Quiz in Study Arena",
											stepHint: "Finish 1 Boss Concept Duel, 60s Sprint, or 20-Question Quiz.",
											reward: 15,
											ready: claims.some((c) => c.claimKey.startsWith("arena_")) || evaluatedExams.length > 0,
											action: () => onNavigate("arena"),
											actionLabel: "Open Arena"
										},
										{
											num: 2,
											key: `quest_plan_${todayStr}`,
											title: "Finish 1 Scheduled Study Block",
											stepHint: "Tick any task on Today’s Schedule or Study Planner.",
											reward: 15,
											ready: studyPlans.some((p) => p.completed),
											action: () => onNavigate("planner"),
											actionLabel: "Open Planner"
										},
										{
											num: 3,
											key: `quest_streak_${todayStr}`,
											title: "Keep Your Daily Study Streak Active",
											stepHint: "Revise a concept, complete a chapter, or submit a quiz today.",
											reward: 20,
											ready: profile.streakDays >= 1,
											action: () => onNavigate("revision"),
											actionLabel: "Revise Now"
										}
									].map((q) => {
										const claimed = claims.some((c) => c.claimKey === q.key);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "ss-glass-subtle ss-glass-interactive rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-start gap-2.5 min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: `w-6 h-6 rounded-md text-xs font-bold tabular-nums flex items-center justify-center shrink-0 mt-0.5 ${claimed ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300" : q.ready ? "bg-amber-500/20 text-amber-600 dark:text-amber-300" : "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300"}`,
													children: [q.num, "."]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs font-semibold text-slate-900 dark:text-white",
														children: q.title
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-[11px] text-slate-500 dark:text-slate-400 mt-0.5",
														children: ["• ", q.stepHint]
													})]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2.5 shrink-0 pl-8 sm:pl-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[11px] text-amber-600 dark:text-amber-400 tabular-nums font-semibold",
													children: [
														"+",
														q.reward,
														" XP"
													]
												}), claimed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "px-2.5 py-1 rounded-md bg-emerald-500/15 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400",
													children: "✓ Claimed"
												}) : q.ready && onClaimQuestXp ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: async () => {
														playVictorySound();
														await onClaimQuestXp(q.key, q.reward, "deep_thinker");
													},
													className: "px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold cursor-pointer transition-colors",
													children: [
														"Claim +",
														q.reward,
														" XP"
													]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: q.action,
													className: "px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
													children: q.actionLabel
												})]
											})]
										}, q.key);
									})
								})]
							})
						]
					})]
				}), dashTab === "analytics" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-6",
					children: [
						profile.themePreferences?.showStreakWidget !== false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StreakHeatmapCard, {
							streakDays: profile.streakDays,
							lastStudyDate: profile.lastStudyDate,
							studyPlans,
							exams,
							claims
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ss-glass-panel rounded-2xl p-6 space-y-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SyllabusRingChart, {
								percentage: syllabusPct,
								subtitle: `${completedCount} of ${allChapters.length} syllabus chapters completed.`
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-4 border-t border-slate-200/80 dark:border-slate-800/80",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										className: "text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-4 h-4 text-indigo-500" }), t.dashboard.scoreProgression]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onNavigate("results"),
										className: "text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
										children: t.dashboard.allResults
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoreTrendChart, { points: trendPoints })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ss-glass-panel rounded-2xl p-6 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "text-sm font-semibold text-slate-900 dark:text-white",
									children: [t.dashboard.subjectMastery, " (Syllabus · Clarity · Exams)"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubjectProgressGroupedBars, { items: subjectGroupedStats }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-3 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-semibold text-slate-700 dark:text-slate-200",
											children: t.dashboard.weakSubjectsTitle
										}),
										weakSubjects.length === 0 && weakFlaggedChapters.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-500 dark:text-slate-400",
											children: "No weak chapters flagged yet. Flag tricky topics in My Syllabus or take a daily exam to detect gaps automatically."
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
											className: "text-xs text-amber-700 dark:text-amber-300 space-y-1",
											children: [weakSubjects.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
												"• ",
												w.subject,
												" average is ",
												Math.round(w.examAvgPct || 0),
												"% — schedule targeted revision."
											] }, w.subject)), weakFlaggedChapters.slice(0, 3).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
												"• ",
												c.subject,
												": ",
												c.title,
												" flagged for revision."
											] }, c.id))]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => onNavigate("revision"),
											className: "text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
											children: t.dashboard.openRevisionCentre
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ss-glass-panel rounded-2xl p-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between mb-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "w-4 h-4 text-indigo-500" }), t.dashboard.recentResults]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onNavigate("results"),
									className: "text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer",
									children: t.dashboard.openResults
								})]
							}), recentResults.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: t.dashboard.noEvaluatedExams
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-slate-200 dark:divide-slate-800",
								children: recentResults.map((ex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2.5 flex items-center justify-between gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-medium text-slate-800 dark:text-slate-100",
										children: ex.subject
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-500 dark:text-slate-400",
										children: ex.chapters.join(", ")
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-right tabular-nums",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-semibold text-slate-900 dark:text-white",
											children: [
												ex.provisionalMarks ?? 0,
												"/",
												ex.totalMarks,
												" (",
												Math.round(ex.percentage ?? 0),
												"%)"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-slate-500 dark:text-slate-400",
											children: ex.status === "teacher_reviewed" ? "Teacher Verified" : "Provisional AI"
										})]
									})]
								}, ex.id))
							})]
						})
					]
				})]
			})
		]
	});
};
export { DashboardView };
