import { takeClass } from "@/lib/utils.js";
import { Badge } from "@/components/ui/badge.js";
import { Button } from "@/components/ui/button.js";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart.js";
import { AreaChart, Area, CartesianGrid, XAxis } from "@/components/charts/recharts.js";
import { Checkbox } from "@/components/ui/checkbox.js";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer.js";
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.js";
import { Input } from "@/components/ui/input.js";
import { Label } from "@/components/ui/label.js";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.js";
import { Separator } from "@/components/ui/separator.js";
import { toast } from "@/components/ui/sonner.js";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.js";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs.js";
import { Icon } from "@/lib/icons.js";

// Sciter: no @tanstack/react-table or dnd-kit. A small table model lives in DataTable: sorting (click a
// column header: ascending → descending → off), row selection, column visibility, pagination and tabs.
// Rows are reordered by dragging the grip handle (mouse capture, no animation).

function isMobile() {
  try { return Window.this.box("dimension", "client")[0] < 768; } catch { return false; }
}

// Accessor columns, in display order. `hide: false` columns are not listed in the Columns menu.
const COLUMNS = [
  { id: "header", label: "Header", hide: false },
  { id: "type", label: "Section Type" },
  { id: "status", label: "Status" },
  { id: "target", label: "Target", right: true, numeric: true },
  { id: "limit", label: "Limit", right: true, numeric: true },
  { id: "reviewer", label: "Reviewer" },
];

const saveCell = (item) => toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
  loading: `Saving ${item.header}`, success: "Done", error: "Error",
});

const drawerData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];
const drawerConfig = {
  desktop: { label: "Desktop", color: "var(--primary)" },
  mobile: { label: "Mobile", color: "var(--primary)" },
};

function TableCellViewer({ item }) {
  const mobile = isMobile();
  return <Drawer swipeDirection={mobile ? "down" : "right"}>
    <DrawerTrigger>
      <Button id={"row-" + item.id + "-open"} variant="link" class="w-fit px-0 text-left text-foreground">{item.header}</Button>
    </DrawerTrigger>
    <DrawerContent>
      <DrawerHeader class="gap-1">
        <DrawerTitle>{item.header}</DrawerTitle>
        <DrawerDescription>Showing total visitors for the last 6 months</DrawerDescription>
      </DrawerHeader>
      <div class="flex flex-col gap-4 overflow-y-auto px-4 text-sm">
        {!mobile ? [
          <ChartContainer config={drawerConfig}>
            <AreaChart accessibilityLayer data={drawerData} margin={{ left: 0, right: 10 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => value.slice(0, 3)} hide />
              <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
              <Area dataKey="mobile" type="natural" fill="var(--color-mobile)" fillOpacity={0.6} stroke="var(--color-mobile)" stackId="a" />
              <Area dataKey="desktop" type="natural" fill="var(--color-desktop)" fillOpacity={0.4} stroke="var(--color-desktop)" stackId="a" />
            </AreaChart>
          </ChartContainer>,
          <Separator />,
          <div class="flex flex-col gap-2">
            <div class="flex gap-2 leading-none font-medium">Trending up by 5.2% this month{" "}<Icon name="trending-up" class="size-4" /></div>
            <div class="text-muted-foreground">
              Showing total visitors for the last 6 months. This is just some random text to test the layout. It spans multiple lines and should wrap around.
            </div>
          </div>,
          <Separator />,
        ] : null}
        <form class="flex flex-col gap-4">
          <div class="flex flex-col gap-3">
            <Label for="header">Header</Label>
            <Input id="header" value={item.header} />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col gap-3">
              <Label for="type">Type</Label>
              <Select defaultValue={item.type}>
                <SelectTrigger id="type" class="w-full"><SelectValue placeholder="Select a type" /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="Table of Contents">Table of Contents</SelectItem>
                    <SelectItem value="Executive Summary">Executive Summary</SelectItem>
                    <SelectItem value="Technical Approach">Technical Approach</SelectItem>
                    <SelectItem value="Design">Design</SelectItem>
                    <SelectItem value="Capabilities">Capabilities</SelectItem>
                    <SelectItem value="Focus Documents">Focus Documents</SelectItem>
                    <SelectItem value="Narrative">Narrative</SelectItem>
                    <SelectItem value="Cover Page">Cover Page</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div class="flex flex-col gap-3">
              <Label for="status">Status</Label>
              <Select defaultValue={item.status}>
                <SelectTrigger id="status" class="w-full"><SelectValue placeholder="Select a status" /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="Done">Done</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Not Started">Not Started</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col gap-3">
              <Label for="target">Target</Label>
              <Input id="target" value={item.target} />
            </div>
            <div class="flex flex-col gap-3">
              <Label for="limit">Limit</Label>
              <Input id="limit" value={item.limit} />
            </div>
          </div>
          <div class="flex flex-col gap-3">
            <Label for="reviewer">Reviewer</Label>
            <Select defaultValue={item.reviewer}>
              <SelectTrigger id="reviewer" class="w-full"><SelectValue placeholder="Select a reviewer" /></SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="Eddie Lake">Eddie Lake</SelectItem>
                  <SelectItem value="Jamik Tashpulatov">Jamik Tashpulatov</SelectItem>
                  <SelectItem value="Emily Whalen">Emily Whalen</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </form>
      </div>
      <DrawerFooter>
        <Button>Submit</Button>
        <DrawerClose><Button variant="outline">Done</Button></DrawerClose>
      </DrawerFooter>
    </DrawerContent>
  </Drawer>;
}

const inputCls = "h-8 w-16 border-transparent bg-transparent text-right shadow-none hover:bg-input/30 focus-visible:border focus-visible:bg-background dark:bg-transparent dark:hover:bg-input/30 dark:focus-visible:bg-input/30";

function renderCell(id, item) {
  switch (id) {
    case "header": return <TableCellViewer item={item} />;
    case "type": return <div class="w-32"><Badge variant="outline" class="px-1.5 text-muted-foreground">{item.type}</Badge></div>;
    case "status": return <Badge variant="outline" class="px-1.5 text-muted-foreground">
      {item.status === "Done" ? <Icon name="circle-check" class="fill-green-500 dark:fill-green-400" /> : <Icon name="loader" />}
      {item.status}
    </Badge>;
    case "target":
    case "limit": return <form>
      <Label for={`${item.id}-${id}`} class="sr-only">{id === "target" ? "Target" : "Limit"}</Label>
      <Input class={inputCls} value={item[id]} id={`${item.id}-${id}`} data-save={item.id} />
    </form>;
    case "reviewer": {
      if (item.reviewer !== "Assign reviewer") return item.reviewer;
      return [
        <Label for={`${item.id}-reviewer`} class="sr-only">Reviewer</Label>,
        <Select items={[{ label: "Eddie Lake", value: "Eddie Lake" }, { label: "Jamik Tashpulatov", value: "Jamik Tashpulatov" }]}>
          <SelectTrigger class="w-38 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate" size="sm" id={`${item.id}-reviewer`}>
            <SelectValue placeholder="Assign reviewer" />
          </SelectTrigger>
          <SelectContent align="end">
            <SelectGroup>
              <SelectItem value="Eddie Lake">Eddie Lake</SelectItem>
              <SelectItem value="Jamik Tashpulatov">Jamik Tashpulatov</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>,
      ];
    }
  }
  return null;
}

function SortIcon({ dir }) {
  if (dir === "asc") return <Icon name="arrow-up" class="size-3.5" />;
  if (dir === "desc") return <Icon name="arrow-down" class="size-3.5" />;
  return <Icon name="chevrons-up-down" class="size-3.5 opacity-50" />;
}

export class DataTable extends Element {
  rows = null;             // data in display order (drag reordering changes it)
  selected = new Set();    // row ids
  hidden = new Set();      // hidden column ids
  sorting = null;          // { id, desc }
  pageIndex = 0;
  pageSize = 10;
  tab = "outline";
  drag = null;

  this(props) {
    takeClass(this, props);
    this.props = props;
    if (!this.rows) this.rows = [...(props.data || [])];
  }

  get sortedRows() {
    const s = this.sorting;
    if (!s) return this.rows;
    const col = COLUMNS.find((c) => c.id === s.id);
    const out = [...this.rows].sort((a, b) => {
      const x = a[s.id], y = b[s.id];
      const r = col?.numeric ? Number(x) - Number(y) : String(x).localeCompare(String(y));
      return s.desc ? -r : r;
    });
    return out;
  }
  get pageCount() { return Math.max(1, Math.ceil(this.rows.length / this.pageSize)); }
  get pageRows() { const start = this.pageIndex * this.pageSize; return this.sortedRows.slice(start, start + this.pageSize); }

  update() { this.componentUpdate(); }
  setPage(i) { this.pageIndex = Math.min(Math.max(0, i), this.pageCount - 1); this.update(); }
  toggleSort(id) {
    const s = this.sorting;
    this.sorting = !s || s.id !== id ? { id, desc: false } : !s.desc ? { id, desc: true } : null;
    this.update();
  }
  toggleRow(id, v) { v ? this.selected.add(id) : this.selected.delete(id); this.update(); }
  togglePage(v) { for (const r of this.pageRows) v ? this.selected.add(r.id) : this.selected.delete(r.id); this.update(); }

  ["on click at [data-sort]"](evt, el) { this.toggleSort(el.getAttribute("data-sort")); return true; }
  ["on keydown at input[data-save]"](evt, el) {
    if (evt.code !== "Enter") return false;
    const item = this.rows.find((r) => String(r.id) === el.getAttribute("data-save"));
    if (item) saveCell(item);
    return true;
  }
  ["on submit"]() { return true; } // the cell forms save on Enter instead

  // drag reordering: press the grip, move over other rows, release (only while unsorted)
  ["on ^mousedown"](evt) { // sinking: the grip button consumes mousedown
    const el = evt.target?.closest?.("[data-drag]");
    if (!el || this.sorting) return false;
    this.drag = Number(el.getAttribute("data-drag"));
    try { this.state.capture(true); } catch {}
    this.update();
    return true;
  }
  ["on mousemove"](evt) {
    if (this.drag == null) return false;
    // with the mouse captured the target is this element: find the row under the pointer by position
    let over = null;
    for (const tr of this.querySelectorAll("tr[data-row]")) {
      const r = tr.getBoundingClientRect();
      if (evt.clientY >= r.top && evt.clientY < r.bottom) { over = Number(tr.getAttribute("data-row")); break; }
    }
    if (over != null && over !== this.drag) {
      const from = this.rows.findIndex((r) => r.id === this.drag);
      const to = this.rows.findIndex((r) => r.id === over);
      if (from >= 0 && to >= 0) { const [m] = this.rows.splice(from, 1); this.rows.splice(to, 0, m); this.update(); }
    }
    return true;
  }
  ["on mouseup"]() {
    if (this.drag == null) return false;
    this.drag = null;
    try { this.state.capture(false); } catch {}
    this.update();
    return true;
  }

  render() {
    const visible = COLUMNS.filter((c) => !this.hidden.has(c.id));
    const page = this.pageRows;
    const pageSelected = page.filter((r) => this.selected.has(r.id)).length;
    const all = page.length > 0 && pageSelected === page.length;
    const some = pageSelected > 0 && !all;
    const canPrev = this.pageIndex > 0, canNext = this.pageIndex < this.pageCount - 1;
    const sortDir = (id) => this.sorting?.id === id ? (this.sorting.desc ? "desc" : "asc") : null;
    const colCount = visible.length + 3;
    const setTab = (v) => { if (v && v !== this.tab) { this.tab = v; this.update(); } };

    // Sciter: a class component cannot render another class component (Tabs) as its root, so a plain wrapper
    return <div class="flex w-full flex-col"><Tabs value={this.tab} onValueChange={setTab} class="w-full flex-col justify-start gap-6">
      <div class="flex items-center justify-between px-4 lg:px-6">
        <Select value={this.tab} onValueChange={setTab}
          items={[{ label: "Outline", value: "outline" }, { label: "Past Performance", value: "past-performance" }, { label: "Key Personnel", value: "key-personnel" }, { label: "Focus Documents", value: "focus-documents" }]}>
          <SelectTrigger class="flex w-fit xl:hidden" size="sm" id="view-selector">
            <SelectValue placeholder="Select a view" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="outline">Outline</SelectItem>
              <SelectItem value="past-performance">Past Performance</SelectItem>
              <SelectItem value="key-personnel">Key Personnel</SelectItem>
              <SelectItem value="focus-documents">Focus Documents</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
        <TabsList class="hidden **:data-[slot=badge]:size-5 **:data-[slot=badge]:rounded-full **:data-[slot=badge]:bg-muted-foreground/30 **:data-[slot=badge]:px-1 xl:flex">
          <TabsTrigger id="tab-outline" value="outline">Outline</TabsTrigger>
          <TabsTrigger id="tab-past" value="past-performance">Past Performance <Badge variant="secondary">3</Badge></TabsTrigger>
          <TabsTrigger id="tab-personnel" value="key-personnel">Key Personnel <Badge variant="secondary">2</Badge></TabsTrigger>
          <TabsTrigger id="tab-focus" value="focus-documents">Focus Documents</TabsTrigger>
        </TabsList>
        <div class="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button id="columns-menu" variant="outline" size="sm">
                <Icon name="columns-3" data-icon="inline-start" />
                Columns
                <Icon name="chevron-down" data-icon="inline-end" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" class="w-32">
              {COLUMNS.filter((c) => c.hide !== false).map((c) => <DropdownMenuCheckboxItem key={c.id} class="capitalize" keepOpen
                checked={!this.hidden.has(c.id)} onCheckedChange={(value) => { value ? this.hidden.delete(c.id) : this.hidden.add(c.id); this.update(); }}>
                {c.id}
              </DropdownMenuCheckboxItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm">
            <Icon name="plus" />
            <span class="hidden lg:inline">Add Section</span>
          </Button>
        </div>
        {/* Sciter: last, so the sr-only label does not take a justify-between slot */}
        <Label for="view-selector" class="sr-only">View</Label>
      </div>
      {/* Sciter: flex-1 (height: *) + overflow-auto collapses inside the content-sized tabs, so min-h-max */}
      <TabsContent value="outline" class="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6 min-h-max">
        {/* Sciter: overflow hidden keeps the table min-content width (the window grew); overflow-x auto does not */}
        <div class="overflow-hidden rounded-lg border" style="overflow-x: auto">
          <Table>
            <TableHeader class="sticky top-0 z-10 bg-muted">
              <TableRow>
                <TableHead />
                <TableHead>
                  <div class="flex items-center justify-center">
                    <Checkbox id="select-all" checked={all ? true : some ? "indeterminate" : false} onCheckedChange={() => this.togglePage(!all)} aria-label="Select all" />
                  </div>
                </TableHead>
                {visible.map((c) => <TableHead key={c.id}>
                  <div class={c.right ? "flex w-full justify-end" : "flex"}>
                    <button data-sort={c.id} id={"sort-" + c.id} class="inline-flex items-center gap-1 font-medium hover:text-foreground">
                      {c.label}<SortIcon dir={sortDir(c.id)} />
                    </button>
                  </div>
                </TableHead>)}
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody class="**:data-[slot=table-cell]:first:w-8">
              {page.length ? page.map((row) => <TableRow key={row.id} data-row={row.id}
                data-state={this.selected.has(row.id) ? "selected" : undefined} data-dragging={this.drag === row.id ? "true" : "false"}
                class="data-[dragging=true]:opacity-80">
                <TableCell>
                  <Button data-drag={row.id} variant="ghost" size="icon" class="size-7 text-muted-foreground hover:bg-transparent">
                    <Icon name="grip-vertical" class="size-3 text-muted-foreground" />
                    <span class="sr-only">Drag to reorder</span>
                  </Button>
                </TableCell>
                <TableCell>
                  <div class="flex items-center justify-center">
                    <Checkbox id={"select-" + row.id} checked={this.selected.has(row.id)} onCheckedChange={(value) => this.toggleRow(row.id, !!value)} aria-label="Select row" />
                  </div>
                </TableCell>
                {visible.map((c) => <TableCell key={c.id}>{renderCell(c.id, row)}</TableCell>)}
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost" class="flex size-8 text-muted-foreground data-open:bg-muted" size="icon">
                        <Icon name="ellipsis-vertical" />
                        <span class="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" class="w-32">
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Make a copy</DropdownMenuItem>
                      <DropdownMenuItem>Favorite</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>) : <TableRow>
                <TableCell colSpan={colCount} class="h-24 text-center">No results.</TableCell>
              </TableRow>}
            </TableBody>
          </Table>
        </div>
        <div class="flex items-center justify-between px-4">
          <div class="hidden flex-1 text-sm text-muted-foreground lg:flex">
            {this.selected.size} of{" "}{this.rows.length} row(s) selected.
          </div>
          {/* Sciter: in a flex row w-full (width: *) outranks lg:w-fit, so max-lg:w-full */}
          <div class="flex max-lg:w-full items-center gap-8 lg:w-fit">
            <div class="hidden items-center gap-2 lg:flex">
              <Label for="rows-per-page" class="text-sm font-medium">Rows per page</Label>
              <Select value={`${this.pageSize}`} onValueChange={(value) => { this.pageSize = Number(value); this.pageIndex = 0; this.update(); }}
                items={[10, 20, 30, 40, 50].map((pageSize) => ({ label: `${pageSize}`, value: `${pageSize}` }))}>
                <SelectTrigger size="sm" class="w-20" id="rows-per-page">
                  <SelectValue placeholder={`${this.pageSize}`} />
                </SelectTrigger>
                <SelectContent side="top">
                  <SelectGroup>
                    {[10, 20, 30, 40, 50].map((pageSize) => <SelectItem key={pageSize} value={`${pageSize}`}>{pageSize}</SelectItem>)}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div class="flex w-fit items-center justify-center text-sm font-medium">
              Page {this.pageIndex + 1} of{" "}{this.pageCount}
            </div>
            <div class="ml-auto flex items-center gap-2 lg:ml-0">
              <Button id="page-first" variant="outline" class="hidden h-8 w-8 p-0 lg:flex" onClick={() => this.setPage(0)} disabled={!canPrev}>
                <span class="sr-only">Go to first page</span>
                <Icon name="chevrons-left" />
              </Button>
              <Button id="page-prev" variant="outline" class="size-8" size="icon" onClick={() => this.setPage(this.pageIndex - 1)} disabled={!canPrev}>
                <span class="sr-only">Go to previous page</span>
                <Icon name="chevron-left" />
              </Button>
              <Button id="page-next" variant="outline" class="size-8" size="icon" onClick={() => this.setPage(this.pageIndex + 1)} disabled={!canNext}>
                <span class="sr-only">Go to next page</span>
                <Icon name="chevron-right" />
              </Button>
              <Button id="page-last" variant="outline" class="hidden size-8 lg:flex" size="icon" onClick={() => this.setPage(this.pageCount - 1)} disabled={!canNext}>
                <span class="sr-only">Go to last page</span>
                <Icon name="chevrons-right" />
              </Button>
            </div>
          </div>
        </div>
      </TabsContent>
      <TabsContent value="past-performance" class="flex flex-col px-4 lg:px-6">
        <div class="w-full flex-1 rounded-lg border border-dashed" style="height: width(56.25%)"></div>
      </TabsContent>
      <TabsContent value="key-personnel" class="flex flex-col px-4 lg:px-6">
        <div class="w-full flex-1 rounded-lg border border-dashed" style="height: width(56.25%)"></div>
      </TabsContent>
      <TabsContent value="focus-documents" class="flex flex-col px-4 lg:px-6">
        <div class="w-full flex-1 rounded-lg border border-dashed" style="height: width(56.25%)"></div>
      </TabsContent>
    </Tabs></div>;
  }
}
