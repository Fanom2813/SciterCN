// ChatGPT-style agent chat with generative UI. The assistant answers with text and, when useful, a
// json-render spec that is rendered inline with SciterCN components (shadcn catalog). Offline it uses
// a scripted agent; with an Anthropic API key (Settings) it asks Claude with the catalog's prompt.
import { MessageScroller, MessageScrollerViewport, MessageScrollerContent, MessageScrollerItem, MessageScrollerButton } from "../components/ui/message-scroller.js";
import { Message, MessageContent, MessageFooter } from "../components/ui/message.js";
import { Bubble, BubbleContent } from "../components/ui/bubble.js";
import { Button } from "../components/ui/button.js";
import { Badge } from "../components/ui/badge.js";
import { Textarea } from "../components/ui/textarea.js";
import { Input } from "../components/ui/input.js";
import { Label } from "../components/ui/label.js";
import { Trace, TraceLine, TraceTitle } from "../components/ui/trace.js";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "../components/ui/dialog.js";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "../components/ui/dropdown-menu.js";
import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle, CodeBlockActions, CodeBlockCopyButton } from "../components/ui/code-block.js";
import { toast } from "../components/ui/sonner.js";
import { Icon } from "../lib/icons.js";
import { Renderer } from "../components/agent/renderer.js";
import { shadcnComponents } from "../components/agent/shadcn-components.js";
import { shadcnCatalog } from "../components/agent/shadcn-catalog.js";
import { specToPatches } from "../components/agent/json-render.js";
import { createAgent, DEFAULT_MODEL } from "../components/agent/agent-client.js";
import { SCRIPTS, FALLBACK, SUGGESTIONS } from "../agent-scripts.js";

// settings survive page switches (module state)
const settings = { provider: "scripted", apiKey: "", model: DEFAULT_MODEL };
const history = [];
let nextId = 1;

const SYSTEM = shadcnCatalog.prompt({ mode: "inline", system: "You are a helpful assistant inside a Sciter desktop app. Answer briefly. When a UI would help (forms, dashboards, lists, settings, comparisons), build one with the catalog components." });

/** Tiny markdown: **bold**, `code`, paragraphs. */
function Markdown({ text }) {
  const paras = String(text || "").trim().split(/\n{2,}/);
  return <div class="flex flex-col gap-2 leading-relaxed">{paras.map((p, i) => <p key={i}>{p.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((s) => s.startsWith("**") ? <strong>{s.slice(2, -2)}</strong> : s.startsWith("`") ? <code class="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]">{s.slice(1, -1)}</code> : s)}</p>)}</div>;
}

function SpecDialog({ spec }) {
  const jsonl = specToPatches(spec);
  return <Dialog>
    <Button variant="ghost" size="icon-sm" aria-label="View spec" title="View spec" data-slot="dialog-trigger"><Icon name="braces" /></Button>
    <DialogContent class="sm:max-w-2xl">
      <DialogHeader><DialogTitle>Generated spec</DialogTitle><DialogDescription>The JSONL patches the agent streamed (json-render SpecStream).</DialogDescription></DialogHeader>
      <CodeBlock class="max-h-96"><CodeBlockHeader><CodeBlockTitle>spec.jsonl</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton value={jsonl} /></CodeBlockActions></CodeBlockHeader>
        <CodeBlockContent language="json">{jsonl}</CodeBlockContent></CodeBlock>
    </DialogContent>
  </Dialog>;
}

export class ChatPage extends Element {
  busy = false;
  draft = "";
  this() {}
  componentDidMount() { this.post(() => this.$("textarea")?.focus()); }

  agent() {
    return settings.provider === "anthropic" && settings.apiKey
      ? createAgent({ provider: "anthropic", apiKey: settings.apiKey, model: settings.model, system: SYSTEM })
      : createAgent({ provider: "scripted", scripts: SCRIPTS, fallback: FALLBACK, chunk: 48, interval: 12 });
  }

  async send(text) {
    text = String(text ?? this.draft).trim();
    if (!text || this.busy) return;
    history.push({ id: nextId++, role: "user", text });
    const reply = { id: nextId++, role: "assistant", text: "", spec: null, thinking: true, done: false };
    history.push(reply);
    this.componentUpdate({ busy: true, draft: "" });
    const ta = this.$("textarea"); if (ta) ta.value = "";
    const messages = history.filter((m) => m !== reply).map((m) => ({ role: m.role, content: m.role === "assistant" && m.spec ? `${m.text}\n(rendered a UI)` : m.text }));
    try {
      await this.agent().send(messages, {
        onText: (t) => { reply.thinking = false; reply.text += t; this.componentUpdate(); },
        onSpec: (s) => { reply.thinking = false; reply.spec = { ...s, elements: { ...s.elements } }; this.componentUpdate(); },
      });
    } catch (e) {
      reply.text = `⚠️ ${e.message || e}`;
      toast.error("The agent failed", { description: String(e.message || e) });
    }
    reply.thinking = false; reply.done = true;
    this.componentUpdate({ busy: false });
  }

  clear() { history.length = 0; this.componentUpdate(); }

  // Enter sends, Shift+Enter is a newline (the textarea eats Enter, so handle it while sinking)
  ["on ^keydown at textarea"](evt) {
    if (evt.code === "Enter" && !evt.shiftKey) { this.send(evt.target.value); return true; }
  }
  ["on input at textarea"](evt, ta) { this.draft = ta.value; }

  composer() {
    return <div class="w-full rounded-3xl border bg-background p-2 shadow-sm focus-within:ring-2 focus-within:ring-ring/30">
      <Textarea id="chat-input" placeholder="Ask for a dashboard, a form, a todo list…" class="min-h-12 max-h-48 resize-none border-0 bg-transparent px-3 py-2 shadow-none focus-visible:ring-0 dark:bg-transparent" />
      <div class="flex items-center gap-2 px-1">
        <DropdownMenu>
          <DropdownMenuTrigger><Button id="model-menu" variant="ghost" size="sm" class="rounded-full text-muted-foreground"><Icon name="sparkles" data-icon="inline-start" />{settings.provider === "anthropic" ? settings.model : "Offline demo agent"}<Icon name="chevron-down" data-icon="inline-end" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="start" class="w-64">
            <DropdownMenuLabel>Agent</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => { settings.provider = "scripted"; this.componentUpdate(); }}><Icon name="bot" />Offline demo agent{settings.provider === "scripted" ? <Icon name="check" class="ml-auto" /> : null}</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => { settings.provider = "anthropic"; if (!settings.apiKey) this.$("#open-settings")?.dispatchEvent(new Event("click", { bubbles: true })); this.componentUpdate(); }}><Icon name="sparkles" />Claude ({settings.model}){settings.provider === "anthropic" ? <Icon name="check" class="ml-auto" /> : null}</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => this.clear()}><Icon name="rotate-ccw" />New chat</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <SettingsDialog onSave={() => this.componentUpdate()} />
        <div class="flex-1" />
        <Button id="chat-send" size="icon" class="rounded-full" disabled={this.busy ? true : undefined} aria-label="Send" onClick={() => this.send(this.$("textarea")?.value)}>
          {this.busy ? <Icon name="loader-circle" class="animate-spin" /> : <Icon name="arrow-up" />}
        </Button>
      </div>
    </div>;
  }

  message(m) {
    if (m.role === "user") return <Message align="end"><MessageContent><Bubble><BubbleContent class="whitespace-pre-wrap">{m.text}</BubbleContent></Bubble></MessageContent></Message>;
    return <Message><MessageContent class="gap-3">
      {m.thinking ? <Trace><TraceLine status="running"><TraceTitle>Thinking</TraceTitle></TraceLine></Trace> : null}
      {m.text ? <div class="text-sm"><Markdown text={m.text} /></div> : null}
      {m.spec?.root ? <div class="rounded-2xl border bg-card/40 p-4"><Renderer spec={m.spec} registry={shadcnComponents} loading={!m.done ? true : undefined} /></div> : null}
      {m.done ? <MessageFooter class="gap-0.5 px-0">
        <Button variant="ghost" size="icon-sm" aria-label="Copy" title="Copy" onClick={() => { Clipboard.writeText(m.text); toast.success("Copied to clipboard"); }}><Icon name="copy" /></Button>
        {m.spec?.root ? <SpecDialog spec={m.spec} /> : null}
        <Button variant="ghost" size="icon-sm" aria-label="Good response" onClick={() => toast("Thanks for the feedback")}><Icon name="thumbs-up" /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Retry" onClick={() => this.send(history[history.indexOf(m) - 1]?.text)}><Icon name="refresh-ccw" /></Button>
      </MessageFooter> : null}
    </MessageContent></Message>;
  }

  render() {
    if (!history.length) return <div class="flex flex-1 flex-col items-center justify-center gap-6 p-6">
      <div class="flex flex-col items-center gap-2 text-center">
        <Badge variant="secondary"><Icon name="sparkles" />Generative UI · json-render for Sciter</Badge>
        <h1 class="cn-font-heading text-3xl font-semibold tracking-tight md:text-4xl">What can I build for you?</h1>
        <p class="text-muted-foreground max-w-md">The agent answers with real SciterCN components, streamed as JSON patches and rendered live.</p>
      </div>
      <div class="w-full max-w-2xl">{this.composer()}</div>
      <div class="flex max-w-2xl flex-wrap justify-center gap-2">
        {SUGGESTIONS.map((s) => <Button key={s.label} variant="outline" size="sm" class="rounded-full" id={"suggest-" + s.label.toLowerCase().replace(/\W+/g, "-")} onClick={() => this.send(s.prompt)}>{s.label}</Button>)}
      </div>
    </div>;
    return <div class="flex min-h-0 flex-1 flex-col">
      <MessageScroller class="min-h-0 flex-1">
        <MessageScrollerViewport>
          <MessageScrollerContent class="mx-auto w-full max-w-3xl gap-6 px-4 py-6">
            {history.map((m) => <MessageScrollerItem key={m.id} messageId={String(m.id)}>{this.message(m)}</MessageScrollerItem>)}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
      <div class="mx-auto w-full max-w-3xl px-4 pb-4">{this.composer()}<p class="mt-2 text-center text-xs text-muted-foreground">Offline agent knows 5 UIs; Claude can build anything in the catalog.</p></div>
    </div>;
  }
}

class SettingsDialog extends Element {
  this(props) { this.props = props; }
  render() {
    return <span><Dialog>
      <Button id="open-settings" variant="ghost" size="icon-sm" class="rounded-full text-muted-foreground" aria-label="Agent settings" data-slot="dialog-trigger"><Icon name="settings-2" /></Button>
      <DialogContent class="sm:max-w-md">
        <DialogHeader><DialogTitle>Agent settings</DialogTitle><DialogDescription>Use Claude through the Anthropic API. The key stays in memory for this session.</DialogDescription></DialogHeader>
        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-2"><Label for="api-key">Anthropic API key</Label><Input id="api-key" type="password" placeholder="sk-ant-…" value={settings.apiKey} /></div>
          <div class="flex flex-col gap-2"><Label for="model-id">Model</Label><Input id="model-id" value={settings.model} /></div>
        </div>
        <DialogFooter>
          <DialogClose><Button variant="outline">Cancel</Button></DialogClose>
          <Button data-close onClick={(e) => {
            const root = e.target.closest("[data-slot=dialog-content]");
            settings.apiKey = root.$("#api-key").value.trim();
            settings.model = root.$("#model-id").value.trim() || DEFAULT_MODEL;
            settings.provider = settings.apiKey ? "anthropic" : "scripted";
            toast.success(settings.apiKey ? `Using ${settings.model}` : "Using the offline demo agent");
            this.props.onSave?.();
          }}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog></span>;
  }
}

export default ChatPage;
