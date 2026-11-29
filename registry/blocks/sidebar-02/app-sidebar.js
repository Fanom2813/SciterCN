import { Icon } from "@/lib/icons.js";
import { SearchForm } from "./search-form.js";
import { VersionSwitcher } from "./version-switcher.js";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible.js";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail,
} from "@/components/ui/sidebar.js";

// This is sample data.
const data = {
  versions: ["1.0.1", "1.1.0-alpha", "2.0.0-beta1"],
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
function NavGroup({ item }) {
  return <Collapsible title={item.title} defaultOpen class="group/collapsible">
    <SidebarGroup>
      {/* render={<CollapsibleTrigger />}: the label renders as the trigger <button> (Sciter does not
          always post click on a plain div) */}
      <CollapsibleTrigger>
        <SidebarGroupLabel asChild class="group/label w-full text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
          <button type="button">
            {item.title}{" "}
            <Icon name="chevron-right" class="ml-auto transition-transform group-data-open/collapsible:rotate-90" />
          </button>
        </SidebarGroupLabel>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarGroupContent>
          <SidebarMenu>
            {item.items.map((item) => (
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={!!item.isActive}>
                  <a href={item.url}>{item.title}</a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </CollapsibleContent>
    </SidebarGroup>
  </Collapsible>;
}

export function AppSidebar(props = {}) {
  return <Sidebar {...props}>
    <SidebarHeader>
      <VersionSwitcher versions={data.versions} defaultVersion={data.versions[0]} />
      <SearchForm />
    </SidebarHeader>
    <SidebarContent class="gap-0">
      {/* We create a collapsible SidebarGroup for each parent. */}
      {data.navMain.map((item) => (
        <NavGroup item={item} />
      ))}
    </SidebarContent>
    <SidebarRail />
  </Sidebar>;
}
