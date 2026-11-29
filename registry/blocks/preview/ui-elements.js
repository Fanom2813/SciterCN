import { Icon } from "@/lib/icons.js";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog.js";
import { Badge } from "@/components/ui/badge.js";
import { Button } from "@/components/ui/button.js";
import { ButtonGroup } from "@/components/ui/button-group.js";
import { Card, CardContent } from "@/components/ui/card.js";
import { Checkbox } from "@/components/ui/checkbox.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu.js";
import { Field, FieldGroup } from "@/components/ui/field.js";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group.js";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item.js";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group.js";
import { Slider } from "@/components/ui/slider.js";
import { Switch } from "@/components/ui/switch.js";
import { Textarea } from "@/components/ui/textarea.js";

// The slider keeps its own state (uncontrolled defaultValue) instead of React state.
export function UIElements() {
  return <Card class="w-full">
    <CardContent class="flex flex-col gap-6">
      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap gap-2">
          <Button>Button</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
        <Item variant="outline">
          <ItemContent>
            <ItemTitle>Two-factor authentication</ItemTitle>
            <ItemDescription class="text-pretty xl:hidden 2xl:block">Verify via email or phone number.</ItemDescription>
          </ItemContent>
          <ItemActions class="hidden md:flex">
            <Button size="sm" variant="secondary">Enable</Button>
          </ItemActions>
        </Item>
      </div>
      <Slider defaultValue={[500]} max={1000} min={0} step={10} class="flex-1" aria-label="Slider" />
      <FieldGroup>
        <Field>
          <InputGroup>
            <InputGroupInput placeholder="Name" />
            <InputGroupAddon align="inline-end">
              <InputGroupText><Icon name="search" /></InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field class="flex-1">
          <Textarea placeholder="Message" class="resize-none" />
        </Field>
      </FieldGroup>
      <div class="flex items-center gap-2">
        <div class="flex gap-2">
          <Badge>Badge</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
        </div>
        <RadioGroup defaultValue="apple" class="ml-auto flex w-fit gap-3">
          <RadioGroupItem value="apple" />
          <RadioGroupItem value="banana" />
        </RadioGroup>
        <div class="flex gap-3">
          <Checkbox defaultChecked />
          <Checkbox />
        </div>
      </div>
      <div class="flex items-center gap-4">
        <AlertDialog>
          <AlertDialogTrigger>
            <Button id="ui-elements-alert" variant="outline">
              <span class="hidden md:flex style-sera:md:hidden">Alert Dialog</span>
              <span class="flex md:hidden style-sera:md:flex">Dialog</span>
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent size="sm">
            <AlertDialogHeader>
              <AlertDialogTitle>Allow accessory to connect?</AlertDialogTitle>
              <AlertDialogDescription>Do you want to allow the USB accessory to connect to this device and your data?</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Don't allow</AlertDialogCancel>
              <AlertDialogAction>Allow</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <ButtonGroup>
          <Button variant="outline">
            <span class="style-sera:hidden">Button Group</span>
            <span class="hidden style-sera:block">Group</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger><Button id="ui-elements-menu" variant="outline" size="icon"><Icon name="chevron-up" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="top" class="w-fit">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
                <DropdownMenuItem>Mute Conversation</DropdownMenuItem>
                <DropdownMenuItem>Mark as Read</DropdownMenuItem>
                <DropdownMenuItem>Block User</DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Conversation</DropdownMenuLabel>
                <DropdownMenuItem>Share Conversation</DropdownMenuItem>
                <DropdownMenuItem>Copy Conversation</DropdownMenuItem>
                <DropdownMenuItem>Report Conversation</DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem variant="destructive">Delete Conversation</DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
        <Switch defaultChecked class="ml-auto" />
      </div>
    </CardContent>
  </Card>;
}
