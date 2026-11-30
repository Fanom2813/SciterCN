import { cn } from "../../../lib/utils.js";
import { Calendars } from "./calendars.js";
import { DatePicker } from "./date-picker.js";
import { NavUser } from "./nav-user.js";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarSeparator,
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

// Sciter: h-full instead of the full viewport height (the page fills its container; there is no position: sticky).
export function SidebarRight(props = {}) {
  return <Sidebar collapsible="none" {...props} class={cn("sticky top-0 hidden border-l lg:flex", "h-full lg:flex-col", props.containerClass)}>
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
  </Sidebar>;
}
