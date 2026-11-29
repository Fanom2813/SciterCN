// Classifies every utility used by the 8 shadcn styles (+ registry component sources) through SciterWind.
import fs from "node:fs";
import { createStyleMap, STYLE_NAMES } from "../src/style-map.mjs";
import { patchClasses } from "../src/sciter-patches.mjs";
import { createCompiler } from "../../SciterWind/src/compile.mjs";
const all = new Map();
for (const s of STYLE_NAMES) for (const v of Object.values(createStyleMap(fs.readFileSync(`registry/styles/style-${s}.css`, "utf8")))) for (const c of patchClasses(v).split(/\s+/)) if (c) all.set(c, (all.get(c) || 0) + 1);
for (const f of process.argv.slice(2)) for (const m of fs.readFileSync(f, "utf8").matchAll(/["'`]([^"'`$]*)["'`]/g)) for (const c of m[1].split(/\s+/)) if (/^[!a-z@*-]/.test(c) && c.length > 1) all.set(c, (all.get(c) || 0) + 1);
const res = { ok: [], translated: [], partial: [], unsupported: [], unknown: [] };
const input = `@import "sciterwind";\n@theme inline { --color-primary: var(--primary); --color-ring: var(--ring); --color-muted: var(--muted); --color-foreground: var(--foreground); --color-input: var(--input); --color-border: var(--border); --color-destructive: var(--destructive); --color-background: var(--background); --color-accent: var(--accent); --color-popover: var(--popover); --color-card: var(--card); --color-secondary: var(--secondary); --color-muted-foreground: var(--muted-foreground); --color-accent-foreground: var(--accent-foreground); --color-primary-foreground: var(--primary-foreground); --color-sidebar: var(--sidebar); --color-sidebar-accent: var(--sidebar-accent); --color-sidebar-border: var(--sidebar-border); --color-sidebar-ring: var(--sidebar-ring); --color-sidebar-foreground: var(--sidebar-foreground); --color-sidebar-accent-foreground: var(--sidebar-accent-foreground); --color-popover-foreground: var(--popover-foreground); --color-card-foreground: var(--card-foreground); --color-secondary-foreground: var(--secondary-foreground); --color-sidebar-primary: var(--sidebar-primary); --color-sidebar-primary-foreground: var(--sidebar-primary-foreground); --radius-sm: calc(var(--radius) - 4px); --radius-md: calc(var(--radius) - 2px); --radius-lg: var(--radius); --radius-xl: calc(var(--radius) + 4px); --radius-2xl: calc(var(--radius) + 8px); --radius-3xl: calc(var(--radius) + 12px); --radius-4xl: calc(var(--radius) + 16px); }`;
const reasons = {};
for (const c of all.keys()) {
  const comp = await createCompiler(input);
  const { css, rules } = comp.build([c]);
  const own = rules.filter((x) => x.selector && x.selector !== ":root" && (x.selector.includes(".") || x.selector.startsWith("&") || x.selector.includes("&")));
  const base = (await createCompiler(input)).build([]).rules.length;
  if (rules.length <= base) { res.unknown.push(c); continue; }
  const r = rules.filter((x) => x.selector && !/^(:root|html|body|\*|h1|b,|code|sub|ol|img|button|textarea|\[hidden\]|::|input|select|a,|abbr|table|progress|summary|hr|small|svg|:host)/.test(x.selector));
  const notes = [...new Set(r.flatMap((x) => x.notes))];
  const dropped = r.filter((x) => x.dropped).map((x) => x.dropped);
  const drops = notes.filter((n) => n.startsWith("drop:")).concat(dropped);
  const live = r.filter((x) => !x.dropped).length;
  const status = !live ? "unsupported" : drops.length ? "partial" : notes.length ? "translated" : "ok";
  res[status].push(c);
  if (drops.length) reasons[c] = [...new Set(drops)].join("; ");
}
fs.writeFileSync("scratch/measure.json", JSON.stringify({ counts: Object.fromEntries(Object.entries(res).map(([k, v]) => [k, v.length])), reasons, ...res }, null, 1));
console.log(Object.fromEntries(Object.entries(res).map(([k, v]) => [k, v.length])));
