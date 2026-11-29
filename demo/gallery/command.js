import { Icon } from "../lib/icons.js";
import { Button } from "../components/ui/button.js";
import { Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandSeparator, CommandShortcut } from "../components/ui/command.js";

const items = (disabledCalc) => <>
  <CommandEmpty>No results found.</CommandEmpty>
  <CommandGroup heading="Suggestions">
    <CommandItem><Icon name="calendar" /><span>Calendar</span></CommandItem>
    <CommandItem><Icon name="face-slightly-smiling" /><span>Search Emoji</span></CommandItem>
    <CommandItem disabled={disabledCalc}><Icon name="calculator" /><span>Calculator</span></CommandItem>
  </CommandGroup>
  <CommandSeparator />
  <CommandGroup heading="Settings">
    <CommandItem><Icon name="user" /><span>Profile</span><CommandShortcut>⌘P</CommandShortcut></CommandItem>
    <CommandItem><Icon name="credit-card" /><span>Billing</span><CommandShortcut>⌘B</CommandShortcut></CommandItem>
    <CommandItem><Icon name="settings" /><span>Settings</span><CommandShortcut>⌘S</CommandShortcut></CommandItem>
  </CommandGroup>
</>;

class DialogDemo extends Element {
  open = false;
  componentDidMount() {
    // ⌘J / Ctrl+J toggles the palette
    document.on("keydown", (e) => { if (e.code === "KeyJ" && (e.metaKey || e.ctrlKey)) { this.open = !this.open; this.componentUpdate(); return true; } });
  }
  render() {
    const set = (v) => { this.open = v; this.componentUpdate(); };
    return <div class="flex items-center gap-4">
      <p class="text-sm text-muted-foreground">Press <kbd class="pointer-events-none inline-flex h-5 items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100 select-none"><span class="text-xs">⌘</span>J</kbd></p>
      <Button variant="outline" id="ex-command-dialog" onClick={() => set(true)}>Open Menu</Button>
      <CommandDialog open={this.open} onOpenChange={set}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>{items(false)}</CommandList>
      </CommandDialog>
    </div>;
  }
}

class Picked extends Element {
  value = "";
  render() {
    const pick = (v) => { this.value = v; this.componentUpdate(); };
    return <div class="flex flex-col gap-2">
      <Command class="max-w-sm rounded-lg border" id="ex-command-checked">
        <CommandInput placeholder="Pick a framework..." />
        <CommandList>
          <CommandEmpty>No framework found.</CommandEmpty>
          <CommandGroup heading="Frameworks">
            {["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"].map((f) => <CommandItem checked={this.value === f} onSelect={pick} keywords={f === "Next.js" ? ["react", "vercel"] : undefined}>{f}</CommandItem>)}
          </CommandGroup>
        </CommandList>
      </Command>
      <div class="text-xs text-muted-foreground" id="ex-command-picked">Picked: {this.value || "nothing"}</div>
    </div>;
  }
}

export default [
  { title: "Demo", render: () => <Command class="max-w-sm rounded-lg border" id="ex-command">
    <CommandInput placeholder="Type a command or search..." id="ex-command-input" />
    <CommandList>{items(true)}</CommandList>
  </Command> },
  { title: "Dialog", render: () => <DialogDemo /> },
  { title: "Checked items, keywords (try 'react')", render: () => <Picked /> },
];
