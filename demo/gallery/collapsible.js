import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "../components/ui/collapsible.js";
import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";

const tree = [
  { name: "components", items: [{ name: "ui", items: [{ name: "button.tsx" }, { name: "card.tsx" }, { name: "dialog.tsx" }, { name: "input.tsx" }] }, { name: "login-form.tsx" }, { name: "register-form.tsx" }] },
  { name: "lib", items: [{ name: "utils.ts" }, { name: "cn.ts" }, { name: "api.ts" }] },
  { name: "hooks", items: [{ name: "use-media-query.ts" }, { name: "use-debounce.ts" }] },
  { name: "app.tsx" }, { name: "layout.tsx" }, { name: "package.json" },
];

function item(f) {
  if (f.items) return <Collapsible>
    <CollapsibleTrigger><Button variant="ghost" size="sm" id={`ex-tree-${f.name}`} class="group w-full justify-start transition-none hover:bg-accent hover:text-accent-foreground">
      <Icon name="chevron-right" class="transition-transform group-data-[state=open]:rotate-90" /><Icon name="folder" />{f.name}
    </Button></CollapsibleTrigger>
    <CollapsibleContent class="mt-1 ml-5"><div class="flex flex-col gap-1">{f.items.map(item)}</div></CollapsibleContent>
  </Collapsible>;
  return <Button variant="link" size="sm" class="w-full justify-start gap-2 text-foreground"><Icon name="file" /><span>{f.name}</span></Button>;
}

const order = (animate) => <Collapsible class="flex w-[350px] flex-col gap-2" id={animate ? "ex-collapsible-anim" : "ex-collapsible"}>
  <div class="flex items-center justify-between gap-4 px-4">
    <h4 class="text-sm font-semibold">Order #4189</h4>
    <CollapsibleTrigger><Button variant="ghost" size="icon" class="size-8" id={animate ? "ex-collapsible-anim-trigger" : "ex-collapsible-trigger"}><Icon name="chevrons-up-down" /><span class="sr-only">Toggle details</span></Button></CollapsibleTrigger>
  </div>
  <div class="flex items-center justify-between rounded-md border px-4 py-2 text-sm"><span class="text-muted-foreground">Status</span><span class="font-medium">Shipped</span></div>
  <CollapsibleContent class="flex flex-col gap-2" animate={animate}>
    <div class="rounded-md border px-4 py-2 text-sm"><p class="font-medium">Shipping address</p><p class="text-muted-foreground">100 Market St, San Francisco</p></div>
    <div class="rounded-md border px-4 py-2 text-sm"><p class="font-medium">Items</p><p class="text-muted-foreground">2x Studio Headphones</p></div>
  </CollapsibleContent>
</Collapsible>;

export default [
  { title: "Demo", render: () => order(false) },
  { title: "Animated (animate prop: accordion keyframes)", render: () => order(true) },
  { title: "File tree (nested)", render: () => <div class="flex w-full max-w-[16rem] flex-col gap-1">{tree.map(item)}</div> },
];
