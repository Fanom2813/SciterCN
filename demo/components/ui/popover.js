// @name popover
// @description Displays rich content in a portal, triggered by a button.
// Sciter: a native out-of-canvas popup (element.popup()): it can extend past the window edge and
// closes on outside click / focus loss by itself. Placement uses side/align/sideOffset/alignOffset.
//
//   <Popover>
//     <PopoverTrigger><Button variant="outline">Open</Button></PopoverTrigger>
//     <PopoverContent side="bottom" align="start" class="w-80">…</PopoverContent>
//   </Popover>
import { cn, rest } from "../../lib/utils.js";
import { PopupRoot, slot } from "../../lib/primitives.js";

export class Popover extends PopupRoot {
  slotName = "popover";
  contentType = PopoverContent;
  triggerSelector = "[data-slot=popover-trigger]";
  ["on click at [data-slot=popover-trigger]"]() { this.toggle(); return true; }
  ["on click at [data-close]"]() { this.setOpen(false); }
}

export function PopoverTrigger(props, kids) {
  return slot(kids, { "data-slot": "popover-trigger", "aria-haspopup": "dialog", ...rest(props, "asChild") }, "button");
}

export function PopoverContent(props, kids) {
  return <div data-slot="popover-content" class={cn("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 flex flex-col gap-2.5 rounded-lg p-2.5 text-sm shadow-md ring-1 duration-100 z-50 w-72 outline-hidden", props.class)} {...rest(props, "side", "align", "sideOffset", "alignOffset", "matchWidth")}>{kids}</div>;
}

export function PopoverHeader(props, kids) {
  return <div data-slot="popover-header" class={cn("flex flex-col gap-0.5 text-sm", props.class)} {...rest(props)}>{kids}</div>;
}
export function PopoverTitle(props, kids) {
  return <div data-slot="popover-title" class={cn("font-medium", props.class)} {...rest(props)}>{kids}</div>;
}
export function PopoverDescription(props, kids) {
  return <p data-slot="popover-description" class={cn("text-muted-foreground", props.class)} {...rest(props)}>{kids}</p>;
}
/** Closes the enclosing popover. */
export function PopoverClose(props, kids) {
  return slot(kids, { "data-slot": "popover-close", "data-close": "", ...rest(props, "asChild") }, "button");
}
