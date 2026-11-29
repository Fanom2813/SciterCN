import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Checkbox } from "@/components/ui/checkbox.js";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field.js";

export function ContributionsActivity() {
  return <Card>
    <CardHeader>
      <CardTitle>Contributions &amp; Activity</CardTitle>
      <CardDescription>Manage your contributions and activity visibility.</CardDescription>
    </CardHeader>
    <CardContent>
      <form id="contributions-activity">
        <FieldGroup>
          <FieldSet>
            <FieldLegend class="sr-only">Contributions &amp; activity</FieldLegend>
            <FieldGroup>
              <Field orientation="horizontal">
                <Checkbox id="activity-private-profile" />
                <FieldContent>
                  <FieldLabel for="activity-private-profile">Make profile private and hide activity</FieldLabel>
                  <FieldDescription>
                    Enabling this will hide your contributions and activity from your GitHub profile and from social features like followers, stars, feeds, leaderboards and releases.
                  </FieldDescription>
                </FieldContent>
              </Field>
            </FieldGroup>
          </FieldSet>
        </FieldGroup>
      </form>
    </CardContent>
    <CardFooter>
      <Button form="contributions-activity" class="style-sera:w-full">Save Changes</Button>
    </CardFooter>
  </Card>;
}
