// @name label
// @description Renders an accessible label associated with controls.
// Sciter: a native <label>; `for` focuses / toggles the control like on the web.
import { cn, rest } from "../../lib/utils.js";

export function Label(props, kids) {
  return <label data-slot="label" class={cn("gap-2 text-sm leading-none font-medium group-data-[disabled=true]:opacity-50 peer-disabled:opacity-50 flex items-center select-none group-data-[disabled=true]:pointer-events-none peer-disabled:cursor-not-allowed", props.class)} {...rest(props)}>{kids}</label>;
}
