import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardFooter } from "@/components/ui/card.js";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field.js";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select.js";
import { Textarea } from "@/components/ui/textarea.js";

export function FeedbackForm() {
  return <Card>
    <CardContent>
      <form id="feedback-form">
        <FieldGroup>
          <Field>
            <FieldLabel for="topic">Topic</FieldLabel>
            <NativeSelect id="topic" class="w-full">
              <NativeSelectOption value="">Select a topic</NativeSelectOption>
              <NativeSelectOption value="ai">AI</NativeSelectOption>
              <NativeSelectOption value="accounts-and-access-controls">Accounts and Access Controls</NativeSelectOption>
              <NativeSelectOption value="billing">Billing</NativeSelectOption>
              <NativeSelectOption value="cdn">CDN (Firewall, Caching)</NativeSelectOption>
              <NativeSelectOption value="ci-cd">CI/CD (Builds, Deployments, Environment Variables)</NativeSelectOption>
              <NativeSelectOption value="dashboard-interface">Dashboard Interface (Navigation, UI Issues)</NativeSelectOption>
              <NativeSelectOption value="domains">Domains</NativeSelectOption>
              <NativeSelectOption value="frameworks">Frameworks</NativeSelectOption>
              <NativeSelectOption value="marketplace-and-integrations">Marketplace and Integrations</NativeSelectOption>
              <NativeSelectOption value="observability">Observability (Observability, Logs, Monitoring)</NativeSelectOption>
              <NativeSelectOption value="storage">Storage</NativeSelectOption>
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel for="feedback">Feedback</FieldLabel>
            <Textarea id="feedback" placeholder="Your feedback helps us improve..." />
          </Field>
        </FieldGroup>
      </form>
    </CardContent>
    <CardFooter>
      <Button type="submit" form="feedback-form" class="style-sera:w-full">Submit</Button>
    </CardFooter>
  </Card>;
}
