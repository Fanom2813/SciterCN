import { Button } from "../components/ui/button.js";
import { Input } from "../components/ui/input.js";
import { Label } from "../components/ui/label.js";
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetClose } from "../components/ui/sheet.js";

const profile = (id) => <>
  <SheetHeader>
    <SheetTitle>Edit profile</SheetTitle>
    <SheetDescription>Make changes to your profile here. Click save when you're done.</SheetDescription>
  </SheetHeader>
  <div class="flex flex-1 flex-col gap-6 px-4">
    <div class="grid gap-3"><Label for={id + "-name"}>Name</Label><Input id={id + "-name"} value="Pedro Duarte" /></div>
    <div class="grid gap-3"><Label for={id + "-user"}>Username</Label><Input id={id + "-user"} value="@peduarte" /></div>
  </div>
  <SheetFooter>
    <Button type="submit">Save changes</Button>
    <SheetClose><Button variant="outline">Close</Button></SheetClose>
  </SheetFooter>
</>;

const SIDES = ["top", "right", "bottom", "left"];

export default [
  { title: "Demo", render: () => <Sheet>
    <SheetTrigger><Button variant="outline" id="ex-sheet">Open</Button></SheetTrigger>
    <SheetContent>{profile("sheet-demo")}</SheetContent>
  </Sheet> },
  { title: "Side", render: () => <div class="flex flex-wrap gap-2">
    {SIDES.map((side) => <Sheet>
      <SheetTrigger><Button variant="outline" class="capitalize" id={"ex-sheet-" + side}>{side}</Button></SheetTrigger>
      <SheetContent side={side} class="data-[side=bottom]:max-h-[50vh] data-[side=top]:max-h-[50vh]">
        <SheetHeader>
          <SheetTitle>Edit profile</SheetTitle>
          <SheetDescription>Make changes to your profile here. Click save when you're done.</SheetDescription>
        </SheetHeader>
        <div class="no-scrollbar overflow-y-auto px-4">
          {[1, 2, 3, 4, 5].map(() => <p class="mb-2 leading-relaxed">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>)}
        </div>
        <SheetFooter>
          <Button type="submit">Save changes</Button>
          <SheetClose><Button variant="outline">Cancel</Button></SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>)}
  </div> },
  { title: "No close button", render: () => <Sheet>
    <SheetTrigger><Button variant="outline" id="ex-sheet-noclose">Open Sheet</Button></SheetTrigger>
    <SheetContent showCloseButton={false}>
      <SheetHeader><SheetTitle>No Close Button</SheetTitle><SheetDescription>This sheet doesn't have a close button in the top-right corner. Click outside to close it.</SheetDescription></SheetHeader>
    </SheetContent>
  </Sheet> },
  { title: "Content (inline, right side)", render: () => <div class="relative h-96 w-full max-w-[600px] overflow-hidden rounded-lg border bg-muted/40">
    <SheetContent inline>{profile("sheet-inline")}</SheetContent>
  </div> },
];
