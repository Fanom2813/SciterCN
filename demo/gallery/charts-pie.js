import { ChartPieSimple } from "../components/blocks/chart-pie-simple/chart-pie-simple.js";
import { ChartPieDonut } from "../components/blocks/chart-pie-donut/chart-pie-donut.js";
import { ChartPieDonutActive } from "../components/blocks/chart-pie-donut-active/chart-pie-donut-active.js";
import { ChartPieDonutText } from "../components/blocks/chart-pie-donut-text/chart-pie-donut-text.js";
import { ChartPieSeparatorNone } from "../components/blocks/chart-pie-separator-none/chart-pie-separator-none.js";
import { ChartPieLabel } from "../components/blocks/chart-pie-label/chart-pie-label.js";
import { ChartPieLabelCustom } from "../components/blocks/chart-pie-label-custom/chart-pie-label-custom.js";
import { ChartPieLabelList } from "../components/blocks/chart-pie-label-list/chart-pie-label-list.js";
import { ChartPieLegend } from "../components/blocks/chart-pie-legend/chart-pie-legend.js";
import { ChartPieStacked } from "../components/blocks/chart-pie-stacked/chart-pie-stacked.js";
import { ChartPieInteractive } from "../components/blocks/chart-pie-interactive/chart-pie-interactive.js";

const w = (c) => <div class="w-[380px]">{c}</div>;

export default [{ title: "Pie charts", render: () => <div class="flex w-full flex-wrap justify-center gap-4">
  {w(<ChartPieSimple />)}
  {w(<ChartPieDonut />)}
  {w(<ChartPieDonutActive />)}
  {w(<ChartPieDonutText />)}
  {w(<ChartPieSeparatorNone />)}
  {w(<ChartPieLabel />)}
  {w(<ChartPieLabelCustom />)}
  {w(<ChartPieLabelList />)}
  {w(<ChartPieLegend />)}
  {w(<ChartPieStacked />)}
  {w(<ChartPieInteractive />)}
</div> }];
