import { Icon } from "@/lib/icons.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardContent } from "@/components/ui/card.js";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty.js";

export function EmptyConnectBank() {
  return <Card>
    <CardContent>
      <Empty class="p-4">
        <EmptyMedia variant="icon"><Icon name="credit-card" /></EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>Connect Bank</EmptyTitle>
          <EmptyDescription>Link your payout method to receive monthly royalty distributions automatically.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent><Button>Set Up Payouts</Button></EmptyContent>
      </Empty>
    </CardContent>
  </Card>;
}
