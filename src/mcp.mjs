// `sciter-cn mcp`: a Model Context Protocol server over stdio (newline-delimited JSON-RPC 2.0), so
// coding agents can browse the catalog, read component sources and add items to a project, and
// agent-UI apps can fetch the catalog prompt / validate specs. Mirrors the shadcn CLI's `mcp` command.
//
// Claude Code: claude mcp add sciter-cn -- bun /path/to/SciterCN/bin/sciter-cn.mjs mcp

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { loadRegistry, findItem, renderFile, loadConfig, defaultConfig, targetPath, ROOT } from "./project.mjs";
import { buildCatalog } from "./catalog.mjs";
import { designSystem } from "./theme.mjs";
import { iconLibraries, resolveIcon } from "./icons.mjs";

const TOOLS = [
  { name: "list_items", description: "List SciterCN registry items (components, blocks, charts, agent modules). Optional type filter: ui | block | chart | agent | lib.",
    inputSchema: { type: "object", properties: { type: { type: "string" } } } },
  { name: "search_items", description: "Search registry items by name/description.", inputSchema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } },
  { name: "view_item", description: "Show an item's metadata, dependencies, port status/notes and its source rendered for a project's style (or nova).",
    inputSchema: { type: "object", properties: { name: { type: "string" }, cwd: { type: "string", description: "project dir (optional)" } }, required: ["name"] } },
  { name: "add_items", description: "Add items (with dependencies) to a SciterCN project and rebuild its CSS.",
    inputSchema: { type: "object", properties: { names: { type: "array", items: { type: "string" } }, cwd: { type: "string" }, overwrite: { type: "boolean" } }, required: ["names", "cwd"] } },
  { name: "init_project", description: "Create a SciterCN project (style, baseColor, theme, iconLibrary, font, radius are optional).",
    inputSchema: { type: "object", properties: { cwd: { type: "string" }, style: { type: "string" }, baseColor: { type: "string" }, theme: { type: "string" }, iconLibrary: { type: "string" }, font: { type: "string" }, radius: { type: "string" }, preset: { type: "string" } }, required: ["cwd"] } },
  { name: "design_system", description: "Available styles, base colours, themes, fonts, radii, icon libraries and presets.", inputSchema: { type: "object", properties: {} } },
  { name: "find_icon", description: "Resolve a lucide icon name in an icon library (returns the library's name or the lucide fallback).",
    inputSchema: { type: "object", properties: { name: { type: "string" }, library: { type: "string" } }, required: ["name"] } },
  { name: "catalog_prompt", description: "System prompt describing the agent-UI component catalog (json-render format: JSONL RFC 6902 patches).", inputSchema: { type: "object", properties: {} } },
  { name: "validate_spec", description: "Validate a json-render spec against the catalog.", inputSchema: { type: "object", properties: { spec: { type: "object" } }, required: ["spec"] } },
];

const text = (t) => ({ content: [{ type: "text", text: typeof t === "string" ? t : JSON.stringify(t, null, 2) }] });
const cli = (args) => {
  const r = spawnSync(process.execPath, [path.join(ROOT, "bin/sciter-cn.mjs"), ...args], { encoding: "utf8" });
  return (r.stdout || "") + (r.stderr ? `\n${r.stderr}` : "") + (r.status ? `\n(exit ${r.status})` : "");
};

async function call(name, a = {}) {
  switch (name) {
    case "list_items":
      return text(loadRegistry().items.filter((i) => !a.type || i.type === `registry:${a.type}`).map(({ name, type, description, status }) => ({ name, type: type.replace("registry:", ""), description, status })));
    case "search_items": {
      const q = String(a.query || "").toLowerCase();
      return text(loadRegistry().items.filter((i) => `${i.name} ${i.title} ${i.description}`.toLowerCase().includes(q)).map(({ name, type, description }) => ({ name, type, description })));
    }
    case "view_item": {
      const item = findItem(a.name);
      if (!item) return text(`unknown item "${a.name}"`);
      const config = (a.cwd && loadConfig(path.resolve(a.cwd))) || defaultConfig();
      const files = item.files.map((f) => ({ target: targetPath(f.target, config.aliases), source: renderFile(item, f, config).code }));
      return text({ ...item, files });
    }
    case "add_items": return text(cli(["add", ...(a.names || []), "--cwd", a.cwd, ...(a.overwrite ? ["--overwrite"] : [])]));
    case "init_project": {
      const args = ["init", a.cwd];
      for (const [k, flag] of [["style", "--style"], ["baseColor", "--base-color"], ["theme", "--theme"], ["iconLibrary", "--icons"], ["font", "--font"], ["radius", "--radius"], ["preset", "--preset"]]) if (a[k]) args.push(flag, a[k]);
      return text(cli(args));
    }
    case "design_system": {
      const d = designSystem();
      return text({ styles: d.styles, baseColors: d.baseColors.map((b) => b.name), themes: d.themes.map((t) => t.name), fonts: d.fonts.map((f) => f.name), radii: d.radii, iconLibraries: iconLibraries(), presets: d.presets.filter((p) => p.base === "base").map((p) => ({ name: p.name, description: p.description })) });
    }
    case "find_icon": {
      const r = resolveIcon(a.name, a.library || "lucide");
      return text(r ? { name: r.name, library: r.library, fallback: r.fallback } : `no icon "${a.name}"`);
    }
    case "catalog_prompt": return text((await buildCatalog()).prompt);
    case "validate_spec": return text((await buildCatalog()).catalog.validate(a.spec));
  }
  throw Object.assign(new Error(`unknown tool ${name}`), { code: -32601 });
}

export async function serveMcp() {
  const send = (msg) => process.stdout.write(JSON.stringify(msg) + "\n");
  let buf = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", async (chunk) => {
    buf += chunk;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch { send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "parse error" } }); continue; }
      const { id, method, params } = msg;
      if (id === undefined) continue; // notifications (initialized, cancelled)
      try {
        let result;
        if (method === "initialize") result = { protocolVersion: params?.protocolVersion || "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "sciter-cn", version: JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version } };
        else if (method === "tools/list") result = { tools: TOOLS };
        else if (method === "tools/call") result = await call(params.name, params.arguments);
        else if (method === "ping") result = {};
        else throw Object.assign(new Error(`method not found: ${method}`), { code: -32601 });
        send({ jsonrpc: "2.0", id, result });
      } catch (e) {
        send({ jsonrpc: "2.0", id, error: { code: e.code || -32603, message: e.message } });
      }
    }
  });
}
