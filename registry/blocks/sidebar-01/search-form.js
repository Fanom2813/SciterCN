import { rest } from "@/lib/utils.js";
import { Icon } from "@/lib/icons.js";
import { Label } from "@/components/ui/label.js";
import { SidebarGroup, SidebarGroupContent, SidebarInput } from "@/components/ui/sidebar.js";

export function SearchForm(props = {}) {
  return <form class={props.class} {...rest(props)}>
    <SidebarGroup class="py-0">
      <SidebarGroupContent class="relative">
        <Label for="search" class="sr-only">Search</Label>
        <SidebarInput id="search" placeholder="Search the docs..." class="pl-8" />
        <Icon name="search" class="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-50 select-none" />
      </SidebarGroupContent>
    </SidebarGroup>
  </form>;
}
