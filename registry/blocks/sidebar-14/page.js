import { AppSidebar } from "./app-sidebar.js";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb.js";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar.js";

// Sciter: the page fills its container (h-full, relative provider) and the inset scrolls.
export default function Page() {
  return <SidebarProvider class="relative h-full min-h-0">
    <SidebarInset class="overflow-auto">
      <header class="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem class="hidden md:block">
              <BreadcrumbLink href="#">Build Your Application</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator class="hidden md:block" />
            <BreadcrumbItem>
              <BreadcrumbPage>Data Fetching</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <SidebarTrigger id="sidebar-14-trigger" class="-mr-1 ml-auto rotate-180" />
      </header>
      <div class="flex flex-1 flex-col gap-4 p-4">
        <div class="grid auto-rows-min gap-4 md:grid-cols-3">
          <div class="rounded-xl bg-muted/50" style="height: width(56.25%)" />
          <div class="rounded-xl bg-muted/50" style="height: width(56.25%)" />
          <div class="rounded-xl bg-muted/50" style="height: width(56.25%)" />
        </div>
        <div class="min-h-[100vh] flex-1 rounded-xl bg-muted/50 md:min-h-min" />
      </div>
    </SidebarInset>
    <AppSidebar side="right" />
  </SidebarProvider>;
}
