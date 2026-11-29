import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle } from "../components/ui/trace.js";
import { CodeBlock, CodeBlockContent } from "../components/ui/code-block.js";
import { Badge } from "../components/ui/badge.js";
import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";

const REASONING = `The user wants to know why the checkout deploy is slow, so I should start from the build log instead of guessing.

The install and compile steps finish in under a minute. Image optimization takes almost four, and it runs on every deploy because the cache key includes the commit hash.

Keying the cache on the lockfile and the image directory should let most deploys skip that step entirely.`;

const SOURCES = [
  { title: "Caching build outputs | example.com", href: "https://example.com/docs/caching" },
  { title: "Image optimization reference | example.com", href: "https://example.com/docs/images" },
  { title: "Deploy hooks and cache keys | example.com", href: "https://example.com/docs/deploy-hooks" },
];

const box = (kids) => <div class="flex w-full max-w-md min-w-0 flex-col gap-8">{kids}</div>;
const cmd = (text, variant) => <CodeBlock size="sm" variant={variant}><CodeBlockContent wrap class="max-h-64">{text}</CodeBlockContent></CodeBlock>;

/** Reasoning streamed word by word: "Thinking" (open, pulsing) → "Thought for N seconds" (closed). */
class ReasoningDemo extends Element {
  text = "";
  running = false;
  open = undefined;
  play() {
    const words = REASONING.split(/(\s+)/);
    let i = 0;
    this.text = ""; this.running = true; this.open = undefined; this.componentUpdate();
    this.timer(30, () => {
      this.text += words[i++] || "";
      if (i >= words.length) this.running = false;
      this.componentUpdate();
      return this.running;
    });
  }
  render() {
    const open = this.open ?? (this.running && this.text.length > 0);
    return <div class="flex flex-col gap-4">
      <Trace>
        <TraceCollapsible open={open} onOpenChange={(v) => { this.open = v; this.componentUpdate(); }}>
          <TraceCollapsibleTrigger id="trace-thinking">
            <TraceLine status={this.running ? "running" : undefined}><TraceTitle>{this.running ? "Thinking" : this.text ? "Thought for 6 seconds" : "Not started"}</TraceTitle></TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent class="whitespace-pre-wrap">{this.text}</TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
      <Button variant="outline" size="sm" class="self-start" id="trace-play" disabled={this.running}>{this.text ? "Replay" : "Send message"}</Button>
    </div>;
  }
  ["on click at #trace-play"]() { this.play(); }
}

export default [
  { title: "Rows", render: () => box(<Trace>
    <TraceLine status="running"><TraceIcon><Icon name="file-search" /></TraceIcon><TraceTitle>Scanning 52 files</TraceTitle></TraceLine>
    <TraceCollapsible>
      <TraceCollapsibleTrigger id="trace-node"><TraceLine><TraceIcon><Icon name="terminal" /></TraceIcon><TraceTitle>Ran node --version</TraceTitle></TraceLine></TraceCollapsibleTrigger>
      <TraceCollapsibleContent>{cmd("v24.18.0")}</TraceCollapsibleContent>
    </TraceCollapsible>
    <a href="#rows"><TraceLine><TraceIcon><Icon name="file" /></TraceIcon><TraceTitle>Read apps/v4/lib/docs.ts</TraceTitle><TraceIcon><Icon name="chevron-right" /></TraceIcon></TraceLine></a>
    <TraceLine><TraceIcon><Icon name="globe" /></TraceIcon><TraceTitle>Searched the web for cache keys</TraceTitle><TraceDescription>3 results</TraceDescription></TraceLine>
    <TraceLine status="pending"><TraceIcon><Icon name="list-todo" /></TraceIcon><TraceTitle>Update the cache key</TraceTitle></TraceLine>
  </Trace>) },
  { title: "Tool Calls", render: () => box(<Trace>
    <TraceCollapsible>
      <TraceCollapsibleTrigger><TraceLine status="running"><TraceIcon><Icon name="terminal" /></TraceIcon><TraceTitle>Running npm --version</TraceTitle></TraceLine></TraceCollapsibleTrigger>
      <TraceCollapsibleContent>{cmd("$ npm --version")}</TraceCollapsibleContent>
    </TraceCollapsible>
    <TraceCollapsible>
      <TraceCollapsibleTrigger><TraceLine><TraceIcon><Icon name="globe" /></TraceIcon><TraceTitle>Searched the web for app getting started installation</TraceTitle></TraceLine></TraceCollapsibleTrigger>
      <TraceCollapsibleContent class="flex flex-wrap gap-1.5"><Badge variant="secondary">example.com/docs/install</Badge><Badge variant="secondary">example.com/blog/getting-started</Badge></TraceCollapsibleContent>
    </TraceCollapsible>
    <TraceLine><TraceIcon><Icon name="search" /></TraceIcon><TraceTitle>Searched for minimumReleaseAge</TraceTitle></TraceLine>
    <TraceCollapsible defaultOpen>
      <TraceCollapsibleTrigger><TraceLine><TraceIcon><Icon name="terminal" /></TraceIcon><TraceTitle>Ran node --version</TraceTitle></TraceLine></TraceCollapsibleTrigger>
      <TraceCollapsibleContent>{cmd("$ node --version\nv24.18.0")}</TraceCollapsibleContent>
    </TraceCollapsible>
    <TraceCollapsible>
      <TraceCollapsibleTrigger id="trace-fail"><TraceLine status="error"><TraceIcon><Icon name="terminal" /></TraceIcon><TraceTitle>Failed to run pnpm --version</TraceTitle></TraceLine></TraceCollapsibleTrigger>
      <TraceCollapsibleContent>{cmd("command not found: pnpm", "destructive")}</TraceCollapsibleContent>
    </TraceCollapsible>
  </Trace>) },
  { title: "Reasoning", render: () => box(<>
    <TraceCollapsible>
      <TraceCollapsibleTrigger><TraceLine><TraceTitle>Thought for 12 seconds</TraceTitle></TraceLine></TraceCollapsibleTrigger>
      <TraceCollapsibleContent class="whitespace-pre-wrap">{REASONING}</TraceCollapsibleContent>
    </TraceCollapsible>
    <ReasoningDemo />
  </>) },
  { title: "Chain of Thought", render: () => box(<TraceCollapsible defaultOpen>
    <TraceCollapsibleTrigger><TraceLine status="running"><TraceTitle>Looking into the slow deploy</TraceTitle></TraceLine></TraceCollapsibleTrigger>
    <TraceCollapsibleContent keepMounted><Trace>
      <TraceCollapsible>
        <TraceCollapsibleTrigger><TraceLine><TraceIcon><Icon name="search" /></TraceIcon><TraceTitle>Searched for the checkout build log</TraceTitle></TraceLine></TraceCollapsibleTrigger>
        <TraceCollapsibleContent class="flex flex-wrap gap-1.5"><Badge variant="secondary">vercel.com</Badge><Badge variant="secondary">github.com</Badge><Badge variant="secondary">nextjs.org</Badge></TraceCollapsibleContent>
      </TraceCollapsible>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger><TraceLine><TraceIcon><Icon name="file" /></TraceIcon><TraceTitle>Read the last twelve deploys</TraceTitle></TraceLine></TraceCollapsibleTrigger>
        <TraceCollapsibleContent>Image optimization takes almost four minutes on every deploy. The other steps finish in under a minute.</TraceCollapsibleContent>
      </TraceCollapsible>
      <TraceCollapsible>
        <TraceCollapsibleTrigger><TraceLine status="running"><TraceIcon><Icon name="search" /></TraceIcon><TraceTitle>Searching for the cache key</TraceTitle></TraceLine></TraceCollapsibleTrigger>
        <TraceCollapsibleContent>{cmd("cache key image optimization")}</TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace></TraceCollapsibleContent>
  </TraceCollapsible>) },
  { title: "Sources", render: () => box(<TraceCollapsible defaultOpen>
    <TraceCollapsibleTrigger><TraceLine><TraceTitle>Used {SOURCES.length} sources</TraceTitle></TraceLine></TraceCollapsibleTrigger>
    <TraceCollapsibleContent><Trace>
      {SOURCES.map((s) => <a href={s.href}><TraceLine><TraceIcon><Icon name="globe" /></TraceIcon><TraceTitle>{s.title}</TraceTitle><TraceIcon><Icon name="arrow-up-right" /></TraceIcon></TraceLine></a>)}
    </Trace></TraceCollapsibleContent>
  </TraceCollapsible>) },
  { title: "Whole Turn", render: () => box(<TraceCollapsible defaultOpen>
    <TraceCollapsibleTrigger><TraceLine status="error"><TraceTitle>Worked for 2m 4s, 1 command failed</TraceTitle></TraceLine></TraceCollapsibleTrigger>
    <TraceCollapsibleContent keepMounted class="flex flex-col gap-2">
      <Trace>
        <TraceCollapsible>
          <TraceCollapsibleTrigger><TraceLine><TraceIcon><Icon name="brain" /></TraceIcon><TraceTitle>Thought for 12 seconds</TraceTitle></TraceLine></TraceCollapsibleTrigger>
          <TraceCollapsibleContent class="whitespace-pre-wrap">{REASONING}</TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger><TraceLine status="error"><TraceIcon><Icon name="terminal" /></TraceIcon><TraceTitle>Ran 3 commands, 1 failed</TraceTitle></TraceLine></TraceCollapsibleTrigger>
          <TraceCollapsibleContent keepMounted><Trace>
            <TraceCollapsible>
              <TraceCollapsibleTrigger><TraceLine><TraceIcon><Icon name="terminal" /></TraceIcon><TraceTitle>Ran node --version</TraceTitle></TraceLine></TraceCollapsibleTrigger>
              <TraceCollapsibleContent>{cmd("v24.18.0")}</TraceCollapsibleContent>
            </TraceCollapsible>
            <TraceLine><TraceIcon><Icon name="terminal" /></TraceIcon><TraceTitle>Ran mkdir -p dist</TraceTitle></TraceLine>
            <TraceCollapsible>
              <TraceCollapsibleTrigger><TraceLine status="error"><TraceIcon><Icon name="terminal" /></TraceIcon><TraceTitle>Failed to run pnpm --version</TraceTitle></TraceLine></TraceCollapsibleTrigger>
              <TraceCollapsibleContent>{cmd("command not found: pnpm", "destructive")}</TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace></TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
      <p>Node is installed and pnpm is not. Reading the docs config.</p>
      <Trace><a href="#whole-turn"><TraceLine><TraceIcon><Icon name="file" /></TraceIcon><TraceTitle>Read apps/v4/lib/docs.ts</TraceTitle><TraceIcon><Icon name="chevron-right" /></TraceIcon></TraceLine></a></Trace>
    </TraceCollapsibleContent>
  </TraceCollapsible>) },
];
