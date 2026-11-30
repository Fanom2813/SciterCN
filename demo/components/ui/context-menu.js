// @name context-menu
// @description Displays a menu to the user — such as a set of actions or functions — triggered by a right click.
// Sciter: a native <menu> (lib/menu.js) opened at the pointer on right click, or at the trigger with
// Shift+F10 / the Menu key. The engine handles hover highlight, submenus and dismissal.
//
//   <ContextMenu>
//     <ContextMenuTrigger class="flex h-36 w-72 items-center justify-center rounded-xl border border-dashed">Right click here</ContextMenuTrigger>
//     <ContextMenuContent class="w-48">
//       <ContextMenuItem onSelect={…}>Back <ContextMenuShortcut>⌘[</ContextMenuShortcut></ContextMenuItem>
//       <ContextMenuSub><ContextMenuSubTrigger>More Tools</ContextMenuSubTrigger><ContextMenuSubContent>…</ContextMenuSubContent></ContextMenuSub>
//     </ContextMenuContent>
//   </ContextMenu>
import { cn, rest, on } from "../../lib/utils.js";
import { keyName } from "../../lib/primitives.js";
import { NativeMenu, NATIVE_ITEM, menuSurface, subMenu, radioKids } from "../../lib/menu.js";
import { Icon } from "../../lib/icons.js";

export class ContextMenu extends NativeMenu {
  slotName = "context-menu";
  triggerType = ContextMenuTrigger;
  contentType = ContextMenuContent;
  triggerSelector = "[data-slot=context-menu-trigger]";

  renderRoot(kids) {
    // the trigger is usually a block area: the root must not shrink it to inline-block
    return <div data-slot="context-menu" data-state={this.isOpen ? "open" : "closed"} class={cn("contents", this.userClass)}>{kids}</div>;
  }

  openAt(x, y) {
    if (on(this.props.disabled)) return;
    if (this.isOpen) this.setOpen(false);
    this.setOpen(true, { x: Math.round(x), y: Math.round(y), popupAt: 7 });
  }

  ["on contextmenu at [data-slot=context-menu-trigger]"](evt, trigger) {
    trigger.focus();
    this.openAt(evt.windowX ?? evt.clientX ?? 0, evt.windowY ?? evt.clientY ?? 0);
    return true;
  }

  // Sciter may deliver a right button press without a contextmenu event (e.g. synthetic input)
  ["on mousedown at [data-slot=context-menu-trigger]"](evt, trigger) {
    if (!this.isOpen && (evt.button === 2 || evt.buttons === 2)) { trigger.focus(); this.openAt(evt.windowX ?? evt.clientX ?? 0, evt.windowY ?? evt.clientY ?? 0); return true; }
  }

  ["on ^keydown"](evt) {
    const k = keyName(evt);
    if (this.isOpen || !((k === "F10" && evt.shiftKey) || k === "ContextMenu" || evt.code === "KeyAPPS")) return false;
    const b = this.trigger.getBoundingClientRect();
    this.openAt(b.left + 8, b.top + 8);
    return true;
  }
}

export function ContextMenuTrigger(props, kids) {
  return <div data-slot="context-menu-trigger" tabindex="0" class={cn("select-none", "outline-none", props.class)} {...rest(props, "asChild", "menu")}>{kids}{props.menu}</div>;
}

/** Kept for API parity (Sciter popups need no portal). */
export function ContextMenuPortal(props, kids) { return kids; }

export function ContextMenuContent(props, kids) {
  return menuSurface("context-menu-content", props, rest(props, "side", "align", "sideOffset", "alignOffset", "loop", "inline"), kids,
    "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground min-w-36 rounded-lg p-1 shadow-md ring-1 duration-100 overflow-x-hidden overflow-y-auto outline-none");
}

export function ContextMenuGroup(props, kids) {
  return <div data-slot="context-menu-group" role="group" class={props.class} {...rest(props)}>{kids}</div>;
}

export function ContextMenuLabel(props, kids) {
  return <div data-slot="context-menu-label" data-inset={on(props.inset) ? "" : undefined} class={cn("text-muted-foreground px-1.5 py-1 text-xs font-medium data-inset:pl-7", props.class)} {...rest(props, "inset")}>{kids}</div>;
}

/** onSelect(evt) runs on click/Enter; the menu then closes (keepOpen keeps it open). */
export function ContextMenuItem(props, kids) {
  const { inset, variant = "default", disabled, onSelect, keepOpen } = props;
  return <li data-slot="context-menu-item" data-menu-item role="menuitem" data-inset={on(inset) ? "" : undefined} data-variant={variant}
    data-disabled={on(disabled) ? "" : undefined} aria-disabled={on(disabled) ? "true" : undefined} data-keep-open={on(keepOpen) ? "" : undefined}
    class={cn(NATIVE_ITEM, "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:data-highlighted:bg-destructive/10 dark:data-[variant=destructive]:data-highlighted:bg-destructive/20 data-[variant=destructive]:data-highlighted:text-destructive data-[variant=destructive]:*:[svg]:text-destructive data-highlighted:*:[svg]:text-accent-foreground gap-1.5 rounded-md px-1.5 py-1 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 group/context-menu-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : onSelect} {...rest(props, "inset", "variant", "disabled", "onSelect", "keepOpen", "onClick")}>{kids}</li>;
}

export function ContextMenuSub(props, kids) { return subMenu(kids, ContextMenuSubTrigger, ContextMenuSubContent); }

export function ContextMenuSubTrigger(props, kids) {
  const { inset, disabled, submenu } = props;
  return <li data-slot="context-menu-sub-trigger" data-menu-item data-sub-trigger role="menuitem" aria-haspopup="menu" data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined}
    class={cn(NATIVE_ITEM, "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground gap-1.5 rounded-md px-1.5 py-1 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 flex cursor-default items-center outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    {...rest(props, "inset", "disabled", "submenu")}>
    {kids}
    <Icon name="chevron-right" class="cn-rtl-flip ml-auto" />
    {submenu}
  </li>;
}

/** Same markup as ContextMenuContent (shadcn renders the sub content with ContextMenuContent). */
export function ContextMenuSubContent(props, kids) {
  return menuSurface("context-menu-sub-content", props, rest(props, "side", "align", "sideOffset", "alignOffset", "loop"), kids,
    "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground min-w-36 rounded-lg p-1 ring-1 duration-100 shadow-lg outline-none");
}

export function ContextMenuCheckboxItem(props, kids) {
  const { checked, onCheckedChange, disabled, inset } = props;
  return <li data-slot="context-menu-checkbox-item" data-menu-item role="menuitemcheckbox" aria-checked={on(checked) ? "true" : "false"}
    data-checked={on(checked) ? "" : undefined} data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined} data-keep-open={on(props.keepOpen) ? "" : undefined}
    class={cn(NATIVE_ITEM, "data-highlighted:bg-accent data-highlighted:text-accent-foreground gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : () => onCheckedChange?.(!on(checked))} {...rest(props, "checked", "onCheckedChange", "disabled", "inset", "keepOpen")}>
    <span class="absolute right-2 pointer-events-none top-1/2 -mt-2 flex size-4 items-center justify-center">{on(checked) ? <Icon name="check" /> : null}</span>
    {kids}
  </li>;
}

export function ContextMenuRadioGroup(props, kids) {
  return <div data-slot="context-menu-radio-group" role="group" class={props.class}>{radioKids(kids, props.value, props.onValueChange, ContextMenuRadioItem)}</div>;
}

export function ContextMenuRadioItem(props, kids) {
  const { checked, onSelect, disabled, inset } = props;
  return <li data-slot="context-menu-radio-item" data-menu-item role="menuitemradio" aria-checked={on(checked) ? "true" : "false"}
    data-checked={on(checked) ? "" : undefined} data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined}
    class={cn(NATIVE_ITEM, "data-highlighted:bg-accent data-highlighted:text-accent-foreground gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : onSelect} {...rest(props, "checked", "onSelect", "disabled", "inset", "value")}>
    <span class="absolute right-2 pointer-events-none top-1/2 -mt-2 flex size-4 items-center justify-center">{on(checked) ? <Icon name="check" /> : null}</span>
    {kids}
  </li>;
}

export function ContextMenuSeparator(props) {
  return <div data-slot="context-menu-separator" role="separator" class={cn("bg-border -mx-1 my-1 h-px", props.class)} {...rest(props)} />;
}

export function ContextMenuShortcut(props, kids) {
  return <span data-slot="context-menu-shortcut" class={cn("text-muted-foreground group-focus/context-menu-item:text-accent-foreground ml-auto text-xs tracking-widest", props.class)} {...rest(props)}>{kids}</span>;
}
