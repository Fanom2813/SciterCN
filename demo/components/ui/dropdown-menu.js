// @name dropdown-menu
// @description Displays a menu to the user, such as a set of actions or functions, triggered by a button.
// Sciter: native popup window + the shared menu engine (lib/menu.js): arrow keys, Home/End, Enter,
// Escape, ArrowRight/Left for submenus, hover highlight, check and radio items.
//
//   <DropdownMenu>
//     <DropdownMenuTrigger><Button variant="outline">Open</Button></DropdownMenuTrigger>
//     <DropdownMenuContent align="start" class="w-56">
//       <DropdownMenuLabel>My Account</DropdownMenuLabel>
//       <DropdownMenuItem onSelect={() => …}>Profile <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut></DropdownMenuItem>
//       <DropdownMenuSeparator />
//       <DropdownMenuSub><DropdownMenuSubTrigger>Invite</DropdownMenuSubTrigger><DropdownMenuSubContent>…</DropdownMenuSubContent></DropdownMenuSub>
//     </DropdownMenuContent>
//   </DropdownMenu>
import { cn, rest, on, takeClass } from "../../lib/utils.js";
import { slot, flatKids } from "../../lib/primitives.js";
import { MenuRoot, MenuSub, radioKids } from "../../lib/menu.js";
import { Icon } from "../../lib/icons.js";

export class DropdownMenu extends MenuRoot {
  slotName = "dropdown-menu";
  contentType = DropdownMenuContent;
  triggerSelector = "[data-slot=dropdown-menu-trigger]";
  ["on click at [data-slot=dropdown-menu-trigger]"]() { this.toggle(); return true; }
}

export function DropdownMenuTrigger(props, kids) {
  return slot(kids, { "data-slot": "dropdown-menu-trigger", "aria-haspopup": "menu", ...rest(props, "asChild") }, "button");
}

/** Kept for API parity (Sciter popups need no portal). */
export function DropdownMenuPortal(props, kids) { return kids; }

export function DropdownMenuContent(props, kids) {
  return <div data-slot="dropdown-menu-content" data-menu-content role="menu"
    class={cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground min-w-32 rounded-lg p-1 shadow-md ring-1 duration-100 cn-menu-target cn-menu-translucent z-50 max-h-96 overflow-x-hidden overflow-y-auto outline-none", props.class)}
    {...rest(props, "side", "align", "sideOffset", "alignOffset", "loop")}>{kids}</div>;
}

export function DropdownMenuGroup(props, kids) {
  return <div data-slot="dropdown-menu-group" role="group" class={props.class} {...rest(props)}>{kids}</div>;
}

export function DropdownMenuLabel(props, kids) {
  return <div data-slot="dropdown-menu-label" data-inset={props.inset ? "" : undefined} class={cn("text-muted-foreground px-1.5 py-1 text-xs font-medium data-inset:pl-7", props.class)} {...rest(props, "inset")}>{kids}</div>;
}

/** onSelect(evt) runs on click/Enter; the menu then closes (pass keepOpen to keep it open). */
export function DropdownMenuItem(props, kids) {
  const { inset, variant = "default", disabled, onSelect, keepOpen } = props;
  return <div data-slot="dropdown-menu-item" data-menu-item role="menuitem" data-inset={on(inset) ? "" : undefined} data-variant={variant}
    data-disabled={on(disabled) ? "" : undefined} aria-disabled={on(disabled) ? "true" : undefined} data-keep-open={on(keepOpen) ? "" : undefined}
    class={cn("data-highlighted:bg-accent data-highlighted:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:data-highlighted:bg-destructive/10 dark:data-[variant=destructive]:data-highlighted:bg-destructive/20 data-[variant=destructive]:data-highlighted:text-destructive data-[variant=destructive]:*:[svg]:text-destructive not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground gap-1.5 rounded-md px-1.5 py-1 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 group/dropdown-menu-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : onSelect} {...rest(props, "inset", "variant", "disabled", "onSelect", "keepOpen", "onClick")}>{kids}</div>;
}

export function DropdownMenuCheckboxItem(props, kids) {
  const { checked, onCheckedChange, disabled, inset } = props;
  return <div data-slot="dropdown-menu-checkbox-item" data-menu-item role="menuitemcheckbox" aria-checked={on(checked) ? "true" : "false"}
    data-checked={on(checked) ? "" : undefined} data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined} data-keep-open={props.keepOpen ? "" : undefined}
    class={cn("data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:**:text-accent-foreground gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : () => onCheckedChange?.(!checked)} {...rest(props, "checked", "onCheckedChange", "disabled", "inset", "keepOpen")}>
    <span class="right-2 pointer-events-none absolute flex items-center justify-center top-1/2 -mt-2" data-slot="dropdown-menu-checkbox-item-indicator">
      {on(checked) ? <Icon name="check" /> : null}
    </span>
    {kids}
  </div>;
}

export function DropdownMenuRadioGroup(props, kids) {
  return <div data-slot="dropdown-menu-radio-group" role="group" class={props.class}>{radioKids(kids, props.value, props.onValueChange, DropdownMenuRadioItem)}</div>;
}

export function DropdownMenuRadioItem(props, kids) {
  const { checked, onSelect, disabled, inset } = props;
  return <div data-slot="dropdown-menu-radio-item" data-menu-item role="menuitemradio" aria-checked={on(checked) ? "true" : "false"}
    data-checked={on(checked) ? "" : undefined} data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined}
    class={cn("data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:**:text-accent-foreground gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : onSelect} {...rest(props, "checked", "onSelect", "disabled", "inset", "value")}>
    <span class="right-2 pointer-events-none absolute flex items-center justify-center top-1/2 -mt-2" data-slot="dropdown-menu-radio-item-indicator">
      {on(checked) ? <Icon name="check" /> : null}
    </span>
    {kids}
  </div>;
}

export function DropdownMenuSeparator(props) {
  return <div data-slot="dropdown-menu-separator" role="separator" class={cn("bg-border -mx-1 my-1 h-px", props.class)} {...rest(props)} />;
}

export function DropdownMenuShortcut(props, kids) {
  return <span data-slot="dropdown-menu-shortcut" class={cn("text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground ml-auto text-xs tracking-widest", props.class)} {...rest(props)}>{kids}</span>;
}

export class DropdownMenuSub extends MenuSub {
  this(props = {}, kids = []) {
    takeClass(this, props); super.this({ ...props, "data-slot": "dropdown-menu-sub", contentTypes: [DropdownMenuSubContent] }, kids); }
}

export function DropdownMenuSubTrigger(props, kids) {
  const { inset, disabled } = props;
  return <div data-slot="dropdown-menu-sub-trigger" data-menu-item data-sub-trigger role="menuitem" aria-haspopup="menu" data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined}
    class={cn("data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground gap-1.5 rounded-md px-1.5 py-1 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 flex cursor-default items-center outline-hidden select-none data-open:bg-accent data-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    {...rest(props, "inset", "disabled")}>
    {kids}
    <Icon name="chevron-right" class="cn-rtl-flip ml-auto" />
  </div>;
}

export function DropdownMenuSubContent(props, kids) {
  return <div data-slot="dropdown-menu-sub-content" data-menu-content data-sub-content role="menu"
    class={cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground min-w-[96px] rounded-lg p-1 shadow-lg ring-1 duration-100 cn-menu-target cn-menu-translucent w-auto", props.class)} {...rest(props, "sideOffset", "alignOffset")}>{kids}</div>;
}
