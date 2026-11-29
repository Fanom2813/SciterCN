import { Icon } from "@/lib/icons.js";
import { NavMain } from "./nav-main.js";
import { NavProjects } from "./nav-projects.js";
import { NavUser } from "./nav-user.js";
import { TeamSwitcher } from "./team-switcher.js";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from "@/components/ui/sidebar.js";

// This is sample data. (No avatar image: the fallback initials are shown.)
const data = {
  user: { name: "shadcn", email: "m@example.com", avatar: "" },
  teams: [
    { name: "Acme Inc", logo: <Icon name="gallery-vertical-end" />, plan: "Enterprise" },
    { name: "Acme Corp.", logo: <Icon name="audio-lines" />, plan: "Startup" },
    { name: "Evil Corp.", logo: <Icon name="terminal" />, plan: "Free" },
  ],
  navMain: [
    { title: "Playground", url: "#", icon: <Icon name="square-terminal" />, isActive: true, items: [
      { title: "History", url: "#" },
      { title: "Starred", url: "#" },
      { title: "Settings", url: "#" },
    ] },
    { title: "Models", url: "#", icon: <Icon name="bot" />, items: [
      { title: "Genesis", url: "#" },
      { title: "Explorer", url: "#" },
      { title: "Quantum", url: "#" },
    ] },
    { title: "Documentation", url: "#", icon: <Icon name="book-open" />, items: [
      { title: "Introduction", url: "#" },
      { title: "Get Started", url: "#" },
      { title: "Tutorials", url: "#" },
      { title: "Changelog", url: "#" },
    ] },
    { title: "Settings", url: "#", icon: <Icon name="settings-2" />, items: [
      { title: "General", url: "#" },
      { title: "Team", url: "#" },
      { title: "Billing", url: "#" },
      { title: "Limits", url: "#" },
    ] },
  ],
  projects: [
    { name: "Design Engineering", url: "#", icon: <Icon name="frame" /> },
    { name: "Sales & Marketing", url: "#", icon: <Icon name="chart-pie" /> },
    { name: "Travel", url: "#", icon: <Icon name="map" /> },
  ],
};

export function AppSidebar(props = {}) {
  return <Sidebar collapsible="icon" {...props}>
    <SidebarHeader>
      <TeamSwitcher teams={data.teams} />
    </SidebarHeader>
    <SidebarContent>
      <NavMain items={data.navMain} />
      <NavProjects projects={data.projects} />
    </SidebarContent>
    <SidebarFooter>
      <NavUser user={data.user} />
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>;
}
