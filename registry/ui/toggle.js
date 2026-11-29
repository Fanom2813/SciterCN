// @name toggle
// @description A two-state button that can be either on or off.
// Sciter: a native <button> with aria-pressed (Space/Enter/click toggle).
// Props: pressed / defaultPressed / onPressedChange, variant "default" | "outline", size, disabled.
import { cn, cva, rest, on, takeClass } from "@/lib/utils.js";

export const toggleVariants = cva(
  "cn-toggle group/toggle inline-flex items-center justify-center whitespace-nowrap outline-none hover:bg-muted focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "cn-toggle-variant-default",
        outline: "cn-toggle-variant-outline",
      },
      size: {
        default: "cn-toggle-size-default",
        sm: "cn-toggle-size-sm",
        lg: "cn-toggle-size-lg",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

/** Attributes for a pressed / not pressed toggle button (shared with ToggleGroupItem). */
export function pressedAttrs(pressed, disabled) {
  return {
    "aria-pressed": pressed ? "true" : "false",
    "data-pressed": pressed ? "" : undefined,
    "data-state": pressed ? "on" : "off",
    disabled: disabled ? "" : undefined,
    "data-disabled": disabled ? "" : undefined,
  };
}

export class Toggle extends Element {
  #pressed;
  this(props = {}, kids = []) {
    takeClass(this, props);
    this.props = props;
    this.kids = kids;
    if (props.pressed !== undefined) this.#pressed = on(props.pressed);
    else if (this.#pressed === undefined) this.#pressed = on(props.defaultPressed);
  }
  get pressed() { return this.#pressed; }
  set pressed(v) { this.#set(!!v); }
  get value() { return this.#pressed; }
  set value(v) { this.#set(!!v); }
  #set(v) {
    if (v === this.#pressed) return;
    if (this.props.pressed === undefined) this.#pressed = v;
    this.props.onPressedChange?.(v);
    this.post(new Event("change", { bubbles: true, data: v }));
    this.componentUpdate();
  }
  render() {
    const { variant = "default", size = "default" } = this.props;
    return <button type="button" data-slot="toggle" {...pressedAttrs(this.#pressed, on(this.props.disabled))}
      class={toggleVariants({ variant, size, class: this.userClass })}
      {...rest(this.props, "pressed", "defaultPressed", "onPressedChange", "variant", "size", "disabled")}>{this.kids}</button>;
  }
  ["on click"]() { if (!on(this.props.disabled)) this.#set(!this.#pressed); }
}
