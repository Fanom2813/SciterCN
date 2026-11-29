import { Toaster, toast } from "../components/ui/toast.js";
import { Button } from "../components/ui/button.js";

function showAction() {
  const id = toast.add({
    title: "Event created",
    description: "You can undo this action.",
    actionProps: { children: "Undo", onClick() { toast.close(id); toast.add({ description: "Event creation undone." }); } },
  });
}

export default [
  { title: "Basic", render: () => <div><Toaster />
    <Button id="toast-basic" variant="outline" class="w-fit" onClick={() => toast.add({ title: "Event created", description: "Sunday, December 3 at 9:00 AM" })}>Show Toast</Button></div> },
  { title: "With Action", render: () => <Button id="toast-action" variant="outline" class="w-fit" onClick={showAction}>Show Toast</Button> },
  { title: "Promise", render: () => <Button id="toast-promise" variant="outline" class="w-fit" onClick={() => toast.promise(
    new Promise((resolve) => setTimeout(() => resolve({ name: "Event" }), 2000)),
    { loading: "Creating event…", success: (data) => `${data.name} created.`, error: "Could not create event." })}>Create Event</Button> },
  { title: "Types", render: () => <div class="flex flex-wrap gap-2">
    {["success", "info", "warning", "error"].map((type) => <Button id={"toast-" + type} variant="outline" onClick={() => toast.add({ type, title: type[0].toUpperCase() + type.slice(1), description: `A ${type} toast.` })}>{type}</Button>)}
  </div> },
];
