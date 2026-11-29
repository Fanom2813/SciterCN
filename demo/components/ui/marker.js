// @name marker
// @description A small inline marker: an icon plus text, a labelled separator or a bordered heading line.
// Sciter: plain elements; `asChild` renders the single child element (e.g. an <a>) with the marker classes.
//
//   <Marker><MarkerIcon><Icon name="info" /></MarkerIcon><MarkerContent>Updated 2 days ago</MarkerContent></Marker>
//   <Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>
import { cn, cva, rest, on } from "../../lib/utils.js";
import { slot } from "../../lib/primitives.js";

export const markerVariants = cva(
  "gap-2 text-sm text-muted-foreground [a]:hover:text-foreground [a]:underline-offset-3 [a]:underline [&_svg:not([class*='size-'])]:size-4 min-h-4 text-left group/marker relative flex w-full items-center",
  {
    variants: {
      variant: {
        default: "",
        separator: "before:h-px before:min-w-0 before:flex-1 before:bg-border after:h-px after:min-w-0 after:flex-1 after:bg-border before:mr-1 after:ml-1 before:my-auto after:my-auto",
        border: "border-b border-border pb-2",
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
  return <span data-slot="marker-icon" aria-hidden="true" class={cn("size-4 [&_svg:not([class*='size-'])]:size-4 shrink-0", props.class)} {...rest(props)}>{kids}</span>;
}

// Sciter: a flex item with min-width:0 collapses to 0 (its auto size is clamped to min-width), so
// min-w-0 is replaced by min-w-[unset] (twMerge drops the min-w-0).
const SCITER_FLEX_FIX = "min-w-[unset]";

export function MarkerContent(props, kids) {
  return <span data-slot="marker-content" class={cn("group-data-[variant=separator]/marker:flex-none group-data-[variant=separator]/marker:text-center *:[a]:hover:text-foreground *:[a]:underline *:[a]:underline-offset-3 min-w-0 wrap-break-word", SCITER_FLEX_FIX, props.class)} {...rest(props)}>{kids}</span>;
}
