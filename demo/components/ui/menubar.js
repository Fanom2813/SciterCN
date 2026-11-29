// @name menubar
// @description A visually persistent menu common in desktop applications that provides quick access to a consistent set of commands.
// Sciter: each MenubarMenu is a dropdown menu (native popup + the shared menu engine). The Menubar
// coordinates them: ArrowLeft/Right (in an open menu or on a focused trigger) move to the previous /
// next menu, and while one menu is open, pointing at another trigger switches to it.
//
//   <Menubar>
//     <MenubarMenu>
//       <MenubarTrigger>File</MenubarTrigger>
//       <MenubarContent>
//         <MenubarItem>New Tab <MenubarShortcut>⌘T</MenubarShortcut></MenubarItem>
//         <MenubarSeparator />
//         <MenubarSub><MenubarSubTrigger>Share</MenubarSubTrigger><MenubarSubContent>…</MenubarSubContent></MenubarSub>
//       </MenubarContent>
//     </MenubarMenu>
//   </Menubar>
import { cn, rest, on, takeClass } from "../../lib/utils.js";
import { slot, keyName } from "../../lib/primitives.js";
import { MenuRoot, MenuSub, radioKids, restyle } from "../../lib/menu.js";
import { DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSubTrigger } from "./dropdown-menu.js";
import { Icon } from "../../lib/icons.js";

const MENU = "[data-slot=menubar-menu]";

export class Menubar extends Element {
  this(props = {}, kids = []) { takeClass(this, props); this.props = props; this.kids = kids; }
  render() {
    return <div data-slot="menubar" role="menubar" class={cn("h-8 gap-0.5 rounded-lg border p-[3px] flex items-center", this.userClass)} {...rest(this.props)}>{this.kids}</div>;
  }
  menus() { return [...this.querySelectorAll(MENU)]; }
  openMenu() { return this.menus().find((m) => m.isOpen); }

  /** Move from `menu` to the previous/next one; `open` keeps a menu open (else only focus moves). */
  step(menu, dir, open) {
    const list = this.menus().filter((m) => !m.$("[data-slot=menubar-trigger][disabled]"));
    if (!list.length) return;
    const i = list.indexOf(menu);
    const next = list[(i + (dir === "next" ? 1 : -1) + list.length) % list.length];
    if (next === menu) return;
    if (open) { menu.setOpen(false); next.openFromKeyboard(); }
    next.trigger()?.focus();
  }

  // pointing at another trigger while a menu is open switches menus (like a desktop menu bar)
  ["on mousemove at [data-slot=menubar-trigger]"](evt, trigger) {
    const cur = this.openMenu();
    const menu = trigger.closest(MENU);
    if (cur && menu && cur !== menu) { cur.setOpen(false); menu.setOpen(true); trigger.focus(); }
  }

  // roving focus between closed triggers
  ["on keydown at [data-slot=menubar-trigger]"](evt, trigger) {
    const k = keyName(evt);
    const menu = trigger.closest(MENU);
    if (menu?.isOpen) return false;
    if (k === "ArrowRight" || k === "ArrowLeft") { this.step(menu, k === "ArrowRight" ? "next" : "prev", false); return true; }
    return false;
  }
}

export class MenubarMenu extends MenuRoot {
  slotName = "menubar-menu";
  contentType = MenubarContent;
  triggerSelector = "[data-slot=menubar-trigger]";
  trigger() { return this.$(this.triggerSelector); }
  bar() { return this.parentElement?.closest("[data-slot=menubar]"); }
  popupOptions() {
    const p = this.content?.[1] || {};
    return { side: p.side || "bottom", align: p.align || "start", sideOffset: p.sideOffset ?? 8, alignOffset: p.alignOffset ?? -4 };
  }
  syncPopup() {
    super.syncPopup();
    restyle(this.trigger()); // aria-expanded:bg-muted (attribute-only change)
  }
  openFromKeyboard() {
    this.highlightOnOpen = true;
    this.setOpen(true);
  }
  onPopupOpened(h) {
    super.onPopupOpened(h);
    if (this.highlightOnOpen) {
      this.highlightOnOpen = false;
      h.root.post(() => super["on ^keydown"]({ code: "Home", target: this.trigger() }));
    }
  }
  navigateOut(dir) {
    const bar = this.bar();
    if (!bar) return false;
    bar.step(this, dir, true);
    return true;
  }
  ["on click at [data-slot=menubar-trigger]"]() { this.toggle(); return true; }
}

export function MenubarTrigger(props, kids) {
  return slot(kids, {
    "data-slot": "menubar-trigger", "aria-haspopup": "menu", role: "menuitem",
    class: cn("hover:bg-muted aria-expanded:bg-muted rounded-sm px-1.5 py-[2px] text-sm font-medium flex items-center outline-hidden select-none", props.class),
    ...rest(props, "asChild"),
  }, "button");
}

/** Kept for API parity (Sciter popups need no portal). */
export function MenubarPortal(props, kids) { return kids; }

/** side/align/sideOffset/alignOffset place the menu (defaults: bottom, start, 8, -4). */
export function MenubarContent(props, kids) {
  return <div data-slot="menubar-content" data-menu-content role="menu" data-side={on(props.inline) ? "bottom" : undefined}
    class={cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground min-w-32 rounded-lg p-1 shadow-md ring-1 duration-100 cn-menu-target cn-menu-translucent z-50 max-h-96 overflow-x-hidden overflow-y-auto outline-none", "bg-popover text-popover-foreground data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 min-w-36 rounded-lg p-1 shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 cn-menu-target cn-menu-translucent", props.class)}
    {...rest(props, "side", "align", "sideOffset", "alignOffset", "loop", "inline")}>{kids}</div>;
}

export function MenubarGroup(props, kids) {
  return <DropdownMenuGroup data-slot="menubar-group" {...props}>{kids}</DropdownMenuGroup>;
}

export function MenubarItem(props, kids) {
  return <DropdownMenuItem data-slot="menubar-item" {...props} class={cn("data-highlighted:bg-accent data-highlighted:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:data-highlighted:bg-destructive/10 dark:data-[variant=destructive]:data-highlighted:bg-destructive/20 data-[variant=destructive]:data-highlighted:text-destructive data-[variant=destructive]:*:[svg]:text-destructive! not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground gap-1.5 rounded-md px-1.5 py-1 text-sm data-disabled:opacity-50 data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 group/menubar-item", props.class)}>{kids}</DropdownMenuItem>;
}

export function MenubarCheckboxItem(props, kids) {
  const { checked, onCheckedChange, disabled, inset } = props;
  return <div data-slot="menubar-checkbox-item" data-menu-item role="menuitemcheckbox" aria-checked={on(checked) ? "true" : "false"}
    data-checked={on(checked) ? "" : undefined} data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined} data-keep-open={on(props.keepOpen) ? "" : undefined}
    class={cn("data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:**:text-accent-foreground gap-1.5 rounded-md py-1 pr-1.5 pl-7 text-sm data-inset:pl-7 relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : () => onCheckedChange?.(!on(checked))} {...rest(props, "checked", "onCheckedChange", "disabled", "inset", "keepOpen")}>
    <span class="left-1.5 size-4 [&_svg:not([class*='size-'])]:size-4 pointer-events-none absolute flex items-center justify-center top-1/2 -mt-2">{on(checked) ? <Icon name="check" /> : null}</span>
    {kids}
  </div>;
}

export function MenubarRadioGroup(props, kids) {
  return <div data-slot="menubar-radio-group" role="group" class={props.class}>{radioKids(kids, props.value, props.onValueChange, MenubarRadioItem)}</div>;
}

export function MenubarRadioItem(props, kids) {
  const { checked, onSelect, disabled, inset } = props;
  return <div data-slot="menubar-radio-item" data-menu-item role="menuitemradio" aria-checked={on(checked) ? "true" : "false"}
    data-checked={on(checked) ? "" : undefined} data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined}
    class={cn("data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:**:text-accent-foreground gap-1.5 rounded-md py-1 pr-1.5 pl-7 text-sm data-disabled:opacity-50 data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : onSelect} {...rest(props, "checked", "onSelect", "disabled", "inset", "value")}>
    <span class="left-1.5 size-4 [&_svg:not([class*='size-'])]:size-4 pointer-events-none absolute flex items-center justify-center top-1/2 -mt-2">{on(checked) ? <Icon name="check" /> : null}</span>
    {kids}
  </div>;
}

export function MenubarLabel(props, kids) {
  return <DropdownMenuLabel data-slot="menubar-label" {...props} class={cn("px-1.5 py-1 text-sm font-medium data-inset:pl-7", props.class)}>{kids}</DropdownMenuLabel>;
}

export function MenubarSeparator(props) {
  return <DropdownMenuSeparator data-slot="menubar-separator" {...props} class={cn("bg-border -mx-1 my-1 h-px", props.class)} />;
}

export function MenubarShortcut(props, kids) {
  return <DropdownMenuShortcut data-slot="menubar-shortcut" {...props} class={cn("text-muted-foreground group-focus/menubar-item:text-accent-foreground text-xs tracking-widest ml-auto", props.class)}>{kids}</DropdownMenuShortcut>;
}

export class MenubarSub extends MenuSub {
  this(props = {}, kids = []) { super.this({ ...props, "data-slot": "menubar-sub", contentTypes: [MenubarSubContent] }, kids); }
}

export function MenubarSubTrigger(props, kids) {
  return <DropdownMenuSubTrigger data-slot="menubar-sub-trigger" {...props} class={cn("data-highlighted:bg-accent data-highlighted:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground gap-1.5 rounded-md px-1.5 py-1 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4", props.class)}>{kids}</DropdownMenuSubTrigger>;
}

export function MenubarSubContent(props, kids) {
  return <div data-slot="menubar-sub-content" data-menu-content data-sub-content role="menu"
    class={cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground min-w-[96px] rounded-lg p-1 shadow-lg ring-1 duration-100 cn-menu-target cn-menu-translucent w-auto", "bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 min-w-32 rounded-lg p-1 shadow-lg ring-1 duration-100 cn-menu-target cn-menu-translucent", props.class)}
    {...rest(props, "sideOffset", "alignOffset")}>{kids}</div>;
}
