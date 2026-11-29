import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupAction, SidebarGroupLabel, SidebarGroupContent, SidebarHeader, SidebarInset, SidebarInput,
  SidebarMenu, SidebarMenuAction, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarMenuSkeleton, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem,
  SidebarProvider, SidebarRail, SidebarSeparator, SidebarTrigger,
} from "../components/ui/sidebar.js";
import { Separator } from "../components/ui/separator.js";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "../components/ui/dropdown-menu.js";
import { Icon } from "../lib/icons.js";

const navMain = [
  { title: "Playground", icon: <Icon name="square-terminal" />, isActive: true, items: ["History", "Starred", "Settings"] },
  { title: "Models", icon: <Icon name="bot" />, items: ["Genesis", "Explorer", "Quantum"] },
  { title: "Documentation", icon: <Icon name="book-open" />, items: ["Introduction", "Get Started", "Tutorials", "Changelog"] },
  { title: "Settings", icon: <Icon name="settings-2" />, items: ["General", "Team", "Billing", "Limits"] },
];
const projects = [
  { name: "Design Engineering", icon: <Icon name="frame" /> },
  { name: "Sales & Marketing", icon: <Icon name="chart-pie" /> },
  { name: "Travel", icon: <Icon name="map" /> },
];
const teams = [{ name: "Acme Inc", plan: "Enterprise" }, { name: "Acme Corp.", plan: "Startup" }, { name: "Evil Corp.", plan: "Free" }];

// A full app shell. In a real app the provider fills the window; here it lives in a fixed-height box,
// so the sidebar container is absolute instead of fixed.
class AppShell extends Element {
  open = new Set(["Playground"]);
  team = teams[0];
  active = "History";
  this(props) { this.props = props; }
  render() {
    const { variant = "sidebar", collapsible = "offcanvas", id = "sb" } = this.props;
    return <div class="flex-1 overflow-hidden rounded-lg border" style="height: 600px;">
      <SidebarProvider id={id} class="relative h-full min-h-0">
        <Sidebar id={id + "-sidebar"} variant={variant} collapsible={collapsible} class="absolute h-full">
          <SidebarHeader>
            <SidebarMenu><SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger><SidebarMenuButton id={id + "-team"} size="lg" class="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground">
                  <div class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground"><Icon name="gallery-vertical-end" class="size-4" /></div>
                  <div class="grid flex-1 text-left text-sm leading-tight"><span class="truncate font-medium">{this.team.name}</span><span class="truncate text-xs">{this.team.plan}</span></div>
                  <Icon name="chevrons-up-down" class="ml-auto" />
                </SidebarMenuButton></DropdownMenuTrigger>
                <DropdownMenuContent align="start" class="w-56">
                  <DropdownMenuLabel>Teams</DropdownMenuLabel>
                  {teams.map((t) => <DropdownMenuItem onSelect={() => { this.team = t; this.componentUpdate(); }}>{t.name}</DropdownMenuItem>)}
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem></SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Platform</SidebarGroupLabel>
              <SidebarMenu>
                {navMain.map((item) => {
                  const isOpen = this.open.has(item.title);
                  return <SidebarMenuItem data-state={isOpen ? "open" : "closed"} class="group/collapsible">
                    <SidebarMenuButton id={id + "-nav-" + item.title.toLowerCase()} tooltip={item.title} aria-expanded={isOpen ? "true" : "false"}
                      onClick={() => { isOpen ? this.open.delete(item.title) : this.open.add(item.title); this.componentUpdate(); }}>
                      {item.icon}<span>{item.title}</span>
                      <Icon name="chevron-right" class="ml-auto transition-transform duration-100 group-data-open/collapsible:rotate-90" />
                    </SidebarMenuButton>
                    {isOpen ? <SidebarMenuSub>{item.items.map((s) => <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#" isActive={this.active === s} onClick={() => { this.active = s; this.componentUpdate(); }}><span>{s}</span></SidebarMenuSubButton>
                    </SidebarMenuSubItem>)}</SidebarMenuSub> : null}
                  </SidebarMenuItem>;
                })}
              </SidebarMenu>
            </SidebarGroup>
            <SidebarGroup class="group-data-[collapsible=icon]:hidden">
              <SidebarGroupLabel>Projects</SidebarGroupLabel>
              <SidebarGroupAction title="Add Project"><Icon name="plus" /><span class="sr-only">Add Project</span></SidebarGroupAction>
              <SidebarMenu>
                {projects.map((p, i) => <SidebarMenuItem>
                  <SidebarMenuButton>{p.icon}<span>{p.name}</span></SidebarMenuButton>
                  {i === 0 ? <SidebarMenuBadge>24</SidebarMenuBadge> : <SidebarMenuAction showOnHover><Icon name="ellipsis" /><span class="sr-only">More</span></SidebarMenuAction>}
                </SidebarMenuItem>)}
                <SidebarMenuItem><SidebarMenuSkeleton showIcon width="70%" /></SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu><SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="shadcn">
                <div class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-medium">CN</div>
                <div class="grid flex-1 text-left text-sm leading-tight"><span class="truncate font-medium">shadcn</span><span class="truncate text-xs">m@example.com</span></div>
                <Icon name="chevrons-up-down" class="ml-auto size-4" />
              </SidebarMenuButton>
            </SidebarMenuItem></SidebarMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset>
          <header class="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger id={id + "-trigger"} class="-ml-1" />
            <Separator orientation="vertical" class="mr-2 data-vertical:h-4 data-vertical:self-center" />
            <span class="text-sm text-muted-foreground">Build Your Application</span>
            <Icon name="chevron-right" class="size-3.5 text-muted-foreground" />
            <span class="text-sm">Data Fetching</span>
          </header>
          <div class="flex flex-1 flex-col gap-4 p-4">
            <div class="grid grid-cols-3 gap-4">
              <div class="h-32 rounded-xl bg-muted/50" /><div class="h-32 rounded-xl bg-muted/50" /><div class="h-32 rounded-xl bg-muted/50" />
            </div>
            <div class="flex-1 rounded-xl bg-muted/50" />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>;
  }
}

export default [
  { title: "Sidebar (collapsible=icon)", render: () => <AppShell id="sb-icon" collapsible="icon" /> },
  { title: "Floating", render: () => <AppShell id="sb-floating" variant="floating" /> },
  { title: "Inset", render: () => <AppShell id="sb-inset" variant="inset" collapsible="icon" /> },
];
