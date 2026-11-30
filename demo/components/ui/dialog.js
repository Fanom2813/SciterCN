// @name dialog
// @description A window overlaid on either the primary window or another dialog window, rendering the content underneath inert.
// Sciter: an in-window modal layer (fixed portal on <body>) with focus trap, Escape, outside click and
// focus restore; enter/exit animations come from the style's data-open/data-closed classes.
//
//   <Dialog>
//     <DialogTrigger><Button variant="outline">Edit profile</Button></DialogTrigger>
//     <DialogContent> <DialogHeader>…</DialogHeader> … <DialogFooter>…</DialogFooter> </DialogContent>
//   </Dialog>
// Controlled: <Dialog open={x} onOpenChange={(v) => …}>. Imperative: openDialog(<DialogContent>…</DialogContent>).
import { cn, rest, on } from "../../lib/utils.js";
import { Openable, openLayer, flatKids, isOf, slot } from "../../lib/primitives.js";
import { Button } from "./button.js";
import { Icon } from "../../lib/icons.js";

export class Dialog extends Openable {
  #layer = null;
  render() {
    const kids = flatKids(this.kids);
    this.content = kids.find((k) => isOf(k, DialogContent));
    this.post(() => this.sync());
    return <span data-slot="dialog" data-state={this.isOpen ? "open" : "closed"} class={cn("inline-block", this.userClass)}>{kids.filter((k) => k !== this.content)}</span>;
  }
  sync() {
    if (this.isOpen && this.content) {
      const vnode = this.content;
      if (!this.#layer) this.#layer = openLayer(vnode, {
        owner: this,
        dismissOnOutside: !this.props.modalLocked, onRequestClose: () => { this.setOpen(false); return false; },
      });
      else this.#layer.update(vnode);
    } else if (this.#layer) { this.#layer.close(); this.#layer = null; }
  }
  componentWillUnmount() { this.#layer?.close(); this.#layer = null; }
  ["on click at [data-slot=dialog-trigger]"](evt) { this.setOpen(true); return true; }
}

export function DialogTrigger(props, kids) {
  return slot(kids, { "data-slot": "dialog-trigger", "aria-haspopup": "dialog", ...rest(props, "asChild") }, "button");
}

/** Closes the enclosing dialog (any layer: dialog, sheet, drawer, alert dialog). */
export function DialogClose(props, kids) {
  return slot(kids, { "data-slot": "dialog-close", "data-close": "", ...rest(props, "asChild") }, "button");
}

export function DialogOverlay(props) {
  return <div data-slot="dialog-overlay" data-overlay data-open data-state="open" class={cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 isolate z-50", props.class)} {...rest(props)} />;
}

/**
 * Sciter: the panel is centred by a flex wrapper (a fractional -50% translate paints the footer's
 * border twice) and laid out as a flex column (grid loses padding in Sciter). The wrapper is the
 * outside-click target. `inline` renders just the panel in place (previews, docs).
 */
export function DialogContent(props, kids) {
  const { showCloseButton = true } = props;
  const inline = on(props.inline);
  const panel = <div data-slot="dialog-content" role="dialog" aria-modal="true" data-open data-state="open"
    class={cn("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 ring-foreground/10 grid max-w-[calc(100%-2rem)] gap-4 rounded-xl p-4 text-sm ring-1 duration-100 sm:max-w-sm fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 outline-none", "flex flex-col relative top-auto left-auto translate-x-0 translate-y-0", inline && "z-auto", props.class)} {...rest(props, "showCloseButton", "inline")}>
    {kids}
    {on(showCloseButton) ? <Button data-slot="dialog-close" data-close variant="ghost" class="top-2 right-2 absolute" size="icon-sm">
      <Icon name="x" /><span class="sr-only">Close</span>
    </Button> : null}
  </div>;
  if (inline) return panel;
  return <div data-slot="dialog-portal" class="fixed inset-0 z-50">
    <DialogOverlay />
    <div data-overlay class="fixed inset-0 z-50 flex items-center justify-center p-4">{panel}</div>
  </div>;
}

export function DialogHeader(props, kids) {
  return <div data-slot="dialog-header" class={cn("gap-2 flex flex-col", props.class)} {...rest(props)}>{kids}</div>;
}

export function DialogFooter(props, kids) {
  const { showCloseButton = false } = props;
  return <div data-slot="dialog-footer" class={cn("bg-muted/50 -mx-4 -mb-4 rounded-b-xl border-t p-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", props.class)} {...rest(props, "showCloseButton")}>
    {kids}
    {on(showCloseButton) ? <Button variant="outline" data-close>Close</Button> : null}
  </div>;
}

export function DialogTitle(props, kids) {
  return <h2 data-slot="dialog-title" class={cn("text-base leading-none font-medium cn-font-heading", props.class)} {...rest(props)}>{kids}</h2>;
}

export function DialogDescription(props, kids) {
  return <p data-slot="dialog-description" class={cn("text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3", props.class)} {...rest(props)}>{kids}</p>;
}

/**
 * Open dialog content without a <Dialog> root. Returns { close() }.
 *   const d = openDialog(<DialogContent>…</DialogContent>, { onClose })
 */
export function openDialog(content, { onClose, dismissOnOutside = true } = {}) {
  const layer = openLayer(content, { dismissOnOutside, onClosed: onClose });
  return { close: () => layer.close(), update: (v) => layer.update(v) };
}
