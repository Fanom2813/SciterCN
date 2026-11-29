import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea } from "../components/ui/input-group.js";
import { Tooltip, TooltipContent, TooltipTrigger } from "../components/ui/tooltip.js";
import { Separator } from "../components/ui/separator.js";
import { Icon } from "../lib/icons.js";

export default [
  { title: "Demo", render: () => <div class="grid w-full max-w-sm gap-6">
    <InputGroup>
      <InputGroupInput id="ig-search" placeholder="Search..." />
      <InputGroupAddon id="ig-search-addon"><Icon name="search" /></InputGroupAddon>
      <InputGroupAddon align="inline-end">12 results</InputGroupAddon>
    </InputGroup>
    <InputGroup>
      <InputGroupInput placeholder="example.com" class="pl-1!" />
      <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
      <InputGroupAddon align="inline-end">
        <Tooltip>
          <TooltipTrigger><InputGroupButton class="rounded-full" size="icon-xs"><Icon name="info" /></InputGroupButton></TooltipTrigger>
          <TooltipContent>This is content in a tooltip.</TooltipContent>
        </Tooltip>
      </InputGroupAddon>
    </InputGroup>
    <InputGroup>
      <InputGroupTextarea placeholder="Ask, Search or Chat..." />
      <InputGroupAddon align="block-end">
        <InputGroupButton variant="outline" class="rounded-full" size="icon-xs"><Icon name="plus" /></InputGroupButton>
        <InputGroupButton variant="ghost">Auto</InputGroupButton>
        <InputGroupText class="ml-auto">52% used</InputGroupText>
        <Separator orientation="vertical" class="h-4!" />
        <InputGroupButton variant="default" class="rounded-full" size="icon-xs" disabled><Icon name="arrow-up" /><span class="sr-only">Send</span></InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
    <InputGroup>
      <InputGroupInput placeholder="@shadcn" />
      <InputGroupAddon align="inline-end">
        <div class="flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground"><Icon name="check" class="size-3" /></div>
      </InputGroupAddon>
    </InputGroup>
  </div> },
  { title: "Buttons", render: () => <div class="grid w-full max-w-sm gap-6">
    <InputGroup>
      <InputGroupInput placeholder="https://x.com/shadcn" readonly />
      <InputGroupAddon align="inline-end"><InputGroupButton id="ig-copy" aria-label="Copy" title="Copy" size="icon-xs"><Icon name="copy" /></InputGroupButton></InputGroupAddon>
    </InputGroup>
    <InputGroup class="[--radius:9999px]">
      <InputGroupAddon><InputGroupButton variant="secondary" size="icon-xs"><Icon name="info" /></InputGroupButton></InputGroupAddon>
      <InputGroupAddon class="pl-1.5 text-muted-foreground">https://</InputGroupAddon>
      <InputGroupInput id="input-secure-19" />
      <InputGroupAddon align="inline-end"><InputGroupButton size="icon-xs"><Icon name="star" /></InputGroupButton></InputGroupAddon>
    </InputGroup>
    <InputGroup>
      <InputGroupInput placeholder="Type to search..." />
      <InputGroupAddon align="inline-end"><InputGroupButton variant="secondary">Search</InputGroupButton></InputGroupAddon>
    </InputGroup>
  </div> },
  { title: "Textarea (block addons)", render: () => <div class="grid w-full max-w-md gap-4">
    <InputGroup>
      <InputGroupTextarea id="textarea-code-32" placeholder="console.log('Hello, world!');" class="min-h-[120px]" />
      <InputGroupAddon align="block-end" class="border-t">
        <InputGroupText>Line 1, Column 1</InputGroupText>
        <InputGroupButton size="sm" class="ml-auto" variant="default">Run <Icon name="corner-down-left" /></InputGroupButton>
      </InputGroupAddon>
      <InputGroupAddon align="block-start" class="border-b">
        <InputGroupText class="font-mono font-medium"><Icon name="file-code" />script.js</InputGroupText>
        <InputGroupButton class="ml-auto" size="icon-xs"><Icon name="refresh-cw" /></InputGroupButton>
        <InputGroupButton variant="ghost" size="icon-xs"><Icon name="copy" /></InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  </div> },
  { title: "Text addons / invalid / disabled", render: () => <div class="grid w-full max-w-sm gap-6">
    <InputGroup>
      <InputGroupAddon><InputGroupText>$</InputGroupText></InputGroupAddon>
      <InputGroupInput placeholder="0.00" />
      <InputGroupAddon align="inline-end"><InputGroupText>USD</InputGroupText></InputGroupAddon>
    </InputGroup>
    <InputGroup>
      <InputGroupInput placeholder="Enter your username" aria-invalid="true" />
      <InputGroupAddon align="inline-end"><InputGroupText>@company.com</InputGroupText></InputGroupAddon>
    </InputGroup>
    <InputGroup data-disabled="true">
      <InputGroupInput placeholder="Disabled" disabled />
      <InputGroupAddon><Icon name="search" /></InputGroupAddon>
    </InputGroup>
  </div> },
];
