import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group.js";
import { Label } from "../components/ui/label.js";
import { Field, FieldContent, FieldDescription, FieldLabel, FieldLegend, FieldSet, FieldTitle } from "../components/ui/field.js";

export default [
  { title: "Default", render: () => <RadioGroup id="rg-demo" defaultValue="comfortable" class="w-fit">
    <div class="flex items-center gap-3"><RadioGroupItem value="default" id="r1" /><Label for="r1">Default</Label></div>
    <div class="flex items-center gap-3"><RadioGroupItem value="comfortable" id="r2" /><Label for="r2">Comfortable</Label></div>
    <div class="flex items-center gap-3"><RadioGroupItem value="compact" id="r3" /><Label for="r3">Compact</Label></div>
  </RadioGroup> },
  { title: "With FieldSet", render: () => <FieldSet class="w-full max-w-xs">
    <FieldLegend variant="label">Subscription Plan</FieldLegend>
    <FieldDescription>Yearly and lifetime plans offer significant savings.</FieldDescription>
    <RadioGroup defaultValue="monthly">
      <Field orientation="horizontal"><RadioGroupItem value="monthly" id="plan-monthly" /><FieldLabel for="plan-monthly" class="font-normal">Monthly ($9.99/month)</FieldLabel></Field>
      <Field orientation="horizontal"><RadioGroupItem value="yearly" id="plan-yearly" /><FieldLabel for="plan-yearly" class="font-normal">Yearly ($99.99/year)</FieldLabel></Field>
      <Field orientation="horizontal"><RadioGroupItem value="lifetime" id="plan-lifetime" /><FieldLabel for="plan-lifetime" class="font-normal">Lifetime ($299.99)</FieldLabel></Field>
    </RadioGroup>
  </FieldSet> },
  { title: "Choice card", render: () => <RadioGroup defaultValue="kubernetes" class="max-w-sm">
    <FieldLabel for="kubernetes-r2h">
      <Field orientation="horizontal">
        <FieldContent><FieldTitle>Kubernetes</FieldTitle><FieldDescription>Run GPU workloads on a K8s configured cluster.</FieldDescription></FieldContent>
        <RadioGroupItem value="kubernetes" id="kubernetes-r2h" />
      </Field>
    </FieldLabel>
    <FieldLabel for="vm-z4k">
      <Field orientation="horizontal">
        <FieldContent><FieldTitle>Virtual Machine</FieldTitle><FieldDescription>Access a VM configured cluster to run GPU workloads.</FieldDescription></FieldContent>
        <RadioGroupItem value="vm" id="vm-z4k" />
      </Field>
    </FieldLabel>
  </RadioGroup> },
  { title: "Disabled / invalid", render: () => <>
    <RadioGroup defaultValue="option2" disabled class="w-fit">
      <div class="flex items-center gap-3"><RadioGroupItem value="option1" id="rd1" /><Label for="rd1">Disabled</Label></div>
      <div class="flex items-center gap-3"><RadioGroupItem value="option2" id="rd2" /><Label for="rd2">Option 2</Label></div>
    </RadioGroup>
    <RadioGroup defaultValue="email" aria-invalid="true" class="w-fit">
      <div class="flex items-center gap-3"><RadioGroupItem value="email" id="ri1" /><Label for="ri1">Email only</Label></div>
      <div class="flex items-center gap-3"><RadioGroupItem value="sms" id="ri2" /><Label for="ri2">SMS</Label></div>
    </RadioGroup>
  </> },
];
