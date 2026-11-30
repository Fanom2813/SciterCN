// Builds registry/icons/<library>.json from the free icon packages in node_modules.
//
// Every icon becomes { v: viewBox, n: [[tag, attrs, kids?], ...] }. Presentation attributes declared on
// <svg> or <g> are pushed down onto the shapes, and every paint colour becomes "currentColor", so one
// <Icon> component can render any library and take its colour from CSS `color`.
//
// Run: bun tools/build-icons.mjs [library...]

import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const NM = path.join(ROOT, "node_modules");
const OUT = path.join(ROOT, "registry/icons");

// ── tiny SVG parser (enough for icon files: elements, attributes, nesting; no text nodes) ──
function parseSvg(src) {
  src = src.replace(/<\?xml[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[\s\S]*?>/g, "");
  const re = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g;
  const root = { tag: "#root", attrs: {}, kids: [] };
  const stack = [root];
  let m;
  while ((m = re.exec(src))) {
    const [, close, tag, rawAttrs, selfClose] = m;
    if (close) { if (stack.length > 1) stack.pop(); continue; }
    const attrs = {};
    for (const a of rawAttrs.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) attrs[a[1]] = a[2] ?? a[3];
    const node = { tag, attrs, kids: [] };
    stack.at(-1).kids.push(node);
    if (!selfClose) stack.push(node);
  }
  return root.kids.find((k) => k.tag === "svg");
}

const SHAPES = new Set(["path", "circle", "rect", "line", "polyline", "polygon", "ellipse", "g"]);
const INHERITED = ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit", "fill-rule", "clip-rule", "opacity", "fill-opacity", "stroke-opacity"];
const GEOMETRY = { path: ["d"], circle: ["cx", "cy", "r"], rect: ["x", "y", "width", "height", "rx", "ry"], line: ["x1", "y1", "x2", "y2"], polyline: ["points"], polygon: ["points"], ellipse: ["cx", "cy", "rx", "ry"], g: ["transform"] };

function styleAttrs(style = "") {
  const o = {};
  for (const decl of style.split(";")) {
    const i = decl.indexOf(":");
    if (i > 0) o[decl.slice(0, i).trim()] = decl.slice(i + 1).trim();
  }
  return o;
}

function paint(v) {
  if (v == null) return v;
  if (v === "none" || v === "transparent") return "none";
  return "currentColor"; // #09244B, black, currentColor, … → follow CSS color
}

/** Flatten an svg element into nodes with explicit (inherited) presentation attributes. */
function normalize(node, inherited) {
  const out = [];
  for (const k of node.kids) {
    if (!SHAPES.has(k.tag)) continue;
    const own = { ...k.attrs, ...styleAttrs(k.attrs.style) };
    if (own.class && /ionicon-fill-none/.test(own.class)) own.fill = "none";
    if (own.class && /ionicon-stroke-width/.test(own.class)) own["stroke-width"] = "32";
    const eff = { ...inherited };
    for (const a of INHERITED) if (own[a] != null) eff[a] = own[a];
    if (k.tag === "g") {
      const kids = normalize(k, eff);
      if (!kids.length) continue;
      if (own.transform) out.push(["g", { transform: own.transform }, kids]);
      else out.push(...kids);
      continue;
    }
    // Skip invisible bounding boxes (MingCute, Fluent ship a transparent 24×24 path)
    if (paint(eff.fill ?? "black") === "none" && paint(eff.stroke ?? "none") === "none") continue;
    const attrs = {};
    for (const a of GEOMETRY[k.tag]) if (own[a] != null) attrs[a] = own[a];
    if (own.transform) attrs.transform = own.transform;
    attrs.fill = paint(eff.fill ?? "black");
    const stroke = paint(eff.stroke ?? "none");
    if (stroke !== "none") {
      attrs.stroke = stroke;
      attrs["stroke-width"] = String(eff["stroke-width"] ?? 1).replace(/px$/, "");
      for (const a of ["stroke-linecap", "stroke-linejoin", "stroke-miterlimit"]) if (eff[a]) attrs[a] = eff[a];
    }
    for (const a of ["fill-rule", "clip-rule", "opacity", "fill-opacity", "stroke-opacity"]) if (eff[a]) attrs[a] = eff[a];
    out.push([k.tag, attrs]);
  }
  return out;
}

function fromSvgFile(file) {
  const svg = parseSvg(fs.readFileSync(file, "utf8"));
  if (!svg) return null;
  const a = { ...svg.attrs, ...styleAttrs(svg.attrs.style) };
  const v = a.viewBox || `0 0 ${parseFloat(a.width) || 24} ${parseFloat(a.height) || 24}`;
  const inherited = {};
  for (const k of INHERITED) if (a[k] != null) inherited[k] = a[k];
  const n = normalize(svg, inherited);
  return n.length ? { v, n } : null;
}

/** Lucide/Tabler style node lists: [[tag, attrs]] with the svg attributes known up front. */
function fromNodes(nodes, svgAttrs) {
  return normalize({ kids: nodes.map(([tag, attrs]) => ({ tag, attrs, kids: [] })) }, svgAttrs);
}

function svgDir(dir, { suffix = ".svg", strip = "", recursive = false, filter = () => true } = {}) {
  const icons = {};
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (recursive) walk(p); continue; }
      if (!e.name.endsWith(suffix) || !filter(e.name)) continue;
      const name = e.name.slice(0, -suffix.length).replace(strip, "").replace(/_/g, "-").toLowerCase();
      const icon = fromSvgFile(p);
      if (icon) icons[name] = icon;
    }
  };
  walk(dir);
  return icons;
}

const STROKE = { fill: "none", stroke: "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round" };

export const LIBRARIES = {
  lucide: {
    title: "Lucide", license: "ISC", url: "https://lucide.dev", style: "outline",
    load() {
      const nodes = JSON.parse(fs.readFileSync(path.join(NM, "lucide-static/icon-nodes.json"), "utf8"));
      return Object.fromEntries(Object.entries(nodes).map(([k, n]) => [k, { v: "0 0 24 24", n: fromNodes(n, { ...STROKE, "stroke-width": "2" }) }]));
    },
  },
  tabler: {
    title: "Tabler Icons", license: "MIT", url: "https://tabler.io/icons", style: "outline",
    load() {
      const nodes = JSON.parse(fs.readFileSync(path.join(NM, "@tabler/icons/tabler-nodes-outline.json"), "utf8"));
      return Object.fromEntries(Object.entries(nodes).map(([k, n]) => [k, { v: "0 0 24 24", n: fromNodes(n, { ...STROKE, "stroke-width": "2" }) }]));
    },
  },
  hugeicons: {
    title: "Hugeicons (free)", license: "MIT", url: "https://hugeicons.com", style: "outline",
    async load() {
      const mod = await import(path.join(NM, "@hugeicons/core-free-icons/dist/esm/index.js"));
      const icons = {};
      for (const [k, n] of Object.entries(mod)) {
        if (!Array.isArray(n) || !k.endsWith("Icon")) continue;
        const name = k.slice(0, -4).replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").toLowerCase();
        icons[name] = { v: "0 0 24 24", n: fromNodes(n.map(([t, a]) => [t, Object.fromEntries(Object.entries(a).filter(([x]) => x !== "key").map(([x, y]) => [x.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()), y]))]), { fill: "none", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" }) };
      }
      return icons;
    },
  },
  phosphor: {
    title: "Phosphor", license: "MIT", url: "https://phosphoricons.com", style: "fill-outline",
    load: () => svgDir(path.join(NM, "@phosphor-icons/core/assets/regular")),
  },
  remixicon: {
    title: "Remix Icon", license: "Remix Icon License v1.0", url: "https://remixicon.com", style: "fill-outline",
    load: () => svgDir(path.join(NM, "remixicon/icons"), { recursive: true, suffix: "-line.svg" }),
  },
  heroicons: {
    title: "Heroicons", license: "MIT", url: "https://heroicons.com", style: "outline",
    load: () => svgDir(path.join(NM, "heroicons/24/outline")),
  },
  bootstrap: {
    title: "Bootstrap Icons", license: "MIT", url: "https://icons.getbootstrap.com", style: "fill-outline",
    load: () => svgDir(path.join(NM, "bootstrap-icons/icons"), { filter: (f) => !f.includes("-fill") }),
  },
  iconoir: {
    title: "Iconoir", license: "MIT", url: "https://iconoir.com", style: "outline",
    load: () => svgDir(path.join(NM, "iconoir/icons/regular")),
  },
  ionicons: {
    title: "Ionicons", license: "MIT", url: "https://ionic.io/ionicons", style: "outline",
    load: () => svgDir(path.join(NM, "ionicons/dist/svg"), { suffix: "-outline.svg" }),
  },
  material: {
    title: "Material Symbols (outlined)", license: "Apache-2.0", url: "https://fonts.google.com/icons", style: "fill-outline",
    load: () => svgDir(path.join(NM, "@material-symbols/svg-400/outlined"), { filter: (f) => !f.endsWith("-fill.svg") }),
  },
  fluent: {
    title: "Fluent UI System Icons", license: "MIT", url: "https://github.com/microsoft/fluentui-system-icons", style: "fill-outline",
    load: () => svgDir(path.join(NM, "@fluentui/svg-icons/icons"), { suffix: "_24_regular.svg" }),
  },
  mingcute: {
    title: "MingCute", license: "Apache-2.0", url: "https://www.mingcute.com", style: "fill-outline",
    load: () => svgDir(path.join(NM, "mingcute_icon/svg"), { recursive: true, suffix: "_line.svg" }),
  },
  simple: {
    title: "Simple Icons (brands)", license: "CC0-1.0", url: "https://simpleicons.org", style: "brand",
    load: () => svgDir(path.join(NM, "simple-icons/icons")),
  },
};

if (import.meta.main) {
  fs.mkdirSync(OUT, { recursive: true });
  const want = process.argv.slice(2);
  const index = {};
  for (const [id, lib] of Object.entries(LIBRARIES)) {
    const file = path.join(OUT, `${id}.json`);
    if (want.length && !want.includes(id)) { if (fs.existsSync(file)) index[id] = JSON.parse(fs.readFileSync(file, "utf8")).meta; continue; }
    const t0 = performance.now();
    const icons = await lib.load();
    const meta = { id, title: lib.title, license: lib.license, url: lib.url, style: lib.style, count: Object.keys(icons).length };
    fs.writeFileSync(file, JSON.stringify({ meta, icons }));
    index[id] = meta;
    console.log(`${id.padEnd(10)} ${String(meta.count).padStart(5)} icons  ${(fs.statSync(file).size / 1024 / 1024).toFixed(1)} MB  ${(performance.now() - t0).toFixed(0)} ms`);
  }
  fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(index, null, 2));
  // lucide aliases (old names shadcn code still uses: loader-2, alert-circle, home, trash-2 …)
  const esm = fs.readFileSync(path.join(NM, "lucide-static/dist/esm/lucide-static.mjs"), "utf8");
  const kebab = (n) => n.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").replace(/([a-zA-Z])(\d)/g, "$1-$2").toLowerCase();
  const aliases = {};
  for (const m of esm.matchAll(/export \{ ([^}]+) \} from '\.\/icons\/([a-z0-9-]+)\.mjs'/g)) {
    for (const part of m[1].split(",")) {
      const name = part.trim().replace(/^default as /, "");
      for (const k of new Set([kebab(name), kebab(name).replace(/-(\d)/g, "$1"), kebab(name.replace(/Icon$/, "")), kebab(name.replace(/^Lucide/, ""))])) if (k !== m[2]) aliases[k] = m[2];
    }
  }
  fs.writeFileSync(path.join(OUT, "lucide-aliases.json"), JSON.stringify(aliases));
  console.log(`lucide aliases: ${Object.keys(aliases).length}`);
}
