import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { Mr as require_react, l as require_jsx_runtime } from "./vendor-ui-BomUguzy.js";
// src/components/FormattedStudyText.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/**
* Pure React JSX Markdown + Math expression renderer.
* Converts Gemini Markdown headings, lists, bold/italic formatting,
* and LaTeX math (fractions, square roots, superscripts, subscripts, symbols)
* into clean, readable typography without raw $ / \frac / ### artifacts
* and without dangerouslySetInnerHTML.
*/
function readBalancedGroup(src, startIndex) {
	if (src[startIndex] !== "{") return null;
	let depth = 0;
	for (let i = startIndex; i < src.length; i++) if (src[i] === "{") depth++;
	else if (src[i] === "}") {
		depth--;
		if (depth === 0) return {
			content: src.slice(startIndex + 1, i),
			nextIndex: i + 1
		};
	}
	return {
		content: src.slice(startIndex + 1),
		nextIndex: src.length
	};
}
function readBracketGroup(src, startIndex) {
	if (src[startIndex] !== "[") return null;
	let depth = 0;
	for (let i = startIndex; i < src.length; i++) if (src[i] === "[") depth++;
	else if (src[i] === "]") {
		depth--;
		if (depth === 0) return {
			content: src.slice(startIndex + 1, i),
			nextIndex: i + 1
		};
	}
	return null;
}
var LATEX_SYMBOLS = {
	pm: " ± ",
	mp: " ∓ ",
	times: " × ",
	cdot: " · ",
	div: " ÷ ",
	leq: " ≤ ",
	le: " ≤ ",
	geq: " ≥ ",
	ge: " ≥ ",
	neq: " ≠ ",
	ne: " ≠ ",
	approx: " ≈ ",
	equiv: " ≡ ",
	propto: " ∝ ",
	rightarrow: " → ",
	to: " → ",
	leftarrow: " ← ",
	Rightarrow: " ⇒ ",
	leftrightarrow: " ↔ ",
	Leftrightarrow: " ⇔ ",
	infty: "∞",
	pi: "π",
	theta: "θ",
	alpha: "α",
	beta: "β",
	gamma: "γ",
	Delta: "Δ",
	delta: "δ",
	lambda: "λ",
	mu: "μ",
	sigma: "σ",
	Sigma: "Σ",
	omega: "ω",
	Omega: "Ω",
	degree: "°",
	circ: "°",
	angle: "∠",
	triangle: "△",
	perp: "⊥",
	parallel: "∥",
	in: " ∈ ",
	notin: " ∉ ",
	subset: " ⊂ ",
	cup: " ∪ ",
	cap: " ∩ ",
	forall: "∀",
	exists: "∃",
	therefore: "∴ ",
	because: "∵ ",
	sin: "sin",
	cos: "cos",
	tan: "tan",
	cot: "cot",
	sec: "sec",
	csc: "csc",
	log: "log",
	ln: "ln",
	lim: "lim",
	quad: "  ",
	qquad: "    "
};
function normalizeRawMathDelimiters(expr) {
	return expr.replace(/\\left\s*([(\[{|.])/g, "$1").replace(/\\right\s*([)\]}|.])/g, "$1").replace(/\\[,;:!]/g, " ").replace(/\^\s*\\circ/g, "°").replace(/\\displaystyle\s*/g, "").trim();
}
function renderMathNodes(rawExpr, keyPrefix = "m") {
	const expr = normalizeRawMathDelimiters(rawExpr);
	const nodes = [];
	let i = 0;
	let textBuf = "";
	let keyCounter = 0;
	const flushText = () => {
		if (textBuf) {
			nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: textBuf }, `${keyPrefix}_t_${keyCounter++}`));
			textBuf = "";
		}
	};
	while (i < expr.length) {
		const ch = expr[i];
		if (ch === "\\") {
			const nextCh = expr[i + 1];
			if (!nextCh) {
				i++;
				continue;
			}
			if (!/[a-zA-Z]/.test(nextCh)) {
				textBuf += nextCh;
				i += 2;
				continue;
			}
			const cmdMatch = expr.slice(i + 1).match(/^[a-zA-Z]+/);
			const cmd = cmdMatch ? cmdMatch[0] : "";
			let cursor = i + 1 + cmd.length;
			while (cursor < expr.length && expr[cursor] === " ") cursor++;
			if (cmd === "frac" || cmd === "dfrac" || cmd === "tfrac") {
				const num = readBalancedGroup(expr, cursor);
				if (num) {
					let denomCursor = num.nextIndex;
					while (denomCursor < expr.length && expr[denomCursor] === " ") denomCursor++;
					const den = readBalancedGroup(expr, denomCursor);
					if (den) {
						flushText();
						nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex flex-col items-center self-center align-middle mx-1 leading-[1.15] text-[0.92em]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "px-1.5 pb-0.5 border-b border-current text-center",
								children: renderMathNodes(num.content, `${keyPrefix}_fn_${keyCounter}`)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "px-1.5 pt-0.5 text-center",
								children: renderMathNodes(den.content, `${keyPrefix}_fd_${keyCounter}`)
							})]
						}, `${keyPrefix}_frac_${keyCounter++}`));
						i = den.nextIndex;
						continue;
					}
				}
			}
			if (cmd === "sqrt") {
				let idxContent = null;
				if (expr[cursor] === "[") {
					const bracket = readBracketGroup(expr, cursor);
					if (bracket) {
						idxContent = bracket.content;
						cursor = bracket.nextIndex;
						while (cursor < expr.length && expr[cursor] === " ") cursor++;
					}
				}
				const rad = readBalancedGroup(expr, cursor);
				if (rad) {
					flushText();
					nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-baseline mx-0.5",
						children: [
							idxContent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("sup", {
								className: "text-[0.68em] mr-0.5",
								children: renderMathNodes(idxContent, `${keyPrefix}_sidx_${keyCounter}`)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "font-normal select-none mr-px",
								children: "√"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "border-t border-current px-0.5 leading-snug",
								children: renderMathNodes(rad.content, `${keyPrefix}_srad_${keyCounter}`)
							})
						]
					}, `${keyPrefix}_sqrt_${keyCounter++}`));
					i = rad.nextIndex;
					continue;
				}
			}
			if (cmd === "text" || cmd === "mathrm" || cmd === "textbf" || cmd === "mathbf" || cmd === "operatorname") {
				const grp = readBalancedGroup(expr, cursor);
				if (grp) {
					flushText();
					nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `font-sans not-italic whitespace-pre-wrap ${cmd === "textbf" || cmd === "mathbf" ? "font-semibold" : ""}`,
						children: grp.content
					}, `${keyPrefix}_txt_${keyCounter++}`));
					i = grp.nextIndex;
					continue;
				}
			}
			if (cmd in LATEX_SYMBOLS) {
				textBuf += LATEX_SYMBOLS[cmd];
				i = i + 1 + cmd.length;
				continue;
			}
			textBuf += cmd;
			i = i + 1 + cmd.length;
			continue;
		}
		if (ch === "^") {
			let supCursor = i + 1;
			while (supCursor < expr.length && expr[supCursor] === " ") supCursor++;
			const grp = readBalancedGroup(expr, supCursor);
			if (grp) {
				flushText();
				nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("sup", {
					className: "text-[0.72em] leading-none",
					children: renderMathNodes(grp.content, `${keyPrefix}_sc_${keyCounter}`)
				}, `${keyPrefix}_sup_${keyCounter++}`));
				i = grp.nextIndex;
				continue;
			}
			if (supCursor < expr.length) {
				flushText();
				nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("sup", {
					className: "text-[0.72em] leading-none",
					children: expr[supCursor]
				}, `${keyPrefix}_sup_${keyCounter++}`));
				i = supCursor + 1;
				continue;
			}
		}
		if (ch === "_") {
			let subCursor = i + 1;
			while (subCursor < expr.length && expr[subCursor] === " ") subCursor++;
			const grp = readBalancedGroup(expr, subCursor);
			if (grp) {
				flushText();
				nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("sub", {
					className: "text-[0.72em] leading-none",
					children: renderMathNodes(grp.content, `${keyPrefix}_sbc_${keyCounter}`)
				}, `${keyPrefix}_sub_${keyCounter++}`));
				i = grp.nextIndex;
				continue;
			}
			if (subCursor < expr.length) {
				flushText();
				nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("sub", {
					className: "text-[0.72em] leading-none",
					children: expr[subCursor]
				}, `${keyPrefix}_sub_${keyCounter++}`));
				i = subCursor + 1;
				continue;
			}
		}
		if (ch === "{" || ch === "}") {
			i++;
			continue;
		}
		if (ch === "-" && (i === 0 || " =(+±*/^".includes(expr[i - 1]))) {
			textBuf += "−";
			i++;
			continue;
		}
		textBuf += ch;
		i++;
	}
	flushText();
	return nodes;
}
var MathInline = ({ expr }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
	className: "font-mono text-[0.94em] font-medium text-indigo-700 dark:text-sky-300 px-1 py-0.5 rounded bg-indigo-500/8 dark:bg-sky-400/10 inline-flex items-baseline flex-wrap",
	children: renderMathNodes(expr, "mi")
});
var MathDisplayBlock = ({ expr }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "my-2.5 rounded-xl border border-indigo-500/25 bg-indigo-500/6 dark:bg-[#050814]/80 px-4 py-3 text-center overflow-x-auto",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "font-mono text-sm sm:text-base font-semibold text-indigo-700 dark:text-sky-200 inline-flex items-center justify-center flex-wrap gap-1",
		children: renderMathNodes(expr, "md")
	})
});
function replaceCrypticLogicSymbols(text) {
	return text.replace(/\\forall\b/g, "for all ").replace(/\\exists\b/g, "there exists ").replace(/\\therefore\b/g, "Therefore, ").replace(/\\because\b/g, "Because ").replace(/\\implies\b/g, " implies ").replace(/\\iff\b/g, " if and only if ").replace(/\\land\b/g, " and ").replace(/\\lor\b/g, " or ").replace(/\\neg\b/g, "not ").replace(/∀/g, "for all ").replace(/∃/g, "there exists ").replace(/∴/g, "Therefore, ").replace(/∵/g, "Because ").replace(/⇒/g, " implies ").replace(/⇔/g, " if and only if ").replace(/∧/g, " and ").replace(/∨/g, " or ").replace(/¬/g, "not ").replace(/⊢|⊨/g, " implies ");
}
function renderPlainTextWithMathHints(rawText, keyPrefix) {
	const text = replaceCrypticLogicSymbols(rawText);
	const hintRegex = /(\\(?:frac|dfrac|tfrac)\s*\{[^}]+\}\s*\{[^}]+\}|\\sqrt(?:\[[^\]]+\])?\s*\{[^}]+\}|\\(?:pm|mp|times|cdot|div|leq|le|geq|ge|neq|ne|approx|rightarrow|to|leftarrow|theta|pi|alpha|beta|gamma|Delta|delta|degree|circ|infty)\b|[A-Za-z0-9)\]]+\^(?:\{[^}]+\}|-?\d+|[a-zA-Z])(?![a-zA-Z0-9_])|(?:^|(?<=[^A-Za-z0-9_]))[A-Za-z]{1,3}_(?:\{[^}]+\}|\d+))/g;
	const out = [];
	let lastIdx = 0;
	let match;
	let k = 0;
	while ((match = hintRegex.exec(text)) !== null) {
		if (match.index > lastIdx) out.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: text.slice(lastIdx, match.index) }, `${keyPrefix}_pt_${k++}`));
		const tok = match[0];
		if (tok.startsWith("\\")) out.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "inline-flex items-baseline",
			children: renderMathNodes(tok, `${keyPrefix}_umn_${k}`)
		}, `${keyPrefix}_um_${k++}`));
		else if (tok.includes("^")) {
			const caretIdx = tok.indexOf("^");
			const base = tok.slice(0, caretIdx);
			const rawSup = tok.slice(caretIdx + 1);
			const sup = rawSup.startsWith("{") && rawSup.endsWith("}") ? rawSup.slice(1, -1) : rawSup;
			out.push(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [base, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("sup", {
				className: "text-[0.75em] leading-none",
				children: sup
			})] }, `${keyPrefix}_sup_${k++}`));
		} else if (tok.includes("_")) {
			const usIdx = tok.indexOf("_");
			const base = tok.slice(0, usIdx);
			const rawSub = tok.slice(usIdx + 1);
			const sub = rawSub.startsWith("{") && rawSub.endsWith("}") ? rawSub.slice(1, -1) : rawSub;
			out.push(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [base, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("sub", {
				className: "text-[0.75em] leading-none",
				children: sub
			})] }, `${keyPrefix}_sub_${k++}`));
		} else out.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: tok }, `${keyPrefix}_raw_${k++}`));
		lastIdx = match.index + tok.length;
	}
	if (lastIdx < text.length) out.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: text.slice(lastIdx) }, `${keyPrefix}_pt_tail_${k}`));
	return out;
}
function renderInlineContent(text, keyPrefix = "inl") {
	const nodes = [];
	const tokenRegex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\*\*(?:(?!\*\*)[\s\S])+?\*\*|`[^`\n]+`|\*[^*\n]+\*)/g;
	let lastIndex = 0;
	let match;
	let k = 0;
	while ((match = tokenRegex.exec(text)) !== null) {
		if (match.index > lastIndex) nodes.push(...renderPlainTextWithMathHints(text.slice(lastIndex, match.index), `${keyPrefix}_p_${k++}`));
		const tok = match[0];
		if (tok.startsWith("$$") && tok.endsWith("$$")) nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathInline, { expr: tok.slice(2, -2) }, `${keyPrefix}_dm_${k++}`));
		else if (tok.startsWith("$") && tok.endsWith("$")) nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathInline, { expr: tok.slice(1, -1) }, `${keyPrefix}_im_${k++}`));
		else if (tok.startsWith("\\(") && tok.endsWith("\\)")) nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathInline, { expr: tok.slice(2, -2) }, `${keyPrefix}_pm_${k++}`));
		else if (tok.startsWith("**") && tok.endsWith("**")) nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
			className: "font-semibold text-slate-900 dark:text-white",
			children: renderInlineContent(tok.slice(2, -2), `${keyPrefix}_bi_${k}`)
		}, `${keyPrefix}_b_${k++}`));
		else if (tok.startsWith("`") && tok.endsWith("`")) nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
			className: "font-mono text-[0.9em] px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-900 dark:text-slate-100",
			children: tok.slice(1, -1)
		}, `${keyPrefix}_c_${k++}`));
		else if (tok.startsWith("*") && tok.endsWith("*")) nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
			className: "italic text-slate-700 dark:text-slate-200",
			children: renderInlineContent(tok.slice(1, -1), `${keyPrefix}_ii_${k}`)
		}, `${keyPrefix}_i_${k++}`));
		lastIndex = match.index + tok.length;
	}
	if (lastIndex < text.length) nodes.push(...renderPlainTextWithMathHints(text.slice(lastIndex), `${keyPrefix}_tail_${k}`));
	return nodes;
}
var FormattedStudyText = ({ content, inline = false, className = "" }) => {
	if (!content) return null;
	if (inline) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className,
		children: renderInlineContent(content, "in")
	});
	const lines = content.replace(/\r\n/g, "\n").replace(/\\\[([\s\S]+?)\\\]/g, (_, inner) => `\n$$${inner}$$\n`).split("\n");
	const elements = [];
	let i = 0;
	let blockKey = 0;
	while (i < lines.length) {
		const line = lines[i];
		const trimmed = line.trim();
		if (!trimmed) {
			i++;
			continue;
		}
		if (trimmed.startsWith("```")) {
			const codeLines = [];
			i++;
			while (i < lines.length && !lines[i].trim().startsWith("```")) {
				codeLines.push(lines[i]);
				i++;
			}
			i++;
			elements.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
				className: "my-2 rounded-xl bg-slate-900 text-slate-100 p-3 text-xs font-mono overflow-x-auto",
				children: codeLines.join("\n")
			}, `blk_${blockKey++}`));
			continue;
		}
		if (trimmed.startsWith("$$")) {
			if (trimmed.endsWith("$$") && trimmed.length > 4) {
				elements.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathDisplayBlock, { expr: trimmed.slice(2, -2) }, `blk_${blockKey++}`));
				i++;
				continue;
			}
			const mathLines = [trimmed.slice(2)];
			i++;
			while (i < lines.length && !lines[i].trim().endsWith("$$")) {
				mathLines.push(lines[i]);
				i++;
			}
			if (i < lines.length) {
				mathLines.push(lines[i].trim().slice(0, -2));
				i++;
			}
			elements.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathDisplayBlock, { expr: mathLines.join(" ") }, `blk_${blockKey++}`));
			continue;
		}
		if (/^([-*_]){3,}$/.test(trimmed)) {
			elements.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("hr", { className: "border-t border-slate-200/80 dark:border-slate-800/80 my-2.5" }, `blk_${blockKey++}`));
			i++;
			continue;
		}
		const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
		if (headingMatch) {
			const level = headingMatch[1].length;
			const headingText = headingMatch[2];
			elements.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: `font-display font-bold text-slate-900 dark:text-white tracking-tight ${level <= 2 ? "text-base sm:text-lg pt-1" : "text-sm sm:text-base pt-0.5"}`,
				children: renderInlineContent(headingText, `hd_${blockKey}`)
			}, `blk_${blockKey++}`));
			i++;
			continue;
		}
		if (/^\s*\d+[\.\)]\s+/.test(line)) {
			const items = [];
			while (i < lines.length && /^\s*\d+[\.\)]\s+/.test(lines[i])) {
				const m = lines[i].match(/^\s*(\d+)[\.\)]\s+(.*)$/);
				if (m) items.push({
					num: m[1],
					text: m[2]
				});
				i++;
			}
			elements.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "space-y-2 my-1",
				children: items.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-start gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-5 h-5 rounded-md bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 text-xs font-bold tabular-nums flex items-center justify-center shrink-0 mt-0.5",
						children: item.num
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 min-w-0 leading-relaxed",
						children: renderInlineContent(item.text, `ol_${blockKey}_${idx}`)
					})]
				}, idx))
			}, `blk_${blockKey++}`));
			continue;
		}
		if (/^\s*[*\-•]\s+/.test(line)) {
			const bullets = [];
			while (i < lines.length && /^\s*[*\-•]\s+/.test(lines[i])) {
				const m = lines[i].match(/^(\s*)[*\-•]\s+(.*)$/);
				if (m) bullets.push({
					indent: m[1].length >= 2 ? 1 : 0,
					text: m[2]
				});
				i++;
			}
			elements.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-1.5 my-1",
				children: bullets.map((b, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: `flex items-start gap-2 ${b.indent ? "pl-5" : ""}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: "text-indigo-500 dark:text-sky-400 font-bold leading-relaxed shrink-0",
						children: b.indent ? "◦" : "•"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 min-w-0 leading-relaxed",
						children: renderInlineContent(b.text, `ul_${blockKey}_${idx}`)
					})]
				}, idx))
			}, `blk_${blockKey++}`));
			continue;
		}
		if (trimmed.startsWith(">")) {
			const quoteLines = [];
			while (i < lines.length && lines[i].trim().startsWith(">")) {
				quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
				i++;
			}
			elements.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("blockquote", {
				className: "rounded-xl bg-slate-100/80 dark:bg-slate-800/40 px-3.5 py-2.5 text-slate-700 dark:text-slate-200 italic",
				children: renderInlineContent(quoteLines.join(" "), `bq_${blockKey}`)
			}, `blk_${blockKey++}`));
			continue;
		}
		const paraLines = [trimmed];
		i++;
		while (i < lines.length && lines[i].trim() && !lines[i].trim().startsWith("#") && !lines[i].trim().startsWith("$$") && !lines[i].trim().startsWith("```") && !lines[i].trim().startsWith(">") && !/^([-*_]){3,}$/.test(lines[i].trim()) && !/^\s*\d+[\.\)]\s+/.test(lines[i]) && !/^\s*[*\-•]\s+/.test(lines[i])) {
			paraLines.push(lines[i].trim());
			i++;
		}
		elements.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "leading-relaxed",
			children: renderInlineContent(paraLines.join(" "), `p_${blockKey}`)
		}, `blk_${blockKey++}`));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `space-y-2.5 text-sm ${className}`,
		children: elements
	});
};
export { FormattedStudyText as t };
