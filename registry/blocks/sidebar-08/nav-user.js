import { takeClass } from "@/lib/utils.js";
import { Icon } from "@/lib/icons.js";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar.js";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.js";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar.js";

// No network images: AvatarImage is only rendered when user.avatar is set (the sample data has none),
// so the fallback initials show.
export class NavUser extends Element {
  this(props = {}) { takeClass(this, props); this.props = props; }
  componentDidMount() { try { this.unsub = useSidebar(this).provider.subscribe(this); } catch {} }
  componentWillUnmount() { try { this.unsub?.(); } catch {} }
  get isMobile() {
    try { return useSidebar(this).isMobile; } catch {}
    try { return Window.this.box("dimension", "client")[0] < 768; } catch { return false; }
  }
  render() {
    const { user } = this.props;
    const isMobile = this.isMobile;
    const avatar = () => <Avatar>
      {user.avatar ? <AvatarImage src={user.avatar} alt={user.name} /> : null}
      <AvatarFallback>CN</AvatarFallback>
    </Avatar>;
    return <SidebarMenu class={this.userClass}>
      <SidebarMenuItem>
        <DropdownMenu class="block! w-full">
          <DropdownMenuTrigger>
            <SidebarMenuButton size="lg" class="aria-expanded:bg-muted">
              {avatar()}
              <div class="grid flex-1 text-left text-sm leading-tight">
                <span class="truncate font-medium">{user.name}</span>
                <span class="truncate text-xs">{user.email}</span>
              </div>
              <Icon name="chevrons-up-down" class="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent class="min-w-56 rounded-lg" side={isMobile ? "bottom" : "right"} align="end" sideOffset={4}>
            <DropdownMenuGroup>
              <DropdownMenuLabel class="p-0 font-normal">
                <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  {avatar()}
                  <div class="grid flex-1 text-left text-sm leading-tight">
                    <span class="truncate font-medium">{user.name}</span>
                    <span class="truncate text-xs">{user.email}</span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem><Icon name="sparkles" />Upgrade to Pro</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem><Icon name="badge-check" />Account</DropdownMenuItem>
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
}
