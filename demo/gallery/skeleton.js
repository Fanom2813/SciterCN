import { Skeleton } from "../components/ui/skeleton.js";
import { Card, CardHeader, CardContent } from "../components/ui/card.js";

export default [
  { title: "Demo", render: () => <div class="flex items-center gap-4">
    <Skeleton class="h-12 w-12 rounded-full" />
    <div class="space-y-2"><Skeleton class="h-4 w-[250px]" /><Skeleton class="h-4 w-[200px]" /></div>
  </div> },
  { title: "Card", render: () => <Card class="w-full max-w-xs">
    <CardHeader><Skeleton class="h-4 w-2/3" /><Skeleton class="h-4 w-1/2" /></CardHeader>
    <CardContent><Skeleton class="w-full" style="height: width(56.25%)" /></CardContent>
  </Card> },
];
