import { Badge } from "@/components/ui/badge.js";
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Icon } from "@/lib/icons.js";

// Sciter has no container queries: @xl/main → sm, @5xl/main → xl, @[250px]/card → always (the cards are wider).
export function SectionCards() {
  return <div class="flex flex-wrap gap-4 px-4 *:data-[slot=card]:min-w-[240px] *:data-[slot=card]:flex-1 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 dark:*:data-[slot=card]:bg-card">
    <Card>
      <CardHeader>
        <CardDescription>Total Revenue</CardDescription>
        <CardTitle class="text-2xl font-semibold tabular-nums">$1,250.00</CardTitle>
        <CardAction>
          <Badge variant="outline"><Icon name="trending-up" />+12.5%</Badge>
        </CardAction>
      </CardHeader>
      <CardFooter class="flex-col items-start gap-1.5 text-sm">
        <div class="line-clamp-1 flex gap-2 font-medium">Trending up this month{" "}<Icon name="trending-up" class="size-4" /></div>
        <div class="text-muted-foreground">Visitors for the last 6 months</div>
      </CardFooter>
    </Card>
    <Card>
      <CardHeader>
        <CardDescription>New Customers</CardDescription>
        <CardTitle class="text-2xl font-semibold tabular-nums">1,234</CardTitle>
        <CardAction>
          <Badge variant="outline"><Icon name="trending-down" />-20%</Badge>
        </CardAction>
      </CardHeader>
      <CardFooter class="flex-col items-start gap-1.5 text-sm">
        <div class="line-clamp-1 flex gap-2 font-medium">Down 20% this period{" "}<Icon name="trending-down" class="size-4" /></div>
        <div class="text-muted-foreground">Acquisition needs attention</div>
      </CardFooter>
    </Card>
    <Card>
      <CardHeader>
        <CardDescription>Active Accounts</CardDescription>
        <CardTitle class="text-2xl font-semibold tabular-nums">45,678</CardTitle>
        <CardAction>
          <Badge variant="outline"><Icon name="trending-up" />+12.5%</Badge>
        </CardAction>
      </CardHeader>
      <CardFooter class="flex-col items-start gap-1.5 text-sm">
        <div class="line-clamp-1 flex gap-2 font-medium">Strong user retention{" "}<Icon name="trending-up" class="size-4" /></div>
        <div class="text-muted-foreground">Engagement exceed targets</div>
      </CardFooter>
    </Card>
    <Card>
      <CardHeader>
        <CardDescription>Growth Rate</CardDescription>
        <CardTitle class="text-2xl font-semibold tabular-nums">4.5%</CardTitle>
        <CardAction>
          <Badge variant="outline"><Icon name="trending-up" />+4.5%</Badge>
        </CardAction>
      </CardHeader>
      <CardFooter class="flex-col items-start gap-1.5 text-sm">
        <div class="line-clamp-1 flex gap-2 font-medium">Steady performance increase{" "}<Icon name="trending-up" class="size-4" /></div>
        <div class="text-muted-foreground">Meets growth projections</div>
      </CardFooter>
    </Card>
  </div>;
}
