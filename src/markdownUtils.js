const MATH_ENV_NAMES = new Set([
  'equation',
  'equation*',
  'align',
  'align*',
  'aligned',
  'alignat',
  'alignat*',
  'alignedat',
  'gather',
  'gather*',
  'gathered',
  'multline',
  'multline*',
  'flalign',
  'flalign*',
  'split',
  'cases',
  'matrix',
  'pmatrix',
  'bmatrix',
  'vmatrix',
  'Vmatrix',
  'Bmatrix',
]);

const GREEK_TO_LATEX = {
  α: '\\alpha',
  β: '\\beta',
  γ: '\\gamma',
  δ: '\\delta',
  ϵ: '\\epsilon',
  ε: '\\varepsilon',
  ζ: '\\zeta',
  η: '\\eta',
  θ: '\\theta',
  κ: '\\kappa',
  λ: '\\lambda',
  μ: '\\mu',
  ν: '\\nu',
  ξ: '\\xi',
  π: '\\pi',
  ρ: '\\rho',
  σ: '\\sigma',
  τ: '\\tau',
  ϕ: '\\phi',
  φ: '\\varphi',
  χ: '\\chi',
  ψ: '\\psi',
  ω: '\\omega',
  Γ: '\\Gamma',
  Δ: '\\Delta',
  Θ: '\\Theta',
  Λ: '\\Lambda',
  Ξ: '\\Xi',
  Π: '\\Pi',
  Σ: '\\Sigma',
  Φ: '\\Phi',
  Ψ: '\\Psi',
  Ω: '\\Omega',
};

const STOPWORDS_BEFORE_MATH = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'do', 'for', 'from',
  'has', 'have', 'if', 'in', 'into', 'is', 'it', 'let', 'no', 'not', 'of',
  'on', 'or', 'set', 'so', 'than', 'that', 'the', 'then', 'to', 'up',
  'was', 'we', 'were', 'when', 'where', 'which', 'while', 'with',
]);

const MATH_TOKEN_RE = /^(?:\\(?:hat|mathbf|mathrm|mathit|boldsymbol)\{[A-Za-z0-9]+\}(?:_\{[^}]+\})?|\*\*[A-Za-z0-9]+\*\*(?:_\{[^}]+\})?|[A-Za-z]_\{[^}]+\}|[A-Za-z]|\d+(?:\.\d+)?|[α-ωΑ-Ωϵϕ]|[()[\]+\-−*/.,]+)$/;

function replaceGreekChars(str) {
  return str.replace(/[α-ωΑ-Ωϵϕ]/g, (ch) => `${GREEK_TO_LATEX[ch] || ch} `);
}

function isMathSideToken(rawToken) {
  if (!rawToken || rawToken === '|') return false;
  if (STOPWORDS_BEFORE_MATH.has(rawToken.toLowerCase())) return false;
  if (MATH_TOKEN_RE.test(rawToken)) return true;
  const stripped = rawToken.replace(/\*\*|_/g, '').replace(/[()[\]+\-−*/,.\s]/g, '');
  if (!stripped || stripped === '|') return false;
  if (stripped.length <= 4 && !/^[a-z]{2,}$/.test(stripped)) return true;
  return /^(?:\\(?:hat|mathbf|mathrm|mathit|boldsymbol|operatorname)\{[^}]+\}(?:_\{[^}]+\})?|[A-Za-z]_\{[^}]+\}|[α-ωΑ-ΩϵϕA-Za-z0-9_^{}|\\()\-−]+)$/.test(stripped)
    && !/^[a-z]{3,}$/.test(stripped);
}

function wrapInlineEquations(text) {
  const opRe = /(?:^|\s)([=<>≤≥])(?=\s)/g;
  const spans = [];
  let match;

  while ((match = opRe.exec(text)) !== null) {
    const opPos = match.index + match[0].length - 1;

    if (opPos === 0 || text[opPos - 1] === '\n') continue;

    let leftStart = opPos;
    let cursor = opPos;
    while (cursor > 0) {
      let spaceEnd = cursor;
      while (spaceEnd > 0 && /[ \t]/.test(text[spaceEnd - 1])) spaceEnd -= 1;
      let tokStart = spaceEnd;
      while (tokStart > 0 && !/[\s]/.test(text[tokStart - 1])) tokStart -= 1;
      const tok = text.slice(tokStart, spaceEnd);
      if (!tok || !isMathSideToken(tok)) break;
      leftStart = tokStart;
      cursor = tokStart;
    }

    let rightEnd = opPos + 1;
    cursor = opPos + 1;
    while (cursor < text.length) {
      let spaceStart = cursor;
      while (spaceStart < text.length && /[ \t]/.test(text[spaceStart])) spaceStart += 1;
      let tokEnd = spaceStart;
      while (tokEnd < text.length && !/[\s]/.test(text[tokEnd])) tokEnd += 1;
      let tok = text.slice(spaceStart, tokEnd);
      if (!tok) break;
      const trailingPunct = tok.match(/^(.+?)([.,;:?!]+)$/);
      if (trailingPunct && isMathSideToken(trailingPunct[1])) {
        rightEnd = spaceStart + trailingPunct[1].length;
        break;
      }
      if (!isMathSideToken(tok)) break;
      rightEnd = tokEnd;
      cursor = tokEnd;
    }

    const lhs = text.slice(leftStart, opPos).trim();
    const rhs = text.slice(opPos + 1, rightEnd).trim();
    if (!lhs || !rhs) continue;

    const expr = text.slice(leftStart, rightEnd).trim();
    if (!/[A-Za-z_\\ˆα-ωΑ-Ω]/.test(expr)) continue;

    const prev = spans[spans.length - 1];
    if (prev && leftStart <= prev.end) {
      prev.end = Math.max(prev.end, rightEnd);
    } else {
      spans.push({ start: leftStart, end: rightEnd });
    }
  }

  if (!spans.length) return text;

  let out = '';
  let last = 0;
  for (const span of spans) {
    out += text.slice(last, span.start);
    const expr = replaceGreekChars(text.slice(span.start, span.end))
      .replace(/\*\*([A-Za-z0-9]+)\*\*/g, '\\mathbf{$1}')
      .replace(/(^|[^\w\\])_+(?!\{)/g, '$1')
      .replace(/_+(?=[^\w{]|$)/g, '')
      .replace(/−/g, '-')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
    out += `$${expr}$`;
    last = span.end;
  }
  out += text.slice(last);
  return out;
}

function stripPdfItalicMathMarkers(text) {
  return text
    .replace(/_([A-Za-z0-9]+(?:[,|][A-Za-z0-9]+)+(?:[ \t]*[−-][ \t]*[0-9A-Za-z]+)?)[ \t]*_/g, '$1')
    .replace(/_([^_\n]*?(?:[<>≤≥=+\-/|ˆα-ωΑ-Ωϵϕ]|(?<!\*)\*(?!\*))[^_\n]*?)_/g, '$1')
    .replace(
      /_([A-Za-z0-9α-ωΑ-Ωϵϕˆ]|(?:[A-Zα-ωΑ-Ωϵϕ][A-Za-z0-9α-ωΑ-Ωϵϕ]{0,2})|(?:ˆ[ \t]*[A-Za-z]))_/g,
      '$1'
    );
}

function cleanPdfPlainSegment(segment) {
  let cleaned = stripPdfItalicMathMarkers(
    segment.replace(/[\u00A0\u2000-\u200B\u202F\u205F\u3000]/g, ' ')
  )
    .replace(/_(\p{L})_[ \t]+_(\p{L})_/gu, '$1_$2')
    .replace(/_(\p{L})_[ \t]+([a-z]+)\b/giu, '$1_$2')
    .replace(/_([.,])_[ \t]*/g, '$1')
    .replace(/(\d)[ \t]*\.[ \t]*(\d)/g, '$1.$2')
    .replace(
      /(\b(?:[A-Za-z]|ˆ[ \t]*[A-Za-z])[ \t]+)(i|j|k|t|n)(to|using|and|or|is|are|for|with|from|where|when|then|that|which|by|as|at)\b/g,
      '$1$2 $3'
    )
    .replace(/[ \t]+([,;:.?!])(?=[ \t]|$|\(\d+\))/g, '$1')
    .replace(/\.(\(\d+\))/g, '. $1')
    .replace(/\([ \t]+([^()\n]+?)[ \t]+\)/g, '($1)')
    .replace(/([^\n<>≤≥=])[ \t]*([≤≥=])[ \t]*(?![<>≤≥=])/g, '$1 $2 ')
    .replace(/([^\n<>≤≥=])[ \t]*(<)[ \t]*(?![<=]|https?:\/\/)/gi, '$1 $2 ')
    .replace(/([^\n<>≤≥=-])[ \t]*(>)[ \t]*(?![>=])/g, '$1 $2 ')
    .replace(/[ \t]{2,}/g, ' ');

  cleaned = cleaned
    .replace(
      /ˆ[ \t]*([A-Za-z])(?:[ \t]+([ijkmnptHMSC0-9](?:[,|][A-Za-z0-9]+)*(?:[ \t]*[−-][ \t]*[0-9a-zA-Z])?))?/g,
      (_, base, sub) => {
        if (!sub) return `\\hat{${base}}`;
        const normSub = sub.replace(/[ \t]*([−-])[ \t]*/g, '-').replace(/−/g, '-');
        return `\\hat{${base}}_{${normSub}}`;
      }
    )
    .replace(
      /\*\*([A-Za-z])\*\*[ \t]+([ijkmnptA-Za-z0-9]+(?:[,|][A-Za-z0-9]+)+(?:[ \t]*[−-][ \t]*[0-9a-zA-Z])?)\b/g,
      (_, base, sub) => {
        const normSub = sub.replace(/[ \t]*([−-])[ \t]*/g, '-').replace(/−/g, '-');
        return `\\mathbf{${base}}_{${normSub}}`;
      }
    )
    .replace(
      /\b([A-Za-z])[ \t]+([ijkmnptA-Za-z0-9]+(?:[,|][A-Za-z0-9]+)+(?:[ \t]*[−-][ \t]*[0-9a-zA-Z])?)\b/g,
      (_, base, sub) => {
        const normSub = sub.replace(/[ \t]*([−-])[ \t]*/g, '-').replace(/−/g, '-');
        return `${base}_{${normSub}}`;
      }
    )
    .replace(/\b([B-HJ-Zb-z])[ \t]+([ijktn])\b/g, '$1_{$2}')
    .replace(/(?<=(?:compute|where|let|with|and|,)[ \t]+)Hi\b/g, 'H_{i}')
    .replace(/\bui(?=[ \t]+(?:using|with|is|and|or|=|,|\.))/g, 'u_{i}')
    .replace(/\bTt\b/g, 'T_{t}');

  cleaned = wrapInlineEquations(cleaned);

  cleaned = cleaned
    .split(/(\$[^$\n]+\$)/g)
    .map((part, idx) => {
      if (idx % 2 === 1) return part;
      return part
        .replace(
          /(\\(?:hat|mathbf|mathrm|mathit|boldsymbol)\{[A-Za-z0-9]+\}(?:_\{[^}]+\})?|[A-Za-z]_\{[^}]+\})/g,
          '$$$1$$'
        )
        .replace(
          /\b(detection|track|index|step|class|frame|node|layer)[ \t]+([ijktn])\b/g,
          '$1 $$$2$$'
        );
    })
    .join('');

  const stepMatches = cleaned.match(/\b\d+:[ \t]+[A-Za-z]/g);
  if (stepMatches && stepMatches.length >= 2) {
    cleaned = cleaned
      .replace(/[ \t]+(\b\d+:[ \t]+)/g, '  \n$1')
      .replace(/[ \t]+((?:Ensure|Require):[ \t]+)/g, '  \n$1');
  }

  return cleaned;
}

function getLineBounds(text, startIdx, endIdx) {
  const prevNewline = text.lastIndexOf('\n', startIdx - 1);
  const lineStart = prevNewline === -1 ? 0 : prevNewline + 1;
  const nextNewline = text.indexOf('\n', endIdx);
  const lineEnd = nextNewline === -1 ? text.length : nextNewline;
  return {
    linePrefix: text.slice(lineStart, startIdx),
    lineSuffix: text.slice(endIdx, lineEnd),
  };
}

function findUnescapedDelimiter(text, start, delimiter, stopAtBlankLine = false) {
  let i = start;
  const n = text.length;
  while (i < n) {
    if (stopAtBlankLine && text[i] === '\n' && text[i + 1] === '\n') {
      return -1;
    }
    if (text[i] === '\\') {
      i += 2;
      continue;
    }
    if (text.startsWith(delimiter, i)) {
      return i;
    }
    i += 1;
  }
  return -1;
}

function findClosingInlineDollar(text, start) {
  const opensWithDigit = /\d/.test(text[start] || '');
  let i = start;
  const n = text.length;
  while (i < n) {
    if (text[i] === '\n' && text[i + 1] === '\n') {
      return { closeIdx: -1, isCurrency: false };
    }
    if (text[i] === '\\') {
      i += 2;
      continue;
    }
    if (text[i] === '$') {
      if (text[i + 1] === '$') {
        i += 2;
        continue;
      }
      if (opensWithDigit && (/[ \t]/.test(text[i - 1] || '') || /\d/.test(text[i + 1] || ''))) {
        return { closeIdx: -1, isCurrency: true };
      }
      return { closeIdx: i, isCurrency: false };
    }
    i += 1;
  }
  return { closeIdx: -1, isCurrency: false };
}

function findClosingParenOrBracket(text, start, closingChar) {
  let i = start;
  const n = text.length;
  while (i < n) {
    if (closingChar === ')' && text[i] === '\n' && text[i + 1] === '\n') {
      return -1;
    }
    if (text[i] === '\\') {
      if (text[i + 1] === closingChar) {
        return i;
      }
      i += 2;
      continue;
    }
    i += 1;
  }
  return -1;
}

export function normalizeMathMarkdown(rawText, { cleanPdfArtifacts = false } = {}) {
  const text = String(rawText ?? '').replace(/\r\n?/g, '\n');
  if (!text) return '';

  const out = [];
  let plainStart = 0;
  let i = 0;
  const n = text.length;

  const flushPlain = (end) => {
    if (end <= plainStart) return;
    const slice = text.slice(plainStart, end);
    out.push(cleanPdfArtifacts ? cleanPdfPlainSegment(slice) : slice);
  };

  while (i < n) {
    if (i === 0 || text[i - 1] === '\n') {
      const fenceMatch = text.slice(i).match(/^([ \t]*)(`{3,}|~{3,})[^\n]*/);
      if (fenceMatch) {
        const fence = fenceMatch[2];
        const fenceChar = fence[0];
        const firstLineEnd = text.indexOf('\n', i);
        if (firstLineEnd !== -1) {
          const rest = text.slice(firstLineEnd + 1);
          const closeRe = new RegExp(`^[ \\t]*${fenceChar}{${fence.length},}[ \\t]*$`, 'm');
          const closeMatch = closeRe.exec(rest);
          const blockEnd = closeMatch
            ? firstLineEnd + 1 + closeMatch.index + closeMatch[0].length
            : n;
          flushPlain(i);
          out.push(text.slice(i, blockEnd));
          i = blockEnd;
          plainStart = i;
          continue;
        }
      }
    }

    if (text[i] === '`') {
      let tickLen = 0;
      while (i + tickLen < n && text[i + tickLen] === '`') tickLen += 1;
      const closeRe = new RegExp(`(^|[^\`])\`{${tickLen}}(?!\`)`);
      const rest = text.slice(i + tickLen);
      const blankIdx = rest.indexOf('\n\n');
      const searchWindow = blankIdx === -1 ? rest : rest.slice(0, blankIdx);
      const closeMatch = closeRe.exec(searchWindow);
      if (closeMatch) {
        const endIdx = i + tickLen + closeMatch.index + closeMatch[1].length + tickLen;
        flushPlain(i);
        out.push(text.slice(i, endIdx));
        i = endIdx;
        plainStart = i;
        continue;
      }
      i += tickLen;
      continue;
    }

    if (text[i] === '\\') {
      const next = text[i + 1];
      if (next === '\\' || next === '$') {
        i += 2;
        continue;
      }

      if (next === '[') {
        const closeIdx = findClosingParenOrBracket(text, i + 2, ']');
        if (closeIdx !== -1) {
          flushPlain(i);
          const inner = text.slice(i + 2, closeIdx).trim();
          const { linePrefix, lineSuffix } = getLineBounds(text, i, closeIdx + 2);
          if (/^[ ]{0,3}$/.test(linePrefix) && /^[ \t]*$/.test(lineSuffix)) {
            out.push(`$$\n${linePrefix}${inner}\n${linePrefix}$$`);
          } else if (linePrefix.includes('|') || lineSuffix.includes('|')) {
            out.push(`$${inner.replace(/\s*\n\s*/g, ' ')}$`);
          } else {
            out.push(`\n\n$$\n${inner}\n$$\n\n`);
          }
          i = closeIdx + 2;
          plainStart = i;
          continue;
        }
      }

      if (next === '(') {
        const closeIdx = findClosingParenOrBracket(text, i + 2, ')');
        if (closeIdx !== -1) {
          flushPlain(i);
          const inner = text.slice(i + 2, closeIdx).trim().replace(/\s*\n\s*/g, ' ');
          out.push(`$${inner}$`);
          i = closeIdx + 2;
          plainStart = i;
          continue;
        }
      }

      if (text.startsWith('\\begin{', i)) {
        const envMatch = text.slice(i).match(/^\\begin\{([a-zA-Z*]+)\}/);
        if (envMatch && MATH_ENV_NAMES.has(envMatch[1])) {
          const endTag = `\\end{${envMatch[1]}}`;
          const endIdx = text.indexOf(endTag, i + envMatch[0].length);
          if (endIdx !== -1) {
            flushPlain(i);
            const blockEnd = endIdx + endTag.length;
            const envBlock = text.slice(i, blockEnd);
            const { linePrefix, lineSuffix } = getLineBounds(text, i, blockEnd);
            if (/^[ ]{0,3}$/.test(linePrefix) && /^[ \t]*$/.test(lineSuffix)) {
              out.push(`$$\n${linePrefix}${envBlock}\n${linePrefix}$$`);
            } else {
              out.push(`\n\n$$\n${envBlock}\n$$\n\n`);
            }
            i = blockEnd;
            plainStart = i;
            continue;
          }
        }
      }

      i += 2;
      continue;
    }

    if (text[i] === '$') {
      if (text[i + 1] === '$') {
        const closeIdx = findUnescapedDelimiter(text, i + 2, '$$', false);
        if (closeIdx !== -1) {
          flushPlain(i);
          const inner = text.slice(i + 2, closeIdx);
          if (!inner.includes('\n')) {
            const { linePrefix, lineSuffix } = getLineBounds(text, i, closeIdx + 2);
            if (/^[ ]{0,3}$/.test(linePrefix) && /^[ \t]*$/.test(lineSuffix)) {
              out.push(`$$\n${linePrefix}${inner.trim()}\n${linePrefix}$$`);
            } else {
              out.push(text.slice(i, closeIdx + 2));
            }
          } else {
            out.push(text.slice(i, closeIdx + 2));
          }
          i = closeIdx + 2;
          plainStart = i;
          continue;
        }
        i += 2;
        continue;
      }

      const { closeIdx, isCurrency } = findClosingInlineDollar(text, i + 1);
      if (closeIdx !== -1) {
        flushPlain(i);
        out.push(text.slice(i, closeIdx + 1));
        i = closeIdx + 1;
        plainStart = i;
        continue;
      }
      if (isCurrency) {
        flushPlain(i);
        out.push('\\$');
        i += 1;
        plainStart = i;
        continue;
      }
      i += 1;
      continue;
    }

    i += 1;
  }

  flushPlain(n);
  const result = escapePipesInTableMath(out.join(''));
  return cleanPdfArtifacts ? result.trim() : result;
}

function escapePipesInMathExpr(expr) {
  let out = '';
  let i = 0;
  while (i < expr.length) {
    if (expr[i] === '\\') {
      if (expr.startsWith('\\begin{array}', i) || expr.startsWith('\\begin{tabular}', i)) {
        const afterEnv = i + (expr.startsWith('\\begin{array}', i) ? 13 : 15);
        const specStart = expr.indexOf('{', afterEnv);
        const braceEnd = specStart !== -1 ? expr.indexOf('}', specStart + 1) : -1;
        if (braceEnd !== -1) {
          out += expr.slice(i, braceEnd + 1);
          i = braceEnd + 1;
          continue;
        }
      }
      out += expr.slice(i, i + 2);
      i += 2;
      continue;
    }
    if (expr[i] === '|') {
      const next = expr[i + 1] || '';
      out += /[A-Za-z]/.test(next) ? '\\vert ' : '\\vert';
      i += 1;
      continue;
    }
    out += expr[i];
    i += 1;
  }
  return out;
}

function escapePipesInTableLine(line) {
  if (!line.includes('|') || !line.includes('$')) return line;

  const mathSpans = [];
  let hasOuterPipe = false;
  let i = 0;
  const n = line.length;

  while (i < n) {
    if (line[i] === '\\') {
      i += 2;
      continue;
    }
    if (line[i] === '`') {
      let tickLen = 0;
      while (i + tickLen < n && line[i + tickLen] === '`') tickLen += 1;
      const closeRe = new RegExp(`(^|[^\`])\`{${tickLen}}(?!\`)`);
      const closeMatch = closeRe.exec(line.slice(i + tickLen));
      if (closeMatch) {
        i += tickLen + closeMatch.index + closeMatch[1].length + tickLen;
        continue;
      }
      i += tickLen;
      continue;
    }
    if (line[i] === '$') {
      const isDouble = line[i + 1] === '$';
      const delim = isDouble ? '$$' : '$';
      const closeIdx = isDouble
        ? findUnescapedDelimiter(line, i + 2, '$$', true)
        : findClosingInlineDollar(line, i + 1).closeIdx;
      if (closeIdx !== -1) {
        mathSpans.push({ start: i + delim.length, end: closeIdx });
        i = closeIdx + delim.length;
        continue;
      }
      i += delim.length;
      continue;
    }
    if (line[i] === '|') {
      hasOuterPipe = true;
    }
    i += 1;
  }

  if (!hasOuterPipe || !mathSpans.length) return line;

  let rebuilt = '';
  let cursor = 0;
  for (const span of mathSpans) {
    rebuilt += line.slice(cursor, span.start);
    rebuilt += escapePipesInMathExpr(line.slice(span.start, span.end));
    cursor = span.end;
  }
  rebuilt += line.slice(cursor);
  return rebuilt;
}

function escapePipesInTableMath(text) {
  const lines = text.split('\n');
  let activeFence = null;

  return lines
    .map((line) => {
      const fenceMatch = line.match(/^[ \t]*(`{3,}|~{3,})/);
      if (fenceMatch) {
        const fence = fenceMatch[1];
        if (!activeFence) {
          activeFence = { char: fence[0], len: fence.length };
        } else if (fence[0] === activeFence.char && fence.length >= activeFence.len && /^[ \t]*[`~]+[ \t]*$/.test(line)) {
          activeFence = null;
        }
        return line;
      }
      if (activeFence) return line;
      return escapePipesInTableLine(line);
    })
    .join('\n');
}

const SKIP_TEXT_PARENTS = new Set(['link', 'linkReference', 'definition']);

function splitTextNodes(tree, pattern, createNodes) {
  const walk = (node) => {
    if (!node || !Array.isArray(node.children)) return;
    if (SKIP_TEXT_PARENTS.has(node.type)) return;

    for (let idx = 0; idx < node.children.length; idx += 1) {
      const child = node.children[idx];
      if (child.type === 'text' && pattern.test(child.value)) {
        pattern.lastIndex = 0;
        const replacements = createNodes(child.value);
        node.children.splice(idx, 1, ...replacements);
        idx += replacements.length - 1;
      } else {
        pattern.lastIndex = 0;
        walk(child);
      }
    }
  };

  walk(tree);
}

export function remarkCitations() {
  return (tree) => {
    splitTextNodes(tree, /\[\d+\]/, (value) =>
      value
        .split(/(\[\d+\])/g)
        .filter(Boolean)
        .map((part) => {
          if (/^\[\d+\]$/.test(part)) {
            return {
              type: 'citation',
              data: {
                hName: 'citation-badge',
                hProperties: {
                  'data-citation': Number(part.slice(1, -1)),
                },
              },
              children: [{ type: 'text', value: part }],
            };
          }
          return { type: 'text', value: part };
        })
    );
  };
}

export function remarkSubscripts() {
  return (tree) => {
    splitTextNodes(tree, /[\p{L}\d]+_[\p{L}\d]+/u, (value) =>
      value
        .split(/([\p{L}\d]+_[\p{L}\d]+)/gu)
        .filter(Boolean)
        .map((part) => {
          const match = part.match(/^([\p{L}\d]+)_([\p{L}\d]+)$/u);
          if (match) {
            return {
              type: 'textSubscript',
              data: {
                hName: 'source-subscript',
                hProperties: {
                  'data-base': match[1],
                  'data-sub': match[2],
                },
              },
            };
          }
          return { type: 'text', value: part };
        })
    );
  };
}
