// @name kbd
// @description Used to display textual user input from keyboard.
import { cn, rest } from "@/lib/utils.js";

export function Kbd(props, kids) {
  return <kbd data-slot="kbd" class={cn("cn-kbd pointer-events-none inline-flex items-center justify-center select-none", props.class)} {...rest(props)}>{kids}</kbd>;
}

export function KbdGroup(props, kids) {
  return <kbd data-slot="kbd-group" class={cn("cn-kbd-group inline-flex items-center", props.class)} {...rest(props)}>{kids}</kbd>;
}
