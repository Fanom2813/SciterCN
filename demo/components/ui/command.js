// @name command
// @description Fast, composable, unstyled command menu.
// @status partial
// @notes cmdk behaviour rebuilt in the DOM: live fuzzy filtering, groups hide when empty, empty state, arrow/Home/End/Enter navigation, pointer highlight. Matching items keep their order (cmdk also sorts them by score).
// Sciter: filtering runs on the rendered items (data-value / keywords) on every input, without a
// re-render; the highlight is `data-selected="true"`, moved with the arrow keys while focus stays in
// CommandInput. CommandDialog puts a Command in a Dialog layer. The root is w-full instead of size-full:
// Sciter resolves height:100% inside an auto-height flex column to a clipped height (pass h-full to fill).
//
//   <Command class="max-w-sm rounded-lg border">
//     <CommandInput placeholder="Type a command or search..." />
//     <CommandList>
//       <CommandEmpty>No results found.</CommandEmpty>
//       <CommandGroup heading="Suggestions">
//         <CommandItem onSelect={(value) => …}><Icon name="calendar" /><span>Calendar</span></CommandItem>
//       </CommandGroup>
//       <CommandSeparator />
//     </CommandList>
//   </Command>
// Command props: value/defaultValue/onValueChange (highlighted item value), shouldFilter, filter(value, search, keywords) → score, loop.
import { cn, rest, on, takeClass } from "../../lib/utils.js";
import { flatKids, isOf, keyName } from "../../lib/primitives.js";
import { fuzzyScore, textOf } from "../../lib/listbox.js";
import { restyle } from "../../lib/overlay-extra.js";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./dialog.js";
import { Icon } from "../../lib/icons.js";

const ITEM = "[data-command-item]";

export class Command extends Element {
  search = "";
  selected = undefined;
  this(props = {}, kids = []) {
    takeClass(this, props);
    this.props = props;
    this.kids = kids;
    if (props.value !== undefined) this.selected = props.value;
    else if (this.selected === undefined) this.selected = props.defaultValue;
  }
  render() {
    this.post(() => this.refresh());
    return <div data-slot="command" tabindex={this.props.tabindex}
      class={cn("bg-popover text-popover-foreground rounded-xl! p-1 flex w-full flex-col overflow-hidden", this.userClass)}
      {...rest(this.props, "value", "defaultValue", "onValueChange", "shouldFilter", "filter", "loop", "label", "tabindex")}>{this.kids}</div>;
  }
  componentDidMount() { this.refresh(); }

  items() { return [...this.querySelectorAll(ITEM)]; }
  visibleItems() { return this.items().filter((e) => e.style.display !== "none" && e.getAttribute("data-disabled") !== "true"); }

  /** Re-apply the filter (after renders and on every input). */
  refresh() {
    const shouldFilter = this.props.shouldFilter === undefined || on(this.props.shouldFilter);
    const filter = this.props.filter || fuzzyScore;
    const q = this.search;
    let count = 0;
    for (const it of this.items()) {
      const keywords = (it.getAttribute("data-keywords") || "").split("\u0001").filter(Boolean);
      const forced = it.hasAttribute("data-force-mount");
      const show = forced || !shouldFilter || !q || filter(it.getAttribute("data-value") || "", q, keywords) > 0;
      it.style.display = show ? "" : "none";
      if (show) count++;
    }
    for (const g of this.querySelectorAll("[data-slot=command-group]")) {
      const any = [...g.querySelectorAll(ITEM)].some((e) => e.style.display !== "none");
      g.style.display = any || g.hasAttribute("data-force-mount") ? "" : "none";
    }
    // separators: hidden while searching (cmdk's default unless alwaysRender)
    for (const s of this.querySelectorAll("[data-slot=command-separator]")) s.style.display = q && !s.hasAttribute("data-always-render") ? "none" : "";
    for (const e of this.querySelectorAll("[data-slot=command-empty]")) e.style.display = count ? "none" : "";
    // keep the highlight on a visible item
    const vis = this.visibleItems();
    let cur = vis.find((e) => e.getAttribute("data-value") === this.selected);
    if (!cur) cur = vis[0];
    this.select(cur, false);
  }

  /** Highlight an item (data-selected="true"). */
  select(item, scroll = true) {
    for (const e of this.querySelectorAll(`${ITEM}[data-selected]`)) if (e !== item) { e.removeAttribute("data-selected"); e.setAttribute("aria-selected", "false"); restyle(e); }
    if (item && item.getAttribute("data-selected") !== "true") {
      item.setAttribute("data-selected", "true");
      item.setAttribute("aria-selected", "true");
      restyle(item);
    }
    if (item && scroll) item.scrollIntoView?.({ block: "nearest" });
    const v = item?.getAttribute("data-value");
    if (v !== this.selected) {
      if (this.props.value === undefined) this.selected = v;
      if (v !== undefined) this.props.onValueChange?.(v);
    }
  }

  move(key) {
    const vis = this.visibleItems();
    if (!vis.length) return;
    const loop = on(this.props.loop);
    const cur = vis.findIndex((e) => e.getAttribute("data-selected") === "true");
    let next;
    if (key === "Home") next = 0;
    else if (key === "End") next = vis.length - 1;
    else if (key === "ArrowDown") next = cur < 0 ? 0 : cur + 1 >= vis.length ? (loop ? 0 : cur) : cur + 1;
    else next = cur < 0 ? vis.length - 1 : cur - 1 < 0 ? (loop ? vis.length - 1 : 0) : cur - 1;
    this.select(vis[next]);
  }

  ["on input at [data-slot=command-input]"](evt, input) {
    this.search = input.value || "";
    this.refresh();
  }
  ["on mousemove at [data-command-item]"](evt, item) {
    if (item.getAttribute("data-disabled") !== "true" && item.getAttribute("data-selected") !== "true") this.select(item, false);
  }
  ["on keydown"](evt) {
    const k = keyName(evt);
    if ((k === "ArrowDown" || k === "ArrowUp") && (evt.ctrlKey || evt.metaKey) === false) { this.move(k); return true; }
    if (k === "Home" || k === "End") { if (evt.target?.tagName !== "INPUT" || evt.ctrlKey) { this.move(k); return true; } return false; }
    // vim / emacs bindings like cmdk: Ctrl+N/J next, Ctrl+P/K previous
    if (evt.ctrlKey && (evt.code === "KeyN" || evt.code === "KeyJ")) { this.move("ArrowDown"); return true; }
    if (evt.ctrlKey && (evt.code === "KeyP" || evt.code === "KeyK")) { this.move("ArrowUp"); return true; }
    if (k === "Enter") {
      const it = this.$(`${ITEM}[data-selected="true"]`);
      if (it) { it.dispatchEvent(new Event("click", { bubbles: true })); return true; }
    }
    return false;
  }
}

/**
 * A Command inside a Dialog layer. Sciter: the dialog panel becomes a flex column (a w3grid row
 * collapses around an overflow-hidden child such as Command).
 */
/** A Command inside a Dialog layer. Props: open/defaultOpen/onOpenChange, title, description, showCloseButton. */
export function CommandDialog(props, kids) {
  const { title = "Command Palette", description = "Search for a command to run...", showCloseButton = false } = props;
  const list = flatKids(kids);
  const body = list.length === 1 && isOf(list[0], Command) ? list : <Command>{list}</Command>;
  return <Dialog open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange}>
    <DialogContent class={cn("rounded-xl! top-1/3 translate-y-0 overflow-hidden p-0", "flex flex-col", props.class)} showCloseButton={on(showCloseButton)}>
      <DialogHeader class="sr-only">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      {body}
    </DialogContent>
  </Dialog>;
}

/** The search box. value/onValueChange control the search text (it filters the items live). */
// Sciter: no CSS `order`, so the inline-start addon comes first in the markup; the bare <input> drops
// Sciter's native input border/padding.
export function CommandInput(props) {
  return <div data-slot="command-input-wrapper" class="p-1 pb-0">
    <div data-slot="input-group" role="group" class="dark:bg-input/30 has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40 has-disabled:bg-input/50 dark:has-disabled:bg-input/80 h-8 rounded-lg border transition-colors in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-disabled:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot][aria-invalid=true]]:ring-3 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5 bg-input/30 border-input/30 h-8! rounded-lg! shadow-none! *:data-[slot=input-group-addon]:pl-2! group/input-group relative flex w-full min-w-0 items-center outline-none has-[>textarea]:h-auto">
      <div data-slot="input-group-addon" data-align="inline-start" role="group" class="text-muted-foreground h-auto gap-2 py-1.5 text-sm font-medium group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4 pl-2 has-[>button]:ml-[-0.3rem] has-[>kbd]:ml-[-0.15rem] flex cursor-text items-center justify-center select-none order-first">
        <Icon name="search" class="size-4 shrink-0 opacity-50" />
      </div>
      <input data-slot="command-input" type="text" autocomplete="off" spellcheck="false"
        class={cn("w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50", "border-0 bg-transparent p-0 shadow-none", props.class)}
        oninput={props.onValueChange ? (evt) => props.onValueChange(evt.target.value) : undefined}
        {...rest(props, "onValueChange", "oninput")} />
    </div>
  </div>;
}

export function CommandList(props, kids) {
  return <div data-slot="command-list" role="listbox" class={cn("no-scrollbar max-h-72 scroll-py-1 outline-none overflow-x-hidden overflow-y-auto", props.class)} {...rest(props)}>{kids}</div>;
}

/** Shown when no item matches the search. */
export function CommandEmpty(props, kids) {
  return <div data-slot="command-empty" role="presentation" style="display:none" class={cn("py-6 text-center text-sm", props.class)} {...rest(props)}>{kids}</div>;
}

/** heading: the group label. forceMount keeps it visible while filtering. */
export function CommandGroup(props, kids) {
  return <div data-slot="command-group" role="presentation" data-force-mount={on(props.forceMount) ? "" : undefined} class={cn("text-foreground **:[[cmdk-group-heading]]:text-muted-foreground overflow-hidden p-1 **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium", props.class)} {...rest(props, "heading", "forceMount", "value")}>
    {props.heading != null ? <div cmdk-group-heading="" aria-hidden="true">{props.heading}</div> : null}
    <div cmdk-group-items="" role="group">{kids}</div>
  </div>;
}

export function CommandSeparator(props) {
  return <div data-slot="command-separator" role="separator" data-always-render={on(props.alwaysRender) ? "" : undefined} class={cn("bg-border -mx-1 h-px", props.class)} {...rest(props, "alwaysRender")} />;
}

/**
 * onSelect(value) runs on click / Enter. value defaults to the item's text; keywords add search terms.
 * checked shows the check indicator (unless the item has a CommandShortcut).
 */
export function CommandItem(props, kids) {
  const { onSelect, disabled, keywords, checked } = props;
  const value = (props.value ?? textOf(kids)).trim();
  return <div data-slot="command-item" data-command-item role="option" aria-selected="false" data-value={value}
    data-keywords={keywords?.length ? keywords.join("\u0001") : undefined}
    data-disabled={on(disabled) ? "true" : undefined} aria-disabled={on(disabled) ? "true" : undefined}
    data-checked={on(checked) ? "true" : undefined} data-force-mount={on(props.forceMount) ? "" : undefined}
    class={cn("data-selected:bg-muted data-selected:text-foreground data-selected:*:[svg]:text-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! [&_svg:not([class*='size-'])]:size-4 group/command-item data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    onClick={on(disabled) ? undefined : () => onSelect?.(value)}
    {...rest(props, "onSelect", "disabled", "keywords", "checked", "value", "forceMount", "onClick")}>
    {kids}
    <Icon name="check" class="ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" />
  </div>;
}

export function CommandShortcut(props, kids) {
  return <span data-slot="command-shortcut" class={cn("text-muted-foreground group-data-selected/command-item:text-foreground ml-auto text-xs tracking-widest", props.class)} {...rest(props)}>{kids}</span>;
}
