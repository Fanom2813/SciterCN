import { Card, CardContent } from "@/components/ui/card.js";
import { Item, ItemActions, ItemGroup, ItemHeader, ItemSeparator, ItemTitle } from "@/components/ui/item.js";
import { Kbd } from "@/components/ui/kbd.js";

const shortcuts = [
  { label: "Search", keys: ["⌘", "K"] },
  { label: "Quick Actions", keys: ["⌘", "J"] },
  { label: "New File", keys: ["⌘", "N"] },
  { label: "Save", keys: ["⌘", "S"] },
  { label: "Toggle Sidebar", keys: ["⌘", "B"] },
];

export function Shortcuts() {
  const rows = [];
  shortcuts.forEach(({ label, keys }, i) => {
    if (i > 0) rows.push(<ItemSeparator />);
    rows.push(<Item variant="default" size="xs" class="border-0 px-0 py-0">
      <ItemHeader>
        <ItemTitle class="font-normal">{label}</ItemTitle>
        <ItemActions>
          <div class="flex gap-1">{keys.map((key) => <Kbd key={key}>{key}</Kbd>)}</div>
        </ItemActions>
      </ItemHeader>
    </Item>);
  });
  return <Card>
    <CardContent>
      <div class="flex flex-col gap-3">
        <div class="text-sm font-medium">Shortcuts</div>
        <ItemGroup class="gap-2 text-muted-foreground" data-size="xs">{rows}</ItemGroup>
      </div>
    </CardContent>
  </Card>;
}
