// @name navigation-menu
// @description A collection of links for navigating websites.
// @status partial
// @notes Each item's content opens in its own native popup under its trigger (Base UI animates one shared popup between triggers; no size/position morph or activation-direction slide). No indicator arrow. Links inside the popup are reached with the arrow keys from the trigger (popups take no focus).
// Sciter: hovering a trigger opens its content after `delay` ms (default 50) in a popup window; it
// closes `closeDelay` ms (default 150) after the pointer leaves trigger and popup. While one item is
// open, pointing at another trigger switches to it. Keyboard: Enter/Space/ArrowDown open, ArrowUp/Down
// highlight links, Enter follows the highlighted link, Escape closes, ArrowLeft/Right move between triggers.
//
//   <NavigationMenu>
//     <NavigationMenuList>
//       <NavigationMenuItem>
//         <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
//         <NavigationMenuContent><ul class="w-96">…<NavigationMenuLink href="/docs">…</NavigationMenuLink>…</ul></NavigationMenuContent>
//       </NavigationMenuItem>
//       <NavigationMenuItem><NavigationMenuLink href="/docs" class={navigationMenuTriggerStyle()}>Docs</NavigationMenuLink></NavigationMenuItem>
//     </NavigationMenuList>
//   </NavigationMenu>
import { cn, cva, rest, on, takeClass } from "../../lib/utils.js";
import { PopupRoot, slot, keyName } from "../../lib/primitives.js";
import { highlightItem, moveItem, restyle, discardPopup } from "../../lib/overlay-extra.js";
import { Icon } from "../../lib/icons.js";

const LINK = "[data-slot=navigation-menu-link]";
const ITEM = "[data-slot=navigation-menu-item]";

export class NavigationMenu extends Element {
  this(props = {}, kids = []) { takeClass(this, props); this.props = props; this.kids = kids; }
  render() {
    return <nav data-slot="navigation-menu" aria-label={this.props["aria-label"] || "Main"}
      class={cn("group/navigation-menu relative flex max-w-max flex-1 items-center justify-center", this.userClass)}
      {...rest(this.props, "align", "delay", "closeDelay", "value", "defaultValue", "onValueChange")}>{this.kids}</nav>;
  }
  items() { return [...this.querySelectorAll(ITEM)].filter((i) => i.hasContent?.()); }
  openItem() { return this.items().find((i) => i.isOpen); }
  get delay() { return this.props.delay ?? 50; }
  get closeDelay() { return this.props.closeDelay ?? 150; }
  /** One item open at a time. */
  activate(item, open) {
    for (const i of this.items()) if (i !== item && i.isOpen) i.setOpen(false);
    if (item) item.setOpen(open);
  }
  step(from, dir) {
    const triggers = [...this.querySelectorAll("[data-slot=navigation-menu-trigger], [data-slot=navigation-menu-list] > [data-slot=navigation-menu-item] > [data-slot=navigation-menu-link]")]
      .filter((t) => !t.hasAttribute("disabled"));
    const i = triggers.indexOf(from);
    const next = triggers[(i + (dir === "next" ? 1 : -1) + triggers.length) % triggers.length];
    const wasOpen = !!this.openItem();
    this.activate(null);
    next?.focus();
    const item = next?.closest(ITEM);
    if (wasOpen && item?.hasContent?.() && next.matches("[data-slot=navigation-menu-trigger]")) item.setOpen(true);
  }
}

export function NavigationMenuList(props, kids) {
  return <ul data-slot="navigation-menu-list" class={cn("gap-0 group flex flex-1 list-none items-center justify-center", props.class)} {...rest(props)}>{kids}</ul>;
}

export class NavigationMenuItem extends PopupRoot {
  slotName = "navigation-menu-item";
  contentType = NavigationMenuContent;
  triggerSelector = "[data-slot=navigation-menu-trigger]";
  #timer = 0;
  renderRoot(kids) {
    return <li data-slot="navigation-menu-item" data-state={this.isOpen ? "open" : "closed"} class={cn("relative", this.userClass)}>{kids}</li>;
  }
  hasContent() { return !!this.content; }
  menu() { return this.parentElement?.closest("[data-slot=navigation-menu]"); }
  popupOptions() {
    const p = this.content?.[1] || {};
    return { side: "bottom", align: this.menu()?.props?.align || "start", sideOffset: p.sideOffset ?? 8, alignOffset: 0 };
  }
  syncPopup() {
    super.syncPopup();
    const t = this.anchor();
    if (t) {
      if (this.isOpen) { t.setAttribute("data-popup-open", ""); t.setAttribute("data-state", "open"); }
      else { t.removeAttribute("data-popup-open"); t.setAttribute("data-state", "closed"); }
      restyle(t, t.$("[data-slot=navigation-menu-trigger-icon]"));
    }
  }
  schedule(open, ms) {
    if (this.#timer) { clearTimeout(this.#timer); this.#timer = 0; }
    const run = () => { this.#timer = 0; const m = this.menu(); if (m && open) m.activate(this, true); else this.setOpen(open); };
    if (open === this.isOpen) return;
    if (ms <= 0) run(); else this.#timer = setTimeout(run, ms);
  }
  onPopupOpened(h) {
    this.popupEl = h.root;
    const m = this.menu();
    h.root.on("mouseenter", () => this.schedule(true, 0));
    h.root.on("mouseleave", () => this.schedule(false, m?.closeDelay ?? 150));
    h.root.on("mousemove", LINK, (evt, link) => { if (!link.hasAttribute("data-highlighted")) highlightItem(h.root, LINK, link); });
    h.root.on("click", LINK, () => { this.post(() => this.setOpen(false)); });
  }
  onPopupClosed() { discardPopup(this.popupEl); this.popupEl = null; }

  ["on mouseenter at [data-slot=navigation-menu-trigger]"]() {
    const m = this.menu();
    // another item already open: switch at once
    if (m?.openItem() && m.openItem() !== this) { m.activate(this, true); return; }
    this.schedule(true, m?.delay ?? 50);
  }
  ["on mouseleave at [data-slot=navigation-menu-trigger]"]() { this.schedule(false, this.menu()?.closeDelay ?? 150); }
  ["on click at [data-slot=navigation-menu-trigger]"]() {
    const m = this.menu();
    if (m) m.activate(this, !this.isOpen); else this.toggle();
    return true;
  }
  ["on ^keydown at [data-slot=navigation-menu-trigger]"](evt, trigger) {
    const k = keyName(evt);
    const r = this.popupHandle?.root;
    if (!this.isOpen || !r) {
      if (k === "Enter" || k === "Space" || k === "ArrowDown") { this.menu()?.activate(this, true) ?? this.setOpen(true); return true; }
      if (k === "ArrowRight" || k === "ArrowLeft") { this.menu()?.step(trigger, k === "ArrowRight" ? "next" : "prev"); return true; }
      return false;
    }
    switch (k) {
      case "ArrowDown": case "ArrowUp": case "Home": case "End": moveItem(r, LINK, k); return true;
      case "Enter": case "Space": {
        const l = r.$(`${LINK}[data-highlighted]`);
        if (l) { l.dispatchEvent(new Event("click", { bubbles: true })); return true; }
        this.setOpen(false); return true;
      }
      case "Escape": this.setOpen(false); return true;
      case "ArrowRight": case "ArrowLeft": this.menu()?.step(trigger, k === "ArrowRight" ? "next" : "prev"); return true;
      case "Tab": this.setOpen(false); return false;
    }
    return false;
  }
}

export const navigationMenuTriggerStyle = cva(
  "hover:bg-muted focus:bg-muted data-open:hover:bg-muted data-open:focus:bg-muted data-open:bg-muted/50 focus-visible:ring-ring/50 data-popup-open:bg-muted/50 data-popup-open:hover:bg-muted rounded-lg px-2.5 py-1.5 text-sm font-medium transition-all focus-visible:ring-3 focus-visible:outline-1 disabled:opacity-50 group/navigation-menu-trigger inline-flex h-9 w-max items-center justify-center outline-none disabled:pointer-events-none"
);

export function NavigationMenuTrigger(props, kids) {
  return <button data-slot="navigation-menu-trigger" aria-haspopup="true" class={cn(navigationMenuTriggerStyle(), "group", props.class)} {...rest(props, "asChild")}>
    {kids}{" "}
    <Icon name="chevron-down" data-slot="navigation-menu-trigger-icon" class="relative top-px ml-1 size-3 transition duration-300 group-data-open/navigation-menu-trigger:rotate-180 group-data-popup-open/navigation-menu-trigger:rotate-180" aria-hidden="true" />
  </button>;
}

/** The panel shown under its trigger. `inline` (SciterCN) renders it in place inside the popup frame (previews). */
export function NavigationMenuContent(props, kids) {
  const content = <div data-slot="navigation-menu-content"
    class={cn("data-[motion^=from-]:animate-in data-[motion^=to-]:animate-out data-[motion^=from-]:fade-in data-[motion^=to-]:fade-out data-[motion=from-end]:slide-in-from-right-52 data-[motion=from-start]:slide-in-from-left-52 data-[motion=to-end]:slide-out-to-right-52 data-[motion=to-start]:slide-out-to-left-52 group-data-[viewport=false]/navigation-menu:bg-popover group-data-[viewport=false]/navigation-menu:text-popover-foreground group-data-[viewport=false]/navigation-menu:data-open:animate-in group-data-[viewport=false]/navigation-menu:data-closed:animate-out group-data-[viewport=false]/navigation-menu:data-closed:zoom-out-95 group-data-[viewport=false]/navigation-menu:data-open:zoom-in-95 group-data-[viewport=false]/navigation-menu:data-open:fade-in-0 group-data-[viewport=false]/navigation-menu:data-closed:fade-out-0 group-data-[viewport=false]/navigation-menu:ring-foreground/10 p-1 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[viewport=false]/navigation-menu:rounded-lg group-data-[viewport=false]/navigation-menu:shadow group-data-[viewport=false]/navigation-menu:ring-1 group-data-[viewport=false]/navigation-menu:duration-300 data-ending-style:data-activation-direction=left:translate-x-[50%] data-ending-style:data-activation-direction=right:translate-x-[-50%] data-starting-style:data-activation-direction=left:translate-x-[-50%] data-starting-style:data-activation-direction=right:translate-x-[50%] h-full w-auto transition-[opacity,transform,translate] duration-[0.35s] data-ending-style:opacity-0 data-starting-style:opacity-0 **:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none", "h-auto", props.class)}
    {...rest(props, "sideOffset", "inline")}>{kids}</div>;
  // the popup frame (Base UI's NavigationMenuPopup). Sciter: its --popup-width/--popup-height sizing
  // variables do not exist here, so the frame sizes to its content.
  return <div data-slot="navigation-menu-popup" class="bg-popover text-popover-foreground ring-foreground/10 rounded-lg shadow ring-1 outline-none data-ending-style:scale-90 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-90 data-starting-style:opacity-0 relative origin-(--transform-origin) transition-[opacity,transform,width,height,scale,translate] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)]">
    {content}
  </div>;
}

/** active marks the current page; asChild renders the single child element with the link props. */
export function NavigationMenuLink(props, kids) {
  const attrs = {
    "data-slot": "navigation-menu-link", "data-active": on(props.active) ? "" : undefined, "aria-current": on(props.active) ? "page" : undefined,
    class: cn("data-active:data-highlighted:bg-muted data-active:hover:bg-muted data-active:bg-muted/50 focus-visible:ring-ring/50 hover:bg-muted data-highlighted:bg-muted flex items-center gap-2 rounded-lg p-2 text-sm transition-all outline-none focus-visible:ring-3 focus-visible:outline-1 in-data-[slot=navigation-menu-content]:rounded-md [&_svg:not([class*='size-'])]:size-4", props.class), ...rest(props, "active", "asChild", "onSelect"),
  };
  if (props.onSelect) attrs.onClick = props.onSelect;
  if (on(props.asChild)) return slot(kids, attrs, "a");
  return <a {...attrs}>{kids}</a>;
}

/** Kept for API parity: each item opens its own popup in Sciter. */
export function NavigationMenuPositioner() { return null; }
export function NavigationMenuViewport() { return null; }

export function NavigationMenuIndicator(props) {
  return <div data-slot="navigation-menu-indicator" class={cn("data-[state=visible]:animate-in data-[state=hidden]:animate-out data-[state=hidden]:fade-out data-[state=visible]:fade-in top-full z-1 flex h-1.5 items-end justify-center overflow-hidden", props.class)} {...rest(props)}>
    <div class="bg-border rounded-tl-sm shadow-md relative top-[60%] h-2 w-2 rotate-45" />
  </div>;
}
