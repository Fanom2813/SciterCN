import { AppSidebar } from "./app-sidebar.js";
import { ChartAreaInteractive } from "./chart-area-interactive.js";
import { DataTable } from "./data-table.js";
import { SectionCards } from "./section-cards.js";
import { SiteHeader } from "./site-header.js";
import { data } from "./data.js";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar.js";
import { Toaster } from "@/components/ui/sonner.js";

// Sciter: the page fills its container (h-full, relative provider) and the inset scrolls. There are no
// container queries, so @container/main breakpoints become window breakpoints in the parts.
// The custom properties are literal (a custom property holding calc() reads as 0 in Sciter).
// The Toaster shows the cell "Saving…" toasts (shadcn mounts it in the app layout).
export default function Page() {
  return <SidebarProvider class="relative h-full min-h-0" style="--sidebar-width: 18rem; --header-height: 3rem;">
    <AppSidebar variant="inset" />
    <SidebarInset class="overflow-auto">
      <SiteHeader />
      <div class="flex flex-1 flex-col">
        <div class="flex flex-1 flex-col gap-2">
          <div class="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <SectionCards />
            <div class="px-4 lg:px-6">
              <ChartAreaInteractive />
            </div>
            <DataTable data={data} />
          </div>
        </div>
      </div>
    </SidebarInset>
    <Toaster />
  </SidebarProvider>;
}
