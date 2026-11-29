import { Popover, PopoverTrigger, PopoverContent, PopoverHeader, PopoverTitle, PopoverDescription } from "../components/ui/popover.js";
import { Button } from "../components/ui/button.js";
import { Input } from "../components/ui/input.js";
import { Label } from "../components/ui/label.js";

const content = (props = {}) => <PopoverContent class="w-80" {...props}>
  <PopoverHeader><PopoverTitle>Dimensions</PopoverTitle><PopoverDescription>Set the dimensions for the layer.</PopoverDescription></PopoverHeader>
  <div class="grid gap-2">{[["Width", "100%"], ["Max. width", "300px"], ["Height", "25px"]].map(([l, v]) => <div class="grid grid-cols-3 items-center gap-4"><Label>{l}</Label><Input value={v} class="col-span-2 h-8" /></div>)}</div>
</PopoverContent>;

export default [
  { title: "Popover (native popup window)", render: () => <Popover><PopoverTrigger><Button variant="outline" id="ex-popover">Open popover</Button></PopoverTrigger>{content({ align: "start" })}</Popover> },
  { title: "Content (inline preview)", render: () => <div class="rounded-lg border bg-popover p-2.5 text-popover-foreground shadow-md w-80"><PopoverHeader><PopoverTitle>Dimensions</PopoverTitle><PopoverDescription>Set the dimensions for the layer.</PopoverDescription></PopoverHeader></div> },
];
