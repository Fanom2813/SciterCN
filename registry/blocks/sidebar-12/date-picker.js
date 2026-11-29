import { Calendar } from "@/components/ui/calendar.js";
import { SidebarGroup, SidebarGroupContent } from "@/components/ui/sidebar.js";

// The Calendar keeps its own selection (uncontrolled), starting on the 12th of this month.
export function DatePicker() {
  const now = new Date();
  return <SidebarGroup class="px-0">
    <SidebarGroupContent>
      <Calendar mode="single" defaultSelected={new Date(now.getFullYear(), now.getMonth(), 12)} captionLayout="dropdown"
        class="bg-transparent [--cell-size:2.1rem]" />
    </SidebarGroupContent>
  </SidebarGroup>;
}
