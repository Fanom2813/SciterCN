// @name carousel
// @description A carousel with motion and swipe built using Embla.
// @status partial
// @notes No Embla: the track is moved with a CSS transform transition (snap points computed from the
// item boxes, align start/center, loop, containScroll trim). Mouse drag snaps to the nearest slide.
// Embla plugins (autoplay, wheel gestures) are not available; the slide transition is a fixed 500ms (a class on the track).
// Sciter: CarouselRoot (a class component) passes orientation and the prev/next state down the vnode
// tree; ArrowLeft/ArrowRight (and ArrowUp/ArrowDown when vertical) move one snap.
//
//   <Carousel setApi={(api) => …} opts={{ align: "start", loop: true }}>
//     <CarouselContent> <CarouselItem class="basis-1/3">…</CarouselItem> … </CarouselContent>
//     <CarouselPrevious /> <CarouselNext />
//   </Carousel>
import { cn, rest, on, takeClass } from "@/lib/utils.js";
import { mapTree, isOf, keyName, restyle } from "@/lib/primitives.js";
import { Button } from "@/components/ui/button.js";
import { Icon } from "@/lib/icons.js";

// Sciter: a block with mx-auto and max-w-* shrinks to its content instead of filling the line, so the
// root states the web's implicit full width (w-full is clamped by max-w-* in SciterWind).
const SCITER_BLOCK = "w-full";

// Sciter: when a class component re-renders, its root's class is reset to the class attribute its parent
// gave it (render()'s classes are dropped), so Carousel merges the classes and renders the class-component root with them.
export function Carousel(props, kids) {
  return <CarouselRoot {...props} class={cn("relative", SCITER_BLOCK, props.class)}>{kids}</CarouselRoot>;
}

export class CarouselRoot extends Element {
  #index = 0;
  #snaps = [0];
  #offset = 0;
  #listeners = {};
  #drag = null;
  #api = null;
  this(props = {}, kids = []) {
    takeClass(this, props); this.props = props; this.kids = kids; }

  get orientation() { return this.props.orientation || (this.props.opts?.axis === "y" ? "vertical" : "horizontal"); }
  get opts() { return this.props.opts || {}; }

  componentDidMount() {
    this.#api = this.api();
    this.post(() => { this.measure(true); this.props.setApi?.(this.#api); this.emit("init"); });
    // re-measure when the window (and so the viewport) changes size
    this.onWinSize = () => this.measure(false, "resize");
    try { Window.this.on("size", this.onWinSize); } catch {}
  }
  componentWillUnmount() { try { Window.this.off(this.onWinSize); } catch {} }

  render() {
    const orientation = this.orientation;
    const canPrev = this.canScrollPrev(), canNext = this.canScrollNext();
    const kids = mapTree(this.kids, (k) => {
      if (isOf(k, CarouselContent, CarouselItem)) return Reactor.cloneOf(k, { orientation });
      if (isOf(k, CarouselPrevious)) return Reactor.cloneOf(k, { orientation, canScroll: canPrev });
      if (isOf(k, CarouselNext)) return Reactor.cloneOf(k, { orientation, canScroll: canNext });
    });
    const cls = this.userClass;
    this.post(() => {
      this.apply(false);
      // Sciter: absolutely positioned prev/next buttons can stay unlaid-out (0x0) after a patch until
      // something measures them; measuring forces their layout.
      this.timer(1, () => { for (const b of this.querySelectorAll("[data-slot=carousel-previous],[data-slot=carousel-next]")) b.getBoundingClientRect(); });
    });
    return <div data-slot="carousel" role="region" aria-roledescription="carousel" data-orientation={orientation}
      class={cls} {...rest(this.props, "opts", "setApi", "plugins", "orientation")}>{kids}</div>;
  }

  // ── geometry ──
  viewport() { return this.$("[data-slot=carousel-content]"); }
  track() { return this.$("[data-slot=carousel-track]"); }
  items() { const t = this.track(); return t ? [...t.children].filter((e) => e.getAttribute("data-slot") === "carousel-item") : []; }

  /** Compute the snap list from the item boxes (independent of the current transform). */
  measure(initial, event) {
    const track = this.track(), items = this.items();
    if (!track || !items.length) { this.#snaps = [0]; return; }
    const vert = this.orientation === "vertical";
    const tr = track.getBoundingClientRect();
    const start = (r) => (vert ? r.top : r.left), size = (r) => (vert ? r.height : r.width);
    const first = items[0].getBoundingClientRect(), last = items[items.length - 1].getBoundingClientRect();
    const content = start(last) + size(last) - start(first);
    const view = size(tr);
    const max = Math.max(0, content - view);
    const align = this.opts.align || "center";
    const loop = on(this.opts.loop);
    let snaps = items.map((it) => {
      const r = it.getBoundingClientRect();
      const s = start(r) - start(first);
      if (align === "center") return s + size(r) / 2 - view / 2;
      if (align === "end") return s + size(r) - view;
      return s;
    });
    if (!loop && this.opts.containScroll !== false) {
      snaps = snaps.map((s) => Math.round(Math.min(max, Math.max(0, s))));
      snaps = snaps.filter((s, i) => i === 0 || s !== snaps[i - 1]);
    }
    this.#snaps = snaps.length ? snaps : [0];
    if (initial && this.opts.startIndex) this.#index = this.opts.startIndex;
    this.#index = Math.min(this.#index, this.#snaps.length - 1);
    this.apply(true);
    if (event) this.emit(event);
    this.componentUpdate();
  }

  apply(instant) {
    const track = this.track();
    if (!track) return;
    const x = this.#drag ? this.#drag.offset : (this.#snaps[this.#index] ?? 0);
    this.#offset = x;
    const vert = this.orientation === "vertical";
    // the transition lives in the track's classes; data-instant switches it off for jumps and drags
    const inst = !!(instant || this.#drag);
    if (inst !== track.hasAttribute("data-instant")) { if (inst) track.setAttribute("data-instant", ""); else track.removeAttribute("data-instant"); restyle(track); } // data-* alone does not restyle
    // Sciter: style.transform accepts translate(x, y) but not translateX()/translateY()
    track.style.transform = vert ? `translate(0px, ${-x}px)` : `translate(${-x}px, 0px)`;
  }

  // ── navigation ──
  canScrollPrev() { return on(this.opts.loop) ? this.#snaps.length > 1 : this.#index > 0; }
  canScrollNext() { return on(this.opts.loop) ? this.#snaps.length > 1 : this.#index < this.#snaps.length - 1; }
  scrollTo(i, jump) {
    const n = this.#snaps.length;
    if (on(this.opts.loop)) i = ((i % n) + n) % n; else i = Math.max(0, Math.min(n - 1, i));
    const changed = i !== this.#index;
    this.#index = i;
    this.apply(!!jump);
    if (changed) this.emit("select");
    this.emit("settle");
    this.componentUpdate();
  }
  scrollPrev(jump) { this.scrollTo(this.#index - 1, jump); }
  scrollNext(jump) { this.scrollTo(this.#index + 1, jump); }
  get selectedIndex() { return this.#index; }

  // ── api (Embla-like subset) ──
  emit(name) { for (const fn of this.#listeners[name] || []) { try { fn(this.#api, name); } catch (e) { console.error(e); } } }
  api() {
    const self = this;
    return {
      scrollPrev: (jump) => self.scrollPrev(jump),
      scrollNext: (jump) => self.scrollNext(jump),
      scrollTo: (i, jump) => self.scrollTo(i, jump),
      canScrollPrev: () => self.canScrollPrev(),
      canScrollNext: () => self.canScrollNext(),
      selectedScrollSnap: () => self.#index,
      previousScrollSnap: () => Math.max(0, self.#index - 1),
      scrollSnapList: () => self.#snaps.map((s) => s / Math.max(1, self.#snaps[self.#snaps.length - 1] || 1)),
      slideNodes: () => self.items(),
      rootNode: () => self.viewport(),
      containerNode: () => self.track(),
      reInit: () => self.measure(false, "reInit"),
      on(name, fn) { (self.#listeners[name] ||= []).push(fn); return this; },
      off(name, fn) { self.#listeners[name] = (self.#listeners[name] || []).filter((f) => f !== fn); return this; },
    };
  }

  // ── events ──
  ["on click at [data-slot=carousel-previous]"](evt, b) { if (!b.hasAttribute("disabled")) this.scrollPrev(); return true; }
  ["on click at [data-slot=carousel-next]"](evt, b) { if (!b.hasAttribute("disabled")) this.scrollNext(); return true; }
  ["on keydown"](evt) {
    const k = keyName(evt);
    const vert = this.orientation === "vertical";
    if (k === "ArrowLeft" || (vert && k === "ArrowUp")) { this.scrollPrev(); return true; }
    if (k === "ArrowRight" || (vert && k === "ArrowDown")) { this.scrollNext(); return true; }
  }
  ["on mousedown at [data-slot=carousel-content]"](evt, vp) {
    if (evt.button !== 0 && evt.button !== undefined) return;
    if (this.opts.watchDrag === false) return;
    const vert = this.orientation === "vertical";
    this.#drag = { start: vert ? evt.screenY : evt.screenX, base: this.#offset, offset: this.#offset, moved: false };
    vp.state.capture(true);
  }
  ["on mousemove at [data-slot=carousel-content]"](evt) {
    const d = this.#drag;
    if (!d) return;
    const vert = this.orientation === "vertical";
    const delta = (vert ? evt.screenY : evt.screenX) - d.start;
    if (Math.abs(delta) > 3) d.moved = true;
    const min = this.#snaps[0], max = this.#snaps[this.#snaps.length - 1];
    let off = d.base - delta;
    if (off < min) off = min - (min - off) / 3; else if (off > max) off = max + (off - max) / 3; // rubber band
    d.offset = off;
    this.apply(true);
  }
  ["on mouseup at [data-slot=carousel-content]"](evt, vp) {
    const d = this.#drag;
    if (!d) return;
    vp.state.capture(false);
    this.#drag = null;
    if (!d.moved) { this.apply(true); return; }
    // nearest snap, biased toward the drag direction
    const dir = Math.sign(d.offset - d.base);
    let best = this.#index, bestDist = Infinity;
    this.#snaps.forEach((s, i) => { const dist = Math.abs(s - d.offset); if (dist < bestDist) { best = i; bestDist = dist; } });
    if (best === this.#index && Math.abs(d.offset - d.base) > 40) best = this.#index + dir;
    this.scrollTo(best);
    return true;
  }
}

export function CarouselContent(props, kids) {
  const { orientation = "horizontal" } = props;
  return <div class="overflow-hidden" data-slot="carousel-content">
    <div data-slot="carousel-track" class={cn("flex", "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] data-instant:transition-none", orientation === "horizontal" ? "-ml-4" : "-mt-4 flex-col", props.class)} {...rest(props, "orientation")}>{kids}</div>
  </div>;
}

// SciterWind turns basis-* into width (or into height when the element itself has flex-col), so a
// vertical item carries flex-col (inert without display:flex) to make basis-1/2 etc. size its height.
const SCITER_VERTICAL_BASIS = "flex-col";

export function CarouselItem(props, kids) {
  const { orientation = "horizontal" } = props;
  return <div role="group" aria-roledescription="slide" data-slot="carousel-item"
    class={cn("min-w-0 shrink-0 grow-0 basis-full", orientation === "horizontal" ? "pl-4" : "pt-4", orientation === "horizontal" ? "" : SCITER_VERTICAL_BASIS, props.class)} {...rest(props, "orientation")}>{kids}</div>;
}

export function CarouselPrevious(props) {
  const { orientation = "horizontal", variant = "outline", size = "icon-sm", canScroll } = props;
  return <Button data-slot="carousel-previous" variant={variant} size={size}
    class={cn("cn-carousel-previous absolute touch-manipulation", orientation === "horizontal" ? "top-1/2 -left-12 -translate-y-1/2" /* Sciter: inset-y-0 + my-auto stretches instead of centring */ : "-top-12 left-1/2 -translate-x-1/2 rotate-90", props.class)}
    disabled={!canScroll} {...rest(props, "orientation", "variant", "size", "canScroll")}>
    <Icon name="chevron-left" class="cn-rtl-flip" />
    <span class="sr-only">Previous slide</span>
  </Button>;
}

export function CarouselNext(props) {
  const { orientation = "horizontal", variant = "outline", size = "icon-sm", canScroll } = props;
  return <Button data-slot="carousel-next" variant={variant} size={size}
    class={cn("cn-carousel-next absolute touch-manipulation", orientation === "horizontal" ? "top-1/2 -right-12 -translate-y-1/2" : "-bottom-12 left-1/2 -translate-x-1/2 rotate-90", props.class)}
    disabled={!canScroll} {...rest(props, "orientation", "variant", "size", "canScroll")}>
    <Icon name="chevron-right" class="cn-rtl-flip" />
    <span class="sr-only">Next slide</span>
  </Button>;
}
