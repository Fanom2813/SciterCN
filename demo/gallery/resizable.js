import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "../components/ui/resizable.js";

export default [
  { title: "Demo", render: () => <ResizablePanelGroup orientation="horizontal" class="max-w-sm rounded-lg border" id="ex-resizable">
    <ResizablePanel defaultSize="50%"><div class="flex h-[200px] items-center justify-center p-6"><span class="font-semibold">One</span></div></ResizablePanel>
    <ResizableHandle withHandle id="ex-resizable-handle" />
    <ResizablePanel defaultSize="50%">
      <ResizablePanelGroup orientation="vertical">
        <ResizablePanel defaultSize="25%"><div class="flex h-full items-center justify-center p-6"><span class="font-semibold">Two</span></div></ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="75%"><div class="flex h-full items-center justify-center p-6"><span class="font-semibold">Three</span></div></ResizablePanel>
      </ResizablePanelGroup>
    </ResizablePanel>
  </ResizablePanelGroup> },
  { title: "Handle", render: () => <ResizablePanelGroup orientation="horizontal" class="min-h-[200px] max-w-sm rounded-lg border" id="ex-resizable-sidebar">
    <ResizablePanel defaultSize="25%"><div class="flex h-full items-center justify-center p-6"><span class="font-semibold">Sidebar</span></div></ResizablePanel>
    <ResizableHandle withHandle />
    <ResizablePanel defaultSize="75%"><div class="flex h-full items-center justify-center p-6"><span class="font-semibold">Content</span></div></ResizablePanel>
  </ResizablePanelGroup> },
  { title: "Vertical", render: () => <ResizablePanelGroup orientation="vertical" class="min-h-[200px] max-w-sm rounded-lg border">
    <ResizablePanel defaultSize="25%"><div class="flex h-full items-center justify-center p-6"><span class="font-semibold">Header</span></div></ResizablePanel>
    <ResizableHandle />
    <ResizablePanel defaultSize="75%"><div class="flex h-full items-center justify-center p-6"><span class="font-semibold">Content</span></div></ResizablePanel>
  </ResizablePanelGroup> },
];
