import { takeClass } from "../../../lib/utils.js";
import { Icon } from "../../../lib/icons.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../ui/dropdown-menu.js";
import { SidebarGroup, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "../../ui/sidebar.js";

// useSidebar() needs an element: NavMain is a class that subscribes to the provider, so the menus
// switch side when the sidebar becomes a sheet. Inside the mobile sheet (rendered in a layer outside
// the provider) the window width decides.
export class NavMain extends Element {
  this(props = {}) { takeClass(this, props); this.props = props; }
  componentDidMount() { try { this.unsub = useSidebar(this).provider.subscribe(this); } catch {} }
  componentWillUnmount() { try { this.unsub?.(); } catch {} }
  get isMobile() {
    try { return useSidebar(this).isMobile; } catch {}
    try { return Window.this.box("dimension", "client")[0] < 768; } catch { return false; }
  }
  render() {
    const { items = [] } = this.props;
    const isMobile = this.isMobile;
    return <SidebarGroup class={this.userClass}>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem>
            <DropdownMenu class="block! w-full">
              <DropdownMenuTrigger>
                <SidebarMenuButton class="aria-expanded:bg-muted">
                  {item.title}{" "}
                  <Icon name="ellipsis" class="ml-auto" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              {item.items?.length ? (
                <DropdownMenuContent side={isMobile ? "bottom" : "right"} align={isMobile ? "end" : "start"} class="min-w-56 rounded-lg">
                  {item.items.map((item) => (
                    <DropdownMenuItem>{item.title}</DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              ) : null}
            </DropdownMenu>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>;
  }
}
