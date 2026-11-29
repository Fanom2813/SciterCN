// @name toast
// @description A succinct message that is displayed temporarily.
// @status partial
// @notes Base UI's toast manager is rebuilt on lib/toast-store.js (the queue Sonner uses): add/close/
// update/promise, timeouts paused on hover, stacked/expanded layout, enter/exit animations. The stack
// transforms are computed in JS (Sciter reads a custom property holding calc() as 0, so the CSS-variable
// transforms of the original cannot work). Swipe-to-dismiss is not implemented.
// Sciter: an in-window fixed viewport (no focus stealing). Render <Toaster /> once, then
//
//   import { Toaster, toast } from "@/components/ui/toast.js";
//   toast.add({ title: "Event created", description: "Sunday, December 3 at 9:00 AM" });
//   const id = toast.add({ title: "Saved", actionProps: { children: "Undo", onClick() { toast.close(id); } } });
//   toast.promise(save(), { loading: "Saving…", success: "Saved.", error: "Could not save." });
import { cn, rest, on, takeClass } from "@/lib/utils.js";
import { createToastStore, createToastTimers, stackToasts, pinToViewport } from "@/lib/toast-store.js";
import { Button } from "@/components/ui/button.js";
import { Icon } from "@/lib/icons.js";

/** A toast manager: { add(opts) → id, close(id?), update(id, opts), promise(p, opts), subscribe(fn), toasts }. */
export function createToastManager() {
  const store = createToastStore();
  return {
    store,
    get toasts() { return store.toasts.filter((t) => !t.dismissed); },
    add(opts = {}) { return store.add({ ...opts, duration: opts.timeout }); },
    close(id) { store.dismiss(id); },
    update(id, opts = {}) { store.update(id, opts.timeout !== undefined ? { ...opts, duration: opts.timeout } : opts); },
    promise(p, opts = {}) { return store.promise(p, opts).unwrap(); },
    subscribe(fn) { return store.subscribe(fn); },
  };
}

/** The default manager used by <Toaster />. */
export const toast = createToastManager();

/** API parity: returns the manager's current toasts and methods. */
export function useToastManager(manager = toast) {
  return { toasts: manager.toasts, add: manager.add, close: manager.close, update: manager.update, promise: manager.promise };
}

/** Kept for API parity with Base UI (the Toaster owns the manager subscription). */
export function ToastProvider(props, kids) { return kids; }
export function ToastPortal(props, kids) { return kids; }

const VIEWPORT = "pointer-events-none fixed inset-x-4 bottom-4 z-50 mx-auto w-auto max-w-sm outline-none sm:right-4 sm:left-auto sm:mx-0 sm:w-full";

export function ToastViewport(props, kids) {
  return <div data-slot="toast-viewport" class={cn(VIEWPORT, props.class)} {...rest(props)}>{kids}</div>;
}

export function Toast(props, kids) {
  const { toast: t = {} } = props;
  return <div data-slot="toast" data-toast-id={t.id} data-type={t.type} role={t.priority === "high" ? "alert" : "status"} tabindex="0"
    data-removed={t.dismissed ? "" : undefined} data-mounted={props.mounted ? "" : undefined}
    class={cn(
      "cn-toast group/toast pointer-events-auto absolute right-0 bottom-0 w-full origin-bottom border bg-popover text-popover-foreground shadow-lg outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
      // Sciter: transform / height / z-index come from stackToasts(); the transition is a class;
      // a lone "bottom" transform-origin is read as the x position, so it is spelled out
      "origin-[50%_100%] transition-[transform,opacity,height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] data-behind:overflow-hidden",
      props.class
    )} {...rest(props, "toast", "mounted")}>{kids}</div>;
}

// Sciter: height:100% inside an auto-height toast collapses the content when the natural height is
// measured, so the content sizes to itself (the toast box is sized by the stack).
const SCITER_CONTENT = "h-auto";

export function ToastContent(props, kids) {
  return <div data-slot="toast-content" class={cn("flex h-full items-center gap-3 overflow-hidden p-4 transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-behind/toast:opacity-0 group-data-expanded/toast:opacity-100", SCITER_CONTENT, props.class)} {...rest(props)}>{kids}</div>;
}

export function ToastTitle(props, kids) {
  return <div data-slot="toast-title" class={cn("text-sm font-medium", props.class)} {...rest(props)}>{kids}</div>;
}

export function ToastDescription(props, kids) {
  return <div data-slot="toast-description" class={cn("text-sm text-muted-foreground", props.class)} {...rest(props)}>{kids}</div>;
}

/** The toast's action button (Button outline sm); closes nothing by itself — call toast.close(id) in onClick. */
export function ToastAction(props, kids) {
  return <Button data-slot="toast-action" data-toast-action variant="outline" size="sm" class={cn("shrink-0", props.class)} {...rest(props)}>{kids}</Button>;
}

export function ToastClose(props, kids) {
  const k = kids && (Array.isArray(kids) ? kids.length : 1) ? kids : <Icon name="x" aria-hidden="true" />;
  return <Button data-slot="toast-close" data-toast-close aria-label="Close toast" variant="ghost" size="icon-sm"
    class={cn("relative shrink-0 text-muted-foreground after:absolute after:-inset-2 after:content-[''] hover:text-foreground", props.class)} {...rest(props)}>{k}</Button>;
}

export function ToastIcon({ type }) {
  let icon = null;
  if (type === "success") icon = <Icon name="circle-check" aria-hidden="true" />;
  if (type === "info") icon = <Icon name="info" aria-hidden="true" />;
  if (type === "warning") icon = <Icon name="triangle-alert" aria-hidden="true" />;
  if (type === "error") icon = <Icon name="octagon-x" class="text-destructive" aria-hidden="true" />;
  if (type === "loading") icon = <Icon name="loader-circle" class="animate-spin" aria-hidden="true" />;
  if (!icon) return null;
  return <span data-slot="toast-icon" class="shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4">{icon}</span>;
}

/**
 * <Toaster toastManager={toast} timeout={5000} limit={3} />: the viewport plus the toast list.
 */
// Sciter: when a class component re-renders, its root's class is reset to the class attribute its parent
// gave it (render()'s classes are dropped), so Toaster merges the classes and renders the class-component root with them.
export function Toaster(props, kids) {
  return <ToastViewportRoot {...props} class={cn(VIEWPORT, props.class)}>{kids}</ToastViewportRoot>;
}

export class ToastViewportRoot extends Element {
  #expanded = false;
  #mounted = new Set();
  #exiting = new Set();
  #timers = createToastTimers((id) => this.manager.close(id));
  this(props = {}, kids = []) {
    takeClass(this, props); this.props = props; this.kids = kids; }
  get manager() { return this.props.toastManager || toast; }
  componentDidMount() {
    this.unsub = this.manager.subscribe(() => this.componentUpdate());
    this.componentUpdate();
    this.unpin = pinToViewport(this, "bottom");
  }
  componentWillUnmount() { this.unsub?.(); this.unpin?.(); this.#timers.clear(); }

  render() {
    const list = this.manager.store.toasts;
    const cls = this.userClass;
    this.post(() => this.layout());
    // The Toaster element is the viewport itself (children of <Toaster> are not rendered: put it beside your app).
    return <div data-slot="toast-viewport" class={cls}>
        {list.map((t) => <Toast key={t.id} toast={t} mounted={this.#mounted.has(t.id)}>
          <ToastContent>
            <ToastIcon type={t.type} />
            <div class="flex min-w-0 flex-1 flex-col gap-1">
              {t.title != null ? <ToastTitle>{t.title}</ToastTitle> : null}
              {t.description != null ? <ToastDescription>{t.description}</ToastDescription> : null}
            </div>
            {t.actionProps ? <ToastAction {...actionAttrs(t.actionProps)}>{t.actionProps.children}</ToastAction> : null}
            <ToastClose />
          </ToastContent>
        </Toast>)}
    </div>;
  }

  viewport() { return this; }

  layout() {
    const vp = this.viewport();
    if (!vp) return;
    const els = [...vp.querySelectorAll("[data-slot=toast]")];
    const store = this.manager.store;
    for (const el of els) {
      const id = el.getAttribute("data-toast-id");
      if (el.hasAttribute("data-removed") && !this.#exiting.has(id)) {
        this.#exiting.add(id);
        const t = store.toasts.find((x) => x.id === id);
        t?.onClose?.();
        setTimeout(() => { this.#exiting.delete(id); this.#mounted.delete(id); store.remove(id); t?.onRemove?.(); }, 300);
      }
    }
    const live = els.filter((e) => !e.hasAttribute("data-removed"));
    const order = [...live, ...els.filter((e) => e.hasAttribute("data-removed"))];
    const h = stackToasts(order, { expanded: this.#expanded, gap: 12, peek: 12, scaleStep: 0.1, visible: this.props.limit ?? 3, bottom: true, compensate: true });
    vp.style.height = `${Math.round(h)}px`;
    const fresh = els.filter((e) => !e.hasAttribute("data-mounted"));
    if (fresh.length) setTimeout(() => {
      for (const e of fresh) { this.#mounted.add(e.getAttribute("data-toast-id")); e.setAttribute("data-mounted", ""); }
      this.layout();
    }, 16);
    this.#timers.sync(store.toasts, this.props.timeout ?? 5000);
    this.unpin?.apply();
  }

  ["on mouseenter"]() { this.#expanded = true; this.#timers.pause(); this.layout(); }
  ["on mouseleave"]() { this.#expanded = false; this.#timers.resume(); this.layout(); }
  ["on click at [data-toast-close]"](evt, b) { this.manager.close(b.closest("[data-slot=toast]").getAttribute("data-toast-id")); return true; }
  ["on click at [data-toast-action]"](evt, b) {
    const id = b.closest("[data-slot=toast]").getAttribute("data-toast-id");
    const t = this.manager.store.toasts.find((x) => x.id === id);
    t?.actionProps?.onClick?.(evt);
    return true;
  }
}

function actionAttrs(p) {
  const out = {};
  for (const k in p) if (k !== "children" && k !== "onClick" && typeof p[k] !== "function" && typeof p[k] !== "object") out[k] = p[k];
  return out;
}
