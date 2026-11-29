// @name resizable
// @description Accessible resizable panel groups and layouts with keyboard support.
// @status partial
// @notes Native <frameset>/<splitter>. minSize/maxSize/collapsible and onResize are not supported; panel sizes are flex units from defaultSize; keyboard resize is 10px steps.
// Sciter: ResizablePanelGroup is a native <frameset> (behavior:frame-set) — panes separated by
// <splitter> elements that the engine drags. Panel `defaultSize` ("25%", 25, "200px") becomes the
// frameset's cols/rows list. `orientation` (Base UI) or `direction` (Radix): horizontal | vertical.
// The group element's `frameset.state` gets/sets the current pane sizes (persist it if needed);
// `onLayoutChange(sizes)` is called after a splitter drag.
//
//   <ResizablePanelGroup orientation="horizontal"> <ResizablePanel defaultSize="25%">…</ResizablePanel>
//     <ResizableHandle withHandle /> <ResizablePanel>…</ResizablePanel> </ResizablePanelGroup>
import { cn, rest, on, takeClass } from "@/lib/utils.js";
import { flatKids, isOf } from "@/lib/primitives.js";

// Sciter resolves h-full against an auto-height parent as 0: a group without its own height is as tall
// as its content instead.
const HAS_HEIGHT = /(^|\s)(h-(?!auto|fit|min|max)|size-|min-h-|flex-1|grow)/;

// Percentages become flex units (25% → 25*): Sciter's frameset percentages do not add up to the
// group size, flex units split it exactly in proportion.
function size(v) {
  if (v == null || v === "") return null;
  const m = /^(\d+(?:\.\d+)?)%?$/.exec(String(v).trim());
  return m ? `${m[1]}*` : String(v);
}

export class ResizablePanelGroup extends Element {
  this(props = {}, kids = []) {
    takeClass(this, props); this.props = props; this.kids = kids; }
  get orientation() { return this.props.orientation || this.props.direction || "horizontal"; }
  render() {
    const orientation = this.orientation;
    const list = flatKids(this.kids).filter((k) => !(typeof k === "string" && !k.trim()));
    const panels = list.filter((k) => isOf(k, ResizablePanel));
    const sizes = panels.map((p) => size(p[1]?.defaultSize));
    const spec = sizes.map((s) => s ?? "*").join(",");
    const handleOrientation = orientation === "vertical" ? "horizontal" : "vertical";
    const kids = list.map((k) => (isOf(k, ResizableHandle) ? Reactor.cloneOf(k, { orientation: handleOrientation }) : k));
    const attrs = orientation === "vertical" ? { rows: spec } : { cols: spec };
    const sized = !!this.props.inPanel || HAS_HEIGHT.test(String(this.userClass || ""));
    return <frameset data-slot="resizable-panel-group" style={sized ? undefined : "min-height: min-content"} aria-orientation={orientation} data-panel-group-direction={orientation} {...attrs}
      class={cn("cn-resizable-panel-group flex h-full w-full aria-[orientation=vertical]:flex-col", !sized && "h-auto", this.userClass)}
      {...rest(this.props, "orientation", "direction", "onLayoutChange", "autoSaveId", "id", "inPanel")} id={this.props.id}>{kids}</frameset>;
  }
  /** Current pane sizes (Sciter lengths), e.g. ["120px", "*"]. */
  get layout() { const st = this.frameset?.state; return st ? Array.from(st, String) : []; }
  set layout(v) { if (this.frameset) this.frameset.state = v; }
  // keyboard: arrows move the focused handle by 10px (Shift: 50px), Home/End collapse a side
  ["on keydown at [data-slot=resizable-handle]"](evt, handle) {
    if (handle.parentElement !== this) return;
    const vertical = this.orientation === "vertical";
    const code = evt.code;
    const back = vertical ? ["ArrowUp", "KeyUP"] : ["ArrowLeft", "KeyLEFT"];
    const fwd = vertical ? ["ArrowDown", "KeyDOWN"] : ["ArrowRight", "KeyRIGHT"];
    // frameset.state echoes the declared lengths (e.g. "50*"), so measure the panes in px
    const isSplitter = (c) => /^splitter$/i.test(c.tagName);
    const panes = [...this.children].filter((c) => !isSplitter(c));
    const sizes = panes.map((p) => { const r = p.getBoundingClientRect(); return vertical ? r.height : r.width; });
    const i = [...this.children].filter(isSplitter).indexOf(handle);
    if (i < 0 || sizes.length < i + 2) return;
    const total = sizes[i] + sizes[i + 1];
    const step = evt.shiftKey ? 50 : 10;
    let a = sizes[i];
    if (back.includes(code)) a -= step;
    else if (fwd.includes(code)) a += step;
    else if (code === "Home" || code === "KeyHOME") a = 0;
    else if (code === "End" || code === "KeyEND") a = total;
    else return false;
    a = Math.max(0, Math.min(total, a));
    sizes[i] = a; sizes[i + 1] = total - a;
    this.layout = sizes.map((v) => `${Math.round(v)}px`);
    this.props.onLayoutChange?.(this.layout);
    return true;
  }
  ["on mouseup"]() {
    if (this.props.onLayoutChange) this.post(() => this.props.onLayoutChange(this.layout));
  }
}

export function ResizablePanel(props, kids) {
  // a group nested in a panel fills it (the panel has a definite size)
  kids = flatKids(kids).map((k) => (isOf(k, ResizablePanelGroup) ? Reactor.cloneOf(k, { inPanel: true }) : k));
  return <div data-slot="resizable-panel" class={props.class}
    {...rest(props, "defaultSize", "minSize", "maxSize", "collapsible", "collapsedSize", "order", "onResize", "onCollapse", "onExpand")}>{kids}</div>;
}

export function ResizableHandle(props) {
  const { orientation = "vertical" } = props;
  return <splitter data-slot="resizable-handle" role="separator" aria-orientation={orientation} tabindex="0"
    class={cn("cn-resizable-handle relative flex w-px items-center justify-center bg-border ring-offset-background after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-1 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2 [&[aria-orientation=horizontal]>div]:rotate-90", props.class)}
    {...rest(props, "withHandle", "orientation", "disabled")}>
    {on(props.withHandle) ? <div class="cn-resizable-handle-icon z-10 flex shrink-0" /> : null}
  </splitter>;
}
