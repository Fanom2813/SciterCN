import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuGroup, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent } from "../components/ui/dropdown-menu.js";
import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";

const menu = () => <>
  <DropdownMenuLabel>My Account</DropdownMenuLabel>
  <DropdownMenuGroup>
    <DropdownMenuItem><Icon name="user" />Profile<DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut></DropdownMenuItem>
    <DropdownMenuItem><Icon name="credit-card" />Billing<DropdownMenuShortcut>⌘B</DropdownMenuShortcut></DropdownMenuItem>
    <DropdownMenuItem><Icon name="settings" />Settings<DropdownMenuShortcut>⌘S</DropdownMenuShortcut></DropdownMenuItem>
  </DropdownMenuGroup>
  <DropdownMenuSeparator />
  <DropdownMenuCheckboxItem checked>Status Bar</DropdownMenuCheckboxItem>
  <DropdownMenuCheckboxItem>Activity Bar</DropdownMenuCheckboxItem>
  <DropdownMenuSeparator />
  <DropdownMenuRadioGroup value="bottom"><DropdownMenuRadioItem value="top">Top</DropdownMenuRadioItem><DropdownMenuRadioItem value="bottom">Bottom</DropdownMenuRadioItem></DropdownMenuRadioGroup>
  <DropdownMenuSeparator />
  <DropdownMenuSub><DropdownMenuSubTrigger><Icon name="user-plus" />Invite users</DropdownMenuSubTrigger>
    <DropdownMenuSubContent><DropdownMenuItem><Icon name="mail" />Email</DropdownMenuItem><DropdownMenuItem><Icon name="message-square" />Message</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuSub>
  <DropdownMenuSeparator />
  <DropdownMenuItem variant="destructive"><Icon name="log-out" />Log out<DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut></DropdownMenuItem>
</>;

export default [
  { title: "Dropdown menu (native popup, keyboard: arrows, Enter, Esc, →/← submenus)", render: () => <DropdownMenu>
    <DropdownMenuTrigger><Button variant="outline" id="ex-dropdown">Open</Button></DropdownMenuTrigger>
    <DropdownMenuContent class="w-56" align="start">{menu()}</DropdownMenuContent>
  </DropdownMenu> },
  { title: "Content (inline preview)", render: () => <div data-menu-content class="w-56 rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10">{menu()}</div> },
];
