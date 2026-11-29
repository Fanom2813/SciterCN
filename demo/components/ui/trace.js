// @name trace
// @description Agent activity rows: tool calls, reasoning, sources, collapsible step details.
// @status partial
// @notes Running titles pulse instead of shimmering (no background-clip text in Sciter). The panel
//   opens without the height transition and long titles do not truncate: in Sciter an overflow-hidden
//   flex item collapses to its min-width/min-height, so the panel and title keep overflow visible.
// Sciter: TraceCollapsible is its own open-state root (open/defaultOpen/onOpenChange) that passes the
// state to its own trigger and content down the vnode tree; nested collapsibles keep their own state.
import { cn, rest, on } from "../../lib/utils.js";
import { Openable, mapTree, isOf } from "../../lib/primitives.js";
import { CollapsibleContent } from "./collapsible.js";
import { Icon } from "../../lib/icons.js";

export function Trace(props, kids) {
  return <div data-slot="trace"
    class={cn("gap-2 *:has-[>[data-slot=trace-line]]:rounded-md *:has-[>[data-slot=trace-line]]:focus-visible:ring-3 *:has-[>[data-slot=trace-line]]:focus-visible:ring-ring/50 flex w-full min-w-0 flex-col *:has-[>[data-slot=trace-line]]:flex *:has-[>[data-slot=trace-line]]:w-fit *:has-[>[data-slot=trace-line]]:max-w-full *:has-[>[data-slot=trace-line]]:min-w-0 *:has-[>[data-slot=trace-line]]:text-left *:has-[>[data-slot=trace-line]]:outline-none", props.class)}
    {...rest(props)}>{kids}</div>;
}

export function TraceLine(props, kids) {
  const { status } = props;
  return <span data-slot="trace-line" data-status={status}
    class={cn("gap-2 text-sm flex w-fit max-w-full min-w-0 items-center text-muted-foreground transition-colors in-[a,button]:cursor-pointer in-[a:hover,button:hover]:text-foreground data-[status=error]:text-destructive data-[status=error]:in-[a:hover,button:hover]:text-destructive data-[status=pending]:opacity-60 data-[status=running]:*:data-[slot=trace-title]:shimmer",
      // Sciter fallbacks: hover colour from the link/button parent, pulse for the shimmer
      "[a:hover>&]:text-foreground [button:hover>&]:text-foreground data-[status=error]:[a:hover>&]:text-destructive data-[status=error]:[button:hover>&]:text-destructive data-[status=running]:*:data-[slot=trace-title]:animate-pulse",
      props.class)}
    {...rest(props, "status")}>{kids}</span>;
}

export function TraceIcon(props, kids) {
  return <span data-slot="trace-icon" aria-hidden="true"
    class={cn("size-4 [&_svg:not([class*='size-'])]:size-4 [[data-slot=trace-title]~&]:-ml-1 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none", props.class)} {...rest(props)}>{kids}</span>;
}

export function TraceTitle(props, kids) {
  // min-w-min min-h-max: an overflow-hidden flex item collapses to its min size (0) in Sciter
  return <span data-slot="trace-title" class={cn("min-w-0 truncate motion-reduce:shimmer-none", "min-w-min min-h-max", props.class)} {...rest(props)}>{kids}</span>;
}

export function TraceDescription(props, kids) {
  return <span data-slot="trace-description" class={cn("shrink-0 text-muted-foreground/70 tabular-nums", props.class)} {...rest(props)}>{kids}</span>;
}

export class TraceCollapsible extends Openable {
  render() {
    const open = this.isOpen;
    const kids = mapTree(this.kids, (k) => {
      if (isOf(k, TraceCollapsibleTrigger, TraceCollapsibleContent)) return Reactor.cloneOf(k, { open });
      if (isOf(k, TraceCollapsible)) return k; // nested ones own their parts
    });
    return <div data-slot="trace-collapsible" data-open={open ? "" : undefined} data-closed={open ? undefined : ""} data-state={open ? "open" : "closed"}
      class={cn("flex w-full min-w-0 flex-col", this.userClass)}
      {...rest(this.props, "open", "defaultOpen", "onOpenChange")}>{kids}</div>;
  }
  ["on click at [data-slot=trace-collapsible-trigger]"](evt, t) {
    if (t.parentElement?.closest("[data-slot=trace-collapsible]") !== this) return;
    this.toggle();
    return true;
  }
}

export function TraceCollapsibleTrigger(props, kids) {
  const { open } = props;
  return <button type="button" data-slot="trace-collapsible-trigger" aria-expanded={open ? "true" : "false"} data-panel-open={open ? "" : undefined}
    data-state={open ? "open" : "closed"}
    class={cn("gap-1 rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 group/trace-collapsible-trigger flex w-fit max-w-full min-w-0 cursor-pointer items-center text-left text-muted-foreground transition-colors outline-none hover:text-foreground has-[[data-status=error]]:text-destructive",
      "border-0 bg-transparent p-0", props.class)}
    {...rest(props, "open")}>
    {kids}
    <TraceIcon class="transition-transform group-aria-expanded/trace-collapsible-trigger:rotate-90"><Icon name="chevron-right" /></TraceIcon>
  </button>;
}

export function TraceCollapsibleContent(props, kids) {
  const { open, keepMounted } = props;
  return <CollapsibleContent data-slot="trace-collapsible-content" open={open}
    class={cn("duration-200 h-(--collapsible-panel-height) min-w-0 overflow-hidden transition-[height] data-ending-style:h-0 data-starting-style:h-0", "h-auto overflow-visible")}
    {...rest(props, "open", "keepMounted", "class")}>
    <div data-slot="trace-collapsible-content-inner"
      class={cn("mt-2 mb-1 ml-[calc(--spacing(2)-1px)] border-l pr-1 pl-4 leading-relaxed min-w-0 wrap-break-word text-muted-foreground", "ml-[7px]", props.class)}>{kids}</div>
  </CollapsibleContent>;
}
