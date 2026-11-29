// `sciter-cn catalog`: the agent-UI catalog (json-render shadcn definitions) as a summary, a JSON
// Schema for structured output, or a system prompt for an LLM.
// The registry modules use `@/components/agent/…` imports; they are copied with rewritten imports
// into a temp dir so Bun can load them.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const AGENT = path.resolve(import.meta.dirname, "../registry/agent");

export async function loadCatalog() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sciter-cn-catalog-"));
  for (const f of ["json-render.js", "shadcn-catalog.js"]) {
    const code = fs.readFileSync(path.join(AGENT, f), "utf8").replace(/(["'])@\/components\/agent\/([\w-]+)\.js\1/g, '"./$2.mjs"');
    fs.writeFileSync(path.join(dir, f.replace(/\.js$/, ".mjs")), code);
  }
  return import(path.join(dir, "shadcn-catalog.mjs"));
}

export async function buildCatalog() {
  const { shadcnCatalog, shadcnComponentDefinitions } = await loadCatalog();
  const summary = Object.fromEntries(Object.entries(shadcnComponentDefinitions).map(([k, v]) => [k, { description: v.description, props: v.props?.toText?.(), events: v.events, slots: v.slots }]));
  return {
    summary: { components: summary, actions: shadcnCatalog.actions },
    schema: shadcnCatalog.jsonSchema(),
    prompt: shadcnCatalog.prompt({ mode: "inline", system: "You are an assistant inside a Sciter desktop app. You can answer with text and render UI with the components below." }),
    catalog: shadcnCatalog,
  };
}
