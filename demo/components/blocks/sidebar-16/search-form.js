import { cn, rest } from "../../../lib/utils.js";
import { Label } from "../../ui/label.js";
import { SidebarInput } from "../../ui/sidebar.js";
import { Icon } from "../../../lib/icons.js";

export function SearchForm(props = {}) {
  return <form class={cn(props.class)} {...rest(props)}>
    <div class="relative">
      <Label for="search" class="sr-only">Search</Label>
      <SidebarInput id="search" placeholder="Type to search..." class="h-8 pl-7" />
      <Icon name="search" class="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-50 select-none" />
    </div>
  </form>;
}
