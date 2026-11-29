// @name code-block
// @description Displays code with an optional header, actions, copy button, line numbers, wrapping and diff lines.
// @status partial
// @notes Line numbers are real elements, not CSS counters, and lines are flex rows (Sciter has no
//   subgrid), so very long files get a number column sized per line. No scroll-fade masks. The
//   `supports-[content:counter(line)_/_'']:before:…` class is left out: its @supports rule crashes Sciter.
//   Diff +/− markers are elements too (SciterWind gives every after:* utility content:"", which
//   overrides after:content-['+']).
// Sciter: copy uses the runtime Clipboard.writeText(). Pair with lib/highlight.js for colours:
//   <CodeBlockContent lineNumbers>{highlightLines(src, "ts").map((l) => <CodeBlockLine>{l}</CodeBlockLine>)}</CodeBlockContent>
// A string child is split into lines; `language="ts"` on CodeBlockContent highlights it for you.
import { cn, cva, rest, on, takeClass } from "@/lib/utils.js";
import { flatKids, isOf } from "@/lib/primitives.js";
import { highlightLines } from "@/lib/highlight.js";
import { Icon } from "@/lib/icons.js";
import { Button } from "@/components/ui/button.js";

export const codeBlockVariants = cva("cn-code-block group/code-block relative flex w-full min-w-0 flex-col overflow-hidden", {
  variants: { variant: { default: "cn-code-block-variant-default", destructive: "cn-code-block-variant-destructive" } },
  defaultVariants: { variant: "default" },
});

export function CodeBlock(props, kids) {
  const { variant = "default", size = "default" } = props;
  return <div data-slot="code-block" data-variant={variant} data-size={size}
    class={cn(codeBlockVariants({ variant }), props.class)} {...rest(props, "variant", "size")}>{kids}</div>;
}

export function CodeBlockHeader(props, kids) {
  return <div data-slot="code-block-header"
    class={cn("cn-code-block-header flex min-w-0 shrink-0 items-center *:has-[>[data-slot=code-block-title]]:min-w-0", props.class)}
    {...rest(props)}>{kids}</div>;
}

export function CodeBlockTitle(props, kids) {
  return <div data-slot="code-block-title"
    class={cn("cn-code-block-title min-w-0 truncate [&_svg]:pointer-events-none [&_svg]:inline-block [&_svg]:align-middle", "w-[*]", props.class)}
    {...rest(props)}>{kids}</div>;
}

export function CodeBlockActions(props, kids) {
  return <div data-slot="code-block-actions"
    class={cn("cn-code-block-actions ms-auto flex shrink-0 items-center [[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:z-10 [[data-slot=code-block]>&]:opacity-0 [[data-slot=code-block]>&]:transition-opacity [[data-slot=code-block]>&]:group-focus-within/code-block:opacity-100 [[data-slot=code-block]>&]:group-hover/code-block:opacity-100 [[data-slot=code-block]>&]:pointer-coarse:opacity-100", props.class)}
    {...rest(props)}>{kids}</div>;
}

/** Copies `value` to the clipboard; shows a check for 2 s. */
export class CodeBlockCopyButton extends Element {
  copied = false;
  this(props = {}, kids = []) {
    takeClass(this, props); this.props = props; this.kids = kids; }
  render() {
    const { variant = "ghost", size = "icon-xs" } = this.props;
    const copied = this.copied;
    return <span data-slot="code-block-copy" class="inline-flex">
      <Button data-slot="code-block-copy-button" data-copied={copied ? "" : undefined} variant={variant} size={size}
        aria-label={copied ? "Copied" : "Copy"} class={cn("cn-code-block-copy-button", this.userClass)}
        {...rest(this.props, "value", "variant", "size", "onClick", "id")}>
        {copied ? <Icon name="check" /> : <Icon name="copy" />}
      </Button>
      <span aria-live="polite" class="sr-only">{copied ? "Copied" : ""}</span>
    </span>;
  }
  ["on click at [data-slot=code-block-copy-button]"](evt) {
    this.props.onClick?.(evt);
    let ok = false;
    try { ok = Clipboard.writeText(String(this.props.value ?? "")) !== false; } catch {}
    if (!ok) return true;
    this.copied = true;
    this.componentUpdate();
    this.timer(2000, () => { this.copied = false; this.componentUpdate(); });
    return true;
  }
}

/**
 * The scrollable <pre>. Children: <CodeBlockLine>s, or a string (split into lines, highlighted when
 * `language` is set). Props: wrap, lineNumbers, startLine (default 1), language.
 */
export function CodeBlockContent(props, kids) {
  const { wrap, lineNumbers, startLine = 1, language } = props;
  const numbered = on(lineNumbers), wrapped = on(wrap);
  // a lone string child: flatKids() would mistake ["text"] for a vnode tuple, so check it first
  const lone = Array.isArray(kids) && kids.length === 1 && typeof kids[0] === "string";
  let list = lone ? [kids[0]] : flatKids(kids);
  const text = list.length && list.every((k) => typeof k === "string" || typeof k === "number") ? list.join("") : null;
  if (text !== null) {
    list = (language ? highlightLines(text, language) : text.replace(/\n$/, "").split("\n").map((l) => [l]))
      .map((line) => <CodeBlockLine>{line}</CodeBlockLine>);
  }
  // number the lines (Sciter: no subgrid/counters, so the number is a real cell)
  let n = Number(startLine) - 1;
  const lines = list.map((k) => isOf(k, CodeBlockLine) ? Reactor.cloneOf(k, { number: numbered ? ++n : undefined, wrapped }) : k);
  return <pre data-slot="code-block-content" data-wrap={wrapped ? "" : undefined} data-numbered={numbered ? "" : undefined} dir="ltr" tabindex="0"
    class={cn("cn-code-block-content min-h-0 min-w-0 scroll-fade-x scrollbar-thin overflow-auto text-start font-mono outline-none data-wrap:scroll-fade-y data-wrap:wrap-break-word data-wrap:whitespace-pre-wrap", "m-0", props.class)}
    {...rest(props, "wrap", "lineNumbers", "startLine", "language")}><code data-slot="code-block-code"
      class={cn("cn-code-block-code grid min-h-lh min-w-max content-start in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0", "flex flex-col")}>{lines}</code></pre>;
}

export const codeBlockLineVariants = cva(
  "cn-code-block-line relative block min-h-lh after:absolute after:top-0 after:select-none in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid in-data-numbered:[counter-increment:line] in-data-numbered:before:content-[counter(line)] in-data-numbered:before:select-none",
  {
    variants: {
      variant: {
        default: "cn-code-block-line-variant-default",
        added: "cn-code-block-line-variant-added",
        removed: "cn-code-block-line-variant-removed",
        highlighted: "cn-code-block-line-variant-highlighted",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export function CodeBlockLine(props, kids) {
  const { variant = "default", number, wrapped } = props;
  const list = flatKids(kids);
  const empty = !list.length || (list.length === 1 && list[0] === "");
  return <span data-slot="code-block-line" data-variant={variant}
    class={cn(codeBlockLineVariants({ variant }), "flex in-data-numbered:flex before:hidden after:hidden", props.class)}
    {...rest(props, "variant", "number", "wrapped")}>
    {variant === "added" || variant === "removed" ? <span data-slot="code-block-line-marker" aria-hidden="true"
      class={cn("absolute top-0 start-1 select-none", variant === "removed" ? "text-destructive" : "text-muted-foreground")}>{variant === "added" ? "+" : "−"}</span> : null}
    {number != null ? <span data-slot="code-block-line-number" aria-hidden="true" class="min-w-6 shrink-0 pr-3 text-end text-muted-foreground">{String(number)}</span> : null}
    <span data-slot="code-block-line-content" class={cn("min-w-0", wrapped && "w-[*]")}>{empty ? " " : kids}</span>
  </span>;
}

export function CodeBlockFooter(props, kids) {
  return <div data-slot="code-block-footer" class={cn("cn-code-block-footer flex min-w-0 shrink-0 items-center", props.class)} {...rest(props)}>{kids}</div>;
}
