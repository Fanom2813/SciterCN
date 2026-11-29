import { Icon } from "@/lib/icons.js";
import { Alert, AlertDescription } from "@/components/ui/alert.js";
import { Badge } from "@/components/ui/badge.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Item, ItemContent, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item.js";

// Agent feature descriptions.
const agentFeatures = [
  { id: "code-reviews", content: <><strong>Code reviews</strong> with full codebase context to catch <strong>hard-to-find</strong> bugs.</> },
  { id: "code-suggestions", content: <><strong>Code suggestions</strong> validated in sandboxes before you merge.</> },
  {
    id: "root-cause",
    content: <><strong>Root-cause analysis</strong> for production issues with deployment context. <Badge variant="secondary" class="bg-chart-1 text-chart-5">Requires Observability Plus</Badge></>,
  },
];

// The lucide icon is circle-check (fill-primary on an svg stroke icon); Sciter icons are stroke-only, so
// a primary-filled round badge with a check stands in for it.
export function ActivateAgentDialog() {
  return <Card>
    <CardHeader>
      <CardTitle>Ship faster &amp; safer with Vercel Agent</CardTitle>
      <CardDescription>
        Your use is subject to Vercel's <a href="#">Public Beta Agreement</a> and <a href="#">AI Product Terms</a>.
      </CardDescription>
    </CardHeader>
    <CardContent class="flex flex-col gap-4">
      <ItemGroup class="gap-0">
        {agentFeatures.map((feature) => <Item key={feature.id} size="xs" class="px-0">
          <ItemMedia variant="icon" class="self-start">
            <span class="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"><Icon name="check" class="size-3" /></span>
          </ItemMedia>
          <ItemContent class="w-[*]">
            <ItemTitle class="inline line-clamp-none w-full leading-relaxed font-normal text-muted-foreground *:[strong]:font-medium *:[strong]:text-foreground">{feature.content}</ItemTitle>
          </ItemContent>
        </Item>)}
      </ItemGroup>
      <Alert>
        <AlertDescription>Pro teams get $100 in Vercel Agent trial credit for 2 weeks after activation.</AlertDescription>
      </Alert>
    </CardContent>
    <CardFooter class="justify-end gap-2">
      <Button variant="outline" class="style-sera:hidden">Cancel</Button>
      <Button class="style-sera:w-full">Enable with $100 credits</Button>
    </CardFooter>
  </Card>;
}
