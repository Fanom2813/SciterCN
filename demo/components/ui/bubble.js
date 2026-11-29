// @name bubble
// @description A chat bubble with variants, grouping and reactions.
// Sciter: in this engine `max-width` on a shrink-to-fit box (w-fit) acts as a minimum, so a bubble
// is two boxes: the outer data-slot="bubble" row is capped at 80% (cn-bubble) and aligned, the inner
// data-slot="bubble-frame" shrinks to its text and carries the variant styles and the reactions.
// BubbleContent takes `render={<button />}` / `render={<a href />}` (or asChild), like Base UI.
import { cn, cva, rest, on } from "../../lib/utils.js";
import { slot, isVNode } from "../../lib/primitives.js";
import { renderAs } from "../../lib/render-prop.js";

export function BubbleGroup(props, kids) {
  return <div data-slot="bubble-group" class={cn("gap-2 flex min-w-0 flex-col", props.class)} {...rest(props)}>{kids}</div>;
}

export const bubbleVariants = cva("gap-1 data-[align=end]:self-end max-w-[80%] data-[variant=ghost]:max-w-full group-data-[align=end]/message:self-end group/bubble relative flex w-fit min-w-0 flex-col", {
  variants: {
    variant: {
      default: "*:data-[slot=bubble-content]:bg-primary *:data-[slot=bubble-content]:text-primary-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-primary/80",
      secondary: "*:data-[slot=bubble-content]:bg-secondary *:data-[slot=bubble-content]:text-secondary-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
      muted: "*:data-[slot=bubble-content]:bg-muted [&>[data-slot=bubble-content]:is(button,a):hover]:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_5%)]",
      tinted: "*:data-[slot=bubble-content]:bg-[oklch(from_var(--primary)_0.93_calc(c*0.4)_h)] dark:*:data-[slot=bubble-content]:bg-[oklch(from_var(--primary)_0.3_calc(c*0.4)_h)] *:data-[slot=bubble-content]:text-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-[oklch(from_var(--primary)_0.88_calc(c*0.5)_h)] dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-[oklch(from_var(--primary)_0.35_calc(c*0.5)_h)]",
      outline: "*:data-[slot=bubble-content]:bg-background *:data-[slot=bubble-content]:border-border [&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted [&>[data-slot=bubble-content]:is(button,a):hover]:text-foreground dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-input/30",
      ghost: "*:data-[slot=bubble-content]:rounded-none *:data-[slot=bubble-content]:bg-transparent *:data-[slot=bubble-content]:p-0 [&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted [&>[data-slot=bubble-content]:is(button,a):hover]:text-foreground dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted/50 border-none",
      destructive: "*:data-[slot=bubble-content]:bg-destructive/10 dark:*:data-[slot=bubble-content]:bg-destructive/20 *:data-[slot=bubble-content]:text-destructive [&>[data-slot=bubble-content]:is(button,a):hover]:bg-destructive/20 dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-destructive/30",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Bubble(props, kids) {
  const { variant = "default", align = "start" } = props;
  // outer: the cn-bubble placement classes (80% cap, self-end); inner: the shadcn bubble box minus its
  // width rules (w-fit + max-w break shrink-to-fit in Sciter; the outer box caps the width instead).
  return <div data-slot="bubble" data-variant={variant} data-align={align}
    class={cn("gap-1 data-[align=end]:self-end max-w-[80%] data-[variant=ghost]:max-w-full group-data-[align=end]/message:self-end flex min-w-0 data-[align=end]:justify-end group-data-[align=end]/message:justify-end", props.class)} {...rest(props, "variant", "align")}>
    <div data-slot="bubble-frame" data-variant={variant} data-align={align} class={cn(bubbleVariants({ variant }), "w-auto max-w-none gap-1")}>{kids}</div>
  </div>;
}

export function BubbleContent(props, kids) {
  const attrs = {
    "data-slot": "bubble-content",
    class: cn("rounded-xl border border-transparent px-3 py-2 text-sm leading-relaxed [button,a]:outline-none [button,a]:focus-visible:border-ring [button,a]:focus-visible:ring-3 [button,a]:focus-visible:ring-ring/50 group-data-[align=end]/bubble:self-end w-fit max-w-full min-w-0 overflow-hidden wrap-break-word whitespace-normal [button]:text-left [button,a]:transition-colors", "w-auto max-w-none group-data-[variant=tinted]/bubble:bg-[color-mix(in_oklch,var(--primary)_10%,var(--background))]", props.class),
    ...rest(props, "render", "asChild"),
  };
  if (isVNode(props.render)) return renderAs(props.render, attrs, kids);
  if (on(props.asChild)) return slot(kids, attrs, "div");
  return <div {...attrs}>{kids}</div>;
}

export const bubbleReactionsVariants = cva("rounded-full ring-3 ring-card bg-muted shrink-0 gap-1 px-1.5 py-0.5 has-[button]:p-0 text-sm absolute z-10 flex w-fit items-center justify-center", {
  variants: {
    side: { top: "top-0 -translate-y-3/4", bottom: "bottom-0 translate-y-3/4" },
    align: { start: "left-3", end: "right-3" },
  },
  defaultVariants: { side: "bottom", align: "end" },
});

export function BubbleReactions(props, kids) {
  const { side = "bottom", align = "end" } = props;
  return <div data-slot="bubble-reactions" data-align={align} data-side={side}
    class={cn(bubbleReactionsVariants({ side, align }), props.class)} {...rest(props, "side", "align")}>{kids}</div>;
}
