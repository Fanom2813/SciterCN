// json-render playground: edit a spec (nested tree, flat spec or JSONL patches), render it live with
// the shadcn catalog, stream it patch by patch, validate it, and read the catalog's LLM prompt.
import { Button } from "../components/ui/button.js";
import { Badge } from "../components/ui/badge.js";
import { Textarea } from "../components/ui/textarea.js";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs.js";
import { Alert, AlertTitle, AlertDescription } from "../components/ui/alert.js";
import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle, CodeBlockActions, CodeBlockCopyButton } from "../components/ui/code-block.js";
import { Icon } from "../lib/icons.js";
import { Renderer } from "../components/agent/renderer.js";
import { shadcnComponents } from "../components/agent/shadcn-components.js";
import { shadcnCatalog } from "../components/agent/shadcn-catalog.js";
import { nestedToFlat, createSpecStreamCompiler, specToPatches } from "../components/agent/json-render.js";
import { SCRIPTS } from "../agent-scripts.js";

const EXAMPLES = SCRIPTS.slice(0, 5).map((s) => {
  const text = typeof s.reply === "function" ? s.reply("") : s.reply;
  return text.match(/```spec\n([\s\S]*?)\n```/)?.[1] || "";
});

function parse(src) {
  src = src.trim();
  if (!src) return { spec: null };
  if (src.startsWith("{\"op\"")) {
    const c = createSpecStreamCompiler();
    c.push(src + "\n");
    return { spec: c.getResult(), format: "JSONL patches" };
  }
  const obj = JSON.parse(src);
  if (obj.root && obj.elements) return { spec: obj, format: "flat spec" };
  if (obj.type) return { spec: nestedToFlat(obj), format: "nested tree" };
  throw new Error("expected JSONL patches, a flat spec {root, elements} or a nested tree {type, props, children}");
}

export class PlaygroundPage extends Element {
  src = EXAMPLES[0];
  spec = null;
  error = null;
  format = "";
  key = 1;
  this() {}
  componentDidMount() { this.apply(this.src); }
  apply(src) {
    try { const r = parse(src); this.componentUpdate({ src, spec: r.spec, format: r.format, error: null, key: this.key + 1 }); }
    catch (e) { this.componentUpdate({ src, error: String(e.message || e) }); }
  }
  stream() {
    const lines = specToPatches(this.spec || { root: "", elements: {} }).split("\n");
    const c = createSpecStreamCompiler();
    let i = 0;
    this.componentUpdate({ spec: { root: "", elements: {}, state: {} }, key: this.key + 1 });
    const tick = () => {
      if (i >= lines.length) return;
      const { result } = c.push(lines[i++] + "\n");
      this.componentUpdate({ spec: { ...result, elements: { ...result.elements } } });
      setTimeout(tick, 60);
    };
    tick();
  }
  ["on input at textarea"](evt, ta) {
    clearTimeout(this.t);
    this.t = setTimeout(() => this.apply(ta.value), 300);
  }
  render() {
    const v = this.spec ? shadcnCatalog.validate(this.spec) : { ok: true, problems: [] };
    return <div class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:flex-row">
      <div class="flex min-w-0 flex-col gap-3 lg:w-[44%]">
        <div class="flex flex-wrap items-center gap-2">
          {["Dashboard", "Sign-up", "Todo", "Settings", "Team"].map((n, i) => <Button key={n} size="sm" variant="outline" onClick={() => { const ta = this.$("textarea"); if (ta) ta.value = EXAMPLES[i]; this.apply(EXAMPLES[i]); }}>{n}</Button>)}
          <div class="flex-1" />
          <Button id="pg-stream" size="sm" onClick={() => this.stream()}><Icon name="play" data-icon="inline-start" />Stream</Button>
        </div>
        <Textarea id="pg-src" class="min-h-80 flex-1 font-mono text-xs" value={this.src} spellcheck="false" />
        <div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {this.format ? <Badge variant="outline">{this.format}</Badge> : null}
          {this.spec ? <span>{Object.keys(this.spec.elements || {}).length} elements</span> : null}
          {v.ok ? <Badge variant="secondary"><Icon name="circle-check" />valid against the catalog</Badge> : <Badge variant="destructive">{v.problems.length} problems</Badge>}
        </div>
        {this.error ? <Alert variant="destructive"><Icon name="circle-x" /><AlertTitle>Parse error</AlertTitle><AlertDescription>{this.error}</AlertDescription></Alert> : null}
        {!v.ok ? <Alert><Icon name="triangle-alert" /><AlertTitle>Validation</AlertTitle><AlertDescription>{v.problems.slice(0, 6).join(" · ")}</AlertDescription></Alert> : null}
      </div>
      <div class="flex min-w-0 flex-1 flex-col">
        <Tabs defaultValue="preview" class="flex-1">
          <TabsList><TabsTrigger value="preview">Preview</TabsTrigger><TabsTrigger value="prompt">Catalog prompt</TabsTrigger><TabsTrigger value="schema">JSON Schema</TabsTrigger></TabsList>
          <TabsContent value="preview"><div class="rounded-xl border p-4 md:p-6">{this.spec ? <Renderer key={this.key} spec={this.spec} registry={shadcnComponents} /> : null}</div></TabsContent>
          <TabsContent value="prompt"><CodeBlock><CodeBlockHeader><CodeBlockTitle>system prompt ({shadcnCatalog.componentNames.length} components)</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton value={shadcnCatalog.prompt({ mode: "inline" })} /></CodeBlockActions></CodeBlockHeader>
            <CodeBlockContent class="max-h-[520px]" wrap>{shadcnCatalog.prompt({ mode: "inline" })}</CodeBlockContent></CodeBlock></TabsContent>
          <TabsContent value="schema"><CodeBlock><CodeBlockHeader><CodeBlockTitle>spec.schema.json</CodeBlockTitle></CodeBlockHeader>
            <CodeBlockContent class="max-h-[520px]" language="json">{JSON.stringify(shadcnCatalog.jsonSchema(), null, 2).slice(0, 12000)}</CodeBlockContent></CodeBlock></TabsContent>
        </Tabs>
      </div>
    </div>;
  }
}

export default PlaygroundPage;
