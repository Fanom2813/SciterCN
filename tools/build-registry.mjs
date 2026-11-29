// Builds registry/registry.json from the registry sources.
//
// Each source file starts with a header comment:
//   // @name button                       (defaults to the file name)
//   // @title Button
//   // @description Displays a button or a component that looks like a button.
//   // @shadcn button                     (the shadcn/ui item it ports; "-" for SciterCN-only items)
//   // @status full | partial | sciter    (port fidelity; partial needs a @notes line)
//   // @notes What differs from shadcn and why.
// Dependencies are read from `@/…` imports.

import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../registry");
const KINDS = [
  { dir: "lib", type: "registry:lib", target: (f) => `{lib}/${f}` },
  { dir: "hooks", type: "registry:hook", target: (f) => `{hooks}/${f}` },
  { dir: "ui", type: "registry:ui", target: (f) => `{ui}/${f}` },
  { dir: "agent", type: "registry:agent", target: (f) => `{agent}/${f}` },
  { dir: "charts", type: "registry:chart", target: (f) => `{charts}/${f}` },
];

function header(src) {
  const meta = {};
  for (const m of src.matchAll(/^\/\/ @(\w+)\s+(.+)$/gm)) meta[m[1]] = m[2].trim();
  return meta;
}

/** `@/components/ui/button.js` → { kind:"ui", name:"button" } */
function importTarget(spec) {
  let m;
  if ((m = spec.match(/^@\/components\/ui\/([\w-]+)\.js$/))) return { type: "registry:ui", name: m[1] };
  if ((m = spec.match(/^@\/lib\/([\w-]+)\.js$/))) return { type: "registry:lib", name: m[1] };
  if ((m = spec.match(/^@\/hooks\/([\w-]+)\.js$/))) return { type: "registry:hook", name: m[1] };
  if ((m = spec.match(/^@\/components\/agent\/([\w-]+)\.js$/))) return { type: "registry:agent", name: m[1] };
  if ((m = spec.match(/^@\/components\/charts\/([\w-]+)\.js$/))) return { type: "registry:chart", name: m[1] };
  return null;
}

function deps(src) {
  const out = new Set();
  for (const m of src.matchAll(/(?:import|export)\s[^"']*?from\s*["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)/g)) {
    const t = importTarget(m[1] || m[2]);
    if (t) out.add(t.name);
  }
  return [...out];
}

const items = [];
for (const k of KINDS) {
  const dir = path.join(ROOT, k.dir);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".js")).sort()) {
    const src = fs.readFileSync(path.join(dir, f), "utf8");
    const meta = header(src);
    const name = meta.name || f.replace(/\.js$/, "");
    const extra = (meta.files || "").split(",").map((s) => s.trim()).filter(Boolean);
    items.push({
      name, type: k.type, title: meta.title || name.replace(/(^|-)(\w)/g, (_, a, b) => (a ? " " : "") + b.toUpperCase()),
      description: meta.description || "", shadcn: meta.shadcn ?? (k.type === "registry:ui" ? name : "-"),
      status: meta.status || "full", notes: meta.notes || "",
      files: [{ path: `${k.dir}/${f}`, target: k.target(f) }, ...extra.map((e) => ({ path: `${k.dir}/${e}`, target: k.target(e) }))],
      registryDependencies: deps(src).filter((d) => d !== name),
    });
  }
}

// Blocks: registry/blocks/<name>/ with block.json { title, description, categories, entry }
const bdir = path.join(ROOT, "blocks");
if (fs.existsSync(bdir)) for (const b of fs.readdirSync(bdir).sort()) {
  const d = path.join(bdir, b);
  if (!fs.statSync(d).isDirectory()) continue;
  const meta = fs.existsSync(path.join(d, "block.json")) ? JSON.parse(fs.readFileSync(path.join(d, "block.json"), "utf8")) : {};
  const files = fs.readdirSync(d).filter((f) => f.endsWith(".js") || f.endsWith(".htm"));
  const all = new Set();
  for (const f of files) for (const x of deps(fs.readFileSync(path.join(d, f), "utf8"))) all.add(x);
  items.push({
    name: b, type: "registry:block", title: meta.title || b, description: meta.description || "", categories: meta.categories || [],
    shadcn: meta.shadcn ?? b, status: meta.status || "full", notes: meta.notes || "", entry: meta.entry || files[0],
    files: files.map((f) => ({ path: `blocks/${b}/${f}`, target: `{blocks}/${b}/${f}` })),
    registryDependencies: [...all],
  });
}

// Validate dependencies
const names = new Set([...items.map((i) => i.name), "icons", "themes"]); // icons/themes are generated per project
const problems = [];
for (const i of items) for (const d of i.registryDependencies) if (!names.has(d)) problems.push(`${i.name}: unknown dependency "${d}"`);

fs.writeFileSync(path.join(ROOT, "registry.json"), JSON.stringify({ name: "sciter-cn", homepage: "https://github.com/", items }, null, 1));
const byType = {};
for (const i of items) byType[i.type] = (byType[i.type] || 0) + 1;
console.log(`registry.json: ${items.length} items`, byType);
if (problems.length) { console.error(problems.join("\n")); process.exitCode = 1; }
