// @name table
// @description A responsive table component.
// @status partial
// @notes Caption is moved after the rows (Sciter ignores caption-side) and cells inherit the row border (Sciter does not paint <tr> borders).
// Sciter: native table markup inside an overflow-x container. Sciter ignores caption-side and does not
// paint borders on <tr>, so the caption is moved after the rows and cells inherit the row's bottom border.
import { cn, rest } from "@/lib/utils.js";
import { flatKids, isOf } from "@/lib/primitives.js";

export function Table(props, kids) {
  const list = flatKids(kids);
  const captions = list.filter((k) => isOf(k, TableCaption));
  return <div data-slot="table-container" class="cn-table-container">
    <table data-slot="table" class={cn("cn-table min-w-max", props.class)} {...rest(props)}>{list.filter((k) => !isOf(k, TableCaption))}{captions}</table>
  </div>;
}

export function TableHeader(props, kids) {
  return <thead data-slot="table-header" class={cn("cn-table-header", props.class)} {...rest(props)}>{kids}</thead>;
}

export function TableBody(props, kids) {
  return <tbody data-slot="table-body" class={cn("cn-table-body", props.class)} {...rest(props)}>{kids}</tbody>;
}

export function TableFooter(props, kids) {
  return <tfoot data-slot="table-footer" class={cn("cn-table-footer", props.class)} {...rest(props)}>{kids}</tfoot>;
}

export function TableRow(props, kids) {
  return <tr data-slot="table-row" class={cn("cn-table-row has-aria-expanded:bg-muted/50", props.class)} {...rest(props)}>{kids}</tr>;
}

export function TableHead(props, kids) {
  return <th data-slot="table-head" class={cn("cn-table-head [border-bottom:inherit]", props.class)} {...rest(props)}>{kids}</th>;
}

export function TableCell(props, kids) {
  return <td data-slot="table-cell" class={cn("cn-table-cell [border-bottom:inherit]", props.class)} {...rest(props)}>{kids}</td>;
}

export function TableCaption(props, kids) {
  return <caption data-slot="table-caption" class={cn("cn-table-caption", props.class)} {...rest(props)}>{kids}</caption>;
}
