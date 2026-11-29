// @name renderer
// @title json-render Renderer
// @description Renders json-render specs with SciterCN components: repeat, visibility, two-way bindings, events → actions, watchers, live streaming updates.
// @shadcn -
//   import { Renderer, defineRegistry } from "@/components/agent/renderer.js";
//   const { registry, handlers } = defineRegistry(catalog, { components: { Card: ({ props, children }) => <Card>…</Card> }, actions: { save: async (p) => … } });
//   <Renderer spec={spec} registry={registry} handlers={handlers} />
// Component functions receive { props, children, emit(event), bindings, setBinding(prop, value), element, elementKey, store, loading }.
// Streaming: keep one <Renderer> and give it the growing spec (or call renderer.setSpec(spec)); Reactor
// patches only what changed. State lives in a store (createStateStore) shared with your app code.
import { takeClass } from "@/lib/utils.js";
import { createStateStore, resolveProps, evaluateVisibility, executeAction, getByPath } from "@/components/agent/json-render.js";

const clone = (v) => (v == null || typeof v !== "object" ? v : JSON.parse(JSON.stringify(v)));

/**
 * Registry implementations must be function components (props, children, emit … are objects and
 * functions; a class component would receive them as DOM attributes).
 */
export function defineRegistry(catalog, { components = {}, actions = {} } = {}) {
  const missing = (catalog?.componentNames || []).filter((n) => !components[n]);
  if (missing.length) console.warn(`json-render: no implementation for ${missing.join(", ")}`);
  return { registry: components, handlers: actions, catalog };
}

export class Renderer extends Element {
  store = null;
  #unsub = null;
  #watched = new Map();
  #spec = null;

  #seeded = {};
  this(props = {}) {
    takeClass(this, props);
    this.props = props;
    if (props.spec) this.#spec = props.spec;
    const store = props.store || this.store || createStateStore({});
    if (store !== this.store) { this.#unsub?.(); this.store = store; this.#unsub = null; this.#seeded = {}; }
    this.#syncState();
  }

  // Streamed specs grow their /state over time: copy spec state into the store for every key the
  // app/user has not changed since it was seeded (so typing into a bound input is never overwritten).
  #syncState() {
    const st = this.#spec?.state;
    if (!st || this.props.store) return;
    const snap = this.store.getSnapshot();
    for (const [k, v] of Object.entries(st)) {
      const json = JSON.stringify(v);
      if (this.#seeded[k] === json) continue;
      const untouched = !(k in this.#seeded) ? snap[k] === undefined : JSON.stringify(snap[k]) === this.#seeded[k];
      if (untouched) { snap[k] = clone(v); this.#seeded[k] = json; }
    }
  }

  componentDidMount() {
    this.#subscribe();
  }
  componentWillUnmount() { this.#unsub?.(); }

  #subscribe() {
    if (this.#unsub || !this.store) return;
    this.#unsub = this.store.subscribe(() => { this.componentUpdate(); this.#runWatchers(); });
  }

  /** Replace the spec (e.g. as a stream grows). */
  setSpec(spec) { this.#spec = spec; this.this({ ...this.props, spec }); this.componentUpdate(); }
  get spec() { return this.#spec; }

  #ctx(extra = {}) {
    return { state: this.store.getSnapshot(), functions: this.props.functions, ...extra };
  }

  async emit(el, event, ctx) {
    const binding = el.on?.[event];
    this.props.onAction?.({ element: el, event, binding });
    if (!binding) return;
    await executeAction(binding, this.props.handlers || {}, {
      ...ctx, store: this.store, functions: this.props.functions,
      confirm: this.props.confirm || ((c) => Promise.resolve(true)),
    });
  }

  #runWatchers() {
    const spec = this.#spec;
    if (!spec) return;
    for (const [key, el] of Object.entries(spec.elements || {})) {
      if (!el.watch) continue;
      for (const [path, binding] of Object.entries(el.watch)) {
        const id = `${key}:${path}`;
        const v = JSON.stringify(this.store.get(path));
        const prev = this.#watched.get(id);
        this.#watched.set(id, v);
        if (prev !== undefined && prev !== v) executeAction(binding, this.props.handlers || {}, { ...this.#ctx(), store: this.store });
      }
    }
  }

  #node(key, ctx, seen) {
    const spec = this.#spec;
    const el = spec.elements?.[key];
    if (!el) return this.props.loading ? <div key={key} class="h-6 w-full animate-pulse rounded-md bg-muted" /> : null;
    if (seen.has(key)) return null; // cycle guard
    if (!evaluateVisibility(el.visible, ctx)) return null;
    const Comp = this.props.registry?.[el.type];
    if (!Comp) return <div key={key} class="rounded-md border border-dashed border-destructive p-2 text-xs text-destructive">Unknown component “{el.type}”</div>;
    const nextSeen = new Set(seen).add(key);
    let children;
    if (el.repeat) {
      const sp = typeof el.repeat.statePath === "string" ? el.repeat.statePath : `${ctx.repeatBasePath || ""}/${el.repeat.statePath.$item}`;
      const list = getByPath(ctx.state, sp) || [];
      children = (Array.isArray(list) ? list : []).flatMap((item, index) => (el.children || []).map((c) => {
        const k = `${c}#${el.repeat.key ? item?.[el.repeat.key] ?? index : index}`;
        const node = this.#node(c, { ...ctx, item, index, repeatBasePath: `${sp}/${index}` }, nextSeen);
        return node ? Reactor.cloneOf(node, { key: k }) : null;
      }));
    } else children = (el.children || []).map((c) => this.#node(c, ctx, nextSeen));
    const { props, bindings } = resolveProps(el.props || {}, ctx);
    const setBinding = (prop, value) => { const p = bindings[prop]; if (p) this.store.set(p, value); };
    const emit = (event) => this.emit(el, event, ctx);
    return <Comp key={key} props={props} bindings={bindings} setBinding={setBinding} emit={emit} element={el} elementKey={key} store={this.store} loading={this.props.loading}>{children}</Comp>;
  }

  render() {
    const spec = this.#spec;
    const cls = ["json-render", this.userClass].filter(Boolean).join(" ");
    if (!spec?.root) return <div class={cls} data-slot="json-render">{this.props.loading ? <div class="h-24 w-full animate-pulse rounded-xl bg-muted" /> : null}</div>;
    this.post(() => this.#subscribe());
    return <div class={cls} data-slot="json-render">{this.#node(spec.root, this.#ctx(), new Set())}</div>;
  }
}
