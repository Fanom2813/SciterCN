import { takeClass } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.js";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover.js";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar.js";
import { Icon } from "@/lib/icons.js";

const data = [
  [
    { label: "Customize Page", icon: <Icon name="settings-2" /> },
    { label: "Turn into wiki", icon: <Icon name="file-text" /> },
  ],
  [
    { label: "Copy Link", icon: <Icon name="link" /> },
    { label: "Duplicate", icon: <Icon name="copy" /> },
    { label: "Move to", icon: <Icon name="corner-up-right" /> },
    { label: "Move to Trash", icon: <Icon name="trash-2" /> },
  ],
  [
    { label: "Undo", icon: <Icon name="corner-up-left" /> },
    { label: "View analytics", icon: <Icon name="chart-line" /> },
    { label: "Version History", icon: <Icon name="gallery-vertical-end" /> },
    { label: "Show delete pages", icon: <Icon name="trash" /> },
    { label: "Notifications", icon: <Icon name="bell" /> },
  ],
  [
    { label: "Import", icon: <Icon name="arrow-up" /> },
    { label: "Export", icon: <Icon name="arrow-down" /> },
  ],
];

// The popover opens once the page is mounted, like shadcn's useEffect(() => setIsOpen(true)).
export class NavActions extends Element {
  isOpen = false;
  this(props) { takeClass(this, props); this.props = props; }
  componentDidMount() { this.timer(300, () => { this.isOpen = true; this.componentUpdate(); return false; }); }
  render() {
    return <div class="flex items-center gap-2 text-sm">
      <div class="hidden font-medium text-muted-foreground md:inline-block">Edit Oct 08</div>
      <Button variant="ghost" size="icon" class="h-7 w-7">
        <Icon name="star" />
      </Button>
      <Popover open={this.isOpen} onOpenChange={(v) => { this.isOpen = v; this.componentUpdate(); }}>
        <PopoverTrigger>
          <Button id="nav-actions-trigger" variant="ghost" size="icon" class="h-7 w-7 data-open:bg-accent">
            <Icon name="ellipsis" />
          </Button>
        </PopoverTrigger>
        <PopoverContent class="w-56 overflow-hidden rounded-lg p-0" align="end">
          <Sidebar collapsible="none" class="bg-transparent">
            <SidebarContent>
              {data.map((group, index) => <SidebarGroup key={index} class="border-b last:border-none">
                <SidebarGroupContent class="gap-0">
                  <SidebarMenu>
                    {group.map((item, i) => <SidebarMenuItem key={i}>
                      <SidebarMenuButton>
                        {item.icon} <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>)}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>)}
            </SidebarContent>
          </Sidebar>
        </PopoverContent>
      </Popover>
    </div>;
  }
}
