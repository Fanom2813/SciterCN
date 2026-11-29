// @name form
// @description Building forms with validation: a small form controller with FormField / FormItem / FormLabel / FormControl / FormDescription / FormMessage.
// @status partial
// @notes No react-hook-form/zod in Sciter: Form is a built-in controller with RHF-style `rules` (required, min, max, minLength, maxLength, pattern, validate) and an optional `resolver(values)`; no field arrays or nested names.
// Sciter: the Form root (a native <form>) keeps values and errors and passes field state down the vnode
// tree, like react-hook-form's context. FormControl tags its control with data-form-field, so the
// form picks up the control's "input"/"change" events and reads `el.value` (native inputs, Checkbox,
// Switch, RadioGroup, Slider, InputOTP, NativeSelect, Textarea all work). Validation runs on submit,
// then again on every change (RHF's default mode: onSubmit + reValidateMode onChange).
//
//   <Form defaultValues={{ username: "" }} onSubmit={(values) => …}>
//     <FormField name="username" rules={{ required: "Username is required.", minLength: { value: 2, message: "At least 2 characters." } }}
//       render={({ field }) => <FormItem>
//         <FormLabel>Username</FormLabel>
//         <FormControl><Input placeholder="shadcn" {...field} /></FormControl>
//         <FormDescription>This is your public display name.</FormDescription>
//         <FormMessage />
//       </FormItem>} />
//     <Button type="submit">Submit</Button>
//   </Form>
//
// The Form element also exposes getValues(), setValue(name, v), setError(name, message), trigger(name?),
// reset(values?) and `errors`.
import { cn, rest, useId, takeClass } from "@/lib/utils.js";
import { isVNode, isOf, mapTree, slot } from "@/lib/primitives.js";
import { Label } from "@/components/ui/label.js";

const isEmpty = (v) => v == null || v === "" || v === false || (Array.isArray(v) && v.length === 0);
const msg = (rule, fallback) => (rule && typeof rule === "object" && "message" in rule ? rule.message : typeof rule === "string" ? rule : fallback);
const ruleValue = (rule) => (rule && typeof rule === "object" && "value" in rule ? rule.value : rule);

/** Check one value against RHF-style rules. Returns an error message or undefined. */
export function validateRules(value, rules = {}, values = {}) {
  if (rules.required && isEmpty(value)) return msg(rules.required, "This field is required.");
  if (isEmpty(value)) return undefined;
  const len = typeof value === "string" || Array.isArray(value) ? value.length : undefined;
  if (rules.minLength != null && len != null && len < ruleValue(rules.minLength)) return msg(rules.minLength, `Must be at least ${ruleValue(rules.minLength)} characters.`);
  if (rules.maxLength != null && len != null && len > ruleValue(rules.maxLength)) return msg(rules.maxLength, `Must be at most ${ruleValue(rules.maxLength)} characters.`);
  if (rules.min != null && Number(value) < ruleValue(rules.min)) return msg(rules.min, `Must be at least ${ruleValue(rules.min)}.`);
  if (rules.max != null && Number(value) > ruleValue(rules.max)) return msg(rules.max, `Must be at most ${ruleValue(rules.max)}.`);
  if (rules.pattern) {
    const re = ruleValue(rules.pattern);
    if (re && !(re instanceof RegExp ? re : new RegExp(re)).test(String(value))) return msg(rules.pattern, "Invalid format.");
  }
  if (rules.validate) {
    const fns = typeof rules.validate === "function" ? [rules.validate] : Object.values(rules.validate);
    for (const fn of fns) {
      const r = fn(value, values);
      if (r === false) return "Invalid value.";
      if (typeof r === "string" && r) return r;
    }
  }
  return undefined;
}

const FIELD_PARTS = () => [FormItem, FormLabel, FormControl, FormDescription, FormMessage];

export class Form extends Element {
  #values;
  #errors = {};
  #rules = {};
  #submitted = false;
  #id = useId("form");
  this(props = {}, kids = []) {
    takeClass(this, props);
    this.props = props;
    this.kids = kids;
    if (this.#values === undefined) this.#values = { ...(props.defaultValues || {}) };
    if (props.values) this.#values = { ...this.#values, ...props.values };
    if (props.errors) this.#errors = { ...props.errors };
  }

  // ── public API ──
  get errors() { return { ...this.#errors }; }
  get isSubmitted() { return this.#submitted; }
  getValues(name) { return name ? this.#values[name] : { ...this.#values }; }
  setValue(name, value, { validate = this.#submitted } = {}) {
    this.#values = { ...this.#values, [name]: value };
    this.props.onValuesChange?.({ ...this.#values }, name);
    if (validate || this.props.mode === "onChange") this.#validate([name]);
    this.componentUpdate();
  }
  setError(name, message) { this.#errors = { ...this.#errors, [name]: message ? { message } : undefined }; this.componentUpdate(); }
  clearErrors(name) { if (name) delete this.#errors[name]; else this.#errors = {}; this.componentUpdate(); }
  /** Validate one field, several, or all. Returns true when valid. */
  trigger(names) { const ok = this.#validate(names == null ? null : [].concat(names)); this.componentUpdate(); return ok; }
  reset(values) {
    this.#values = { ...(values || this.props.defaultValues || {}) };
    this.#errors = {};
    this.#submitted = false;
    this.componentUpdate();
  }
  async submit() {
    this.#submitted = true;
    const ok = this.#validate(null);
    this.componentUpdate();
    if (ok) await this.props.onSubmit?.({ ...this.#values }, this);
    else this.props.onInvalid?.({ ...this.#errors }, this);
    return ok;
  }

  #validate(names) {
    const values = this.#values;
    const fromResolver = this.props.resolver ? this.props.resolver(values) || {} : {};
    const list = names || [...new Set([...Object.keys(this.#rules), ...Object.keys(fromResolver)])];
    const errors = { ...this.#errors };
    for (const n of list) {
      const m = (fromResolver[n] && (fromResolver[n].message ?? fromResolver[n])) || validateRules(values[n], this.#rules[n], values);
      if (m) errors[n] = { message: String(m) }; else delete errors[n];
    }
    this.#errors = errors;
    return list.every((n) => !errors[n]);
  }

  #fieldState(name, id) {
    const error = this.#errors[name];
    return { name, error, invalid: !!error, formItemId: `${id}-form-item`, formDescriptionId: `${id}-form-item-description`, formMessageId: `${id}-form-item-message` };
  }

  render() {
    const kids = mapTree(this.kids, (k) => {
      if (!isOf(k, FormField)) return;
      const { name, rules, render, defaultValue } = k[1] || {};
      this.#rules[name] = rules || {};
      if (!(name in this.#values) && defaultValue !== undefined) this.#values[name] = defaultValue;
      const id = `${this.#id}-${name}`;
      const st = this.#fieldState(name, id);
      const field = {
        name,
        value: this.#values[name] ?? "",
        onChange: (v) => this.setValue(name, v && typeof v === "object" && "target" in v ? v.target.value : v),
        onBlur: () => { if (this.props.mode === "onBlur" || this.props.mode === "onTouched") { this.#validate([name]); this.componentUpdate(); } },
      };
      const subtree = render ? render({ field, fieldState: { invalid: st.invalid, error: st.error }, formState: { errors: this.errors, isSubmitted: this.#submitted } }) : null;
      return withField(subtree, st);
    });
    return <form data-slot="form" novalidate class={cn(this.userClass)}
      {...rest(this.props, "defaultValues", "values", "errors", "onSubmit", "onInvalid", "onValuesChange", "resolver", "mode")}>{kids}</form>;
  }

  #fromControl(el) {
    const name = el.getAttribute("data-form-field");
    if (!name) return;
    const v = el.value;
    if (v === this.#values[name]) return;
    this.setValue(name, v);
  }
  ["on input at [data-form-field]"](evt, el) { this.#fromControl(el); }
  ["on change at [data-form-field]"](evt, el) { this.#fromControl(el); }
  ["on focusout at [data-form-field]"](evt, el) {
    if (this.props.mode === "onBlur" || this.props.mode === "onTouched") { this.#validate([el.getAttribute("data-form-field")]); this.componentUpdate(); }
  }
  // implicit submission: Enter in a single-line input submits, like a web form
  ["on keydown at input"](evt, el) {
    if ((evt.code === "Enter" || evt.code === "KeyRETURN" || evt.code === "KeyENTER") && !evt.shiftKey) { this.submit(); return true; }
  }
  ["on submit"]() { this.submit(); return true; }
  ["on reset"]() { this.reset(); return true; }
}

/** Walk a field's subtree and give every FormItem/Label/Control/Description/Message the field state. */
function withField(k, st) {
  if (isVNode(k)) {
    const children = k[2] && k[2].length ? Array.from(k[2], (c) => withField(c, st)) : k[2];
    const props = isOf(k, ...FIELD_PARTS()) ? { ...(k[1] || {}), formField: st } : k[1];
    return JSX(k[0], props, children || []);
  }
  if (Array.isArray(k)) return Array.from(k, (c) => withField(c, st));
  return k;
}

/** Declares a field: <FormField name="email" rules={{ required: "…" }} render={({ field, fieldState }) => …} />. Rendered by Form. */
export function FormField() { return null; }

export function FormItem(props, kids) {
  return <div data-slot="form-item" class={cn("grid gap-2", props.class)} {...rest(props, "formField")}>{kids}</div>;
}

export function FormLabel(props, kids) {
  const f = props.formField || {};
  return <Label data-slot="form-label" data-error={f.error ? "true" : "false"} class={cn("data-[error=true]:text-destructive", props.class)}
    for={f.formItemId} {...rest(props, "formField")}>{kids}</Label>;
}

/** Puts id / aria wiring and data-form-field on its single child control (Radix Slot). */
export function FormControl(props, kids) {
  const f = props.formField || {};
  return slot(kids, {
    "data-slot": "form-control",
    "data-form-field": f.name,
    id: f.formItemId,
    "aria-describedby": f.error ? `${f.formDescriptionId} ${f.formMessageId}` : f.formDescriptionId,
    "aria-invalid": f.error ? "true" : "false",
    ...rest(props, "formField"),
  }, "div");
}

export function FormDescription(props, kids) {
  const f = props.formField || {};
  return <p data-slot="form-description" id={f.formDescriptionId} class={cn("text-sm text-muted-foreground", props.class)} {...rest(props, "formField")}>{kids}</p>;
}

export function FormMessage(props, kids) {
  const f = props.formField || {};
  const body = f.error ? String(f.error.message ?? "") : kids && kids.length ? kids : null;
  if (!body) return null;
  return <p data-slot="form-message" id={f.formMessageId} class={cn("text-sm text-destructive", props.class)} {...rest(props, "formField")}>{body}</p>;
}
