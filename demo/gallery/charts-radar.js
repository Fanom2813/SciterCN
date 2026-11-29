import { ChartRadarDefault } from "../components/blocks/chart-radar-default/chart-radar-default.js";
import { ChartRadarDots } from "../components/blocks/chart-radar-dots/chart-radar-dots.js";
import { ChartRadarGridCircleFill } from "../components/blocks/chart-radar-grid-circle-fill/chart-radar-grid-circle-fill.js";
import { ChartRadarGridCircleNoLines } from "../components/blocks/chart-radar-grid-circle-no-lines/chart-radar-grid-circle-no-lines.js";
import { ChartRadarGridCircle } from "../components/blocks/chart-radar-grid-circle/chart-radar-grid-circle.js";
import { ChartRadarGridCustom } from "../components/blocks/chart-radar-grid-custom/chart-radar-grid-custom.js";
import { ChartRadarGridFill } from "../components/blocks/chart-radar-grid-fill/chart-radar-grid-fill.js";
import { ChartRadarGridNone } from "../components/blocks/chart-radar-grid-none/chart-radar-grid-none.js";
import { ChartRadarIcons } from "../components/blocks/chart-radar-icons/chart-radar-icons.js";
import { ChartRadarLabelCustom } from "../components/blocks/chart-radar-label-custom/chart-radar-label-custom.js";
import { ChartRadarLegend } from "../components/blocks/chart-radar-legend/chart-radar-legend.js";
import { ChartRadarLinesOnly } from "../components/blocks/chart-radar-lines-only/chart-radar-lines-only.js";
import { ChartRadarMultiple } from "../components/blocks/chart-radar-multiple/chart-radar-multiple.js";
import { ChartRadarRadius } from "../components/blocks/chart-radar-radius/chart-radar-radius.js";

const card = (c) => <div class="w-[380px]">{c}</div>;

export default [{
  title: "Radar charts",
  render: () => <div class="flex w-full flex-wrap justify-center gap-4">
    {card(<ChartRadarDefault />)}
    {card(<ChartRadarDots />)}
    {card(<ChartRadarGridCircleFill />)}
    {card(<ChartRadarGridCircleNoLines />)}
    {card(<ChartRadarGridCircle />)}
    {card(<ChartRadarGridCustom />)}
    {card(<ChartRadarGridFill />)}
    {card(<ChartRadarGridNone />)}
    {card(<ChartRadarIcons />)}
    {card(<ChartRadarLabelCustom />)}
    {card(<ChartRadarLegend />)}
    {card(<ChartRadarLinesOnly />)}
    {card(<ChartRadarMultiple />)}
    {card(<ChartRadarRadius />)}
  </div>,
}];
