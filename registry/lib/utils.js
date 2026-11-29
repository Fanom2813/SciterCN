// @name utils
// @description cn() and cva(): class merging and variants, as used by every component.
// SciterCN utilities: cn() and cva(), the same helpers shadcn/ui components are written with.
//
// cn() joins class values (strings, arrays, { class: condition } objects) and resolves Tailwind
// conflicts with tailwind-merge, so <Button class="h-12"> beats the button's own h-9.
// Sciter note: Reactor also appends a component's `class` prop to the element the component renders,
// so the caller's classes always reach the element; cn() makes sure the losing base classes are gone.

import { twMerge } from "@/lib/tailwind-merge.js";

function toVal(v, out) {
  if (!v) return;
  if (typeof v === "string" || typeof v === "number") out.push(v);
  else if (Array.isArray(v)) for (const x of v) toVal(x, out);
  else if (typeof v === "object") for (const k in v) if (v[k]) out.push(k);
}

/** clsx: join class values, dropping falsy ones. */
export function clsx(...inputs) {
  const out = [];
  for (const v of inputs) toVal(v, out);
  return out.join(" ");
}

const cache = new Map();
/** Join class values and resolve Tailwind conflicts (later wins). Results are cached. */
export function cn(...inputs) {
  const s = clsx(...inputs);
  let r = cache.get(s);
  if (r === undefined) {
    r = twMerge(s);
    if (cache.size > 2000) cache.clear();
    cache.set(s, r);
  }
  return r;
}

/**
 * class-variance-authority: cva(base, { variants, defaultVariants, compoundVariants })
 * returns (props) => class string. Pass `class` in props to append caller classes.
 */
export function cva(base, config = {}) {
  const { variants = {}, defaultVariants = {}, compoundVariants = [] } = config;
  return (props = {}) => {
    const parts = [base];
    for (const name in variants) {
      const value = props[name] ?? defaultVariants[name];
      const key = value === true ? "true" : value === false ? "false" : value;
      if (key != null && variants[name][key]) parts.push(variants[name][key]);
    }
    for (const cv of compoundVariants) {
      const { class: cls, className, ...cond } = cv;
      if (Object.entries(cond).every(([k, v]) => {
        const actual = props[k] ?? defaultVariants[k];
        return Array.isArray(v) ? v.includes(actual) : actual === v;
      })) parts.push(cls ?? className);
    }
    return cn(parts, props.class, props.className);
  };
}

/**
 * Props minus `class`/`className` (and `omit`), ready to spread onto a DOM element.
 * Sciter writes `false` as the string "false" (so disabled={false} would disable a button):
 * false/null values are dropped here and `true` becomes an empty attribute.
 */
export function rest(props, ...omit) {
  const out = {};
  for (const k in props) {
    if (k === "class" || k === "className" || omit.includes(k)) continue;
    const v = props[k];
    if (typeof v === "boolean" && k.startsWith("aria-")) { out[k] = String(v); continue; }
    if (v === false || v == null) continue;
    out[k] = v === true && typeof k === "string" && !k.startsWith("on") ? "" : v;
  }
  return out;
}

let uid = 0;
/** Unique id for aria wiring: useId("dialog") → "dialog-7". */
export function useId(prefix = "cn") {
  return `${prefix}-${++uid}`;
}


/**
 * Boolean prop test. Sciter JSX passes a valueless attribute (<Checkbox defaultChecked />) as ""
 * (falsy in JS), so components test boolean props with on(): "" and true are on; false, null,
 * undefined and "false" are off.
 */
export const on = (v) => v === "" || v === true || (v != null && v !== false && v !== "false" && v !== 0);

/**
 * Call first in a class component's this(props): moves the caller's `class` out of props.
 * Reactor re-applies a class component's `class` prop to its root on every update, which wipes the
 * classes render() set (the root ends up with only the caller's class). Taking it out of props stops
 * that; render with cn(base, this.userClass).
 */
export function takeClass(el, props) {
  if (props) {
    // the same props object can be mounted again (e.g. the sidebar's mobile sheet re-renders its kids),
    // so the class is remembered on it under a key Reactor doesn't apply
    if ("class" in props) { Object.defineProperty(props, "__cnClass", { value: props.class, writable: true, configurable: true, enumerable: false }); delete props.class; }
    if ("__cnClass" in props) el.userClass = props.__cnClass;
  }
  return el.userClass;
}
