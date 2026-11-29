import { cn } from "../../../lib/utils.js";
import { NavMain } from "./nav-main.js";
import { NavProjects } from "./nav-projects.js";
import { NavSecondary } from "./nav-secondary.js";
import { NavUser } from "./nav-user.js";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../../ui/sidebar.js";
import { Icon } from "../../../lib/icons.js";

const data = {
  user: { name: "shadcn", email: "m@example.com", avatar: "/avatars/shadcn.jpg" },
  navMain: [
    { title: "Playground", url: "#", icon: <Icon name="square-terminal" />, isActive: true, items: [{ title: "History", url: "#" }, { title: "Starred", url: "#" }, { title: "Settings", url: "#" }] },
    { title: "Models", url: "#", icon: <Icon name="bot" />, items: [{ title: "Genesis", url: "#" }, { title: "Explorer", url: "#" }, { title: "Quantum", url: "#" }] },
    { title: "Documentation", url: "#", icon: <Icon name="book-open" />, items: [{ title: "Introduction", url: "#" }, { title: "Get Started", url: "#" }, { title: "Tutorials", url: "#" }, { title: "Changelog", url: "#" }] },
    { title: "Settings", url: "#", icon: <Icon name="settings-2" />, items: [{ title: "General", url: "#" }, { title: "Team", url: "#" }, { title: "Billing", url: "#" }, { title: "Limits", url: "#" }] },
  ],
  navSecondary: [
    { title: "Support", url: "#", icon: <Icon name="life-buoy" /> },
    { title: "Feedback", url: "#", icon: <Icon name="send" /> },
  ],
  projects: [
    { name: "Design Engineering", url: "#", icon: <Icon name="frame" /> },
    { name: "Sales & Marketing", url: "#", icon: <Icon name="chart-pie" /> },
    { name: "Travel", url: "#", icon: <Icon name="map" /> },
  ],
};

// Sciter: absolute in the row below the header (shadcn: fixed, top-(--header-height), h-[calc(100svh-var(--header-height))]!).
export function AppSidebar(props = {}) {
  return <Sidebar {...props} class={cn("absolute top-0 h-full", props.containerClass)}>
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" asChild>
            <a href="#">
              <div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Icon name="terminal" class="size-4" />
              </div>
              <div class="grid flex-1 text-left text-sm leading-tight">
                <span class="truncate font-medium">Acme Inc</span>
                <span class="truncate text-xs">Enterprise</span>
              </div>
            </a>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>
      <NavMain items={data.navMain} />
      <NavProjects projects={data.projects} />
      <NavSecondary items={data.navSecondary} class="mt-auto" />
    </SidebarContent>
    <SidebarFooter>
      <NavUser user={data.user} />
    </SidebarFooter>
  </Sidebar>;
}
