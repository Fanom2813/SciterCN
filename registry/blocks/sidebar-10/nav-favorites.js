import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.js";
import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar.js";
import { Icon } from "@/lib/icons.js";

// Sciter: no React context, so isMobile comes from the window width (the provider's 768px breakpoint).
function isMobile() {
  try { return Window.this.box("dimension", "client")[0] < 768; } catch { return false; }
}

export function NavFavorites({ favorites }) {
  const mobile = isMobile();
  return <SidebarGroup class="group-data-[collapsible=icon]:hidden">
    <SidebarGroupLabel>Favorites</SidebarGroupLabel>
    <SidebarMenu>
      {/* Sciter: flex-col keeps the menu root (an inline-block span) from adding a text line to the item */}
      {favorites.map((item) => <SidebarMenuItem key={item.name} class="flex flex-col">
        <SidebarMenuButton asChild>
          <a href={item.url} title={item.name}>
            <span>{item.emoji}</span>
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
          <DropdownMenuContent class="w-56 rounded-lg" side={mobile ? "bottom" : "right"} align={mobile ? "end" : "start"}>
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <Icon name="star-off" class="text-muted-foreground" />
                <span>Remove from Favorites</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <Icon name="link" class="text-muted-foreground" />
                <span>Copy Link</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Icon name="arrow-up-right" class="text-muted-foreground" />
                <span>Open in New Tab</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Icon name="trash-2" class="text-muted-foreground" />
                <span>Delete</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>)}
      <SidebarMenuItem>
        <SidebarMenuButton class="text-sidebar-foreground/70">
          <Icon name="ellipsis" />
          <span>More</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarGroup>;
}
