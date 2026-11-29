import { Icon } from "../../../lib/icons.js";
import { Button } from "../../ui/button.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../ui/card.js";
import { Field, FieldLabel } from "../../ui/field.js";
import { Input } from "../../ui/input.js";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "../../ui/input-group.js";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../../ui/select.js";
import { Separator } from "../../ui/separator.js";

const roles = [
  { label: "Admin", value: "admin" },
  { label: "Editor", value: "editor" },
  { label: "Viewer", value: "viewer" },
];

export function InviteTeam() {
  return <Card>
    <CardHeader>
      <CardTitle>Invite Team</CardTitle>
      <CardDescription>Add members to your workspace</CardDescription>
    </CardHeader>
    <CardContent class="flex flex-col gap-4">
      <div class="flex flex-col gap-3">
        {[
          { email: "alex@example.com", role: "Editor" },
          { email: "sam@example.com", role: "Viewer" },
        ].map((invite) => <div key={invite.email} class="flex items-center gap-2">
          <Input defaultValue={invite.email} value={invite.email} class="flex-1 w-[*]" />
          <Select items={roles} defaultValue={invite.role.toLowerCase()}>
            <SelectTrigger class="w-24"><SelectValue /></SelectTrigger>
            <SelectContent alignItemWithTrigger={false} align="end">
              <SelectGroup>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="editor">Editor</SelectItem>
                <SelectItem value="viewer">Viewer</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>)}
      </div>
      <Button variant="outline"><Icon name="plus" data-icon="inline-start" />Add another</Button>
      <Separator />
      <Field>
        <FieldLabel for="invite-link">Or share invite link</FieldLabel>
        <InputGroup>
          <InputGroupInput id="invite-link" value="https://app.co/invite/x8f2k" readonly />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-xs" aria-label="Copy link"><Icon name="copy" /></InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </CardContent>
    <CardFooter>
      <Button class="w-full">Send Invites</Button>
    </CardFooter>
  </Card>;
}
