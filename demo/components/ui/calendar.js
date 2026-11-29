// @name calendar
// @description A date field component that allows users to enter and edit date.
// @status partial
// @notes No react-day-picker: the month grid is implemented here with the same props for the common
// cases (mode single/multiple/range, selected/onSelect, month/defaultMonth/onMonthChange, numberOfMonths,
// showOutsideDays, weekStartsOn, disabled/hidden matchers, modifiers + modifiersClassNames,
// captionLayout label|dropdown|dropdown-months|dropdown-years (popup lists instead of native selects), startMonth/endMonth, showWeekNumber,
// fixedWeeks, required, min/max, components.DayButton, formatters) and day-picker keyboard navigation.
// `locale` takes an object { months, monthsShort, weekdays } (English by default): date-fns locales and
// time zones are not supported.
// Sciter: a class component; day cells are flex rows (no table). Arrow keys move by day/week,
// PageUp/PageDown by month (Shift: year), Home/End to the week's start/end, Enter/Space select.
//
//   <Calendar mode="single" selected={date} onSelect={(d) => …} captionLayout="dropdown" />
//   <Calendar mode="range" numberOfMonths={2} defaultMonth={new Date()} onSelect={(r) => …} />
import { cn, rest, on, takeClass } from "../../lib/utils.js";
import { keyName, openPopup } from "../../lib/primitives.js";
import { Button, buttonVariants } from "./button.js";
import { Icon } from "../../lib/icons.js";

// ── dates ───────────────────────────────────────────────────────────────────────────────────────────
const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d, n) => { const r = new Date(d.getFullYear(), d.getMonth() + n, 1); const last = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate(); r.setDate(Math.min(d.getDate(), last)); return r; };
const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
const sameDay = (a, b) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const sameMonth = (a, b) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
const monthIndex = (d) => d.getFullYear() * 12 + d.getMonth();
const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const toDate = (v) => (v instanceof Date ? v : v != null ? new Date(v) : undefined);

function isoWeek(d) {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 4 - (d.getDay() || 7));
  const y0 = new Date(t.getFullYear(), 0, 1);
  return Math.ceil(((t - y0) / 86400000 + 1) / 7);
}

/** react-day-picker style matcher: Date | Date[] | fn | {from,to} | {before} | {after} | {before,after} | {dayOfWeek} | boolean | array of those. */
export function matchDay(date, m) {
  if (m == null || m === false) return false;
  if (m === true) return true;
  if (typeof m === "function") return !!m(date);
  if (m instanceof Date) return sameDay(date, m);
  if (Array.isArray(m)) return m.some((x) => matchDay(date, x));
  if (typeof m === "object") {
    if ("dayOfWeek" in m) return [].concat(m.dayOfWeek).includes(date.getDay());
    const t = day0(date).getTime();
    if ("from" in m || "to" in m) {
      const f = m.from && day0(toDate(m.from)).getTime(), e = m.to && day0(toDate(m.to)).getTime();
      if (f != null && e != null) return t >= Math.min(f, e) && t <= Math.max(f, e);
      return f != null ? t === f : e != null ? t === e : false;
    }
    const b = m.before && day0(toDate(m.before)).getTime(), a = m.after && day0(toDate(m.after)).getTime();
    if (b != null && a != null) return b > a ? t < b && t > a : t < b || t > a;
    if (b != null) return t < b;
    if (a != null) return t > a;
  }
  return false;
}

const EN = {
  months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  weekdays: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  weekdaysLong: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};

// ── component ───────────────────────────────────────────────────────────────────────────────────────
// Sciter: when a class component re-renders, its root's class is reset to the class attribute its parent
// gave it (render()'s classes are dropped), so Calendar merges the classes and renders the class-component root with them.
export function Calendar(props, kids) {
  return <CalendarRoot {...props} class={cn("p-2 [--cell-radius:var(--radius-md)] [--cell-size:--spacing(7)] group/calendar bg-background in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent",
    String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`, String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`, "w-fit", props.class)}>{kids}</CalendarRoot>;
}

export class CalendarRoot extends Element {
  #month = undefined;   // first displayed month (uncontrolled)
  #selected = undefined; // uncontrolled selection
  #focus = undefined;   // roving focus date
  #kbd = false;         // keyboard focus visible
  this(props = {}, kids = []) {
    takeClass(this, props);
    this.props = props;
    this.kids = kids;
    if (this.#month === undefined) this.#month = startOfMonth(toDate(props.month ?? props.defaultMonth) || firstSelected(props.selected ?? props.defaultSelected) || new Date());
    if (props.selected === undefined && this.#selected === undefined) this.#selected = props.defaultSelected;
  }
  get selected() { return this.props.selected !== undefined ? this.props.selected : this.#selected; }
  get month() { return startOfMonth(toDate(this.props.month) || this.#month); }
  get locale() { return { ...EN, ...(this.props.locale && typeof this.props.locale === "object" ? this.props.locale : {}) }; }
  get bounds() {
    const p = this.props;
    const today = new Date();
    const dd = (p.captionLayout || "label").startsWith("dropdown");
    let start = toDate(p.startMonth ?? p.fromMonth ?? p.fromDate ?? (p.fromYear ? new Date(p.fromYear, 0, 1) : dd ? new Date(today.getFullYear() - 100, 0, 1) : undefined));
    let end = toDate(p.endMonth ?? p.toMonth ?? p.toDate ?? (p.toYear ? new Date(p.toYear, 11, 1) : dd ? new Date(today.getFullYear() + 10, 11, 1) : undefined));
    return { start: start && startOfMonth(start), end: end && startOfMonth(end) };
  }

  setMonth(m) {
    const { start, end } = this.bounds;
    const n = this.props.numberOfMonths || 1;
    m = startOfMonth(m);
    if (start && monthIndex(m) < monthIndex(start)) m = start;
    if (end && monthIndex(m) + n - 1 > monthIndex(end)) m = addMonths(end, -(n - 1));
    if (sameMonth(m, this.month)) return;
    if (this.props.month === undefined) this.#month = m;
    this.props.onMonthChange?.(m);
    this.componentUpdate();
  }

  modifiers(date, displayMonth) {
    const p = this.props;
    const sel = this.selected;
    const mode = p.mode || (sel !== undefined ? "single" : undefined);
    const m = {
      outside: !sameMonth(date, displayMonth),
      today: sameDay(date, toDate(p.today) || new Date()),
      disabled: matchDay(date, p.disabled),
      hidden: matchDay(date, p.hidden),
      focused: this.#kbd && sameDay(date, this.#focus),
      selected: false, range_start: false, range_end: false, range_middle: false,
    };
    if (mode === "single") m.selected = sameDay(date, toDate(sel));
    else if (mode === "multiple") m.selected = Array.isArray(sel) && sel.some((d) => sameDay(date, toDate(d)));
    else if (mode === "range" && sel && sel.from) {
      const f = day0(toDate(sel.from)), t = sel.to ? day0(toDate(sel.to)) : null;
      const x = day0(date).getTime();
      if (!t) { m.range_start = m.range_end = m.selected = sameDay(date, f); }
      else {
        m.range_start = x === f.getTime();
        m.range_end = x === t.getTime();
        m.range_middle = x > f.getTime() && x < t.getTime();
        m.selected = m.range_start || m.range_end || m.range_middle;
        if (m.range_start && m.range_end) m.range_middle = false;
      }
    }
    for (const name in p.modifiers || {}) m[name] = matchDay(date, p.modifiers[name]);
    return m;
  }

  select(date) {
    const p = this.props;
    const mode = p.mode || "single";
    const sel = this.selected;
    const required = on(p.required);
    let next;
    if (mode === "single") next = sameDay(date, toDate(sel)) ? (required ? sel : undefined) : date;
    else if (mode === "multiple") {
      const list = Array.isArray(sel) ? sel.map(toDate) : [];
      if (list.some((d) => sameDay(d, date))) { next = list.filter((d) => !sameDay(d, date)); if (required && !next.length) next = list; if (p.min && next.length < p.min) next = list; }
      else { if (p.max && list.length >= p.max) return; next = [...list, date]; }
    } else if (mode === "range") {
      const f = sel?.from && toDate(sel.from), t = sel?.to && toDate(sel.to);
      if (!f) next = { from: date, to: undefined };
      else if (!t) {
        if (sameDay(date, f)) next = required ? { from: f, to: f } : { from: f, to: f };
        else if (date < f) next = { from: date, to: f };
        else next = { from: f, to: date };
      } else if (sameDay(date, f) && sameDay(date, t)) next = required ? sel : undefined;
      else if (sameDay(date, f) || sameDay(date, t)) next = { from: date, to: undefined };
      else if (date < f) next = { from: date, to: t };
      else next = { from: f, to: date };
      if (next?.from && next?.to && (p.max || p.min)) {
        const days = Math.round((day0(next.to) - day0(next.from)) / 86400000);
        if (p.max && days > p.max) next = { from: date, to: undefined };
        if (p.min && days < p.min && days > 0) next = { from: next.from, to: undefined };
      }
      if (next?.from && next?.to && on(p.excludeDisabled) && p.disabled) {
        for (let d = day0(next.from); d <= next.to; d = addDays(d, 1)) if (matchDay(d, p.disabled)) { next = { from: date, to: undefined }; break; }
      }
    }
    if (p.selected === undefined) this.#selected = next;
    p.onSelect?.(next, date, this.modifiers(date, startOfMonth(date)));
    this.post(new Event("change", { bubbles: true, data: next }));
    this.componentUpdate();
  }

  // ── render ──
  render() {
    const p = this.props;
    const n = Math.max(1, p.numberOfMonths || 1);
    const first = this.month;
    const { start, end } = this.bounds;
    const prevDisabled = on(p.disableNavigation) || (start && monthIndex(first) <= monthIndex(start));
    const nextDisabled = on(p.disableNavigation) || (end && monthIndex(first) + n - 1 >= monthIndex(end));
    const variant = p.buttonVariant || "ghost";
    const captionLayout = p.captionLayout || "label";
    const showOutside = p.showOutsideDays === undefined ? true : on(p.showOutsideDays);
    const cls = this.userClass;
    if (!this.#focus) this.#focus = this.initialFocus(first, n);
    const months = [];
    for (let i = 0; i < n; i++) months.push(this.renderMonth(addMonths(first, i), i, n, captionLayout, showOutside));
    const cnn = p.classNames || {};
    return <div data-slot="calendar" class={cls} {...rest(p, "mode", "selected", "defaultSelected", "onSelect", "month", "defaultMonth", "onMonthChange", "numberOfMonths",
      "showOutsideDays", "weekStartsOn", "disabled", "hidden", "modifiers", "modifiersClassNames", "captionLayout", "startMonth", "endMonth", "fromMonth", "toMonth", "fromDate", "toDate",
      "fromYear", "toYear", "showWeekNumber", "fixedWeeks", "required", "min", "max", "components", "formatters", "classNames", "buttonVariant", "locale", "today", "disableNavigation",
      "hideNavigation", "excludeDisabled", "initialFocus", "autoFocus", "pagedNavigation", "reverseMonths", "timeZone", "hideWeekdays")}>
      <div class={cn("relative flex flex-col gap-4 md:flex-row", "rdp-months", cnn.months)}>
        {on(p.hideNavigation) ? null : <nav class={cn("absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1", "rdp-nav", cnn.nav)} aria-label="Navigation bar">
          <button type="button" data-calendar-prev aria-label="Go to the Previous Month" aria-disabled={prevDisabled ? "true" : undefined} tabindex={prevDisabled ? "-1" : undefined}
            class={cn(buttonVariants({ variant }), "size-(--cell-size) p-0 select-none aria-disabled:opacity-50", "rdp-button_previous", cnn.button_previous)}>
            <Icon name="chevron-left" class="cn-rtl-flip size-4" />
          </button>
          <button type="button" data-calendar-next aria-label="Go to the Next Month" aria-disabled={nextDisabled ? "true" : undefined} tabindex={nextDisabled ? "-1" : undefined}
            class={cn(buttonVariants({ variant }), "size-(--cell-size) p-0 select-none aria-disabled:opacity-50", "rdp-button_next", cnn.button_next)}>
            <Icon name="chevron-right" class="cn-rtl-flip size-4" />
          </button>
        </nav>}
        {months}
      </div>
    </div>;
  }

  initialFocus(first, n) {
    const sel = this.selected;
    const s = firstSelected(sel);
    if (s && monthIndex(s) >= monthIndex(first) && monthIndex(s) < monthIndex(first) + n) return day0(s);
    const today = day0(new Date());
    if (monthIndex(today) >= monthIndex(first) && monthIndex(today) < monthIndex(first) + n) return today;
    return first;
  }

  renderMonth(month, i, n, captionLayout, showOutside) {
    const p = this.props;
    const L = this.locale;
    const cnn = p.classNames || {};
    const ws = p.weekStartsOn ?? 0;
    const offset = (month.getDay() - ws + 7) % 7;
    let d = addDays(month, -offset);
    const weeks = [];
    const nextMonth = addMonths(month, 1);
    while (weeks.length < 6 && (d < nextMonth || (on(p.fixedWeeks) && weeks.length < 6))) {
      const week = [];
      for (let k = 0; k < 7; k++) { week.push(d); d = addDays(d, 1); }
      weeks.push(week);
      if (!on(p.fixedWeeks) && d >= nextMonth) break;
    }
    const weekNo = on(p.showWeekNumber);
    const fmtDay = p.formatters?.formatDay || ((date) => String(date.getDate()));
    const weekdays = [];
    for (let k = 0; k < 7; k++) weekdays.push((ws + k) % 7);
    return <div class={cn("flex w-full flex-col gap-4", "rdp-month", SCITER_MONTH, cnn.month)} data-month={key(month)}>
      <div class={cn("flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)", "rdp-month_caption", cnn.month_caption)}>
        {captionLayout === "label" || (n > 1 && i > 0 && captionLayout.startsWith("dropdown")) ? this.renderCaptionLabel(month, captionLayout === "label" ? "label" : "label")
          : this.renderDropdowns(month, captionLayout)}
      </div>
      <div role="grid" class={cn("w-full border-collapse", "rdp-month_grid", cnn.month_grid)} aria-label={`${L.months[month.getMonth()]} ${month.getFullYear()}`}>
        {on(p.hideWeekdays) ? null : <div class={cn("flex", "rdp-weekdays", cnn.weekdays)} role="row">
          {weekNo ? <div class={cn("w-(--cell-size) select-none", "rdp-week_number_header", cnn.week_number_header)} /> : null}
          {weekdays.map((wd) => <div role="columnheader" aria-label={L.weekdaysLong[wd]} class={cn("flex-1 rounded-(--cell-radius) text-[0.8rem] font-normal text-muted-foreground select-none", "rdp-weekday", cnn.weekday)}>{L.weekdays[wd]}</div>)}
        </div>}
        {weeks.map((week) => <div role="row" class={cn("mt-2 flex w-full", "rdp-week", cnn.week)}>
          {weekNo ? <div role="rowheader" class={cn("text-[0.8rem] text-muted-foreground select-none", "rdp-week_number", cnn.week_number)}>
            <div class="flex size-(--cell-size) items-center justify-center text-center">{isoWeek(week[0])}</div></div> : null}
          {week.map((date) => this.renderDay(date, month, showOutside, fmtDay))}
        </div>)}
      </div>
    </div>;
  }

  renderCaptionLabel(month) {
    const L = this.locale;
    const cnn = this.userClassNames || {};
    const text = this.props.formatters?.formatCaption?.(month) ?? `${L.months[month.getMonth()]} ${month.getFullYear()}`;
    return <span role="status" aria-live="polite" class={cn("font-medium select-none", "text-sm", "rdp-caption_label", cnn.caption_label)}>{text}</span>;
  }

  dropdownOptions(month, kind) {
    const L = this.locale;
    const f = this.props.formatters || {};
    const { start, end } = this.bounds;
    const y = month.getFullYear();
    if (kind === "months") return L.monthsShort.map((s, m) => {
      const mi = y * 12 + m;
      return { value: m, label: f.formatMonthDropdown?.(new Date(y, m, 1)) ?? s, selected: m === month.getMonth(), disabled: (start && mi < monthIndex(start)) || (end && mi > monthIndex(end)) };
    });
    const out = [];
    for (let yy = start.getFullYear(); yy <= end.getFullYear(); yy++) out.push({ value: yy, label: f.formatYearDropdown?.(new Date(yy, 0, 1)) ?? String(yy), selected: yy === y });
    return out;
  }

  // Sciter: an absolutely positioned transparent <select> (react-day-picker's trick) inflates its parent,
  // so the month/year dropdowns are buttons that open a native popup list.
  renderDropdowns(month, layout) {
    const L = this.locale;
    const cnn = this.userClassNames || {};
    const y = month.getFullYear();
    const caption = "h-6 pr-1 pl-1.5 flex items-center gap-1 rounded-(--cell-radius) text-sm [&>svg]:size-3.5 [&>svg]:text-muted-foreground";
    const dd = (kind, label) => <button type="button" data-calendar-dropdown={kind} data-month={key(month)} aria-haspopup="listbox" aria-label={kind === "months" ? "Choose the Month" : "Choose the Year"}
      class={cn("has-focus:border-ring border-input has-focus:ring-ring/50 border has-focus:ring-3 relative rounded-(--cell-radius)", "rdp-dropdown_root", cnn.dropdown_root, "outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50")}>
      <span class={cn("font-medium select-none", caption, "rdp-caption_label", cnn.caption_label)}>{label}<Icon name="chevron-down" class="size-4" /></span>
    </button>;
    return <div class={cn("flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium", "rdp-dropdowns", cnn.dropdowns)}>
      {layout !== "dropdown-years" ? dd("months", this.dropdownOptions(month, "months").find((o) => o.selected)?.label) : <span class="text-sm font-medium">{L.months[month.getMonth()]}</span>}
      {layout !== "dropdown-months" ? dd("years", this.props.formatters?.formatYearDropdown?.(month) ?? String(y)) : <span class="text-sm font-medium">{y}</span>}
    </div>;
  }

  openDropdown(btn) {
    const kind = btn.getAttribute("data-calendar-dropdown");
    const month = parseKey(btn.getAttribute("data-month"));
    const opts = this.dropdownOptions(month, kind);
    this.ddPopup?.close();
    const list = <div data-slot="calendar-dropdown-content" role="listbox" class="data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 ring-1 duration-100 z-50 max-h-72 min-w-20 overflow-y-auto rounded-md border bg-popover p-1 text-sm text-popover-foreground shadow-md">
      {opts.map((o) => <div role="option" data-calendar-option data-value={String(o.value)} data-selected={o.selected ? "" : undefined} data-disabled={o.disabled ? "" : undefined}
        class="flex cursor-default items-center justify-between gap-2 rounded-sm px-2 py-1 hover:bg-accent hover:text-accent-foreground data-selected:font-medium data-disabled:pointer-events-none data-disabled:opacity-50">
        {o.label}{o.selected ? <Icon name="check" class="size-3.5" /> : null}</div>)}
    </div>;
    const h = this.ddPopup = openPopup(btn, list, { side: "bottom", align: "center", sideOffset: 4, onClose: () => { if (this.ddPopup === h) this.ddPopup = null; } });
    h.root.on("click", "[data-calendar-option]", (evt, o) => {
      if (o.hasAttribute("data-disabled")) return;
      const v = Number(o.getAttribute("data-value"));
      const m = this.month;
      const offset = monthIndex(month) - monthIndex(m);
      const target = kind === "months" ? new Date(month.getFullYear(), v, 1) : new Date(v, month.getMonth(), 1);
      h.close();
      this.setMonth(addMonths(target, -offset));
    });
    this.post(() => h.root.$("[data-selected]")?.scrollIntoView?.({ block: "center" }));
  }
  componentWillUnmount() { this.ddPopup?.close(); }

  renderDay(date, month, showOutside, fmtDay) {
    const p = this.props;
    const cnn = p.classNames || {};
    const m = this.modifiers(date, month);
    const hidden = m.hidden || (m.outside && !showOutside);
    const modCls = [];
    for (const name in p.modifiersClassNames || {}) if (m[name]) modCls.push(p.modifiersClassNames[name]);
    const tdCls = cn(
      "group/day relative aspect-square h-full w-full rounded-(--cell-radius) p-0 text-center select-none [&:last-child[data-selected=true]_button]:rounded-r-(--cell-radius)",
      on(p.showWeekNumber) ? "[&:nth-child(2)[data-selected=true]_button]:rounded-l-(--cell-radius)" : "[&:first-child[data-selected=true]_button]:rounded-l-(--cell-radius)",
      "rdp-day", cnn.day,
      m.range_start && cn("relative isolate z-0 rounded-l-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:right-0 after:w-4 after:bg-muted", "rdp-range_start", cnn.range_start),
      m.range_middle && cn("rounded-none", "rdp-range_middle", cnn.range_middle),
      m.range_end && cn("relative isolate z-0 rounded-r-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:left-0 after:w-4 after:bg-muted", "rdp-range_end", cnn.range_end),
      m.today && cn("rounded-(--cell-radius) bg-muted text-foreground data-[selected=true]:rounded-none", "rdp-today", cnn.today),
      m.outside && cn("text-muted-foreground aria-selected:text-muted-foreground", "rdp-outside", cnn.outside),
      m.disabled && cn("text-muted-foreground opacity-50", "rdp-disabled", cnn.disabled),
      hidden && cn("invisible", "rdp-hidden", cnn.hidden),
      // Sciter: no aspect-square, so the cell states its height; w-full flex items do not shrink, so cells flex
      SCITER_CELL, "w-auto flex-1",
      modCls
    );
    const focusable = sameDay(date, this.#focus) && !m.outside;
    const DayButton = p.components?.DayButton || CalendarDayButton;
    return <div role="gridcell" class={tdCls} data-day={key(date)} data-selected={m.selected ? "true" : undefined} data-focused={m.focused ? "true" : undefined}
      data-today={m.today ? "true" : undefined} data-outside={m.outside ? "true" : undefined} data-disabled={m.disabled ? "true" : undefined} data-hidden={hidden ? "true" : undefined}
      aria-selected={m.selected ? "true" : undefined}>
      {hidden ? null : <DayButton day={{ date }} modifiers={m} tabindex={focusable ? "0" : "-1"} disabled={m.disabled ? true : undefined} aria-label={this.locale.weekdaysLong[date.getDay()] + ", " + this.locale.months[date.getMonth()] + " " + date.getDate() + ", " + date.getFullYear()}>{fmtDay(date)}</DayButton>}
    </div>;
  }

  // ── events ──
  ["on click at [data-calendar-prev]"](evt, b) { if (!b.getAttribute("aria-disabled")) this.setMonth(addMonths(this.month, -(on(this.props.pagedNavigation) ? this.props.numberOfMonths || 1 : 1))); return true; }
  ["on click at [data-calendar-next]"](evt, b) { if (!b.getAttribute("aria-disabled")) this.setMonth(addMonths(this.month, on(this.props.pagedNavigation) ? this.props.numberOfMonths || 1 : 1)); return true; }
  ["on click at [data-calendar-dropdown]"](evt, b) { this.openDropdown(b); return true; }
  ["on click at [data-slot=calendar-day-button]"](evt, b) {
    if (b.hasAttribute("disabled")) return true;
    const date = parseKey(b.getAttribute("data-date"));
    this.#focus = date;
    this.#kbd = false;
    if (!sameMonth(date, this.month) && (this.props.numberOfMonths || 1) === 1) this.setMonth(date);
    this.select(date);
    return true;
  }
  ["on keydown at [data-slot=calendar-day-button]"](evt, b) {
    const k = keyName(evt);
    const cur = parseKey(b.getAttribute("data-date"));
    const ws = this.props.weekStartsOn ?? 0;
    let next;
    if (k === "ArrowLeft") next = addDays(cur, -1);
    else if (k === "ArrowRight") next = addDays(cur, 1);
    else if (k === "ArrowUp") next = addDays(cur, -7);
    else if (k === "ArrowDown") next = addDays(cur, 7);
    else if (k === "PageUp" || evt.code === "KeyPRIOR") next = evt.shiftKey ? addMonths(cur, -12) : addMonths(cur, -1);
    else if (k === "PageDown" || evt.code === "KeyNEXT") next = evt.shiftKey ? addMonths(cur, 12) : addMonths(cur, 1);
    else if (k === "Home") next = addDays(cur, -((cur.getDay() - ws + 7) % 7));
    else if (k === "End") next = addDays(cur, 6 - ((cur.getDay() - ws + 7) % 7));
    else return false;
    // skip disabled days in the direction of travel (bounded)
    const step = next > cur ? 1 : -1;
    for (let i = 0; i < 365 && matchDay(next, this.props.disabled); i++) next = addDays(next, k.startsWith("Arrow") && (k === "ArrowUp" || k === "ArrowDown") ? 7 * step : step);
    this.moveFocus(next);
    return true;
  }
  moveFocus(date) {
    const n = this.props.numberOfMonths || 1;
    const first = this.month;
    this.#focus = day0(date);
    this.#kbd = true;
    if (monthIndex(date) < monthIndex(first)) this.setMonth(date);
    else if (monthIndex(date) > monthIndex(first) + n - 1) this.setMonth(addMonths(date, -(n - 1)));
    this.componentUpdate();
    this.post(() => this.$(`[data-slot=calendar-day-button][data-date="${key(this.#focus)}"]`)?.focus());
  }
  ["on focusout"](evt) { if (this.#kbd && !this.contains(evt.relatedTarget ?? null)) { this.#kbd = false; this.componentUpdate(); } }
  ["on focusin at [data-slot=calendar-day-button]"](evt, b) {
    const d = parseKey(b.getAttribute("data-date"));
    if (!sameDay(d, this.#focus)) { this.#focus = d; this.componentUpdate(); }
  }
}

// Sciter: w-full flex items do not shrink, so side-by-side months size to their content.
const SCITER_MONTH = "w-auto";
// Sciter: no aspect-square, so day cells and buttons get the cell size as their height.
const SCITER_CELL = "h-(--cell-size)";

function parseKey(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
function firstSelected(sel) {
  if (!sel) return undefined;
  if (sel instanceof Date) return sel;
  if (Array.isArray(sel)) return sel[0] && toDate(sel[0]);
  if (sel.from) return toDate(sel.from);
  return toDate(sel);
}

export function CalendarDayButton(props, kids) {
  const { day, modifiers: m = {} } = props;
  return <Button variant="ghost" size="icon" data-slot="calendar-day-button" data-date={key(day.date)} data-day={day.date.toLocaleDateString?.() ?? key(day.date)}
    data-selected-single={m.selected && !m.range_start && !m.range_end && !m.range_middle ? "true" : "false"}
    data-range-start={m.range_start ? "true" : "false"} data-range-end={m.range_end ? "true" : "false"} data-range-middle={m.range_middle ? "true" : "false"}
    class={cn(
      "relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 border-0 leading-none font-normal group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-[3px] group-data-[focused=true]/day:ring-ring/50 data-[range-end=true]:rounded-(--cell-radius) data-[range-end=true]:rounded-r-(--cell-radius) data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-muted data-[range-middle=true]:text-foreground data-[range-start=true]:rounded-(--cell-radius) data-[range-start=true]:rounded-l-(--cell-radius) data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground dark:hover:text-foreground [&>span]:text-xs [&>span]:opacity-70",
      "rdp-day_button",
      SCITER_CELL,
      props.class
    )} {...rest(props, "day", "modifiers", "locale")}>{kids}</Button>;
}
