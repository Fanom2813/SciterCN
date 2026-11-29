// @name checkbox
// @description A control that allows the user to toggle between checked and not checked.
// Sciter: a focusable <button role="checkbox"> (Space/Enter/click toggle) so it styles exactly like
// shadcn; `value` works with Sciter forms (true/false, or `checkedValue` when checked).
//   <Checkbox id="terms" defaultChecked onCheckedChange={(v) => …} />  ·  checked="indeterminate" supported
import { cn, rest, on, takeClass } from "../../lib/utils.js";
import { Icon } from "../../lib/icons.js";

export class Checkbox extends Element {
  #checked;
  this(props = {}) {
    takeClass(this, props);
    this.props = props;
    if (props.checked !== undefined) this.#checked = props.checked === "indeterminate" ? "indeterminate" : on(props.checked);
    else if (this.#checked === undefined) this.#checked = on(props.defaultChecked);
  }
  get checked() { return this.#checked; }
  set checked(v) { this.#set(v); }
  get value() { return this.#checked === true ? (this.props.checkedValue ?? true) : false; }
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
    const ind = c === "indeterminate";
    const { disabled, name } = this.props;
    return <button type="button" role="checkbox" data-slot="checkbox" name={name} aria-checked={ind ? "mixed" : c ? "true" : "false"}
      data-checked={c === true ? "" : undefined} data-unchecked={!c ? "" : undefined} data-indeterminate={ind ? "" : undefined}
      data-state={ind ? "indeterminate" : c ? "checked" : "unchecked"} disabled={on(disabled) ? "" : undefined} data-disabled={on(disabled) ? "" : undefined}
      class={cn("border-input dark:bg-input/30 data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary data-checked:border-primary aria-invalid:aria-checked:border-primary aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 flex size-4 items-center justify-center rounded-[4px] border transition-colors group-has-disabled/field:opacity-50 focus-visible:ring-3 aria-invalid:ring-3 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input group-has-[:focus-visible]/field-label:data-checked:border-primary peer relative shrink-0 outline-none disabled:cursor-not-allowed disabled:opacity-50", this.userClass)}
      {...rest(this.props, "checked", "defaultChecked", "onCheckedChange", "disabled", "name", "checkedValue")}>
      {c ? <span data-slot="checkbox-indicator" class="[&>svg]:size-3.5 grid place-content-center text-current transition-none">
        {ind ? <Icon name="minus" /> : <Icon name="check" />}
      </span> : null}
    </button>;
  }
  ["on click"]() { if (!on(this.props.disabled)) this.#set(this.#checked === true ? false : true); }
}
