// @name accordion
// @description A vertically stacked set of interactive headings that each reveal a section of content.
// @status partial
// @notes The trigger <button> is the root (no <h3> wrapper) because Reactor copies id/class to the root; only the current chevron is rendered (toggling hidden/inline crashes Sciter layout). Height animated with element.animate (Sciter does not relayout keyframe height changes).
// Sciter: the Accordion root keeps the open values and passes them down the vnode tree. Each panel
// measures its content and tweens its height with element.animate (quart-out, 200ms).
// Both APIs work: Base UI (`multiple`, value arrays) and Radix (`type="single|multiple"`, `collapsible`).
//
//   <Accordion defaultValue={["shipping"]}> <AccordionItem value="shipping">
//     <AccordionTrigger>…</AccordionTrigger> <AccordionContent>…</AccordionContent> </AccordionItem> </Accordion>
import { cn, rest, on, takeClass } from "../../lib/utils.js";
import { mapTree, isOf } from "../../lib/primitives.js";
import { Icon } from "../../lib/icons.js";

const toList = (v) => (v == null || v === "" ? [] : Array.isArray(v) ? Array.from(v) : [String(v)]);
const ANIM_MS = 200;

export class Accordion extends Element {
  #value;
  this(props = {}, kids = []) {
    takeClass(this, props);
    this.props = props;
    this.kids = kids;
    if (props.value !== undefined) this.#value = toList(props.value);
    else if (this.#value === undefined) this.#value = toList(props.defaultValue);
  }
  get multiple() { return this.props.type === "multiple" || on(this.props.multiple); }
  get value() { return this.props.type === "single" ? (this.#value[0] ?? "") : Array.from(this.#value); }
  set value(v) { this.#set(toList(v)); }
  #set(next) {
    if (next.length === this.#value.length && next.every((v, i) => v === this.#value[i])) return;
    if (this.props.value === undefined) this.#value = next;
    const out = this.props.type === "single" ? (next[0] ?? "") : next;
    this.props.onValueChange?.(out);
    this.post(new Event("change", { bubbles: true, data: out }));
    this.componentUpdate();
  }
  /** Open or close one item (by value), honouring type/multiple and collapsible. */
  toggleItem(value) {
    const open = this.#value.includes(value);
    if (open) {
      // Radix: a single accordion only closes its item when `collapsible`; Base UI always allows it
      if (!this.multiple && this.props.type === "single" && !on(this.props.collapsible)) return;
      this.#set(this.#value.filter((v) => v !== value));
    } else this.#set(this.multiple ? [...this.#value, value] : [value]);
  }
  render() {
    const disabled = on(this.props.disabled);
    let index = 0;
    const kids = mapTree(this.kids, (k) => {
      if (!isOf(k, AccordionItem)) return;
      const value = k[1]?.value != null ? String(k[1].value) : `item-${index}`;
      index++;
      return Reactor.cloneOf(k, { value, open: this.#value.includes(value), rootDisabled: disabled });
    });
    return <div data-slot="accordion" data-orientation="vertical" data-disabled={disabled ? "" : undefined}
      class={cn("flex w-full flex-col", this.userClass)}
      {...rest(this.props, "value", "defaultValue", "onValueChange", "type", "multiple", "collapsible", "disabled")}>{kids}</div>;
  }
  #own(el) { return el.parentElement?.closest("[data-slot=accordion]") === this; }
  ["on click at [data-slot=accordion-trigger]"](evt, t) {
    if (!this.#own(t)) return;
    if (!t.hasAttribute("data-disabled")) this.toggleItem(t.getAttribute("data-value"));
    return true;
  }
  ["on keydown at [data-slot=accordion-trigger]"](evt, t) {
    if (!this.#own(t)) return;
    const list = [...this.querySelectorAll("[data-slot=accordion-trigger]:not([data-disabled])")].filter((e) => this.#own(e));
    let i = list.indexOf(t);
    const code = evt.code;
    if (code === "ArrowDown" || code === "KeyDOWN") i = (i + 1) % list.length;
    else if (code === "ArrowUp" || code === "KeyUP") i = (i - 1 + list.length) % list.length;
    else if (code === "Home" || code === "KeyHOME") i = 0;
    else if (code === "End" || code === "KeyEND") i = list.length - 1;
    else return false;
    list[i]?.focus();
    return true;
  }
}

export function AccordionItem(props, kids) {
  const { value, open } = props;
  const disabled = on(props.disabled) || !!props.rootDisabled;
  const inner = mapTree(kids, (k) => (isOf(k, AccordionTrigger, AccordionContent) ? Reactor.cloneOf(k, { open, value, disabled }) : undefined));
  return <div data-slot="accordion-item" data-value={value} data-open={open ? "" : undefined} data-closed={open ? undefined : ""}
    data-state={open ? "open" : "closed"} data-disabled={disabled ? "" : undefined}
    class={cn("not-last:border-b", props.class)} {...rest(props, "value", "open", "disabled", "rootDisabled")}>{inner}</div>;
}

// Icon always writes data-slot="icon"; the styles target data-slot=accordion-trigger-icon.
function slotIcon({ icon, ...props }, slotName) {
  const v = Icon({ name: icon, ...props });
  return JSX(v[0], { ...v[1], "data-slot": slotName }, v[2]);
}

// Sciter: Reactor copies a component's id/class onto its root element, so the trigger <button> is the
// root (shadcn wraps it in an <h3 class="flex">; here the button is a block-level flex row itself).
export function AccordionTrigger(props, kids) {
  const { open, value, disabled } = props;
  return <button type="button" data-slot="accordion-trigger" data-value={value} aria-expanded={open ? "true" : "false"} aria-disabled={disabled ? "true" : undefined}
    data-panel-open={open ? "" : undefined} data-disabled={disabled ? "" : undefined} data-state={open ? "open" : "closed"}
    class={cn("focus-visible:ring-ring/50 focus-visible:border-ring focus-visible:after:border-ring **:data-[slot=accordion-trigger-icon]:text-muted-foreground rounded-lg py-2.5 text-left text-sm font-medium hover:underline focus-visible:ring-3 **:data-[slot=accordion-trigger-icon]:ml-auto **:data-[slot=accordion-trigger-icon]:size-4 group/accordion-trigger relative flex flex-1 items-start justify-between border border-transparent transition-all outline-none aria-disabled:pointer-events-none aria-disabled:opacity-50", "w-full", props.class)}
    {...rest(props, "open", "value", "disabled")}>
    {kids}
    {/* only the icon for the current state is rendered: toggling display between the two (hidden ↔
        inline) inside the flex row crashes Sciter's intrinsic-width layout (html::overlapping_x) */}
    {open ? null : slotIcon({ icon: "chevron-down", class: "pointer-events-none shrink-0 group-aria-expanded/accordion-trigger:hidden" }, "accordion-trigger-icon")}
    {open ? slotIcon({ icon: "chevron-up", class: "pointer-events-none hidden shrink-0 group-aria-expanded/accordion-trigger:inline" }, "accordion-trigger-icon") : null}
  </button>;
}

/**
 * The collapsible panel. Sciter does not relayout for keyframes that change height, so the panel
 * tweens its own height with the engine's element.animate (eased, at the frame rate). On open it
 * renders visible at height 0, measures the content after the patch and grows to it; on close it
 * shrinks from the measured height and hides when done. `animation: none` keeps the style's
 * accordion-down/up keyframes off.
 */
export class AccordionContent extends Element {
  #open;
  #animating = false;
  #run = 0;
  this(props = {}, kids = []) {
    takeClass(this, props);
    this.props = props;
    this.kids = kids;
    const open = !!props.open;
    if (this.#open === undefined) { this.#open = open; return; }
    if (open === this.#open) return;
    this.#open = open;
    // Measuring inside this()/render() (during Reactor's patch) crashes the engine: render first
    // (visible, clipped), then measure and animate after the patch.
    this.#animating = true;
    const run = ++this.#run;
    this.post(() => {
      if (run !== this.#run) return;
      const inner = this.firstElementChild;
      const h = inner ? Math.round(inner.getBoundingClientRect().height) : 0;
      const from = open ? 0 : h, to = open ? h : 0;
      this.style.height = `${from}px`;
      this.animate((p) => {
        if (run !== this.#run) return false;
        this.style.height = `${Math.round(from + (to - from) * p)}px`;
        return true;
      }, { duration: ANIM_MS, ease: "quart-out" });
      this.timer(ANIM_MS + 20, () => {
        if (run !== this.#run) return false;
        this.#animating = false;
        this.style.height = "";
        this.componentUpdate();
        return false;
      });
    });
  }
  render() {
    const open = this.#open;
    const visible = open || this.#animating;
    // opening: start clipped at 0 so the content does not flash at full height before the tween
    const style = "animation: none;" + (this.#animating && open && !this.style.height ? " height: 0px;" : "");
    return <div data-slot="accordion-content" role="region" data-open={open ? "" : undefined} data-closed={open ? undefined : ""} data-state={open ? "open" : "closed"}
      hidden={visible ? undefined : ""}
      style={style}
      class="data-open:animate-accordion-down data-closed:animate-accordion-up text-sm overflow-hidden" {...rest(this.props, "open", "value", "disabled", "class", "style")}>
      <div class={cn("pt-0 pb-2.5 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4", this.userClass)}>
        {this.kids}
      </div>
    </div>;
  }
}
