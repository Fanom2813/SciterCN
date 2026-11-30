// @name sidebar
// @description A composable, themeable and customizable sidebar component.
// @status partial
// @notes No React context: SidebarProvider is the state owner and its descendants find it through the
// DOM (useSidebar(element)); Sidebar and the menu tooltips subscribe to it. The mobile sheet is an in-window
// layer (openLayer) shown below the md breakpoint (window width < 768px, tracked on window resize).
// The cookie becomes opt-in persistence with Sciter's @storage (persist / persistKey props). The stacked
// peer variant md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2 does not compile correctly in
// SciterWind (inset + collapsed keeps its left margin at 0).
// Sciter: Ctrl/Cmd+B toggles; the sidebar container is position:fixed like on the web — inside a
// bounded box (e.g. a demo) give <Sidebar class="absolute h-full"> and the provider "relative".
//
//   <SidebarProvider>
//     <Sidebar collapsible="icon"> <SidebarHeader/> <SidebarContent> <SidebarGroup> <SidebarMenu>
//       <SidebarMenuItem><SidebarMenuButton isActive tooltip="Home"><Icon name="house" /><span>Home</span></SidebarMenuButton></SidebarMenuItem>
//     </SidebarMenu> </SidebarGroup> </SidebarContent> <SidebarRail /> </Sidebar>
//     <SidebarInset> <header><SidebarTrigger /></header> … </SidebarInset>
//   </SidebarProvider>
import { cn, cva, rest, on, takeClass } from "../../lib/utils.js";
import { slot, openLayer, flatKids, restyle } from "../../lib/primitives.js";
import { Button } from "./button.js";
import { Input } from "./input.js";
import { Separator } from "./separator.js";
import { Tooltip, TooltipContent } from "./tooltip.js";
import { Icon } from "../../lib/icons.js";

// widths: --sidebar-width 16rem / --sidebar-width-icon 3rem in lib/sciter-cn.css ([data-slot=sidebar-wrapper])
const SIDEBAR_WIDTH_MOBILE = "18rem";
const SIDEBAR_KEYBOARD_SHORTCUT = "b";
const MOBILE_BREAKPOINT = 768;

/** The nearest SidebarProvider API for an element: { state, open, setOpen, openMobile, setOpenMobile, isMobile, toggleSidebar }. */
export function useSidebar(el) {
  let p = el;
  while (p && !(p instanceof SidebarProviderRoot)) p = p.parentElement;
  if (!p) throw new Error("useSidebar must be used within a SidebarProvider.");
  return p.api;
}

function windowWidth() {
  try { return Window.this.box("dimension", "client")[0]; } catch { return document.documentElement.getBoundingClientRect().width; }
}

// ── persistence (opt-in, Sciter @storage) ───────────────────────────────────────────────────────────
let dbPromise = null;
function stateDb() {
  if (!dbPromise) dbPromise = (async () => {
    const storage = await import("@storage");
    const env = await import("@env");
    const db = storage.open(env.path("appdata") + "sciter-cn-state.db");
    db.root ||= {};
    return db;
  })().catch(() => null);
  return dbPromise;
}

// Sciter: when a class component re-renders (componentUpdate), its root's class is reset to the class
// attribute its parent gave it, dropping the classes render() returned. So each stateful component is a
// function that merges the classes and renders the class-component root with the final class.
export function SidebarProvider(props, kids) {
  return <SidebarProviderRoot {...props} class={cn("group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar", props.class)}>{kids}</SidebarProviderRoot>;
}

export class SidebarProviderRoot extends Element {
  #open = undefined;
  #openMobile = false;
  #isMobile = false;
  #subs = new Set();
  this(props = {}, kids = []) {
    takeClass(this, props);
    this.props = props;
    this.kids = kids;
    if (props.open !== undefined) {
      const was = this.#open;
      this.#open = on(props.open);
      if (was !== undefined && was !== this.#open) this.post(() => { this.notify(); this.post(() => this.restyleState()); }); // controlled change
    }
    else if (this.#open === undefined) this.#open = props.defaultOpen === undefined ? true : on(props.defaultOpen);
    this.#isMobile = windowWidth() < MOBILE_BREAKPOINT;
  }
  get state() { return this.#open ? "expanded" : "collapsed"; }
  get api() {
    return {
      state: this.state, open: this.#open, isMobile: this.#isMobile, openMobile: this.#openMobile,
      setOpen: (v) => this.setOpen(typeof v === "function" ? v(this.#open) : v),
      setOpenMobile: (v) => this.setOpenMobile(typeof v === "function" ? v(this.#openMobile) : v),
      toggleSidebar: () => this.toggleSidebar(),
      provider: this,
    };
  }
  subscribe(c) { this.#subs.add(c); return () => this.#subs.delete(c); }
  notify() { for (const c of [...this.#subs]) { try { c.componentUpdate(); } catch {} } }

  setOpen(v) {
    v = !!v;
    if (v === this.#open) return;
    if (this.props.open === undefined) this.#open = v;
    this.props.onOpenChange?.(v);
    const key = this.persistKey();
    if (key) stateDb().then((db) => { if (db) { db.root[key] = v; db.commit?.(); } });
    this.componentUpdate();
    this.notify();
    this.post(() => this.restyleState());
  }
  /** Sciter does not restyle for data-* changes made by a patch: restyle what keys on the sidebar state
   *  (the sidebar group, and the inset's peer-data-[state] margin) instead of the whole app. */
  restyleState() {
    for (const sb of this.querySelectorAll("[data-slot=sidebar]")) {
      restyle(sb);
      const peer = sb.nextElementSibling;
      if (sb.getAttribute("data-variant") === "inset" && peer?.getAttribute("data-slot") === "sidebar-inset") restyle(peer);
    }
  }
  setOpenMobile(v) { v = !!v; if (v === this.#openMobile) return; this.#openMobile = v; this.notify(); }
  toggleSidebar() { return this.#isMobile ? this.setOpenMobile(!this.#openMobile) : this.setOpen(!this.#open); }
  persistKey() { const p = this.props.persist ?? this.props.persistKey; return p ? (typeof p === "string" && p !== "" ? p : "sidebar_state") : null; }

  componentDidMount() {
    this.onKey = (evt) => {
      if ((evt.code === "KeyB" || evt.key === SIDEBAR_KEYBOARD_SHORTCUT) && (evt.ctrlKey || evt.metaKey) && !evt.shiftKey && !evt.altKey) { this.toggleSidebar(); return true; }
    };
    document.on("^keydown", this.onKey); // sinking phase: also fires when nothing has focus
    this.onSize = () => {
      const m = windowWidth() < MOBILE_BREAKPOINT;
      if (m !== this.#isMobile) { this.#isMobile = m; if (!m) this.#openMobile = false; this.componentUpdate(); this.notify(); }
    };
    try { Window.this.on("size", this.onSize); } catch {}
    const key = this.persistKey();
    if (key && this.props.open === undefined) stateDb().then((db) => { const v = db?.root?.[key]; if (typeof v === "boolean" && v !== this.#open) { this.#open = v; this.componentUpdate(); this.notify(); this.post(() => this.restyleState()); } });
  }
  componentWillUnmount() { try { if (this.onKey) document.off(this.onKey); } catch {} try { if (this.onSize) Window.this.off(this.onSize); } catch {} }

  render() {
    const cls = this.userClass;
    return <div data-slot="sidebar-wrapper" data-state={this.state} data-mobile={this.#isMobile ? "true" : undefined}
      style={this.props.style || undefined /* default widths: lib/sciter-cn.css (an inline var style here would restyle the whole app on each toggle) */}
      class={cls} {...rest(this.props, "defaultOpen", "open", "onOpenChange", "style", "persist", "persistKey")}>{this.kids}</div>;
  }

  ["on click at [data-sidebar=trigger]"]() { this.toggleSidebar(); }
  ["on click at [data-sidebar=rail]"]() { this.toggleSidebar(); return true; }
}

/** Base for components that re-render when the provider changes. */
class SidebarConsumer extends Element {
  this(props = {}, kids = []) {
    takeClass(this, props); this.props = props; this.kids = kids; }
  get sidebar() {
    let p = this.parentElement;
    while (p && !(p instanceof SidebarProviderRoot)) p = p.parentElement;
    return p ? p.api : null;
  }
  componentDidMount() {
    let p = this.parentElement;
    while (p && !(p instanceof SidebarProviderRoot)) p = p.parentElement;
    if (p) { this.unsub = p.subscribe(this); this.componentUpdate(); }
  }
  componentWillUnmount() { try { this.unsub?.(); } catch {} } // teardown of a closing document can throw
}

/** <Sidebar side variant collapsible class> — `class` goes to the sidebar container, as in shadcn. */
export function Sidebar(props, kids) {
  // Reactor appends a function component's class prop to the element it renders; moving it to
  // containerClass keeps the caller's class off the sidebar root (it belongs to the container). The props
  // object can be rendered more than once, so the class is stashed on it.
  if (props.class != null) { props.containerClass = cn(props.containerClass, props.class); delete props.class; }
  if (props.className != null) { props.containerClass = cn(props.containerClass, props.className); delete props.className; }
  return <SidebarRoot {...props} class="group peer hidden text-sidebar-foreground md:block">{kids}</SidebarRoot>;
}

export class SidebarRoot extends SidebarConsumer {
  #layer = null;
  render() {
    const { side = "left", variant = "sidebar", collapsible = "offcanvas" } = this.props;
    const sb = this.sidebar || { state: "expanded", isMobile: false, openMobile: false };
    const kids = this.kids;
    const extra = rest(this.props, "side", "variant", "collapsible", "dir", "containerClass");
    const containerClass = this.props.containerClass;
    if (collapsible === "none") {
      this.syncMobile(false);
      return <div data-slot="sidebar" class={cn("flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground", containerClass)} {...extra}>{kids}</div>;
    }
    if (sb.isMobile) {
      this.syncMobile(sb.openMobile, side);
      return <div data-slot="sidebar" data-mobile="true" data-state={sb.openMobile ? "open" : "closed"} class="hidden" />;
    }
    this.syncMobile(false);
    const state = sb.state;
    const floating = variant === "floating" || variant === "inset";
    // sc-collapsed: Sciter restyles on a real class change, not on data-* alone (without it the header and
    // footer stayed hidden after expanding again)
    return <div class={cn("group peer hidden text-sidebar-foreground md:block", state === "collapsed" && "sc-collapsed")} data-state={state} data-collapsible={state === "collapsed" ? collapsible : ""} data-variant={variant} data-side={side} data-slot="sidebar">
      <div data-slot="sidebar-gap" class={cn(
        "transition-[width] duration-200 ease-linear relative w-(--sidebar-width) bg-transparent",
        "group-data-[collapsible=offcanvas]:w-0",
        "group-data-[side=right]:rotate-180",
        floating ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)"
      )} />
      <div data-slot="sidebar-container" data-side={side} class={cn(
        "fixed inset-y-0 z-10 hidden w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)] md:flex",
        floating ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l",
        containerClass
      )} {...extra}>
        <div data-sidebar="sidebar" data-slot="sidebar-inner" class="bg-sidebar group-data-[variant=floating]:ring-sidebar-border group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:shadow-sm group-data-[variant=floating]:ring-1 flex size-full flex-col">{kids}</div>
      </div>
    </div>;
  }

  mobileContent(side) {
    return <div data-slot="sheet-portal" class="fixed inset-0 z-50">
      <div data-slot="sheet-overlay" data-overlay data-open data-state="open"
        class="bg-black/10 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 z-50 transition-opacity duration-150 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
      <div data-slot="sidebar" data-sidebar="sidebar" data-mobile="true" data-side={side} data-open data-state="open" role="dialog" aria-modal="true" aria-label="Sidebar"
        class={cn("bg-popover text-popover-foreground fixed z-50 flex flex-col gap-4 bg-clip-padding text-sm shadow-lg transition duration-200 ease-in-out data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm", "w-(--sidebar-width) data-[side=left]:w-(--sidebar-width) data-[side=right]:w-(--sidebar-width) sm:max-w-none bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden",
          side === "left" ? "data-open:animate-in data-open:slide-in-from-left data-closed:animate-out data-closed:slide-out-to-left" : "data-open:animate-in data-open:slide-in-from-right data-closed:animate-out data-closed:slide-out-to-right")}
        style={`--sidebar-width: ${SIDEBAR_WIDTH_MOBILE};`}>
        <div class="sr-only"><h2>Sidebar</h2><p>Displays the mobile sidebar.</p></div>
        <div class="flex h-full w-full flex-col">{this.kids}</div>
      </div>
    </div>;
  }

  syncMobile(open, side = "left") {
    this.post(() => {
      if (open) {
        const content = this.mobileContent(side);
        if (!this.#layer) {
          this.#layer = openLayer(content, { owner: this, exitMs: 200, onRequestClose: () => { this.sidebar?.setOpenMobile(false); return false; } });
          // Sciter does not always post "click" on a plain div (seen with engine-level input), so a
          // press + release on the overlay also closes the sheet
          let down = false;
          this.#layer.host.on("mousedown", "[data-slot=sheet-overlay]", () => { down = true; });
          this.#layer.host.on("mouseup", "[data-slot=sheet-overlay]", () => { if (down) this.sidebar?.setOpenMobile(false); down = false; });
        }
        else this.#layer.update(content);
      } else if (this.#layer) { const l = this.#layer; this.#layer = null; l.close(); }
    });
  }
  componentWillUnmount() { try { super.componentWillUnmount(); this.#layer?.close(); this.#layer = null; } catch {} }
}

export function SidebarTrigger(props) {
  return <Button data-sidebar="trigger" data-slot="sidebar-trigger" variant="ghost" size="icon-sm" class={cn("", props.class)} {...rest(props)}>
    <Icon name="panel-left" class="cn-rtl-flip" />
    <span class="sr-only">Toggle Sidebar</span>
  </Button>;
}

export function SidebarRail(props) {
  return <button data-sidebar="rail" data-slot="sidebar-rail" aria-label="Toggle Sidebar" tabindex="-1" title="Toggle Sidebar"
    class={cn(
      "hover:after:bg-sidebar-border absolute inset-y-0 z-20 hidden w-4 transition-all ease-linear group-data-[side=left]:-right-4 group-data-[side=right]:left-0 after:absolute after:inset-y-0 after:start-1/2 after:w-[2px] sm:flex ltr:-translate-x-1/2 rtl:-translate-x-1/2",
      "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize",
      "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
      "group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full hover:group-data-[collapsible=offcanvas]:bg-sidebar",
      "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2",
      "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2",
      props.class
    )} {...rest(props)} />;
}

// Sciter never shrinks a width:100% flex item, so the inset takes the remaining width with width:*.
export function SidebarInset(props, kids) {
  return <main data-slot="sidebar-inset" class={cn("bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2 relative flex w-full flex-1 flex-col", "w-[*]", props.class)} {...rest(props)}>{kids}</main>;
}

export function SidebarInput(props) {
  return <Input data-slot="sidebar-input" data-sidebar="input" class={cn("bg-background h-8 w-full shadow-none", props.class)} {...rest(props)} />;
}

export function SidebarHeader(props, kids) {
  return <div data-slot="sidebar-header" data-sidebar="header" class={cn("gap-2 p-2 flex flex-col", props.class)} {...rest(props)}>{kids}</div>;
}

export function SidebarFooter(props, kids) {
  return <div data-slot="sidebar-footer" data-sidebar="footer" class={cn("gap-2 p-2 flex flex-col", props.class)} {...rest(props)}>{kids}</div>;
}

export function SidebarSeparator(props) {
  return <Separator data-slot="sidebar-separator" data-sidebar="separator" class={cn("bg-sidebar-border mx-2 w-auto", props.class)} {...rest(props)} />;
}

export function SidebarContent(props, kids) {
  return <div data-slot="sidebar-content" data-sidebar="content" class={cn("no-scrollbar gap-0 flex min-h-0 flex-1 flex-col overflow-auto group-data-[collapsible=icon]:overflow-hidden", props.class)} {...rest(props)}>{kids}</div>;
}

export function SidebarGroup(props, kids) {
  return <div data-slot="sidebar-group" data-sidebar="group" class={cn("p-2 relative flex w-full min-w-0 flex-col", props.class)} {...rest(props)}>{kids}</div>;
}

export function SidebarGroupLabel(props, kids) {
  const attrs = { "data-slot": "sidebar-group-label", "data-sidebar": "group-label", class: cn("text-sidebar-foreground/70 ring-sidebar-ring h-8 rounded-md px-2 text-xs font-medium transition-[margin,opacity] duration-200 ease-linear group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0 focus-visible:ring-2 [&>svg]:size-4 flex shrink-0 items-center outline-hidden [&>svg]:shrink-0", props.class), ...rest(props, "asChild") };
  return on(props.asChild) ? slot(kids, attrs, "div") : <div {...attrs}>{kids}</div>;
}

export function SidebarGroupAction(props, kids) {
  const attrs = { "data-slot": "sidebar-group-action", "data-sidebar": "group-action",
    class: cn("text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground absolute top-3.5 right-3 w-5 rounded-md p-0 focus-visible:ring-2 [&>svg]:size-4 flex aspect-square items-center justify-center outline-hidden transition-transform group-data-[collapsible=icon]:hidden after:absolute md:after:hidden [&>svg]:shrink-0", props.class), ...rest(props, "asChild") };
  return on(props.asChild) ? slot(kids, attrs, "button") : <button {...attrs}>{kids}</button>;
}

export function SidebarGroupContent(props, kids) {
  return <div data-slot="sidebar-group-content" data-sidebar="group-content" class={cn("text-sm w-full", props.class)} {...rest(props)}>{kids}</div>;
}

export function SidebarMenu(props, kids) {
  return <ul data-slot="sidebar-menu" data-sidebar="menu" class={cn("gap-0 flex w-full min-w-0 flex-col", props.class)} {...rest(props)}>{kids}</ul>;
}

export function SidebarMenuItem(props, kids) {
  return <li data-slot="sidebar-menu-item" data-sidebar="menu-item" class={cn("group/menu-item relative", props.class)} {...rest(props)}>{kids}</li>;
}

const SCITER_TRUNCATE = "[&>span:last-child]:h-5";

export const sidebarMenuButtonVariants = cva(
  "ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground data-open:hover:bg-sidebar-accent data-open:hover:text-sidebar-accent-foreground gap-2 rounded-md p-2 text-left text-sm transition-[width,height,padding] group-has-data-[sidebar=menu-action]/menu-item:pr-8 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! focus-visible:ring-2 data-active:font-medium peer/menu-button group/menu-button flex w-full items-center overflow-hidden outline-hidden disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate"
    // Sciter: a truncated (overflow:hidden) span is clipped to the font's content area, cutting descenders,
    // unless it has an explicit height
    + " " + SCITER_TRUNCATE,
  {
    variants: {
      variant: { default: "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground", outline: "bg-background hover:bg-sidebar-accent hover:text-sidebar-accent-foreground shadow-[0_0_0_1px_var(--sidebar-border)] hover:shadow-[0_0_0_1px_var(--sidebar-accent)]" },
      size: { default: "h-8 text-sm", sm: "h-7 text-xs", lg: "h-12 text-sm group-data-[collapsible=icon]:p-0!" },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

/** Tooltip for collapsed menu buttons: only opens while the sidebar is collapsed (and not mobile). */
class SidebarMenuTooltip extends Tooltip {
  triggerSelector = "[data-sidebar=menu-button]";
  renderRoot(kids) { return <span data-slot="tooltip" class="block">{kids}</span>; }
  get enabled() {
    const sb = this.closest("[data-slot=sidebar]");
    return !!sb && sb.getAttribute("data-state") === "collapsed" && sb.getAttribute("data-mobile") !== "true";
  }
  ["on mouseenter"]() { if (this.enabled) super["on mouseenter"](); }
  ["on focusin"]() { if (this.enabled) super["on focusin"](); }
}

/**
 * <SidebarMenuButton isActive size="default|sm|lg" variant="default|outline" tooltip="Home" asChild>…</SidebarMenuButton>
 * tooltip: string or TooltipContent props ({ children, side, … }); shown only when the sidebar is collapsed.
 */
export function SidebarMenuButton(props, kids) {
  if (props.tooltip) {
    // Reactor copies a function component's class/id onto the element it renders (here the tooltip
    // wrapper); they belong on the button, so they are moved to buttonClass/buttonId (the props object
    // can be rendered more than once, so they are stashed on it).
    if (props.class != null) { props.buttonClass = cn(props.buttonClass, props.class); delete props.class; }
    if (props.id != null) { props.buttonId = props.id; delete props.id; }
  }
  const { isActive = false, variant = "default", size = "default", tooltip } = props;
  const attrs = {
    "data-slot": "sidebar-menu-button", "data-sidebar": "menu-button", "data-size": size, "data-active": on(isActive) ? "" : undefined,
    // Sciter does not restyle when only data-active changes; the class change does (else old items stay highlighted)
    class: cn(sidebarMenuButtonVariants({ variant, size }), on(isActive) && "sc-active", props.buttonClass, props.class),
    id: props.buttonId ?? props.id,
    ...rest(props, "isActive", "variant", "size", "tooltip", "asChild", "buttonClass", "buttonId", "id"),
  };
  const comp = on(props.asChild) ? slot(kids, attrs, "button") : <button {...attrs}>{kids}</button>;
  if (!tooltip) return comp;
  const tp = typeof tooltip === "string" ? { children: tooltip } : tooltip;
  const { children, ...tprops } = tp;
  return <SidebarMenuTooltip delayDuration={0}>{comp}<TooltipContent side="right" align="center" {...tprops}>{children}</TooltipContent></SidebarMenuTooltip>;
}

export function SidebarMenuAction(props, kids) {
  const attrs = { "data-slot": "sidebar-menu-action", "data-sidebar": "menu-action",
    class: cn("text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground peer-hover/menu-button:text-sidebar-accent-foreground absolute top-1.5 right-1 aspect-square w-5 rounded-md p-0 peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 focus-visible:ring-2 [&>svg]:size-4 flex items-center justify-center outline-hidden transition-transform group-data-[collapsible=icon]:hidden after:absolute md:after:hidden [&>svg]:shrink-0",
      on(props.showOnHover) && "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 peer-data-active/menu-button:text-sidebar-accent-foreground aria-expanded:opacity-100 md:opacity-0",
      props.class),
    ...rest(props, "asChild", "showOnHover") };
  return on(props.asChild) ? slot(kids, attrs, "button") : <button {...attrs}>{kids}</button>;
}

export function SidebarMenuBadge(props, kids) {
  return <div data-slot="sidebar-menu-badge" data-sidebar="menu-badge" class={cn("text-sidebar-foreground peer-hover/menu-button:text-sidebar-accent-foreground peer-data-active/menu-button:text-sidebar-accent-foreground pointer-events-none absolute right-1 h-5 min-w-5 rounded-md px-1 text-xs font-medium peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 flex items-center justify-center tabular-nums select-none group-data-[collapsible=icon]:hidden", props.class)} {...rest(props)}>{kids}</div>;
}

export function SidebarMenuSkeleton(props) {
  // Random width between 50 to 90%.
  const width = props.width || `${Math.floor(Math.random() * 40) + 50}%`;
  return <div data-slot="sidebar-menu-skeleton" data-sidebar="menu-skeleton" class={cn("h-8 gap-2 rounded-md px-2 flex items-center", props.class)} {...rest(props, "showIcon", "width")}>
    {on(props.showIcon) ? <div data-slot="skeleton" class="bg-muted size-4 rounded-md animate-pulse" data-sidebar="menu-skeleton-icon" /> : null}
    {/* Sciter: a custom property cannot drive max-width here, so the random width is set directly */}
    <div data-slot="skeleton" class="bg-muted rounded-md h-4 animate-pulse flex-1" data-sidebar="menu-skeleton-text" style={`max-width: ${width};`} />
  </div>;
}

export function SidebarMenuSub(props, kids) {
  return <ul data-slot="sidebar-menu-sub" data-sidebar="menu-sub" class={cn("border-sidebar-border mx-3.5 translate-x-px gap-1 border-l px-2.5 py-0.5 group-data-[collapsible=icon]:hidden flex min-w-0 flex-col", props.class)} {...rest(props)}>{kids}</ul>;
}

export function SidebarMenuSubItem(props, kids) {
  return <li data-slot="sidebar-menu-sub-item" data-sidebar="menu-sub-item" class={cn("group/menu-sub-item relative", props.class)} {...rest(props)}>{kids}</li>;
}

export function SidebarMenuSubButton(props, kids) {
  const { size = "md", isActive = false } = props;
  const attrs = { "data-slot": "sidebar-menu-sub-button", "data-sidebar": "menu-sub-button", "data-size": size, "data-active": on(isActive) ? "" : undefined,
    class: cn("text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground [&>svg]:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground h-7 gap-2 rounded-md px-2 focus-visible:ring-2 data-[size=md]:text-sm data-[size=sm]:text-xs [&>svg]:size-4 flex min-w-0 -translate-x-px items-center overflow-hidden outline-hidden group-data-[collapsible=icon]:hidden disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>span:last-child]:truncate [&>svg]:shrink-0", SCITER_TRUNCATE, props.class),
    ...rest(props, "size", "isActive", "asChild") };
  return on(props.asChild) ? slot(kids, attrs, "a") : <a {...attrs}>{kids}</a>;
}
