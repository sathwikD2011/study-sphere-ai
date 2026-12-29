import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Mr as require_react, l as require_jsx_runtime, z as Sparkles } from "./vendor-ui-BomUguzy.js";
import { _t as setSavedAiEngine, ft as AI_ENGINE_OPTIONS, mt as getSavedAiEngine } from "./index-5vbXhW2x.js";
// src/components/AiEngineSelector.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var AiEngineSelector = ({ compact = false }) => {
	const [engine, setEngine] = (0, import_react.useState)(() => getSavedAiEngine());
	(0, import_react.useEffect)(() => {
		const syncEngine = () => setEngine(getSavedAiEngine());
		const onCustom = (e) => {
			const custom = e;
			if (custom.detail) setEngine(custom.detail);
			else syncEngine();
		};
		window.addEventListener("ss-ai-engine-change", onCustom);
		window.addEventListener("storage", syncEngine);
		return () => {
			window.removeEventListener("ss-ai-engine-change", onCustom);
			window.removeEventListener("storage", syncEngine);
		};
	}, []);
	const handleChange = (next) => {
		setEngine(next);
		setSavedAiEngine(next);
	};
	if (compact) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "inline-flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-indigo-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
			"aria-label": "Select Gemini AI Engine",
			value: engine,
			onChange: (e) => handleChange(e.target.value),
			className: "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 cursor-pointer",
			children: AI_ENGINE_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: opt.id,
				children: opt.shortLabel
			}, opt.id))
		})]
	});
	const current = AI_ENGINE_OPTIONS.find((o) => o.id === engine) || AI_ENGINE_OPTIONS[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-3.5 space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-indigo-500" }), "Free Gemini AI Built-In (Smart Multi-Model Failover · $0 Subscription)"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap items-center gap-1 p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
				children: AI_ENGINE_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => handleChange(opt.id),
					className: `px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${engine === opt.id ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
					children: opt.shortLabel
				}, opt.id))
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] text-slate-500 dark:text-slate-400",
			children: current.description
		})]
	});
};
export { AiEngineSelector as t };
