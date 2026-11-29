import { SearchForm } from "./search-form.js";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb.js";
import { Button } from "@/components/ui/button.js";
import { Separator } from "@/components/ui/separator.js";
import { Icon } from "@/lib/icons.js";

// Sciter: no React context; data-sidebar="trigger" makes the SidebarProvider toggle the sidebar on click.
export function SiteHeader() {
  return <header class="sticky top-0 z-50 flex w-full items-center border-b bg-background">
    <div class="flex h-(--header-height) w-full items-center gap-2 px-4">
      <Button id="sidebar-16-trigger" data-sidebar="trigger" class="h-8 w-8" variant="ghost" size="icon">
        <Icon name="panel-left" />
      </Button>
      <Separator orientation="vertical" class="mr-2 data-vertical:h-4 data-vertical:self-center" />
      <Breadcrumb class="hidden sm:block">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Build Your Application</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Data Fetching</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      {/* Sciter: shadcn has w-full sm:ml-auto sm:w-auto. Next to the breadcrumb, a spring (ml-auto / flex-1) in this row makes the window grow, and in a flex row w-full (width: *) outranks sm:w-*, so below sm it is max-sm:w-full and from sm up the form is pinned to the right of the (relative) provider instead */}
      <SearchForm class="max-sm:w-full sm:absolute sm:top-3 sm:right-4 sm:w-56" />
    </div>
  </header>;
}
