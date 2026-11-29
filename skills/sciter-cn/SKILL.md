---
name: sciter-cn
description: Build Sciter (sciter-js) desktop UIs with SciterCN, the shadcn/ui port for Sciter: create projects (`sciter-cn init` with style/theme/font/icon library), add shadcn components and blocks (`add`, `diff`, `update`), switch themes/styles/icons/fonts, compile Tailwind classes to Sciter CSS (`build`), and render agent-generated UI from json-render specs (`catalog`, Renderer, agent-client). Use whenever building or restyling a Sciter app with shadcn-style components, or generating UI from an LLM inside a Sciter app.
---

# SciterCN: shadcn/ui for Sciter

SciterCN ports the shadcn/ui catalog to Sciter, a desktop HTML/CSS/JS engine (not a browser). Components
are Reactor (Sciter's built-in JSX) and use ordinary Tailwind classes, which SciterWind compiles to Sciter
CSS. The CLI follows shadcn's workflow. CLI: `bun /path/to/SciterCN/bin/sciter-cn.mjs` (alias `sciter-cn`).

## Workflow
```sh
sciter-cn init my-app --style nova --base-color neutral --theme blue --icons lucide --font inter   # or --preset maia
sciter-cn add button dialog dropdown-menu sidebar chart login-03     # dependencies included
sciter-cn build -w                                                   # Tailwind → tw.css on save
scapp my-app/index.htm        # or: sciteragent open my-app/index.htm (test/inspect)
```
- `diff [item]` shows upstream vs local changes. `update <item>|--all` re-installs and keeps local edits unless you pass `--force`.
- `theme --base-color zinc --theme violet --radius large --menu-accent bold`, `style maia`, `icons tabler`, `font geist [--heading]`, `preset apply lyra`
- `list [--type ui|block|chart|agent]`, `search menu`, `view dialog`, `info`
- Catalog: 65 components, 30 blocks (`dashboard-01`, `login-01..05`, `signup-01..05`, `sidebar-01..16`,
  `preview`, `preview-02`, `preview-03`) and shadcn's 70 charts as blocks (`chart-area-default`,
  `chart-bar-interactive`, `chart-pie-donut-text`, `chart-radar-dots`, `chart-radial-stacked`, `chart-tooltip-*` …):
  `import { ChartAreaInteractive } from "./components/blocks/chart-area-interactive/chart-area-interactive.js"`.
- Charts: `ChartContainer config={{ desktop: { label, color: "var(--chart-1)" } }}`, then series use
  `var(--color-desktop)`. Chart colours are inline custom properties, not an injected <style>.
- `catalog --prompt|--json|--validate spec.json`: the agent-UI catalog
- `mcp`: MCP server. Claude Code: `claude mcp add sciter-cn -- bun …/bin/sciter-cn.mjs mcp`

Options: 8 styles (vega nova maia lyra mira luma sera rhea), 7 base colours plus 24 accent themes, 26 fonts, and 13 icon
libraries (lucide tabler hugeicons phosphor remixicon heroicons bootstrap iconoir ionicons material fluent
mingcute simple).

## Using components (shadcn API, Reactor JSX)
```jsx
import { Button } from "./components/ui/button.js";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from "./components/ui/dialog.js";
import { Icon } from "./lib/icons.js";
<Dialog><DialogTrigger><Button variant="outline"><Icon name="pencil" />Edit</Button></DialogTrigger>
  <DialogContent><DialogHeader><DialogTitle>Edit profile</DialogTitle></DialogHeader>…</DialogContent></Dialog>
```
- Props match shadcn (variant, size, open/defaultOpen/onOpenChange, value/defaultValue/onValueChange, asChild, side/align).
- Mount with `document.body.content(<App />)`. Restyle with Tailwind classes (`class="…"`).
- Icons use lucide names, and the names must be literal strings so the icon scanner finds them.
- Toasts: `import { Toaster, toast } from "./components/ui/sonner.js"`. Render `<Toaster />` once, outside flex layouts.
- Live theming: `import { applyTheme, setDark, followSystemTheme } from "./lib/theme.js"` (run `sciter-cn themes` first).

## Sciter rules that bite (details: SciterCN docs/AUTHORING.md)
- Not a browser. Overlays are native Sciter popups (popover, menus, select, tooltip) or in-window modal
  layers (dialog, sheet, drawer).
- Valueless JSX attributes arrive as `""`, which is falsy. `disabled={false}` becomes the attribute "false". Use the
  `on()` and `rest()` helpers from lib/utils.js.
- In class components, call `takeClass(this, props)` first in `this()`. The render root must be a plain element.
- There's no `display: contents`, `order`, `*-reverse`, backdrop blur, `aspect-*` (use `height: width(56%)`), sticky or container
  queries. Use `w-[*]` (flex unit) to fill a row, because `w-fit max-w-*` acts as a minimum.
- No CSS can be added after load, so every class must appear literally in source (no `bg-${x}`).
- Check pages with SciterAgent: `sciteragent open page.htm`, then `snapshot`, `click`, `screenshot`, and `doctor` for errors.

## Agent UI (json-render for Sciter)
An LLM emits a spec (JSONL RFC 6902 patches) that is limited to the catalog. The app renders it with SciterCN components:
```jsx
import { Renderer } from "./components/agent/renderer.js";
import { shadcnComponents } from "./components/agent/shadcn-components.js";
import { shadcnCatalog } from "./components/agent/shadcn-catalog.js";
import { createAgent } from "./components/agent/agent-client.js";
const agent = createAgent({ provider: "anthropic", apiKey, system: shadcnCatalog.prompt({ mode: "inline" }) });
await agent.send(messages, { onText, onSpec: (spec) => (current = spec) });
<Renderer spec={current} registry={shadcnComponents} handlers={{ save: async (params) => … }} />
```
The spec format is compatible with vercel-labs/json-render: `$state`, `$bindState`, `$cond`, `$template`, `visible`,
`repeat`, `on: { press: { action: "setState" } }`, and `watch`.
