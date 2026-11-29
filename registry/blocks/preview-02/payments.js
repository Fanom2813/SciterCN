import { Icon } from "@/lib/icons.js";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardHeader } from "@/components/ui/card.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu.js";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item.js";

export function Payments() {
  return <Card>
    <CardHeader class="flex flex-col gap-3">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink href="#">Home</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button size="icon-sm" variant="ghost">
                  <Icon name="ellipsis" />
                  <span class="sr-only">Account options</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuGroup>
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                  <DropdownMenuItem>Statements</DropdownMenuItem>
                  <DropdownMenuItem>Documents</DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>Payments</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </CardHeader>
    <CardContent>
      <ItemGroup>
        <Item variant="muted" asChild>
          <a href="#">
            <ItemMedia variant="icon"><Icon name="gauge" /></ItemMedia>
            <ItemContent class="w-[*]">
              <ItemTitle>Change transfer limit</ItemTitle>
              <ItemDescription>Adjust how much you can send from your balance.</ItemDescription>
            </ItemContent>
            <Icon name="chevron-right" class="size-4 shrink-0 text-muted-foreground" />
          </a>
        </Item>
        <Item variant="muted" asChild>
          <a href="#">
            <ItemMedia variant="icon"><Icon name="calendar" /></ItemMedia>
            <ItemContent class="w-[*]">
              <ItemTitle>Scheduled transfers</ItemTitle>
              <ItemDescription>Set up a transfer to send at a later date.</ItemDescription>
            </ItemContent>
            <Icon name="chevron-right" class="size-4 shrink-0 text-muted-foreground" />
          </a>
        </Item>
        <Item variant="muted" asChild>
          <a href="#">
            <ItemMedia variant="icon"><Icon name="repeat" /></ItemMedia>
            <ItemContent class="w-[*]">
              <ItemTitle>Direct Debits</ItemTitle>
              <ItemDescription>Set up and manage regular payments.</ItemDescription>
            </ItemContent>
            <Icon name="chevron-right" class="size-4 shrink-0 text-muted-foreground" />
          </a>
        </Item>
        <Item variant="muted" asChild>
          <a href="#">
            <ItemMedia variant="icon"><Icon name="refresh-cw" /></ItemMedia>
            <ItemContent class="w-[*]">
              <ItemTitle>Recurring card payments</ItemTitle>
              <ItemDescription>Manage your repeated card transactions.</ItemDescription>
            </ItemContent>
            <Icon name="chevron-right" class="size-4 shrink-0 text-muted-foreground" />
          </a>
        </Item>
      </ItemGroup>
    </CardContent>
  </Card>;
}
