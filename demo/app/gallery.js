// One gallery page: a component's (or block's) examples, its port status and notes, and the CLI
// command that adds it. Examples are loaded on demand (dynamic import), so startup stays fast.
import { loadScreen } from "../tw/screen.js";
import { isDark } from "../lib/theme.js";
import { Badge } from "../components/ui/badge.js";
import { Alert, AlertTitle, AlertDescription } from "../components/ui/alert.js";
import { CodeBlock, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle, CodeBlockActions } from "../components/ui/code-block.js";
import { Skeleton } from "../components/ui/skeleton.js";
import { Icon } from "../lib/icons.js";

export class GalleryPage extends Element {
  examples = null;
  error = null;
  this(props) { this.props = props; }
  componentDidMount() {
    const { page } = this.props;
    loadScreen(__DIR__ + "../gallery/" + page.name + ".js").then(({ module, styleset }) => this.componentUpdate({ examples: module.default || [], styleset })).catch((e) => this.componentUpdate({ error: String(e) }));
  }
  render() {
    const { page } = this.props;
    const cmd = page.type === "example" ? "bun tools/build-demo.mjs" : `sciter-cn add ${page.name}`;
    const block = page.type === "block";
    return <div class="flex-1 overflow-y-auto">
      <div class={block ? "flex flex-col gap-6 p-6" : "mx-auto flex w-full max-w-5xl flex-col gap-8 p-6 md:p-10"}>
        <div class="flex flex-col gap-3">
          <div class="flex flex-wrap items-center gap-3">
            <h1 class="cn-font-heading text-3xl font-semibold tracking-tight">{page.title}</h1>
            {page.status === "partial" ? <Badge variant="secondary">partial port</Badge> : page.type !== "example" ? <Badge variant="outline">full port</Badge> : null}
            {page.type !== "example" ? <Badge variant="outline">{page.type}</Badge> : null}
          </div>
          {page.description ? <p class="text-muted-foreground max-w-2xl">{page.description}</p> : null}
          <CodeBlock class="max-w-xl">
            <CodeBlockHeader><CodeBlockTitle><Icon name="terminal" />Terminal</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton value={cmd} /></CodeBlockActions></CodeBlockHeader>
            <CodeBlockContent language="bash">{cmd}</CodeBlockContent>
          </CodeBlock>
          {page.notes ? <Alert class="max-w-3xl"><Icon name="info" /><AlertTitle>Sciter notes</AlertTitle><AlertDescription>{page.notes}</AlertDescription></Alert> : null}
        </div>
        {this.error ? <Alert variant="destructive"><Icon name="circle-x" /><AlertTitle>Could not load the examples</AlertTitle><AlertDescription>{this.error}</AlertDescription></Alert> : null}
        {!this.examples && !this.error ? <div class="flex flex-col gap-3"><Skeleton class="h-6 w-48" /><Skeleton class="h-48 w-full" /></div> : null}
        {(this.examples || []).map((e, i) => <section key={i} class="flex flex-col gap-3" data-example={`${page.name}-${i}`}>
          <h2 class="text-sm font-medium text-muted-foreground">{e.title}</h2>
          {/* The examples' own CSS hangs on a bare wrapper: its reset would strip padding and borders from anything inside. */}
          <div class={block ? "" : "rounded-xl border p-6 md:p-10"}>
            <div data-sw-screen="" class={isDark() ? "dark" : ""} styleset={this.styleset}>
              <div class={block ? "flex" : "flex min-h-12 flex-wrap items-center justify-center gap-4"}>{e.render()}</div>
            </div>
          </div>
        </section>)}
      </div>
    </div>;
  }
}

export default GalleryPage;
