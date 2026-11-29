// @name select
// @description Displays a list of options for the user to pick from—triggered by a button.
// @status partial
// @notes The list opens below the trigger (no alignItemWithTrigger overlay positioning); no scroll arrows (the list scrolls natively). Items are matched by value; value may be any JS value, including null.
// Sciter: the list is a native popup window as wide as the trigger. Popups take no focus, so the
// trigger keeps it: ArrowUp/Down, Home/End move the highlight, Enter/Space pick, Escape/Tab close,
// typing jumps to a matching item (and selects it while closed).
//
//   <Select defaultValue="apple" onValueChange={(v) => …}>
//     <SelectTrigger class="w-48"><SelectValue placeholder="Select a fruit" /></SelectTrigger>
//     <SelectContent>
//       <SelectGroup><SelectLabel>Fruits</SelectLabel><SelectItem value="apple">Apple</SelectItem>…</SelectGroup>
//       <SelectSeparator />
//     </SelectContent>
//   </Select>
// `items` ([{ label, value }] or { value: label }) gives SelectValue the labels, like Base UI; without it
// the labels come from the SelectItem children.
import { cn, rest, on } from "../../lib/utils.js";
import { PopupRoot, flatKids, isOf, mapTree, keyName, valueState } from "../../lib/primitives.js";
import { highlightItem as highlight, moveItem as moveHighlight, discardPopup } from "../../lib/overlay-extra.js";
import { textOf, collect, printable, typeahead } from "../../lib/listbox.js";
import { Icon } from "../../lib/icons.js";

const ITEM = "[data-select-item]";

export class Select extends PopupRoot {
  slotName = "select";
  contentType = SelectContent;
  triggerSelector = "[data-slot=select-trigger]";
  #value = valueState(this);
  #type = typeahead();
  options = [];

  this(props = {}, kids = []) {
    super.this(props, kids);
    this.#value.sync(props);
  }
  get value() { return this.#value.get(); }

  /** Label for a value: items prop first, then the SelectItem's text. */
  labelOf(value) {
    const items = this.props.items;
    if (Array.isArray(items)) { const it = items.find((i) => (i && typeof i === "object" ? i.value : i) === value); if (it !== undefined) return it && typeof it === "object" ? it.label : String(it); }
    else if (items && typeof items === "object" && value != null && value in items) return items[value];
    const o = this.options.find((o) => o.value === value);
    return o ? o.label : value == null ? undefined : String(value);
  }

  render() {
    const kids = flatKids(this.kids);
    const content = kids.find((k) => isOf(k, SelectContent));
    const value = this.value;
    this.options = content ? collect(content[2], SelectItem).map((k, i) => ({ value: k[1]?.value, label: textOf(k[2]), disabled: on(k[1]?.disabled), index: i })) : [];
    let idx = 0;
    this.content = content && mapTree(content, (k) => isOf(k, SelectItem) ? Reactor.cloneOf(k, { index: idx++, selected: k[1]?.value === value }) : undefined);
    const hasValue = value != null && this.options.some((o) => o.value === value) || (value != null && this.props.items);
    const label = hasValue ? this.labelOf(value) : undefined;
    const nullLabel = this.labelOf(null);
    const disabled = on(this.props.disabled);
    let others = mapTree(kids.filter((k) => k !== content), (k) => isOf(k, SelectValue) ? Reactor.cloneOf(k, { label, value, placeholderText: k[1]?.placeholder ?? nullLabel }) : undefined);
    others = mapTree(others, (k) => isOf(k, SelectTrigger) ? JSX(k[0], { ...k[1], placeholder: !hasValue, disabled: disabled || on(k[1]?.disabled), expanded: this.isOpen }, k[2] || []) : undefined);
    this.post(() => this.syncPopup());
    return <span data-slot="select-root" data-state={this.isOpen ? "open" : "closed"} class={cn("inline-block", this.userClass)}>{others}</span>;
  }

  popupOptions() {
    const o = super.popupOptions();
    if (o.matchWidth === undefined) o.matchWidth = true;
    return o;
  }

  onPopupClosed() { discardPopup(this.popupEl); this.popupEl = null; }
  onPopupOpened(h) {
    this.popupEl = h.root;
    h.root.on("mousemove", ITEM, (evt, item) => { if (!item.hasAttribute("data-highlighted") && !item.hasAttribute("data-disabled")) highlight(h.root, ITEM, item); });
    h.root.on("click", ITEM, (evt, item) => { this.pick(item); return true; });
    h.root.post(() => {
      const sel = h.root.$(`${ITEM}[data-selected]`);
      if (sel) highlight(h.root, ITEM, sel); else moveHighlight(h.root, ITEM, "Home");
    });
  }

  pick(item) {
    if (!item || item.hasAttribute("data-disabled")) return;
    const o = this.options[Number(item.getAttribute("data-index"))];
    this.setOpen(false);
    this.anchor()?.focus?.();
    if (o) this.#value.set(o.value, this.props);
  }

  ["on click at [data-slot=select-trigger]"](evt, trigger) {
    if (trigger.hasAttribute("disabled")) return true;
    this.toggle();
    return true;
  }

  ["on ^keydown"](evt) {
    const trigger = this.anchor();
    if (!trigger || on(this.props.disabled)) return false;
    const k = keyName(evt);
    const c = this.popupHandle?.root;
    if (!this.isOpen || !c) {
      if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === "Space") { this.setOpen(true); return true; }
      const ch = printable(evt);
      if (ch && ch !== " ") { const o = this.#match(this.#type(ch)); if (o) this.#value.set(o.value, this.props); return true; }
      return false;
    }
    switch (k) {
      case "ArrowDown": case "ArrowUp": case "Home": case "End": moveHighlight(c, ITEM, k, false); return true;
      case "Enter": case "Space": this.pick(c.$(`${ITEM}[data-highlighted]`)); return true;
      case "Escape": this.setOpen(false); return true;
      case "Tab": this.setOpen(false); return false;
    }
    const ch = printable(evt);
    if (ch) {
      const o = this.#match(this.#type(ch));
      if (o) highlight(c, ITEM, c.$(`${ITEM}[data-index="${o.index}"]`));
      return true;
    }
    return false;
  }

  #match(buf) {
    const opts = this.options.filter((o) => !o.disabled);
    const cur = opts.findIndex((o) => o.value === this.value);
    // cycle through items starting with the same repeated letter
    const same = buf.length > 1 && [...buf].every((ch) => ch === buf[0]);
    const q = same ? buf[0] : buf;
    const ordered = same ? [...opts.slice(cur + 1), ...opts.slice(0, cur + 1)] : opts;
    return ordered.find((o) => o.label.toLowerCase().startsWith(q));
  }
}

export function SelectGroup(props, kids) {
  return <div data-slot="select-group" role="group" class={cn("scroll-my-1 p-1", props.class)} {...rest(props)}>{kids}</div>;
}

/** Shows the selected item's label, or `placeholder`. children may be a function (value) => content. */
export function SelectValue(props, kids) {
  const { label, value, placeholderText } = props;
  const fn = Array.from(kids || []).find((k) => typeof k === "function");
  const shown = fn ? fn(value) : label ?? placeholderText ?? "";
  return <span data-slot="select-value" data-placeholder={label == null ? "" : undefined} class={cn("flex flex-1 text-left", props.class)}
    {...rest(props, "label", "value", "placeholderText", "placeholder")}>{shown}</span>;
}

export function SelectTrigger(props, kids) {
  const { size = "default", placeholder, expanded } = props;
  return <button data-slot="select-trigger" data-size={size} role="combobox" aria-haspopup="listbox" aria-expanded={expanded ? "true" : "false"}
    data-placeholder={placeholder ? "" : undefined} data-popup-open={expanded ? "" : undefined}
    class={cn("border-input data-placeholder:text-muted-foreground dark:bg-input/30 dark:hover:bg-input/50 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 gap-1.5 rounded-lg border bg-transparent py-2 pr-2 pl-2.5 text-sm transition-colors select-none focus-visible:ring-3 aria-invalid:ring-3 data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] *:data-[slot=select-value]:gap-1.5 [&_svg:not([class*='size-'])]:size-4 flex w-fit items-center justify-between whitespace-nowrap outline-none disabled:cursor-not-allowed disabled:opacity-50 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center [&_svg]:pointer-events-none [&_svg]:shrink-0 aria-expanded:border-ring aria-expanded:ring-3 aria-expanded:ring-ring/50 [&[aria-expanded=true]>svg:last-child]:rotate-180", props.class)}
    {...rest(props, "size", "placeholder", "expanded")}>
    {kids}
    <Icon name="chevron-down" class="text-muted-foreground size-4 pointer-events-none transition-transform duration-150 ease-quart-out" />
  </button>;
}

/**
 * The list. side/align/sideOffset/alignOffset place it; it is at least as wide as the trigger.
 * `inline` (SciterCN) marks a preview rendered in place (no popup).
 */
export function SelectContent(props, kids) {
  return <div data-slot="select-content" data-align-trigger="false" role="listbox" data-side={on(props.inline) ? "bottom" : undefined}
    class={cn("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 min-w-36 rounded-lg shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 cn-menu-target cn-menu-translucent relative isolate z-50 max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto data-[align-trigger=true]:animate-none",
      // Sciter: no --available-height / --anchor-width variables (matchWidth sets min-width instead)
      "max-h-96 w-auto", props.class)}
    {...rest(props, "side", "align", "sideOffset", "alignOffset", "alignItemWithTrigger", "matchWidth", "inline")}>
    <div data-slot="select-list">{kids}</div>
  </div>;
}

export function SelectLabel(props, kids) {
  return <div data-slot="select-label" class={cn("text-muted-foreground px-1.5 py-1 text-xs", props.class)} {...rest(props)}>{kids}</div>;
}

export function SelectItem(props, kids) {
  const { selected, disabled, index } = props;
  return <div data-slot="select-item" data-select-item data-index={index} role="option" aria-selected={selected ? "true" : "false"}
    data-selected={selected ? "" : undefined} data-disabled={on(disabled) ? "" : undefined} aria-disabled={on(disabled) ? "true" : undefined}
    class={cn("data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2 relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    {...rest(props, "value", "selected", "disabled", "index", "label")}>
    <span class="flex flex-1 gap-2 shrink-0 whitespace-nowrap">{kids}</span>
    {selected ? <span class="pointer-events-none absolute right-2 flex size-4 items-center justify-center top-1/2 -mt-2"><Icon name="check" class="pointer-events-none" /></span> : null}
  </div>;
}

export function SelectSeparator(props) {
  return <div data-slot="select-separator" role="separator" class={cn("bg-border -mx-1 my-1 h-px pointer-events-none", props.class)} {...rest(props)} />;
}

/** Kept for API parity: the list scrolls natively in Sciter. */
export function SelectScrollUpButton() { return null; }
export function SelectScrollDownButton() { return null; }
