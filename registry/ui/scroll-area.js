// @name scroll-area
// @description Augments native scroll functionality for custom, cross-browser styling.
// @status partial
// @notes Native Sciter scroll indicators (overflow: scroll-indicator) instead of the custom Base UI scrollbar/thumb, so the cn-scroll-area-scrollbar/thumb style classes are unused. ScrollBar renders nothing.
// Sciter: the viewport uses Sciter's native `overflow: scroll-indicator` — slim overlay scrollbars
// that take no layout space (wheel, touchpad, drag and keyboard scrolling all native). ScrollBar is
// kept for API compatibility; both axes scroll when the content overflows.
// Sciter sizes a scroll container with height: 100% (size-full) against an auto-height root as 0,
// so the viewport is size-full only when the root has a height (h-*, size-*, flex-1); with only
// max-h-* it inherits the max-height; otherwise it is as tall as its content.
import { cn, rest } from "@/lib/utils.js";

const HAS_HEIGHT = /(^|\s)(h-(?!auto|fit|min|max)|size-|flex-1|grow|self-stretch)/;
const HAS_MAX_HEIGHT = /(^|\s)max-h-/;

export function ScrollArea(props, kids) {
  const cls = String(props.class || "");
  const sized = HAS_HEIGHT.test(cls);
  const maxOnly = !sized && HAS_MAX_HEIGHT.test(cls);
  return <div data-slot="scroll-area" class={cn("cn-scroll-area relative", props.class)} {...rest(props)}>
    <div data-slot="scroll-area-viewport" tabindex="0" style={maxOnly ? "overflow: scroll-indicator; max-height: inherit" : "overflow: scroll-indicator"}
      class={cn("cn-scroll-area-viewport size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1", !sized && "w-full h-auto")}>
      {kids}
    </div>
  </div>;
}

/** Native scroll indicators replace the custom scrollbar; this renders nothing. */
export function ScrollBar() {
  return null;
}
