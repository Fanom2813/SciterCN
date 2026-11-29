import { cn, rest } from "@/lib/utils.js";
import { SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar.js";

export function NavSecondary(props) {
  const { items } = props;
  return <SidebarGroup class={props.class} {...rest(props, "items")}>
    <SidebarGroupContent>
      <SidebarMenu>
        {items.map((item) => <SidebarMenuItem key={item.title}>
          <SidebarMenuButton asChild>
            <a href={item.url}>
              {item.icon}
              <span>{item.title}</span>
            </a>
          </SidebarMenuButton>
          {item.badge ? <SidebarMenuBadge>{item.badge}</SidebarMenuBadge> : null}
        </SidebarMenuItem>)}
      </SidebarMenu>
    </SidebarGroupContent>
  </SidebarGroup>;
}
