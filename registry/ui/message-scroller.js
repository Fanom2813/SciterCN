// @name message-scroller
// @description A chat transcript scroller that stays pinned to the newest message while content streams in, with a scroll-to-end button.
// @status partial
// @notes The viewport is not hidden while the opening position is applied (data-pending-scroll stays
//   on the root only: content laid out under visibility:hidden keeps wrong flex heights in Sciter).
//   No scroll anchoring on prepend, no visibility tracking (useMessageScrollerVisibility) and no
//   scroll-fade mask. Hooks become methods on the MessageScroller element: scrollToEnd(), scrollToStart(),
//   scrollToMessage(id), isAtEnd.
// Sciter: the root watches the viewport's `scroll` event (are we at the end?) and the content's
// `sizechange` event (content grew). While following, growth scrolls instantly to the end; scrolling
// up stops following and shows the button. Streaming never needs a re-render of the scroller: render
// the message list from state (Reactor reuses existing items) and update the streaming element's text
// directly; the scroller follows the size change.
//
//   <MessageScroller> <MessageScrollerViewport> <MessageScrollerContent>
//     <MessageScrollerItem messageId="m1">…</MessageScrollerItem> …
//   </MessageScrollerContent> </MessageScrollerViewport> <MessageScrollerButton /> </MessageScroller>
// Very long logs (thousands of messages): render them with VirtualList (@/lib/virtual-list.js, `bottom`),
// which keeps about 50 rows in the DOM: 1,000 messages lay out in ~10 ms instead of ~1.1 s.
import { cn, rest, on, takeClass } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.js";
import { Icon } from "@/lib/icons.js";

/** Kept for API parity: props given here (autoScroll, scrollEdgeThreshold …) are read by MessageScroller. */
export function MessageScrollerProvider(props, kids) {
  return <div data-slot="message-scroller-provider" class={cn("flex size-full min-h-0 flex-col", props.class)}>{kids}</div>;
}

export class MessageScroller extends Element {
  #following = true;   // pinned to the end
  #auto = false;       // a programmatic smooth scroll is running
  #content = null;
  #viewport = null;
  #pending = true;     // opening position not applied yet

  this(props = {}, kids = []) {

    takeClass(this, props); this.props = props; this.kids = kids; }

  get threshold() { return Number(this.props.scrollEdgeThreshold ?? 24); }
  get autoScroll() { return this.props.autoScroll === undefined || on(this.props.autoScroll); }
  /** True while the viewport is scrolled to (within the threshold of) the end. */
  get isAtEnd() { const v = this.#viewport; return !v || v.scrollTop + v.clientHeight >= v.scrollHeight - this.threshold; }
  get isAtStart() { const v = this.#viewport; return !v || v.scrollTop <= this.threshold; }

  render() {
    // parent re-renders call this()+render() only (no componentDidUpdate): re-wire and re-sync after
    if (this.#viewport) this.post(() => { this.#wire(); this.#syncButtons(); }, true);
    return <div data-slot="message-scroller" data-pending-scroll={this.#pending ? "" : undefined}
      class={cn("cn-message-scroller group/message-scroller relative flex size-full min-h-0 flex-col overflow-hidden", this.userClass)}
      {...rest(this.props, "autoScroll", "defaultScrollPosition", "scrollEdgeThreshold", "scrollPreviousItemPeek", "scrollMargin")}>{this.kids}</div>;
  }

  componentDidMount() { this.#wire(); }

  #wire() {
    const v = this.$("[data-slot=message-scroller-viewport]");
    const c = this.$("[data-slot=message-scroller-content]");
    if (v && v !== this.#viewport) {
      this.#viewport = v;
      v.on("scroll", () => this.#onScroll());
      v.on("scrollanimationend", () => { this.#auto = false; v.removeAttribute("data-autoscrolling"); this.#onScroll(); });
      v.on("sizechange", () => this.#onGrow());
    }
    if (c && c !== this.#content) {
      this.#content = c;
      c.on("sizechange", () => this.#onGrow());
    }
    if (this.#pending && v) {
      // opening position: end (default) or start; the viewport stays invisible until it is applied
      this.post(() => {
        const pos = this.props.defaultScrollPosition || "end";
        if (pos === "end") v.scrollTo(0, v.scrollHeight);
        this.#following = pos === "end";
        this.#pending = false;
        this.removeAttribute("data-pending-scroll");
        v.removeAttribute("data-pending-scroll");
        this.#syncButtons();
      });
    }
  }

  #lastTop = 0;
  #onScroll() {
    const v = this.#viewport;
    const top = v ? v.scrollTop : 0, up = top < this.#lastTop - 1;
    this.#lastTop = top;
    if (this.#auto || this.#pending) return;
    // Only a move up (wheel, keys, scrollbar) stops following; reaching the end resumes it. Scroll
    // events caused by layout (content grew, range clamped) leave the follow state alone.
    if (this.isAtEnd) this.#following = true;
    else if (up) this.#following = false;
    this.#syncButtons();
  }

  #onGrow() {
    if (this.#pending) return;
    // sizechange arrives before the viewport's scroll range is updated: scroll on the next tick
    if (this.#following && this.autoScroll) { this.post(this.#follow, true); this.timer(40, this.#follow); }
    else this.post(this.#sync, true);
  }
  #follow = () => { if (this.#following && this.autoScroll) this.scrollToEnd({ behavior: "instant" }); };
  #sync = () => this.#syncButtons();

  /** Show/hide the scroll buttons by attribute (no re-render). */
  #syncButtons() {
    for (const b of this.querySelectorAll("[data-slot=message-scroller-button]")) {
      const active = b.getAttribute("data-direction") === "start" ? !this.isAtStart : !this.isAtEnd;
      const val = active ? "true" : "false";
      if (b.getAttribute("data-active") !== val) b.setAttribute("data-active", val);
      if (active) b.removeAttribute("tabindex"); else b.setAttribute("tabindex", "-1");
    }
  }

  #scroll(top, behavior) {
    const v = this.#viewport;
    if (!v) return;
    if (behavior === "smooth") {
      this.#auto = true;
      v.setAttribute("data-autoscrolling", "");
      v.scrollTo({ top, behavior: "smooth" });
      // safety net if no scrollanimationend arrives
      this.timer(600, () => { if (this.#auto) { this.#auto = false; v.removeAttribute("data-autoscrolling"); this.#onScroll(); } });
    } else {
      v.scrollTo(0, top);
      this.#syncButtons();
    }
  }

  /** Scroll to the newest content and follow it again. */
  scrollToEnd(opts = {}) {
    this.#following = true;
    const v = this.#viewport;
    if (v) this.#scroll(Math.max(0, v.scrollHeight - v.clientHeight), opts.behavior || "smooth");
  }
  scrollToStart(opts = {}) {
    this.#following = false;
    this.#scroll(0, opts.behavior || "smooth");
  }
  /** Scroll a MessageScrollerItem (messageId) into view; align "start" | "end". */
  scrollToMessage(id, opts = {}) {
    const v = this.#viewport;
    const item = v?.$(`[data-message-id="${id}"]`);
    if (!item) return;
    const top = item.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop - Number(opts.scrollMargin ?? 0);
    this.#following = false;
    this.#scroll(opts.align === "end" ? top - v.clientHeight + item.getBoundingClientRect().height : top, opts.behavior || "smooth");
  }

  ["on click at [data-slot=message-scroller-button]"](evt, b) {
    if (b.getAttribute("data-direction") === "start") this.scrollToStart();
    else this.scrollToEnd();
    return true;
  }
}

export function MessageScrollerViewport(props, kids) {
  return <div data-slot="message-scroller-viewport"
    class={cn("cn-message-scroller-viewport size-full min-h-0 min-w-0 scroll-fade-b scrollbar-thin scrollbar-gutter-stable overflow-y-auto overscroll-contain contain-content data-autoscrolling:scrollbar-thumb-transparent data-autoscrolling:scrollbar-track-transparent data-pending-scroll:invisible", props.class)}
    {...rest(props, "preserveScrollOnPrepend")}>{kids}</div>;
}

export function MessageScrollerContent(props, kids) {
  return <div data-slot="message-scroller-content" role="log" aria-relevant="additions"
    class={cn("cn-message-scroller-content flex h-max min-h-full flex-col", props.class)} {...rest(props)}>{kids}</div>;
}

export function MessageScrollerItem(props, kids) {
  const { messageId, scrollAnchor } = props;
  return <div data-slot="message-scroller-item" data-message-id={messageId} data-scroll-anchor={on(scrollAnchor) ? "" : undefined}
    class={cn("cn-message-scroller-item min-w-0 shrink-0 [contain-intrinsic-size:auto_10rem] [content-visibility:auto]", props.class)}
    {...rest(props, "messageId", "scrollAnchor")}>{kids}</div>;
}

export function MessageScrollerButton(props, kids) {
  const { direction = "end", variant = "secondary", size = "icon-sm" } = props;
  const list = kids && kids.length ? kids : [<Icon name="arrow-down" />, <span class="sr-only">{direction === "end" ? "Scroll to end" : "Scroll to start"}</span>];
  return <Button data-slot="message-scroller-button" data-direction={direction} data-active="false" tabindex="-1" variant={variant} size={size}
    {...rest(props, "direction", "variant", "size")}
    class={cn("cn-message-scroller-button absolute inset-s-1/2 -translate-x-1/2 border-border bg-background text-foreground transition-[translate,scale,opacity] duration-200 hover:bg-muted hover:text-foreground data-[active=false]:pointer-events-none data-[active=false]:scale-95 data-[active=false]:opacity-0 data-[active=false]:duration-400 data-[active=false]:ease-[cubic-bezier(0.7,0,0.84,0)] data-[active=true]:translate-y-0 data-[active=true]:scale-100 data-[active=true]:opacity-100 data-[active=true]:ease-[cubic-bezier(0.23,1,0.32,1)] data-[direction=end]:bottom-4 data-[direction=end]:data-[active=false]:translate-y-full data-[direction=start]:top-4 data-[direction=start]:data-[active=false]:-translate-y-full rtl:translate-x-1/2 data-[direction=start]:[&_svg]:rotate-180",
      "transition-all z-10", props.class)}>{list}</Button>;
}
