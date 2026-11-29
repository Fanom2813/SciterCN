// Extracts shadcn's cross-library icon names (lucide → tabler/hugeicons/phosphor/remixicon) from
// <IconPlaceholder lucide="…" tabler="…" …/> usages in the shadcn repo, normalised to kebab-case keys.
import fs from "node:fs"; import path from "node:path";
const SRC = process.argv[2] || path.resolve(import.meta.dirname, "../../../ref/shadcn/apps/v4");
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").replace(/([a-zA-Z])(\d)/g, "$1-$2").toLowerCase();
const norm = {
  lucide: (s) => kebab(s.replace(/Icon$/, "")),
  tabler: (s) => kebab(s.replace(/^Icon/, "")),
  hugeicons: (s) => kebab(s.replace(/Icon$/, "")),
  phosphor: (s) => kebab(s.replace(/Icon$/, "")),
  remixicon: (s) => kebab(s.replace(/^Ri/, "").replace(/Line$|Fill$/, "")),
};
const map = {};
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name);
  if (e.isDirectory()) { if (e.name !== "node_modules") walk(p); } else if (/\.tsx?$/.test(e.name)) {
    const src = fs.readFileSync(p, "utf8");
    for (const m of src.matchAll(/<IconPlaceholder([^>]*?)\/?>/gs)) {
      const attrs = Object.fromEntries([...m[1].matchAll(/(\w+)="([^"]+)"/g)].map((a) => [a[1], a[2]]));
      if (!attrs.lucide) continue;
      const key = norm.lucide(attrs.lucide);
      map[key] ??= {};
      for (const lib of Object.keys(norm)) if (attrs[lib] && lib !== "lucide") map[key][lib] = norm[lib](attrs[lib]);
    } } } };
walk(SRC);
fs.writeFileSync(path.resolve(import.meta.dirname, "../registry/icons/shadcn-map.json"), JSON.stringify(map, null, 1));
console.log(Object.keys(map).length, "icons mapped");
