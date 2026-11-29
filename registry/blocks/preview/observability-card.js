import { Icon } from "@/lib/icons.js";
import { Badge } from "@/components/ui/badge.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";

// No network images: the Unsplash photo is replaced by a muted 16:9 placeholder tinted with the primary
// colour (mix-blend-color and grayscale/brightness filters are not available in Sciter).
export function ObservabilityCard() {
  return <Card class="relative w-full max-w-md overflow-hidden pt-0">
    <div class="relative z-20 w-full bg-muted flex items-center justify-center" style="height: width(56.25%)">
      <Icon name="image" class="size-10 text-muted-foreground" />
    </div>
    <CardHeader>
      <CardTitle>Observability Plus is replacing Monitoring</CardTitle>
      <CardDescription>
        Switch to the improved way to explore your data, with natural language. Monitoring will no longer be available on the Pro plan in November, 2025
      </CardDescription>
    </CardHeader>
    <CardFooter>
      <Button>Create Query <Icon name="plus" data-icon="inline-end" /></Button>
      <Badge variant="secondary" class="ml-auto">Warning</Badge>
    </CardFooter>
  </Card>;
}
