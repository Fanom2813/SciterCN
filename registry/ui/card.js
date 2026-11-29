// @name card
// @description Displays a card with header, content, and footer.
// Sciter: min-h-max keeps the card from collapsing: shadcn cards are overflow-hidden, and Sciter
// shrinks an overflow-hidden flex/grid item to its minimum height.
import { cn, rest } from "@/lib/utils.js";

export function Card(props, kids) {
  const { size = "default" } = props;
  return <div data-slot="card" data-size={size} class={cn("cn-card group/card flex flex-col min-h-max", props.class)} {...rest(props, "size")}>{kids}</div>;
}

export function CardHeader(props, kids) {
  return <div data-slot="card-header" class={cn("cn-card-header group/card-header grid items-start has-data-[slot=card-action]:grid-cols-[1fr_auto]", props.class)} {...rest(props)}>{kids}</div>;
}

export function CardTitle(props, kids) {
  return <div data-slot="card-title" class={cn("cn-card-title cn-font-heading", props.class)} {...rest(props)}>{kids}</div>;
}

export function CardDescription(props, kids) {
  return <div data-slot="card-description" class={cn("cn-card-description", props.class)} {...rest(props)}>{kids}</div>;
}

export function CardAction(props, kids) {
  return <div data-slot="card-action" class={cn("cn-card-action col-start-2 row-span-2 row-start-1 self-start justify-self-end", props.class)} {...rest(props)}>{kids}</div>;
}

export function CardContent(props, kids) {
  return <div data-slot="card-content" class={cn("cn-card-content", props.class)} {...rest(props)}>{kids}</div>;
}

export function CardFooter(props, kids) {
  return <div data-slot="card-footer" class={cn("cn-card-footer flex items-center", props.class)} {...rest(props)}>{kids}</div>;
}
