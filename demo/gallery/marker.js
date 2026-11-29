import { Marker, MarkerIcon, MarkerContent } from "../components/ui/marker.js";
import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";

const spin = <Icon name="loader-circle" class="size-4 animate-spin" />;

export default [
  { title: "Markers", render: () => <div class="flex w-full max-w-80 flex-col gap-8">
    <Marker><MarkerContent>A default marker</MarkerContent></Marker>
    <Marker><MarkerIcon><Icon name="file-text" /></MarkerIcon><MarkerContent>Marker with icon</MarkerContent></Marker>
    <Marker role="status"><MarkerIcon>{spin}</MarkerIcon><MarkerContent>Marker with a spinner</MarkerContent></Marker>
    <Marker asChild><a href="#" id="marker-link"><MarkerIcon><Icon name="git-branch" /></MarkerIcon><MarkerContent>Marker as a link</MarkerContent></a></Marker>
    <Marker asChild><button id="marker-button" class="transition-colors hover:text-foreground">
      <MarkerIcon><Icon name="clock" /></MarkerIcon>
      <MarkerContent class="flex-1"><div>Marker as a button</div></MarkerContent>
      <MarkerIcon><Icon name="chevron-right" /></MarkerIcon>
    </button></Marker>
    <Marker><MarkerIcon><Icon name="circle-user" /></MarkerIcon><MarkerContent>Rhea joined the chat</MarkerContent></Marker>
    <Marker class="justify-center"><MarkerContent><strong class="font-medium">Olivia Rose</strong> left the chat</MarkerContent></Marker>
    <Marker class="flex-col"><MarkerIcon><Icon name="file-text" /></MarkerIcon><MarkerContent>Marker with icon at the top</MarkerContent></Marker>
  </div> },
  { title: "Border", render: () => <div class="flex w-full max-w-80 flex-col gap-3">
    <Marker variant="border"><MarkerIcon><Icon name="git-branch" /></MarkerIcon><MarkerContent>Switched to release-candidate</MarkerContent></Marker>
    <Marker variant="border"><MarkerIcon><Icon name="search" /></MarkerIcon><MarkerContent>Reviewed 8 related files</MarkerContent></Marker>
    <Marker variant="border"><MarkerIcon><Icon name="file-text" /></MarkerIcon><MarkerContent>Opened implementation notes</MarkerContent></Marker>
  </div> },
  { title: "Separator", render: () => <div class="flex w-full max-w-96 flex-col gap-8">
    <Marker variant="separator"><MarkerContent>Worked for 42s</MarkerContent></Marker>
    <Marker variant="separator" role="status"><MarkerIcon>{spin}</MarkerIcon><MarkerContent>Compacting conversation</MarkerContent></Marker>
    <Marker variant="separator"><MarkerIcon><Icon name="check" /></MarkerIcon><MarkerContent>Conversation compacted</MarkerContent></Marker>
    <Marker variant="separator"><MarkerContent>With a <a href="#">link to learn more</a></MarkerContent></Marker>
    <Marker variant="separator"><MarkerContent><Button variant="outline"><Icon name="git-branch" />Button</Button></MarkerContent></Marker>
  </div> },
];
