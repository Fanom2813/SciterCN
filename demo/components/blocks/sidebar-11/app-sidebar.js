import { cn } from "../../../lib/utils.js";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../../ui/collapsible.js";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuBadge,
  SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarRail,
} from "../../ui/sidebar.js";
import { Icon } from "../../../lib/icons.js";

// This is sample data.
const data = {
  changes: [
    { file: "README.md", state: "M" },
    { file: "api/hello/route.ts", state: "U" },
    { file: "app/layout.tsx", state: "M" },
  ],
  tree: [
    ["app", ["api", ["hello", ["route.ts"]], "page.tsx", "layout.tsx", ["blog", ["page.tsx"]]]],
    ["components", ["ui", "button.tsx", "card.tsx"], "header.tsx", "footer.tsx"],
    ["lib", ["util.ts"]],
    ["public", "favicon.ico", "vercel.svg"],
    ".eslintrc.json",
    ".gitignore",
    "next.config.js",
    "tailwind.config.js",
    "package.json",
    "README.md",
  ],
};

// Sciter: the sidebar container is absolute (not fixed) so the page fills its container.
export function AppSidebar(props = {}) {
  return <Sidebar {...props} class={cn("absolute h-full", props.containerClass)}>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Changes</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {data.changes.map((item, index) => <SidebarMenuItem key={index}>
              <SidebarMenuButton>
                <Icon name="file" />
                {item.file}
              </SidebarMenuButton>
              <SidebarMenuBadge>{item.state}</SidebarMenuBadge>
            </SidebarMenuItem>)}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
      <SidebarGroup>
        <SidebarGroupLabel>Files</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {data.tree.map((item, index) => <Tree key={index} item={item} />)}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
    <SidebarRail />
  </Sidebar>;
}

function Tree({ item }) {
  const [name, ...items] = Array.isArray(item) ? item : [item];
  if (!items.length) {
    return <SidebarMenuButton isActive={name === "button.tsx"} class="data-[active=true]:bg-transparent data-active:bg-transparent">
      <Icon name="file" />
      {name}
    </SidebarMenuButton>;
  }
  return <SidebarMenuItem>
    <Collapsible class="group/collapsible [&[data-state=open]>button>svg:first-child]:rotate-90" defaultOpen={name === "components" || name === "ui"}>
      <CollapsibleTrigger>
        <SidebarMenuButton>
          <Icon name="chevron-right" class="transition-transform" />
          <Icon name="folder" />
          {name}
        </SidebarMenuButton>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub>
          {items.map((subItem, index) => <Tree key={index} item={subItem} />)}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  </SidebarMenuItem>;
}
