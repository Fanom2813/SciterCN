import { Icon } from "@/lib/icons.js";
import { Badge } from "@/components/ui/badge.js";
import { Card, CardContent, CardDescription, CardFooter, CardTitle } from "@/components/ui/card.js";
import { Separator } from "@/components/ui/separator.js";

// Not placed on shadcn's preview-02 page (the file exists in its cards folder). The Unsplash cover
// image is replaced by a muted placeholder square (no network images).
export function AlbumCard() {
  return <Card>
    <CardContent class="flex flex-col gap-4">
      <div class="relative overflow-hidden rounded-lg">
        <div class="flex aspect-square w-full items-center justify-center bg-muted" style="height: width(100%)">
          <Icon name="disc-3" class="size-16 text-muted-foreground/50" />
        </div>
        <Badge class="absolute top-3 right-3">$26,033.79</Badge>
      </div>
      <div class="flex flex-col gap-1">
        <CardTitle>Synthetic Horizons EP</CardTitle>
        <CardDescription class="text-xs tracking-wider uppercase">Released Aug 14, 2023</CardDescription>
      </div>
    </CardContent>
    <CardFooter class="flex-col gap-4">
      <Separator />
      <div class="flex w-full gap-4 [&>*]:w-[*]">
        <div class="flex flex-col gap-0.5">
          <span class="text-xs tracking-wider text-muted-foreground uppercase">Tracks</span>
          <span class="text-lg font-medium tabular-nums">6 Tracks</span>
        </div>
        <div class="flex flex-col gap-0.5">
          <span class="line-clamp-1 text-xs tracking-wider text-muted-foreground uppercase">Cumulative Streams</span>
          <span class="text-lg font-medium tabular-nums">6,198,524</span>
        </div>
      </div>
    </CardFooter>
  </Card>;
}
