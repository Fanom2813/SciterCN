// @name json-render
// @title json-render core
// @description Generative UI for Sciter: flat specs, JSONL SpecStream patches, $state/$cond/$template expressions, visibility, actions, catalogs and LLM prompts — compatible with vercel-labs/json-render.
// @shadcn -
// A Sciter port of the core of json-render (vercel-labs/json-render, Apache-2.0): an agent emits a
// JSON spec constrained to a catalog of components, the app renders it. Same spec format, so specs
// and prompts written for json-render work here:
//
//   { root: "main", elements: { main: { type: "Card", props: { title: "Hi" }, children: ["b"] },
//                               b: { type: "Button", props: { label: "Go" }, on: { press: { action: "setState", params: { statePath: "/go", value: true } } } } },
//     state: { go: false } }
//
// Streaming: the model writes JSONL RFC 6902 patches ({"op":"add","path":"/elements/b","value":{…}})
// that createSpecStreamCompiler() applies as text arrives; createMixedStreamParser() splits
// conversational text from ```spec fences.

// ── JSON Pointer state helpers ──────────────────────────────────────────────────────────────────────

export function parsePointer(path) {
  if (!path || path === "/") return [];
  return String(path).replace(/^\//, "").split("/").map((s) => s.replace(/~1/g, "/").replace(/~0/g, "~"));
}

export function getByPath(obj, path) {
  let cur = obj;
  for (const k of parsePointer(path)) {
    if (cur == null) return undefined;
    cur = Array.isArray(cur) && k === "-" ? cur[cur.length - 1] : cur[k];
  }
  return cur;
}

function containerFor(obj, parts, create) {
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const k = parts[i];
    if (cur[k] == null || typeof cur[k] !== "object") {
      if (!create) return null;
      cur[k] = /^\d+$/.test(parts[i + 1]) || parts[i + 1] === "-" ? [] : {};
    }
    cur = cur[k];
  }
  return cur;
}

export function setByPath(obj, path, value) {
  const parts = parsePointer(path);
  if (!parts.length) return value;
  const c = containerFor(obj, parts, true);
  const k = parts[parts.length - 1];
  if (Array.isArray(c) && k === "-") c.push(value); else c[k] = value;
  return obj;
}

export function addByPath(obj, path, value) {
  const parts = parsePointer(path);
  if (!parts.length) return value;
  const c = containerFor(obj, parts, true);
  const k = parts[parts.length - 1];
  if (Array.isArray(c)) { if (k === "-") c.push(value); else c.splice(+k, 0, value); }
  else c[k] = value;
  return obj;
}

export function removeByPath(obj, path) {
  const parts = parsePointer(path);
  const c = containerFor(obj, parts, false);
  if (!c) return obj;
  const k = parts[parts.length - 1];
  if (Array.isArray(c)) c.splice(+k, 1); else delete c[k];
  return obj;
}

function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => deepEqual(a[k], b[k]));
}

/** Apply one RFC 6902 patch (add/remove/replace/move/copy/test) in place. */
export function applyPatch(obj, p) {
  switch (p.op) {
    case "add": addByPath(obj, p.path, p.value); break;
    case "replace": setByPath(obj, p.path, p.value); break;
    case "remove": removeByPath(obj, p.path); break;
    case "move": { const v = getByPath(obj, p.from); removeByPath(obj, p.from); addByPath(obj, p.path, v); break; }
    case "copy": addByPath(obj, p.path, structuredCloneSafe(getByPath(obj, p.from))); break;
    case "test": if (!deepEqual(getByPath(obj, p.path), p.value)) throw new Error(`test failed at ${p.path}`); break;
  }
  return obj;
}

const structuredCloneSafe = (v) => (v == null || typeof v !== "object" ? v : JSON.parse(JSON.stringify(v)));

// ── SpecStream ──────────────────────────────────────────────────────────────────────────────────────

export function parseSpecStreamLine(line) {
  const t = String(line).trim();
  if (!t.startsWith("{")) return null;
  try { const p = JSON.parse(t); return p && p.op && p.path !== undefined ? p : null; } catch { return null; }
}

export const emptySpec = () => ({ root: "", elements: {}, state: {} });

/**
 * Incremental SpecStream compiler: push(chunk) with any text slices (partial lines are buffered).
 * Returns { result, newPatches }. getResult() for the final spec.
 */
export function createSpecStreamCompiler(initial = emptySpec()) {
  let spec = initial, buf = "";
  const patches = [];
  return {
    push(chunk) {
      buf += chunk;
      const lines = buf.split("\n");
      buf = lines.pop();
      const fresh = [];
      for (const l of lines) { const p = parseSpecStreamLine(l); if (p) { applyPatch(spec, p); fresh.push(p); patches.push(p); } }
      return { result: spec, newPatches: fresh };
    },
    flush() { const r = this.push("\n"); return r; },
    getResult() { if (buf.trim()) this.flush(); return spec; },
    getPatches: () => patches.slice(),
    reset(next = emptySpec()) { spec = next; buf = ""; patches.length = 0; },
  };
}

/**
 * Split a model's mixed output into text and spec patches. ```spec fences (or bare JSONL patch
 * lines in standalone mode) feed the compiler; other lines go to onText.
 *   const p = createMixedStreamParser({ onText, onPatch, onSpec }); p.push(chunk); p.end();
 */
export function createMixedStreamParser({ onText, onPatch, onSpec, standalone = false } = {}) {
  const compiler = createSpecStreamCompiler();
  let buf = "", emitted = 0, inFence = standalone;
  const isFence = (t) => /^```/.test(t);
  const line = (l) => {
    const t = l.trim();
    if (!standalone && isFence(t)) { inFence = !inFence && t !== "```" ? true : !inFence; return; }
    if (inFence) {
      const p = parseSpecStreamLine(t);
      if (p) { applyPatch(compiler.getResult(), p); onPatch?.(p); onSpec?.(compiler.getResult()); return; }
      if (standalone && t) onText?.(l + "\n");
      return;
    }
    onText?.(l.slice(emitted) + "\n");
  };
  return {
    push(chunk) {
      buf += chunk;
      let i;
      while ((i = buf.indexOf("\n")) >= 0) { line(buf.slice(0, i)); buf = buf.slice(i + 1); emitted = 0; }
      // text outside fences streams word by word (a line that might open a fence is held back)
      if (!inFence && buf && !isFence(buf.trimStart()) && !"```".startsWith(buf.trimStart())) {
        onText?.(buf.slice(emitted));
        emitted = buf.length;
      }
    },
    end() { if (buf) line(buf); buf = ""; emitted = 0; return compiler.getResult(); },
    get spec() { return compiler.getResult(); },
  };
}

/** Nested tree ({type, props, children:[nodes]}) → flat spec. */
export function nestedToFlat(node) {
  const elements = {};
  let n = 0;
  const walk = (x) => {
    const key = x.key || `el-${n++}`;
    const { type, props = {}, children = [], slots, state, key: _k, ...rest } = x;
    elements[key] = { type, props, children: children.filter((c) => c && c.type).map(walk), ...rest };
    if (slots) elements[key].slots = Object.fromEntries(Object.entries(slots).map(([s, list]) => [s, list.map(walk)]));
    return key;
  };
  const root = walk(node);
  return { root, elements, state: node.state || {} };
}

// ── State store ─────────────────────────────────────────────────────────────────────────────────────

/** Minimal observable state: get(path) / set(path, v) / update({path: v}) / subscribe(fn) → unsubscribe. */
export function createStateStore(initial = {}) {
  let state = initial;
  const subs = new Set();
  const notify = (paths) => { for (const f of subs) f(state, paths); };
  return {
    get: (path = "/") => (path === "/" || path === "" ? state : getByPath(state, path)),
    getSnapshot: () => state,
    set(path, value) { if (path === "/" || path === "") state = value; else setByPath(state, path, value); notify([path]); },
    update(map) { for (const [p, v] of Object.entries(map)) setByPath(state, p, v); notify(Object.keys(map)); },
    push(path, value) { const arr = getByPath(state, path); if (Array.isArray(arr)) arr.push(value); else setByPath(state, path, [value]); notify([path]); },
    remove(path, index) { const arr = getByPath(state, path); if (Array.isArray(arr)) arr.splice(index, 1); else removeByPath(state, path); notify([path]); },
    replace(next) { state = next || {}; notify(["/"]); },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  };
}

// ── Expressions and visibility ──────────────────────────────────────────────────────────────────────

const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

/** Context: { state, item, index, repeatBasePath, functions } */
function read(v, ctx) {
  if (isObj(v)) {
    if (typeof v.$state === "string") return getByPath(ctx.state, v.$state);
    if (typeof v.$item === "string") return v.$item === "" ? ctx.item : getByPath(ctx.item, "/" + v.$item.replace(/^\//, "").replace(/\./g, "/"));
    if (v.$index === true) return ctx.index;
  }
  return v;
}

function compare(cond, actual, ctx) {
  let r;
  if ("eq" in cond) r = deepEqual(actual, read(cond.eq, ctx));
  else if ("neq" in cond) r = !deepEqual(actual, read(cond.neq, ctx));
  else if ("gt" in cond) r = actual > read(cond.gt, ctx);
  else if ("gte" in cond) r = actual >= read(cond.gte, ctx);
  else if ("lt" in cond) r = actual < read(cond.lt, ctx);
  else if ("lte" in cond) r = actual <= read(cond.lte, ctx);
  else r = Array.isArray(actual) ? actual.length > 0 : !!actual;
  return cond.not === true ? !r : r;
}

export function evaluateVisibility(cond, ctx) {
  if (cond === undefined || cond === null) return true;
  if (typeof cond === "boolean") return cond;
  if (Array.isArray(cond)) return cond.every((c) => evaluateVisibility(c, ctx));
  if (cond.$and) return cond.$and.every((c) => evaluateVisibility(c, ctx));
  if (cond.$or) return cond.$or.some((c) => evaluateVisibility(c, ctx));
  if ("$state" in cond || "$item" in cond || "$index" in cond) return compare(cond, read(cond, ctx), ctx);
  return true;
}

function template(str, ctx) {
  return String(str).replace(/\$\{([^}]+)\}/g, (_, p) => {
    const path = p.trim();
    const v = path.startsWith("$item") ? read({ $item: path.replace(/^\$item\.?/, "") }, ctx) : getByPath(ctx.state, path.startsWith("/") ? path : "/" + path);
    return v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
  });
}

/**
 * Resolve one prop value. Bindings ($bindState / $bindItem) resolve to the current value and
 * are reported in `bindings` (prop name → absolute state path) so components can write back.
 */
export function resolveValue(v, ctx, bindings, key) {
  if (Array.isArray(v)) return v.map((x) => resolveValue(x, ctx));
  if (!isObj(v)) return v;
  if (typeof v.$bindState === "string") { if (bindings) bindings[key] = v.$bindState; return getByPath(ctx.state, v.$bindState); }
  if (typeof v.$bindItem === "string") {
    const p = `${ctx.repeatBasePath || ""}/${v.$bindItem.replace(/^\//, "").replace(/\./g, "/")}`.replace(/\/$/, "");
    if (bindings) bindings[key] = p;
    return getByPath(ctx.state, p);
  }
  if ("$state" in v || "$item" in v || "$index" in v) return read(v, ctx);
  if ("$cond" in v) return resolveValue(evaluateVisibility(v.$cond, ctx) ? v.$then : v.$else, ctx, bindings, key);
  if (typeof v.$template === "string") return template(v.$template, ctx);
  if (typeof v.$computed === "string") {
    const fn = ctx.functions?.[v.$computed];
    return fn ? fn(resolveProps(v.args || {}, ctx).props) : undefined;
  }
  const out = {};
  for (const k in v) out[k] = resolveValue(v[k], ctx);
  return out;
}

export function resolveProps(props = {}, ctx) {
  const bindings = {}, out = {};
  for (const k in props) out[k] = resolveValue(props[k], ctx, bindings, k);
  return { props: out, bindings };
}

// ── Actions ─────────────────────────────────────────────────────────────────────────────────────────

/** Built-in actions every renderer understands (also listed in prompts). */
export const BUILTIN_ACTIONS = {
  setState: { description: "Set a value in state. params: { statePath: string, value: any }" },
  pushState: { description: "Append to an array in state. params: { statePath: string, value: any, clearStatePath?: string }" },
  removeState: { description: "Remove an array item from state. params: { statePath: string, index: number }" },
  toggleState: { description: "Flip a boolean in state. params: { statePath: string }" },
};

/**
 * Run an action binding (or a list). handlers: { name: async (params, ctx) => result }.
 * ctx: { store, state, item, index, repeatBasePath, confirm(binding) → Promise<boolean>, functions }
 */
export async function executeAction(binding, handlers = {}, ctx) {
  if (Array.isArray(binding)) { for (const b of binding) await executeAction(b, handlers, ctx); return; }
  if (!binding?.action) return;
  const state = ctx.store.getSnapshot();
  const params = resolveValue(binding.params || {}, { ...ctx, state });
  if (binding.confirm && ctx.confirm && !(await ctx.confirm(binding.confirm))) return;
  try {
    let result;
    switch (binding.action) {
      case "setState": ctx.store.set(params.statePath, params.value); break;
      case "pushState":
        ctx.store.push(params.statePath, params.value);
        if (params.clearStatePath) ctx.store.set(params.clearStatePath, "");
        break;
      case "removeState": ctx.store.remove(params.statePath, params.index); break;
      case "toggleState": ctx.store.set(params.statePath, !ctx.store.get(params.statePath)); break;
      default: {
        const h = handlers[binding.action];
        if (!h) { console.warn(`json-render: no handler for action "${binding.action}"`); return; }
        result = await h(params, ctx);
      }
    }
    const ok = binding.onSuccess;
    if (ok?.set) ctx.store.update(ok.set);
    else if (ok?.action) await executeAction(ok, handlers, ctx);
    return result;
  } catch (e) {
    const err = binding.onError;
    if (err?.set) ctx.store.update(Object.fromEntries(Object.entries(err.set).map(([k, v]) => [k, v === "$error" ? String(e.message || e) : v])));
    else if (err?.action) await executeAction(err, handlers, ctx);
    else throw e;
  }
}

// ── Schema builder (a tiny zod replacement: JSON-schema output, validation, prompt text) ────────────

class T {
  constructor(kind, extra = {}) { Object.assign(this, { kind, isNullable: false, isOptional: false, description: "" }, extra); }
  clone(extra) { return Object.assign(Object.create(T.prototype), this, extra); }
  nullable() { return this.clone({ isNullable: true }); }
  optional() { return this.clone({ isOptional: true }); }
  describe(d) { return this.clone({ description: d }); }
  default(v) { return this.clone({ defaultValue: v, isOptional: true }); }
  /** JSON Schema for this type */
  toJSON() {
    let s;
    switch (this.kind) {
      case "string": case "number": case "boolean": s = { type: this.kind }; break;
      case "enum": s = { type: "string", enum: this.values }; break;
      case "array": s = { type: "array", items: this.of.toJSON() }; break;
      case "object": s = { type: "object", properties: Object.fromEntries(Object.entries(this.shape).map(([k, v]) => [k, v.toJSON()])), required: Object.entries(this.shape).filter(([, v]) => !v.isOptional && !v.isNullable).map(([k]) => k) }; break;
      case "record": s = { type: "object", additionalProperties: this.of.toJSON() }; break;
      default: s = {};
    }
    if (this.isNullable) s = { anyOf: [s, { type: "null" }] };
    if (this.description) s.description = this.description;
    return s;
  }
  /** Compact TypeScript-like text for prompts. */
  toText() {
    let t;
    switch (this.kind) {
      case "enum": t = this.values.map((v) => JSON.stringify(v)).join(" | "); break;
      case "array": t = `${this.of.toText()}[]`; break;
      case "object": t = `{ ${Object.entries(this.shape).map(([k, v]) => `${k}${v.isOptional || v.isNullable ? "?" : ""}: ${v.toText()}`).join("; ")} }`; break;
      case "record": t = `Record<string, ${this.of.toText()}>`; break;
      case "any": t = "any"; break;
      default: t = this.kind;
    }
    return t;
  }
  /** Validate a resolved value; returns a list of problems (empty = ok). */
  check(v, path = "") {
    if (v == null) return this.isOptional || this.isNullable ? [] : [`${path || "value"} is required`];
    switch (this.kind) {
      case "string": return typeof v === "string" ? [] : [`${path} should be a string`];
      case "number": return typeof v === "number" ? [] : [`${path} should be a number`];
      case "boolean": return typeof v === "boolean" ? [] : [`${path} should be a boolean`];
      case "enum": return this.values.includes(v) ? [] : [`${path} should be one of ${this.values.join(", ")}`];
      case "array": return Array.isArray(v) ? v.flatMap((x, i) => this.of.check(x, `${path}[${i}]`)) : [`${path} should be an array`];
      case "object": return typeof v === "object" ? Object.entries(this.shape).flatMap(([k, t]) => t.check(v[k], path ? `${path}.${k}` : k)) : [`${path} should be an object`];
      default: return [];
    }
  }
}

export const s = {
  string: () => new T("string"),
  number: () => new T("number"),
  boolean: () => new T("boolean"),
  any: () => new T("any"),
  enum: (values) => new T("enum", { values }),
  array: (of) => new T("array", { of }),
  object: (shape) => new T("object", { shape }),
  record: (of) => new T("record", { of }),
};

// ── Catalog ─────────────────────────────────────────────────────────────────────────────────────────

/**
 * defineCatalog({ components: { Name: { props: s.object({...}), description, slots, example, events } },
 *                 actions: { name: { description, params } } })
 * → { components, actions, componentNames, prompt(opts), jsonSchema(), validate(spec) }
 */
export function defineCatalog({ components = {}, actions = {} } = {}) {
  const names = Object.keys(components);
  const allActions = { ...BUILTIN_ACTIONS, ...actions };
  return {
    components, actions: allActions, componentNames: names,
    jsonSchema() {
      return {
        $schema: "https://json-schema.org/draft/2020-12/schema",
        title: "json-render spec (SciterCN catalog)",
        type: "object", required: ["root", "elements"],
        properties: {
          root: { type: "string" },
          state: { type: "object" },
          elements: { type: "object", additionalProperties: { oneOf: names.map((n) => ({
            type: "object", required: ["type", "props"],
            properties: { type: { const: n }, props: components[n].props?.toJSON?.() || { type: "object" }, children: { type: "array", items: { type: "string" } }, visible: {}, on: { type: "object" }, repeat: { type: "object" }, watch: { type: "object" } },
            description: components[n].description,
          })) } },
        },
      };
    },
    /** Validate a spec: unknown types, missing children, prop types (literal values only). */
    validate(spec) {
      const problems = [];
      if (!spec?.root) problems.push("spec has no root");
      for (const [key, el] of Object.entries(spec?.elements || {})) {
        if (!components[el.type]) { problems.push(`${key}: unknown component "${el.type}"`); continue; }
        for (const c of el.children || []) if (!spec.elements[c]) problems.push(`${key}: missing child "${c}"`);
        const literal = Object.fromEntries(Object.entries(el.props || {}).filter(([, v]) => !isObj(v) || !Object.keys(v).some((k) => k.startsWith("$"))));
        const t = components[el.type].props;
        if (t?.kind === "object") for (const [k, v] of Object.entries(literal)) if (t.shape[k]) problems.push(...t.shape[k].check(v, `${key}.props.${k}`));
      }
      return { ok: !problems.length, problems };
    },
    /** System prompt for an LLM (json-render's prompt format). mode: "standalone" | "inline". */
    prompt({ system = "You are a UI generator that outputs JSON.", mode = "standalone", customRules = [] } = {}) {
      const L = [system, ""];
      if (mode === "inline") {
        L.push("OUTPUT FORMAT (text + JSONL, RFC 6902 JSON Patch):",
          "You respond conversationally. When generating UI, first write a brief explanation (1-3 sentences), then output JSONL patch lines wrapped in a ```spec code fence.",
          "If the user's message does not require a UI, respond with text only — no JSONL.");
      } else L.push("OUTPUT FORMAT (JSONL, RFC 6902 JSON Patch):", "Output JSONL (one JSON object per line) using RFC 6902 JSON Patch operations to build a UI tree.");
      L.push("Each line is a JSON patch operation (add, remove, replace). Start with /root, then stream /elements and /state patches interleaved so the UI fills in progressively.", "",
        "Example:",
        '{"op":"add","path":"/root","value":"main"}',
        `{"op":"add","path":"/elements/main","value":{"type":"${names.includes("Card") ? "Card" : names[0]}","props":${JSON.stringify(components.Card?.example || {})},"children":["list"]}}`,
        `{"op":"add","path":"/elements/list","value":{"type":"${names.includes("Stack") ? "Stack" : names[0]}","props":{},"repeat":{"statePath":"/items","key":"id"},"children":["item"]}}`,
        `{"op":"add","path":"/elements/item","value":{"type":"${names.includes("Text") ? "Text" : names[0]}","props":{"text":{"$item":"title"}},"children":[]}}`,
        '{"op":"add","path":"/state/items","value":[]}',
        '{"op":"add","path":"/state/items/0","value":{"id":"1","title":"First"}}', "",
        "STATE: /state seeds the state model. Use { \"$state\": \"/path\" } to read, { \"$bindState\": \"/path\" } on input values for two-way binding, { \"$item\": \"field\" } / { \"$index\": true } inside repeat, { \"$template\": \"Hello ${/user/name}\" } for strings, { \"$cond\": <condition>, \"$then\": a, \"$else\": b } for choices.",
        "VISIBILITY: \"visible\": { \"$state\": \"/x\", \"eq\": 1 } (operators eq, neq, gt, gte, lt, lte, not; arrays = AND; { \"$or\": [...] }).",
        "EVENTS: \"on\": { \"press\": { \"action\": \"setState\", \"params\": { \"statePath\": \"/x\", \"value\": 1 } } }. Optional \"confirm\": { title, message }.", "",
        "AVAILABLE COMPONENTS:");
      for (const n of names) {
        const c = components[n];
        L.push(`- ${n}: ${c.description || ""}${c.props ? ` props ${c.props.toText()}` : ""}${c.slots ? " (has children)" : ""}${c.events ? ` events: ${c.events.join(", ")}` : ""}`);
      }
      L.push("", "AVAILABLE ACTIONS:");
      for (const [n, a] of Object.entries(allActions)) L.push(`- ${n}: ${a.description || ""}`);
      L.push("", "RULES:", "- ONLY use component types and actions listed above.", "- Every element key in children must be defined in /elements.", "- Use \"props\": {} when a component needs no props; omit optional props instead of using null.", ...customRules.map((r) => `- ${r}`));
      return L.join("\n");
    },
  };
}

/**
 * Spec → JSONL patch lines in streaming order (root, then each element followed by the state it
 * uses). Handy for tests, scripted agents and for showing users what a model would emit.
 */
export function specToPatches(spec) {
  const lines = [{ op: "add", path: "/root", value: spec.root }];
  const seen = new Set();
  const walk = (key) => {
    if (seen.has(key) || !spec.elements[key]) return;
    seen.add(key);
    lines.push({ op: "add", path: `/elements/${key}`, value: spec.elements[key] });
    for (const c of spec.elements[key].children || []) walk(c);
  };
  walk(spec.root);
  for (const [k, v] of Object.entries(spec.state || {})) {
    if (Array.isArray(v)) { lines.push({ op: "add", path: `/state/${k}`, value: [] }); v.forEach((item, i) => lines.push({ op: "add", path: `/state/${k}/${i}`, value: item })); }
    else lines.push({ op: "add", path: `/state/${k}`, value: v });
  }
  return lines.map((l) => JSON.stringify(l)).join("\n");
}
