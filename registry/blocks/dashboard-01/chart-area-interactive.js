import { takeClass } from "@/lib/utils.js";
import { chartData } from "./data.js";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.js";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart.js";
import { AreaChart, Area, CartesianGrid, XAxis } from "@/components/charts/recharts.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.js";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.js";

export const description = "An interactive area chart";

const chartConfig = {
  visitors: { label: "Visitors" },
  desktop: { label: "Desktop", color: "var(--primary)" },
  mobile: { label: "Mobile", color: "var(--primary)" },
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// toLocaleDateString("en-US", { month: "short", day: "numeric" }) without Intl
const shortDate = (v) => { const [, m, d] = String(v).split("-"); return `${MONTHS[+m - 1]} ${+d}`; };

function isMobile() {
  try { return Window.this.box("dimension", "client")[0] < 768; } catch { return false; }
}

// Sciter has no container queries: @[540px]/card → sm, @[767px]/card → xl (window widths).
export class ChartAreaInteractive extends Element {
  timeRange = isMobile() ? "7d" : "90d";
  this(props) { takeClass(this, props); this.props = props; }
  setRange(v) { if (v && v !== this.timeRange) { this.timeRange = v; this.componentUpdate(); } }
  render() {
    const timeRange = this.timeRange;
    const referenceDate = new Date(2024, 5, 30);
    const days = timeRange === "30d" ? 30 : timeRange === "7d" ? 7 : 90;
    const startDate = new Date(referenceDate);
    startDate.setDate(startDate.getDate() - days);
    const filteredData = chartData.filter((item) => {
      const [y, m, d] = item.date.split("-").map(Number);
      return new Date(y, m - 1, d) >= startDate;
    });
    return <Card>
      <CardHeader>
        <CardTitle>Total Visitors</CardTitle>
        <CardDescription>
          <span class="hidden sm:block">Total for the last 3 months</span>
          <span class="sm:hidden">Last 3 months</span>
        </CardDescription>
        <CardAction>
          <ToggleGroup multiple={false} value={timeRange ? [timeRange] : []} onValueChange={(value) => this.setRange(value[0] ?? "90d")}
            variant="outline" class="hidden *:data-[slot=toggle-group-item]:px-4! xl:flex">
            <ToggleGroupItem id="range-90d" value="90d">Last 3 months</ToggleGroupItem>
            <ToggleGroupItem id="range-30d" value="30d">Last 30 days</ToggleGroupItem>
            <ToggleGroupItem id="range-7d" value="7d">Last 7 days</ToggleGroupItem>
          </ToggleGroup>
          <Select value={timeRange} onValueChange={(value) => { if (value !== null) this.setRange(value); }}
            items={[{ label: "Last 3 months", value: "90d" }, { label: "Last 30 days", value: "30d" }, { label: "Last 7 days", value: "7d" }]}>
            <SelectTrigger id="range-select" class="flex w-40 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate xl:hidden" size="sm" aria-label="Select a value">
              <SelectValue placeholder="Last 3 months" />
            </SelectTrigger>
            <SelectContent class="rounded-xl">
              <SelectItem value="90d" class="rounded-lg">Last 3 months</SelectItem>
              <SelectItem value="30d" class="rounded-lg">Last 30 days</SelectItem>
              <SelectItem value="7d" class="rounded-lg">Last 7 days</SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent class="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer id="dashboard-area" config={chartConfig} class="aspect-auto h-[250px] w-full">
          <AreaChart data={filteredData}>
            <defs>
              <linearGradient id="fillDesktop" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-desktop)" stopOpacity={1.0} />
                <stop offset="95%" stopColor="var(--color-desktop)" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id="fillMobile" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-mobile)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-mobile)" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={32} tickFormatter={shortDate} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent labelFormatter={shortDate} indicator="dot" />} />
            <Area dataKey="mobile" type="natural" fill="url(#fillMobile)" stroke="var(--color-mobile)" stackId="a" />
            <Area dataKey="desktop" type="natural" fill="url(#fillDesktop)" stroke="var(--color-desktop)" stackId="a" />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>;
  }
}
