import { Icon } from "@/lib/icons.js";
import { Card } from "@/components/ui/card.js";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarSeparator } from "@/components/ui/sidebar.js";

// shadcn: grid grid-cols-2 items-start gap-6. Sciter: a flex row of two equal cards.
export function SidebarNav() {
  return <div class="flex items-start gap-6 [&>*]:w-[176px]">
    <Card class="overflow-hidden py-0">
      <SidebarProvider class="min-h-0">
        <Sidebar collapsible="none" class="h-auto w-full bg-transparent">
          <SidebarContent class="flex-none gap-0 overflow-visible">
            <SidebarGroup class="pb-1">
              <SidebarGroupLabel>Overview</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive><Icon name="layout-dashboard" />Dashboard</SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="arrow-left-right" />Transactions</SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="trending-up" />Investments</SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="building-2" />Accounts</SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="chart-pie" />Spending</SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarSeparator class="w-auto!" />
            <SidebarGroup class="pt-1">
              <SidebarGroupLabel>Planning</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="target" />Goals</SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="wallet" />Budget</SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="file-chart-column" />Reports</SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="file-text" />Documents</SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </Card>
    <Card class="overflow-hidden py-0">
      <SidebarProvider class="min-h-0">
        <Sidebar collapsible="none" class="h-auto w-full bg-transparent">
          <SidebarContent class="flex-none gap-0 overflow-visible">
            <SidebarGroup class="pb-1">
              <SidebarGroupLabel>Account</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="user" />Profile</SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive><Icon name="credit-card" />Billing</SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="bell" />Notifications</SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="shield" />Security</SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="paintbrush" />Appearance</SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarSeparator class="w-auto!" />
            <SidebarGroup class="pt-1">
              <SidebarGroupLabel>Support</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="circle-help" />Help Center</SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="message-square" />Contact Us</SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="book-open" />Documentation</SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Icon name="activity" />Status</SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </Card>
  </div>;
}
