// A ChatGPT-style conversation built only from the AI/chat components: messages + bubbles,
// attachments, a trace, a code block and a questionnaire inside a message scroller, with a composer.
// Send (or Enter) appends the user message and streams a fake assistant reply word by word: only the
// streaming element's text changes per tick, and the scroller stays pinned unless you scroll up.
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerViewport } from "../components/ui/message-scroller.js";
import { Message, MessageContent, MessageFooter, MessageHeader } from "../components/ui/message.js";
import { Bubble, BubbleContent } from "../components/ui/bubble.js";
import { Attachment, AttachmentContent, AttachmentDescription, AttachmentGroup, AttachmentMedia, AttachmentTitle } from "../components/ui/attachment.js";
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle } from "../components/ui/trace.js";
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from "../components/ui/code-block.js";
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoiceDescription, QuestionnaireChoices, QuestionnaireItem, QuestionnaireSubmit, QuestionnaireTitle } from "../components/ui/questionnaire.js";
import { Button } from "../components/ui/button.js";
import { Textarea } from "../components/ui/textarea.js";
import { highlightLines } from "../lib/highlight.js";
import { keyName } from "../lib/primitives.js";
import { Icon } from "../lib/icons.js";

const ROUTE = `export async function GET(request: Request) {
  const cacheKey = \`images-\${process.env.COMMIT_SHA}\`
  const cached = await cache.get(cacheKey)
  if (cached) return cached
  return optimizeImages({ dir: "public/images" })
}`;
const DIFF = ["default", "removed", "added", "default", "default", "default"];
const ROUTE_FIXED = ROUTE.replace("const cacheKey = `images-${process.env.COMMIT_SHA}`", "const cacheKey = `images-${hash(lockfile, imageDir)}`");
const REASONING = "The build log shows image optimization taking almost four minutes. It reruns on every deploy because the cache key includes the commit hash, so the cache never hits.";

const REPLIES = [
  "Sure. The quickest win is to key the image cache on the lockfile and the image directory instead of the commit SHA. Deploys that do not touch images or dependencies will then reuse the optimized output and skip the four minute step entirely. If you also want a safety net, add a weekly scheduled rebuild so stale entries get refreshed even when nothing changes.",
  "Happy to. I would start by measuring a cold build and a warm build so you have a baseline, then ship the cache key change behind an environment flag. Watch the build time for a few deploys; you should see the image step drop from minutes to seconds once the cache is warm.",
];

const IMG = "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&auto=format&fit=crop&q=60";

const userMsg = (m) => <Message align="end"><MessageContent>
  {m.attachments ? <AttachmentGroup class="justify-end">{m.attachments}</AttachmentGroup> : null}
  <Bubble><BubbleContent class="whitespace-pre-wrap">{m.text}</BubbleContent></Bubble>
</MessageContent></Message>;

const actions = (copy) => <MessageFooter class="gap-0.5 px-0">
  <Button variant="ghost" size="icon-sm" aria-label="Copy" title="Copy" data-copy={copy}><Icon name="copy" /></Button>
  <Button variant="ghost" size="icon-sm" aria-label="Good response"><Icon name="thumbs-up" /></Button>
  <Button variant="ghost" size="icon-sm" aria-label="Bad response"><Icon name="thumbs-down" /></Button>
  <Button variant="ghost" size="icon-sm" aria-label="Retry"><Icon name="refresh-ccw" /></Button>
</MessageFooter>;

const assistantText = (m) => <Message><MessageContent>
  {m.thinking ? <Trace><TraceLine status="running"><TraceTitle>Thinking</TraceTitle></TraceLine></Trace> : null}
  <Bubble variant="ghost"><BubbleContent class="whitespace-pre-wrap leading-relaxed" data-stream={m.id}>{m.text}</BubbleContent></Bubble>
  {m.done ? actions(m.text) : null}
</MessageContent></Message>;

const firstAnswer = () => <Message><MessageContent>
  <Trace>
    <TraceCollapsible>
      <TraceCollapsibleTrigger id="chat-trace"><TraceLine><TraceTitle>Worked for 18s</TraceTitle></TraceLine></TraceCollapsibleTrigger>
      <TraceCollapsibleContent><Trace>
        <TraceCollapsible>
          <TraceCollapsibleTrigger><TraceLine><TraceIcon><Icon name="brain" /></TraceIcon><TraceTitle>Thought for 6 seconds</TraceTitle></TraceLine></TraceCollapsibleTrigger>
          <TraceCollapsibleContent class="whitespace-pre-wrap">{REASONING}</TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceLine><TraceIcon><Icon name="file" /></TraceIcon><TraceTitle>Read build-log.txt</TraceTitle></TraceLine>
        <TraceLine><TraceIcon><Icon name="search" /></TraceIcon><TraceTitle>Searched for cacheKey</TraceTitle></TraceLine>
        <TraceLine><TraceIcon><Icon name="file-code" /></TraceIcon><TraceTitle>Read app/api/images/route.ts</TraceTitle></TraceLine>
      </Trace></TraceCollapsibleContent>
    </TraceCollapsible>
  </Trace>
  <Bubble variant="ghost"><BubbleContent class="leading-relaxed">Image optimization is the bottleneck. It reruns on every deploy because the cache key includes the commit hash, so the cache never hits. Key it on the lockfile and the image directory instead:</BubbleContent></Bubble>
  <CodeBlock>
    <CodeBlockHeader>
      <CodeBlockTitle><Icon name="file-code" />app/api/images/route.ts</CodeBlockTitle>
      <CodeBlockActions><CodeBlockCopyButton value={ROUTE_FIXED} id="chat-copy" /></CodeBlockActions>
    </CodeBlockHeader>
    <CodeBlockContent lineNumbers>{highlightLines(ROUTE.split("\n").slice(0, 1).concat(ROUTE.split("\n")[1], ROUTE_FIXED.split("\n")[1], ROUTE.split("\n").slice(2)).join("\n"), "ts").map((l, i) => <CodeBlockLine variant={DIFF[i] || "default"}>{l}</CodeBlockLine>)}</CodeBlockContent>
  </CodeBlock>
  {actions("Image optimization is the bottleneck.")}
</MessageContent></Message>;

const question = (done) => <Message><MessageContent>
  <Bubble variant="ghost"><BubbleContent>Before I open a pull request, how should I roll this out?</BubbleContent></Bubble>
  <Questionnaire id="chat-q" shortcuts="numbers" onSubmit={done} class="rounded-xl border p-4">
    <QuestionnaireItem name="rollout" required>
      <QuestionnaireTitle class="mb-0">Rollout</QuestionnaireTitle>
      <QuestionnaireChoices>
        <QuestionnaireChoice value="now" id="chat-q-now"><span class="font-medium">Ship it now</span><QuestionnaireChoiceDescription>Open the PR and merge after CI passes.</QuestionnaireChoiceDescription></QuestionnaireChoice>
        <QuestionnaireChoice value="flag"><span class="font-medium">Behind a flag</span><QuestionnaireChoiceDescription>Add IMAGE_CACHE_V2 and enable it per environment.</QuestionnaireChoiceDescription></QuestionnaireChoice>
        <QuestionnaireChoice value="later"><span class="font-medium">Not yet</span><QuestionnaireChoiceDescription>Just write up the findings for now.</QuestionnaireChoiceDescription></QuestionnaireChoice>
      </QuestionnaireChoices>
    </QuestionnaireItem>
    <QuestionnaireActions><QuestionnaireSubmit size="sm" id="chat-q-submit">Continue</QuestionnaireSubmit></QuestionnaireActions>
  </Questionnaire>
</MessageContent></Message>;

class ChatDemo extends Element {
  items = [
    { id: "u0", role: "user", text: "Why is the checkout deploy so slow? I attached the build log and a screenshot of the dashboard.",
      attachments: [
        <Attachment orientation="vertical" size="sm"><AttachmentMedia variant="image"><img src={IMG} alt="Dashboard" /></AttachmentMedia></Attachment>,
        <Attachment size="sm"><AttachmentMedia><Icon name="file-text" /></AttachmentMedia><AttachmentContent><AttachmentTitle>build-log.txt</AttachmentTitle><AttachmentDescription>Text · 48 KB</AttachmentDescription></AttachmentContent></Attachment>,
      ] },
    { id: "a0", role: "first" },
    { id: "a1", role: "question" },
  ];
  streaming = null;   // the message being streamed
  replies = 0;

  render() {
    const busy = !!this.streaming;
    return <div class="flex h-[640px] w-[*] flex-col overflow-hidden rounded-xl border bg-background">
      <div class="flex items-center gap-2 border-b px-4 py-3">
        <Icon name="sparkles" class="size-4" />
        <span class="text-sm font-medium">Assistant</span>
        <span class="text-xs text-muted-foreground" id="chat-status">{busy ? "Typing…" : "Online"}</span>
      </div>
      <div class="flex min-h-0 w-full flex-col h-[*]">
        <MessageScroller id="chat-scroller">
          <MessageScrollerViewport>
            <MessageScrollerContent class="mx-auto w-full max-w-2xl px-4 py-6">
              {this.items.map((m) => <MessageScrollerItem messageId={m.id} scrollAnchor={m.role === "user"}>
                {m.role === "user" ? userMsg(m) : m.role === "first" ? firstAnswer() : m.role === "question" ? question((a) => this.answered(a)) : assistantText(m)}
              </MessageScrollerItem>)}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton id="chat-to-end" />
        </MessageScroller>
      </div>
      <div class="mx-auto w-full max-w-2xl px-4 pb-4">
        <div class="flex flex-col rounded-2xl border bg-background p-2 shadow-xs focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
          <Textarea id="chat-input" placeholder="Ask anything…" class="min-h-10 max-h-40 border-0 bg-transparent px-2 py-1.5 shadow-none focus-visible:ring-0 focus-visible:border-transparent dark:bg-transparent" />
          <div class="flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" aria-label="Attach"><Icon name="paperclip" /></Button>
            <span class="w-[*]" />
            {busy ? <Button size="icon-sm" variant="secondary" id="chat-stop" aria-label="Stop"><Icon name="square" /></Button>
              : <Button size="icon-sm" id="chat-send" aria-label="Send"><Icon name="arrow-up" /></Button>}
          </div>
        </div>
        <div class="pt-2 text-center text-xs text-muted-foreground">Replies are simulated. Enter sends, Shift+Enter adds a line.</div>
      </div>
    </div>;
  }

  answered(a) {
    const label = { now: "Ship it now", flag: "Behind a flag", later: "Not yet" }[a.rollout] || a.rollout;
    this.send(`${label}, please.`);
  }

  /** Append the user message, then stream a reply word by word. */
  send(text) {
    text = String(text || "").trim();
    if (!text || this.streaming) return;
    const n = this.items.length;
    this.items.push({ id: "u" + n, role: "user", text });
    const msg = { id: "a" + n, role: "assistant", text: "", thinking: true };
    this.items.push(msg);
    this.streaming = msg;
    this.componentUpdate();
    this.$("#chat-scroller")?.scrollToEnd({ behavior: "instant" });   // sending re-pins the transcript
    const words = REPLIES[this.replies++ % REPLIES.length].split(/(\s+)/);
    let i = 0;
    this.timer(500, () => {          // "thinking" pause, then stream
      if (this.streaming !== msg) return false;
      msg.thinking = false;
      this.componentUpdate();
      this.timer(30, () => {
        if (this.streaming !== msg) return false;
        msg.text += words[i++] + (words[i++] || "");
        const el = this.$(`[data-stream="${msg.id}"]`);
        if (el) el.textContent = msg.text;            // per-token update: one text node, no re-render
        if (i < words.length) return true;
        this.finish();
        return false;
      });
      return false;
    });
  }
  finish() {
    if (!this.streaming) return;
    this.streaming.done = true;
    this.streaming.thinking = false;
    this.streaming = null;
    this.componentUpdate();
  }

  ["on click at #chat-send"]() {
    const input = this.$("#chat-input");
    this.send(input.value);
    input.value = "";
    input.focus();
    return true;
  }
  ["on click at #chat-stop"]() { this.finish(); return true; }
  // ^ = sinking phase: the textarea would consume Enter before it bubbles up
  ["on ^keydown at #chat-input"](evt, input) {
    if (keyName(evt) === "Enter" && !evt.shiftKey) {
      this.send(input.value);
      input.value = "";
      return true;
    }
  }
  ["on click at [data-copy]"](evt, b) { try { Clipboard.writeText(b.getAttribute("data-copy")); } catch {} return true; }
}

export default [
  { title: "Chat", render: () => <ChatDemo /> },
];
