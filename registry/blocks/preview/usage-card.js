import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Item, ItemActions, ItemContent, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item.js";

// Usage items with percentage and value.
const items = [
  { name: "Edge Requests", value: "$1.83K", percentage: 67.34 },
  { name: "Fast Data Transfer", percentage: 52.18, value: "$952.51" },
  { name: "Monitoring data points", percentage: 89.42, value: "$901.20" },
  { name: "Web Analytics Events", percentage: 45.67, value: "$603.71" },
  { name: "ISR Writes", percentage: 26.23, value: "524.52K / 2M" },
  { name: "Function Duration", percentage: 5.11, value: "5.11 GB Hrs / 1K GB Hrs" },
];

// Circular gauge SVG for a percentage. The -90° turn is an SVG transform on the circles.
function CircularGauge({ percentage }) {
  const normalized = Math.min(Math.max(percentage, 0), 100);
  const circumference = 2 * Math.PI * 42.5;
  const strokePercent = (normalized / 100) * circumference;
  return <svg aria-hidden="true" fill="none" height="16" width="16" viewBox="0 0 100 100" class="size-4">
    <circle cx="50" cy="50" r="42.5" stroke-width="12" stroke-linecap="round" class="opacity-20" stroke="currentColor"
      transform="rotate(-90 50 50)" stroke-dasharray={`${circumference.toFixed(2)} ${circumference.toFixed(2)}`} />
    <circle cx="50" cy="50" r="42.5" stroke-width="12" stroke-linecap="round" stroke="currentColor"
      transform="rotate(-90 50 50)" stroke-dasharray={`${strokePercent.toFixed(2)} ${circumference.toFixed(2)}`} />
  </svg>;
}

export function UsageCard() {
  return <Card class="w-full max-w-sm gap-4">
    <CardHeader>
      <CardTitle class="px-1 text-sm">5 days remaining in cycle</CardTitle>
    </CardHeader>
    <CardContent>
      <ItemGroup class="gap-0">
        {items.map((item) => <Item key={item.name} size="xs" class="px-0 group-hover/item-group:bg-transparent">
          <ItemMedia variant="icon" class="text-primary"><CircularGauge percentage={item.percentage} /></ItemMedia>
          <ItemContent class="inline-block truncate w-[*] min-h-max">
            <ItemTitle class="inline">{item.name}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <span class="font-mono text-xs font-medium text-muted-foreground tabular-nums">{item.value}</span>
          </ItemActions>
        </Item>)}
      </ItemGroup>
    </CardContent>
  </Card>;
}
