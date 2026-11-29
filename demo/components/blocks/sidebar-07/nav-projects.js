import { takeClass } from "../../../lib/utils.js";
import { Icon } from "../../../lib/icons.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../../ui/dropdown-menu.js";
import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem, useSidebar } from "../../ui/sidebar.js";

export class NavProjects extends Element {
  this(props = {}) { takeClass(this, props); this.props = props; }
  componentDidMount() { try { this.unsub = useSidebar(this).provider.subscribe(this); } catch {} }
  componentWillUnmount() { try { this.unsub?.(); } catch {} }
  get isMobile() {
    try { return useSidebar(this).isMobile; } catch {}
    try { return Window.this.box("dimension", "client")[0] < 768; } catch { return false; }
  }
  render() {
    const { projects = [] } = this.props;
    const isMobile = this.isMobile;
    return <SidebarGroup class={"group-data-[collapsible=icon]:hidden " + (this.userClass || "")}>
      <SidebarGroupLabel>Projects</SidebarGroupLabel>
      <SidebarMenu>
        {projects.map((item) => (
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <a href={item.url}>
                {item.icon}
                <span>{item.name}</span>
              </a>
            </SidebarMenuButton>
            {/* Sciter: the menu root is an inline-block span; h-0 keeps it out of the row height (the action is absolute to the li) */}
            <DropdownMenu class="block! h-0">
              <DropdownMenuTrigger>
                <SidebarMenuAction showOnHover class="aria-expanded:bg-muted">
                  <Icon name="ellipsis" />
                  <span class="sr-only">More</span>
                </SidebarMenuAction>
              </DropdownMenuTrigger>
              <DropdownMenuContent class="w-fit" side={isMobile ? "bottom" : "right"} align={isMobile ? "end" : "start"}>
                <DropdownMenuItem>
                  <Icon name="folder" />
                  <span>View Project</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Icon name="arrow-right" />
                  <span>Share Project</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">
                  <Icon name="trash-2" />
                  <span>Delete Project</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        ))}
        <SidebarMenuItem>
          <SidebarMenuButton class="text-sidebar-foreground/70">
            <Icon name="ellipsis" class="text-sidebar-foreground/70" />
            <span>More</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>;
  }
}
