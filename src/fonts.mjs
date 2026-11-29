// Fonts: shadcn's 26 font choices, installed as local woff2 files (Sciter loads woff2 from @font-face;
// note: a `format("woff2")` hint makes Sciter reject the rule, so none is written).
// Files come from the Fontsource CDN (OFL/Apache fonts) and are cached in ~/.cache/sciter-cn/fonts.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { designSystem } from "./theme.mjs";

const CACHE = path.join(os.homedir(), ".cache/sciter-cn/fonts");
const WEIGHTS = [400, 500, 600, 700];

export function fontInfo(name) {
  const f = designSystem().fonts.find((x) => x.name === name);
  if (!f) throw new Error(`unknown font "${name}" (available: ${designSystem().fonts.map((x) => x.name).join(", ")})`);
  return { ...f, id: f.fontsource.replace(/^@fontsource(-variable)?\//, ""), cssFamily: f.family.match(/'([^']+)'/)?.[1] || f.title };
}

async function fetchCached(url, file) {
  if (fs.existsSync(file)) return fs.readFileSync(file);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download failed (${res.status}): ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
  return buf;
}

/**
 * Copy the font's woff2 files into <projectDir>/<fontsDir> and return the @font-face CSS.
 * Fonts that lack a weight on the CDN are skipped silently (a few display fonts only ship 400).
 */
export async function installFont(name, projectDir, fontsDir = "fonts") {
  const f = fontInfo(name);
  const dir = path.join(projectDir, fontsDir);
  fs.mkdirSync(dir, { recursive: true });
  const faces = [];
  for (const w of WEIGHTS) {
    const file = `${f.id}-latin-${w}-normal.woff2`;
    try {
      const buf = await fetchCached(`https://cdn.jsdelivr.net/fontsource/fonts/${f.id}@latest/latin-${w}-normal.woff2`, path.join(CACHE, file));
      fs.writeFileSync(path.join(dir, file), buf);
      faces.push(`@font-face { font-family: "${f.cssFamily}"; font-weight: ${w}; font-style: normal; src: url("${fontsDir}/${file}"); }`);
    } catch (e) {
      if (w === 400) throw e;
    }
  }
  return { family: f.cssFamily, css: faces.join("\n") + "\n" };
}
