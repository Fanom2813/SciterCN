// SciterCN demo: the whole port in one Sciter app. Agent chat (generative UI), a json-render
// playground, every component's examples, blocks, charts and live theming.
// Built by `bun tools/build-demo.mjs` (which runs the sciter-cn CLI on this folder).
import {
  SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarGroupContent,
  SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarMenuBadge, SidebarInset, SidebarTrigger, SidebarFooter, SidebarRail, SidebarInput,
} from "./components/ui/sidebar.js";
import { Separator } from "./components/ui/separator.js";
import { Button } from "./components/ui/button.js";
import { Toaster } from "./components/ui/sonner.js";
import { Icon } from "./lib/icons.js";
import { followSystemTheme, setDark, isDark } from "./lib/theme.js";
import { PAGES } from "./gallery/index.js";
import { ThemeCustomizer } from "./app/theme-customizer.js";
import { ChatPage } from "./app/chat.js";
import { PlaygroundPage } from "./app/playground.js";
import { GalleryPage } from "./app/gallery.js";
import { OverviewPage } from "./app/overview.js";
import { ThemingPage } from "./app/theming.js";

followSystemTheme();

const NAV = [
  { group: "Agent UI", items: [{ id: "chat", title: "Chat", icon: <Icon name="message-circle" /> }, { id: "playground", title: "Spec playground", icon: <Icon name="braces" /> }] },
  { group: "Get started", items: [{ id: "overview", title: "Overview", icon: <Icon name="house" /> }, { id: "theming", title: "Themes & styles", icon: <Icon name="palette" /> }] },
];
const byType = (t) => PAGES.filter((p) => p.type === t);
const EXTRA = { chat: "AI chat (all chat components)", chart: "Charts", "charts-area": "Area charts", "charts-bar": "Bar charts", "charts-line": "Line charts", "charts-pie": "Pie charts", "charts-radar": "Radar charts", "charts-radial": "Radial charts", "charts-tooltip": "Tooltips" };

class App extends Element {
  route = "chat";
  filter = "";
  this() {}
  // (a stale handler from a replaced subtree can call this on a deleted element: ignore it)
  go(route) { if (route !== this.route) try { this.componentUpdate({ route }); } catch {} }
  page() {
    const r = this.route;
    if (r === "chat") return <ChatPage />;
    if (r === "playground") return <PlaygroundPage />;
    if (r === "overview") return <OverviewPage go={(x) => this.go(x)} />;
    if (r === "theming") return <ThemingPage />;
    const page = PAGES.find((p) => p.name === r.slice(2));
    return page ? <GalleryPage key={page.name} page={page} /> : <OverviewPage go={(x) => this.go(x)} />;
  }
  title() {
    const r = this.route;
    for (const g of NAV) for (const i of g.items) if (i.id === r) return [g.group, i.title];
    const page = PAGES.find((p) => p.name === r.slice(2));
    return page ? [page.type === "ui" ? "Components" : page.type === "block" ? "Blocks" : "Examples", EXTRA[page.name] || page.title] : ["", ""];
  }
  render() {
    const f = this.filter.toLowerCase();
    const match = (p) => !f || p.name.includes(f) || p.title.toLowerCase().includes(f);
    const groups = [
      { label: `Components (${byType("ui").length})`, list: byType("ui").filter(match) },
      { label: `Blocks (${byType("block").length})`, list: byType("block").filter(match) },
      { label: "Charts (70)", list: PAGES.filter((p) => p.name.startsWith("charts-")).filter(match) },
      { label: "Examples", list: PAGES.filter((p) => (p.type === "example" || p.type === "chart") && !p.name.startsWith("charts-")).filter(match) },
    ];
    const [section, title] = this.title();
    // A class component's render root must be a plain element (a component root would make two
    // class components claim the same DOM element).
    return <div class="h-screen"><SidebarProvider id="app" class="h-screen">
      <Sidebar id="app-sidebar" collapsible="icon">
        <SidebarHeader>
          <SidebarMenu><SidebarMenuItem>
            <SidebarMenuButton size="lg" onClick={() => this.go("overview")}>
              <div class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground"><Icon name="layers" class="size-4" /></div>
              <div class="grid flex-1 text-left text-sm leading-tight"><span class="truncate font-semibold">SciterCN</span><span class="truncate text-xs text-muted-foreground">shadcn/ui for Sciter</span></div>
            </SidebarMenuButton>
          </SidebarMenuItem></SidebarMenu>
          <SidebarInput id="nav-filter" class="group-data-[collapsible=icon]:hidden" placeholder="Search components…" state-value={this.filter} onInput={(e) => this.componentUpdate({ filter: e.target.value })} />
        </SidebarHeader>
        <SidebarContent>
          {NAV.map((g) => <SidebarGroup key={g.group}>
            <SidebarGroupLabel>{g.group}</SidebarGroupLabel>
            <SidebarGroupContent><SidebarMenu>
              {g.items.map((i) => <SidebarMenuItem key={i.id}><SidebarMenuButton id={"nav-" + i.id} tooltip={i.title} isActive={this.route === i.id ? true : undefined} onClick={() => this.go(i.id)}>{i.icon}<span>{i.title}</span></SidebarMenuButton></SidebarMenuItem>)}
            </SidebarMenu></SidebarGroupContent>
          </SidebarGroup>)}
          {groups.filter((g) => g.list.length).map((g) => <SidebarGroup key={g.label} class="group-data-[collapsible=icon]:hidden" /* text-only items: hidden in icon mode */>
            <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
            <SidebarGroupContent><SidebarMenu>
              {g.list.map((p) => <SidebarMenuItem key={p.name}>
                <SidebarMenuButton size="sm" id={"nav-c-" + p.name} isActive={this.route === "c/" + p.name ? true : undefined} onClick={() => this.go("c/" + p.name)}><span>{EXTRA[p.name] || p.title}</span></SidebarMenuButton>
                {p.status === "partial" ? <SidebarMenuBadge title={p.notes}>·</SidebarMenuBadge> : null}
              </SidebarMenuItem>)}
            </SidebarMenu></SidebarGroupContent>
          </SidebarGroup>)}
        </SidebarContent>
        <SidebarFooter>
          <div class="px-2 pb-1 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">{PAGES.length} pages · built with sciter-cn</div>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset class="flex flex-col h-screen min-h-0">
        <header class="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger id="sidebar-trigger" />
          <Separator orientation="vertical" class="mr-2 h-4" />
          <span class="text-sm text-muted-foreground max-sm:hidden">{section}</span>
          {section ? <Icon name="chevron-right" class="size-3.5 text-muted-foreground max-sm:hidden" /> : null}
          <span class="text-sm font-medium truncate">{title}</span>
          <div class="flex-1" />
          <ThemeCustomizer />
          <Button id="toggle-dark" variant="ghost" size="icon" aria-label="Toggle dark mode" onClick={() => { setDark(!isDark()); this.componentUpdate(); }}>
            {isDark() ? <Icon name="sun" /> : <Icon name="moon" />}
          </Button>
        </header>
        <div class="flex-1 min-h-0 flex flex-col" key={this.route}>{this.page()}</div>
      </SidebarInset>
    </SidebarProvider></div>;
  }
}

// The toaster is fixed-positioned; keep it outside the sidebar's flex row.
document.body.content([<App />, <Toaster position="bottom-right" />]);
