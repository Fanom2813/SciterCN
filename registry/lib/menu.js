// @name menu
// @description Shared base of DropdownMenu, ContextMenu and Menubar, on Sciter's native <menu>.
// Sciter: the engine places the menu, highlights (:current), drives the keyboard, opens submenus on
// hover and dismisses. The menu is a child of its trigger (<button type="menu">), which is what gives
// it the keyboard. This file only injects the menu into the trigger and mirrors the open state.

import { cn, on, takeClass } from "@/lib/utils.js";
import { flatKids, isOf, mapTree, restyle } from "@/lib/primitives.js";

/** Theme colours over the engine's default menu item look. */
export const NATIVE_ITEM = "list-none text-popover-foreground! bg-transparent! current:bg-accent! current:text-accent-foreground! current:[foreground-color:transparent]! [foreground-image:none]! data-[variant=destructive]:text-destructive!";
/** Reset what a menu would inherit from its trigger, plus the popover surface. */
export const NATIVE_MENU = "bg-popover text-popover-foreground border border-foreground/10 rounded-lg p-1 min-w-36 text-sm font-normal text-left whitespace-normal";

/** A menu surface: a real <menu>, or a plain box for inline previews. */
export function menuSurface(slotName, props, attrs, kids, ...classes) {
  const cls = cn(NATIVE_MENU, ...classes, props.class);
  return on(props.inline)
    ? <div data-slot={slotName} data-menu-content role="menu" class={cls} {...attrs}>{kids}</div>
    : <menu data-slot={slotName} data-menu-content role="menu" class={cn("popup", cls)} {...attrs}>{kids}</menu>;
}

/** Put the menu inside the trigger vnode and mark it as a menu button. */
export function withMenu(trigger, menu) {
  if (!menu) return trigger;
  return JSX(trigger[0], { ...trigger[1], type: "menu" }, [...Array.from(trigger[2] || []), menu]);
}

/** <Sub><SubTrigger/><SubContent/></Sub> → the trigger item with the content nested in it. */
export function subMenu(kids, triggerType, contentType) {
  const list = flatKids(kids);
  const trigger = list.find((k) => isOf(k, triggerType));
  const content = list.find((k) => isOf(k, contentType));
  return trigger ? JSX(trigger[0], { ...trigger[1], submenu: content }, trigger[2] || []) : null;
}

/**
 * Root of a menu. Subclasses set slotName, triggerType, contentType, triggerSelector.
 * Props: open, defaultOpen, onOpenChange(open).
 */
export class NativeMenu extends Element {
  #open = false;
  props = {};
  kids = [];

  this(props = {}, kids = []) {
    takeClass(this, props);
    this.props = props;
    this.kids = kids;
  }
  get isOpen() { return this.#open; }
  get trigger() { return this.$(this.triggerSelector); }
  get menu() { return this.trigger?.$("menu[data-menu-content]"); }
  get popupHandle() { return this.#open ? { root: this.menu, isOpen: true } : null; }

  render() {
    const kids = flatKids(this.kids);
    const content = kids.find((k) => isOf(k, this.contentType));
    const others = mapTree(kids.filter((k) => k !== content), (k) => isOf(k, this.triggerType) ? JSX(k[0], { ...k[1], menu: content }, k[2] || []) : undefined);
    return this.renderRoot(others);
  }
  renderRoot(kids) {
    return <span data-slot={this.slotName} data-state={this.#open ? "open" : "closed"} class={cn("inline-block", this.userClass)}>{kids}</span>;
  }

  componentDidMount() { if (on(this.props.open) || on(this.props.defaultOpen)) this.post(() => this.setOpen(true)); }
  componentDidUpdate() { if (this.props.open !== undefined && !!on(this.props.open) !== this.#open) this.post(() => this.setOpen(on(this.props.open))); }

  /** params: element.popup() placement; defaults to below the trigger, left aligned. */
  setOpen(open, params) {
    const t = this.trigger, m = this.menu;
    if (!t || !m) return;
    if (open) t.popup(m, params || { anchorAt: 1, popupAt: 7 });
    else if (this.#open) m.state.popup = false;
  }
  toggle() { this.setOpen(!this.#open); }

  #sync(open) {
    if (open === this.#open) return;
    this.#open = open;
    const t = this.trigger;
    if (t) {
      t.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) t.setAttribute("data-popup-open", ""); else t.removeAttribute("data-popup-open");
      restyle(t);
    }
    this.props.onOpenChange?.(open);
    this.post(new Event("openchange", { bubbles: true, data: open }));
  }

  ["on popupready"](evt) { const m = this.menu; if (evt.target === m || evt.target === this.trigger) this.#sync(true); }
  ["on popupdismissed"](evt) { const m = this.menu; if (evt.source === m || evt.target === m) this.#sync(false); }
  // the engine closes the menu on every pick; keepOpen items reopen it
  ["on ^click at li[data-keep-open]"]() { this.timer(30, () => this.setOpen(true)); }
}

/** Wire a radio group: clone RadioItems with checked + select handler. */
export function radioKids(kids, value, onValueChange, itemType) {
  return flatKids(kids).map((k) => isOf(k, itemType)
    ? Reactor.cloneOf(k, { checked: k[1]?.value === value, onSelect: (...a) => { onValueChange?.(k[1]?.value); k[1]?.onSelect?.(...a); } })
    : k);
}

export { restyle };
