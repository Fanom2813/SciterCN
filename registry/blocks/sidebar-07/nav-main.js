import { Icon } from "@/lib/icons.js";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible.js";
import {
  SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem,
} from "@/components/ui/sidebar.js";

// Collapsible render={<SidebarMenuItem/>}: here the SidebarMenuItem (li) holds the Collapsible (div).
// Sciter: the content div keeps a whitespace line box when its menu-sub is display:none (icon mode),
// so the content itself is hidden in icon mode too.
// Sciter: takeClass() deletes `class` from the props object, and the sidebar re-mounts the same kids
// vnodes in the mobile sheet, so a <Collapsible class> written inline loses its class there. A function
// component builds a fresh vnode (fresh props) on every render.
function NavMainItem({ item }) {
  return <Collapsible defaultOpen={!!item.isActive} class="group/collapsible">
    <CollapsibleTrigger>
      <SidebarMenuButton tooltip={item.title}>
        {item.icon}
        <span>{item.title}</span>
        <Icon name="chevron-right" class="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
      </SidebarMenuButton>
    </CollapsibleTrigger>
    <CollapsibleContent class="group-data-[collapsible=icon]:hidden">
      <SidebarMenuSub>
        {(item.items || []).map((subItem) => (
          <SidebarMenuSubItem>
            <SidebarMenuSubButton asChild>
              <a href={subItem.url}><span>{subItem.title}</span></a>
            </SidebarMenuSubButton>
          </SidebarMenuSubItem>
        ))}
      </SidebarMenuSub>
    </CollapsibleContent>
  </Collapsible>;
}

export function NavMain({ items = [] }) {
  return <SidebarGroup>
    <SidebarGroupLabel>Platform</SidebarGroupLabel>
    <SidebarMenu>
      {items.map((item) => (
        <SidebarMenuItem>
          <NavMainItem item={item} />
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  </SidebarGroup>;
}
