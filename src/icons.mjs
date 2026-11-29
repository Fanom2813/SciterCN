// Icon libraries: components refer to icons by their lucide name (<Icon name="chevron-down" />).
// For the project's chosen library, each name is resolved to that library's closest icon:
//   1. shadcn's own cross-library mapping (registry/icons/shadcn-map.json),
//   2. the same name in the target library,
//   3. a small hand-made synonym table, then lucide's tags (e.g. settings → gear, cog),
//   4. otherwise the lucide icon itself, so nothing is ever missing.
// The project gets lib/icons.js holding only the icons it uses.

import fs from "node:fs";
import path from "node:path";

const ICONS = path.resolve(import.meta.dirname, "../registry/icons");
const libCache = new Map();

export function iconLibraries() {
  return JSON.parse(fs.readFileSync(path.join(ICONS, "index.json"), "utf8"));
}

export function loadLibrary(id) {
  if (!libCache.has(id)) {
    const file = path.join(ICONS, `${id}.json`);
    if (!fs.existsSync(file)) throw new Error(`unknown icon library "${id}" (available: ${Object.keys(iconLibraries()).join(", ")})`);
    libCache.set(id, JSON.parse(fs.readFileSync(file, "utf8")));
  }
  return libCache.get(id);
}

let shadcnMap, lucideTags;
const SHADCN_KEYS = { tabler: "tabler", hugeicons: "hugeicons", phosphor: "phosphor", remixicon: "remixicon" };

// Names shadcn components use that differ in the other libraries.
const SYNONYMS = {
  "chevron-down": ["chevron-down", "caret-down", "arrow-down-s", "expand-more", "keyboard-arrow-down", "down"],
  "chevron-up": ["chevron-up", "caret-up", "arrow-up-s", "expand-less", "keyboard-arrow-up", "up"],
  "chevron-left": ["chevron-left", "caret-left", "arrow-left-s", "keyboard-arrow-left", "left", "nav-arrow-left"],
  "chevron-right": ["chevron-right", "caret-right", "arrow-right-s", "keyboard-arrow-right", "right", "nav-arrow-right"],
  "chevrons-up-down": ["chevron-up-down", "chevrons-up-down", "selector", "caret-up-down", "expand-up-down", "unfold-more", "arrow-up-down", "chevron-expand"],
  check: ["check", "check-lg", "checkmark", "done", "tick"],
  x: ["x", "x-mark", "close", "x-lg", "dismiss", "xmark", "cancel"],
  circle: ["circle", "circle-fill", "record"],
  dot: ["dot", "circle-small", "point"],
  search: ["search", "magnifying-glass", "zoom", "search-line"],
  minus: ["minus", "dash", "subtract", "remove"],
  plus: ["plus", "add", "plus-lg"],
  "more-horizontal": ["more-horizontal", "dots", "dots-three", "more", "three-dots", "more-horiz", "ellipsis-horizontal", "more-fill"],
  ellipsis: ["ellipsis", "dots", "dots-three", "more", "three-dots", "more-horiz", "ellipsis-horizontal"],
  "panel-left": ["panel-left", "layout-sidebar", "sidebar", "sidebar-simple", "layout-left", "side-bar", "dock-left"],
  "grip-vertical": ["grip-vertical", "dots-six-vertical", "drag-move", "drag-indicator", "grip-vertical", "re-order-dots-vertical", "draggable"],
  "loader-circle": ["loader-circle", "loader-2", "loader", "spinner", "circle-notch", "loading", "progress-activity", "refresh"],
  "arrow-left": ["arrow-left", "arrow-back"],
  "arrow-right": ["arrow-right", "arrow-forward"],
  sun: ["sun", "sunny", "light-mode", "weather-sunny"],
  moon: ["moon", "dark-mode", "weather-moon"],
  settings: ["settings", "gear", "cog", "cog-6-tooth", "gear-six"],
  user: ["user", "person", "account"],
  home: ["home", "house"],
  copy: ["copy", "clipboard", "content-copy", "duplicate", "copy-simple"],
  send: ["send", "paper-airplane", "paper-plane", "paper-plane-right", "send-plane"],
  paperclip: ["paperclip", "attach", "attachment", "attach-file"],
  "calendar": ["calendar", "calendar-days", "calendar-today", "calendar-blank"],
};

function candidates(name, lib) {
  shadcnMap ??= JSON.parse(fs.readFileSync(path.join(ICONS, "shadcn-map.json"), "utf8"));
  const out = [];
  const key = SHADCN_KEYS[lib];
  if (key && shadcnMap[name]?.[key]) out.push(shadcnMap[name][key]);
  out.push(name, `${name}-outline`, `${name}-line`, `${name}-24`);
  for (const s of SYNONYMS[name] || []) out.push(s);
  if (!lucideTags) {
    const f = path.resolve(import.meta.dirname, "../node_modules/lucide-static/tags.json");
    lucideTags = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
  }
  for (const t of lucideTags[name] || []) out.push(t.replace(/\s+/g, "-"));
  // drop trailing numbers: "settings-2" → "settings"
  if (/-\d+$/.test(name)) out.push(name.replace(/-\d+$/, ""));
  return out;
}

let aliases;
/** Canonical lucide name for an old/alias name (loader-2 → loader-circle, alert-circle → circle-alert…). */
export function canonical(name) {
  aliases ??= fs.existsSync(path.join(ICONS, "lucide-aliases.json")) ? JSON.parse(fs.readFileSync(path.join(ICONS, "lucide-aliases.json"), "utf8")) : {};
  return loadLibrary("lucide").icons[name] ? name : aliases[name] || name;
}

/** Resolve one lucide-named icon in a library → { name, icon, library, fallback } */
export function resolveIcon(name, libId = "lucide") {
  const canon = canonical(name);
  if (canon !== name) { const r = resolveIcon(canon, libId); if (r) return r; }
  const lib = loadLibrary(libId);
  for (const c of candidates(name, libId)) if (lib.icons[c]) return { name: c, icon: lib.icons[c], library: libId, fallback: false };
  if (libId !== "lucide") {
    const l = loadLibrary("lucide");
    if (l.icons[name]) return { name, icon: l.icons[name], library: "lucide", fallback: true };
  }
  return null;
}

/** Icon names referenced in source text: <Icon name="x" />, icon="x", icon: "x", data-icon-name="x". */
export function findIconNames(text, into = new Set()) {
  // explicit: <Icon name="x" />, icon="x" (JSX attribute), "icon:x" strings
  for (const m of text.matchAll(/<Icon\b[^>]*?\bname=["']([a-z0-9-]+)["']/g)) into.add(m[1]);
  for (const m of text.matchAll(/\sicon(?:Name)?=["']([a-z0-9-]+)["']/g)) into.add(m[1]);
  for (const m of text.matchAll(/["']icon:([a-z0-9-]+)["']/g)) into.add(m[1]);
  // data: { icon: "x" } object fields — kept only if the name is a real icon (filtered by the caller)
  for (const m of text.matchAll(/\bicon(?:Name)?\s*:\s*["']([a-z0-9-]+)["']/g)) into.add("?" + m[1]);
  return into;
}

/**
 * Generate lib/icons.js for a set of icon names. The module exports Icon, ICONS and hasIcon().
 * Unknown names are reported in `missing`.
 */
export function generateIconModule(names, libId = "lucide") {
  const meta = loadLibrary(libId).meta;
  const data = {}, missing = [], fallbacks = [];
  for (let n of [...names].sort()) {
    const soft = n.startsWith("?");
    if (soft) { n = n.slice(1); if (names.has(n) || data[n]) continue; }
    const r = resolveIcon(n, libId);
    if (!r) { if (!soft) missing.push(n); continue; }
    if (r.fallback) fallbacks.push(n);
    data[n] = r.icon;
  }
  const code = `// Generated by sciter-cn from the "${meta.title}" icon library (${meta.license}, ${meta.url}).
// Do not edit: run \`sciter-cn icons\` (or add/build) to regenerate. Icons are referenced by lucide name.
// Add icons your code picks at runtime to "icons" in components.json so they are included.

const ICONS = ${JSON.stringify(data)};
export const ICON_LIBRARY = ${JSON.stringify(libId)};

function node(n) {
  return JSX(n[0], n[1], n[2] ? n[2].map(node) : []);
}

/**
 * <Icon name="chevron-down" class="size-4" />. The icon takes its colour from CSS \`color\`
 * (text-* classes) and its size from width/height (size-* classes; default 1em when unstyled).
 */
export function Icon(props) {
  const { name, size, strokeWidth, label, ...rest } = props;
  const icon = ICONS[name];
  const attrs = { "data-slot": "icon", ...rest, viewBox: icon ? icon.v : "0 0 24 24", "data-icon-name": name };
  if (size != null) { attrs.width = String(size); attrs.height = String(size); }
  if (label) { attrs.role = "img"; attrs["aria-label"] = label; } else attrs["aria-hidden"] = "true";
  let kids = icon ? icon.n : [];
  if (strokeWidth != null) kids = kids.map((n) => n[1].stroke ? [n[0], { ...n[1], "stroke-width": String(strokeWidth) }, n[2]] : n);
  return JSX("svg", attrs, kids.map(node));
}

export const hasIcon = (name) => name in ICONS;
export const iconNames = () => Object.keys(ICONS);
export { ICONS };
`;
  return { code, missing, fallbacks, count: Object.keys(data).length };
}
