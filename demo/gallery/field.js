import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSeparator, FieldSet, FieldTitle } from "../components/ui/field.js";
import { Input } from "../components/ui/input.js";
import { Textarea } from "../components/ui/textarea.js";
import { Checkbox } from "../components/ui/checkbox.js";
import { Switch } from "../components/ui/switch.js";
import { Button } from "../components/ui/button.js";
import { NativeSelect, NativeSelectOption } from "../components/ui/native-select.js";

export default [
  { title: "Demo", render: () => <div class="w-full max-w-md">
    <form>
      <FieldGroup>
        <FieldSet>
          <FieldLegend>Payment Method</FieldLegend>
          <FieldDescription>All transactions are secure and encrypted</FieldDescription>
          <FieldGroup>
            <Field>
              <FieldLabel for="card-name">Name on Card</FieldLabel>
              <Input id="card-name" placeholder="Evil Rabbit" required />
            </Field>
            <Field>
              <FieldLabel for="card-number">Card Number</FieldLabel>
              <Input id="card-number" placeholder="1234 5678 9012 3456" required />
              <FieldDescription>Enter your 16-digit card number</FieldDescription>
            </Field>
            <div class="grid grid-cols-3 gap-4">
              <Field>
                <FieldLabel for="exp-month">Month</FieldLabel>
                <NativeSelect id="exp-month" class="w-full">
                  <NativeSelectOption value="">MM</NativeSelectOption>
                  <NativeSelectOption value="01">01</NativeSelectOption>
                  <NativeSelectOption value="02">02</NativeSelectOption>
                  <NativeSelectOption value="03">03</NativeSelectOption>
                </NativeSelect>
              </Field>
              <Field>
                <FieldLabel for="exp-year">Year</FieldLabel>
                <NativeSelect id="exp-year" class="w-full">
                  <NativeSelectOption value="">YYYY</NativeSelectOption>
                  <NativeSelectOption value="2026">2026</NativeSelectOption>
                  <NativeSelectOption value="2027">2027</NativeSelectOption>
                </NativeSelect>
              </Field>
              <Field>
                <FieldLabel for="cvv">CVV</FieldLabel>
                <Input id="cvv" placeholder="123" required />
              </Field>
            </div>
          </FieldGroup>
        </FieldSet>
        <FieldSeparator />
        <FieldSet>
          <FieldLegend>Billing Address</FieldLegend>
          <FieldDescription>The billing address associated with your payment method</FieldDescription>
          <FieldGroup>
            <Field orientation="horizontal">
              <Checkbox id="same-as-shipping" defaultChecked />
              <FieldLabel for="same-as-shipping" class="font-normal">Same as shipping address</FieldLabel>
            </Field>
          </FieldGroup>
        </FieldSet>
        <FieldSet>
          <FieldGroup>
            <Field>
              <FieldLabel for="comments">Comments</FieldLabel>
              <Textarea id="comments" placeholder="Add any additional comments" class="resize-none" />
            </Field>
          </FieldGroup>
        </FieldSet>
        <Field orientation="horizontal">
          <Button type="submit">Submit</Button>
          <Button variant="outline" type="button">Cancel</Button>
        </Field>
      </FieldGroup>
    </form>
  </div> },
  { title: "Switch field", render: () => <div class="w-full max-w-md">
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel for="2fa">Multi-factor authentication</FieldLabel>
        <FieldDescription>Enable multi-factor authentication. If you do not have a two-factor device, you can use a one-time code sent to your email.</FieldDescription>
      </FieldContent>
      <Switch id="2fa" />
    </Field>
  </div> },
  { title: "Separator with text / error", render: () => <div class="w-full max-w-md">
    <FieldGroup>
      <Field data-invalid="true">
        <FieldLabel for="email-err">Email</FieldLabel>
        <Input id="email-err" type="email" aria-invalid="true" value="not-an-email" />
        <FieldError errors={[{ message: "Enter a valid email address." }]} />
      </Field>
      <FieldSeparator>Or continue with</FieldSeparator>
      <Field>
        <FieldTitle>Multiple errors</FieldTitle>
        <FieldError errors={[{ message: "Too short" }, { message: "Must contain a number" }, { message: "Too short" }]} />
      </Field>
    </FieldGroup>
  </div> },
  { title: "Responsive", render: () => <div class="w-full max-w-2xl">
    <FieldSet>
      <FieldLegend>Profile</FieldLegend>
      <FieldDescription>Fill in your profile information.</FieldDescription>
      <FieldSeparator />
      <FieldGroup>
        <Field orientation="responsive">
          <FieldContent>
            <FieldLabel for="resp-name">Name</FieldLabel>
            <FieldDescription>Provide your full name for identification</FieldDescription>
          </FieldContent>
          <Input id="resp-name" placeholder="Evil Rabbit" required />
        </Field>
      </FieldGroup>
    </FieldSet>
  </div> },
];
