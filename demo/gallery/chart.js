import { Icon } from "../lib/icons.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card.js";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "../components/ui/chart.js";
import { BarChart, LineChart, AreaChart, Bar, Line, Area, CartesianGrid, XAxis, YAxis, LabelList, Cell } from "../components/charts/cartesian-chart.js";
import { PieChart, Pie, Label } from "../components/charts/pie-chart.js";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis } from "../components/charts/radar-chart.js";
import { RadialBarChart, RadialBar, PolarRadiusAxis } from "../components/charts/radial-bar-chart.js";

// ── data ────────────────────────────────────────────────────────────────────────────────────────────
const monthly = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];
const monthlyConfig = { desktop: { label: "Desktop", color: "var(--chart-1)" }, mobile: { label: "Mobile", color: "var(--chart-2)" } };

const browsers = [
  { browser: "chrome", visitors: 275, fill: "var(--color-chrome)" },
  { browser: "safari", visitors: 200, fill: "var(--color-safari)" },
  { browser: "firefox", visitors: 287, fill: "var(--color-firefox)" },
  { browser: "edge", visitors: 173, fill: "var(--color-edge)" },
  { browser: "other", visitors: 190, fill: "var(--color-other)" },
];
const browserConfig = {
  visitors: { label: "Visitors" },
  chrome: { label: "Chrome", color: "var(--chart-1)" },
  safari: { label: "Safari", color: "var(--chart-2)" },
  firefox: { label: "Firefox", color: "var(--chart-3)" },
  edge: { label: "Edge", color: "var(--chart-4)" },
  other: { label: "Other", color: "var(--chart-5)" },
};
const totalVisitors = browsers.reduce((a, b) => a + b.visitors, 0);

// 91 days of visitors (deterministic pseudo-random, like shadcn's interactive chart data)
const daily = (() => {
  const out = [];
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 91; i++) {
    const d = new Date(2024, 3, 1 + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    out.push({ date: iso, desktop: Math.round(90 + rnd() * 400), mobile: Math.round(110 + rnd() * 380) });
  }
  return out;
})();
const dailyConfig = { views: { label: "Page Views" }, desktop: { label: "Desktop", color: "var(--chart-2)" }, mobile: { label: "Mobile", color: "var(--chart-1)" } };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const shortDate = (v) => { const [, m, d] = String(v).split("-"); return `${MONTHS[+m - 1]} ${+d}`; };
const longDate = (v) => { const [y, m, d] = String(v).split("-"); return `${MONTHS[+m - 1]} ${+d}, ${y}`; };

const Footer = ({ text = "Trending up by 5.2% this month", sub = "Showing total visitors for the last 6 months" }) => <CardFooter class="flex-col items-start gap-2 text-sm">
  <div class="flex gap-2 leading-none font-medium">{text} <Icon name="trending-up" class="h-4 w-4" /></div>
  <div class="leading-none text-muted-foreground">{sub}</div>
</CardFooter>;

// ── examples (ports of ui.shadcn.com/charts) ────────────────────────────────────────────────────────

class BarInteractive extends Element {
  active = "desktop";
  this(props) { this.props = props; }
  ["on click at [data-chart-key]"](evt, el) { this.active = el.getAttribute("data-chart-key"); this.componentUpdate(); return true; }
  render() {
    const total = { desktop: daily.reduce((a, d) => a + d.desktop, 0), mobile: daily.reduce((a, d) => a + d.mobile, 0) };
    return <Card class="py-0">
      <CardHeader class="flex flex-col items-stretch border-b p-0! sm:flex-row">
        <div class="flex flex-1 flex-col justify-center gap-1 px-6 pt-4 pb-3 sm:py-0!">
          <CardTitle>Bar Chart - Interactive</CardTitle>
          <CardDescription>Showing total visitors for the last 3 months</CardDescription>
        </div>
        <div class="flex">
          {["desktop", "mobile"].map((key) => <button id={"bar-key-" + key} data-chart-key={key} data-active={this.active === key ? "" : undefined} class="relative z-30 flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l data-active:bg-muted/50 sm:border-t-0 sm:border-l sm:px-8 sm:py-6">
            <span class="text-xs text-muted-foreground">{dailyConfig[key].label}</span>
            <span class="text-lg leading-none font-bold sm:text-3xl">{total[key].toLocaleString()}</span>
          </button>)}
        </div>
      </CardHeader>
      <CardContent class="px-2 sm:p-6">
        <ChartContainer config={dailyConfig} class="aspect-auto h-[250px] w-full" id="bar-interactive">
          <BarChart accessibilityLayer data={daily} margin={{ left: 12, right: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={32} tickFormatter={shortDate} />
            <ChartTooltip content={<ChartTooltipContent class="w-[150px]" nameKey="views" labelFormatter={longDate} />} />
            <Bar dataKey={this.active} fill={`var(--color-${this.active})`} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>;
  }
}

const AreaGradient = () => <Card>
  <CardHeader><CardTitle>Area Chart - Gradient</CardTitle><CardDescription>Showing total visitors for the last 6 months</CardDescription></CardHeader>
  <CardContent>
    <ChartContainer config={monthlyConfig}>
      <AreaChart accessibilityLayer data={monthly} margin={{ left: 12, right: 12 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(v) => v.slice(0, 3)} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <defs>
          <linearGradient id="fillDesktop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-desktop)" stopOpacity={0.8} />
            <stop offset="95%" stopColor="var(--color-desktop)" stopOpacity={0.1} />
          </linearGradient>
          <linearGradient id="fillMobile" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-mobile)" stopOpacity={0.8} />
            <stop offset="95%" stopColor="var(--color-mobile)" stopOpacity={0.1} />
          </linearGradient>
        </defs>
        <Area dataKey="mobile" type="natural" fill="url(#fillMobile)" fillOpacity={0.4} stroke="var(--color-mobile)" stackId="a" />
        <Area dataKey="desktop" type="natural" fill="url(#fillDesktop)" fillOpacity={0.4} stroke="var(--color-desktop)" stackId="a" />
      </AreaChart>
    </ChartContainer>
  </CardContent>
  <Footer sub="January - June 2024" />
</Card>;

const AreaStacked = () => <Card>
  <CardHeader><CardTitle>Area Chart - Stacked</CardTitle><CardDescription>Showing total visitors for the last 6 months</CardDescription></CardHeader>
  <CardContent>
    <ChartContainer config={monthlyConfig} id="area-stacked">
      <AreaChart accessibilityLayer data={monthly} margin={{ left: 12, right: 12 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(v) => v.slice(0, 3)} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
        <Area dataKey="mobile" type="natural" fill="var(--color-mobile)" fillOpacity={0.4} stroke="var(--color-mobile)" stackId="a" />
        <Area dataKey="desktop" type="natural" fill="var(--color-desktop)" fillOpacity={0.4} stroke="var(--color-desktop)" stackId="a" />
        <ChartLegend content={<ChartLegendContent />} />
      </AreaChart>
    </ChartContainer>
  </CardContent>
  <Footer sub="January - June 2024" />
</Card>;

const BarMultiple = () => <Card>
  <CardHeader><CardTitle>Bar Chart - Multiple</CardTitle><CardDescription>January - June 2024</CardDescription></CardHeader>
  <CardContent>
    <ChartContainer config={monthlyConfig} id="bar-multiple">
      <BarChart accessibilityLayer data={monthly}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} tickFormatter={(v) => v.slice(0, 3)} />
        <ChartTooltip cursor={false} defaultIndex={1} content={<ChartTooltipContent indicator="dashed" />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
      </BarChart>
    </ChartContainer>
  </CardContent>
  <Footer />
</Card>;

const BarStacked = () => <Card>
  <CardHeader><CardTitle>Bar Chart - Stacked + Legend</CardTitle><CardDescription>January - June 2024</CardDescription></CardHeader>
  <CardContent>
    <ChartContainer config={monthlyConfig}>
      <BarChart accessibilityLayer data={monthly}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} tickFormatter={(v) => v.slice(0, 3)} />
        <ChartTooltip content={<ChartTooltipContent hideLabel />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="desktop" stackId="a" fill="var(--color-desktop)" radius={[0, 0, 4, 4]} />
        <Bar dataKey="mobile" stackId="a" fill="var(--color-mobile)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  </CardContent>
  <Footer />
</Card>;

const BarHorizontal = () => <Card>
  <CardHeader><CardTitle>Bar Chart - Horizontal</CardTitle><CardDescription>January - June 2024</CardDescription></CardHeader>
  <CardContent>
    <ChartContainer config={monthlyConfig}>
      <BarChart accessibilityLayer data={monthly} layout="vertical" margin={{ left: -20 }}>
        <XAxis type="number" dataKey="desktop" hide />
        <YAxis dataKey="month" type="category" tickLine={false} tickMargin={10} axisLine={false} tickFormatter={(v) => v.slice(0, 3)} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={5} />
      </BarChart>
    </ChartContainer>
  </CardContent>
  <Footer />
</Card>;

const negative = [
  { month: "January", visitors: 186 }, { month: "February", visitors: 205 }, { month: "March", visitors: -207 },
  { month: "April", visitors: 173 }, { month: "May", visitors: -209 }, { month: "June", visitors: 214 },
];
const BarNegative = () => <Card>
  <CardHeader><CardTitle>Bar Chart - Negative</CardTitle><CardDescription>January - June 2024</CardDescription></CardHeader>
  <CardContent>
    <ChartContainer config={{ visitors: { label: "Visitors" } }}>
      <BarChart accessibilityLayer data={negative}>
        <CartesianGrid vertical={false} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel hideIndicator />} />
        <Bar dataKey="visitors">
          <LabelList position="top" dataKey="month" fillOpacity={1} />
          {negative.map((item) => <Cell key={item.month} fill={item.visitors > 0 ? "var(--chart-1)" : "var(--chart-2)"} />)}
        </Bar>
      </BarChart>
    </ChartContainer>
  </CardContent>
  <Footer />
</Card>;

const LineDefault = () => <Card>
  <CardHeader><CardTitle>Line Chart</CardTitle><CardDescription>January - June 2024</CardDescription></CardHeader>
  <CardContent>
    <ChartContainer config={monthlyConfig}>
      <LineChart accessibilityLayer data={monthly} margin={{ left: 12, right: 12 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(v) => v.slice(0, 3)} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
        <Line dataKey="desktop" type="natural" stroke="var(--color-desktop)" strokeWidth={2} dot={false} />
      </LineChart>
    </ChartContainer>
  </CardContent>
  <Footer />
</Card>;

const LineMultiple = () => <Card>
  <CardHeader><CardTitle>Line Chart - Multiple + Dots</CardTitle><CardDescription>January - June 2024</CardDescription></CardHeader>
  <CardContent>
    <ChartContainer config={monthlyConfig} id="line-multiple">
      <LineChart accessibilityLayer data={monthly} margin={{ left: 12, right: 12 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(v) => v.slice(0, 3)} />
        <ChartTooltip defaultIndex={3} content={<ChartTooltipContent />} />
        <Line dataKey="desktop" type="monotone" stroke="var(--color-desktop)" strokeWidth={2} dot={{ fill: "var(--color-desktop)" }} activeDot={{ r: 6 }} />
        <Line dataKey="mobile" type="monotone" stroke="var(--color-mobile)" strokeWidth={2} dot={false} />
      </LineChart>
    </ChartContainer>
  </CardContent>
  <Footer />
</Card>;

const PieDonutText = () => <Card class="flex flex-col">
  <CardHeader class="items-center pb-0"><CardTitle>Pie Chart - Donut with Text</CardTitle><CardDescription>January - June 2024</CardDescription></CardHeader>
  <CardContent class="flex-1 pb-0">
    <ChartContainer config={browserConfig} class="mx-auto aspect-square max-h-[250px]" id="pie-donut">
      <PieChart>
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
        <Pie data={browsers} dataKey="visitors" nameKey="browser" innerRadius={60} strokeWidth={5}>
          <Label content={({ viewBox }) => {
            if (viewBox && "cx" in viewBox && "cy" in viewBox) {
              return <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-3xl font-bold">{totalVisitors.toLocaleString()}</tspan>
                <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 24} className="fill-muted-foreground">Visitors</tspan>
              </text>;
            }
          }} />
        </Pie>
      </PieChart>
    </ChartContainer>
  </CardContent>
  <Footer />
</Card>;

const PieLegend = () => <Card class="flex flex-col">
  <CardHeader class="items-center pb-0"><CardTitle>Pie Chart - Legend + Active</CardTitle><CardDescription>January - June 2024</CardDescription></CardHeader>
  <CardContent class="flex-1 pb-0">
    <ChartContainer config={browserConfig} class="mx-auto aspect-square max-h-[300px]">
      <PieChart>
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
        <Pie data={browsers} dataKey="visitors" nameKey="browser" innerRadius={50} activeIndex={0} activeShape={({ outerRadius = 0, ...props }) => ({ ...props, outerRadius: outerRadius + 10 })} />
        <ChartLegend content={<ChartLegendContent nameKey="browser" class="-translate-y-2 flex-wrap gap-2 *:basis-1/4 *:justify-center" />} />
      </PieChart>
    </ChartContainer>
  </CardContent>
  <Footer />
</Card>;

const RadarDefault = () => <Card>
  <CardHeader class="items-center pb-4"><CardTitle>Radar Chart</CardTitle><CardDescription>Showing total visitors for the last 6 months</CardDescription></CardHeader>
  <CardContent class="pb-0">
    <ChartContainer config={monthlyConfig} class="mx-auto aspect-square max-h-[250px]" id="radar">
      <RadarChart data={monthly}>
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <PolarAngleAxis dataKey="month" />
        <PolarGrid />
        <Radar dataKey="desktop" fill="var(--color-desktop)" fillOpacity={0.6} />
      </RadarChart>
    </ChartContainer>
  </CardContent>
  <Footer text="Trending up by 5.2% this month" sub="January - June 2024" />
</Card>;

const RadarMultiple = () => <Card>
  <CardHeader class="items-center pb-4"><CardTitle>Radar Chart - Multiple</CardTitle><CardDescription>Showing total visitors for the last 6 months</CardDescription></CardHeader>
  <CardContent class="pb-0">
    <ChartContainer config={monthlyConfig} class="mx-auto aspect-square max-h-[250px]">
      <RadarChart data={monthly}>
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
        <PolarAngleAxis dataKey="month" />
        <PolarGrid gridType="circle" />
        <Radar dataKey="desktop" fill="var(--color-desktop)" fillOpacity={0.6} dot={{ r: 4, fillOpacity: 1 }} />
        <Radar dataKey="mobile" fill="var(--color-mobile)" />
      </RadarChart>
    </ChartContainer>
  </CardContent>
  <Footer sub="January - June 2024" />
</Card>;

const RadialSimple = () => <Card class="flex flex-col">
  <CardHeader class="items-center pb-0"><CardTitle>Radial Chart</CardTitle><CardDescription>January - June 2024</CardDescription></CardHeader>
  <CardContent class="flex-1 pb-0">
    <ChartContainer config={browserConfig} class="mx-auto aspect-square max-h-[250px]" id="radial">
      <RadialBarChart data={browsers} innerRadius={30} outerRadius={110}>
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="browser" />} />
        <RadialBar dataKey="visitors" background />
      </RadialBarChart>
    </ChartContainer>
  </CardContent>
  <Footer />
</Card>;

const RadialText = () => <Card class="flex flex-col">
  <CardHeader class="items-center pb-0"><CardTitle>Radial Chart - Text</CardTitle><CardDescription>January - June 2024</CardDescription></CardHeader>
  <CardContent class="flex-1 pb-0">
    <ChartContainer config={browserConfig} class="mx-auto aspect-square max-h-[250px]">
      <RadialBarChart data={[{ browser: "safari", visitors: 200, fill: "var(--color-safari)" }]} startAngle={0} endAngle={250} innerRadius={80} outerRadius={110}>
        <PolarGrid gridType="circle" radialLines={false} stroke="none" className="first:fill-muted last:fill-background" polarRadius={[86, 74]} />
        <RadialBar dataKey="visitors" background cornerRadius={10} />
        <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
          <Label content={({ viewBox }) => {
            if (viewBox && "cx" in viewBox && "cy" in viewBox) {
              return <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-4xl font-bold">200</tspan>
                <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 24} className="fill-muted-foreground">Visitors</tspan>
              </text>;
            }
          }} />
        </PolarRadiusAxis>
      </RadialBarChart>
    </ChartContainer>
  </CardContent>
  <Footer />
</Card>;

const RadialStacked = () => <Card class="flex flex-col">
  <CardHeader class="items-center pb-0"><CardTitle>Radial Chart - Stacked</CardTitle><CardDescription>January - June 2024</CardDescription></CardHeader>
  <CardContent class="flex flex-1 items-center pb-0">
    <ChartContainer config={monthlyConfig} class="mx-auto aspect-square w-full max-w-[250px]">
      <RadialBarChart data={[{ month: "january", desktop: 1260, mobile: 570 }]} endAngle={180} innerRadius={80} outerRadius={130}>
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
        <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
          <Label content={({ viewBox }) => {
            if (viewBox && "cx" in viewBox && "cy" in viewBox) {
              return <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle">
                <tspan x={viewBox.cx} y={(viewBox.cy || 0) - 16} className="fill-foreground text-2xl font-bold">1,830</tspan>
                <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 4} className="fill-muted-foreground">Visitors</tspan>
              </text>;
            }
          }} />
        </PolarRadiusAxis>
        <RadialBar dataKey="desktop" stackId="a" cornerRadius={5} fill="var(--color-desktop)" className="stroke-transparent stroke-2" />
        <RadialBar dataKey="mobile" fill="var(--color-mobile)" stackId="a" cornerRadius={5} className="stroke-transparent stroke-2" />
      </RadialBarChart>
    </ChartContainer>
  </CardContent>
  <Footer />
</Card>;

const tipPayload = [
  { dataKey: "desktop", name: "desktop", value: 186, color: "var(--color-desktop)" },
  { dataKey: "mobile", name: "mobile", value: 80, color: "var(--color-mobile)" },
];
const TooltipInline = () => <div data-chart="tooltip-demo" class="flex flex-wrap items-start gap-4" style="--color-desktop: var(--chart-1); --color-mobile: var(--chart-2);">
  <ChartTooltipContent active payload={tipPayload} label="January" config={monthlyConfig} />
  <ChartTooltipContent active payload={tipPayload} label="January" config={monthlyConfig} indicator="line" />
  <ChartTooltipContent active payload={tipPayload.slice(0, 1)} label="January" config={monthlyConfig} indicator="dashed" />
  <ChartTooltipContent active payload={tipPayload} label="January" config={monthlyConfig} hideLabel />
  <ChartTooltipContent active payload={tipPayload} label="January" config={monthlyConfig} hideIndicator />
</div>;

// Sciter's grid collapses rows of flex-column cards, so the gallery uses a wrapping flex row
// 5,000 points: geometry is computed once per size and memoised; hover only re-renders the overlay
const big = Array.from({ length: 5000 }, (_, i) => ({ t: i, a: Math.round(500 + 300 * Math.sin(i / 160) + 120 * Math.sin(i / 23) + (i % 37) * 3), b: Math.round(350 + 200 * Math.cos(i / 210) + (i % 53) * 2) }));
const LineBig = () => <Card>
  <CardHeader><CardTitle>Line Chart - 5,000 points</CardTitle><CardDescription>Two series, linear curve, with a Y axis</CardDescription></CardHeader>
  <CardContent>
    <ChartContainer config={{ a: { label: "Series A", color: "var(--chart-1)" }, b: { label: "Series B", color: "var(--chart-2)" } }} class="aspect-auto h-[260px] w-full" id="line-big">
      <LineChart data={big} margin={{ left: 0, right: 12 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="t" tickLine={false} axisLine={false} tickMargin={8} minTickGap={48} />
        <YAxis tickLine={false} axisLine={false} width={40} />
        <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
        <Line dataKey="a" stroke="var(--color-a)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
        <Line dataKey="b" stroke="var(--color-b)" strokeWidth={1.5} dot={false} />
      </LineChart>
    </ChartContainer>
  </CardContent>
</Card>;

const grid = (...cards) => <div class="flex flex-wrap gap-4" style="width:*">{cards.map((c) => <div class="flex-1 min-w-[300px] flex flex-col *:flex-1">{c}</div>)}</div>;

export default [
  { title: "Bar Chart - Interactive", render: () => <div style="width:*"><BarInteractive /></div> },
  { title: "Area, bar and line charts", render: () => grid(<AreaStacked />, <BarMultiple />, <LineMultiple />, <AreaGradient />, <BarStacked />, <LineDefault />, <BarHorizontal />, <BarNegative />) },
  { title: "Pie, radar and radial charts", render: () => grid(<PieDonutText />, <RadarDefault />, <RadialSimple />, <PieLegend />, <RadarMultiple />, <RadialText />, <RadialStacked />) },
  { title: "Tooltip", render: () => <TooltipInline /> },
  { title: "Performance", render: () => <div style="width:*"><LineBig /></div> },
];
