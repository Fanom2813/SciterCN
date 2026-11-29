import { takeClass } from "@/lib/utils.js";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.js";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar.js";
import { Icon } from "@/lib/icons.js";

export class TeamSwitcher extends Element {
  activeTeam = null;
  this(props) { takeClass(this, props); this.props = props; if (!this.activeTeam) this.activeTeam = props.teams?.[0] || null; }
  render() {
    const { teams } = this.props;
    const activeTeam = this.activeTeam;
    if (!activeTeam) return <ul />;
    return <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <SidebarMenuButton id="team-switcher" class="w-fit px-1.5 aria-expanded:bg-muted aria-expanded:text-foreground">
              <div class="flex aspect-square size-5 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                {activeTeam.logo}
              </div>
              <span class="truncate font-medium">{activeTeam.name}</span>
              <Icon name="chevron-down" class="opacity-50" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent class="w-64 rounded-lg" align="start" side="bottom" sideOffset={4}>
            <DropdownMenuGroup>
              <DropdownMenuLabel class="text-xs text-muted-foreground">Teams</DropdownMenuLabel>
              {teams.map((team, index) => <DropdownMenuItem key={team.name} onSelect={() => { this.activeTeam = team; this.componentUpdate(); }} class="gap-2 p-2">
                <div class="flex size-6 items-center justify-center rounded-xs border">{team.logo}</div>
                {team.name}
                <DropdownMenuShortcut>⌘{index + 1}</DropdownMenuShortcut>
              </DropdownMenuItem>)}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem class="gap-2 p-2">
                <div class="flex size-6 items-center justify-center rounded-md border bg-background">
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
