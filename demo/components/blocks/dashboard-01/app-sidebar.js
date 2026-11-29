import { cn } from "../../../lib/utils.js";
import { NavDocuments } from "./nav-documents.js";
import { NavMain } from "./nav-main.js";
import { NavSecondary } from "./nav-secondary.js";
import { NavUser } from "./nav-user.js";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../../ui/sidebar.js";
import { Icon } from "../../../lib/icons.js";

const data = {
  user: { name: "shadcn", email: "m@example.com", avatar: "/avatars/shadcn.jpg" },
  navMain: [
    { title: "Dashboard", url: "#", icon: <Icon name="layout-dashboard" /> },
    { title: "Lifecycle", url: "#", icon: <Icon name="list" /> },
    { title: "Analytics", url: "#", icon: <Icon name="chart-bar" /> },
    { title: "Projects", url: "#", icon: <Icon name="folder" /> },
    { title: "Team", url: "#", icon: <Icon name="users" /> },
  ],
  navSecondary: [
    { title: "Settings", url: "#", icon: <Icon name="settings-2" /> },
    { title: "Get Help", url: "#", icon: <Icon name="circle-help" /> },
    { title: "Search", url: "#", icon: <Icon name="search" /> },
  ],
  documents: [
    { name: "Data Library", url: "#", icon: <Icon name="database" /> },
    { name: "Reports", url: "#", icon: <Icon name="file-chart-column" /> },
    { name: "Word Assistant", url: "#", icon: <Icon name="file" /> },
  ],
};

// Sciter: the sidebar container is absolute (not fixed) so the page fills its container.
export function AppSidebar(props = {}) {
  return <Sidebar collapsible="offcanvas" {...props} class={cn("absolute h-full", props.containerClass)}>
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton class="data-[slot=sidebar-menu-button]:p-1.5!" asChild>
            <a href="#">
              <Icon name="command" class="size-5!" />
              <span class="text-base font-semibold">Acme Inc.</span>
            </a>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>
      <NavMain items={data.navMain} />
      <NavDocuments items={data.documents} />
      <NavSecondary items={data.navSecondary} class="mt-auto" />
    </SidebarContent>
    <SidebarFooter>
      <NavUser user={data.user} />
    </SidebarFooter>
  </Sidebar>;
}
