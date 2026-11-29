import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb.js";
import { Button } from "@/components/ui/button.js";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog.js";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider,
} from "@/components/ui/sidebar.js";
import { Icon } from "@/lib/icons.js";

const data = {
  nav: [
    { name: "Notifications", icon: <Icon name="bell" /> },
    { name: "Navigation", icon: <Icon name="menu" /> },
    { name: "Home", icon: <Icon name="house" /> },
    { name: "Appearance", icon: <Icon name="paintbrush" /> },
    { name: "Messages & media", icon: <Icon name="message-circle" /> },
    { name: "Language & region", icon: <Icon name="globe" /> },
    { name: "Accessibility", icon: <Icon name="keyboard" /> },
    { name: "Mark as read", icon: <Icon name="check" /> },
    { name: "Audio & video", icon: <Icon name="video" /> },
    { name: "Connected accounts", icon: <Icon name="link" /> },
    { name: "Privacy & visibility", icon: <Icon name="lock" /> },
    { name: "Advanced", icon: <Icon name="settings" /> },
  ],
};

// The dialog starts open, like shadcn's useState(true).
export function SettingsDialog() {
  return <Dialog defaultOpen>
    <DialogTrigger><Button id="sidebar-13-open" size="sm">Open Dialog</Button></DialogTrigger>
    <DialogContent class="overflow-hidden p-0 md:max-h-[500px] md:max-w-[700px] lg:max-w-[800px]">
      <DialogTitle class="sr-only">Settings</DialogTitle>
      <DialogDescription class="sr-only">Customize your settings here.</DialogDescription>
      <SidebarProvider class="items-start">
        <Sidebar collapsible="none" class="hidden md:flex md:flex-col">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {data.nav.map((item) => <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton isActive={item.name === "Messages & media"} asChild>
                      <a href="#">
                        {item.icon}
                        <span>{item.name}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>)}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <main class="flex h-[480px] flex-1 flex-col overflow-hidden">
          <header class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
            <div class="flex items-center gap-2 px-4">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem class="hidden md:block">
                    <BreadcrumbLink href="#">Settings</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator class="hidden md:block" />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Messages & media</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header>
          <div class="flex flex-1 flex-col gap-4 overflow-y-auto p-4 pt-0">
            {Array.from({ length: 10 }, (_, i) => <div key={i} class="max-w-3xl rounded-xl bg-muted/50" style="height: width(56.25%)" />)}
          </div>
        </main>
      </SidebarProvider>
    </DialogContent>
  </Dialog>;
}
