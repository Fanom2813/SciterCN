import { Tooltip, TooltipTrigger, TooltipContent } from "../components/ui/tooltip.js";
import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";

export default [
  { title: "Tooltip (hover)", render: () => <>
    <Tooltip><TooltipTrigger><Button variant="outline" id="ex-tooltip">Hover</Button></TooltipTrigger><TooltipContent>Add to library</TooltipContent></Tooltip>
    {["top", "right", "bottom", "left"].map((side) => <Tooltip key={side}><TooltipTrigger><Button variant="outline" size="sm">{side}</Button></TooltipTrigger><TooltipContent side={side}>On the {side}</TooltipContent></Tooltip>)}
    <Tooltip content="Shorthand content prop"><Button variant="ghost" size="icon"><Icon name="info" /></Button></Tooltip>
  </> },
  { title: "Content (inline preview)", render: () => <div class="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background">Add to library</div> },
];
