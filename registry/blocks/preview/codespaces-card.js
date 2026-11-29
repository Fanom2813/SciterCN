import { Icon } from "@/lib/icons.js";
import { cn, takeClass } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardContent } from "@/components/ui/card.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu.js";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty.js";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field.js";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group.js";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item.js";
import { Separator } from "@/components/ui/separator.js";
import { Spinner } from "@/components/ui/spinner.js";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs.js";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip.js";

// Nested Tabs: a click on an inner trigger also bubbles to the outer Tabs, which then selects the
// inner value and hides its own panels. This wrapper swallows the click after the inner Tabs handled it.
class InnerTabs extends Element {
  this(props, kids) { takeClass(this, props); this.props = props; this.kids = kids; }
  ["on click at [data-slot=tabs-trigger]"]() { return true; }
  render() { return <div class={cn("w-full", this.userClass)}>{this.kids}</div>; }
}

function CloneField({ id, label, value, description }) {
  return <Field class="gap-2">
    <FieldLabel for={id} class="sr-only">{label}</FieldLabel>
    <InputGroup>
      <InputGroupAddon align="inline-end">
        <InputGroupButton variant="ghost" size="icon-xs"><Icon name="copy" /></InputGroupButton>
      </InputGroupAddon>
      <InputGroupInput id={id} value={value} readonly />
    </InputGroup>
    <FieldDescription>{description}</FieldDescription>
  </Field>;
}

export class CodespacesCard extends Element {
  creating = false;
  this(props) { takeClass(this, props); this.props = props; }
  ["on click at #codespaces-create"]() {
    if (this.creating) return true;
    this.creating = true; this.componentUpdate();
    this.timer(2000, () => { this.creating = false; this.componentUpdate(); return false; });
    return true;
  }
  render() {
    const creating = this.creating;
    return <div class={cn("flex flex-col", this.userClass)}>
      <Card>
        <CardContent>
          <Tabs defaultValue="codespaces">
            <TabsList class="w-full">
              <TabsTrigger value="codespaces">Codespaces</TabsTrigger>
              <TabsTrigger value="local">Local</TabsTrigger>
            </TabsList>
            <TabsContent value="codespaces">
              <Item size="sm" class="px-1 pt-2">
                <ItemContent>
                  <ItemTitle>Codespaces</ItemTitle>
                  <ItemDescription>Your workspaces in the cloud</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Tooltip>
                    <TooltipTrigger><Button variant="ghost" size="icon-sm"><Icon name="plus" /></Button></TooltipTrigger>
                    <TooltipContent side="bottom">Create a codespace on main</TooltipContent>
                  </Tooltip>
                  <DropdownMenu>
                    <DropdownMenuTrigger><Button id="codespaces-menu" variant="ghost" size="icon-sm"><Icon name="ellipsis" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end" class="w-56">
                      <DropdownMenuGroup>
                        <DropdownMenuItem><Icon name="plus" />New with options...</DropdownMenuItem>
                        <DropdownMenuItem><Icon name="container" />Configure container</DropdownMenuItem>
                        <DropdownMenuItem><Icon name="zap" />Set up prebuilds</DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuItem><Icon name="server" />Manage codespaces</DropdownMenuItem>
                        <DropdownMenuItem><Icon name="share" />Share deep link</DropdownMenuItem>
                        <DropdownMenuItem><Icon name="info" />What are codespaces?</DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </ItemActions>
              </Item>
              <Separator class="-mx-2 my-2 w-auto!" />
              <Empty class="p-4">
                <EmptyHeader>
                  <EmptyMedia variant="icon"><Icon name="server" /></EmptyMedia>
                  <EmptyTitle>No codespaces</EmptyTitle>
                  <EmptyDescription>You don't have any codespaces with this repository checked out</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button id="codespaces-create" size="sm" disabled={creating ? true : undefined}>
                    {creating ? <Spinner data-icon="inline-start" /> : ""}
                    Create Codespace
                  </Button>
                  <a href="#learn-more" class="text-xs text-muted-foreground underline underline-offset-4">Learn more about codespaces</a>
                </EmptyContent>
              </Empty>
              <Separator class="-mx-2 my-2 w-auto!" />
              <div class="p-1.5 text-xs text-muted-foreground">
                Codespace usage for this repository is paid for by <span class="font-medium">shadcn</span>.
              </div>
            </TabsContent>
            <TabsContent value="local">
              <Item size="sm" class="hidden p-0">
                <ItemContent>
                  <ItemTitle class="gap-2"><Icon name="terminal" class="size-4" />Clone</ItemTitle>
                </ItemContent>
                <ItemActions>
                  <Tooltip>
                    <TooltipTrigger><Button variant="ghost" size="icon"><Icon name="info" /></Button></TooltipTrigger>
                    <TooltipContent side="left">Which remote URL should I use?</TooltipContent>
                  </Tooltip>
                </ItemActions>
              </Item>
              <InnerTabs>
                <Tabs defaultValue="https">
                  <TabsList variant="line" class="w-full justify-start border-b *:[button]:flex-0">
                    <TabsTrigger value="https">HTTPS</TabsTrigger>
                    <TabsTrigger value="ssh">SSH</TabsTrigger>
                    <TabsTrigger value="cli">GitHub CLI</TabsTrigger>
                  </TabsList>
                  <div class="rounded-md border bg-muted/30 p-2">
                    <TabsContent value="https">
                      <CloneField id="https-url" label="HTTPS URL" value="https://github.com/shadcn-ui/ui.git" description="Clone using the web URL." />
                    </TabsContent>
                    <TabsContent value="ssh">
                      <CloneField id="ssh-url" label="SSH URL" value="git@github.com:shadcn-ui/ui.git" description="Use a password-protected SSH key." />
                    </TabsContent>
                    <TabsContent value="cli">
                      <CloneField id="cli-command" label="CLI Command" value="gh repo clone shadcn-ui/ui"
                        description={<>Work fast with our official CLI. <a href="#learn-more">Learn more</a></>} />
                    </TabsContent>
                  </div>
                </Tabs>
              </InnerTabs>
              <Separator class="-mx-2 my-2 w-auto!" />
              <div class="flex flex-col">
                <Button variant="ghost" size="sm" class="justify-start gap-1.5"><Icon name="monitor" data-icon="inline-start" />Open with GitHub Desktop</Button>
                <Button variant="ghost" size="sm" class="justify-start gap-1.5"><Icon name="download" data-icon="inline-start" />Download ZIP</Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>;
  }
}
