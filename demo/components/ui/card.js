// @name card
// @description Displays a card with header, content, and footer.
// Sciter: min-h-max keeps the card from collapsing: shadcn cards are overflow-hidden, and Sciter
// shrinks an overflow-hidden flex/grid item to its minimum height.
import { cn, rest } from "../../lib/utils.js";

export function Card(props, kids) {
  const { size = "default" } = props;
  return <div data-slot="card" data-size={size} class={cn("ring-foreground/10 bg-card text-card-foreground gap-(--card-spacing) overflow-hidden rounded-xl py-(--card-spacing) text-sm ring-1 [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl group/card flex flex-col min-h-max", props.class)} {...rest(props, "size")}>{kids}</div>;
}

export function CardHeader(props, kids) {
  return <div data-slot="card-header" class={cn("gap-1 rounded-t-xl px-(--card-spacing) [.border-b]:pb-(--card-spacing) group/card-header grid items-start has-data-[slot=card-action]:grid-cols-[1fr_auto]", props.class)} {...rest(props)}>{kids}</div>;
}

export function CardTitle(props, kids) {
  return <div data-slot="card-title" class={cn("text-base leading-snug font-medium group-data-[size=sm]/card:text-sm cn-font-heading", props.class)} {...rest(props)}>{kids}</div>;
}

export function CardDescription(props, kids) {
  return <div data-slot="card-description" class={cn("text-muted-foreground text-sm", props.class)} {...rest(props)}>{kids}</div>;
}

export function CardAction(props, kids) {
  return <div data-slot="card-action" class={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", props.class)} {...rest(props)}>{kids}</div>;
}

export function CardContent(props, kids) {
  return <div data-slot="card-content" class={cn("px-(--card-spacing)", props.class)} {...rest(props)}>{kids}</div>;
}

export function CardFooter(props, kids) {
  return <div data-slot="card-footer" class={cn("bg-muted/50 rounded-b-xl border-t p-(--card-spacing) flex items-center", props.class)} {...rest(props)}>{kids}</div>;
}
