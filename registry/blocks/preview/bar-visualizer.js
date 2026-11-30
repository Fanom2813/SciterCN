import { cn, takeClass } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";

// Sciter: demo mode only (no Web Audio / MediaStream). The fake volume bands and the highlight
// sequences follow shadcn; an element timer replaces requestAnimationFrame. Bar heights are in px of
// the h-40 box's 128px content height (Sciter resolves % heights of these flex items to 0).
const INNER_HEIGHT = 128;

const connectingSequence = (columns) => { const seq = []; for (let x = 0; x < columns; x++) seq.push([x, columns - 1 - x]); return seq; };
const listeningSequence = (columns) => [[Math.floor(columns / 2)], [-1]];
function sequenceFor(state, columns) {
  if (state === "thinking" || state === "listening") return listeningSequence(columns);
  if (state === "connecting" || state === "initializing") return connectingSequence(columns);
  if (state === undefined || state === "speaking") return [Array.from({ length: columns }, (_, i) => i)];
  return [[]];
}
const intervalFor = (state, columns) => state === "connecting" ? 2000 / columns : state === "thinking" ? 150 : state === "listening" ? 500 : 1000;

class BarVisualizer extends Element {
  bands = [];
  seqIndex = 0;
  lastStep = 0;
  start = Date.now() / 1000;
  this(props) { takeClass(this, props); this.props = props; }
  componentDidMount() { this.timer(50, () => { this.tick(); return true; }); }
  tick() {
    // out of view: nothing to draw, and each redraw costs a restyle of the page
    const view = this.getBoundingClientRect();
    if (view.bottom < 0 || view.top > Window.this.box("dimension", "client")[1]) return;
    const { state, barCount = 15 } = this.props;
    if (state === "speaking" || state === "listening") {
      const time = Date.now() / 1000 - this.start;
      const out = [];
      for (let i = 0; i < barCount; i++) {
        const base = Math.sin(time * 2 + i * 0.5) * 0.3 + 0.5;
        out.push(Math.max(0.1, Math.min(1, base + Math.random() * 0.2)));
      }
      this.bands = out;
    } else {
      this.bands = new Array(barCount).fill(0.2);
    }
    const now = Date.now();
    if (now - this.lastStep >= intervalFor(state, barCount)) { this.seqIndex++; this.lastStep = now; }
    this.componentUpdate();
  }
  render() {
    const { state, barCount = 15, minHeight = 20, maxHeight = 100, centerAlign = false } = this.props;
    if (state !== this.lastState) { this.lastState = state; this.seqIndex = 0; this.lastStep = Date.now(); }
    const seq = sequenceFor(state, barCount);
    const highlighted = seq[this.seqIndex % seq.length] || [];
    const bands = this.bands.length === barCount ? this.bands : new Array(barCount).fill(0.2);
    return <div data-state={state}
      class={cn("relative flex justify-center gap-1.5", centerAlign ? "items-center" : "items-end", "h-32 w-full overflow-hidden rounded-lg bg-muted p-4", this.userClass)}>
      {bands.map((volume, index) => {
        const heightPct = Math.min(maxHeight, Math.max(minHeight, volume * 100 + 5));
        const isHighlighted = highlighted.includes(index);
        return <div data-highlighted={isHighlighted ? "true" : "false"}
          class={cn("max-w-[12px] min-w-[8px] flex-1 transition-all duration-150", "rounded-full", "bg-border data-[highlighted=true]:bg-chart-3",
            state === "speaking" && "bg-chart-3", state === "thinking" && isHighlighted && "animate-pulse")}
          style={`height: ${(heightPct / 100 * INNER_HEIGHT).toFixed(1)}px`} />;
      })}
    </div>;
  }
}

export class BarVisualizerCard extends Element {
  state = "speaking";
  this(props) { takeClass(this, props); this.props = props; }
  ["on click at [data-viz-state]"](evt, el) { this.state = el.getAttribute("data-viz-state"); this.componentUpdate(); return true; }
  render() {
    const s = this.state;
    return <div class={cn("flex flex-col", this.userClass)}>
      <Card>
        <CardHeader>
          <CardTitle>Audio Frequency Visualizer</CardTitle>
          <CardDescription>Real-time frequency band visualization with animated state transitions</CardDescription>
        </CardHeader>
        <CardContent>
          <BarVisualizer state={s} demo={true} barCount={20} minHeight={15} maxHeight={90} class="h-40 max-w-full" />
        </CardContent>
        <CardFooter class="gap-2">
          <Button id="viz-connecting" data-viz-state="connecting" size="sm" variant={s === "connecting" ? "default" : "outline"}>Connecting</Button>
          <Button id="viz-listening" data-viz-state="listening" size="sm" variant={s === "listening" ? "default" : "outline"}>Listening</Button>
          <Button id="viz-speaking" data-viz-state="speaking" size="sm" variant={s === "speaking" ? "default" : "outline"}>Speaking</Button>
        </CardFooter>
      </Card>
    </div>;
  }
}
