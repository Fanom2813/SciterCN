// @name radar-chart
// @title Radar Chart
// @description RadarChart with PolarGrid (polygon/circle), PolarAngleAxis, PolarRadiusAxis and Radar series, rendered to inline SVG.
// @status sciter
// @notes recharts API. Angle-axis ticks are HTML labels; custom `tick` render functions may return SVG <text> (converted). No animations.
// Sciter: the pointer angle picks the nearest category; the tooltip shows every Radar at that index.
import {
  ChartBase, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Label, getValue, paint, renderShape, Dot,
  kidsOf, propsOf, TextAt, svgTextToHtml, svgClassToText, polarLabel, formatNumber,
} from "@/components/charts/chart-core.js";
import { flatKids, isVNode } from "@/lib/primitives.js";
import { cn } from "@/lib/utils.js";
import { niceTicks, polar, toPolar, percent, margins } from "@/lib/chart-scale.js";

export { Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Label, Tooltip, Legend } from "@/components/charts/chart-core.js";

const on = (v) => v === "" || v === true || (v != null && v !== false && v !== "false");
const off = (v) => v === false || v === "false";

const textOfKids = (k) => (k == null || k === false ? "" : typeof k === "string" || typeof k === "number" ? String(k) : Array.from(flatKids(k), textOfKids).join(""));
const lenOf = (v, fs) => { const s = String(v ?? "").trim(); const n = parseFloat(s) || 0; return /rem$|em$/.test(s) ? n * (/rem$/.test(s) ? 16 : fs) : n; };

/**
 * A custom angle tick returns SVG <text> with <tspan>s. tspans flow inline (like SVG) until one sets
 * x or dy, which starts a new line; each line becomes one positioned HTML label.
 */
function tickToHtml(v) {
  if (!isVNode(v) || v[0] !== "text") return svgTextToHtml(v);
  const props = v[1] || {};
  const fs0 = +props.fontSize || 12;
  const base = { x: +props.x || 0, y: +props.y || 0 };
  const anchor = props.textAnchor === "middle" ? "middle" : props.textAnchor === "end" ? "end" : "start";
  const baseCls = svgClassToText(props.className || props.class);
  const weight = props.fontWeight ? `font-weight:${props.fontWeight};` : "";
  const lines = [];
  let cur = null;
  const startLine = (y) => { cur = { y, segs: [], fs: 0 }; lines.push(cur); };
  startLine(base.y);
  for (const c of flatKids(v[2] || [])) {
    if (isVNode(c) && c[0] === "tspan") {
      const p = c[1] || {};
      const fs = +p.fontSize || fs0;
      if ((p.dy != null || p.x != null || p.y != null) && cur.segs.length) startLine((p.y != null ? +p.y : cur.y) + lenOf(p.dy, fs));
      else if (p.dy != null) cur.y += lenOf(p.dy, fs);
      const t = svgClassToText(p.className || p.class);
      cur.fs = Math.max(cur.fs, fs);
      cur.segs.push(<span class={t.cls} style={`font-size:${fs}px;${t.style}`}>{textOfKids(c[2])}</span>);
    } else {
      const s = textOfKids(c);
      if (s) { cur.fs = Math.max(cur.fs, fs0); cur.segs.push(<span style={`font-size:${fs0}px;`}>{s}</span>); }
    }
  }
  return lines.filter((l) => l.segs.length).map((l) => <TextAt x={base.x} y={l.y} anchor={anchor} vAnchor="end" cls={baseCls.cls} style={baseCls.style + weight} fontSize={l.fs || fs0}>{l.segs}</TextAt>);
}

export class RadarChart extends ChartBase {
  compute(W, H, legend) {
    const p = this.props;
    const data = p.data || [];
    const n = data.length;
    const mg = margins(p.margin);
    let top = mg.top, bottom = H - mg.bottom;
    if (legend) { if (legend.align === "top") top += legend.height; else bottom -= legend.height; }
    const left = mg.left, right = W - mg.right;
    const PW = Math.max(1, right - left), PH = Math.max(1, bottom - top);
    const maxR = Math.min(PW, PH) / 2;
    const cx = left + percent(p.cx ?? "50%", PW), cy = top + percent(p.cy ?? "50%", PH);
    const r0 = percent(p.innerRadius ?? 0, maxR), r1 = percent(p.outerRadius ?? "80%", maxR);
    const a0 = +(p.startAngle ?? 90), a1 = +(p.endAngle ?? -270);
    const full = Math.abs(a1 - a0) >= 360;
    const angleOf = (i) => a0 + (a1 - a0) * (n ? i / (full ? n : Math.max(1, n - 1)) : 0);

    const radars = this.findAll(Radar).map((v) => ({ v, p: propsOf(v) }));
    const av = this.find(PolarAngleAxis), rv = this.find(PolarRadiusAxis), gv = this.find(PolarGrid);
    const ap = propsOf(av), rp = propsOf(rv);
    let dmax = -Infinity, dmin = Infinity;
    for (const r of radars) for (const d of data) { const x = +getValue(d, r.p.dataKey); if (!isNaN(x)) { dmax = Math.max(dmax, x); dmin = Math.min(dmin, x); } }
    if (dmax === -Infinity) { dmin = 0; dmax = 1; }
    let ticks, domain;
    if (Array.isArray(rp.domain) && typeof rp.domain[0] === "number" && typeof rp.domain[1] === "number") {
      domain = rp.domain; const c = rp.tickCount ?? 5; ticks = Array.from({ length: c }, (_, i) => domain[0] + (domain[1] - domain[0]) * i / (c - 1));
    } else ({ ticks, domain } = niceTicks(Math.min(0, dmin), dmax, rp.tickCount ?? 5));
    const rad = (v) => r0 + (r1 - r0) * ((v - domain[0]) / ((domain[1] - domain[0]) || 1));

    const svg = [], html = [];
    // grid
    if (gv) {
      const gp = propsOf(gv);
      const gridType = gp.gridType || "polygon";
      const radii = gp.polarRadius || ticks.map(rad).filter((r) => r > 0);
      const gpaint = paint({ stroke: gp.stroke ?? "#ccc", strokeWidth: gp.strokeWidth, strokeDasharray: gp.strokeDasharray, fill: "none", fillOpacity: gp.fillOpacity });
      const rings = radii.map((r) => {
        if (gridType === "circle") return <circle class={"recharts-polar-grid-concentric-circle " + (gp.className || gp.class || "")} cx={String(cx)} cy={String(cy)} r={String(r)} {...gpaint} />;
        const pts = Array.from({ length: n }, (_, i) => polar(cx, cy, r, angleOf(i)).map((q) => Math.round(q * 100) / 100).join(",")).join(" ");
        return <polygon class={"recharts-polar-grid-concentric-polygon " + (gp.className || gp.class || "")} points={pts} {...gpaint} />;
      });
      const lines = off(gp.radialLines) ? [] : Array.from({ length: n }, (_, i) => { const [x, y] = polar(cx, cy, r1, angleOf(i)), [x0, y0] = polar(cx, cy, r0, angleOf(i)); return <line class="recharts-polar-grid-angle-line" x1={String(x0)} y1={String(y0)} x2={String(x)} y2={String(y)} {...gpaint} />; });
      svg.push(<g class="recharts-polar-grid">{lines}<g class="recharts-polar-grid-concentric">{rings}</g></g>);
    }
    // series
    const shapes = radars.map((r) => {
      const pts = data.map((d, i) => { const x = +getValue(d, r.p.dataKey); return isNaN(x) ? null : polar(cx, cy, rad(x), angleOf(i)); });
      return { r, pts };
    });
    for (const { r, pts } of shapes) {
      const rp2 = r.p;
      if (on(rp2.hide)) continue;
      const P = pts.filter(Boolean);
      const d = P.length ? "M" + P.map((q) => q[0].toFixed(2) + "," + q[1].toFixed(2)).join("L") + "Z" : "";
      const fill = rp2.fill ?? "#8884d8";
      svg.push(<g class={"recharts-layer recharts-radar " + (rp2.className || rp2.class || "")}>
        <path class="recharts-polygon" d={d} {...paint({ fill, fillOpacity: rp2.fillOpacity ?? 0.6, stroke: rp2.stroke ?? "none", strokeWidth: rp2.strokeWidth, strokeDasharray: rp2.strokeDasharray })} />
        {!off(rp2.dot ?? false) ? <g class="recharts-radar-dots">{pts.map((q, i) => (q ? renderShape(rp2.dot, { cx: q[0], cy: q[1], r: 4, fill: rp2.stroke ?? fill, fillOpacity: 1, index: i, className: "recharts-radar-dot" }, Dot) : null))}</g> : null}
      </g>);
    }
    // angle axis labels
    if (av && !on(ap.hide)) {
      const tickOff = (ap.tickSize ?? 8) + (ap.tickMargin ?? 0);
      for (let i = 0; i < n; i++) {
        const a = angleOf(i), v = ap.dataKey != null ? getValue(data[i], ap.dataKey) : i;
        const text = ap.tickFormatter ? ap.tickFormatter(v, i) : v;
        const [x, y] = polar(cx, cy, r1 + tickOff, a);
        const cos = Math.cos(-a * Math.PI / 180), sin = Math.sin(-a * Math.PI / 180);
        const anchor = Math.abs(cos) < 1e-3 ? "middle" : cos > 0 ? "start" : "end";
        const vAnchor = Math.abs(sin) < 1e-3 ? "middle" : sin > 0 ? "start" : "end";
        if (typeof ap.tick === "function") html.push(tickToHtml(ap.tick({ x, y, textAnchor: anchor, index: i, payload: { value: v }, cx, cy })));
        else if (!off(ap.tick)) html.push(<TextAt x={x} y={y} anchor={anchor} vAnchor={vAnchor} cls={"recharts-polar-angle-axis-tick-value text-muted-foreground " + (ap.className || ap.class || "")}>{String(text)}</TextAt>);
      }
    }
    // radius axis
    if (rv && !on(rp.hide)) {
      const ang = +(rp.angle ?? 90);
      if (!off(rp.axisLine ?? true)) { const [x, y] = polar(cx, cy, r1, ang), [x0, y0] = polar(cx, cy, r0, ang); svg.push(<line class="recharts-polar-radius-axis-line" x1={String(x0)} y1={String(y0)} x2={String(x)} y2={String(y)} stroke="#ccc" />); }
      if (!off(rp.tick ?? true)) for (const t of ticks) { const [x, y] = polar(cx, cy, rad(t), ang); html.push(<TextAt x={x + 4} y={y} anchor="start" cls="recharts-polar-radius-axis-tick-value text-muted-foreground">{rp.tickFormatter ? rp.tickFormatter(t) : formatNumber(t)}</TextAt>); }
      for (const lv of kidsOf(rv).filter((k) => k[0] === Label)) html.push(polarLabel(lv, { cx, cy, innerRadius: r0, outerRadius: r1, startAngle: a0, endAngle: a1 }));
    }

    const hit = (x, y) => {
      if (!n) return null;
      const { r, angle } = toPolar(cx, cy, x, y);
      if (r > r1 + 20) return null;
      let best = 0, bd = Infinity;
      for (let i = 0; i < n; i++) { let dd = Math.abs(((angle - angleOf(i)) % 360 + 540) % 360 - 180); if (dd < bd) { bd = dd; best = i; } }
      return { key: best, index: best };
    };
    const initial = (i) => { if (!(i >= 0 && i < n)) return null; const [x, y] = polar(cx, cy, r1 * 0.6, angleOf(i)); return { key: i, index: i, x, y }; };
    const over = (h) => shapes.map(({ r, pts }) => {
      const q = pts[h.index];
      if (!q || on(r.p.hide) || off(r.p.activeDot ?? true)) return null;
      return renderShape(r.p.activeDot ?? true, { cx: q[0], cy: q[1], r: 4, fill: r.p.stroke ?? r.p.fill, stroke: "#fff", strokeWidth: 2, className: "recharts-active-dot" }, Dot);
    });
    const tooltip = (h) => {
      const d = data[h.index];
      const payload = radars.filter((r) => !on(r.p.hide)).map((r) => ({ dataKey: r.p.dataKey, name: r.p.name ?? r.p.dataKey, value: getValue(d, r.p.dataKey), color: r.p.stroke ?? r.p.fill, fill: r.p.fill, payload: d }));
      return { payload, label: ap.dataKey != null ? getValue(d, ap.dataKey) : h.index };
    };
    const legendPayload = radars.map((r) => ({ value: r.p.name ?? r.p.dataKey, dataKey: r.p.dataKey, color: r.p.stroke ?? r.p.fill, type: "rect" }));
    return { svg, html, hit, initial, over, tooltip, legend: legendPayload, margin: mg };
  }
}
