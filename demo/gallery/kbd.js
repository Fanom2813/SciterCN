import { Kbd, KbdGroup } from "../components/ui/kbd.js";
import { Button } from "../components/ui/button.js";

export default [
  { title: "Demo", render: () => <div class="flex flex-col items-center gap-4">
    <KbdGroup><Kbd>⌘</Kbd><Kbd>⇧</Kbd><Kbd>⌥</Kbd><Kbd>⌃</Kbd></KbdGroup>
    <KbdGroup><Kbd>Ctrl</Kbd><span>+</span><Kbd>B</Kbd></KbdGroup>
  </div> },
  { title: "Group", render: () => <p class="text-sm text-muted-foreground">Use <KbdGroup><Kbd>Ctrl + B</Kbd><Kbd>Ctrl + K</Kbd></KbdGroup> to open the command palette</p> },
  { title: "Button", render: () => <Button variant="outline">Accept <Kbd data-icon="inline-end" class="translate-x-0.5">⏎</Kbd></Button> },
];
