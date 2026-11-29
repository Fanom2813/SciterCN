// @name input
// @description Displays a form input field or a component that looks like an input field.
// Sciter: a native <input> (type defaults to "text"); Sciter also offers number, integer, decimal,
// date, time, password, masked and search types with built-in behaviour.
import { cn, rest } from "../../lib/utils.js";

// Sciter has no email/tel/url input types (such an input can't be typed into): they become text.
const TEXT_LIKE = { email: "text", tel: "text", url: "text" };

export function Input(props) {
  const type = TEXT_LIKE[props.type] || props.type || "text";
  return <input type={type} data-slot="input" class={cn("dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 h-8 rounded-lg border bg-transparent px-2.5 py-1 text-base transition-colors file:h-6 file:text-sm file:font-medium focus-visible:ring-3 aria-invalid:ring-3 md:text-sm w-full min-w-0 outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50", props.class)} {...rest(props, "type")} />;
}
