// @name bubble
// @description A chat bubble with variants, grouping and reactions.
// Sciter: in this engine `max-width` on a shrink-to-fit box (w-fit) acts as a minimum, so a bubble
// is two boxes: the outer data-slot="bubble" row is capped at 80% (cn-bubble) and aligned, the inner
// data-slot="bubble-frame" shrinks to its text and carries the variant styles and the reactions.
// BubbleContent takes `render={<button />}` / `render={<a href />}` (or asChild), like Base UI.
import { cn, cva, rest, on } from "@/lib/utils.js";
import { slot, isVNode } from "@/lib/primitives.js";
import { renderAs } from "@/lib/render-prop.js";

export function BubbleGroup(props, kids) {
  return <div data-slot="bubble-group" class={cn("cn-bubble-group flex min-w-0 flex-col", props.class)} {...rest(props)}>{kids}</div>;
}

export const bubbleVariants = cva("cn-bubble group/bubble relative flex w-fit min-w-0 flex-col", {
  variants: {
    variant: {
      default: "cn-bubble-variant-default",
      secondary: "cn-bubble-variant-secondary",
      muted: "cn-bubble-variant-muted",
      tinted: "cn-bubble-variant-tinted",
      outline: "cn-bubble-variant-outline",
      ghost: "cn-bubble-variant-ghost",
      destructive: "cn-bubble-variant-destructive",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Bubble(props, kids) {
  const { variant = "default", align = "start" } = props;
  // outer: the cn-bubble placement classes (80% cap, self-end); inner: the shadcn bubble box minus its
  // width rules (w-fit + max-w break shrink-to-fit in Sciter; the outer box caps the width instead).
  return <div data-slot="bubble" data-variant={variant} data-align={align}
    class={cn("cn-bubble flex min-w-0 data-[align=end]:justify-end group-data-[align=end]/message:justify-end", props.class)} {...rest(props, "variant", "align")}>
    <div data-slot="bubble-frame" data-variant={variant} data-align={align} class={cn(bubbleVariants({ variant }), "w-auto max-w-none gap-1")}>{kids}</div>
  </div>;
}

export function BubbleContent(props, kids) {
  const attrs = {
    "data-slot": "bubble-content",
    class: cn("cn-bubble-content w-fit max-w-full min-w-0 overflow-hidden wrap-break-word whitespace-normal [button]:text-left [button,a]:transition-colors", "w-auto max-w-none group-data-[variant=tinted]/bubble:bg-[color-mix(in_oklch,var(--primary)_10%,var(--background))]", props.class),
    ...rest(props, "render", "asChild"),
  };
  if (isVNode(props.render)) return renderAs(props.render, attrs, kids);
  if (on(props.asChild)) return slot(kids, attrs, "div");
  return <div {...attrs}>{kids}</div>;
}

export const bubbleReactionsVariants = cva("cn-bubble-reactions absolute z-10 flex w-fit items-center justify-center", {
  variants: {
    side: { top: "cn-bubble-reactions-side-top", bottom: "cn-bubble-reactions-side-bottom" },
    align: { start: "cn-bubble-reactions-align-start", end: "cn-bubble-reactions-align-end" },
  },
  defaultVariants: { side: "bottom", align: "end" },
});

export function BubbleReactions(props, kids) {
  const { side = "bottom", align = "end" } = props;
  return <div data-slot="bubble-reactions" data-align={align} data-side={side}
    class={cn(bubbleReactionsVariants({ side, align }), props.class)} {...rest(props, "side", "align")}>{kids}</div>;
}
