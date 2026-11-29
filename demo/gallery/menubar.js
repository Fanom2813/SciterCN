import {
  Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarGroup, MenubarItem, MenubarShortcut, MenubarSeparator,
  MenubarSub, MenubarSubTrigger, MenubarSubContent, MenubarCheckboxItem, MenubarRadioGroup, MenubarRadioItem, MenubarLabel,
} from "../components/ui/menubar.js";

class Demo extends Element {
  bookmarks = false; urls = true; profile = "benoit"; last = "";
  render() {
    const set = (k, v) => { this[k] = v; this.componentUpdate(); };
    return <div class="flex flex-col gap-2">
      <Menubar class="w-72" id="ex-menubar">
        <MenubarMenu>
          <MenubarTrigger id="ex-menubar-file">File</MenubarTrigger>
          <MenubarContent>
            <MenubarGroup>
              <MenubarItem onSelect={() => set("last", "New Tab")}>New Tab <MenubarShortcut>⌘T</MenubarShortcut></MenubarItem>
              <MenubarItem onSelect={() => set("last", "New Window")}>New Window <MenubarShortcut>⌘N</MenubarShortcut></MenubarItem>
              <MenubarItem disabled>New Incognito Window</MenubarItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarSub>
                <MenubarSubTrigger>Share</MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarGroup>
                    <MenubarItem onSelect={() => set("last", "Email link")}>Email link</MenubarItem>
                    <MenubarItem>Messages</MenubarItem>
                    <MenubarItem>Notes</MenubarItem>
                  </MenubarGroup>
                </MenubarSubContent>
              </MenubarSub>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup><MenubarItem>Print... <MenubarShortcut>⌘P</MenubarShortcut></MenubarItem></MenubarGroup>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger id="ex-menubar-edit">Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarGroup>
              <MenubarItem>Undo <MenubarShortcut>⌘Z</MenubarShortcut></MenubarItem>
              <MenubarItem>Redo <MenubarShortcut>⇧⌘Z</MenubarShortcut></MenubarItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarSub>
                <MenubarSubTrigger>Find</MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarGroup><MenubarItem>Search the web</MenubarItem></MenubarGroup>
                  <MenubarSeparator />
                  <MenubarGroup><MenubarItem>Find...</MenubarItem><MenubarItem>Find Next</MenubarItem><MenubarItem>Find Previous</MenubarItem></MenubarGroup>
                </MenubarSubContent>
              </MenubarSub>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup><MenubarItem>Cut</MenubarItem><MenubarItem>Copy</MenubarItem><MenubarItem>Paste</MenubarItem></MenubarGroup>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger id="ex-menubar-view">View</MenubarTrigger>
          <MenubarContent class="w-44">
            <MenubarGroup>
              <MenubarCheckboxItem checked={this.bookmarks} onCheckedChange={(v) => set("bookmarks", v)}>Bookmarks Bar</MenubarCheckboxItem>
              <MenubarCheckboxItem checked={this.urls} onCheckedChange={(v) => set("urls", v)}>Full URLs</MenubarCheckboxItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarItem inset>Reload <MenubarShortcut>⌘R</MenubarShortcut></MenubarItem>
              <MenubarItem disabled inset>Force Reload <MenubarShortcut>⇧⌘R</MenubarShortcut></MenubarItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup><MenubarItem inset>Toggle Fullscreen</MenubarItem></MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup><MenubarItem inset>Hide Sidebar</MenubarItem></MenubarGroup>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger id="ex-menubar-profiles">Profiles</MenubarTrigger>
          <MenubarContent>
            <MenubarRadioGroup value={this.profile} onValueChange={(v) => set("profile", v)}>
              <MenubarRadioItem value="andy">Andy</MenubarRadioItem>
              <MenubarRadioItem value="benoit">Benoit</MenubarRadioItem>
              <MenubarRadioItem value="Luis">Luis</MenubarRadioItem>
            </MenubarRadioGroup>
            <MenubarSeparator />
            <MenubarGroup><MenubarItem inset>Edit...</MenubarItem></MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup><MenubarItem inset>Add Profile...</MenubarItem></MenubarGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <div class="text-xs text-muted-foreground" id="ex-menubar-state">last: {this.last || "-"} · bookmarks: {String(this.bookmarks)} · urls: {String(this.urls)} · profile: {this.profile}</div>
    </div>;
  }
}

export default [
  { title: "Demo", render: () => <Demo /> },
  { title: "Content (inline)", render: () => <MenubarContent inline class="w-48">
    <MenubarCheckboxItem>Bookmarks Bar</MenubarCheckboxItem>
    <MenubarCheckboxItem checked={true}>Full URLs</MenubarCheckboxItem>
    <MenubarSeparator />
    <MenubarItem inset data-highlighted>Reload <MenubarShortcut>⌘R</MenubarShortcut></MenubarItem>
    <MenubarItem disabled inset>Force Reload <MenubarShortcut>⇧⌘R</MenubarShortcut></MenubarItem>
    <MenubarSubTrigger inset>Share</MenubarSubTrigger>
    <MenubarSeparator />
    <MenubarLabel inset>Profiles</MenubarLabel>
    <MenubarRadioItem checked={true}>Benoit</MenubarRadioItem>
    <MenubarRadioItem>Luis</MenubarRadioItem>
    <MenubarItem variant="destructive" inset>Delete</MenubarItem>
  </MenubarContent> },
];
