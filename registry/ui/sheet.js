// @name sheet
// @description Extends the Dialog component to display content that complements the main content of the screen.
// Sciter: an in-window modal layer (openLayer) with the panel fixed to one side (top, right, bottom,
// left). Enter/exit run Base UI style transitions: the panel and overlay start with
// data-starting-style and leave with data-ending-style (opacity + a 2.5rem slide).
//
//   <Sheet>
//     <SheetTrigger><Button variant="outline">Open</Button></SheetTrigger>
//     <SheetContent side="right">
//       <SheetHeader><SheetTitle>Edit profile</SheetTitle><SheetDescription>…</SheetDescription></SheetHeader>
//       …
//       <SheetFooter><Button>Save</Button><SheetClose><Button variant="outline">Close</Button></SheetClose></SheetFooter>
//     </SheetContent>
//   </Sheet>
import { cn, rest, on } from "@/lib/utils.js";
import { Openable, openLayer, flatKids, isOf, slot } from "@/lib/primitives.js";
import { runStartingStyle, closeWithEndingStyle } from "@/lib/overlay-extra.js";
import { Button } from "@/components/ui/button.js";
import { Icon } from "@/lib/icons.js";

export class Sheet extends Openable {
  #layer = null;
  render() {
    const kids = flatKids(this.kids);
    this.content = kids.find((k) => isOf(k, SheetContent));
    this.post(() => this.sync());
    return <span data-slot="sheet" data-state={this.isOpen ? "open" : "closed"} class={cn("inline-block", this.userClass)}>{kids.filter((k) => k !== this.content)}</span>;
  }
  sync() {
    if (this.isOpen && this.content) {
      if (!this.#layer) {
        this.#layer = openLayer(this.content, { owner: this, onRequestClose: () => { this.setOpen(false); return false; } });
        runStartingStyle(this.#layer.host);
      } else this.#layer.update(this.content);
    } else if (this.#layer) { closeWithEndingStyle(this.#layer, 200); this.#layer = null; }
  }
  componentWillUnmount() { this.#layer?.close(); this.#layer = null; }
  ["on click at [data-slot=sheet-trigger]"]() { this.setOpen(true); return true; }
}

export function SheetTrigger(props, kids) {
  return slot(kids, { "data-slot": "sheet-trigger", "aria-haspopup": "dialog", ...rest(props, "asChild") }, "button");
}

/** Closes the enclosing sheet. */
export function SheetClose(props, kids) {
  return slot(kids, { "data-slot": "sheet-close", "data-close": "", ...rest(props, "asChild") }, "button");
}

/** Kept for API parity (layers need no portal). */
export function SheetPortal(props, kids) { return kids; }

export function SheetOverlay(props) {
  return <div data-slot="sheet-overlay" data-overlay data-transition class={cn("cn-sheet-overlay fixed inset-0 z-50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0", props.class)} {...rest(props)} />;
}

/** `inline` (SciterCN): render only the panel, in place (previews, docs); give its parent a size. */
export function SheetContent(props, kids) {
  const { side = "right", showCloseButton = true } = props;
  const inline = on(props.inline);
  const panel = <div data-slot="sheet-content" data-side={side} data-transition role="dialog" aria-modal="true"
    class={cn("cn-sheet-content data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:data-ending-style:translate-y-[2.5rem] data-[side=bottom]:data-starting-style:translate-y-[2.5rem] data-[side=left]:data-ending-style:translate-x-[-2.5rem] data-[side=left]:data-starting-style:translate-x-[-2.5rem] data-[side=right]:data-ending-style:translate-x-[2.5rem] data-[side=right]:data-starting-style:translate-x-[2.5rem] data-[side=top]:data-ending-style:translate-y-[-2.5rem] data-[side=top]:data-starting-style:translate-y-[-2.5rem]", inline && "absolute z-auto", props.class)}
    {...rest(props, "side", "showCloseButton", "inline")}>
    {kids}
    {on(showCloseButton) ? <Button data-slot="sheet-close" data-close variant="ghost" class="cn-sheet-close" size="icon-sm">
      <Icon name="x" /><span class="sr-only">Close</span>
    </Button> : null}
  </div>;
  if (inline) return panel;
  return <div data-slot="sheet-portal" class="fixed inset-0 z-50">
    <SheetOverlay />
    {panel}
  </div>;
}

export function SheetHeader(props, kids) {
  return <div data-slot="sheet-header" class={cn("cn-sheet-header flex flex-col", props.class)} {...rest(props)}>{kids}</div>;
}

/** Sciter: flex columns do not stretch buttons, so the footer's children get w-full. */
export function SheetFooter(props, kids) {
  return <div data-slot="sheet-footer" class={cn("cn-sheet-footer mt-auto flex flex-col", "*:w-full", props.class)} {...rest(props)}>{kids}</div>;
}

export function SheetTitle(props, kids) {
  return <h2 data-slot="sheet-title" class={cn("cn-sheet-title cn-font-heading", props.class)} {...rest(props)}>{kids}</h2>;
}

export function SheetDescription(props, kids) {
  return <p data-slot="sheet-description" class={cn("cn-sheet-description", props.class)} {...rest(props)}>{kids}</p>;
}
