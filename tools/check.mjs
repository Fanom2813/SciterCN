// Component check harness: install items into a private dev project, build its CSS, open the
// examples gallery for them in Sciter (via SciterAgent) and report health + a screenshot.
//
//   bun tools/check.mjs --dev NAME <item...> [--style nova] [--dark] [--width 900] [--no-open]
//
// - NAME: your dev project (scratch/dev-NAME), so parallel workers never share components.json.
// - Examples come from demo/examples/<item>.js (export default [{ title, render() }]).
// - Prints JSON: { health, problems, screenshot, rules, unsupported }.
// - SciterAgent session "dev-NAME" stays open; drive it further with
//     ../SciterAgent/sciteragent --session dev-NAME click|press|eval|snapshot …

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = (k) => { const i = args.indexOf(`--${k}`); if (i < 0) return false; args.splice(i, 1); return true; };
const dev = opt("dev", "main");
const style = opt("style", "nova");
const width = opt("width", "900");
const height = opt("height", "700");
const dark = flag("dark");
const noOpen = flag("no-open");
const items = args;
if (!items.length) { console.error("usage: bun tools/check.mjs --dev NAME <item...>"); process.exit(2); }

const proj = path.join(ROOT, "scratch", `dev-${dev}`);
const cli = (...a) => spawnSync(process.execPath, [path.join(ROOT, "bin/sciter-cn.mjs"), ...a, "--cwd", proj], { encoding: "utf8" });
const run = (r, what) => { if (r.status !== 0) { console.log(JSON.stringify({ ok: false, step: what, stdout: r.stdout, stderr: r.stderr })); process.exit(1); } return r; };

run(spawnSync(process.execPath, [path.join(ROOT, "tools/build-registry.mjs")], { encoding: "utf8" }), "build-registry");
if (!fs.existsSync(path.join(proj, "components.json"))) run(cli("init", "--template", "blank", "--no-fonts", "--style", style), "init");
else {
  const c = JSON.parse(fs.readFileSync(path.join(proj, "components.json"), "utf8"));
  if (c.style !== style) run(cli("style", style), "style");
}
// always refresh shared libs + the items under test + whatever their examples import
const exImports = new Set();
for (const it of items) {
  const f = path.join(ROOT, "demo/examples", `${it}.js`);
  if (fs.existsSync(f)) for (const m of fs.readFileSync(f, "utf8").matchAll(/@\/components\/(?:ui|charts|agent|blocks)\/([\w-]+)[./]/g)) exImports.add(m[1]);
}
const known = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "registry/registry.json"), "utf8")).items.map((i) => i.name));
const extra = [...exImports].filter((n) => known.has(n) && !items.includes(n));
run(cli("add", "utils", "primitives", "menu", "theme", ...items.filter((i) => known.has(i)), ...extra, "--overwrite", "--build", "false"), "add");

// gallery page for these items
const exDir = path.join(ROOT, "demo/examples");
const imports = [], sections = [];
items.forEach((it, i) => {
  const f = path.join(exDir, `${it}.js`);
  if (!fs.existsSync(f)) { sections.push(`<p class="text-sm text-destructive">no demo/examples/${it}.js</p>`); return; }
  fs.mkdirSync(path.join(proj, "examples"), { recursive: true });
  // examples import from @/… like registry files; rewrite to this project's paths
  const code = fs.readFileSync(f, "utf8").replace(/(["'])@\/components\/ui\//g, "$1../components/ui/").replace(/(["'])@\/lib\//g, "$1../lib/").replace(/(["'])@\/components\/(\w+)\//g, "$1../components/$2/");
  fs.writeFileSync(path.join(proj, "examples", `${it}.js`), code);
  imports.push(`import ex${i} from "./examples/${it}.js";`);
  sections.push(`<Section name="${it}" examples={ex${i}} />`);
});
fs.writeFileSync(path.join(proj, "gallery.js"), `${imports.join("\n")}
${dark ? 'document.documentElement.classList.add("dark");' : ""}
function Section({ name, examples }) {
  return <section class="flex flex-col gap-4">
    <h2 class="text-lg font-semibold">{name}</h2>
    {examples.map((e, i) => <div class="flex flex-col gap-2" data-example={name + "-" + i}>
      <div class="text-xs text-muted-foreground">{e.title}</div>
      <div class="rounded-xl border p-6 flex flex-wrap items-start gap-4">{e.render()}</div>
    </div>)}
  </section>;
}
globalThis.__errors = [];
try {
  document.body.content(<main class="flex flex-col gap-10 p-8 bg-background text-foreground min-h-screen">${sections.join("")}</main>);
} catch (e) { globalThis.__errors.push(String(e) + "\\n" + e.stack); throw e; }
`);
fs.writeFileSync(path.join(proj, "gallery.htm"), `<html window-width="${width}" window-height="${height}"><head><title>check ${items.join(" ")}</title><link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="tw.css"></head><body><script type="module" src="gallery.js"></script></body></html>`);

const b = run(cli("build"), "build");
const rules = (b.stdout.match(/(\d+) rules/) || [])[1];
const unsupported = (b.stdout.match(/not supported in Sciter: (.*)/) || [])[1] || "";
if (noOpen) { console.log(JSON.stringify({ ok: true, project: proj, rules, unsupported })); process.exit(0); }

const SA = path.resolve(ROOT, "../SciterAgent/sciteragent");
const sa = (...a) => spawnSync(SA, ["--session", `dev-${dev}`, ...a], { encoding: "utf8" });
const opened = sa("open", path.join(proj, "gallery.htm"));
let info = {};
try { info = JSON.parse(opened.stdout); } catch { info = { raw: opened.stdout + opened.stderr }; }
const shot = path.join(proj, `check-${items.join("-").slice(0, 60)}${dark ? "-dark" : ""}.png`);
sa("screenshot", shot);
const ok = fs.existsSync(shot);
console.log(JSON.stringify({ ok: info.health === "ok", health: info.health, problems: info.problems, screenshot: ok ? shot : null, rules, unsupported, session: `dev-${dev}`, page: path.join(proj, "gallery.htm") }, null, 1));
