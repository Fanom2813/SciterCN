import { Textarea } from "../components/ui/textarea.js";
import { Label } from "../components/ui/label.js";
import { Button } from "../components/ui/button.js";
import { Field, FieldDescription, FieldLabel } from "../components/ui/field.js";

export default [
  { title: "Default", render: () => <Textarea id="textarea-demo" placeholder="Type your message here." class="max-w-sm" /> },
  { title: "Field", render: () => <Field class="max-w-sm">
    <FieldLabel for="textarea-message">Message</FieldLabel>
    <FieldDescription>Enter your message below.</FieldDescription>
    <Textarea id="textarea-message" placeholder="Type your message here." />
  </Field> },
  { title: "Disabled / invalid", render: () => <div class="flex w-full max-w-sm flex-col gap-4">
    <Textarea placeholder="Type your message here." disabled />
    <Textarea placeholder="Type your message here." aria-invalid="true" />
  </div> },
  { title: "With text", render: () => <div class="grid w-full max-w-sm gap-3">
    <Label for="message-2">Your Message</Label>
    <Textarea placeholder="Type your message here." id="message-2" />
    <p class="text-sm text-muted-foreground">Your message will be copied to the support team.</p>
  </div> },
  { title: "With button", render: () => <div class="grid w-full max-w-sm gap-2">
    <Textarea placeholder="Type your message here." />
    <Button>Send message</Button>
  </div> },
];
