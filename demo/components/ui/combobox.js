// @name combobox
// @description Autocomplete input and command palette with a list of suggestions.
// @status partial
// @notes Single and multiple (chips) selection, live "contains" filtering, groups, empty state, clear button. Long flat item lists (more than 200, or `virtualized`) render through Sciter's native virtual-list behaviour. No async items or inline autocomplete; the input text is set from the item's label on selection.
// Sciter: the list is a native popup window under the input, anchored to a childless span inside it
// (the popup element becomes a child of its anchor, and Reactor would patch it away with the chips). Popups take no focus, so the keyboard
// stays in the input: typing filters and opens, ArrowUp/Down move the highlight, Enter picks, Escape
// closes, Backspace in an empty chips input removes the last chip.
//
//   <Combobox items={["Next.js", "SvelteKit", "Nuxt.js"]}>
//     <ComboboxInput placeholder="Select a framework" />
//     <ComboboxContent>
//       <ComboboxEmpty>No items found.</ComboboxEmpty>
//       <ComboboxList>{(item) => <ComboboxItem value={item}>{item}</ComboboxItem>}</ComboboxList>
//     </ComboboxContent>
//   </Combobox>
// Items may also be written out as <ComboboxItem> children (they are filtered by their text). Grouped
// items: items={[{ value: "Europe", items: […] }]} with <ComboboxGroup items={group.items}> + <ComboboxCollection>.
// Props: value/defaultValue/onValueChange, multiple, items, virtualized, itemToStringLabel(item), filter(item, query) → bool, autoHighlight, disabled.
import { cn, rest, on } from "../../lib/utils.js";
import { PopupRoot, flatKids, isOf, isVNode, keyName } from "../../lib/primitives.js";
import { textOf, isElementVNode } from "../../lib/listbox.js";
import { highlightItem, moveItem, restyle, discardPopup } from "../../lib/overlay-extra.js";
import { Button } from "./button.js";
import { Input } from "./input.js";
import { Icon } from "../../lib/icons.js";
import { VirtualList } from "../../lib/virtual-list.js";

const ITEM = "[data-combobox-item]";
const VIRTUAL_AFTER = 200;
const INPUT = "[data-combobox-input]";

/** First function child (render prop). flatKids() would treat a one-function list [fn] as a vnode. */
function fnChild(kids) {
  if (typeof kids === "function") return kids;
  if (!Array.isArray(kids) || isElementVNode(kids)) return null;
  for (let i = 0; i < kids.length; i++) { const f = fnChild(kids[i]); if (f) return f; }
  return null;
}

const keyOf = (v) => (v && typeof v === "object" ? (v.value ?? v.label) : v);

export class Combobox extends PopupRoot {
  slotName = "combobox";
  contentType = ComboboxContent;
  triggerSelector = "[data-combobox-popup-anchor]";
  #value = undefined;
  query = "";
  filtering = false;
  options = [];

  this(props = {}, kids = []) {
    super.this(props, kids);
    if (props.value !== undefined) this.#value = props.value;
    else if (this.#value === undefined) this.#value = props.defaultValue ?? (on(props.multiple) ? [] : null);
  }
  get multiple() { return on(this.props.multiple); }
  /** Virtualised list: the `virtualized` prop, or automatically for long flat item lists. */
  get virtual() {
    const items = this.props.items;
    if (!Array.isArray(items) || items.some((it) => it && typeof it === "object" && Array.isArray(it.items))) return false;
    return this.props.virtualized !== undefined ? on(this.props.virtualized) : items.length > VIRTUAL_AFTER;
  }
  vHl = -1; // highlighted index in a virtual list (rows come and go while scrolling)
  /** Highlight a row element (and remember its index for virtual lists). */
  hl(r, el) { this.vHl = el ? Number(el.getAttribute("data-index")) : -1; return highlightItem(r, ITEM, el); }
  /** moveItem() + remember the highlighted index. */
  move(r, k, loop) { moveItem(r, ITEM, k, loop); const el = r.$(`${ITEM}[data-highlighted]`); this.vHl = el ? Number(el.getAttribute("data-index")) : -1; }
  get value() { return this.#value; }
  setValue(next) {
    if (this.props.value === undefined) this.#value = next;
    this.props.onValueChange?.(next);
    this.post(new Event("change", { bubbles: true, data: next }));
    this.componentUpdate();
  }
  label(item) {
    if (item == null) return "";
    if (this.props.itemToStringLabel) return this.props.itemToStringLabel(item);
    if (typeof item === "object") return String(item.label ?? item.value ?? "");
    return String(item);
  }
  isSelected(item) {
    const k = keyOf(item);
    return this.multiple ? (this.#value || []).some((v) => keyOf(v) === k) : keyOf(this.#value) === k && this.#value != null;
  }
  matches(item, text) {
    if (!this.filtering || !this.query) return true;
    if (this.props.filter) return this.props.filter(item, this.query);
    return (text ?? this.label(item)).toLowerCase().includes(this.query.toLowerCase());
  }

  /** Expand render-function children, filter, and mark selected items. */
  buildContent(content) {
    const opts = [];
    const self = this;
    const item = (k) => {
      const v = k[1]?.value;
      const text = textOf(k[2]);
      if (!self.matches(v, text)) return null;
      opts.push({ value: v, disabled: on(k[1]?.disabled) });
      return JSX(k[0], { ...k[1], index: opts.length - 1, selected: self.isSelected(v) }, k[2] || []);
    };
    const walk = (node, list) => {
      if (Array.isArray(node) && !isVNode(node)) return Array.from(node, (n) => walk(n, list));
      if (!isVNode(node)) return typeof node === "function" ? expand(node, list) : node;
      if (node[0] === "") return flatKids(walk(node[2] || [], list)); // <>…</> fragment
      if (isOf(node, ComboboxItem)) return item(node);
      if (isOf(node, ComboboxList)) {
        const fn = fnChild(node[2]);
        if (fn && self.virtual) return virtualList(node, fn);
        const kids = fn ? expand(fn, self.props.items || []) : walk(node[2] || [], list);
        return JSX(node[0], node[1] || {}, flatKids(kids));
      }
      if (isOf(node, ComboboxGroup)) {
        const before = opts.length;
        const kids = walk(node[2] || [], node[1]?.items || list);
        if (opts.length === before) return null; // no visible items: hide the whole group
        return JSX(node[0], node[1] || {}, flatKids(kids));
      }
      if (isOf(node, ComboboxCollection)) {
        const fn = fnChild(node[2]);
        return fn ? expand(fn, list) : walk(node[2] || [], list);
      }
      return node[2] && node[2].length ? JSX(node[0], node[1] || {}, flatKids(walk(node[2], list))) : node;
    };
    const expand = (fn, list) => {
      const out = [];
      const arr = Array.isArray(list) ? list : Object.values(list || {});
      arr.forEach((it, i) => { const r = walk(fn(it, i), it?.items || list); if (r != null) out.push(r); });
      return out;
    };
    // Base UI's `virtualized`: a flat items list rendered through Sciter's virtual-list behaviour, so only
    // the visible rows exist (automatic past VIRTUAL_AFTER items). Filtering runs on the data.
    const virtualList = (node, fn) => {
      const arr = (self.props.items || []).filter((it) => self.matches(it));
      for (const v of arr) opts.push({ value: v, disabled: false });
      if (self.vHl >= arr.length) self.vHl = -1;
      const row = (i) => {
        const k = fn(arr[i], i);
        if (!isVNode(k)) return k;
        return JSX(k[0], { ...k[1], key: String(keyOf(arr[i])), index: i, selected: self.isSelected(arr[i]), "data-highlighted": i === self.vHl ? "" : undefined }, k[2] || []);
      };
      // a short (filtered) list renders plainly; the behaviour needs a fixed height, which only makes
      // sense once the rows overflow it
      if (arr.length <= 50) return JSX(node[0], node[1] || {}, arr.map((_, i) => row(i)));
      return JSX(node[0], { ...node[1], virtual: true }, [
        <VirtualList count={arr.length} renderItem={row} class={cn("h-64 p-1", node[1]?.class)} />,
      ]);
    };
    const kids = walk(content[2] || [], this.props.items || []);
    this.options = opts;
    return JSX(content[0], { ...content[1], empty: opts.length === 0 }, flatKids(kids));
  }

  render() {
    const kids = flatKids(this.kids);
    const content = kids.find((k) => isOf(k, ComboboxContent));
    this.content = content && this.buildContent(content);
    const disabled = on(this.props.disabled);
    const values = this.multiple ? this.#value || [] : this.#value;
    const map = (node) => {
      if (Array.isArray(node) && !isVNode(node)) return Array.from(node, map);
      if (!isVNode(node)) return node;
      if (node[0] === "") return flatKids(map(node[2] || [])); // <>…</> fragment
      if (isOf(node, ComboboxValue)) {
        const fn = fnChild(node[2]);
        return fn ? map(fn(values)) : this.multiple ? values.map((v) => this.label(v)).join(", ") : this.label(values);
      }
      const extra = isOf(node, ComboboxInput, ComboboxChipsInput) ? { disabled: disabled || on(node[1]?.disabled), expanded: this.isOpen, hasValue: this.multiple ? values.length > 0 : values != null } :
        isOf(node, ComboboxChip) ? { itemValue: node[1]?.value ?? textOf(node[2]) } : null;
      const props = extra ? { ...node[1], ...extra } : node[1] || {};
      return node[2] && node[2].length ? JSX(node[0], props, flatKids(map(node[2]))) : extra ? JSX(node[0], props, []) : node;
    };
    const others = map(kids.filter((k) => k !== content));
    this.post(() => { this.syncPopup(); this.afterSync(); });
    return <span data-slot="combobox-root" data-state={this.isOpen ? "open" : "closed"} class={cn("inline-block", this.userClass)}>{others}</span>;
  }

  input() { return this.$(INPUT); }

  popupOptions() {
    const p = this.content?.[1] || {};
    return { side: p.side || "bottom", align: p.align || "start", sideOffset: p.sideOffset ?? 6, alignOffset: p.alignOffset ?? 0, matchWidth: p.matchWidth ?? true };
  }

  onPopupClosed() { discardPopup(this.popupEl); this.popupEl = null; }
  onPopupOpened(h) {
    this.popupEl = h.root;
    h.root.on("mousemove", ITEM, (evt, item) => { if (!item.hasAttribute("data-highlighted") && !item.hasAttribute("data-disabled")) this.hl(h.root, item); });
    h.root.on("click", ITEM, (evt, item) => { this.pick(item); return true; });
  }

  /** After each render: keep a highlight on a visible item and restyle attribute-only changes. */
  afterSync() {
    const r = this.popupHandle?.root;
    if (!r) return;
    restyle(r, r.$("[data-slot=combobox-empty]"));
    if (r.$(`${ITEM}[data-highlighted]`)) return;
    const auto = on(this.props.autoHighlight) || this.filtering;
    const vl = r.$("[data-slot=virtual-list]");
    if (vl) {
      // the rows arrive after this (the behaviour requests them), and render data-highlighted from vHl
      if (this.vHl < 0 && auto && this.options.length) { this.vHl = 0; const row = vl.rowAt(0); if (row) highlightItem(r, ITEM, row); }
      return;
    }
    const sel = r.$(`${ITEM}[data-selected]`);
    if (sel && !this.filtering) this.hl(r, sel);
    else if (auto) this.move(r, "Home");
  }

  open() {
    if (on(this.props.disabled) || this.isOpen) return;
    this.setOpen(true);
  }

  pick(item) {
    if (!item || item.hasAttribute("data-disabled")) return;
    const o = this.options[Number(item.getAttribute("data-index"))];
    if (!o) return;
    const input = this.input();
    if (this.multiple) {
      const cur = this.#value || [];
      const k = keyOf(o.value);
      const next = cur.some((v) => keyOf(v) === k) ? cur.filter((v) => keyOf(v) !== k) : [...cur, o.value];
      this.query = ""; this.filtering = false;
      if (input) input.value = "";
      this.setValue(next);
    } else {
      this.query = this.label(o.value); this.filtering = false;
      if (input) input.value = this.query;
      this.setOpen(false);
      this.setValue(o.value);
    }
  }

  clear() {
    const input = this.input();
    this.query = ""; this.filtering = false;
    if (input) { input.value = ""; input.focus(); }
    this.setValue(this.multiple ? [] : null);
  }

  ["on input at [data-combobox-input]"](evt, input) {
    this.query = input.value || "";
    this.filtering = true;
    // clear the stale highlight so afterSync() highlights the first match
    const r = this.popupHandle?.root;
    if (r) this.hl(r, null);
    if (!this.isOpen) this.open(); else this.componentUpdate();
  }
  ["on click at [data-combobox-input]"]() { this.open(); }
  ["on click at [data-slot=combobox-trigger]"](evt) {
    if (on(this.props.disabled)) return true;
    this.filtering = false;
    this.input()?.focus();
    this.toggle();
    return true;
  }
  ["on click at [data-slot=combobox-clear]"]() { this.clear(); return true; }
  ["on click at [data-slot=combobox-chip-remove]"](evt, btn) {
    const chip = btn.closest("[data-slot=combobox-chip]");
    const k = chip?.getAttribute("data-value");
    this.setValue((this.#value || []).filter((v) => String(keyOf(v)) !== k));
    return true;
  }

  /** Keyboard movement in a virtual list: by index, scrolling the row into the window first. */
  stepVirtual(r, k) {
    const vl = r.$("[data-slot=virtual-list]");
    if (!vl) return false;
    const n = this.options.length;
    if (!n) return true;
    let i = this.vHl;
    if (k === "ArrowDown") i = Math.min(n - 1, i + 1);
    else if (k === "ArrowUp") i = Math.max(0, i < 0 ? n - 1 : i - 1);
    else if (k === "Home") i = 0;
    else if (k === "End") i = n - 1;
    const row = vl.scrollToIndex(i);
    if (row) this.hl(r, row); else this.vHl = i;
    return true;
  }

  ["on ^keydown at [data-combobox-input]"](evt, input) {
    const k = keyName(evt);
    const r = this.popupHandle?.root;
    switch (k) {
      case "ArrowDown": case "ArrowUp":
        if (!this.isOpen || !r) { this.filtering = false; this.open(); return true; }
        if (this.stepVirtual(r, k)) return true;
        this.move(r, k, false); return true;
      case "Home": case "End": if (r && evt.ctrlKey) { if (!this.stepVirtual(r, k)) this.move(r, k); return true; } return false;
      case "Enter": if (r) { const h = r.$(`${ITEM}[data-highlighted]`); if (h) { this.pick(h); return true; } } return false;
      case "Escape": if (this.isOpen) { this.setOpen(false); return true; } return false;
      case "Tab": if (this.isOpen) this.setOpen(false); return false;
      case "Backspace":
        if (this.multiple && !input.value && (this.#value || []).length) { this.setValue(this.#value.slice(0, -1)); return true; }
        return false;
    }
    return false;
  }
}

/** Renders the selected value(s); children may be a function (value) => content (e.g. chips). */
export function ComboboxValue(props, kids) { return kids; }

export function ComboboxTrigger(props, kids) {
  return <button type="button" data-slot="combobox-trigger" tabindex="-1" aria-label="Open popup" class={cn("[&_svg:not([class*='size-'])]:size-4", props.class)} {...rest(props)}>
    {kids}
    <Icon name="chevron-down" class="text-muted-foreground size-4 pointer-events-none" />
  </button>;
}

export function ComboboxClear(props) {
  return <Button data-slot="combobox-clear" variant="ghost" size="icon-xs" type="button" aria-label="Clear selection"
    class={cn("gap-2 text-sm size-6 rounded-[calc(var(--radius)-3px)] p-0 has-[>svg]:p-0 flex items-center shadow-none", "", props.class)} {...rest(props)}>
    <Icon name="x" class="pointer-events-none" />
  </Button>;
}

/**
 * The text input (an InputGroup with the input, the open button and an optional clear button).
 * Sciter: the input is width:* (flex-1 does not grow form controls) and `id` stays on the group
 * (Reactor puts a function component's id on its root element).
 */
export function ComboboxInput(props, kids) {
  const { disabled, showTrigger = true, showClear = false, expanded, hasValue } = props;
  const off = on(disabled);
  return <div data-slot="input-group" data-combobox-anchor role="group" data-disabled={off ? "true" : undefined}
    class={cn("border-input dark:bg-input/30 has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40 has-disabled:bg-input/50 dark:has-disabled:bg-input/80 h-8 rounded-lg border transition-colors in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-disabled:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot][aria-invalid=true]]:ring-3 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5 group/input-group relative flex w-full min-w-0 items-center outline-none has-[>textarea]:h-auto", "w-auto", props.class)}>
    <span data-combobox-popup-anchor aria-hidden="true" class="pointer-events-none absolute bottom-0 left-0 h-0 w-full" />
    <Input data-slot="input-group-control" data-combobox-input role="combobox" aria-expanded={expanded ? "true" : "false"} aria-autocomplete="list" autocomplete="off"
      class={cn("rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent flex-1", "w-[*]")} disabled={off}
      {...rest(props, "disabled", "showTrigger", "showClear", "expanded", "hasValue", "class", "children", "id")} />
    <div data-slot="input-group-addon" data-align="inline-end" role="group" class="text-muted-foreground h-auto gap-2 py-1.5 text-sm font-medium group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4 pr-2 has-[>button]:mr-[-0.3rem] has-[>kbd]:mr-[-0.15rem] flex cursor-text items-center justify-center select-none order-last">
      {on(showTrigger) && !(on(showClear) && hasValue) ? <Button data-slot="combobox-trigger" variant="ghost" size="icon-xs" type="button" tabindex="-1" aria-label="Open popup" disabled={off}
        class="gap-2 text-sm size-6 rounded-[calc(var(--radius)-3px)] p-0 has-[>svg]:p-0 [&_svg:not([class*='size-'])]:size-4 flex items-center shadow-none group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent">
        <Icon name="chevron-down" class="text-muted-foreground size-4 pointer-events-none" />
      </Button> : null}
      {on(showClear) && hasValue ? <ComboboxClear disabled={off} /> : null}
    </div>
    {kids}
  </div>;
}

/** The popup. side/align/sideOffset/alignOffset place it (bottom, start, 6, 0); it is as wide as the input. */
export function ComboboxContent(props, kids) {
  return <div data-slot="combobox-content" data-chips={props.anchor ? "true" : "false"} data-empty={props.empty ? "" : undefined} data-side={on(props.inline) ? "bottom" : undefined}
    class={cn("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:border-input/30 overflow-hidden rounded-lg shadow-md ring-1 duration-100 *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:shadow-none data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 cn-menu-target cn-menu-translucent group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))] origin-(--transform-origin) data-[chips=true]:min-w-(--anchor-width)",
      // Sciter: no --anchor-width / --available-* variables; openPopup's matchWidth sets the min-width
      "w-auto max-w-none min-w-0", props.class)}
    {...rest(props, "side", "align", "sideOffset", "alignOffset", "anchor", "matchWidth", "empty", "inline")}>{kids}</div>;
}

export function ComboboxList(props, kids) {
  return <div data-slot="combobox-list" role="listbox" data-empty={props.empty ? "" : undefined}
    class={cn("no-scrollbar max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 p-1 data-empty:p-0 overflow-y-auto overscroll-contain", "max-h-64", props.virtual && "max-h-none overflow-visible p-0", props.class)} {...rest(props, "empty", "virtual")}>{kids}</div>;
}

export function ComboboxItem(props, kids) {
  const { selected, disabled, index } = props;
  return <div data-slot="combobox-item" data-combobox-item data-index={index} role="option" aria-selected={selected ? "true" : "false"}
    data-selected={selected ? "" : undefined} data-disabled={on(disabled) ? "" : undefined}
    class={cn("data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground gap-2 rounded-md py-1 pr-8 pl-1.5 text-sm [&_svg:not([class*='size-'])]:size-4 relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", props.class)}
    {...rest(props, "value", "selected", "disabled", "index")}>
    {kids}
    {selected ? <span class="pointer-events-none absolute right-2 flex size-4 items-center justify-center top-1/2 -mt-2"><Icon name="check" class="pointer-events-none" /></span> : null}
  </div>;
}

/** items: this group's items (for a ComboboxCollection render function). */
export function ComboboxGroup(props, kids) {
  return <div data-slot="combobox-group" role="group" class={cn("", props.class)} {...rest(props, "items")}>{kids}</div>;
}

export function ComboboxLabel(props, kids) {
  return <div data-slot="combobox-label" class={cn("text-muted-foreground px-2 py-1.5 text-xs", props.class)} {...rest(props)}>{kids}</div>;
}

/** Renders its function child for each item of the enclosing group (expanded by Combobox). */
export function ComboboxCollection(props, kids) { return kids; }

/** Shown when no item matches (styled by the content's data-empty). */
export function ComboboxEmpty(props, kids) {
  return <div data-slot="combobox-empty" class={cn("text-muted-foreground hidden w-full justify-center py-2 text-center text-sm group-data-empty/combobox-content:flex", props.class)} {...rest(props)}>{kids}</div>;
}

export function ComboboxSeparator(props) {
  return <div data-slot="combobox-separator" role="separator" class={cn("bg-border -mx-1 my-1 h-px", props.class)} {...rest(props)} />;
}

/** The chips box for `multiple`: holds ComboboxChip elements and a ComboboxChipsInput. */
export function ComboboxChips(props, kids) {
  return <div data-slot="combobox-chips" data-combobox-anchor class={cn("dark:bg-input/30 border-input focus-within:border-ring focus-within:ring-ring/50 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40 has-aria-invalid:border-destructive dark:has-aria-invalid:border-destructive/50 flex min-h-8 flex-wrap items-center gap-1 rounded-lg border bg-transparent bg-clip-padding px-2.5 py-1 text-sm transition-colors focus-within:ring-3 has-aria-invalid:ring-3 has-data-[slot=combobox-chip]:px-1", "relative", props.class)} {...rest(props)}>
    <span data-combobox-popup-anchor aria-hidden="true" class="pointer-events-none absolute bottom-0 left-0 h-0 w-full" />
    {kids}
  </div>;
}

export function ComboboxChip(props, kids) {
  const { showRemove = true, itemValue } = props;
  return <div data-slot="combobox-chip" data-value={itemValue != null ? String(keyOf(itemValue)) : undefined}
    class={cn("bg-muted text-foreground flex h-[calc(--spacing(5.25))] w-fit items-center justify-center gap-1 rounded-sm px-1.5 text-xs font-medium whitespace-nowrap has-data-[slot=combobox-chip-remove]:pr-0 has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50", props.class)}
    {...rest(props, "showRemove", "itemValue", "value")}>
    {kids}
    {on(showRemove) ? <Button variant="ghost" size="icon-xs" type="button" class="-ml-1 opacity-50 hover:opacity-100" data-slot="combobox-chip-remove" aria-label="Remove">
      <Icon name="x" class="pointer-events-none" />
    </Button> : null}
  </div>;
}

export function ComboboxChipsInput(props) {
  return <input data-slot="combobox-chip-input" data-combobox-input type="text" autocomplete="off" role="combobox" aria-expanded={props.expanded ? "true" : "false"}
    class={cn("min-w-16 flex-1 outline-none", "w-16 border-0 bg-transparent p-0", props.class)}
    {...rest(props, "expanded", "hasValue")} />;
}

/** Kept for API parity: pass the chips anchor by putting ComboboxChips in the Combobox. */
export function useComboboxAnchor() { return null; }
