import { Checkbox } from "../components/ui/checkbox.js";
import { Label } from "../components/ui/label.js";

export default [
  { title: "Checkbox", render: () => <div class="flex flex-col gap-4">
    <div class="flex items-center gap-3"><Checkbox id="cb-terms" /><Label for="cb-terms">Accept terms and conditions</Label></div>
    <div class="flex items-start gap-3"><Checkbox id="cb-terms-2" defaultChecked />
      <div class="grid gap-2"><Label for="cb-terms-2">Accept terms and conditions</Label><p class="text-muted-foreground text-sm">By clicking this checkbox, you agree to the terms and conditions.</p></div></div>
    <div class="flex items-center gap-3"><Checkbox id="cb-disabled" disabled /><Label for="cb-disabled">Enable notifications</Label></div>
    <div class="flex items-center gap-3"><Checkbox id="cb-mixed" checked="indeterminate" /><Label for="cb-mixed">Indeterminate</Label></div>
  </div> },
];
