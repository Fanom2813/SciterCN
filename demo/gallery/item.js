import { Item, ItemMedia, ItemContent, ItemActions, ItemGroup, ItemSeparator, ItemTitle, ItemDescription } from "../components/ui/item.js";
import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";

export default [
  { title: "Demo", render: () => <div class="flex w-full max-w-md flex-col gap-6">
    <Item variant="outline">
      <ItemContent><ItemTitle>Basic Item</ItemTitle><ItemDescription>A simple item with title and description.</ItemDescription></ItemContent>
      <ItemActions><Button variant="outline" size="sm" id="ex-item-action">Action</Button></ItemActions>
    </Item>
    <Item variant="outline" size="sm" asChild><a href="#">
      <ItemMedia><Icon name="badge-check" class="size-5" /></ItemMedia>
      <ItemContent><ItemTitle>Your profile has been verified.</ItemTitle></ItemContent>
      <ItemActions><Icon name="chevron-right" class="size-4" /></ItemActions>
    </a></Item>
  </div> },
  { title: "Variant", render: () => <div class="flex w-full max-w-md flex-col gap-6">
    <Item><ItemMedia variant="icon"><Icon name="inbox" /></ItemMedia><ItemContent><ItemTitle>Default Variant</ItemTitle><ItemDescription>Transparent background with no border.</ItemDescription></ItemContent></Item>
    <Item variant="outline"><ItemMedia variant="icon"><Icon name="inbox" /></ItemMedia><ItemContent><ItemTitle>Outline Variant</ItemTitle><ItemDescription>Outlined style with a visible border.</ItemDescription></ItemContent></Item>
    <Item variant="muted"><ItemMedia variant="icon"><Icon name="inbox" /></ItemMedia><ItemContent><ItemTitle>Muted Variant</ItemTitle><ItemDescription>Muted background for secondary content.</ItemDescription></ItemContent></Item>
  </div> },
  { title: "Group", render: () => <ItemGroup class="max-w-sm">
    {["shadcn", "maxleiter", "evilrabbit"].map((u, i) => <>
      {i > 0 ? <ItemSeparator /> : null}
      <Item>
        <ItemMedia variant="icon"><Icon name="user" /></ItemMedia>
        <ItemContent class="gap-1"><ItemTitle>{u}</ItemTitle><ItemDescription>{u}@vercel.com</ItemDescription></ItemContent>
        <ItemActions><Button variant="ghost" size="icon" class="rounded-full"><Icon name="plus" /></Button></ItemActions>
      </Item>
    </>)}
  </ItemGroup> },
];
