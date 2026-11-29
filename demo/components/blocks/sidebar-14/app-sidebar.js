import { cn } from "../../../lib/utils.js";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarRail,
} from "../../ui/sidebar.js";

// This is sample data.
const data = {
  navMain: [
    { title: "Getting Started", url: "#", items: [{ title: "Installation", url: "#" }, { title: "Project Structure", url: "#" }] },
    {
      title: "Build Your Application", url: "#",
      items: [
        { title: "Routing", url: "#" }, { title: "Data Fetching", url: "#", isActive: true }, { title: "Rendering", url: "#" },
        { title: "Caching", url: "#" }, { title: "Styling", url: "#" }, { title: "Optimizing", url: "#" }, { title: "Configuring", url: "#" },
        { title: "Testing", url: "#" }, { title: "Authentication", url: "#" }, { title: "Deploying", url: "#" }, { title: "Upgrading", url: "#" },
        { title: "Examples", url: "#" },
      ],
    },
    {
      title: "API Reference", url: "#",
      items: [
        { title: "Components", url: "#" }, { title: "File Conventions", url: "#" }, { title: "Functions", url: "#" },
        { title: "next.config.js Options", url: "#" }, { title: "CLI", url: "#" }, { title: "Edge Runtime", url: "#" },
      ],
    },
    {
      title: "Architecture", url: "#",
      items: [
        { title: "Accessibility", url: "#" }, { title: "Fast Refresh", url: "#" }, { title: "Next.js Compiler", url: "#" },
        { title: "Supported Browsers", url: "#" }, { title: "Turbopack", url: "#" },
      ],
    },
    { title: "Community", url: "#", items: [{ title: "Contribution Guide", url: "#" }] },
  ],
};

// Sciter: the sidebar container is absolute (not fixed) so the page fills its container.
export function AppSidebar(props = {}) {
  return <Sidebar {...props} class={cn("absolute h-full", props.containerClass)}>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Table of Contents</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {data.navMain.map((item) => <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild><a href={item.url} class="font-medium">{item.title}</a></SidebarMenuButton>
              {item.items?.length ? <SidebarMenuSub>
                {item.items.map((sub) => <SidebarMenuSubItem key={sub.title}>
                  <SidebarMenuSubButton isActive={sub.isActive} href={sub.url}>{sub.title}</SidebarMenuSubButton>
                </SidebarMenuSubItem>)}
              </SidebarMenuSub> : null}
            </SidebarMenuItem>)}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
    <SidebarRail />
  </Sidebar>;
}
