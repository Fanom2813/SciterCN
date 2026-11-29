import { Icon } from "@/lib/icons.js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.js";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.js";
import { PieChart, Pie, Label, Sector } from "@/components/charts/pie-chart.js";

const desktopData = [
  { month: "january", desktop: 186, fill: "var(--color-january)" },
  { month: "february", desktop: 305, fill: "var(--color-february)" },
  { month: "march", desktop: 237, fill: "var(--color-march)" },
  { month: "april", desktop: 173, fill: "var(--color-april)" },
  { month: "may", desktop: 209, fill: "var(--color-may)" },
];

const chartConfig = {
  visitors: { label: "Visitors" },
  desktop: { label: "Desktop" },
  mobile: { label: "Mobile" },
  january: { label: "January", color: "var(--chart-1)" },
  february: { label: "February", color: "var(--chart-2)" },
  march: { label: "March", color: "var(--chart-3)" },
  april: { label: "April", color: "var(--chart-4)" },
  may: { label: "May", color: "var(--chart-5)" },
};

const months = desktopData.map((item) => item.month);

export class ChartPieInteractive extends Element {
  activeMonth = desktopData[0].month;

  this(props = {}) {
    this.props = props;
  }

  render() {
    const id = "pie-interactive";
    const activeMonth = this.activeMonth;
    const activeIndex = desktopData.findIndex((item) => item.month === activeMonth);
    const renderPieShape = ({ index, outerRadius = 0, ...props }) => {
      if (index === activeIndex) {
        return (
          <g>
            <Sector {...props} outerRadius={outerRadius + 10} />
            <Sector {...props} outerRadius={outerRadius + 25} innerRadius={outerRadius + 12} />
          </g>
        );
      }
      return <Sector {...props} outerRadius={outerRadius} />;
    };
    return (
      <div data-chart={id} class="flex flex-col *:flex-1">
        <Card class="flex flex-col">
          <CardHeader class="flex-row items-start space-y-0 pb-0">
            <div class="grid gap-1">
              <CardTitle>Pie Chart - Interactive</CardTitle>
              <CardDescription>January - June 2024</CardDescription>
            </div>
            <Select value={activeMonth} onValueChange={(v) => { this.activeMonth = v; this.componentUpdate(); }}>
              <SelectTrigger class="ml-auto h-7 w-[130px] rounded-lg pl-2.5" aria-label="Select a value">
                <SelectValue placeholder="Select month" />
              </SelectTrigger>
              <SelectContent align="end" class="rounded-xl">
                {months.map((key) => {
                  const config = chartConfig[key];
                  if (!config) return null;
                  return (
                    <SelectItem value={key} class="rounded-lg [&_span]:flex">
                      <div class="flex items-center gap-2 text-xs">
                        <span class="flex h-3 w-3 shrink-0 rounded-xs" style={`background-color: var(--color-${key});`} />
                        {config.label}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent class="flex flex-1 justify-center pb-0">
            <ChartContainer id={id} config={chartConfig} class="mx-auto aspect-square w-full max-w-[300px]">
              <PieChart>
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Pie data={desktopData} dataKey="desktop" nameKey="month" innerRadius={60} strokeWidth={5} shape={renderPieShape}>
                    <Label
                      content={({ viewBox }) => {
                        if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                          return (
                            <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                              <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-3xl font-bold">
                                {desktopData[activeIndex].desktop.toLocaleString()}
                              </tspan>
                              <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 24} className="fill-muted-foreground">
                                Visitors
                              </tspan>
                            </text>
                          );
                        }
                      }}
                    />
                </Pie>
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    );
  }
}
