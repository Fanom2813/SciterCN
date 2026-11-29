import { Card, CardContent } from "@/components/ui/card.js";

// shadcn reads the style and fonts from the design-system URL params; SciterCN shows the default
// style (Nova) and font (Inter). The swatch colour is set inline (background-color: var(--token)).
// The grid-cols-6 swatch grid is two flex rows of six (aspect-square cells collapsed in a Sciter grid).
const STYLE_TITLE = "Nova";
const FONT_NAME = "Inter";

const variants = [
  "--background", "--foreground", "--primary", "--secondary", "--muted", "--accent",
  "--border", "--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5",
];

export function StyleOverview() {
  return <Card>
    <CardContent class="flex flex-col gap-6 style-lyra:gap-4 style-mira:gap-4">
      <div class="flex flex-col gap-1">
        <div class="cn-font-heading text-2xl font-medium style-lyra:text-lg style-mira:text-lg style-sera:text-lg style-sera:font-semibold style-sera:tracking-wide style-sera:uppercase">
          {STYLE_TITLE} - {FONT_NAME}
        </div>
        <div class="line-clamp-2 text-base text-muted-foreground style-lyra:text-sm style-mira:text-sm style-sera:text-sm style-sera:leading-relaxed">
          Designers love packing quirky glyphs into test phrases. This is a preview of the typography styles.
        </div>
      </div>
      <div class="flex flex-col gap-3">{[variants.slice(0, 6), variants.slice(6)].map((row) => <div class="flex gap-3">
        {row.map((variant) => <div key={variant} class="flex w-[*] flex-col items-center gap-2">
          <div class="relative w-full rounded-lg border border-border style-sera:rounded-none"
            style={`height: width(100%); background-color: var(${variant})`} />
          <div class="hidden max-w-14 truncate font-mono text-[0.60rem] md:block style-lyra:max-w-10 style-mira:max-w-10">{variant}</div>
        </div>)}
      </div>)}</div>
    </CardContent>
  </Card>;
}
