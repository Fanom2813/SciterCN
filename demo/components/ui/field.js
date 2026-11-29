// @name field
// @description Combine labels, controls, and help text to compose accessible form fields and grouped inputs.
// @status partial
// @notes orientation="responsive" relies on @container queries, which Sciter lacks; it falls back to the window-width md: breakpoint.
// Sciter: plain layout components (fieldset/legend/div/label). FieldError accepts `errors`
// ([{ message }]) like shadcn and de-duplicates them.
import { cn, cva, rest } from "../../lib/utils.js";
import { flatKids, isOf } from "../../lib/primitives.js";
import { Label } from "./label.js";
import { Separator } from "./separator.js";

// On the web the rendered <legend> sits outside the fieldset's flex layout (no gap after it). Sciter
// lays it out as a normal child, so the legend is rendered first and the rest goes into an inner
// flex column that carries the cn-field-set classes. w-full: a Sciter <fieldset> shrinks to fit.
export function FieldSet(props, kids) {
  const list = flatKids(kids);
  const legends = list.filter((k) => isOf(k, FieldLegend));
  const others = list.filter((k) => !legends.includes(k));
  return <fieldset data-slot="field-set" class="w-full min-w-0" {...rest(props)}>
    {legends}
    <div data-slot="field-set-content" class={cn("gap-4 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3 flex flex-col", legends.length && "[&>[data-slot=field-description]:first-child]:-mt-1.5", props.class)}>{others}</div>
  </fieldset>;
}

export function FieldLegend(props, kids) {
  const { variant = "legend" } = props;
  // bg-transparent: Sciter's default <legend> style paints a window-coloured background
  return <legend data-slot="field-legend" data-variant={variant} class={cn("mb-1.5 font-medium data-[variant=label]:text-sm data-[variant=legend]:text-base", "bg-transparent", props.class)} {...rest(props, "variant")}>{kids}</legend>;
}

export function FieldGroup(props, kids) {
  return <div data-slot="field-group" class={cn("gap-5 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4 group/field-group @container/field-group flex w-full flex-col", props.class)} {...rest(props)}>{kids}</div>;
}

export const fieldVariants = cva("data-[invalid=true]:text-destructive gap-2 group/field flex w-full", {
  variants: {
    orientation: {
      vertical: "flex-col *:w-full [&.grid>*]:w-[*] [&>.sr-only]:w-auto",
      horizontal:
        "flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
      // Sciter has no container queries: the md: (window width) classes stand in for @md/field-group:.
      responsive:
        "flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px md:flex-row md:items-center md:*:w-auto md:has-[>[data-slot=field-content]]:items-start md:*:data-[slot=field-label]:flex-auto",
    },
  },
  defaultVariants: { orientation: "vertical" },
});

// [.grid>&]:w-[*]: in Sciter, width:100% inside a grid cell resolves against the whole grid; * fills the cell.
export function Field(props, kids) {
  const { orientation = "vertical" } = props;
  return <div role="group" data-slot="field" data-orientation={orientation} class={cn(fieldVariants({ orientation }), "[.grid>&]:w-[*]", props.class)} {...rest(props, "orientation")}>{kids}</div>;
}

export function FieldContent(props, kids) {
  return <div data-slot="field-content" class={cn("gap-0.5 group/field-content flex flex-1 flex-col leading-snug", props.class)} {...rest(props)}>{kids}</div>;
}

export function FieldLabel(props, kids) {
  return <Label data-slot="field-label" class={cn(
    "has-data-checked:bg-primary/5 has-data-checked:border-primary/30 dark:has-data-checked:border-primary/20 dark:has-data-checked:bg-primary/10 gap-2 leading-snug group-data-[disabled=true]/field:opacity-50 has-[>[data-slot=field]]:rounded-lg has-[>[data-slot=field]]:border has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:bg-muted/50 has-[>[data-slot=field]]:has-[:focus-visible]:border-ring has-[>[data-slot=field]]:has-[:focus-visible]:ring-ring/50 has-[>[data-slot=field]]:has-[:focus-visible]:ring-3 *:data-[slot=field]:p-2.5 group/field-label peer/field-label flex w-fit",
    "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col",
    props.class
  )} {...rest(props)}>{kids}</Label>;
}

export function FieldTitle(props, kids) {
  return <div data-slot="field-label" class={cn("gap-2 leading-snug text-sm font-medium group-data-[disabled=true]/field:opacity-50 flex w-fit items-center", props.class)} {...rest(props)}>{kids}</div>;
}

export function FieldDescription(props, kids) {
  return <p data-slot="field-description" class={cn(
    "text-muted-foreground text-left text-sm [[data-variant=legend]+&]:-mt-1.5 leading-normal font-normal group-has-data-horizontal/field:text-balance",
    "last:mt-0 nth-last-2:-mt-1",
    "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
    props.class
  )} {...rest(props)}>{kids}</p>;
}

export function FieldSeparator(props, kids) {
  const content = flatKids(kids).filter((k) => !(typeof k === "string" && !k.trim()));
  return <div data-slot="field-separator" data-content={content.length ? "true" : "false"} class={cn("-my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2 relative", props.class)} {...rest(props)}>
    {/* inset-x-0 (not inset-0): Sciter stretches an absolute box with top+bottom even when it has a height */}
    <Separator class="absolute inset-x-0 top-1/2" />
    {content.length ? <span class="text-muted-foreground px-2 relative mx-auto block w-fit bg-background" data-slot="field-separator-content">{kids}</span> : null}
  </div>;
}

/** <FieldError errors={[{ message: "Required" }]} /> or <FieldError>text</FieldError>. Renders nothing when empty. */
export function FieldError(props, kids) {
  let content = flatKids(kids).filter((k) => !(typeof k === "string" && !k.trim()));
  if (!content.length) {
    const errors = (props.errors || []).filter((e) => e?.message);
    const unique = [...new Map(errors.map((e) => [e.message, e])).values()];
    if (!unique.length) return null;
    content = unique.length === 1 ? unique[0].message
      : <ul class="ml-4 flex list-disc flex-col gap-1">{unique.map((e) => <li>{e.message}</li>)}</ul>;
  }
  return <div role="alert" data-slot="field-error" class={cn("text-destructive text-sm font-normal", props.class)} {...rest(props, "errors")}>{content}</div>;
}
