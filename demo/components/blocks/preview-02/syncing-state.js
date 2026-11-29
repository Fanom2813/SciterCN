import { Button } from "../../ui/button.js";
import { Card, CardContent } from "../../ui/card.js";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../../ui/empty.js";
import { Spinner } from "../../ui/spinner.js";

export function SyncingState() {
  return <Card>
    <CardContent class="p-0">
      <Empty class="p-4">
        <EmptyHeader>
          <EmptyMedia variant="icon"><Spinner /></EmptyMedia>
          <EmptyTitle>Syncing your accounts</EmptyTitle>
          <EmptyDescription>We're pulling in your latest transactions. This usually takes a few seconds.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent><Button variant="outline">Cancel</Button></EmptyContent>
      </Empty>
    </CardContent>
  </Card>;
}
