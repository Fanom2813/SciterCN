import { Button } from "../components/ui/button.js";
import { HoverCard, HoverCardTrigger, HoverCardContent } from "../components/ui/hover-card.js";

const card = <>
  <div class="font-semibold">@nextjs</div>
  <div>The React Framework – created and maintained by @vercel.</div>
  <div class="mt-1 text-xs text-muted-foreground">Joined December 2021</div>
</>;

export default [
  { title: "Demo", render: () => <HoverCard>
    <HoverCardTrigger delay={10} closeDelay={100}><Button variant="link" id="ex-hover-card">Hover Here</Button></HoverCardTrigger>
    <HoverCardContent class="flex w-64 flex-col gap-0.5">{card}</HoverCardContent>
  </HoverCard> },
  { title: "Sides", render: () => <div class="flex flex-wrap gap-2">
    {["left", "top", "bottom", "right"].map((side) => <HoverCard>
      <HoverCardTrigger delay={100} closeDelay={100}><Button variant="outline" class="capitalize" id={"ex-hover-card-" + side}>{side}</Button></HoverCardTrigger>
      <HoverCardContent side={side}>
        <div class="flex flex-col gap-1">
          <h4 class="font-medium">Hover Card</h4>
          <p>This hover card appears on the {side} side of the trigger.</p>
        </div>
      </HoverCardContent>
    </HoverCard>)}
  </div> },
  { title: "Content (inline)", render: () => <HoverCardContent inline class="flex w-64 flex-col gap-0.5">{card}</HoverCardContent> },
];
