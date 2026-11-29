import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu.js";
import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar.js";
import { Icon } from "@/lib/icons.js";

// Sciter: no React context, so isMobile comes from the window width (the provider's 768px breakpoint).
function isMobile() {
  try { return Window.this.box("dimension", "client")[0] < 768; } catch { return false; }
}

export function NavDocuments({ items }) {
  const mobile = isMobile();
  return <SidebarGroup class="group-data-[collapsible=icon]:hidden">
    <SidebarGroupLabel>Documents</SidebarGroupLabel>
    <SidebarMenu>
      {/* Sciter: flex-col keeps the menu root (an inline-block span) from adding a text line to the item */}
      {items.map((item) => <SidebarMenuItem key={item.name} class="flex flex-col">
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
          <DropdownMenuContent class="w-24" side={mobile ? "bottom" : "right"} align={mobile ? "end" : "start"}>
            <DropdownMenuItem>
              <Icon name="folder" />
              <span>Open</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Icon name="share" />
              <span>Share</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <Icon name="trash-2" />
              <span>Delete</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>)}
      <SidebarMenuItem>
        <SidebarMenuButton class="text-sidebar-foreground/70">
          <Icon name="ellipsis" class="text-sidebar-foreground/70" />
          <span>More</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarGroup>;
}
