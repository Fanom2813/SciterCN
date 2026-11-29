// @name empty
// @description Use the Empty component to display an empty state.
import { cn, cva, rest } from "../../lib/utils.js";

export function Empty(props, kids) {
  return <div data-slot="empty" class={cn("gap-4 rounded-xl border-dashed p-6 flex w-full min-w-0 flex-1 flex-col items-center justify-center text-center text-balance", props.class)} {...rest(props)}>{kids}</div>;
}

export function EmptyHeader(props, kids) {
  return <div data-slot="empty-header" class={cn("gap-2 flex max-w-sm flex-col items-center", props.class)} {...rest(props)}>{kids}</div>;
}

export const emptyMediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "bg-muted text-foreground flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg:not([class*='size-'])]:size-4",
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
  return <div data-slot="empty-title" class={cn("text-sm font-medium tracking-tight cn-font-heading", props.class)} {...rest(props)}>{kids}</div>;
}

export function EmptyDescription(props, kids) {
  return <div data-slot="empty-description" class={cn("text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary", props.class)} {...rest(props)}>{kids}</div>;
}

export function EmptyContent(props, kids) {
  return <div data-slot="empty-content" class={cn("gap-2.5 text-sm flex w-full max-w-sm min-w-0 flex-col items-center text-balance", props.class)} {...rest(props)}>{kids}</div>;
}
