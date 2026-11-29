// @name overlay-extra
// @description Extra overlay helpers: popups at a point (context menus), transition-based enter/exit for modal layers, drag to dismiss.
// Sciter: complements lib/primitives.js (openPopup/openLayer) for SciterCN's sheet, drawer, context menu
// and command components.

import { highlight, moveHighlight, popupHost } from "@/lib/primitives.js";

/**
 * Sciter does not re-resolve an element's style when only a data-* / aria-* attribute changes (it
 * picks the change up at the next unrelated restyle, e.g. a hover). A class change does restyle, so
 * toggle a marker class after attribute-only state changes.
 */
export function restyle(...els) {
  for (const e of els) if (e) { e.classList.toggle("sc-restyle"); e.classList.toggle("sc-restyle"); }
}

/**
 * After a popup window closes, Sciter leaves its element in the DOM as a child of the anchor, where
 * it still hit-tests (a cn-menu-translucent ::before covers nearby controls). Hide it. (Removing it
 * crashes Sciter when popups open and close in quick succession.)
 */
export function discardPopup(el) {
  if (el) try { el.style.display = "none"; } catch {}
}

/** Set or remove a boolean attribute and restyle. */
export function setFlag(el, name, on) {
  if (!el) return;
  if (on) el.setAttribute(name, ""); else el.removeAttribute(name);
  restyle(el);
}

/** primitives.highlight() + restyle of the previous and the new item. */
export function highlightItem(container, selector, item) {
  const prev = [...container.querySelectorAll(`${selector}[data-highlighted]`)];
  const r = highlight(container, selector, item);
  restyle(...prev, item);
  return r;
}

/** primitives.moveHighlight() + restyle. */
export function moveItem(container, selector, key, loop = true) {
  const prev = [...container.querySelectorAll(`${selector}[data-highlighted]`)];
  const r = moveHighlight(container, selector, key, loop);
  restyle(...prev, r);
  return r;
}

/**
 * Like openPopup() but places the popup's `popupAt` point (numpad 1..9, default 7 = top-left) at the
 * window coordinates x/y (e.g. evt.windowX/windowY of a right click). Returns { root, update, close, isOpen }.
 * opts: x, y, popupAt, onClose, animation, animationDuration, side (for data-side, default "right").
 */
export function openPopupAt(anchor, vnode, opts = {}) {
  const { x = 0, y = 0, popupAt = 7, onClose } = opts;
  const el = Element.create(vnode);
  el.setAttribute("data-side", opts.side || "right");
  el.setAttribute("data-align", "start");
  el.setAttribute("data-open", "");
  const host = popupHost(el); // room for ring/shadow; resets inherited text styles
  const win = anchor.popup(host, { popupAt, x: Math.round(x), y: Math.round(y), animationType: opts.animation ?? "blend", animationDuration: opts.animationDuration ?? 120 });
  let closed = false;
  const handle = {
    root: el,
    get isOpen() { return !closed; },
    update(next) { if (!closed) el.patch(next); },
    close() { if (!closed) { try { win?.close(); } catch {} } finish(); },
  };
  function finish() {
    if (closed) return;
    closed = true;
    discardPopup(host);
    anchor.off(onDismissed);
    onClose?.();
  }
  function onDismissed(evt) { if (evt.target === anchor || evt.source === host || evt.source === el) finish(); }
  anchor.on("popupdismissed", onDismissed);
  win?.on?.("close", finish);
  return handle;
}

/**
 * Base UI style transitions for content inside a modal layer: elements marked [data-transition]
 * render with data-starting-style, which is removed on the next frame so CSS transitions run
 * (e.g. `data-starting-style:opacity-0`).
 */
export function runStartingStyle(host) {
  const els = [...host.querySelectorAll("[data-transition]")];
  for (const e of els) e.setAttribute("data-starting-style", "");
  restyle(...els);
  // lay out once with the starting style, then transition away from it
  host.timer(16, () => { for (const e of els) e.removeAttribute("data-starting-style"); restyle(...els); });
}

/**
 * Close a layer after an exit transition: sets data-ending-style on [data-transition] elements,
 * waits `ms`, then closes the layer.
 */
export function closeWithEndingStyle(layer, ms = 200) {
  if (layer.__ending) return;
  layer.__ending = true;
  const host = layer.host;
  host.setAttribute("inert", "");
  const els = [...host.querySelectorAll("[data-transition]")];
  for (const e of els) e.setAttribute("data-ending-style", "");
  restyle(...els);
  host.timer(ms, () => layer.close());
}

/**
 * Drag to dismiss (drawers): pressing on `handleEl` and dragging moves `panel` along the axis of
 * `direction` ("bottom" | "top" | "left" | "right"); releasing past `threshold` (fraction of the
 * panel size) calls onDismiss(), otherwise the panel snaps back.
 */
export function dragToDismiss(panel, direction, onDismiss, threshold = 0.3) {
  const vertical = direction === "bottom" || direction === "top";
  const sign = direction === "bottom" || direction === "right" ? 1 : -1;
  let start = null, delta = 0;
  const pos = (evt) => (vertical ? evt.screenY ?? evt.windowY ?? evt.clientY : evt.screenX ?? evt.windowX ?? evt.clientX);
  const apply = () => { panel.style.transform = vertical ? `translate(0, ${delta}px)` : `translate(${delta}px, 0)`; };
  panel.on("mousedown", (evt) => {
    if (evt.button !== undefined && evt.button !== 0) return;
    const t = evt.target;
    // do not hijack interactive controls or text inputs
    if (t?.closest?.("button, input, textarea, select, a, [data-no-drag]")) return;
    start = pos(evt); delta = 0;
    setFlag(panel, "data-swiping", true);
    panel.state.capture(true);
  });
  panel.on("mousemove", (evt) => {
    if (start == null) return;
    delta = (pos(evt) - start) * sign;
    if (delta < 0) delta = delta / 4; // resist dragging the wrong way
    delta *= sign;
    apply();
  });
  panel.on("mouseup", () => {
    if (start == null) return;
    start = null;
    panel.state.capture(false);
    setFlag(panel, "data-swiping", false);
    const size = vertical ? panel.getBoundingClientRect().height : panel.getBoundingClientRect().width;
    if (Math.abs(delta) > size * threshold && Math.sign(delta) === sign) onDismiss();
    else { delta = 0; panel.style.transform = ""; }
  });
}
