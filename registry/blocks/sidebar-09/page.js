import { AppSidebar } from "./app-sidebar.js";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb.js";
import { Separator } from "@/components/ui/separator.js";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar.js";

// Sciter: the page fills its container (h-full, relative provider). There is no position: sticky, so
// the header stays on top because only the content below it scrolls.
export default function Page() {
  return <SidebarProvider class="relative h-full min-h-0" style="--sidebar-width: 350px;">
    <AppSidebar />
    <SidebarInset class="overflow-hidden">
      <header class="sticky top-0 flex shrink-0 items-center gap-2 border-b bg-background p-4">
        <SidebarTrigger id="sidebar-09-trigger" class="-ml-1" />
        <Separator orientation="vertical" class="mr-2 data-vertical:h-4 data-vertical:self-center" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem class="hidden md:block">
              <BreadcrumbLink href="#">All Inboxes</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator class="hidden md:block" />
            <BreadcrumbItem>
              <BreadcrumbPage>Inbox</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>
      <div class="flex min-h-0 flex-1 flex-col overflow-auto">
        <div class="flex flex-1 flex-col gap-4 p-4">
          {Array.from({ length: 24 }, (_, index) => <div key={index} class="h-12 w-full shrink-0 rounded-lg bg-muted/50" />)}
        </div>
      </div>
    </SidebarInset>
  </SidebarProvider>;
}
