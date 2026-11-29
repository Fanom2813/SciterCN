import { Button } from "@/components/ui/button.js";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field.js";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group.js";
import { Item, ItemContent, ItemDescription, ItemFooter, ItemGroup } from "@/components/ui/item.js";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select.js";
import { Progress } from "@/components/ui/progress.js";

// shadcn: grid grid-cols-2 gap-(--gap). Sciter: a wrapping flex row of two equal cards (card grids
// can collapse), so the pair stacks when the page column is narrow.
export function SavingsTargets() {
  return <div class="flex flex-wrap items-stretch gap-6 [&>*]:w-[376px]">
    <Card>
      <CardHeader>
        <CardTitle>Savings Targets</CardTitle>
        <CardDescription>Active milestones for 2024</CardDescription>
        <CardAction><Button variant="outline" size="sm">New Goal</Button></CardAction>
      </CardHeader>
      <CardContent>
        <ItemGroup class="gap-3">
          <Item variant="muted" class="flex-col items-stretch">
            <ItemContent class="gap-3">
              <ItemDescription class="cn-font-heading text-xs font-medium tracking-wider text-muted-foreground uppercase">Retirement</ItemDescription>
              <span class="text-3xl font-semibold tabular-nums">$420,000</span>
              <Progress value={65} />
            </ItemContent>
            <ItemFooter>
              <span class="text-sm text-muted-foreground">65% achieved</span>
              <span class="text-sm font-medium tabular-nums">$273,000</span>
            </ItemFooter>
          </Item>
          <Item variant="muted" class="flex-col items-stretch">
            <ItemContent class="gap-3">
              <ItemDescription class="cn-font-heading text-xs font-medium tracking-wider text-muted-foreground uppercase">Real Estate</ItemDescription>
              <span class="text-3xl font-semibold tabular-nums">$85,000</span>
              <Progress value={32} />
            </ItemContent>
            <ItemFooter>
              <span class="text-sm text-muted-foreground">32% achieved</span>
              <span class="text-sm font-medium tabular-nums">$27,200</span>
            </ItemFooter>
          </Item>
        </ItemGroup>
      </CardContent>
      <CardFooter>
        <CardDescription class="text-center">You have not met your targets for this year.</CardDescription>
      </CardFooter>
    </Card>
    <Card>
      <CardHeader>
        <CardTitle>Buy Investment</CardTitle>
      </CardHeader>
      <CardContent class="flex flex-1 flex-col gap-3">
        <FieldGroup class="flex-1">
          <Field>
            <FieldLabel for="invest-amount">Amount to Invest</FieldLabel>
            <InputGroup>
              <InputGroupAddon><InputGroupText>$</InputGroupText></InputGroupAddon>
              <InputGroupInput id="invest-amount" value="1,000.00" />
            </InputGroup>
          </Field>
          <Field>
            <FieldLabel for="invest-type">Order Type</FieldLabel>
            <NativeSelect id="invest-type" class="w-full">
              <NativeSelectOption value="market" selected>Market Order</NativeSelectOption>
              <NativeSelectOption value="limit">Limit Order</NativeSelectOption>
              <NativeSelectOption value="stop">Stop Order</NativeSelectOption>
            </NativeSelect>
            <FieldDescription>Market orders execute at the current price.</FieldDescription>
          </Field>
          <div class="flex flex-col gap-2">
            <div class="flex items-center justify-between">
              <span class="text-sm text-muted-foreground">Estimated Shares</span>
              <span class="text-sm font-semibold tabular-nums">1.95</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-muted-foreground">Buying Power</span>
              <span class="text-sm font-semibold tabular-nums">$12,450.00</span>
            </div>
          </div>
        </FieldGroup>
      </CardContent>
      <CardFooter class="flex-col gap-3">
        <Button class="w-full">Review Order</Button>
        <CardDescription class="text-center">Trades are typically executed within minutes during market hours.</CardDescription>
      </CardFooter>
    </Card>
  </div>;
}
