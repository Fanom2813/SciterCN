// @name separator
// @description Visually or semantically separates content.
import { cn, rest, on } from "../../lib/utils.js";

export function Separator(props) {
  const { orientation = "horizontal", decorative = true } = props;
  return <div data-slot="separator" role={on(decorative) ? "none" : "separator"} aria-orientation={orientation} data-orientation={orientation}
    class={cn("shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch", props.class)} {...rest(props, "orientation", "decorative")} />;
}
