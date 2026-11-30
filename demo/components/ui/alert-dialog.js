// @name alert-dialog
// @description A modal dialog that interrupts the user with important content and expects a response.
// Sciter: an in-window modal layer (openLayer) like Dialog, but outside clicks do not dismiss it;
// Escape and AlertDialogCancel / AlertDialogAction close it.
//
//   <AlertDialog>
//     <AlertDialogTrigger><Button variant="outline">Show Dialog</Button></AlertDialogTrigger>
//     <AlertDialogContent>
//       <AlertDialogHeader><AlertDialogTitle>…</AlertDialogTitle><AlertDialogDescription>…</AlertDialogDescription></AlertDialogHeader>
//       <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={…}>Continue</AlertDialogAction></AlertDialogFooter>
//     </AlertDialogContent>
//   </AlertDialog>
// Sciter: the panel is a flex column, not a grid (a w3grid item with a negative bottom margin, like the
// footer's -mb-4, grows by that margin while the grid shrinks); the sm footer is a flex row of width:* buttons (a w3grid with padding loses its row height; grid items do not stretch).
// The panel is centred by its flex wrapper instead of top-1/2 + -translate-1/2: a fractional
// translate makes Sciter paint the footer's border-t a second time at the top of the panel.
// AlertDialogAction closes the dialog after its onClick (like Radix); pass closeOnClick={false} to keep it open.
import { cn, rest, on } from "../../lib/utils.js";
import { Openable, openLayer, flatKids, isOf, slot } from "../../lib/primitives.js";
import { Button } from "./button.js";

export class AlertDialog extends Openable {
  #layer = null;
  render() {
    const kids = flatKids(this.kids);
    this.content = kids.find((k) => isOf(k, AlertDialogContent));
    this.post(() => this.sync());
    return <span data-slot="alert-dialog" data-state={this.isOpen ? "open" : "closed"} class={cn("inline-block", this.userClass)}>{kids.filter((k) => k !== this.content)}</span>;
  }
  sync() {
    if (this.isOpen && this.content) {
      if (!this.#layer) this.#layer = openLayer(this.content, { owner: this,
        dismissOnOutside: false, initialFocus: "[data-slot=alert-dialog-cancel]",
        onRequestClose: () => { this.setOpen(false); return false; },
      });
      else this.#layer.update(this.content);
    } else if (this.#layer) { this.#layer.close(); this.#layer = null; }
  }
  componentWillUnmount() { this.#layer?.close(); this.#layer = null; }
  ["on click at [data-slot=alert-dialog-trigger]"]() { this.setOpen(true); return true; }
}

export function AlertDialogTrigger(props, kids) {
  return slot(kids, { "data-slot": "alert-dialog-trigger", "aria-haspopup": "dialog", ...rest(props, "asChild") }, "button");
}

/** Kept for API parity (layers need no portal). */
export function AlertDialogPortal(props, kids) { return kids; }

export function AlertDialogOverlay(props) {
  return <div data-slot="alert-dialog-overlay" data-overlay data-open data-state="open" class={cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 isolate z-50", props.class)} {...rest(props)} />;
}

/** `inline` (SciterCN): render only the panel, in place, without portal or overlay (previews, docs). */
export function AlertDialogContent(props, kids) {
  const { size = "default" } = props;
  const inline = on(props.inline);
  const panel = <div data-slot="alert-dialog-content" data-size={size} role="alertdialog" aria-modal="true" data-open data-state="open"
    class={cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 bg-popover text-popover-foreground ring-foreground/10 gap-4 rounded-xl p-4 ring-1 duration-100 data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-sm group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 outline-none", "flex flex-col relative top-auto left-auto translate-x-0 translate-y-0", inline && "z-auto", props.class)}
    {...rest(props, "size", "inline")}>{kids}</div>;
  if (inline) return panel;
  return <div data-slot="alert-dialog-portal" class="fixed inset-0 z-50">
    <AlertDialogOverlay />
    <div data-overlay class="fixed inset-0 z-50 flex items-center justify-center">{panel}</div>
  </div>;
}

export function AlertDialogHeader(props, kids) {
  // Sciter: the media layout's title rule stacks two group variants, which SciterWind compiles as two
  // nested groups; the header places title + description in column 2 itself. grid-cols-1: an implicit
  // Sciter grid column sizes to its content, so the description would not wrap (and an `auto` media
  // column lets the text column overflow: it is sized 2.5rem, the media box).
  return <div data-slot="alert-dialog-header" class={cn("grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-4 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]", "grid-cols-1 sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-cols-[2.5rem_1fr] sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:*:data-[slot=alert-dialog-title]:col-start-2 sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:*:data-[slot=alert-dialog-description]:col-start-2", props.class)} {...rest(props)}>{kids}</div>;
}

export function AlertDialogFooter(props, kids) {
  return <div data-slot="alert-dialog-footer" class={cn("bg-muted/50 -mx-4 -mb-4 rounded-b-xl border-t p-4 flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end", "group-data-[size=sm]/alert-dialog-content:flex group-data-[size=sm]/alert-dialog-content:flex-row group-data-[size=sm]/alert-dialog-content:*:w-[*]", props.class)} {...rest(props)}>{kids}</div>;
}

export function AlertDialogMedia(props, kids) {
  return <div data-slot="alert-dialog-media" class={cn("bg-muted mb-2 inline-flex size-10 items-center justify-center rounded-md sm:group-data-[size=default]/alert-dialog-content:row-span-2 *:[svg:not([class*='size-'])]:size-6", props.class)} {...rest(props)}>{kids}</div>;
}

export function AlertDialogTitle(props, kids) {
  return <h2 data-slot="alert-dialog-title" class={cn("text-base font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2 cn-font-heading", props.class)} {...rest(props)}>{kids}</h2>;
}

export function AlertDialogDescription(props, kids) {
  return <p data-slot="alert-dialog-description" class={cn("text-muted-foreground *:[a]:hover:text-foreground text-sm text-balance md:text-pretty *:[a]:underline *:[a]:underline-offset-3", props.class)} {...rest(props)}>{kids}</p>;
}

export function AlertDialogAction(props, kids) {
  const close = props.closeOnClick === undefined || on(props.closeOnClick);
  return <Button data-slot="alert-dialog-action" data-close={close ? "" : undefined} class={cn("", props.class)} {...rest(props, "closeOnClick")}>{kids}</Button>;
}

export function AlertDialogCancel(props, kids) {
  const { variant = "outline", size = "default" } = props;
  return <Button data-slot="alert-dialog-cancel" data-close variant={variant} size={size} class={cn("", props.class)} {...rest(props, "variant", "size")}>{kids}</Button>;
}
