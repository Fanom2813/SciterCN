import { Icon } from "@/lib/icons.js";
import { Card, CardContent } from "@/components/ui/card.js";

// Icon names must be literal for the icon scanner, so the 16 icons are written out.
const PREVIEW_ICONS = [
  <Icon name="copy" />, <Icon name="circle-alert" />, <Icon name="trash" />, <Icon name="share" />,
  <Icon name="shopping-bag" />, <Icon name="ellipsis" />, <Icon name="loader-circle" />, <Icon name="plus" />,
  <Icon name="minus" />, <Icon name="arrow-left" />, <Icon name="arrow-right" />, <Icon name="check" />,
  <Icon name="chevron-down" />, <Icon name="chevron-right" />, <Icon name="search" />, <Icon name="settings" />,
];

export function IconPreviewGrid() {
  return <Card>
    <CardContent>
      <div class="grid grid-cols-8 place-items-center gap-4">
        {PREVIEW_ICONS.map((icon, index) => <div key={index} class="flex size-8 items-center justify-center rounded-md ring ring-border style-sera:rounded-none *:[svg]:size-4">{icon}</div>)}
      </div>
    </CardContent>
  </Card>;
}
