import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible.js";
import {
  SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarSeparator,
} from "@/components/ui/sidebar.js";
import { Icon } from "@/lib/icons.js";

export function Calendars({ calendars }) {
  const out = [];
  calendars.forEach((calendar, index) => {
    out.push(<SidebarGroup key={calendar.name}>
      <Collapsible defaultOpen={index === 0} class="group/collapsible">
        <CollapsibleTrigger>
          <SidebarGroupLabel class="group/label w-full text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
            {calendar.name}{" "}
            <Icon name="chevron-right" class="ml-auto transition-transform group-data-open/collapsible:rotate-90" />
          </SidebarGroupLabel>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenu>
              {calendar.items.map((item, i) => <SidebarMenuItem key={item}>
                <SidebarMenuButton>
                  <div data-active={i < 2 ? "true" : "false"}
                    class="group/calendar-item flex aspect-square size-4 shrink-0 items-center justify-center rounded-xs border border-sidebar-border text-sidebar-primary-foreground data-[active=true]:border-sidebar-primary data-[active=true]:bg-sidebar-primary">
                    <Icon name="check" class="hidden size-3 group-data-[active=true]/calendar-item:block" />
                  </div>
                  {item}
                </SidebarMenuButton>
              </SidebarMenuItem>)}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </Collapsible>
    </SidebarGroup>);
    out.push(<SidebarSeparator class="mx-0" />);
  });
  return out;
}
