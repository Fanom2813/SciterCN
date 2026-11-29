import { Icon } from "@/lib/icons.js";
import { SearchForm } from "./search-form.js";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible.js";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarRail,
} from "@/components/ui/sidebar.js";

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

// Sciter: takeClass() deletes `class` from the props object, and the sidebar re-mounts the same kids
// vnodes in the mobile sheet, so a <Collapsible class> written inline loses its class there. A function
// component builds a fresh vnode (fresh props) on every render.
function NavItem({ item, index }) {
  return <Collapsible defaultOpen={index === 1} class="group/collapsible">
    <SidebarMenuItem>
      <CollapsibleTrigger>
        <SidebarMenuButton>
          {item.title}{" "}
          <Icon name="plus" class="ml-auto group-aria-expanded/menu-button:hidden" />
          <Icon name="minus" class="ml-auto hidden group-aria-expanded/menu-button:block" />
        </SidebarMenuButton>
      </CollapsibleTrigger>
      {item.items?.length ? (
        <CollapsibleContent>
          <SidebarMenuSub>
            {item.items.map((item) => (
              <SidebarMenuSubItem>
                <SidebarMenuSubButton asChild isActive={!!item.isActive}>
                  <a href={item.url}>{item.title}</a>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      ) : null}
    </SidebarMenuItem>
  </Collapsible>;
}

export function AppSidebar(props = {}) {
  return <Sidebar {...props}>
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
      <SearchForm />
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarMenu>
          {data.navMain.map((item, index) => (
            <NavItem item={item} index={index} />
          ))}
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
    <SidebarRail />
  </Sidebar>;
}
