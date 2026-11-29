// @name empty
// @description Use the Empty component to display an empty state.
import { cn, cva, rest } from "@/lib/utils.js";

export function Empty(props, kids) {
  return <div data-slot="empty" class={cn("cn-empty flex w-full min-w-0 flex-1 flex-col items-center justify-center text-center text-balance", props.class)} {...rest(props)}>{kids}</div>;
}

export function EmptyHeader(props, kids) {
  return <div data-slot="empty-header" class={cn("cn-empty-header flex max-w-sm flex-col items-center", props.class)} {...rest(props)}>{kids}</div>;
}

export const emptyMediaVariants = cva(
  "cn-empty-media flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "cn-empty-media-default",
        icon: "cn-empty-media-icon",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export function EmptyMedia(props, kids) {
  const { variant = "default" } = props;
  return <div data-slot="empty-icon" data-variant={variant} class={emptyMediaVariants({ variant, class: props.class })} {...rest(props, "variant")}>{kids}</div>;
}

export function EmptyTitle(props, kids) {
  return <div data-slot="empty-title" class={cn("cn-empty-title cn-font-heading", props.class)} {...rest(props)}>{kids}</div>;
}

export function EmptyDescription(props, kids) {
  return <div data-slot="empty-description" class={cn("cn-empty-description text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary", props.class)} {...rest(props)}>{kids}</div>;
}

export function EmptyContent(props, kids) {
  return <div data-slot="empty-content" class={cn("cn-empty-content flex w-full max-w-sm min-w-0 flex-col items-center text-balance", props.class)} {...rest(props)}>{kids}</div>;
}
