// Themes & styles: every shadcn theme as a live swatch, fonts, radii, and the 8 styles (CLI).
import { Button } from "../components/ui/button.js";
import { Badge } from "../components/ui/badge.js";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/card.js";
import { Icon } from "../lib/icons.js";
import data from "../lib/themes.js";
import { THEME, FONTS, updateTheme } from "./theme-customizer.js";

const STYLES = [
  ["vega", "Clean, neutral, and familiar"], ["nova", "Reduced padding and margins"], ["maia", "Rounded, with generous spacing"],
  ["lyra", "Boxy and sharp, pairs with mono fonts"], ["mira", "Compact, made for dense interfaces"], ["luma", "Soft and luminous"],
  ["sera", "Editorial, with serif accents"], ["rhea", "Crisp and modern"],
];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export class ThemingPage extends Element {
  this() {}
  pick(patch) { updateTheme(patch).then(() => this.componentUpdate()); }
  render() {
    const accents = Object.keys(data.themes).filter((t) => !data.baseColors.includes(t));
    const swatch = (name) => {
      const t = data.themes[name];
      const c = (k) => (t.light[k] || data.themes[THEME.baseColor].light[k]);
      const active = THEME.theme === name || (THEME.theme === THEME.baseColor && name === THEME.baseColor);
      return <button key={name} id={"theme-" + name} class={"flex flex-col gap-2 rounded-xl border p-3 text-left hover:bg-muted" + (active ? " ring-2 ring-ring" : "")}
        onClick={() => this.pick(data.baseColors.includes(name) ? { baseColor: name, theme: name } : { theme: name })}>
        <div class="flex gap-1">{["primary", "secondary", "accent", "muted", "chart-1", "chart-3"].map((k) => <span class="size-4 rounded-full border" style={`background:${c(k)}`} />)}</div>
        <span class="text-sm font-medium">{cap(name)}</span>
      </button>;
    };
    return <div class="flex-1 overflow-y-auto">
      <div class="mx-auto flex w-full max-w-5xl flex-col gap-10 p-6 md:p-10">
        <div class="flex flex-col gap-2"><h1 class="cn-font-heading text-3xl font-semibold tracking-tight">Themes & styles</h1>
          <p class="text-muted-foreground">Base colours and accents switch live (CSS variables). The same choices are available at init: <code class="font-mono text-sm">sciter-cn init --base-color zinc --theme violet</code>.</p></div>
        <section class="flex flex-col gap-3"><h2 class="font-semibold">Base colours</h2><div class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">{data.baseColors.map(swatch)}</div></section>
        <section class="flex flex-col gap-3"><h2 class="font-semibold">Accent themes</h2><div class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">{accents.map(swatch)}</div></section>
        <section class="flex flex-col gap-3"><h2 class="font-semibold">Radius</h2><div class="flex flex-wrap gap-2">{Object.keys(data.radii).map((r) => <Button key={r} variant={THEME.radius === r ? "default" : "outline"} onClick={() => this.pick({ radius: r })}>{cap(r)}</Button>)}</div></section>
        <section class="flex flex-col gap-3"><h2 class="font-semibold">Fonts</h2>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{FONTS.map((f) => <button key={f} class={"flex flex-col gap-1 rounded-xl border p-4 text-left hover:bg-muted" + (THEME.font === f ? " ring-2 ring-ring" : "")} onClick={() => this.pick({ font: f })}>
            <span class="text-2xl" style={`font-family: "${f}"`}>Aa Bb Cc 123</span><span class="text-sm text-muted-foreground">{f}</span></button>)}</div>
          <p class="text-sm text-muted-foreground">26 fonts are available with <code class="font-mono">sciter-cn font &lt;name&gt;</code>; files are downloaded once and shipped with the app.</p>
        </section>
        <section class="flex flex-col gap-3"><h2 class="font-semibold">Styles</h2>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">{STYLES.map(([n, d]) => <Card key={n} size="sm"><CardHeader><CardTitle class="flex items-center gap-2">{cap(n)}{n === "nova" ? <Badge variant="secondary">this app</Badge> : null}</CardTitle><CardDescription>{d}</CardDescription></CardHeader>
            <CardContent><code class="font-mono text-xs text-muted-foreground">sciter-cn style {n}</code></CardContent></Card>)}</div>
          <p class="text-sm text-muted-foreground">A style rewrites every installed component's classes from shadcn's style file, then SciterWind compiles only the classes in use.</p>
        </section>
      </div>
    </div>;
  }
}

export default ThemingPage;
