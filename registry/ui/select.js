// @name select
// @description Displays a list of options for the user to pick from—triggered by a button.
// @status partial
// @notes The list opens below the trigger (no alignItemWithTrigger overlay positioning); no scroll arrows (the list scrolls natively). Items are matched by value; value may be any JS value, including null.
// Sciter: the list is a native <menu> inside a <button type="menu"> trigger. The engine opens, places,
// highlights (:current), keyboard-drives and dismisses it, also when the select sits inside another popup.
// Typing on the closed trigger selects the matching item.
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
import { cn, rest, on } from "@/lib/utils.js";
import { flatKids, isOf, mapTree, keyName, valueState, restyle } from "@/lib/primitives.js";
import { textOf, collect, printable, typeahead } from "@/lib/listbox.js";
import { Icon } from "@/lib/icons.js";

const ITEM = "[data-select-item]";

export class Select extends Element {
  #value = valueState(this);
  #type = typeahead();
  #open = false;
  options = [];
  props = {};
  kids = [];

  this(props = {}, kids = []) {
    this.userClass = props.class;
    this.props = props;
    this.kids = kids;
    this.#value.sync(props);
  }
  get value() { return this.#value.get(); }
  get trigger() { return this.$("[data-slot=select-trigger]"); }
  get menu() { return this.$("menu[data-slot=select-content]"); }
  get isOpen() { return this.#open; }
  get popupHandle() { return this.#open ? { root: this.menu, isOpen: true } : null; }

  setOpen(open) {
    const t = this.trigger, m = this.menu;
    if (!t || !m || !!open === this.#open || (open && on(this.props.disabled))) return;
    if (open) { this.#fit(); t.popup(m, { anchorAt: 1, popupAt: 7 }); }
    else m.state.popup = false;
  }
  toggle() { this.setOpen(!this.#open); }

  /** The list is at least as wide as the trigger. */
  #fit() {
    const t = this.trigger, m = this.menu;
    if (t && m) m.style.minWidth = `${Math.round(t.getBoundingClientRect().width)}px`;
  }
  #sync(open) {
    if (open === this.#open) return;
    this.#open = open;
    const t = this.trigger;
    if (t) { t.setAttribute("aria-expanded", open ? "true" : "false"); restyle(t); }
    this.props.onOpenChange?.(open);
    this.post(new Event("openchange", { bubbles: true, data: open }));
  }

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
    const list = content && mapTree(content, (k) => isOf(k, SelectItem) ? Reactor.cloneOf(k, { index: idx++, selected: k[1]?.value === value }) : undefined);
    const hasValue = value != null && this.options.some((o) => o.value === value) || (value != null && this.props.items);
    const label = hasValue ? this.labelOf(value) : undefined;
    const nullLabel = this.labelOf(null);
    const disabled = on(this.props.disabled);
    const inline = content && on(content[1]?.inline);
    let others = mapTree(kids.filter((k) => k !== content), (k) => isOf(k, SelectValue) ? Reactor.cloneOf(k, { label, value, placeholderText: k[1]?.placeholder ?? nullLabel }) : undefined);
    // the menu lives inside the trigger: that is what makes the button own and open it
    others = mapTree(others, (k) => isOf(k, SelectTrigger) ? JSX(k[0], { ...k[1], placeholder: !hasValue, disabled: disabled || on(k[1]?.disabled), expanded: this.#open, menu: inline ? undefined : list }, k[2] || []) : undefined);
    return <span data-slot="select-root" data-state={this.#open ? "open" : "closed"} class={cn("inline-block", this.userClass)}>{others}{inline ? list : null}</span>;
  }

  componentDidMount() { this.post(() => this.#fit()); if (on(this.props.open) || on(this.props.defaultOpen)) this.post(() => this.setOpen(true)); }

  pick(item) {
    if (!item || item.hasAttribute("data-disabled")) return;
    const o = this.options[Number(item.getAttribute("data-index"))];
    if (this.#open) this.setOpen(false);
    if (o) this.#value.set(o.value, this.props);
  }

  ["on ^click at [data-select-item]"](evt, item) { this.pick(item); }
  ["on ^mousedown at [data-slot=select-trigger]"]() { this.#fit(); }
  componentDidUpdate() { this.#fit(); }
  ["on popupready"](evt) {
    this.#sync(true);
    this.menu?.post(() => { const sel = this.menu?.$(`${ITEM}[data-selected]`); if (sel) sel.state.current = true; });
  }
  ["on popupdismissed"]() { this.#sync(false); }

  ["on ^keydown"](evt) {
    if (this.#open || on(this.props.disabled)) return false; // the open menu handles its own keys
    const k = keyName(evt);
    if (k === "ArrowDown" || k === "ArrowUp") { this.setOpen(true); return true; }
    const ch = printable(evt);
    if (ch && ch !== " ") { const o = this.#match(this.#type(ch)); if (o) this.#value.set(o.value, this.props); return true; }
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
  return <div data-slot="select-group" role="group" class={cn("cn-select-group", props.class)} {...rest(props)}>{kids}</div>;
}

/** Shows the selected item's label, or `placeholder`. children may be a function (value) => content. */
export function SelectValue(props, kids) {
  const { label, value, placeholderText } = props;
  const fn = Array.from(kids || []).find((k) => typeof k === "function");
  const shown = fn ? fn(value) : label ?? placeholderText ?? "";
  return <span data-slot="select-value" data-placeholder={label == null ? "" : undefined} class={cn("cn-select-value", props.class)}
    {...rest(props, "label", "value", "placeholderText", "placeholder")}>{shown}</span>;
}

export function SelectTrigger(props, kids) {
  const { size = "default", placeholder, expanded, menu } = props;
  return <button type="menu" data-slot="select-trigger" data-size={size} role="combobox" aria-haspopup="listbox" aria-expanded={expanded ? "true" : "false"}
    data-placeholder={placeholder ? "" : undefined} data-popup-open={expanded ? "" : undefined}
    class={cn("cn-select-trigger flex w-fit items-center justify-between whitespace-nowrap outline-none disabled:cursor-not-allowed disabled:opacity-50 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center [&_svg]:pointer-events-none [&_svg]:shrink-0 aria-expanded:border-ring aria-expanded:ring-3 aria-expanded:ring-ring/50 [&[aria-expanded=true]>svg:last-child]:rotate-180", props.class)}
    {...rest(props, "size", "placeholder", "expanded", "menu")}>
    {kids}
    {menu}
    <Icon name="chevron-down" class="cn-select-trigger-icon pointer-events-none transition-transform duration-150 ease-quart-out" />
  </button>;
}

/**
 * The list. side/align/sideOffset/alignOffset place it; it is at least as wide as the trigger.
 * `inline` (SciterCN) marks a preview rendered in place (no popup).
 */
export function SelectContent(props, kids) {
  const attrs = rest(props, "side", "align", "sideOffset", "alignOffset", "alignItemWithTrigger", "matchWidth", "inline");
  const cls = cn("cn-select-content bg-popover text-popover-foreground border border-foreground/10 rounded-lg p-1 min-w-36 max-h-96 overflow-x-hidden overflow-y-auto text-sm font-normal text-left whitespace-normal", props.class);
  const body = <div data-slot="select-list">{kids}</div>;
  if (on(props.inline)) return <div data-slot="select-content" role="listbox" data-side="bottom" class={cls} {...attrs}>{body}</div>;
  return <menu data-slot="select-content" role="listbox" class={cn("popup", cls)} {...attrs}>{body}</menu>;
}

export function SelectLabel(props, kids) {
  return <div data-slot="select-label" class={cn("cn-select-label", props.class)} {...rest(props)}>{kids}</div>;
}

export function SelectItem(props, kids) {
  const { selected, disabled, index } = props;
  return <li data-slot="select-item" data-select-item data-index={index} role="option" aria-selected={selected ? "true" : "false"}
    data-selected={selected ? "" : undefined} disabled={on(disabled) ? true : undefined} data-disabled={on(disabled) ? "" : undefined} aria-disabled={on(disabled) ? "true" : undefined}
    class={cn("cn-select-item list-none text-popover-foreground! bg-transparent! current:bg-accent! current:text-accent-foreground! current:[foreground-color:transparent]! relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    {...rest(props, "value", "selected", "disabled", "index", "label")}>
    <span class="cn-select-item-text shrink-0 whitespace-nowrap">{kids}</span>
    {selected ? <span class="cn-select-item-indicator top-1/2 -mt-2"><Icon name="check" class="cn-select-item-indicator-icon pointer-events-none" /></span> : null}
  </li>;
}

export function SelectSeparator(props) {
  return <div data-slot="select-separator" role="separator" class={cn("cn-select-separator pointer-events-none", props.class)} {...rest(props)} />;
}

/** Kept for API parity: the list scrolls natively in Sciter. */
export function SelectScrollUpButton() { return null; }
export function SelectScrollDownButton() { return null; }
