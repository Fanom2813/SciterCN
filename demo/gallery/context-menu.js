import {
  ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuGroup, ContextMenuItem, ContextMenuShortcut, ContextMenuSub,
  ContextMenuSubTrigger, ContextMenuSubContent, ContextMenuSeparator, ContextMenuCheckboxItem, ContextMenuRadioGroup,
  ContextMenuRadioItem, ContextMenuLabel,
} from "../components/ui/context-menu.js";

class Demo extends Element {
  bookmarks = true; urls = false; person = "pedro"; last = "";
  render() {
    const set = (k, v) => { this[k] = v; this.componentUpdate(); };
    return <div class="flex flex-col gap-2">
      <ContextMenu>
        <ContextMenuTrigger id="ex-context-menu" class="flex h-36 w-full max-w-xs items-center justify-center rounded-xl border border-dashed text-sm">Right click here</ContextMenuTrigger>
        <ContextMenuContent class="w-48">
          <ContextMenuGroup>
            <ContextMenuItem onSelect={() => set("last", "Back")}>Back<ContextMenuShortcut>⌘[</ContextMenuShortcut></ContextMenuItem>
            <ContextMenuItem disabled>Forward<ContextMenuShortcut>⌘]</ContextMenuShortcut></ContextMenuItem>
            <ContextMenuItem onSelect={() => set("last", "Reload")}>Reload<ContextMenuShortcut>⌘R</ContextMenuShortcut></ContextMenuItem>
            <ContextMenuSub>
              <ContextMenuSubTrigger>More Tools</ContextMenuSubTrigger>
              <ContextMenuSubContent class="w-44">
                <ContextMenuGroup>
                  <ContextMenuItem>Save Page...</ContextMenuItem>
                  <ContextMenuItem>Create Shortcut...</ContextMenuItem>
                  <ContextMenuItem>Name Window...</ContextMenuItem>
                </ContextMenuGroup>
                <ContextMenuSeparator />
                <ContextMenuGroup><ContextMenuItem>Developer Tools</ContextMenuItem></ContextMenuGroup>
                <ContextMenuSeparator />
                <ContextMenuGroup><ContextMenuItem variant="destructive">Delete</ContextMenuItem></ContextMenuGroup>
              </ContextMenuSubContent>
            </ContextMenuSub>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuCheckboxItem checked={this.bookmarks} onCheckedChange={(v) => set("bookmarks", v)}>Show Bookmarks</ContextMenuCheckboxItem>
            <ContextMenuCheckboxItem checked={this.urls} onCheckedChange={(v) => set("urls", v)}>Show Full URLs</ContextMenuCheckboxItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuRadioGroup value={this.person} onValueChange={(v) => set("person", v)}>
              <ContextMenuLabel>People</ContextMenuLabel>
              <ContextMenuRadioItem value="pedro">Pedro Duarte</ContextMenuRadioItem>
              <ContextMenuRadioItem value="colm">Colm Tuite</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>
      <div class="text-xs text-muted-foreground" id="ex-context-menu-state">last: {this.last || "-"} · bookmarks: {String(this.bookmarks)} · urls: {String(this.urls)} · person: {this.person}</div>
    </div>;
  }
}

export default [
  { title: "Demo (right click)", render: () => <Demo /> },
  { title: "Content (inline)", render: () => <ContextMenuContent inline class="w-48">
    <ContextMenuItem>Back<ContextMenuShortcut>⌘[</ContextMenuShortcut></ContextMenuItem>
    <ContextMenuItem disabled>Forward<ContextMenuShortcut>⌘]</ContextMenuShortcut></ContextMenuItem>
    <ContextMenuItem data-highlighted>Reload<ContextMenuShortcut>⌘R</ContextMenuShortcut></ContextMenuItem>
    <ContextMenuSubTrigger data-open>More Tools</ContextMenuSubTrigger>
    <ContextMenuSeparator />
    <ContextMenuCheckboxItem checked={true}>Show Bookmarks</ContextMenuCheckboxItem>
    <ContextMenuCheckboxItem>Show Full URLs</ContextMenuCheckboxItem>
    <ContextMenuSeparator />
    <ContextMenuLabel>People</ContextMenuLabel>
    <ContextMenuRadioItem checked={true}>Pedro Duarte</ContextMenuRadioItem>
    <ContextMenuRadioItem>Colm Tuite</ContextMenuRadioItem>
    <ContextMenuSeparator />
    <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
  </ContextMenuContent> },
];
