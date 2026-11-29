// @name badge
// @description Displays a badge or a component that looks like a badge.
import { cva, rest, on } from "@/lib/utils.js";
import { slot } from "@/lib/primitives.js";

export const badgeVariants = cva(
  "cn-badge group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "cn-badge-variant-default",
        secondary: "cn-badge-variant-secondary",
        destructive: "cn-badge-variant-destructive",
        outline: "cn-badge-variant-outline",
        ghost: "cn-badge-variant-ghost",
        link: "cn-badge-variant-link",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export function Badge(props, kids) {
  const { variant = "default", asChild } = props;
  const attrs = { "data-slot": "badge", "data-variant": variant, class: badgeVariants({ variant, class: props.class }), ...rest(props, "variant", "asChild") };
  return on(asChild) ? slot(kids, attrs, "span") : <span {...attrs}>{kids}</span>;
}
