// @name input
// @description Displays a form input field or a component that looks like an input field.
// Sciter: a native <input> (type defaults to "text"); Sciter also offers number, integer, decimal,
// date, time, password, masked and search types with built-in behaviour.
import { cn, rest } from "@/lib/utils.js";

// Sciter has no email/tel/url input types (such an input can't be typed into): they become text.
const TEXT_LIKE = { email: "text", tel: "text", url: "text" };

export function Input(props) {
  const type = TEXT_LIKE[props.type] || props.type || "text";
  return <input type={type} data-slot="input" class={cn("cn-input w-full min-w-0 outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50", props.class)} {...rest(props, "type")} />;
}
