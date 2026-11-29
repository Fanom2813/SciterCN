// @name toast-store
// @description Toast queue (add / update / dismiss / promise) and the stacking engine shared by Sonner and Toast.
// SciterCN toast store. A store is a plain observable list; the toaster components subscribe to it and
// lay the toasts out with stackToasts() (collapsed pile, expanded list on hover), so both Sonner and the
// Base UI style Toast share the queue, timers and animation logic.

/**
 * createToastStore() → { toasts, subscribe(fn), add(t), update(id, patch), dismiss(id?), remove(id) }
 * A toast is a plain object: { id, type, title, description, duration, … } plus internal flags
 * (dismissed). add() with an existing id updates that toast (sonner semantics).
 */
export function createToastStore() {
  let toasts = [];
  let seq = 0;
  const subs = new Set();
  const emit = () => { for (const fn of [...subs]) { try { fn(toasts); } catch (e) { console.error(e); } } };
  const store = {
    get toasts() { return toasts; },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    add(t = {}) {
      const id = t.id ?? `toast-${++seq}`;
      const i = toasts.findIndex((x) => x.id === id);
      if (i >= 0) { toasts = toasts.map((x) => (x.id === id ? { ...x, ...t, id, dismissed: false, rev: (x.rev || 0) + 1 } : x)); }
      else toasts = [{ ...t, id, createdAt: Date.now(), rev: 0 }, ...toasts];
      emit();
      return id;
    },
    update(id, patch) {
      if (!toasts.some((x) => x.id === id)) return;
      toasts = toasts.map((x) => (x.id === id ? { ...x, ...patch, rev: (x.rev || 0) + 1 } : x));
      emit();
    },
    /** Start the exit of one toast (or all). The toaster removes it after its exit animation. */
    dismiss(id) {
      let hit = false;
      toasts = toasts.map((x) => { if ((id == null || x.id === id) && !x.dismissed) { hit = true; return { ...x, dismissed: true }; } return x; });
      if (hit) emit();
    },
    remove(id) {
      const t = toasts.find((x) => x.id === id);
      if (!t) return;
      toasts = toasts.filter((x) => x.id !== id);
      emit();
    },
    /**
     * Track a promise: shows `loading`, then `success(value)` / `error(err)` (strings, objects or functions).
     * Returns { id, unwrap() }.
     */
    promise(p, opts = {}, base = {}) {
      const id = store.add({ ...base, type: "loading", ...asToast(opts.loading, undefined), duration: Infinity });
      const prom = typeof p === "function" ? p() : p;
      const done = (kind, v) => {
        const out = opts[kind];
        if (out === undefined) { store.dismiss(id); return; }
        const t = asToast(typeof out === "function" ? out(v) : out, undefined);
        store.update(id, { type: kind, duration: undefined, ...t, startedAt: Date.now() });
      };
      const r = Promise.resolve(prom).then((v) => { done("success", v); return v; }, (e) => { done("error", e); throw e; })
        .finally(() => opts.finally?.());
      r.catch(() => {});
      return { id, unwrap: () => r };
    },
  };
  return store;
}

/** Normalise "text" | { title, description, … } into toast fields. */
function asToast(v, fallbackKey = "title") {
  if (v == null) return {};
  if (typeof v === "string" || typeof v === "number" || Array.isArray(v)) return { [fallbackKey || "title"]: v };
  if (typeof v === "object" && ("title" in v || "description" in v || "message" in v)) return { ...v, title: v.title ?? v.message };
  return { title: v };
}

// ── Timers ──────────────────────────────────────────────────────────────────────────────────────────

/**
 * Auto-dismiss timers that pause while the toaster is hovered (or the window is inactive).
 * timers.sync(toasts, defaultDuration) starts timers for new toasts; pause()/resume().
 */
export function createToastTimers(onExpire) {
  const timers = new Map(); // id → { remaining, started, handle, rev }
  let paused = false;
  function start(id, t) {
    t.started = Date.now();
    t.handle = setTimeout(() => { timers.delete(id); onExpire(id); }, Math.max(0, t.remaining));
  }
  return {
    sync(toasts, defaultDuration) {
      const live = new Set();
      for (const toast of toasts) {
        if (toast.dismissed) continue;
        live.add(toast.id);
        const dur = toast.duration ?? toast.timeout ?? defaultDuration;
        const cur = timers.get(toast.id);
        if (cur && cur.rev === toast.rev) continue;
        if (cur) clearTimeout(cur.handle);
        if (!isFinite(dur) || dur <= 0 || toast.type === "loading") { timers.delete(toast.id); continue; }
        const t = { remaining: dur, rev: toast.rev };
        timers.set(toast.id, t);
        if (!paused) start(toast.id, t);
      }
      for (const [id, t] of timers) if (!live.has(id)) { clearTimeout(t.handle); timers.delete(id); }
    },
    pause() {
      if (paused) return;
      paused = true;
      for (const t of timers.values()) { clearTimeout(t.handle); t.remaining -= Date.now() - t.started; }
    },
    resume() {
      if (!paused) return;
      paused = false;
      for (const [id, t] of timers) start(id, t);
    },
    clear() { for (const t of timers.values()) clearTimeout(t.handle); timers.clear(); },
  };
}

// ── Stacking ────────────────────────────────────────────────────────────────────────────────────────

/**
 * Lay out toast elements (front first) inside their absolutely positioned list.
 * opts: { expanded, gap, peek (collapsed lift per toast), scaleStep, visible, bottom (true = stack grows up),
 *         behindHeight: "front" (collapsed toasts take the front toast's height) }
 * Sets transform/opacity/height on each element and returns the height the list needs.
 * Natural heights are measured with the forced height removed.
 */
export function stackToasts(els, opts) {
  const { expanded, gap = 14, peek = gap, scaleStep = 0.05, visible = 3, bottom = true, compensate = false } = opts;
  const lift = bottom ? -1 : 1;
  const heights = els.map((el) => naturalHeight(el));
  const frontH = heights[0] || 0;
  let offset = 0, total = 0;
  els.forEach((el, i) => {
    const h = heights[i];
    const removed = el.hasAttribute("data-removed");
    const mounted = el.hasAttribute("data-mounted");
    let y, s = 1, o = 1, height = h;
    if (expanded) {
      y = lift * offset;
    } else {
      s = Math.max(0, 1 - i * scaleStep);
      // compensate: keep the scaled toast's far edge `peek` px beyond the one in front (Base UI style)
      y = lift * (peek * i + (compensate ? (1 - s) * frontH : 0));
      if (i > 0) height = frontH;
    }
    if (i >= visible) o = 0;
    if (!mounted) { y = bottom ? h : -h; o = 0; s = 1; }
    if (removed) { o = 0; if (i === 0 || !expanded) y = (bottom ? 1 : -1) * Math.max(h, 40) * 0.6; }
    el.style.transform = `translate(0px, ${Math.round(y)}px) scale(${s.toFixed(3)}, ${s.toFixed(3)})`;
    el.style.opacity = String(o);
    el.style.height = `${Math.round(height)}px`;
    el.style.zIndex = String(1000 - i);
    el.setAttribute("data-index", String(i));
    if (i === 0) el.setAttribute("data-front", ""); else el.removeAttribute("data-front");
    if (expanded) el.setAttribute("data-expanded", ""); else el.removeAttribute("data-expanded");
    if (!expanded && i > 0) el.setAttribute("data-behind", ""); else el.removeAttribute("data-behind");
    el.classList.toggle("sc-restyle"); el.classList.toggle("sc-restyle"); // data-* alone does not restyle
    if (!removed) { offset += h + gap; if (i < visible) total = expanded ? offset - gap : frontH; }
  });
  return total;
}

/** Natural (content) height of a toast element, ignoring the height the stack forced on it. */
function naturalHeight(el) {
  const forced = el.style.height;
  if (!forced) return el.getBoundingClientRect().height;
  el.style.height = "";
  const h = el.getBoundingClientRect().height;
  el.style.height = forced;
  return h;
}

// ── Viewport pinning ────────────────────────────────────────────────────────────────────────────────

/**
 * Sciter: a position:fixed element moves with the document when <html> itself scrolls (it is fixed to the
 * document's initial view, not to the window). pinToViewport(el, edge) cancels the scroll offset with a
 * margin so the toaster stays on screen. edge: "top" | "bottom". Returns unpin(); unpin.apply() re-syncs.
 */
export function pinToViewport(el, edge = "bottom") {
  const root = document.documentElement;
  const apply = () => {
    const st = root.scrollTop || 0;
    el.style.marginTop = edge === "top" ? `${st}px` : "";
    el.style.marginBottom = edge === "bottom" ? `${-st}px` : "";
  };
  root.on("scroll", apply);
  apply();
  // programmatic scrolling (scrollIntoView) posts no scroll event: callers re-apply on each layout
  const unpin = () => { root.off(apply); el.style.marginTop = ""; el.style.marginBottom = ""; };
  unpin.apply = apply;
  return unpin;
}
