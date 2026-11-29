// Project model: components.json, path aliases, registry access, install/transform of registry files.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { loadStyleMap, transformSource } from "./style-map.mjs";

export const ROOT = path.resolve(import.meta.dirname, "..");
export const REGISTRY_DIR = path.join(ROOT, "registry");
export const CONFIG_FILE = "components.json";

export const DEFAULT_ALIASES = {
  components: "components",
  ui: "components/ui",
  blocks: "components/blocks",
  agent: "components/agent",
  charts: "components/charts",
  lib: "lib",
  hooks: "hooks",
};

export function defaultConfig() {
  return {
    $schema: "https://sciter-cn.dev/schema.json",
    style: "nova",
    baseColor: "neutral",
    theme: "neutral",
    chartColor: "neutral",
    iconLibrary: "lucide",
    font: "inter",
    fontHeading: "inherit",
    radius: "default",
    menuAccent: "subtle",
    menuColor: "default",
    css: "sciterwind.css",
    output: "tw.css",
    fontsDir: "fonts",
    aliases: { ...DEFAULT_ALIASES },
    icons: [],
    installed: {},
  };
}

export function loadConfig(cwd) {
  const file = path.join(cwd, CONFIG_FILE);
  if (!fs.existsSync(file)) return null;
  const c = JSON.parse(fs.readFileSync(file, "utf8"));
  const d = defaultConfig();
  return { ...d, ...c, aliases: { ...d.aliases, ...(c.aliases || {}) }, installed: c.installed || {}, icons: c.icons || [] };
}

export function saveConfig(cwd, config) {
  const ordered = { ...config };
  fs.writeFileSync(path.join(cwd, CONFIG_FILE), JSON.stringify(ordered, null, 2) + "\n");
}

let registry;
export function loadRegistry() {
  return (registry ??= JSON.parse(fs.readFileSync(path.join(REGISTRY_DIR, "registry.json"), "utf8")));
}

export function findItem(name) {
  return loadRegistry().items.find((i) => i.name === name);
}

/** Items plus their transitive registry dependencies, dependencies first. */
export function resolveItems(names) {
  const out = [], seen = new Set();
  const visit = (n, from) => {
    if (seen.has(n)) return;
    const item = findItem(n);
    if (!item) {
      if (n === "icons" || n === "themes") return; // generated per project
      throw new Error(`unknown item "${n}"${from ? ` (needed by ${from})` : ""}. Run \`sciter-cn list\` to see the catalog.`);
    }
    seen.add(n);
    for (const d of item.registryDependencies) visit(d, n);
    out.push(item);
  };
  for (const n of names) visit(n);
  return out;
}

/** "{ui}/button.js" → "components/ui/button.js" */
export function targetPath(target, aliases) {
  return target.replace(/^\{(\w+)\}/, (_, k) => aliases[k] ?? DEFAULT_ALIASES[k] ?? k);
}

/** Rewrite `@/…` import specifiers into paths relative to the importing file. */
export function rewriteImports(code, fileRel, aliases) {
  const fromDir = path.posix.dirname(fileRel);
  const map = [
    ["@/components/ui/", aliases.ui], ["@/components/blocks/", aliases.blocks], ["@/components/agent/", aliases.agent],
    ["@/components/charts/", aliases.charts], ["@/components/", aliases.components], ["@/lib/", aliases.lib], ["@/hooks/", aliases.hooks],
  ];
  return code.replace(/(["'])@\/([^"']+)\1/g, (m, q, rest) => {
    const spec = "@/" + rest;
    for (const [prefix, dir] of map) {
      if (spec.startsWith(prefix)) {
        let rel = path.posix.relative(fromDir, path.posix.join(dir, spec.slice(prefix.length)));
        if (!rel.startsWith(".")) rel = "./" + rel;
        return q + rel + q;
      }
    }
    return m;
  });
}

export const hash = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 12);

/** The file content an item's file should have in this project (style + import rewriting applied). */
export function renderFile(item, file, config) {
  let code = fs.readFileSync(path.join(REGISTRY_DIR, file.path), "utf8");
  const target = targetPath(file.target, config.aliases);
  const unresolved = [];
  if (file.path.endsWith(".js") || file.path.endsWith(".htm")) {
    if (item.type !== "registry:lib") {
      const r = transformSource(code, loadStyleMap(config.style, { menuColor: config.menuColor }));
      code = r.code;
      unresolved.push(...r.unresolved);
    }
    code = rewriteImports(code, target, config.aliases);
  }
  return { target, code, unresolved };
}

/** Write an item into the project. Returns per-file results. */
export function installItem(item, cwd, config, { overwrite = false, dryRun = false } = {}) {
  const results = [];
  const record = { type: item.type, files: {} };
  for (const file of item.files) {
    const { target, code, unresolved } = renderFile(item, file, config);
    const abs = path.join(cwd, target);
    const exists = fs.existsSync(abs);
    let action = exists ? (overwrite ? "overwritten" : "skipped") : "created";
    if (exists && !overwrite && fs.readFileSync(abs, "utf8") === code) action = "unchanged";
    if (!dryRun && (action === "created" || action === "overwritten")) {
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, code);
    }
    record.files[target] = hash(action === "skipped" ? fs.readFileSync(abs, "utf8") : code);
    results.push({ item: item.name, target, action, unresolved });
  }
  if (!dryRun) config.installed[item.name] = record;
  return results;
}

/** Files under dir (recursive) matching ext, skipping node_modules/.git. */
export function walk(dir, exts = [".js", ".htm", ".html", ".jsx", ".mjs"], out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "node_modules") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, exts, out);
    else if (exts.some((x) => e.name.endsWith(x))) out.push(p);
  }
  return out;
}

/** Locate the SciterWind CLI: $SCITERWIND, a sibling checkout, or node_modules. */
export function sciterwindBin() {
  const candidates = [process.env.SCITERWIND && path.join(process.env.SCITERWIND, "bin/sciterwind.mjs"), path.resolve(ROOT, "../SciterWind/bin/sciterwind.mjs"), path.join(ROOT, "node_modules/sciterwind/bin/sciterwind.mjs")].filter(Boolean);
  return candidates.find((c) => fs.existsSync(c));
}

/** Minimal line diff (LCS) → unified-ish text. */
export function lineDiff(a, b, labelA = "installed", labelB = "registry") {
  const x = a.split("\n"), y = b.split("\n");
  const n = x.length, m = y.length;
  if (n * m > 4e6) return `--- ${labelA}\n+++ ${labelB}\n(files differ; too large to diff)`;
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ops = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && x[i] === y[j]) { ops.push([" ", x[i]]); i++; j++; }
    else if (j < m && (i >= n || dp[i][j + 1] >= dp[i + 1][j])) { ops.push(["+", y[j]]); j++; }
    else { ops.push(["-", x[i]]); i++; }
  }
  const out = [`--- ${labelA}`, `+++ ${labelB}`];
  const keep = ops.map((o, k) => o[0] !== " " || ops.slice(Math.max(0, k - 2), k + 3).some((p) => p[0] !== " "));
  let gap = false;
  ops.forEach((o, k) => { if (keep[k]) { out.push(o[0] + o[1]); gap = false; } else if (!gap) { out.push("@@"); gap = true; } });
  return out.join("\n");
}
