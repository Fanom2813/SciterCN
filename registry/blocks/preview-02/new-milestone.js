import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field.js";
import { Input } from "@/components/ui/input.js";

// shadcn: grid grid-cols-2 gap-3 → a flex row of two equal fields.
export function NewMilestone() {
  return <Card>
    <CardHeader>
      <CardTitle>Set a new milestone</CardTitle>
      <CardDescription>Define your financial target and we'll help you pace your savings.</CardDescription>
    </CardHeader>
    <CardContent>
      <FieldGroup>
        <Field>
          <FieldLabel for="goal-name">Goal Name</FieldLabel>
          <Input id="goal-name" placeholder="e.g. New Car, Home Downpayment" />
        </Field>
        <div class="flex gap-3 [&>*]:w-[*]">
          <Field>
            <FieldLabel for="target-amount">Target Amount</FieldLabel>
            <Input id="target-amount" value="$15,000" />
          </Field>
          <Field>
            <FieldLabel for="target-date">Target Date</FieldLabel>
            <Input id="target-date" value="Dec 2025" />
          </Field>
        </div>
      </FieldGroup>
    </CardContent>
    <CardFooter class="flex-col gap-2">
      <Button class="w-full">Create Goal</Button>
      <Button variant="outline" class="w-full">Cancel</Button>
    </CardFooter>
  </Card>;
}
