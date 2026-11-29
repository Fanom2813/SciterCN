import { takeClass } from "@/lib/utils.js";
import { Badge } from "@/components/ui/badge.js";
import { Calendar } from "@/components/ui/calendar.js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item.js";

export class UpcomingPayments extends Element {
  date = new Date();
  this(props = {}) { takeClass(this, props); this.props = props; }
  render() {
    return <div class={this.userClass}>
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Payments</CardTitle>
          <CardDescription>Select a date to view scheduled payments.</CardDescription>
        </CardHeader>
        <CardContent class="flex flex-col gap-4">
          <Item variant="outline" class="justify-center">
            <Calendar mode="single" selected={this.date} onSelect={(d) => { this.date = d; this.componentUpdate(); }} class="w-full [--cell-size:--spacing(8)] md:[--cell-size:--spacing(10)] style-sera:md:[--cell-size:--spacing(9)]" />
          </Item>
          <ItemGroup class="w-full">
            <Item variant="muted">
              <ItemContent class="w-[*]">
                <ItemTitle>Netflix Subscription</ItemTitle>
                <ItemDescription>Apr 15, 2024</ItemDescription>
              </ItemContent>
              <Badge variant="secondary">$19.99</Badge>
            </Item>
            <Item variant="muted">
              <ItemContent class="w-[*]">
                <ItemTitle>Rent Payment</ItemTitle>
                <ItemDescription>Apr 1, 2024</ItemDescription>
              </ItemContent>
              <Badge variant="secondary">$2,400.00</Badge>
            </Item>
            <Item variant="muted">
              <ItemContent class="w-[*]">
                <ItemTitle>Auto Insurance</ItemTitle>
                <ItemDescription>Apr 22, 2024</ItemDescription>
              </ItemContent>
              <Badge variant="secondary">$186.00</Badge>
            </Item>
          </ItemGroup>
        </CardContent>
      </Card>
    </div>;
  }
}
