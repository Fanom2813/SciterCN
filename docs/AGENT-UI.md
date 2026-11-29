# Agent UI: generative UI in Sciter

SciterCN includes a port of [json-render](https://github.com/vercel-labs/json-render) (Vercel Labs,
Apache-2.0). An LLM emits a JSON spec limited to a catalog of components, and the app renders it with
SciterCN components. The spec format, expressions, actions and the prompt are compatible with json-render's,
so specs and prompts written for json-render work here unchanged.

```sh
sciter-cn add renderer shadcn-components shadcn-catalog agent-client   # json-render core comes along
sciter-cn catalog --prompt        # the system prompt for your LLM
sciter-cn catalog --json          # JSON Schema of a spec (structured output)
sciter-cn catalog --validate spec.json
```

## Modules (`components/agent/`)

| Module | |
|---|---|
| `json-render.js` | JSON Pointer state helpers, RFC 6902 patches, `createSpecStreamCompiler`, `createMixedStreamParser` (text + ```spec fences), `nestedToFlat`, `specToPatches`, `createStateStore`, expressions and visibility, `executeAction`, the `s` schema builder (zod-like) and `defineCatalog` (prompt, JSON Schema, validate) |
| `renderer.js` | `<Renderer spec registry handlers store functions confirm onAction loading>` and `defineRegistry` |
| `shadcn-catalog.js` | json-render's 36 shadcn component definitions (props, descriptions, events), converted from zod |
| `shadcn-components.js` | Implementations of the 36 types with SciterCN components |
| `agent-client.js` | `createAgent({ provider: "anthropic" \| "scripted" })`: Claude over raw HTTP (default model `claude-opus-5-5`, server-side refusal fallbacks) or an offline scripted agent; replies replay through the stream parser |

## Spec

```json
{
  "root": "card",
  "elements": {
    "card":  { "type": "Card", "props": { "title": "Today" }, "children": ["input", "add", "list"] },
    "input": { "type": "Input", "props": { "label": "Task", "name": "task", "value": { "$bindState": "/draft" } } },
    "add":   { "type": "Button", "props": { "label": "Add" },
               "on": { "press": { "action": "pushState", "params": { "statePath": "/todos", "value": { "title": { "$state": "/draft" } }, "clearStatePath": "/draft" } } } },
    "list":  { "type": "Stack", "props": {}, "repeat": { "statePath": "/todos" }, "children": ["item"] },
    "item":  { "type": "Checkbox", "props": { "label": { "$item": "title" }, "name": "t", "checked": { "$bindItem": "done" } } }
  },
  "state": { "draft": "", "todos": [] }
}
```

- **Expressions:**
  - `{ "$state": "/path" }` reads state.
  - `{ "$bindState": "/path" }` binds two ways (inputs write back).
  - `{ "$item": "field" }`, `{ "$index": true }` and `{ "$bindItem": "field" }` work inside `repeat`.
  - `{ "$template": "Hi ${/user/name}" }` builds strings.
  - `{ "$cond": <condition>, "$then": a, "$else": b }` picks a value.
  - `{ "$computed": "fn", "args": {…} }` calls a function from `functions`.
- **Visibility:** `"visible": { "$state": "/x", "eq": 1 }` supports `eq`, `neq`, `gt`, `gte`, `lt`, `lte` and `not`. An array means AND; use `$and`/`$or` for explicit groups.
- **Events and actions:**
  - `"on": { "press": { "action": "…", "params": {…}, "confirm": {…}, "onSuccess": {…}, "onError": {…} } }`.
  - Built in: `setState`, `pushState`, `removeState`, `toggleState`.
  - Custom actions are `handlers` passed to the Renderer.
- **Watchers:** `"watch": { "/form/country": { "action": "loadCities" } }` fires when a value changes.
- **Streaming (SpecStream):** one RFC 6902 patch per line. `/root` comes first, then elements and the state they use.

## Rendering a stream

```jsx
import { createMixedStreamParser } from "./components/agent/json-render.js";
const parser = createMixedStreamParser({ onText: (t) => (text += t), onSpec: (s) => renderer.setSpec(s) });
for await (const chunk of source) parser.push(chunk);   // any text slices: partial lines are buffered
parser.end();
```

Keep one `<Renderer>` per spec and pass it the growing spec; Reactor's `patch()` updates only what changed.
State keys that arrive later in the stream are copied into the store, unless the user has already
edited them.

**Sciter note:** `fetch()` has no streaming reader, so `agent-client.js` fetches the whole reply and replays
it through the parser in chunks. The user still sees text and UI appear progressively, and the code path
is the same as true streaming. A host app with a native HTTP stream (or a WebSocket) can push chunks
straight into the parser.

## Custom catalogs

```js
import { s, defineCatalog } from "./components/agent/json-render.js";
import { shadcnComponentDefinitions as d } from "./components/agent/shadcn-catalog.js";
export const catalog = defineCatalog({
  components: { Card: d.Card, Stack: d.Stack, Metric: { props: s.object({ label: s.string(), value: s.string() }), description: "A KPI" } },
  actions: { refresh: { description: "Reload the data" } },
});
const registry = { ...shadcnComponents, Metric: ({ props }) => <div class="text-2xl font-semibold">{props.value}</div> };
```

Registry entries must be **function components**. They receive `{ props, children, emit, bindings,
setBinding, element, elementKey, store, loading }`.

## What we borrowed from where

| From | What |
|---|---|
| json-render | Catalog-first guardrails, the flat spec, JSONL SpecStream, expressions, actions, watchers, the prompt format, the 36 shadcn definitions |
| shadcn's AI components | `message`, `bubble`, `message-scroller` (stays pinned while streaming), `attachment`, `code-block`, `trace` (reasoning/tool steps), `questionnaire`; the chat UI in the demo uses them |
| shadcn CLI | `mcp` server, `view`/`search` for agents, registry metadata, and agents adding components to a project |
| SciterCN additions | Offline scripted agent, `catalog --validate`, `specToPatches`, the Claude raw-HTTP client with refusal fallbacks, word-by-word text streaming outside spec fences |

## Demo

`demo/` → **Chat**: ask for a "sales dashboard", "sign-up form", "todo list", "settings" or "team page"
offline, or add an Anthropic API key (Settings) to let Claude build anything in the catalog. Each answer's
spec can be inspected (the `{ }` button). **Spec playground**: edit a spec (nested, flat or JSONL), render
it live, stream it patch by patch, validate it, and read the catalog prompt and schema.
