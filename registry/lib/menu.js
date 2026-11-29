// @name menu
// @description Menu engine shared by DropdownMenu, ContextMenu and Menubar: keyboard, pointer highlight, submenus, check/radio items.
// Sciter: the menu runs in a native popup window. Popup windows do not take keyboard focus, so the
// root listens to keys on its trigger while open and moves `data-highlighted` through the items
// (the styles follow it, see sciter-cn's focus: → data-highlighted: remap).

import { takeClass } from "@/lib/utils.js";
import { PopupRoot, openPopup, moveHighlight, highlight, flatKids, isOf } from "@/lib/primitives.js";

export const ITEM = "[data-menu-item]";

/**
 * Sciter does not restyle an element when only a data-* attribute changes (the change shows up at the
 * next unrelated restyle); a class change does. Called after every highlight / data-open change.
 */
export function restyle(...els) {
  for (const e of els) if (e) { e.classList.toggle("sc-restyle"); e.classList.toggle("sc-restyle"); }
}

/** Items that belong to `container` itself (not to a nested submenu popup). */
function ownItems(container) {
  return [...container.querySelectorAll(ITEM)].filter((e) => e.closest("[data-menu-content]") === container && !e.hasAttribute("data-disabled"));
}

function move(container, key) {
  const items = ownItems(container);
  if (!items.length) return null;
  const cur = items.findIndex((e) => e.hasAttribute("data-highlighted"));
  let next = key === "Home" ? 0 : key === "End" ? items.length - 1 : key === "ArrowDown" ? (cur + 1) % items.length : (cur <= 0 ? items.length - 1 : cur - 1);
  for (const e of items) if (e.hasAttribute("data-highlighted")) { e.removeAttribute("data-highlighted"); restyle(e); }
  items[next].setAttribute("data-highlighted", "");
  restyle(items[next]);
  items[next].scrollIntoView?.({ block: "nearest" });
  return items[next];
}

/**
 * A closed popup's element stays in the DOM under its anchor and still hit-tests (its ::before can
 * cover nearby controls). Hide it; removing it crashes Sciter when popups open and close quickly.
 */
function discard(el) {
  if (el) try { el.style.display = "none"; } catch {}
}

/**
 * Root for menus. Subclasses set slotName, contentType, subTypes {sub, trigger, content}.
 * Props: open/defaultOpen/onOpenChange, modal (ignored: popups are always modal to the mouse).
 */
export class MenuRoot extends PopupRoot {
  #stack = []; // open submenu handles
  get container() { return this.#stack.at(-1)?.root || this.popupHandle?.root; }

  onPopupClosed() { this.closeSubs(0); discard(this.popupEl); this.popupEl = null; }
  onPopupOpened(h) { this.popupEl = h.root; this.wire(h.root); }

  /** Pointer handlers on a menu popup (main or submenu): events in popup windows stay there. */
  wire(root) {
    root.on("mousemove", "[data-menu-item]", (evt, item) => this.hover(item));
    root.on("click", "[data-menu-item]", (evt, item) => { this.activate(item); });
  }

  closeSubs(depth = 0) {
    while (this.#stack.length > depth) this.#stack.pop().close();
  }

  openSub(trigger, viaKeyboard) {
    const sub = trigger.closest("[data-menu-sub]");
    const content = sub?.subContent;
    if (!content) return;
    const level = depthOf(trigger);
    if (this.#stack[level]?.anchor === trigger) return;
    this.closeSubs(level);
    const p = content[1] || {};
    const h = openPopup(trigger, content, { side: "right", align: "start", sideOffset: p.sideOffset ?? 0, alignOffset: p.alignOffset ?? -4,
      onClose: () => { const i = this.#stack.indexOf(h); if (i >= 0) this.#stack.splice(i, 1); trigger.removeAttribute("data-open"); restyle(trigger); discard(h.root); } });
    h.anchor = trigger;
    this.wire(h.root);
    trigger.setAttribute("data-open", "");
    restyle(trigger);
    this.#stack.push(h);
    if (viaKeyboard) h.root.post(() => move(h.root, "Home"));
  }

  select(item) {
    if (!item || item.hasAttribute("data-disabled")) return;
    if (item.hasAttribute("data-sub-trigger")) { this.openSub(item, true); return; }
    item.dispatchEvent(new Event("click", { bubbles: true })); // runs the item's onSelect; activate() via wire()
  }

  // keyboard on the trigger while the menu is open
  ["on ^keydown"](evt) {
    const k = evt.code;
    if (!this.isOpen) {
      if ((k === "ArrowDown" || k === "Enter" || k === "Space") && evt.target.closest?.(this.triggerSelector)) {
        this.setOpen(true);
        this.post(() => this.container && move(this.container, "Home"));
        return true;
      }
      return false;
    }
    const c = this.container;
    if (!c) return false;
    switch (k) {
      case "ArrowDown": case "ArrowUp": case "Home": case "End": move(c, k); return true;
      case "ArrowRight": { const h = c.$("[data-menu-item][data-highlighted]"); if (h?.hasAttribute("data-sub-trigger")) this.openSub(h, true); else this.navigateOut("next"); return true; }
      case "ArrowLeft": if (this.#stack.length) { this.#stack.pop().close(); return true; } return this.navigateOut("prev");
      case "Enter": case "Space": this.select(c.$("[data-menu-item][data-highlighted]")); return true;
      case "Escape": if (this.#stack.length) this.#stack.pop().close(); else this.setOpen(false); return true;
      case "Tab": this.setOpen(false); return false;
    }
    return false;
  }

  /**
   * ArrowRight on an item without a submenu / ArrowLeft at the top level: a hook for menu groups
   * (Menubar moves to the next/previous menu). Return true when handled.
   */
  navigateOut(dir) { return false; }

  hover(item) {
    if (item.hasAttribute("data-highlighted") || item.hasAttribute("data-disabled")) return;
    const container = item.closest("[data-menu-content]");
    for (const e of container.querySelectorAll(`${ITEM}[data-highlighted]`)) if (e.closest("[data-menu-content]") === container) { e.removeAttribute("data-highlighted"); restyle(e); }
    item.setAttribute("data-highlighted", "");
    restyle(item);
    if (item.hasAttribute("data-sub-trigger")) this.openSub(item, false);
    else this.closeSubs(depthOf(item));
  }

  activate(item) {
    if (item.hasAttribute("data-disabled")) return;
    if (item.hasAttribute("data-sub-trigger")) { this.openSub(item, false); return; }
    if (!item.hasAttribute("data-keep-open")) this.setOpen(false);
  }
}

function depthOf(el) {
  let d = 0, c = el.closest("[data-menu-content]");
  while (c && c.hasAttribute("data-sub-content")) { d++; c = c.parentElement?.closest("[data-menu-content]"); }
  return d;
}

/** Root element of a submenu: keeps its content vnode for MenuRoot.openSub. */
export class MenuSub extends Element {
  this(props = {}, kids = []) {
    takeClass(this, props);
    this.props = props;
    const list = flatKids(kids);
    this.subContent = list.find((k) => isOf(k, ...(props.contentTypes || [])));
    this.others = list.filter((k) => k !== this.subContent);
  }
  render() { return <div data-menu-sub data-slot={this.props["data-slot"] || "menu-sub"}>{this.others}</div>; }
}

/** Wire a radio group: clone RadioItems with checked + select handler. */
export function radioKids(kids, value, onValueChange, itemType) {
  return flatKids(kids).map((k) => isOf(k, itemType)
    ? Reactor.cloneOf(k, { checked: k[1]?.value === value, onSelect: (...a) => { onValueChange?.(k[1]?.value); k[1]?.onSelect?.(...a); } })
    : k);
}

export { moveHighlight, highlight };
