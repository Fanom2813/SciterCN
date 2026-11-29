import { Icon } from "@/lib/icons.js";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible.js";
import {
  SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem,
} from "@/components/ui/sidebar.js";

// Collapsible render={<SidebarMenuItem/>}: here the SidebarMenuItem (li) holds the Collapsible (div).
// Sciter: the content div keeps a whitespace line box when its menu-sub is display:none (icon mode),
// so the content itself is hidden in icon mode too.
export function NavMain({ items = [] }) {
  return <SidebarGroup>
    <SidebarGroupLabel>Platform</SidebarGroupLabel>
    <SidebarMenu>
      {items.map((item) => (
        <SidebarMenuItem>
          <Collapsible defaultOpen={!!item.isActive}>
            <SidebarMenuButton tooltip={item.title} asChild>
              <a href={item.url}>
                {item.icon}
                <span>{item.title}</span>
              </a>
            </SidebarMenuButton>
            {item.items?.length ? [
              <CollapsibleTrigger>
                <SidebarMenuAction class="aria-expanded:rotate-90">
                  <Icon name="chevron-right" />
                  <span class="sr-only">Toggle</span>
                </SidebarMenuAction>
              </CollapsibleTrigger>,
              <CollapsibleContent class="group-data-[collapsible=icon]:hidden">
                <SidebarMenuSub>
                  {item.items.map((subItem) => (
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton asChild>
                        <a href={subItem.url}><span>{subItem.title}</span></a>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>,
            ] : null}
          </Collapsible>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  </SidebarGroup>;
}
