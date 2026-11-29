import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";

const FITNESS_WEEKLY_LOAD = [
  { day: "M", load: 84 },
  { day: "T", load: 52 },
  { day: "W", load: 73 },
  { day: "T", load: 66 },
  { day: "F", load: 91 },
  { day: "S", load: 48 },
  { day: "S", load: 61 },
];

// The bar height is in px of the h-16 (64px) track: % heights of absolute children resolve to 0 in Sciter.
export function WeeklyFitnessSummary() {
  return <Card>
    <CardHeader>
      <CardTitle>Weekly Fitness Summary</CardTitle>
      <CardDescription>Calories and workout load by day</CardDescription>
    </CardHeader>
    <CardContent class="flex flex-col gap-4">
      <div class="grid grid-cols-7 gap-1.5">
        {FITNESS_WEEKLY_LOAD.map((day, index) => <div key={`${day.day}-${index}`} class="rounded-md p-1.5 text-center ring ring-border">
          <div class="text-sm text-muted-foreground">{day.day}</div>
          <div class="relative mt-1 h-16 overflow-hidden rounded-sm bg-muted">
            <div class="absolute inset-x-0 bottom-0 rounded-sm bg-chart-3" style={`height: ${(day.load * 0.64).toFixed(1)}px`} />
          </div>
        </div>)}
      </div>
    </CardContent>
    <CardFooter>
      <Button class="w-full">View details</Button>
    </CardFooter>
  </Card>;
}
