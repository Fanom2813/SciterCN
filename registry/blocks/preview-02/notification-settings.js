import { takeClass } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Checkbox } from "@/components/ui/checkbox.js";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field.js";

const NOTIFICATIONS = [
  { id: "transactions", label: "Transaction alerts", description: "Deposits, withdrawals, and transfers.", defaultChecked: true },
  { id: "security", label: "Security alerts", description: "Login attempts and account changes.", defaultChecked: true },
  { id: "goals", label: "Goal milestones", description: "Updates at 25%, 50%, 75%, and 100%.", defaultChecked: false },
  { id: "market", label: "Market updates", description: "Daily portfolio summary and price alerts.", defaultChecked: false },
];

// shadcn's Base UI `indeterminate` prop → SciterCN's checked="indeterminate".
export class NotificationSettings extends Element {
  checked = Object.fromEntries(NOTIFICATIONS.map((n) => [n.id, n.defaultChecked]));
  this(props = {}) { takeClass(this, props); this.props = props; }
  handleSelectAll(value) { this.checked = Object.fromEntries(NOTIFICATIONS.map((n) => [n.id, value])); this.componentUpdate(); }
  handleToggle(id, value) { this.checked = { ...this.checked, [id]: value }; this.componentUpdate(); }
  render() {
    const checked = this.checked;
    const allChecked = NOTIFICATIONS.every((n) => checked[n.id]);
    const someChecked = NOTIFICATIONS.some((n) => checked[n.id]) && !allChecked;
    return <div class={this.userClass}>
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Choose what you want to be notified about.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field orientation="horizontal">
              <Checkbox id="notify-all" checked={someChecked ? "indeterminate" : allChecked} onCheckedChange={(v) => this.handleSelectAll(v === true)} />
              <FieldContent>
                <FieldLabel for="notify-all">Select all</FieldLabel>
              </FieldContent>
            </Field>
            {NOTIFICATIONS.map((n) => <Field orientation="horizontal">
              <Checkbox id={`notify-${n.id}`} checked={checked[n.id]} onCheckedChange={(v) => this.handleToggle(n.id, v === true)} />
              <FieldContent>
                <FieldLabel for={`notify-${n.id}`}>{n.label}</FieldLabel>
                <FieldDescription>{n.description}</FieldDescription>
              </FieldContent>
            </Field>)}
          </FieldGroup>
        </CardContent>
        <CardFooter>
          <Button class="w-full">Save Preferences</Button>
        </CardFooter>
      </Card>
    </div>;
  }
}
