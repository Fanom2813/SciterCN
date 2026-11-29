// @name switch
// @description A control that allows the user to toggle between checked and not checked.
// Sciter: a focusable <button role="switch"> (Space/Enter/click toggle); `value` works with Sciter
// forms. Props: checked / defaultChecked / onCheckedChange, size "sm" | "default", disabled.
// The checked thumb uses shadcn's translate-x-[calc(100%-2px)]; SciterWind emits it as two chained
// translates (Sciter reads calc() with % in a transform as 0).
import { cn, rest, on, takeClass } from "../../lib/utils.js";

export class Switch extends Element {
  #checked;
  this(props = {}) {
    takeClass(this, props);
    this.props = props;
    if (props.checked !== undefined) this.#checked = on(props.checked);
    else if (this.#checked === undefined) this.#checked = on(props.defaultChecked);
  }
  get checked() { return this.#checked; }
  set checked(v) { this.#set(!!v); }
  get value() { return this.#checked; }
  set value(v) { this.#set(!!v); }
  #set(v) {
    if (v === this.#checked) return;
    if (this.props.checked === undefined) this.#checked = v;
    this.props.onCheckedChange?.(v);
    this.post(new Event("change", { bubbles: true, data: v }));
    this.componentUpdate();
  }
  render() {
    const c = this.#checked;
    const { size = "default", disabled, name } = this.props;
    const state = { "data-checked": c ? "" : undefined, "data-unchecked": c ? undefined : "", "data-state": c ? "checked" : "unchecked", "data-disabled": on(disabled) ? "" : undefined };
    return <button type="button" role="switch" data-slot="switch" data-size={size} name={name} aria-checked={c ? "true" : "false"} {...state}
      disabled={on(disabled) ? "" : undefined}
      class={cn("data-checked:bg-primary data-unchecked:bg-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 dark:data-unchecked:bg-input/80 shrink-0 rounded-full border border-transparent focus-visible:ring-3 aria-invalid:ring-3 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:border-transparent data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] peer group/switch relative inline-flex items-center transition-all outline-none after:absolute data-disabled:cursor-not-allowed data-disabled:opacity-50", this.userClass)}
      {...rest(this.props, "checked", "defaultChecked", "onCheckedChange", "disabled", "name", "size")}>
      <span data-slot="switch-thumb" {...state} class="bg-background dark:data-unchecked:bg-foreground dark:data-checked:bg-primary-foreground rounded-full group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 pointer-events-none block ring-0 transition-transform" />
    </button>;
  }
  ["on click"]() { if (!on(this.props.disabled)) this.#set(!this.#checked); }
}
