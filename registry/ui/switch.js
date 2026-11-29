// @name switch
// @description A control that allows the user to toggle between checked and not checked.
// Sciter: a focusable <button role="switch"> (Space/Enter/click toggle); `value` works with Sciter
// forms. Props: checked / defaultChecked / onCheckedChange, size "sm" | "default", disabled.
// The checked thumb uses shadcn's translate-x-[calc(100%-2px)]; SciterWind emits it as two chained
// translates (Sciter reads calc() with % in a transform as 0).
import { cn, rest, on, takeClass } from "@/lib/utils.js";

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
      class={cn("cn-switch peer group/switch relative inline-flex items-center transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-disabled:cursor-not-allowed data-disabled:opacity-50", this.userClass)}
      {...rest(this.props, "checked", "defaultChecked", "onCheckedChange", "disabled", "name", "size")}>
      <span data-slot="switch-thumb" {...state} class="cn-switch-thumb pointer-events-none block ring-0 transition-transform" />
    </button>;
  }
  ["on click"]() { if (!on(this.props.disabled)) this.#set(!this.#checked); }
}
