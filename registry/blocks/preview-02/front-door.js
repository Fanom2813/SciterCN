import { Icon } from "@/lib/icons.js";
import { Badge } from "@/components/ui/badge.js";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.js";

// aspect-video → height: width(56.25%). The repeating-linear-gradient stripes are kept as an arbitrary class.
export function FrontDoor() {
  return <Card>
    <CardHeader>
      <CardTitle>Front Door</CardTitle>
      <CardDescription>Smart Lock Pro</CardDescription>
      <CardAction>
        <div class="flex items-center gap-1.5 text-sm text-muted-foreground">
          Locked
          <Icon name="lock" class="size-4" />
        </div>
      </CardAction>
    </CardHeader>
    <CardContent>
      <div class="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-muted bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,var(--border)_10px,var(--border)_11px)]" style="height: width(56.25%)">
        <Badge variant="destructive" class="absolute top-2 right-2">Live</Badge>
      </div>
    </CardContent>
  </Card>;
}
