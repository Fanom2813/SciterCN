# SciterCN

**shadcn/ui for [Sciter](https://sciter.com): the component catalog, the CLI workflow, every style,
theme, font and icon library, and generative UI for agents. Desktop apps, not web pages.**

SciterCN ports shadcn/ui to Sciter's engine. Components are Reactor (Sciter's built-in JSX), styled with
ordinary Tailwind classes that [SciterWind](../SciterWind) compiles to Sciter CSS. Overlays use Sciter's
native popup windows and in-window modal layers. A port of
[json-render](https://github.com/vercel-labs/json-render) lets an LLM build UIs from the same catalog.

```sh
sciter-cn init my-app --style maia --base-color zinc --theme violet --icons phosphor --font figtree
sciter-cn add dialog dropdown-menu sidebar login-03 chart-area-interactive
sciter-cn build -w
scapp my-app/index.htm
```

![The demo's agent chat building a sales dashboard from the shadcn catalog](docs/images/demo-chat.png)

![sidebar-07 block with the violet theme in dark mode](docs/images/demo-dark-violet.png)

![shadcn's area charts in the demo](docs/images/demo-charts.png)

## What's in it

| | |
|---|---|
| **Catalog** | All of shadcn/ui: 65 components (the full Base UI catalog plus `form`), 30 blocks (dashboard, logins, sign-ups, 16 sidebar layouts, previews) and the 70-chart catalog (area, bar, line, pie, radar, radial, tooltip) on recharts-style SVG charts. See [docs/COMPONENTS.md](docs/COMPONENTS.md) for per-item status |
| **CLI** | `init`, `add`, `diff`, `update`, `remove`, `list`, `search`, `view`, `info`, `theme`, `style`, `font`, `icons`, `themes`, `preset`, `build`, `catalog`, `skill`, `mcp` |
| **Design system** | All 8 shadcn styles (vega, nova, maia, lyra, mira, luma, sera, rhea), 7 base colours plus 24 accent themes, 5 radii, 2 menu accents, solid or translucent menus, 26 fonts, shadcn's 24 presets |
| **Icons** | 13 free libraries, about 32,000 icons: lucide, tabler, hugeicons (free), phosphor, remix, heroicons, bootstrap, iconoir, ionicons, material symbols, fluent, mingcute, simple-icons. Components use lucide names, mapped to your library; only the icons you use ship |
| **Agent UI** | json-render for Sciter: catalog, LLM system prompt, JSON Schema, streaming JSONL patches, `$state`/`$bindState`/`$cond`/`$template`, visibility, actions, watchers, a Renderer with the 36 shadcn catalog types, and a Claude client (raw HTTP) plus an offline scripted agent |
| **For agents** | An MCP server (`sciter-cn mcp`), a Claude skill (`sciter-cn skill install`) and `catalog --prompt` |
| **Demo** | [demo/](demo/): a ChatGPT-style agent chat with generative UI, a spec playground, every component's examples, blocks, charts and live theming. Built by the CLI itself (`bun tools/build-demo.mjs`) |

## Requirements

- [Bun](https://bun.sh) ≥ 1.1 (the CLI and SciterWind run on Bun)
- the [Sciter JS SDK](https://sciter.com/download/) (`scapp`, or your own host)
- [SciterWind](../SciterWind) checked out next to SciterCN (or set `SCITERWIND=/path/to/SciterWind`)
- optional: [SciterAgent](../SciterAgent), to drive, screenshot and debug Sciter windows from the CLI

## Quick start

```sh
alias sciter-cn="bun /path/to/SciterCN/bin/sciter-cn.mjs"
sciter-cn init my-app                        # nova style, neutral theme, Inter, lucide; starter app included
cd my-app && sciter-cn add card dialog sonner
sciter-cn build -w                           # rebuild tw.css on save
```

`init` creates:

```
components.json         design system + aliases + what's installed (with hashes, for diff/update)
sciterwind.css          SciterWind input: @import "sciterwind"; the sciter-cn layer; your theme block
fonts.css, fonts/       the chosen fonts (woff2), downloaded once and cached
lib/                    utils (cn, cva), primitives, theme, sciter-cn.css, icons.js (generated)
components/ui/          installed components (yours to edit)
index.htm, main.js      the starter app
tw.css                  compiled CSS: only the classes you use
```

```jsx
import { Button } from "./components/ui/button.js";
import { Card, CardHeader, CardTitle, CardContent } from "./components/ui/card.js";
import { Icon } from "./lib/icons.js";

document.body.content(<Card class="m-8 max-w-sm">
  <CardHeader><CardTitle>Hello Sciter</CardTitle></CardHeader>
  <CardContent><Button><Icon name="sparkles" />Click me</Button></CardContent>
</Card>);
```

## Commands

| Command | |
|---|---|
| `init [dir]` | `--preset`, `--style`, `--base-color`, `--theme`, `--chart-color`, `--icons`, `--font`, `--font-heading`, `--radius`, `--menu-accent`, `--menu-color`, `--template app\|blank`, `--all`, `--no-fonts` |
| `add <item…>` | with dependencies; `--all` adds every component, `--everything` every item; `--overwrite`, `--dry-run` |
| `diff [item…]` | which installed files differ from the registry (for your style), and whether you or upstream changed them |
| `update <item…>\|--all` | re-install; files you edited are kept unless you pass `--force` |
| `remove <item…>` | refuses while other installed items depend on it (`--force`) |
| `list`, `search`, `view`, `info` | browse the catalog; `view` prints the source rendered for your style |
| `theme …` / `theme list` | rewrite the theme block in sciterwind.css (base colour, theme, chart colour, radius, menu accent); `--menu-color default-translucent` re-renders installed components with frosted menus |
| `style <name>` | re-render every installed component for another shadcn style |
| `font <name> [--heading]` / `font list` | download and switch fonts |
| `icons [lib]` / `icons list` | switch icon library; regenerates lib/icons.js |
| `themes` | write lib/themes.js (every theme as runtime data, for live theme pickers) |
| `preset list\|apply <name>` | shadcn's presets (style + theme + font + icons) |
| `build [-w] [--minify]` | regenerate icons, then compile with SciterWind |
| `catalog [--prompt\|--json\|--validate f]` | the agent-UI catalog as a system prompt, a JSON Schema, or a spec check |
| `skill install\|status\|uninstall` | install the Claude skill |
| `mcp` | MCP server (stdio): list/search/view/add items, init projects, design system, find icons, catalog prompt, validate specs |

## How the port works

```
shadcn style-*.css ──createStyleMap──▶ cn-* → Tailwind classes ─┐
registry/ui/*.js (Reactor JSX, cn-* placeholders) ──────────────┼─ add ─▶ components/ui/*.js (plain Tailwind)
                                                                │              │
                    sciter patches (engine gaps) ───────────────┘              ▼
                                              SciterWind: scan → Tailwind v4 → Sciter CSS → tw.css
```

- **Styles, the way shadcn does it.** Components carry shadcn's `cn-*` placeholders. `add` replaces them
  with the chosen style's utilities, taken from shadcn's own `style-*.css` files, and merges with
  tailwind-merge. So all 8 styles work for every component, and installed files are plain, editable Tailwind.
- **Static CSS.** Sciter can't add CSS after the page loads, so every class is written literally and
  SciterWind compiles only what's used. A typical app's tw.css is 20–60 KB; the full demo is about 240 KB.
- **Native behaviour.** Popovers, menus, selects, tooltips and hover cards are Sciter popup windows:
  they can extend past the app window and close on outside click and focus loss natively. Dialogs, sheets
  and drawers are modal layers with a focus trap. Resizable uses `<frameset>`, scroll-area uses
  `overflow: scroll-indicator`, and aspect-ratio uses `height: width(%)`.
- **Engine findings.** Everything Sciter does differently from a browser is collected in
  [docs/AUTHORING.md](docs/AUTHORING.md), and SciterWind's side in `../SciterWind/docs/ENGINE-FINDINGS.md`.

## Agent UI

```jsx
import { Renderer } from "./components/agent/renderer.js";
import { shadcnComponents } from "./components/agent/shadcn-components.js";
import { shadcnCatalog } from "./components/agent/shadcn-catalog.js";
import { createAgent } from "./components/agent/agent-client.js";

const agent = createAgent({ provider: "anthropic", apiKey, system: shadcnCatalog.prompt({ mode: "inline" }) });
let spec = null;
await agent.send([{ role: "user", content: "Build a sign-up form" }], { onText: (t) => …, onSpec: (s) => (spec = s) });
document.body.content(<Renderer spec={spec} registry={shadcnComponents} />);
```

See [docs/AGENT-UI.md](docs/AGENT-UI.md) for the spec format, actions, state and streaming, and for what
SciterCN borrows from json-render and shadcn's AI components.

## Docs

- [docs/COMPONENTS.md](docs/COMPONENTS.md): every shadcn component and block, ported status, Sciter notes
- [docs/AUTHORING.md](docs/AUTHORING.md): writing components for Sciter; every engine fact we hit
- [docs/AGENT-UI.md](docs/AGENT-UI.md): generative UI with json-render specs
- [docs/FINDINGS.md](docs/FINDINGS.md): what worked, what didn't, and the workarounds
- [skills/sciter-cn/SKILL.md](skills/sciter-cn/SKILL.md): the Claude skill

## Development

```sh
bun tools/build-registry.mjs            # registry/registry.json from registry/**
bun tools/check.mjs --dev me button     # install into a dev project, build, open in Sciter, screenshot
bun test test/                          # CLI end-to-end tests (no GUI)
bun tools/build-demo.mjs                # rebuild the demo with the CLI
bun tools/docs.mjs                      # regenerate docs/COMPONENTS.md
bun tools/build-icons.mjs               # rebuild icon libraries from node_modules
bun tools/extract-themes.mjs ../../ref/shadcn/apps/v4   # refresh themes/fonts/presets from shadcn
```

Navigating the code with CodeGrapher (the `codegrapher` CLI): `codegrapher init` indexes the workspace, then
`codegrapher query openLayer --brief` and `codegrapher node "<id>" --source` give symbols and source. The
registry's `@/lib/…` alias imports are not resolved into call edges, so to find who uses a helper, filter
the `import` nodes that `query` returns (e.g. `isOf` has 29 importers, `openLayer` 5).

## License

MIT. Ports of shadcn/ui (MIT, see `registry/SHADCN-LICENSE.md`) and json-render (Apache-2.0). Icon sets
are under their own licenses (ISC, MIT, Apache-2.0, CC0); `sciter-cn icons list` shows each one.
