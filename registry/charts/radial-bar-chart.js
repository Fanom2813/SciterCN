// @name radial-bar-chart
// @title Radial Bar Chart
// @description RadialBarChart with RadialBar (background track, corner radius, stacking), PolarGrid, PolarAngleAxis, PolarRadiusAxis and Label, rendered to inline SVG.
// @status sciter
// @notes recharts API. Each datum is a ring (first datum innermost), values sweep from startAngle to endAngle. No animations.
// Sciter: rings are SVG sector paths; the tooltip follows the ring under the pointer.
import {
  ChartBase, RadialBar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Label, LabelList, Cell, Sector,
  getValue, paint, kidsOf, propsOf, labelText, polarLabel,
} from "@/components/charts/chart-core.js";
import { band, polar, toPolar, inSweep, percent, margins } from "@/lib/chart-scale.js";

export { RadialBar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Label, LabelList, Cell, Sector, Tooltip, Legend } from "@/components/charts/chart-core.js";

// first:fill-X / last:fill-X on the grid (shadcn's radial text/shape) fill the first/last circle
const fillOf = (cls, k, n) => {
  const which = k === 0 ? "first" : k === n - 1 ? "last" : null;
  const m = which && String(cls || "").match(new RegExp(which + ":fill-([\\w-]+)"));
  return m ? { style: "fill: var(--" + m[1] + ");" } : {};
};
const on = (v) => v === "" || v === true || (v != null && v !== false && v !== "false");
const off = (v) => v === false || v === "false";

export class RadialBarChart extends ChartBase {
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
    const a0 = +(p.startAngle ?? 0), a1 = +(p.endAngle ?? 360);

    const bars = this.findAll(RadialBar).map((v, i) => ({ v, p: propsOf(v), kids: kidsOf(v), i }));
    const ap = propsOf(this.find(PolarAngleAxis));
    // stacking + value domain
    const acc = {};
    let dmax = -Infinity;
    for (const b of bars) {
      b.lo = []; b.hi = [];
      for (let i = 0; i < n; i++) {
        const v = +getValue(data[i], b.p.dataKey) || 0;
        let lo = 0;
        if (b.p.stackId != null) { const a = (acc[b.p.stackId] ||= new Array(n).fill(0)); lo = a[i]; a[i] += v; }
        b.lo.push(lo); b.hi.push(lo + v);
        dmax = Math.max(dmax, lo + v);
      }
    }
    if (dmax === -Infinity) dmax = 1;
    let domain;
    if (Array.isArray(ap.domain) && typeof ap.domain[0] === "number" && typeof ap.domain[1] === "number") domain = ap.domain;
    else domain = [0, dmax]; // recharts' radial angle axis spans 0..dataMax (the largest bar sweeps the full angle)
    const ang = (v) => a0 + (a1 - a0) * ((v - domain[0]) / ((domain[1] - domain[0]) || 1));

    // ring layout (like bars on a band axis)
    const ring = band(n, [r0, r1]);
    const slots = [], slotOf = new Map();
    for (const b of bars) { const k = b.p.stackId != null ? "s" + b.p.stackId : "b" + b.i; if (!slotOf.has(k)) { slotOf.set(k, slots.length); slots.push(b); } b.slot = slotOf.get(k); }
    const step = ring.step, G = Math.max(1, slots.length);
    const gapCat = percent(p.barCategoryGap ?? "10%", step), gap = percent(p.barGap ?? 4, step);
    let size = (step - 2 * gapCat - (G - 1) * gap) / G;
    if (p.barSize != null) size = +p.barSize;
    size = Math.max(1, size);
    const start = (step - (G * size + (G - 1) * gap)) / 2;
    const rings = []; // [i][bar] → {ri, ro}

    const svg = [], html = [];
    // polar grid (circles at given radii, e.g. the radial "text" track)
    const gv = this.find(PolarGrid);
    if (gv) {
      const gp = propsOf(gv);
      gp.className ||= gp.class;
      const radii = gp.polarRadius || Array.from({ length: n + 1 }, (_, i) => r0 + i * step);
      const gpaint = paint({ stroke: gp.stroke ?? "#ccc", fill: "none" });
      svg.push(<g class="recharts-polar-grid"><g class="recharts-polar-grid-concentric">{radii.map((r, k) => <circle class={"recharts-polar-grid-concentric-circle " + (gp.className || "")} cx={String(cx)} cy={String(cy)} r={String(r)} {...gpaint} {...fillOf(gp.className, k, radii.length)} />)}</g></g>);
    }
    const bgs = [], shapes = [], bgMap = new Set();
    for (const b of bars) {
      if (on(b.p.hide)) continue;
      const cells = b.kids.filter((k) => k[0] === Cell).map((k) => k[1] || {});
      for (let i = 0; i < n; i++) {
        const ri = ring(i) + start + b.slot * (size + gap), ro = ri + size;
        (rings[i] ||= [])[b.i] = { ri, ro };
        const bk = i + ":" + b.slot;
        if (on(b.p.background) && !bgMap.has(bk)) {
          bgMap.add(bk); bgs.push( <Sector cx={cx} cy={cy} innerRadius={ri} outerRadius={ro} startAngle={a0} endAngle={a1} cornerRadius={b.p.cornerRadius} fill="#eee" {...(typeof b.p.background === "object" ? b.p.background : {})} className={"recharts-radial-bar-background-sector " + (b.p.background?.className || "")} />);
        }
        const fill = cells[i]?.fill ?? data[i]?.fill ?? b.p.fill ?? "#8884d8";
        if (b.hi[i] === b.lo[i]) continue;
        shapes.push(<Sector cx={cx} cy={cy} innerRadius={ri} outerRadius={ro} startAngle={ang(b.lo[i])} endAngle={ang(b.hi[i])} cornerRadius={b.p.cornerRadius} fill={fill} stroke={b.p.stroke} strokeWidth={b.p.strokeWidth} className={cn2("recharts-radial-bar-sector", b.p.className)} />);
        for (const lv of b.kids.filter((k) => k[0] === LabelList)) {
          const lp = lv[1] || {};
          const pos = lp.position || "end", sg = Math.sign(a1 - a0) || 1;
          const rm = (ri + ro) / 2, da = (6 / Math.max(rm, 1)) * 180 / Math.PI; // ~6px along the ring
          const inStart = pos === "insideStart";
          const [x, y] = polar(cx, cy, rm, inStart ? ang(b.lo[i]) + sg * da : ang(b.hi[i]) + sg * (pos === "end" ? da : -da));
          const anchor = inStart ? "start" : "middle";
          const value = lp.dataKey != null ? getValue(data[i], lp.dataKey) : getValue(data[i], b.p.dataKey);
          html.push(labelText(lp, value, { index: i, payload: data[i] }, { x, y, anchor, vAnchor: "middle" }));
        }
      }
    }
    svg.push(<g class="recharts-layer recharts-radial-bar"><g class="recharts-radial-bar-background">{bgs}</g>{shapes}</g>);
    const rv = this.find(PolarRadiusAxis);
    if (rv) for (const lv of kidsOf(rv).filter((k) => k[0] === Label)) html.push(polarLabel(lv, { cx, cy, innerRadius: r0, outerRadius: r1, startAngle: a0, endAngle: a1 }));
    for (const b of bars) for (const lv of b.kids.filter((k) => k[0] === Label)) html.push(polarLabel(lv, { cx, cy, innerRadius: r0, outerRadius: r1, startAngle: a0, endAngle: a1 }));

    const hit = (x, y) => {
      const { r, angle } = toPolar(cx, cy, x, y);
      for (let i = 0; i < n; i++) for (const b of bars) {
        const g = rings[i]?.[b.i];
        if (g && r >= g.ri - 1 && r <= g.ro + 1 && (on(b.p.background) || inSweep(angle, ang(b.lo[i]), ang(b.hi[i])))) return { key: i, index: i };
      }
      return null;
    };
    const initial = (i) => { const g = rings[i]?.[bars[0]?.i]; if (!g) return null; const [x, y] = polar(cx, cy, (g.ri + g.ro) / 2, ang(bars[0].hi[i])); return { key: i, index: i, x, y }; };
    const tooltip = (h) => {
      const d = data[h.index];
      const payload = bars.filter((b) => !on(b.p.hide)).map((b) => {
        const cells = b.kids.filter((k) => k[0] === Cell);
        const fill = cells[h.index]?.[1]?.fill ?? d?.fill ?? b.p.fill;
        return { dataKey: b.p.dataKey, name: b.p.name ?? b.p.dataKey, value: getValue(d, b.p.dataKey), color: fill, fill, payload: { ...d, fill } };
      });
      return { payload, label: "" };
    };
    const legendPayload = data.map((d, i) => ({ value: getValue(d, "name", i), color: d.fill, type: "rect", payload: d }));
    return { svg, html, hit, initial, tooltip, legend: legendPayload, margin: mg };
  }
}

const cn2 = (a, b) => (b ? a + " " + b : a);
