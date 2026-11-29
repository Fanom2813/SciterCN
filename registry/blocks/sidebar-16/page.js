import { AppSidebar } from "./app-sidebar.js";
import { SiteHeader } from "./site-header.js";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar.js";

// Sciter: the page fills its container (h-full). The sidebar is absolute in the row below the header
// and only the inset scrolls, so the header stays on top without position: sticky.
export default function Page() {
  return <div class="h-full w-full [--header-height:calc(--spacing(14))]">
    <SidebarProvider class="relative h-full min-h-0 flex flex-col">
      <SiteHeader />
      <div class="relative flex min-h-0 w-full flex-1">
        <AppSidebar />
        <SidebarInset class="overflow-auto">
          <div class="flex flex-1 flex-col gap-4 p-4">
            <div class="grid auto-rows-min gap-4 md:grid-cols-3">
              <div class="rounded-xl bg-muted/50" style="height: width(56.25%)" />
              <div class="rounded-xl bg-muted/50" style="height: width(56.25%)" />
              <div class="rounded-xl bg-muted/50" style="height: width(56.25%)" />
            </div>
            <div class="min-h-screen flex-1 rounded-xl bg-muted/50 md:min-h-min" />
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  </div>;
}
