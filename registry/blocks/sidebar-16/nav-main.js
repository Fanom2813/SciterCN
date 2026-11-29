import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible.js";
import {
  SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem,
} from "@/components/ui/sidebar.js";
import { Icon } from "@/lib/icons.js";

// Sciter: Collapsible has no render prop, so the menu item holds the collapsible.
export function NavMain({ items }) {
  return <SidebarGroup>
    <SidebarGroupLabel>Platform</SidebarGroupLabel>
    <SidebarMenu>
      {items.map((item) => <SidebarMenuItem key={item.title}>
        <Collapsible defaultOpen={item.isActive}>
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
            <CollapsibleContent>
              <SidebarMenuSub>
                {item.items.map((subItem) => <SidebarMenuSubItem key={subItem.title}>
                  <SidebarMenuSubButton href={subItem.url}>
                    <span>{subItem.title}</span>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>)}
              </SidebarMenuSub>
            </CollapsibleContent>,
          ] : null}
        </Collapsible>
      </SidebarMenuItem>)}
    </SidebarMenu>
  </SidebarGroup>;
}
