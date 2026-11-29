import { Icon } from "@/lib/icons.js";
import { Button } from "@/components/ui/button.js";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group.js";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.js";

// Not placed on shadcn's preview-02 page (the file exists in its cards folder).
export function CatalogToolbar() {
  return <div class="flex items-center gap-3">
    <InputGroup class="flex-1 w-[*]">
      <InputGroupAddon><Icon name="search" /></InputGroupAddon>
      <InputGroupInput placeholder="Search releases or catalog..." />
    </InputGroup>
    <Button>
      <Icon name="plus" />
      Upload New Release
    </Button>
    <ToggleGroup defaultValue={["releases"]} variant="outline">
      <ToggleGroupItem value="all-tracks">All Tracks</ToggleGroupItem>
      <ToggleGroupItem value="releases">Releases</ToggleGroupItem>
      <ToggleGroupItem value="top-earners">Top Earners</ToggleGroupItem>
    </ToggleGroup>
  </div>;
}
