// @name menubar
// @description A visually persistent menu common in desktop applications that provides quick access to a consistent set of commands.
// Sciter: each MenubarMenu is a native <menu> (lib/menu.js). The Menubar moves focus between closed
// triggers with ArrowLeft/Right and switches menus when you point at another trigger while one is open.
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
import { cn, rest, on, takeClass } from "@/lib/utils.js";
import { slot, keyName } from "@/lib/primitives.js";
import { NativeMenu, NATIVE_ITEM, menuSurface, withMenu, subMenu, radioKids } from "@/lib/menu.js";
import { DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSubTrigger } from "@/components/ui/dropdown-menu.js";
import { Icon } from "@/lib/icons.js";

const MENU = "[data-slot=menubar-menu]";

export class Menubar extends Element {
  this(props = {}, kids = []) { takeClass(this, props); this.props = props; this.kids = kids; }
  render() {
    return <div data-slot="menubar" role="menubar" class={cn("cn-menubar flex items-center", this.userClass)} {...rest(this.props)}>{this.kids}</div>;
  }
  menus() { return [...this.querySelectorAll(MENU)]; }
  openMenu() { return this.menus().find((m) => m.isOpen); }

  /** Focus the previous / next closed trigger. */
  step(menu, dir) {
    const list = this.menus().filter((m) => !m.$("[data-slot=menubar-trigger][disabled]"));
    if (list.length) list[(list.indexOf(menu) + (dir === "next" ? 1 : -1) + list.length) % list.length].trigger?.focus();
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
    if (k === "ArrowRight" || k === "ArrowLeft") { this.step(menu, k === "ArrowRight" ? "next" : "prev"); return true; }
    return false;
  }
}

export class MenubarMenu extends NativeMenu {
  slotName = "menubar-menu";
  triggerType = MenubarTrigger;
  contentType = MenubarContent;
  triggerSelector = "[data-slot=menubar-trigger]";
}

export function MenubarTrigger(props, kids) {
  return withMenu(slot(kids, {
    "data-slot": "menubar-trigger", "aria-haspopup": "menu", role: "menuitem",
    class: cn("cn-menubar-trigger flex items-center outline-hidden select-none", props.class),
    ...rest(props, "asChild", "menu"),
  }, "button"), props.menu);
}

/** Kept for API parity (Sciter popups need no portal). */
export function MenubarPortal(props, kids) { return kids; }

export function MenubarContent(props, kids) {
  return menuSurface("menubar-content", props, rest(props, "side", "align", "sideOffset", "alignOffset", "loop", "inline"), kids,
    "cn-dropdown-menu-content cn-menubar-content max-h-96 overflow-x-hidden overflow-y-auto outline-none");
}

export function MenubarGroup(props, kids) {
  return <DropdownMenuGroup data-slot="menubar-group" {...props}>{kids}</DropdownMenuGroup>;
}

export function MenubarItem(props, kids) {
  return <DropdownMenuItem data-slot="menubar-item" {...props} class={cn("cn-menubar-item group/menubar-item", props.class)}>{kids}</DropdownMenuItem>;
}

export function MenubarCheckboxItem(props, kids) {
  const { checked, onCheckedChange, disabled, inset } = props;
  return <li data-slot="menubar-checkbox-item" data-menu-item role="menuitemcheckbox" aria-checked={on(checked) ? "true" : "false"}
    data-checked={on(checked) ? "" : undefined} data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined} data-keep-open={on(props.keepOpen) ? "" : undefined}
    class={cn(NATIVE_ITEM, "cn-menubar-checkbox-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : () => onCheckedChange?.(!on(checked))} {...rest(props, "checked", "onCheckedChange", "disabled", "inset", "keepOpen")}>
    <span class="cn-menubar-checkbox-item-indicator pointer-events-none absolute flex items-center justify-center top-1/2 -mt-2">{on(checked) ? <Icon name="check" /> : null}</span>
    {kids}
  </li>;
}

export function MenubarRadioGroup(props, kids) {
  return <div data-slot="menubar-radio-group" role="group" class={props.class}>{radioKids(kids, props.value, props.onValueChange, MenubarRadioItem)}</div>;
}

export function MenubarRadioItem(props, kids) {
  const { checked, onSelect, disabled, inset } = props;
  return <li data-slot="menubar-radio-item" data-menu-item role="menuitemradio" aria-checked={on(checked) ? "true" : "false"}
    data-checked={on(checked) ? "" : undefined} data-inset={on(inset) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined}
    class={cn(NATIVE_ITEM, "cn-menubar-radio-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : onSelect} {...rest(props, "checked", "onSelect", "disabled", "inset", "value")}>
    <span class="cn-menubar-radio-item-indicator pointer-events-none absolute flex items-center justify-center top-1/2 -mt-2">{on(checked) ? <Icon name="check" /> : null}</span>
    {kids}
  </li>;
}

export function MenubarLabel(props, kids) {
  return <DropdownMenuLabel data-slot="menubar-label" {...props} class={cn("cn-menubar-label", props.class)}>{kids}</DropdownMenuLabel>;
}

export function MenubarSeparator(props) {
  return <DropdownMenuSeparator data-slot="menubar-separator" {...props} class={cn("cn-menubar-separator -mx-1 my-1 h-px", props.class)} />;
}

export function MenubarShortcut(props, kids) {
  return <DropdownMenuShortcut data-slot="menubar-shortcut" {...props} class={cn("cn-menubar-shortcut ml-auto", props.class)}>{kids}</DropdownMenuShortcut>;
}

export function MenubarSub(props, kids) { return subMenu(kids, MenubarSubTrigger, MenubarSubContent); }

export function MenubarSubTrigger(props, kids) {
  return <DropdownMenuSubTrigger data-slot="menubar-sub-trigger" {...props} class={cn("cn-menubar-sub-trigger", props.class)}>{kids}</DropdownMenuSubTrigger>;
}

export function MenubarSubContent(props, kids) {
  return menuSurface("menubar-sub-content", props, rest(props, "sideOffset", "alignOffset"), kids, "cn-dropdown-menu-sub-content cn-menubar-sub-content w-auto");
}
