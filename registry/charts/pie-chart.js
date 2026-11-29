// @name pie-chart
// @title Pie Chart
// @description PieChart with Pie (pie/donut, padding, corner radius, labels, active slice), Cell, Label and LabelList, rendered to inline SVG.
// @status sciter
// @notes recharts API. Label content functions may return SVG <text>/<tspan> (converted to positioned HTML) or HTML. No animations.
// Sciter: slices are SVG paths; hover hit-tests the pointer angle/radius against the slices.
import {
  ChartBase, Pie, Cell, Label, LabelList, Sector, getValue, paint, renderShape, kidsOf, propsOf,
  labelText, polarLabel, svgTextToHtml, TextAt,
} from "@/components/charts/chart-core.js";
import { polar, toPolar, inSweep, percent, margins } from "@/lib/chart-scale.js";

export { Pie, Cell, Label, LabelList, Sector, Tooltip, Legend } from "@/components/charts/chart-core.js";

const noStroke = (v) => v === "0" || v === 0 || v === "none" || v === "transparent";
const on = (v) => v === "" || v === true || (v != null && v !== false && v !== "false");

export class PieChart extends ChartBase {
  compute(W, H, legend) {
    const p = this.props;
    const mg = margins(p.margin);
    let top = mg.top, bottom = H - mg.bottom;
    if (legend) { if (legend.align === "top") top += legend.height; else bottom -= legend.height; }
    const left = mg.left, right = W - mg.right;
    const PW = Math.max(1, right - left), PH = Math.max(1, bottom - top);
    const maxR = Math.min(PW, PH) / 2;
    const svg = [], html = [];
    const pies = this.findAll(Pie).map((v, pi) => {
      const pp = propsOf(v);
      const data = pp.data || p.data || [];
      const cx = left + percent(pp.cx ?? "50%", PW), cy = top + percent(pp.cy ?? "50%", PH);
      const r0 = percent(pp.innerRadius ?? 0, maxR), r1 = percent(pp.outerRadius ?? "80%", maxR);
      const a0 = +(pp.startAngle ?? 0), a1 = +(pp.endAngle ?? 360);
      const dir = Math.sign(a1 - a0) || 1, pad = +(pp.paddingAngle ?? 0), minAngle = +(pp.minAngle ?? 0);
      const values = data.map((d) => Math.max(0, +getValue(d, pp.dataKey ?? "value") || 0));
      const total = values.reduce((a, b) => a + b, 0);
      const nonZero = values.filter((v) => v > 0).length;
      const real = Math.abs(a1 - a0) - (Math.abs(a1 - a0) >= 360 ? nonZero : nonZero - 1) * pad;
      const cells = kidsOf(v).filter((k) => k[0] === Cell).map((k) => k[1] || {});
      let a = a0;
      const slices = data.map((d, i) => {
        const val = values[i];
        let sweep = total ? Math.max(val > 0 ? minAngle : 0, (val / total) * real) : 0;
        const s = { i, d, value: val, start: a, end: a + dir * sweep, cx, cy, r0, r1, percent: total ? val / total : 0 };
        s.mid = (s.start + s.end) / 2;
        s.fill = cells[i]?.fill ?? d.fill ?? pp.fill ?? "#808080";
        s.name = getValue(d, pp.nameKey ?? "name", i);
        if (val > 0) a = s.end + dir * pad;
        return s;
      });
      return { v, pp, pi, data, slices, cx, cy, r0, r1, a0, a1 };
    });

    const self = this;
    const sliceProps = (pie, s, extra = {}) => ({
      cx: s.cx, cy: s.cy, innerRadius: s.r0, outerRadius: s.r1, startAngle: s.start, endAngle: s.end,
      cornerRadius: pie.pp.cornerRadius, fill: s.fill, stroke: noStroke(pie.pp.stroke) ? "none" : (pie.pp.stroke ?? "#fff"), strokeWidth: pie.pp.strokeWidth ?? 1,
      className: pie.pp.className, ...extra,
    });
    const activeOf = (pie, h) => {
      if (pie.pp.activeShape == null) return null;
      if (h && h.pie === pie.pi) return h.index;
      return pie.pp.activeIndex != null ? +pie.pp.activeIndex : null;
    };
    const drawPie = (pie, h) => {
      const act = activeOf(pie, h);
      const out = [];
      for (const s of pie.slices) {
        if (!s.value) continue;
        const sp = sliceProps(pie, s);
        if (typeof pie.pp.shape === "function") out.push(renderShape(pie.pp.shape, { ...sp, payload: s.d, value: s.value, percent: s.percent, index: s.i, midAngle: s.mid }, Sector));
        else if (act === s.i) out.push(renderShape(pie.pp.activeShape, { ...sp, payload: s.d, value: s.value, percent: s.percent, index: s.i, midAngle: s.mid }, Sector));
        else out.push(<Sector {...sp} />);
      }
      return <g class="recharts-layer recharts-pie">{out}</g>;
    };

    for (const pie of pies) {
      // labels outside the slices + label lines
      if (pie.pp.label != null && pie.pp.label !== false) {
        const lines = [];
        for (const s of pie.slices) {
          if (!s.value) continue;
          const offR = 20, [x, y] = polar(s.cx, s.cy, s.r1 + offR, s.mid), [lx, ly] = polar(s.cx, s.cy, s.r1, s.mid);
          const cos = Math.cos(-s.mid * Math.PI / 180);
          const anchor = cos > 0.1 ? "start" : cos < -0.1 ? "end" : "middle";
          if (pie.pp.labelLine !== false) lines.push(<path class="recharts-pie-label-line" d={`M${lx},${ly}L${x},${y}`} {...paint({ stroke: s.fill, fill: "none" })} />);
          const info = { cx: s.cx, cy: s.cy, x, y, midAngle: s.mid, innerRadius: s.r0, outerRadius: s.r1, percent: s.percent, value: s.value, name: s.name, payload: s.d, index: s.i, fill: s.fill, textAnchor: anchor === "start" ? "start" : anchor === "end" ? "end" : "middle" };
          if (typeof pie.pp.label === "function") { const r = pie.pp.label(info); html.push(typeof r === "string" || typeof r === "number" ? <TextAt x={x} y={y} anchor={anchor} cls="recharts-pie-label-text text-foreground">{String(r)}</TextAt> : svgTextToHtml(r)); }
          else html.push(<TextAt x={x} y={y} anchor={anchor} cls="recharts-pie-label-text text-foreground">{String(s.value)}</TextAt>);
        }
        svg.push(<g class="recharts-pie-labels">{lines}</g>);
      }
      for (const lv of kidsOf(pie.v).filter((k) => k[0] === LabelList)) {
        const lp = lv[1] || {};
        for (const s of pie.slices) {
          if (!s.value) continue;
          const outside = lp.position === "outside";
          const [x, y] = polar(s.cx, s.cy, outside ? s.r1 + (lp.offset ?? 12) : (s.r0 + s.r1) / 2, s.mid);
          const value = lp.dataKey != null ? getValue(s.d, lp.dataKey) : s.value;
          html.push(labelText(lp, value, { index: s.i, payload: s.d }, { x, y, anchor: "middle", vAnchor: "middle" }));
        }
      }
      for (const lv of kidsOf(pie.v).filter((k) => k[0] === Label)) html.push(polarLabel(lv, { cx: pie.cx, cy: pie.cy, innerRadius: pie.r0, outerRadius: pie.r1, startAngle: pie.a0, endAngle: pie.a1 }));
    }

    const hasActive = pies.some((pie) => pie.pp.activeShape != null);
    if (!hasActive) for (const pie of pies) svg.unshift(drawPie(pie, null));

    const hit = (x, y) => {
      for (let k = pies.length - 1; k >= 0; k--) {
        const pie = pies[k];
        const { r, angle } = toPolar(pie.cx, pie.cy, x, y);
        for (const s of pie.slices) if (s.value && r >= s.r0 && r <= s.r1 + 0.5 && inSweep(angle, s.start, s.end)) return { key: k + ":" + s.i, pie: k, index: s.i };
      }
      return null;
    };
    const initial = (i) => { const pie = pies[0], s = pie?.slices[i]; if (!s) return null; const [x, y] = polar(s.cx, s.cy, (s.r0 + s.r1) / 2, s.mid); return { key: "0:" + i, pie: 0, index: i, x, y }; };
    // pies with an active shape are drawn in the hover layer so the active slice follows the pointer
    const under = (h) => (hasActive ? pies.map((pie) => drawPie(pie, h)) : null);
    const tooltip = (h) => {
      const pie = pies[h.pie], s = pie?.slices[h.index];
      if (!s) return null;
      return { payload: [{ name: s.name, value: s.value, dataKey: pie.pp.dataKey ?? "value", color: s.fill, fill: s.fill, payload: { ...s.d, fill: s.fill }, type: pie.pp.tooltipType }], label: "" };
    };
    const legendPayload = pies.length ? pies[0].slices.map((s) => ({ value: s.name, color: s.fill, type: "rect", dataKey: pies[0].pp.dataKey ?? "value", payload: { ...s.d, fill: s.fill } })) : [];
    return { svg, html, hit, initial, under, tooltip, legend: legendPayload, margin: mg, alwaysUnder: hasActive };
  }
}
