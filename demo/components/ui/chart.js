// @name chart
// @description Beautiful charts. Built using SVG and the recharts-style chart components. Copy and paste into your apps.
// @status partial
// @notes recharts is replaced by SciterCN's SVG charts (components/charts/*), which keep recharts' declarative API. There is no React context: ChartContainer passes `config` to its chart, and the chart passes it to the tooltip/legend content. aspect-* classes are emulated with `height: width(%)`. The tooltip's `grid` containers are `flex flex-col` (Sciter's grid drops the container padding, so the box came out shorter than its rows).
// Sciter: ChartContainer writes the config colours as inline --color-<key> custom properties (runtime
// <style> is ignored); `theme` entries follow the darkMode signal (lib/theme.js) and the charts paint
// with var(--color-<key>).
//
//   <ChartContainer config={{ desktop: { label: "Desktop", color: "var(--chart-1)" } }} class="min-h-[200px] w-full">
//     <BarChart data={data}>
//       <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
//       <ChartTooltip content={<ChartTooltipContent />} />
//     </BarChart>
//   </ChartContainer>
import { cn, rest, on } from "../../lib/utils.js";
import { flatKids, isVNode } from "../../lib/primitives.js";
import { Tooltip, Legend, formatNumber } from "../charts/chart-core.js";
import { darkMode } from "../../lib/theme.js";

const ids = new WeakMap();
let uid = 0;
function chartIdFor(config, id) {
  if (id != null) return `chart-${id}`;
  if (config && typeof config === "object") {
    if (!ids.has(config)) ids.set(config, `chart-c${++uid}`);
    return ids.get(config);
  }
  return `chart-c${++uid}`;
}

/** aspect-video (default) / aspect-square / aspect-[4/3] → height as a % of width; aspect-auto → none. */
function aspectHeight(cls) {
  const s = String(cls || "");
  if (/(^|\s)aspect-auto(\s|$)/.test(s)) return null;
  if (/(^|\s)(h|size)-/.test(s)) return null; // an explicit height wins over the aspect ratio, as on the web
  if (/(^|\s)aspect-square(\s|$)/.test(s)) return 100;
  const m = s.match(/(^|\s)aspect-\[(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)\](\s|$)/);
  if (m) return (+m[3] / +m[2]) * 100;
  return 56.25;
}

/**
 * CSS aspect-ratio emulation: height follows the width (`height: width(%)`). The container fills
 * the row unless it has its own width class, and a max-h-[Npx] caps the width too (as aspect-ratio
 * would), so `mx-auto aspect-square max-h-[250px]` stays a centred 250px square.
 */
function sizeStyle(cls) {
  const ah = aspectHeight(cls);
  if (ah == null) return "";
  const s = String(cls || "");
  let out = `height: width(${Math.round(ah * 1000) / 1000}%);`;
  if (!/(^|\s)(w|size|min-w)-/.test(s) || /(^|\s)w-full(\s|$)/.test(s)) out += "width: 1000*;"; // outweighs mx-auto (margin: *) so max-width decides
  const mh = s.match(/(^|\s)max-h-\[(\d+(?:\.\d+)?)px\]/);
  if (mh && !/(^|\s)max-w-/.test(s)) out += `max-width: ${Math.round((+mh[2] * 100) / ah)}px;`;
  return out;
}

export function ChartContainer(props, kids) {
  const { id, config = {} } = props;
  const chartId = chartIdFor(config, id);
  const style = sizeStyle(props.class) + colorVars(config) + (props.style || "");
  const children = flatKids(kids).map((k) => (isVNode(k) && typeof k[0] === "function" ? Reactor.cloneOf(k, { config }) : k));
  return (
    <div
      data-slot="chart"
      data-chart={chartId}
      class={cn(
        "flex aspect-video justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden",
        props.class
      )}
      style={style}
      {...rest(props, "id", "config", "initialDimension", "style")}
    >
      {children}
    </div>
  );
}

/**
 * The config's colours as inline custom properties (`--color-<key>`) on the container. shadcn injects a
 * <style> element; Sciter ignores CSS added after load, so the variables go on the element itself.
 * `theme: { light, dark }` entries take the value for the current mode. Reading the darkMode signal
 * subscribes the container, so setDark() re-renders it with the other mode's colours.
 */
function colorVars(config) {
  const themed = Object.values(config || {}).some((c) => c?.theme);
  const dark = themed ? darkMode.value : false;
  let out = "";
  for (const [key, c] of Object.entries(config || {})) {
    const color = c?.theme ? (dark ? c.theme.dark : c.theme.light) ?? c.color : c?.color;
    if (color) out += `--color-${key}: ${color};`;
  }
  return out;
}

/** Kept for API compatibility with shadcn: the variables are set inline by ChartContainer. */
export function ChartStyle() { return null; }

export const ChartTooltip = Tooltip;

export function ChartTooltipContent(props) {
  const {
    active, payload, indicator = "dot", label, labelFormatter, labelClassName, formatter, color, nameKey, labelKey, config = {},
  } = props;
  const hideLabel = on(props.hideLabel), hideIndicator = on(props.hideIndicator);
  if (!on(active) || !payload?.length) return null;

  const tooltipLabel = (() => {
    if (hideLabel || !payload?.length) return null;
    const [item] = payload;
    const key = `${labelKey ?? item?.dataKey ?? item?.name ?? "value"}`;
    const itemConfig = getPayloadConfigFromPayload(config, item, key);
    const value = !labelKey && typeof label === "string" ? (config[label]?.label ?? label) : itemConfig?.label;
    if (labelFormatter) return <div class={cn("font-medium", labelClassName)}>{labelFormatter(value, payload)}</div>;
    if (!value) return null;
    return <div class={cn("font-medium", labelClassName)}>{value}</div>;
  })();

  const nestLabel = payload.length === 1 && indicator !== "dot";

  return (
    <div class={cn("border-border/50 bg-background gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs shadow-xl flex flex-col min-w-32", props.class)}>
      {!nestLabel ? tooltipLabel : null}
      <div class="flex flex-col gap-1.5">
        {payload.filter((item) => item.type !== "none").map((item, index) => {
          const key = `${nameKey ?? item.name ?? item.dataKey ?? "value"}`;
          const itemConfig = getPayloadConfigFromPayload(config, item, key);
          const indicatorColor = color ?? item.payload?.fill ?? item.color;
          return (
            <div class={cn("flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground", indicator === "dot" && "items-center")}>
              {formatter && item?.value !== undefined && item.name ? (
                formatter(item.value, item.name, item, index, item.payload)
              ) : (
                [
                  itemConfig?.icon ? (
                    JSX(itemConfig.icon, {}, [])
                  ) : (
                    !hideIndicator ? (
                      <div
                        class={cn("shrink-0 rounded-[2px] border-(--color-border) bg-(--color-bg)", {
                          "h-2.5 w-2.5": indicator === "dot",
                          "w-1": indicator === "line",
                          "w-0 border-[1.5px] border-dashed bg-transparent": indicator === "dashed",
                          "my-0.5": nestLabel && indicator === "dashed",
                        })}
                        style={`--color-bg: ${indicatorColor}; --color-border: ${indicatorColor};`}
                      />
                    ) : null
                  ),
                  <div class={cn("flex flex-1 justify-between leading-none", nestLabel ? "items-end" : "items-center")}>
                    <div class="flex flex-col gap-1.5">
                      {nestLabel ? tooltipLabel : null}
                      <span class="text-muted-foreground">{itemConfig?.label ?? item.name}</span>
                    </div>
                    {item.value != null ? (
                      <span class="font-mono font-medium text-foreground tabular-nums">
                        {typeof item.value === "number" ? formatNumber(item.value) : String(item.value)}
                      </span>
                    ) : null}
                  </div>,
                ]
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const ChartLegend = Legend;

export function ChartLegendContent(props) {
  const { payload, verticalAlign = "bottom", nameKey, config = {} } = props;
  const hideIcon = on(props.hideIcon);
  if (!payload?.length) return null;
  return (
    <div class={cn("flex items-center justify-center gap-4", verticalAlign === "top" ? "pb-3" : "pt-3", props.class)}>
      {payload.filter((item) => item.type !== "none").map((item) => {
        const key = `${nameKey ?? item.dataKey ?? "value"}`;
        const itemConfig = getPayloadConfigFromPayload(config, item, key);
        return (
          <div class={cn("flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3 [&>svg]:text-muted-foreground")}>
            {itemConfig?.icon && !hideIcon ? (
              JSX(itemConfig.icon, {}, [])
            ) : (
              <div class="h-2 w-2 shrink-0 rounded-[2px]" style={`background-color: ${item.color}`} />
            )}
            {itemConfig?.label}
          </div>
        );
      })}
    </div>
  );
}

function getPayloadConfigFromPayload(config, payload, key) {
  if (typeof payload !== "object" || payload === null) return undefined;
  const payloadPayload = "payload" in payload && typeof payload.payload === "object" && payload.payload !== null ? payload.payload : undefined;
  let configLabelKey = key;
  if (key in payload && typeof payload[key] === "string") configLabelKey = payload[key];
  else if (payloadPayload && key in payloadPayload && typeof payloadPayload[key] === "string") configLabelKey = payloadPayload[key];
  return configLabelKey in config ? config[configLabelKey] : config[key];
}
