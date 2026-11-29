import { Separator } from "../components/ui/separator.js";

export default [{ title: "Separator", render: () => <div class="w-full max-w-sm">
  <div class="flex flex-col gap-1"><h4 class="text-sm leading-none font-medium">Radix Primitives</h4><p class="text-muted-foreground text-sm">An open-source UI component library.</p></div>
  <Separator class="my-4" />
  <div class="flex h-5 items-center gap-4 text-sm"><div>Blog</div><Separator orientation="vertical" /><div>Docs</div><Separator orientation="vertical" /><div>Source</div></div>
</div> }];
