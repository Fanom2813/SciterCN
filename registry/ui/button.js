// @name button
// @description Displays a button or a component that looks like a button.
// Sciter: a native <button> (focusable, Enter/Space activate). `asChild` renders the single child
// element with the button classes instead (e.g. a link).
import { cva, rest, on } from "@/lib/utils.js";
import { slot } from "@/lib/primitives.js";

export const buttonVariants = cva(
  "cn-button group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "cn-button-variant-default",
        outline: "cn-button-variant-outline",
        secondary: "cn-button-variant-secondary",
        ghost: "cn-button-variant-ghost",
        destructive: "cn-button-variant-destructive",
        link: "cn-button-variant-link",
      },
      size: {
        default: "cn-button-size-default",
        xs: "cn-button-size-xs",
        sm: "cn-button-size-sm",
        lg: "cn-button-size-lg",
        icon: "cn-button-size-icon",
        "icon-xs": "cn-button-size-icon-xs",
        "icon-sm": "cn-button-size-icon-sm",
        "icon-lg": "cn-button-size-icon-lg",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export function Button(props, kids) {
  const { variant = "default", size = "default", asChild } = props;
  const attrs = {
    "data-slot": "button",
    "data-variant": variant,
    "data-size": size,
    class: buttonVariants({ variant, size, class: props.class }),
    ...rest(props, "variant", "size", "asChild"),
  };
  if (on(asChild)) return slot(kids, attrs, "button");
  return <button {...attrs}>{kids}</button>;
}
