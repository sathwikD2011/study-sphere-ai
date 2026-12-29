import "./rolldown-runtime-IU03mCrw.js";
import { E as Trophy, Mr as require_react, l as require_jsx_runtime, qn as CircleCheck, yn as Flame } from "./vendor-ui-BomUguzy.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
function toLocalYmd(date) {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function extractDateString(val) {
	if (typeof val === "string" && /^\d{4}-\d{2}-\d{2}/.test(val)) return val.slice(0, 10);
	if (val && typeof val === "object" && "toDate" in val && typeof val.toDate === "function") return toLocalYmd(val.toDate());
	return null;
}
var SyllabusRingChart = ({ percentage, label = "Syllabus Complete", subtitle }) => {
	const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
	const r = 44;
	const c = 2 * Math.PI * r;
	const offset = c - clamped / 100 * c;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-28 h-28 shrink-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 112 112",
				className: "w-full h-full -rotate-90",
				"aria-label": `${clamped}% ${label}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
						id: "ssRingGrad",
						x1: "0%",
						y1: "0%",
						x2: "100%",
						y2: "100%",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "0%",
							stopColor: "var(--ss-accent, #6366f1)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "100%",
							stopColor: "var(--ss-accent-2, #38bdf8)"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "56",
						cy: "56",
						r: "52",
						fill: "none",
						stroke: "currentColor",
						strokeWidth: "1",
						strokeDasharray: "2 5",
						className: "text-slate-300 dark:text-slate-700"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "56",
						cy: "56",
						r,
						fill: "none",
						stroke: "currentColor",
						strokeWidth: "9",
						className: "text-slate-200 dark:text-slate-800/90"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "56",
						cy: "56",
						r,
						fill: "none",
						stroke: "url(#ssRingGrad)",
						strokeWidth: "9",
						strokeDasharray: c,
						strokeDashoffset: offset,
						strokeLinecap: "round",
						className: "transition-all duration-500"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 flex flex-col items-center justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-xl font-bold tabular-nums text-slate-900 dark:text-white",
					children: [clamped, "%"]
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-sm font-semibold text-slate-900 dark:text-slate-100",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-xs text-slate-500 dark:text-slate-400 mt-1",
			children: subtitle || "Calculated from completed chapters & concept understanding checks."
		})] })]
	});
};
var StreakHeatmapCard = ({ streakDays, lastStudyDate, studyPlans, exams, claims }) => {
	const today = /* @__PURE__ */ new Date();
	const todayStr = toLocalYmd(today);
	const activityCounts = /* @__PURE__ */ new Map();
	const bump = (dateStr, amount = 1) => {
		if (!dateStr) return;
		activityCounts.set(dateStr, (activityCounts.get(dateStr) || 0) + amount);
	};
	for (const p of studyPlans) if (p.completed) bump(p.date, 1);
	for (const e of exams) bump(extractDateString(e.evaluation?.evaluatedAt) || extractDateString(e.createdAt), 2);
	for (const c of claims) bump(extractDateString(c.createdAt), 1);
	const streakAnchor = lastStudyDate && /^\d{4}-\d{2}-\d{2}/.test(lastStudyDate) ? lastStudyDate.slice(0, 10) : todayStr;
	const anchorDate = /* @__PURE__ */ new Date(`${streakAnchor}T12:00:00`);
	for (let i = 0; i < Math.min(28, Math.max(0, streakDays)); i++) {
		const d = new Date(anchorDate);
		d.setDate(anchorDate.getDate() - i);
		const key = toLocalYmd(d);
		if (!activityCounts.has(key)) activityCounts.set(key, 1);
	}
	const days = [];
	for (let offset = 27; offset >= 0; offset--) {
		const d = new Date(today);
		d.setDate(today.getDate() - offset);
		const key = toLocalYmd(d);
		days.push({
			date: key,
			label: d.toLocaleDateString(void 0, {
				month: "short",
				day: "numeric"
			}),
			count: activityCounts.get(key) || 0,
			isToday: key === todayStr
		});
	}
	const active28Count = days.filter((d) => d.count > 0).length;
	const studiedToday = (activityCounts.get(todayStr) || 0) > 0 || streakAnchor === todayStr;
	const nextMilestone = streakDays < 7 ? 7 : streakDays < 14 ? 14 : streakDays < 30 ? 30 : streakDays + 10;
	const milestonePct = Math.min(100, Math.round(streakDays / nextMilestone * 100));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ss-glass-panel rounded-2xl p-6 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-4 h-4 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-base font-semibold text-slate-900 dark:text-white",
						children: "Consistency & 28-Day Streak Heatmap"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: `inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${studiedToday ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/15 text-amber-700 dark:text-amber-300"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), studiedToday ? "Studied Today" : "Pending Today"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-3 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-subtle rounded-xl p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] text-slate-500 dark:text-slate-400",
							children: "Current Streak"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xl font-bold tabular-nums text-amber-500 mt-0.5",
							children: [streakDays, "d"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-subtle rounded-xl p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] text-slate-500 dark:text-slate-400",
							children: "28-Day Active"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5",
							children: [active28Count, "/28"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ss-glass-subtle rounded-xl p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] text-slate-500 dark:text-slate-400",
							children: "Next Goal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xl font-bold tabular-nums text-indigo-500 dark:text-indigo-400 mt-0.5",
							children: [nextMilestone, "d"]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-7 gap-1.5",
					children: days.map((d) => {
						const tone = d.count >= 3 ? "bg-emerald-500 border-emerald-400" : d.count === 2 ? "bg-emerald-500/75 border-emerald-500/70" : d.count === 1 ? "bg-indigo-500/65 border-indigo-400/60" : "bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/60";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							title: `${d.label}: ${d.count} study ${d.count === 1 ? "activity" : "activities"}`,
							className: `h-6 rounded-md border flex items-center justify-center text-[10px] tabular-nums transition-colors ${tone} ${d.isToday ? "ring-2 ring-amber-400 ring-offset-1 ring-offset-white dark:ring-offset-slate-900" : ""}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: d.count > 0 ? "text-white font-semibold" : "text-slate-400 dark:text-slate-500",
								children: d.date.slice(8)
							})
						}, d.date);
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "28 days ago" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rest" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-3 h-3 rounded-sm bg-slate-200 dark:bg-slate-800 inline-block" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-3 h-3 rounded-sm bg-indigo-500/65 inline-block" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-3 h-3 rounded-sm bg-emerald-500 inline-block" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Deep Focus" })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Today" })
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between text-xs text-slate-600 dark:text-slate-300 tabular-nums",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-3.5 h-3.5 text-amber-500" }),
							nextMilestone,
							"-Day Gentle Streak Milestone"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [milestonePct, "%"] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500",
						style: { width: `${milestonePct}%` }
					})
				})]
			})
		]
	});
};
var SubjectProgressGroupedBars = ({ items }) => {
	if (items.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-slate-500 dark:text-slate-400 py-4",
		children: "Select your subjects to track syllabus completion, concept clarity, and exam mastery bars."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block" }), " Syllabus %"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2.5 h-2.5 rounded-sm bg-sky-500 inline-block" }), " Concept Clarity %"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" }), " Exam Avg %"]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-3.5",
			children: items.map((item) => {
				const syl = Math.max(0, Math.min(100, Math.round(item.syllabusPct)));
				const clar = Math.max(0, Math.min(100, Math.round(item.clarityPct)));
				const ex = item.examAvgPct !== null ? Math.max(0, Math.min(100, Math.round(item.examAvgPct))) : null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold text-slate-800 dark:text-slate-100",
							children: item.subject
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tabular-nums text-slate-500 dark:text-slate-400",
							children: [
								"Syl ",
								syl,
								"% · Clarity ",
								clar,
								"% · ",
								ex !== null ? `Exam ${ex}% (${item.examCount})` : "No exam yet"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full rounded-full bg-indigo-500 transition-all duration-500",
									style: { width: `${syl}%` }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full rounded-full bg-sky-500 transition-all duration-500",
									style: { width: `${clar}%` }
								})
							}),
							ex !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `h-full rounded-full transition-all duration-500 ${ex >= 80 ? "bg-emerald-500" : ex >= 60 ? "bg-amber-500" : "bg-rose-500"}`,
									style: { width: `${ex}%` }
								})
							})
						]
					})]
				}, item.subject);
			})
		})]
	});
};
var DailyStudyBarChart = ({ studyPlans, exams }) => {
	const today = /* @__PURE__ */ new Date();
	const buckets = Array.from({ length: 7 }, (_, idx) => {
		const d = new Date(today);
		d.setDate(today.getDate() - (6 - idx));
		const dateKey = toLocalYmd(d);
		const dayLabel = d.toLocaleDateString(void 0, { weekday: "short" });
		const dayPlans = studyPlans.filter((p) => p.date === dateKey);
		const completedMins = dayPlans.filter((p) => p.completed).reduce((acc, p) => acc + (p.durationMinutes || 0), 0);
		const plannedMins = dayPlans.reduce((acc, p) => acc + (p.durationMinutes || 0), 0);
		const examMins = exams.filter((e) => (extractDateString(e.evaluation?.evaluatedAt) || extractDateString(e.createdAt)) === dateKey).reduce((acc, e) => acc + (e.durationMinutes || 25), 0);
		return {
			dateKey,
			dayLabel,
			completedMins: completedMins + examMins,
			plannedMins: Math.max(plannedMins + examMins, completedMins + examMins)
		};
	});
	const maxMins = Math.max(90, ...buckets.map((b) => b.plannedMins));
	const totalWeekMins = buckets.reduce((acc, b) => acc + b.completedMins, 0);
	const width = 420;
	const height = 155;
	const padX = 28;
	const innerH = 113;
	const barSlot = 52;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-2 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-slate-500 dark:text-slate-400",
				children: ["7-Day Completed Focus: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
					className: "text-slate-900 dark:text-white tabular-nums",
					children: [totalWeekMins, " min"]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block" }), " Completed"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2.5 h-2.5 rounded-sm bg-slate-300 dark:bg-slate-700 inline-block" }), " Planned"]
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: `0 0 ${width} ${height}`,
			className: "w-full h-40",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
					id: "ssBarGrad",
					x1: "0",
					y1: "0",
					x2: "0",
					y2: "1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0%",
						stopColor: "var(--ss-accent-2, #38bdf8)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "100%",
						stopColor: "var(--ss-accent, #6366f1)"
					})]
				}) }),
				[60, Math.round(maxMins)].map((tick) => {
					const y = 131 - tick / maxMins * innerH;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: padX,
						y1: y,
						x2: 392,
						y2: y,
						stroke: "currentColor",
						strokeDasharray: "3 4",
						className: "text-slate-200 dark:text-slate-800"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
						x: 2,
						y: y + 3,
						fontSize: "9",
						fill: "currentColor",
						className: "text-slate-400 font-mono",
						children: [tick, "m"]
					})] }, tick);
				}),
				buckets.map((b, i) => {
					const xCenter = padX + i * barSlot + barSlot / 2;
					const barW = Math.min(24, barSlot * .54);
					const plannedH = Math.max(4, b.plannedMins / maxMins * innerH);
					const completedH = b.completedMins > 0 ? Math.max(4, b.completedMins / maxMins * innerH) : 0;
					const plannedY = 131 - plannedH;
					const completedY = 131 - completedH;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: xCenter - barW / 2,
							y: plannedY,
							width: barW,
							height: plannedH,
							rx: "4",
							fill: "currentColor",
							className: "text-slate-200 dark:text-slate-800/80"
						}),
						completedH > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: xCenter - barW / 2,
							y: completedY,
							width: barW,
							height: completedH,
							rx: "4",
							fill: "url(#ssBarGrad)"
						}),
						b.completedMins > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: xCenter,
							y: Math.max(10, completedY - 4),
							textAnchor: "middle",
							fontSize: "9",
							fontWeight: "600",
							fill: "currentColor",
							className: "text-slate-700 dark:text-slate-200 font-mono",
							children: b.completedMins
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: xCenter,
							y: 149,
							textAnchor: "middle",
							fontSize: "10",
							fill: "currentColor",
							className: "text-slate-500 dark:text-slate-400",
							children: b.dayLabel
						})
					] }, b.dateKey);
				})
			]
		})]
	});
};
var ScoreTrendChart = ({ points }) => {
	if (points.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-slate-500 dark:text-slate-400 py-6",
		children: "Your recent examination score progression will appear here after your first evaluation."
	});
	const width = 460;
	const height = 160;
	const padX = 32;
	const padY = 20;
	const innerW = 396;
	const innerH = 120;
	const coords = points.map((p, idx) => {
		return {
			x: points.length === 1 ? 230 : padX + idx / (points.length - 1) * innerW,
			y: padY + (100 - Math.max(0, Math.min(100, p.score))) / 100 * innerH,
			...p
		};
	});
	const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(" ");
	const areaPoints = coords.length > 1 ? `${coords[0].x},140 ${polylinePoints} ${coords[coords.length - 1].x},140` : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "w-full overflow-x-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: `0 0 ${width} ${height}`,
			className: "w-full min-w-[300px] h-40",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
					id: "scoreTrendFill",
					x1: "0",
					y1: "0",
					x2: "0",
					y2: "1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0%",
						stopColor: "var(--ss-accent, #6366f1)",
						stopOpacity: "0.32"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "100%",
						stopColor: "var(--ss-accent, #6366f1)",
						stopOpacity: "0.02"
					})]
				}) }),
				[
					25,
					50,
					75,
					100
				].map((tick) => {
					const y = padY + (100 - tick) / 100 * innerH;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: padX,
						y1: y,
						x2: 428,
						y2: y,
						stroke: "currentColor",
						strokeDasharray: "3 4",
						className: "text-slate-200 dark:text-slate-800"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
						x: 2,
						y: y + 3,
						fontSize: "9",
						fill: "currentColor",
						className: "text-slate-400 font-mono",
						children: [tick, "%"]
					})] }, tick);
				}),
				coords.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
					points: areaPoints,
					fill: "url(#scoreTrendFill)"
				}),
				coords.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
					fill: "none",
					stroke: "var(--ss-accent, #6366f1)",
					strokeWidth: "2.5",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					points: polylinePoints
				}),
				coords.map((c, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: c.x,
						cy: c.y,
						r: "8",
						fill: "var(--ss-accent, #6366f1)",
						opacity: "0.2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: c.x,
						cy: c.y,
						r: "4.2",
						fill: "var(--ss-accent-2, #38bdf8)",
						stroke: "var(--ss-accent, #6366f1)",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
						x: c.x,
						y: c.y - 9,
						textAnchor: "middle",
						fontSize: "10",
						fontWeight: "600",
						fill: "currentColor",
						className: "text-slate-800 dark:text-slate-100 font-mono",
						children: [Math.round(c.score), "%"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
						x: c.x,
						y: 157,
						textAnchor: "middle",
						fontSize: "9",
						fill: "currentColor",
						className: "text-slate-500 dark:text-slate-400",
						children: c.label.slice(0, 10)
					})
				] }, `${c.label}-${idx}`))
			]
		})
	});
};
var ExamAccuracyInfographic = ({ evaluation }) => {
	const results = evaluation.questionResults || [];
	const correct = results.filter((q) => q.status === "correct").length;
	const partial = results.filter((q) => q.status === "partial").length;
	const weak = results.filter((q) => q.status === "incorrect" || q.status === "unclear").length;
	const totalQ = Math.max(1, results.length);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-semibold text-slate-900 dark:text-white",
					children: "Question Accuracy & Chapter Mastery Infographic"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "tabular-nums text-slate-500 dark:text-slate-400",
					children: [
						correct,
						" Correct · ",
						partial,
						" Partial · ",
						weak,
						" Needs Work"
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex",
				children: [
					correct > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-emerald-500 h-full",
						style: { width: `${correct / totalQ * 100}%` }
					}),
					partial > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-amber-500 h-full",
						style: { width: `${partial / totalQ * 100}%` }
					}),
					weak > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-rose-500 h-full",
						style: { width: `${weak / totalQ * 100}%` }
					})
				]
			}),
			evaluation.chapterPerformance && evaluation.chapterPerformance.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2.5 pt-1",
				children: evaluation.chapterPerformance.map((cp) => {
					const pct = cp.totalMarks > 0 ? Math.round(cp.marksObtained / cp.totalMarks * 100) : 0;
					const color = cp.masteryStatus === "Strong" ? "bg-emerald-500" : cp.masteryStatus === "Developing" ? "bg-indigo-500" : "bg-amber-500";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-slate-800 dark:text-slate-200",
								children: cp.chapterOrConcept
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums text-slate-500 dark:text-slate-400",
								children: [
									cp.marksObtained,
									"/",
									cp.totalMarks,
									" (",
									pct,
									"%) · ",
									cp.masteryStatus
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `h-full rounded-full ${color}`,
								style: { width: `${pct}%` }
							})
						})]
					}, cp.chapterOrConcept);
				})
			})
		]
	});
};
var XpBreakdownBarChart = ({ claims, subjectXp, totalXp }) => {
	const rows = [
		{
			key: "daily_exam",
			label: "Daily Exams",
			color: "bg-indigo-500"
		},
		{
			key: "score_80",
			label: "80%+ Score Bonus",
			color: "bg-sky-500"
		},
		{
			key: "score_90",
			label: "90%+ Mastery Bonus",
			color: "bg-emerald-500"
		},
		{
			key: "chapter_complete",
			label: "Chapters Completed",
			color: "bg-violet-500"
		},
		{
			key: "revision",
			label: "Revisions & Teach-Back",
			color: "bg-amber-500"
		},
		{
			key: "improvement",
			label: "Score Improvements",
			color: "bg-rose-500"
		}
	].map((cat) => {
		const xp = claims.filter((c) => c.activityType === cat.key).reduce((acc, c) => acc + (c.xpAwarded || 0), 0);
		return {
			...cat,
			xp
		};
	});
	const maxCatXp = Math.max(30, ...rows.map((r) => r.xp));
	const subjectEntries = Object.entries(subjectXp || {}).sort((a, b) => b[1] - a[1]);
	const maxSubXp = Math.max(30, ...subjectEntries.map(([, val]) => val));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-1 lg:grid-cols-2 gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ss-glass-panel rounded-2xl p-6 space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-base font-semibold text-slate-900 dark:text-white",
					children: "XP Earned by Learning Activity"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-xs font-mono font-semibold text-indigo-500 dark:text-indigo-400 tabular-nums",
					children: [totalXp, " XP Total"]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-slate-700 dark:text-slate-300",
							children: r.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono font-semibold tabular-nums text-slate-900 dark:text-white",
							children: [
								"+",
								r.xp,
								" XP"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `h-full rounded-full transition-all duration-500 ${r.color}`,
							style: { width: `${Math.round(r.xp / maxCatXp * 100)}%` }
						})
					})]
				}, r.key))
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ss-glass-panel rounded-2xl p-6 space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-display text-base font-semibold text-slate-900 dark:text-white",
				children: "Subject-Wise XP Distribution"
			}), subjectEntries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-slate-500 dark:text-slate-400 py-4",
				children: "Complete chapters or daily exams in any subject to build your subject-wise XP bars."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: subjectEntries.map(([subject, xp]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-slate-800 dark:text-slate-200",
							children: subject
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400",
							children: [xp, " XP"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full rounded-full bg-emerald-500 transition-all duration-500",
							style: { width: `${Math.round(xp / maxSubXp * 100)}%` }
						})
					})]
				}, subject))
			})]
		})]
	});
};
var SyllabusUnitBars = ({ syllabus, progressMap }) => {
	const allChapters = syllabus.units.flatMap((u) => u.chapters);
	const completedCount = allChapters.filter((c) => progressMap[c.id]?.completed).length;
	const weakCount = allChapters.filter((c) => progressMap[c.id]?.isWeak).length;
	const avgClarity = allChapters.length > 0 ? Math.round(allChapters.reduce((acc, c) => acc + (progressMap[c.id]?.understandingScore ?? 50), 0) / allChapters.length) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-2 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "font-semibold text-slate-900 dark:text-white",
				children: [syllabus.subject, " Unit-Wise Progress & Concept Clarity"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "tabular-nums text-slate-500 dark:text-slate-400",
				children: [
					completedCount,
					"/",
					allChapters.length,
					" chapters done · Avg Clarity ",
					avgClarity,
					"% · ",
					weakCount,
					" flagged weak"
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-1 md:grid-cols-2 gap-3",
			children: syllabus.units.map((u) => {
				const done = u.chapters.filter((c) => progressMap[c.id]?.completed).length;
				const pct = u.chapters.length > 0 ? Math.round(done / u.chapters.length * 100) : 0;
				const clarity = u.chapters.length > 0 ? Math.round(u.chapters.reduce((acc, c) => acc + (progressMap[c.id]?.understandingScore ?? 50), 0) / u.chapters.length) : 0;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3 space-y-1.5 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-slate-800 dark:text-slate-100 truncate",
								children: u.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums text-slate-500 shrink-0",
								children: [
									done,
									"/",
									u.chapters.length,
									" (",
									pct,
									"%)"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full rounded-full bg-indigo-500",
								style: { width: `${pct}%` }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-slate-500 dark:text-slate-400 tabular-nums",
							children: [
								"Concept Clarity Avg: ",
								clarity,
								"%"
							]
						})
					]
				}, u.id);
			})
		})]
	});
};
export { SubjectProgressGroupedBars as a, XpBreakdownBarChart as c, StreakHeatmapCard as i, ExamAccuracyInfographic as n, SyllabusRingChart as o, ScoreTrendChart as r, SyllabusUnitBars as s, DailyStudyBarChart as t };
