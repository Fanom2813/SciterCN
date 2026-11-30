#!/usr/bin/env bun
// sciter-cn: shadcn/ui for Sciter. The same workflow as the shadcn CLI: init a project with a style,
// theme, fonts and icon library, then add / diff / update components from the catalog.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  ROOT, REGISTRY_DIR, defaultConfig, loadConfig, saveConfig, loadRegistry, findItem, resolveItems,
  installItem, renderFile, walk, sciterwindBin, lineDiff, hash, targetPath,
} from "../src/project.mjs";
import { designSystem, validateConfig, themeCss, runtimeThemes } from "../src/theme.mjs";
import { installFont } from "../src/fonts.mjs";
import { iconLibraries, generateIconModule, findIconNames } from "../src/icons.mjs";
import { STYLE_NAMES } from "../src/style-map.mjs";
import { buildCatalog } from "../src/catalog.mjs";
import { serveMcp } from "../src/mcp.mjs";

const HELP = `sciter-cn — shadcn/ui for Sciter (components, themes, fonts, icons), built on SciterWind

Usage: sciter-cn <command> [options]

Project
  init [dir]                 create a project: components.json, theme, fonts, icons, lib/, starter app
      --preset NAME            start from a shadcn preset (base-nova, base-vega, base-maia, …; see \`preset list\`)
      --style NAME             vega | nova | maia | lyra | mira | luma | sera | rhea
      --base-color NAME        neutral | stone | zinc | mauve | olive | mist | taupe
      --theme NAME             accent theme: blue, violet, emerald, rose, … (default: the base colour)
      --chart-color NAME       chart palette (default: the theme)
      --icons LIB              lucide | tabler | hugeicons | phosphor | remixicon | heroicons | bootstrap |
                               iconoir | ionicons | material | fluent | mingcute | simple (brands)
      --font NAME              inter, geist, figtree, jetbrains-mono, … (\`font list\`)
      --font-heading NAME      heading font (default: inherit)
      --radius NAME            default | none | small | medium | large
      --menu-accent NAME       subtle | bold
      --menu-color NAME        default | default-translucent (frosted menus)
      --template app|blank     starter files (default: app)
      --no-fonts               skip font download        --all   add every component
  info                       show the project's design system and installed items

Components
  add <item...>              add components/blocks (with their dependencies); --all (every component),
                             --everything (components, blocks, charts, agent modules), --overwrite, --dry-run
  diff [item...]             show how installed files differ from the registry (for your style)
  update [item...]           re-install items from the registry; --all; --force overwrites local edits
  remove <item...>           delete an item's files
  list [--type ui|block|agent|chart|lib] [--json]
  search <query>             search names and descriptions
  view <item>                show an item's metadata and rendered source

Design system (rewrites sciterwind.css / restyles installed components, then rebuilds)
  theme [--base-color X] [--theme Y] [--chart-color Z] [--radius R] [--menu-accent A] [--menu-color C]
  theme list                 base colours, themes, radii
  style <name>               switch style and re-render installed components
  font <name> [--heading]    switch font        font list
  icons [lib]                switch icon library and regenerate lib/icons.js      icons list
  themes                     write lib/themes.js (all themes, for live theme pickers)
  preset list | preset apply <name>

Build
  build [-w] [--minify]      regenerate lib/icons.js, then compile Tailwind classes with SciterWind → tw.css

Agents
  catalog [--json|--prompt]  the agent-UI catalog: summary, JSON Schema (--json) or LLM system prompt (--prompt)
  catalog --validate FILE    check a json-render spec against the catalog

  skill install|status|uninstall   the Claude skill (~/.claude/skills/sciter-cn; --project, --dir DIR)
  mcp                        MCP server on stdio (list/search/view/add/init/design_system/catalog_prompt/validate_spec)

Common: --cwd DIR, --yes (no prompts)
`;

// ── args ───────────────────────────────────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--no-")) o[camel(a.slice(5))] = false;
    else if (a.startsWith("--")) {
      const k = camel(a.slice(2));
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("-") && !["all", "everything", "overwrite", "dryRun", "yes", "force", "json", "prompt", "watch", "minify", "heading", "help", "silent", "project"].includes(k)) { o[k] = next; i++; }
      else o[k] = true;
    } else if (a === "-w") o.watch = true;
    else if (a === "-y") o.yes = true;
    else if (a === "-h") o.help = true;
    else o._.push(a);
  }
  return o;
}
const camel = (s) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase());
const rel = (cwd, p) => path.relative(process.cwd(), path.join(cwd, p)) || p;
const fail = (msg) => { console.error(`sciter-cn: ${msg}`); process.exit(1); };

function requireProject(cwd) {
  const c = loadConfig(cwd);
  if (!c) fail(`no components.json in ${cwd}. Run \`sciter-cn init\` first.`);
  return c;
}

// ── files the project always has ───────────────────────────────────────────────────────────────────
function sciterwindCss(config) {
  return `/* SciterWind input for this SciterCN project. Built into ${config.output} by \`sciter-cn build\`.
   Edit freely below the theme; \`sciter-cn theme\` only rewrites the block between the THEME markers. */
@import "sciterwind";
@import "./${config.aliases.lib}/sciter-cn.css";

/* THEME:BEGIN */
${themeCss(config)}/* THEME:END */
`;
}

function writeThemeCss(cwd, config) {
  const file = path.join(cwd, config.css);
  if (!fs.existsSync(file)) { fs.writeFileSync(file, sciterwindCss(config)); return "created"; }
  const src = fs.readFileSync(file, "utf8");
  const next = src.includes("/* THEME:BEGIN */")
    ? src.replace(/\/\* THEME:BEGIN \*\/[\s\S]*?\/\* THEME:END \*\//, `/* THEME:BEGIN */\n${themeCss(config)}/* THEME:END */`)
    : src + `\n/* THEME:BEGIN */\n${themeCss(config)}/* THEME:END */\n`;
  fs.writeFileSync(file, next);
  return "updated";
}

async function writeFonts(cwd, config, opts) {
  const fontsCss = path.join(cwd, "fonts.css");
  if (opts.fonts === false) { if (!fs.existsSync(fontsCss)) fs.writeFileSync(fontsCss, "/* fonts: skipped (--no-fonts) */\n"); return; }
  let css = `/* Fonts for this project, written by sciter-cn (font: ${config.font}, heading: ${config.fontHeading}). */\n`;
  const names = [...new Set([config.font, config.fontHeading].filter((f) => f && f !== "inherit"))];
  for (const n of names) {
    try {
      const r = await installFont(n, cwd, config.fontsDir);
      css += r.css;
      console.log(`  font ${n} → ${config.fontsDir}/ (${r.family})`);
    } catch (e) { console.warn(`  font ${n}: ${e.message} (the system font is used instead)`); }
  }
  fs.writeFileSync(fontsCss, css);
}

function copyCoreCss(cwd, config) {
  const dst = path.join(cwd, config.aliases.lib, "sciter-cn.css");
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(path.join(REGISTRY_DIR, "css/sciter-cn.css"), dst);
}

/** lib/icons.js with exactly the icons the project references. */
function syncIcons(cwd, config, { quiet = false } = {}) {
  const names = new Set(config.icons);
  for (const f of walk(cwd)) {
    if (f.endsWith(path.join(config.aliases.lib, "icons.js"))) continue;
    findIconNames(fs.readFileSync(f, "utf8"), names);
  }
  const { code, missing, fallbacks, count } = generateIconModule(names, config.iconLibrary);
  const file = path.join(cwd, config.aliases.lib, "icons.js");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const changed = !fs.existsSync(file) || fs.readFileSync(file, "utf8") !== code;
  if (changed) fs.writeFileSync(file, code);
  if (!quiet) {
    console.log(`icons: ${count} from ${config.iconLibrary} → ${rel(cwd, path.join(config.aliases.lib, "icons.js"))}${changed ? "" : " (unchanged)"}`);
    if (fallbacks.length) console.log(`icons: no ${config.iconLibrary} match, using lucide: ${fallbacks.join(", ")}`);
    if (missing.length) console.warn(`icons: unknown names: ${missing.join(", ")}`);
  }
  return { count, missing };
}

/** Files SciterWind scans: everything except vendored code (tailwind-merge lists every Tailwind class). */
const VENDOR = new Set(["tailwind-merge.js", "themes.js", "icons.js"]);
function contentGlobs(cwd, config) {
  if (config.content) return config.content;
  const ext = "{htm,html,js,jsx,mjs}";
  const globs = [`*.${ext}`];
  for (const e of fs.readdirSync(cwd, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name.startsWith(".") || ["node_modules", config.fontsDir, "build", "dist"].includes(e.name)) continue;
    if (e.name === config.aliases.lib) for (const f of fs.readdirSync(path.join(cwd, e.name))) { if (/\.(js|htm)$/.test(f) && !VENDOR.has(f)) globs.push(`${e.name}/${f}`); }
    else globs.push(`${e.name}/**/*.${ext}`);
  }
  return globs;
}

function build(cwd, config, opts = {}) {
  syncIcons(cwd, config, { quiet: opts.quiet });
  const bin = sciterwindBin();
  if (!bin) { console.warn("sciter-cn: SciterWind not found (set SCITERWIND=/path/to/SciterWind). Skipping CSS build."); return false; }
  const args = [bin, "build", "--cwd", cwd, "-i", config.css, "-o", config.output, ...(config.content || []).flatMap((g) => ["-c", g]),
    ...[...VENDOR].flatMap((f) => ["-x", `${config.aliases.lib}/${f}`]), "-x", `${config.fontsDir}/**`];
  if (config.split) args.push("--split", config.split); // components.json "split": "main.js" → per-screen CSS
  if (opts.minify) args.push("-m");
  if (opts.watch) args.push("-w");
  const r = spawnSync(process.execPath, args, { stdio: opts.quiet ? "pipe" : "inherit" });
  if (r.status !== 0) { if (opts.quiet) process.stderr.write(r.stderr || ""); fail("CSS build failed"); }
  return true;
}

function report(results, cwd) {
  const by = {};
  for (const r of results) (by[r.action] ??= []).push(r.target);
  for (const [action, files] of Object.entries(by)) console.log(`  ${action}: ${files.length > 6 ? files.slice(0, 6).join(", ") + `, … (${files.length})` : files.join(", ")}`);
  const unresolved = [...new Set(results.flatMap((r) => r.unresolved))];
  if (unresolved.length && process.env.SCITERCN_VERBOSE) console.warn(`  note: no style rule for ${unresolved.join(", ")} (this style leaves them unstyled)`);
  if (by.skipped) console.log(`  (existing files kept; use --overwrite to replace them, or \`sciter-cn diff\`)`);
}

// ── commands ───────────────────────────────────────────────────────────────────────────────────────
async function cmdInit(o) {
  const cwd = path.resolve(o.cwd || o._[0] || ".");
  fs.mkdirSync(cwd, { recursive: true });
  if (fs.existsSync(path.join(cwd, "components.json")) && !o.overwrite) fail(`${cwd} already has components.json (use --overwrite to re-init)`);
  const ds = designSystem();
  const config = defaultConfig();
  if (o.preset) {
    const p = ds.presets.find((x) => x.name === o.preset || x.name === `base-${o.preset}`);
    if (!p) fail(`unknown preset "${o.preset}" (see \`sciter-cn preset list\`)`);
    for (const k of ["style", "baseColor", "theme", "chartColor", "iconLibrary", "font", "fontHeading", "radius", "menuAccent", "menuColor"]) if (p[k] != null) config[k] = p[k];
  }
  const set = { style: o.style, baseColor: o.baseColor, theme: o.theme, chartColor: o.chartColor, iconLibrary: o.icons, font: o.font, fontHeading: o.fontHeading, radius: o.radius, menuAccent: o.menuAccent, menuColor: o.menuColor };
  for (const [k, v] of Object.entries(set)) if (v != null && v !== true) config[k] = v;
  if (o.baseColor && !o.theme && !o.preset) config.theme = config.baseColor;
  if (!o.chartColor) config.chartColor = config.theme;
  if (!iconLibraries()[config.iconLibrary]) fail(`unknown icon library "${config.iconLibrary}" (${Object.keys(iconLibraries()).join(", ")})`);
  const errs = validateConfig(config);
  if (errs.length) fail(errs.join("\n"));

  console.log(`sciter-cn init ${cwd}\n  style ${config.style} · base ${config.baseColor} · theme ${config.theme} · icons ${config.iconLibrary} · font ${config.font} · radius ${config.radius}`);
  saveConfig(cwd, config);
  copyCoreCss(cwd, config);
  writeThemeCss(cwd, config);
  await writeFonts(cwd, config, o);
  const core = resolveItems(["utils", "primitives", "theme"]);
  const results = core.flatMap((i) => installItem(i, cwd, config, { overwrite: true }));
  const coreNames = new Set(core.map((i) => i.name));
  const template = o.template || "app";
  if (template === "app") {
    const name = path.basename(cwd);
    for (const f of ["index.htm", "main.js"]) {
      const dst = path.join(cwd, f);
      if (fs.existsSync(dst) && !o.overwrite) continue;
      fs.writeFileSync(dst, fs.readFileSync(path.join(ROOT, "templates/app", f), "utf8").replaceAll("{{name}}", name));
      results.push({ target: f, action: "created", unresolved: [] });
    }
    results.push(...resolveItems(["button", "card"]).filter((i) => !coreNames.has(i.name)).flatMap((i) => installItem(i, cwd, config)));
  }
  if (o.all) results.push(...resolveItems(loadRegistry().items.filter((i) => i.type === "registry:ui").map((i) => i.name)).flatMap((i) => installItem(i, cwd, config)));
  saveConfig(cwd, config);
  report(results, cwd);
  build(cwd, config);
  console.log(`\nDone. Open it with: scapp ${path.join(rel(cwd, ""), "index.htm")}   (or: sciteragent open …)\nAdd components: sciter-cn add dialog dropdown-menu --cwd ${rel(cwd, "")}`);
}

function cmdAdd(o) {
  const cwd = path.resolve(o.cwd || ".");
  const config = requireProject(cwd);
  let names = o._;
  if (o.all || o.everything) names = loadRegistry().items.filter((i) => i.type === "registry:ui" || (o.everything && i.type !== "registry:lib")).map((i) => i.name);
  if (!names.length) fail("add what? e.g. `sciter-cn add button dialog` (or --all)");
  const items = resolveItems(names);
  const results = items.flatMap((i) => installItem(i, cwd, config, { overwrite: !!o.overwrite, dryRun: !!o.dryRun }));
  if (o.dryRun) { for (const r of results) console.log(`  would ${r.action === "created" ? "create" : r.action}: ${r.target}`); return; }
  saveConfig(cwd, config);
  console.log(`sciter-cn add: ${items.map((i) => i.name).join(", ")}`);
  report(results, cwd);
  if (o.build !== false) build(cwd, config, { quiet: false });
}

function installedTargets(cwd, config, names) {
  const list = names.length ? names : Object.keys(config.installed);
  return list.map((n) => {
    const item = findItem(n);
    if (!item) fail(`unknown item "${n}"`);
    return item;
  });
}

function cmdDiff(o) {
  const cwd = path.resolve(o.cwd || ".");
  const config = requireProject(cwd);
  let differ = 0;
  for (const item of installedTargets(cwd, config, o._)) {
    for (const file of item.files) {
      const { target, code } = renderFile(item, file, config);
      const abs = path.join(cwd, target);
      const cur = fs.existsSync(abs) ? fs.readFileSync(abs, "utf8") : "";
      if (cur === code) continue;
      differ++;
      const local = config.installed[item.name]?.files?.[target];
      const edited = local && local !== hash(cur);
      console.log(`\n${item.name}: ${target}${!cur ? " (missing)" : ""}${edited ? " (edited locally)" : " (registry changed)"}`);
      if (o._.length || o.verbose) console.log(lineDiff(cur, code));
    }
  }
  if (!differ) console.log("Everything is up to date.");
  else if (!o._.length) console.log(`\n${differ} file(s) differ. \`sciter-cn diff <item>\` shows the changes; \`sciter-cn update <item>\` applies them.`);
}

function cmdUpdate(o) {
  const cwd = path.resolve(o.cwd || ".");
  const config = requireProject(cwd);
  if (!o._.length && !o.all) fail("update what? `sciter-cn update button` or `--all`");
  const items = installedTargets(cwd, config, o.all ? [] : o._);
  const results = [];
  for (const item of items) {
    // keep files the user edited, unless --force
    const edited = item.files.some((f) => {
      const t = targetPath(f.target, config.aliases);
      const abs = path.join(cwd, t);
      const rec = config.installed[item.name]?.files?.[t];
      return fs.existsSync(abs) && rec && rec !== hash(fs.readFileSync(abs, "utf8"));
    });
    if (edited && !o.force) { console.warn(`  ${item.name}: has local edits, kept (see \`sciter-cn diff ${item.name}\`; --force to replace)`); continue; }
    results.push(...installItem(item, cwd, config, { overwrite: true }));
  }
  saveConfig(cwd, config);
  report(results.map((r) => ({ ...r, action: r.action === "overwritten" ? "updated" : r.action })), cwd);
  build(cwd, config, { quiet: true });
}

function cmdRemove(o) {
  const cwd = path.resolve(o.cwd || ".");
  const config = requireProject(cwd);
  for (const n of o._) {
    const item = findItem(n);
    if (!item) fail(`unknown item "${n}"`);
    const users = Object.keys(config.installed).filter((k) => k !== n && findItem(k)?.registryDependencies.includes(n));
    if (users.length && !o.force) { console.warn(`  ${n}: used by ${users.join(", ")} (use --force)`); continue; }
    for (const f of item.files) { const abs = path.join(cwd, targetPath(f.target, config.aliases)); if (fs.existsSync(abs)) { fs.rmSync(abs); console.log(`  removed ${rel(cwd, targetPath(f.target, config.aliases))}`); } }
    delete config.installed[n];
  }
  saveConfig(cwd, config);
}

function cmdList(o) {
  const items = loadRegistry().items.filter((i) => !o.type || i.type === `registry:${o.type}`);
  if (o.json) return console.log(JSON.stringify(items.map(({ name, type, title, description, status, shadcn }) => ({ name, type, title, description, status, shadcn })), null, 2));
  const groups = {};
  for (const i of items) (groups[i.type] ??= []).push(i);
  for (const [type, list] of Object.entries(groups)) {
    console.log(`\n${type.replace("registry:", "")} (${list.length})`);
    for (const i of list) console.log(`  ${i.name.padEnd(22)} ${i.status !== "full" ? `[${i.status}] ` : ""}${i.description}`);
  }
}

function cmdSearch(o) {
  const q = o._.join(" ").toLowerCase();
  const hits = loadRegistry().items.filter((i) => `${i.name} ${i.title} ${i.description} ${(i.categories || []).join(" ")}`.toLowerCase().includes(q));
  if (!hits.length) return console.log(`no items match "${q}"`);
  for (const i of hits) console.log(`  ${i.name.padEnd(22)} ${i.type.replace("registry:", "").padEnd(6)} ${i.description}`);
}

function cmdView(o) {
  const item = findItem(o._[0]);
  if (!item) fail(`unknown item "${o._[0]}"`);
  const cwd = path.resolve(o.cwd || ".");
  const config = loadConfig(cwd) || defaultConfig();
  console.log(JSON.stringify({ ...item, files: item.files.map((f) => targetPath(f.target, config.aliases)) }, null, 2));
  if (o.source !== false) for (const f of item.files) console.log(`\n// ── ${targetPath(f.target, config.aliases)} (style: ${config.style})\n${renderFile(item, f, config).code}`);
}

function cmdInfo(o) {
  const cwd = path.resolve(o.cwd || ".");
  const config = requireProject(cwd);
  const { installed, aliases, $schema, ...ds } = config;
  console.log(JSON.stringify({ designSystem: ds, aliases, installed: Object.keys(installed), sciterwind: sciterwindBin() || "not found", registry: `${loadRegistry().items.length} items` }, null, 2));
}

function cmdTheme(o) {
  const ds = designSystem();
  if (o._[0] === "list") {
    console.log(`base colours: ${ds.baseColors.map((b) => b.name).join(", ")}`);
    console.log(`themes:       ${ds.themes.filter((t) => !t.base).map((t) => t.name).join(", ")} (or a base colour)`);
    console.log(`radii:        ${ds.radii.map((r) => `${r.name}${r.value ? `=${r.value}` : ""}`).join(", ")}`);
    console.log(`menu accents: ${ds.menuAccents.map((r) => r.value).join(", ")}`);
    console.log("menu colours: default, default-translucent");
    return;
  }
  const cwd = path.resolve(o.cwd || ".");
  const config = requireProject(cwd);
  const prevMenuColor = config.menuColor || "default";
  for (const [k, opt] of [["baseColor", "baseColor"], ["theme", "theme"], ["chartColor", "chartColor"], ["radius", "radius"], ["menuAccent", "menuAccent"], ["menuColor", "menuColor"]]) if (o[opt] && o[opt] !== true) config[k] = o[opt];
  if (o.baseColor && !o.theme && ds.baseColors.some((b) => b.name === config.theme)) config.theme = config.baseColor;
  if (o.theme && !o.chartColor) config.chartColor = config.theme;
  const errs = validateConfig(config);
  if (errs.length) fail(errs.join("\n"));
  saveConfig(cwd, config);
  writeThemeCss(cwd, config);
  // menu colour is resolved into the components' classes (cn-menu-translucent), so re-render them
  if ((config.menuColor || "default") !== prevMenuColor) rerenderInstalled(cwd, config);
  console.log(`theme: base ${config.baseColor} · theme ${config.theme} · chart ${config.chartColor} · radius ${config.radius} · menu ${config.menuAccent}${config.menuColor && config.menuColor !== "default" ? ` (${config.menuColor})` : ""}`);
  build(cwd, config, { quiet: true });
}

function rerenderInstalled(cwd, config) {
  const results = [];
  for (const name of Object.keys(config.installed)) {
    const item = findItem(name);
    if (item) results.push(...installItem(item, cwd, config, { overwrite: true }));
  }
  return results;
}

function cmdStyle(o) {
  const cwd = path.resolve(o.cwd || ".");
  const config = requireProject(cwd);
  const name = o._[0];
  if (!name || name === "list") return designSystem().styles.forEach((s) => console.log(`  ${s.name.padEnd(6)} ${s.title}: ${s.description}`));
  if (!STYLE_NAMES.includes(name)) fail(`unknown style "${name}" (${STYLE_NAMES.join(", ")})`);
  config.style = name;
  const results = rerenderInstalled(cwd, config);
  saveConfig(cwd, config);
  console.log(`style: ${name}, ${results.filter((r) => r.action === "overwritten").length} files re-rendered (local edits to installed components are replaced)`);
  build(cwd, config, { quiet: true });
}

async function cmdFont(o) {
  const ds = designSystem();
  if (!o._[0] || o._[0] === "list") return ds.fonts.forEach((f) => console.log(`  ${f.name.padEnd(18)} ${f.type.padEnd(6)} ${f.title}`));
  const cwd = path.resolve(o.cwd || ".");
  const config = requireProject(cwd);
  if (o.heading) config.fontHeading = o._[0]; else config.font = o._[0];
  const errs = validateConfig(config);
  if (errs.length) fail(errs.join("\n"));
  saveConfig(cwd, config);
  await writeFonts(cwd, config, o);
  writeThemeCss(cwd, config);
  build(cwd, config, { quiet: true });
}

function cmdIcons(o) {
  const libs = iconLibraries();
  if (o._[0] === "list") return Object.values(libs).forEach((l) => console.log(`  ${l.id.padEnd(10)} ${String(l.count).padStart(5)} icons  ${l.title} (${l.license})`));
  const cwd = path.resolve(o.cwd || ".");
  const config = requireProject(cwd);
  if (o._[0]) {
    if (!libs[o._[0]]) fail(`unknown icon library "${o._[0]}" (${Object.keys(libs).join(", ")})`);
    config.iconLibrary = o._[0];
    saveConfig(cwd, config);
  }
  syncIcons(cwd, config);
}

function cmdThemes(o) {
  const cwd = path.resolve(o.cwd || ".");
  const config = requireProject(cwd);
  const file = path.join(cwd, config.aliases.lib, "themes.js");
  fs.writeFileSync(file, `// Generated by \`sciter-cn themes\`: every shadcn theme, for applyTheme() in lib/theme.js.\nexport default ${JSON.stringify(runtimeThemes())};\n`);
  console.log(`wrote ${rel(cwd, path.join(config.aliases.lib, "themes.js"))} (${(fs.statSync(file).size / 1024).toFixed(1)} KB)`);
}

async function cmdPreset(o) {
  const ds = designSystem();
  if (!o._[0] || o._[0] === "list") return ds.presets.filter((p) => p.base === "base").forEach((p) => console.log(`  ${p.name.padEnd(12)} ${p.description}`));
  if (o._[0] === "apply") {
    const cwd = path.resolve(o.cwd || ".");
    const config = requireProject(cwd);
    const p = ds.presets.find((x) => x.name === o._[1] || x.name === `base-${o._[1]}`);
    if (!p) fail(`unknown preset "${o._[1]}"`);
    for (const k of ["style", "baseColor", "theme", "chartColor", "iconLibrary", "font", "fontHeading", "radius", "menuAccent", "menuColor"]) if (p[k] != null) config[k] = p[k];
    rerenderInstalled(cwd, config);
    saveConfig(cwd, config);
    writeThemeCss(cwd, config);
    await writeFonts(cwd, config, o);
    console.log(`preset ${p.name}: ${p.description}`);
    build(cwd, config, { quiet: true });
  }
}

function cmdBuild(o) {
  const cwd = path.resolve(o.cwd || ".");
  const config = requireProject(cwd);
  copyCoreCss(cwd, config);
  build(cwd, config, { watch: o.watch, minify: o.minify });
}

async function cmdCatalog(o) {
  const cat = await buildCatalog();
  if (o.prompt) return console.log(cat.prompt);
  if (o.validate) {
    const spec = JSON.parse(fs.readFileSync(path.resolve(o.validate), "utf8"));
    const r = cat.catalog.validate(spec.root ? spec : spec.spec || spec);
    console.log(JSON.stringify(r, null, 2));
    process.exitCode = r.ok ? 0 : 1;
    return;
  }
  console.log(JSON.stringify(o.json ? cat.schema : cat.summary, null, 2));
}

function cmdSkill(o) {
  const sub = o._[0] || "status";
  const target = o.dir ? path.resolve(o.dir) : path.join(o.project ? path.resolve(o.cwd || ".", ".claude/skills") : path.join(process.env.HOME, ".claude/skills"), "sciter-cn");
  const src = path.join(ROOT, "skills/sciter-cn/SKILL.md");
  const dst = path.join(target, "SKILL.md");
  const body = fs.readFileSync(src, "utf8").replaceAll("/path/to/SciterCN", ROOT);
  if (sub === "install") { fs.mkdirSync(target, { recursive: true }); fs.writeFileSync(dst, body); console.log(`installed ${dst}`); }
  else if (sub === "uninstall") { fs.rmSync(dst, { force: true }); console.log(`removed ${dst}`); }
  else console.log(fs.existsSync(dst) ? (fs.readFileSync(dst, "utf8") === body ? `installed, up to date: ${dst}` : `installed, outdated: ${dst} (run skill install)`) : `not installed (sciter-cn skill install [--project | --dir DIR])`);
}

// ── main ───────────────────────────────────────────────────────────────────────────────────────────
const o = parseArgs(process.argv.slice(2));
const cmd = o._.shift();
const COMMANDS = { init: cmdInit, add: cmdAdd, diff: cmdDiff, update: cmdUpdate, remove: cmdRemove, list: cmdList, search: cmdSearch, view: cmdView, info: cmdInfo, theme: cmdTheme, style: cmdStyle, font: cmdFont, icons: cmdIcons, themes: cmdThemes, preset: cmdPreset, build: cmdBuild, catalog: cmdCatalog, skill: cmdSkill, mcp: () => serveMcp() };
if (!cmd || o.help || cmd === "help") { console.log(HELP); process.exit(0); }
if (!COMMANDS[cmd]) { console.error(`unknown command "${cmd}"\n`); console.log(HELP); process.exit(2); }
try { await COMMANDS[cmd](o); } catch (e) { fail(e.message); }
