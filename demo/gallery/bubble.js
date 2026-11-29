import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from "../components/ui/bubble.js";
import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";

const wrap = (kids, gap = "gap-8") => <div class={"flex w-full max-w-md min-w-0 flex-col " + gap}>{kids}</div>;

const longText = `The accessibility review found two focus states that were visually too subtle in dark mode.

I checked the dialog, menu, and drawer paths because each one renders focusable controls inside a layered surface.

The dialog and drawer are fine. The menu needs the hover and focus tokens split so keyboard focus stays visible when the pointer is not involved.`;

class CollapsibleBubble extends Element {
  open = false;
  render() {
    const preview = longText.slice(0, 180) + "...";
    return <div class="w-full flex flex-col">
      <Bubble variant="muted" align="end">
        <BubbleContent class="whitespace-pre-line">
          <div>{this.open ? longText : preview}</div>
          <Button variant="link" class="gap-1 p-0 text-muted-foreground" id="bubble-more">
            {this.open ? "Show less" : "Show more"}
            <Icon name="chevron-down" data-icon="inline-end" class={this.open ? "rotate-180" : ""} />
          </Button>
        </BubbleContent>
      </Bubble>
    </div>;
  }
  ["on click at #bubble-more"]() { this.open = !this.open; this.componentUpdate(); }
}

export default [
  { title: "Variants", render: () => wrap(<>
    <Bubble><BubbleContent>Default bubbles use the primary color for the active user side of a chat.</BubbleContent></Bubble>
    <Bubble variant="secondary"><BubbleContent>Secondary bubbles are the standard neutral surface for assistant and conversation content.</BubbleContent></Bubble>
    <Bubble variant="muted"><BubbleContent>Muted bubbles lower the emphasis for quiet system notes or for displaying supporting content.</BubbleContent></Bubble>
    <Bubble variant="tinted" align="end"><BubbleContent>Tinted bubbles use a softer primary tint when primary fill is too strong.</BubbleContent></Bubble>
    <Bubble variant="outline"><BubbleContent>Outline bubbles can be used to frame message content and give it a border.</BubbleContent></Bubble>
    <Bubble variant="destructive"><BubbleContent>Destructive bubbles flag errors or failed actions in a conversation.</BubbleContent></Bubble>
    <Bubble variant="ghost"><BubbleContent><div class="whitespace-pre-wrap">{"Ghost bubbles work for assistant text and other content that should not be framed.\n\nThis is perfect for assistant messages that should not have a frame and can take the full width of the container."}</div></BubbleContent></Bubble>
  </>) },
  { title: "Grouped", render: () => wrap(<>
    <BubbleGroup>
      <Bubble variant="secondary"><BubbleContent>I finished the audit pass.</BubbleContent></Bubble>
      <Bubble variant="secondary"><BubbleContent>The registry output looks clean, but I found one stale route.</BubbleContent></Bubble>
      <Bubble variant="secondary"><BubbleContent>Want me to remove it now?</BubbleContent></Bubble>
    </BubbleGroup>
    <BubbleGroup>
      <Bubble variant="tinted" align="end"><BubbleContent>Yes, clean that up.</BubbleContent></Bubble>
      <Bubble variant="tinted" align="end"><BubbleContent>Then rerun the registry build.</BubbleContent></Bubble>
    </BubbleGroup>
  </>) },
  { title: "Collapsible", render: () => wrap(<CollapsibleBubble />) },
  { title: "Reaction Placement", render: () => wrap(<>
    <Bubble><BubbleContent>This is a one line message.</BubbleContent>
      <BubbleReactions side="bottom" align="end" role="img" aria-label="Reaction: thumbs up"><span>👍</span></BubbleReactions></Bubble>
    <Bubble variant="secondary" align="end"><BubbleContent>A longer message that wraps across lines so the reaction offset is easier to inspect.</BubbleContent>
      <BubbleReactions side="bottom" align="start"><span>👍</span><span>😮</span></BubbleReactions></Bubble>
    <Bubble variant="muted"><BubbleContent>Reactions can also sit on top of the bubble.</BubbleContent>
      <BubbleReactions side="top" align="start"><span>🔥</span><span>👀</span><span class="text-muted-foreground">+8</span></BubbleReactions></Bubble>
  </>, "gap-12") },
  { title: "Reactions Buttons", render: () => wrap(<>
    <Bubble><BubbleContent>This is a one line message.</BubbleContent>
      <BubbleReactions><Button variant="outline" size="xs">Button</Button></BubbleReactions></Bubble>
    <Bubble variant="tinted"><BubbleContent>We are going to the movies first then dinner. Are you in?</BubbleContent>
      <BubbleReactions class="gap-1 bg-background">
        <Button variant="secondary" size="icon-xs" aria-label="Thumbs up"><Icon name="thumbs-up" /></Button>
        <Button variant="secondary" size="icon-xs" aria-label="Thumbs down"><Icon name="thumbs-down" /></Button>
      </BubbleReactions></Bubble>
  </>, "gap-10") },
  { title: "Alignment", render: () => wrap(<>
    <Bubble variant="muted"><BubbleContent>This bubble is aligned to the start.</BubbleContent></Bubble>
    <Bubble align="end"><BubbleContent>This bubble is aligned to the end.</BubbleContent></Bubble>
    <Bubble variant="muted"><BubbleContent>This multiline bubble is aligned to the start. The corners should adjust when the text wraps to show the grouped side of the conversation.</BubbleContent></Bubble>
    <Bubble align="end"><BubbleContent>This multiline bubble is aligned to the end. It should sit on the opposite side with the matching corner radius for wrapped text.</BubbleContent></Bubble>
  </>) },
  { title: "Button & Links", render: () => wrap(<>
    <Bubble><BubbleContent render={<a href="#" />}>This bubble is a link.</BubbleContent></Bubble>
    <Bubble variant="secondary"><BubbleContent render={<button type="button" />}>This one is a button you can click.</BubbleContent></Bubble>
    <Bubble><BubbleContent>How can I help you today?</BubbleContent></Bubble>
    <BubbleGroup>
      {["I need help with my account.", "I forgot my password.", "I have another question. I'd like to talk to a human. Can you help me?"].map((t) =>
        <Bubble variant="outline" align="end"><BubbleContent class="border-dashed border-primary" render={<button type="button" />}>{t}</BubbleContent></Bubble>)}
    </BubbleGroup>
  </>) },
];
