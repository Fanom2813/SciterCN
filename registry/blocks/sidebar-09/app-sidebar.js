import { cn, takeClass } from "@/lib/utils.js";
import { NavUser } from "./nav-user.js";
import { Label } from "@/components/ui/label.js";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarInput, SidebarMenu,
  SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar.js";
import { Switch } from "@/components/ui/switch.js";
import { Icon } from "@/lib/icons.js";

// This is sample data
const data = {
  user: { name: "shadcn", email: "m@example.com", avatar: "/avatars/shadcn.jpg" },
  navMain: [
    { title: "Inbox", url: "#", icon: <Icon name="inbox" />, isActive: true },
    { title: "Drafts", url: "#", icon: <Icon name="file" />, isActive: false },
    { title: "Sent", url: "#", icon: <Icon name="send" />, isActive: false },
    { title: "Junk", url: "#", icon: <Icon name="archive-x" />, isActive: false },
    { title: "Trash", url: "#", icon: <Icon name="trash-2" />, isActive: false },
  ],
  mails: [
    { name: "William Smith", email: "williamsmith@example.com", subject: "Meeting Tomorrow", date: "09:34 AM", teaser: "Hi team, just a reminder about our meeting tomorrow at 10 AM.\nPlease come prepared with your project updates." },
    { name: "Alice Smith", email: "alicesmith@example.com", subject: "Re: Project Update", date: "Yesterday", teaser: "Thanks for the update. The progress looks great so far.\nLet's schedule a call to discuss the next steps." },
    { name: "Bob Johnson", email: "bobjohnson@example.com", subject: "Weekend Plans", date: "2 days ago", teaser: "Hey everyone! I'm thinking of organizing a team outing this weekend.\nWould you be interested in a hiking trip or a beach day?" },
    { name: "Emily Davis", email: "emilydavis@example.com", subject: "Re: Question about Budget", date: "2 days ago", teaser: "I've reviewed the budget numbers you sent over.\nCan we set up a quick call to discuss some potential adjustments?" },
    { name: "Michael Wilson", email: "michaelwilson@example.com", subject: "Important Announcement", date: "1 week ago", teaser: "Please join us for an all-hands meeting this Friday at 3 PM.\nWe have some exciting news to share about the company's future." },
    { name: "Sarah Brown", email: "sarahbrown@example.com", subject: "Re: Feedback on Proposal", date: "1 week ago", teaser: "Thank you for sending over the proposal. I've reviewed it and have some thoughts.\nCould we schedule a meeting to discuss my feedback in detail?" },
    { name: "David Lee", email: "davidlee@example.com", subject: "New Project Idea", date: "1 week ago", teaser: "I've been brainstorming and came up with an interesting project concept.\nDo you have time this week to discuss its potential impact and feasibility?" },
    { name: "Olivia Wilson", email: "oliviawilson@example.com", subject: "Vacation Plans", date: "1 week ago", teaser: "Just a heads up that I'll be taking a two-week vacation next month.\nI'll make sure all my projects are up to date before I leave." },
    { name: "James Martin", email: "jamesmartin@example.com", subject: "Re: Conference Registration", date: "1 week ago", teaser: "I've completed the registration for the upcoming tech conference.\nLet me know if you need any additional information from my end." },
    { name: "Sophia White", email: "sophiawhite@example.com", subject: "Team Dinner", date: "1 week ago", teaser: "To celebrate our recent project success, I'd like to organize a team dinner.\nAre you available next Friday evening? Please let me know your preferences." },
  ],
};

// Note: state shows the active item (IRL use the router). Sciter: a class component replaces useState;
// useSidebar(element) replaces the hook. The outer container is absolute (not fixed) so the page fills its container.
export class AppSidebar extends Element {
  activeItem = data.navMain[0];
  mails = data.mails;
  this(props) { takeClass(this, props); this.props = props; }
  select(item) {
    this.activeItem = item;
    const mail = [...data.mails].sort(() => Math.random() - 0.5);
    this.mails = mail.slice(0, Math.max(5, Math.floor(Math.random() * 10) + 1));
    this.componentUpdate();
    try { useSidebar(this).setOpen(true); } catch {}
  }
  render() {
    const activeItem = this.activeItem;
    // Sciter: a class component needs its own root; this flex box only wraps the sidebar (gap + absolute container).
    return <div class="flex">
      <Sidebar collapsible="icon" class={cn("overflow-hidden *:data-[sidebar=sidebar]:flex-row", "absolute h-full")}>
        {/* This is the first sidebar: not collapsible, as wide as the icon rail. */}
        <Sidebar collapsible="none" class="w-[calc(var(--sidebar-width-icon)+1px)]! border-r md:flex-col">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" class="md:h-8 md:p-0" asChild>
                  <a href="#">
                    <div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                      <Icon name="terminal" class="size-4" />
                    </div>
                    <div class="grid flex-1 text-left text-sm leading-tight">
                      <span class="truncate font-medium">Acme Inc</span>
                      <span class="truncate text-xs">Enterprise</span>
                    </div>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent class="px-1.5 md:px-0">
                <SidebarMenu>
                  {data.navMain.map((item) => <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton id={"sidebar-09-nav-" + item.title.toLowerCase()} tooltip={{ children: item.title, hidden: false }}
                      onClick={() => this.select(item)} isActive={activeItem?.title === item.title} class="px-2.5 md:px-2">
                      {item.icon}
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>)}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <NavUser user={data.user} />
          </SidebarFooter>
        </Sidebar>
        {/* This is the second sidebar: not collapsible, fills the remaining space. */}
        <Sidebar collapsible="none" class="hidden flex-1 md:flex md:flex-col w-[*]">
          <SidebarHeader class="gap-3.5 border-b p-4">
            <div class="flex w-full items-center justify-between">
              <div class="text-base font-medium text-foreground">{activeItem?.title}</div>
              <Label class="flex items-center gap-2 text-sm">
                <span>Unreads</span>
                <Switch class="shadow-none" />
              </Label>
            </div>
            <SidebarInput placeholder="Type to search..." />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup class="px-0">
              <SidebarGroupContent>
                {this.mails.map((mail) => <a href="#" key={mail.email}
                  class="flex flex-col items-start gap-2 border-b p-4 text-sm leading-tight whitespace-nowrap last:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                  <div class="flex w-full items-center gap-2">
                    <span>{mail.name}</span>{" "}
                    <span class="ml-auto text-xs">{mail.date}</span>
                  </div>
                  <span class="font-medium">{mail.subject}</span>
                  <span class="line-clamp-2 w-[260px] text-xs whitespace-break-spaces whitespace-pre-line max-h-8 overflow-hidden">{mail.teaser}</span>
                </a>)}
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </Sidebar>
    </div>;
  }
}
