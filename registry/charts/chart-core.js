// @name chart-core
// @title Chart Core
// @description recharts-style building blocks for the SVG charts: axes, grid, tooltip, legend, series descriptors, shapes and the responsive chart base.
// @status sciter
// @notes Declarative children (XAxis, Bar, Tooltip …) are descriptors read by the chart; they render nothing on their own. Text is HTML positioned over the SVG (Sciter's SVG <text> ignores fill and text-anchor), so label classes use text-* colours (fill-* classes are converted to a colour automatically).
// Sciter: a chart is a class element that measures itself (onsizechange), computes the geometry in
// JS and renders inline <svg> (paths/rects/circles) plus absolutely positioned HTML labels, cursor,
// active dots and the tooltip layer. Colours go through CSS (style="fill: var(--color-x)").
import { cn } from "@/lib/utils.js";
import { flatKids, isOf, isVNode } from "@/lib/primitives.js";
import { rectPath, sectorPath, curve, percent } from "@/lib/chart-scale.js";

// ── Descriptors (props are read by the chart) ─────────────────────────────────────────────────────
export function XAxis() { return null; }
export function YAxis() { return null; }
export function ZAxis() { return null; }
export function CartesianGrid() { return null; }
export function Tooltip() { return null; }
export function Legend() { return null; }
export function Bar() { return null; }
export function Line() { return null; }
export function Area() { return null; }
export function Cell() { return null; }
export function LabelList() { return null; }
export function Label() { return null; }
export function ReferenceLine() { return null; }
export function Pie() { return null; }
export function Radar() { return null; }
export function RadialBar() { return null; }
export function PolarGrid() { return null; }
export function PolarAngleAxis() { return null; }
export function PolarRadiusAxis() { return null; }

/** recharts ResponsiveContainer: charts are already responsive; kept for API parity. */
export function ResponsiveContainer(props, kids) { return <div class="w-full h-full" style="width:*; height:*">{kids}</div>; }

// ── Values and paint ──────────────────────────────────────────────────────────────────────────────

/** datum[dataKey], where dataKey may be a function or a "a.b" path. */
export function getValue(d, key, dflt) {
  if (d == null || key == null) return dflt;
  if (typeof key === "function") return key(d);
  if (key in d) return d[key];
  if (typeof key === "string" && key.includes(".")) { let v = d; for (const k of key.split(".")) { v = v?.[k]; } return v ?? dflt; }
  return dflt;
}

/** Numbers with thousands separators (QuickJS has no Intl). */
export function formatNumber(v) {
  if (typeof v !== "number" || !isFinite(v)) return String(v);
  const neg = v < 0, s = String(Math.abs(Math.round(v * 1000) / 1000));
  const [i, frac] = s.split(".");
  let out = "";
  for (let k = 0; k < i.length; k++) { if (k && (i.length - k) % 3 === 0) out += ","; out += i[k]; }
  return (neg ? "-" : "") + out + (frac ? "." + frac : "");
}

const isCssColor = (v) => typeof v === "string" && /var\(|color-mix|oklch|hsl|rgb|currentColor/.test(v);

/**
 * SVG presentation props for a shape. Colours that use var()/functions go into `style` (SVG
 * attributes cannot hold var()); plain colours stay attributes so shadcn's
 * `[stroke='#fff']`-style selectors still match.
 */
export function paint(p, base = {}) {
  const out = { ...base };
  let style = base.style || "";
  const color = (name, v) => {
    if (v == null || v === false) return;
    if (isCssColor(v)) style += `${name}: ${v};`;
    else out[name] = String(v);
  };
  color("fill", p.fill);
  color("stroke", p.stroke);
  const num = (name, v) => { if (v != null && v !== "") out[name] = String(v); };
  num("stroke-width", p.strokeWidth);
  num("fill-opacity", p.fillOpacity);
  num("stroke-opacity", p.strokeOpacity);
  num("opacity", p.opacity);
  num("stroke-dasharray", p.strokeDasharray);
  num("stroke-dashoffset", p.strokeDashoffset);
  num("stroke-linecap", p.strokeLinecap);
  num("stroke-linejoin", p.strokeLinejoin);
  const cls = cn(base.class, p.className, p.class);
  if (cls) out.class = cls;
  if (style) out.style = style;
  return out;
}

const SVG_ATTR = {
  className: "class", stopColor: "stop-color", stopOpacity: "stop-opacity", strokeWidth: "stroke-width",
  strokeDasharray: "stroke-dasharray", strokeDashoffset: "stroke-dashoffset", strokeOpacity: "stroke-opacity",
  fillOpacity: "fill-opacity", strokeLinecap: "stroke-linecap", strokeLinejoin: "stroke-linejoin",
  gradientUnits: "gradientUnits", gradientTransform: "gradientTransform", fillRule: "fill-rule", clipPath: "clip-path",
};
const STYLE_COLOR = { fill: 1, stroke: 1, "stop-color": 1 };

/** Make user SVG (e.g. <defs><linearGradient>… with stopColor="var(--x)") valid for Sciter. */
export function toSvg(k) {
  if (!isVNode(k)) return Array.isArray(k) ? Array.from(k, toSvg) : k;
  const [tag, props, children] = k;
  if (typeof tag !== "string") return k;
  const out = {};
  let style = props?.style && typeof props.style === "string" ? props.style : "";
  for (const key in props || {}) {
    if (key === "style" || key === "key") continue;
    const name = SVG_ATTR[key] || key;
    const v = props[key];
    if (v == null || v === false) continue;
    if (STYLE_COLOR[name] && isCssColor(v)) style += `${name}: ${v};`;
    else if (name === "stop-opacity") style += `stop-opacity: ${v};`;
    else out[name] = typeof v === "number" ? String(v) : v;
  }
  if (style) out.style = style;
  return JSX(tag, out, children ? Array.from(children, toSvg) : []);
}

// ── HTML text over the SVG ────────────────────────────────────────────────────────────────────────

/** fill-foreground / fill-(--x) / fill-[var(--x)] → CSS colour. Other classes pass through. */
export function svgClassToText(cls) {
  let style = "";
  const keep = [];
  for (const t of String(cls || "").split(/\s+/)) {
    if (!t) continue;
    let m;
    if ((m = t.match(/^fill-\((--[\w-]+)\)$/))) style += `color: var(${m[1]});`;
    else if ((m = t.match(/^fill-\[(.+)\]$/))) style += `color: ${m[1].startsWith("--") ? `var(${m[1]})` : m[1]};`;
    else if ((m = t.match(/^fill-(white|black|transparent|current)$/))) style += `color: ${m[1] === "current" ? "currentColor" : m[1]};`;
    else if ((m = t.match(/^fill-([\w-]+)$/))) style += `color: var(--${m[1]});`;
    else if (/^stroke-/.test(t)) continue;
    else keep.push(t);
  }
  return { cls: keep.join(" "), style };
}

const textOf = (k) => (k == null ? "" : typeof k === "string" || typeof k === "number" ? String(k) : Array.isArray(k) ? (isVNode(k) ? textOf(k[2]) : Array.from(k, textOf).join("")) : "");
const estWidth = (s, fs = 12) => textOf(s).length * fs * 0.6 + 4;

/**
 * An HTML label at (x, y). anchor: start|middle|end (horizontal), vAnchor: start|middle|end.
 * The box is sized from an estimate so that alignment works without measuring.
 */
export function TextAt(props, kids) {
  const { x, y, anchor = "middle", vAnchor = "middle", cls, style = "", fontSize } = props;
  const children = kids;
  const fs = fontSize || 12;
  const w = Math.max(40, estWidth(children, fs * 1.3) + 16);
  const lh = Math.round(fs * 1.5);
  const left = anchor === "start" ? x : anchor === "end" ? x - w : x - w / 2;
  const top = vAnchor === "start" ? y : vAnchor === "end" ? y - lh : y - lh / 2;
  const align = anchor === "start" ? "left" : anchor === "end" ? "right" : "center";
  return <div class={cn("recharts-text", cls)} style={`position:absolute; left:${r1(left)}px; top:${r1(top)}px; width:${r1(w)}px; height:${lh}px; line-height:${lh}px; text-align:${align}; white-space:nowrap; overflow:visible; pointer-events:none;${fontSize ? ` font-size:${fontSize}px;` : ""}${style}`}>{children}</div>;
}
const r1 = (n) => Math.round(n * 10) / 10;

/**
 * Convert an SVG <text>/<tspan> vnode (what recharts Label/label content functions return) into
 * positioned HTML. fill-* classes become colours; text-anchor/dominant-baseline are honoured.
 */
const textOfKids = (k) => (k == null || k === false ? "" : typeof k === "string" || typeof k === "number" ? String(k) : Array.from(flatKids(k), textOfKids).join(""));
const TEXT_PX = { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, "2xl": 24, "3xl": 30, "4xl": 36, "5xl": 48, "6xl": 60 };
/** Font size a Tailwind text-* class gives (to size the label box), or 0. */
const classPx = (cls) => { const m = String(cls || "").match(/(?:^|\s)text-(xs|sm|base|lg|xl|[2-6]xl)(?:\s|$)/); return m ? TEXT_PX[m[1]] : 0; };
const lenOf = (v, fs) => { const s = String(v ?? "").trim(); const n = parseFloat(s) || 0; return /rem$|em$/.test(s) ? n * (/rem$/.test(s) ? 16 : fs) : n; };

export function svgTextToHtml(v) {
  if (v == null || v === false) return null;
  if (typeof v === "string" || typeof v === "number") return null;
  if (!isVNode(v)) return Array.isArray(v) ? flatKids(v).map(svgTextToHtml) : null;
  const [tag, props = {}, children = []] = v;
  if (tag === "g") return Array.from(children, svgTextToHtml);
  if (tag !== "text") return v; // already HTML (or a shape): render as-is in the HTML layer
  const anchorOf = (a) => (a === "middle" ? "middle" : a === "end" ? "end" : "start");
  const vOf = (b) => (b === "middle" || b === "central" ? "middle" : b === "hanging" || b === "text-before-edge" ? "start" : "end");
  const base = { x: +props.x || 0, y: +props.y || 0, anchor: anchorOf(props.textAnchor || props["text-anchor"]), vAnchor: vOf(props.dominantBaseline || props["dominant-baseline"]) };
  const baseCls = svgClassToText(props.className || props.class);
  const fs0 = +props.fontSize || classPx(props.className || props.class); // 0: the classes decide
  const weight = props.fontWeight ? `font-weight:${props.fontWeight};` : "";
  // tspans flow inline (as in SVG) until one sets x, y or dy, which starts a new line.
  const lines = [];
  let cur = null;
  const startLine = (x, y) => { cur = { x, y, segs: [], fs: 0 }; lines.push(cur); };
  startLine(base.x, base.y);
  for (const c of flatKids(children)) {
    if (isVNode(c) && c[0] === "tspan") {
      const p = c[1] || {};
      const fs = +p.fontSize || classPx(p.className || p.class) || fs0;
      const em = fs || 12;
      if ((p.dy != null || p.x != null || p.y != null) && cur.segs.length) startLine(p.x != null ? +p.x : cur.x, (p.y != null ? +p.y : cur.y) + lenOf(p.dy, em));
      else { if (p.x != null) cur.x = +p.x; if (p.y != null) cur.y = +p.y; if (p.dy != null) cur.y += lenOf(p.dy, em); }
      const t = svgClassToText(p.className || p.class);
      cur.fs = Math.max(cur.fs, fs);
      cur.segs.push(<span class={t.cls} style={(fs ? `font-size:${fs}px;` : "") + t.style}>{textOfKids(c[2])}</span>);
    } else {
      const txt = textOfKids(c);
      if (txt) { cur.fs = Math.max(cur.fs, fs0); cur.segs.push(<span style={fs0 ? `font-size:${fs0}px;` : ""}>{txt}</span>); }
    }
  }
  return lines.filter((l) => l.segs.length).map((l) => <TextAt x={l.x} y={l.y} anchor={base.anchor} vAnchor={base.vAnchor} cls={baseCls.cls} style={baseCls.style + weight} fontSize={l.fs || undefined}>{l.segs}</TextAt>);
}

// ── Shapes (real components: usable in activeShape / activeBar / custom dots) ────────────────────

/** Annular sector (pie slice, radial bar). */
export function Sector(p) {
  return <path class={cn("recharts-sector", p.className, p.class)} d={sectorPath(p.cx, p.cy, p.innerRadius || 0, p.outerRadius || 0, p.startAngle || 0, p.endAngle || 0, p.cornerRadius)} {...paint({ ...p, className: undefined, class: undefined })} />;
}

/** Rectangle with optional per-corner radius (bars). */
export function Rectangle(p) {
  return <path class={cn("recharts-rectangle", p.className, p.class)} d={rectPath(p.x || 0, p.y || 0, p.width || 0, p.height || 0, p.radius)} {...paint({ ...p, className: undefined, class: undefined })} />;
}

/** Dot (line points). */
export function Dot(p) {
  if (p.cx == null || p.cy == null) return null;
  return <circle class={cn("recharts-dot", p.className, p.class)} cx={String(r1(p.cx))} cy={String(r1(p.cy))} r={String(p.r ?? 3)} {...paint({ ...p, className: undefined, class: undefined })} />;
}

/** Curve through points [{x, y}] with a recharts curve type. */
export function Curve(p) {
  const pts = (p.points || []).map((q) => [q.x, q.y]);
  return <path class={cn("recharts-curve", p.className, p.class)} d={curve(p.type || "linear", pts)} {...paint({ fill: "none", ...p, className: undefined, class: undefined })} />;
}

/** Render a dot / activeDot / activeShape spec: false | true | props object | function | vnode. */
export function renderShape(spec, props, Default) {
  if (spec === false || spec == null || spec === "false") return null;
  if (typeof spec === "function") {
    const r = spec(props);
    if (r && typeof r === "object" && !isVNode(r) && !Array.isArray(r)) return <Default {...props} {...r} />;
    return toSvg(r);
  }
  if (isVNode(spec)) return JSX(spec[0], { ...props, ...(spec[1] || {}) }, spec[2] || []);
  if (typeof spec === "object") return <Default {...props} {...spec} />;
  return <Default {...props} />;
}

// ── Tooltip and legend content ────────────────────────────────────────────────────────────────────

/** recharts' default tooltip (used when <Tooltip> has no content). */
export function DefaultTooltipContent({ payload = [], label, separator = " : ", formatter, labelFormatter }) {
  return <div class="recharts-default-tooltip bg-background text-foreground border rounded-md px-2.5 py-1.5 text-xs shadow-xl">
    {label != null && label !== "" ? <p class="recharts-tooltip-label font-medium">{labelFormatter ? labelFormatter(label, payload) : label}</p> : null}
    {payload.map((it) => <div class="recharts-tooltip-item" style={isCssColor(it.color) ? `color: ${it.color}` : `color: ${it.color || "inherit"}`}>
      {it.name}{separator}{formatter ? formatter(it.value, it.name, it) : formatNumber(it.value)}{it.unit || ""}
    </div>)}
  </div>;
}

/** recharts' default legend (used when <Legend> has no content). */
export function DefaultLegendContent({ payload = [] }) {
  return <div class="recharts-default-legend flex items-center justify-center gap-4 pt-3">
    {payload.map((it) => <div class="recharts-legend-item flex items-center gap-1.5">
      <div class="h-2 w-2 shrink-0 rounded-[2px]" style={`background-color: ${it.color}`} />
      <span>{it.value}</span>
    </div>)}
  </div>;
}

/** Instantiate a content spec (vnode, function or nothing) with runtime props. */
export function renderContent(content, runtime, Default) {
  const props = {};
  for (const k in runtime) if (runtime[k] !== undefined) props[k] = runtime[k];
  if (isVNode(content)) return JSX(content[0], { ...(content[1] || {}), ...props }, content[2] || []);
  if (typeof content === "function") return content(props);
  return <Default {...props} />;
}

// ── Chart base: measuring, hover, tooltip, legend ─────────────────────────────────────────────────

/**
 * Base class of every chart. Subclasses implement compute(width, height) → model:
 *   { svg: vnodes, html: vnodes, hit(x, y) → hover|null, under(h), over(h) → vnodes,
 *     tooltip(h) → { payload, label }, legend: payload[], initial(index) → hover }
 */
export class ChartBase extends Element {
  w = 0; h = 0; hover = null; legendH = 0; tipW = 160; tipH = 60;
  #memo = null; #touched = false;

  this(props = {}, kids = []) { this.props = props; this.kids = kids; }

  componentDidMount() { this.post(() => this.measure()); }
  onsizechange() { this.measure(); }

  measure() {
    const p = this.props;
    const w = typeof p.width === "number" ? p.width : Math.floor(this.state.box("width", "inner"));
    const h = typeof p.height === "number" ? p.height : Math.floor(this.state.box("height", "inner"));
    if (w !== this.w || h !== this.h) { this.w = w; this.h = h; this.componentUpdate(); }
  }

  parts() { return flatKids(this.kids); }
  find(type) { return this.parts().find((k) => isOf(k, type)); }
  findAll(...types) { return this.parts().filter((k) => isOf(k, ...types)); }
  tooltipProps() { const t = this.find(Tooltip); return t ? t[1] || {} : null; }
  legendProps() { const l = this.find(Legend); return l ? l[1] || {} : null; }

  model() {
    const m = this.#memo;
    if (m && m.props === this.props && m.kids === this.kids && m.w === this.w && m.h === this.h && m.lh === this.legendH) return m.model;
    const lp = this.legendProps();
    const legend = lp ? { height: this.legendH, align: lp.verticalAlign || "bottom" } : null;
    const model = this.compute(this.w, this.h, legend);
    this.#memo = { props: this.props, kids: this.kids, w: this.w, h: this.h, lh: this.legendH, model };
    return model;
  }

  render() {
    const p = this.props;
    const size = `${typeof p.width === "number" ? `width:${p.width}px;` : "width:*;"}${typeof p.height === "number" ? `height:${p.height}px;` : "height:*;"}`;
    const rootStyle = `position:relative; display:block; ${size} min-width:0; min-height:0;`;
    const cls = cn("recharts-wrapper", p.className);
    const W = this.w, H = this.h;
    if (!W || !H) return <div class={cls} style={rootStyle}></div>;
    const m = this.model();
    const tp = this.tooltipProps();
    // defaultIndex: show the tooltip until the pointer interacts
    if (!this.#touched && !this.hover && tp && tp.defaultIndex != null && m.initial) this.hover = m.initial(+tp.defaultIndex);
    const hv = tp && this.hover ? this.hover : null;
    const svgStyle = "position:absolute; left:0; top:0; overflow:visible;";
    const lp = this.legendProps();
    let tipNode = null;
    if (hv && tp && tp.active !== false) {
      const t = m.tooltip(hv);
      if (t && t.payload && t.payload.length) {
        const content = renderContent(tp.content, { active: true, payload: t.payload, label: t.label, config: p.config, formatter: tp.formatter, labelFormatter: tp.labelFormatter, separator: tp.separator }, DefaultTooltipContent);
        const [left, top] = this.tipPos(hv.x, hv.y, tp.offset ?? 10);
        tipNode = <div class="recharts-tooltip-wrapper" style={`position:absolute; left:${left}px; top:${top}px; pointer-events:none; white-space:nowrap;`}>{content}</div>;
      }
    }
    return <div class={cls} style={rootStyle}>
      <svg class="recharts-surface cn-chart-under" width={String(W)} height={String(H)} style={svgStyle}>{m.under && (hv || m.alwaysUnder) ? m.under(hv, tp) : null}</svg>
      <svg class="recharts-surface" width={String(W)} height={String(H)} style={svgStyle}>{m.svg}</svg>
      <svg class="recharts-surface cn-chart-over" width={String(W)} height={String(H)} style={svgStyle}>{hv && m.over ? m.over(hv, tp) : null}</svg>
      {m.html}
      {lp ? this.renderLegend(m, lp, W) : null}
      {tipNode}
    </div>;
  }

  renderLegend(m, lp, W) {
    const mg = m.margin || { left: 5, right: 5, top: 5, bottom: 5 };
    const pos = (lp.verticalAlign || "bottom") === "top" ? `top:${mg.top}px;` : `bottom:${mg.bottom}px;`;
    const content = renderContent(lp.content, { payload: m.legend || [], verticalAlign: lp.verticalAlign || "bottom", config: this.props.config }, DefaultLegendContent);
    return <div class={cn("recharts-legend-wrapper", lp.className, lp.class)} style={`position:absolute; left:${mg.left}px; width:${Math.max(0, W - mg.left - mg.right)}px; ${pos}`}>{content}</div>;
  }

  tipPos(x, y, off) {
    const W = this.w, H = this.h;
    let left = x + off, top = y + off;
    if (left + this.tipW > W) left = Math.max(0, x - off - this.tipW);
    if (top + this.tipH > H) top = Math.max(0, y - off - this.tipH);
    return [Math.round(left), Math.round(top)];
  }

  componentDidUpdate() { this.post(() => this.afterPaint()); }
  afterPaint() {
    // legend height drives the plot area; tooltip size drives its flip position
    const lg = this.$(".recharts-legend-wrapper");
    const lh = lg ? Math.round(lg.state.box("height", "border")) : 0;
    if (lh !== this.legendH) { this.legendH = lh; this.componentUpdate(); return; }
    const tip = this.$(".recharts-tooltip-wrapper");
    if (tip && this.hover) {
      const tw = Math.round(tip.state.box("width", "border")), th = Math.round(tip.state.box("height", "border"));
      if (Math.abs(tw - this.tipW) > 1 || Math.abs(th - this.tipH) > 1) {
        this.tipW = tw; this.tipH = th;
        const [l, t] = this.tipPos(this.hover.x, this.hover.y, this.tooltipProps()?.offset ?? 10);
        tip.style.left = l + "px"; tip.style.top = t + "px";
      }
    }
  }

  ["on mousemove"](evt) {
    if (!this.w || !this.tooltipProps()) return;
    const m = this.model();
    const h = m.hit ? m.hit(evt.x, evt.y) : null;
    this.#touched = true;
    if (!h) { if (this.hover) { this.hover = null; this.componentUpdate(); } return; }
    const prev = this.hover;
    this.hover = { ...h, x: evt.x, y: evt.y };
    // only re-render when the active item changes; otherwise just move the tooltip
    if (prev && prev.key === h.key) {
      const tip = this.$(".recharts-tooltip-wrapper");
      if (tip) { const [l, t] = this.tipPos(evt.x, evt.y, this.tooltipProps().offset ?? 10); tip.style.left = l + "px"; tip.style.top = t + "px"; return; }
    }
    this.componentUpdate();
  }
  ["on mouseleave"]() { this.#touched = true; if (this.hover) { this.hover = null; this.componentUpdate(); } }
}

/** Cursor spec of <Tooltip cursor>: false hides it, an object adds props. */
export function cursorProps(tp) {
  if (!tp || tp.cursor === false || tp.cursor === "false") return null;
  return typeof tp.cursor === "object" && !isVNode(tp.cursor) ? tp.cursor : {};
}

/** Children of a descriptor vnode, flattened. */
export const kidsOf = (v) => flatKids(v?.[2] || []);
export const propsOf = (v) => v?.[1] || {};

/** Label/LabelList position for a rectangle (x, y, w, h); h/w may be negative. */
export function rectLabelPos(pos, x, y, w, h, off = 5) {
  const nx = w < 0 ? x + w : x, ny = h < 0 ? y + h : y, aw = Math.abs(w), ah = Math.abs(h);
  const cx = nx + aw / 2, cy = ny + ah / 2;
  switch (pos) {
    case "top": return h < 0 ? { x: cx, y: ny + ah + off, anchor: "middle", vAnchor: "start" } : { x: cx, y: ny - off, anchor: "middle", vAnchor: "end" };
    case "bottom": return { x: cx, y: ny + ah + off, anchor: "middle", vAnchor: "start" };
    case "left": return { x: nx - off, y: cy, anchor: "end", vAnchor: "middle" };
    case "right": return w < 0 ? { x: nx - off, y: cy, anchor: "end", vAnchor: "middle" } : { x: nx + aw + off, y: cy, anchor: "start", vAnchor: "middle" };
    case "insideLeft": return { x: nx + off, y: cy, anchor: "start", vAnchor: "middle" };
    case "insideRight": return { x: nx + aw - off, y: cy, anchor: "end", vAnchor: "middle" };
    case "insideTop": return { x: cx, y: ny + off, anchor: "middle", vAnchor: "start" };
    case "insideBottom": return { x: cx, y: ny + ah - off, anchor: "middle", vAnchor: "end" };
    default: return { x: cx, y: cy, anchor: "middle", vAnchor: "middle" };
  }
}

/** Render one LabelList/label entry as HTML. */
export function labelText(lp, value, entry, at) {
  const shown = lp.formatter ? lp.formatter(value, entry) : typeof value === "number" ? formatNumber(value) : value;
  if (shown == null || shown === "") return null;
  if (typeof lp.content === "function") {
    const r = lp.content({ ...at, value, ...entry });
    return svgTextToHtml(r);
  }
  const t = svgClassToText(lp.className || lp.class);
  return <TextAt x={at.x} y={at.y} anchor={at.anchor} vAnchor={at.vAnchor} cls={cn("recharts-label", t.cls || "text-foreground")} style={t.style} fontSize={lp.fontSize ? +lp.fontSize : undefined}>{String(shown)}</TextAt>;
}

/** <Label> inside a polar chart: content(viewBox) or value at the centre. */
export function polarLabel(lv, viewBox) {
  const lp = propsOf(lv);
  if (typeof lp.content === "function") return svgTextToHtml(lp.content({ viewBox, ...lp }));
  if (isVNode(lp.content)) return svgTextToHtml(lp.content);
  const v = lp.value ?? (typeof kidsOf(lv)[0] === "string" ? kidsOf(lv)[0] : null);
  if (v == null) return null;
  const t = svgClassToText(lp.className);
  return <TextAt x={viewBox.cx} y={viewBox.cy} cls={cn("recharts-label", t.cls || "text-foreground")} style={t.style} fontSize={lp.fontSize ? +lp.fontSize : undefined}>{String(v)}</TextAt>;
}

export { percent };
