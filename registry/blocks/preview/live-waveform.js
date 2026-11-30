import { cn, takeClass } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";

// Sciter: shadcn draws on a <canvas> from the microphone (getUserMedia + AnalyserNode). Sciter has no
// Web Audio, so "listening" plays a simulated signal; "processing" is shadcn's wave formula. The bars
// are an inline SVG redrawn by an element timer; the edge fade is a per-bar opacity ramp.
class LiveWaveform extends Element {
  width = 300;
  time = 0;
  bars = [];      // static mode values
  history = [];   // scrolling mode values
  this(props) { takeClass(this, props); this.props = props; }

  componentDidMount() {
    this.post(() => this.measure());
    this.timer(33, () => { try { this.tick(); } catch (e) { console.error(e); } return true; });
  }
  measure() {
    let w = 0;
    try { w = this.getBoundingClientRect().width; } catch {}
    if (w > 0 && Math.abs(w - this.width) > 1) { this.width = w; this.componentUpdate(); }
  }
  tick() {
    // out of view: nothing to draw, and each redraw costs a restyle of the page
    const view = this.getBoundingClientRect();
    if (view.bottom < 0 || view.top > Window.this.box("dimension", "client")[1]) return;
    this.measure();
    const { active, processing, mode = "static", barWidth = 3, barGap = 1, historySize = 60 } = this.props;
    const count = Math.max(1, Math.floor(this.width / (barWidth + barGap)));
    if (processing && !active) {
      this.time += 0.03;
      const t = this.time, out = [];
      const half = Math.floor(count / 2) || 1;
      for (let i = 0; i < count; i++) {
        const n = mode === "static" ? (i - half) / half : (i - count / 2) / (count / 2);
        const centerWeight = 1 - Math.abs(n) * 0.4;
        const w = mode === "static"
          ? Math.sin(t * 1.5 + n * 3) * 0.25 + Math.sin(t * 0.8 - n * 2) * 0.2 + Math.cos(t * 2 + n) * 0.15
          : Math.sin(t * 1.5 + i * 0.15) * 0.25 + Math.sin(t * 0.8 - i * 0.1) * 0.2 + Math.cos(t * 2 + i * 0.05) * 0.15;
        out.push(Math.max(0.05, Math.min(1, (0.2 + w) * centerWeight)));
      }
      if (mode === "static") this.bars = out; else this.history = out;
    } else if (active) {
      this.time += 0.033;
      // simulated microphone level: a few beating sines plus noise
      const level = () => Math.max(0.05, Math.min(1, 0.35 + Math.sin(this.time * 7) * 0.2 + Math.sin(this.time * 2.3) * 0.15 + (Math.random() - 0.5) * 0.5));
      if (mode === "static") {
        const out = [];
        const half = count / 2;
        for (let i = 0; i < count; i++) {
          const d = Math.abs(i - half) / half;
          out.push(Math.max(0.05, Math.min(1, level() * (1 - d * 0.6))));
        }
        this.bars = out;
      } else {
        this.history.push(level());
        if (this.history.length > historySize) this.history.shift();
      }
    } else {
      // fade to idle
      const fade = (a) => a.map((v) => v * 0.9);
      this.bars = fade(this.bars); this.history = fade(this.history);
      if (this.bars.length && this.bars.every((v) => v < 0.01)) this.bars = [];
      if (this.history.length && this.history.every((v) => v < 0.01)) this.history = [];
    }
    this.componentUpdate();
  }

  render() {
    const { active, processing, height = 64, barWidth = 3, barGap = 1, barRadius = 1.5, barColor = "gray",
      barHeight = 4, fadeEdges = true, fadeWidth = 24, mode = "static" } = this.props;
    const W = this.width, H = height, step = barWidth + barGap, cy = H / 2;
    const count = Math.floor(W / step);
    const rects = [];
    const pushBar = (x, value) => {
      const bh = Math.max(barHeight, value * H * 0.8);
      let alpha = 0.4 + value * 0.6;
      if (fadeEdges && fadeWidth > 0) {
        const fw = Math.min(W * 0.3, fadeWidth);
        const edge = Math.min(x + barWidth / 2, W - x - barWidth / 2);
        if (edge < fw) alpha *= Math.max(0, edge / fw);
      }
      rects.push(<rect x={x.toFixed(1)} y={(cy - bh / 2).toFixed(1)} width={barWidth} height={bh.toFixed(1)} rx={barRadius} fill={barColor} fill-opacity={alpha.toFixed(2)} />);
    };
    if (mode === "static") {
      for (let i = 0; i < count && i < this.bars.length; i++) pushBar(i * step, this.bars[i] || 0.1);
    } else {
      const h = this.history;
      for (let i = 0; i < count && i < h.length; i++) pushBar(W - (i + 1) * step, h[h.length - 1 - i] || 0.1);
    }
    const idle = !active && !processing;
    return <div class={cn("relative h-full w-full", this.userClass)} style={`height: ${H}px`}
      aria-label={active ? "Live audio waveform" : processing ? "Processing audio" : "Audio waveform idle"} role="img">
      {idle ? <div class="absolute top-1/2 right-0 left-0 -translate-y-1/2 border-t-2 border-dotted border-muted-foreground/20" /> : null}
      <svg class="block h-full w-full" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">{rects}</svg>
    </div>;
  }
}

export class LiveWaveformCard extends Element {
  active = false;
  processing = true;
  mode = "static";
  this(props) { takeClass(this, props); this.props = props; }

  ["on click at [data-wave=active]"]() {
    this.active = !this.active;
    if (this.active) this.processing = false;
    this.componentUpdate(); return true;
  }
  ["on click at [data-wave=processing]"]() {
    this.processing = !this.processing;
    if (this.processing) this.active = false;
    this.componentUpdate(); return true;
  }
  ["on click at [data-wave=mode]"]() {
    this.mode = this.mode === "static" ? "scrolling" : "static";
    this.componentUpdate(); return true;
  }

  render() {
    const { active, processing, mode } = this;
    return <div class="flex flex-col">
      <Card>
        <CardHeader>
          <CardTitle>Live Audio Waveform</CardTitle>
          <CardDescription>Real-time microphone input visualization with audio reactivity</CardDescription>
        </CardHeader>
        <CardContent>
          <LiveWaveform active={active} processing={processing} height={80} barWidth={3} barGap={2} mode={mode} fadeEdges={true} barColor="gray" historySize={120} />
        </CardContent>
        <CardFooter class="gap-2">
          <Button id="wave-active" data-wave="active" size="sm" variant={active ? "default" : "outline"}>{active ? "Stop" : "Start"} Listening</Button>
          <Button id="wave-processing" data-wave="processing" size="sm" variant={processing ? "default" : "outline"}>{processing ? "Stop" : "Start"} Processing</Button>
          <Button id="wave-mode" data-wave="mode" size="sm" variant="outline">{mode === "static" ? "Static" : "Scrolling"}</Button>
        </CardFooter>
      </Card>
    </div>;
  }
}
