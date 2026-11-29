import { Icon } from "../lib/icons.js";
import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink, navigationMenuTriggerStyle } from "../components/ui/navigation-menu.js";

const components = [
  { title: "Alert Dialog", href: "#alert-dialog", description: "A modal dialog that interrupts the user with important content and expects a response." },
  { title: "Hover Card", href: "#hover-card", description: "For sighted users to preview content available behind a link." },
  { title: "Progress", href: "#progress", description: "Displays an indicator showing the completion progress of a task, typically displayed as a progress bar." },
  { title: "Scroll-area", href: "#scroll-area", description: "Visually or semantically separates content." },
  { title: "Tabs", href: "#tabs", description: "A set of layered sections of content—known as tab panels—that are displayed one at a time." },
  { title: "Tooltip", href: "#tooltip", description: "A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it." },
];

function ListItem({ title, href }, kids) {
  return <li>
    <NavigationMenuLink href={href}>
      <div class="flex flex-col gap-1 text-sm">
        <div class="leading-none font-medium">{title}</div>
        <div class="line-clamp-2 text-muted-foreground">{kids}</div>
      </div>
    </NavigationMenuLink>
  </li>;
}

const gettingStartedItems = (cls) => <ul class={cls}>
  <ListItem href="#docs" title="Introduction">Re-usable components built with Tailwind CSS.</ListItem>
  <ListItem href="#installation" title="Installation">How to install dependencies and structure your app.</ListItem>
  <ListItem href="#typography" title="Typography">Styles for headings, paragraphs, lists...etc</ListItem>
</ul>;
const gettingStarted = gettingStartedItems("w-96");

export default [
  { title: "Demo", render: () => <NavigationMenu>
    <NavigationMenuList class="flex-wrap">
      <NavigationMenuItem>
        <NavigationMenuTrigger id="ex-nav-getting-started">Getting started</NavigationMenuTrigger>
        <NavigationMenuContent>{gettingStarted}</NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuTrigger id="ex-nav-components">Components</NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul class="grid w-[500px] grid-cols-2 gap-2">
            {components.map((c) => <ListItem title={c.title} href={c.href}>{c.description}</ListItem>)}
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuTrigger id="ex-nav-icon">With Icon</NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul class="grid w-[200px]">
            <li>
              <NavigationMenuLink href="#" class="flex-row items-center gap-2"><Icon name="circle-alert" />Backlog</NavigationMenuLink>
              <NavigationMenuLink href="#" class="flex-row items-center gap-2"><Icon name="circle-dashed" />To Do</NavigationMenuLink>
              <NavigationMenuLink href="#" class="flex-row items-center gap-2"><Icon name="circle-check" />Done</NavigationMenuLink>
            </li>
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuLink href="#docs" class={navigationMenuTriggerStyle()} id="ex-nav-docs">Docs</NavigationMenuLink>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu> },
  { title: "Content (inline)", render: () => <div class="flex flex-wrap items-start gap-4">
    <NavigationMenuContent class="w-full max-w-96">{gettingStartedItems("w-full")}</NavigationMenuContent>
    <div class="flex gap-1">
      <NavigationMenuTrigger data-popup-open="" data-state="open">Open trigger</NavigationMenuTrigger>
    </div>
  </div> },
];
