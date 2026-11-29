// @name tabs
// @description A set of layered sections of content—known as tab panels—that are displayed one at a time.
// Sciter: the Tabs root keeps the value and passes it down the vnode tree (no context API needed);
// arrow keys move between triggers, Home/End jump.
//
//   <Tabs defaultValue="account"> <TabsList><TabsTrigger value="account">Account</TabsTrigger>…</TabsList>
//     <TabsContent value="account">…</TabsContent> </Tabs>
import { cn, cva, rest, on, takeClass } from "../../lib/utils.js";
import { mapTree, valueState, isOf } from "../../lib/primitives.js";

export class Tabs extends Element {
  #v = valueState(this);
  this(props = {}, kids = []) {
    takeClass(this, props); this.props = props; this.kids = kids; this.#v.sync(props); }
  get value() { return this.#v.get(); }
  set value(v) { this.#v.set(v, this.props); }
  render() {
    const { orientation = "horizontal" } = this.props;
    const value = this.#v.get();
    const kids = mapTree(this.kids, (k) => {
      if (isOf(k, TabsTrigger, TabsContent)) return Reactor.cloneOf(k, { active: k[1]?.value === value, orientation });
    });
    return <div data-slot="tabs" data-orientation={orientation} class={cn("gap-2 group/tabs flex data-horizontal:flex-col", this.userClass)} {...rest(this.props, "value", "defaultValue", "onValueChange", "orientation")}>{kids}</div>;
  }
  #own(t) { return t.closest("[data-slot=tabs]") === this; }
  ["on click at [data-slot=tabs-trigger]"](evt, t) {
    if (!this.#own(t)) return; // a nested Tabs' trigger
    if (!t.hasAttribute("data-disabled")) this.#v.set(t.getAttribute("data-value"), this.props);
  }
  ["on keydown at [data-slot=tabs-trigger]"](evt, t) {
    if (!this.#own(t)) return false;
    const horizontal = (this.props.orientation || "horizontal") === "horizontal";
    const keys = horizontal ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
    const list = [...this.querySelectorAll("[data-slot=tabs-trigger]:not([data-disabled])")].filter((x) => this.#own(x));
    let i = list.indexOf(t);
    if (evt.code === keys[1]) i = (i + 1) % list.length;
    else if (evt.code === keys[0]) i = (i - 1 + list.length) % list.length;
    else if (evt.code === "Home") i = 0;
    else if (evt.code === "End") i = list.length - 1;
    else return false;
    list[i].focus();
    this.#v.set(list[i].getAttribute("data-value"), this.props);
    return true;
  }
}

export const tabsListVariants = cva(
  "rounded-lg p-[3px] group-data-horizontal/tabs:h-8 data-[variant=line]:rounded-none group/tabs-list inline-flex w-fit items-center justify-center text-muted-foreground group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col",
  {
    variants: { variant: { default: "bg-muted", line: "gap-1 bg-transparent" } },
    defaultVariants: { variant: "default" },
  }
);

export function TabsList(props, kids) {
  const { variant = "default" } = props;
  return <div data-slot="tabs-list" role="tablist" data-variant={variant} class={tabsListVariants({ variant, class: props.class })} {...rest(props, "variant")}>{kids}</div>;
}

export function TabsTrigger(props, kids) {
  const { value, active, disabled } = props;
  return <button data-slot="tabs-trigger" role="tab" data-value={value} aria-selected={active ? "true" : "false"} tabindex={active ? "0" : "-1"}
    data-active={active ? "" : undefined} data-state={active ? "active" : "inactive"} data-disabled={on(disabled) ? "" : undefined} disabled={on(disabled) ? "" : undefined}
    class={cn(
      "gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-sm font-medium group-data-[variant=default]/tabs-list:data-active:shadow-sm group-data-[variant=line]/tabs-list:data-active:shadow-none [&_svg:not([class*='size-'])]:size-4 has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1 relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center whitespace-nowrap text-foreground/60 transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
      "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
      "data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground",
      "group-data-[variant=line]/tabs-list:rounded-none group-data-[variant=line]/tabs-list:data-active:border-b-foreground group-data-[variant=line]/tabs-list:border-b-2",
      props.class
    )} {...rest(props, "value", "active", "disabled", "orientation")}>{kids}</button>;
}

export function TabsContent(props, kids) {
  const { value, active } = props;
  if (!active && !on(props.forceMount)) return <div data-slot="tabs-content" data-value={value} hidden />;
  return <div data-slot="tabs-content" role="tabpanel" data-value={value} data-state={active ? "active" : "inactive"} hidden={active ? undefined : ""}
    class={cn("text-sm flex-1 outline-none", props.class)} {...rest(props, "value", "active", "forceMount", "orientation")}>{kids}</div>;
}
