// @name item
// @description A versatile component that you can use to display any content.
// Sciter: `asChild` renders the single child element (e.g. an <a>) with the item classes, like
// Base UI's `render` prop.
import { cn, cva, rest, on } from "../../lib/utils.js";
import { slot } from "../../lib/primitives.js";
import { Separator } from "./separator.js";

export function ItemGroup(props, kids) {
  return <div role="list" data-slot="item-group" class={cn("gap-4 has-data-[size=sm]:gap-2.5 has-data-[size=xs]:gap-2 group/item-group flex w-full flex-col", props.class)} {...rest(props)}>{kids}</div>;
}

export function ItemSeparator(props) {
  return <Separator data-slot="item-separator" orientation="horizontal" {...rest(props)} class={cn("my-2", props.class)} />;
}

export const itemVariants = cva(
  "[a]:hover:bg-muted rounded-lg border text-sm group/item flex w-full flex-wrap items-center transition-colors duration-100 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [a]:transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent",
        outline: "border-border",
        muted: "bg-muted/50 border-transparent",
      },
      size: {
        default: "gap-2.5 px-3 py-2.5",
        sm: "gap-2.5 px-3 py-2.5",
        xs: "gap-2 px-2.5 py-2 in-data-[slot=dropdown-menu-content]:p-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export function Item(props, kids) {
  const { variant = "default", size = "default" } = props;
  const attrs = { "data-slot": "item", "data-variant": variant, "data-size": size, class: itemVariants({ variant, size, class: props.class }), ...rest(props, "variant", "size", "asChild") };
  return on(props.asChild) ? slot(kids, attrs, "div") : <div {...attrs}>{kids}</div>;
}

export const itemMediaVariants = cva(
  "gap-2 group-has-data-[slot=item-description]/item:translate-y-0.5 group-has-data-[slot=item-description]/item:self-start flex shrink-0 items-center justify-center [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "[&_svg:not([class*='size-'])]:size-4",
        image: "size-10 overflow-hidden rounded-sm group-data-[size=sm]/item:size-8 group-data-[size=xs]/item:size-6 [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export function ItemMedia(props, kids) {
  const { variant = "default" } = props;
  return <div data-slot="item-media" data-variant={variant} class={itemMediaVariants({ variant, class: props.class })} {...rest(props, "variant")}>{kids}</div>;
}

export function ItemContent(props, kids) {
  return <div data-slot="item-content" class={cn("gap-1 group-data-[size=xs]/item:gap-0 flex flex-1 flex-col w-[*] [&+[data-slot=item-content]]:flex-none [&+[data-slot=item-content]]:w-auto", props.class)} {...rest(props)}>{kids}</div>;
}

export function ItemTitle(props, kids) {
  return <div data-slot="item-title" class={cn("gap-2 text-sm leading-snug font-medium underline-offset-4 line-clamp-1 flex w-fit items-center", props.class)} {...rest(props)}>{kids}</div>;
}

export function ItemDescription(props, kids) {
  return <p data-slot="item-description" class={cn("text-muted-foreground text-left text-sm leading-normal group-data-[size=xs]/item:text-xs line-clamp-2 font-normal [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary", props.class)} {...rest(props)}>{kids}</p>;
}

export function ItemActions(props, kids) {
  return <div data-slot="item-actions" class={cn("gap-2 flex items-center", props.class)} {...rest(props)}>{kids}</div>;
}

export function ItemHeader(props, kids) {
  return <div data-slot="item-header" class={cn("gap-2 flex basis-full items-center justify-between", props.class)} {...rest(props)}>{kids}</div>;
}

export function ItemFooter(props, kids) {
  return <div data-slot="item-footer" class={cn("gap-2 flex basis-full items-center justify-between", props.class)} {...rest(props)}>{kids}</div>;
}
