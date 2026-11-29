import { takeClass } from "@/lib/utils.js";
import { Icon } from "@/lib/icons.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field.js";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.js";
import { Slider } from "@/components/ui/slider.js";
import { Textarea } from "@/components/ui/textarea.js";

const CURRENCIES = [
  { label: "USD — United States Dollar", value: "usd" },
  { label: "EUR — Euro", value: "eur" },
  { label: "GBP — British Pound", value: "gbp" },
  { label: "JPY — Japanese Yen", value: "jpy" },
];

export class PayoutThreshold extends Element {
  amount = [2500];
  this(props = {}) { takeClass(this, props); this.props = props; }
  render() {
    return <div class={this.userClass}>
      <Card>
        <CardHeader>
          <CardTitle>Payout Threshold</CardTitle>
          <CardDescription>Set the minimum balance required before a payout is triggered.</CardDescription>
          <CardAction>
            <Button variant="ghost" size="icon-sm" class="bg-muted"><Icon name="x" /></Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel for="preferred-currency">Preferred Currency</FieldLabel>
              <Select items={CURRENCIES} defaultValue="usd">
                <SelectTrigger id="preferred-currency" class="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {CURRENCIES.map((item) => <SelectItem value={item.value}>{item.label}</SelectItem>)}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <div class="flex items-baseline justify-between">
                <FieldLabel for="min-payout">Minimum Payout Amount</FieldLabel>
                <span class="text-2xl font-semibold tabular-nums">${this.amount[0].toFixed(2)}</span>
              </div>
              <Slider id="min-payout" value={this.amount} onValueChange={(value) => { this.amount = Array.isArray(value) ? [...value] : [value]; this.componentUpdate(); }} min={50} max={10000} step={50} />
              <div class="flex items-center justify-between">
                <FieldDescription>$50 (MIN)</FieldDescription>
                <FieldDescription>$10,000 (MAX)</FieldDescription>
              </div>
            </Field>
            <Field>
              <FieldLabel for="payout-notes">Notes</FieldLabel>
              <Textarea id="payout-notes" placeholder="Add any notes for this payout configuration..." class="min-h-[100px]" />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter>
          <Button class="w-full">Save Threshold</Button>
        </CardFooter>
      </Card>
    </div>;
  }
}
