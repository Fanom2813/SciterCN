import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu.js";
import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar.js";
import { Icon } from "@/lib/icons.js";

// Sciter: no React context, so isMobile comes from the window width (the provider's 768px breakpoint).
function isMobile() {
  try { return Window.this.box("dimension", "client")[0] < 768; } catch { return false; }
}

export function NavProjects({ projects }) {
  const mobile = isMobile();
  return <SidebarGroup class="group-data-[collapsible=icon]:hidden">
    <SidebarGroupLabel>Projects</SidebarGroupLabel>
    <SidebarMenu>
      {/* Sciter: flex-col keeps the menu root (an inline-block span) from adding a text line to the item */}
      {projects.map((item) => <SidebarMenuItem key={item.name} class="flex flex-col">
        <SidebarMenuButton asChild>
          <a href={item.url}>
            {item.icon}
            <span>{item.name}</span>
          </a>
        </SidebarMenuButton>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <SidebarMenuAction showOnHover class="aria-expanded:bg-muted">
              <Icon name="ellipsis" />
              <span class="sr-only">More</span>
            </SidebarMenuAction>
          </DropdownMenuTrigger>
          <DropdownMenuContent class="w-48" side={mobile ? "bottom" : "right"} align={mobile ? "end" : "start"}>
            <DropdownMenuItem>
              <Icon name="folder" class="text-muted-foreground" />
              <span>View Project</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Icon name="share" class="text-muted-foreground" />
              <span>Share Project</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Icon name="trash-2" class="text-muted-foreground" />
              <span>Delete Project</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>)}
      <SidebarMenuItem>
        <SidebarMenuButton>
          <Icon name="ellipsis" />
          <span>More</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarGroup>;
}
