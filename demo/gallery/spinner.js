import { Spinner } from "../components/ui/spinner.js";
import { Button } from "../components/ui/button.js";
import { Badge } from "../components/ui/badge.js";
import { Item, ItemMedia, ItemContent, ItemTitle } from "../components/ui/item.js";

export default [
  { title: "Demo", render: () => <div class="flex w-full max-w-xs flex-col gap-4 [--radius:1rem]">
    <Item variant="muted">
      <ItemMedia><Spinner /></ItemMedia>
      <ItemContent><ItemTitle class="line-clamp-1">Processing payment...</ItemTitle></ItemContent>
      <ItemContent class="flex-none justify-end"><span class="text-sm tabular-nums">$100.00</span></ItemContent>
    </Item>
  </div> },
  { title: "Size", render: () => <div class="flex items-center gap-6"><Spinner class="size-3" /><Spinner class="size-4" /><Spinner class="size-6" /><Spinner class="size-8" /></div> },
  { title: "Button", render: () => <div class="flex flex-col items-center gap-4">
    <Button disabled size="sm"><Spinner data-icon="inline-start" />Loading...</Button>
    <Button variant="outline" disabled size="sm"><Spinner data-icon="inline-start" />Please wait</Button>
    <Button variant="secondary" disabled size="sm"><Spinner data-icon="inline-start" />Processing</Button>
  </div> },
  { title: "Badge", render: () => <div class="flex items-center gap-4">
    <Badge><Spinner data-icon="inline-start" />Syncing</Badge>
    <Badge variant="secondary"><Spinner data-icon="inline-start" />Updating</Badge>
    <Badge variant="outline"><Spinner data-icon="inline-start" />Processing</Badge>
  </div> },
];
