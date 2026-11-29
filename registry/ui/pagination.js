// @name pagination
// @description Pagination with page navigation, next and previous links.
// Sciter: PaginationLink is a Button rendered as an <a> (asChild); isActive switches it to outline.
import { cn, rest, on } from "@/lib/utils.js";
import { Icon } from "@/lib/icons.js";
import { Button } from "@/components/ui/button.js";

export function Pagination(props, kids) {
  return <nav role="navigation" aria-label="pagination" data-slot="pagination" class={cn("cn-pagination mx-auto flex w-full justify-center", props.class)} {...rest(props)}>{kids}</nav>;
}

export function PaginationContent(props, kids) {
  return <ul data-slot="pagination-content" class={cn("cn-pagination-content flex items-center", props.class)} {...rest(props)}>{kids}</ul>;
}

export function PaginationItem(props, kids) {
  return <li data-slot="pagination-item" {...rest(props)} class={props.class}>{kids}</li>;
}

export function PaginationLink(props, kids) {
  const active = on(props.isActive);
  const { size = "icon" } = props;
  return <Button asChild variant={active ? "outline" : "ghost"} size={size} class={cn("cn-pagination-link", props.class)}>
    <a aria-current={active ? "page" : undefined} data-slot="pagination-link" data-active={active ? "" : undefined} {...rest(props, "isActive", "size")}>{kids}</a>
  </Button>;
}

export function PaginationPrevious(props) {
  const { text = "Previous" } = props;
  return <PaginationLink aria-label="Go to previous page" size="default" {...rest(props, "text")} class={cn("cn-pagination-previous", props.class)}>
    <Icon name="chevron-left" data-icon="inline-start" class="cn-rtl-flip" />
    <span class="cn-pagination-previous-text hidden sm:block">{text}</span>
  </PaginationLink>;
}

export function PaginationNext(props) {
  const { text = "Next" } = props;
  return <PaginationLink aria-label="Go to next page" size="default" {...rest(props, "text")} class={cn("cn-pagination-next", props.class)}>
    <span class="cn-pagination-next-text hidden sm:block">{text}</span>
    <Icon name="chevron-right" data-icon="inline-end" class="cn-rtl-flip" />
  </PaginationLink>;
}

export function PaginationEllipsis(props) {
  return <span aria-hidden="true" data-slot="pagination-ellipsis" class={cn("cn-pagination-ellipsis flex items-center justify-center", props.class)} {...rest(props)}>
    <Icon name="ellipsis" />
    <span class="sr-only">More pages</span>
  </span>;
}
