// @name kbd
// @description Used to display textual user input from keyboard.
import { cn, rest } from "../../lib/utils.js";

export function Kbd(props, kids) {
  return <kbd data-slot="kbd" class={cn("bg-muted text-muted-foreground in-data-[slot=tooltip-content]:bg-background/20 in-data-[slot=tooltip-content]:text-background dark:in-data-[slot=tooltip-content]:bg-background/10 h-5 w-fit min-w-5 gap-1 rounded-sm px-1 font-sans text-xs font-medium [&_svg:not([class*='size-'])]:size-3 pointer-events-none inline-flex items-center justify-center select-none", props.class)} {...rest(props)}>{kids}</kbd>;
}

export function KbdGroup(props, kids) {
  return <kbd data-slot="kbd-group" class={cn("gap-1 inline-flex items-center", props.class)} {...rest(props)}>{kids}</kbd>;
}
