// @name item
// @description A versatile component that you can use to display any content.
// Sciter: `asChild` renders the single child element (e.g. an <a>) with the item classes, like
// Base UI's `render` prop.
import { cn, cva, rest, on } from "@/lib/utils.js";
import { slot } from "@/lib/primitives.js";
import { Separator } from "@/components/ui/separator.js";

export function ItemGroup(props, kids) {
  return <div role="list" data-slot="item-group" class={cn("cn-item-group group/item-group flex w-full flex-col", props.class)} {...rest(props)}>{kids}</div>;
}

export function ItemSeparator(props) {
  return <Separator data-slot="item-separator" orientation="horizontal" {...rest(props)} class={cn("cn-item-separator", props.class)} />;
}

export const itemVariants = cva(
  "cn-item group/item flex w-full flex-wrap items-center transition-colors duration-100 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [a]:transition-colors",
  {
    variants: {
      variant: {
        default: "cn-item-variant-default",
        outline: "cn-item-variant-outline",
        muted: "cn-item-variant-muted",
      },
      size: {
        default: "cn-item-size-default",
        sm: "cn-item-size-sm",
        xs: "cn-item-size-xs",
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
  "cn-item-media flex shrink-0 items-center justify-center [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "cn-item-media-variant-default",
        icon: "cn-item-media-variant-icon",
        image: "cn-item-media-variant-image",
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
  return <div data-slot="item-content" class={cn("cn-item-content flex flex-1 flex-col w-[*] [&+[data-slot=item-content]]:flex-none [&+[data-slot=item-content]]:w-auto", props.class)} {...rest(props)}>{kids}</div>;
}

export function ItemTitle(props, kids) {
  return <div data-slot="item-title" class={cn("cn-item-title line-clamp-1 flex w-fit items-center", props.class)} {...rest(props)}>{kids}</div>;
}

export function ItemDescription(props, kids) {
  return <p data-slot="item-description" class={cn("cn-item-description line-clamp-2 font-normal [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary", props.class)} {...rest(props)}>{kids}</p>;
}

export function ItemActions(props, kids) {
  return <div data-slot="item-actions" class={cn("cn-item-actions flex items-center", props.class)} {...rest(props)}>{kids}</div>;
}

export function ItemHeader(props, kids) {
  return <div data-slot="item-header" class={cn("cn-item-header flex basis-full items-center justify-between", props.class)} {...rest(props)}>{kids}</div>;
}

export function ItemFooter(props, kids) {
  return <div data-slot="item-footer" class={cn("cn-item-footer flex basis-full items-center justify-between", props.class)} {...rest(props)}>{kids}</div>;
}
