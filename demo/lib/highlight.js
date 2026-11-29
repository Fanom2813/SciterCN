// @name highlight
// @description Small, dependency-free syntax highlighter (js/ts/jsx, json, bash, python, html, css, diff) with GitHub light/dark colours.
// highlightLines(code, lang) → one vnode array per line, ready for <CodeBlockLine>{line}</CodeBlockLine>.
//
// One combined regex per language scans the text once (multi-line comments and strings are single
// tokens, then split at newlines), so a few thousand lines highlight in a few ms. Results are cached
// per (lang, code), and a growing (streamed) code string only re-tokenizes from the last line that
// started outside a multi-line token.

// Token colours (shiki github-light / github-dark). Literal class names so Tailwind compiles them.
export const TOKEN_CLASS = {
  keyword: "text-[#d73a49] dark:text-[#f97583]",
  string: "text-[#032f62] dark:text-[#9ecbff]",
  comment: "text-[#6a737d] dark:text-[#6a737d]",
  function: "text-[#6f42c1] dark:text-[#b392f0]",
  constant: "text-[#005cc5] dark:text-[#79b8ff]",
  tag: "text-[#22863a] dark:text-[#85e89d]",
  variable: "text-[#e36209] dark:text-[#ffab70]",
  inserted: "text-[#22863a] dark:text-[#85e89d]",
  deleted: "text-[#b31d28] dark:text-[#fdaeb7]",
};

const JS_KEYWORDS = "const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|import|export|from|default|async|await|try|catch|finally|throw|typeof|instanceof|in|of|this|super|yield|delete|void|interface|type|enum|implements|as|public|private|protected|readonly|static|declare|namespace|keyof|satisfies";
const PY_KEYWORDS = "and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|match|case";
const SH_KEYWORDS = "if|then|else|elif|fi|for|in|do|done|while|until|case|esac|function|return|export|local|readonly|set|unset|source|alias|sudo";

// Each language: [type, regex source] in priority order. Type null = plain text.
const LANGS = {
  js: [
    ["comment", String.raw`\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)`],
    ["string", String.raw`"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|\`(?:\\[\s\S]|[^\`\\])*\`?`],
    ["tag", String.raw`(?<=<\/?)[A-Za-z][\w.-]*`],
    ["keyword", String.raw`\b(?:${JS_KEYWORDS})\b`],
    ["constant", String.raw`\b(?:true|false|null|undefined|NaN|Infinity)\b|\b0x[\da-fA-F]+\b|\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?n?\b`],
    ["function", String.raw`\b[A-Za-z_$][\w$]*(?=\s*(?:<[^>()]*>)?\()|\b[A-Z][\w$]*\b`],
    ["variable", String.raw`(?<=\b(?:const|let|var)\s+)[A-Za-z_$][\w$]*`],
  ],
  json: [
    ["constant", String.raw`"(?:\\.|[^"\\\n])*"(?=\s*:)`],
    ["string", String.raw`"(?:\\.|[^"\\\n])*"?`],
    ["constant", String.raw`\b(?:true|false|null)\b|-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b`],
  ],
  bash: [
    ["comment", String.raw`(?<![\w$])#[^\n]*`],
    ["string", String.raw`"(?:\\.|[^"\\])*"?|'[^']*'?`],
    ["variable", String.raw`\$\{[^}\n]*\}?|\$[A-Za-z_][\w]*|\$[0-9#?@*$!-]`],
    ["keyword", String.raw`\b(?:${SH_KEYWORDS})\b`],
    ["comment", String.raw`^\$(?= )`],
    ["function", String.raw`(?:(?<=^\s*)|(?<=[|;&]\s*)|(?<=^\$ ))[A-Za-z_./][\w./-]*`],
    ["constant", String.raw`(?<=\s)--?[A-Za-z][\w-]*|\b\d+\b`],
  ],
  python: [
    ["comment", String.raw`#[^\n]*`],
    ["string", String.raw`[rRbBuUfF]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)`],
    ["function", String.raw`@[\w.]+|(?<=\b(?:def|class)\s+)[A-Za-z_]\w*`],
    ["keyword", String.raw`\b(?:${PY_KEYWORDS})\b`],
    ["constant", String.raw`\b(?:True|False|None|self|cls)\b|\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?j?\b`],
    ["function", String.raw`\b[A-Za-z_]\w*(?=\s*\()`],
  ],
  html: [
    ["comment", String.raw`<!--[\s\S]*?(?:-->|$)`],
    ["tag", String.raw`(?<=<\/?)[A-Za-z][\w:-]*`],
    ["string", String.raw`"[^"]*"?|'[^']*'?`],
    ["function", String.raw`(?<=\s)[A-Za-z_:@][\w:.-]*(?=\s*=|[\s/>])`],
    ["constant", String.raw`&[#\w]+;`],
  ],
  css: [
    ["comment", String.raw`\/\*[\s\S]*?(?:\*\/|$)`],
    ["string", String.raw`"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?`],
    ["keyword", String.raw`@[\w-]+|!important\b`],
    ["constant", String.raw`[\w-]+(?=\s*:(?![^{};]*\{))|#[\da-fA-F]{3,8}\b|-?\b\d+(?:\.\d+)?(?:%|[a-zA-Z]+)?`],
    ["tag", String.raw`[.#][\w-]+|::?[\w-]+`],
    ["function", String.raw`\b[\w-]+(?=\()`],
  ],
  diff: [
    ["inserted", String.raw`^\+[^\n]*`],
    ["deleted", String.raw`^-[^\n]*`],
    ["function", String.raw`^@@[^\n]*`],
  ],
};
const ALIASES = { javascript: "js", jsx: "js", ts: "js", tsx: "js", typescript: "js", mjs: "js", sh: "bash", shell: "bash", shellscript: "bash", zsh: "bash", console: "bash", py: "python", htm: "html", xml: "html", svg: "html", vue: "html", scss: "css", less: "css" };

const compiled = {};
function grammar(lang) {
  const name = LANGS[lang] ? lang : ALIASES[String(lang || "").toLowerCase()];
  if (!name) return null;
  if (!compiled[name]) {
    const rules = LANGS[name];
    compiled[name] = { types: rules.map((r) => r[0]), re: new RegExp(rules.map((r) => `(${r[1]})`).join("|"), "gm") };
  }
  return compiled[name];
}

/** Tokenize into [[type|null, text], …] (newlines kept inside tokens). */
export function tokenize(code, lang) {
  const g = grammar(lang);
  if (!g) return [[null, code]];
  const out = [];
  const re = g.re;
  re.lastIndex = 0;
  let pos = 0, m;
  while ((m = re.exec(code))) {
    if (m[0] === "") { re.lastIndex++; continue; }
    if (m.index > pos) out.push([null, code.slice(pos, m.index)]);
    let t = null;
    for (let i = 1; i < m.length; i++) if (m[i] !== undefined) { t = g.types[i - 1]; break; }
    out.push([t, m[0]]);
    pos = m.index + m[0].length;
  }
  if (pos < code.length) out.push([null, code.slice(pos)]);
  return out;
}

/** Split tokens at newlines: one token list per line. */
export function tokenLines(code, lang) {
  const lines = [[]];
  for (const [t, text] of tokenize(code, lang)) {
    const parts = text.split("\n");
    for (let i = 0; i < parts.length; i++) {
      if (i) lines.push([]);
      if (parts[i]) lines[lines.length - 1].push([t, parts[i]]);
    }
  }
  return lines;
}

const lineVNode = (tokens) => tokens.map(([t, text]) => (t ? <span data-token={t} class={TOKEN_CLASS[t]}>{text}</span> : text));

// Streaming cache: lang → { text, lines } for the last complete-line prefix that ended outside any
// multi-line token. A string that grows (streamed reply) re-tokenizes only from that point.
const streamCache = new Map();
const MULTI = /\/\*|`|"""|'''|<!--/;
const MULTI_SH = /["']/;

/**
 * Highlighted lines for `code` (a trailing newline is dropped). Each entry is an array of strings
 * and <span class="text-[…] dark:text-[…]"> tokens. Unknown languages return plain text lines.
 */
export function highlightLines(code, lang) {
  code = String(code ?? "");
  if (code.endsWith("\n")) code = code.slice(0, -1);
  if (!grammar(lang)) return code.split("\n").map((l) => [l]);
  const key = String(lang);
  const prev = streamCache.get(key);
  let head = [], from = 0;
  if (prev && code.startsWith(prev.text)) { head = prev.lines; from = prev.text.length; }
  const tail = code.slice(from);
  const tailLines = tokenLines(tail, lang).map(lineVNode);
  // Remember a safe prefix: complete lines, and only if the tail has no multi-line openers.
  const cut = tail.lastIndexOf("\n");
  const opener = grammar(lang) === compiled.bash ? MULTI_SH : MULTI;
  if (cut >= 0 && !opener.test(tail.slice(0, cut))) {
    const done = tailLines.slice(0, tail.slice(0, cut).split("\n").length);
    streamCache.set(key, { text: code.slice(0, from + cut + 1), lines: head.concat(done) });
  } else if (!prev || !code.startsWith(prev.text)) streamCache.delete(key);
  return head.concat(tailLines);
}

/** Highlighted vnode list for inline/plain use: lines joined with "\n". */
export function highlight(code, lang) {
  const lines = highlightLines(code, lang);
  const out = [];
  lines.forEach((l, i) => { if (i) out.push("\n"); out.push(...l); });
  return out;
}
