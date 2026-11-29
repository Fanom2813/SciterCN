import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field.js";
import { Input } from "@/components/ui/input.js";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select.js";
import { Textarea } from "@/components/ui/textarea.js";

export function GithubProfile() {
  return <Card class="mx-auto w-full max-w-md">
    <CardHeader>
      <CardTitle>Profile</CardTitle>
      <CardDescription>Manage your profile information.</CardDescription>
    </CardHeader>
    <CardContent>
      <form id="profile">
        <FieldGroup>
          <Field>
            <FieldLabel for="name">Name</FieldLabel>
            <Input id="name" placeholder="shadcn" />
            <FieldDescription>Your name may appear around GitHub where you contribute or are mentioned. You can remove it at any time.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel for="email">Public Email</FieldLabel>
            <NativeSelect id="email" class="w-full">
              <NativeSelectOption value="m@shadcn.com">m@shadcn.com</NativeSelectOption>
              <NativeSelectOption value="m@gmail.com">m@gmail.com</NativeSelectOption>
            </NativeSelect>
            <FieldDescription>You can manage verified email addresses in your <a href="#email-settings">email settings</a>.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel for="bio">Bio</FieldLabel>
            <Textarea id="bio" placeholder="Tell us a little bit about yourself" />
            <FieldDescription>You can <span>@mention</span> other users and organizations to link to them.</FieldDescription>
          </Field>
        </FieldGroup>
      </form>
    </CardContent>
    <CardFooter>
      <Button form="profile" class="style-sera:w-full">Save Profile</Button>
    </CardFooter>
  </Card>;
}
