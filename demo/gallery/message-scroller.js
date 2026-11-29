import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerViewport } from "../components/ui/message-scroller.js";
import { Message, MessageContent } from "../components/ui/message.js";
import { Bubble, BubbleContent } from "../components/ui/bubble.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card.js";
import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";

const script = [
  ["user", "Hello there!"],
  ["assistant", "Hey, how's it going?"],
  ["user", "I'm prototyping an AI chat surface for our product docs. Can you sketch a sensible component breakdown and call out anything I'd regret baking into v1?"],
  ["assistant", `Treat the chat as three layers so scrolling and the composer never fight each other.

Shell: the card or page frame, title and status indicator.
Transcript: an overflow-y-auto message list.
Composer: the input group with send and stop.

User messages sit on the right with a muted background and max-w-[80%]. Assistant messages take the full column and use whitespace-pre-wrap for text.

v1 pitfalls to avoid:
1. Inlining transport logic in the UI. Keep scripted or demo transport beside your example, not inside shared components.
2. A fixed transcript height without overflow-hidden. The parent must clip and the child must scroll, or the composer jumps.
3. No auto-scroll flag. Long replies should stay pinned to the bottom unless the user scrolls up.

Start with plain text to validate spacing and scroll behaviour. Once the transcript feels right, swap in a richer renderer.`],
  ["user", "What about message spacing when one reply is short and the next is really long?"],
  ["assistant", `Good question. The scroll container should own vertical rhythm, not individual bubbles.

Use a consistent gap on the message list so short and long messages sit on the same grid. For replies that span many paragraphs, keep everything in one bubble rather than splitting on every line break.

When a long reply streams in, pin the viewport to the bottom until the user scrolls up. If they scrolled away, show a scroll-to-bottom affordance instead of yanking them back mid-read.`],
  ["user", "Thanks, that helps."],
  ["assistant", "Happy to help. Send another message when you're ready to keep stepping through the demo."],
];

const bubble = (m) => <MessageScrollerItem messageId={m.id} scrollAnchor={m.role === "user"}>
  <Message align={m.role === "user" ? "end" : "start"}><MessageContent>
    <Bubble variant={m.role === "user" ? "default" : "muted"}><BubbleContent class="whitespace-pre-wrap" data-stream={m.id}>{m.text}</BubbleContent></Bubble>
  </MessageContent></Message>
</MessageScrollerItem>;

/**
 * Scripted chat: Send appends the next user message (state + one componentUpdate: Reactor keeps the
 * existing items and appends the new ones), then streams the assistant reply word by word by writing
 * only the streaming element's text. The scroller follows the growth by itself.
 */
class ScrollerDemo extends Element {
  messages = script.slice(0, 2).map(([role, text], i) => ({ id: "m" + i, role, text }));
  step = 2;
  busy = false;
  render() {
    const next = script[this.step];
    return <Card class="h-[560px] w-full max-w-md">
      <CardHeader><CardTitle>How can I help you today?</CardTitle><CardDescription id="ms-status">Status: {this.busy ? "streaming" : "ready"}</CardDescription></CardHeader>
      <CardContent class="min-h-0 flex-1 overflow-hidden p-0 h-[*]">
        <MessageScroller id="ms-scroller">
          <MessageScrollerViewport>
            <MessageScrollerContent class="p-4">{this.messages.map(bubble)}</MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton id="ms-to-end" />
        </MessageScroller>
      </CardContent>
      <CardFooter class="gap-2">
        <div class="w-[*] truncate text-sm text-muted-foreground">{next && next[0] === "user" ? next[1] : "End of script"}</div>
        <Button size="icon-sm" id="ms-send" disabled={this.busy || !next} aria-label="Send"><Icon name="arrow-up" /></Button>
      </CardFooter>
    </Card>;
  }
  ["on click at #ms-send"]() {
    const user = script[this.step], reply = script[this.step + 1];
    if (!user || this.busy) return true;
    const n = this.messages.length;
    this.messages.push({ id: "m" + n, role: "user", text: user[1] });
    this.step += 2;
    if (reply) this.messages.push({ id: "m" + (n + 1), role: "assistant", text: "" });
    this.busy = !!reply;
    this.componentUpdate();
    this.$("#ms-scroller").scrollToEnd({ behavior: "instant" });     // sending re-pins the transcript
    if (!reply) return true;
    const msg = this.messages[n + 1];
    const words = reply[1].split(/(\s+)/);
    let i = 0;
    this.timer(25, () => {
      msg.text += words[i++] + (words[i++] || "");
      const el = this.$(`[data-stream="${msg.id}"]`);
      if (el) el.textContent = msg.text;                              // only this text changes
      if (i < words.length) return true;
      this.busy = false; this.componentUpdate();
      return false;
    });
    return true;
  }
}

export default [
  { title: "Chat", render: () => <ScrollerDemo /> },
];
