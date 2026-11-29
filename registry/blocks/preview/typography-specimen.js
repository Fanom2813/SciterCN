import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardFooter } from "@/components/ui/card.js";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog.js";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field.js";
import { Input } from "@/components/ui/input.js";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.js";
import { Textarea } from "@/components/ui/textarea.js";

// shadcn reads the fonts from the design-system URL params; SciterCN shows the defaults.
const headingLabel = "Inherit";
const bodyLabel = "Inter";

const categories = [
  { label: "General", value: "general" },
  { label: "Bug Report", value: "bug" },
  { label: "Feature Request", value: "feature" },
  { label: "Improvement", value: "improvement" },
];

export function TypographySpecimen() {
  return <Card>
    <CardContent class="flex flex-col gap-2">
      <div class="text-xs font-medium text-muted-foreground uppercase">{headingLabel} - {bodyLabel}</div>
      <p class="cn-font-heading text-2xl font-medium style-sera:text-lg style-sera:font-semibold style-sera:tracking-wider style-sera:uppercase">
        Designing with rhythm and hierarchy.
      </p>
      <p class="text-sm leading-relaxed text-muted-foreground">
        A strong body style keeps long-form content readable and balances the visual weight of headings.
      </p>
      <p class="text-sm leading-relaxed text-muted-foreground">
        Thoughtful spacing and cadence help paragraphs scan quickly without feeling dense.
      </p>
    </CardContent>
    <CardFooter>
      <Dialog class="w-full">
        <DialogTrigger><Button id="typography-share-feedback" variant="outline" class="w-full">Share Feedback</Button></DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Feedback</DialogTitle>
            <DialogDescription>Let us know how we can improve your experience.</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <div class="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel for="feedback-name">Name</FieldLabel>
                <Input id="feedback-name" placeholder="Your name" />
              </Field>
              <Field>
                <FieldLabel for="feedback-email">Email</FieldLabel>
                <Input id="feedback-email" type="text" placeholder="you@example.com" />
              </Field>
            </div>
            <Field>
              <FieldLabel for="feedback-category">Category</FieldLabel>
              <Select items={categories} defaultValue="general">
                <SelectTrigger id="feedback-category" class="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="bug">Bug Report</SelectItem>
                    <SelectItem value="feature">Feature Request</SelectItem>
                    <SelectItem value="improvement">Improvement</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel for="feedback-message">Message</FieldLabel>
              <Textarea id="feedback-message" placeholder="Tell us what's on your mind..." class="min-h-24 resize-none" />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose><Button variant="outline">Cancel</Button></DialogClose>
            <Button>Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </CardFooter>
  </Card>;
}
