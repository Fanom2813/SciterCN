// @name questionnaire
// @description A multi-step questionnaire: one question at a time, single or multiple choice, an optional free-text answer, progress, skip and validation.
// @status partial
// @notes The root is a <div role="form"> instead of a native <form>: onSubmit(answers, event) gets a
//   plain { name: value | value[] } object instead of FormData. Choices are focusable role=radio /
//   checkbox elements with aria-checked but no role attribute (Sciter gives role="radio" elements the
//   native radio behaviour, which stops the box from painting) and no hidden native inputs.
//   QuestionnaireActions is a flex row with a spring instead of the 3-column grid, and choices stack
//   in a flex column (grid items with these styles are not painted by Sciter).
// Sciter: the Questionnaire root keeps every answer and walks its vnode tree on render, giving each
// QuestionnaireItem, choice, input, progress and navigation button its state (no context API).
// Keys: ↑/↓ move between answers, Space toggles, Enter confirms (next / submit), ←/→ previous / next,
// letters or numbers pick a choice when `shortcuts="letters" | "numbers"`, Ctrl+Enter confirms.
import { cn, rest, on, takeClass } from "../../lib/utils.js";
import { isVNode, isOf, keyName, flatKids } from "../../lib/primitives.js";
import { renderAs } from "../../lib/render-prop.js";
import { buttonVariants } from "./button.js";
import { Icon } from "../../lib/icons.js";

const SHORTCUTS = { letters: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", numbers: "123456789" };

/** Render with the Base UI `render` prop (vnode or (props, state) => vnode), else the default tag. */
function rendered(props, attrs, kids, tag, state) {
  if (typeof props.render === "function") return props.render(attrs, state || {});
  if (isVNode(props.render)) return renderAs(props.render, attrs, kids);
  return JSX(tag, attrs, kids);
}

export class Questionnaire extends Element {
  #item;            // active item name
  #answers = {};    // name → { values: string[], text: string }
  #status = {};     // name → "unanswered" | "answered" | "skipped"
  #invalid = {};    // name → true while the error is shown
  #defs = [];       // [{ name, required, multiple, disabled, choices: [{ value, disabled }] }]

  this(props = {}, kids = []) {

    takeClass(this, props);
    this.props = props;
    this.kids = kids;
    this.#defs = this.#collect();
    if (props.item !== undefined) this.#item = props.item;
    else if (this.#item === undefined || !this.#defs.some((d) => d.name === this.#item)) this.#item = props.defaultItem ?? this.#defs[0]?.name;
  }

  // Item definitions: props.items, completed from the QuestionnaireItem/Choice vnodes.
  #collect() {
    const byName = new Map();
    for (const d of this.props.items || []) byName.set(d.name, { ...d, choices: [...(d.choices || [])] });
    const walk = (k, cur) => {
      if (Array.isArray(k) && !isVNode(k)) { for (let i = 0; i < k.length; i++) walk(k[i], cur); return; }
      if (!isVNode(k)) return;
      if (isOf(k, QuestionnaireItem)) {
        const p = k[1] || {};
        const d = byName.get(p.name) || { name: p.name, choices: [] };
        d.required = p.required !== undefined ? on(p.required) : !!d.required;
        d.multiple = p.multiple !== undefined ? on(p.multiple) : !!d.multiple;
        d.disabled = on(p.disabled) || !!d.disabled;
        d.fromTree = [];
        byName.delete(p.name); byName.set(p.name, d);
        cur = d;
      } else if (isOf(k, QuestionnaireChoice) && cur) {
        cur.fromTree.push({ value: k[1]?.value, disabled: on(k[1]?.disabled) });
      }
      const kids = k[2];
      if (kids) for (let i = 0; i < kids.length; i++) walk(kids[i], cur);
    };
    walk(this.kids, null);
    const defs = [...byName.values()];
    for (const d of defs) if (d.fromTree?.length) d.choices = d.fromTree;
    return defs;
  }

  get item() { return this.#item; }
  get answers() {
    const out = {};
    for (const d of this.#defs) {
      const a = this.#answers[d.name];
      const vals = a ? [...a.values, ...(a.text.trim() ? [a.text.trim()] : [])] : [];
      out[d.name] = d.multiple ? vals : vals[0] ?? null;
    }
    return out;
  }
  #answer(name) { return this.#answers[name] || (this.#answers[name] = { values: [], text: "" }); }
  #def(name = this.#item) { return this.#defs.find((d) => d.name === name); }
  #index() { return this.#defs.findIndex((d) => d.name === this.#item); }

  #refreshStatus(name) {
    const a = this.#answer(name);
    const filled = a.values.length > 0 || a.text.trim().length > 0;
    if (filled) { this.#status[name] = "answered"; this.#invalid[name] = false; }
    else if (this.#status[name] === "answered") this.#status[name] = "unanswered";
    this.props.onStatusChange?.(name, this.#status[name]);
  }

  setItem(name) {
    if (!name || name === this.#item) return;
    if (this.props.item === undefined) this.#item = name;
    this.props.onItemChange?.(name);
    this.componentUpdate();
    this.post(() => this.#focusItem());
  }
  #focusItem() {
    const item = this.$("[data-slot=questionnaire-item][data-active]");
    const target = item?.$("[data-slot=questionnaire-choice][data-checked]") || item?.$("[data-slot=questionnaire-choice]:not([data-disabled])") || item?.$("[data-slot=questionnaire-input]");
    target?.focus();
  }

  validate(name = this.#item) {
    const ok = (this.#status[name] || "unanswered") !== "unanswered";
    this.#invalid[name] = !ok;
    return ok;
  }
  goPrevious() { const i = this.#index(); if (i > 0) this.setItem(this.#defs[i - 1].name); }
  goNext() {
    const i = this.#index();
    if (i < 0 || i >= this.#defs.length - 1) return;
    if (!this.validate()) { this.componentUpdate(); return; }
    this.setItem(this.#defs[i + 1].name);
  }
  confirm() {
    if (!this.validate()) { this.componentUpdate(); return; }
    if (this.#index() >= this.#defs.length - 1) this.submit();
    else this.goNext();
  }
  skip() {
    const d = this.#def();
    if (!d || d.required) return;
    const a = this.#answer(d.name); a.values = []; a.text = "";
    this.#status[d.name] = "skipped"; this.#invalid[d.name] = false;
    if (this.#index() >= this.#defs.length - 1) this.submit();
    else this.setItem(this.#defs[this.#index() + 1].name);
    this.componentUpdate();
  }
  submit() {
    if (!this.validate()) { this.componentUpdate(); return; }
    const answers = this.answers;
    const evt = new Event("submit", { bubbles: true, data: answers });
    this.props.onSubmit?.(answers, evt);
    this.post(evt);
    this.componentUpdate();
  }
  reset() { this.#answers = {}; this.#status = {}; this.#invalid = {}; this.#item = this.props.defaultItem ?? this.#defs[0]?.name; this.componentUpdate(); }

  #choose(name, value) {
    const d = this.#def(name);
    if (!d || d.disabled || d.choices.find((c) => c.value === value)?.disabled) return;
    const a = this.#answer(name);
    if (d.multiple) a.values = a.values.includes(value) ? a.values.filter((v) => v !== value) : [...a.values, value];
    else { a.values = [value]; a.text = ""; }
    this.#refreshStatus(name);
    this.componentUpdate();
  }

  render() {
    const defs = this.#defs, idx = this.#index(), total = defs.length;
    const nav = { current: idx + 1, total, first: idx <= 0, last: idx === total - 1 };
    const shortcuts = SHORTCUTS[this.props.shortcuts] ? this.props.shortcuts : null;
    const active = this.#def();
    const activeStatus = active ? this.#status[active.name] || "unanswered" : null;
    const self = this;

    // Walk the tree once; `item` is the enclosing QuestionnaireItem's state.
    function walk(k, item) {
      if (Array.isArray(k) && !isVNode(k)) return Array.from(k, (x) => walk(x, item));
      if (!isVNode(k)) return k;
      const tag = k[0], p = k[1] || {};
      const kids = (c) => (c && c.length ? Array.from(c, (x) => walk(x, item)) : c);
      if (tag === QuestionnaireItem) {
        const d = self.#def(p.name) || { name: p.name, choices: [] };
        const a = self.#answer(p.name);
        const state = {
          name: p.name, active: p.name === self.#item, required: !!d.required, multiple: !!d.multiple, disabled: !!d.disabled,
          invalid: on(p.invalid) || !!self.#invalid[p.name], status: self.#status[p.name] || "unanswered",
          values: a.values, text: a.text, shortcuts, choiceIndex: 0,
        };
        return JSX(tag, { ...p, state }, Array.from(k[2] || [], (x) => walk(x, state)));
      }
      if (tag === QuestionnaireChoice && item) {
        const i = item.choiceIndex++;
        const key = shortcuts ? SHORTCUTS[shortcuts][i] ?? null : null;
        return JSX(tag, { ...p, checked: item.values.includes(p.value), choiceType: item.multiple ? "checkbox" : "radio", shortcut: key, invalid: item.invalid, itemDisabled: item.disabled }, kids(k[2]));
      }
      if (tag === QuestionnaireInput && item) return JSX(tag, { ...p, value: item.text, invalid: item.invalid, itemDisabled: item.disabled }, kids(k[2]));
      if (tag === QuestionnaireError && item) return JSX(tag, { ...p, invalid: item.invalid, required: item.required }, kids(k[2]));
      if (tag === QuestionnaireChoices && item) return JSX(tag, { ...p, shortcuts }, kids(k[2]));
      if (tag === QuestionnaireProgress) return JSX(tag, { ...p, nav }, kids(k[2]));
      if (tag === QuestionnairePrevious) return JSX(tag, { ...p, visible: total > 1 && !nav.first, status: activeStatus }, kids(k[2]));
      if (tag === QuestionnaireSkip) return JSX(tag, { ...p, visible: active ? !active.required : false, status: activeStatus }, kids(k[2]));
      if (tag === QuestionnaireNext) return JSX(tag, { ...p, visible: total > 1 && !nav.last, status: activeStatus }, kids(k[2]));
      if (tag === QuestionnaireSubmit) return JSX(tag, { ...p, visible: total > 0 && nav.last, status: activeStatus }, kids(k[2]));
      return k[2] && k[2].length ? JSX(tag, p, kids(k[2])) : k;
    }

    return <div data-slot="questionnaire" role="form" data-current={String(nav.current)} data-total={String(total)}
      class={cn("gap-4 flex w-full min-w-0 flex-col", this.userClass)}
      {...rest(this.props, "items", "item", "defaultItem", "onItemChange", "shortcuts", "onSubmit", "onStatusChange")}>{walk(this.kids, null)}</div>;
  }

  // ── events ──
  #itemOf(el) { return el.closest("[data-slot=questionnaire-item]")?.getAttribute("data-name"); }
  ["on click at [data-slot=questionnaire-choice]"](evt, c) {
    if (c.hasAttribute("data-disabled")) return true;
    this.#choose(this.#itemOf(c), c.getAttribute("data-value"));
    c.focus();
    return true;
  }
  ["on input at [data-slot=questionnaire-input]"](evt, input) {
    const name = this.#itemOf(input);
    const d = this.#def(name);
    const a = this.#answer(name);
    a.text = input.value ?? "";
    if (d && !d.multiple && a.text.trim()) a.values = [];
    this.#refreshStatus(name);
    this.componentUpdate();
  }
  ["on click at [data-slot=questionnaire-previous]"]() { this.goPrevious(); return true; }
  ["on click at [data-slot=questionnaire-next]"]() { this.goNext(); return true; }
  ["on click at [data-slot=questionnaire-skip]"]() { this.skip(); return true; }
  ["on click at [data-slot=questionnaire-submit]"]() { this.submit(); return true; }
  ["on keydown"](evt) {
    const key = keyName(evt);
    const t = evt.target;
    const inInput = t?.matches?.("input,textarea");
    if (key === "Enter" && (evt.ctrlKey || evt.metaKey)) { this.confirm(); return true; }
    if (evt.ctrlKey || evt.metaKey || evt.altKey) return false;
    const item = this.$("[data-slot=questionnaire-item][data-active]");
    if (!item) return false;
    const answers = [...item.querySelectorAll("[data-slot=questionnaire-choice]:not([data-disabled]), [data-slot=questionnaire-input]")];
    const i = answers.indexOf(t);
    if (key === "ArrowDown" || key === "ArrowUp") {
      if (i < 0 && !answers.length) return false;
      const next = answers[key === "ArrowDown" ? Math.min(answers.length - 1, i + 1) : Math.max(0, i - 1)];
      next?.focus();
      return true;
    }
    if ((key === "ArrowLeft" || key === "ArrowRight") && !inInput) {
      if (key === "ArrowLeft") this.goPrevious();
      else if ((this.#status[this.#item] || "unanswered") !== "unanswered") this.goNext();
      return true;
    }
    if ((key === "Space" || (key === "Enter" && !t?.hasAttribute?.("data-checked"))) && t?.matches?.("[data-slot=questionnaire-choice]")) {
      if (!t.hasAttribute("data-disabled")) this.#choose(this.#itemOf(t), t.getAttribute("data-value"));
      return true;
    }
    if (key === "Enter" && (t?.matches?.("[data-slot=questionnaire-choice]") || t?.matches?.("[data-slot=questionnaire-input]"))) {
      if ((this.#status[this.#item] || "unanswered") === "answered") this.confirm();
      return true;
    }
    const mode = SHORTCUTS[this.props.shortcuts] ? this.props.shortcuts : null;
    // Sciter key events carry a code ("KeyB", "Digit1"); evt.key may be missing
    const ch = evt.key && evt.key.length === 1 ? evt.key : /^Key[A-Z]$/.test(evt.code || "") ? evt.code.slice(3) : /^(Digit|Numpad)\d$/.test(evt.code || "") ? evt.code.slice(-1) : "";
    if (mode && !inInput && ch) {
      const k = mode === "letters" ? ch.toUpperCase() : ch;
      const c = item.$(`[data-slot=questionnaire-choice][data-shortcut="${k}"]`);
      if (c && !c.hasAttribute("data-disabled")) { this.#choose(this.#item, c.getAttribute("data-value")); c.focus(); return true; }
    }
    return false;
  }
}

export function QuestionnaireProgress(props, kids) {
  const nav = props.nav || { current: 0, total: 0 };
  const label = nav.total ? `Question ${nav.current} of ${nav.total}` : undefined;
  const attrs = { "data-slot": "questionnaire-progress", "aria-live": "polite",
    class: cn("text-xs min-h-[1lh] w-fit min-w-[14ch] font-medium text-muted-foreground tabular-nums", props.class), ...rest(props, "nav", "render") };
  return rendered(props, attrs, kids && kids.length ? kids : label ? [label] : [], "div", nav);
}

export function QuestionnaireItem(props, kids) {
  const s = props.state || {};
  return <div data-slot="questionnaire-item" role={s.multiple ? "group" : "radiogroup"} data-name={props.name}
    data-active={s.active ? "" : undefined} hidden={s.active ? undefined : ""} data-status={s.status}
    data-invalid={s.invalid ? "" : undefined} data-required={s.required ? "" : undefined} data-disabled={s.disabled ? "" : undefined} data-multiple={s.multiple ? "" : undefined}
    aria-invalid={s.invalid ? "true" : undefined} aria-required={s.required ? "true" : undefined}
    class={cn("flex flex-col gap-4 min-w-0 border-0 p-0 outline-none", props.class)}
    {...rest(props, "state", "name", "required", "multiple", "invalid", "disabled", "onStatusChange")}>{kids}</div>;
}

export function QuestionnaireTitle(props, kids) {
  return rendered(props, { "data-slot": "questionnaire-title", class: cn("text-base leading-snug font-medium [&:not(:has(~[data-slot=questionnaire-description]))]:mb-4 cn-font-heading text-pretty", props.class), ...rest(props, "render") }, kids, "div");
}

export function QuestionnaireDescription(props, kids) {
  return rendered(props, { "data-slot": "questionnaire-description", class: cn("text-sm text-pretty text-muted-foreground", props.class), ...rest(props, "render") }, kids, "p");
}

export function QuestionnaireChoices(props, kids) {
  return <div data-slot="questionnaire-choices" data-shortcuts={props.shortcuts || undefined}
    class={cn("gap-2 group/questionnaire-choices grid min-w-0", "flex flex-col", props.class)} {...rest(props, "shortcuts")}>{kids}</div>;
}

// SciterWind writes dark:group-data-checked/…: as `.group[data-checked] .dark .x`, which Sciter matches
// on unchecked choices too; the plain group-data-checked: rule already covers dark mode, so drop it.
const indicatorClass = (c) => c.replace(/(^|\s)dark:group-data-checked\/questionnaire-choice:bg-primary(?=\s|$)/g, "");

export function QuestionnaireChoice(props, kids) {
  const { value, checked, choiceType: type = "radio", shortcut, invalid, itemDisabled } = props;
  const disabled = on(props.disabled) || !!itemDisabled;
  return <div data-slot="questionnaire-choice" data-value={value} data-type={type} tabindex={disabled ? "-1" : "0"}
    aria-checked={checked ? "true" : "false"} aria-disabled={disabled ? "true" : undefined}
    data-checked={checked ? "" : undefined} data-unchecked={checked ? undefined : ""} data-disabled={disabled ? "" : undefined}
    data-invalid={invalid ? "" : undefined} data-shortcut={shortcut || undefined} aria-keyshortcuts={shortcut || undefined}
    class={cn("border-input dark:bg-input/20 hover:bg-muted/50 data-checked:border-primary/40 data-checked:bg-muted dark:data-checked:bg-muted data-invalid:border-destructive has-[>input:focus-visible]:border-ring has-[>input:focus-visible]:ring-ring/50 gap-2.5 rounded-lg border bg-transparent px-3 py-2.5 text-sm has-[>input:focus-visible]:ring-3 group/questionnaire-choice relative flex min-h-11 cursor-pointer items-start text-start transition-colors outline-none select-none",
      "data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
      "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50", props.class)}
    {...rest(props, "value", "checked", "choiceType", "type", "shortcut", "invalid", "itemDisabled", "disabled", "defaultChecked", "onChange")}>
    <span aria-hidden="true" data-slot="questionnaire-choice-indicator"
      class={indicatorClass("border-input dark:bg-input/30 group-data-checked/questionnaire-choice:bg-primary dark:group-data-checked/questionnaire-choice:bg-primary group-data-checked/questionnaire-choice:text-primary-foreground group-data-checked/questionnaire-choice:border-primary size-4 translate-y-[--spacing(0.45)] group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5 rounded-[4px] pointer-events-none relative flex shrink-0 items-center justify-center border group-data-[type=radio]/questionnaire-choice:rounded-full")}>
      {/* only the indicator for this type is rendered: the CSS order of group-data-checked:block vs
          group-data-[type=…]:hidden differs from Tailwind's, which showed both */}
      {type === "radio" ? <span data-slot="questionnaire-choice-indicator-dot"
        class="bg-primary-foreground size-2 hidden rounded-full group-data-[type=checkbox]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block" /> : null}
      {type === "checkbox" ? <Icon name="check" data-slot="questionnaire-choice-indicator-check"
        class="size-3.5 hidden group-data-[type=radio]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block" /> : null}
    </span>
    <span data-slot="questionnaire-choice-label" class={cn("gap-0.5 flex min-w-0 flex-1 flex-col leading-snug", "flex-none w-[*]")}>{kids}</span>
    {shortcut ? <span aria-hidden="true" data-slot="questionnaire-choice-shortcut"
      class={cn("border-input bg-background text-muted-foreground size-5 translate-y-[--spacing(0.45)] group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5 items-center justify-center rounded-md border font-mono text-[0.625rem] font-medium leading-none pointer-events-none ms-auto hidden shrink-0 group-data-[shortcut]/questionnaire-choice:inline-flex", "ms-0")}>{shortcut}</span> : null}
  </div>;
}

export function QuestionnaireChoiceDescription(props, kids) {
  return <span data-slot="questionnaire-choice-description" class={cn("text-muted-foreground", props.class)} {...rest(props)}>{kids}</span>;
}

export function QuestionnaireInput(props) {
  const { value = "", invalid, itemDisabled } = props;
  return <div data-slot="questionnaire-input-wrapper" class="w-full group/questionnaire-input relative min-w-0">
    <input type={props.type || "text"} data-slot="questionnaire-input" value={value} disabled={itemDisabled || on(props.disabled) ? "" : undefined}
      data-filled={value.trim() ? "" : undefined} data-empty={value.trim() ? undefined : ""} aria-invalid={invalid ? "true" : undefined}
      class={cn("dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 h-8 rounded-lg border bg-transparent px-2.5 py-1 text-base focus-visible:ring-3 aria-invalid:ring-3 md:text-sm min-h-11 w-full min-w-0 transition-[color,box-shadow,background-color] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0",
        "selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground", props.class)}
      {...rest(props, "value", "invalid", "itemDisabled", "disabled", "type")} />
  </div>;
}

export function QuestionnaireError(props, kids) {
  const { invalid, required } = props;
  const text = kids && kids.length ? kids : required ? "Choose an answer to continue." : "Choose an answer or skip this question.";
  return <p data-slot="questionnaire-error" role={invalid ? "alert" : undefined} hidden={invalid ? undefined : ""}
    class={cn("mt-2 text-sm text-destructive", props.class)} {...rest(props, "invalid", "required")}>{text}</p>;
}

export function QuestionnaireActions(props, kids) {
  // Sciter: a flex row with a spring after Previous instead of the 3-column grid (auto columns share
  // the free space in Sciter, so the grid does not push Next/Submit to the end). w-full becomes
  // width:* because a % width inside a flex row resolves against the parent's border box.
  const list = flatKids(kids);
  const prev = list.filter((k) => isOf(k, QuestionnairePrevious));
  const others = list.filter((k) => !isOf(k, QuestionnairePrevious));
  return <div data-slot="questionnaire-actions"
    class={cn("gap-2 sm:min-h-8 grid min-h-11 w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center", "flex w-[*]", props.class, /(^|\s)w-full(\s|$)/.test(props.class || "") && "w-[*]!")} {...rest(props)}>
    {prev}<span data-slot="questionnaire-actions-spacer" class="w-[*]" />{others}</div>;
}

function navButton(slot, extra, defaultText, defaultVariant) {
  return (props, kids) => {
    const { size = "default", variant = defaultVariant, visible = true } = props;
    return <button type="button" data-slot={slot} data-size={size} data-variant={variant}
      data-visible={visible ? "" : undefined} data-hidden={visible ? undefined : ""} hidden={visible ? undefined : ""}
      aria-hidden={visible ? undefined : "true"} tabindex={visible ? undefined : "-1"} disabled={on(props.disabled) ? "" : undefined}
      aria-keyshortcuts={visible && (slot === "questionnaire-next" || slot === "questionnaire-submit") ? "Enter" : undefined}
      class={cn(buttonVariants({ size, variant }), extra, props.class)}
      {...rest(props, "size", "variant", "visible", "status", "disabled")}>{kids && kids.length ? kids : defaultText}</button>;
  };
}

export const QuestionnairePrevious = navButton("questionnaire-previous", "col-start-1 row-start-1 min-h-11 justify-self-start sm:min-h-0", "Previous", "outline");
export const QuestionnaireSkip = navButton("questionnaire-skip", "col-start-2 row-start-1 min-h-11 justify-self-end sm:min-h-0", "Skip", "outline");
export const QuestionnaireNext = navButton("questionnaire-next", "col-start-3 row-start-1 min-h-11 justify-self-end sm:min-h-0", "Next", "default");
export const QuestionnaireSubmit = navButton("questionnaire-submit", "col-start-3 row-start-1 min-h-11 justify-self-end sm:min-h-0", "Submit", "default");
