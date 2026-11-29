import { Slider } from "../components/ui/slider.js";
import { Label } from "../components/ui/label.js";

export default [
  { title: "Default", render: () => <Slider id="slider-demo" defaultValue={[50]} max={100} step={1} class="w-full max-w-xs" /> },
  { title: "Range", render: () => <Slider id="slider-range" defaultValue={[25, 50]} max={100} step={5} class="w-full max-w-xs" /> },
  { title: "Multiple thumbs", render: () => <Slider defaultValue={[10, 20, 70]} max={100} step={10} class="w-full max-w-xs" /> },
  { title: "Controlled (label)", render: () => <div class="grid w-full max-w-xs gap-3">
    <div class="flex items-center justify-between gap-2"><Label for="slider-temp">Temperature</Label><span id="slider-temp-value" class="text-sm text-muted-foreground">0.3, 0.7</span></div>
    <Slider id="slider-temp" defaultValue={[0.3, 0.7]} min={0} max={1} step={0.1}
      onValueChange={(v) => { document.$("#slider-temp-value").textContent = v.join(", "); }} />
  </div> },
  { title: "Vertical / disabled", render: () => <>
    <div class="flex h-40 items-center gap-6">
      <Slider defaultValue={[50]} max={100} step={1} orientation="vertical" />
      <Slider defaultValue={[25]} max={100} step={1} orientation="vertical" />
    </div>
    <Slider defaultValue={[50]} max={100} step={1} disabled class="w-full max-w-xs" />
  </> },
];
