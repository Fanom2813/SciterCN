// @name shadcn-components
// @title shadcn components (json-render)
// @description Implementations of the 36 json-render shadcn catalog types with SciterCN components, ready for <Renderer>.
// @shadcn -
//   import { shadcnComponents } from "@/components/agent/shadcn-components.js";
//   import { shadcnCatalog } from "@/components/agent/shadcn-catalog.js";
//   <Renderer spec={spec} registry={shadcnComponents} />
// Same semantics as @json-render/shadcn: bound props ({ $bindState }) write back through setBinding,
// validation checks run on blur/change/submit, events are emitted by name (press, change, submit…).
import { cn } from "@/lib/utils.js";
import { flatKids } from "@/lib/primitives.js";
import { Icon } from "@/lib/icons.js";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card.js";
import { Button } from "@/components/ui/button.js";
import { Badge } from "@/components/ui/badge.js";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert.js";
import { Separator } from "@/components/ui/separator.js";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs.js";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion.js";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible.js";
import { DialogContent, DialogHeader, DialogTitle, DialogDescription, Dialog } from "@/components/ui/dialog.js";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from "@/components/ui/drawer.js";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@/components/ui/carousel.js";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "@/components/ui/table.js";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar.js";
import { Progress } from "@/components/ui/progress.js";
import { Skeleton } from "@/components/ui/skeleton.js";
import { Spinner } from "@/components/ui/spinner.js";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip.js";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover.js";
import { Input } from "@/components/ui/input.js";
import { Textarea } from "@/components/ui/textarea.js";
import { Label } from "@/components/ui/label.js";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select.js";
import { Checkbox } from "@/components/ui/checkbox.js";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group.js";
import { Switch } from "@/components/ui/switch.js";
import { Slider } from "@/components/ui/slider.js";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu.js";
import { Toggle } from "@/components/ui/toggle.js";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.js";
import { ButtonGroup } from "@/components/ui/button-group.js";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis } from "@/components/ui/pagination.js";

// ── validation (json-render check types) ────────────────────────────────────────────────────────────
const CHECKS = {
  required: (v) => v !== undefined && v !== null && v !== "" && v !== false && !(Array.isArray(v) && !v.length),
  email: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  url: (v) => !v || /^https?:\/\/\S+$/.test(v),
  numeric: (v) => !v || !isNaN(+v),
  minLength: (v, a) => !v || String(v).length >= (a?.min ?? a?.length ?? 0),
  maxLength: (v, a) => !v || String(v).length <= (a?.max ?? a?.length ?? Infinity),
  min: (v, a) => v === "" || v == null || +v >= a?.min,
  max: (v, a) => v === "" || v == null || +v <= a?.max,
  pattern: (v, a) => !v || new RegExp(a?.pattern ?? a?.regex ?? "").test(v),
  matches: (v, a, store) => v === store?.get(a?.statePath ?? a?.path),
};
function validate(name, value, checks, store) {
  if (!checks?.length || !store) return;
  const failed = checks.find((c) => CHECKS[c.type] && !CHECKS[c.type](value, c.args, store));
  store.set(`/_errors/${name}`, failed ? failed.message : "");
}
const errorOf = (store, name) => store?.get(`/_errors/${name}`) || "";
const FieldError = ({ store, name }) => (errorOf(store, name) ? <p class="text-sm text-destructive" data-slot="field-error">{errorOf(store, name)}</p> : null);

const GAP = { none: "gap-0", sm: "gap-2", md: "gap-4", lg: "gap-6", xl: "gap-8" };
const ALIGN = { start: "items-start", center: "items-center", end: "items-end", stretch: "items-stretch" };
const JUSTIFY = { start: "justify-start", center: "justify-center", end: "justify-end", between: "justify-between", around: "justify-around" };
const COLS = { 1: "grid-cols-1", 2: "grid-cols-1 sm:grid-cols-2", 3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3", 4: "grid-cols-2 lg:grid-cols-4", 5: "grid-cols-2 lg:grid-cols-5", 6: "grid-cols-3 lg:grid-cols-6" };
const initials = (n = "") => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

function pageRange(cur, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out = [1];
  if (cur > 3) out.push("…");
  for (let i = Math.max(2, cur - 1); i <= Math.min(total - 1, cur + 1); i++) out.push(i);
  if (cur < total - 2) out.push("…");
  out.push(total);
  return out;
}

/** Overlays bound to a boolean state path (openPath): Dialog / Drawer. */
function boundOverlay(Root, Content, Header, Title, Description) {
  return ({ props, store }, kids) => {
    const open = !!store?.get(props.openPath);
    return <Root open={open} onOpenChange={(v) => store?.set(props.openPath, v)}>
      <Content>
        <Header><Title>{props.title}</Title>{props.description ? <Description>{props.description}</Description> : null}</Header>
        {kids}
      </Content>
    </Root>;
  };
}

export const shadcnComponents = {
  // ── Layout ──
  Card: ({ props }, kids) => {
    const w = props.maxWidth === "sm" ? "max-w-xs" : props.maxWidth === "md" ? "max-w-sm" : props.maxWidth === "lg" ? "max-w-md" : "w-full";
    return <Card class={cn(w, props.maxWidth && props.maxWidth !== "full" ? "w-full" : "", props.centered ? "mx-auto" : "", props.className)}>
      {props.title || props.description ? <CardHeader>{props.title ? <CardTitle>{props.title}</CardTitle> : null}{props.description ? <CardDescription>{props.description}</CardDescription> : null}</CardHeader> : null}
      <CardContent class="flex flex-col gap-4">{kids}</CardContent>
    </Card>;
  },
  Stack: ({ props }, kids) => <div class={cn("flex", props.direction === "horizontal" ? "flex-row flex-wrap" : "flex-col", GAP[props.gap ?? "md"], ALIGN[props.align] || "", JUSTIFY[props.justify] || "", props.className)}>{kids}</div>,
  // Sciter: a wrapping flex row instead of a responsive CSS grid (Sciter grids of cards collapse their
  // rows); each cell takes an equal share and wraps below ~(container / columns) width.
  Grid: ({ props }, kids) => {
    const n = Math.min(6, Math.max(1, props.columns || 2));
    const min = { 1: "min-w-full", 2: "min-w-[240px]", 3: "min-w-[200px]", 4: "min-w-[160px]", 5: "min-w-[140px]", 6: "min-w-[120px]" }[n];
    return <div class={cn("flex flex-wrap", GAP[props.gap ?? "md"], props.className)}>
      {flatKids(kids).map((k, i) => <div key={i} class={cn("flex flex-1 flex-col", min)}>{k}</div>)}
    </div>;
  },
  Separator: ({ props }) => <Separator orientation={props.orientation || "horizontal"} />,
  Tabs: ({ props, bindings, setBinding, emit }, kids) => {
    const value = props.value ?? props.defaultValue ?? props.tabs?.[0]?.value;
    return <div class="flex flex-col gap-4">
      <Tabs value={value} onValueChange={(v) => { setBinding("value", v); emit("change"); }}>
        <TabsList>{(props.tabs || []).map((t) => <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>)}</TabsList>
      </Tabs>
      {kids}
    </div>;
  },
  Accordion: ({ props }) => <Accordion type={props.type || "single"} collapsible class="w-full">
    {(props.items || []).map((it, i) => <AccordionItem key={i} value={`item-${i}`}><AccordionTrigger>{it.title}</AccordionTrigger><AccordionContent>{it.content}</AccordionContent></AccordionItem>)}
  </Accordion>,
  Collapsible: ({ props }, kids) => <Collapsible defaultOpen={props.defaultOpen ? true : undefined} class="flex flex-col gap-2">
    <CollapsibleTrigger><Button variant="ghost" class="justify-between">{props.title}<Icon name="chevrons-up-down" /></Button></CollapsibleTrigger>
    <CollapsibleContent class="flex flex-col gap-2">{kids}</CollapsibleContent>
  </Collapsible>,
  Dialog: boundOverlay(Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription),
  Drawer: boundOverlay(Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription),
  Carousel: ({ props }) => <Carousel class="w-full px-12"><CarouselContent>
      {(props.items || []).map((it, i) => <CarouselItem key={i} class="basis-1/2 lg:basis-1/3"><Card><CardHeader><CardTitle>{it.title}</CardTitle><CardDescription>{it.description}</CardDescription></CardHeader></Card></CarouselItem>)}
    </CarouselContent><CarouselPrevious /><CarouselNext /></Carousel>,
  Table: ({ props }) => <Table>
    {props.caption ? <TableCaption>{props.caption}</TableCaption> : null}
    <TableHeader><TableRow>{(props.columns || []).map((c, i) => <TableHead key={i}>{c}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{(props.rows || []).map((r, i) => <TableRow key={i}>{(Array.isArray(r) ? r : Object.values(r)).map((c, j) => <TableCell key={j}>{String(c ?? "")}</TableCell>)}</TableRow>)}</TableBody>
  </Table>,

  // ── Content ──
  Heading: ({ props }) => {
    const cls = { h1: "text-3xl font-bold tracking-tight", h2: "text-2xl font-semibold tracking-tight", h3: "text-xl font-semibold", h4: "text-lg font-semibold" }[props.level || "h2"];
    return JSX(props.level || "h2", { class: cn("cn-font-heading", cls) }, [props.text]);
  },
  Text: ({ props }) => {
    const v = props.variant || "body";
    if (v === "code") return <code class="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">{props.text}</code>;
    return <p class={{ body: "text-sm leading-relaxed", caption: "text-xs text-muted-foreground", muted: "text-sm text-muted-foreground", lead: "text-lg text-muted-foreground" }[v]}>{props.text}</p>;
  },
  Image: ({ props }) => props.src
    ? <img src={props.src} alt={props.alt} class="rounded-lg" style={`${props.width ? `width:${props.width}px;` : ""}${props.height ? `height:${props.height}px;` : ""}`} />
    : <div class="flex items-center justify-center rounded-lg bg-muted text-muted-foreground" style={`width:${props.width || 240}px;height:${props.height || 140}px`}><Icon name="image" class="size-6" /></div>,
  Avatar: ({ props }) => <Avatar class={{ sm: "size-6", md: "size-8", lg: "size-12" }[props.size || "md"]}>
    {props.src ? <AvatarImage src={props.src} alt={props.name} /> : null}<AvatarFallback>{initials(props.name)}</AvatarFallback>
  </Avatar>,
  Badge: ({ props }) => <Badge variant={props.variant || "default"}>{props.text}</Badge>,
  Alert: ({ props }) => {
    const icon = { info: "info", success: "circle-check", warning: "triangle-alert", error: "circle-alert" }[props.type || "info"];
    return <Alert variant={props.type === "error" ? "destructive" : "default"}>
      <Icon name={icon} /><AlertTitle>{props.title}</AlertTitle>{props.message ? <AlertDescription>{props.message}</AlertDescription> : null}
    </Alert>;
  },
  Progress: ({ props }) => <div class="flex flex-col gap-1.5 w-full">
    {props.label ? <span class="text-sm text-muted-foreground">{props.label}</span> : null}
    <Progress value={Math.round(((props.value || 0) / (props.max || 100)) * 100)} />
  </div>,
  Skeleton: ({ props }) => <Skeleton class={props.rounded ? "rounded-full" : ""} style={`width:${props.width || "100%"};height:${props.height || "1rem"}`} />,
  Spinner: ({ props }) => <div class="flex items-center gap-2 text-muted-foreground"><Spinner class={{ sm: "size-4", md: "size-6", lg: "size-8" }[props.size || "md"]} />{props.label ? <span class="text-sm">{props.label}</span> : null}</div>,
  Tooltip: ({ props }) => <Tooltip><TooltipTrigger><span class="underline decoration-dotted cursor-help">{props.text}</span></TooltipTrigger><TooltipContent>{props.content}</TooltipContent></Tooltip>,
  Popover: ({ props }) => <Popover><PopoverTrigger><Button variant="outline">{props.trigger}</Button></PopoverTrigger><PopoverContent><p class="text-sm">{props.content}</p></PopoverContent></Popover>,

  // ── Forms ──
  Input: ({ props, bindings, setBinding, emit, store }) => {
    const on = props.validateOn || "blur", name = props.name || props.label;
    return <div class="flex flex-col gap-2 w-full">
      {props.label ? <Label for={name}>{props.label}</Label> : null}
      <Input id={name} name={name} type={props.type || "text"} placeholder={props.placeholder || ""} state-value={bindings.value ? props.value ?? "" : undefined} value={!bindings.value ? props.value : undefined}
        onInput={(e) => { setBinding("value", e.target.value); if (on === "change") validate(name, e.target.value, props.checks, store); }}
        onChange={(e) => { setBinding("value", e.target.value); }}
        onKeyDown={(e) => { if (e.code === "Enter") emit("submit"); }}
        onFocus={() => emit("focus")}
        onBlur={(e) => { if (on === "blur") validate(name, e.target.value, props.checks, store); emit("blur"); }} />
      <FieldError store={store} name={name} />
    </div>;
  },
  Textarea: ({ props, bindings, setBinding, store }) => {
    const name = props.name || props.label;
    return <div class="flex flex-col gap-2 w-full">
      {props.label ? <Label for={name}>{props.label}</Label> : null}
      <Textarea id={name} name={name} rows={props.rows || 3} placeholder={props.placeholder || ""} state-value={bindings.value ? props.value ?? "" : undefined}
        onInput={(e) => setBinding("value", e.target.value)} onBlur={(e) => (props.validateOn || "blur") === "blur" && validate(name, e.target.value, props.checks, store)} />
      <FieldError store={store} name={name} />
    </div>;
  },
  Select: ({ props, setBinding, emit, store }) => {
    const name = props.name || props.label;
    return <div class="flex flex-col gap-2 w-full">
      {props.label ? <Label>{props.label}</Label> : null}
      <Select value={props.value || undefined} onValueChange={(v) => { setBinding("value", v); validate(name, v, props.checks, store); emit("change"); }}>
        <SelectTrigger class="w-full"><SelectValue placeholder={props.placeholder || "Select…"} /></SelectTrigger>
        <SelectContent>{(props.options || []).map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
      </Select>
      <FieldError store={store} name={name} />
    </div>;
  },
  Checkbox: ({ props, setBinding, emit, store, elementKey }) => {
    const id = `${props.name || "cb"}-${elementKey}`;
    return <div class="flex flex-col gap-1"><div class="flex items-center gap-2">
      <Checkbox id={id} checked={!!props.checked} onCheckedChange={(v) => { setBinding("checked", v); validate(props.name, v, props.checks, store); emit("change"); }} />
      <Label for={id}>{props.label}</Label>
    </div><FieldError store={store} name={props.name} /></div>;
  },
  Radio: ({ props, setBinding, emit, store }) => <div class="flex flex-col gap-2">
    {props.label ? <Label>{props.label}</Label> : null}
    <RadioGroup value={props.value || undefined} onValueChange={(v) => { setBinding("value", v); validate(props.name, v, props.checks, store); emit("change"); }}>
      {(props.options || []).map((o) => <div key={o} class="flex items-center gap-2"><RadioGroupItem value={o} id={`${props.name}-${o}`} /><Label for={`${props.name}-${o}`}>{o}</Label></div>)}
    </RadioGroup>
    <FieldError store={store} name={props.name} />
  </div>,
  Switch: ({ props, setBinding, emit, elementKey }) => {
    const id = `${props.name || "sw"}-${elementKey}`;
    return <div class="flex items-center justify-between gap-4 w-full">
      <Label for={id}>{props.label}</Label>
      <Switch id={id} checked={!!props.checked} onCheckedChange={(v) => { setBinding("checked", v); emit("change"); }} />
    </div>;
  },
  Slider: ({ props, setBinding, emit }) => <div class="flex flex-col gap-3 w-full">
    {props.label ? <div class="flex justify-between text-sm"><Label>{props.label}</Label><span class="text-muted-foreground">{props.value ?? props.min ?? 0}</span></div> : null}
    <Slider min={props.min ?? 0} max={props.max ?? 100} step={props.step ?? 1} value={[props.value ?? props.min ?? 0]} onValueChange={(v) => { setBinding("value", Array.isArray(v) ? v[0] : v); emit("change"); }} />
  </div>,
  Button: ({ props, emit }) => <Button variant={{ primary: "default", secondary: "secondary", danger: "destructive" }[props.variant || "primary"]} disabled={props.disabled ? true : undefined} onClick={() => emit("press")}>{props.label}</Button>,
  Link: ({ props, emit }) => <a href={props.href} class="text-sm font-medium text-primary underline cursor-pointer" onClick={(e) => { emit("press"); }}>{props.label}</a>,
  DropdownMenu: ({ props, setBinding, emit }) => <DropdownMenu>
    <DropdownMenuTrigger><Button variant="outline">{props.label}<Icon name="chevron-down" data-icon="inline-end" /></Button></DropdownMenuTrigger>
    <DropdownMenuContent align="start">{(props.items || []).map((it) => <DropdownMenuItem key={it.value} onSelect={() => { setBinding("value", it.value); emit("select"); }}>{it.label}{props.value === it.value ? <Icon name="check" class="ml-auto" /> : null}</DropdownMenuItem>)}</DropdownMenuContent>
  </DropdownMenu>,
  Toggle: ({ props, setBinding, emit }) => <Toggle variant={props.variant || "default"} pressed={!!props.pressed} onPressedChange={(v) => { setBinding("pressed", v); emit("change"); }}>{props.label}</Toggle>,
  ToggleGroup: ({ props, setBinding, emit }) => <ToggleGroup type={props.type || "single"} value={props.value} onValueChange={(v) => { setBinding("value", v); emit("change"); }} variant="outline">
    {(props.items || []).map((it) => <ToggleGroupItem key={it.value} value={it.value}>{it.label}</ToggleGroupItem>)}
  </ToggleGroup>,
  ButtonGroup: ({ props, setBinding, emit }) => <ButtonGroup>
    {(props.buttons || []).map((b) => <Button key={b.value} variant={props.selected === b.value ? "default" : "outline"} onClick={() => { setBinding("selected", b.value); emit("change"); }}>{b.label}</Button>)}
  </ButtonGroup>,
  Pagination: ({ props, setBinding, emit }) => {
    const page = props.page || 1, total = props.totalPages || 1;
    const go = (p) => { if (p >= 1 && p <= total) { setBinding("page", p); emit("change"); } };
    return <Pagination><PaginationContent>
      <PaginationItem><PaginationPrevious onClick={() => go(page - 1)} /></PaginationItem>
      {pageRange(page, total).map((p, i) => <PaginationItem key={i}>{p === "…" ? <PaginationEllipsis /> : <PaginationLink isActive={p === page ? true : undefined} onClick={() => go(p)}>{String(p)}</PaginationLink>}</PaginationItem>)}
      <PaginationItem><PaginationNext onClick={() => go(page + 1)} /></PaginationItem>
    </PaginationContent></Pagination>;
  },
};
