import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field.js";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.js";

export function BookAppointment() {
  return <Card>
    <CardHeader>
      <CardTitle>Book Appointment</CardTitle>
      <CardDescription>Dr. Sarah Chen · Cardiology</CardDescription>
    </CardHeader>
    <CardContent class="flex flex-col gap-4">
      <FieldGroup>
        <Field>
          <FieldLabel>Available on March 18, 2026</FieldLabel>
          <ToggleGroup spacing={2} defaultValue={["slot-0"]}>
            {["9:00 AM", "10:30 AM", "11:00 AM", "1:30 PM"].map((time, index) =>
              <ToggleGroupItem key={time} value={`slot-${index}`}>{time}</ToggleGroupItem>)}
          </ToggleGroup>
        </Field>
      </FieldGroup>
      <Alert>
        <AlertTitle>New patient?</AlertTitle>
        <AlertDescription>Please arrive 15 minutes early.</AlertDescription>
      </Alert>
    </CardContent>
    <CardFooter>
      <Button class="w-full">Book Appointment</Button>
    </CardFooter>
  </Card>;
}
