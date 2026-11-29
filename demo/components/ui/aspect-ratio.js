// @name aspect-ratio
// @description Displays content within a desired ratio.
// Sciter: there is no aspect-ratio property; the height is set with Sciter's `width(N%)` length unit
// (a percentage of the element's own width), e.g. ratio 16/9 → `height: width(56.25%)`.
// `ratio` takes a number (16 / 9) or a string ("16/9", "1.5").
import { cn, rest } from "../../lib/utils.js";

function toRatio(r) {
  if (typeof r === "string" && r.includes("/")) { const [a, b] = r.split("/").map(Number); return a / b; }
  const n = Number(r);
  return n > 0 && isFinite(n) ? n : 1;
}

export function AspectRatio(props, kids) {
  const ratio = toRatio(props.ratio ?? 1);
  const pct = +(100 / ratio).toFixed(4);
  const style = `--ratio: ${ratio}; height: width(${pct}%);${props.style ? " " + props.style : ""}`;
  return <div data-slot="aspect-ratio" style={style} class={cn("relative aspect-(--ratio)", props.class)} {...rest(props, "ratio", "style")}>{kids}</div>;
}
