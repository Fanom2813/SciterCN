// @name toggle
// @description A two-state button that can be either on or off.
// Sciter: a native <button> with aria-pressed (Space/Enter/click toggle).
// Props: pressed / defaultPressed / onPressedChange, variant "default" | "outline", size, disabled.
import { cn, cva, rest, on, takeClass } from "../../lib/utils.js";

export const toggleVariants = cva(
  "hover:text-foreground aria-pressed:bg-muted focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive data-[state=on]:bg-muted gap-1 rounded-lg text-sm font-medium transition-all [&_svg:not([class*='size-'])]:size-4 group/toggle inline-flex items-center justify-center whitespace-nowrap outline-none hover:bg-muted focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-input hover:bg-muted border bg-transparent",
      },
      size: {
        default: "h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        sm: "h-7 min-w-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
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
