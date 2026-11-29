import { Button } from "@/components/ui/button.js";
import { Card, CardContent } from "@/components/ui/card.js";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty.js";

export function AnomalyAlert() {
  return <Card>
    <CardContent>
      <Empty class="h-48">
        <EmptyHeader>
          <EmptyTitle>Get alerted for anomalies</EmptyTitle>
          <EmptyDescription>Automatically monitor your projects for anomalies and get notified.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button>Upgrade to Observability Plus</Button>
        </EmptyContent>
      </Empty>
    </CardContent>
  </Card>;
}
