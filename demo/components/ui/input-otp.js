// @name input-otp
// @description Accessible one-time password component with copy paste functionality.
// Sciter: no input-otp library. The InputOTP root is one focusable element that takes the typed
// characters itself (keypress), Backspace/Delete, and Ctrl/Cmd+V paste (filtered by `pattern`), and
// passes char / isActive / fake caret down to the slots through the vnode tree.
//   <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS} onChange={(v) => …} onComplete={(v) => …}>
//     <InputOTPGroup><InputOTPSlot index={0} />…</InputOTPGroup><InputOTPSeparator />…</InputOTP>
import { cn, rest, on, takeClass } from "../../lib/utils.js";
import { mapTree, isOf, keyName } from "../../lib/primitives.js";
import { Icon } from "../../lib/icons.js";

export const REGEXP_ONLY_DIGITS = "^\\d+$";
export const REGEXP_ONLY_CHARS = "^[a-zA-Z]+$";
export const REGEXP_ONLY_DIGITS_AND_CHARS = "^[a-zA-Z0-9]+$";

export class InputOTP extends Element {
  #value;
  #focused = false;
  this(props = {}, kids = []) {
    takeClass(this, props);
    this.props = props;
    this.kids = kids;
    if (props.value !== undefined) this.#value = String(props.value ?? "");
    else if (this.#value === undefined) this.#value = String(props.defaultValue ?? "");
  }
  get maxLength() { return Number(this.props.maxLength ?? 6); }
  get value() { return this.#value; }
  set value(v) { this.#set(String(v ?? "")); }
  get disabled() { return on(this.props.disabled); }

  #accept(text) {
    const p = this.props.pattern;
    if (!text) return true;
    if (!p) return true;
    const re = p instanceof RegExp ? p : new RegExp(p);
    return re.test(text);
  }
  #set(next) {
    next = next.slice(0, this.maxLength);
    if (next === this.#value) return;
    if (this.props.value === undefined) this.#value = next;
    this.props.onChange?.(next);
    this.props.onValueChange?.(next);
    this.post(new Event("change", { bubbles: true, data: next }));
    if (next.length === this.maxLength) this.props.onComplete?.(next);
    this.componentUpdate();
  }
  #insert(text) {
    const transform = this.props.pasteTransformer;
    if (transform) text = transform(text);
    const next = (this.#value + text).slice(0, this.maxLength);
    if (this.#accept(next)) this.#set(next);
  }

  render() {
    const value = this.#value, max = this.maxLength, disabled = this.disabled;
    const active = this.#focused && !disabled ? Math.min(value.length, max - 1) : -1;
    const kids = mapTree(this.kids, (k) => {
      if (!isOf(k, InputOTPSlot)) return;
      const i = Number(k[1]?.index);
      const char = value[i];
      return Reactor.cloneOf(k, { char: char ?? "", isActive: i === active, hasFakeCaret: i === active && char === undefined });
    });
    return <div data-slot="input-otp" role="textbox" aria-disabled={disabled ? "true" : undefined} data-disabled={disabled ? "" : undefined}
      tabindex={disabled ? undefined : "0"} aria-valuetext={value}
      class={cn("gap-2 flex items-center has-disabled:opacity-50 data-disabled:opacity-50 outline-none", this.props.containerClassName, "disabled:cursor-not-allowed data-disabled:cursor-not-allowed", this.userClass)}
      {...rest(this.props, "value", "defaultValue", "onChange", "onValueChange", "onComplete", "maxLength", "pattern", "pasteTransformer", "containerClassName", "disabled", "name")}>{kids}</div>;
  }

  ["on focusin"]() { if (!this.#focused) { this.#focused = true; this.componentUpdate(); } }
  ["on focusout"]() { if (this.#focused) { this.#focused = false; this.componentUpdate(); } }
  ["on mousedown"]() { if (!this.disabled) this.focus(); }
  ["on keypress"](evt) {
    if (this.disabled || evt.ctrlKey || evt.metaKey) return;
    const ch = evt.char ?? evt.key;
    if (typeof ch !== "string" || ch.length !== 1 || ch < " ") return;
    this.#insert(ch);
    return true;
  }
  ["on keydown"](evt) {
    if (this.disabled) return;
    const key = keyName(evt);
    if (key === "Backspace" || key === "Delete") {
      // Cmd/Ctrl+Backspace clears everything, like a text field
      this.#set(evt.metaKey || evt.ctrlKey ? "" : this.#value.slice(0, -1));
      return true;
    }
    if ((evt.metaKey || evt.ctrlKey) && (key === "KeyV" || evt.code === "KeyV")) {
      const text = globalThis.Clipboard?.readText?.();
      if (text) this.#insert(String(text).trim().replace(/\s+/g, ""));
      return true;
    }
  }
}

export function InputOTPGroup(props, kids) {
  return <div data-slot="input-otp-group" class={cn("has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40 has-aria-invalid:border-destructive rounded-lg has-aria-invalid:ring-3 flex items-center", props.class)} {...rest(props)}>{kids}</div>;
}

export function InputOTPSlot(props) {
  const { char, isActive, hasFakeCaret } = props;
  return <div data-slot="input-otp-slot" data-active={isActive ? "true" : "false"}
    class={cn("dark:bg-input/30 border-input data-[active=true]:border-ring data-[active=true]:ring-ring/50 data-[active=true]:aria-invalid:ring-destructive/20 dark:data-[active=true]:aria-invalid:ring-destructive/40 aria-invalid:border-destructive data-[active=true]:aria-invalid:border-destructive size-8 border-y border-r text-sm transition-all outline-none first:rounded-l-lg first:border-l last:rounded-r-lg data-[active=true]:ring-3 relative flex items-center justify-center data-[active=true]:z-10", props.class)}
    {...rest(props, "index", "char", "isActive", "hasFakeCaret")}>
    {/* a bare text child stretches across a Sciter flex row; a span gets centred */}
    {char ? <span>{char}</span> : null}
    {/* static: Sciter offsets an absolute child of a centred flex row by the alignment, so the caret
        (only shown in an empty slot) is centred as a normal flex item instead */}
    {hasFakeCaret ? <div class={cn("pointer-events-none absolute inset-0 flex items-center justify-center", "static")}>
      <div class="animate-caret-blink bg-foreground h-4 w-px duration-1000" />
    </div> : null}
  </div>;
}

export function InputOTPSeparator(props) {
  return <div data-slot="input-otp-separator" class="[&_svg:not([class*='size-'])]:size-4 flex items-center" role="separator" {...rest(props)}>
    <Icon name="minus" />
  </div>;
}
