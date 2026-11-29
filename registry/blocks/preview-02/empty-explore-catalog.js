import { Icon } from "@/lib/icons.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardContent } from "@/components/ui/card.js";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty.js";

export function EmptyExploreCatalog() {
  return <Card>
    <CardContent>
      <Empty class="p-4">
        <EmptyMedia variant="icon"><Icon name="audio-lines" /></EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>Explore Catalog</EmptyTitle>
          <EmptyDescription>Check your ISRC codes, metadata, and visual assets before going live.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent><Button>View Catalog</Button></EmptyContent>
      </Empty>
    </CardContent>
  </Card>;
}
