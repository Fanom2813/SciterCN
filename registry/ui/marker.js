// @name marker
// @description A small inline marker: an icon plus text, a labelled separator or a bordered heading line.
// Sciter: plain elements; `asChild` renders the single child element (e.g. an <a>) with the marker classes.
//
//   <Marker><MarkerIcon><Icon name="info" /></MarkerIcon><MarkerContent>Updated 2 days ago</MarkerContent></Marker>
//   <Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>
import { cn, cva, rest, on } from "@/lib/utils.js";
import { slot } from "@/lib/primitives.js";

export const markerVariants = cva(
  "cn-marker group/marker relative flex w-full items-center",
  {
    variants: {
      variant: {
        default: "cn-marker-variant-default",
        separator: "cn-marker-variant-separator before:my-auto after:my-auto",
        border: "cn-marker-variant-border",
      },
    },
  }
);

export function Marker(props, kids) {
  const { variant = "default", asChild } = props;
  const attrs = { "data-slot": "marker", "data-variant": variant, class: markerVariants({ variant, class: props.class }), ...rest(props, "variant", "asChild") };
  if (on(asChild)) return slot(kids, attrs, "div");
  return <div {...attrs}>{kids}</div>;
}

export function MarkerIcon(props, kids) {
  return <span data-slot="marker-icon" aria-hidden="true" class={cn("cn-marker-icon shrink-0", props.class)} {...rest(props)}>{kids}</span>;
}

// Sciter: a flex item with min-width:0 collapses to 0 (its auto size is clamped to min-width), so
// min-w-0 is replaced by min-w-[unset] (twMerge drops the min-w-0).
const SCITER_FLEX_FIX = "min-w-[unset]";

export function MarkerContent(props, kids) {
  return <span data-slot="marker-content" class={cn("cn-marker-content min-w-0 wrap-break-word", SCITER_FLEX_FIX, props.class)} {...rest(props)}>{kids}</span>;
}
