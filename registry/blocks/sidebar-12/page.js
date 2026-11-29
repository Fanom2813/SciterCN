import { AppSidebar } from "./app-sidebar.js";
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from "@/components/ui/breadcrumb.js";
import { Separator } from "@/components/ui/separator.js";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar.js";

// Sciter: the page fills its container (h-full, relative provider). There is no position: sticky, so
// the header stays on top because only the content below it scrolls.
export default function Page() {
  return <SidebarProvider class="relative h-full min-h-0">
    <AppSidebar />
    <SidebarInset class="overflow-hidden">
      <header class="sticky top-0 flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4">
        <SidebarTrigger id="sidebar-12-trigger" class="-ml-1" />
        <Separator orientation="vertical" class="mr-2 data-vertical:h-4 data-vertical:self-center" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage>October 2024</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>
      <div class="flex min-h-0 flex-1 flex-col overflow-auto">
        <div class="flex flex-1 flex-col gap-4 p-4">
          <div class="grid auto-rows-min gap-4 md:grid-cols-5">
            {Array.from({ length: 20 }, (_, i) => <div key={i} class="rounded-xl bg-muted/50" style="height: width(100%)" />)}
          </div>
        </div>
      </div>
    </SidebarInset>
  </SidebarProvider>;
}
