import { Icon } from "@/lib/icons.js";
import { Avatar, AvatarFallback } from "@/components/ui/avatar.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxContent, ComboboxEmpty, ComboboxItem, ComboboxList, ComboboxValue } from "@/components/ui/combobox.js";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip.js";

// Users available for assignment (avatars show initials: no network images).
const users = ["shadcn", "maxleiter", "evilrabbit", "pranathip", "jorgezreik", "shuding", "rauchg"];

export function AssignIssue() {
  return <Card class="w-full max-w-sm" size="sm">
    <CardHeader class="border-b">
      <CardTitle class="text-sm">Assign Issue</CardTitle>
      <CardDescription class="text-sm">Select users to assign to this issue.</CardDescription>
      <CardAction>
        <Tooltip>
          <TooltipTrigger><Button variant="outline" size="icon-xs"><Icon name="plus" /></Button></TooltipTrigger>
          <TooltipContent>Add user</TooltipContent>
        </Tooltip>
      </CardAction>
    </CardHeader>
    <CardContent>
      <Combobox multiple autoHighlight items={users} defaultValue={[users[0]]}>
        <ComboboxChips id="assign-issue-chips">
          <ComboboxValue>
            {(values) => <>
              {values.map((username) => <ComboboxChip key={username}>
                <Avatar class="size-4"><AvatarFallback>{username.charAt(0)}</AvatarFallback></Avatar>
                {username}
              </ComboboxChip>)}
              <ComboboxChipsInput placeholder={values.length > 0 ? undefined : "Select a item..."} />
            </>}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent>
          <ComboboxEmpty>No users found.</ComboboxEmpty>
          <ComboboxList>
            {(username) => <ComboboxItem key={username} value={username}>
              <Avatar class="size-5"><AvatarFallback>{username.charAt(0)}</AvatarFallback></Avatar>
              {username}
            </ComboboxItem>}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </CardContent>
  </Card>;
}
