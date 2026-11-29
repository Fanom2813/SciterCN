// @name progress
// @description Displays an indicator showing the completion progress of a task, typically displayed as a progress bar.
// Sciter: plain divs; the indicator width is value% of the track (transition-all animates changes).
// ProgressLabel / ProgressValue children render above the track; ProgressValue shows "66%" by default.
//   <Progress value={66}><ProgressLabel>Upload</ProgressLabel><ProgressValue /></Progress>
import { cn, rest } from "../../lib/utils.js";
import { mapTree, isOf } from "../../lib/primitives.js";

function pct(value, min = 0, max = 100) {
  if (value == null || value === "") return null;
  const v = Math.min(max, Math.max(min, Number(value)));
  return ((v - min) / (max - min)) * 100;
}

export function Progress(props, kids) {
  const { value, min = 0, max = 100 } = props;
  const p = pct(value, Number(min), Number(max));
  const state = p == null ? "indeterminate" : p >= 100 ? "complete" : "progressing";
  const children = mapTree(kids, (k) => (isOf(k, ProgressValue, ProgressIndicator) ? Reactor.cloneOf(k, { percent: p, value }) : undefined));
  return <div data-slot="progress" role="progressbar" aria-valuemin={String(min)} aria-valuemax={String(max)} aria-valuenow={p == null ? undefined : String(value)}
    data-progressing={state === "progressing" ? "" : undefined} data-complete={state === "complete" ? "" : undefined} data-indeterminate={state === "indeterminate" ? "" : undefined}
    class={cn("flex flex-wrap gap-3", props.class)} {...rest(props, "value", "min", "max")}>
    {children}
    <ProgressTrack>
      <ProgressIndicator percent={p} />
    </ProgressTrack>
  </div>;
}

export function ProgressTrack(props, kids) {
  return <div data-slot="progress-track" class={cn("bg-muted h-1 rounded-full relative flex w-full items-center overflow-x-hidden", props.class)} {...rest(props)}>{kids}</div>;
}

export function ProgressIndicator(props) {
  const p = props.percent;
  return <div data-slot="progress-indicator" class={cn("bg-primary h-full transition-all", props.class)}
    style={`width: ${p == null ? 0 : p}%;${props.style ? " " + props.style : ""}`} {...rest(props, "percent", "value", "style")} />;
}

export function ProgressLabel(props, kids) {
  return <span data-slot="progress-label" class={cn("text-sm font-medium", props.class)} {...rest(props)}>{kids}</span>;
}

export function ProgressValue(props, kids) {
  const p = props.percent;
  const text = kids && kids.length ? kids : p == null ? "" : `${Math.round(p)}%`;
  return <span data-slot="progress-value" class={cn("text-muted-foreground ml-auto text-sm tabular-nums", props.class)} {...rest(props, "percent", "value")}>{text}</span>;
}
