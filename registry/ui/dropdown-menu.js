// @name dropdown-menu
// @description Displays a menu to the user, such as a set of actions or functions, triggered by a button.
// Sciter: a native <menu> (lib/menu.js): the engine handles keys, hover highlight, submenus and dismissal.
// side/align are not applied: the menu opens below the trigger.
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
import { cn, rest, on } from "@/lib/utils.js";
import { slot, flatKids } from "@/lib/primitives.js";
import { NativeMenu, NATIVE_ITEM, menuSurface, withMenu, subMenu, radioKids } from "@/lib/menu.js";
import { Icon } from "@/lib/icons.js";

export class DropdownMenu extends NativeMenu {
  slotName = "dropdown-menu";
  triggerType = DropdownMenuTrigger;
  contentType = DropdownMenuContent;
  triggerSelector = "[data-slot=dropdown-menu-trigger]";
}

export function DropdownMenuTrigger(props, kids) {
  return withMenu(slot(kids, { "data-slot": "dropdown-menu-trigger", "aria-haspopup": "menu", ...rest(props, "asChild", "menu") }, "button"), props.menu);
}

/** Kept for API parity (Sciter popups need no portal). */
export function DropdownMenuPortal(props, kids) { return kids; }

export function DropdownMenuContent(props, kids) {
  return menuSurface("dropdown-menu-content", props, rest(props, "side", "align", "sideOffset", "alignOffset", "loop", "inline"), kids,
    "cn-dropdown-menu-content max-h-96 overflow-x-hidden overflow-y-auto outline-none");
}

export function DropdownMenuGroup(props, kids) {
  return <div data-slot="dropdown-menu-group" role="group" class={props.class} {...rest(props)}>{kids}</div>;
}

export function DropdownMenuLabel(props, kids) {
  return <div data-slot="dropdown-menu-label" data-inset={props.inset ? "" : undefined} class={cn("cn-dropdown-menu-label", props.class)} {...rest(props, "inset")}>{kids}</div>;
}

/** onSelect(evt) runs on click/Enter; the menu then closes (pass keepOpen to keep it open). */
export function DropdownMenuItem(props, kids) {
  const { inset, variant = "default", disabled, onSelect, keepOpen } = props;
  return <li data-slot="dropdown-menu-item" data-menu-item role="menuitem" data-inset={on(inset) ? "" : undefined} data-variant={variant}
    data-disabled={on(disabled) ? "" : undefined} aria-disabled={on(disabled) ? "true" : undefined} data-keep-open={on(keepOpen) ? "" : undefined}
    class={cn(NATIVE_ITEM, "cn-dropdown-menu-item group/dropdown-menu-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : onSelect} {...rest(props, "inset", "variant", "disabled", "onSelect", "keepOpen", "onClick")}>{kids}</li>;
}

export function DropdownMenuCheckboxItem(props, kids) {
  const { checked, onCheckedChange, disabled, inset } = props;
  return <li data-slot="dropdown-menu-checkbox-item" data-menu-item role="menuitemcheckbox" aria-checked={on(checked) ? "true" : "false"}
    data-checked={on(checked) ? "" : undefined} data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined} data-keep-open={props.keepOpen ? "" : undefined}
    class={cn(NATIVE_ITEM, "cn-dropdown-menu-checkbox-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : () => onCheckedChange?.(!checked)} {...rest(props, "checked", "onCheckedChange", "disabled", "inset", "keepOpen")}>
    <span class="cn-dropdown-menu-item-indicator pointer-events-none absolute flex items-center justify-center top-1/2 -mt-2" data-slot="dropdown-menu-checkbox-item-indicator">
      {on(checked) ? <Icon name="check" /> : null}
    </span>
    {kids}
  </li>;
}

export function DropdownMenuRadioGroup(props, kids) {
  return <div data-slot="dropdown-menu-radio-group" role="group" class={props.class}>{radioKids(kids, props.value, props.onValueChange, DropdownMenuRadioItem)}</div>;
}

export function DropdownMenuRadioItem(props, kids) {
  const { checked, onSelect, disabled, inset } = props;
  return <li data-slot="dropdown-menu-radio-item" data-menu-item role="menuitemradio" aria-checked={on(checked) ? "true" : "false"}
    data-checked={on(checked) ? "" : undefined} data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined}
    class={cn(NATIVE_ITEM, "cn-dropdown-menu-radio-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : onSelect} {...rest(props, "checked", "onSelect", "disabled", "inset", "value")}>
    <span class="cn-dropdown-menu-item-indicator pointer-events-none absolute flex items-center justify-center top-1/2 -mt-2" data-slot="dropdown-menu-radio-item-indicator">
      {on(checked) ? <Icon name="check" /> : null}
    </span>
    {kids}
  </li>;
}

export function DropdownMenuSeparator(props) {
  return <div data-slot="dropdown-menu-separator" role="separator" class={cn("cn-dropdown-menu-separator", props.class)} {...rest(props)} />;
}

export function DropdownMenuShortcut(props, kids) {
  return <span data-slot="dropdown-menu-shortcut" class={cn("cn-dropdown-menu-shortcut", props.class)} {...rest(props)}>{kids}</span>;
}

export function DropdownMenuSub(props, kids) { return subMenu(kids, DropdownMenuSubTrigger, DropdownMenuSubContent); }

export function DropdownMenuSubTrigger(props, kids) {
  const { inset, disabled, submenu } = props;
  return <li data-slot="dropdown-menu-sub-trigger" data-menu-item data-sub-trigger role="menuitem" aria-haspopup="menu" data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined}
    class={cn(NATIVE_ITEM, "cn-dropdown-menu-sub-trigger flex cursor-default items-center outline-hidden select-none data-open:bg-accent data-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    {...rest(props, "inset", "disabled", "submenu")}>
    {kids}
    <Icon name="chevron-right" class="cn-rtl-flip ml-auto" />
    {submenu}
  </li>;
}

export function DropdownMenuSubContent(props, kids) {
  return menuSurface("dropdown-menu-sub-content", props, rest(props, "sideOffset", "alignOffset"), kids, "cn-dropdown-menu-sub-content w-auto");
}
