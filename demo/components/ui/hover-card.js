// @name hover-card
// @description For sighted users to preview content available behind a link.
// Sciter: a native popup window opened after `delay` ms of hover over the trigger (or on keyboard
// focus) and closed `closeDelay` ms after the pointer leaves both the trigger and the card.
//
//   <HoverCard>
//     <HoverCardTrigger delay={10} closeDelay={100}><Button variant="link">@nextjs</Button></HoverCardTrigger>
//     <HoverCardContent class="w-64">…</HoverCardContent>
//   </HoverCard>
// delay / closeDelay may be set on HoverCardTrigger (Base UI) or HoverCard (openDelay / closeDelay, Radix).
import { cn, rest, on } from "../../lib/utils.js";
import { PopupRoot, slot, flatKids, isOf } from "../../lib/primitives.js";
import { discardPopup } from "../../lib/overlay-extra.js";

export class HoverCard extends PopupRoot {
  slotName = "hover-card";
  contentType = HoverCardContent;
  triggerSelector = "[data-slot=hover-card-trigger]";
  #timer = 0;
  triggerProps() { return flatKids(this.kids).find((k) => isOf(k, HoverCardTrigger))?.[1] || {}; }
  get openDelay() { return this.triggerProps().delay ?? this.props.openDelay ?? this.props.delay ?? 600; }
  get closeDelay() { return this.triggerProps().closeDelay ?? this.props.closeDelay ?? 300; }
  popupOptions() {
    const o = super.popupOptions();
    if (this.content?.[1]?.alignOffset === undefined) o.alignOffset = 4;
    return o;
  }
  #schedule(open, ms) {
    if (this.#timer) { clearTimeout(this.#timer); this.#timer = 0; }
    if (open === this.isOpen) return;
    if (ms <= 0) { this.setOpen(open); return; }
    this.#timer = setTimeout(() => { this.#timer = 0; this.setOpen(open); }, ms);
  }
  onPopupClosed() { discardPopup(this.popupEl); this.popupEl = null; }
  onPopupOpened(h) {
    this.popupEl = h.root;
    // the card is its own window: entering it keeps the card open, leaving it closes after closeDelay
    h.root.on("mouseenter", () => this.#schedule(true, 0));
    h.root.on("mouseleave", () => this.#schedule(false, this.closeDelay));
  }
  ["on mouseenter"]() { if (!on(this.props.disabled)) this.#schedule(true, this.openDelay); }
  ["on mouseleave"]() { this.#schedule(false, this.closeDelay); }
  ["on focusin"]() { if (!on(this.props.disabled)) this.#schedule(true, this.openDelay); }
  ["on focusout"]() { this.#schedule(false, this.closeDelay); }
  ["on keydown"](evt) { if (evt.code === "Escape" && this.isOpen) { this.setOpen(false); return true; } }
}

export function HoverCardTrigger(props, kids) {
  return slot(kids, { "data-slot": "hover-card-trigger", ...rest(props, "delay", "closeDelay", "asChild") }, "a");
}

/** side/align/sideOffset/alignOffset place the card (defaults: bottom, center, 4, 4). */
export function HoverCardContent(props, kids) {
  return <div data-slot="hover-card-content" data-side={on(props.inline) ? props.side || "bottom" : undefined}
    class={cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground w-64 rounded-lg p-2.5 text-sm shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 origin-(--transform-origin) outline-hidden", props.class)}
    {...rest(props, "side", "sideOffset", "align", "alignOffset", "inline")}>{kids}</div>;
}
