// @name button-group
// @description A container that groups related buttons together with consistent styling.
// @status partial
// @notes Vertical groups align children to start (SciterWind turns items-stretch in a column into width:* which overrides button widths).
import { cn, cva, rest, on } from "@/lib/utils.js";
import { slot } from "@/lib/primitives.js";
import { Separator } from "@/components/ui/separator.js";

export const buttonGroupVariants = cva(
  "cn-button-group flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal:
          "cn-button-group-orientation-horizontal *:data-slot:rounded-r-none [&>[data-slot]~[data-slot]]:rounded-l-none [&>[data-slot]~[data-slot]]:border-l-0",
        vertical:
          "cn-button-group-orientation-vertical flex-col *:data-slot:rounded-b-none [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]~[data-slot]]:border-t-0",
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
  const attrs = { "data-slot": "button-group-text", class: cn("cn-button-group-text flex items-center [&_svg]:pointer-events-none", props.class), ...rest(props, "asChild") };
  return on(props.asChild) ? slot(kids, attrs, "div") : <div {...attrs}>{kids}</div>;
}

export function ButtonGroupSeparator(props) {
  const { orientation = "vertical" } = props;
  return <Separator data-slot="button-group-separator" orientation={orientation} {...rest(props, "orientation")}
    class={cn("cn-button-group-separator relative self-stretch data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto", props.class)} />;
}
