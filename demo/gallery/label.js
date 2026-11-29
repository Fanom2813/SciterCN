import { Label } from "../components/ui/label.js";
import { Checkbox } from "../components/ui/checkbox.js";

export default [{ title: "Label", render: () => <div class="flex items-center gap-2"><Checkbox id="lbl-terms" /><Label for="lbl-terms">Accept terms and conditions</Label></div> }];
