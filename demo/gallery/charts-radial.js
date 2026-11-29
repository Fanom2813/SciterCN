import { ChartRadialSimple } from "../components/blocks/chart-radial-simple/chart-radial-simple.js";
import { ChartRadialGrid } from "../components/blocks/chart-radial-grid/chart-radial-grid.js";
import { ChartRadialLabel } from "../components/blocks/chart-radial-label/chart-radial-label.js";
import { ChartRadialText } from "../components/blocks/chart-radial-text/chart-radial-text.js";
import { ChartRadialShape } from "../components/blocks/chart-radial-shape/chart-radial-shape.js";
import { ChartRadialStacked } from "../components/blocks/chart-radial-stacked/chart-radial-stacked.js";

const w = (c) => <div class="w-[380px]">{c}</div>;

export default [{ title: "Radial charts", render: () => <div class="flex w-full flex-wrap justify-center gap-4">
  {w(<ChartRadialSimple />)}
  {w(<ChartRadialGrid />)}
  {w(<ChartRadialLabel />)}
  {w(<ChartRadialText />)}
  {w(<ChartRadialShape />)}
  {w(<ChartRadialStacked />)}
</div> }];
