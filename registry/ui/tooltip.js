// @name tooltip
// @description A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it.
// Sciter: a native popup window opened after `delayDuration` ms of hover (or on keyboard focus) and
// closed on leave/blur/Escape, so it can overflow the app window like an OS tooltip.
//
//   <Tooltip>
//     <TooltipTrigger><Button variant="outline">Hover</Button></TooltipTrigger>
//     <TooltipContent side="top">Add to library</TooltipContent>
//   </Tooltip>
// Shorthand: <Tooltip content="Add to library"><Button>…</Button></Tooltip>
import { cn, rest, on } from "@/lib/utils.js";
import { PopupRoot, slot, flatKids, isOf } from "@/lib/primitives.js";

export class Tooltip extends PopupRoot {
  slotName = "tooltip";
  contentType = TooltipContent;
  triggerSelector = "[data-slot=tooltip-trigger]";
  #timer = 0;
  render() {
    const kids = flatKids(this.kids);
    if (this.props.content != null && !kids.some((k) => isOf(k, TooltipContent))) {
      this.kids = [...kids, <TooltipContent side={this.props.side}>{this.props.content}</TooltipContent>];
    }
    return super.render();
  }
  popupOptions() {
    const o = super.popupOptions();
    if (!this.content?.[1]?.side) o.side = this.props.side || "top";
    return o;
  }
  #schedule(open, ms) {
    if (this.#timer) { clearTimeout(this.#timer); this.#timer = 0; }
    if (ms <= 0) { this.setOpen(open); return; }
    this.#timer = setTimeout(() => { this.#timer = 0; this.setOpen(open); }, ms);
  }
  ["on mouseenter"]() { if (!on(this.props.disabled)) this.#schedule(true, this.props.delayDuration ?? 600); }
  ["on mouseleave"]() { this.#schedule(false, 0); }
  ["on focusin"]() { if (!on(this.props.disabled)) this.#schedule(true, 0); }
  ["on focusout"]() { this.#schedule(false, 0); }
  ["on mousedown"]() { this.#schedule(false, 0); }
  ["on keydown"](evt) { if (evt.code === "Escape" && this.isOpen) { this.setOpen(false); return true; } }
}

/** Kept for API parity with shadcn (Sciter needs no provider). */
export function TooltipProvider(props, kids) { return kids; }

export function TooltipTrigger(props, kids) {
  return slot(kids, { "data-slot": "tooltip-trigger", ...rest(props, "asChild") }, "span");
}

export function TooltipContent(props, kids) {
  return <div data-slot="tooltip-content" role="tooltip" class={cn("cn-tooltip-content z-50 w-fit max-w-xs bg-foreground text-background", props.class)} {...rest(props, "side", "sideOffset", "align", "alignOffset")}>{kids}</div>;
}
