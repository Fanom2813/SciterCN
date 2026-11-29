// @name table
// @description A responsive table component.
// @status partial
// @notes Caption is moved after the rows (Sciter ignores caption-side) and cells inherit the row border (Sciter does not paint <tr> borders).
// Sciter: native table markup inside an overflow-x container. Sciter ignores caption-side and does not
// paint borders on <tr>, so the caption is moved after the rows and cells inherit the row's bottom border.
import { cn, rest } from "../../lib/utils.js";
import { flatKids, isOf } from "../../lib/primitives.js";

export function Table(props, kids) {
  const list = flatKids(kids);
  const captions = list.filter((k) => isOf(k, TableCaption));
  return <div data-slot="table-container" class="relative w-full overflow-x-auto">
    <table data-slot="table" class={cn("w-full caption-bottom text-sm min-w-max", props.class)} {...rest(props)}>{list.filter((k) => !isOf(k, TableCaption))}{captions}</table>
  </div>;
}

export function TableHeader(props, kids) {
  return <thead data-slot="table-header" class={cn("[&_tr]:border-b", props.class)} {...rest(props)}>{kids}</thead>;
}

export function TableBody(props, kids) {
  return <tbody data-slot="table-body" class={cn("[&_tr:last-child]:border-0", props.class)} {...rest(props)}>{kids}</tbody>;
}

export function TableFooter(props, kids) {
  return <tfoot data-slot="table-footer" class={cn("bg-muted/50 border-t font-medium [&>tr]:last:border-b-0", props.class)} {...rest(props)}>{kids}</tfoot>;
}

export function TableRow(props, kids) {
  return <tr data-slot="table-row" class={cn("hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors has-aria-expanded:bg-muted/50", props.class)} {...rest(props)}>{kids}</tr>;
}

export function TableHead(props, kids) {
  return <th data-slot="table-head" class={cn("text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0 [border-bottom:inherit]", props.class)} {...rest(props)}>{kids}</th>;
}

export function TableCell(props, kids) {
  return <td data-slot="table-cell" class={cn("p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [border-bottom:inherit]", props.class)} {...rest(props)}>{kids}</td>;
}

export function TableCaption(props, kids) {
  return <caption data-slot="table-caption" class={cn("text-muted-foreground mt-4 text-sm", props.class)} {...rest(props)}>{kids}</caption>;
}
