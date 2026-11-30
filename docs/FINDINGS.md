# What worked, what didn't

Porting shadcn/ui to Sciter took three projects working together:
- **SciterCN**: components, CLI and agent UI
- **SciterWind**: Tailwind → Sciter CSS
- **SciterAgent**: drives Sciter windows, used for every check

Every claim below was checked in the Sciter 6 engine (macOS, Skia) through SciterAgent screenshots and
geometry reads. Per-component status and notes are in [COMPONENTS.md](COMPONENTS.md); the authoring rules
are in [AUTHORING.md](AUTHORING.md).

## Worked well

- **The shadcn style system carries over unchanged.** shadcn's `style-*.css` files define `cn-*` classes
  with `@apply`. `sciter-cn add` resolves them into plain utilities, as the shadcn CLI does, so all 8
  styles apply to every component and installed files stay editable Tailwind.
- **Themes as CSS variables.** Sciter re-themes live when variables change (class toggle or
  `document.style.variables()`). All 31 shadcn themes switch at runtime in the demo, and dark mode follows
  the OS through Sciter's `system-ambience` media variable. `setDark()` also sets the window's `ambience`; the
  follower reacts only to OS theme changes.
- **Native popups are better than the web's.**
  - Popover, menus, select, combobox, tooltip, hover card and navigation menu run in real popup windows:
    they extend past the app window and close on outside click and focus loss on their own.
  - Context menus open at the pointer.
  - Submenus, keyboard navigation and typeahead work.
- **Reactor is close enough to React.** Function and class components, keys and `patch()` reconciliation
  carried shadcn's composition model:
  - Compound components pass state down the vnode tree with `mapTree`/`cloneOf` instead of context.
  - `asChild` is implemented as the `slot()` helper.
- **Sciter features used instead of web workarounds:**
  - `<frameset>` splitters (resizable)
  - `overflow: scroll-indicator` (scroll-area)
  - `height: width(%)` (aspect-ratio)
  - `element.popup()` (overlays)
  - `Graphics.Image.load` (avatar)
  - `Clipboard` (copy buttons, OTP paste)
  - `state.capture` (slider, drawer, carousel dragging)
  - `@storage` (sidebar state)
  - `onsizechange` (charts, scroller)
- **Charts without recharts.** A small SVG library with recharts' API: bar, line, area, pie, radar,
  radial, composed. All 70 of shadcn's chart cards are ported on it, unchanged apart from the notes in
  each block. A 5,000-point × 2-series chart lays out in about 40 ms.
- **The whole catalog.** 65/65 components, 30/30 blocks and 70/70 charts (docs/COMPONENTS.md is generated
  against the shadcn checkout, so a gap would show as ❌).
- **Phone width.** Every component page and block was checked at a 420px window. Two checks were used:
  `document.documentElement.state.contentWidths()[0]`, the minimum content width, and an overflow scan
  run after the window is resized back to 420. The window alone can't be trusted: it widens during its
  first layout and doesn't shrink back. Fixes: wide tables scroll (`min-w-max` inside
  `overflow-x-auto`), KPI cards wrap, bubble text wraps inside `<button>` (Sciter buttons don't
  wrap text by default), and the demo's fixed `w-[600px]`/`w-96` boxes became `w-full max-w-*`.
  Every demo page's minimum content width is now under 420px; popup contents (menus, selects) are
  separate windows and don't count.
- **Generative UI.** The json-render port renders streamed specs with two-way bindings, repeat, actions
  and validation. The scripted agent and the Claude client both use the same parser and renderer path.

## Did not work (and what we did instead)

| Web feature | In Sciter | SciterCN |
|---|---|---|
| Adding CSS at runtime (`<style>`, CSS-in-JS) | Ignored after load | Everything static; every class literal in source |
| `display: contents`, CSS `order`, `flex-*-reverse` | Not supported | Roots render a wrapper (`inline-block`); children are reordered in JS (message, input-group) |
| `::placeholder` | Not supported | Inputs showing a placeholder are `:empty`; SciterWind maps `placeholder:` to it |
| `mask-*`, `mix-blend`, `drop-shadow()` | Not supported | Dropped. (`backdrop-filter` and `filter` do render: SciterWind translates them, and dialog overlays blur like shadcn's) |
| `aspect-ratio`, `object-fit` | Not supported | `height: width(%)`; cover images as backgrounds |
| `position: sticky`, container queries, CSS columns, subgrid | Not supported | Plain layouts; window-width breakpoints; flex-wrap masonry |
| `type="email/tel/url"` inputs | Can't be typed into | Mapped to `text` |
| SVG `<text>` fill/anchor | Ignored | Chart labels are positioned HTML |
| Streaming `fetch()` | No body reader | Whole reply replayed through the stream parser |
| `<style>` injected at runtime (shadcn's ChartStyle) | Ignored | Chart colours are inline `--color-*` custom properties on the container |
| `Intl`, `toLocaleString`, `toLocaleDateString(…, options)` | Missing or options ignored | Hand-written number and date formatters |
| SVG arcs with packed flags (`A7 7 0 1115.71 9`) | Not drawn | Icons that use them (lucide cloud-upload) are swapped in the blocks |
| `transform: translate(calc(100% - 2px))` | Evaluates to 0 | SciterWind chains two translates |
| React context, portals, Radix/Base UI/Embla/vaul/cmdk/react-day-picker/sonner/react-hook-form | n/a | Rewritten on SciterCN primitives (modal layers, popups, menu engine, value state); each component's notes list what is missing |

### Engine facts that cost time

These are documented with repros. Most are now handled automatically by SciterWind's translator; the rest
are handled in components.
- **Layout:**
  - `max-width` doesn't clamp `width: 100%`.
  - Implicit grid columns size to content, and grids lose their padding.
  - `overflow-hidden` flex items collapse.
  - `flex-1` doesn't constrain in a column.
  - `w-full` in a padded flex row overflows.
  - `min-w-0` becomes the item's width.
  - An absolute element inside an absolute parent ignores that parent.
- **CSS values:**
  - A custom property holding `calc()` reads as 0.
  - A custom property holding a comma list keeps only its first item.
  - `oklch(… / alpha)` renders black.
  - An opacity modifier on an alpha colour replaces the alpha instead of multiplying it.
- **Painting:**
  - Attribute-only changes don't repaint (components restyle after setting `data-*`).
  - A closed popup's element stays in the DOM and still hit-tests (components hide it).
- **Reactor:**
  - A class component's `class` prop overwrites the classes `render()` set (`takeClass`).
  - A class component's render root must be a plain element.
  - Valueless attributes arrive as `""`.
  - `false` becomes the attribute text `"false"`.
  - vnodes are tuples without `.map`.
- **Crashes:**
  - Swapping two svgs' display inside a flex button.
  - Measuring during a Reactor update.
  - Some `@supports` conditions.
  - Removing a popup element while popups open and close quickly.
  Each is avoided in the components.

## Native Sciter features (audit)

Each candidate was probed in the engine first. A feature was adopted only if shadcn's styling, API and
keyboard behaviour survive. The SciterWind-side items (style sets, scrollbars, variants, `col-span-full`,
shadows next to rings) are in `../SciterWind/docs/ENGINE-FINDINGS.md`.

| Feature | Where | Result |
|---|---|---|
| `behavior: virtual-list` | `lib/virtual-list.js` (new `VirtualList`), combobox | **Adopted.** Engine numbers: 2,000 plain rows took 1.6 s to render; `VirtualList` renders 10,000 rows in 33 ms with 50–160 rows in the DOM. Combobox takes Base UI's `virtualized` prop (automatic past 200 flat items): 5,000 items, filtering, ArrowUp/Down, Ctrl+Home/End and Enter verified (for example, 60 steps after typing "package-12" picks package-1260). The behaviour needs a fixed height, and a short filtered list (50 or fewer) renders plainly |
| virtual-list for chats | `VirtualList bottom` | **Adopted as a primitive.** 1,000 variable-height messages: 10 ms instead of 1.14 s, pinned to the end, appends follow. `MessageScroller` itself is unchanged: its anchors and streaming rely on every item being in the DOM. Use `VirtualList` for very long logs |
| virtual-list in command | command | **Rejected.** cmdk's API is JSX children filtered in the DOM, and the behaviour needs a data source. Use the virtualised combobox for thousands of items |
| `<details>` / `expandable-list` | accordion, collapsible | **Rejected.** Both toggle natively (click; Enter on `<summary>`). But `<details>` sets only `state.expanded`, never the `open` attribute that shadcn's `data-[state=open]` styles key on. Neither gives controlled `value`, single/multiple, `disabled` or the height animation the components already have |
| native checkbox, radio | checkbox, radio-group | **Rejected.** They work (`value` reads back), but their glyph is `::marker`, so shadcn's indicator icon (from the chosen icon library) and the 8 styles can't be reproduced. SciterWind also uses `::marker` for shadow-with-ring. The components already expose `value` to Sciter forms |
| `input type=hslider` | slider | **Rejected.** Single thumb. shadcn's slider has range (two thumbs), vertical and steps |
| native `<progress>` | progress | **Rejected.** Works, but the bar would be `::marker`-styled, with nothing gained over the div indicator |
| `paintForeground` | spinner | **Rejected.** The spinner is the icon library's loader with `animate-spin`, so it follows the chosen icon set |
| `Window` modal | dialog, alert-dialog, sheet | **Rejected.** A separate OS window loses the in-window overlay blur, the slide-in sheets and shadcn's look. The modal layers already trap focus |
| `hit-margin`, `popup-position`, `foreground-color` | — | Not adopted yet: no component needs them (SciterWind has no Tailwind utility that maps to them) |
| Reactor signals | `lib/theme.js` (`darkMode`), chart | **Adopted.** `setDark()` updates a `darkMode` signal. `ChartContainer` reads it only when the config has `theme: { light, dark }` entries, and then re-renders itself on a mode switch (verified: bars went red to blue on `setDark(true)`). Before, themed chart colours stayed on the mode they were first rendered in. Apps can read `darkMode.value` in any component |
| `window.blurBehind` | translucent menus (luma, mira …) | **Not adopted.** Popup windows can't be screenshotted, so a native blur behind them can't be verified here. The menus keep the translated `backdrop-blur` |
| tray icon, global hotkeys, `performDrag`, `takeOff` | app level | **Not applicable to the catalog.** No shadcn component maps to them. `addHotKeyHandler` is Windows-only per the SDK docs |
| Motion (SciterWind round 13) | overlays, drawer, progress, carousel, buttons/tabs/switch (`transition-all`) | **Adopted.** `animate-in`/`animate-out` read `--tw-duration`/`--tw-ease`, so shadcn's `duration-*`/`ease-*` on popovers and dialogs now apply. `transition-all` animates through SciterWind's expansion, with no edits to shadcn's files. Verified: progress width 67 → 192 → 298 → 341 px over about 130 ms; the dialog and drawer start invisible or off-screen and arrive; carousel snap glides (−338 px mid-flight, then −400 px). spin/ping/pulse animate through the build's completed keyframes (SciterWind's motion test) |
| `element.animate` | accordion | **Adopted.** Keyframe height changes don't relayout in Sciter, so the panel tweens its own height (quart-out, 200 ms): 0 → 41 → 48 → 50 px on open, and it hides after closing |
| `replaceContent` transitions | tabs, carousel | **Rejected.** They replace DOM that Reactor owns. shadcn's tabs don't animate panels, and the carousel already moves by a transform transition |
| Popup `animationType`/`animationDuration` | menus, popover, select, tooltip | **Kept** (`blend`, 120 ms). Popup windows can't be screenshotted, so the motion itself is unverified |

## Popup windows

- Sciter sizes a popup window to the popped element's border box, so the content's ring and shadow were clipped (the
  "top edge hidden under the trigger"). `popupHost()` wraps every popup in a transparent host with 8px padding and an
  equal negative margin: the windows grow by 16px, and placement is unchanged (the Select still opens 4px below its trigger).
- The popped element is a DOM child of its anchor, so it inherited the trigger button's `text-align: center`, weight
  and nowrap (centred Select group labels). The host resets them.
- The Select trigger shows its open state (`aria-expanded:` ring and a chevron flip; `aria-*` changes restyle,
  `data-*` don't). NativeSelect uses `owns-popup:`.

## Performance: restyle cost

Sciter re-matches every rule when an element restyles. With the demo's full stylesheet (418 KB,
2,971 rules) that is about 1 ms per element (about 500 ms for the chat page), against 22 ms with an empty stylesheet.
No single rule kind dominates: `:has()`, `:not()`, descendant selectors and `var()` bodies each cost a share. This was reported to SciterWind.
App stylesheets hold only the classes in use. Measured on a project made with `sciter-cn init` plus `add sidebar-07` (92 KB tw.css, 603 rules, 217 elements): a full restyle takes 70 ms, and a sidebar toggle about 60–100 ms of update plus 50 ms of restyle, with the shadcn icon-rail collapse rendering correctly.

Found and fixed in SciterCN:
- **SidebarProvider** set `--sidebar-width` in its inline style. Reactor re-applied it on every toggle,
  and that restyled the whole app (re-applying the identical style took 1.9 s). The widths moved to
  lib/sciter-cn.css, and a toggle now restyles only the sidebar group: about 100 ms update plus 450 ms restyle in the full
  demo, down from 1–2 s. The full restyle had also been hiding a bug: without it, the collapse never showed,
  because Sciter doesn't restyle on `data-state`.
- **data-\* writes** with styles keyed on them now call `restyle()`: carousel `data-instant`, toast
  stacking, context-menu `data-popup-open`.

## Partial ports

These components work but differ from shadcn; [COMPONENTS.md](COMPONENTS.md) lists the reasons:
- **select:** no item-aligned positioning.
- **combobox:** no async items (long lists are virtualised).
- **command:** no score sorting.
- **navigation-menu:** no shared animated viewport.
- **drawer:** no snap points.
- **calendar:** no date-fns locales or time zones.
- **carousel:** no Embla plugins.
- **resizable:** no min/max sizes.
- **sonner:** no swipe to dismiss.
- **scroll-area:** native scrollbars.
- **field:** responsive layout via window width.
- **form:** no field arrays.
- **chart:** no animations or brush.
- **attachment, message-scroller, trace, questionnaire:** no shimmer or scroll-fade masks.

## Not verified

- **Resizable splitters under real input.** Dragging was checked with SciterAgent's engine-level
  `mouse down/move/up` and `drag`:
  - slider: 50 → 86
  - drawer: follows the pointer, dismisses past 30% and snaps back on a short drag
  - carousel: follows the pointer, then snaps to the next slide

  The native `<frameset>` splitter didn't move under the same input, so resizable is unverified with a
  physical mouse. A few hover cases were driven with dispatched events.
- **Sidebar persistence** via `@storage` was written but not exercised end to end.
- **The live Claude call.** The scripted agent covers the same parser/renderer path; the raw HTTP
  request follows the Messages API reference.
- **Translucent menus** (`--menu-color default-translucent`). As in shadcn, they're opt-in; the default is solid.
  Until this fix every style resolved `cn-menu-translucent`, so menus were 70% transparent over the desktop. SciterWind now moves
  the `::before` backdrop blur onto the menu itself, because Sciter painted the pseudo-element over the items. A popup window has no
  page behind it, so the blur shows the desktop.
- **Popup window contents.** Popup windows (menus, selects) can't be screenshotted by SciterAgent
  (projects-f5 found that macOS `screencapture` does capture them, but it captures the whole screen, so it wasn't used here). They
  were checked by geometry and by driving them with real input; for example, the interactive chart's
  range Select opens with ArrowDown, picks with Enter, and the chart redraws.
- **Platforms.** Only macOS was tested; Windows and Linux Sciter builds may differ.
