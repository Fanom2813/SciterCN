import { cn } from "../../../lib/utils.js";
import { Calendars } from "./calendars.js";
import { DatePicker } from "./date-picker.js";
import { NavUser } from "./nav-user.js";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail, SidebarSeparator,
} from "../../ui/sidebar.js";
import { Icon } from "../../../lib/icons.js";

// This is sample data.
const data = {
  user: { name: "shadcn", email: "m@example.com", avatar: "/avatars/shadcn.jpg" },
  calendars: [
    { name: "My Calendars", items: ["Personal", "Work", "Family"] },
    { name: "Favorites", items: ["Holidays", "Birthdays"] },
    { name: "Other", items: ["Travel", "Reminders", "Deadlines"] },
  ],
};

// Sciter: the sidebar container is absolute (not fixed) so the page fills its container.
export function AppSidebar(props = {}) {
  return <Sidebar {...props} class={cn("absolute h-full", props.containerClass)}>
    <SidebarHeader class="h-16 border-b border-sidebar-border">
      <NavUser user={data.user} />
    </SidebarHeader>
    <SidebarContent>
      <DatePicker />
      <SidebarSeparator class="mx-0" />
      <Calendars calendars={data.calendars} />
    </SidebarContent>
    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton>
            <Icon name="plus" />
            <span>New Calendar</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>;
}
