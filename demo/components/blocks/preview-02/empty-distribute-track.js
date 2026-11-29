import { Icon } from "../../../lib/icons.js";
import { Button } from "../../ui/button.js";
import { Card, CardContent } from "../../ui/card.js";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../../ui/empty.js";

export function EmptyDistributeTrack() {
  return <Card>
    <CardContent>
      <Empty class="p-4">
        <EmptyMedia variant="icon"><Icon name="plus" /></EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>Distribute Track</EmptyTitle>
          <EmptyDescription>Upload your first master to start reaching listeners on Spotify, Apple Music, and more.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent><Button>Create Release</Button></EmptyContent>
      </Empty>
    </CardContent>
  </Card>;
}
