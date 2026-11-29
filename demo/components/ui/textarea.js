// @name textarea
// @description Displays a form textarea or a component that looks like a textarea.
// Sciter: a native <textarea> (Sciter's plaintext editor: undo, selection, scrolling).
// field-sizing-content does not exist in Sciter; h-min (height: min-content) gives the same
// auto-grow, starting at min-h-16.
import { cn, rest } from "../../lib/utils.js";

export function Textarea(props) {
  return <textarea data-slot="textarea" class={cn("border-input dark:bg-input/30 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 rounded-lg border bg-transparent px-2.5 py-2 text-base transition-colors focus-visible:ring-3 aria-invalid:ring-3 md:text-sm flex field-sizing-content h-min min-h-16 w-full outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50", props.class)} {...rest(props)} />;
}
