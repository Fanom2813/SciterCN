// End-to-end CLI test: every sciter-cn command on a fresh project in a temp dir (no GUI).
//   bun test test/cli.test.mjs
import { test, expect } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const BIN = path.resolve(import.meta.dirname, "../bin/sciter-cn.mjs");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sciter-cn-test-"));
const app = path.join(dir, "app");
const run = (...a) => {
  const r = spawnSync(process.execPath, [BIN, ...a], { encoding: "utf8", cwd: dir });
  return { code: r.status, out: (r.stdout || "") + (r.stderr || "") };
};
const read = (f) => fs.readFileSync(path.join(app, f), "utf8");
const json = (f) => JSON.parse(read(f));

test("init with preset + overrides", () => {
  const r = run("init", app, "--preset", "maia", "--theme", "violet", "--icons", "tabler", "--no-fonts");
  expect(r.code).toBe(0);
  const c = json("components.json");
  expect(c.style).toBe("maia");
  expect(c.theme).toBe("violet");
  expect(c.iconLibrary).toBe("tabler");
  for (const f of ["sciterwind.css", "lib/utils.js", "lib/primitives.js", "lib/theme.js", "lib/sciter-cn.css", "lib/icons.js", "index.htm", "main.js", "components/ui/button.js", "components/ui/card.js", "tw.css"]) expect(fs.existsSync(path.join(app, f))).toBe(true);
  expect(read("sciterwind.css")).toContain("/* THEME:BEGIN */");
  expect(read("lib/icons.js")).toContain("Tabler");
}, 60000);

test("add resolves dependencies and restyles for the project style", () => {
  const r = run("add", "dialog", "--cwd", app);
  expect(r.code).toBe(0);
  expect(fs.existsSync(path.join(app, "components/ui/dialog.js"))).toBe(true);
  const src = read("components/ui/dialog.js");
  expect(src).not.toMatch(/\bcn-dialog-content\b/); // placeholders resolved
  expect(src).toContain("../../lib/utils.js");        // @/ aliases rewritten
  expect(json("components.json").installed.dialog).toBeTruthy();
}, 60000);

test("diff + update keep local edits unless --force", () => {
  const f = path.join(app, "components/ui/card.js");
  fs.writeFileSync(f, fs.readFileSync(f, "utf8") + "\n// my edit\n");
  expect(run("diff", "--cwd", app).out).toContain("edited locally");
  expect(run("update", "card", "--cwd", app).out).toContain("has local edits, kept");
  expect(read("components/ui/card.js")).toContain("// my edit");
  run("update", "card", "--force", "--cwd", app);
  expect(read("components/ui/card.js")).not.toContain("// my edit");
}, 60000);

test("style switch re-renders installed components", () => {
  const before = read("components/ui/button.js");
  expect(run("style", "lyra", "--cwd", app).code).toBe(0);
  expect(json("components.json").style).toBe("lyra");
  expect(read("components/ui/button.js")).not.toBe(before);
}, 60000);

test("theme / icons / preset / themes", () => {
  expect(run("theme", "--base-color", "zinc", "--theme", "emerald", "--radius", "large", "--cwd", app).code).toBe(0);
  const css = read("sciterwind.css");
  expect(css).toContain('base colour "zinc", theme "emerald", radius "large"');
  expect(run("icons", "phosphor", "--cwd", app).code).toBe(0);
  expect(read("lib/icons.js")).toContain("Phosphor");
  expect(run("themes", "--cwd", app).code).toBe(0);
  expect(read("lib/themes.js")).toContain("morph(oklch(1 0 0), opacity:10%)");
  expect(run("theme", "--theme", "nope", "--cwd", app).code).toBe(1);
}, 60000);

test("remove refuses when used, list/search/view/info work", () => {
  expect(run("remove", "button", "--cwd", app).out).toContain("used by");
  expect(run("list", "--json").out).toContain('"name": "sidebar"');
  expect(run("search", "menu").out).toContain("dropdown-menu");
  expect(run("view", "badge", "--cwd", app).out).toContain("components/ui/badge.js");
  expect(run("info", "--cwd", app).out).toContain('"style": "lyra"');
}, 60000);

test("catalog: prompt, schema, validate", () => {
  expect(run("catalog", "--prompt").out).toContain("AVAILABLE COMPONENTS");
  expect(run("catalog", "--json").out).toContain('"$schema"');
  const spec = path.join(dir, "spec.json");
  fs.writeFileSync(spec, JSON.stringify({ root: "a", elements: { a: { type: "Button", props: { label: "x" }, children: [] } } }));
  expect(run("catalog", "--validate", spec).code).toBe(0);
  fs.writeFileSync(spec, JSON.stringify({ root: "a", elements: { a: { type: "Nope", props: {} } } }));
  expect(run("catalog", "--validate", spec).code).toBe(1);
}, 60000);

test("mcp: initialize + tools/list + tools/call", () => {
  const input = [
    { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } },
    { jsonrpc: "2.0", id: 2, method: "tools/list" },
    { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "find_icon", arguments: { name: "settings", library: "phosphor" } } },
  ].map((m) => JSON.stringify(m)).join("\n") + "\n";
  const r = spawnSync(process.execPath, [BIN, "mcp"], { input, encoding: "utf8", timeout: 15000 });
  const lines = r.stdout.trim().split("\n").map((l) => JSON.parse(l));
  expect(lines[0].result.serverInfo.name).toBe("sciter-cn");
  expect(lines[1].result.tools.length).toBeGreaterThan(5);
  expect(lines[2].result.content[0].text).toContain("gear");
}, 30000);

test("font / preset / build", () => {
  expect(run("font", "list").out).toContain("geist");
  expect(run("font", "geist", "--cwd", app).code).toBe(0);         // downloads once, cached in ~/.cache/sciter-cn
  expect(json("components.json").font).toMatch(/geist/i);
  expect(read("fonts.css")).toContain("@font-face");
  expect(run("preset", "list").out).toContain("maia");
  expect(run("preset", "apply", "lyra", "--cwd", app).code).toBe(0);
  expect(json("components.json").style).toBe("lyra");
  const r = run("build", "--cwd", app);
  expect(r.code).toBe(0);
  expect(read("tw.css").length).toBeGreaterThan(1000);
}, 120000);

test("add a chart and a block from the catalog", () => {
  expect(run("add", "chart-area-interactive", "login-01", "--cwd", app).code).toBe(0);
  expect(read("components/blocks/chart-area-interactive/chart-area-interactive.js")).toContain("ChartAreaInteractive");
  expect(fs.existsSync(path.join(app, "components/charts/cartesian-chart.js"))).toBe(true); // dependency
  expect(read("components/blocks/login-01/page.js")).toContain("LoginForm");
}, 60000);

test("skill install / status / uninstall", () => {
  const d = path.join(dir, "skill");
  expect(run("skill", "install", "--dir", d).out).toContain("installed");
  expect(fs.readFileSync(path.join(d, "SKILL.md"), "utf8")).not.toContain("/path/to/SciterCN");
  expect(run("skill", "status", "--dir", d).out).toContain("up to date");
  run("skill", "uninstall", "--dir", d);
  expect(fs.existsSync(path.join(d, "SKILL.md"))).toBe(false);
});
