import { SidebarLeft } from "./sidebar-left.js";
import { SidebarRight } from "./sidebar-right.js";
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from "@/components/ui/breadcrumb.js";
import { Separator } from "@/components/ui/separator.js";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar.js";

// Sciter: the page fills its container (h-full, relative provider). There is no position: sticky, so
// the header stays on top because only the content below it scrolls.
export default function Page() {
  return <SidebarProvider class="relative h-full min-h-0">
    <SidebarLeft />
    <SidebarInset class="overflow-hidden">
      <header class="sticky top-0 flex h-14 shrink-0 items-center gap-2 bg-background">
        <div class="flex flex-1 items-center gap-2 px-3">
          <SidebarTrigger id="sidebar-15-trigger" />
          <Separator orientation="vertical" class="mr-2 data-[orientation=vertical]:h-4 data-vertical:self-center" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage class="line-clamp-1 whitespace-nowrap">Project Management & Task Tracking</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>
      <div class="flex min-h-0 flex-1 flex-col overflow-auto">
        <div class="flex flex-1 flex-col gap-4 p-4">
          <div class="mx-auto h-24 w-full max-w-3xl rounded-xl bg-muted/50" />
          <div class="mx-auto h-[100vh] w-full max-w-3xl rounded-xl bg-muted/50" />
        </div>
      </div>
    </SidebarInset>
    <SidebarRight />
  </SidebarProvider>;
}
