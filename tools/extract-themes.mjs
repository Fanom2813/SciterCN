// Extracts shadcn's design-system data (themes, base colours, fonts, radii, presets, styles) into
// registry/themes/*.json. Source: the shadcn repo checkout (MIT).
import fs from "node:fs"; import path from "node:path";
const V4 = process.argv[2] || path.resolve(import.meta.dirname, "../../../ref/shadcn/apps/v4");
const OUT = path.resolve(import.meta.dirname, "../registry/themes");
const { THEMES } = await import(path.join(V4, "registry/themes.ts"));
const { FONT_DEFINITIONS } = await import(path.join(V4, "lib/font-definitions.ts"));
const cfg = fs.readFileSync(path.join(V4, "registry/config.ts"), "utf8");
const literal = (name) => { const i = cfg.indexOf(`export const ${name}`); const s = cfg.indexOf("= [", i) + 2; let d = 0, j = s; for (; j < cfg.length; j++) { if (cfg[j] === "[") d++; else if (cfg[j] === "]" && --d === 0) break; } return new Function(`return ${cfg.slice(s, j + 1).replace(/ as const/g, "")}`)(); };
const BASE = ["neutral", "stone", "zinc", "mauve", "olive", "mist", "taupe"];
const styles = fs.readFileSync(path.join(V4, "registry/styles.tsx"), "utf8");
const STYLES = [...styles.matchAll(/name: "(\w+)",\s*title: "([^"]+)",\s*description:\s*"([^"]+)"/g)].map((m) => ({ name: m[1], title: m[2], description: m[3] }));
const data = {
  baseColors: THEMES.filter((t) => BASE.includes(t.name)).map(({ name, title, cssVars }) => ({ name, title, cssVars })),
  themes: THEMES.map(({ name, title, cssVars }) => ({ name, title, base: BASE.includes(name), cssVars })),
  fonts: FONT_DEFINITIONS.map(({ name, title, type, family, registryVariable, dependency }) => ({ name, title, type, family: family.replace(" Variable'", "'"), variable: registryVariable, fontsource: dependency })),
  radii: literal("RADII"),
  menuAccents: literal("MENU_ACCENTS"),
  menuColors: literal("MENU_COLORS"),
  presets: literal("PRESETS"),
  styles: STYLES,
  defaults: { style: "nova", baseColor: "neutral", theme: "neutral", iconLibrary: "lucide", font: "inter", fontHeading: "inherit", radius: "default", menuAccent: "subtle", menuColor: "default" },
};
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "design-system.json"), JSON.stringify(data, null, 1));
console.log(Object.fromEntries(Object.entries(data).map(([k, v]) => [k, Array.isArray(v) ? v.length : Object.keys(v).length])));
