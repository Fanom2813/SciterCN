// @name sonner
// @description An opinionated toast component.
// @status partial
// @notes No sonner package: the Toaster and the toast() API are rebuilt on lib/toast-store.js with
// sonner's look (stack, hover expand, rich colors, action/cancel, close button, promise, positions).
// Swipe-to-dismiss is not implemented (click the close button or call toast.dismiss); `theme` follows the
// .dark class through the tokens; per-toast `position` is ignored (the Toaster's position applies).
// Sciter: an in-window fixed stack (no focus stealing). Put one <Toaster /> in your app, then call
// toast() from anywhere:
//
//   import { Toaster, toast } from "@/components/ui/sonner.js";
//   <Toaster position="bottom-right" richColors />
//   toast("Event created", { description: "Sunday, December 03", action: { label: "Undo", onClick: () => … } });
//   toast.success("Saved"); toast.promise(save(), { loading: "Saving…", success: "Saved", error: "Failed" });
import { cn, rest, on, takeClass } from "@/lib/utils.js";
import { createToastStore, createToastTimers, stackToasts, pinToViewport } from "@/lib/toast-store.js";
import { Icon } from "@/lib/icons.js";

const store = createToastStore();

/** Show a toast. Returns its id. */
export function toast(message, opts = {}) { return store.add({ type: "default", ...opts, title: message }); }
toast.message = (message, opts = {}) => store.add({ type: "default", ...opts, title: message });
toast.success = (message, opts = {}) => store.add({ ...opts, type: "success", title: message });
toast.error = (message, opts = {}) => store.add({ ...opts, type: "error", title: message });
toast.info = (message, opts = {}) => store.add({ ...opts, type: "info", title: message });
toast.warning = (message, opts = {}) => store.add({ ...opts, type: "warning", title: message });
toast.loading = (message, opts = {}) => store.add({ ...opts, type: "loading", title: message });
/** Render your own content (a vnode, or a function (id) => vnode) inside the toast frame. */
toast.custom = (content, opts = {}) => store.add({ ...opts, type: "custom", custom: content });
/** toast.promise(promiseOrFn, { loading, success, error, description, finally }) */
toast.promise = (p, opts = {}) => store.promise(p, opts, { description: opts.description });
toast.dismiss = (id) => store.dismiss(id);
toast.getToasts = () => store.toasts.filter((t) => !t.dismissed);
/** The underlying store (shared queue API: add/update/dismiss/remove/subscribe). */
toast.store = store;

const ICONS = {
  success: <Icon name="circle-check" class="size-4" />,
  info: <Icon name="info" class="size-4" />,
  warning: <Icon name="triangle-alert" class="size-4" />,
  error: <Icon name="octagon-x" class="size-4" />,
  loading: <Icon name="loader-circle" class="size-4 animate-spin" />,
};

const POS = {
  "top-left": "top-6 left-6",
  "top-center": "top-6 left-1/2 -translate-x-1/2",
  "top-right": "top-6 right-6",
  "bottom-left": "bottom-6 left-6",
  "bottom-center": "bottom-6 left-1/2 -translate-x-1/2",
  "bottom-right": "bottom-6 right-6",
};

// sonner's rich colours (light / dark), as literal classes
const RICH = {
  success: "bg-[hsl(143,85%,96%)] border-[hsl(145,92%,87%)] text-[hsl(140,100%,27%)] dark:bg-[hsl(150,100%,6%)] dark:border-[hsl(147,100%,12%)] dark:text-[hsl(150,86%,65%)]",
  info: "bg-[hsl(208,100%,97%)] border-[hsl(221,91%,93%)] text-[hsl(210,92%,45%)] dark:bg-[hsl(215,100%,6%)] dark:border-[hsl(223,43%,17%)] dark:text-[hsl(216,87%,65%)]",
  warning: "bg-[hsl(49,100%,97%)] border-[hsl(49,91%,84%)] text-[hsl(31,92%,45%)] dark:bg-[hsl(64,100%,6%)] dark:border-[hsl(60,100%,9%)] dark:text-[hsl(46,87%,65%)]",
  error: "bg-[hsl(359,100%,97%)] border-[hsl(359,100%,94%)] text-[hsl(360,100%,45%)] dark:bg-[hsl(358,76%,10%)] dark:border-[hsl(357,89%,16%)] dark:text-[hsl(358,100%,81%)]",
};

/**
 * <Toaster position="bottom-right" expand={false} richColors closeButton duration={4000} visibleToasts={3}
 *   gap={14} toastOptions={{ classNames: { toast, title, description, actionButton, cancelButton }, duration }} />
 */
// Sciter: when a class component re-renders, its root's class is reset to the class attribute its parent
// gave it (render()'s classes are dropped), so Toaster merges the classes and renders the class-component root with them.
export function Toaster(props, kids) {
  const position = props.position || "bottom-right";
  return <SonnerToaster {...props} class={cn("toaster group fixed z-[999999]", POS[position] || POS["bottom-right"], props.class)}>{kids}</SonnerToaster>;
}

export class SonnerToaster extends Element {
  #expanded = false;
  #toasts = [];
  #timers = createToastTimers((id) => { const t = store.toasts.find((x) => x.id === id); t?.onAutoClose?.(t); store.dismiss(id); });
  #exiting = new Set();
  #mounted = new Set();
  this(props = {}, kids = []) {
    takeClass(this, props); this.props = props; this.kids = kids; }

  componentDidMount() {
    this.unsub = (this.props.store || store).subscribe((list) => { this.#toasts = list; this.componentUpdate(); });
    this.#toasts = (this.props.store || store).toasts;
    this.componentUpdate();
  }
  componentWillUnmount() { this.unsub?.(); this.unpin?.(); this.#timers.clear(); }
  get store() { return this.props.store || store; }

  render() {
    const p = this.props;
    const position = p.position || "bottom-right";
    const [y, x] = position.split("-");
    const opts = p.toastOptions || {};
    const toasts = this.#toasts;
    const cls = this.userClass;
    this.post(() => this.layout());
    return <section data-slot="sonner" aria-label="Notifications" tabindex="-1" class={cls}
      style={"width: 356px; --normal-bg: var(--popover); --normal-text: var(--popover-foreground); --normal-border: var(--border); --border-radius: var(--radius);" + (p.style || "")} data-x-position={x} data-y-position={y} data-sonner-toaster
      {...rest(p, "position", "expand", "richColors", "closeButton", "duration", "visibleToasts", "gap", "toastOptions", "theme", "icons", "store", "offset", "dir", "invert", "hotkey", "style")}>
      {toasts.map((t) => this.renderToast(t, opts, y))}
    </section>;
  }

  renderToast(t, opts, y) {
    const p = this.props;
    const cls = { ...(opts.classNames || {}), ...(t.classNames || {}) };
    const rich = on(p.richColors) || on(t.richColors);
    const type = t.type || "default";
    const icon = t.icon !== undefined ? t.icon : (p.icons?.[type] ?? ICONS[type]);
    const closeButton = t.closeButton ?? on(p.closeButton);
    const title = typeof t.title === "function" ? t.title() : t.title;
    const description = typeof t.description === "function" ? t.description() : t.description;
    const action = t.action, cancel = t.cancel;
    const body = type === "custom"
      ? (typeof t.custom === "function" ? t.custom(t.id) : t.custom)
      : [
        icon ? <div data-icon class={cn("-ml-[3px] mr-1 flex size-4 shrink-0 items-center justify-start", cls.icon)}>{icon}</div> : null,
        // Sciter: margin auto is a flex spring that would share the free space with flex-1, so the content
        // takes the free space and the buttons need no ml-auto
        <div data-content class={cn("flex flex-1 flex-col gap-0.5", cls.content)}>
          {title != null ? <div data-title class={cn("leading-normal font-medium", cls.title)}>{title}</div> : null}
          {description != null ? <div data-description class={cn("leading-snug font-normal text-[#3f3f3f] dark:text-[#e8e8e8]", rich && "text-inherit dark:text-inherit", cls.description, t.descriptionClassName)}>{description}</div> : null}
        </div>,
        cancel ? (isVNode(cancel) ? cancel : <button data-button data-cancel data-toast-cancel
          class={cn("flex h-6 shrink-0 cursor-pointer items-center rounded-[4px] border-0 bg-black/[0.08] px-2 text-xs font-medium text-[var(--normal-text)] dark:bg-white/30", cls.cancelButton)} style={t.cancelButtonStyle}>{cancel.label}</button>) : null,
        action ? (isVNode(action) ? action : <button data-button data-toast-action
          class={cn("flex h-6 shrink-0 cursor-pointer items-center rounded-[4px] border-0 bg-[var(--normal-text)] px-2 text-xs font-medium text-[var(--normal-bg)]", cancel ? "ml-2" : null, cls.actionButton)} style={t.actionButtonStyle}>{action.label}</button>) : null,
      ];
    return <li key={t.id} data-sonner-toast data-toast-id={t.id} data-type={type} data-y-position={y} data-rich-colors={rich ? "true" : "false"}
      data-removed={t.dismissed ? "" : undefined} data-mounted={this.#mounted.has(t.id) ? "" : undefined} role="status" aria-live="polite" tabindex="0"
      class={cn(
        "absolute right-0 left-0 w-full rounded-(--border-radius) border border-(--normal-border) bg-(--normal-bg) text-[13px] text-(--normal-text) shadow-[0px_4px_12px_rgba(0,0,0,0.1)] outline-none",
        "transition-[transform,opacity,height] duration-400 ease-[cubic-bezier(0.21,1.02,0.73,1)] data-behind:overflow-hidden",
        y === "top" ? "top-0 origin-top origin-[50%_0%]" : "bottom-0 origin-bottom origin-[50%_100%]", // Sciter reads a lone "bottom" origin as the x position
        rich && type !== "default" && type !== "loading" && type !== "custom" ? RICH[type] : null,
        type === "custom" ? "border-0 bg-transparent shadow-none" : null,
        opts.className, cls.toast, t.className
      )}>
      <div data-toast-body class={cn(type === "custom" ? "" : "flex items-center gap-1.5 p-4")}>{body}</div>
      {closeButton && t.dismissible !== false ? <button data-close-button aria-label="Close toast" data-toast-close
        class={cn("absolute top-0 left-0 flex size-5 -translate-x-[35%] -translate-y-[35%] cursor-pointer items-center justify-center rounded-full border border-border bg-(--normal-bg) p-0 text-(--normal-text) hover:bg-muted", cls.closeButton)}>
        <Icon name="x" class="size-3" />
      </button> : null}
    </li>;
  }

  layout() {
    const p = this.props;
    const els = [...this.querySelectorAll("[data-sonner-toast]")];
    const y = (p.position || "bottom-right").startsWith("top") ? "top" : "bottom";
    const expanded = this.#expanded || on(p.expand);
    // exit: dismissed toasts get data-removed, then leave the store after the animation
    for (const el of els) {
      const id = el.getAttribute("data-toast-id");
      if (el.hasAttribute("data-removed") && !this.#exiting.has(id)) {
        this.#exiting.add(id);
        const t = this.store.toasts.find((x) => x.id === id);
        t?.onDismiss?.(t);
        setTimeout(() => { this.#exiting.delete(id); this.#mounted.delete(id); this.store.remove(id); }, 300);
      }
    }
    const live = els.filter((e) => !e.hasAttribute("data-removed"));
    const order = [...live, ...els.filter((e) => e.hasAttribute("data-removed"))];
    const h = stackToasts(order, { expanded, gap: p.gap ?? 14, peek: p.gap ?? 14, scaleStep: 0.05, visible: p.visibleToasts ?? 3, bottom: y === "bottom" });
    this.style.height = `${Math.round(h)}px`;
    // enter: mount new toasts on the next frame so their transform transitions in
    const fresh = els.filter((e) => !e.hasAttribute("data-mounted"));
    if (fresh.length) setTimeout(() => {
      for (const e of fresh) { this.#mounted.add(e.getAttribute("data-toast-id")); e.setAttribute("data-mounted", ""); }
      this.layout();
    }, 16);
    this.#timers.sync(this.store.toasts, p.toastOptions?.duration ?? p.duration ?? 4000);
    if (this.pinned !== y) { this.unpin?.(); this.unpin = pinToViewport(this, y); this.pinned = y; } else this.unpin.apply();
  }

  ["on mouseenter"]() { this.#expanded = true; this.#timers.pause(); this.layout(); }
  ["on mouseleave"]() { this.#expanded = false; this.#timers.resume(); this.layout(); }
  ["on click at [data-toast-close]"](evt, b) { this.store.dismiss(b.closest("[data-sonner-toast]").getAttribute("data-toast-id")); return true; }
  ["on click at [data-toast-action]"](evt, b) { return this.#button(evt, b, "action"); }
  ["on click at [data-toast-cancel]"](evt, b) { return this.#button(evt, b, "cancel"); }
  #button(evt, b, kind) {
    const id = b.closest("[data-sonner-toast]").getAttribute("data-toast-id");
    const t = this.store.toasts.find((x) => x.id === id);
    let prevented = false;
    const e = { preventDefault() { prevented = true; }, target: b, toast: t };
    t?.[kind]?.onClick?.(e);
    if (!prevented) this.store.dismiss(id);
    return true;
  }
}

function isVNode(v) { return Array.isArray(v) && (typeof v[0] === "string" || typeof v[0] === "function"); }
