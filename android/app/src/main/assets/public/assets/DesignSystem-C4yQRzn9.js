import "./rolldown-runtime-IU03mCrw.js";
import { Mr as require_react, l as require_jsx_runtime } from "./vendor-ui-BomUguzy.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
var PageHeader = ({ title, description, meta, actions, className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: `flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/70 dark:border-slate-800/70 ${className}`,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 space-y-1",
		children: [
			meta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium text-indigo-600 dark:text-indigo-300",
				children: meta
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight",
				children: title
			}),
			description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed",
				children: description
			})
		]
	}), actions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap items-center gap-2 shrink-0",
		children: actions
	})]
});
var PAD_MAP = {
	none: "",
	sm: "p-4",
	md: "p-5 sm:p-6",
	lg: "p-6 sm:p-7"
};
var SurfaceCard = ({ children, className = "", padded = "md", interactive = false, onClick, ariaLabel }) => {
	const classes = `ss-glass-panel rounded-2xl ${PAD_MAP[padded]} ${interactive ? "ss-glass-interactive cursor-pointer text-left w-full" : ""} ${className}`;
	if (onClick) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		"aria-label": ariaLabel,
		className: classes,
		children
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: classes,
		children
	});
};
var SectionHeading = ({ title, subtitle, action, className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: `flex items-baseline justify-between gap-3 ${className}`,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white",
			children: title
		}), subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed",
			children: subtitle
		})]
	}), action && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "shrink-0",
		children: action
	})]
});
function WorkspaceTabs({ tabs, activeId, onChange, variant = "segmented", ariaLabel = "Workspace sections", className = "" }) {
	if (variant === "underline") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "tablist",
		"aria-label": ariaLabel,
		className: `flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-slate-200/80 dark:border-slate-800/80 ${className}`,
		children: tabs.map((tab) => {
			const Icon = tab.icon;
			const active = tab.id === activeId;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				role: "tab",
				"aria-selected": active,
				onClick: () => onChange(tab.id),
				className: `relative min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${active ? "text-indigo-600 dark:text-indigo-300 font-semibold" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
				children: [
					Icon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4 shrink-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tab.label }),
					typeof tab.count === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-slate-400 dark:text-slate-500 tabular-nums",
						children: tab.count
					}),
					active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-indigo-600 dark:bg-indigo-400" })
				]
			}, tab.id);
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "tablist",
		"aria-label": ariaLabel,
		className: `inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/65 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-800/80 overflow-x-auto no-scrollbar max-w-full ${className}`,
		children: tabs.map((tab) => {
			const Icon = tab.icon;
			const active = tab.id === activeId;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				role: "tab",
				"aria-selected": active,
				onClick: () => onChange(tab.id),
				className: `min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all ${active ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
				children: [
					Icon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5 shrink-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tab.label }),
					typeof tab.count === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] opacity-70 tabular-nums",
						children: tab.count
					})
				]
			}, tab.id);
		})
	});
}
var MetricTile = ({ label, value, helper, icon: Icon, onClick, className = "" }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SurfaceCard, {
		padded: "md",
		interactive: Boolean(onClick),
		onClick,
		className,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-1.5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate",
						children: label
					}), Icon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "font-display text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white tabular-nums leading-none",
					children: value
				}),
				helper && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs text-slate-500 dark:text-slate-400 truncate",
					children: helper
				})
			]
		})
	});
};
var EmptyState = ({ title, description, icon: Icon, action, className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: `text-center py-10 px-4 space-y-3 ${className}`,
	children: [
		Icon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "w-11 h-11 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 mx-auto flex items-center justify-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-5 h-5" })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-semibold text-slate-900 dark:text-white",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed",
				children: description
			})]
		}),
		action && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pt-1",
			children: action
		})
	]
});
export { SurfaceCard as a, SectionHeading as i, MetricTile as n, WorkspaceTabs as o, PageHeader as r, EmptyState as t };
