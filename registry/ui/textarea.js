// @name textarea
// @description Displays a form textarea or a component that looks like a textarea.
// Sciter: a native <textarea> (Sciter's plaintext editor: undo, selection, scrolling).
// field-sizing-content does not exist in Sciter; h-min (height: min-content) gives the same
// auto-grow, starting at min-h-16.
import { cn, rest } from "@/lib/utils.js";

export function Textarea(props) {
  return <textarea data-slot="textarea" class={cn("cn-textarea flex field-sizing-content h-min min-h-16 w-full outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50", props.class)} {...rest(props)} />;
}
