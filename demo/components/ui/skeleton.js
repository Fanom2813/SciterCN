// @name skeleton
// @description Use to show a placeholder while content is loading.
import { cn, rest } from "../../lib/utils.js";

export function Skeleton(props, kids) {
  return <div data-slot="skeleton" class={cn("bg-muted rounded-md animate-pulse", props.class)} {...rest(props)}>{kids}</div>;
}
