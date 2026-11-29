// @name context-menu
// @description Displays a menu to the user — such as a set of actions or functions — triggered by a right click.
// Sciter: a right click on the trigger area opens a native popup window with its top-left corner at
// the pointer (element.popup() with x/y, see lib/overlay-extra.js openPopupAt); Shift+F10 / the Menu key open it at the
// trigger. The shared menu engine (lib/menu.js) handles keys, hover, submenus, check and radio items;
// the trigger area takes focus so the keys reach it.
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
import { openPopupAt } from "../../lib/overlay-extra.js";
import { MenuRoot, MenuSub, radioKids, restyle } from "../../lib/menu.js";
import { Icon } from "../../lib/icons.js";

export class ContextMenu extends MenuRoot {
  slotName = "context-menu";
  contentType = ContextMenuContent;
  triggerSelector = "[data-slot=context-menu-trigger]";
  point = { x: 0, y: 0 };

  renderRoot(kids) {
    // the trigger is usually a block area: the root must not shrink it to inline-block
    return <div data-slot="context-menu" data-state={this.isOpen ? "open" : "closed"} class={cn("contents", this.userClass)}>{kids}</div>;
  }

  /** Like PopupRoot.syncPopup, but the popup's top-left corner opens at the pointer. */
  syncPopup() {
    const trigger = this.anchor();
    if (this.isOpen && this.content) {
      if (this.popupHandle?.isOpen) this.popupHandle.update(this.content);
      else {
        const p = this.content[1] || {};
        this.popupHandle = openPopupAt(trigger, this.content, {
          x: this.point.x + (p.alignOffset ?? 0), y: this.point.y + (p.sideOffset ?? 0), side: p.side || "right",
          onClose: () => { this.popupHandle = null; this.setOpen(false); this.onPopupClosed?.(); },
        });
        this.onPopupOpened(this.popupHandle);
        this.popupHandle.root.on("click", "[data-close]", () => this.setOpen(false));
      }
      trigger?.setAttribute("data-popup-open", ""); restyle(trigger);
    } else {
      if (this.popupHandle) { const h = this.popupHandle; this.popupHandle = null; h.close(); }
      trigger?.removeAttribute("data-popup-open"); restyle(trigger);
    }
    restyle(trigger);
  }

  openAt(x, y) {
    if (on(this.props.disabled)) return;
    this.point = { x, y };
    // already open: close the old popup now, then reopen at the new point
    if (this.popupHandle) { const h = this.popupHandle; this.popupHandle = null; h.close(); }
    this.setOpen(true);
  }

  ["on contextmenu at [data-slot=context-menu-trigger]"](evt, trigger) {
    trigger.focus();
    this.openAt(evt.windowX ?? evt.clientX ?? 0, evt.windowY ?? evt.clientY ?? 0);
    return true;
  }
  // Sciter may deliver a right button press without a contextmenu event (e.g. synthetic input)
  ["on mousedown at [data-slot=context-menu-trigger]"](evt, trigger) {
    if (evt.button === 2 || evt.buttons === 2) { trigger.focus(); this.openAt(evt.windowX ?? evt.clientX ?? 0, evt.windowY ?? evt.clientY ?? 0); return true; }
  }

  ["on ^keydown"](evt) {
    if (!this.isOpen) {
      const k = keyName(evt);
      if ((k === "F10" && evt.shiftKey) || k === "ContextMenu" || evt.code === "KeyAPPS") {
        const t = this.anchor();
        const b = t.getBoundingClientRect();
        this.openAt(b.left + 8, b.top + 8);
        this.post(() => this.container && super["on ^keydown"]({ code: "Home", target: t }));
        return true;
      }
      return false; // ArrowDown / Enter do not open a context menu
    }
    return super["on ^keydown"](evt);
  }
}

export function ContextMenuTrigger(props, kids) {
  return <div data-slot="context-menu-trigger" tabindex="0" class={cn("select-none", "outline-none", props.class)} {...rest(props, "asChild")}>{kids}</div>;
}

/** Kept for API parity (Sciter popups need no portal). */
export function ContextMenuPortal(props, kids) { return kids; }

export function ContextMenuContent(props, kids) {
  return <div data-slot="context-menu-content" data-menu-content role="menu" data-side={on(props.inline) ? "right" : undefined}
    class={cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground min-w-36 rounded-lg p-1 shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 cn-menu-target cn-menu-translucent z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none", "max-h-none", props.class)}
    {...rest(props, "side", "align", "sideOffset", "alignOffset", "loop", "inline")}>{kids}</div>;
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
  return <div data-slot="context-menu-item" data-menu-item role="menuitem" data-inset={on(inset) ? "" : undefined} data-variant={variant}
    data-disabled={on(disabled) ? "" : undefined} aria-disabled={on(disabled) ? "true" : undefined} data-keep-open={on(keepOpen) ? "" : undefined}
    class={cn("data-highlighted:bg-accent data-highlighted:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:data-highlighted:bg-destructive/10 dark:data-[variant=destructive]:data-highlighted:bg-destructive/20 data-[variant=destructive]:data-highlighted:text-destructive data-[variant=destructive]:*:[svg]:text-destructive data-highlighted:*:[svg]:text-accent-foreground gap-1.5 rounded-md px-1.5 py-1 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 group/context-menu-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : onSelect} {...rest(props, "inset", "variant", "disabled", "onSelect", "keepOpen", "onClick")}>{kids}</div>;
}

export class ContextMenuSub extends MenuSub {
  this(props = {}, kids = []) { super.this({ ...props, "data-slot": "context-menu-sub", contentTypes: [ContextMenuSubContent] }, kids); }
}

export function ContextMenuSubTrigger(props, kids) {
  const { inset, disabled } = props;
  return <div data-slot="context-menu-sub-trigger" data-menu-item data-sub-trigger role="menuitem" aria-haspopup="menu" data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined}
    class={cn("data-highlighted:bg-accent data-highlighted:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground gap-1.5 rounded-md px-1.5 py-1 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 flex cursor-default items-center outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    {...rest(props, "inset", "disabled")}>
    {kids}
    <Icon name="chevron-right" class="cn-rtl-flip ml-auto" />
  </div>;
}

/** Same markup as ContextMenuContent (shadcn renders the sub content with ContextMenuContent). */
export function ContextMenuSubContent(props, kids) {
  return <div data-slot="context-menu-sub-content" data-menu-content data-sub-content role="menu"
    class={cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground min-w-36 rounded-lg p-1 shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 cn-menu-target cn-menu-translucent z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none", "max-h-none", "shadow-lg cn-menu-target cn-menu-translucent", props.class)}
    {...rest(props, "side", "align", "sideOffset", "alignOffset", "loop")}>{kids}</div>;
}

export function ContextMenuCheckboxItem(props, kids) {
  const { checked, onCheckedChange, disabled, inset } = props;
  return <div data-slot="context-menu-checkbox-item" data-menu-item role="menuitemcheckbox" aria-checked={on(checked) ? "true" : "false"}
    data-checked={on(checked) ? "" : undefined} data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined} data-keep-open={on(props.keepOpen) ? "" : undefined}
    class={cn("data-highlighted:bg-accent data-highlighted:text-accent-foreground gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : () => onCheckedChange?.(!on(checked))} {...rest(props, "checked", "onCheckedChange", "disabled", "inset", "keepOpen")}>
    <span class="absolute right-2 pointer-events-none top-1/2 -mt-2 flex size-4 items-center justify-center">{on(checked) ? <Icon name="check" /> : null}</span>
    {kids}
  </div>;
}

export function ContextMenuRadioGroup(props, kids) {
  return <div data-slot="context-menu-radio-group" role="group" class={props.class}>{radioKids(kids, props.value, props.onValueChange, ContextMenuRadioItem)}</div>;
}

export function ContextMenuRadioItem(props, kids) {
  const { checked, onSelect, disabled, inset } = props;
  return <div data-slot="context-menu-radio-item" data-menu-item role="menuitemradio" aria-checked={on(checked) ? "true" : "false"}
    data-checked={on(checked) ? "" : undefined} data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined}
    class={cn("data-highlighted:bg-accent data-highlighted:text-accent-foreground gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : onSelect} {...rest(props, "checked", "onSelect", "disabled", "inset", "value")}>
    <span class="absolute right-2 pointer-events-none top-1/2 -mt-2 flex size-4 items-center justify-center">{on(checked) ? <Icon name="check" /> : null}</span>
    {kids}
  </div>;
}

export function ContextMenuSeparator(props) {
  return <div data-slot="context-menu-separator" role="separator" class={cn("bg-border -mx-1 my-1 h-px", props.class)} {...rest(props)} />;
}

export function ContextMenuShortcut(props, kids) {
  return <span data-slot="context-menu-shortcut" class={cn("text-muted-foreground group-focus/context-menu-item:text-accent-foreground ml-auto text-xs tracking-widest", props.class)} {...rest(props)}>{kids}</span>;
}
