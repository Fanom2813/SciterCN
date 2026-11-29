import { cn, rest } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field.js";
import { Input } from "@/components/ui/input.js";

// Sciter has no type="email" input (it renders a non-editable box): type="text" is used instead.
export function SignupForm(props = {}) {
  return <div class={cn("flex flex-col gap-6", props.class)} {...rest(props)}>
    <Card>
      <CardHeader class="text-center">
        <CardTitle class="text-xl">Create your account</CardTitle>
        <CardDescription>Enter your email below to create your account</CardDescription>
      </CardHeader>
      <CardContent>
        <form>
          <FieldGroup>
            <Field>
              <FieldLabel for="name">Full Name</FieldLabel>
              <Input id="name" type="text" placeholder="John Doe" required />
            </Field>
            <Field>
              <FieldLabel for="email">Email</FieldLabel>
              <Input id="email" type="text" placeholder="m@example.com" required />
            </Field>
            <Field>
                <Field class="grid grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel for="password">Password</FieldLabel>
                    <Input id="password" type="password" required />
                  </Field>
                  <Field>
                    <FieldLabel for="confirm-password">Confirm Password</FieldLabel>
                    <Input id="confirm-password" type="password" required />
                  </Field>
                </Field>
                <FieldDescription>Must be at least 8 characters long.</FieldDescription>
              </Field>
            <Field>
              <Button type="submit">Create Account</Button>
              <FieldDescription class="text-center">
                Already have an account? <a href="#">Sign in</a>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
    <FieldDescription class="px-6 text-center">
      By clicking continue, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
    </FieldDescription>
  </div>;
}
