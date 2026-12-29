import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { L as Square, Mr as require_react, Ot as Mic, kt as MicOff, l as require_jsx_runtime, lt as Play, mt as Pause, v as Volume2 } from "./vendor-ui-BomUguzy.js";
import { wt as LANGUAGE_OPTIONS } from "./index-5vbXhW2x.js";
// src/components/VoiceReadAloudBar.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var SPEECH_LANG_CODES = {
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
function getSpeechRecCtor() {
	if (typeof window === "undefined") return null;
	const w = window;
	return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}
function stripMarkdownForSpeech(text) {
	return text.replace(/```[\s\S]*?```/g, " ").replace(/\$\$?([^$]+)\$\$?/g, "$1").replace(/[#*_`~>|]/g, " ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s+/g, " ").trim();
}
var VoiceReadAloudBar = ({ text = "", defaultLanguage = "English", onTranscript, compact = false }) => {
	const [lang, setLang] = (0, import_react.useState)(defaultLanguage);
	const [rate, setRate] = (0, import_react.useState)(1);
	const [status, setStatus] = (0, import_react.useState)("idle");
	const [listening, setListening] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	const recRef = (0, import_react.useRef)(null);
	const ttsSupported = typeof window !== "undefined" && "speechSynthesis" in window;
	const sttSupported = Boolean(getSpeechRecCtor());
	(0, import_react.useEffect)(() => {
		setLang(defaultLanguage);
	}, [defaultLanguage]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
			try {
				recRef.current?.stop();
			} catch {}
		};
	}, []);
	const handlePlay = () => {
		setNotice(null);
		if (!ttsSupported) {
			setNotice("Read-aloud is not supported in this browser.");
			return;
		}
		const clean = stripMarkdownForSpeech(text);
		if (!clean) {
			setNotice("Nothing to read aloud yet.");
			return;
		}
		if (status === "paused") {
			window.speechSynthesis.resume();
			setStatus("speaking");
			return;
		}
		window.speechSynthesis.cancel();
		const utter = new SpeechSynthesisUtterance(clean.slice(0, 6e3));
		const langCode = SPEECH_LANG_CODES[lang] || "en-IN";
		utter.lang = langCode;
		utter.rate = rate;
		const matched = (window.speechSynthesis.getVoices?.() || []).find((v) => v.lang.toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase()));
		if (matched) utter.voice = matched;
		utter.onend = () => setStatus("idle");
		utter.onerror = () => {
			setStatus("idle");
			setNotice("Could not play audio on this device.");
		};
		window.speechSynthesis.speak(utter);
		setStatus("speaking");
	};
	const handlePause = () => {
		if (!ttsSupported || status !== "speaking") return;
		window.speechSynthesis.pause();
		setStatus("paused");
	};
	const handleStop = () => {
		if (!ttsSupported) return;
		window.speechSynthesis.cancel();
		setStatus("idle");
	};
	const handleToggleMic = () => {
		setNotice(null);
		if (!onTranscript) return;
		if (listening) {
			try {
				recRef.current?.stop();
			} catch {}
			setListening(false);
			return;
		}
		const Ctor = getSpeechRecCtor();
		if (!Ctor) {
			setNotice("Voice input is not supported in this browser. Try Chrome or Edge.");
			return;
		}
		const rec = new Ctor();
		rec.lang = SPEECH_LANG_CODES[lang] || "en-IN";
		rec.continuous = false;
		rec.interimResults = false;
		rec.onresult = (ev) => {
			const first = ev.results?.[0]?.[0]?.transcript?.trim();
			if (first) onTranscript(first);
		};
		rec.onerror = (ev) => {
			setListening(false);
			if (ev.error === "not-allowed") setNotice("Microphone permission was blocked.");
			else setNotice("Could not capture speech. Please try again.");
		};
		rec.onend = () => setListening(false);
		recRef.current = rec;
		try {
			rec.start();
			setListening(true);
		} catch {
			setListening(false);
			setNotice("Unable to start microphone right now.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-900/70 ${compact ? "px-2.5 py-1.5 text-[11px]" : "px-3 py-2 text-xs"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "inline-flex items-center gap-1 font-semibold text-indigo-700 dark:text-indigo-300",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5" }), "Voice"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				"aria-label": "Voice language",
				value: lang,
				onChange: (e) => setLang(e.target.value),
				className: "rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200",
				children: LANGUAGE_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: opt.id,
					children: opt.label
				}, opt.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				"aria-label": "Playback speed",
				value: rate,
				onChange: (e) => setRate(Number(e.target.value)),
				className: "rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: .8,
						children: "0.8x"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: 1,
						children: "1x"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: 1.25,
						children: "1.25x"
					})
				]
			}),
			text && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [status === "speaking" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: handlePause,
				className: "inline-flex items-center gap-1 rounded-lg bg-amber-500/15 border border-amber-500/35 px-2 py-1 font-semibold text-amber-800 dark:text-amber-200 hover:bg-amber-500/25 cursor-pointer",
				"aria-label": "Pause read aloud",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-3 h-3" }), "Pause"]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: handlePlay,
				disabled: !ttsSupported,
				className: "inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 cursor-pointer",
				"aria-label": status === "paused" ? "Resume read aloud" : "Read aloud",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3 h-3" }), status === "paused" ? "Resume" : "Read Aloud"]
			}), status !== "idle" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: handleStop,
				className: "inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1 font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer",
				"aria-label": "Stop read aloud",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "w-3 h-3" }), "Stop"]
			})] }),
			onTranscript && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: handleToggleMic,
				disabled: !sttSupported,
				className: `inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold cursor-pointer disabled:opacity-40 ${listening ? "bg-rose-600 text-white" : "border border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"}`,
				"aria-label": listening ? "Stop voice input" : "Ask with voice",
				title: sttSupported ? "Speak your question" : "Speech recognition not available in this browser",
				children: [listening ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-3 h-3" }), listening ? "Listening..." : "Speak"]
			}),
			notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-[11px] text-amber-700 dark:text-amber-300",
				children: notice
			})
		]
	});
};
export { VoiceReadAloudBar as t };
