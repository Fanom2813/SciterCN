import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from "../components/ui/code-block.js";
import { Button } from "../components/ui/button.js";
import { highlightLines } from "../lib/highlight.js";
import { Icon } from "../lib/icons.js";

const build = `$ pnpm build
> next build

   ▲ Next.js 16.0.0
   Creating an optimized production build ...
 ✓ Compiled successfully in 4.2s
 ✓ Generating static pages (12/12)`;

const install = `$ pnpm add ai @ai-sdk/react zod
Progress: resolved 412, reused 398, downloaded 14, added 14, done
dependencies:
+ @ai-sdk/react 3.0.12
+ ai 6.0.12
+ zod 4.1.12
Done in 2.8s using pnpm v10.18.0`;

const error = `TypeError: Cannot read properties of undefined (reading 'map')
    at MessageList (components/message-list.tsx:18:22)
    at renderWithHooks (react-dom.development.js:16305:18)
    at mountIndeterminateComponent (react-dom.development.js:20069:13)`;

const source = `import { streamText } from "ai"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    messages,
  })

  return result.toUIMessageStreamResponse()
}`;

const diff = [
  { variant: "default", text: "export function Greeting({ name }: Props) {" },
  { variant: "removed", text: "  return <p>Hello, {name}</p>" },
  { variant: "added", text: '  return <p className="text-sm">Hello, {name}!</p>' },
  { variant: "default", text: "}" },
];

const log = Array.from({ length: 40 }, (_, i) => `[${String(i + 1).padStart(2, "0")}] GET /api/chat 200 in ${12 + ((i * 7) % 40)}ms`).join("\n");

const samples = [
  { title: "Python", language: "python", code: `@app.get("/items/{item_id}")\nasync def read_item(item_id: int, q: str | None = None):\n    """Return one item."""\n    return {"item_id": item_id, "q": q}  # echo` },
  { title: "JSON", language: "json", code: `{\n  "name": "sciter-cn",\n  "private": true,\n  "version": 1.2,\n  "files": ["registry", null]\n}` },
  { title: "Bash", language: "bash", code: `#!/usr/bin/env bash\nset -euo pipefail\nfor f in src/*.js; do\n  echo "building $f" && bun build "$f" --outdir dist\ndone` },
  { title: "HTML", language: "html", code: `<!-- card -->\n<div class="card" data-state="open">\n  <h2>Title &amp; more</h2>\n  <button disabled>Save</button>\n</div>` },
  { title: "CSS", language: "css", code: `.card:hover {\n  color: #0a0a0a;\n  padding: 0 1rem !important;\n}\n@media (min-width: 640px) { .card { width: 50%; } }` },
];

const lines = (code, lang) => highlightLines(code, lang).map((l) => <CodeBlockLine>{l}</CodeBlockLine>);
const box = (kids) => <div class="flex w-full max-w-2xl min-w-0 flex-col gap-4">{kids}</div>;

class ActionsDemo extends Element {
  wrap = false;
  render() {
    return <CodeBlock>
      <CodeBlockHeader>
        <CodeBlockTitle>app/api/chat/route.ts</CodeBlockTitle>
        <CodeBlockActions>
          <Button variant="ghost" size="icon-xs" aria-label="Wrap lines" aria-pressed={this.wrap} class="aria-pressed:text-foreground" id="cb-wrap"><Icon name="text-wrap" /></Button>
          <CodeBlockCopyButton value={source} id="cb-copy" />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent wrap={this.wrap} lineNumbers>{lines(source, "ts")}</CodeBlockContent>
    </CodeBlock>;
  }
  ["on click at #cb-wrap"]() { this.wrap = !this.wrap; this.componentUpdate(); }
}

const chatSrc = Array.from({ length: 24 }, (_, i) => i === 0 ? `export function Chat() {` : i === 23 ? `}` : `  const step${i} = useStep(${i}) // line ${i + 1}`).join("\n");

class ShowMoreDemo extends Element {
  expanded = false;
  render() {
    return <CodeBlock>
      <CodeBlockHeader><CodeBlockTitle>components/chat.tsx</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton value={chatSrc} /></CodeBlockActions></CodeBlockHeader>
      <CodeBlockContent lineNumbers class={this.expanded ? undefined : "max-h-64 scroll-fade-y overflow-y-hidden"}>{lines(chatSrc, "tsx")}</CodeBlockContent>
      <CodeBlockFooter class="justify-center">
        <Button variant="ghost" size="xs" aria-expanded={this.expanded} id="cb-more">
          <Icon name="chevron-down" class={this.expanded ? "rotate-180" : ""} />{this.expanded ? "Show less" : "Show more"}
        </Button>
      </CodeBlockFooter>
    </CodeBlock>;
  }
  ["on click at #cb-more"]() { this.expanded = !this.expanded; this.componentUpdate(); }
}

/** Code arriving a few characters at a time, highlighted incrementally. */
class StreamingDemo extends Element {
  pos = 0;
  componentDidMount() { this.play(); }
  play() {
    this.pos = 0;
    this.timer(16, () => { this.pos = Math.min(source.length, this.pos + 4); this.componentUpdate(); return this.pos < source.length; });
  }
  render() {
    const code = source.slice(0, this.pos);
    return <div class="flex flex-col gap-4">
      <CodeBlock>
        <CodeBlockHeader><CodeBlockTitle>route.ts</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton value={code} /></CodeBlockActions></CodeBlockHeader>
        <CodeBlockContent>{lines(code, "ts")}</CodeBlockContent>
      </CodeBlock>
      <Button variant="outline" size="sm" class="self-start" id="cb-replay" disabled={this.pos < source.length}>Replay</Button>
    </div>;
  }
  ["on click at #cb-replay"]() { this.play(); }
}

export default [
  { title: "Plain", render: () => box(<CodeBlock><CodeBlockContent>{build}</CodeBlockContent></CodeBlock>) },
  { title: "Wrap", render: () => box(<CodeBlock><CodeBlockContent wrap>{error}</CodeBlockContent></CodeBlock>) },
  { title: "Line Numbers", render: () => box(<CodeBlock><CodeBlockContent lineNumbers>{lines(source, "ts")}</CodeBlockContent></CodeBlock>) },
  { title: "Header", render: () => box(<CodeBlock>
    <CodeBlockHeader><CodeBlockTitle><Icon name="terminal" />Terminal</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton value={install} id="cb-copy-install" /></CodeBlockActions></CodeBlockHeader>
    <CodeBlockContent>{install}</CodeBlockContent>
  </CodeBlock>) },
  { title: "Actions", render: () => box(<ActionsDemo />) },
  { title: "Destructive", render: () => box(<CodeBlock variant="destructive">
    <CodeBlockHeader><CodeBlockTitle>Error</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton value={error} /></CodeBlockActions></CodeBlockHeader>
    <CodeBlockContent wrap>{error}</CodeBlockContent>
  </CodeBlock>) },
  { title: "Diff", render: () => box(<CodeBlock>
    <CodeBlockHeader><CodeBlockTitle>components/greeting.tsx</CodeBlockTitle></CodeBlockHeader>
    <CodeBlockContent lineNumbers>{highlightLines(diff.map((d) => d.text).join("\n"), "tsx").map((l, i) => <CodeBlockLine variant={diff[i].variant}>{l}</CodeBlockLine>)}</CodeBlockContent>
  </CodeBlock>) },
  { title: "Highlighted Lines", render: () => box(<CodeBlock><CodeBlockContent lineNumbers>
    {highlightLines(source, "ts").map((l, i) => <CodeBlockLine variant={i >= 5 && i <= 8 ? "highlighted" : "default"}>{l}</CodeBlockLine>)}
  </CodeBlockContent></CodeBlock>) },
  { title: "Height", render: () => box(<CodeBlock>
    <CodeBlockHeader><CodeBlockTitle>Logs</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton value={log} /></CodeBlockActions></CodeBlockHeader>
    <CodeBlockContent class="max-h-48 scroll-fade-y">{log}</CodeBlockContent>
  </CodeBlock>) },
  { title: "Show More", render: () => box(<ShowMoreDemo />) },
  { title: "Syntax Highlighting", render: () => box(<CodeBlock>
    <CodeBlockHeader><CodeBlockTitle><Icon name="file-code" />app/api/chat/route.ts</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton value={source} /></CodeBlockActions></CodeBlockHeader>
    <CodeBlockContent lineNumbers>{lines(source, "ts")}</CodeBlockContent>
  </CodeBlock>) },
  { title: "Empty", render: () => box(<CodeBlock><CodeBlockContent>{""}</CodeBlockContent></CodeBlock>) },
  { title: "Small", render: () => box(<>
    <CodeBlock size="sm">
      <CodeBlockHeader><CodeBlockTitle><Icon name="terminal" />pnpm add ai @ai-sdk/react zod</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton value={install} /></CodeBlockActions></CodeBlockHeader>
      <CodeBlockContent wrap>{install}</CodeBlockContent>
    </CodeBlock>
    <CodeBlock size="sm" variant="destructive"><CodeBlockContent wrap>{error}</CodeBlockContent></CodeBlock>
  </>) },
  { title: "Floating Actions", render: () => box(<CodeBlock>
    <CodeBlockActions><CodeBlockCopyButton value={source} /></CodeBlockActions>
    <CodeBlockContent language="ts">{source}</CodeBlockContent>
  </CodeBlock>) },
  { title: "Start Line", render: () => box(<CodeBlock><CodeBlockContent lineNumbers startLine={41}>{lines(source.split("\n").slice(5, 9).join("\n"), "ts")}</CodeBlockContent></CodeBlock>) },
  { title: "Streaming", render: () => box(<StreamingDemo />) },
  { title: "Languages", render: () => box(samples.map((s) => <CodeBlock>
    <CodeBlockHeader><CodeBlockTitle>{s.title}</CodeBlockTitle></CodeBlockHeader>
    <CodeBlockContent language={s.language}>{s.code}</CodeBlockContent>
  </CodeBlock>)) },
];
