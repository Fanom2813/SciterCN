import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible.js";
import {
  SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem,
} from "@/components/ui/sidebar.js";
import { Icon } from "@/lib/icons.js";

export function NavWorkspaces({ workspaces }) {
  return <SidebarGroup>
    <SidebarGroupLabel>Workspaces</SidebarGroupLabel>
    <SidebarGroupContent>
      <SidebarMenu>
        {workspaces.map((workspace) => <Collapsible key={workspace.name}>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <a href="#">
                <span>{workspace.emoji}</span>
                <span>{workspace.name}</span>
              </a>
            </SidebarMenuButton>
            <CollapsibleTrigger>
              {/* Sciter: left + right with a width stretch the box, so right-auto drops the right-1 offset */}
              <SidebarMenuAction class="left-2 bg-sidebar-accent text-sidebar-accent-foreground data-open:rotate-90 right-auto" showOnHover>
                <Icon name="chevron-right" />
              </SidebarMenuAction>
            </CollapsibleTrigger>
            <SidebarMenuAction showOnHover>
              <Icon name="plus" />
            </SidebarMenuAction>
            <CollapsibleContent>
              <SidebarMenuSub>
                {workspace.pages.map((page) => <SidebarMenuSubItem key={page.name}>
                  <SidebarMenuSubButton href="#">
                    <span>{page.emoji}</span>
                    <span>{page.name}</span>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>)}
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>)}
        <SidebarMenuItem>
          <SidebarMenuButton class="text-sidebar-foreground/70">
            <Icon name="ellipsis" />
            <span>More</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroupContent>
  </SidebarGroup>;
}
