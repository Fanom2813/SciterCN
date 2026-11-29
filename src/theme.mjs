// Design-system → CSS: the same merge rules as shadcn's buildRegistryTheme(), emitting Sciter-ready CSS
// variables for :root (light) and .dark.

import fs from "node:fs";
import path from "node:path";

const DS_FILE = path.resolve(import.meta.dirname, "../registry/themes/design-system.json");
let ds;
export function designSystem() {
  return (ds ??= JSON.parse(fs.readFileSync(DS_FILE, "utf8")));
}

// Tokens shadcn's site adds on top of the theme files (used by code-block, attachment, selection …).
const EXTRA_LIGHT = {
  "destructive-foreground": "oklch(0.97 0.01 17)",
  surface: "oklch(0.98 0 0)", "surface-foreground": "var(--foreground)",
  code: "var(--surface)", "code-foreground": "var(--surface-foreground)",
  "code-highlight": "oklch(0.96 0 0)", "code-number": "oklch(0.56 0 0)",
  selection: "oklch(0.145 0 0)", "selection-foreground": "oklch(1 0 0)",
};
const EXTRA_DARK = {
  "destructive-foreground": "oklch(0.58 0.22 27)",
  surface: "oklch(0.2 0 0)", "surface-foreground": "oklch(0.708 0 0)",
  code: "var(--surface)", "code-foreground": "var(--surface-foreground)",
  "code-highlight": "oklch(0.27 0 0)", "code-number": "oklch(0.72 0 0)",
  selection: "oklch(0.922 0 0)", "selection-foreground": "oklch(0.205 0 0)",
};

export function validateConfig(c) {
  const d = designSystem();
  const errs = [];
  const check = (key, list, label) => { if (c[key] != null && !list.includes(c[key])) errs.push(`${label} "${c[key]}" is unknown (available: ${list.join(", ")})`); };
  check("style", d.styles.map((s) => s.name), "style");
  check("baseColor", d.baseColors.map((b) => b.name), "base colour");
  check("theme", d.themes.map((t) => t.name), "theme");
  check("chartColor", d.themes.map((t) => t.name), "chart colour");
  check("font", d.fonts.map((f) => f.name), "font");
  if (c.fontHeading && c.fontHeading !== "inherit") check("fontHeading", d.fonts.map((f) => f.name), "heading font");
  check("radius", d.radii.map((r) => r.name), "radius");
  check("menuAccent", d.menuAccents.map((r) => r.value), "menu accent");
  if (c.menuColor) check("menuColor", ["default", "default-translucent"], "menu colour (inverted menus are not ported)");
  const bases = d.baseColors.map((b) => b.name);
  if (c.theme && bases.includes(c.theme) && c.theme !== c.baseColor) errs.push(`theme "${c.theme}" is a base colour; use --base-color ${c.theme} or pick an accent theme`);
  return errs;
}

/** Merged light/dark variables for a design-system config. */
export function themeVars(c) {
  const d = designSystem();
  const base = d.baseColors.find((b) => b.name === (c.baseColor || "neutral"));
  const theme = d.themes.find((t) => t.name === (c.theme || c.baseColor || "neutral"));
  if (!base || !theme) throw new Error(`unknown base colour "${c.baseColor}" or theme "${c.theme}"`);
  const light = { ...EXTRA_LIGHT, ...base.cssVars.light, ...theme.cssVars.light };
  const dark = { ...EXTRA_DARK, ...base.cssVars.dark, ...theme.cssVars.dark };
  const chart = d.themes.find((t) => t.name === (c.chartColor || c.theme));
  if (chart) for (let i = 1; i <= 5; i++) {
    if (chart.cssVars.light[`chart-${i}`]) light[`chart-${i}`] = chart.cssVars.light[`chart-${i}`];
    if (chart.cssVars.dark[`chart-${i}`]) dark[`chart-${i}`] = chart.cssVars.dark[`chart-${i}`];
  }
  if (c.menuAccent === "bold") {
    light.accent = light.primary; light["accent-foreground"] = light["primary-foreground"];
    dark.accent = dark.primary; dark["accent-foreground"] = dark["primary-foreground"];
  }
  const radius = d.radii.find((r) => r.name === c.radius);
  if (radius?.value) light.radius = radius.value;
  light.radius ??= "0.625rem";
  return { light, dark };
}

/**
 * Font variables for the config. Sciter rejects custom properties whose value is a comma list, so
 * each variable holds ONE family name and the fallback stacks live in plain rules (fontRules()).
 */
export function fontVars(c) {
  const d = designSystem();
  const name = (f) => f.family.match(/'([^']+)'/)?.[1] || f.title;
  const vars = { "font-sans": "system-ui", "font-mono": "monospace", "font-serif": "serif" };
  const f = d.fonts.find((x) => x.name === (c.font || "inter"));
  if (f) vars[f.variable.slice(2)] = `"${name(f)}"`;
  const h = c.fontHeading && c.fontHeading !== "inherit" ? d.fonts.find((x) => x.name === c.fontHeading) : null;
  vars["font-heading"] = h ? `"${name(h)}"` : "var(--font-sans)";
  return vars;
}

/** Plain rules carrying the real font stacks (variables can't hold comma lists in Sciter). */
export function fontRules(c) {
  const v = fontVars(c);
  return `html, body { font-family: ${v["font-sans"]}, system-ui, sans-serif; }
code, kbd, pre, samp, .font-mono { font-family: ${v["font-mono"] === "monospace" ? "" : v["font-mono"] + ", "}Menlo, Consolas, monospace; }
.cn-font-heading { font-family: ${v["font-heading"] === "var(--font-sans)" ? v["font-sans"] : v["font-heading"]}, ${v["font-sans"]}, system-ui, sans-serif; }
`;
}

const block = (sel, vars) => `${sel} {\n${Object.entries(vars).map(([k, v]) => `  --${k}: ${v};`).join("\n")}\n}\n`;

/** The theme section of sciterwind.css. */
export function themeCss(c) {
  const { light, dark } = themeVars(c);
  return `/* Theme: base colour "${c.baseColor}", theme "${c.theme}", radius "${c.radius || "default"}", menu accent "${c.menuAccent || "subtle"}".
   Regenerate with \`sciter-cn theme …\`. Every utility reads these variables, so changing one re-themes
   the app at runtime (document.style.variables({...}) or toggling .dark on <html>). */
${block(":root", { ...fontVars(c), ...light })}
${block(".dark", dark)}
${fontRules(c)}`;
}

/** oklch(L C H / a) → morph(oklch(L C H), opacity:a%): Sciter renders alpha oklch wrongly (black). */
export function sciterColor(v) {
  return String(v).replace(/oklch\(([^)/]+?)\s*\/\s*([\d.]+)(%?)\)/g, (_, lch, a, pct) => `morph(oklch(${lch.trim()}), opacity:${pct ? a : +a * 100}%)`);
}
const sciterVars = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, sciterColor(v)]));

/** All themes as runtime data (for lib/themes.js: live theme pickers without a rebuild). Values are
 *  Sciter-ready because runtime variables bypass the SciterWind translator. */
export function runtimeThemes() {
  const d = designSystem();
  return {
    baseColors: d.baseColors.map((b) => b.name),
    themes: Object.fromEntries(d.themes.map((t) => [t.name, { light: sciterVars(t.cssVars.light || {}), dark: sciterVars(t.cssVars.dark || {}) }])),
    radii: Object.fromEntries(d.radii.map((r) => [r.name, r.value])),
    extra: { light: sciterVars(EXTRA_LIGHT), dark: sciterVars(EXTRA_DARK) },
  };
}
