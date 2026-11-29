import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../../ui/sidebar.js";

export function NavMain({ items }) {
  return <SidebarMenu>
    {items.map((item) => <SidebarMenuItem key={item.title}>
      <SidebarMenuButton isActive={item.isActive} asChild>
        <a href={item.url}>
          {item.icon}
          <span>{item.title}</span>
        </a>
      </SidebarMenuButton>
    </SidebarMenuItem>)}
  </SidebarMenu>;
}
