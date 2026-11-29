import { ChartBarActive } from "../components/blocks/chart-bar-active/chart-bar-active.js";
import { ChartBarDefault } from "../components/blocks/chart-bar-default/chart-bar-default.js";
import { ChartBarHorizontal } from "../components/blocks/chart-bar-horizontal/chart-bar-horizontal.js";
import { ChartBarInteractive } from "../components/blocks/chart-bar-interactive/chart-bar-interactive.js";
import { ChartBarLabel } from "../components/blocks/chart-bar-label/chart-bar-label.js";
import { ChartBarLabelCustom } from "../components/blocks/chart-bar-label-custom/chart-bar-label-custom.js";
import { ChartBarMixed } from "../components/blocks/chart-bar-mixed/chart-bar-mixed.js";
import { ChartBarMultiple } from "../components/blocks/chart-bar-multiple/chart-bar-multiple.js";
import { ChartBarNegative } from "../components/blocks/chart-bar-negative/chart-bar-negative.js";
import { ChartBarStacked } from "../components/blocks/chart-bar-stacked/chart-bar-stacked.js";

export default [{ title: "Bar charts", render: () => <div class="flex w-full flex-col items-center gap-4">
  <div class="w-full max-w-[776px]"><ChartBarInteractive /></div>
  <div class="flex w-full flex-wrap justify-center gap-4">
  <div class="w-[380px]"><ChartBarActive /></div>
  <div class="w-[380px]"><ChartBarDefault /></div>
  <div class="w-[380px]"><ChartBarHorizontal /></div>
  <div class="w-[380px]"><ChartBarLabel /></div>
  <div class="w-[380px]"><ChartBarLabelCustom /></div>
  <div class="w-[380px]"><ChartBarMixed /></div>
  <div class="w-[380px]"><ChartBarMultiple /></div>
  <div class="w-[380px]"><ChartBarNegative /></div>
  <div class="w-[380px]"><ChartBarStacked /></div>
  </div>
</div> }];
