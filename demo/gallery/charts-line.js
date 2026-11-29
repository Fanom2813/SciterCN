import { ChartLineDefault } from "../components/blocks/chart-line-default/chart-line-default.js";
import { ChartLineDots } from "../components/blocks/chart-line-dots/chart-line-dots.js";
import { ChartLineDotsColors } from "../components/blocks/chart-line-dots-colors/chart-line-dots-colors.js";
import { ChartLineDotsCustom } from "../components/blocks/chart-line-dots-custom/chart-line-dots-custom.js";
import { ChartLineInteractive } from "../components/blocks/chart-line-interactive/chart-line-interactive.js";
import { ChartLineLabel } from "../components/blocks/chart-line-label/chart-line-label.js";
import { ChartLineLabelCustom } from "../components/blocks/chart-line-label-custom/chart-line-label-custom.js";
import { ChartLineLinear } from "../components/blocks/chart-line-linear/chart-line-linear.js";
import { ChartLineMultiple } from "../components/blocks/chart-line-multiple/chart-line-multiple.js";
import { ChartLineStep } from "../components/blocks/chart-line-step/chart-line-step.js";

export default [{ title: "Line charts", render: () => <div class="flex w-full flex-col items-center gap-4">
  <div class="w-full max-w-[776px]"><ChartLineInteractive /></div>
  <div class="flex w-full flex-wrap justify-center gap-4">
  <div class="w-[380px]"><ChartLineDefault /></div>
  <div class="w-[380px]"><ChartLineDots /></div>
  <div class="w-[380px]"><ChartLineDotsColors /></div>
  <div class="w-[380px]"><ChartLineDotsCustom /></div>
  <div class="w-[380px]"><ChartLineLabel /></div>
  <div class="w-[380px]"><ChartLineLabelCustom /></div>
  <div class="w-[380px]"><ChartLineLinear /></div>
  <div class="w-[380px]"><ChartLineMultiple /></div>
  <div class="w-[380px]"><ChartLineStep /></div>
  </div>
</div> }];
