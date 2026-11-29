// @name alert
// @description Displays a callout for user attention.
// @status partial
// @notes Laid out as a flex row (icon + a title/description column) instead of the CSS grid: Sciter grid drops the padding from auto height. The destructive description colour is re-applied on the wrapped description.
// Sciter: the shadcn alert is a CSS grid (icon column + text column), but Sciter's grid drops the
// container's padding from its auto height with box-sizing: border-box. So the alert is a flex row:
// the icon, then a flex column holding title and description (same spacing, same classes).
import { cn, cva, rest } from "@/lib/utils.js";
import { flatKids, isVNode, isOf } from "@/lib/primitives.js";
import { Icon } from "@/lib/icons.js";

export const alertVariants = cva("cn-alert group/alert relative w-full", {
  variants: {
    variant: {
      default: "cn-alert-variant-default",
      destructive: "cn-alert-variant-destructive",
    },
  },
  defaultVariants: { variant: "default" },
});

const isIcon = (k) => isVNode(k) && (k[0] === "svg" || k[0] === Icon);

export function Alert(props, kids) {
  const { variant = "default" } = props;
  const list = flatKids(kids);
  const icons = list.filter(isIcon);
  const actions = list.filter((k) => isOf(k, AlertAction));
  let body = list.filter((k) => !isIcon(k) && !isOf(k, AlertAction));
  // the destructive description colour is a direct-child selector in the styles; the wrapper breaks it
  if (icons.length && variant === "destructive") body = body.map((k) => (isOf(k, AlertDescription) ? Reactor.cloneOf(k, { class: cn("text-destructive/90", k[1]?.class) }) : k));
  return <div data-slot="alert" role="alert" data-variant={variant} class={cn(alertVariants({ variant }), icons.length ? "flex flex-row items-start gap-x-2" : "flex flex-col", props.class)} {...rest(props, "variant")}>
    {icons.length ? [...icons, <div class="flex min-w-0 flex-1 flex-col gap-0.5">{body}</div>] : body}
    {actions}
  </div>;
}

export function AlertTitle(props, kids) {
  return <div data-slot="alert-title" class={cn("cn-alert-title [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground", props.class)} {...rest(props)}>{kids}</div>;
}

export function AlertDescription(props, kids) {
  return <div data-slot="alert-description" class={cn("cn-alert-description [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground", props.class)} {...rest(props)}>{kids}</div>;
}

export function AlertAction(props, kids) {
  return <div data-slot="alert-action" class={cn("cn-alert-action", props.class)} {...rest(props)}>{kids}</div>;
}
