// @name input-group
// @description Display additional information or actions to an input or textarea.
// Sciter: Sciter has no CSS `order`, so InputGroup moves inline-start / block-start addons before the
// control and inline-end / block-end ones after it (the order-first / order-last classes stay for
// parity). Clicking an addon (outside its buttons) focuses the control.
import { cn, cva, rest } from "../../lib/utils.js";
import { flatKids, isOf } from "../../lib/primitives.js";
import { Button } from "./button.js";
import { Input } from "./input.js";
import { Textarea } from "./textarea.js";

const RANK = { "inline-start": 0, "block-start": 0, "inline-end": 2, "block-end": 2 };

export function InputGroup(props, kids) {
  const list = flatKids(kids);
  const rank = (k) => (isOf(k, InputGroupAddon) ? RANK[k[1]?.align || "inline-start"] ?? 1 : 1);
  const ordered = list.map((k, i) => [k, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((x) => x[0]);
  return <div data-slot="input-group" role="group" class={cn(
    "border-input dark:bg-input/30 has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40 has-disabled:bg-input/50 dark:has-disabled:bg-input/80 h-8 rounded-lg border transition-colors in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-disabled:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot][aria-invalid=true]]:ring-3 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5 group/input-group relative flex w-full min-w-0 items-center outline-none has-[>textarea]:h-auto",
    props.class
  )} {...rest(props)}>{ordered}</div>;
}

export const inputGroupAddonVariants = cva(
  "text-muted-foreground h-auto gap-2 py-1.5 text-sm font-medium group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4 flex cursor-text items-center justify-center select-none",
  {
    variants: {
      align: {
        "inline-start": "pl-2 has-[>button]:ml-[-0.3rem] has-[>kbd]:ml-[-0.15rem] order-first",
        "inline-end": "pr-2 has-[>button]:mr-[-0.3rem] has-[>kbd]:mr-[-0.15rem] order-last",
        "block-start": "px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2 order-first w-full justify-start",
        "block-end": "px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2 order-last w-full justify-start",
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

export const inputGroupButtonVariants = cva("gap-2 text-sm flex items-center shadow-none", {
  variants: {
    size: {
      xs: "h-6 gap-1 rounded-[calc(var(--radius)-3px)] px-1.5 [&>svg:not([class*='size-'])]:size-3.5",
      sm: "",
      "icon-xs": "size-6 rounded-[calc(var(--radius)-3px)] p-0 has-[>svg]:p-0",
      "icon-sm": "size-8 p-0 has-[>svg]:p-0",
    },
  },
  defaultVariants: { size: "xs" },
});

export function InputGroupButton(props, kids) {
  const { type = "button", variant = "ghost", size = "xs" } = props;
  return <Button type={type} data-size={size} variant={variant} class={cn(inputGroupButtonVariants({ size }), props.class)} {...rest(props, "type", "variant", "size")}>{kids}</Button>;
}

export function InputGroupText(props, kids) {
  return <span class={cn("text-muted-foreground gap-2 text-sm [&_svg:not([class*='size-'])]:size-4 flex items-center [&_svg]:pointer-events-none", props.class)} {...rest(props)}>{kids}</span>;
}

// w-[*]: Sciter's flex-1 does not override the input's own w-full, so the control takes the free space with a flex unit.
export function InputGroupInput(props) {
  return <Input data-slot="input-group-control" class={cn("rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent flex-1", "w-[*]", props.class)} {...rest(props)} />;
}

export function InputGroupTextarea(props) {
  return <Textarea data-slot="input-group-control" class={cn("rounded-none border-0 bg-transparent py-2 shadow-none ring-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent flex-1 resize-none", props.class)} {...rest(props)} />;
}
