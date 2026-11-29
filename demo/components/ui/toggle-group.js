// @name toggle-group
// @description A set of two-state buttons that can be toggled on or off.
// Sciter: the ToggleGroup root keeps the value and passes pressed/variant/size down the vnode tree
// (no context API). Items are native buttons with a roving tabindex; arrow keys move focus,
// Space/Enter/click toggle.
//   Base UI API: value / defaultValue are arrays, `multiple` allows several pressed items.
//   Radix API also works: type="single" | "multiple" with a string value for single.
import { cn, rest, on, takeClass } from "../../lib/utils.js";
import { mapTree, isOf, keyName } from "../../lib/primitives.js";
import { toggleVariants, pressedAttrs } from "./toggle.js";

const asList = (v) => (v == null || v === "" ? [] : Array.isArray(v) ? Array.from(v) : [v]);

export class ToggleGroup extends Element {
  #value;
  this(props = {}, kids = []) {
    takeClass(this, props);
    this.props = props;
    this.kids = kids;
    if (props.value !== undefined) this.#value = asList(props.value);
    else if (this.#value === undefined) this.#value = asList(props.defaultValue);
  }
  get multiple() { return on(this.props.multiple) || this.props.type === "multiple"; }
  get value() { return this.#out(this.#value); }
  set value(v) { this.#set(asList(v)); }
  // Radix single mode with a string value reports a string; everything else reports an array.
  #out(list) {
    const p = this.props;
    const stringMode = p.type === "single" && !Array.isArray(p.value ?? p.defaultValue);
    return stringMode ? (list[0] ?? "") : list;
  }
  #set(list) {
    if (list.length === this.#value.length && list.every((v, i) => v === this.#value[i])) return;
    if (this.props.value === undefined) this.#value = list;
    const out = this.#out(list);
    this.props.onValueChange?.(out);
    this.post(new Event("change", { bubbles: true, data: out }));
    this.componentUpdate();
  }
  #toggle(v) {
    const cur = this.#value;
    if (this.multiple) this.#set(cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]);
    else this.#set(cur.includes(v) ? [] : [v]);
  }
  render() {
    const { variant, size, spacing = 2, orientation = "horizontal" } = this.props;
    const groupDisabled = on(this.props.disabled);
    const value = this.#value;
    let tabGiven = false;
    const kids = mapTree(this.kids, (k) => {
      if (!isOf(k, ToggleGroupItem)) return;
      const p = k[1] || {};
      const pressed = value.includes(p.value);
      const disabled = groupDisabled || on(p.disabled);
      // roving tabindex: the first pressed item, or the first enabled one when none is pressed
      const tabbable = !tabGiven && !disabled && (pressed || !value.length);
      if (tabbable) tabGiven = true;
      return Reactor.cloneOf(k, { pressed, disabled: disabled ? true : undefined, tabbable, groupVariant: variant, groupSize: size, spacing });
    });
    return <div role="group" data-slot="toggle-group" data-variant={variant} data-size={size} data-spacing={spacing} data-orientation={orientation}
      style={`--gap: ${spacing}`}
      class={cn("rounded-lg data-[size=sm]:rounded-[min(var(--radius-md),10px)] group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] data-vertical:flex-col data-vertical:items-stretch", this.userClass)}
      {...rest(this.props, "value", "defaultValue", "onValueChange", "variant", "size", "spacing", "orientation", "multiple", "type", "disabled", "style")}>{kids}</div>;
  }
  ["on click at [data-slot=toggle-group-item]"](evt, item) {
    if (!item.hasAttribute("data-disabled")) this.#toggle(item.getAttribute("value"));
  }
  ["on keydown at [data-slot=toggle-group-item]"](evt, item) {
    const vertical = this.props.orientation === "vertical";
    const key = keyName(evt);
    const items = [...this.querySelectorAll("[data-slot=toggle-group-item]")].filter((e) => !e.hasAttribute("data-disabled"));
    let i = items.indexOf(item);
    if (key === (vertical ? "ArrowDown" : "ArrowRight")) i = (i + 1) % items.length;
    else if (key === (vertical ? "ArrowUp" : "ArrowLeft")) i = (i - 1 + items.length) % items.length;
    else if (key === "Home") i = 0;
    else if (key === "End") i = items.length - 1;
    else return false;
    items[i]?.focus();
    return true;
  }
}

export function ToggleGroupItem(props, kids) {
  const { value, pressed, disabled, tabbable, groupVariant, groupSize, spacing } = props;
  const variant = groupVariant || props.variant || "default";
  const size = groupSize || props.size || "default";
  return <button type="button" data-slot="toggle-group-item" value={value} data-variant={variant} data-size={size} data-spacing={spacing}
    tabindex={tabbable ? "0" : "-1"} {...pressedAttrs(pressed, on(disabled))}
    class={cn(
      "group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-2 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pr-1.5 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:pl-1.5 group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-l-lg group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-lg group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-r-lg group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-lg shrink-0 focus:z-10 focus-visible:z-10 group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:border-l-0 group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-l group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t",
      toggleVariants({ variant, size }),
      props.class
    )} {...rest(props, "value", "pressed", "disabled", "tabbable", "groupVariant", "groupSize", "spacing", "variant", "size")}>{kids}</button>;
}
