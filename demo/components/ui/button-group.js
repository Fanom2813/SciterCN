// @name button-group
// @description A container that groups related buttons together with consistent styling.
// @status partial
// @notes Vertical groups align children to start (SciterWind turns items-stretch in a column into width:* which overrides button widths).
import { cn, cva, rest, on } from "../../lib/utils.js";
import { slot } from "../../lib/primitives.js";
import { Separator } from "./separator.js";

export const buttonGroupVariants = cva(
  "has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-lg flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal:
          "[&>[data-slot]:not(:has(~[data-slot]))]:rounded-r-lg! *:data-slot:rounded-r-none [&>[data-slot]~[data-slot]]:rounded-l-none [&>[data-slot]~[data-slot]]:border-l-0",
        vertical:
          "[&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-lg! flex-col *:data-slot:rounded-b-none [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]~[data-slot]]:border-t-0",
      },
    },
    defaultVariants: { orientation: "horizontal" },
  }
);

// Sciter: SciterWind turns items-stretch in a column into `width: *` on every child, which overrides
// the buttons' own widths (size-8 …) inside a w-fit group; vertical groups align to start instead.
export function ButtonGroup(props, kids) {
  const { orientation = "horizontal" } = props;
  return <div role="group" data-slot="button-group" data-orientation={orientation} class={cn(buttonGroupVariants({ orientation }), orientation === "vertical" && "items-start", props.class)} {...rest(props, "orientation")}>{kids}</div>;
}

export function ButtonGroupText(props, kids) {
  const attrs = { "data-slot": "button-group-text", class: cn("bg-muted gap-2 rounded-lg border px-2.5 text-sm font-medium [&_svg:not([class*='size-'])]:size-4 flex items-center [&_svg]:pointer-events-none", props.class), ...rest(props, "asChild") };
  return on(props.asChild) ? slot(kids, attrs, "div") : <div {...attrs}>{kids}</div>;
}

export function ButtonGroupSeparator(props) {
  const { orientation = "vertical" } = props;
  return <Separator data-slot="button-group-separator" orientation={orientation} {...rest(props, "orientation")}
    class={cn("bg-input relative self-stretch data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto", props.class)} />;
}
