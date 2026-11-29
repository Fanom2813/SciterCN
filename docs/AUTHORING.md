# Authoring SciterCN components

How a shadcn/ui component is ported to Sciter. Read this before writing or changing anything in
`registry/`. Every rule here comes from a test in the Sciter engine.

## Layout of the repo

```
registry/ui/<name>.js        component sources (what `sciter-cn add <name>` installs)
registry/lib/*.js            shared runtime: utils (cn, cva, rest, on), primitives (popups, layers,
                             state, vnode helpers), menu (menu engine), theme
registry/css/sciter-cn.css   tokens, data-* variants, animations (imported by every project)
registry/styles/style-*.css  shadcn's 8 styles (vega, nova, …): cn-* class → Tailwind utilities
demo/examples/<name>.js      examples for the gallery and the checker
tools/check.mjs              install + build + open in Sciter + screenshot
```

The shadcn source to port from is `ref/shadcn/apps/v4/registry/bases/base/ui/<name>.tsx` (the
Base UI flavour; it uses the `cn-*` style placeholders). For behaviour, also read the Base UI or
Radix docs and `ref/shadcn/apps/v4/registry/new-york-v4/ui/<name>.tsx`.

## The source file

```js
// @name toggle                                        (registry metadata, read by tools/build-registry.mjs)
// @description Copy shadcn's description.
// @status partial                                     (only if something is missing; default "full")
// @notes What differs from shadcn and why.           (required with partial)
// Sciter: one or two lines on how the component works in Sciter.
import { cn, cva, rest, on } from "@/lib/utils.js";
import { … } from "@/lib/primitives.js";
import { Icon } from "@/lib/icons.js";
import { Button } from "@/components/ui/button.js";   // other components: @/components/ui/<name>.js
```

- Imports use the `@/…` aliases. `add` rewrites them to relative paths and the registry builder
  derives dependencies from them.
- **Copy every class string from the shadcn source verbatim, `cn-*` placeholders included.** At
  `add` time the `cn-*` tokens become the chosen style's utilities. Never write a style's utilities
  in by hand.
- Every class must appear literally in the file. Sciter cannot add CSS after load, so
  `bg-${color}` never compiles. Use cva maps or full class names.

## Function vs class components

- **Stateless** pieces (Card, Badge, Label, CardHeader …) are functions `(props, kids) => vnode`.
- **Stateful** ones are classes `extends Element`:
  - store props/kids in `this(props, kids)`; Reactor calls it on mount and on each parent render
  - `render()` with no arguments reads `this.props`
  - update with `this.componentUpdate()`
  - handle events with `["on click at <selector>"](evt, el)` methods
- A class component's `render()` must return a plain element, never another class component
  (`render() { return <Tabs>…</Tabs> }` throws "Element was deleted" on `componentUpdate`). Wrap it in a div.
- A popup root (`PopupRoot`, menus) renders an inline-block wrapper in the flow. Inside an `<li>` whose
  trigger is absolute (SidebarMenuAction) that adds a text line: give that SidebarMenuItem `flex flex-col`.
- Prefer `["on ^mousedown"]` with `evt.target.closest(sel)` over `["on ^mousedown at sel"]`: the
  latter didn't fire when pressing a Button inside `sel`.
- A Tabs (or any compound root) nested inside another receives its children's bubbling events too:
  check `el.closest("[data-slot=tabs]") === this` before handling.
- `this.signal()` inside a nested function component throws (`this` is undefined there).
  Use a class.
- Bases in `lib/primitives.js`:
  - `Openable`: open/defaultOpen/onOpenChange, `setOpen()`, `toggle()`
  - `PopupRoot extends Openable`: one native popup kept in sync with the open state
  - `valueState(el)`: value/defaultValue/onValueChange
  - `MenuRoot` (lib/menu.js): menus

## Props and attributes: Sciter JSX gotchas

| Fact | Consequence |
|---|---|
| A valueless attribute (`<X disabled />`) arrives as `""` (falsy!) | Test booleans with `on(props.disabled)` |
| `false` becomes the string `"false"` on a DOM element (`disabled={false}` disables a button) | Spread `{...rest(props, "myProp")}`: it drops false/null, strips class, keeps aria-* as "true"/"false" |
| `undefined` / `null` attribute values are omitted | Write `data-open={open ? "" : undefined}` |
| Reactor copies a component's `id` and `class` props onto its root element | Don't put the id on an inner element as well (it would be duplicated) |
| Reactor appends a component's `class` prop to its root element | Merge with `cn(base, props.class)`, so conflicts resolve. The duplicate is harmless |
| An object or function as a DOM attribute value throws `JSX:invalid property value of type Object` | Strip non-DOM props with `rest(props, …)` before spreading |
| vnodes are tuples: `Array.isArray(v)` is true, but there is no `.map`/`.forEach` | Use `flatKids(kids)` (returns a real array), `Array.from`, `isVNode`, `isOf(kid, Type)` |
| A child list `[" ", vnode, " "]` starts with a string like a vnode does | Always use `isVNode()` |
| `element.click()` does not run handlers | `el.dispatchEvent(new Event("click", { bubbles: true }))` |
| Events inside a popup window do **not** bubble to the component that opened it | Wire handlers on `popupHandle.root` (see `PopupRoot.onPopupOpened`, `MenuRoot.wire`) |

## Class components keep their own classes: `takeClass`

Reactor re-applies a class component's `class` prop to its root on every `componentUpdate()` and
parent re-render, which wipes the classes `render()` set. **Every class component starts `this()`
with `takeClass(this, props)`** (from lib/utils.js), which moves the caller's class to
`this.userClass`, and renders `class={cn(base, this.userClass)}`. The Openable/PopupRoot/MenuRoot
bases already do it. Never read `this.props.class` in a class component.

**A class component's `render()` must return a plain element at the root** (`<div>`, `<span>`, …),
never another component. If the root is another component backed by a class, both classes claim
the same DOM element and the outer one's methods and state are lost.

## Composition (shadcn compound components)

- Triggers use `slot(kids, attrs, fallbackTag)`: the single child element gets the trigger
  attributes (the asChild pattern). A bare string gets wrapped in `fallbackTag`.
- The root finds its content child with `flatKids(this.kids).find(k => isOf(k, XContent))` and
  renders the rest inline in a `<span data-slot="x" class="inline-block">`.
- To pass state down without context (Tabs → TabsTrigger), the root calls
  `mapTree(this.kids, k => isOf(k, Item) ? Reactor.cloneOf(k, { active: … }) : undefined)`.
- State on elements: `data-open`, `data-checked`, `data-active`, `data-highlighted`,
  `data-disabled` (boolean, value `""`) plus `data-state="open|closed|checked|…"`. The style
  variants (`data-open:`, `data-checked:` …) match either form.

## Overlays

| Kind | Use | Why |
|---|---|---|
| Popover, dropdown/context menu, select, combobox, hover card, tooltip, navigation submenus | `openPopup(anchor, vnode, {side, align, sideOffset, alignOffset, matchWidth, onClose})` or extend `PopupRoot` | Native Sciter popup window: overflows the app window, closes on outside click and focus loss, blend animation |
| Dialog, alert dialog, sheet, drawer, command dialog | `openLayer(vnode, {onRequestClose, dismissOnOutside, dismissOnEscape})` | In-window modal: fixed portal on `<body>`, focus trap, Escape, outside click (`data-overlay`), any `[data-close]` closes it, exit animation via data-closed |
| Toasts | an in-window fixed stack | no focus stealing |

Popup windows never take keyboard focus. Handle keys on the trigger while open (the menu engine
does this) and move `data-highlighted`. The style map turns menu items' `focus:` classes into
`data-highlighted:` for `cn-(dropdown-menu|context-menu|menubar|select|combobox|navigation-menu|command)-(item…)`.

## CSS: what Sciter (via SciterWind) can and cannot do

Works:
- flex/grid, gap, transforms (composed), transitions, `@keyframes`
- `animate-in fade-in-0 zoom-in-95 slide-in-from-top-2` (sciter-cn.css)
- `data-*`/`aria-*`/`group-*`/`peer-*`/`has-*`
- ring + ring-offset, dark:, all breakpoints (window width)
- oklch, opacity modifiers (morph)
- min()/max() → clamp(), two-colour color-mix → morph()

Does not work:
- `drop-shadow-*` (renders nothing), `mask-*`, `mix-blend-*`. (`backdrop-blur-*`, `filter` utilities and `aspect-*` are translated now),
  `sticky`, `order-*`, `*-reverse` flex, `select-none`, `underline-offset`, `::placeholder`,
  `::file-selector-button`, container queries
- shadow-* and ring-* on one element don't stack

Sciter specials:
- `:expanded`, `:current`, `:popup`, `:owns-popup` (variants `expanded:`, `current:` …)
- flex units `width: *`
- `<frameset>` splitters, `<input type="date|number|integer|decimal|masked">`
- `<select type="dropdown|list|tree">`, `<plaintext>`, `<htmlarea>`, `<menu class="popup">`

Engine facts worth knowing:
- A custom property holding `calc()` reads as 0 (SciterWind folds the common cases at build).
- Restyling is expensive with a large stylesheet: about 1–2 ms per element with the demo's 418 KB
  tw.css, against 0.05 ms with an empty one. Two habits keep it local:
  - Don't put custom properties in the inline `style` of a component that re-renders a big subtree
    (providers, layouts). Reactor re-applies the style on every patch, and that restyles every
    descendant: about 2 s for the demo's SidebarProvider. Put constant variables in CSS
    (lib/sciter-cn.css), as the sidebar widths are.
  - A `data-*` attribute changed by script or by a patch doesn't restyle anything. Call `restyle()` on
    the smallest element whose rules key on it, not on the root.
- Motion (SciterWind ≥ round 13): `transition*`, `duration-*`, `ease-*` and `animate-*` work, and
  `transition-all` expands to a property list. Keyframes that change `height`/`width` don't
  relayout: tween layout with `el.animate(p => …, {duration, ease: "quart-out"})`, as the accordion
  does. See `../SciterWind/docs/MOTION.md`.
- `width: 100%` ignores max-width unless SciterWind's clamp translation applies (it does for utilities).
- An implicit grid column sizes to its content. Give stacks `grid-cols-1` or use `flex flex-col`
  if something shrinks.
- `@font-face` with `format("woff2")` is rejected (fonts.mjs writes no format).
- `popup-animation` CSS is ignored; `openPopup` passes `animationType: "blend"`.
- A custom property can't hold a comma list (font stacks, multi-layer shadows): only the first
  item is used. SciterWind inlines list tokens at their use sites, so fonts can't be swapped through
  variables at runtime. Set `font-family` on an element instead.
- `oklch(L C H / a)` with alpha and high lightness rendered black in tests (reported to SciterWind).
  Check dark-mode borders.
- An absolutely positioned child of an absolutely positioned parent is placed relative to the
  page, not that parent. Put every layer directly under one `position: relative` root.
- Some grids lose their padding or collapse their rows (single-child grids, card grids). If that
  happens, use `flex flex-col` or `flex flex-wrap`.
- SVG `<text>` ignores fill/text-anchor/dominant-baseline. Position HTML labels over the SVG.
  Inline `<svg>` with path/rect/circle/line/polygon, `linearGradient`, and `style="fill: var(--x)"` all work.
- Screenshots can't capture popup windows, and `screenshot --selector` is blank for SVG content.
  Screenshot the whole window instead.
- `element.onsizechange` fires on resize. In mouse handlers, `evt.x`/`evt.y` are relative to the element.
- In QuickJS, build long strings with arrays and `join` (repeated `+=` is quadratic), and use
  `toFixed()` rather than `Math.round().toString()`.

More Sciter facts from the ports:
- Don't measure (getBoundingClientRect) inside `this()`/`render()`. It can crash the engine
  mid-update. Measure in `this.post(() => …)`.
- Sciter blocks shrink to fit in many contexts. Use `w-full` (or `width: *`) to fill.
- `overflow: scroll-indicator` gives slim native overlay scrollbars (used by scroll-area).
- `<frameset cols="50*,50*">` + `<splitter>` is a native resizable splitter. `frameset.state`
  returns the declared lengths, not pixels.
- `height: width(56.25%)` keeps an aspect ratio (aspect-ratio component).
- Swapping two svgs' display in a flex row on re-render crashed the engine once. Render only the
  icon for the current state.
- `Graphics.Image.load(url)` preloads images (avatar fallback).
- Placeholders: Sciter shows `placeholder` text with the input in the `:empty` state. sciter-cn.css
  colours it muted (there is no `::placeholder`).
- Sciter hit-tests children only inside their parent's box. A thumb that overflows a thin track
  needs padding on the parent (cancelled with a negative margin).
- A `<label for>` click does not bubble to the group. Groups handle `label[for]` clicks themselves.
- `calc()` with % inside a transform is 0 (`translate-x-[calc(100%-2px)]`); `translate(100%)` works.
- % offsets/heights of absolute children inside flex-sized parents resolve to 0. Use flex units.
- A bare text child of a centring flex box isn't centred: wrap it in a span.
- `h-min` makes a textarea auto-grow (replaces field-sizing-content).
- The native `<select>`: style its built-in parts with `[&>button]` / `[&>caption]` and `!`.
- `w-fit max-w-[80%]` acts as a minimum in Sciter: put the cap on an outer box and the fit on an
  inner one (see bubble.js).
- In a flex ROW, `w-full` children of a padded parent overflow, and flex items never shrink. Use
  `w-[*]` (flex unit) for "take the rest".
- A truncating (`overflow-hidden`) flex item collapses to 0×0: add `min-w-min min-h-max`.
- Don't put `role="radio"`/`"checkbox"` on a div: Sciter applies the native behaviour and the div
  stops painting. Use `aria-checked` + `data-*` instead.
- A textarea consumes Enter: handle "send on Enter" in a `["on ^keydown"]` (sinking) handler.
- `sizechange` arrives before the scroll range updates: defer scrollTo with `this.post()`.
- `min-w-0` on a flex item can become its width (0). Use `min-w-[unset]` when a flex item vanishes.
- `origin-bottom` is read as an x position: use `origin-[50%_100%]`.
- `style.transform = "translateX(…)"` is rejected at runtime: use `translate(x, y)`. `style.transition`
  can't be set at runtime: put transitions in classes.
- `position: fixed` scrolls with the page when `<html>` scrolls (see lib/toast-store.js pinToViewport).
- An element's own `popup` property is a native method: don't name a field `this.popup`.
- Window width in JS: `Window.this.box("dimension","client")[0]` plus `Window.this.on("size", …)`.
- check.mjs screenshots are taken right after load: for posted renders or transitions, wait about
  0.5 s (`sciteragent wait 500`) and screenshot again.
- `Clipboard.writeText()` / `Clipboard.readText()` are the clipboard API.
- `registry/lib/render-prop.js` → `renderAs(vnode, attrs, kids)` implements Base UI's `render` prop.
  `registry/lib/highlight.js` is a dependency-free code highlighter.
- No `Intl` and no `toLocaleString`: format numbers by hand. `toLocaleDateString(locale, options)` ignores `options` ("April 8, 2024"): format dates by hand too.
- An `<Icon>` is HTML and can't go inside a chart's SVG: draw custom dots with SVG shapes.
- `element.box("width","inner")` returns `{}` inside a timer callback; `getBoundingClientRect()` works.
- % heights of absolute children in fixed-height boxes (and of flex items) resolve to 0: use px.
- SVG path arcs with packed flags (`A7 7 0 1115.71 9`) don't draw. Icons that use them render partly
  (lucide `cloud-upload`).
- `overflow-hidden` doesn't stop a wide table from widening the window; `overflow-x-auto` does.
- `getBoundingClientRect()` ignores transforms (a translated element reports its untranslated box), and
  `sciteragent screenshot --selector` can skip some children: check with a full-window screenshot.
- Icon names must be literal: write `{x ? <Icon name="minus"/> : <Icon name="check"/>}`, not
  `name={x ? …}`. The scanner only sees literals.

## Icons

`<Icon name="chevron-down" class="size-4" />` with **lucide names**. `sciter-cn` maps them to the
project's icon library and writes only the used ones into `lib/icons.js`. Names must be literal
(`name="x"`, `icon="x"`, `icon: "x"`) so the scanner finds them. Icons inherit `color`.

## Examples and checking

Write `demo/examples/<name>.js` with the shadcn docs examples:

```js
import { Toggle } from "@/components/ui/toggle.js";
export default [{ title: "Default", render: () => <Toggle aria-label="Bold"><Icon name="bold" /></Toggle> }];
```

Give interactive triggers an `id` so they can be clicked from SciterAgent. To see popup content
(popup windows can't be screenshotted), add an example that renders the content component inline.

```sh
bun tools/check.mjs --dev <you> <name…> [--dark] [--style vega]   # JSON: health, problems, screenshot
../SciterAgent/sciteragent --session dev-<you> click '#id'          # drive it
../SciterAgent/sciteragent --session dev-<you> eval 'expr'
../SciterAgent/sciteragent --session dev-<you> screenshot /abs/out.png
../SciterAgent/sciteragent --session dev-<you> doctor               # why it is broken
```

Read every screenshot. A component is done when it looks like the shadcn docs at the default
style (nova), works in dark mode, and its interactions work through SciterAgent.

If you hit a SciterWind/translation gap (a class that compiles wrong), check it with
`bun ../SciterWind/bin/sciterwind.mjs explain <class>`. Do not edit SciterWind. Write the gap
down in your final report with a minimal repro, and work around it in the component if you can.
