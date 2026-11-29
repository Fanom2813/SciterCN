// @name radio-group
// @description A set of checkable buttons—known as radio buttons—where no more than one of the buttons can be checked at a time.
// Sciter: the RadioGroup root keeps the value and passes `checked` down the vnode tree; items are
// focusable <button role="radio"> with a roving tabindex. Arrow keys move and select, Space selects.
//   <RadioGroup defaultValue="a" onValueChange={…}><RadioGroupItem value="a" id="r1" />…</RadioGroup>
import { cn, rest, on, takeClass } from "../../lib/utils.js";
import { mapTree, valueState, isOf, keyName } from "../../lib/primitives.js";

export class RadioGroup extends Element {
  #v = valueState(this);
  this(props = {}, kids = []) {
    takeClass(this, props); this.props = props; this.kids = kids; this.#v.sync(props); }
  get value() { return this.#v.get(); }
  set value(v) { this.#v.set(v, this.props); }
  render() {
    const value = this.#v.get();
    const groupDisabled = on(this.props.disabled);
    let first = true;
    const hasChecked = value != null && value !== "";
    const kids = mapTree(this.kids, (k) => {
      if (!isOf(k, RadioGroupItem)) return;
      const p = k[1] || {};
      const disabled = groupDisabled || on(p.disabled);
      const checked = p.value === value;
      // roving tabindex: the checked item, or the first enabled one when nothing is checked
      const tabbable = checked || (!hasChecked && first && !disabled);
      if (!disabled) first = false;
      return Reactor.cloneOf(k, { checked, disabled: disabled ? true : undefined, tabbable, invalid: this.props["aria-invalid"] });
    });
    return <div role="radiogroup" data-slot="radio-group" aria-disabled={groupDisabled ? "true" : undefined} class={cn("grid gap-2 w-full", this.userClass)}
      {...rest(this.props, "value", "defaultValue", "onValueChange", "disabled", "name")}>{kids}</div>;
  }
  #items() { return [...this.querySelectorAll("[data-slot=radio-group-item]")].filter((e) => !e.hasAttribute("data-disabled")); }
  ["on click at [data-slot=radio-group-item]"](evt, item) {
    if (!item.hasAttribute("data-disabled")) { this.#v.set(item.getAttribute("value"), this.props); item.focus(); }
  }
  // A <label for> click reaches the item as a non-bubbling click, so the group resolves it itself.
  ["on click at label[for]"](evt, label) {
    const item = this.$(`[data-slot=radio-group-item]#${label.getAttribute("for")}`);
    if (item && !item.hasAttribute("data-disabled")) { this.#v.set(item.getAttribute("value"), this.props); item.focus(); }
  }
  ["on keydown at [data-slot=radio-group-item]"](evt, item) {
    const key = keyName(evt);
    const items = this.#items();
    let i = items.indexOf(item);
    if (key === "ArrowDown" || key === "ArrowRight") i = (i + 1) % items.length;
    else if (key === "ArrowUp" || key === "ArrowLeft") i = (i - 1 + items.length) % items.length;
    else if (key === "Space" || key === "Enter") { if (i >= 0) this.#v.set(item.getAttribute("value"), this.props); return true; }
    else return false;
    if (i < 0) return false;
    items[i].focus();
    this.#v.set(items[i].getAttribute("value"), this.props);
    return true;
  }
}

export function RadioGroupItem(props) {
  const { value, checked, disabled, tabbable, invalid } = props;
  const d = on(disabled);
  return <button type="button" role="radio" data-slot="radio-group-item" value={value} aria-checked={checked ? "true" : "false"}
    data-checked={checked ? "" : undefined} data-unchecked={checked ? undefined : ""} data-state={checked ? "checked" : "unchecked"}
    disabled={d ? "" : undefined} data-disabled={d ? "" : undefined} tabindex={tabbable ? "0" : "-1"}
    aria-invalid={props["aria-invalid"] ?? invalid}
    class={cn("border-input dark:bg-input/30 data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary data-checked:border-primary aria-invalid:aria-checked:border-primary aria-invalid:border-destructive focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 dark:aria-invalid:border-destructive/50 flex size-4 rounded-full focus-visible:ring-3 aria-invalid:ring-3 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input group-has-[:focus-visible]/field-label:data-checked:border-primary group/radio-group-item peer relative aspect-square shrink-0 border outline-none after:absolute disabled:cursor-not-allowed disabled:opacity-50", props.class)}
    {...rest(props, "value", "checked", "disabled", "tabbable", "invalid", "aria-invalid")}>
    {checked ? <span data-slot="radio-group-indicator" class="flex size-4 items-center justify-center"><span class="bg-primary-foreground absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full" /></span> : null}
  </button>;
}
