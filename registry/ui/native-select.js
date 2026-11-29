// @name native-select
// @description Displays a native select element styled like the rest of the inputs.
// Sciter: a native <select> (Sciter's dropdown select: popup list, keyboard, type-ahead) inside the
// shadcn wrapper with the chevron icon. Sciter's own arrow button is collapsed ([&>button]:w-0) and
// options keep string values (as="string"), like the web. In the default w-fit wrapper the select
// uses its intrinsic width ([.w-fit>&]:w-auto): Sciter collapses a w-full child of a w-fit box to 0.
// Inside a Field (a column that stretches the wrapper) the select fills the wrapper again.
import { cn, rest } from "@/lib/utils.js";
import { Icon } from "@/lib/icons.js";

export function NativeSelect(props, kids) {
  const { size = "default", id } = props;
  delete props.id; // Reactor copies a function component's `id` onto its root: keep it on the <select> only
  return <div class={cn("cn-native-select-wrapper group/native-select relative w-fit has-[select:disabled]:opacity-50", props.class)} data-slot="native-select-wrapper" data-size={size}>
    <select data-slot="native-select" data-size={size} class="cn-native-select outline-none owns-popup:border-ring owns-popup:ring-3 owns-popup:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed [&>button]:w-0! [&>caption]:px-0! [.w-fit>&]:w-auto [[data-slot=field]>.w-fit>&]:w-full" as="string" id={id} {...rest(props, "size")}>{kids}</select>
    <Icon name="chevron-down" class="cn-native-select-icon pointer-events-none absolute select-none" aria-hidden="true" data-slot="native-select-icon" />
  </div>;
}

export function NativeSelectOption(props, kids) {
  return <option data-slot="native-select-option" class={cn("bg-[Canvas] text-[CanvasText]", props.class)} {...rest(props)}>{kids}</option>;
}

export function NativeSelectOptGroup(props, kids) {
  return <optgroup data-slot="native-select-optgroup" class={cn("bg-[Canvas] text-[CanvasText]", props.class)} {...rest(props)}>{kids}</optgroup>;
}
