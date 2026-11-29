// @name chart-scale
// @description Scales, nice ticks, curve and arc path generators for the SciterCN SVG charts.
// Pure math (no DOM): the pieces of d3-scale / d3-shape / recharts that the chart components need.
// Angles follow recharts: degrees, 0 = 3 o'clock, positive = counter-clockwise.

// ── numbers ─────────────────────────────────────────────────────────────────────────────────────────
const f = (n) => n.toFixed(1); // path numbers: toFixed is ~4x faster than round+toString in QuickJS

/** recharts' getFormatStep: a "nice" step for a rough step. */
function formatStep(rough, correction) {
  if (rough <= 0) return 1;
  const digits = Math.floor(Math.log10(rough)) + 1;
  const scale = Math.pow(10, digits);
  const ratio = rough / scale;
  const unit = digits !== 1 ? 0.05 : 0.1;
  const amend = (Math.ceil(ratio / unit) + correction) * unit;
  return +(amend * scale).toPrecision(12);
}

/**
 * Nice ticks covering [min, max] with about `count` ticks (recharts getNiceTickValues).
 * Returns { ticks, domain: [lo, hi] }.
 */
export function niceTicks(min, max, count = 5, allowDecimals = true) {
  if (!isFinite(min) || !isFinite(max)) { min = 0; max = 1; }
  if (min === max) { if (min === 0) max = 1; else if (min > 0) min = 0; else max = 0; }
  if (min > max) [min, max] = [max, min];
  count = Math.max(2, count | 0);
  for (let correction = 0; correction < 50; correction++) {
    let step = formatStep((max - min) / (count - 1), correction);
    if (!allowDecimals) step = Math.max(1, Math.ceil(step));
    const lo = Math.floor(+(min / step).toFixed(9)) * step;
    const hi = Math.ceil(+(max / step).toFixed(9)) * step;
    const n = Math.round((hi - lo) / step) + 1;
    if (n <= count) {
      // pad to `count` ticks like recharts (extend above, or below when the top is fixed)
      let a = lo, b = hi;
      for (let k = n; k < count; k++) { if (min >= 0 && a === 0) b += step; else if (max <= 0 && b === 0) a -= step; else b += step; }
      const ticks = [];
      for (let v = a, i = 0; i < count; i++, v = +(a + i * step).toPrecision(12)) ticks.push(+v.toPrecision(12));
      return { ticks, domain: [ticks[0], ticks[ticks.length - 1]] };
    }
  }
  return { ticks: [min, max], domain: [min, max] };
}

/** Linear scale: domain → range. */
export function linear([d0, d1], [r0, r1]) {
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
  const s = (v) => r0 + (v - d0) * k;
  s.invert = (p) => (k === 0 ? d0 : d0 + (p - r0) / k);
  s.domain = [d0, d1]; s.range = [r0, r1];
  return s;
}

/** Band scale over n categories: s(i) = band start, s.bandwidth. */
export function band(n, [r0, r1], paddingInner = 0, paddingOuter = 0) {
  const step = (r1 - r0) / Math.max(1, n - paddingInner + paddingOuter * 2);
  const bw = step * (1 - paddingInner);
  const start = r0 + step * paddingOuter;
  const s = (i) => start + i * step;
  s.bandwidth = bw; s.step = step; s.n = n;
  s.index = (p) => Math.max(0, Math.min(n - 1, Math.floor((p - start) / step)));
  return s;
}

/** Point scale over n categories (lines/areas): s(i) = position. */
export function point(n, [r0, r1], padding = 0) {
  const step = n > 1 ? (r1 - r0) / (n - 1 + padding * 2) : 0;
  const start = n > 1 ? r0 + step * padding : (r0 + r1) / 2;
  const s = (i) => start + i * step;
  s.bandwidth = 0; s.step = step || (r1 - r0); s.n = n;
  s.index = (p) => (n <= 1 ? 0 : Math.max(0, Math.min(n - 1, Math.round((p - start) / step))));
  return s;
}

// ── curves (d3-shape equivalents) ──────────────────────────────────────────────────────────────────
// pts: array of [x, y]. Each returns path commands WITHOUT the leading "M" of the first point when
// `cont` is true (used to join an area's top and bottom).

// Paths are built as arrays and joined once: QuickJS string += is O(n) per step (O(n²) overall).
function linearPath(pts, cont) {
  const out = new Array(pts.length);
  for (let i = 0; i < pts.length; i++) out[i] = (i === 0 && !cont ? "M" : "L") + f(pts[i][0]) + "," + f(pts[i][1]);
  return out.join("");
}

function stepPath(pts, cont, t) {
  const d = [(cont ? "L" : "M") + f(pts[0][0]) + "," + f(pts[0][1])];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    if (t === 0) d.push("L" + f(x0) + "," + f(y1) + "L" + f(x1) + "," + f(y1));
    else if (t === 1) d.push("L" + f(x1) + "," + f(y0) + "L" + f(x1) + "," + f(y1));
    else { const xm = x0 + (x1 - x0) * t; d.push("L" + f(xm) + "," + f(y0) + "L" + f(xm) + "," + f(y1) + "L" + f(x1) + "," + f(y1)); }
  }
  return d.join("");
}

// d3 curveNatural: natural cubic spline through the points (per axis).
function controlPoints(x) {
  const n = x.length - 1, a = new Array(n), b = new Array(n), r = new Array(n);
  a[0] = 0; b[0] = 2; r[0] = x[0] + 2 * x[1];
  for (let i = 1; i < n - 1; ++i) { a[i] = 1; b[i] = 4; r[i] = 4 * x[i] + 2 * x[i + 1]; }
  a[n - 1] = 2; b[n - 1] = 7; r[n - 1] = 8 * x[n - 1] + x[n];
  for (let i = 1; i < n; ++i) { const m = a[i] / b[i - 1]; b[i] -= m; r[i] -= m * r[i - 1]; }
  a[n - 1] = r[n - 1] / b[n - 1];
  for (let i = n - 2; i >= 0; --i) a[i] = (r[i] - a[i + 1]) / b[i];
  b[n - 1] = (x[n] + a[n - 1]) / 2;
  for (let i = 0; i < n - 1; ++i) b[i] = 2 * x[i + 1] - a[i + 1];
  return [a, b];
}
function naturalPath(pts, cont) {
  const n = pts.length;
  if (n < 3) return linearPath(pts, cont);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const [ax, bx] = controlPoints(xs), [ay, by] = controlPoints(ys);
  const d = [(cont ? "L" : "M") + f(xs[0]) + "," + f(ys[0])];
  for (let i = 0; i < n - 1; i++) d.push("C" + f(ax[i]) + "," + f(ay[i]) + " " + f(bx[i]) + "," + f(by[i]) + " " + f(xs[i + 1]) + "," + f(ys[i + 1]));
  return d.join("");
}

// d3 curveMonotoneX (Steffen); when `vertical`, monotone in y (curveMonotoneY) by swapping axes.
function monotonePath(pts, cont, vertical) {
  const n = pts.length;
  if (n < 3) return linearPath(pts, cont);
  const P = vertical ? pts.map((p) => [p[1], p[0]]) : pts;
  const sign = (v) => (v < 0 ? -1 : 1);
  const t = new Array(n);
  const slope3 = (i) => {
    const [x0, y0] = P[i - 1], [x1, y1] = P[i], [x2, y2] = P[i + 1];
    const h0 = x1 - x0, h1 = x2 - x1, s0 = (y1 - y0) / (h0 || (h1 < 0 && -0)), s1 = (y2 - y1) / (h1 || (h0 < 0 && -0)), p = (s0 * h1 + s1 * h0) / (h0 + h1);
    return (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0;
  };
  for (let i = 1; i < n - 1; i++) t[i] = slope3(i);
  const slope2 = (i, tt) => { const h = P[i][0] - P[i - 1][0]; return h ? (3 * (P[i][1] - P[i - 1][1]) / h - tt) / 2 : tt; };
  t[0] = slope2(1, t[1]);
  t[n - 1] = slope2(n - 1, t[n - 2]);
  const pt = (x, y) => (vertical ? f(y) + "," + f(x) : f(x) + "," + f(y));
  const d = [(cont ? "L" : "M") + pt(P[0][0], P[0][1])];
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1], dx = (x1 - x0) / 3;
    d.push("C" + pt(x0 + dx, y0 + dx * t[i]) + " " + pt(x1 - dx, y1 - dx * t[i + 1]) + " " + pt(x1, y1));
  }
  return d.join("");
}

// d3 curveBasis (B-spline)
function basisPath(pts, cont) {
  const n = pts.length;
  if (n < 3) return linearPath(pts, cont);
  const d = [(cont ? "L" : "M") + f(pts[0][0]) + "," + f(pts[0][1])];
  let [x0, y0] = pts[0], [x1, y1] = pts[0];
  const bez = (x, y) => { d.push("C" + f((2 * x0 + x1) / 3) + "," + f((2 * y0 + y1) / 3) + " " + f((x0 + 2 * x1) / 3) + "," + f((y0 + 2 * y1) / 3) + " " + f((x0 + 4 * x1 + x) / 6) + "," + f((y0 + 4 * y1 + y) / 6)); };
  d.push("L" + f((5 * x0 + pts[1][0]) / 6) + "," + f((5 * y0 + pts[1][1]) / 6));
  [x1, y1] = pts[1];
  for (let i = 2; i < n; i++) { const [x, y] = pts[i]; bez(x, y); x0 = x1; y0 = y1; x1 = x; y1 = y; }
  bez(x1, y1); x0 = x1; y0 = y1;
  d.push("L" + f(x1) + "," + f(y1));
  return d.join("");
}

/** Path through points with a recharts curve type ("linear", "natural", "monotone", "step", …). */
export function curve(type, pts, cont = false, vertical = false) {
  if (!pts.length) return "";
  switch (type) {
    case "natural": return naturalPath(pts, cont);
    case "monotone": case "monotoneX": return monotonePath(pts, cont, vertical);
    case "monotoneY": return monotonePath(pts, cont, true);
    case "step": return stepPath(pts, cont, 0.5);
    case "stepBefore": return stepPath(pts, cont, 0);
    case "stepAfter": return stepPath(pts, cont, 1);
    case "basis": return basisPath(pts, cont);
    default: return linearPath(pts, cont);
  }
}

/** Split points into runs without gaps (null y) — recharts connectNulls=false. */
export function segments(pts) {
  const out = [];
  let cur = [];
  for (const p of pts) { if (p == null) { if (cur.length) out.push(cur); cur = []; } else cur.push(p); }
  if (cur.length) out.push(cur);
  return out;
}

/**
 * Pixel-column decimation for dense series (more points than pixels): per 1px column keep the
 * first, min, max and last point, so the drawn line is visually identical with far fewer points.
 * `axis` 0 buckets by x (normal), 1 by y (vertical layout).
 */
export function decimate(pts, axis = 0) {
  if (pts.length < 600) return pts;
  const v = 1 - axis, out = [];
  let col = null, first, last, mn, mx;
  const flush = () => {
    if (!first) return;
    const seq = [first, mn, mx, last].filter((p, i, a) => a.indexOf(p) === i).sort((a, b) => a[axis] - b[axis]);
    for (const p of seq) out.push(p);
  };
  for (const p of pts) {
    const c = Math.round(p[axis]);
    if (c !== col) { flush(); col = c; first = last = mn = mx = p; continue; }
    last = p;
    if (p[v] < mn[v]) mn = p;
    if (p[v] > mx[v]) mx = p;
  }
  flush();
  return out;
}

/** Area between `top` and `bottom` point lists (same length), both drawn with `type`. */
export function areaPath(type, top, bottom, vertical = false) {
  if (!top.length) return "";
  return curve(type, top, false, vertical) + curve(type, bottom.slice().reverse(), true, vertical) + "Z";
}

// ── rectangles ─────────────────────────────────────────────────────────────────────────────────────

/** Rect path with per-corner radius r = n | [tl, tr, br, bl]. Height/width may be negative. */
export function rectPath(x, y, w, h, r) {
  if (w < 0) { x += w; w = -w; }
  if (h < 0) { y += h; h = -h; }
  let [tl, tr, br, bl] = Array.isArray(r) ? [r[0] || 0, r[1] || 0, r[2] || 0, r[3] || 0] : [r || 0, r || 0, r || 0, r || 0];
  const m = Math.min(w, h) / 2;
  tl = Math.min(tl, m); tr = Math.min(tr, m); br = Math.min(br, m); bl = Math.min(bl, m);
  if (!(tl || tr || br || bl)) return `M${f(x)},${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
  return `M${f(x + tl)},${f(y)}H${f(x + w - tr)}` + (tr ? `A${f(tr)},${f(tr)} 0 0 1 ${f(x + w)},${f(y + tr)}` : "") +
    `V${f(y + h - br)}` + (br ? `A${f(br)},${f(br)} 0 0 1 ${f(x + w - br)},${f(y + h)}` : "") +
    `H${f(x + bl)}` + (bl ? `A${f(bl)},${f(bl)} 0 0 1 ${f(x)},${f(y + h - bl)}` : "") +
    `V${f(y + tl)}` + (tl ? `A${f(tl)},${f(tl)} 0 0 1 ${f(x + tl)},${f(y)}` : "") + "Z";
}

// ── polar ──────────────────────────────────────────────────────────────────────────────────────────
const RAD = Math.PI / 180;

/** Point at `angle` degrees (0 = 3 o'clock, counter-clockwise) and radius r. */
export function polar(cx, cy, r, angle) {
  return [cx + Math.cos(-angle * RAD) * r, cy + Math.sin(-angle * RAD) * r];
}

/** Angle (recharts convention, 0..360) and radius of a point relative to the centre. */
export function toPolar(cx, cy, x, y) {
  const r = Math.hypot(x - cx, y - cy);
  let a = Math.atan2(cy - y, x - cx) / RAD;
  if (a < 0) a += 360;
  return { r, angle: a };
}

/** Is `angle` inside the sweep from a0 to a1 (either direction)? */
export function inSweep(angle, a0, a1) {
  const lo = Math.min(a0, a1), hi = Math.max(a0, a1);
  if (hi - lo >= 360) return true;
  for (let k = -2; k <= 2; k++) { const a = angle + k * 360; if (a >= lo && a <= hi) return true; }
  return false;
}

/**
 * Annular sector path (recharts Sector): angles in degrees from a0 to a1, optional corner radius.
 */
export function sectorPath(cx, cy, r0, r1, a0, a1, cornerRadius = 0) {
  const sweep = a1 - a0;
  if (Math.abs(sweep) >= 359.999) {
    // full ring: two half arcs (outer), then inner reversed
    const [ox, oy] = polar(cx, cy, r1, a0), [mx, my] = polar(cx, cy, r1, a0 + 180);
    let d = `M${f(ox)},${f(oy)}A${f(r1)},${f(r1)} 0 1 0 ${f(mx)},${f(my)}A${f(r1)},${f(r1)} 0 1 0 ${f(ox)},${f(oy)}Z`;
    if (r0 > 0) {
      const [ix, iy] = polar(cx, cy, r0, a0), [nx, ny] = polar(cx, cy, r0, a0 + 180);
      d += `M${f(ix)},${f(iy)}A${f(r0)},${f(r0)} 0 1 1 ${f(nx)},${f(ny)}A${f(r0)},${f(r0)} 0 1 1 ${f(ix)},${f(iy)}Z`;
    }
    return d;
  }
  const dir = sweep >= 0 ? 1 : -1;            // +1: counter-clockwise on screen
  const large = Math.abs(sweep) > 180 ? 1 : 0;
  const sOuter = dir > 0 ? 0 : 1, sInner = dir > 0 ? 1 : 0; // SVG sweep flags (y down)
  const cr = Math.min(cornerRadius || 0, (r1 - r0) / 2);
  if (cr > 0) {
    const tO = Math.asin(Math.min(1, cr / (r1 - cr))) / RAD, tI = r0 > 0 ? Math.asin(Math.min(1, cr / (r0 + cr))) / RAD : 90;
    if (Math.abs(sweep) > 2 * Math.max(tO, r0 > 0 ? tI : 0)) {
      const dO = (r1 - cr) * Math.cos(tO * RAD), dI = r0 > 0 ? (r0 + cr) * Math.cos(tI * RAD) : 0;
      const p = (r, a) => { const [x, y] = polar(cx, cy, r, a); return f(x) + "," + f(y); };
      const c = `A${f(cr)},${f(cr)} 0 0 ${sOuter} `;
      const lgO = Math.abs(sweep) - 2 * tO > 180 ? 1 : 0;
      let d = `M${p(dO, a0)}${c}${p(r1, a0 + dir * tO)}A${f(r1)},${f(r1)} 0 ${lgO} ${sOuter} ${p(r1, a1 - dir * tO)}${c}${p(dO, a1)}`;
      if (r0 > 0) {
        const lgI = Math.abs(sweep) - 2 * tI > 180 ? 1 : 0;
        d += `L${p(dI, a1)}${c}${p(r0, a1 - dir * tI)}A${f(r0)},${f(r0)} 0 ${lgI} ${sInner} ${p(r0, a0 + dir * tI)}${c}${p(dI, a0)}Z`;
      } else d += `L${f(cx)},${f(cy)}Z`;
      return d;
    }
  }
  const [x0, y0] = polar(cx, cy, r1, a0), [x1, y1] = polar(cx, cy, r1, a1);
  let d = `M${f(x0)},${f(y0)}A${f(r1)},${f(r1)} 0 ${large} ${sOuter} ${f(x1)},${f(y1)}`;
  if (r0 > 0) {
    const [x2, y2] = polar(cx, cy, r0, a1), [x3, y3] = polar(cx, cy, r0, a0);
    d += `L${f(x2)},${f(y2)}A${f(r0)},${f(r0)} 0 ${large} ${sInner} ${f(x3)},${f(y3)}Z`;
  } else d += `L${f(cx)},${f(cy)}Z`;
  return d;
}

/** Resolve "50%" / number against a total. */
export function percent(v, total, dflt = 0) {
  if (v == null || v === "") return dflt;
  if (typeof v === "number") return v;
  const s = String(v).trim();
  if (s.endsWith("%")) return (parseFloat(s) / 100) * total;
  const n = parseFloat(s);
  return isNaN(n) ? dflt : n;
}

/** Margin object with defaults: { top, right, bottom, left }. */
export function margins(m, d = 5) {
  return { top: m?.top ?? d, right: m?.right ?? d, bottom: m?.bottom ?? d, left: m?.left ?? d };
}
