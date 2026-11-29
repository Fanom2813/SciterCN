import { Icon } from "../../../lib/icons.js";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem,
} from "../../ui/sidebar.js";

// This is sample data.
const data = {
  navMain: [
    { title: "Getting Started", url: "#", items: [
      { title: "Installation", url: "#" },
      { title: "Project Structure", url: "#" },
    ] },
    { title: "Build Your Application", url: "#", items: [
      { title: "Routing", url: "#" },
      { title: "Data Fetching", url: "#", isActive: true },
      { title: "Rendering", url: "#" },
      { title: "Caching", url: "#" },
      { title: "Styling", url: "#" },
      { title: "Optimizing", url: "#" },
      { title: "Configuring", url: "#" },
      { title: "Testing", url: "#" },
      { title: "Authentication", url: "#" },
      { title: "Deploying", url: "#" },
      { title: "Upgrading", url: "#" },
      { title: "Examples", url: "#" },
    ] },
    { title: "API Reference", url: "#", items: [
      { title: "Components", url: "#" },
      { title: "File Conventions", url: "#" },
      { title: "Functions", url: "#" },
      { title: "next.config.js Options", url: "#" },
      { title: "CLI", url: "#" },
      { title: "Edge Runtime", url: "#" },
    ] },
    { title: "Architecture", url: "#", items: [
      { title: "Accessibility", url: "#" },
      { title: "Fast Refresh", url: "#" },
      { title: "Next.js Compiler", url: "#" },
      { title: "Supported Browsers", url: "#" },
      { title: "Turbopack", url: "#" },
    ] },
    { title: "Community", url: "#", items: [
      { title: "Contribution Guide", url: "#" },
    ] },
  ],
};

export function AppSidebar(props = {}) {
  return <Sidebar variant="floating" {...props}>
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" asChild>
            <a href="#">
              <div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Icon name="gallery-vertical-end" class="size-4" />
              </div>
              <div class="flex flex-col gap-0.5 leading-none">
                <span class="font-medium">Documentation</span>
                <span class="">v1.0.0</span>
              </div>
            </a>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarMenu class="gap-2">
          {data.navMain.map((item) => (
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <a href={item.url} class="font-medium">{item.title}</a>
              </SidebarMenuButton>
              {item.items?.length ? (
                <SidebarMenuSub class="ml-0 border-l-0 px-1.5">
                  {item.items.map((item) => (
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton asChild isActive={!!item.isActive}>
                        <a href={item.url}>{item.title}</a>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              ) : null}
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>;
}
