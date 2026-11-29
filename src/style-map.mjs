// Style maps: shadcn's design styles (vega, nova, maia, …) define every `cn-*` class with Tailwind
// `@apply`. Like the shadcn CLI, SciterCN resolves those placeholders into plain utility classes when a
// component is added, so the installed file contains ordinary Tailwind classes that SciterWind compiles
// statically (Sciter cannot add CSS after a page has loaded, so every class must be visible to the scanner).

import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";
import { extendTailwindMerge } from "tailwind-merge";
import { patchClasses, needsPatch } from "./sciter-patches.mjs";

const REGISTRY = path.resolve(import.meta.dirname, "../registry");
export const STYLE_NAMES = ["vega", "nova", "maia", "lyra", "mira", "luma", "sera", "rhea"];

// cn-* classes that stay in the output because CSS or runtime code selects on them.
export const KEEP = new Set(["cn-font-heading", "cn-menu-target", "cn-menu-translucent", "cn-rtl-flip", "cn-logical-sides"]);

const twMerge = extendTailwindMerge({});

// Menu-like items: Base UI highlights them with focus; in Sciter the popup window does not take
// focus, so the components set data-highlighted (keyboard and pointer) and the styles follow it.
const HIGHLIGHT_ITEMS = /^cn-(dropdown-menu|context-menu|menubar|select|combobox|navigation-menu|command)-(item|sub-trigger|checkbox-item|radio-item|link)/;

/** Parse a style-*.css file into { "cn-button": "utilities…" }. */
export function createStyleMap(css) {
  const map = {};
  postcss.parse(css).walkRules((rule) => {
    const applies = (rule.nodes || []).filter((n) => n.type === "atrule" && n.name === "apply").map((n) => n.params.trim());
    if (!applies.length) return;
    for (const sel of rule.selectors) {
      const classes = [...sel.replace(/\s*&\s*/g, "").matchAll(/\.(cn-[\w-]+)/g)].map((m) => m[1]);
      const subject = classes.at(-1);
      if (!subject) continue;
      map[subject] = map[subject] ? `${applies.join(" ")} ${map[subject]}` : applies.join(" ");
    }
  });
  return map;
}

const cache = new Map();
/**
 * Style map for a named style, with Sciter patches applied to every class list. `menuColor` decides
 * whether cn-menu-translucent resolves: as in shadcn, only the *-translucent menu colours make menus
 * translucent; with "default" the class stays inert.
 */
export function loadStyleMap(style = "vega", { menuColor = "default" } = {}) {
  const translucent = /translucent/.test(menuColor);
  const key = `${style}:${translucent}`;
  if (cache.has(key)) return cache.get(key);
  const file = path.join(REGISTRY, "styles", `style-${style}.css`);
  if (!fs.existsSync(file)) throw new Error(`unknown style "${style}" (available: ${STYLE_NAMES.join(", ")})`);
  const raw = createStyleMap(fs.readFileSync(file, "utf8"));
  const map = {};
  for (const [k, v] of Object.entries(raw)) map[k] = patchClasses(HIGHLIGHT_ITEMS.test(k) ? v.replace(/(^|[\s:])focus:/g, "$1data-highlighted:") : v);
  if (!translucent) { delete map["cn-menu-translucent"]; delete map["cn-menu-translucent-aria"]; }
  cache.set(key, map);
  return map;
}

/** Resolve the cn-* tokens of one class string. */
export function resolveClassString(value, styleMap) {
  const tokens = value.split(/\s+/).filter(Boolean);
  if (!tokens.some((t) => t.startsWith("cn-"))) return value;
  const fromStyle = [], rest = [];
  for (const t of tokens) {
    if (t.startsWith("cn-")) {
      if (styleMap[t]) fromStyle.push(styleMap[t]);
      if (KEEP.has(t)) rest.push(t);
    } else rest.push(t);
  }
  // style classes first, component's own utilities after: the component's explicit classes win conflicts
  return twMerge(patchClasses(fromStyle.join(" ")), patchClasses(rest.join(" ")));
}

/**
 * Rewrite a component source file: every string literal ("…", '…', `…` without ${}) that contains a
 * cn-* class gets the style's utilities. Returns { code, unresolved:[cn classes with no style rule] }.
 */
export function transformSource(code, styleMap) {
  const unresolved = new Set();
  const out = code.replace(/(["'`])((?:(?!\1)[^\\\n$]|\\.)*?\bcn-[\w-]+(?:(?!\1)[^\\\n$]|\\.)*?)\1/g, (m, q, body) => {
    for (const t of body.match(/\bcn-[\w-]+/g) || []) if (!styleMap[t] && !KEEP.has(t)) unresolved.add(t);
    return q + resolveClassString(body, styleMap) + q;
  });
  // component-own class strings (no cn-*) that use a construct needing a Sciter patch
  const patched = out.replace(/(["'`])([^"'`\\\n$]*?)\1/g, (m, q, body) => (body.includes(" ") || /[:\[(]/.test(body)) && !/\bcn-/.test(body) && needsPatch(body) ? q + patchClasses(body) + q : m);
  return { code: patched, unresolved: [...unresolved] };
}
