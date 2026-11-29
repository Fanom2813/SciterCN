// @name input-group
// @description Display additional information or actions to an input or textarea.
// Sciter: Sciter has no CSS `order`, so InputGroup moves inline-start / block-start addons before the
// control and inline-end / block-end ones after it (the order-first / order-last classes stay for
// parity). Clicking an addon (outside its buttons) focuses the control.
import { cn, cva, rest } from "@/lib/utils.js";
import { flatKids, isOf } from "@/lib/primitives.js";
import { Button } from "@/components/ui/button.js";
import { Input } from "@/components/ui/input.js";
import { Textarea } from "@/components/ui/textarea.js";

const RANK = { "inline-start": 0, "block-start": 0, "inline-end": 2, "block-end": 2 };

export function InputGroup(props, kids) {
  const list = flatKids(kids);
  const rank = (k) => (isOf(k, InputGroupAddon) ? RANK[k[1]?.align || "inline-start"] ?? 1 : 1);
  const ordered = list.map((k, i) => [k, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((x) => x[0]);
  return <div data-slot="input-group" role="group" class={cn(
    "group/input-group cn-input-group relative flex w-full min-w-0 items-center outline-none has-[>textarea]:h-auto",
    props.class
  )} {...rest(props)}>{ordered}</div>;
}

export const inputGroupAddonVariants = cva(
  "cn-input-group-addon flex cursor-text items-center justify-center select-none",
  {
    variants: {
      align: {
        "inline-start": "cn-input-group-addon-align-inline-start order-first",
        "inline-end": "cn-input-group-addon-align-inline-end order-last",
        "block-start": "cn-input-group-addon-align-block-start order-first w-full justify-start",
        "block-end": "cn-input-group-addon-align-block-end order-last w-full justify-start",
      },
    },
    defaultVariants: { align: "inline-start" },
  }
);

function focusControl(evt) {
  if (evt.target?.closest?.("button")) return;
  const group = evt.currentTarget?.closest?.("[data-slot=input-group]") || evt.target?.closest?.("[data-slot=input-group]");
  group?.$("input, textarea")?.focus();
}

export function InputGroupAddon(props, kids) {
  const { align = "inline-start" } = props;
  return <div role="group" data-slot="input-group-addon" data-align={align} class={cn(inputGroupAddonVariants({ align }), props.class)}
    onclick={focusControl} {...rest(props, "align")}>{kids}</div>;
}

export const inputGroupButtonVariants = cva("cn-input-group-button flex items-center shadow-none", {
  variants: {
    size: {
      xs: "cn-input-group-button-size-xs",
      sm: "cn-input-group-button-size-sm",
      "icon-xs": "cn-input-group-button-size-icon-xs",
      "icon-sm": "cn-input-group-button-size-icon-sm",
    },
  },
  defaultVariants: { size: "xs" },
});

export function InputGroupButton(props, kids) {
  const { type = "button", variant = "ghost", size = "xs" } = props;
  return <Button type={type} data-size={size} variant={variant} class={cn(inputGroupButtonVariants({ size }), props.class)} {...rest(props, "type", "variant", "size")}>{kids}</Button>;
}

export function InputGroupText(props, kids) {
  return <span class={cn("cn-input-group-text flex items-center [&_svg]:pointer-events-none", props.class)} {...rest(props)}>{kids}</span>;
}

// w-[*]: Sciter's flex-1 does not override the input's own w-full, so the control takes the free space with a flex unit.
export function InputGroupInput(props) {
  return <Input data-slot="input-group-control" class={cn("cn-input-group-input flex-1", "w-[*]", props.class)} {...rest(props)} />;
}

export function InputGroupTextarea(props) {
  return <Textarea data-slot="input-group-control" class={cn("cn-input-group-textarea flex-1 resize-none", props.class)} {...rest(props)} />;
}
