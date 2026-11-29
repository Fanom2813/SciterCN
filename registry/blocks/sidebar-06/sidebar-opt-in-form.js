import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.js";
import { SidebarInput } from "@/components/ui/sidebar.js";

// Sciter has no editable type="email" input: type="text" is used instead.
export function SidebarOptInForm() {
  return <Card class="gap-2 py-4 shadow-none">
    <CardHeader class="px-4">
      <CardTitle class="text-sm">Subscribe to our newsletter</CardTitle>
      <CardDescription>Opt-in to receive updates and news about the sidebar.</CardDescription>
    </CardHeader>
    <CardContent class="px-4">
      <form>
        <div class="grid gap-2.5">
          <SidebarInput type="text" placeholder="Email" />
          <Button class="w-full bg-sidebar-primary text-sidebar-primary-foreground shadow-none">Subscribe</Button>
        </div>
      </form>
    </CardContent>
  </Card>;
}
