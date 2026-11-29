import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart.js";
import { Bar, BarChart, XAxis } from "@/components/charts/recharts.js";
import { Item, ItemContent, ItemDescription } from "@/components/ui/item.js";

const chartData = [
  { month: "Dec", amount: 800 },
  { month: "Jan", amount: 1100 },
  { month: "Feb", amount: 900 },
  { month: "Mar", amount: 1300 },
  { month: "Apr", amount: 750 },
  { month: "May", amount: 1400 },
];

const chartConfig = { amount: { label: "Contribution", color: "var(--chart-2)" } };

export function ContributionHistory() {
  return <Card>
    <CardHeader>
      <CardTitle>Contribution History</CardTitle>
      <CardDescription>Last 6 months of activity</CardDescription>
    </CardHeader>
    <CardContent>
      <ChartContainer config={chartConfig} class="h-[200px] w-full">
        <BarChart accessibilityLayer data={chartData} margin={{ left: 0, right: 0, top: 8, bottom: 0 }}>
          <XAxis dataKey="month" tickLine={false} tickMargin={8} axisLine={false} />
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel class="min-w-40" />} />
          <Bar dataKey="amount" fill="var(--color-amount)" radius={[6, 6, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ChartContainer>
    </CardContent>
    <CardContent>
      <div class="flex w-full flex-col gap-3 md:flex-row">
        <Item variant="muted" class="flex-col [&>*]:w-full md:w-[*]">
          <ItemContent class="flex-none gap-1">
            <ItemDescription class="text-xs font-medium tracking-wider text-muted-foreground uppercase">Upcoming</ItemDescription>
            <span class="cn-font-heading text-lg font-semibold">May 25, 2024</span>
            <span class="text-sm text-muted-foreground">$1,000 scheduled</span>
          </ItemContent>
        </Item>
        <Item variant="muted" class="flex-col [&>*]:w-full md:w-[*]">
          <ItemContent class="flex-none gap-1">
            <ItemDescription class="text-xs font-medium tracking-wider text-muted-foreground uppercase">Auto-Save Plan</ItemDescription>
            <span class="cn-font-heading text-lg font-semibold">Accelerated</span>
            <span class="text-sm text-muted-foreground">Recurring weekly</span>
          </ItemContent>
        </Item>
      </div>
    </CardContent>
    <CardFooter>
      <Button class="w-full">View Full Report</Button>
    </CardFooter>
  </Card>;
}
