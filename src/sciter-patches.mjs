// Sciter patches: rewrites applied to shadcn class lists before they reach SciterWind.
// Each rule is [match, replacement, reason]. They run on every class of the style maps and on the
// component sources' own utilities when a component is added.
export const PATCHES = [
  // (Scanner spellings, calc() in custom properties, min() and two-colour color-mix() used to be
  //  patched here; SciterWind handles all of them now.)
  [/^after:-inset-[xy]?-?[\d.]+$/, "", "hit-area ::after boxes: Sciter generates the pseudo box"],
  // (backdrop-blur/saturate and supports-backdrop-filter: are translated by SciterWind now.)
];

/** Does any class in the string need a patch? */
export function needsPatch(s) {
  return s.split(/\s+/).some((c) => PATCHES.some(([re]) => { re.lastIndex = 0; return re.test(c); }));
}

export function patchClasses(s) {
  if (!s) return s;
  return s.split(/\s+/).filter(Boolean).map((c) => {
    for (const [re, to] of PATCHES) {
      re.lastIndex = 0;
      if (re.test(c)) { re.lastIndex = 0; c = c.replace(re, to); if (!c) break; }
    }
    return c;
  }).filter(Boolean).join(" ");
}
