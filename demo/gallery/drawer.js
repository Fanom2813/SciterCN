import { Button } from "../components/ui/button.js";
import { Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter, DrawerClose } from "../components/ui/drawer.js";

const DATA = [400, 300, 200, 300, 200, 278, 189, 239, 300, 200, 278, 189, 349];

class Goal extends Element {
  goal = 350;
  render() {
    const step = (d) => { this.goal = Math.max(200, Math.min(400, this.goal + d)); this.componentUpdate(); };
    return <div class="mx-auto w-full max-w-sm">
      <DrawerHeader>
        <DrawerTitle>Move Goal</DrawerTitle>
        <DrawerDescription>Set your daily activity goal.</DrawerDescription>
      </DrawerHeader>
      <div class="p-4 pb-0">
        <div class="flex items-center justify-center space-x-2">
          <Button variant="outline" size="icon" class="size-8 shrink-0 rounded-full" id="ex-drawer-minus" onClick={() => step(-10)} disabled={this.goal <= 200}>−</Button>
          <div class="flex-1 text-center">
            <div class="text-7xl font-bold tracking-tighter">{this.goal}</div>
            <div class="text-[0.70rem] text-muted-foreground uppercase">Calories/day</div>
          </div>
          <Button variant="outline" size="icon" class="size-8 shrink-0 rounded-full" onClick={() => step(10)} disabled={this.goal >= 400}>+</Button>
        </div>
        <div class="mt-3 flex h-[120px] items-end gap-1">
          {DATA.map((v) => <div class="flex-1 rounded-sm bg-primary" style={`height: ${Math.round(v / 4)}px`} />)}
        </div>
      </div>
      <DrawerFooter>
        <Button>Submit</Button>
        <DrawerClose><Button variant="outline">Cancel</Button></DrawerClose>
      </DrawerFooter>
    </div>;
  }
}

const simple = <>
  <DrawerHeader><DrawerTitle>Are you absolutely sure?</DrawerTitle><DrawerDescription>This action cannot be undone.</DrawerDescription></DrawerHeader>
  <DrawerFooter><Button>Submit</Button><DrawerClose><Button variant="outline">Cancel</Button></DrawerClose></DrawerFooter>
</>;

export default [
  { title: "Demo (drag the panel down to dismiss)", render: () => <Drawer>
    <DrawerTrigger><Button variant="outline" id="ex-drawer">Open Drawer</Button></DrawerTrigger>
    <DrawerContent><Goal /></DrawerContent>
  </Drawer> },
  { title: "Directions", render: () => <div class="flex flex-wrap gap-2">
    {["top", "right", "bottom", "left"].map((d) => <Drawer direction={d}>
      <DrawerTrigger><Button variant="outline" class="capitalize" id={"ex-drawer-" + d}>{d}</Button></DrawerTrigger>
      <DrawerContent>{simple}</DrawerContent>
    </Drawer>)}
  </div> },
  { title: "Content (inline, bottom)", render: () => <div class="relative h-[30rem] w-full max-w-[600px] overflow-hidden rounded-lg border bg-muted/40">
    <DrawerContent inline><Goal /></DrawerContent>
  </div> },
];
