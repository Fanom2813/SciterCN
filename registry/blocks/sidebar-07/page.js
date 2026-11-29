import { AppSidebar } from "./app-sidebar.js";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb.js";
import { Separator } from "@/components/ui/separator.js";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar.js";

// Sciter: the provider fills its container (h-full) and the sidebar container is absolute instead of
// fixed, so the page works inside any bounded box; the inset scrolls instead of the window.
// aspect-video has no Sciter equivalent: height: width(56.25%) keeps the 16:9 ratio. Separator:
// align-self: auto does not centre in Sciter, so data-vertical:self-center replaces self-auto.
export default function Page() {
  return <SidebarProvider class="relative h-full min-h-0">
    <AppSidebar class="absolute h-full" />
    <SidebarInset class="overflow-auto">
      <header class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
        <div class="flex items-center gap-2 px-4">
          <SidebarTrigger class="-ml-1" />
          <Separator orientation="vertical" class="mr-2 data-vertical:h-4 data-vertical:self-center" />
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
        </div>
      </header>
      <div class="flex flex-1 flex-col gap-4 p-4 pt-0">
        <div class="grid auto-rows-min grid-cols-1 gap-4 md:grid-cols-3">
          <div class="aspect-video rounded-xl bg-muted/50" style="height: width(56.25%)" />
          <div class="aspect-video rounded-xl bg-muted/50" style="height: width(56.25%)" />
          <div class="aspect-video rounded-xl bg-muted/50" style="height: width(56.25%)" />
        </div>
        <div class="min-h-[100vh] flex-1 rounded-xl bg-muted/50 md:min-h-min" />
      </div>
    </SidebarInset>
  </SidebarProvider>;
}
