// @name drawer
// @description A drawer component that slides in from the edge of the screen.
// @status partial
// @notes Built on shadcn's vaul drawer markup (the Base UI drawer's CSS-variable transforms do not compute in Sciter). No snap points, nested-drawer stacking or background scaling. Drag the panel (or its handle) towards its edge to dismiss.
// Sciter: an in-window modal layer (openLayer) with the panel docked to an edge; it slides in/out with
// animate-in/out and follows the mouse while dragged (mouse capture), closing past 30% of its size.
//
//   <Drawer>
//     <DrawerTrigger><Button variant="outline">Open Drawer</Button></DrawerTrigger>
//     <DrawerContent>
//       <DrawerHeader><DrawerTitle>…</DrawerTitle><DrawerDescription>…</DrawerDescription></DrawerHeader>
//       …
//       <DrawerFooter><Button>Submit</Button><DrawerClose><Button variant="outline">Cancel</Button></DrawerClose></DrawerFooter>
//     </DrawerContent>
//   </Drawer>
// direction: "bottom" (default) | "top" | "left" | "right" (vaul); Base UI's swipeDirection ("down" | "up" | "left" | "right") is accepted too.
import { cn, rest, on } from "../../lib/utils.js";
import { Openable, openLayer, flatKids, isOf, slot } from "../../lib/primitives.js";
import { dragToDismiss } from "../../lib/overlay-extra.js";

const SWIPE = { down: "bottom", up: "top", left: "left", right: "right" };

export class Drawer extends Openable {
  #layer = null;
  get direction() { return this.props.direction || SWIPE[this.props.swipeDirection] || "bottom"; }
  render() {
    const kids = flatKids(this.kids);
    const content = kids.find((k) => isOf(k, DrawerContent));
    this.content = content && Reactor.cloneOf(content, { direction: this.direction, modal: this.props.modal });
    this.post(() => this.sync());
    return <span data-slot="drawer" data-state={this.isOpen ? "open" : "closed"} class={cn("inline-block", this.userClass)}>{kids.filter((k) => k !== content)}</span>;
  }
  sync() {
    if (this.isOpen && this.content) {
      if (!this.#layer) {
        this.#layer = openLayer(this.content, { owner: this,
          exitMs: 200, dismissOnOutside: this.props.dismissible !== false,
          onRequestClose: () => { this.setOpen(false); return false; },
        });
        const panel = this.#layer.host.$("[data-slot=drawer-content]");
        if (panel && this.props.dismissible !== false) dragToDismiss(panel, this.direction, () => this.setOpen(false));
      } else this.#layer.update(this.content);
    } else if (this.#layer) { this.#layer.close(); this.#layer = null; }
  }
  componentWillUnmount() { this.#layer?.close(); this.#layer = null; }
  ["on click at [data-slot=drawer-trigger]"]() { this.setOpen(true); return true; }
}

export function DrawerTrigger(props, kids) {
  return slot(kids, { "data-slot": "drawer-trigger", "aria-haspopup": "dialog", ...rest(props, "asChild") }, "button");
}

/** Kept for API parity (layers need no portal). */
export function DrawerPortal(props, kids) { return kids; }

/** Closes the enclosing drawer. */
export function DrawerClose(props, kids) {
  return slot(kids, { "data-slot": "drawer-close", "data-close": "", ...rest(props, "asChild") }, "button");
}

export function DrawerOverlay(props) {
  return <div data-slot="drawer-overlay" data-overlay data-open data-state="open" class={cn("bg-black/10 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 z-50 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0", props.class)} {...rest(props)} />;
}

/** `inline` (SciterCN): render only the panel, in place (previews, docs); give its parent a size. */
export function DrawerContent(props, kids) {
  const { direction = "bottom" } = props;
  const inline = on(props.inline);
  const panel = <div data-slot="drawer-content" data-vaul-drawer-direction={direction} role="dialog" aria-modal="true" data-open={inline ? undefined : ""} data-state="open"
    class={cn("bg-popover text-popover-foreground flex h-auto flex-col text-sm data-[vaul-drawer-direction=bottom]:rounded-t-xl data-[vaul-drawer-direction=bottom]:border-t data-[vaul-drawer-direction=left]:rounded-r-xl data-[vaul-drawer-direction=left]:border-r data-[vaul-drawer-direction=right]:rounded-l-xl data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=top]:rounded-b-xl data-[vaul-drawer-direction=top]:border-b group/drawer-content fixed z-50 data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80vh] data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=left]:sm:max-w-sm data-[vaul-drawer-direction=right]:sm:max-w-sm",
      // vaul animates the panel in JS; here: CSS slide in/out per direction
      "data-open:animate-in data-closed:animate-out duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-[vaul-drawer-direction=bottom]:data-open:slide-in-from-bottom data-[vaul-drawer-direction=bottom]:data-closed:slide-out-to-bottom data-[vaul-drawer-direction=top]:data-open:slide-in-from-top data-[vaul-drawer-direction=top]:data-closed:slide-out-to-top data-[vaul-drawer-direction=left]:data-open:slide-in-from-left data-[vaul-drawer-direction=left]:data-closed:slide-out-to-left data-[vaul-drawer-direction=right]:data-open:slide-in-from-right data-[vaul-drawer-direction=right]:data-closed:slide-out-to-right",
      inline && "absolute z-auto", props.class)}
    {...rest(props, "direction", "modal", "inline")}>
    <div class="bg-muted mt-4 h-1 w-[100px] rounded-full mx-auto hidden shrink-0 group-data-[vaul-drawer-direction=bottom]/drawer-content:block" />
    {kids}
  </div>;
  if (inline) return panel;
  return <div data-slot="drawer-portal" class="fixed inset-0 z-50">
    {props.modal === false ? null : <DrawerOverlay />}
    {panel}
  </div>;
}

export function DrawerHeader(props, kids) {
  return <div data-slot="drawer-header" class={cn("gap-0.5 p-4 md:gap-0.5 md:text-left flex flex-col group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center group-data-[vaul-drawer-direction=top]/drawer-content:text-center", props.class)} {...rest(props)}>{kids}</div>;
}

/** Sciter: flex columns do not stretch buttons, so the footer's children get w-full. */
export function DrawerFooter(props, kids) {
  return <div data-slot="drawer-footer" class={cn("gap-2 p-4 mt-auto flex flex-col", "*:w-full", props.class)} {...rest(props)}>{kids}</div>;
}

export function DrawerTitle(props, kids) {
  return <h2 data-slot="drawer-title" class={cn("text-foreground text-base font-medium cn-font-heading", props.class)} {...rest(props)}>{kids}</h2>;
}

export function DrawerDescription(props, kids) {
  return <p data-slot="drawer-description" class={cn("text-muted-foreground text-sm", props.class)} {...rest(props)}>{kids}</p>;
}
