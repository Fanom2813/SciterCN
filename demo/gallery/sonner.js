import { Toaster, toast } from "../components/ui/sonner.js";
import { Button } from "../components/ui/button.js";

const POSITIONS = ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"];

// One Toaster for the page; this demo also lets you move it and switch rich colours / expand.
class ToasterDemo extends Element {
  position = "bottom-right"; rich = false; expand = false;
  render() {
    return <div class="flex flex-wrap gap-2">
      <Toaster position={this.position} richColors={this.rich} expand={this.expand} closeButton={this.close} />
      {POSITIONS.map((p) => <Button id={"sonner-pos-" + p} variant={p === this.position ? "default" : "outline"} size="sm"
        onClick={() => { this.position = p; this.componentUpdate(); toast("Event has been created", { description: `Position: ${p}` }); }}>{p}</Button>)}
      <Button id="sonner-rich" variant={this.rich ? "default" : "outline"} size="sm" onClick={() => { this.rich = !this.rich; this.componentUpdate(); }}>richColors</Button>
      <Button id="sonner-expand" variant={this.expand ? "default" : "outline"} size="sm" onClick={() => { this.expand = !this.expand; this.componentUpdate(); }}>expand</Button>
      <Button id="sonner-close" variant={this.close ? "default" : "outline"} size="sm" onClick={() => { this.close = !this.close; this.componentUpdate(); }}>closeButton</Button>
    </div>;
  }
}

export default [
  { title: "Toaster (position / options)", render: () => <ToasterDemo /> },
  { title: "Basic", render: () => <Button id="sonner-basic" variant="outline" class="w-fit" onClick={() => toast("Event has been created")}>Show Toast</Button> },
  { title: "With Description", render: () => <Button id="sonner-desc" variant="outline" class="w-fit" onClick={() => toast("Event has been created", { description: "Monday, January 3rd at 6:00pm" })}>Show Toast</Button> },
  { title: "Types", render: () => <div class="flex flex-wrap gap-2">
    <Button id="sonner-default" variant="outline" onClick={() => toast("Event has been created")}>Default</Button>
    <Button id="sonner-success" variant="outline" onClick={() => toast.success("Event has been created")}>Success</Button>
    <Button id="sonner-info" variant="outline" onClick={() => toast.info("Be at the area 10 minutes before the event time")}>Info</Button>
    <Button id="sonner-warning" variant="outline" onClick={() => toast.warning("Event start time cannot be earlier than 8am")}>Warning</Button>
    <Button id="sonner-error" variant="outline" onClick={() => toast.error("Event has not been created")}>Error</Button>
    <Button id="sonner-promise" variant="outline" onClick={() => toast.promise(new Promise((r) => setTimeout(() => r({ name: "Event" }), 2000)), {
      loading: "Loading...", success: (data) => `${data.name} has been created`, error: "Error" })}>Promise</Button>
  </div> },
  { title: "Action", render: () => <Button id="sonner-action" variant="outline" onClick={() => toast("Event has been created", {
    description: "Sunday, December 03, 2023 at 9:00 AM",
    action: { label: "Undo", onClick: () => console.log("Undo") },
  })}>Show Toast</Button> },
  { title: "Action + Cancel", render: () => <Button id="sonner-cancel" variant="outline" onClick={() => toast("Delete this file?", {
    description: "This cannot be undone.", duration: 10000,
    action: { label: "Delete", onClick: () => toast.success("File deleted") }, cancel: { label: "Cancel", onClick: () => {} },
  })}>Action and cancel</Button> },
];
