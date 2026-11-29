import { ChartAreaAxes } from "../components/blocks/chart-area-axes/chart-area-axes.js";
import { ChartAreaDefault } from "../components/blocks/chart-area-default/chart-area-default.js";
import { ChartAreaGradient } from "../components/blocks/chart-area-gradient/chart-area-gradient.js";
import { ChartAreaIcons } from "../components/blocks/chart-area-icons/chart-area-icons.js";
import { ChartAreaInteractive } from "../components/blocks/chart-area-interactive/chart-area-interactive.js";
import { ChartAreaLegend } from "../components/blocks/chart-area-legend/chart-area-legend.js";
import { ChartAreaLinear } from "../components/blocks/chart-area-linear/chart-area-linear.js";
import { ChartAreaStacked } from "../components/blocks/chart-area-stacked/chart-area-stacked.js";
import { ChartAreaStackedExpand } from "../components/blocks/chart-area-stacked-expand/chart-area-stacked-expand.js";
import { ChartAreaStep } from "../components/blocks/chart-area-step/chart-area-step.js";

export default [{ title: "Area charts", render: () => <div class="flex w-full flex-col items-center gap-4">
  <div class="w-full max-w-[776px]"><ChartAreaInteractive /></div>
  <div class="flex w-full flex-wrap justify-center gap-4">
  <div class="w-[380px]"><ChartAreaAxes /></div>
  <div class="w-[380px]"><ChartAreaDefault /></div>
  <div class="w-[380px]"><ChartAreaGradient /></div>
  <div class="w-[380px]"><ChartAreaIcons /></div>
  <div class="w-[380px]"><ChartAreaLegend /></div>
  <div class="w-[380px]"><ChartAreaLinear /></div>
  <div class="w-[380px]"><ChartAreaStacked /></div>
  <div class="w-[380px]"><ChartAreaStackedExpand /></div>
  <div class="w-[380px]"><ChartAreaStep /></div>
  </div>
</div> }];
