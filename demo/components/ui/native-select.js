// @name native-select
// @description Displays a native select element styled like the rest of the inputs.
// Sciter: a native <select> (Sciter's dropdown select: popup list, keyboard, type-ahead) inside the
// shadcn wrapper with the chevron icon. Sciter's own arrow button is collapsed ([&>button]:w-0) and
// options keep string values (as="string"), like the web. In the default w-fit wrapper the select
// uses its intrinsic width ([.w-fit>&]:w-auto): Sciter collapses a w-full child of a w-fit box to 0.
// Inside a Field (a column that stretches the wrapper) the select fills the wrapper again.
import { cn, rest } from "../../lib/utils.js";
import { Icon } from "../../lib/icons.js";

export function NativeSelect(props, kids) {
  const { size = "default", id } = props;
  delete props.id; // Reactor copies a function component's `id` onto its root: keep it on the <select> only
  return <div class={cn("group/native-select relative w-fit has-[select:disabled]:opacity-50", props.class)} data-slot="native-select-wrapper" data-size={size}>
    <select data-slot="native-select" data-size={size} class="border-input placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 dark:hover:bg-input/50 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 h-8 w-full min-w-0 appearance-none rounded-lg border bg-transparent py-1 pr-8 pl-2.5 text-sm transition-colors select-none focus-visible:ring-3 aria-invalid:ring-3 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] data-[size=sm]:py-0.5 outline-none owns-popup:border-ring owns-popup:ring-3 owns-popup:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed [&>button]:w-0! [&>caption]:px-0! [.w-fit>&]:w-auto [[data-slot=field]>.w-fit>&]:w-full" as="string" id={id} {...rest(props, "size")}>{kids}</select>
    <Icon name="chevron-down" class="text-muted-foreground top-1/2 right-2.5 size-4 -translate-y-1/2 pointer-events-none absolute select-none" aria-hidden="true" data-slot="native-select-icon" />
  </div>;
}

export function NativeSelectOption(props, kids) {
  return <option data-slot="native-select-option" class={cn("bg-[Canvas] text-[CanvasText]", props.class)} {...rest(props)}>{kids}</option>;
}

export function NativeSelectOptGroup(props, kids) {
  return <optgroup data-slot="native-select-optgroup" class={cn("bg-[Canvas] text-[CanvasText]", props.class)} {...rest(props)}>{kids}</optgroup>;
}
