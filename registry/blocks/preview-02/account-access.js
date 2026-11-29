import { Icon } from "@/lib/icons.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field.js";
import { Input } from "@/components/ui/input.js";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item.js";

export function AccountAccess() {
  return <Card>
    <CardHeader>
      <CardTitle>Account Access</CardTitle>
      <CardDescription>Update your credentials or re-authenticate.</CardDescription>
    </CardHeader>
    <CardContent>
      <FieldGroup>
        <Field>
          <FieldLabel for="email-address">Email Address</FieldLabel>
          <Input id="email-address" type="email" value="artist@studio.inc" />
        </Field>
        <Field>
          <div class="flex items-center justify-between">
            <FieldLabel for="current-password">Current Password</FieldLabel>
            <a href="#" class="text-xs font-medium tracking-wider text-muted-foreground uppercase hover:text-foreground">Forgot?</a>
          </div>
          <Input id="current-password" type="password" value="password123" />
        </Field>
      </FieldGroup>
    </CardContent>
    <CardFooter class="flex-col gap-4">
      <Button class="w-full">
        <Icon name="lock-keyhole" />
        Update Security
      </Button>
      <Item variant="muted" asChild>
        <a href="#">
          <ItemMedia variant="icon"><Icon name="circle-alert" class="text-destructive" /></ItemMedia>
          <ItemContent class="w-[*]">
            <ItemTitle>Danger Zone</ItemTitle>
            <ItemDescription class="line-clamp-1">Archive account and remove catalog</ItemDescription>
          </ItemContent>
          <Icon name="arrow-right" class="size-4" />
        </a>
      </Item>
    </CardFooter>
  </Card>;
}
