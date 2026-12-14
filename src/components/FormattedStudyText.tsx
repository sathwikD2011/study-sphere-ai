import React from 'react';

/**
 * Pure React JSX Markdown + Math expression renderer.
 * Converts Gemini Markdown headings, lists, bold/italic formatting,
 * and LaTeX math (fractions, square roots, superscripts, subscripts, symbols)
 * into clean, readable typography without raw $ / \frac / ### artifacts
 * and without dangerouslySetInnerHTML.
 */

function readBalancedGroup(src: string, startIndex: number): { content: string; nextIndex: number } | null {
  if (src[startIndex] !== '{') return null;
  let depth = 0;
  for (let i = startIndex; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') {
      depth--;
      if (depth === 0) {
        return { content: src.slice(startIndex + 1, i), nextIndex: i + 1 };
      }
    }
  }
  return { content: src.slice(startIndex + 1), nextIndex: src.length };
}

function readBracketGroup(src: string, startIndex: number): { content: string; nextIndex: number } | null {
  if (src[startIndex] !== '[') return null;
  let depth = 0;
  for (let i = startIndex; i < src.length; i++) {
    if (src[i] === '[') depth++;
    else if (src[i] === ']') {
      depth--;
      if (depth === 0) {
        return { content: src.slice(startIndex + 1, i), nextIndex: i + 1 };
      }
    }
  }
  return null;
}

const LATEX_SYMBOLS: Record<string, string> = {
  pm: ' ± ',
  mp: ' ∓ ',
  times: ' × ',
  cdot: ' · ',
  div: ' ÷ ',
  leq: ' ≤ ',
  le: ' ≤ ',
  geq: ' ≥ ',
  ge: ' ≥ ',
  neq: ' ≠ ',
  ne: ' ≠ ',
  approx: ' ≈ ',
  equiv: ' ≡ ',
  propto: ' ∝ ',
  rightarrow: ' → ',
  to: ' → ',
  leftarrow: ' ← ',
  Rightarrow: ' ⇒ ',
  leftrightarrow: ' ↔ ',
  Leftrightarrow: ' ⇔ ',
  infty: '∞',
  pi: 'π',
  theta: 'θ',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  Delta: 'Δ',
  delta: 'δ',
  lambda: 'λ',
  mu: 'μ',
  sigma: 'σ',
  Sigma: 'Σ',
  omega: 'ω',
  Omega: 'Ω',
  degree: '°',
  circ: '°',
  angle: '∠',
  triangle: '△',
  perp: '⊥',
  parallel: '∥',
  in: ' ∈ ',
  notin: ' ∉ ',
  subset: ' ⊂ ',
  cup: ' ∪ ',
  cap: ' ∩ ',
  forall: '∀',
  exists: '∃',
  therefore: '∴ ',
  because: '∵ ',
  sin: 'sin',
  cos: 'cos',
  tan: 'tan',
  cot: 'cot',
  sec: 'sec',
  csc: 'csc',
  log: 'log',
  ln: 'ln',
  lim: 'lim',
  quad: '  ',
  qquad: '    ',
};

function normalizeRawMathDelimiters(expr: string): string {
  return expr
    .replace(/\\left\s*([(\[{|.])/g, '$1')
    .replace(/\\right\s*([)\]}|.])/g, '$1')
    .replace(/\\[,;:!]/g, ' ')
    .replace(/\^\s*\\circ/g, '°')
    .replace(/\\displaystyle\s*/g, '')
    .trim();
}

function renderMathNodes(rawExpr: string, keyPrefix = 'm'): React.ReactNode[] {
  const expr = normalizeRawMathDelimiters(rawExpr);
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let textBuf = '';
  let keyCounter = 0;

  const flushText = () => {
    if (textBuf) {
      nodes.push(<span key={`${keyPrefix}_t_${keyCounter++}`}>{textBuf}</span>);
      textBuf = '';
    }
  };

  while (i < expr.length) {
    const ch = expr[i];

    // Escaped character or macro command
    if (ch === '\\') {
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
      const cmd = cmdMatch ? cmdMatch[0] : '';
      let cursor = i + 1 + cmd.length;
      while (cursor < expr.length && expr[cursor] === ' ') cursor++;

      if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac') {
        const num = readBalancedGroup(expr, cursor);
        if (num) {
          let denomCursor = num.nextIndex;
          while (denomCursor < expr.length && expr[denomCursor] === ' ') denomCursor++;
          const den = readBalancedGroup(expr, denomCursor);
          if (den) {
            flushText();
            nodes.push(
              <span
                key={`${keyPrefix}_frac_${keyCounter++}`}
                className="inline-flex flex-col items-center self-center align-middle mx-1 leading-[1.15] text-[0.92em]"
              >
                <span className="px-1.5 pb-0.5 border-b border-current text-center">
                  {renderMathNodes(num.content, `${keyPrefix}_fn_${keyCounter}`)}
                </span>
                <span className="px-1.5 pt-0.5 text-center">
                  {renderMathNodes(den.content, `${keyPrefix}_fd_${keyCounter}`)}
                </span>
              </span>
            );
            i = den.nextIndex;
            continue;
          }
        }
      }

      if (cmd === 'sqrt') {
        let idxContent: string | null = null;
        if (expr[cursor] === '[') {
          const bracket = readBracketGroup(expr, cursor);
          if (bracket) {
            idxContent = bracket.content;
            cursor = bracket.nextIndex;
            while (cursor < expr.length && expr[cursor] === ' ') cursor++;
          }
        }
        const rad = readBalancedGroup(expr, cursor);
        if (rad) {
          flushText();
          nodes.push(
            <span key={`${keyPrefix}_sqrt_${keyCounter++}`} className="inline-flex items-baseline mx-0.5">
              {idxContent && (
                <sup className="text-[0.68em] mr-0.5">
                  {renderMathNodes(idxContent, `${keyPrefix}_sidx_${keyCounter}`)}
                </sup>
              )}
              <span aria-hidden="true" className="font-normal select-none mr-px">√</span>
              <span className="border-t border-current px-0.5 leading-snug">
                {renderMathNodes(rad.content, `${keyPrefix}_srad_${keyCounter}`)}
              </span>
            </span>
          );
          i = rad.nextIndex;
          continue;
        }
      }

      if (cmd === 'text' || cmd === 'mathrm' || cmd === 'textbf' || cmd === 'mathbf' || cmd === 'operatorname') {
        const grp = readBalancedGroup(expr, cursor);
        if (grp) {
          flushText();
          nodes.push(
            <span
              key={`${keyPrefix}_txt_${keyCounter++}`}
              className={`font-sans not-italic whitespace-pre-wrap ${cmd === 'textbf' || cmd === 'mathbf' ? 'font-semibold' : ''}`}
            >
              {grp.content}
            </span>
          );
          i = grp.nextIndex;
          continue;
        }
      }

      if (cmd in LATEX_SYMBOLS) {
        textBuf += LATEX_SYMBOLS[cmd];
        i = i + 1 + cmd.length;
        continue;
      }

      // Unknown macro: output readable word without backslash
      textBuf += cmd;
      i = i + 1 + cmd.length;
      continue;
    }

    // Superscript ^
    if (ch === '^') {
      let supCursor = i + 1;
      while (supCursor < expr.length && expr[supCursor] === ' ') supCursor++;
      const grp = readBalancedGroup(expr, supCursor);
      if (grp) {
        flushText();
        nodes.push(
          <sup key={`${keyPrefix}_sup_${keyCounter++}`} className="text-[0.72em] leading-none">
            {renderMathNodes(grp.content, `${keyPrefix}_sc_${keyCounter}`)}
          </sup>
        );
        i = grp.nextIndex;
        continue;
      }
      if (supCursor < expr.length) {
        flushText();
        nodes.push(
          <sup key={`${keyPrefix}_sup_${keyCounter++}`} className="text-[0.72em] leading-none">
            {expr[supCursor]}
          </sup>
        );
        i = supCursor + 1;
        continue;
      }
    }

    // Subscript _
    if (ch === '_') {
      let subCursor = i + 1;
      while (subCursor < expr.length && expr[subCursor] === ' ') subCursor++;
      const grp = readBalancedGroup(expr, subCursor);
      if (grp) {
        flushText();
        nodes.push(
          <sub key={`${keyPrefix}_sub_${keyCounter++}`} className="text-[0.72em] leading-none">
            {renderMathNodes(grp.content, `${keyPrefix}_sbc_${keyCounter}`)}
          </sub>
        );
        i = grp.nextIndex;
        continue;
      }
      if (subCursor < expr.length) {
        flushText();
        nodes.push(
          <sub key={`${keyPrefix}_sub_${keyCounter++}`} className="text-[0.72em] leading-none">
            {expr[subCursor]}
          </sub>
        );
        i = subCursor + 1;
        continue;
      }
    }

    // Standalone grouping braces
    if (ch === '{' || ch === '}') {
      i++;
      continue;
    }

    // Nicer minus sign between tokens
    if (ch === '-' && (i === 0 || ' =(+±*/^'.includes(expr[i - 1]))) {
      textBuf += '−';
      i++;
      continue;
    }

    textBuf += ch;
    i++;
  }

  flushText();
  return nodes;
}

const MathInline: React.FC<{ expr: string }> = ({ expr }) => (
  <span className="font-mono text-[0.94em] font-medium text-indigo-700 dark:text-sky-300 px-1 py-0.5 rounded bg-indigo-500/8 dark:bg-sky-400/10 inline-flex items-baseline flex-wrap">
    {renderMathNodes(expr, 'mi')}
  </span>
);

const MathDisplayBlock: React.FC<{ expr: string }> = ({ expr }) => (
  <div className="my-2.5 rounded-xl border border-indigo-500/25 bg-indigo-500/6 dark:bg-[#050814]/80 px-4 py-3 text-center overflow-x-auto">
    <div className="font-mono text-sm sm:text-base font-semibold text-indigo-700 dark:text-sky-200 inline-flex items-center justify-center flex-wrap gap-1">
      {renderMathNodes(expr, 'md')}
    </div>
  </div>
);

function replaceCrypticLogicSymbols(text: string): string {
  return text
    .replace(/\\forall\b/g, 'for all ')
    .replace(/\\exists\b/g, 'there exists ')
    .replace(/\\therefore\b/g, 'Therefore, ')
    .replace(/\\because\b/g, 'Because ')
    .replace(/\\implies\b/g, ' implies ')
    .replace(/\\iff\b/g, ' if and only if ')
    .replace(/\\land\b/g, ' and ')
    .replace(/\\lor\b/g, ' or ')
    .replace(/\\neg\b/g, 'not ')
    .replace(/∀/g, 'for all ')
    .replace(/∃/g, 'there exists ')
    .replace(/∴/g, 'Therefore, ')
    .replace(/∵/g, 'Because ')
    .replace(/⇒/g, ' implies ')
    .replace(/⇔/g, ' if and only if ')
    .replace(/∧/g, ' and ')
    .replace(/∨/g, ' or ')
    .replace(/¬/g, 'not ')
    .replace(/⊢|⊨/g, ' implies ');
}

function renderPlainTextWithMathHints(rawText: string, keyPrefix: string): React.ReactNode[] {
  const text = replaceCrypticLogicSymbols(rawText);
  // Match unwrapped LaTeX macros (\frac{a}{b}, \sqrt{x}, \pm, etc.) or unwrapped powers/subscripts (x^2, (-4)^2, a_1, H_2O)
  const hintRegex =
    /(\\(?:frac|dfrac|tfrac)\s*\{[^}]+\}\s*\{[^}]+\}|\\sqrt(?:\[[^\]]+\])?\s*\{[^}]+\}|\\(?:pm|mp|times|cdot|div|leq|le|geq|ge|neq|ne|approx|rightarrow|to|leftarrow|theta|pi|alpha|beta|gamma|Delta|delta|degree|circ|infty)\b|[A-Za-z0-9)\]]+\^(?:\{[^}]+\}|-?\d+|[a-zA-Z])(?![a-zA-Z0-9_])|(?:^|(?<=[^A-Za-z0-9_]))[A-Za-z]{1,3}_(?:\{[^}]+\}|\d+))/g;

  const out: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let k = 0;

  while ((match = hintRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      out.push(
        <React.Fragment key={`${keyPrefix}_pt_${k++}`}>{text.slice(lastIdx, match.index)}</React.Fragment>
      );
    }
    const tok = match[0];
    if (tok.startsWith('\\')) {
      out.push(
        <span key={`${keyPrefix}_um_${k++}`} className="inline-flex items-baseline">
          {renderMathNodes(tok, `${keyPrefix}_umn_${k}`)}
        </span>
      );
    } else if (tok.includes('^')) {
      const caretIdx = tok.indexOf('^');
      const base = tok.slice(0, caretIdx);
      const rawSup = tok.slice(caretIdx + 1);
      const sup = rawSup.startsWith('{') && rawSup.endsWith('}') ? rawSup.slice(1, -1) : rawSup;
      out.push(
        <React.Fragment key={`${keyPrefix}_sup_${k++}`}>
          {base}
          <sup className="text-[0.75em] leading-none">{sup}</sup>
        </React.Fragment>
      );
    } else if (tok.includes('_')) {
      const usIdx = tok.indexOf('_');
      const base = tok.slice(0, usIdx);
      const rawSub = tok.slice(usIdx + 1);
      const sub = rawSub.startsWith('{') && rawSub.endsWith('}') ? rawSub.slice(1, -1) : rawSub;
      out.push(
        <React.Fragment key={`${keyPrefix}_sub_${k++}`}>
          {base}
          <sub className="text-[0.75em] leading-none">{sub}</sub>
        </React.Fragment>
      );
    } else {
      out.push(<React.Fragment key={`${keyPrefix}_raw_${k++}`}>{tok}</React.Fragment>);
    }
    lastIdx = match.index + tok.length;
  }

  if (lastIdx < text.length) {
    out.push(<React.Fragment key={`${keyPrefix}_pt_tail_${k}`}>{text.slice(lastIdx)}</React.Fragment>);
  }
  return out;
}

function renderInlineContent(text: string, keyPrefix = 'inl'): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches: $$...$$ | $...$ | \(...\) | **...** | `...` | *...*
  const tokenRegex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\*\*(?:(?!\*\*)[\s\S])+?\*\*|`[^`\n]+`|\*[^*\n]+\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let k = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(...renderPlainTextWithMathHints(text.slice(lastIndex, match.index), `${keyPrefix}_p_${k++}`));
    }
    const tok = match[0];

    if (tok.startsWith('$$') && tok.endsWith('$$')) {
      nodes.push(<MathInline key={`${keyPrefix}_dm_${k++}`} expr={tok.slice(2, -2)} />);
    } else if (tok.startsWith('$') && tok.endsWith('$')) {
      nodes.push(<MathInline key={`${keyPrefix}_im_${k++}`} expr={tok.slice(1, -1)} />);
    } else if (tok.startsWith('\\(') && tok.endsWith('\\)')) {
      nodes.push(<MathInline key={`${keyPrefix}_pm_${k++}`} expr={tok.slice(2, -2)} />);
    } else if (tok.startsWith('**') && tok.endsWith('**')) {
      nodes.push(
        <strong key={`${keyPrefix}_b_${k++}`} className="font-semibold text-slate-900 dark:text-white">
          {renderInlineContent(tok.slice(2, -2), `${keyPrefix}_bi_${k}`)}
        </strong>
      );
    } else if (tok.startsWith('`') && tok.endsWith('`')) {
      nodes.push(
        <code
          key={`${keyPrefix}_c_${k++}`}
          className="font-mono text-[0.9em] px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
        >
          {tok.slice(1, -1)}
        </code>
      );
    } else if (tok.startsWith('*') && tok.endsWith('*')) {
      nodes.push(
        <em key={`${keyPrefix}_i_${k++}`} className="italic text-slate-700 dark:text-slate-200">
          {renderInlineContent(tok.slice(1, -1), `${keyPrefix}_ii_${k}`)}
        </em>
      );
    }

    lastIndex = match.index + tok.length;
  }

  if (lastIndex < text.length) {
    nodes.push(...renderPlainTextWithMathHints(text.slice(lastIndex), `${keyPrefix}_tail_${k}`));
  }

  return nodes;
}

export const FormattedStudyText: React.FC<{
  content: string;
  inline?: boolean;
  className?: string;
}> = ({ content, inline = false, className = '' }) => {
  if (!content) return null;

  if (inline) {
    return <span className={className}>{renderInlineContent(content, 'in')}</span>;
  }

  // Normalize line endings and extract multi-line $$...$$ or \[...\] blocks cleanly
  const normalized = content
    .replace(/\r\n/g, '\n')
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, inner) => `\n$$${inner}$$\n`);

  const lines = normalized.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      elements.push(
        <pre
          key={`blk_${blockKey++}`}
          className="my-2 rounded-xl bg-slate-900 text-slate-100 p-3 text-xs font-mono overflow-x-auto"
        >
          {codeLines.join('\n')}
        </pre>
      );
      continue;
    }

    // Display math block (single line $$...$$ or multi-line $$ ... $$)
    if (trimmed.startsWith('$$')) {
      if (trimmed.endsWith('$$') && trimmed.length > 4) {
        elements.push(<MathDisplayBlock key={`blk_${blockKey++}`} expr={trimmed.slice(2, -2)} />);
        i++;
        continue;
      }
      const mathLines: string[] = [trimmed.slice(2)];
      i++;
      while (i < lines.length && !lines[i].trim().endsWith('$$')) {
        mathLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) {
        mathLines.push(lines[i].trim().slice(0, -2));
        i++;
      }
      elements.push(<MathDisplayBlock key={`blk_${blockKey++}`} expr={mathLines.join(' ')} />);
      continue;
    }

    // Horizontal divider
    if (/^([-*_]){3,}$/.test(trimmed)) {
      elements.push(
        <hr key={`blk_${blockKey++}`} className="border-t border-slate-200/80 dark:border-slate-800/80 my-2.5" />
      );
      i++;
      continue;
    }

    // Headings (# / ## / ### / ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      elements.push(
        <h3
          key={`blk_${blockKey++}`}
          className={`font-display font-bold text-slate-900 dark:text-white tracking-tight ${
            level <= 2 ? 'text-base sm:text-lg pt-1' : 'text-sm sm:text-base pt-0.5'
          }`}
        >
          {renderInlineContent(headingText, `hd_${blockKey}`)}
        </h3>
      );
      i++;
      continue;
    }

    // Ordered list block
    if (/^\s*\d+[\.\)]\s+/.test(line)) {
      const items: Array<{ num: string; text: string }> = [];
      while (i < lines.length && /^\s*\d+[\.\)]\s+/.test(lines[i])) {
        const m = lines[i].match(/^\s*(\d+)[\.\)]\s+(.*)$/);
        if (m) items.push({ num: m[1], text: m[2] });
        i++;
      }
      elements.push(
        <ol key={`blk_${blockKey++}`} className="space-y-2 my-1">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-md bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 text-xs font-bold tabular-nums flex items-center justify-center shrink-0 mt-0.5">
                {item.num}
              </span>
              <div className="flex-1 min-w-0 leading-relaxed">{renderInlineContent(item.text, `ol_${blockKey}_${idx}`)}</div>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Bullet list block (supports nested indentation)
    if (/^\s*[*\-•]\s+/.test(line)) {
      const bullets: Array<{ indent: number; text: string }> = [];
      while (i < lines.length && /^\s*[*\-•]\s+/.test(lines[i])) {
        const m = lines[i].match(/^(\s*)[*\-•]\s+(.*)$/);
        if (m) {
          bullets.push({ indent: m[1].length >= 2 ? 1 : 0, text: m[2] });
        }
        i++;
      }
      elements.push(
        <ul key={`blk_${blockKey++}`} className="space-y-1.5 my-1">
          {bullets.map((b, idx) => (
            <li key={idx} className={`flex items-start gap-2 ${b.indent ? 'pl-5' : ''}`}>
              <span
                aria-hidden="true"
                className="text-indigo-500 dark:text-sky-400 font-bold leading-relaxed shrink-0"
              >
                {b.indent ? '◦' : '•'}
              </span>
              <div className="flex-1 min-w-0 leading-relaxed">{renderInlineContent(b.text, `ul_${blockKey}_${idx}`)}</div>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      elements.push(
        <blockquote
          key={`blk_${blockKey++}`}
          className="rounded-xl bg-slate-100/80 dark:bg-slate-800/40 px-3.5 py-2.5 text-slate-700 dark:text-slate-200 italic"
        >
          {renderInlineContent(quoteLines.join(' '), `bq_${blockKey}`)}
        </blockquote>
      );
      continue;
    }

    // Plain paragraph (collect consecutive non-special lines)
    const paraLines: string[] = [trimmed];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('$$') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('>') &&
      !/^([-*_]){3,}$/.test(lines[i].trim()) &&
      !/^\s*\d+[\.\)]\s+/.test(lines[i]) &&
      !/^\s*[*\-•]\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }

    elements.push(
      <p key={`blk_${blockKey++}`} className="leading-relaxed">
        {renderInlineContent(paraLines.join(' '), `p_${blockKey}`)}
      </p>
    );
  }

  return <div className={`space-y-2.5 text-sm ${className}`}>{elements}</div>;
};
