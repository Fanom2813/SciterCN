import { takeClass } from "../../../lib/utils.js";
import { Icon } from "../../../lib/icons.js";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger,
} from "../../ui/dropdown-menu.js";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "../../ui/sidebar.js";

// A class (local activeTeam state; subscribes to the provider for isMobile).
export class TeamSwitcher extends Element {
  activeTeam = null;
  this(props = {}) {
    takeClass(this, props);
    this.props = props;
    if (!this.activeTeam) this.activeTeam = props.teams?.[0] ?? null;
  }
  componentDidMount() { try { this.unsub = useSidebar(this).provider.subscribe(this); } catch {} }
  componentWillUnmount() { try { this.unsub?.(); } catch {} }
  get isMobile() {
    try { return useSidebar(this).isMobile; } catch {}
    try { return Window.this.box("dimension", "client")[0] < 768; } catch { return false; }
  }
  setActiveTeam(team) { this.activeTeam = team; this.componentUpdate(); }
  render() {
    const { teams = [] } = this.props;
    const activeTeam = this.activeTeam;
    if (!activeTeam) return <ul class="hidden" />;
    const isMobile = this.isMobile;
    return <SidebarMenu class={this.userClass}>
      <SidebarMenuItem>
        <DropdownMenu class="block! w-full">
          <DropdownMenuTrigger>
            <SidebarMenuButton size="lg" class="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground">
              <div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                {activeTeam.logo}
              </div>
              <div class="grid flex-1 text-left text-sm leading-tight">
                <span class="truncate font-medium">{activeTeam.name}</span>
                <span class="truncate text-xs">{activeTeam.plan}</span>
              </div>
              <Icon name="chevrons-up-down" class="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent class="w-fit" align="start" side={isMobile ? "bottom" : "right"} sideOffset={4}>
            <DropdownMenuGroup>
              <DropdownMenuLabel class="text-xs text-muted-foreground">Teams</DropdownMenuLabel>
              {teams.map((team, index) => (
                <DropdownMenuItem onSelect={() => this.setActiveTeam(team)} class="gap-2 p-2">
                  <div class="flex size-6 items-center justify-center rounded-md border">
                    {team.logo}
                  </div>
                  {team.name}
                  <DropdownMenuShortcut>⌘{index + 1}</DropdownMenuShortcut>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem class="gap-2 p-2">
                <div class="flex size-6 items-center justify-center rounded-md border bg-transparent">
                  <Icon name="plus" class="size-4" />
                </div>
                <div class="font-medium text-muted-foreground">Add team</div>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>;
  }
}
