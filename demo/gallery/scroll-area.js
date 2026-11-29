import { ScrollArea, ScrollBar } from "../components/ui/scroll-area.js";
import { Separator } from "../components/ui/separator.js";

const tags = Array.from({ length: 50 }, (_, i) => `v1.2.0-beta.${50 - i}`);
const works = [
  ["Ornella Binni", "https://images.unsplash.com/photo-1465869185982-5a1a7522cbcb?auto=format&fit=crop&w=300&q=80"],
  ["Tom Byrom", "https://images.unsplash.com/photo-1548516173-3cabfa4607e9?auto=format&fit=crop&w=300&q=80"],
  ["Vladimir Malyavko", "https://images.unsplash.com/photo-1494337480532-3725c85fd2ab?auto=format&fit=crop&w=300&q=80"],
];

export default [
  { title: "Demo", render: () => <ScrollArea class="h-72 w-48 rounded-md border" id="ex-scroll">
    <div class="p-4">
      <h4 class="mb-4 text-sm leading-none font-medium">Tags</h4>
      {tags.map((tag) => <><div class="text-sm">{tag}</div><Separator class="my-2" /></>)}
    </div>
  </ScrollArea> },
  { title: "Horizontal", render: () => <ScrollArea class="w-full max-w-96 rounded-md border whitespace-nowrap" id="ex-scroll-h">
    <div class="flex w-max space-x-4 p-4">
      {works.map(([artist, art]) => <figure class="shrink-0">
        <div class="overflow-hidden rounded-md"><img src={art} alt={`Photo by ${artist}`} class="h-[200px] w-[150px] object-cover" /></div>
        <figcaption class="pt-2 text-xs text-muted-foreground">Photo by <span class="font-semibold text-foreground">{artist}</span></figcaption>
      </figure>)}
    </div>
    <ScrollBar orientation="horizontal" />
  </ScrollArea> },
];
