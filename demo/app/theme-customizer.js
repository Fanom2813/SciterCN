// Live theme customizer: base colour, accent theme, radius, menu accent and font, applied at runtime
// with lib/theme.js (CSS variables) — no rebuild. Styles (vega, nova, maia …) change component
// classes, so they need `sciter-cn style <name>` + rebuild; the popover says so.
import { Popover, PopoverTrigger, PopoverContent, PopoverHeader, PopoverTitle, PopoverDescription } from "../components/ui/popover.js";
import { Button } from "../components/ui/button.js";
import { Label } from "../components/ui/label.js";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../components/ui/select.js";
import { Icon } from "../lib/icons.js";
import { applyTheme } from "../lib/theme.js";
import data from "../lib/themes.js";

export const THEME = { baseColor: "neutral", theme: "neutral", radius: "default", menuAccent: "subtle", font: "Inter" };
export const FONTS = ["Inter", "Geist", "Figtree", "DM Sans", "JetBrains Mono", "Playfair Display", "Lora"];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export function setFont(name) {
  THEME.font = name;
  const stack = `"${name}", system-ui, sans-serif`;
  document.documentElement.style.fontFamily = stack;
  document.body.style.fontFamily = stack;
}

export async function updateTheme(patch) {
  Object.assign(THEME, patch);
  if (patch.baseColor && !patch.theme && data.baseColors.includes(THEME.theme)) THEME.theme = patch.baseColor;
  await applyTheme(THEME);
  if (patch.font) setFont(patch.font);
  document.post(new Event("demo-theme", { bubbles: true, data: { ...THEME } }));
}

function Row({ label, value, options, onChange, id }) {
  return <div class="flex items-center justify-between gap-3">
    <Label class="text-sm text-muted-foreground">{label}</Label>
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} class="w-40" size="sm"><SelectValue /></SelectTrigger>
      <SelectContent>{options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
    </Select>
  </div>;
}

export class ThemeCustomizer extends Element {
  this() {}
  render() {
    const accents = Object.keys(data.themes).filter((t) => !data.baseColors.includes(t));
    const set = (k) => (v) => updateTheme({ [k]: v }).then(() => this.componentUpdate());
    return <span>
      <Popover>
        <PopoverTrigger><Button id="theme-button" variant="outline" size="sm"><Icon name="paintbrush" data-icon="inline-start" />Customize</Button></PopoverTrigger>
        <PopoverContent align="end" class="w-80">
          <PopoverHeader><PopoverTitle>Theme</PopoverTitle><PopoverDescription>Applied live through CSS variables.</PopoverDescription></PopoverHeader>
          <div class="flex flex-col gap-3">
            <Row id="cz-base" label="Base colour" value={THEME.baseColor} onChange={set("baseColor")} options={data.baseColors.map((b) => ({ value: b, label: cap(b) }))} />
            <Row id="cz-theme" label="Accent" value={THEME.theme} onChange={set("theme")} options={[{ value: THEME.baseColor, label: "None (base)" }, ...accents.map((t) => ({ value: t, label: cap(t) }))]} />
            <Row id="cz-radius" label="Radius" value={THEME.radius} onChange={set("radius")} options={Object.keys(data.radii).map((r) => ({ value: r, label: cap(r) }))} />
            <Row id="cz-menu" label="Menu accent" value={THEME.menuAccent} onChange={set("menuAccent")} options={[{ value: "subtle", label: "Subtle" }, { value: "bold", label: "Bold" }]} />
            <Row id="cz-font" label="Font" value={THEME.font} onChange={set("font")} options={FONTS.map((f) => ({ value: f, label: f }))} />
            <p class="text-xs text-muted-foreground">Styles (vega, nova, maia, lyra, mira, luma, sera, rhea) rewrite component classes: run <code class="font-mono">sciter-cn style maia</code>.</p>
          </div>
        </PopoverContent>
      </Popover>
    </span>;
  }
}
