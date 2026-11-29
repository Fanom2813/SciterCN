import { takeClass } from "@/lib/utils.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Slider } from "@/components/ui/slider.js";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.js";

// Sciter: % heights of children in a flex column resolve to 0, so the shade height is computed in px
// from the h-32 (128px) box.
export class RollerShades extends Element {
  position = [50];
  this(props = {}) { takeClass(this, props); this.props = props; }
  setPosition(p) { this.position = p; this.componentUpdate(); }
  render() {
    const position = this.position;
    const preset = position[0] <= 10 ? "open" : position[0] >= 90 ? "closed" : "half";
    return <div class={this.userClass}>
      <Card>
        <CardHeader>
          <CardTitle>Living Room</CardTitle>
          <CardDescription>Roller Shades</CardDescription>
        </CardHeader>
        <CardContent class="flex flex-col gap-4">
          <div class="flex h-32 flex-col overflow-hidden rounded-lg border bg-muted">
            <div class="bg-muted-foreground transition-all duration-300" style={`height: ${(126 * position[0] / 100).toFixed(1)}px`} />
          </div>
          <div class="flex items-center gap-3">
            <span class="text-xs font-medium tracking-wider text-muted-foreground uppercase">Open</span>
            <Slider value={position} onValueChange={(value) => this.setPosition(Array.isArray(value) ? [...value] : [value])} max={100} class="flex-1 w-[*]" />
            <span class="text-xs font-medium tracking-wider text-muted-foreground uppercase">Close</span>
          </div>
        </CardContent>
        <CardFooter>
          <ToggleGroup value={[preset]} onValueChange={(value) => {
            const v = value[0];
            if (v === "open") this.setPosition([0]);
            if (v === "half") this.setPosition([50]);
            if (v === "closed") this.setPosition([100]);
          }} variant="outline" spacing={1} class="w-full">
            <ToggleGroupItem value="open" class="flex-1">Open</ToggleGroupItem>
            <ToggleGroupItem value="half" class="flex-1">Half</ToggleGroupItem>
            <ToggleGroupItem value="closed" class="flex-1">Closed</ToggleGroupItem>
          </ToggleGroup>
        </CardFooter>
      </Card>
    </div>;
  }
}
