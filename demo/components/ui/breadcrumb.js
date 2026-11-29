// @name breadcrumb
// @description Displays the path to the current resource using a hierarchy of links.
// Sciter: BreadcrumbLink renders an <a>; `asChild` puts the link classes on its single child instead.
import { cn, rest, on } from "../../lib/utils.js";
import { slot } from "../../lib/primitives.js";
import { Icon } from "../../lib/icons.js";

export function Breadcrumb(props, kids) {
  return <nav aria-label="breadcrumb" data-slot="breadcrumb" class={cn("", props.class)} {...rest(props)}>{kids}</nav>;
}

export function BreadcrumbList(props, kids) {
  return <ol data-slot="breadcrumb-list" class={cn("text-muted-foreground gap-1.5 text-sm flex flex-wrap items-center wrap-break-word", props.class)} {...rest(props)}>{kids}</ol>;
}

export function BreadcrumbItem(props, kids) {
  return <li data-slot="breadcrumb-item" class={cn("gap-1 inline-flex items-center", props.class)} {...rest(props)}>{kids}</li>;
}

export function BreadcrumbLink(props, kids) {
  const attrs = { "data-slot": "breadcrumb-link", class: cn("hover:text-foreground transition-colors", props.class), ...rest(props, "asChild") };
  return on(props.asChild) ? slot(kids, attrs, "a") : <a {...attrs}>{kids}</a>;
}

export function BreadcrumbPage(props, kids) {
  return <span data-slot="breadcrumb-page" role="link" aria-disabled="true" aria-current="page" class={cn("text-foreground font-normal", props.class)} {...rest(props)}>{kids}</span>;
}

export function BreadcrumbSeparator(props, kids) {
  const has = kids && kids.length;
  return <li data-slot="breadcrumb-separator" role="presentation" aria-hidden="true" class={cn("[&>svg]:size-3.5", props.class)} {...rest(props)}>
    {has ? kids : <Icon name="chevron-right" class="cn-rtl-flip" />}
  </li>;
}

export function BreadcrumbEllipsis(props) {
  return <span data-slot="breadcrumb-ellipsis" role="presentation" aria-hidden="true" class={cn("size-5 [&>svg]:size-4 flex items-center justify-center", props.class)} {...rest(props)}>
    <Icon name="ellipsis" />
    <span class="sr-only">More</span>
  </span>;
}
