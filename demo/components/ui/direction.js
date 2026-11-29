// @name direction
// @description A provider that sets the reading direction (ltr / rtl) for the components inside it.
// @status partial
// @notes Sciter has no React context: DirectionProvider renders a wrapper element with dir="…" and
// useDirection(element) reads the nearest dir attribute. Sciter honours dir="rtl" for text alignment,
// inline text and flex-row order and for the rtl:/ltr: variants (:rtl/:ltr); physical margins/insets
// (ml-*, left-*) are not mirrored, exactly as on the web.
// Sciter: `dir` is inherited through the element tree; set `root` to put it on <html> instead.
//
//   <DirectionProvider direction="rtl"> …components… </DirectionProvider>
//   setDirection("rtl")   // whole window
import { cn, rest, on, takeClass } from "../../lib/utils.js";

/** Wraps its children in an element with dir="ltr|rtl". With `root`, sets dir on <html> and renders the children as they are. */
export class DirectionProvider extends Element {
  this(props = {}, kids = []) {
    takeClass(this, props); this.props = props; this.kids = kids; }
  render() {
    const { direction = "ltr", dir } = this.props;
    const value = dir || direction;
    if (on(this.props.root)) {
      this.post(() => setDirection(value));
      return <div data-slot="direction-provider" class={cn(this.userClass)} {...rest(this.props, "direction", "dir", "root")}>{this.kids}</div>;
    }
    return <div data-slot="direction-provider" dir={value} class={cn(this.userClass)} {...rest(this.props, "direction", "dir", "root")}>{this.kids}</div>;
  }
}

/** The reading direction that applies to `el` ("ltr" | "rtl"): nearest dir attribute, else <html dir>, else "ltr". */
export function useDirection(el) {
  for (let e = el; e; e = e.parentElement) {
    const d = e.getAttribute?.("dir");
    if (d === "rtl" || d === "ltr") return d;
  }
  return document.documentElement.getAttribute("dir") === "rtl" ? "rtl" : "ltr";
}

/** Set the direction of the whole window (<html dir>). */
export function setDirection(dir) {
  document.documentElement.setAttribute("dir", dir === "rtl" ? "rtl" : "ltr");
}
