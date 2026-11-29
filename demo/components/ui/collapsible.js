// @name collapsible
// @description An interactive component which expands/collapses a panel.
// Sciter: the Collapsible root (open/defaultOpen/onOpenChange) passes its state down the vnode tree.
// CollapsibleTrigger puts the trigger attributes on its single child element (like Base UI's
// `render` prop) or renders a <button>. CollapsibleContent is hidden while closed; give it
// `animate` to get the accordion height animation (it reads --collapsible-panel-height too).
//
//   <Collapsible> <CollapsibleTrigger><Button variant="ghost">Toggle</Button></CollapsibleTrigger>
//     <CollapsibleContent>…</CollapsibleContent> </Collapsible>
import { cn, rest, on, takeClass } from "../../lib/utils.js";
import { Openable, mapTree, isOf, slot } from "../../lib/primitives.js";

const ANIM_MS = 200;

export class Collapsible extends Openable {
  render() {
    const open = this.isOpen;
    const disabled = on(this.props.disabled);
    const kids = mapTree(this.kids, (k) => {
      if (isOf(k, CollapsibleTrigger, CollapsibleContent)) return Reactor.cloneOf(k, { open, disabled });
      if (isOf(k, Collapsible)) return k; // nested collapsibles own their parts
    });
    return <div data-slot="collapsible" data-open={open ? "" : undefined} data-closed={open ? undefined : ""} data-state={open ? "open" : "closed"}
      data-disabled={disabled ? "" : undefined} class={this.userClass}
      {...rest(this.props, "open", "defaultOpen", "onOpenChange", "disabled")}>{kids}</div>;
  }
  ["on click at [data-slot=collapsible-trigger]"](evt, t) {
    if (t.parentElement?.closest("[data-slot=collapsible]") !== this) return;
    if (!on(this.props.disabled) && !t.hasAttribute("data-disabled")) this.toggle();
    return true;
  }
}

export function CollapsibleTrigger(props, kids) {
  const { open, disabled } = props;
  const attrs = {
    "data-slot": "collapsible-trigger",
    "aria-expanded": open ? "true" : "false",
    "data-panel-open": open ? "" : undefined,
    "data-state": open ? "open" : "closed",
    "data-disabled": on(disabled) ? "" : undefined,
    class: props.class,
    ...rest(props, "open", "disabled", "asChild"),
  };
  for (const k in attrs) if (attrs[k] === undefined) delete attrs[k];
  return slot(kids, attrs, "button");
}

/** The panel: hidden while closed. With `animate`, it measures its content and runs accordion-down/up. */
export class CollapsibleContent extends Element {
  #open;
  #phase = "idle"; // idle | measure | animate
  #height = null;
  this(props = {}, kids = []) {
    takeClass(this, props);
    this.props = props;
    this.kids = kids;
    const open = !!props.open;
    if (this.#open === undefined) { this.#open = open; return; }
    if (open === this.#open) return;
    this.#open = open;
    if (!on(props.animate)) return;
    // measure after the patch (measuring during Reactor's update can crash the engine)
    this.#phase = "measure";
    this.post(() => {
      this.#height = Math.round(this.getBoundingClientRect().height);
      this.#phase = "animate";
      this.componentUpdate();
      this.timer(ANIM_MS - 10, () => { this.#phase = "idle"; this.#height = null; this.componentUpdate(); return false; });
    });
  }
  render() {
    const open = this.#open;
    const visible = open || this.#phase !== "idle";
    const h = this.#height;
    const animate = on(this.props.animate);
    const running = this.#phase === "animate" && h != null;
    // while idle: animation none (Sciter would keep the last keyframe of a run to `auto`, i.e. height 0)
    const style = animate ? (running ? `--accordion-panel-height: ${h}px; --collapsible-panel-height: ${h}px` : "animation: none") : undefined;
    return <div data-slot="collapsible-content" data-open={open ? "" : undefined} data-closed={open ? undefined : ""} data-state={open ? "open" : "closed"}
      hidden={visible ? undefined : ""} style={style}
      class={cn(animate && "overflow-hidden data-open:animate-accordion-down data-closed:animate-accordion-up", this.userClass)}
      {...rest(this.props, "open", "disabled", "animate", "style")}>{this.kids}</div>;
  }
}
