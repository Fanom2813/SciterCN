import { Area, AreaChart } from "@/components/charts/recharts.js";
import { Badge } from "@/components/ui/badge.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.js";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart.js";

// Monthly visitor data for the area chart.
const chartData = [
  { month: "January", visitors: 186 },
  { month: "February", visitors: 305 },
  { month: "March", visitors: 237 },
  { month: "April", visitors: 73 },
  { month: "May", visitors: 209 },
  { month: "June", visitors: 214 },
];

const chartConfig = { visitors: { label: "Visitors", color: "var(--chart-1)" } };

export function AnalyticsCard() {
  return <Card class="mx-auto w-full max-w-sm data-[size=sm]:pb-0" size="sm">
    <CardHeader>
      <CardTitle>Analytics</CardTitle>
      <CardDescription>418.2K Visitors <Badge>+10%</Badge></CardDescription>
      <CardAction>
        <Button variant="outline" size="sm">View Analytics</Button>
      </CardAction>
    </CardHeader>
    <ChartContainer config={chartConfig} class="aspect-[1/0.35]">
      <AreaChart accessibilityLayer data={chartData} margin={{ left: 0, right: 0 }}>
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" hideLabel />} />
        <Area dataKey="visitors" type="linear" fill="var(--color-visitors)" fillOpacity={0.4} stroke="var(--color-visitors)" />
      </AreaChart>
    </ChartContainer>
  </Card>;
}
