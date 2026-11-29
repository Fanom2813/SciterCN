// @name slider
// @description An input where the user selects a value from within a given range.
// Sciter: custom track and thumbs. Pressing the track moves the nearest thumb and captures the mouse
// (element.state.capture) until release; thumbs are focusable and take Arrow / PageUp / PageDown /
// Home / End. Single (`defaultValue={[50]}` or `50`) and range (`[25, 75]`) values.
// Props: value / defaultValue, min, max, step, orientation, disabled, onValueChange(values),
// onValueCommitted(values) (on release / key).
import { cn, rest, on, takeClass } from "../../lib/utils.js";
import { keyName } from "../../lib/primitives.js";

// Sciter hit-tests children only inside their parent's box, and the thumbs overflow the thin track:
// padding (cancelled by a negative margin) gives the root and control a thumb-sized hit area.
const HIT = "data-horizontal:py-2 data-horizontal:-my-2 data-vertical:px-2 data-vertical:-mx-2";
const toList = (v) => (v == null ? null : Array.isArray(v) ? Array.from(v, Number) : [Number(v)]);

export class Slider extends Element {
  #values;
  #active = -1;   // thumb being dragged
  this(props = {}) {
    takeClass(this, props);
    this.props = props;
    const min = this.min, max = this.max;
    if (props.value !== undefined) this.#values = toList(props.value);
    else if (this.#values === undefined) this.#values = toList(props.defaultValue) ?? [min, max];
  }
  get min() { return Number(this.props.min ?? 0); }
  get max() { return Number(this.props.max ?? 100); }
  get step() { return Number(this.props.step ?? 1) || 1; }
  get vertical() { return this.props.orientation === "vertical"; }
  get disabled() { return on(this.props.disabled); }
  get value() { return this.#values.length === 1 && !Array.isArray(this.props.value ?? this.props.defaultValue) ? this.#values[0] : [...this.#values]; }
  set value(v) { this.#set(toList(v)); }

  #clamp(v) {
    const { min, max, step } = this;
    v = Math.round((v - min) / step) * step + min;
    const decimals = (String(step).split(".")[1] || "").length;
    return Math.min(max, Math.max(min, Number(v.toFixed(decimals))));
  }
  #set(list, commit = false) {
    const same = list.length === this.#values.length && list.every((v, i) => v === this.#values[i]);
    if (!same) {
      if (this.props.value === undefined) this.#values = list;
      this.props.onValueChange?.(this.#report(list));
      this.post(new Event("input", { bubbles: true, data: this.#report(list) }));
      this.componentUpdate();
    }
    if (commit) {
      this.props.onValueCommitted?.(this.#report(list));
      this.post(new Event("change", { bubbles: true, data: this.#report(list) }));
    }
  }
  #report(list) { return Array.isArray(this.props.value ?? this.props.defaultValue) || list.length > 1 ? [...list] : list[0]; }
  #setThumb(i, v, commit) {
    const list = [...this.#values];
    v = this.#clamp(v);
    // thumbs cannot cross their neighbours
    if (i > 0) v = Math.max(v, list[i - 1]);
    if (i < list.length - 1) v = Math.min(v, list[i + 1]);
    list[i] = v;
    this.#set(list, commit);
  }
  #pct(v) { const { min, max } = this; return max > min ? ((v - min) / (max - min)) * 100 : 0; }

  render() {
    const vertical = this.vertical, disabled = this.disabled;
    const o = vertical ? "vertical" : "horizontal";
    const values = this.#values;
    const pcts = values.map((v) => this.#pct(v));
    const start = values.length > 1 ? pcts[0] : 0;
    const end = pcts[pcts.length - 1];
    const state = { "data-orientation": o, [`data-${o}`]: "", "data-disabled": disabled ? "" : undefined };
    return <div data-slot="slider" {...state} class={cn("data-horizontal:w-full data-vertical:h-full", HIT, this.userClass)}
      {...rest(this.props, "value", "defaultValue", "min", "max", "step", "orientation", "disabled", "onValueChange", "onValueCommitted", "name")}>
      <div data-slot="slider-control" {...state} class={cn("data-vertical:min-h-40 relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:w-auto data-vertical:flex-col", HIT)}>
        {/* Sciter resolves % offsets against flex-sized boxes unreliably: the range is laid out with flex units. */}
        <div data-slot="slider-track" {...state} style={vertical ? "flow: vertical" : "flow: horizontal"} class="bg-muted rounded-full data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1 relative grow overflow-hidden select-none">
          <div style={vertical ? `height: ${100 - end}*` : `width: ${start}*`} />
          <div data-slot="slider-range" {...state} style={vertical ? `height: ${end - start}*` : `width: ${end - start}*`} class="bg-primary select-none data-horizontal:h-full data-vertical:w-full" />
          <div style={vertical ? `height: ${start}*` : `width: ${100 - end}*`} />
        </div>
        {values.map((v, i) => {
          // thumbAlignment="edge": the thumb stays inside the track (left: p%, shifted back by p% of its size)
          const p = pcts[i];
          const style = vertical ? `position:absolute; bottom:${p}%; left:50%; transform: translate(-50%, ${p}%);`
            : `position:absolute; left:${p}%; top:50%; transform: translate(-${p}%, -50%);`;
          return <div data-slot="slider-thumb" data-index={i} role="slider" tabindex={disabled ? undefined : "0"} {...state}
            aria-valuemin={this.min} aria-valuemax={this.max} aria-valuenow={v} aria-orientation={o} aria-label={this.props["aria-label"]}
            data-dragging={this.#active === i ? "" : undefined} style={style}
            class="border-ring ring-ring/50 relative size-3 rounded-full border bg-white transition-[color,box-shadow] after:absolute hover:ring-3 focus-visible:ring-3 focus-visible:outline-hidden active:ring-3 block shrink-0 select-none disabled:pointer-events-none disabled:opacity-50" />;
        })}
      </div>
    </div>;
  }

  #valueAt(evt) {
    const r = this.$("[data-slot=slider-control]").getBoundingClientRect();
    const thumb = this.$("[data-slot=slider-thumb]");
    const t = thumb ? (this.vertical ? thumb.getBoundingClientRect().height : thumb.getBoundingClientRect().width) : 0;
    // edge alignment: the usable track is the control minus one thumb
    const pos = this.vertical ? (r.bottom - t / 2 - evt.clientY) / Math.max(1, r.height - t) : (evt.clientX - r.left - t / 2) / Math.max(1, r.width - t);
    return this.min + Math.min(1, Math.max(0, pos)) * (this.max - this.min);
  }
  #nearest(v) {
    let best = 0, dist = Infinity;
    this.#values.forEach((x, i) => { const d = Math.abs(x - v); if (d < dist || (d === dist && v > x)) { best = i; dist = d; } });
    return best;
  }
  ["on mousedown"](evt) {
    if (this.disabled || evt.button === 2) return;
    const v = this.#valueAt(evt);
    this.#active = this.#nearest(v);
    this.state.capture(true);
    this.#setThumb(this.#active, v, false);
    this.$(`[data-slot=slider-thumb][data-index="${this.#active}"]`)?.focus();
    this.componentUpdate();
    return true;
  }
  ["on mousemove"](evt) {
    if (this.#active < 0) return;
    this.#setThumb(this.#active, this.#valueAt(evt), false);
    return true;
  }
  ["on mouseup"]() {
    if (this.#active < 0) return;
    const i = this.#active;
    this.#active = -1;
    this.state.capture(false);
    this.#setThumb(i, this.#values[i], true);
    this.componentUpdate();
    return true;
  }
  ["on keydown at [data-slot=slider-thumb]"](evt, thumb) {
    if (this.disabled) return;
    const i = Number(thumb.getAttribute("data-index"));
    const v = this.#values[i], { step, min, max } = this;
    const big = Math.max(step, (max - min) / 10);
    const key = keyName(evt);
    let next;
    if (key === "ArrowRight" || key === "ArrowUp") next = v + (evt.shiftKey ? big : step);
    else if (key === "ArrowLeft" || key === "ArrowDown") next = v - (evt.shiftKey ? big : step);
    else if (key === "PageUp" || key === "KeyPRIOR") next = v + big;
    else if (key === "PageDown" || key === "KeyNEXT") next = v - big;
    else if (key === "Home") next = min;
    else if (key === "End") next = max;
    else return false;
    this.#setThumb(i, next, true);
    return true;
  }
}
