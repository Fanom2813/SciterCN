import { ToggleGroup, ToggleGroupItem } from "../components/ui/toggle-group.js";
import { Icon } from "../lib/icons.js";

export default [
  { title: "Default (multiple, outline, spacing 0)", render: () => <ToggleGroup id="tg-format" variant="outline" multiple spacing={0}>
    <ToggleGroupItem value="bold" aria-label="Toggle bold" id="tg-bold"><Icon name="bold" /></ToggleGroupItem>
    <ToggleGroupItem value="italic" aria-label="Toggle italic" id="tg-italic"><Icon name="italic" /></ToggleGroupItem>
    <ToggleGroupItem value="strikethrough" aria-label="Toggle strikethrough" id="tg-strike"><Icon name="underline" /></ToggleGroupItem>
  </ToggleGroup> },
  { title: "Single, outline", render: () => <ToggleGroup id="tg-filter" variant="outline" defaultValue={["all"]}>
    <ToggleGroupItem value="all" aria-label="Toggle all" id="tg-all">All</ToggleGroupItem>
    <ToggleGroupItem value="missed" aria-label="Toggle missed" id="tg-missed">Missed</ToggleGroupItem>
  </ToggleGroup> },
  { title: "Sizes", render: () => <div class="flex flex-col gap-4">
    <ToggleGroup size="sm" defaultValue={["top"]} variant="outline" spacing={0}>
      <ToggleGroupItem value="top">Top</ToggleGroupItem><ToggleGroupItem value="bottom">Bottom</ToggleGroupItem><ToggleGroupItem value="left">Left</ToggleGroupItem><ToggleGroupItem value="right">Right</ToggleGroupItem>
    </ToggleGroup>
    <ToggleGroup defaultValue={["top"]} variant="outline" spacing={0}>
      <ToggleGroupItem value="top">Top</ToggleGroupItem><ToggleGroupItem value="bottom">Bottom</ToggleGroupItem><ToggleGroupItem value="left">Left</ToggleGroupItem><ToggleGroupItem value="right">Right</ToggleGroupItem>
    </ToggleGroup>
    <ToggleGroup size="lg" defaultValue={["top"]} variant="outline" spacing={0}>
      <ToggleGroupItem value="top">Top</ToggleGroupItem><ToggleGroupItem value="bottom">Bottom</ToggleGroupItem>
    </ToggleGroup>
  </div> },
  { title: "Spacing 2 / vertical / disabled", render: () => <>
    <ToggleGroup size="sm" defaultValue={["top"]} spacing={2}>
      <ToggleGroupItem value="top">Top</ToggleGroupItem><ToggleGroupItem value="bottom">Bottom</ToggleGroupItem><ToggleGroupItem value="left">Left</ToggleGroupItem>
    </ToggleGroup>
    <ToggleGroup multiple orientation="vertical" spacing={1} defaultValue={["bold"]}>
      <ToggleGroupItem value="bold" aria-label="Toggle bold"><Icon name="bold" /></ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Toggle italic"><Icon name="italic" /></ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Toggle underline"><Icon name="underline" /></ToggleGroupItem>
    </ToggleGroup>
    <ToggleGroup multiple disabled variant="outline" spacing={0}>
      <ToggleGroupItem value="bold" aria-label="Toggle bold"><Icon name="bold" /></ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Toggle italic"><Icon name="italic" /></ToggleGroupItem>
    </ToggleGroup>
  </> },
];
