import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { A as Timer, Dn as Eye, E as Trophy, Gn as CircleX, I as Star, K as Shield, Kn as CircleQuestionMark, Mr as require_react, N as Swords, Or as ArrowLeft, Pn as Crown, Qt as KeyRound, Un as Clapperboard, _ as VolumeX, an as Heart, f as Zap, fn as Gamepad2, it as RefreshCw, j as Target, l as require_jsx_runtime, lt as Play, nt as RotateCcw, qn as CircleCheck, rt as Rocket, v as Volume2, xn as Film, y as Users, yn as Flame, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { A as recordBossVictory, C as SCRAMBLE_TERMS_BANK, D as buildDynamicSyllabusQuestions, E as VAULT_CLUES_BANK, M as shuffleArenaArray, O as getScholarRank, S as MEMORY_DECKS, T as SPRINT_STATEMENTS, b as BOSS_ENCOUNTERS, ht as postAiJson, i as createMistakeVaultEntry, j as selectFreshQuestions, k as readBossMastery, w as SPORTS_KNOWLEDGE_POOL, x as CINEMA_SHOWTIME_POOL } from "./index-5vbXhW2x.js";
import { a as playCrowdCheerSound, c as playVaultDialSound, f as playWrongSound, i as playCorrectSound, l as playVaultUnlockSound, n as playCinemaFanfareSound, p as setSoundMuted, r as playClickSound, s as playPowerupSound, t as isSoundMuted, u as playVictorySound } from "./gameAudio-rcH9TKOE.js";
import { _ as findSportTeam, a as CinemaReelVisualizer, c as FootballGoalStage, d as ScrambleRocketStage, f as SportStarAvatar, g as findSportStar, h as buildTournamentBracket, i as BossSpriteAvatar, l as HOTSEAT_LADDER_RUNGS, m as TrackRaceStage, n as BasketballCourtStage, o as CricketPitchStage, p as TeamCrestBadge, r as BossBattleArenaStage, s as EscapeVaultStage, t as BadmintonCourtStage, u as MillionaireHotSeatStage, v as getStarsForSport, y as getTeamsForSport } from "./ArenaBattleVisuals-CGLr8pVq.js";
import { n as getArenaDifficultyLabel, r as getArenaQuestionSeconds } from "./questionTimer-BO-JJzvn.js";
import { t as AiEngineSelector } from "./AiEngineSelector-BTZOXLNG.js";
import { t as FormattedStudyText } from "./FormattedStudyText-Cvvhp5Bb.js";
// src/components/arena/TournamentBracketStage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var SPORT_LABELS = {
	cricket: "Cricket Super Over Cup",
	football: "Football Champions Shootout Cup",
	basketball: "Basketball Hoops Trophy",
	badminton: "Badminton Smash Open",
	track: "Track & Field Grand Prix"
};
var TournamentBracketStage = ({ sport, userStarId, userTeamId, rounds, currentRoundIdx, outcomes, eliminated, champion, loadingAi, onStartRound, onRestartTournament, onExitTournament }) => {
	const userStar = findSportStar(sport, userStarId);
	const userTeam = findSportTeam(sport, userTeamId);
	const activeMatch = rounds[currentRoundIdx];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-amber-500/35 bg-gradient-to-b from-[#0E142B] via-[#0A1022] to-[#050814] text-white p-5 sm:p-7 space-y-6 shadow-2xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-amber-500/20",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/45 flex items-center justify-center shrink-0 ${champion ? "ss-trophy-glow" : ""}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-6 h-6 text-amber-300" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] font-bold uppercase tracking-wider text-amber-300",
							children: "Study Sphere Knockout Tournament"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl sm:text-2xl font-bold text-white",
							children: SPORT_LABELS[sport]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-300 mt-0.5",
							children: [
								"Representing ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-white",
									children: userTeam.name
								}),
								" with",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-amber-300",
									children: userStar.name
								}),
								" · 3 Knockout Rounds"
							]
						})
					] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 rounded-xl bg-slate-900/90 border border-slate-700/80 px-3.5 py-2 self-start md:self-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamCrestBadge, {
							sport,
							teamId: userTeam.id,
							size: 30
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SportStarAvatar, {
							sport,
							starId: userStar.id,
							teamId: userTeam.id,
							size: 36
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-white",
								children: userStar.shortLabel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] text-slate-400",
								children: [userTeam.shortCode, " Captain"]
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch",
				children: rounds.map((match, idx) => {
					const outcome = outcomes.find((o) => o.roundIndex === idx);
					const isCurrent = !champion && !eliminated && idx === currentRoundIdx;
					const isFuture = !outcome && idx > currentRoundIdx;
					const diffTone = match.difficulty === "Hard" ? "text-rose-300 bg-rose-500/15 border-rose-400/35" : match.difficulty === "Medium" ? "text-amber-300 bg-amber-500/15 border-amber-400/35" : "text-emerald-300 bg-emerald-500/15 border-emerald-400/35";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${outcome?.won ? "border-emerald-400/60 bg-emerald-950/30" : outcome && !outcome.won ? "border-rose-500/50 bg-rose-950/30" : isCurrent ? "border-amber-400 bg-amber-500/10 ring-2 ring-amber-400/30 shadow-[0_0_24px_-6px_rgba(251,191,36,0.45)]" : "border-slate-800 bg-slate-900/60 opacity-70"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-extrabold uppercase tracking-wider text-slate-200",
									children: [
										idx + 1,
										". ",
										match.roundName
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `text-[10px] font-bold px-2 py-0.5 rounded border ${diffTone}`,
									children: [
										match.difficulty,
										" · ",
										match.difficulty === "Hard" ? "45s" : match.difficulty === "Medium" ? "30s" : "20s",
										"/Q"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 rounded-xl bg-slate-950/80 border border-slate-800 px-3 py-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamCrestBadge, {
													sport,
													teamId: userTeam.id,
													size: 22
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SportStarAvatar, {
													sport,
													starId: userStar.id,
													teamId: userTeam.id,
													size: 26
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-xs font-bold text-white truncate",
														children: [
															userTeam.shortCode,
															" · ",
															userStar.shortLabel
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[10px] text-sky-300",
														children: "Your Squad"
													})]
												})
											]
										}), outcome && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-extrabold tabular-nums text-white",
											children: outcome.userScoreText
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center justify-center text-[10px] font-bold uppercase tracking-widest text-slate-400",
										children: "VS"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 rounded-xl bg-slate-950/80 border border-slate-800 px-3 py-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamCrestBadge, {
													sport,
													teamId: match.rivalTeam.id,
													size: 22
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SportStarAvatar, {
													sport,
													starId: match.rivalStar.id,
													teamId: match.rivalTeam.id,
													size: 26
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-xs font-bold text-slate-100 truncate",
														children: [
															match.rivalTeam.shortCode,
															" · ",
															match.rivalStar.shortLabel
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[10px] text-slate-400 truncate",
														children: match.rivalTeam.name
													})]
												})
											]
										}), outcome && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-extrabold tabular-nums text-slate-300",
											children: outcome.rivalScoreText
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-1 border-t border-slate-800/80 flex items-center justify-between text-[11px]",
								children: [outcome ? outcome.won ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 font-bold text-emerald-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }),
										"Qualified!",
										outcome.xpEarned ? ` (+${outcome.xpEarned} XP)` : ""
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 font-bold text-rose-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-3.5 h-3.5" }),
										"Knocked Out",
										outcome.xpEarned ? ` (+${outcome.xpEarned} XP)` : ""
									]
								}) : isCurrent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 font-bold text-amber-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-3.5 h-3.5" }), "Ready to Kick Off"]
								}) : isFuture ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-slate-400",
									children: "Awaiting previous round"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-slate-500",
									children: "Locked"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-slate-400 tabular-nums",
									children: [match.questionsPerMatch, " Qs"]
								})]
							})
						]
					}, match.roundName);
				})
			}),
			champion ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-amber-400/60 bg-gradient-to-r from-amber-500/20 via-emerald-500/15 to-sky-500/20 p-5 text-center space-y-3 ss-pop",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-16 h-16 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center mx-auto ss-trophy-glow",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-9 h-9" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-display text-2xl font-extrabold text-amber-200",
						children: [userTeam.name, " Are Champions!"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs sm:text-sm text-slate-200 max-w-xl mx-auto",
						children: [
							userStar.name,
							" led ",
							userTeam.shortCode,
							" past Quarterfinal, Semifinal, and Grand Final victories (+60 XP & +50 Sphere Coins awarded)!"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-center gap-3 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onRestartTournament,
							className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-5 py-2.5 text-xs font-bold cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" }), "Play New Tournament Cup"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onExitTournament,
							className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-600 px-5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer",
							children: "Back to Arena Lobby"
						})]
					})
				]
			}) : eliminated ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-rose-500/45 bg-rose-950/35 p-5 text-center space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-display text-lg font-bold text-rose-200",
						children: ["Eliminated in ", rounds[currentRoundIdx]?.roundName || "Tournament"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-slate-300",
						children: [
							"Great battle by ",
							userStar.shortLabel,
							" & ",
							userTeam.name,
							"! Regroup and start a fresh knockout bracket."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onRestartTournament,
							className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white px-5 py-2.5 text-xs font-bold cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" }), "Restart Knockout Cup"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onExitTournament,
							className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-600 px-5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer",
							children: "Back to Arena Lobby"
						})]
					})
				]
			}) : activeMatch ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-slate-700/80 bg-slate-900/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Swords, { className: "w-6 h-6 text-amber-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-sm font-bold text-white",
						children: [
							"Up Next: ",
							activeMatch.roundName,
							" vs ",
							activeMatch.rivalTeam.name,
							" (",
							activeMatch.rivalStar.shortLabel,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-slate-300 mt-0.5",
						children: [
							"Difficulty: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-amber-300",
								children: activeMatch.difficulty
							}),
							" ·",
							" ",
							activeMatch.questionsPerMatch,
							" questions with",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums font-semibold",
								children: activeMatch.difficulty === "Hard" ? "45s" : activeMatch.difficulty === "Medium" ? "30s" : "20s"
							}),
							" ",
							"per question timer."
						]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: loadingAi,
						onClick: () => onStartRound(false),
						className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-5 py-2.5 text-xs font-extrabold cursor-pointer disabled:opacity-50",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-current" }),
							"Start ",
							activeMatch.roundName
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: loadingAi,
						onClick: () => onStartRound(true),
						className: "min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 px-4 py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), loadingAi ? "Loading AI..." : "AI Questions"]
					})]
				})]
			}) : null
		]
	});
};
// src/components/views/GameArenaView.tsx
var BEST_SCORE_KEY = "ss_arena_best_score";
function readBestScore() {
	try {
		return Number(localStorage.getItem(BEST_SCORE_KEY) || 0) || 0;
	} catch {
		return 0;
	}
}
function saveBestScore(score) {
	const next = Math.max(readBestScore(), score);
	try {
		localStorage.setItem(BEST_SCORE_KEY, String(next));
	} catch {}
	return next;
}
var GameArenaView = ({ profile, syllabi, onAwardArenaXp, onOpenExamQuiz20, initialArenaMode, onCaptureMistake }) => {
	const [screen, setScreen] = (0, import_react.useState)("TITLE_MENU");
	const [selectedMode, setSelectedMode] = (0, import_react.useState)("boss");
	const [muted, setMuted] = (0, import_react.useState)(() => isSoundMuted());
	const [bestScore, setBestScore] = (0, import_react.useState)(() => readBestScore());
	const [arenaRewardNotice, setArenaRewardNotice] = (0, import_react.useState)(null);
	const roundAwardedRef = (0, import_react.useRef)(false);
	const sessionSeenQuestionIdsRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const sessionSeenSprintIdsRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const sessionSeenMemoryPairIdsRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const aiChapterCursorRef = (0, import_react.useRef)(0);
	const [activeBoss, setActiveBoss] = (0, import_react.useState)(BOSS_ENCOUNTERS[0]);
	const [bossSourceMeta, setBossSourceMeta] = (0, import_react.useState)({
		template: BOSS_ENCOUNTERS[0],
		isAi: false
	});
	const [bossIndex, setBossIndex] = (0, import_react.useState)(0);
	const [heroHp, setHeroHp] = (0, import_react.useState)(4);
	const [maxHeroHp] = (0, import_react.useState)(4);
	const [bossHp, setBossHp] = (0, import_react.useState)(100);
	const [bossCombo, setBossCombo] = (0, import_react.useState)(0);
	const [bossScore, setBossScore] = (0, import_react.useState)(0);
	const [correctCount, setCorrectCount] = (0, import_react.useState)(0);
	const [fiftyCharges, setFiftyCharges] = (0, import_react.useState)(2);
	const [hintCharges, setHintCharges] = (0, import_react.useState)(2);
	const [shieldCharges, setShieldCharges] = (0, import_react.useState)(1);
	const [shieldActive, setShieldActive] = (0, import_react.useState)(false);
	const [eliminatedOptions, setEliminatedOptions] = (0, import_react.useState)([]);
	const [hintVisible, setHintVisible] = (0, import_react.useState)(false);
	const [bossFeedback, setBossFeedback] = (0, import_react.useState)(null);
	const [hitFlash, setHitFlash] = (0, import_react.useState)("none");
	const [bossMastery, setBossMastery] = (0, import_react.useState)(() => readBossMastery());
	const [animTick, setAnimTick] = (0, import_react.useState)(0);
	const [bossFloatingText, setBossFloatingText] = (0, import_react.useState)(null);
	const [trackHopping, setTrackHopping] = (0, import_react.useState)(false);
	const [aiSubject, setAiSubject] = (0, import_react.useState)(profile.subjects[0] || "Science");
	const [sportsSubject, setSportsSubject] = (0, import_react.useState)("All Subjects");
	const [summoningAiBoss, setSummoningAiBoss] = (0, import_react.useState)(false);
	const [summoningSportAi, setSummoningSportAi] = (0, import_react.useState)(null);
	const [aiBossError, setAiBossError] = (0, import_react.useState)(null);
	const [sprintDeck, setSprintDeck] = (0, import_react.useState)(() => shuffleArenaArray(SPRINT_STATEMENTS));
	const [sprintIdx, setSprintIdx] = (0, import_react.useState)(0);
	const [sprintSeconds, setSprintSeconds] = (0, import_react.useState)(60);
	const [sprintScore, setSprintScore] = (0, import_react.useState)(0);
	const [sprintCombo, setSprintCombo] = (0, import_react.useState)(0);
	const [sprintBestCombo, setSprintBestCombo] = (0, import_react.useState)(0);
	const [sprintAnswered, setSprintAnswered] = (0, import_react.useState)(0);
	const [sprintRight, setSprintRight] = (0, import_react.useState)(0);
	const [sprintFlash, setSprintFlash] = (0, import_react.useState)(null);
	const [selectedMemoryDeck, setSelectedMemoryDeck] = (0, import_react.useState)(MEMORY_DECKS[0]);
	const [memoryCards, setMemoryCards] = (0, import_react.useState)([]);
	const [flippedIndices, setFlippedIndices] = (0, import_react.useState)([]);
	const [memoryMoves, setMemoryMoves] = (0, import_react.useState)(0);
	const [memorySeconds, setMemorySeconds] = (0, import_react.useState)(0);
	const [memoryLocked, setMemoryLocked] = (0, import_react.useState)(false);
	const [sportsQuestions, setSportsQuestions] = (0, import_react.useState)([]);
	const [sportsIdx, setSportsIdx] = (0, import_react.useState)(0);
	const [sportsFeedback, setSportsFeedback] = (0, import_react.useState)(null);
	const [cricketRuns, setCricketRuns] = (0, import_react.useState)(0);
	const [cricketWickets, setCricketWickets] = (0, import_react.useState)(0);
	const [cricketTarget, setCricketTarget] = (0, import_react.useState)(20);
	const [cricketTotalBalls, setCricketTotalBalls] = (0, import_react.useState)(6);
	const [cricketBallsBowled, setCricketBallsBowled] = (0, import_react.useState)(0);
	const [cricketShot, setCricketShot] = (0, import_react.useState)(4);
	const [cricketBallLog, setCricketBallLog] = (0, import_react.useState)([]);
	const [cricketLastShotFx, setCricketLastShotFx] = (0, import_react.useState)("idle");
	const [cricketStar, setCricketStar] = (0, import_react.useState)("msd");
	const [cricketTeam, setCricketTeam] = (0, import_react.useState)("csk");
	const [footballUserGoals, setFootballUserGoals] = (0, import_react.useState)(0);
	const [footballRivalGoals, setFootballRivalGoals] = (0, import_react.useState)(0);
	const [footballKickNum, setFootballKickNum] = (0, import_react.useState)(0);
	const [footballMaxKicks, setFootballMaxKicks] = (0, import_react.useState)(5);
	const [footballZone, setFootballZone] = (0, import_react.useState)("right");
	const [footballKeeperDive, setFootballKeeperDive] = (0, import_react.useState)("center");
	const [footballKickLog, setFootballKickLog] = (0, import_react.useState)([]);
	const [footballBallState, setFootballBallState] = (0, import_react.useState)("ready");
	const [footballStar, setFootballStar] = (0, import_react.useState)("ronaldo");
	const [footballTeam, setFootballTeam] = (0, import_react.useState)("portugal");
	const [trackDistance, setTrackDistance] = (0, import_react.useState)(0);
	const [trackRival1, setTrackRival1] = (0, import_react.useState)(0);
	const [trackRival2, setTrackRival2] = (0, import_react.useState)(0);
	const [trackHurdle, setTrackHurdle] = (0, import_react.useState)(0);
	const [trackMaxHurdles, setTrackMaxHurdles] = (0, import_react.useState)(8);
	const [trackStreak, setTrackStreak] = (0, import_react.useState)(0);
	const [trackStar, setTrackStar] = (0, import_react.useState)("neeraj");
	const [trackTeam, setTrackTeam] = (0, import_react.useState)("ind_track");
	const [bballScore, setBballScore] = (0, import_react.useState)(0);
	const [bballRivalScore, setBballRivalScore] = (0, import_react.useState)(0);
	const [bballShotNum, setBballShotNum] = (0, import_react.useState)(0);
	const [bballMaxShots, setBballMaxShots] = (0, import_react.useState)(6);
	const [bballShotChoice, setBballShotChoice] = (0, import_react.useState)(3);
	const [bballArcState, setBballArcState] = (0, import_react.useState)("ready");
	const [bballShotLog, setBballShotLog] = (0, import_react.useState)([]);
	const [bballStar, setBballStar] = (0, import_react.useState)("curry");
	const [bballTeam, setBballTeam] = (0, import_react.useState)("warriors");
	const [badminScore, setBadminScore] = (0, import_react.useState)(0);
	const [badminRivalScore, setBadminRivalScore] = (0, import_react.useState)(0);
	const [badminTarget, setBadminTarget] = (0, import_react.useState)(15);
	const [badminShot, setBadminShot] = (0, import_react.useState)(3);
	const [badminShuttleFx, setBadminShuttleFx] = (0, import_react.useState)("ready");
	const [badminStar, setBadminStar] = (0, import_react.useState)("sindhu");
	const [badminTeam, setBadminTeam] = (0, import_react.useState)("ind_badmin");
	const [sportsDifficulty, setSportsDifficulty] = (0, import_react.useState)("Medium");
	const [tournamentSport, setTournamentSport] = (0, import_react.useState)("cricket");
	const [tournamentActive, setTournamentActive] = (0, import_react.useState)(false);
	const [tournamentRounds, setTournamentRounds] = (0, import_react.useState)([]);
	const [tournamentRoundIdx, setTournamentRoundIdx] = (0, import_react.useState)(0);
	const [tournamentOutcomes, setTournamentOutcomes] = (0, import_react.useState)([]);
	const [tournamentEliminated, setTournamentEliminated] = (0, import_react.useState)(false);
	const [tournamentChampion, setTournamentChampion] = (0, import_react.useState)(false);
	const [questionSecondsLeft, setQuestionSecondsLeft] = (0, import_react.useState)(30);
	const [questionTotalSeconds, setQuestionTotalSeconds] = (0, import_react.useState)(30);
	const [cinemaGenre, setCinemaGenre] = (0, import_react.useState)(() => {
		const pref = (profile.favoriteFilmIndustry || "").toLowerCase();
		if (pref.includes("tol")) return "Tollywood";
		if (pref.includes("bol")) return "Bollywood";
		if (pref.includes("kol")) return "Kollywood";
		if (pref.includes("mol")) return "Mollywood";
		if (pref.includes("sci") || pref.includes("holly")) return "Sci-Fi & Hollywood";
		return "All Cinema Mix";
	});
	const [cinemaBoxOfficeCr, setCinemaBoxOfficeCr] = (0, import_react.useState)(0);
	const [cinemaTargetCr] = (0, import_react.useState)(120);
	const [cinemaReelNum, setCinemaReelNum] = (0, import_react.useState)(0);
	const [cinemaTotalReels] = (0, import_react.useState)(6);
	const [cinemaAudienceRating, setCinemaAudienceRating] = (0, import_react.useState)(3);
	const [cinemaMovieLabels, setCinemaMovieLabels] = (0, import_react.useState)({});
	const [doubleBoosterCharges, setDoubleBoosterCharges] = (0, import_react.useState)(2);
	const [doubleBoosterActive, setDoubleBoosterActive] = (0, import_react.useState)(false);
	const [vaultClues, setVaultClues] = (0, import_react.useState)([]);
	const [vaultDigits, setVaultDigits] = (0, import_react.useState)([
		null,
		null,
		null,
		null
	]);
	const [vaultDialIdx, setVaultDialIdx] = (0, import_react.useState)(0);
	const [vaultStrikes, setVaultStrikes] = (0, import_react.useState)(0);
	const [vaultHintVisible, setVaultHintVisible] = (0, import_react.useState)(false);
	const [vaultFeedback, setVaultFeedback] = (0, import_react.useState)(null);
	const [scrambleDeck, setScrambleDeck] = (0, import_react.useState)([]);
	const [scrambleIdx, setScrambleIdx] = (0, import_react.useState)(0);
	const [scramblePoolTiles, setScramblePoolTiles] = (0, import_react.useState)([]);
	const [scramblePickedTiles, setScramblePickedTiles] = (0, import_react.useState)([]);
	const [scrambleSeconds, setScrambleSeconds] = (0, import_react.useState)(60);
	const [scrambleSolved, setScrambleSolved] = (0, import_react.useState)(0);
	const [scrambleCombo, setScrambleCombo] = (0, import_react.useState)(0);
	const [scrambleScore, setScrambleScore] = (0, import_react.useState)(0);
	const [scrambleHintShown, setScrambleHintShown] = (0, import_react.useState)(false);
	const [scrambleBoostFx, setScrambleBoostFx] = (0, import_react.useState)(false);
	const [scrambleFlash, setScrambleFlash] = (0, import_react.useState)(null);
	const [hotseatSubject, setHotseatSubject] = (0, import_react.useState)("All Subjects");
	const [hotseatQuestions, setHotseatQuestions] = (0, import_react.useState)([]);
	const [hotseatReserveQ, setHotseatReserveQ] = (0, import_react.useState)(null);
	const [hotseatRungIdx, setHotseatRungIdx] = (0, import_react.useState)(0);
	const [hotseatEliminated, setHotseatEliminated] = (0, import_react.useState)([]);
	const [hotseatPoll, setHotseatPoll] = (0, import_react.useState)(null);
	const [hotseatLifelines, setHotseatLifelines] = (0, import_react.useState)({
		fifty: true,
		poll: true,
		flip: true
	});
	const [hotseatStatus, setHotseatStatus] = (0, import_react.useState)("thinking");
	const [hotseatFeedback, setHotseatFeedback] = (0, import_react.useState)(null);
	const [summaryData, setSummaryData] = (0, import_react.useState)(null);
	const rank = (0, import_react.useMemo)(() => getScholarRank(profile.level), [profile.level]);
	const dispatchArenaReward = (0, import_react.useCallback)(async (claimKey, xpAmount, badgeId, subjectName, coinsAmount) => {
		const effectiveCoins = coinsAmount ?? Math.max(10, Math.round(xpAmount * .65));
		try {
			const res = await onAwardArenaXp(claimKey, xpAmount, badgeId, subjectName, effectiveCoins);
			if (res && typeof res === "object" && res.awarded === false) setArenaRewardNotice({
				kind: "error",
				text: "Could not save reward right now — please check your connection or reload once."
			});
			else {
				const gainedXp = (res && typeof res === "object" && typeof res.xpDelta === "number" ? res.xpDelta : xpAmount) || xpAmount;
				const gainedCoins = (res && typeof res === "object" && typeof res.coinsAwarded === "number" ? res.coinsAwarded : effectiveCoins) || effectiveCoins;
				setArenaRewardNotice({
					kind: "success",
					text: `+${gainedXp} XP & +${gainedCoins} Sphere Coins added to your Scholar profile!`
				});
			}
		} catch (err) {
			setArenaRewardNotice({
				kind: "error",
				text: err instanceof Error ? err.message : "Unable to save Arena XP right now."
			});
		}
	}, [onAwardArenaXp]);
	const toggleSound = () => {
		const next = !muted;
		setMuted(next);
		setSoundMuted(next);
		if (!next) playClickSound();
	};
	const buildFreshDeck = (0, import_react.useCallback)((basePool, subjectFilter, count) => {
		const dynamicPool = buildDynamicSyllabusQuestions(syllabi, subjectFilter);
		const matchesSubjectFilter = (q) => {
			if (!subjectFilter || subjectFilter === "All Subjects") return true;
			const target = subjectFilter.toLowerCase();
			const qSubj = (q.subject || "").toLowerCase();
			if (qSubj.includes(target) || target.includes(qSubj)) return true;
			if (target.includes("science") && [
				"physics",
				"chemistry",
				"biology"
			].some((k) => qSubj.includes(k))) return true;
			return false;
		};
		const subjectMatchedStatic = basePool.filter(matchesSubjectFilter);
		const subjectMatchedDynamic = dynamicPool.filter(matchesSubjectFilter);
		const combined = [...subjectMatchedStatic.length > 0 ? subjectMatchedStatic : basePool, ...subjectMatchedDynamic];
		const dedupedByPrompt = Array.from(new Map(combined.map((item) => [item.prompt.trim().toLowerCase(), item])).values());
		const fresh = selectFreshQuestions(dedupedByPrompt, count, sessionSeenQuestionIdsRef.current);
		fresh.forEach((q) => {
			sessionSeenQuestionIdsRef.current.add(q.id);
			sessionSeenQuestionIdsRef.current.add(q.prompt);
		});
		return fresh;
	}, [syllabi]);
	const fetchFreshAiQuestions = async (targetSubject, desiredCount = 12) => {
		const syl = syllabi.find((s) => s.subject === targetSubject) || syllabi[0];
		const allChapters = syl ? syl.units.flatMap((u) => u.chapters.map((c) => c.title)) : ["Core Concepts"];
		const cursor = aiChapterCursorRef.current;
		aiChapterCursorRef.current += 2;
		const rotatedChapters = [allChapters[cursor % allChapters.length], allChapters[(cursor + 1) % allChapters.length]].filter(Boolean);
		const avoidPrompts = Array.from(sessionSeenQuestionIdsRef.current).filter((s) => s.length > 15).slice(-24);
		const data = await postAiJson("/api/ai/generate-exam", {
			classLevel: profile.classLevel,
			board: profile.board,
			subject: targetSubject,
			chapters: rotatedChapters.length ? rotatedChapters : ["Core Concepts"],
			difficulty: "Board Standard",
			quizMode: desiredCount >= 18,
			totalMarks: desiredCount,
			questionCount: desiredCount,
			questionTypes: ["mcq", "true_false"],
			language: profile.preferredLanguage,
			avoidPrompts,
			varietySeed: `${Date.now()}_${cursor}`,
			favoriteFilmIndustry: profile.favoriteFilmIndustry,
			favoriteMovieCharacter: profile.favoriteMovieCharacter
		});
		if (!Array.isArray(data.questions) || data.questions.length === 0) throw new Error("Could not generate fresh AI questions right now. Please retry.");
		return data.questions.filter((q) => Array.isArray(q.options) && q.options.length >= 2).map((q, idx) => {
			const opts = shuffleArenaArray(q.options || ["True", "False"]);
			const uniqueId = `ai_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`;
			sessionSeenQuestionIdsRef.current.add(uniqueId);
			sessionSeenQuestionIdsRef.current.add(q.prompt);
			return {
				id: uniqueId,
				subject: targetSubject,
				prompt: q.prompt,
				options: opts,
				correctAnswer: q.correctAnswer || opts[0],
				explanation: q.markingScheme || "Review this chapter concept carefully.",
				hint: `Focus on ${q.conceptTag || targetSubject}.`,
				conceptTag: q.conceptTag || targetSubject
			};
		});
	};
	(0, import_react.useEffect)(() => {
		if (screen !== "PLAYING" || selectedMode !== "sprint") return;
		if (sprintSeconds <= 0) {
			playVictorySound();
			roundAwardedRef.current = true;
			const updatedBest = saveBestScore(sprintScore);
			setBestScore(updatedBest);
			const xpEarned = Math.min(35, 10 + Math.floor(sprintRight * 2));
			const coinsEarned = Math.max(10, Math.round(xpEarned * .65));
			dispatchArenaReward(`arena_sprint_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${sprintRight}_${Date.now()}`, xpEarned, "sharp_shooter", void 0, coinsEarned);
			setSummaryData({
				won: sprintRight >= 4,
				title: "60-Second Sprint Complete",
				subtitle: `Peak Combo Chain: x${Math.min(5, 1 + Math.floor(sprintBestCombo / 2))}`,
				score: sprintScore,
				xpEarned,
				coinsEarned,
				statLines: [
					{
						label: "Correct Calls",
						value: `${sprintRight} / ${sprintAnswered}`
					},
					{
						label: "Best Streak",
						value: `${sprintBestCombo}`
					},
					{
						label: "Rewards Earned",
						value: `+${xpEarned} XP · +${coinsEarned} Coins`
					}
				]
			});
			setScreen("ROUND_SUMMARY");
			return;
		}
		const timer = window.setInterval(() => {
			setSprintSeconds((s) => Math.max(0, s - 1));
		}, 1e3);
		return () => window.clearInterval(timer);
	}, [
		screen,
		selectedMode,
		sprintSeconds,
		sprintScore,
		sprintRight,
		sprintAnswered,
		sprintBestCombo,
		dispatchArenaReward
	]);
	(0, import_react.useEffect)(() => {
		if (screen !== "PLAYING" || selectedMode !== "memory") return;
		const timer = window.setInterval(() => {
			setMemorySeconds((s) => s + 1);
		}, 1e3);
		return () => window.clearInterval(timer);
	}, [screen, selectedMode]);
	(0, import_react.useEffect)(() => {
		if (screen !== "PLAYING" || selectedMode !== "scramble") return;
		if (scrambleSeconds <= 0) {
			const won = scrambleSolved >= 2;
			if (won) playVictorySound();
			else playWrongSound();
			roundAwardedRef.current = true;
			const updatedBest = saveBestScore(scrambleScore);
			setBestScore(updatedBest);
			const xpEarned = Math.min(40, 10 + scrambleSolved * 6);
			const coinsEarned = won ? 20 : 8;
			dispatchArenaReward(`arena_scramble_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${scrambleSolved}_${Date.now()}`, xpEarned, "speed_learner", void 0, coinsEarned);
			setSummaryData({
				won,
				title: won ? "Rocket Reached Upper Atmosphere!" : "Time Up — Countdown Ended",
				subtitle: `Unscrambled ${scrambleSolved} core STEM terms in 60 seconds.`,
				score: scrambleScore,
				xpEarned,
				coinsEarned,
				statLines: [
					{
						label: "Terms Solved",
						value: `${scrambleSolved} / 5`
					},
					{
						label: "Altitude Reached",
						value: `${scrambleSolved * 400}m`
					},
					{
						label: "Score",
						value: `${scrambleScore}`
					}
				]
			});
			setScreen("ROUND_SUMMARY");
			return;
		}
		const timer = window.setInterval(() => {
			setScrambleSeconds((s) => Math.max(0, s - 1));
		}, 1e3);
		return () => window.clearInterval(timer);
	}, [
		screen,
		selectedMode,
		scrambleSeconds,
		scrambleSolved,
		scrambleScore,
		dispatchArenaReward
	]);
	const getSelectionForSport = (0, import_react.useCallback)((sport) => {
		if (sport === "cricket") return {
			starId: cricketStar,
			teamId: cricketTeam
		};
		if (sport === "football") return {
			starId: footballStar,
			teamId: footballTeam
		};
		if (sport === "basketball") return {
			starId: bballStar,
			teamId: bballTeam
		};
		if (sport === "badminton") return {
			starId: badminStar,
			teamId: badminTeam
		};
		return {
			starId: trackStar,
			teamId: trackTeam
		};
	}, [
		cricketStar,
		cricketTeam,
		footballStar,
		footballTeam,
		bballStar,
		bballTeam,
		badminStar,
		badminTeam,
		trackStar,
		trackTeam
	]);
	const activeQuestionDifficulty = (0, import_react.useMemo)(() => {
		if (selectedMode === "boss") return getArenaDifficultyLabel(activeBoss.difficulty);
		if (selectedMode === "hotseat") return HOTSEAT_LADDER_RUNGS[Math.min(hotseatRungIdx, HOTSEAT_LADDER_RUNGS.length - 1)]?.tier || "Medium";
		if (tournamentActive && tournamentRounds[tournamentRoundIdx]) return tournamentRounds[tournamentRoundIdx].difficulty;
		return sportsDifficulty;
	}, [
		selectedMode,
		activeBoss.difficulty,
		hotseatRungIdx,
		tournamentActive,
		tournamentRounds,
		tournamentRoundIdx,
		sportsDifficulty
	]);
	const activeHotSeatQuestionId = hotseatQuestions[hotseatRungIdx]?.id || "";
	(0, import_react.useEffect)(() => {
		if (screen !== "PLAYING") return;
		if (![
			"boss",
			"cricket",
			"football",
			"track",
			"basketball",
			"badminton",
			"cinema",
			"hotseat"
		].includes(selectedMode)) return;
		const budget = getArenaQuestionSeconds(activeQuestionDifficulty);
		setQuestionTotalSeconds(budget);
		setQuestionSecondsLeft(budget);
	}, [
		screen,
		selectedMode,
		bossIndex,
		sportsIdx,
		hotseatRungIdx,
		activeHotSeatQuestionId,
		activeQuestionDifficulty
	]);
	const startBossMatch = (0, import_react.useCallback)((encounter, customQuestions, isAiRun = false) => {
		playPowerupSound();
		roundAwardedRef.current = false;
		setArenaRewardNotice(null);
		const roundQuestions = customQuestions && customQuestions.length > 0 ? customQuestions : buildFreshDeck(encounter.questions, encounter.subject, 8);
		setTournamentActive(false);
		setSelectedMode("boss");
		setBossSourceMeta({
			template: encounter,
			isAi: isAiRun
		});
		setActiveBoss({
			...encounter,
			questions: roundQuestions
		});
		setBossIndex(0);
		setHeroHp(4);
		setBossHp(100);
		setBossCombo(0);
		setBossScore(0);
		setCorrectCount(0);
		setFiftyCharges(2);
		setHintCharges(2);
		setShieldCharges(1);
		setShieldActive(false);
		setEliminatedOptions([]);
		setHintVisible(false);
		setBossFeedback(null);
		setBossFloatingText(null);
		setHitFlash("none");
		setAnimTick((t) => t + 1);
		setScreen("PLAYING");
	}, [buildFreshDeck]);
	const handleSummonAiBoss = async () => {
		setSummoningAiBoss(true);
		setAiBossError(null);
		try {
			const battleQuestions = await fetchFreshAiQuestions(aiSubject, 20);
			const customBoss = {
				id: `ai-boss-${Date.now()}`,
				bossName: `${aiSubject} Titan`,
				bossTitle: `Live 20-Question Gemini AI Encounter`,
				subject: aiSubject,
				difficulty: "Legend",
				xpReward: 50,
				coinReward: 40,
				emblemType: "omniscience",
				questions: battleQuestions
			};
			startBossMatch(customBoss, battleQuestions, true);
		} catch (err) {
			setAiBossError(err instanceof Error ? err.message : "Unable to summon AI Boss right now.");
		} finally {
			setSummoningAiBoss(false);
		}
	};
	const startSportGame = (0, import_react.useCallback)((sport, customQuestions, tournamentOverride) => {
		if (sport === "cinema") playCinemaFanfareSound();
		else playPowerupSound();
		roundAwardedRef.current = false;
		setArenaRewardNotice(null);
		if (!tournamentOverride) setTournamentActive(false);
		const needed = tournamentOverride ? tournamentOverride.count : sport === "track" ? 8 : sport === "badminton" ? 8 : sport === "football" ? 5 : 6;
		let deck;
		if (customQuestions && customQuestions.length >= needed) deck = customQuestions.slice(0, needed);
		else if (sport === "cinema") {
			const filteredCinema = cinemaGenre === "All Cinema Mix" ? CINEMA_SHOWTIME_POOL : CINEMA_SHOWTIME_POOL.filter((q) => q.industry === cinemaGenre || q.industry === "Pan-India Cinema");
			const pool = [...filteredCinema, ...CINEMA_SHOWTIME_POOL];
			const fresh = selectFreshQuestions(pool, needed, sessionSeenQuestionIdsRef.current);
			fresh.forEach((q) => {
				sessionSeenQuestionIdsRef.current.add(q.id);
				sessionSeenQuestionIdsRef.current.add(q.prompt);
			});
			const labelMap = {};
			filteredCinema.forEach((c) => {
				labelMap[c.id] = `${c.industry} · ${c.movieContext}`;
			});
			CINEMA_SHOWTIME_POOL.forEach((c) => {
				if (!labelMap[c.id]) labelMap[c.id] = `${c.industry} · ${c.movieContext}`;
			});
			setCinemaMovieLabels(labelMap);
			deck = fresh;
		} else deck = buildFreshDeck(SPORTS_KNOWLEDGE_POOL, sportsSubject === "All Subjects" ? void 0 : sportsSubject, needed);
		setSportsQuestions(deck);
		setSportsIdx(0);
		setSportsFeedback(null);
		setDoubleBoosterCharges(2);
		setDoubleBoosterActive(false);
		setSelectedMode(sport);
		if (sport === "cricket") {
			setCricketTotalBalls(needed);
			setCricketTarget(tournamentOverride ? needed * 3 + 2 : 20);
			setCricketRuns(0);
			setCricketWickets(0);
			setCricketBallsBowled(0);
			setCricketShot(4);
			setCricketBallLog([]);
			setCricketLastShotFx("idle");
		} else if (sport === "football") {
			setFootballMaxKicks(needed);
			setFootballUserGoals(0);
			setFootballRivalGoals(0);
			setFootballKickNum(0);
			setFootballZone("right");
			setFootballKeeperDive("center");
			setFootballKickLog([]);
			setFootballBallState("ready");
		} else if (sport === "basketball") {
			setBballMaxShots(needed);
			setBballScore(0);
			setBballRivalScore(0);
			setBballShotNum(0);
			setBballShotChoice(3);
			setBballArcState("ready");
			setBballShotLog([]);
		} else if (sport === "badminton") {
			setBadminTarget(tournamentOverride ? needed * 2 + 1 : 15);
			setBadminScore(0);
			setBadminRivalScore(0);
			setBadminShot(3);
			setBadminShuttleFx("ready");
		} else if (sport === "cinema") {
			setCinemaBoxOfficeCr(0);
			setCinemaReelNum(0);
			setCinemaAudienceRating(3);
		} else {
			setTrackMaxHurdles(needed);
			setTrackDistance(0);
			setTrackRival1(0);
			setTrackRival2(0);
			setTrackHurdle(0);
			setTrackStreak(0);
		}
		setScreen("PLAYING");
	}, [
		buildFreshDeck,
		cinemaGenre,
		sportsSubject
	]);
	const handleStartTournament = (0, import_react.useCallback)((sport) => {
		playPowerupSound();
		roundAwardedRef.current = false;
		setArenaRewardNotice(null);
		const sel = getSelectionForSport(sport);
		const bracket = buildTournamentBracket(sport, sel.teamId, sel.starId);
		setTournamentSport(sport);
		setTournamentRounds(bracket);
		setTournamentRoundIdx(0);
		setTournamentOutcomes([]);
		setTournamentEliminated(false);
		setTournamentChampion(false);
		setTournamentActive(true);
		setSelectedMode("tournament");
		setScreen("PLAYING");
	}, [getSelectionForSport]);
	const lastLaunchNonceRef = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		if (!initialArenaMode || initialArenaMode.nonce === lastLaunchNonceRef.current) return;
		lastLaunchNonceRef.current = initialArenaMode.nonce;
		if (initialArenaMode.mode === "tournament") handleStartTournament("cricket");
		else startBossMatch(BOSS_ENCOUNTERS[0]);
	}, [
		initialArenaMode,
		handleStartTournament,
		startBossMatch
	]);
	const handleLaunchTournamentRound = (0, import_react.useCallback)(async (useAi) => {
		const match = tournamentRounds[tournamentRoundIdx];
		if (!match) return;
		if (useAi) {
			setSummoningSportAi(tournamentSport);
			setAiBossError(null);
			const chosenSubj = sportsSubject === "All Subjects" ? profile.subjects[aiChapterCursorRef.current % Math.max(1, profile.subjects.length)] || "Science" : sportsSubject;
			try {
				const qs = await fetchFreshAiQuestions(chosenSubj, Math.max(6, match.questionsPerMatch + 2));
				startSportGame(tournamentSport, qs, { count: match.questionsPerMatch });
			} catch (err) {
				setAiBossError(err instanceof Error ? err.message : "Using fresh tournament deck.");
				startSportGame(tournamentSport, void 0, { count: match.questionsPerMatch });
			} finally {
				setSummoningSportAi(null);
			}
		} else startSportGame(tournamentSport, void 0, { count: match.questionsPerMatch });
	}, [
		tournamentRounds,
		tournamentRoundIdx,
		tournamentSport,
		sportsSubject,
		profile.subjects,
		startSportGame
	]);
	const completeTournamentMatch = (0, import_react.useCallback)((won, userScoreText, rivalScoreText) => {
		roundAwardedRef.current = true;
		const todayKey = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		const xpEarned = won ? tournamentRoundIdx >= 2 ? 60 : tournamentRoundIdx === 1 ? 30 : 25 : 20;
		const coinsEarned = won ? tournamentRoundIdx >= 2 ? 50 : tournamentRoundIdx === 1 ? 20 : 15 : 10;
		setTournamentOutcomes((prev) => [...prev.filter((o) => o.roundIndex !== tournamentRoundIdx), {
			roundIndex: tournamentRoundIdx,
			won,
			userScoreText,
			rivalScoreText,
			xpEarned,
			coinsEarned
		}]);
		if (won) {
			if (tournamentRoundIdx >= 2) {
				playVictorySound();
				setTournamentChampion(true);
				dispatchArenaReward(`arena_cup_${tournamentSport}_final_${todayKey}_${Date.now()}`, xpEarned, "sharp_shooter", void 0, coinsEarned);
			} else {
				playCrowdCheerSound();
				dispatchArenaReward(`arena_cup_${tournamentSport}_r${tournamentRoundIdx}_${todayKey}_${Date.now()}`, xpEarned, void 0, void 0, coinsEarned);
				setTournamentRoundIdx((r) => r + 1);
			}
		} else {
			playWrongSound();
			setTournamentEliminated(true);
			dispatchArenaReward(`arena_cup_try_${tournamentSport}_r${tournamentRoundIdx}_${todayKey}_${Date.now()}`, xpEarned, void 0, void 0, coinsEarned);
		}
		setSelectedMode("tournament");
		setScreen("PLAYING");
	}, [
		tournamentRoundIdx,
		tournamentSport,
		dispatchArenaReward
	]);
	const handleLaunchAiSport = async (sport) => {
		setSummoningSportAi(sport);
		setAiBossError(null);
		const chosenSubj = sportsSubject === "All Subjects" ? profile.subjects[aiChapterCursorRef.current % Math.max(1, profile.subjects.length)] || "Science" : sportsSubject;
		try {
			const qs = await fetchFreshAiQuestions(chosenSubj, 10);
			if (sport === "cinema") {
				const labelMap = {};
				qs.forEach((q) => {
					labelMap[q.id] = `${cinemaGenre === "All Cinema Mix" ? "AI Film Studio" : cinemaGenre} · Live Gemini Reel`;
				});
				setCinemaMovieLabels(labelMap);
			}
			startSportGame(sport, qs);
		} catch (err) {
			setAiBossError(err instanceof Error ? err.message : "Could not load AI questions; using fresh offline deck.");
			startSportGame(sport);
		} finally {
			setSummoningSportAi(null);
		}
	};
	const finishBossMatch = (0, import_react.useCallback)((won, finalScore, rightAnswers, totalAsked) => {
		if (won) playVictorySound();
		else playWrongSound();
		roundAwardedRef.current = true;
		const updatedBest = saveBestScore(finalScore);
		setBestScore(updatedBest);
		const xpEarned = won ? activeBoss.xpReward : Math.max(10, rightAnswers * 3);
		const coinsEarned = won ? activeBoss.coinReward ?? 30 : Math.max(8, rightAnswers * 2);
		const stars = won ? heroHp >= 4 ? 3 : heroHp >= 2 ? 2 : 1 : 0;
		if (won) setBossMastery(recordBossVictory(activeBoss.id, stars, finalScore));
		const currentBossIdx = BOSS_ENCOUNTERS.findIndex((b) => b.id === activeBoss.id);
		const nextBoss = currentBossIdx >= 0 && currentBossIdx < BOSS_ENCOUNTERS.length - 1 ? BOSS_ENCOUNTERS[currentBossIdx + 1] : BOSS_ENCOUNTERS[0];
		dispatchArenaReward(`arena_boss_${activeBoss.id}_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${Date.now()}`, xpEarned, won ? "sharp_shooter" : void 0, activeBoss.subject, coinsEarned);
		setSummaryData({
			won,
			title: won ? `${activeBoss.bossName} Defeated!` : "Retreated for Revision",
			subtitle: won ? `Victory in ${activeBoss.subject} · +${xpEarned} XP & +${coinsEarned} Coins awarded` : "You earned partial XP and revealed key concepts to review.",
			score: finalScore,
			xpEarned,
			coinsEarned,
			nextBoss: won ? nextBoss : void 0,
			statLines: [
				{
					label: "Questions Cleared",
					value: `${rightAnswers} / ${totalAsked}`
				},
				{
					label: "Battle Score",
					value: `${finalScore}`
				},
				{
					label: "Rewards Earned",
					value: `+${xpEarned} XP · +${coinsEarned} Coins`
				}
			]
		});
		setScreen("ROUND_SUMMARY");
	}, [
		activeBoss,
		heroHp,
		dispatchArenaReward
	]);
	const handleBossOptionPick = (option) => {
		if (bossFeedback) return;
		const currentQ = activeBoss.questions[bossIndex];
		if (!currentQ) return;
		const isCorrect = option.trim().toLowerCase() === currentQ.correctAnswer.trim().toLowerCase();
		const damagePerHit = Math.ceil(100 / Math.max(1, activeBoss.questions.length));
		setAnimTick((t) => t + 1);
		if (isCorrect) {
			const nextCombo = bossCombo + 1;
			const multiplier = Math.min(4, 1 + Math.floor(nextCombo / 2));
			const dmg = Math.min(bossHp, damagePerHit + (nextCombo >= 3 ? 6 : 0));
			const nextBossHp = Math.max(0, bossHp - dmg);
			const gained = 100 * multiplier;
			const nextScore = bossScore + gained;
			const nextCorrect = correctCount + 1;
			playCorrectSound(nextCombo);
			setHitFlash("good");
			setBossFloatingText(`-${dmg} HP · +${gained}`);
			setBossCombo(nextCombo);
			setBossHp(nextBossHp);
			setBossScore(nextScore);
			setCorrectCount(nextCorrect);
			setBossFeedback({
				chosen: option,
				isCorrect: true,
				message: `Critical Strike (-${dmg} Boss HP · +${gained} pts)! ${currentQ.explanation}`
			});
		} else {
			playWrongSound();
			setHitFlash("bad");
			const blocked = shieldActive;
			const nextHp = blocked ? heroHp : Math.max(0, heroHp - 1);
			setBossFloatingText(blocked ? "SHIELD BLOCKED!" : "-1 HEART HIT!");
			if (blocked) setShieldActive(false);
			else setHeroHp(nextHp);
			setBossCombo(0);
			setBossFeedback({
				chosen: option,
				isCorrect: false,
				message: blocked ? `${option === "__TIMEOUT__" ? "Time expired — " : ""}Shield absorbed the hit! Correct answer: ${currentQ.correctAnswer}. ${currentQ.explanation}` : `${option === "__TIMEOUT__" ? "Time expired! " : ""}Took 1 Heart damage! Correct answer: ${currentQ.correctAnswer}. ${currentQ.explanation}`
			});
			if (onCaptureMistake) onCaptureMistake(createMistakeVaultEntry({
				uid: profile.uid,
				subject: currentQ.subject || activeBoss.subject,
				chapter: activeBoss.bossName,
				source: "arena",
				questionPrompt: currentQ.prompt,
				studentAnswer: option === "__TIMEOUT__" ? "Timed out" : option,
				correctAnswer: currentQ.correctAnswer,
				options: currentQ.options,
				explanation: currentQ.explanation
			}));
		}
	};
	const handleBossNext = () => {
		playClickSound();
		setHitFlash("none");
		setBossFloatingText(null);
		if (heroHp <= 0 || bossHp <= 0 || bossIndex >= activeBoss.questions.length - 1) {
			const won = heroHp > 0 && (bossHp <= 0 || correctCount >= Math.ceil(activeBoss.questions.length * .5));
			finishBossMatch(won, bossScore, correctCount, bossIndex + 1);
			return;
		}
		setBossIndex((i) => i + 1);
		setEliminatedOptions([]);
		setHintVisible(false);
		setBossFeedback(null);
	};
	const useFiftyFifty = () => {
		if (fiftyCharges <= 0 || bossFeedback || eliminatedOptions.length > 0) return;
		const currentQ = activeBoss.questions[bossIndex];
		const wrongOpts = currentQ.options.filter((o) => o.trim().toLowerCase() !== currentQ.correctAnswer.trim().toLowerCase());
		if (wrongOpts.length < 2) return;
		playPowerupSound();
		setFiftyCharges((c) => c - 1);
		setEliminatedOptions(shuffleArenaArray(wrongOpts).slice(0, 2));
	};
	const useHintPower = () => {
		if (hintCharges <= 0 || hintVisible) return;
		playPowerupSound();
		setHintCharges((c) => c - 1);
		setHintVisible(true);
	};
	const useShieldPower = () => {
		if (shieldCharges <= 0 || shieldActive || bossFeedback) return;
		playPowerupSound();
		setShieldCharges((c) => c - 1);
		setShieldActive(true);
	};
	const handleCricketAnswer = (option) => {
		if (sportsFeedback) return;
		const q = sportsQuestions[sportsIdx];
		if (!q) return;
		const starProfile = findSportStar("cricket", cricketStar);
		const isCorrect = option.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
		const nextBalls = cricketBallsBowled + 1;
		setCricketBallsBowled(nextBalls);
		setAnimTick((t) => t + 1);
		if (isCorrect) {
			const scored = cricketShot * (doubleBoosterActive ? 2 : 1);
			const nextRuns = cricketRuns + scored;
			setCricketRuns(nextRuns);
			setCricketBallLog((prev) => [...prev, String(scored)]);
			setCricketLastShotFx(cricketShot === 6 ? "hit6" : cricketShot === 4 ? "hit4" : "hit2");
			if (cricketShot === 6 || doubleBoosterActive) playCrowdCheerSound();
			else playCorrectSound(cricketShot === 4 ? 2 : 1);
			setDoubleBoosterActive(false);
			setSportsFeedback({
				chosen: option,
				isCorrect: true,
				headline: `${cricketShot === 6 ? starProfile.celebrationShout : cricketShot === 4 ? `${starProfile.shortLabel} ${starProfile.signatureMove.toUpperCase()}!` : `${starProfile.shortLabel} CLEAN RUNS!`} +${scored} Runs`,
				explanation: q.explanation
			});
		} else {
			const nextWickets = cricketWickets + 1;
			setCricketWickets(nextWickets);
			setCricketBallLog((prev) => [...prev, "W"]);
			setCricketLastShotFx("out");
			setDoubleBoosterActive(false);
			playWrongSound();
			setSportsFeedback({
				chosen: option,
				isCorrect: false,
				headline: option === "__TIMEOUT__" ? `TIME UP — CLEAN BOWLED! Answer: ${q.correctAnswer}` : `WICKET DOWN! Correct answer: ${q.correctAnswer}`,
				explanation: q.explanation
			});
		}
	};
	const handleCricketNextBall = () => {
		playClickSound();
		const wonChase = cricketRuns >= cricketTarget;
		const allOut = cricketWickets >= 3;
		const overDone = cricketBallsBowled >= cricketTotalBalls || sportsIdx >= sportsQuestions.length - 1;
		if (wonChase || allOut || overDone) {
			if (tournamentActive) {
				completeTournamentMatch(wonChase, `${cricketRuns}/${cricketWickets}`, `${cricketTarget - 1} Target`);
				return;
			}
			roundAwardedRef.current = true;
			const finalScore = cricketRuns * 55 + (wonChase ? 250 : 0) + (3 - cricketWickets) * 40;
			const updatedBest = saveBestScore(finalScore);
			setBestScore(updatedBest);
			if (wonChase) playVictorySound();
			const xpEarned = wonChase ? 45 : Math.max(12, cricketRuns * 2);
			const coinsEarned = wonChase ? 30 : Math.max(10, Math.round(xpEarned * .65));
			const starProfile = findSportStar("cricket", cricketStar);
			const teamProfile = findSportTeam("cricket", cricketTeam);
			dispatchArenaReward(`arena_cricket_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${Date.now()}`, xpEarned, wonChase ? "sharp_shooter" : void 0, void 0, coinsEarned);
			setSummaryData({
				won: wonChase,
				title: wonChase ? `${teamProfile.name} Super Over Victory!` : `${teamProfile.shortCode} Innings Complete`,
				subtitle: wonChase ? `${starProfile.name} (${teamProfile.shortCode}) chased ${cricketTarget} runs in ${cricketBallsBowled} balls!` : `${starProfile.shortLabel} scored ${cricketRuns}/${cricketWickets} chasing ${cricketTarget}.`,
				score: finalScore,
				xpEarned,
				coinsEarned,
				statLines: [
					{
						label: "Final Score",
						value: `${cricketRuns}/${cricketWickets} (${cricketBallsBowled} balls)`
					},
					{
						label: "Target",
						value: `${cricketTarget} Runs`
					},
					{
						label: "Rewards Earned",
						value: `+${xpEarned} XP · +${coinsEarned} Coins`
					}
				]
			});
			setScreen("ROUND_SUMMARY");
			return;
		}
		setCricketLastShotFx("idle");
		setSportsFeedback(null);
		setSportsIdx((i) => i + 1);
	};
	const handleFootballKick = (option) => {
		if (sportsFeedback) return;
		const q = sportsQuestions[sportsIdx];
		if (!q) return;
		const starProfile = findSportStar("football", footballStar);
		const isCorrect = option.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
		const nextKick = footballKickNum + 1;
		setFootballKickNum(nextKick);
		setAnimTick((t) => t + 1);
		const zones = [
			"left",
			"center",
			"right"
		];
		if (isCorrect) {
			const otherZones = zones.filter((z) => z !== footballZone);
			const keeperJump = otherZones[Math.floor(Math.random() * otherZones.length)];
			setFootballKeeperDive(keeperJump);
			setFootballUserGoals((g) => g + 1);
			setFootballKickLog((prev) => [...prev, "goal"]);
			setFootballBallState("goal");
			playCorrectSound(3);
			setSportsFeedback({
				chosen: option,
				isCorrect: true,
				headline: `${starProfile.celebrationShout} (${footballZone.toUpperCase()} corner)`,
				explanation: q.explanation
			});
		} else {
			setFootballKeeperDive(footballZone);
			setFootballRivalGoals((g) => g + 1);
			setFootballKickLog((prev) => [...prev, "save"]);
			setFootballBallState("saved");
			playWrongSound();
			setSportsFeedback({
				chosen: option,
				isCorrect: false,
				headline: option === "__TIMEOUT__" ? `TIME UP — KEEPER SAVED! Answer: ${q.correctAnswer}` : `SAVED BY KEEPER! Rival takes a point. Answer: ${q.correctAnswer}`,
				explanation: q.explanation
			});
		}
	};
	const handleFootballNextKick = () => {
		playClickSound();
		const teamProfile = findSportTeam("football", footballTeam);
		const rivalName = tournamentActive && tournamentRounds[tournamentRoundIdx] ? tournamentRounds[tournamentRoundIdx].rivalTeam.name : "Cosmic United";
		if (footballKickNum >= footballMaxKicks || sportsIdx >= sportsQuestions.length - 1) {
			const won = footballUserGoals > footballRivalGoals;
			if (tournamentActive) {
				completeTournamentMatch(won, `${footballUserGoals} Goals`, `${footballRivalGoals} Goals`);
				return;
			}
			roundAwardedRef.current = true;
			const finalScore = footballUserGoals * 180 + (won ? 240 : 0);
			const updatedBest = saveBestScore(finalScore);
			setBestScore(updatedBest);
			if (won) playVictorySound();
			const xpEarned = won ? 45 : Math.max(15, footballUserGoals * 7);
			const coinsEarned = won ? 30 : Math.max(10, Math.round(xpEarned * .65));
			const starProfile = findSportStar("football", footballStar);
			dispatchArenaReward(`arena_football_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${Date.now()}`, xpEarned, won ? "sharp_shooter" : void 0, void 0, coinsEarned);
			setSummaryData({
				won,
				title: won ? `${teamProfile.name} Shootout Champions!` : `${teamProfile.shortCode} Shootout Complete`,
				subtitle: `Final Tally: ${starProfile.shortLabel} (${teamProfile.shortCode}) ${footballUserGoals} – ${footballRivalGoals} ${rivalName}`,
				score: finalScore,
				xpEarned,
				coinsEarned,
				statLines: [
					{
						label: "Goals Scored",
						value: `${footballUserGoals} / ${footballMaxKicks}`
					},
					{
						label: "Rival Score",
						value: `${footballRivalGoals}`
					},
					{
						label: "Rewards Earned",
						value: `+${xpEarned} XP · +${coinsEarned} Coins`
					}
				]
			});
			setScreen("ROUND_SUMMARY");
			return;
		}
		setFootballBallState("ready");
		setSportsFeedback(null);
		setSportsIdx((i) => i + 1);
	};
	const handleTrackAnswer = (option) => {
		if (sportsFeedback) return;
		const q = sportsQuestions[sportsIdx];
		if (!q) return;
		const starProfile = findSportStar("track", trackStar);
		const isCorrect = option.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
		const nextHurdle = trackHurdle + 1;
		setTrackHurdle(nextHurdle);
		setAnimTick((t) => t + 1);
		if (isCorrect) {
			const nextStreak = trackStreak + 1;
			const stepBase = tournamentActive ? 25 : 13;
			const boost = nextStreak >= 3 ? stepBase + 3 : stepBase;
			setTrackStreak(nextStreak);
			setTrackHopping(true);
			window.setTimeout(() => setTrackHopping(false), 460);
			setTrackDistance((d) => Math.min(100, d + boost));
			setTrackRival1((r) => Math.min(96, r + (tournamentActive ? 18 : 9) + Math.floor(Math.random() * 4)));
			setTrackRival2((r) => Math.min(94, r + (tournamentActive ? 16 : 8) + Math.floor(Math.random() * 5)));
			playCorrectSound(nextStreak);
			setSportsFeedback({
				chosen: option,
				isCorrect: true,
				headline: `${starProfile.celebrationShout} +${boost}m Sprint Boost (Streak ${nextStreak})`,
				explanation: q.explanation
			});
		} else {
			setTrackStreak(0);
			setTrackDistance((d) => Math.min(100, d + 6));
			setTrackRival1((r) => Math.min(100, r + (tournamentActive ? 26 : 14)));
			setTrackRival2((r) => Math.min(100, r + (tournamentActive ? 24 : 12)));
			playWrongSound();
			setSportsFeedback({
				chosen: option,
				isCorrect: false,
				headline: option === "__TIMEOUT__" ? `TIME UP — LOST STRIDE! Answer: ${q.correctAnswer}` : `CLIPPED HURDLE! Correct answer: ${q.correctAnswer}`,
				explanation: q.explanation
			});
		}
	};
	const handleTrackNextHurdle = () => {
		playClickSound();
		if (trackDistance >= 100 || trackHurdle >= trackMaxHurdles || sportsIdx >= sportsQuestions.length - 1) {
			const won = trackDistance >= trackRival1 && trackDistance >= trackRival2;
			if (tournamentActive) {
				completeTournamentMatch(won, `${trackDistance}m`, `${Math.max(trackRival1, trackRival2)}m`);
				return;
			}
			roundAwardedRef.current = true;
			const finalScore = trackDistance * 10 + (won ? 300 : 0);
			const updatedBest = saveBestScore(finalScore);
			setBestScore(updatedBest);
			if (won) playVictorySound();
			const xpEarned = won ? 45 : Math.max(15, Math.round(trackDistance * .3));
			const coinsEarned = won ? 30 : Math.max(10, Math.round(xpEarned * .65));
			const starProfile = findSportStar("track", trackStar);
			const teamProfile = findSportTeam("track", trackTeam);
			dispatchArenaReward(`arena_track_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${Date.now()}`, xpEarned, won ? "sharp_shooter" : void 0, void 0, coinsEarned);
			setSummaryData({
				won,
				title: won ? `${teamProfile.name} Gold Medal 100m Finish!` : "Track Heat Complete",
				subtitle: won ? `${starProfile.name} & Viggi crossed the finish tape first (${trackDistance}m)!` : `Distance reached: ${trackDistance}m vs Rival Lead ${Math.max(trackRival1, trackRival2)}m`,
				score: finalScore,
				xpEarned,
				coinsEarned,
				statLines: [
					{
						label: "Your Distance",
						value: `${trackDistance}m`
					},
					{
						label: "Rival Best",
						value: `${Math.max(trackRival1, trackRival2)}m`
					},
					{
						label: "Rewards Earned",
						value: `+${xpEarned} XP · +${coinsEarned} Coins`
					}
				]
			});
			setScreen("ROUND_SUMMARY");
			return;
		}
		setSportsFeedback(null);
		setSportsIdx((i) => i + 1);
	};
	const handleBasketballShot = (option) => {
		if (sportsFeedback) return;
		const q = sportsQuestions[sportsIdx];
		if (!q) return;
		const starProfile = findSportStar("basketball", bballStar);
		const isCorrect = option.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
		const nextNum = bballShotNum + 1;
		setBballShotNum(nextNum);
		setAnimTick((t) => t + 1);
		if (isCorrect) {
			const pts = bballShotChoice * (doubleBoosterActive ? 2 : 1);
			setBballScore((s) => s + pts);
			setBballShotLog((prev) => [...prev, `+${pts}`]);
			setBballArcState("swish");
			setDoubleBoosterActive(false);
			if (bballShotChoice === 3 || doubleBoosterActive) playCrowdCheerSound();
			else playCorrectSound(2);
			setSportsFeedback({
				chosen: option,
				isCorrect: true,
				headline: `${starProfile.celebrationShout} +${pts} pts Swish!`,
				explanation: q.explanation
			});
		} else {
			setBballRivalScore((s) => s + 2);
			setBballShotLog((prev) => [...prev, "0"]);
			setBballArcState("rimout");
			setDoubleBoosterActive(false);
			playWrongSound();
			setSportsFeedback({
				chosen: option,
				isCorrect: false,
				headline: option === "__TIMEOUT__" ? `SHOT CLOCK VIOLATION! Answer: ${q.correctAnswer}` : `RIMMED OUT! Correct answer: ${q.correctAnswer}`,
				explanation: q.explanation
			});
		}
	};
	const handleBasketballNext = () => {
		playClickSound();
		const starProfile = findSportStar("basketball", bballStar);
		const teamProfile = findSportTeam("basketball", bballTeam);
		if (bballShotNum >= bballMaxShots || sportsIdx >= sportsQuestions.length - 1) {
			const won = bballScore >= bballRivalScore && bballScore >= (tournamentActive ? 5 : 8);
			if (tournamentActive) {
				completeTournamentMatch(won, `${bballScore} pts`, `${bballRivalScore} pts`);
				return;
			}
			roundAwardedRef.current = true;
			const finalScore = bballScore * 90 + (won ? 240 : 0);
			const updatedBest = saveBestScore(finalScore);
			setBestScore(updatedBest);
			if (won) playVictorySound();
			const xpEarned = won ? 45 : Math.max(15, bballScore * 2);
			const coinsEarned = won ? 30 : Math.max(10, Math.round(xpEarned * .65));
			dispatchArenaReward(`arena_bball_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${Date.now()}`, xpEarned, won ? "sharp_shooter" : void 0, void 0, coinsEarned);
			setSummaryData({
				won,
				title: won ? `${teamProfile.name} Buzzer-Beater Win!` : "Shootout Complete",
				subtitle: `Final Court Score: ${starProfile.shortLabel} (${teamProfile.shortCode}) ${bballScore} – ${bballRivalScore} Nebula Hoops`,
				score: finalScore,
				xpEarned,
				coinsEarned,
				statLines: [
					{
						label: "Your Points",
						value: `${bballScore}`
					},
					{
						label: "Rival Points",
						value: `${bballRivalScore}`
					},
					{
						label: "Rewards Earned",
						value: `+${xpEarned} XP · +${coinsEarned} Coins`
					}
				]
			});
			setScreen("ROUND_SUMMARY");
			return;
		}
		setBballArcState("ready");
		setSportsFeedback(null);
		setSportsIdx((i) => i + 1);
	};
	const handleBadmintonRally = (option) => {
		if (sportsFeedback) return;
		const q = sportsQuestions[sportsIdx];
		if (!q) return;
		const starProfile = findSportStar("badminton", badminStar);
		const isCorrect = option.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
		setAnimTick((t) => t + 1);
		if (isCorrect) {
			const pts = badminShot * (doubleBoosterActive ? 2 : 1);
			setBadminScore((s) => Math.min(badminTarget, s + pts));
			setBadminShuttleFx("winner");
			setDoubleBoosterActive(false);
			if (badminShot >= 4 || doubleBoosterActive) playCrowdCheerSound();
			else playCorrectSound(3);
			setSportsFeedback({
				chosen: option,
				isCorrect: true,
				headline: `${starProfile.celebrationShout} +${pts} Court Points`,
				explanation: q.explanation
			});
		} else {
			setBadminRivalScore((s) => Math.min(badminTarget, s + 3));
			setBadminShuttleFx("fault");
			setDoubleBoosterActive(false);
			playWrongSound();
			setSportsFeedback({
				chosen: option,
				isCorrect: false,
				headline: option === "__TIMEOUT__" ? `TIME UP — FAULT! Answer: ${q.correctAnswer}` : `NET FAULT! Rival scores 3 pts. Answer: ${q.correctAnswer}`,
				explanation: q.explanation
			});
		}
	};
	const handleBadmintonNext = () => {
		playClickSound();
		const starProfile = findSportStar("badminton", badminStar);
		const teamProfile = findSportTeam("badminton", badminTeam);
		if (badminScore >= badminTarget || badminRivalScore >= badminTarget || sportsIdx >= sportsQuestions.length - 1) {
			const won = badminScore >= badminRivalScore;
			if (tournamentActive) {
				completeTournamentMatch(won, `${badminScore} pts`, `${badminRivalScore} pts`);
				return;
			}
			roundAwardedRef.current = true;
			const finalScore = badminScore * 85 + (won ? 260 : 0);
			const updatedBest = saveBestScore(finalScore);
			setBestScore(updatedBest);
			if (won) playVictorySound();
			const xpEarned = won ? 45 : Math.max(15, badminScore * 2);
			const coinsEarned = won ? 30 : Math.max(10, Math.round(xpEarned * .65));
			dispatchArenaReward(`arena_badminton_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${Date.now()}`, xpEarned, won ? "sharp_shooter" : void 0, void 0, coinsEarned);
			setSummaryData({
				won,
				title: won ? `${teamProfile.name} Badminton Champion!` : "Match Complete",
				subtitle: `Set Score: ${starProfile.shortLabel} (${teamProfile.shortCode}) ${badminScore} – ${badminRivalScore} Cosmic Shuttler`,
				score: finalScore,
				xpEarned,
				coinsEarned,
				statLines: [
					{
						label: "Your Points",
						value: `${badminScore} / ${badminTarget}`
					},
					{
						label: "Opponent",
						value: `${badminRivalScore}`
					},
					{
						label: "Rewards Earned",
						value: `+${xpEarned} XP · +${coinsEarned} Coins`
					}
				]
			});
			setScreen("ROUND_SUMMARY");
			return;
		}
		setBadminShuttleFx("ready");
		setSportsFeedback(null);
		setSportsIdx((i) => i + 1);
	};
	const handleCinemaAnswer = (option) => {
		if (sportsFeedback) return;
		const q = sportsQuestions[sportsIdx];
		if (!q) return;
		const isCorrect = option.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
		const nextReel = cinemaReelNum + 1;
		setCinemaReelNum(nextReel);
		if (isCorrect) {
			const gainedCr = doubleBoosterActive ? 45 : 25;
			setCinemaBoxOfficeCr((c) => c + gainedCr);
			setCinemaAudienceRating((r) => Math.min(5, +(r + .4).toFixed(1)));
			setDoubleBoosterActive(false);
			playCrowdCheerSound();
			setSportsFeedback({
				chosen: option,
				isCorrect: true,
				headline: `HOUSEFULL HIT! +₹${gainedCr} Cr Box Office!`,
				explanation: q.explanation
			});
		} else {
			setCinemaAudienceRating((r) => Math.max(1, +(r - .5).toFixed(1)));
			setDoubleBoosterActive(false);
			playWrongSound();
			setSportsFeedback({
				chosen: option,
				isCorrect: false,
				headline: option === "__TIMEOUT__" ? `REEL TIME UP! Correct answer: ${q.correctAnswer}` : `CRITICS PAUSED SCENE! Correct answer: ${q.correctAnswer}`,
				explanation: q.explanation
			});
		}
	};
	const handleCinemaNextReel = () => {
		playClickSound();
		if (cinemaReelNum >= cinemaTotalReels || sportsIdx >= sportsQuestions.length - 1) {
			const won = cinemaBoxOfficeCr >= cinemaTargetCr;
			roundAwardedRef.current = true;
			const finalScore = cinemaBoxOfficeCr * 12 + Math.round(cinemaAudienceRating * 80);
			const updatedBest = saveBestScore(finalScore);
			setBestScore(updatedBest);
			if (won) playCinemaFanfareSound();
			const xpEarned = won ? 50 : Math.max(15, Math.round(cinemaBoxOfficeCr / 3));
			const coinsEarned = won ? 35 : Math.max(10, Math.round(xpEarned * .65));
			dispatchArenaReward(`arena_cinema_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${Date.now()}`, xpEarned, won ? "deep_thinker" : void 0, void 0, coinsEarned);
			setSummaryData({
				won,
				title: won ? "All-Time Blockbuster Premiere!" : "Box Office Screening Complete",
				subtitle: won ? `Collected ₹${cinemaBoxOfficeCr} Cr across ${cinemaGenre} reels with ${cinemaAudienceRating}★ reviews!` : `Box Office reached ₹${cinemaBoxOfficeCr} Cr (Target: ₹${cinemaTargetCr} Cr).`,
				score: finalScore,
				xpEarned,
				coinsEarned,
				statLines: [
					{
						label: "Box Office",
						value: `₹${cinemaBoxOfficeCr} Cr`
					},
					{
						label: "Audience Rating",
						value: `${cinemaAudienceRating} ★ / 5`
					},
					{
						label: "Rewards Earned",
						value: `+${xpEarned} XP · +${coinsEarned} Coins`
					}
				]
			});
			setScreen("ROUND_SUMMARY");
			return;
		}
		setSportsFeedback(null);
		setSportsIdx((i) => i + 1);
	};
	const questionTimeoutHandlerRef = (0, import_react.useRef)(() => {});
	questionTimeoutHandlerRef.current = () => {
		if (selectedMode === "boss") handleBossOptionPick("__TIMEOUT__");
		else if (selectedMode === "hotseat") handleHotSeatPick("__TIMEOUT__");
		else if (selectedMode === "cricket") handleCricketAnswer("__TIMEOUT__");
		else if (selectedMode === "football") handleFootballKick("__TIMEOUT__");
		else if (selectedMode === "track") handleTrackAnswer("__TIMEOUT__");
		else if (selectedMode === "basketball") handleBasketballShot("__TIMEOUT__");
		else if (selectedMode === "badminton") handleBadmintonRally("__TIMEOUT__");
		else if (selectedMode === "cinema") handleCinemaAnswer("__TIMEOUT__");
	};
	(0, import_react.useEffect)(() => {
		if (screen !== "PLAYING") return;
		if (![
			"boss",
			"cricket",
			"football",
			"track",
			"basketball",
			"badminton",
			"cinema",
			"hotseat"
		].includes(selectedMode)) return;
		if (selectedMode === "boss" && bossFeedback) return;
		if (selectedMode === "hotseat" && hotseatFeedback) return;
		if (selectedMode !== "boss" && selectedMode !== "hotseat" && sportsFeedback) return;
		if (questionSecondsLeft <= 0) {
			questionTimeoutHandlerRef.current();
			return;
		}
		const timer = window.setInterval(() => {
			setQuestionSecondsLeft((s) => Math.max(0, s - 1));
		}, 1e3);
		return () => window.clearInterval(timer);
	}, [
		screen,
		selectedMode,
		bossFeedback,
		hotseatFeedback,
		sportsFeedback,
		questionSecondsLeft
	]);
	const activateDoubleBooster = () => {
		if (doubleBoosterCharges <= 0 || doubleBoosterActive || sportsFeedback) return;
		playPowerupSound();
		setDoubleBoosterCharges((c) => c - 1);
		setDoubleBoosterActive(true);
	};
	const startSprintGame = (0, import_react.useCallback)(() => {
		playPowerupSound();
		roundAwardedRef.current = false;
		setArenaRewardNotice(null);
		setSelectedMode("sprint");
		const unseen = shuffleArenaArray(SPRINT_STATEMENTS.filter((s) => !sessionSeenSprintIdsRef.current.has(s.id)));
		let ordered = unseen;
		if (unseen.length < 10) {
			sessionSeenSprintIdsRef.current.clear();
			ordered = [...unseen, ...shuffleArenaArray(SPRINT_STATEMENTS.filter((s) => !unseen.some((u) => u.id === s.id)))];
		} else {
			const rest = shuffleArenaArray(SPRINT_STATEMENTS.filter((s) => !unseen.some((u) => u.id === s.id)));
			ordered = [...unseen, ...rest];
		}
		setSprintDeck(ordered);
		setSprintIdx(0);
		setSprintSeconds(60);
		setSprintScore(0);
		setSprintCombo(0);
		setSprintBestCombo(0);
		setSprintAnswered(0);
		setSprintRight(0);
		setSprintFlash(null);
		setScreen("PLAYING");
	}, []);
	const answerSprint = (0, import_react.useCallback)((guessTrue) => {
		if (screen !== "PLAYING" || selectedMode !== "sprint") return;
		const card = sprintDeck[sprintIdx % sprintDeck.length];
		if (!card) return;
		sessionSeenSprintIdsRef.current.add(card.id);
		const ok = card.isTrue === guessTrue;
		setSprintAnswered((n) => n + 1);
		if (ok) {
			const nextCombo = sprintCombo + 1;
			const mult = Math.min(5, 1 + Math.floor(nextCombo / 2));
			playCorrectSound(nextCombo);
			setSprintCombo(nextCombo);
			setSprintBestCombo((b) => Math.max(b, nextCombo));
			setSprintRight((r) => r + 1);
			setSprintScore((s) => s + 80 * mult);
			setSprintFlash({
				ok: true,
				reason: `+${80 * mult} pts! ${card.reason}`
			});
		} else {
			playWrongSound();
			setSprintCombo(0);
			setSprintFlash({
				ok: false,
				reason: card.reason
			});
		}
		setSprintIdx((i) => i + 1);
	}, [
		screen,
		selectedMode,
		sprintDeck,
		sprintIdx,
		sprintCombo
	]);
	(0, import_react.useEffect)(() => {
		if (screen !== "PLAYING" || selectedMode !== "sprint") return;
		const onKey = (e) => {
			if (e.key === "1" || e.key === "ArrowLeft") {
				e.preventDefault();
				answerSprint(true);
			} else if (e.key === "2" || e.key === "ArrowRight") {
				e.preventDefault();
				answerSprint(false);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		screen,
		selectedMode,
		answerSprint
	]);
	const startMemoryGame = (0, import_react.useCallback)((deck) => {
		playPowerupSound();
		roundAwardedRef.current = false;
		setArenaRewardNotice(null);
		setSelectedMode("memory");
		setSelectedMemoryDeck(deck);
		const unseenPairs = shuffleArenaArray(deck.pairs.filter((p) => !sessionSeenMemoryPairIdsRef.current.has(`${deck.id}_${p.id}`)));
		const seenPairs = shuffleArenaArray(deck.pairs.filter((p) => sessionSeenMemoryPairIdsRef.current.has(`${deck.id}_${p.id}`)));
		const chosenPairs = [...unseenPairs, ...seenPairs].slice(0, 6);
		if (unseenPairs.length < 4) deck.pairs.forEach((p) => sessionSeenMemoryPairIdsRef.current.delete(`${deck.id}_${p.id}`));
		chosenPairs.forEach((p) => sessionSeenMemoryPairIdsRef.current.add(`${deck.id}_${p.id}`));
		const rawTiles = chosenPairs.flatMap((pair) => [{
			uid: `${pair.id}_t`,
			pairId: pair.id,
			text: pair.term,
			kind: "term",
			matched: false
		}, {
			uid: `${pair.id}_m`,
			pairId: pair.id,
			text: pair.match,
			kind: "match",
			matched: false
		}]);
		setMemoryCards(shuffleArenaArray(rawTiles));
		setFlippedIndices([]);
		setMemoryMoves(0);
		setMemorySeconds(0);
		setMemoryLocked(false);
		setScreen("PLAYING");
	}, []);
	const handleMemoryFlip = (idx) => {
		if (memoryLocked || flippedIndices.includes(idx) || memoryCards[idx]?.matched) return;
		playClickSound();
		const nextFlipped = [...flippedIndices, idx];
		setFlippedIndices(nextFlipped);
		if (nextFlipped.length === 2) {
			const [firstIdx, secondIdx] = nextFlipped;
			const firstCard = memoryCards[firstIdx];
			const secondCard = memoryCards[secondIdx];
			const nextMoves = memoryMoves + 1;
			setMemoryMoves(nextMoves);
			if (firstCard && secondCard && firstCard.pairId === secondCard.pairId) {
				playCorrectSound(2);
				const updated = memoryCards.map((c, i) => i === firstIdx || i === secondIdx ? {
					...c,
					matched: true
				} : c);
				setMemoryCards(updated);
				setFlippedIndices([]);
				if (updated.every((c) => c.matched)) {
					playVictorySound();
					roundAwardedRef.current = true;
					const memScore = Math.max(200, 1200 - nextMoves * 40 - memorySeconds * 4);
					const updatedBest = saveBestScore(memScore);
					setBestScore(updatedBest);
					const xpEarned = 30;
					const coinsEarned = 20;
					dispatchArenaReward(`arena_mem_${selectedMemoryDeck.id}_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${Date.now()}`, xpEarned, "deep_thinker", selectedMemoryDeck.subject, coinsEarned);
					setSummaryData({
						won: true,
						title: `${selectedMemoryDeck.title} Cleared!`,
						subtitle: `Matched all 6 fresh formula pairs in ${nextMoves} moves (${memorySeconds}s)`,
						score: memScore,
						xpEarned,
						coinsEarned,
						statLines: [
							{
								label: "Total Moves",
								value: `${nextMoves}`
							},
							{
								label: "Time Taken",
								value: `${memorySeconds}s`
							},
							{
								label: "Rewards Earned",
								value: `+${xpEarned} XP · +${coinsEarned} Coins`
							}
						]
					});
					setScreen("ROUND_SUMMARY");
				}
			} else {
				setMemoryLocked(true);
				window.setTimeout(() => {
					setFlippedIndices([]);
					setMemoryLocked(false);
				}, 650);
			}
		}
	};
	const startVaultGame = (0, import_react.useCallback)(() => {
		playPowerupSound();
		roundAwardedRef.current = false;
		setArenaRewardNotice(null);
		const picked = shuffleArenaArray(VAULT_CLUES_BANK).slice(0, 4);
		setSelectedMode("vault");
		setVaultClues(picked);
		setVaultDigits([
			null,
			null,
			null,
			null
		]);
		setVaultDialIdx(0);
		setVaultStrikes(0);
		setVaultHintVisible(false);
		setVaultFeedback(null);
		setScreen("PLAYING");
	}, []);
	const handleVaultDigitPick = (digit) => {
		const clue = vaultClues[vaultDialIdx];
		if (!clue) return;
		if (digit === clue.digit) {
			const nextDigits = [...vaultDigits];
			nextDigits[vaultDialIdx] = digit;
			setVaultDigits(nextDigits);
			setVaultHintVisible(false);
			if (vaultDialIdx === 3) {
				playVaultUnlockSound();
				roundAwardedRef.current = true;
				const scoreEarned = Math.max(450, 950 - vaultStrikes * 150);
				const updatedBest = saveBestScore(scoreEarned);
				setBestScore(updatedBest);
				const xpEarned = 35;
				const coinsEarned = 25;
				dispatchArenaReward(`arena_vault_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${Date.now()}`, xpEarned, "deep_thinker", clue.subject, coinsEarned);
				setSummaryData({
					won: true,
					title: "Titanium Study Vault Cracked!",
					subtitle: `Unlocked all 4 security dials with ${vaultStrikes} alarm strike${vaultStrikes === 1 ? "" : "s"}.`,
					score: scoreEarned,
					xpEarned,
					coinsEarned,
					statLines: [
						{
							label: "Vault Code",
							value: nextDigits.join(" - ")
						},
						{
							label: "Alarm Strikes",
							value: `${vaultStrikes} / 3`
						},
						{
							label: "Vault Score",
							value: `${scoreEarned}`
						}
					]
				});
				setScreen("ROUND_SUMMARY");
			} else {
				playVaultDialSound();
				setVaultFeedback({
					ok: true,
					text: `Dial ${vaultDialIdx + 1} unlocked (${digit})! ${clue.explanation}`
				});
				setVaultDialIdx((i) => i + 1);
			}
		} else {
			playWrongSound();
			const nextStrikes = vaultStrikes + 1;
			setVaultStrikes(nextStrikes);
			if (nextStrikes >= 3) {
				roundAwardedRef.current = true;
				const solvedCount = vaultDigits.filter((d) => d !== null).length;
				const partialXp = 10;
				const partialCoins = 5;
				dispatchArenaReward(`arena_vault_try_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${Date.now()}`, partialXp, void 0, clue.subject, partialCoins);
				setSummaryData({
					won: false,
					title: "Vault Security Alarm Triggered",
					subtitle: `You cracked ${solvedCount} of 4 dials cleanly before 3 strikes.`,
					score: solvedCount * 150,
					xpEarned: partialXp,
					coinsEarned: partialCoins,
					statLines: [
						{
							label: "Dials Cracked",
							value: `${solvedCount} / 4`
						},
						{
							label: "Alarm Strikes",
							value: "3 / 3"
						},
						{
							label: "Last Clue Answer",
							value: String(clue.digit)
						}
					]
				});
				setScreen("ROUND_SUMMARY");
			} else setVaultFeedback({
				ok: false,
				text: `Digit ${digit} jammed the tumbler! Try using the Concept Hint (${3 - nextStrikes} tries left).`
			});
		}
	};
	const prepareScrambleTiles = (word) => {
		const chars = word.toUpperCase().split("");
		let shuffled = shuffleArenaArray(chars);
		if (shuffled.join("") === chars.join("") && chars.length > 1) shuffled = [...chars.slice(1), chars[0]];
		setScramblePoolTiles(shuffled.map((ch, i) => ({
			uid: `${word}_${i}_${Math.random().toString(36).slice(2, 5)}`,
			char: ch,
			used: false
		})));
		setScramblePickedTiles([]);
		setScrambleHintShown(false);
	};
	const startScrambleGame = (0, import_react.useCallback)(() => {
		playPowerupSound();
		roundAwardedRef.current = false;
		setArenaRewardNotice(null);
		const deck = shuffleArenaArray(SCRAMBLE_TERMS_BANK);
		setSelectedMode("scramble");
		setScrambleDeck(deck);
		setScrambleIdx(0);
		setScrambleSeconds(60);
		setScrambleSolved(0);
		setScrambleCombo(0);
		setScrambleScore(0);
		setScrambleBoostFx(false);
		setScrambleFlash(null);
		if (deck[0]) prepareScrambleTiles(deck[0].answer);
		setScreen("PLAYING");
	}, []);
	const handleScrambleTapTile = (tileIdx) => {
		const tile = scramblePoolTiles[tileIdx];
		const currentItem = scrambleDeck[scrambleIdx % Math.max(1, scrambleDeck.length)];
		if (!tile || tile.used || !currentItem) return;
		playClickSound();
		const updatedPool = scramblePoolTiles.map((t, i) => i === tileIdx ? {
			...t,
			used: true
		} : t);
		const nextPicked = [...scramblePickedTiles, {
			uid: tile.uid,
			char: tile.char
		}];
		setScramblePoolTiles(updatedPool);
		setScramblePickedTiles(nextPicked);
		const assembled = nextPicked.map((p) => p.char).join("");
		const target = currentItem.answer.toUpperCase();
		if (assembled.length === target.length) {
			if (assembled === target) {
				const nextCombo = scrambleCombo + 1;
				const nextSolved = scrambleSolved + 1;
				const gained = 160 + nextCombo * 40;
				const nextScore = scrambleScore + gained;
				playCorrectSound(nextCombo);
				setScrambleCombo(nextCombo);
				setScrambleSolved(nextSolved);
				setScrambleScore(nextScore);
				setScrambleBoostFx(true);
				window.setTimeout(() => setScrambleBoostFx(false), 550);
				setScrambleFlash({
					ok: true,
					text: `Thrusters Fired! "${target}" unlocked (+${gained} pts)`
				});
				if (nextSolved >= 5) {
					playVictorySound();
					roundAwardedRef.current = true;
					const totalScore = nextScore + scrambleSeconds * 10;
					const updatedBest = saveBestScore(totalScore);
					setBestScore(updatedBest);
					const xpEarned = 40;
					const coinsEarned = 30;
					dispatchArenaReward(`arena_scramble_orb_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${Date.now()}`, xpEarned, "speed_learner", currentItem.subject, coinsEarned);
					setSummaryData({
						won: true,
						title: "Rocket Launched Into Full Orbit!",
						subtitle: `Unscrambled all 5 STEM terms with ${scrambleSeconds}s left on the countdown clock!`,
						score: totalScore,
						xpEarned,
						coinsEarned,
						statLines: [
							{
								label: "Orbit Altitude",
								value: "2000m (Max)"
							},
							{
								label: "Time Remaining",
								value: `${scrambleSeconds}s`
							},
							{
								label: "Final Score",
								value: `${totalScore}`
							}
						]
					});
					setScreen("ROUND_SUMMARY");
					return;
				}
				const nextIdx = scrambleIdx + 1;
				const nextWord = scrambleDeck[nextIdx % scrambleDeck.length];
				setScrambleIdx(nextIdx);
				if (nextWord) prepareScrambleTiles(nextWord.answer);
			} else {
				playWrongSound();
				setScrambleCombo(0);
				setScrambleFlash({
					ok: false,
					text: `"${assembled}" didn't match — tiles reset! Use Hint if stuck.`
				});
				prepareScrambleTiles(target);
			}
		}
	};
	const handleScrambleUndoSlot = (slotIdx) => {
		const removed = scramblePickedTiles[slotIdx];
		if (!removed) return;
		playClickSound();
		setScramblePickedTiles((prev) => prev.filter((_, i) => i !== slotIdx));
		setScramblePoolTiles((prev) => prev.map((t) => t.uid === removed.uid ? {
			...t,
			used: false
		} : t));
	};
	const handleScrambleSkip = () => {
		playClickSound();
		setScrambleCombo(0);
		const nextIdx = scrambleIdx + 1;
		const nextItem = scrambleDeck[nextIdx % Math.max(1, scrambleDeck.length)];
		setScrambleIdx(nextIdx);
		setScrambleFlash({
			ok: false,
			text: "Skipped to next rocket term."
		});
		if (nextItem) prepareScrambleTiles(nextItem.answer);
	};
	const startHotSeatGame = (0, import_react.useCallback)(() => {
		playPowerupSound();
		roundAwardedRef.current = false;
		setArenaRewardNotice(null);
		const combinedBase = [...SPORTS_KNOWLEDGE_POOL, ...BOSS_ENCOUNTERS.flatMap((b) => b.questions)];
		const deck = buildFreshDeck(combinedBase, hotseatSubject, 9);
		setSelectedMode("hotseat");
		setHotseatQuestions(deck.slice(0, 8));
		setHotseatReserveQ(deck[8] || deck[0] || null);
		setHotseatRungIdx(0);
		setHotseatEliminated([]);
		setHotseatPoll(null);
		setHotseatLifelines({
			fifty: true,
			poll: true,
			flip: true
		});
		setHotseatStatus("thinking");
		setHotseatFeedback(null);
		setScreen("PLAYING");
	}, [buildFreshDeck, hotseatSubject]);
	const finishHotSeatRun = (0, import_react.useCallback)((clearedRungs, outcome) => {
		roundAwardedRef.current = true;
		const rungMeta = clearedRungs > 0 ? HOTSEAT_LADDER_RUNGS[clearedRungs - 1] : null;
		const safeMeta = HOTSEAT_LADDER_RUNGS[3];
		let xpEarned = 0;
		let coinsEarned = 0;
		let finalPts = "0";
		if (outcome === "won") {
			xpEarned = HOTSEAT_LADDER_RUNGS[HOTSEAT_LADDER_RUNGS.length - 1].xpTotal;
			coinsEarned = HOTSEAT_LADDER_RUNGS[HOTSEAT_LADDER_RUNGS.length - 1].coinsTotal;
			finalPts = "1,00,000";
		} else if (outcome === "walked" && rungMeta) {
			xpEarned = rungMeta.xpTotal;
			coinsEarned = rungMeta.coinsTotal;
			finalPts = rungMeta.ptsLabel;
		} else if (clearedRungs >= 4) {
			xpEarned = safeMeta.xpTotal;
			coinsEarned = safeMeta.coinsTotal;
			finalPts = safeMeta.ptsLabel;
		} else if (clearedRungs > 0) {
			xpEarned = Math.min(18, 6 + clearedRungs * 4);
			coinsEarned = Math.max(6, Math.round(xpEarned * .65));
			finalPts = rungMeta?.ptsLabel || "0";
		}
		const numericScore = clearedRungs * 150 + (outcome === "won" ? 400 : 0);
		const updatedBest = saveBestScore(numericScore);
		setBestScore(updatedBest);
		if (xpEarned > 0) dispatchArenaReward(`arena_hotseat_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${clearedRungs}_${Date.now()}`, xpEarned, outcome === "won" ? "deep_thinker" : void 0, hotseatSubject !== "All Subjects" ? hotseatSubject : void 0, coinsEarned);
		setSummaryData({
			won: outcome === "won" || outcome === "walked" || clearedRungs >= 4,
			title: outcome === "won" ? "Grand Scholar Crown Won! (1,00,000 Pts)" : outcome === "walked" ? `Smart Banked Exit at ${finalPts} Pts!` : clearedRungs >= 4 ? "Safe Haven Reached — 10,000 Pts Banked!" : "Hot-Seat Challenge Complete",
			subtitle: outcome === "won" ? "You conquered all 8 rungs of the Millionaire Knowledge Ladder!" : outcome === "walked" ? `You safely locked in ${clearedRungs}/8 rungs and banked your winnings.` : clearedRungs >= 4 ? "Your Q4 Safe Haven milestone protected your XP and Sphere Coins!" : `Solved ${clearedRungs} of 8 rungs — reach Q4 to lock the Safe Haven floor!`,
			score: numericScore,
			xpEarned,
			coinsEarned,
			statLines: [
				{
					label: "Rungs Cleared",
					value: `${clearedRungs} / 8`
				},
				{
					label: "Banked Prize",
					value: `${finalPts} Pts`
				},
				{
					label: "Rewards Earned",
					value: xpEarned > 0 ? `+${xpEarned} XP · +${coinsEarned} Coins` : "0 XP"
				}
			]
		});
		setScreen("ROUND_SUMMARY");
	}, [dispatchArenaReward, hotseatSubject]);
	const currentHotSeatQ = hotseatQuestions[hotseatRungIdx];
	const handleHotSeatPick = (chosen) => {
		if (!currentHotSeatQ || hotseatFeedback) return;
		const isTimeout = chosen === "__TIMEOUT__";
		const isCorrect = !isTimeout && chosen === currentHotSeatQ.correctAnswer;
		setAnimTick((t) => t + 1);
		if (isCorrect) {
			if (hotseatRungIdx >= 3) playCrowdCheerSound();
			else playCorrectSound(hotseatRungIdx + 1);
			setHotseatStatus(hotseatRungIdx >= HOTSEAT_LADDER_RUNGS.length - 1 ? "won" : "locked_good");
			setHotseatFeedback({
				chosen,
				isCorrect: true,
				message: `Locked In Correct! ${HOTSEAT_LADDER_RUNGS[hotseatRungIdx]?.ptsLabel || ""} Knowledge Points secured! ${currentHotSeatQ.explanation}`
			});
		} else {
			playWrongSound();
			setHotseatStatus("locked_bad");
			if (!isTimeout && onCaptureMistake) onCaptureMistake(createMistakeVaultEntry({
				uid: profile.uid,
				subject: currentHotSeatQ.subject || "Science",
				chapter: currentHotSeatQ.conceptTag || "Hot-Seat Ladder",
				questionPrompt: currentHotSeatQ.prompt,
				studentAnswer: chosen,
				correctAnswer: currentHotSeatQ.correctAnswer,
				options: currentHotSeatQ.options,
				explanation: currentHotSeatQ.explanation,
				source: "arena"
			}));
			setHotseatFeedback({
				chosen: isTimeout ? "(Time Expired)" : chosen,
				isCorrect: false,
				message: `${isTimeout ? "Time Up! " : ""}Correct answer: "${currentHotSeatQ.correctAnswer}". ${currentHotSeatQ.explanation}`
			});
		}
	};
	const handleHotSeatNext = () => {
		if (!hotseatFeedback) return;
		playClickSound();
		if (hotseatFeedback.isCorrect) {
			const cleared = hotseatRungIdx + 1;
			if (cleared >= HOTSEAT_LADDER_RUNGS.length) {
				playVictorySound();
				finishHotSeatRun(HOTSEAT_LADDER_RUNGS.length, "won");
				return;
			}
			setHotseatFeedback(null);
			setHotseatEliminated([]);
			setHotseatPoll(null);
			setHotseatStatus("thinking");
			setHotseatRungIdx(cleared);
		} else finishHotSeatRun(hotseatRungIdx, "missed");
	};
	const handleHotSeatWalkAway = () => {
		if (hotseatRungIdx <= 0 || hotseatFeedback) return;
		playVictorySound();
		finishHotSeatRun(hotseatRungIdx, "walked");
	};
	const useHotSeatFifty = () => {
		if (!hotseatLifelines.fifty || !currentHotSeatQ || hotseatFeedback) return;
		playPowerupSound();
		const wrongs = shuffleArenaArray(currentHotSeatQ.options.filter((o) => o !== currentHotSeatQ.correctAnswer)).slice(0, 2);
		setHotseatEliminated(wrongs);
		setHotseatLifelines((l) => ({
			...l,
			fifty: false
		}));
	};
	const useHotSeatPoll = () => {
		if (!hotseatLifelines.poll || !currentHotSeatQ || hotseatFeedback) return;
		playPowerupSound();
		const activeOpts = currentHotSeatQ.options.filter((o) => !hotseatEliminated.includes(o));
		const correctPct = 58 + (hotseatRungIdx < 4 ? 14 : 6);
		let remaining = 100 - correctPct;
		const wrongOpts = activeOpts.filter((o) => o !== currentHotSeatQ.correctAnswer);
		const pollRows = activeOpts.map((opt) => {
			if (opt === currentHotSeatQ.correctAnswer) return {
				option: opt,
				pct: correctPct
			};
			const share = opt === wrongOpts[wrongOpts.length - 1] ? remaining : Math.max(4, Math.floor(remaining / Math.max(1, wrongOpts.length)));
			remaining = Math.max(0, remaining - share);
			return {
				option: opt,
				pct: share
			};
		});
		setHotseatPoll(pollRows);
		setHotseatLifelines((l) => ({
			...l,
			poll: false
		}));
	};
	const useHotSeatFlip = () => {
		if (!hotseatLifelines.flip || !hotseatReserveQ || hotseatFeedback) return;
		playPowerupSound();
		setHotseatQuestions((prev) => prev.map((q, idx) => idx === hotseatRungIdx ? hotseatReserveQ : q));
		setHotseatReserveQ(null);
		setHotseatEliminated([]);
		setHotseatPoll(null);
		setHotseatLifelines((l) => ({
			...l,
			flip: false
		}));
	};
	const currentBossQ = activeBoss.questions[bossIndex];
	const currentSprintCard = sprintDeck[sprintIdx % sprintDeck.length];
	const currentSportQ = sportsQuestions[sportsIdx];
	const currentVaultClue = vaultClues[vaultDialIdx];
	const currentScrambleItem = scrambleDeck[scrambleIdx % Math.max(1, scrambleDeck.length)];
	(0, import_react.useEffect)(() => {
		if (screen !== "PLAYING" || selectedMode === "sprint" || selectedMode === "memory" || selectedMode === "scramble") return;
		const onKeyDown = (e) => {
			const target = e.target;
			if (target && [
				"INPUT",
				"TEXTAREA",
				"SELECT"
			].includes(target.tagName)) return;
			if (selectedMode === "vault" && currentVaultClue) {
				if (e.key >= "0" && e.key <= "9") {
					e.preventDefault();
					handleVaultDigitPick(Number(e.key));
				}
				return;
			}
			if (selectedMode === "boss" && currentBossQ) {
				if (e.key >= "1" && e.key <= "4" && !bossFeedback) {
					const opt = currentBossQ.options[Number(e.key) - 1];
					if (opt && !eliminatedOptions.includes(opt)) {
						e.preventDefault();
						handleBossOptionPick(opt);
					}
				} else if (e.key === "Enter" && bossFeedback) {
					e.preventDefault();
					handleBossNext();
				}
				return;
			}
			if (selectedMode === "hotseat" && currentHotSeatQ) {
				if (e.key >= "1" && e.key <= "4" && !hotseatFeedback) {
					const opt = currentHotSeatQ.options[Number(e.key) - 1];
					if (opt && !hotseatEliminated.includes(opt)) {
						e.preventDefault();
						handleHotSeatPick(opt);
					}
				} else if (e.key === "Enter" && hotseatFeedback) {
					e.preventDefault();
					handleHotSeatNext();
				}
				return;
			}
			if (!currentSportQ) return;
			if (e.key >= "1" && e.key <= "4" && !sportsFeedback) {
				const opt = currentSportQ.options[Number(e.key) - 1];
				if (!opt) return;
				e.preventDefault();
				if (selectedMode === "cricket") handleCricketAnswer(opt);
				else if (selectedMode === "football") handleFootballKick(opt);
				else if (selectedMode === "track") handleTrackAnswer(opt);
				else if (selectedMode === "basketball") handleBasketballShot(opt);
				else if (selectedMode === "badminton") handleBadmintonRally(opt);
				else if (selectedMode === "cinema") handleCinemaAnswer(opt);
			} else if (e.key === "Enter" && sportsFeedback) {
				e.preventDefault();
				if (selectedMode === "cricket") handleCricketNextBall();
				else if (selectedMode === "football") handleFootballNextKick();
				else if (selectedMode === "track") handleTrackNextHurdle();
				else if (selectedMode === "basketball") handleBasketballNext();
				else if (selectedMode === "badminton") handleBadmintonNext();
				else if (selectedMode === "cinema") handleCinemaNextReel();
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	});
	const timerPct = Math.max(0, Math.min(100, questionSecondsLeft / Math.max(1, questionTotalSeconds) * 100));
	const timerUrgent = questionSecondsLeft <= 5;
	const timerWarn = questionSecondsLeft > 5 && questionSecondsLeft <= 10;
	const questionTimerBar = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-2 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [tournamentActive && tournamentRounds[tournamentRoundIdx] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-bold text-amber-300",
					children: tournamentRounds[tournamentRoundIdx].roundName
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: `px-2 py-0.5 rounded font-bold text-[10px] uppercase tracking-wider ${activeQuestionDifficulty === "Hard" ? "bg-rose-500/20 text-rose-300 border border-rose-400/35" : activeQuestionDifficulty === "Medium" ? "bg-amber-500/20 text-amber-300 border border-amber-400/35" : "bg-emerald-500/20 text-emerald-300 border border-emerald-400/35"}`,
					children: [
						activeQuestionDifficulty,
						" · ",
						questionTotalSeconds,
						"s/Q"
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `inline-flex items-center gap-1 font-bold tabular-nums ${timerUrgent ? "text-rose-400 ss-combo-flare" : timerWarn ? "text-amber-300" : "text-sky-300"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Timer, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [questionSecondsLeft, "s left"] })]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-1.5 rounded-full bg-slate-800 overflow-hidden",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `h-full transition-all duration-500 ${timerUrgent ? "bg-rose-500" : timerWarn ? "bg-amber-400" : "bg-sky-400"}`,
				style: { width: `${timerPct}%` }
			})
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gamepad2, { className: "w-6 h-6 text-sky-500" }), "Competitive Academic & Sports Arena"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-slate-500 dark:text-slate-400",
					children: [
						"Aim Full, Get Full — Non-repeating board challenges, Sports Telemetry Simulations & Cinema Physics for Class ",
						profile.classLevel,
						"."
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiEngineSelector, { compact: true }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: toggleSound,
							className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
							children: [muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-3.5 h-3.5 text-slate-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5 text-emerald-500" }), muted ? "Sound Off" : "Sound On"]
						}),
						screen !== "TITLE_MENU" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								playClickSound();
								if (screen === "PLAYING" && !roundAwardedRef.current) {
									let partialXp = 0;
									let badge;
									let subj;
									if (selectedMode === "boss" && correctCount > 0) {
										partialXp = Math.min(35, Math.max(8, correctCount * 5));
										subj = activeBoss.subject;
									} else if (selectedMode === "cricket" && cricketRuns > 0) partialXp = Math.min(35, Math.max(8, cricketRuns * 2));
									else if (selectedMode === "football" && footballUserGoals > 0) partialXp = Math.min(35, Math.max(8, footballUserGoals * 7));
									else if (selectedMode === "track" && trackDistance > 8) partialXp = Math.min(35, Math.max(8, Math.round(trackDistance * .3)));
									else if (selectedMode === "basketball" && bballScore > 0) partialXp = Math.min(35, Math.max(8, bballScore * 2));
									else if (selectedMode === "badminton" && badminScore > 0) partialXp = Math.min(35, Math.max(8, badminScore * 2));
									else if (selectedMode === "cinema" && cinemaBoxOfficeCr > 0) partialXp = Math.min(35, Math.max(8, Math.round(cinemaBoxOfficeCr / 3)));
									else if (selectedMode === "sprint" && sprintRight > 0) {
										partialXp = Math.min(35, 5 + sprintRight * 2);
										badge = "sharp_shooter";
									} else if (selectedMode === "memory") {
										const matchedPairs = Math.floor(memoryCards.filter((c) => c.matched).length / 2);
										if (matchedPairs > 0) partialXp = Math.min(25, matchedPairs * 4);
										subj = selectedMemoryDeck.subject;
									} else if (selectedMode === "vault") {
										const solvedDials = vaultDigits.filter((d) => d !== null).length;
										if (solvedDials > 0) partialXp = Math.min(25, solvedDials * 6);
									} else if (selectedMode === "scramble" && scrambleSolved > 0) {
										partialXp = Math.min(35, 5 + scrambleSolved * 6);
										badge = "speed_learner";
									} else if (selectedMode === "hotseat" && hotseatRungIdx > 0) partialXp = Math.min(35, HOTSEAT_LADDER_RUNGS[hotseatRungIdx - 1]?.xpTotal || 10);
									if (partialXp > 0) {
										roundAwardedRef.current = true;
										const partialCoins = Math.max(8, Math.round(partialXp * .65));
										dispatchArenaReward(`arena_exit_${selectedMode}_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}_${Date.now()}`, partialXp, badge, subj, partialCoins);
									}
								}
								setTournamentActive(false);
								setScreen("TITLE_MENU");
							},
							className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), "Back to Lobby"]
						})
					]
				})]
			}),
			arenaRewardNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `rounded-xl border px-4 py-2.5 text-xs font-semibold flex items-center justify-between gap-3 ${arenaRewardNotice.kind === "error" ? "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200" : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-2",
					children: [arenaRewardNotice.kind === "error" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: arenaRewardNotice.text })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setArenaRewardNotice(null),
					className: "text-[11px] font-bold underline cursor-pointer shrink-0",
					children: "Dismiss"
				})]
			}),
			screen === "TITLE_MENU" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-panel rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-4 relative min-h-[200px] bg-slate-950",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: "/src/assets/images/arena_pro_stadium_scholar_1796733534887.jpg",
								alt: "Study Sphere competitive telemetry arena deck",
								referrerPolicy: "no-referrer",
								className: "w-full h-full object-cover"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-0 bg-gradient-to-t from-[#050814]/95 via-[#050814]/25 to-transparent flex items-end p-5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs font-semibold uppercase tracking-wider text-sky-300",
									children: rank.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-display text-lg font-bold text-white",
									children: profile.displayName
								})] })
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-8 p-6 flex flex-col justify-between gap-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 sm:grid-cols-4 gap-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-slate-500 dark:text-slate-400",
											children: "Scholar Level"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5",
											children: ["Lv. ", profile.level]
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-slate-500 dark:text-slate-400",
											children: "Total XP"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400 mt-0.5",
											children: [profile.xp, " XP"]
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-slate-500 dark:text-slate-400",
											children: "Active Streak"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xl font-bold tabular-nums text-amber-600 dark:text-amber-400 mt-0.5 flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-4 h-4" }),
												profile.streakDays,
												"d"
											]
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-slate-500 dark:text-slate-400",
											children: "High Score"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-4 h-4" }), bestScore]
										})] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-xs text-slate-600 dark:text-slate-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Progress toward ", rank.nextLevelTitle] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular-nums font-semibold",
											children: [Math.round(rank.progressPct), "%"]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-full rounded-full ss-beam transition-all duration-300",
											style: { width: `${rank.progressPct}%` }
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "ss-glass-subtle rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-indigo-500" }), "Summon Custom 20-Question Gemini Boss Battle"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400 mt-0.5",
										children: [
											"Generates 20 non-repeating questions across rotated chapters for ",
											profile.board,
											" Class ",
											profile.classLevel,
											"."
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0 w-full sm:w-auto",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											"aria-label": "Choose subject for AI Boss Battle",
											value: aiSubject,
											onChange: (e) => setAiSubject(e.target.value),
											className: "min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#050814] px-3 py-2 text-xs font-medium",
											children: profile.subjects.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: sub,
												children: sub
											}, sub))
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: summoningAiBoss,
											onClick: () => void handleSummonAiBoss(),
											className: "min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg ss-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Swords, { className: "w-3.5 h-3.5" }), summoningAiBoss ? "Summoning Boss..." : "Battle 20Q AI Boss"]
										})]
									})]
								}),
								aiBossError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-rose-600 dark:text-rose-300",
									children: aiBossError
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-5 border border-emerald-500/30",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col lg:flex-row lg:items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-4 h-4" }), "Sports Interface Arena · All Legends, All Teams & Timed Questions"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5",
										children: "Cosmic Sports Stadium"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5",
										children: "Pair any sports icon with any club or national team across Cricket, Football, Basketball, Badminton & Track — or conduct a 3-round Knockout Cup!"
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										"aria-label": "Filter sports match subject",
										value: sportsSubject,
										onChange: (e) => setSportsSubject(e.target.value),
										className: "min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#050814] px-3 py-2 text-xs font-medium",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "All Subjects",
											children: "All Subjects Mix"
										}), profile.subjects.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: sub,
											children: sub
										}, sub))]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/90 p-1",
										children: [
											"Easy",
											"Medium",
											"Hard"
										].map((tier) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												playClickSound();
												setSportsDifficulty(tier);
											},
											className: `px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer tabular-nums transition-colors ${sportsDifficulty === tier ? tier === "Hard" ? "bg-rose-600 text-white" : tier === "Medium" ? "bg-amber-500 text-slate-950" : "bg-emerald-600 text-white" : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"}`,
											children: [
												tier,
												" (",
												getArenaQuestionSeconds(tier),
												"s)"
											]
										}, tier))
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-amber-500/35 bg-gradient-to-r from-amber-500/12 via-emerald-500/8 to-indigo-500/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-6 h-6 text-amber-500" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-300",
										children: "Conduct Knockout Cup Tournament"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed",
										children: [
											"Compete in ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Quarterfinal (Easy · 20s/Q)" }),
											" → ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Semifinal (Medium · 30s/Q)" }),
											" → ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Grand Final (Hard · 45s/Q)" }),
											" with your chosen captain and team to lift the Cup Trophy (+60 XP & +50 Coins)."
										]
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										"aria-label": "Choose tournament sport",
										value: tournamentSport,
										onChange: (e) => setTournamentSport(e.target.value),
										className: "min-h-[42px] rounded-xl border border-amber-500/40 bg-white dark:bg-[#050814] px-3 py-2 text-xs font-semibold",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "cricket",
												children: "Cricket Super Over Cup"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "football",
												children: "Football Shootout Cup"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "basketball",
												children: "Basketball Hoops Cup"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "badminton",
												children: "Badminton Smash Cup"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "track",
												children: "100m Track Grand Prix"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => handleStartTournament(tournamentSport),
										className: "min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-5 py-2 text-xs font-extrabold cursor-pointer whitespace-nowrap shadow-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-4 h-4" }), "Start 3-Round Cup"]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4",
								children: [
									(() => {
										const cStar = findSportStar("cricket", cricketStar);
										const cTeam = findSportTeam("cricket", cricketTeam);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "ss-glass-subtle rounded-2xl p-4 flex flex-col justify-between gap-4 border border-emerald-500/25",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "h-24 rounded-xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 p-3 relative overflow-hidden flex items-center justify-between gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "z-10 flex items-center gap-2 min-w-0",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SportStarAvatar, {
																sport: "cricket",
																starId: cStar.id,
																teamId: cTeam.id,
																size: 46,
																className: "ss-boss-idle"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "text-left min-w-0",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																		className: "flex items-center gap-1",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamCrestBadge, {
																			sport: "cricket",
																			teamId: cTeam.id,
																			size: 16
																		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-[11px] font-bold text-amber-300 truncate",
																			children: cStar.shortLabel
																		})]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "text-[10px] text-emerald-200 truncate",
																		children: cTeam.name
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "text-[10px] text-white/75 truncate",
																		children: cStar.signatureMove
																	})
																]
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
															viewBox: "0 0 110 70",
															className: "w-20 h-full shrink-0",
															"aria-hidden": "true",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
																	x: "28",
																	y: "10",
																	width: "44",
																	height: "50",
																	rx: "6",
																	fill: "rgba(217,119,6,0.28)",
																	stroke: "rgba(251,191,36,0.5)",
																	strokeWidth: "1"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
																	x1: "44",
																	y1: "54",
																	x2: "44",
																	y2: "42",
																	stroke: "#F8FAFC",
																	strokeWidth: "2.5"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
																	x1: "50",
																	y1: "54",
																	x2: "50",
																	y2: "42",
																	stroke: "#F8FAFC",
																	strokeWidth: "2.5"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
																	x1: "56",
																	y1: "54",
																	x2: "56",
																	y2: "42",
																	stroke: "#F8FAFC",
																	strokeWidth: "2.5"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																	d: "M 50 48 Q 76 6 102 20",
																	stroke: "#FBBF24",
																	strokeWidth: "2",
																	strokeDasharray: "4 4",
																	fill: "none"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																	cx: "102",
																	cy: "20",
																	r: "5",
																	fill: "#F43F5E"
																})
															]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
														className: "font-display text-base font-bold text-slate-900 dark:text-white",
														children: "Cricket Super Over"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed",
														children: "Pick any cricket legend & team to chase 20 runs with live run-ups, shattered stumps & lofted sixes!"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "grid grid-cols-2 gap-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
															"aria-label": "Choose cricket player",
															value: cricketStar,
															onChange: (e) => {
																const nextStar = findSportStar("cricket", e.target.value);
																setCricketStar(nextStar.id);
																setCricketTeam(nextStar.defaultTeamId);
															},
															className: "min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold",
															children: getStarsForSport("cricket").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																value: s.id,
																children: [
																	s.name,
																	" #",
																	s.jerseyNumber
																]
															}, s.id))
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
															"aria-label": "Choose cricket team",
															value: cricketTeam,
															onChange: (e) => setCricketTeam(e.target.value),
															className: "min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold",
															children: getTeamsForSport("cricket").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																value: t.id,
																children: [
																	t.shortCode,
																	" · ",
																	t.name
																]
															}, t.id))
														})]
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => startSportGame("cricket"),
													className: "min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer px-3",
													children: "Play Match"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: summoningSportAi !== null,
													onClick: () => void handleLaunchAiSport("cricket"),
													className: "min-h-[44px] rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-semibold cursor-pointer px-2 disabled:opacity-50",
													children: summoningSportAi === "cricket" ? "Loading AI..." : "AI Questions"
												})]
											})]
										});
									})(),
									(() => {
										const fStar = findSportStar("football", footballStar);
										const fTeam = findSportTeam("football", footballTeam);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "ss-glass-subtle rounded-2xl p-4 flex flex-col justify-between gap-4 border border-sky-500/25",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "h-24 rounded-xl bg-gradient-to-br from-sky-950 via-indigo-900 to-emerald-950 p-3 relative overflow-hidden flex items-center justify-between gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "z-10 flex items-center gap-2 min-w-0",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SportStarAvatar, {
																sport: "football",
																starId: fStar.id,
																teamId: fTeam.id,
																size: 46,
																className: "ss-boss-idle"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "text-left min-w-0",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																		className: "flex items-center gap-1",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamCrestBadge, {
																			sport: "football",
																			teamId: fTeam.id,
																			size: 16
																		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-[11px] font-bold text-amber-300 truncate",
																			children: fStar.shortLabel
																		})]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "text-[10px] text-sky-200 truncate",
																		children: fTeam.name
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "text-[10px] text-white/75 truncate",
																		children: fStar.signatureMove
																	})
																]
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
															viewBox: "0 0 110 70",
															className: "w-20 h-full shrink-0",
															"aria-hidden": "true",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
																	x: "14",
																	y: "10",
																	width: "84",
																	height: "36",
																	fill: "none",
																	stroke: "#E2E8F0",
																	strokeWidth: "2.5"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																	cx: "56",
																	cy: "34",
																	r: "5.5",
																	fill: "#38BDF8"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																	d: "M 56 60 Q 74 34 90 18",
																	stroke: "#FBBF24",
																	strokeWidth: "2",
																	strokeDasharray: "4 3",
																	fill: "none"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																	cx: "56",
																	cy: "60",
																	r: "5",
																	fill: "#FFFFFF"
																})
															]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
														className: "font-display text-base font-bold text-slate-900 dark:text-white",
														children: "Penalty Shootout"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed",
														children: "Bend shots with Ronaldo, Messi, Mbappé, Haaland, Chhetri & top world clubs with live net ripples!"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "grid grid-cols-2 gap-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
															"aria-label": "Choose football player",
															value: footballStar,
															onChange: (e) => {
																const nextStar = findSportStar("football", e.target.value);
																setFootballStar(nextStar.id);
																setFootballTeam(nextStar.defaultTeamId);
															},
															className: "min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold",
															children: getStarsForSport("football").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																value: s.id,
																children: [
																	s.name,
																	" #",
																	s.jerseyNumber
																]
															}, s.id))
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
															"aria-label": "Choose football team",
															value: footballTeam,
															onChange: (e) => setFootballTeam(e.target.value),
															className: "min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold",
															children: getTeamsForSport("football").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																value: t.id,
																children: [
																	t.shortCode,
																	" · ",
																	t.name
																]
															}, t.id))
														})]
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => startSportGame("football"),
													className: "min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer px-3",
													children: "Kick Off"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: summoningSportAi !== null,
													onClick: () => void handleLaunchAiSport("football"),
													className: "min-h-[44px] rounded-xl border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-semibold cursor-pointer px-2 disabled:opacity-50",
													children: summoningSportAi === "football" ? "Loading AI..." : "AI Questions"
												})]
											})]
										});
									})(),
									(() => {
										const tStar = findSportStar("track", trackStar);
										const tTeam = findSportTeam("track", trackTeam);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "ss-glass-subtle rounded-2xl p-4 flex flex-col justify-between gap-4 border border-amber-500/25",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "h-24 rounded-xl bg-gradient-to-br from-rose-950 via-amber-900/75 to-slate-900 p-3 relative overflow-hidden flex items-center justify-between gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "z-10 flex items-center gap-2 min-w-0",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SportStarAvatar, {
																sport: "track",
																starId: tStar.id,
																teamId: tTeam.id,
																size: 46,
																className: "ss-boss-idle"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "text-left min-w-0",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																		className: "flex items-center gap-1",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamCrestBadge, {
																			sport: "track",
																			teamId: tTeam.id,
																			size: 16
																		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-[11px] font-bold text-amber-300 truncate",
																			children: tStar.shortLabel
																		})]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "text-[10px] text-amber-200 truncate",
																		children: tTeam.name
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "text-[10px] text-white/75 truncate",
																		children: tStar.signatureMove
																	})
																]
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
															viewBox: "0 0 100 70",
															className: "w-20 h-full shrink-0",
															"aria-hidden": "true",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
																	x1: "6",
																	y1: "24",
																	x2: "94",
																	y2: "24",
																	stroke: "rgba(255,255,255,0.28)",
																	strokeWidth: "1"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
																	x1: "6",
																	y1: "42",
																	x2: "94",
																	y2: "42",
																	stroke: "rgba(255,255,255,0.28)",
																	strokeWidth: "1"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
																	x1: "86",
																	y1: "10",
																	x2: "86",
																	y2: "62",
																	stroke: "#34D399",
																	strokeWidth: "2.5",
																	strokeDasharray: "3 3"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																	cx: "58",
																	cy: "18",
																	r: "5",
																	fill: "#FBBF24"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																	cx: "42",
																	cy: "36",
																	r: "4.5",
																	fill: "#38BDF8"
																})
															]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
														className: "font-display text-base font-bold text-slate-900 dark:text-white",
														children: "100m Track Hurdles"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed",
														children: "Sprint with Neeraj Chopra, Usain Bolt, Hima Das & Noah Lyles clearing animated hurdles cleanly!"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "grid grid-cols-2 gap-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
															"aria-label": "Choose track athlete",
															value: trackStar,
															onChange: (e) => {
																const nextStar = findSportStar("track", e.target.value);
																setTrackStar(nextStar.id);
																setTrackTeam(nextStar.defaultTeamId);
															},
															className: "min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold",
															children: getStarsForSport("track").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																value: s.id,
																children: s.name
															}, s.id))
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
															"aria-label": "Choose track team",
															value: trackTeam,
															onChange: (e) => setTrackTeam(e.target.value),
															className: "min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold",
															children: getTeamsForSport("track").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																value: t.id,
																children: [
																	t.shortCode,
																	" · ",
																	t.name
																]
															}, t.id))
														})]
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => startSportGame("track"),
													className: "min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer px-3",
													children: "Start Race"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: summoningSportAi !== null,
													onClick: () => void handleLaunchAiSport("track"),
													className: "min-h-[44px] rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-semibold cursor-pointer px-2 disabled:opacity-50",
													children: summoningSportAi === "track" ? "Loading AI..." : "AI Questions"
												})]
											})]
										});
									})(),
									(() => {
										const bStar = findSportStar("basketball", bballStar);
										const bTeam = findSportTeam("basketball", bballTeam);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "ss-glass-subtle rounded-2xl p-4 flex flex-col justify-between gap-4 border border-orange-500/25",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "h-24 rounded-xl bg-gradient-to-br from-orange-950 via-slate-900 to-amber-950 p-3 relative overflow-hidden flex items-center justify-between gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "z-10 flex items-center gap-2 min-w-0",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SportStarAvatar, {
																sport: "basketball",
																starId: bStar.id,
																teamId: bTeam.id,
																size: 46,
																className: "ss-boss-idle"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "text-left min-w-0",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																		className: "flex items-center gap-1",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamCrestBadge, {
																			sport: "basketball",
																			teamId: bTeam.id,
																			size: 16
																		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-[11px] font-bold text-amber-300 truncate",
																			children: bStar.shortLabel
																		})]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "text-[10px] text-orange-200 truncate",
																		children: bTeam.name
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "text-[10px] text-white/75 truncate",
																		children: bStar.signatureMove
																	})
																]
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
															viewBox: "0 0 100 70",
															className: "w-20 h-full shrink-0",
															"aria-hidden": "true",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
																	x: "78",
																	y: "10",
																	width: "8",
																	height: "32",
																	rx: "2",
																	fill: "#F8FAFC"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
																	x1: "60",
																	y1: "28",
																	x2: "78",
																	y2: "28",
																	stroke: "#FB923C",
																	strokeWidth: "3.5"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																	d: "M 14 54 Q 44 4 69 28",
																	stroke: "#FBBF24",
																	strokeWidth: "2.5",
																	strokeDasharray: "4 3",
																	fill: "none"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																	cx: "14",
																	cy: "54",
																	r: "6",
																	fill: "#F97316"
																})
															]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
														className: "font-display text-base font-bold text-slate-900 dark:text-white",
														children: "Basketball 3-Pointer"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed",
														children: "Sink parabolic dunks & threes with Curry, LeBron, Giannis, KD & Jokić for your chosen franchise!"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "grid grid-cols-2 gap-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
															"aria-label": "Choose basketball player",
															value: bballStar,
															onChange: (e) => {
																const nextStar = findSportStar("basketball", e.target.value);
																setBballStar(nextStar.id);
																setBballTeam(nextStar.defaultTeamId);
															},
															className: "min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold",
															children: getStarsForSport("basketball").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																value: s.id,
																children: [
																	s.name,
																	" #",
																	s.jerseyNumber
																]
															}, s.id))
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
															"aria-label": "Choose basketball team",
															value: bballTeam,
															onChange: (e) => setBballTeam(e.target.value),
															className: "min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold",
															children: getTeamsForSport("basketball").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																value: t.id,
																children: [
																	t.shortCode,
																	" · ",
																	t.name
																]
															}, t.id))
														})]
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => startSportGame("basketball"),
													className: "min-h-[44px] rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold cursor-pointer px-3",
													children: "Tip Off"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: summoningSportAi !== null,
													onClick: () => void handleLaunchAiSport("basketball"),
													className: "min-h-[44px] rounded-xl border border-orange-500/40 bg-orange-500/10 hover:bg-orange-500/20 text-orange-700 dark:text-orange-300 text-xs font-semibold cursor-pointer px-2 disabled:opacity-50",
													children: summoningSportAi === "basketball" ? "Loading AI..." : "AI Questions"
												})]
											})]
										});
									})(),
									(() => {
										const bdStar = findSportStar("badminton", badminStar);
										const bdTeam = findSportTeam("badminton", badminTeam);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "ss-glass-subtle rounded-2xl p-4 flex flex-col justify-between gap-4 border border-teal-500/25",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "h-24 rounded-xl bg-gradient-to-br from-teal-950 via-emerald-950 to-slate-900 p-3 relative overflow-hidden flex items-center justify-between gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "z-10 flex items-center gap-2 min-w-0",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SportStarAvatar, {
																sport: "badminton",
																starId: bdStar.id,
																teamId: bdTeam.id,
																size: 46,
																className: "ss-boss-idle"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "text-left min-w-0",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																		className: "flex items-center gap-1",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamCrestBadge, {
																			sport: "badminton",
																			teamId: bdTeam.id,
																			size: 16
																		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-[11px] font-bold text-amber-300 truncate",
																			children: bdStar.shortLabel
																		})]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "text-[10px] text-teal-200 truncate",
																		children: bdTeam.name
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "text-[10px] text-white/75 truncate",
																		children: bdStar.signatureMove
																	})
																]
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
															viewBox: "0 0 100 70",
															className: "w-20 h-full shrink-0",
															"aria-hidden": "true",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
																	x: "10",
																	y: "22",
																	width: "80",
																	height: "36",
																	fill: "none",
																	stroke: "rgba(45,212,191,0.55)",
																	strokeWidth: "1.5"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
																	x1: "50",
																	y1: "16",
																	x2: "50",
																	y2: "58",
																	stroke: "#F8FAFC",
																	strokeWidth: "2.5",
																	strokeDasharray: "3 2"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																	d: "M 18 40 Q 50 8 84 38",
																	stroke: "#34D399",
																	strokeWidth: "2.5",
																	strokeDasharray: "4 3",
																	fill: "none"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																	cx: "84",
																	cy: "38",
																	r: "4.5",
																	fill: "#FDE047"
																})
															]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
														className: "font-display text-base font-bold text-slate-900 dark:text-white",
														children: "Badminton Smash"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed",
														children: "Smash with PV Sindhu, Lakshya Sen, Viktor Axelsen, Carolina Marín & Tai Tzu-ying with leaping animations!"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "grid grid-cols-2 gap-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
															"aria-label": "Choose badminton player",
															value: badminStar,
															onChange: (e) => {
																const nextStar = findSportStar("badminton", e.target.value);
																setBadminStar(nextStar.id);
																setBadminTeam(nextStar.defaultTeamId);
															},
															className: "min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold",
															children: getStarsForSport("badminton").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																value: s.id,
																children: s.name
															}, s.id))
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
															"aria-label": "Choose badminton team",
															value: badminTeam,
															onChange: (e) => setBadminTeam(e.target.value),
															className: "min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-[11px] font-semibold",
															children: getTeamsForSport("badminton").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																value: t.id,
																children: [
																	t.shortCode,
																	" · ",
																	t.name
																]
															}, t.id))
														})]
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => startSportGame("badminton"),
													className: "min-h-[44px] rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold cursor-pointer px-3",
													children: "Serve Rally"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: summoningSportAi !== null,
													onClick: () => void handleLaunchAiSport("badminton"),
													className: "min-h-[44px] rounded-xl border border-teal-500/40 bg-teal-500/10 hover:bg-teal-500/20 text-teal-700 dark:text-teal-300 text-xs font-semibold cursor-pointer px-2 disabled:opacity-50",
													children: summoningSportAi === "badminton" ? "Loading AI..." : "AI Questions"
												})]
											})]
										});
									})()
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4 border border-fuchsia-500/30",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-semibold text-fuchsia-600 dark:text-fuchsia-400 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clapperboard, { className: "w-4 h-4" }), "Movies & Science Showtime Arena · Non-Repeating Reels"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-xl font-bold text-slate-900 dark:text-white",
										children: "Cinema Blockbuster Showtime"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400 max-w-2xl",
										children: "Solve physics stunts, projector optics, soundtrack acoustics, and box-office percentage math inspired by Tollywood, Bollywood, Kollywood, Mollywood & Sci-Fi hits to cross ₹120 Cr!"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => startSportGame("cinema"),
									className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-4 h-4" }), "Play Cinema Showtime"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: summoningSportAi !== null,
									onClick: () => void handleLaunchAiSport("cinema"),
									className: "min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-fuchsia-500/40 bg-fuchsia-500/10 hover:bg-fuchsia-500/20 px-4 py-2.5 text-xs font-semibold text-fuchsia-700 dark:text-fuchsia-300 cursor-pointer disabled:opacity-50 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), summoningSportAi === "cinema" ? "Generating AI..." : "AI Cinema Questions"]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								"All Cinema Mix",
								"Tollywood",
								"Bollywood",
								"Kollywood",
								"Mollywood",
								"Sci-Fi & Hollywood"
							].map((genre) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setCinemaGenre(genre),
								className: `min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap ${cinemaGenre === genre ? "bg-fuchsia-600 border-fuchsia-600 text-white" : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
								children: genre
							}, genre))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "ss-glass-panel rounded-2xl p-5 sm:p-6 space-y-4 border border-amber-500/30",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-4 h-4" }), "Brain-Teaser Mini-Games · Instant Play"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5",
										children: "Escape Vault & Rocket Scramble Lab"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400 mt-0.5",
										children: "Crack 4-digit security vaults with quick Science & Maths clues or unscramble terms to launch your orbital rocket!"
									})
								] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 md:grid-cols-2 gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "ss-glass-subtle rounded-2xl p-4 flex flex-col justify-between gap-4 border border-amber-500/25",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-3.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-6 h-6 text-amber-500" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-display text-base font-bold text-slate-900 dark:text-white",
												children: "Classroom Escape Vault"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-500 dark:text-slate-400 leading-relaxed",
												children: "Solve 4 rapid single-digit Science & Maths puzzles to retract titanium vault bolts before 3 alarm strikes (+35 XP & +25 Coins)."
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: startVaultGame,
										className: "min-h-[44px] w-full rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer px-4 transition-colors",
										children: "Crack 4-Digit Vault →"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "ss-glass-subtle rounded-2xl p-4 flex flex-col justify-between gap-4 border border-indigo-500/25",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-3.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-12 h-12 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center shrink-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rocket, { className: "w-6 h-6 text-indigo-500" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-display text-base font-bold text-slate-900 dark:text-white",
												children: "Rocket Term Scramble Blitz"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-500 dark:text-slate-400 leading-relaxed",
												children: "Tap scrambled letter tiles from your clue to unlock 5 key board terms in 60s and blast your rocket to 2000m Orbit (+40 XP & +30 Coins)!"
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: startScrambleGame,
										className: "min-h-[44px] w-full rounded-xl ss-btn-primary text-xs font-semibold cursor-pointer px-4",
										children: "Launch Rocket Scramble →"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-amber-500/35 bg-gradient-to-r from-[#0a0f2c]/95 via-[#0f172a] to-amber-950/50 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "w-6 h-6 text-amber-400" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px] font-bold uppercase tracking-wider text-amber-300",
												children: "New Quiz Show Mode · 3 Iconic Lifelines + Safe Haven"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-display text-lg font-bold text-white",
												children: "Millionaire Scholar Hot-Seat (8-Rung Ladder)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-slate-300 max-w-2xl leading-relaxed",
												children: [
													"Climb from 1,000 to 1,00,000 Knowledge Points using ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "50:50" }),
													", ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Audience Poll" }),
													" & ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Flip Question" }),
													". Reach Q4 Safe Haven or walk away any time with your banked XP & Coins (up to +65 XP & +50 Coins)!"
												]
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										"aria-label": "Choose subject for Millionaire Hot-Seat",
										value: hotseatSubject,
										onChange: (e) => setHotseatSubject(e.target.value),
										className: "min-h-[42px] rounded-xl border border-amber-400/40 bg-slate-900 px-3 py-2 text-xs font-semibold text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "All Subjects",
											children: "All Subjects Mix"
										}), profile.subjects.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: sub,
											children: sub
										}, sub))]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: startHotSeatGame,
										className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-5 py-2 text-xs font-extrabold cursor-pointer whitespace-nowrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "w-4 h-4" }), "Enter Hot-Seat →"]
									})]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 lg:grid-cols-3 gap-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "ss-glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: "/src/assets/images/futuristic_book_devices_emblem_1796733533362.jpg",
												alt: "Subject Mastery Duel Emblem",
												referrerPolicy: "no-referrer",
												className: "w-12 h-12 rounded-xl object-cover border border-sky-400/40"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-indigo-600 dark:text-indigo-400 font-semibold",
												children: "Boss Battle"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "font-display text-lg font-bold text-slate-900 dark:text-white",
												children: "Boss Concept Duel"
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
											className: "text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Samples fresh unseen questions every duel so questions never repeat back-to-back." }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
													"Use tactical power-ups: ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "50/50 Cut" }),
													", ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Concept Hint" }),
													", and ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Aegis Shield" }),
													"."
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Pick a Subject Guardian below to start your quest duel:" })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-2 pt-1 max-h-[420px] overflow-y-auto pr-1",
											children: BOSS_ENCOUNTERS.map((boss, idx) => {
												const mastery = bossMastery[boss.id];
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => startBossMatch(boss),
													className: "w-full ss-glass-subtle ss-glass-interactive rounded-xl p-2.5 text-left cursor-pointer flex items-center justify-between gap-2.5 transition-transform hover:-translate-y-0.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-2.5 min-w-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossSpriteAvatar, {
															emblemType: boss.emblemType,
															size: 44,
															idleAnimate: false,
															className: "shrink-0"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "min-w-0",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "flex items-center gap-1.5 flex-wrap",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: "text-xs font-bold text-slate-900 dark:text-white truncate",
																		children: [
																			idx + 1,
																			". ",
																			boss.bossName
																		]
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: `text-[10px] font-semibold px-1.5 py-0.5 rounded ${boss.difficulty === "Legend" ? "bg-amber-500/15 text-amber-600 dark:text-amber-300" : boss.difficulty === "Challenger" ? "bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300" : "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300"}`,
																		children: boss.difficulty
																	})]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums",
																	children: [
																		boss.subject,
																		" · ",
																		boss.questions.length,
																		" Qs · +",
																		boss.xpReward,
																		" XP · +",
																		boss.coinReward ?? 25,
																		" Coins"
																	]
																}),
																mastery && mastery.wins > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3 shrink-0" }),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																			"Defeated ",
																			mastery.wins,
																			"×"
																		] }),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																			"aria-label": `${mastery.bestStars} of 3 stars`,
																			className: "text-amber-400 tracking-tight",
																			children: ["★".repeat(mastery.bestStars), "☆".repeat(Math.max(0, 3 - mastery.bestStars))]
																		})
																	]
																})
															]
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400 shrink-0 px-2 py-1 rounded-lg bg-indigo-500/10",
														children: mastery ? "Rematch" : "Play"
													})]
												}, boss.id);
											})
										})
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ss-glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-6 h-6 text-amber-500" })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-amber-600 dark:text-amber-400 font-semibold",
												children: "Timed Reflex"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "font-display text-lg font-bold text-slate-900 dark:text-white",
												children: "60-Second Flash Sprint"
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
											className: "text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
													"Judge rotating unseen cards as a ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "TRUE FACT" }),
													" or a ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "MYTH" }),
													" from a ",
													SPRINT_STATEMENTS.length,
													"-card bank."
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
													"Chain fast correct streaks to unlock up to a ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "x5 Combo Multiplier" }),
													" before 60s runs out."
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
													"Supports quick keyboard shortcuts (keys ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "1 / 2" }),
													" or ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Left / Right" }),
													" arrows)."
												] })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "ss-glass-subtle rounded-xl p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: "• Controls: Tap TRUE / MYTH or press 1 / 2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: "• Rewards: +80 × Combo pts · Up to +35 XP" })]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: startSprintGame,
									className: "w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold cursor-pointer transition-colors",
									children: "Start 60s Flash Sprint"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ss-glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-6 h-6 text-emerald-500" })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-emerald-600 dark:text-emerald-400 font-semibold",
												children: "Memory Grid"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "font-display text-lg font-bold text-slate-900 dark:text-white",
												children: "Formula Flip Matcher"
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
											className: "text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Every play samples 6 fresh unseen pairs from each 10-pair subject deck." }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
													"Match all ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "6 pairs" }),
													" in the fewest moves for bonus points and ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "+30 XP" }),
													"."
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Choose a Memory Quest Deck below:" })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-2 pt-1",
											children: MEMORY_DECKS.map((deck, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => startMemoryGame(deck),
												className: "w-full ss-glass-subtle ss-glass-interactive rounded-xl p-3 text-left cursor-pointer flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-xs font-semibold text-slate-900 dark:text-white truncate",
														children: [
															idx + 1,
															". ",
															deck.title
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-[11px] text-slate-500 dark:text-slate-400 tabular-nums",
														children: [
															deck.subject,
															" · 6 Fresh Pairs / ",
															deck.pairs.length,
															" · +30 XP"
														]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0",
													children: "Flip"
												})]
											}, deck.id))
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onOpenExamQuiz20(syllabi[0]?.subject || profile.subjects[0] || "Mathematics", syllabi[0]?.units?.[0]?.chapters?.slice(0, 2).map((c) => c.title) || ["Real Numbers"]);
									},
									className: "w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer",
									children: "Or Launch Ranked 20-Question Chapter Quiz →"
								})]
							})
						]
					})
				]
			}),
			screen === "PLAYING" && selectedMode === "tournament" && tournamentRounds.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TournamentBracketStage, {
				sport: tournamentSport,
				userStarId: getSelectionForSport(tournamentSport).starId,
				userTeamId: getSelectionForSport(tournamentSport).teamId,
				rounds: tournamentRounds,
				currentRoundIdx: tournamentRoundIdx,
				outcomes: tournamentOutcomes,
				eliminated: tournamentEliminated,
				champion: tournamentChampion,
				loadingAi: summoningSportAi !== null,
				onStartRound: (useAi) => void handleLaunchTournamentRound(useAi),
				onRestartTournament: () => handleStartTournament(tournamentSport),
				onExitTournament: () => {
					setTournamentActive(false);
					setScreen("TITLE_MENU");
				}
			}),
			screen === "PLAYING" && selectedMode === "cricket" && currentSportQ && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-emerald-500/35 overflow-hidden bg-gradient-to-b from-[#071B17] via-[#071526] to-[#050814] text-white shadow-2xl p-5 sm:p-7 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 sm:grid-cols-4 gap-3 pb-4 border-b border-emerald-500/20",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] text-emerald-300 uppercase tracking-wider font-semibold flex items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamCrestBadge, {
										sport: "cricket",
										teamId: cricketTeam,
										size: 16
									}),
									findSportTeam("cricket", cricketTeam).shortCode,
									" Score"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-display text-2xl font-bold tabular-nums",
								children: [
									cricketRuns,
									"/",
									cricketWickets
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-sky-300 uppercase tracking-wider font-semibold",
								children: "Target Chase"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-display text-2xl font-bold tabular-nums",
								children: [
									cricketTarget,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-normal text-slate-300",
										children: [
											"(",
											Math.max(0, cricketTarget - cricketRuns),
											" needed)"
										]
									})
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-amber-300 uppercase tracking-wider font-semibold",
								children: "Balls Left"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-display text-2xl font-bold tabular-nums",
								children: [
									cricketTotalBalls - cricketBallsBowled,
									" / ",
									cricketTotalBalls
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-slate-300 uppercase tracking-wider font-semibold",
								children: "Over Log"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-1.5 mt-1",
								children: Array.from({ length: cricketTotalBalls }).map((_, i) => {
									const ev = cricketBallLog[i];
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums border ${ev === "6" ? "bg-amber-500 text-slate-950 border-amber-300" : ev === "4" ? "bg-sky-500 text-white border-sky-300" : ev === "W" ? "bg-rose-600 text-white border-rose-400" : ev ? "bg-emerald-600 text-white border-emerald-400" : "bg-slate-900 text-slate-500 border-slate-700"}`,
										children: ev || "·"
									}, i);
								})
							})] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-emerald-500/25 bg-[#061813] p-4 relative overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CricketPitchStage, {
								lastShotFx: cricketLastShotFx,
								animKey: animTick,
								selectedShot: cricketShot,
								star: cricketStar,
								teamId: cricketTeam
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-200 mt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Topic: ", currentSportQ.conceptTag] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											"aria-label": "Switch cricket batter",
											disabled: Boolean(sportsFeedback),
											value: cricketStar,
											onChange: (e) => {
												playClickSound();
												const s = findSportStar("cricket", e.target.value);
												setCricketStar(s.id);
												setCricketTeam(s.defaultTeamId);
											},
											className: "min-h-[30px] rounded-lg bg-slate-900 border border-emerald-500/35 px-2 text-[11px] font-semibold text-white",
											children: getStarsForSport("cricket").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: s.id,
												children: s.shortLabel
											}, s.id))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											"aria-label": "Switch cricket team",
											disabled: Boolean(sportsFeedback),
											value: cricketTeam,
											onChange: (e) => {
												playClickSound();
												setCricketTeam(e.target.value);
											},
											className: "min-h-[30px] rounded-lg bg-slate-900 border border-emerald-500/35 px-2 text-[11px] font-semibold text-white",
											children: getTeamsForSport("cricket").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value: t.id,
												children: [
													t.shortCode,
													" · ",
													t.name
												]
											}, t.id))
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: doubleBoosterCharges <= 0 || doubleBoosterActive || Boolean(sportsFeedback),
									onClick: activateDoubleBooster,
									className: `min-h-[34px] inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-semibold cursor-pointer disabled:opacity-45 ${doubleBoosterActive ? "border-amber-400 bg-amber-500/25 text-amber-200" : "border-emerald-400/40 bg-slate-900/80 text-emerald-200 hover:border-amber-400"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3.5 h-3.5 text-amber-400" }), doubleBoosterActive ? "2× Runs Armed!" : `2× Runs Booster (${doubleBoosterCharges})`]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-3 gap-2 mt-2",
								children: [
									{
										val: 2,
										label: "Safe 2 Runs"
									},
									{
										val: 4,
										label: "Cover Drive 4"
									},
									{
										val: 6,
										label: "Lofted Sixer 6"
									}
								].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: Boolean(sportsFeedback),
									onClick: () => {
										playClickSound();
										setCricketShot(s.val);
									},
									className: `min-h-[42px] rounded-xl border text-xs font-semibold cursor-pointer transition-all ${cricketShot === s.val ? "border-amber-400 bg-amber-500/25 text-amber-200" : "border-emerald-500/30 bg-slate-900/70 text-slate-300"}`,
									children: s.label
								}, s.val))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4",
						children: [
							questionTimerBar,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-display text-lg font-bold text-white",
								children: [
									"Ball ",
									cricketBallsBowled + (sportsFeedback ? 0 : 1),
									": ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
										inline: true,
										content: currentSportQ.prompt
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: currentSportQ.options.map((opt, idx) => {
									const isAnswer = opt.trim().toLowerCase() === currentSportQ.correctAnswer.trim().toLowerCase();
									const isChosen = sportsFeedback?.chosen === opt;
									let style = "border-slate-700 bg-slate-950/80 text-slate-100 hover:border-emerald-400";
									if (sportsFeedback) {
										if (isAnswer) style = "border-emerald-500 bg-emerald-500/20 text-emerald-100 font-semibold";
										else if (isChosen) style = "border-rose-500 bg-rose-500/20 text-rose-100";
									}
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: Boolean(sportsFeedback),
										onClick: () => handleCricketAnswer(opt),
										className: `min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm cursor-pointer flex items-center gap-3 ${style}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-6 h-6 rounded-md bg-slate-800 text-xs font-mono font-bold flex items-center justify-center shrink-0",
											children: String.fromCharCode(65 + idx)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "flex-1",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: opt
											})
										})]
									}, opt);
								})
							}),
							sportsFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `font-bold ${sportsFeedback.isCorrect ? "text-emerald-300" : "text-rose-300"}`,
										children: sportsFeedback.headline
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-300",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: sportsFeedback.explanation
										})
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleCricketNextBall,
									className: "min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer shrink-0",
									children: cricketRuns >= cricketTarget || cricketWickets >= 3 || cricketBallsBowled >= cricketTotalBalls ? "View Match Result" : "Face Next Ball →"
								})]
							})
						]
					})
				]
			}),
			screen === "PLAYING" && selectedMode === "football" && currentSportQ && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-sky-500/35 overflow-hidden bg-gradient-to-b from-[#07182E] via-[#091224] to-[#050814] text-white shadow-2xl p-5 sm:p-7 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-sky-500/20",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-sky-300 uppercase tracking-wider font-semibold flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamCrestBadge, {
								sport: "football",
								teamId: footballTeam,
								size: 16
							}), "Penalty Shootout"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-display text-2xl font-bold tabular-nums",
							children: [
								findSportTeam("football", footballTeam).shortCode,
								" ",
								footballUserGoals,
								" – ",
								footballRivalGoals,
								" ",
								tournamentActive && tournamentRounds[tournamentRoundIdx] ? tournamentRounds[tournamentRoundIdx].rivalTeam.shortCode : "COSMIC"
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-2",
							children: Array.from({ length: footballMaxKicks }).map((_, idx) => {
								const res = footballKickLog[idx];
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border ${res === "goal" ? "bg-emerald-500 border-emerald-300 text-slate-950" : res === "save" ? "bg-rose-600 border-rose-400 text-white" : "bg-slate-900 border-slate-700 text-slate-400"}`,
									children: res === "goal" ? "G" : res === "save" ? "X" : idx + 1
								}, idx);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-sky-500/25 bg-[#061E19] p-4 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 text-xs text-sky-200",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Topic: ", currentSportQ.conceptTag] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										"aria-label": "Switch football striker",
										disabled: Boolean(sportsFeedback),
										value: footballStar,
										onChange: (e) => {
											playClickSound();
											const s = findSportStar("football", e.target.value);
											setFootballStar(s.id);
											setFootballTeam(s.defaultTeamId);
										},
										className: "min-h-[30px] rounded-lg bg-slate-900 border border-sky-500/35 px-2 text-[11px] font-semibold text-white",
										children: getStarsForSport("football").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: s.id,
											children: s.shortLabel
										}, s.id))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										"aria-label": "Switch football team",
										disabled: Boolean(sportsFeedback),
										value: footballTeam,
										onChange: (e) => {
											playClickSound();
											setFootballTeam(e.target.value);
										},
										className: "min-h-[30px] rounded-lg bg-slate-900 border border-sky-500/35 px-2 text-[11px] font-semibold text-white",
										children: getTeamsForSport("football").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: t.id,
											children: [
												t.shortCode,
												" · ",
												t.name
											]
										}, t.id))
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FootballGoalStage, {
								zone: footballZone,
								keeperDive: footballKeeperDive,
								ballState: footballBallState,
								animKey: animTick,
								star: footballStar,
								teamId: footballTeam
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-3 gap-2",
								children: [
									{
										z: "left",
										label: "Aim Top Left"
									},
									{
										z: "center",
										label: "Aim Top Center"
									},
									{
										z: "right",
										label: "Aim Top Right"
									}
								].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: Boolean(sportsFeedback),
									onClick: () => {
										playClickSound();
										setFootballZone(item.z);
									},
									className: `min-h-[42px] rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${footballZone === item.z ? "border-sky-400 bg-sky-500/25 text-sky-100" : "border-slate-700 bg-slate-900/70 text-slate-300"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "w-3.5 h-3.5" }), item.label]
								}, item.z))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4",
						children: [
							questionTimerBar,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-display text-lg font-bold text-white",
								children: [
									"Kick ",
									footballKickNum + (sportsFeedback ? 0 : 1),
									"/",
									footballMaxKicks,
									": ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
										inline: true,
										content: currentSportQ.prompt
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: currentSportQ.options.map((opt, idx) => {
									const isAnswer = opt.trim().toLowerCase() === currentSportQ.correctAnswer.trim().toLowerCase();
									const isChosen = sportsFeedback?.chosen === opt;
									let style = "border-slate-700 bg-slate-950/80 text-slate-100 hover:border-sky-400";
									if (sportsFeedback) {
										if (isAnswer) style = "border-emerald-500 bg-emerald-500/20 text-emerald-100 font-semibold";
										else if (isChosen) style = "border-rose-500 bg-rose-500/20 text-rose-100";
									}
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: Boolean(sportsFeedback),
										onClick: () => handleFootballKick(opt),
										className: `min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm cursor-pointer flex items-center gap-3 ${style}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-6 h-6 rounded-md bg-slate-800 text-xs font-mono font-bold flex items-center justify-center shrink-0",
											children: String.fromCharCode(65 + idx)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "flex-1",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: opt
											})
										})]
									}, opt);
								})
							}),
							sportsFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `font-bold ${sportsFeedback.isCorrect ? "text-emerald-300" : "text-rose-300"}`,
										children: sportsFeedback.headline
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-300",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: sportsFeedback.explanation
										})
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleFootballNextKick,
									className: "min-h-[44px] px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer shrink-0",
									children: footballKickNum >= footballMaxKicks ? "View Trophy Result" : "Next Penalty Kick →"
								})]
							})
						]
					})
				]
			}),
			screen === "PLAYING" && selectedMode === "track" && currentSportQ && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-amber-500/35 overflow-hidden bg-gradient-to-b from-[#1E1118] via-[#0B1024] to-[#050814] text-white shadow-2xl p-5 sm:p-7 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-amber-500/20",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SportStarAvatar, {
								sport: "track",
								starId: trackStar,
								teamId: trackTeam,
								size: 42
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-amber-300 font-semibold flex items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamCrestBadge, {
										sport: "track",
										teamId: trackTeam,
										size: 15
									}),
									"100m Track Sprint Hurdles · Hurdle ",
									trackHurdle + (sportsFeedback ? 0 : 1),
									"/",
									trackMaxHurdles
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-display text-xl font-bold tabular-nums",
								children: [
									"Your Distance: ",
									trackDistance,
									"m / 100m · Streak x",
									Math.max(1, trackStreak)
								]
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								"aria-label": "Switch track athlete",
								disabled: Boolean(sportsFeedback),
								value: trackStar,
								onChange: (e) => {
									const s = findSportStar("track", e.target.value);
									setTrackStar(s.id);
									setTrackTeam(s.defaultTeamId);
								},
								className: "min-h-[30px] rounded-lg bg-slate-900 border border-amber-500/35 px-2 text-[11px] font-semibold text-white",
								children: getStarsForSport("track").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: s.id,
									children: s.name
								}, s.id))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								"aria-label": "Switch track team",
								disabled: Boolean(sportsFeedback),
								value: trackTeam,
								onChange: (e) => setTrackTeam(e.target.value),
								className: "min-h-[30px] rounded-lg bg-slate-900 border border-amber-500/35 px-2 text-[11px] font-semibold text-white",
								children: getTeamsForSport("track").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: t.id,
									children: [
										t.shortCode,
										" · ",
										t.name
									]
								}, t.id))
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackRaceStage, {
						heroLabel: `${profile.displayName} + Viggi`,
						trackDistance,
						rival1: trackRival1,
						rival2: trackRival2,
						isHopping: trackHopping,
						animKey: animTick,
						star: trackStar,
						teamId: trackTeam
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4",
						children: [
							questionTimerBar,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-display text-lg font-bold text-white",
								children: [
									"Hurdle ",
									trackHurdle + (sportsFeedback ? 0 : 1),
									": ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
										inline: true,
										content: currentSportQ.prompt
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: currentSportQ.options.map((opt, idx) => {
									const isAnswer = opt.trim().toLowerCase() === currentSportQ.correctAnswer.trim().toLowerCase();
									const isChosen = sportsFeedback?.chosen === opt;
									let style = "border-slate-700 bg-slate-950/80 text-slate-100 hover:border-amber-400";
									if (sportsFeedback) {
										if (isAnswer) style = "border-emerald-500 bg-emerald-500/20 text-emerald-100 font-semibold";
										else if (isChosen) style = "border-rose-500 bg-rose-500/20 text-rose-100";
									}
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: Boolean(sportsFeedback),
										onClick: () => handleTrackAnswer(opt),
										className: `min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm cursor-pointer flex items-center gap-3 ${style}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-6 h-6 rounded-md bg-slate-800 text-xs font-mono font-bold flex items-center justify-center shrink-0",
											children: String.fromCharCode(65 + idx)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "flex-1",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: opt
											})
										})]
									}, opt);
								})
							}),
							sportsFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `font-bold ${sportsFeedback.isCorrect ? "text-emerald-300" : "text-rose-300"}`,
										children: sportsFeedback.headline
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-300",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: sportsFeedback.explanation
										})
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleTrackNextHurdle,
									className: "min-h-[44px] px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer shrink-0",
									children: trackDistance >= 100 || trackHurdle >= trackMaxHurdles ? "Cross Finish Line" : "Sprint Next Hurdle →"
								})]
							})
						]
					})
				]
			}),
			screen === "PLAYING" && selectedMode === "basketball" && currentSportQ && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-orange-500/35 overflow-hidden bg-gradient-to-b from-[#231208] via-[#111222] to-[#050814] text-white shadow-2xl p-5 sm:p-7 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-orange-500/20",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-orange-300 uppercase tracking-wider font-semibold flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamCrestBadge, {
								sport: "basketball",
								teamId: bballTeam,
								size: 16
							}), "Basketball 3-Point Shootout"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-display text-2xl font-bold tabular-nums",
							children: [
								findSportTeam("basketball", bballTeam).shortCode,
								" ",
								bballScore,
								" – ",
								bballRivalScore,
								" ",
								tournamentActive && tournamentRounds[tournamentRoundIdx] ? tournamentRounds[tournamentRoundIdx].rivalTeam.shortCode : "Nebula Hoops"
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": "Switch basketball star",
									disabled: Boolean(sportsFeedback),
									value: bballStar,
									onChange: (e) => {
										const s = findSportStar("basketball", e.target.value);
										setBballStar(s.id);
										setBballTeam(s.defaultTeamId);
									},
									className: "min-h-[30px] rounded-lg bg-slate-900 border border-orange-500/35 px-2 text-[11px] font-semibold text-white",
									children: getStarsForSport("basketball").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: s.id,
										children: s.shortLabel
									}, s.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": "Switch basketball team",
									disabled: Boolean(sportsFeedback),
									value: bballTeam,
									onChange: (e) => setBballTeam(e.target.value),
									className: "min-h-[30px] rounded-lg bg-slate-900 border border-orange-500/35 px-2 text-[11px] font-semibold text-white",
									children: getTeamsForSport("basketball").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: t.id,
										children: [
											t.shortCode,
											" · ",
											t.name
										]
									}, t.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: doubleBoosterCharges <= 0 || doubleBoosterActive || Boolean(sportsFeedback),
									onClick: activateDoubleBooster,
									className: `min-h-[36px] inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-semibold cursor-pointer disabled:opacity-45 ${doubleBoosterActive ? "border-amber-400 bg-amber-500/25 text-amber-200" : "border-orange-400/40 bg-slate-900/80 text-orange-200"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3.5 h-3.5 text-amber-400" }), doubleBoosterActive ? "2× Shot Armed!" : `2× Booster (${doubleBoosterCharges})`]
								}),
								Array.from({ length: bballMaxShots }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums border ${bballShotLog[i] && bballShotLog[i] !== "0" ? "bg-emerald-500/20 border-emerald-400 text-emerald-200" : bballShotLog[i] === "0" ? "bg-rose-500/20 border-rose-400 text-rose-200" : "bg-slate-900 border-slate-700 text-slate-400"}`,
									children: bballShotLog[i] || `S${i + 1}`
								}, i))
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-orange-500/25 bg-[#1B100A] p-4 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BasketballCourtStage, {
							arcState: bballArcState,
							shotChoice: bballShotChoice,
							animKey: animTick,
							star: bballStar,
							teamId: bballTeam
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [{
								val: 2,
								label: "Mid-Range Jumper (+2 pts)"
							}, {
								val: 3,
								label: "Deep Three-Pointer (+3 pts)"
							}].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: Boolean(sportsFeedback),
								onClick: () => {
									playClickSound();
									setBballShotChoice(s.val);
								},
								className: `min-h-[42px] rounded-xl border text-xs font-semibold cursor-pointer ${bballShotChoice === s.val ? "border-orange-400 bg-orange-500/25 text-orange-100" : "border-slate-700 bg-slate-900/70 text-slate-300"}`,
								children: s.label
							}, s.val))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4",
						children: [
							questionTimerBar,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-display text-lg font-bold text-white",
								children: [
									"Shot ",
									bballShotNum + (sportsFeedback ? 0 : 1),
									"/",
									bballMaxShots,
									": ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
										inline: true,
										content: currentSportQ.prompt
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: currentSportQ.options.map((opt, idx) => {
									const isAnswer = opt.trim().toLowerCase() === currentSportQ.correctAnswer.trim().toLowerCase();
									const isChosen = sportsFeedback?.chosen === opt;
									let style = "border-slate-700 bg-slate-950/80 text-slate-100 hover:border-orange-400";
									if (sportsFeedback) {
										if (isAnswer) style = "border-emerald-500 bg-emerald-500/20 text-emerald-100 font-semibold";
										else if (isChosen) style = "border-rose-500 bg-rose-500/20 text-rose-100";
									}
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: Boolean(sportsFeedback),
										onClick: () => handleBasketballShot(opt),
										className: `min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm cursor-pointer flex items-center gap-3 ${style}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-6 h-6 rounded-md bg-slate-800 text-xs font-mono font-bold flex items-center justify-center shrink-0",
											children: String.fromCharCode(65 + idx)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "flex-1",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: opt
											})
										})]
									}, opt);
								})
							}),
							sportsFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `font-bold ${sportsFeedback.isCorrect ? "text-emerald-300" : "text-rose-300"}`,
										children: sportsFeedback.headline
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-300",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: sportsFeedback.explanation
										})
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleBasketballNext,
									className: "min-h-[44px] px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold cursor-pointer shrink-0",
									children: bballShotNum >= bballMaxShots ? "View Final Box Score" : "Next Possession →"
								})]
							})
						]
					})
				]
			}),
			screen === "PLAYING" && selectedMode === "badminton" && currentSportQ && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-teal-500/35 overflow-hidden bg-gradient-to-b from-[#07201E] via-[#071324] to-[#050814] text-white shadow-2xl p-5 sm:p-7 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-teal-500/20",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-teal-300 uppercase tracking-wider font-semibold flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamCrestBadge, {
									sport: "badminton",
									teamId: badminTeam,
									size: 16
								}),
								"Badminton Singles Smash (First to ",
								badminTarget,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-display text-2xl font-bold tabular-nums",
							children: [
								findSportTeam("badminton", badminTeam).shortCode,
								" ",
								badminScore,
								" – ",
								badminRivalScore,
								" ",
								tournamentActive && tournamentRounds[tournamentRoundIdx] ? tournamentRounds[tournamentRoundIdx].rivalTeam.shortCode : "Cosmic Shuttler"
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": "Switch badminton player",
									disabled: Boolean(sportsFeedback),
									value: badminStar,
									onChange: (e) => {
										const s = findSportStar("badminton", e.target.value);
										setBadminStar(s.id);
										setBadminTeam(s.defaultTeamId);
									},
									className: "min-h-[30px] rounded-lg bg-slate-900 border border-teal-500/35 px-2 text-[11px] font-semibold text-white",
									children: getStarsForSport("badminton").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: s.id,
										children: s.shortLabel
									}, s.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": "Switch badminton team",
									disabled: Boolean(sportsFeedback),
									value: badminTeam,
									onChange: (e) => setBadminTeam(e.target.value),
									className: "min-h-[30px] rounded-lg bg-slate-900 border border-teal-500/35 px-2 text-[11px] font-semibold text-white",
									children: getTeamsForSport("badminton").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: t.id,
										children: [
											t.shortCode,
											" · ",
											t.name
										]
									}, t.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: doubleBoosterCharges <= 0 || doubleBoosterActive || Boolean(sportsFeedback),
									onClick: activateDoubleBooster,
									className: `min-h-[36px] inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-semibold cursor-pointer disabled:opacity-45 ${doubleBoosterActive ? "border-amber-400 bg-amber-500/25 text-amber-200" : "border-teal-400/40 bg-slate-900/80 text-teal-200"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3.5 h-3.5 text-amber-400" }), doubleBoosterActive ? "2× Rally Armed!" : `2× Booster (${doubleBoosterCharges})`]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-teal-500/25 bg-[#051B18] p-4 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadmintonCourtStage, {
							shuttleFx: badminShuttleFx,
							shotPts: badminShot,
							animKey: animTick,
							star: badminStar,
							teamId: badminTeam
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-3 gap-2",
							children: [
								{
									val: 2,
									label: "Net Drop (+2)"
								},
								{
									val: 3,
									label: "Cross Smash (+3)"
								},
								{
									val: 4,
									label: "Jump Smash (+4)"
								}
							].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: Boolean(sportsFeedback),
								onClick: () => {
									playClickSound();
									setBadminShot(s.val);
								},
								className: `min-h-[42px] rounded-xl border text-xs font-semibold cursor-pointer ${badminShot === s.val ? "border-teal-400 bg-teal-500/25 text-teal-100" : "border-slate-700 bg-slate-900/70 text-slate-300"}`,
								children: s.label
							}, s.val))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4",
						children: [
							questionTimerBar,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-display text-lg font-bold text-white",
								children: [
									"Rally ",
									sportsIdx + 1,
									": ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
										inline: true,
										content: currentSportQ.prompt
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: currentSportQ.options.map((opt, idx) => {
									const isAnswer = opt.trim().toLowerCase() === currentSportQ.correctAnswer.trim().toLowerCase();
									const isChosen = sportsFeedback?.chosen === opt;
									let style = "border-slate-700 bg-slate-950/80 text-slate-100 hover:border-teal-400";
									if (sportsFeedback) {
										if (isAnswer) style = "border-emerald-500 bg-emerald-500/20 text-emerald-100 font-semibold";
										else if (isChosen) style = "border-rose-500 bg-rose-500/20 text-rose-100";
									}
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: Boolean(sportsFeedback),
										onClick: () => handleBadmintonRally(opt),
										className: `min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm cursor-pointer flex items-center gap-3 ${style}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-6 h-6 rounded-md bg-slate-800 text-xs font-mono font-bold flex items-center justify-center shrink-0",
											children: String.fromCharCode(65 + idx)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "flex-1",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: opt
											})
										})]
									}, opt);
								})
							}),
							sportsFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `font-bold ${sportsFeedback.isCorrect ? "text-emerald-300" : "text-rose-300"}`,
										children: sportsFeedback.headline
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-300",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: sportsFeedback.explanation
										})
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleBadmintonNext,
									className: "min-h-[44px] px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold cursor-pointer shrink-0",
									children: badminScore >= badminTarget || badminRivalScore >= badminTarget || sportsIdx >= sportsQuestions.length - 1 ? "View Championship Trophy" : "Next Rally Serve →"
								})]
							})
						]
					})
				]
			}),
			screen === "PLAYING" && selectedMode === "cinema" && currentSportQ && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-fuchsia-500/35 overflow-hidden bg-gradient-to-b from-[#230926] via-[#0F1026] to-[#050814] text-white shadow-2xl p-5 sm:p-7 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-fuchsia-500/20",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-fuchsia-300 uppercase tracking-wider font-semibold flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clapperboard, { className: "w-3.5 h-3.5" }), cinemaMovieLabels[currentSportQ.id] || `${cinemaGenre} · Reel ${cinemaReelNum + 1}`]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-display text-2xl font-bold tabular-nums mt-0.5",
							children: [
								"Box Office: ₹",
								cinemaBoxOfficeCr,
								" Cr / ₹",
								cinemaTargetCr,
								" Cr Target"
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-1 text-sm font-bold text-amber-300 tabular-nums",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-4 h-4 fill-amber-400 text-amber-400" }),
									cinemaAudienceRating,
									" / 5"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: doubleBoosterCharges <= 0 || doubleBoosterActive || Boolean(sportsFeedback),
								onClick: activateDoubleBooster,
								className: `min-h-[36px] inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-semibold cursor-pointer disabled:opacity-45 ${doubleBoosterActive ? "border-amber-400 bg-amber-500/25 text-amber-200" : "border-fuchsia-400/40 bg-slate-900/80 text-fuchsia-200"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3.5 h-3.5 text-amber-400" }), doubleBoosterActive ? "₹45 Cr Premiere Armed!" : `Blockbuster 2× (${doubleBoosterCharges})`]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CinemaReelVisualizer, {
						reelNum: cinemaReelNum + (sportsFeedback ? 0 : 1),
						totalReels: cinemaTotalReels,
						boxOfficeCr: cinemaBoxOfficeCr,
						targetCr: cinemaTargetCr,
						conceptTag: currentSportQ.conceptTag
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4",
						children: [
							questionTimerBar,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg font-bold text-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
									inline: true,
									content: currentSportQ.prompt
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: currentSportQ.options.map((opt, idx) => {
									const isAnswer = opt.trim().toLowerCase() === currentSportQ.correctAnswer.trim().toLowerCase();
									const isChosen = sportsFeedback?.chosen === opt;
									let style = "border-slate-700 bg-slate-950/80 text-slate-100 hover:border-fuchsia-400";
									if (sportsFeedback) {
										if (isAnswer) style = "border-emerald-500 bg-emerald-500/20 text-emerald-100 font-semibold";
										else if (isChosen) style = "border-rose-500 bg-rose-500/20 text-rose-100";
									}
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: Boolean(sportsFeedback),
										onClick: () => handleCinemaAnswer(opt),
										className: `min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm cursor-pointer flex items-center gap-3 ${style}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-6 h-6 rounded-md bg-slate-800 text-xs font-mono font-bold flex items-center justify-center shrink-0",
											children: String.fromCharCode(65 + idx)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "flex-1",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												inline: true,
												content: opt
											})
										})]
									}, opt);
								})
							}),
							sportsFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `font-bold ${sportsFeedback.isCorrect ? "text-emerald-300" : "text-rose-300"}`,
										children: sportsFeedback.headline
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-300",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: sportsFeedback.explanation
										})
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleCinemaNextReel,
									className: "min-h-[44px] px-5 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-semibold cursor-pointer shrink-0",
									children: cinemaReelNum >= cinemaTotalReels || sportsIdx >= sportsQuestions.length - 1 ? "View Box Office Verdict" : "Next Scene Reel →"
								})]
							})
						]
					})
				]
			}),
			screen === "PLAYING" && selectedMode === "boss" && currentBossQ && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative rounded-2xl border border-indigo-500/30 overflow-hidden bg-[#050814] text-white shadow-[0_24px_60px_-24px_rgba(99,102,241,0.45)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "/src/assets/images/arena_pro_stadium_scholar_1796733534887.jpg",
						alt: "Study Sphere competitive telemetry arena stage",
						referrerPolicy: "no-referrer",
						className: "absolute inset-0 w-full h-full object-cover opacity-35"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						viewBox: "0 0 800 400",
						className: "pointer-events-none absolute inset-0 w-full h-full opacity-20",
						"aria-hidden": "true",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "400",
							cy: "200",
							r: "170",
							fill: "none",
							stroke: "#818cf8",
							strokeWidth: "1",
							strokeDasharray: "6 8"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "400",
							cy: "200",
							r: "260",
							fill: "none",
							stroke: "#38bdf8",
							strokeWidth: "0.8"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative z-10 p-5 sm:p-7 space-y-5 bg-[#050814]/80 backdrop-blur-md",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossBattleArenaStage, {
								heroName: profile.displayName,
								boss: activeBoss,
								bossHp,
								heroHp,
								maxHeroHp,
								bossCombo,
								hitFlash,
								shieldActive,
								lastFloatingText: bossFloatingText,
								lastDamageKey: animTick
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										"aria-label": `Hero Health ${heroHp} of ${maxHeroHp}`,
										children: [Array.from({ length: maxHeroHp }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `w-4 h-4 transition-transform ${i < heroHp ? "text-rose-500 fill-rose-500" : "text-slate-700"}` }, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-slate-300 tabular-nums ml-1",
											children: [
												"HP ",
												heroHp,
												"/",
												maxHeroHp
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs sm:text-sm font-semibold text-slate-200 tabular-nums",
										children: [
											"Strike ",
											bossIndex + 1,
											" / ",
											activeBoss.questions.length,
											" · Score ",
											bossScore
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `text-xs font-bold tabular-nums ${bossCombo >= 2 ? "text-amber-400 ss-combo-flare" : "text-slate-400"}`,
										children: bossCombo >= 2 ? `Combo x${Math.min(4, 1 + Math.floor(bossCombo / 2))} (${bossCombo} streak)` : "Build streak for Combo"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-indigo-300 font-medium",
									children: ["Topic: ", currentBossQ.conceptTag]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: fiftyCharges <= 0 || Boolean(bossFeedback) || eliminatedOptions.length > 0,
											onClick: useFiftyFifty,
											className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-indigo-400 disabled:opacity-40 cursor-pointer",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5 text-sky-400" }),
												"50/50 Cut (",
												fiftyCharges,
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: hintCharges <= 0 || hintVisible,
											onClick: useHintPower,
											className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400 disabled:opacity-40 cursor-pointer",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "w-3.5 h-3.5 text-amber-400" }),
												"Hint (",
												hintCharges,
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: shieldCharges <= 0 || shieldActive || Boolean(bossFeedback),
											onClick: useShieldPower,
											className: "inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-400 disabled:opacity-40 cursor-pointer",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-3.5 h-3.5 text-emerald-400" }),
												"Aegis Shield (",
												shieldCharges,
												")"
											]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6 space-y-5 ${hitFlash === "good" ? "ss-pop" : hitFlash === "bad" ? "ss-shake" : ""}`,
								children: [
									questionTimerBar,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-lg sm:text-xl font-bold text-white leading-snug",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: currentBossQ.prompt
										})
									}),
									hintVisible && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200",
										children: ["Guardian Hint: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
											inline: true,
											content: currentBossQ.hint
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
										children: currentBossQ.options.map((opt, idx) => {
											const isEliminated = eliminatedOptions.includes(opt);
											const isSelected = bossFeedback?.chosen === opt;
											const isAnswer = opt.trim().toLowerCase() === currentBossQ.correctAnswer.trim().toLowerCase();
											let btnStyle = "border-slate-700 bg-slate-950/80 text-slate-100 hover:border-indigo-400 hover:bg-indigo-500/15";
											if (isEliminated) btnStyle = "border-slate-800 bg-slate-950/30 text-slate-600 line-through opacity-40";
											else if (bossFeedback) {
												if (isAnswer) btnStyle = "border-emerald-500 bg-emerald-500/20 text-emerald-100 font-semibold";
												else if (isSelected) btnStyle = "border-rose-500 bg-rose-500/20 text-rose-100";
												else btnStyle = "border-slate-800 bg-slate-950/50 text-slate-400";
											}
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: isEliminated || Boolean(bossFeedback),
												onClick: () => handleBossOptionPick(opt),
												className: `min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm transition-all cursor-pointer flex items-center gap-3 ${btnStyle}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "w-6 h-6 rounded-md bg-slate-800 text-slate-300 text-xs font-mono font-bold flex items-center justify-center shrink-0",
													children: String.fromCharCode(65 + idx)
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "flex-1",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
														inline: true,
														content: opt
													})
												})]
											}, opt);
										})
									}),
									bossFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-800",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start gap-2.5 text-xs",
											children: [bossFeedback.isCorrect ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400 shrink-0 mt-0.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4 text-rose-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: bossFeedback.isCorrect ? "text-emerald-200" : "text-amber-200",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
													inline: true,
													content: bossFeedback.message
												})
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: handleBossNext,
											className: "px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap",
											children: heroHp <= 0 || bossHp <= 0 || bossIndex >= activeBoss.questions.length - 1 ? "View Battle Summary" : "Next Strike →"
										})]
									})
								]
							})
						]
					})
				]
			}),
			screen === "PLAYING" && selectedMode === "sprint" && currentSprintCard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-6 space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `inline-flex items-center gap-1.5 text-lg font-bold tabular-nums ${sprintSeconds <= 10 ? "text-rose-500 ss-combo-flare" : "text-amber-600 dark:text-amber-400"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Timer, { className: "w-5 h-5" }),
									sprintSeconds,
									"s"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-sm font-semibold tabular-nums text-slate-900 dark:text-white",
								children: ["Score: ", sprintScore]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `text-xs font-semibold tabular-nums ${sprintCombo >= 2 ? "text-amber-500 dark:text-amber-400 ss-combo-flare" : "text-indigo-600 dark:text-indigo-400"}`,
							children: [
								"Streak: ",
								sprintCombo,
								" (Multiplier x",
								Math.min(5, 1 + Math.floor(sprintCombo / 2)),
								")"
							]
						}, sprintCombo)]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full bg-gradient-to-r from-amber-500 to-rose-500 transition-all duration-300",
							style: { width: `${sprintSeconds / 60 * 100}%` }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-subtle rounded-2xl p-4 sm:p-8 text-center space-y-5 ss-sprint-enter",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400",
								children: [currentSprintCard.subject, " · Fact or Myth?"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-display text-lg sm:text-2xl font-bold text-slate-900 dark:text-white max-w-2xl mx-auto leading-snug",
								children: [
									"“",
									currentSprintCard.statement,
									"”"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2.5 sm:gap-4 max-w-md mx-auto pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => answerSprint(true),
									className: "min-h-[52px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm px-3 sm:px-6 py-3 cursor-pointer transition-transform active:scale-95",
									children: ["TRUE FACT", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: " (Key 1)"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => answerSprint(false),
									className: "min-h-[52px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs sm:text-sm px-3 sm:px-6 py-3 cursor-pointer transition-transform active:scale-95",
									children: ["MYTH / FALSE", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: " (Key 2)"
									})]
								})]
							})
						]
					}, sprintIdx),
					sprintFlash && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${sprintFlash.ok ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200" : "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200"}`,
						children: [sprintFlash.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: sprintFlash.reason })]
					})
				]
			}),
			screen === "PLAYING" && selectedMode === "memory" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-6 space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200/80 dark:border-slate-800/80",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-lg font-bold text-slate-900 dark:text-white",
						children: selectedMemoryDeck.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "Match each concept name with its formula or biological function."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4 text-xs font-semibold tabular-nums",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Moves: ", memoryMoves] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Time: ",
								memorySeconds,
								"s"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => startMemoryGame(selectedMemoryDeck),
								className: "inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), "New Pairs"]
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
					children: memoryCards.map((card, idx) => {
						const isOpen = card.matched || flippedIndices.includes(idx);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => handleMemoryFlip(idx),
							disabled: card.matched,
							"aria-label": isOpen ? card.text : `Hidden formula card ${idx + 1}`,
							className: "ss-card-scene min-h-[104px] w-full text-center cursor-pointer disabled:cursor-default focus:outline-none",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `ss-card-inner ${isOpen ? "is-flipped" : ""}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "ss-card-face rounded-xl border border-slate-300/80 dark:border-slate-700/80 ss-glass-subtle hover:border-indigo-400 flex flex-col items-center justify-center p-3 gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-indigo-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-mono font-bold text-slate-500 dark:text-slate-400",
										children: "?"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `ss-card-face ss-card-face-back rounded-xl border p-3 flex items-center justify-center ${card.matched ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200 font-semibold shadow-[0_0_20px_-6px_rgba(16,185,129,0.5)]" : "border-indigo-500 bg-indigo-500/15 text-slate-900 dark:text-white font-semibold shadow-[0_0_20px_-6px_rgba(99,102,241,0.45)]"}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs sm:text-sm leading-snug",
										children: card.text
									})
								})]
							})
						}, card.uid);
					})
				})]
			}),
			screen === "PLAYING" && selectedMode === "vault" && currentVaultClue && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-5 sm:p-7 space-y-5 border border-amber-500/35",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800/80",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-4 h-4" }),
								"Classroom Escape Vault · ",
								currentVaultClue.subject
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white",
							children: [
								"Decode Dial ",
								vaultDialIdx + 1,
								" of 4"
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								playClickSound();
								setVaultHintVisible(true);
							},
							className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 px-3.5 py-2 text-xs font-semibold text-amber-700 dark:text-amber-200 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "w-4 h-4" }), "Show Concept Hint"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EscapeVaultStage, {
						digits: vaultDigits,
						activeDialIdx: vaultDialIdx,
						alarmStrikes: vaultStrikes,
						maxStrikes: 3,
						unlocked: vaultDigits.every((d) => d !== null)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-subtle rounded-2xl p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400",
								children: ["Vault Security Clue #", vaultDialIdx + 1]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white",
								children: currentVaultClue.prompt
							}),
							vaultHintVisible && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Hint:" }),
									" ",
									currentVaultClue.hint
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-5 gap-2 sm:gap-3 pt-1",
								children: [
									0,
									1,
									2,
									3,
									4,
									5,
									6,
									7,
									8,
									9
								].map((num) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleVaultDigitPick(num),
									className: "min-h-[52px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-amber-500 hover:bg-amber-500/10 font-display text-xl font-extrabold tabular-nums text-slate-900 dark:text-white cursor-pointer transition-transform active:scale-95",
									children: num
								}, num))
							})
						]
					}),
					vaultFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${vaultFeedback.ok ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200" : "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200"}`,
						children: [vaultFeedback.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: vaultFeedback.text })]
					})
				]
			}),
			screen === "PLAYING" && selectedMode === "scramble" && currentScrambleItem && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ss-glass-panel rounded-2xl p-5 sm:p-7 space-y-5 border border-indigo-500/35",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200/80 dark:border-slate-800/80",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `flex items-center gap-1.5 text-lg font-bold tabular-nums ${scrambleSeconds <= 12 ? "text-rose-500" : "text-amber-500"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Timer, { className: "w-5 h-5" }),
										scrambleSeconds,
										"s"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-sm font-semibold tabular-nums text-slate-900 dark:text-white",
									children: [
										"Solved: ",
										scrambleSolved,
										" / 5"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-sm font-semibold tabular-nums text-indigo-600 dark:text-indigo-400",
									children: ["Score: ", scrambleScore]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									playClickSound();
									setScrambleHintShown(true);
								},
								className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-200 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "w-3.5 h-3.5" }), "Hint"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleScrambleSkip,
								className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer",
								children: "Skip Term"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrambleRocketStage, {
						solvedCount: scrambleSolved,
						targetSolved: 5,
						combo: scrambleCombo,
						boostFx: scrambleBoostFx
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-subtle rounded-2xl p-5 space-y-5 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-semibold text-indigo-600 dark:text-indigo-400",
										children: [currentScrambleItem.subject, " · Unscramble the Key Concept"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-display text-base sm:text-xl font-bold text-slate-900 dark:text-white max-w-2xl mx-auto",
										children: [
											"“",
											currentScrambleItem.clue,
											"”"
										]
									}),
									scrambleHintShown && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-amber-600 dark:text-amber-300 pt-1",
										children: [
											"Hint: Starts with ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: currentScrambleItem.answer[0] }),
											" · ",
											currentScrambleItem.hint
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap items-center justify-center gap-2",
								children: currentScrambleItem.answer.split("").map((_, slotIdx) => {
									const filled = scramblePickedTiles[slotIdx];
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: !filled,
										onClick: () => handleScrambleUndoSlot(slotIdx),
										className: `w-10 h-11 sm:w-12 sm:h-12 rounded-xl border-2 font-display text-lg font-extrabold flex items-center justify-center transition-all ${filled ? "border-indigo-500 bg-indigo-600 text-white cursor-pointer hover:bg-rose-600 hover:border-rose-500" : "border-dashed border-slate-400/60 dark:border-slate-600 bg-slate-100/60 dark:bg-slate-900/60 text-transparent"}`,
										children: filled ? filled.char : "_"
									}, slotIdx);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap items-center justify-center gap-2 pt-2",
								children: scramblePoolTiles.map((tile, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: tile.used,
									onClick: () => handleScrambleTapTile(idx),
									className: `min-w-[44px] min-h-[46px] px-3 rounded-xl border font-display text-lg font-bold transition-transform ${tile.used ? "opacity-25 border-slate-300 dark:border-slate-800 cursor-default" : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-indigo-500 hover:-translate-y-0.5 text-slate-900 dark:text-white cursor-pointer active:scale-95 shadow-sm"}`,
									children: tile.char
								}, tile.uid))
							})
						]
					}),
					scrambleFlash && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${scrambleFlash.ok ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200" : "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200"}`,
						children: [scrambleFlash.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: scrambleFlash.text })]
					})
				]
			}),
			screen === "PLAYING" && selectedMode === "hotseat" && currentHotSeatQ && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-amber-500/40 overflow-hidden bg-gradient-to-b from-[#080d24] via-[#070f28] to-[#050814] text-white shadow-2xl p-5 sm:p-7 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-500/25",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "w-6 h-6 text-amber-400" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] font-bold uppercase tracking-wider text-amber-300",
								children: [
									"Millionaire Scholar Hot-Seat · Rung ",
									hotseatRungIdx + 1,
									" of ",
									HOTSEAT_LADDER_RUNGS.length
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-display text-lg font-bold text-white tabular-nums",
								children: [
									"Playing for ",
									HOTSEAT_LADDER_RUNGS[hotseatRungIdx]?.ptsLabel,
									" Knowledge Points"
								]
							})] })]
						}), hotseatRungIdx >= 1 && !hotseatFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleHotSeatWalkAway,
							className: "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-bold cursor-pointer tabular-nums",
							children: [
								"Bank ",
								HOTSEAT_LADDER_RUNGS[hotseatRungIdx - 1]?.ptsLabel,
								" Pts & Walk Away (+",
								HOTSEAT_LADDER_RUNGS[hotseatRungIdx - 1]?.xpTotal,
								" XP)"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MillionaireHotSeatStage, {
						currentRungIdx: hotseatRungIdx,
						status: hotseatStatus,
						animKey: animTick
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: !hotseatLifelines.fifty || Boolean(hotseatFeedback),
									onClick: useHotSeatFifty,
									className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-sky-400/45 bg-sky-500/15 hover:bg-sky-500/25 px-3.5 py-1.5 text-xs font-bold text-sky-200 cursor-pointer disabled:opacity-35",
									children: "50 : 50"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !hotseatLifelines.poll || Boolean(hotseatFeedback),
									onClick: useHotSeatPoll,
									className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/15 hover:bg-emerald-500/25 px-3.5 py-1.5 text-xs font-bold text-emerald-200 cursor-pointer disabled:opacity-35",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-3.5 h-3.5" }), "Audience Poll"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !hotseatLifelines.flip || !hotseatReserveQ || Boolean(hotseatFeedback),
									onClick: useHotSeatFlip,
									className: "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/25 px-3.5 py-1.5 text-xs font-bold text-amber-200 cursor-pointer disabled:opacity-35",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" }), "Flip Question"]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-slate-300",
							children: [
								currentHotSeatQ.subject,
								" · ",
								currentHotSeatQ.conceptTag
							]
						})]
					}),
					questionTimerBar,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-700/80 bg-slate-900/75 p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg sm:text-xl font-bold text-white leading-snug",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
									content: currentHotSeatQ.prompt,
									inline: true
								})
							}),
							hotseatPoll && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-emerald-500/35 bg-slate-950/90 p-3.5 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-bold text-emerald-300 uppercase tracking-wider",
									children: "Live Studio Audience Poll"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-1.5",
									children: hotseatPoll.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-12 items-center gap-2 text-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "col-span-5 truncate text-slate-200",
												children: row.option
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "col-span-5 h-2.5 rounded-full bg-slate-800 overflow-hidden",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-full rounded-full bg-emerald-400 transition-all duration-500",
													style: { width: `${row.pct}%` }
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "col-span-2 text-right font-bold tabular-nums text-emerald-300",
												children: [row.pct, "%"]
											})
										]
									}, row.option))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: currentHotSeatQ.options.map((opt, idx) => {
									const eliminated = hotseatEliminated.includes(opt);
									const isChosen = hotseatFeedback?.chosen === opt;
									const isRight = hotseatFeedback && opt === currentHotSeatQ.correctAnswer;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: eliminated || Boolean(hotseatFeedback),
										onClick: () => handleHotSeatPick(opt),
										className: `min-h-[52px] rounded-xl border p-3.5 text-left text-sm font-semibold transition-all cursor-pointer flex items-center gap-3 ${eliminated ? "opacity-20 border-slate-800 bg-slate-950 cursor-not-allowed line-through" : isRight ? "border-emerald-400 bg-emerald-500/25 text-white" : isChosen && !hotseatFeedback?.isCorrect ? "border-rose-500 bg-rose-500/25 text-white" : "border-amber-500/30 bg-slate-950/80 hover:border-amber-400 hover:bg-amber-500/10 text-slate-100"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold flex items-center justify-center shrink-0",
											children: String.fromCharCode(65 + idx)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "leading-snug",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormattedStudyText, {
												content: opt,
												inline: true
											})
										})]
									}, opt);
								})
							}),
							hotseatFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${hotseatFeedback.isCorrect ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-100" : "border-rose-400/50 bg-rose-500/15 text-rose-100"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs leading-relaxed",
									children: hotseatFeedback.message
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleHotSeatNext,
									className: "min-h-[40px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0",
									children: hotseatFeedback.isCorrect ? hotseatRungIdx + 1 >= HOTSEAT_LADDER_RUNGS.length ? "Claim Grand Crown →" : `Climb to Q${hotseatRungIdx + 2} →` : "Finish Run →"
								})]
							})
						]
					})
				]
			}),
			screen === "ROUND_SUMMARY" && summaryData && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative overflow-hidden ss-glass-panel rounded-2xl p-8 text-center space-y-6 ss-pop",
				children: [
					summaryData.won && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden",
						"aria-hidden": "true",
						children: [
							"#FBBF24",
							"#34D399",
							"#38BDF8",
							"#A78BFA",
							"#FB7185",
							"#FDE047"
						].map((color, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ss-confetti-drop absolute w-2.5 h-2.5 rounded-sm",
							style: {
								left: `${12 + i * 15}%`,
								top: "-8px",
								backgroundColor: color,
								animationDelay: `${i * .14}s`
							}
						}, color))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-14 h-14 rounded-2xl ss-btn-primary flex items-center justify-center mx-auto relative z-10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-7 h-7 text-white" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5 relative z-10",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
								children: summaryData.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-600 dark:text-slate-300",
								children: summaryData.subtitle
							}),
							summaryData.xpEarned > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 border border-amber-500/35 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-300 mt-1 tabular-nums",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }),
									"+",
									summaryData.xpEarned,
									" XP",
									typeof summaryData.coinsEarned === "number" && summaryData.coinsEarned > 0 ? ` & +${summaryData.coinsEarned} Sphere Coins` : "",
									" ",
									"Claimed"
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl mx-auto relative z-10",
						children: summaryData.statLines.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ss-glass-subtle rounded-xl p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: st.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-lg font-bold tabular-nums text-slate-900 dark:text-white mt-0.5",
								children: st.value
							})]
						}, st.label))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-center gap-3 pt-2 relative z-10",
						children: [
							selectedMode === "boss" && summaryData.nextBoss && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => startBossMatch(summaryData.nextBoss),
								className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-5 py-2.5 text-sm font-bold cursor-pointer whitespace-nowrap transition-colors",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-4 h-4" }),
									"Challenge Next Boss: ",
									summaryData.nextBoss.bossName,
									" →"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									if (selectedMode === "boss") {
										if (bossSourceMeta.isAi) handleSummonAiBoss();
										else startBossMatch(bossSourceMeta.template);
									} else if (selectedMode === "sprint") startSprintGame();
									else if (selectedMode === "memory") startMemoryGame(selectedMemoryDeck);
									else if (selectedMode === "vault") startVaultGame();
									else if (selectedMode === "scramble") startScrambleGame();
									else if (selectedMode === "hotseat") startHotSeatGame();
									else if (selectedMode === "tournament") handleStartTournament(tournamentSport);
									else startSportGame(selectedMode);
								},
								className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl ss-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" }), "Play Again (New Questions)"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setTournamentActive(false);
									setScreen("TITLE_MENU");
								},
								className: "min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), "Back to Arena Lobby"]
							})
						]
					})
				]
			})
		]
	});
};
export { GameArenaView };
