// Overview: what SciterCN is, the numbers, the CLI, and a few live components.
import { Button } from "../components/ui/button.js";
import { Badge } from "../components/ui/badge.js";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "../components/ui/card.js";
import { Input } from "../components/ui/input.js";
import { Label } from "../components/ui/label.js";
import { Switch } from "../components/ui/switch.js";
import { Slider } from "../components/ui/slider.js";
import { Progress } from "../components/ui/progress.js";
import { Avatar, AvatarFallback } from "../components/ui/avatar.js";
import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle, CodeBlockActions, CodeBlockCopyButton } from "../components/ui/code-block.js";
import { Icon } from "../lib/icons.js";
import { PAGES } from "../gallery/index.js";

const CLI = `# a new Sciter app with a style, theme, font and icon library
sciter-cn init my-app --style maia --base-color zinc --theme violet --icons phosphor --font figtree
cd my-app
sciter-cn add dialog dropdown-menu sidebar chart   # with dependencies, restyled for maia
sciter-cn diff                                      # what changed upstream / locally
sciter-cn update --all                              # re-install (keeps local edits unless --force)
sciter-cn theme --theme emerald --radius large      # rewrite the theme block, rebuild
sciter-cn icons tabler                              # switch icon library (only used icons ship)
sciter-cn build -w                                  # Tailwind → Sciter CSS on save
sciter-cn catalog --prompt                          # agent-UI system prompt (json-render)
sciter-cn mcp                                       # MCP server for coding agents`;

const STATS = (ui, blocks) => [
  { value: ui, label: "components", icon: "component" },
  { value: blocks, label: "blocks", icon: "layout-template" },
  { value: 8, label: "styles", icon: "swatch-book" },
  { value: 31, label: "themes", icon: "palette" },
  { value: 26, label: "fonts", icon: "type" },
  { value: 13, label: "icon libraries", icon: "shapes" },
];

export function OverviewPage({ go }) {
  const ui = PAGES.filter((p) => p.type === "ui").length, blocks = PAGES.filter((p) => p.type === "block").length;
  return <div class="flex-1 overflow-y-auto">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-10 p-6 md:p-10">
      <section class="flex flex-col items-start gap-4">
        <Badge variant="secondary"><Icon name="layers" />shadcn/ui · SciterWind · json-render</Badge>
        <h1 class="cn-font-heading text-4xl font-bold tracking-tight md:text-5xl">shadcn/ui for Sciter.</h1>
        <p class="max-w-2xl text-lg text-muted-foreground">The whole shadcn catalog as native Sciter components, the shadcn CLI workflow, every style, theme, font and icon library — and generative UI for agents. This app is built with it.</p>
        <div class="flex flex-wrap gap-2">
          <Button id="ov-chat" onClick={() => go("chat")}><Icon name="message-circle" data-icon="inline-start" />Try the agent</Button>
          <Button variant="outline" onClick={() => go("c/button")}>Browse components</Button>
          <Button variant="ghost" onClick={() => go("theming")}>Themes</Button>
        </div>
      </section>
      <section class="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {STATS(ui, blocks).map((s) => <Card key={s.label} size="sm"><CardContent class="flex flex-col gap-1">
          <Icon name={s.icon} class="size-5 text-muted-foreground" /><div class="text-2xl font-semibold tabular-nums">{s.value}</div><div class="text-xs text-muted-foreground">{s.label}</div>
        </CardContent></Card>)}
      </section>
      <CodeBlock>
        <CodeBlockHeader><CodeBlockTitle><Icon name="terminal" />The CLI</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton value={CLI} /></CodeBlockActions></CodeBlockHeader>
        <CodeBlockContent language="bash">{CLI}</CodeBlockContent>
      </CodeBlock>
      <section class="flex flex-col gap-4 md:flex-row">
        <Card class="flex-1">
          <CardHeader><CardTitle>Create an account</CardTitle><CardDescription>Enter your email below to create your account.</CardDescription></CardHeader>
          <CardContent class="flex flex-col gap-4">
            <div class="flex flex-col gap-2"><Label for="ov-email">Email</Label><Input id="ov-email" placeholder="m@example.com" /></div>
            <div class="flex items-center justify-between"><Label for="ov-news">Newsletter</Label><Switch id="ov-news" defaultChecked /></div>
            <div class="flex flex-col gap-3"><Label>Volume</Label><Slider defaultValue={[60]} max={100} /></div>
          </CardContent>
          <CardFooter><Button class="w-full">Create account</Button></CardFooter>
        </Card>
        <Card class="flex-1">
          <CardHeader><CardTitle>Team</CardTitle><CardDescription>Invite your team members to collaborate.</CardDescription></CardHeader>
          <CardContent class="flex flex-col gap-4">
            {[["Sofia Davis", "Owner", 92], ["Jackson Lee", "Developer", 64], ["Isabella Nguyen", "Designer", 38]].map(([n, r, p]) => <div key={n} class="flex items-center gap-3">
              <Avatar><AvatarFallback>{n.split(" ").map((w) => w[0]).join("")}</AvatarFallback></Avatar>
              <div class="flex min-w-0 flex-1 flex-col gap-1"><div class="flex items-center justify-between text-sm"><span class="font-medium">{n}</span><span class="text-muted-foreground">{r}</span></div><Progress value={p} /></div>
            </div>)}
          </CardContent>
        </Card>
      </section>
    </div>
  </div>;
}

export default OverviewPage;
