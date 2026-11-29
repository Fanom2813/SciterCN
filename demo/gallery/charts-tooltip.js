import { ChartTooltipAdvanced } from "../components/blocks/chart-tooltip-advanced/chart-tooltip-advanced.js";
import { ChartTooltipDefault } from "../components/blocks/chart-tooltip-default/chart-tooltip-default.js";
import { ChartTooltipFormatter } from "../components/blocks/chart-tooltip-formatter/chart-tooltip-formatter.js";
import { ChartTooltipIcons } from "../components/blocks/chart-tooltip-icons/chart-tooltip-icons.js";
import { ChartTooltipIndicatorLine } from "../components/blocks/chart-tooltip-indicator-line/chart-tooltip-indicator-line.js";
import { ChartTooltipIndicatorNone } from "../components/blocks/chart-tooltip-indicator-none/chart-tooltip-indicator-none.js";
import { ChartTooltipLabelCustom } from "../components/blocks/chart-tooltip-label-custom/chart-tooltip-label-custom.js";
import { ChartTooltipLabelFormatter } from "../components/blocks/chart-tooltip-label-formatter/chart-tooltip-label-formatter.js";
import { ChartTooltipLabelNone } from "../components/blocks/chart-tooltip-label-none/chart-tooltip-label-none.js";

const card = (c) => <div class="w-[380px]">{c}</div>;

export default [{
  title: "Tooltip charts",
  render: () => <div class="flex w-full flex-wrap justify-center gap-4">
    {card(<ChartTooltipAdvanced />)}
    {card(<ChartTooltipDefault />)}
    {card(<ChartTooltipFormatter />)}
    {card(<ChartTooltipIcons />)}
    {card(<ChartTooltipIndicatorLine />)}
    {card(<ChartTooltipIndicatorNone />)}
    {card(<ChartTooltipLabelCustom />)}
    {card(<ChartTooltipLabelFormatter />)}
    {card(<ChartTooltipLabelNone />)}
  </div>,
}];
