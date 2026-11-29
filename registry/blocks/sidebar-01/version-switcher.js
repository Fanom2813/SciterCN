import { takeClass } from "@/lib/utils.js";
import { Icon } from "@/lib/icons.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu.js";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar.js";

// <VersionSwitcher versions={[…]} defaultVersion="1.0.1" /> — the selected version is local state.
export class VersionSwitcher extends Element {
  selectedVersion = null;
  this(props = {}) {
    takeClass(this, props);
    this.props = props;
    if (this.selectedVersion === null) this.selectedVersion = props.defaultVersion;
  }
  select(version) { this.selectedVersion = version; this.componentUpdate(); }
  render() {
    const { versions = [] } = this.props;
    const selectedVersion = this.selectedVersion;
    return <SidebarMenu class={this.userClass}>
      <SidebarMenuItem>
        <DropdownMenu class="block! w-full">
          <DropdownMenuTrigger>
            <SidebarMenuButton size="lg" class="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground">
              <div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Icon name="gallery-vertical-end" class="size-4" />
              </div>
              <div class="flex flex-col gap-0.5 leading-none">
                <span class="font-medium">Documentation</span>
                <span class="">v{selectedVersion}</span>
              </div>
              <Icon name="chevrons-up-down" class="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {versions.map((version) => (
              <DropdownMenuItem onSelect={() => this.select(version)}>
                v{version}{" "}
                {version === selectedVersion ? <Icon name="check" class="ml-auto" /> : null}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>;
  }
}
