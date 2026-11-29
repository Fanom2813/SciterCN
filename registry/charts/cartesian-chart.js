// @name cartesian-chart
// @title Cartesian Chart
// @description BarChart, LineChart, AreaChart and ComposedChart: recharts-style cartesian charts rendered to inline SVG.
// @status sciter
// @notes Same children API as recharts (XAxis, YAxis, CartesianGrid, Tooltip, Legend, Bar, Line, Area, Cell, LabelList). One x and one y axis per chart; no brush, reference areas or animations.
// Sciter: geometry is computed in JS on every size change and memoised, so hovering only re-renders
// the cursor, active dots and the tooltip.
//
//   <BarChart data={data}>
//     <CartesianGrid vertical={false} />
//     <XAxis dataKey="month" tickLine={false} axisLine={false} />
//     <Tooltip content={<ChartTooltipContent />} />
//     <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
//   </BarChart>
import {
  ChartBase, XAxis, YAxis, CartesianGrid, Bar, Line, Area, Cell, LabelList, ReferenceLine,
  getValue, paint, toSvg, TextAt, Rectangle, Dot, renderShape, cursorProps, kidsOf, propsOf,
  rectLabelPos, labelText,
} from "@/components/charts/chart-core.js";
import { isVNode } from "@/lib/primitives.js";
import { niceTicks, linear, band, point, curve, areaPath, segments, rectPath, percent, margins, decimate } from "@/lib/chart-scale.js";

export { XAxis, YAxis, CartesianGrid, Bar, Line, Area, Cell, LabelList, ReferenceLine } from "@/components/charts/chart-core.js";
export { Tooltip, Legend, ResponsiveContainer, Rectangle, Dot, Curve } from "@/components/charts/chart-core.js";

const on = (v) => v === "" || v === true || (v != null && v !== false && v !== "false");
const off = (v) => v === false || v === "false";

function axisDefaults(p, isX, numeric, present) {
  return {
    hide: !present || on(p.hide),
    type: p.type || (numeric ? "number" : "category"),
    dataKey: p.dataKey,
    size: isX ? (p.height ?? 30) : (p.width ?? 60),
    orientation: p.orientation || (isX ? "bottom" : "left"),
    tickLine: !off(p.tickLine), axisLine: !off(p.axisLine), tick: p.tick,
    tickMargin: p.tickMargin ?? 2, tickSize: p.tickSize ?? 6, tickCount: p.tickCount ?? 5,
    tickFormatter: p.tickFormatter, interval: p.interval ?? "preserveEnd", minTickGap: p.minTickGap ?? 5,
    domain: p.domain, allowDecimals: p.allowDecimals !== false, padding: p.padding || {}, reversed: on(p.reversed),
    ticks: p.ticks, stroke: p.stroke || "#666", unit: p.unit, className: p.className,
  };
}

function resolveDomain(spec, dmin, dmax, ax) {
  const s = spec || [0, "auto"];
  const one = (v, data, isLo) => {
    if (typeof v === "number") return v;
    if (typeof v === "function") return v(data);
    if (v === "dataMin") return dmin;
    if (v === "dataMax") return dmax;
    if (typeof v === "string") {
      const m = v.match(/^data(Min|Max)\s*([+-])\s*([\d.]+)$/);
      if (m) { const b = m[1] === "Min" ? dmin : dmax; return m[2] === "+" ? b + +m[3] : b - +m[3]; }
    }
    return isLo ? dmin : dmax; // "auto"
  };
  let lo = one(s[0], dmin, true), hi = one(s[1], dmax, false);
  const auto = s[0] === "auto" || s[1] === "auto" || spec == null;
  if (typeof s[0] === "number") lo = Math.min(lo, dmin);
  if (typeof s[1] === "number") hi = Math.max(hi, dmax);
  if (auto) return niceTicks(lo, hi, ax.tickCount, ax.allowDecimals);
  const n = Math.max(2, ax.tickCount), ticks = [];
  for (let i = 0; i < n; i++) ticks.push(+(lo + (hi - lo) * i / (n - 1)).toPrecision(12));
  return { ticks, domain: [lo, hi] };
}

/** Keep the labels that fit (recharts interval="preserveEnd" / "preserveStart" / number). */
function visibleTicks(coords, sizes, interval, gap) {
  const n = coords.length;
  if (typeof interval === "number") return coords.map((_, i) => i % (interval + 1) === 0);
  const keep = new Array(n).fill(false);
  if (!n) return keep;
  if (interval === "preserveStart" || interval === "preserveStartEnd") {
    let last = -Infinity;
    for (let i = 0; i < n; i++) { const a = coords[i] - sizes[i] / 2; if (a >= last + gap) { keep[i] = true; last = coords[i] + sizes[i] / 2; } }
    if (interval === "preserveStartEnd" && !keep[n - 1]) keep[n - 1] = true;
    return keep;
  }
  let last = Infinity;
  for (let i = n - 1; i >= 0; i--) { const b = coords[i] + sizes[i] / 2; if (b <= last - gap) { keep[i] = true; last = coords[i] - sizes[i] / 2; } }
  return keep;
}

// recharts: lines and areas use the stroke (an area's fill may be a url(#gradient)), bars the fill.
function legendColor(s) {
  const st = s.p.stroke, f = s.p.fill;
  const c = s.kind === "line" || (s.kind === "area" && st && st !== "none") ? st : (f ?? st);
  return typeof c === "string" && c.startsWith("url(") ? `var(--color-${s.p.dataKey})` : c;
}

export class CartesianChart extends ChartBase {
  defaultKind = "line";

  compute(W, H, legend) {
    const p = this.props;
    const data = p.data || [];
    const n = data.length;
    const vertical = p.layout === "vertical";
    const kids = this.parts();
    const xv = kids.find((k) => k[0] === XAxis), yv = kids.find((k) => k[0] === YAxis);
    const xA = axisDefaults(propsOf(xv), true, vertical, !!xv);
    const yA = axisDefaults(propsOf(yv), false, !vertical, !!yv);
    const catA = vertical ? yA : xA, valA = vertical ? xA : yA;
    const series = kids.filter((k) => k[0] === Bar || k[0] === Line || k[0] === Area).map((k, i) => ({ kind: k[0] === Bar ? "bar" : k[0] === Line ? "line" : "area", p: k[1] || {}, kids: kidsOf(k), i }));
    const hasBar = series.some((s) => s.kind === "bar") || (this.defaultKind === "bar" && !series.length);

    // ── plot area ──
    const mg = margins(p.margin);
    let left = mg.left, right = W - mg.right, top = mg.top, bottom = H - mg.bottom;
    if (!xA.hide) { if (xA.orientation === "top") top += xA.size; else bottom -= xA.size; }
    if (!yA.hide) { if (yA.orientation === "right") right -= yA.size; else left += yA.size; }
    if (legend) { if (legend.align === "top") top += legend.height; else bottom -= legend.height; }
    const PW = Math.max(1, right - left), PH = Math.max(1, bottom - top);

    // ── values (with stacking) ──
    const stackOffset = p.stackOffset || "none";
    const pos = {}, neg = {}, totals = stackOffset === "expand" ? new Array(n).fill(0) : null;
    if (totals) for (const s of series) if (s.p.stackId != null) for (let i = 0; i < n; i++) totals[i] += Math.abs(+getValue(data[i], s.p.dataKey) || 0);
    let dmin = Infinity, dmax = -Infinity;
    for (const s of series) {
      const lo = new Array(n), hi = new Array(n);
      for (let i = 0; i < n; i++) {
        let v = getValue(data[i], s.p.dataKey);
        if (Array.isArray(v)) { lo[i] = +v[0]; hi[i] = +v[1]; }
        else if (v == null || v === "" || isNaN(+v)) { lo[i] = hi[i] = null; continue; }
        else {
          v = +v;
          if (s.p.stackId != null) {
            if (totals) v = totals[i] ? v / totals[i] : 0;
            const key = s.p.stackId, acc = v >= 0 ? (pos[key] ||= new Array(n).fill(0)) : (neg[key] ||= new Array(n).fill(0));
            lo[i] = acc[i]; hi[i] = acc[i] + v; acc[i] += v;
          } else { lo[i] = s.kind === "line" ? v : 0; hi[i] = v; }
        }
        if (s.kind !== "line" || s.p.stackId != null) { dmin = Math.min(dmin, lo[i]); dmax = Math.max(dmax, lo[i]); }
        dmin = Math.min(dmin, hi[i]); dmax = Math.max(dmax, hi[i]);
      }
      s.lo = lo; s.hi = hi;
    }
    if (dmin === Infinity) { dmin = 0; dmax = 1; }
    if (valA.dataKey != null && !series.length) for (const d of data) { const v = +getValue(d, valA.dataKey); if (!isNaN(v)) { dmin = Math.min(dmin, v); dmax = Math.max(dmax, v); } }
    const { ticks: vTicks, domain } = totals && !valA.domain ? { ticks: [0, 0.25, 0.5, 0.75, 1], domain: [0, 1] } : resolveDomain(valA.domain, dmin, dmax, valA);
    const vRange = vertical ? [left, right] : [bottom, top];
    const val = linear(domain, valA.reversed ? [vRange[1], vRange[0]] : vRange);

    // ── categories ──
    const padA = catA.padding;
    const cRange = vertical ? [top + (padA.top || 0), bottom - (padA.bottom || 0)] : [left + (padA.left || 0), right - (padA.right || 0)];
    const cat = hasBar ? band(n, cRange) : point(n, cRange);
    const cpos = (i) => (hasBar ? cat(i) + cat.bandwidth / 2 : cat(i));
    const catValue = (i) => (catA.dataKey != null ? getValue(data[i], catA.dataKey) : i);
    const fmt = (ax, v, i) => (ax.tickFormatter ? ax.tickFormatter(v, i) : v);

    const svg = [], html = [];
    // user <defs> (gradients) and raw SVG children
    for (const k of kids) if (isVNode(k) && typeof k[0] === "string") svg.push(toSvg(k));

    // ── grid ──
    const gv = kids.find((k) => k[0] === CartesianGrid);
    if (gv) {
      const gp = gv[1] || {};
      const lines = [];
      const gpaint = paint({ stroke: gp.stroke || "#ccc", strokeDasharray: gp.strokeDasharray, strokeWidth: gp.strokeWidth, fill: "none" });
      const valCoords = vTicks.map((t) => val(t));
      const catCoords = Array.from({ length: n }, (_, i) => cpos(i));
      const hCoords = vertical ? catCoords : valCoords, vCoords = vertical ? valCoords : catCoords;
      if (!off(gp.horizontal)) for (const y of (gp.horizontalPoints || hCoords)) lines.push(<line x1={String(left)} x2={String(right)} y1={String(y)} y2={String(y)} {...gpaint} />);
      if (!off(gp.vertical)) for (const x of (gp.verticalPoints || vCoords)) lines.push(<line x1={String(x)} x2={String(x)} y1={String(top)} y2={String(bottom)} {...gpaint} />);
      svg.push(<g class={"recharts-cartesian-grid " + (gp.className || "")}>{lines}</g>);
    }

    // ── series ──
    const bars = series.filter((s) => s.kind === "bar");
    const slots = [], slotOf = new Map();
    for (const s of bars) {
      const k = s.p.stackId != null ? "s:" + s.p.stackId : "b:" + s.i;
      if (!slotOf.has(k)) { slotOf.set(k, slots.length); slots.push(s); }
      s.slot = slotOf.get(k);
    }
    const bandSize = hasBar ? cat.step : 0;
    let barSize = 0, barStart = 0;
    if (bars.length) {
      const gapCat = percent(p.barCategoryGap ?? "10%", bandSize), gap = percent(p.barGap ?? 4, bandSize), G = slots.length;
      barSize = (bandSize - 2 * gapCat - (G - 1) * gap) / G;
      const fixed = p.barSize ?? bars[0].p.barSize;
      if (fixed != null) barSize = percent(fixed, bandSize);
      const maxBar = p.maxBarSize ?? bars[0].p.maxBarSize;
      if (maxBar != null) barSize = Math.min(barSize, +maxBar);
      barSize = Math.max(1, barSize);
      const total = G * barSize + (G - 1) * gap;
      barStart = (bandSize - total) / 2;
      for (const s of bars) s.off = barStart + s.slot * (barSize + gap);
    }
    const base = val(Math.max(domain[0], Math.min(domain[1], 0)));
    const geo = []; // per series: rects or points for hover / labels

    for (const s of series) {
      const sp = s.p;
      if (on(sp.hide)) { geo.push(null); continue; }
      const cells = s.kids.filter((k) => k[0] === Cell).map((k) => k[1] || {});
      if (s.kind === "bar") {
        const rects = [], shapes = [], bgs = [];
        for (let i = 0; i < n; i++) {
          if (s.hi[i] == null) { rects.push(null); continue; }
          const c0 = cat(i) + s.off, v0 = val(s.lo[i]), v1 = val(s.hi[i]);
          const r = vertical ? { x: v0, y: c0, width: v1 - v0, height: barSize } : { x: c0, y: v1, width: barSize, height: v0 - v1 };
          rects.push(r);
          if (on(sp.background)) bgs.push(<path class="recharts-bar-background-rectangle" d={vertical ? rectPath(left, c0, PW, barSize, sp.radius) : rectPath(c0, top, barSize, PH, sp.radius)} {...paint({ fill: "#eee", ...(typeof sp.background === "object" ? sp.background : {}) })} />);
          const cell = cells[i] || {};
          const fill = cell.fill ?? sp.fill ?? (typeof data[i]?.fill === "string" ? data[i].fill : "#8884d8"); // recharts bars take the data item's fill
          const shapeProps = { ...r, radius: cell.radius ?? sp.radius, fill, stroke: cell.stroke ?? sp.stroke, strokeWidth: cell.strokeWidth ?? sp.strokeWidth, fillOpacity: cell.fillOpacity ?? sp.fillOpacity, className: cell.className, index: i, payload: data[i] };
          const active = sp.activeIndex != null && +sp.activeIndex === i && sp.activeBar != null;
          // negative bars: draw from the value end so per-corner radii stay on the outer end
          if (!vertical && r.height < 0) { shapeProps.y = r.y + r.height; shapeProps.height = -r.height; if (Array.isArray(shapeProps.radius)) { const [a, b, c, d] = shapeProps.radius; shapeProps.radius = [d, c, b, a]; } }
          if (vertical && r.width < 0) { shapeProps.x = r.x + r.width; shapeProps.width = -r.width; if (Array.isArray(shapeProps.radius)) { const [a, b, c, d] = shapeProps.radius; shapeProps.radius = [b, a, d, c]; } }
          if (sp.shape != null && !active) shapes.push(stripVNode(renderShape(sp.shape, shapeProps, Rectangle)));
          else shapes.push(active ? renderShape(sp.activeBar, strip(shapeProps), Rectangle) : <Rectangle {...strip(shapeProps)} />);
        }
        svg.push(<g class="recharts-layer recharts-bar">{bgs}<g class="recharts-layer recharts-bar-rectangles">{shapes}</g></g>);
        geo.push({ rects });
        for (const lv of s.kids.filter((k) => k[0] === LabelList)) {
          const lp = lv[1] || {};
          for (let i = 0; i < n; i++) {
            const r = rects[i]; if (!r) continue;
            const value = lp.dataKey != null ? getValue(data[i], lp.dataKey) : getValue(data[i], sp.dataKey);
            const at = rectLabelPos(lp.position || (vertical ? "right" : "top"), r.x, r.y, r.width, r.height, lp.offset ?? 5);
            html.push(labelText(lp, value, { index: i, payload: data[i], ...r }, at));
          }
        }
      } else {
        const pts = [], lowPts = [];
        for (let i = 0; i < n; i++) {
          if (s.hi[i] == null) { pts.push(null); lowPts.push(null); continue; }
          const c = cpos(i), v = val(s.hi[i]), v0 = s.p.stackId != null ? val(s.lo[i]) : base;
          pts.push(vertical ? [v, c] : [c, v]);
          if (s.kind === "area") lowPts.push(vertical ? [v0, c] : [c, v0]);
        }
        const type = sp.type || "linear";
        const connect = on(sp.connectNulls);
        const ax = vertical ? 1 : 0;
        const segs = (connect ? [pts.filter(Boolean)] : segments(pts)).map((sg) => decimate(sg, ax));
        const stroke = sp.stroke ?? "#3182bd";
        if (s.kind === "area") {
          const fill = sp.fill ?? "#3182bd";
          let d = "", dl = "";
          if (connect) { const t = pts.filter(Boolean), b = lowPts.filter(Boolean); d = areaPath(type, t, b, vertical); dl = curve(type, t, false, vertical); }
          else {
            let cur = [], curLow = [];
            const flush = () => { if (cur.length) { d += areaPath(type, cur, curLow, vertical); dl += curve(type, cur, false, vertical); } cur = []; curLow = []; };
            for (let i = 0; i < n; i++) { if (pts[i]) { cur.push(pts[i]); curLow.push(lowPts[i]); } else flush(); }
            flush();
          }
          svg.push(<g class="recharts-layer recharts-area">
            <path class="recharts-curve recharts-area-area" d={d} {...paint({ fill, fillOpacity: sp.fillOpacity ?? 0.6, stroke: "none" })} />
            {stroke !== "none" ? <path class="recharts-curve recharts-area-curve" d={dl} {...paint({ fill: "none", stroke, strokeWidth: sp.strokeWidth ?? 1, strokeDasharray: sp.strokeDasharray })} /> : null}
          </g>);
        } else {
          const d = segs.map((sg) => curve(type, sg, false, vertical)).join("");
          svg.push(<path class={"recharts-curve recharts-line-curve " + (sp.className || "")} d={d} {...paint({ fill: "none", stroke, strokeWidth: sp.strokeWidth ?? 1, strokeDasharray: sp.strokeDasharray })} />);
        }
        const dotSpec = sp.dot ?? (s.kind === "line" ? true : false);
        if (!off(dotSpec)) {
          const dots = [];
          for (let i = 0; i < n; i++) {
            if (!pts[i]) continue;
            const cell = cells[i] || {};
            dots.push(renderShape(dotSpec, { cx: pts[i][0], cy: pts[i][1], r: 3, fill: cell.fill ?? "#fff", stroke: cell.stroke ?? stroke, strokeWidth: sp.strokeWidth ?? 1, index: i, payload: data[i], value: s.hi[i], className: "recharts-line-dot" }, Dot));
          }
          svg.push(<g class="recharts-layer recharts-line-dots">{dots.map(stripVNode)}</g>);
        }
        geo.push({ pts, stroke, fill: sp.fill });
        for (const lv of s.kids.filter((k) => k[0] === LabelList)) {
          const lp = lv[1] || {}, off5 = lp.offset ?? 5;
          for (let i = 0; i < n; i++) {
            if (!pts[i]) continue;
            const value = lp.dataKey != null ? getValue(data[i], lp.dataKey) : getValue(data[i], sp.dataKey);
            const [x, y] = pts[i];
            const at = rectLabelPos(lp.position || "top", x, y, 0, 0, off5);
            html.push(labelText(lp, value, { index: i, payload: data[i], x, y }, at));
          }
        }
      }
    }

    // ── reference lines ──
    for (const rv of kids.filter((k) => k[0] === ReferenceLine)) {
      const rp = rv[1] || {};
      const rpaint = paint({ stroke: rp.stroke || "#ccc", strokeDasharray: rp.strokeDasharray, strokeWidth: rp.strokeWidth, className: "recharts-reference-line-line " + (rp.className || "") });
      if (rp.y != null && !vertical) { const y = val(+rp.y); svg.push(<line x1={String(left)} x2={String(right)} y1={String(y)} y2={String(y)} {...rpaint} />); }
      if (rp.x != null && vertical) { const x = val(+rp.x); svg.push(<line x1={String(x)} x2={String(x)} y1={String(top)} y2={String(bottom)} {...rpaint} />); }
    }

    // ── axes ──
    const axisTicks = (ax, isX) => {
      if (ax.hide) return;
      const isCat = ax === catA;
      let items = [];
      let labels, keep;
      if (isCat && n > 200 && typeof ax.interval !== "number") {
        // many categories: estimate one label size from a sample and keep every k-th from the end
        const sample = [0, n >> 1, n - 1].map((k) => fmt(ax, catValue(k), k));
        const size = isX ? Math.max(...sample.map((l) => String(l ?? "").length)) * 7 + 4 : 16;
        const spacing = Math.abs(cpos(1) - cpos(0)) || 1;
        const k = Math.max(1, Math.ceil((size + ax.minTickGap) / spacing));
        for (let i = n - 1; i >= 0; i -= k) items.unshift({ v: catValue(i), c: cpos(i), i });
        keep = items.map(() => true);
        labels = items.map((it) => fmt(ax, it.v, it.i));
      } else {
        if (isCat) for (let i = 0; i < n; i++) items.push({ v: catValue(i), c: cpos(i), i });
        else (ax.ticks || vTicks).forEach((t, i) => items.push({ v: t, c: val(t), i }));
        labels = items.map((it) => fmt(ax, it.v, it.i));
        const sizes = labels.map((l) => (isX ? String(l ?? "").length * 7 + 4 : 16));
        keep = isCat ? visibleTicks(items.map((it) => it.c), sizes, ax.interval, ax.minTickGap) : items.map(() => true);
      }
      const edge = isX ? (ax.orientation === "top" ? top : bottom) : (ax.orientation === "right" ? right : left);
      const dir = isX ? (ax.orientation === "top" ? -1 : 1) : (ax.orientation === "right" ? 1 : -1);
      const tl = [];
      if (ax.axisLine) tl.push(isX ? <line class="recharts-cartesian-axis-line" x1={String(left)} x2={String(right)} y1={String(edge)} y2={String(edge)} stroke={ax.stroke} fill="none" /> : <line class="recharts-cartesian-axis-line" x1={String(edge)} x2={String(edge)} y1={String(top)} y2={String(bottom)} stroke={ax.stroke} fill="none" />);
      const off = ax.tickSize + ax.tickMargin;
      items.forEach((it, k) => {
        if (!keep[k]) return;
        if (ax.tickLine) tl.push(isX ? <line class="recharts-cartesian-axis-tick-line" x1={String(it.c)} x2={String(it.c)} y1={String(edge)} y2={String(edge + dir * ax.tickSize)} stroke={ax.stroke} /> : <line class="recharts-cartesian-axis-tick-line" x1={String(edge)} x2={String(edge + dir * ax.tickSize)} y1={String(it.c)} y2={String(it.c)} stroke={ax.stroke} />);
        if (ax.tick === false || ax.tick === "false") return;
        const text = labels[k];
        if (text == null || text === "") return;
        const at = isX ? { x: it.c, y: edge + dir * off, anchor: "middle", vAnchor: dir > 0 ? "start" : "end" } : { x: edge + dir * off, y: it.c, anchor: dir > 0 ? "start" : "end", vAnchor: "middle" };
        html.push(<TextAt {...at} cls={"recharts-cartesian-axis-tick-value text-muted-foreground " + (ax.className || "")}>{String(text) + (ax.unit || "")}</TextAt>);
      });
      if (tl.length) svg.push(<g class={"recharts-cartesian-axis " + (isX ? "xAxis" : "yAxis")}>{tl}</g>);
    };
    axisTicks(xA, true);
    axisTicks(yA, false);

    // ── interaction ──
    const self = this;
    const hit = (x, y) => {
      if (x < left - 1 || x > right + 1 || y < top - 1 || y > bottom + 1 || !n) return null;
      const i = cat.index(vertical ? y : x);
      return { key: i, index: i };
    };
    const initial = (i) => {
      if (!(i >= 0 && i < n)) return null;
      const c = cpos(i);
      return { key: i, index: i, x: vertical ? left + PW / 2 : c, y: vertical ? c : top + PH / 3 };
    };
    const under = (h, tp) => {
      const cp = cursorProps(tp);
      if (!cp) return null;
      const i = h.index;
      if (hasBar) {
        const r = vertical ? { x: left, y: cat(i), width: PW, height: bandSize } : { x: cat(i), y: top, width: bandSize, height: PH };
        return <Rectangle {...r} fill="#ccc" {...cp} className={"recharts-tooltip-cursor " + (cp.className || "")} />;
      }
      const c = cpos(i);
      return <path class={"recharts-curve recharts-tooltip-cursor " + (cp.className || "")} d={vertical ? `M${left},${c}H${right}` : `M${c},${top}V${bottom}`} {...paint({ stroke: "#ccc", strokeWidth: 1, fill: "none", ...cp, className: undefined })} />;
    };
    const over = (h) => {
      const out = [];
      series.forEach((s, k) => {
        const g = geo[k];
        if (!g || !g.pts || off(s.p.activeDot)) return;
        const pt = g.pts[h.index];
        if (!pt) return;
        out.push(stripVNode(renderShape(s.p.activeDot ?? true, { cx: pt[0], cy: pt[1], r: 4, fill: g.stroke !== "none" ? g.stroke : g.fill, stroke: "#fff", strokeWidth: 2, index: h.index, className: "recharts-active-dot" }, Dot)));
      });
      return out;
    };
    const tooltip = (h) => {
      const i = h.index, d = data[i];
      const payload = [];
      series.forEach((s) => {
        const sp = s.p;
        if (on(sp.hide) || sp.tooltipType === "none") return;
        const value = getValue(d, sp.dataKey);
        if (value == null) return;
        const cells = s.kids.filter((k) => k[0] === Cell);
        const cellFill = cells[i]?.[1]?.fill;
        const color = s.kind === "bar" ? (cellFill ?? sp.fill) : s.kind === "line" ? sp.stroke : (sp.stroke && sp.stroke !== "none" ? sp.stroke : sp.fill);
        payload.push({ dataKey: sp.dataKey, name: sp.name ?? sp.dataKey, value, color, fill: cellFill ?? sp.fill, stroke: sp.stroke, unit: sp.unit, payload: d, type: sp.tooltipType });
      });
      return { payload, label: catValue(i) };
    };
    const legendPayload = series.filter((s) => s.p.legendType !== "none").map((s) => ({ value: s.p.name ?? s.p.dataKey, dataKey: s.p.dataKey, color: legendColor(s), type: s.p.legendType || (s.kind === "line" ? "line" : "rect"), inactive: on(s.p.hide), payload: s.p }));
    return { svg, html, hit, initial, under, over, tooltip, legend: legendPayload, margin: mg };
  }
}

/** Drop object props (payload …) that Sciter can't put on a DOM element. */
function strip(p) {
  const out = {};
  for (const k in p) { const v = p[k]; if (k === "payload" || k === "index" || k === "value" || (v != null && typeof v === "object" && !Array.isArray(v)) || typeof v === "function") continue; out[k] = v; }
  return out;
}
function stripVNode(v) {
  if (!Array.isArray(v) || typeof v[0] !== "function") return v;
  return JSX(v[0], strip(v[1] || {}), v[2] || []);
}

export class BarChart extends CartesianChart { defaultKind = "bar"; }
export class LineChart extends CartesianChart { defaultKind = "line"; }
export class AreaChart extends CartesianChart { defaultKind = "area"; }
export class ComposedChart extends CartesianChart { defaultKind = "line"; }
