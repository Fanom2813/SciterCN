// @name primitives
// @description Popups, modal layers, focus trap, controlled state and list navigation for Sciter.
// SciterCN primitives: the behaviour Radix / Base UI give shadcn components on the web, rebuilt on
// Sciter's own features.
//
//   - Popovers, menus, selects, tooltips: Sciter out-of-canvas popups (element.popup()). They are real
//     windows, so they can extend past the app window and close on outside click and focus loss natively.
//     The popup element becomes a child of its anchor, so theme variables and events flow as usual.
//   - Dialogs, sheets, drawers, alert dialogs: an in-window modal layer (a portal appended to <body>,
//     position: fixed) with a focus trap, Escape handling and focus restore.
//   - Controlled / uncontrolled state with the shadcn prop names: open, defaultOpen, onOpenChange,
//     value, defaultValue, onValueChange.

import { on, takeClass, cn } from "@/lib/utils.js";

/**
 * Sciter does not repaint after attribute-only changes (data- and aria- selectors update on the next
 * restyle). Toggling a class forces it. Call after setAttribute/removeAttribute on styled elements.
 */
export function restyle(...els) {
  for (const e of els) if (e?.classList) { e.classList.toggle("sc-restyle"); e.classList.toggle("sc-restyle"); }
}

// ── Placement ───────────────────────────────────────────────────────────────────────────────────────
// Sciter reference points follow the numeric keypad: 7 8 9 / 4 5 6 / 1 2 3.
const PLACEMENT = {
  bottom: { start: [1, 7], center: [2, 8], end: [3, 9] },
  top: { start: [7, 1], center: [8, 2], end: [9, 3] },
  right: { start: [9, 7], center: [6, 4], end: [3, 1] },
  left: { start: [7, 9], center: [4, 6], end: [1, 3] },
};
const LOGICAL = { "inline-start": "left", "inline-end": "right" };

/** element.popup() params for a shadcn side/align pair. */
export function placement(side = "bottom", align = "center") {
  const s = PLACEMENT[LOGICAL[side] || side] || PLACEMENT.bottom;
  const [anchorAt, popupAt] = s[align] || s.center;
  return { anchorAt, popupAt };
}

/** Margins that implement sideOffset / alignOffset (Sciter positions the popup's margin box). */
export function offsetStyle(side = "bottom", sideOffset = 4, align = "center", alignOffset = 0) {
  side = LOGICAL[side] || side;
  const m = { top: 0, right: 0, bottom: 0, left: 0 };
  m[{ bottom: "top", top: "bottom", left: "right", right: "left" }[side]] = sideOffset;
  if (alignOffset && align !== "center") {
    const vertical = side === "top" || side === "bottom";
    m[vertical ? (align === "start" ? "left" : "right") : (align === "start" ? "top" : "bottom")] = alignOffset;
  }
  return `margin: ${m.top}px ${m.right}px ${m.bottom}px ${m.left}px;`;
}

// ── Popups (non-modal floating content) ─────────────────────────────────────────────────────────────

/**
 * Wrap popup content in a transparent host for its popup window. Sciter sizes the window to the
 * popped element's border box, so the content's ring and shadow (drawn outside it) were clipped. The
 * host's padding gives them room, and its equal negative margin keeps the placement unchanged
 * (popupAt refers to the margin box). The popup element is a DOM child of its anchor and inherited
 * the trigger button's text-align: center, font weight and nowrap; .sc-popup-host resets them
 * (lib/sciter-cn.css).
 */
export const POPUP_PAD = 8;
export function popupHost(el) {
  const host = Element.create(<div class="sc-popup-host" style={`padding: ${POPUP_PAD}px; margin: -${POPUP_PAD}px;`}></div>);
  host.append(el);
  return host;
}

/**
 * Show floating content next to an anchor. Returns a handle { root, update(vnode), close(), isOpen }.
 * opts: side, align, sideOffset, alignOffset, matchWidth (popup at least as wide as the anchor),
 *       onClose() — called once, however the popup closes (outside click, Escape, focus loss, close()).
 */
export function openPopup(anchor, vnode, opts = {}) {
  const { side = "bottom", align = "center", onClose } = opts;
  const el = Element.create(vnode);
  el.setAttribute("data-side", LOGICAL[side] || side);
  el.setAttribute("data-align", align);
  el.setAttribute("data-open", "");
  el.style.cssText = (el.style.cssText || "") + offsetStyle(side, opts.sideOffset ?? 4, align, opts.alignOffset ?? 0);
  if (opts.matchWidth) el.style.minWidth = `${Math.round(anchor.getBoundingClientRect().width)}px`;
  const params = opts.x != null && opts.y != null ? { x: opts.x, y: opts.y, popupAt: opts.popupAt ?? 7 } : placement(side, align);
  const host = popupHost(el);
  const win = anchor.popup(host, { ...params, animationType: opts.animation ?? "blend", animationDuration: opts.animationDuration ?? 120 });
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
    // the closed popup's element stays in the DOM under the anchor and still hit-tests; hide it
    // (removing it crashes Sciter when popups open and close quickly)
    try { host.style.display = "none"; } catch {}
    anchor.off(onDismissed);
    onClose?.();
  }
  function onDismissed(evt) { if (evt.target === anchor || evt.source === host || evt.source === el) finish(); }
  anchor.on("popupdismissed", onDismissed);
  win?.on?.("close", finish);
  return handle;
}

// ── Modal layers (dialogs, sheets, drawers) ─────────────────────────────────────────────────────────

const layers = [];
let keyHook = false;

function topLayer() { return layers[layers.length - 1]; }

function installKeyHook() {
  if (keyHook) return;
  keyHook = true;
  document.on("^keydown", (evt) => {
    const layer = topLayer();
    if (!layer) return;
    if (evt.code === "Escape" || evt.code === "KeyESCAPE") {
      if (layer.opts.dismissOnEscape !== false) { layer.requestClose("escape"); return true; }
    } else if (evt.code === "Tab" || evt.code === "KeyTAB") {
      return trapTab(layer.host, evt.shiftKey);
    }
  });
}

const FOCUSABLE = "button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex='-1']), a[href]";

/** Focusable descendants in document order (visible ones only). */
export function focusables(root) {
  return [...root.querySelectorAll(FOCUSABLE)].filter((e) => e.isVisible !== false && e.state?.disabled !== true);
}

function trapTab(host, back) {
  const list = focusables(host);
  if (!list.length) return true;
  const cur = list.indexOf(document.activeElement ?? null);
  const next = back ? (cur <= 0 ? list.length - 1 : cur - 1) : (cur < 0 || cur === list.length - 1 ? 0 : cur + 1);
  list[next].focus();
  return true;
}

/**
 * Open a modal layer: vnode is rendered into a fixed host on <body>. Returns
 * { host, update(vnode), close() }.
 * opts: onRequestClose(reason) — reason is "escape" | "outside" | "close"; return false to keep it open.
 *       dismissOnEscape (default true), dismissOnOutside (default true), initialFocus (selector).
 *       onClosed() — after removal.
 *       owner — the element opening the layer. In split builds the portal gets the owner's style sets.
 */
export function openLayer(vnode, opts = {}) {
  installKeyHook();
  const previous = document.activeElement;
  const host = Element.create(<div data-slot="portal" class="sc-portal"></div>);
  document.body.append(host);
  // Split builds: <body> is outside the opener's style sets, so nest the same sets inside the portal.
  let slot = host;
  const sets = [];
  for (let e = opts.owner || previous; e; e = e.parentElement) if (e.attributes?.["data-sw-screen"] !== undefined) sets.unshift(e.attributes.styleset);
  for (const styleset of sets) {
    const wrap = Element.create(<div data-sw-screen="" class={document.documentElement.classList.contains("dark") ? "dark" : ""} styleset={styleset}></div>);
    slot.append(wrap);
    slot = wrap;
  }
  slot.content(vnode);
  const layer = {
    host, opts,
    update(next) { if (slot === host) host.patch(<div data-slot="portal" class="sc-portal">{next}</div>); else slot.content(next); },
    requestClose(reason) { if (opts.onRequestClose?.(reason) !== false) layer.close(); },
    close() {
      const i = layers.indexOf(layer);
      if (i < 0) return;
      layers.splice(i, 1);
      // exit animation: data-open → data-closed (styles run animate-out), then remove
      const animated = [...host.querySelectorAll("[data-open]")];
      for (const e of animated) { e.removeAttribute("data-open"); e.setAttribute("data-closed", ""); e.setAttribute("data-state", "closed"); restyle(e); }
      host.setAttribute("inert", "");
      const done = () => { host.remove(); opts.onClosed?.(); };
      if (animated.length && opts.exitMs !== 0) host.timer(opts.exitMs ?? 150, done); else done();
      try { previous?.focus?.(); } catch {}
    },
  };
  layers.push(layer);
  // Outside click: the overlay element (data-slot ends with -overlay) closes the layer.
  // Outside press: some input paths deliver mousedown/mouseup without a click on a plain div, so
  // a press that starts and ends on the overlay itself also counts.
  let pressed = null;
  host.on("mousedown", "[data-overlay]", (evt, overlay) => { pressed = evt.target === overlay ? overlay : null; });
  host.on("mouseup", "[data-overlay]", (evt, overlay) => {
    if (pressed === overlay && evt.target === overlay && opts.dismissOnOutside !== false) layer.requestClose("outside");
    pressed = null;
  });
  host.on("click", "[data-close]", () => { layer.requestClose("close"); });
  host.post(() => {
    const target = (opts.initialFocus && host.$(opts.initialFocus)) || host.$("[autofocus]") || focusables(host).find((e) => !e.hasAttribute("data-close")) || focusables(host)[0];
    target?.focus();
  });
  return layer;
}

// ── Controlled / uncontrolled state ─────────────────────────────────────────────────────────────────

/**
 * Base class for components with an open state (Dialog, Popover, DropdownMenu, Collapsible, …).
 * Props: open (controlled), defaultOpen, onOpenChange(open). Posts an "openchange" DOM event too.
 */
export class Openable extends Element {
  #open = undefined;
  this(props = {}, kids = []) {
    takeClass(this, props);
    this.props = props;
    this.kids = kids;
    if (props.open !== undefined) this.#open = on(props.open);
    else if (this.#open === undefined) this.#open = on(props.defaultOpen);
  }
  get isOpen() { return !!this.#open; }
  setOpen(open) {
    open = !!open;
    if (open === this.#open) return;
    if (this.props?.open === undefined) this.#open = open;
    this.props?.onOpenChange?.(open);
    this.post(new Event("openchange", { bubbles: true, data: open }));
    this.componentUpdate();
  }
  toggle() { this.setOpen(!this.isOpen); }
}

/**
 * Value state helper for class components: valueState(this, props, "value", "defaultValue").
 * Use get/set on the returned object; set() calls onValueChange and posts "change".
 */
export function valueState(el, initial) {
  let value = initial;
  return {
    sync(props) {
      if (props.value !== undefined) value = props.value;
      else if (value === undefined) value = props.defaultValue;
      return value;
    },
    get: () => value,
    set(next, props) {
      if (next === value) return;
      if (props?.value === undefined) value = next;
      props?.onValueChange?.(next);
      el.post(new Event("change", { bubbles: true, data: next }));
      el.componentUpdate();
    },
  };
}

// ── Popup-backed roots ──────────────────────────────────────────────────────────────────────────────

/**
 * Base for popup-backed roots: keeps one popup in sync with the open state.
 * Subclasses define contentType (the content component) and triggerSelector.
 */
export class PopupRoot extends Openable {
  popupHandle = null;
  contentType = null;
  triggerSelector = "[data-slot$=-trigger]";
  render() {
    const kids = flatKids(this.kids);
    this.content = kids.find((k) => isOf(k, this.contentType));
    this.post(() => this.syncPopup());
    return this.renderRoot(kids.filter((k) => k !== this.content));
  }
  renderRoot(kids) {
    return <span data-slot={this.slotName} data-state={this.isOpen ? "open" : "closed"} class={cn("inline-block", this.userClass)}>{kids}</span>;
  }
  anchor() { return this.$(this.triggerSelector) || this; }
  popupOptions() {
    const p = this.content?.[1] || {};
    return { side: p.side || "bottom", align: p.align || "center", sideOffset: p.sideOffset ?? 4, alignOffset: p.alignOffset ?? 0, matchWidth: p.matchWidth };
  }
  syncPopup() {
    if (this.isOpen && this.content) {
      if (this.popupHandle?.isOpen) this.popupHandle.update(this.content);
      else {
        this.popupHandle = openPopup(this.anchor(), this.content, { ...this.popupOptions(), onClose: () => { this.popupHandle = null; this.setOpen(false); this.onPopupClosed?.(); } });
        // Events inside a popup window do not bubble to the root component: wire them on the popup.
        this.onPopupOpened?.(this.popupHandle);
        this.popupHandle.root.on("click", "[data-close]", () => this.setOpen(false));
      }
      this.anchor().setAttribute("aria-expanded", "true"); restyle(this.anchor());
    } else {
      if (this.popupHandle) { const h = this.popupHandle; this.popupHandle = null; h.close(); }
      this.anchor()?.setAttribute?.("aria-expanded", "false"); restyle(this.anchor());
    }
  }
  componentWillUnmount() { this.popupHandle?.close(); }
}

// ── Keyboard list navigation (menus, listboxes, command palettes) ───────────────────────────────────

/**
 * Move the highlight inside `container` among `selector` items. key: "ArrowDown" | "ArrowUp" | "Home" | "End".
 * Sets data-highlighted on the new item and returns it. Items with data-disabled are skipped.
 */
export function moveHighlight(container, selector, key, loop = true) {
  const items = [...container.querySelectorAll(selector)].filter((e) => !e.hasAttribute("data-disabled") && e.style.display !== "none");
  if (!items.length) return null;
  const cur = items.findIndex((e) => e.hasAttribute("data-highlighted"));
  let next;
  if (key === "Home") next = 0;
  else if (key === "End") next = items.length - 1;
  else if (key === "ArrowDown") next = cur < 0 ? 0 : cur + 1 >= items.length ? (loop ? 0 : cur) : cur + 1;
  else if (key === "ArrowUp") next = cur < 0 ? items.length - 1 : cur - 1 < 0 ? (loop ? items.length - 1 : 0) : cur - 1;
  else return items[cur] || null;
  return highlight(container, selector, items[next]);
}

/** Set data-highlighted on one item (clearing the others) and scroll it into view. */
export function highlight(container, selector, item) {
  for (const e of container.querySelectorAll(`${selector}[data-highlighted]`)) { e.removeAttribute("data-highlighted"); restyle(e); }
  if (item) { item.setAttribute("data-highlighted", ""); restyle(item); item.scrollIntoView?.({ block: "nearest" }); }
  return item;
}

/** Normalise Sciter key codes ("KeyDOWN", "ArrowDown") to DOM names. */
export function keyName(evt) {
  const c = evt.code || "";
  const map = { KeyDOWN: "ArrowDown", KeyUP: "ArrowUp", KeyLEFT: "ArrowLeft", KeyRIGHT: "ArrowRight", KeyRETURN: "Enter", KeyENTER: "Enter", KeyESCAPE: "Escape", KeyHOME: "Home", KeyEND: "End", KeySPACE: "Space", KeyTAB: "Tab", KeyBACK: "Backspace", KeyDELETE: "Delete" };
  return map[c] || c;
}

// ── vnode helpers ───────────────────────────────────────────────────────────────────────────────────

/**
 * Is `k` a vnode ([tag, props, children])? A plain child list such as [" ", vnode, " "] also starts
 * with a string, so the props and children slots are checked too.
 */
export function isVNode(k) {
  return Array.isArray(k) && k.length === 3 && (typeof k[0] === "string" || typeof k[0] === "function")
    && (k[1] == null || (typeof k[1] === "object" && !Array.isArray(k[1]))) && (k[2] == null || Array.isArray(k[2]));
}

/** Is this child a vnode of the given component (function or class)? */
export function isOf(kid, ...types) {
  return isVNode(kid) && types.includes(kid[0]);
}

/** Flatten nested child arrays (JSX {list} children) into one array of vnodes/strings. */
export function flatKids(kids) {
  const out = [];
  // Sciter vnodes are tuples: Array.isArray() is true but they have no .map/.forEach, so index loops.
  const walk = (k) => { if (k == null || k === false || k === true) return; if (Array.isArray(k) && !isVNode(k)) { for (let i = 0; i < k.length; i++) walk(k[i]); } else out.push(k); };
  walk(kids);
  return out;
}

/**
 * Render `child` (one vnode) with extra props merged in: the shadcn "asChild" / render-prop pattern.
 * Strings are wrapped in `fallbackTag`.
 */
export function slot(kids, extra, fallbackTag = "button") {
  let list = flatKids(kids);
  const els = list.filter((k) => !(typeof k === "string" && !k.trim()));
  if (els.length === 1 && isVNode(els[0])) list = els;
  if (list.length === 1 && isVNode(list[0])) {
    const tag = list[0][0], props = list[0][1] || {}, children = list[0][2];
    const merged = { ...props, ...extra };
    if (props.class && extra.class) merged.class = `${extra.class} ${props.class}`;
    return JSX(tag, merged, children || []);
  }
  return JSX(fallbackTag, extra, list);
}

/**
 * Walk a vnode tree and replace nodes: fn(vnode) returns a replacement vnode or undefined (keep and
 * descend). Lets a root component pass state to descendants (Tabs → triggers) without a context API.
 */
export function mapTree(kids, fn) {
  const walk = (k) => {
    if (isVNode(k)) {
      const r = fn(k);
      if (r !== undefined) return r;
      const tag = k[0], props = k[1], children = k[2];
      return children && children.length ? JSX(tag, props, Array.from(children, walk)) : k;
    }
    if (Array.isArray(k)) return Array.from(k, walk);
    return k;
  };
  return walk(kids);
}
