// @name listbox
// @description Listbox helpers shared by Select, Combobox and Command: vnode text, typeahead, fuzzy filter, item scanning.
// Sciter: these components keep keyboard focus on their trigger or input (popup windows never take
// focus) and move `data-highlighted` through the items.

import { isVNode, flatKids } from "@/lib/primitives.js";

/**
 * A JSX vnode: [tag, props, kids] with props an object (or null). Stricter than isVNode(), which also
 * accepts a one-string child list such as ["Banana"].
 */
export function isElementVNode(k) {
  return Array.isArray(k) && k.length >= 2 && k.length <= 3 && (typeof k[0] === "string" || typeof k[0] === "function")
    && (k[1] === null || k[1] === undefined ? k.length === 3 : typeof k[1] === "object" && !Array.isArray(k[1])) && (k[2] == null || Array.isArray(k[2]));
}

/** Plain text of a vnode or a child list (for labels, typeahead and filtering). */
export function textOf(node) {
  if (node == null || node === false || node === true) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (isElementVNode(node)) return textOf(node[2]);
  if (Array.isArray(node)) { let s = ""; for (let i = 0; i < node.length; i++) s += textOf(node[i]); return s; }
  return "";
}

/** Collect vnodes of `type` (depth-first) from a vnode tree. */
export function collect(kids, type, out = []) {
  for (const k of flatKids(kids)) {
    if (!isVNode(k)) continue;
    if (k[0] === type) out.push(k);
    else if (k[2]) collect(k[2], type, out);
  }
  return out;
}

/** The printable character of a keydown event, or "" (Sciter codes look like "KeyA", "Digit1"). */
export function printable(evt) {
  if (evt.ctrlKey || evt.metaKey || evt.altKey) return "";
  if (typeof evt.key === "string" && evt.key.length === 1) return evt.key;
  const c = evt.code || "";
  let m;
  if ((m = c.match(/^Key([A-Z])$/))) return evt.shiftKey ? m[1] : m[1].toLowerCase();
  if ((m = c.match(/^Digit(\d)$/))) return m[1];
  if (c === "Space" || c === "KeySPACE") return " ";
  return "";
}

/** Typeahead buffer: type(char) returns the accumulated string, reset after `ms` of inactivity. */
export function typeahead(ms = 700) {
  let buf = "", t = 0;
  return (ch) => {
    const now = Date.now();
    if (now - t > ms) buf = "";
    t = now;
    buf += ch.toLowerCase();
    return buf;
  };
}

/**
 * cmdk-style score of `text` for `query`: 1 for an exact/prefix match, lower for word or substring
 * matches, a small value for an in-order character match ("clr" → "Calendar"), 0 for no match.
 */
export function fuzzyScore(text, query, keywords) {
  query = (query || "").trim().toLowerCase();
  if (!query) return 1;
  const hay = (text + (keywords?.length ? " " + keywords.join(" ") : "")).toLowerCase();
  if (hay.startsWith(query)) return 1;
  if (hay.split(/[\s\-_/.]+/).some((w) => w.startsWith(query))) return 0.9;
  if (hay.includes(query)) return 0.8;
  let i = 0;
  for (const ch of hay) if (ch === query[i]) i++;
  return i === query.length ? 0.3 : 0;
}
