import { Avatar, AvatarFallback } from "@/components/ui/avatar.js";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.js";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar.js";
import { Icon } from "@/lib/icons.js";

// Sciter: no React context, so isMobile comes from the window width (the provider's 768px breakpoint).
function isMobile() {
  try { return Window.this.box("dimension", "client")[0] < 768; } catch { return false; }
}

export function NavUser({ user }) {
  return <SidebarMenu>
    <SidebarMenuItem>
      <DropdownMenu class="block w-full">
        <DropdownMenuTrigger>
          <SidebarMenuButton id="dashboard-user" size="lg" class="aria-expanded:bg-muted">
            <Avatar class="size-8 rounded-lg grayscale">
              <AvatarFallback class="rounded-lg">CN</AvatarFallback>
            </Avatar>
            <div class="grid flex-1 text-left text-sm leading-tight">
              <span class="truncate font-medium">{user.name}</span>
              <span class="truncate text-xs text-foreground/70">{user.email}</span>
            </div>
            <Icon name="ellipsis-vertical" class="ml-auto size-4" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent class="min-w-56" side={isMobile() ? "bottom" : "right"} align="end" sideOffset={4}>
          <DropdownMenuGroup>
            <DropdownMenuLabel class="p-0 font-normal">
              <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar class="size-8">
                  <AvatarFallback class="rounded-lg">CN</AvatarFallback>
                </Avatar>
                <div class="grid flex-1 text-left text-sm leading-tight">
                  <span class="truncate font-medium">{user.name}</span>
                  <span class="truncate text-xs text-muted-foreground">{user.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem><Icon name="circle-user-round" />Account</DropdownMenuItem>
            <DropdownMenuItem><Icon name="credit-card" />Billing</DropdownMenuItem>
            <DropdownMenuItem><Icon name="bell" />Notifications</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem><Icon name="log-out" />Log out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  </SidebarMenu>;
}
