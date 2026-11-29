import { Switch } from "../components/ui/switch.js";
import { Label } from "../components/ui/label.js";
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from "../components/ui/field.js";

export default [
  { title: "Default", render: () => <div class="flex items-center gap-2">
    <Switch id="airplane-mode" />
    <Label for="airplane-mode">Airplane Mode</Label>
  </div> },
  { title: "With description (choice card)", render: () => <div class="w-full max-w-md">
    <FieldLabel for="switch-focus-mode">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldTitle>Share across devices</FieldTitle>
          <FieldDescription>Focus is shared across devices, and turns off when you leave the app.</FieldDescription>
        </FieldContent>
        <Switch id="switch-focus-mode" />
      </Field>
    </FieldLabel>
  </div> },
  { title: "Disabled / sizes / invalid", render: () => <div class="flex flex-col gap-4">
    <div class="flex items-center gap-2"><Switch id="switch-disabled-unchecked" disabled /><Label for="switch-disabled-unchecked">Disabled (Unchecked)</Label></div>
    <div class="flex items-center gap-2"><Switch id="switch-disabled-checked" defaultChecked disabled /><Label for="switch-disabled-checked">Disabled (Checked)</Label></div>
    <div class="flex items-center gap-2"><Switch id="switch-size-sm" size="sm" /><Label for="switch-size-sm">Small</Label></div>
    <div class="flex items-center gap-2"><Switch id="switch-size-default" defaultChecked /><Label for="switch-size-default">Default</Label></div>
    <div class="flex items-center gap-2"><Switch id="switch-invalid" aria-invalid="true" /><Label for="switch-invalid">Invalid</Label></div>
  </div> },
];
