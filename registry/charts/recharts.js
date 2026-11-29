// @name recharts
// @title Recharts (SVG)
// @description Every SciterCN chart in one import, mirroring `import { … } from "recharts"`.
// @status sciter
// @notes Re-exports chart-core, cartesian-chart, pie-chart, radar-chart and radial-bar-chart.
export {
  XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, Legend, Bar, Line, Area, Cell, LabelList, Label, ReferenceLine,
  Pie, Radar, RadialBar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  Sector, Rectangle, Dot, Curve, ChartBase,
} from "@/components/charts/chart-core.js";
export { CartesianChart, BarChart, LineChart, AreaChart, ComposedChart } from "@/components/charts/cartesian-chart.js";
export { PieChart } from "@/components/charts/pie-chart.js";
export { RadarChart } from "@/components/charts/radar-chart.js";
export { RadialBarChart } from "@/components/charts/radial-bar-chart.js";
