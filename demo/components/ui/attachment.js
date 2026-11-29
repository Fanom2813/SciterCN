// @name attachment
// @description File and image attachment chips with media, title, description, actions and states.
// @status partial
// @notes No shimmer text effect (title pulses instead while uploading/processing); no scroll snapping
//   in AttachmentGroup. Images render as a cover-sized background (Sciter has no object-fit).
// Sciter: aspect-square media get `height: width(100%)`; an <img> inside an image media box is drawn
// as a `background-size: cover` box so it crops like object-cover.
import { cn, cva, rest, on } from "../../lib/utils.js";
import { isVNode, mapTree, slot } from "../../lib/primitives.js";
import { Button } from "./button.js";
import { renderAs } from "../../lib/render-prop.js";

export const attachmentVariants = cva(
  "rounded-xl w-fit focus-within:ring-1 focus-within:ring-ring/50 group/attachment relative flex max-w-full min-w-0 shrink-0 flex-wrap border bg-card text-card-foreground transition-colors has-[>a,>button]:hover:bg-muted/50 data-[state=error]:border-destructive/30 data-[state=idle]:border-dashed",
  {
    variants: {
      size: { default: "gap-2 has-data-[slot=attachment-content]:px-2.5 has-data-[slot=attachment-content]:py-2 has-data-[slot=attachment-media]:p-2 text-sm", sm: "gap-2.5 has-data-[slot=attachment-content]:px-2 has-data-[slot=attachment-content]:py-1.5 has-data-[slot=attachment-media]:p-1.5 text-xs", xs: "gap-1.5 has-data-[slot=attachment-content]:px-1.5 has-data-[slot=attachment-content]:py-1 has-data-[slot=attachment-media]:p-1 text-xs rounded-lg" },
      orientation: { horizontal: "min-w-40 items-center", vertical: "w-24 has-data-[slot=attachment-content]:w-30 flex-col" },
    },
  }
);

export function Attachment(props, kids) {
  const { state = "done", size = "default", orientation = "horizontal" } = props;
  return <div data-slot="attachment" data-state={state} data-size={size} data-orientation={orientation}
    class={cn(attachmentVariants({ size, orientation }), "has-[>[data-slot=attachment-trigger]]:hover:bg-muted/50 flex-nowrap", props.class)}
    {...rest(props, "state", "size", "orientation")}>{kids}</div>;
}

export const attachmentMediaVariants = cva(
  "bg-muted text-foreground w-10 rounded-lg group-data-[size=sm]/attachment:w-8 group-data-[size=xs]/attachment:w-7 group-data-[size=xs]/attachment:rounded-md [&_svg:not([class*='size-'])]:size-4 group-data-[size=xs]/attachment:[&_svg:not([class*='size-'])]:size-3.5 group-data-[orientation=vertical]/attachment:w-full group-data-[orientation=vertical]/attachment:[&_svg:not([class*='size-'])]:size-6 group-data-[orientation=vertical]/attachment:*:data-[slot=spinner]:size-6! relative flex aspect-square shrink-0 items-center justify-center overflow-hidden group-data-[state=error]/attachment:bg-destructive/10 group-data-[state=error]/attachment:text-destructive [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        icon: "",
        image: "opacity-60 group-data-[state=idle]/attachment:opacity-100 group-data-[state=done]/attachment:opacity-100 *:[img]:aspect-square *:[img]:w-full *:[img]:object-cover",
      },
    },
    defaultVariants: { variant: "icon" },
  }
);

// <img src alt> → a cover-cropped box (Sciter has no object-fit).
const coverImage = (k) => {
  if (!isVNode(k) || k[0] !== "img") return undefined;
  const { src, alt, class: cls, ...p } = k[1] || {};
  return <div data-slot="attachment-image" role="img" aria-label={alt} class={cn("size-full", cls)}
    style={`background: url(${src}) no-repeat 50% 50%; background-size: cover;`} {...p} />;
};

export function AttachmentMedia(props, kids) {
  const { variant = "icon" } = props;
  return <div data-slot="attachment-media" data-variant={variant}
    class={cn(attachmentMediaVariants({ variant }), "group-data-[orientation=vertical]/attachment:w-[*]!", props.class)} style={`height: width(100%); ${props.style || ""}`}
    {...rest(props, "variant", "style")}>{variant === "image" ? mapTree(kids, coverImage) : kids}</div>;
}

export function AttachmentContent(props, kids) {
  return <div data-slot="attachment-content" class={cn("leading-tight group-data-[orientation=vertical]/attachment:px-1 max-w-full min-w-0 flex-1", "group-data-[orientation=vertical]/attachment:flex-none group-data-[orientation=vertical]/attachment:max-w-none", props.class)} {...rest(props)}>{kids}</div>;
}

export function AttachmentTitle(props, kids) {
  return <span data-slot="attachment-title"
    class={cn("font-medium block max-w-full min-w-0 truncate group-data-[state=processing]/attachment:shimmer group-data-[state=uploading]/attachment:shimmer",
      "group-data-[state=processing]/attachment:animate-pulse group-data-[state=uploading]/attachment:animate-pulse", props.class)}
    {...rest(props)}>{kids}</span>;
}

export function AttachmentDescription(props, kids) {
  return <span data-slot="attachment-description"
    class={cn("mt-0.5 text-xs block min-w-0 truncate text-muted-foreground group-data-[state=error]/attachment:text-destructive/80", "max-w-full", props.class)}
    {...rest(props)}>{kids}</span>;
}

export function AttachmentActions(props, kids) {
  return <div data-slot="attachment-actions" class={cn("group-data-[orientation=vertical]/attachment:absolute group-data-[orientation=vertical]/attachment:top-3 group-data-[orientation=vertical]/attachment:right-3 relative z-20 group-data-[orientation=vertical]/attachment:gap-1 flex shrink-0 items-center", props.class)} {...rest(props)}>{kids}</div>;
}

export function AttachmentAction(props, kids) {
  const { variant, size = "icon-xs" } = props;
  return <Button data-slot="attachment-action" {...rest(props, "variant", "size")} variant={variant ?? "ghost"} size={size}
    class={cn("", props.class)}>{kids}</Button>;
}

/** Full-size click target over the attachment (open / preview). `render={<a href />}` or asChild. */
export function AttachmentTrigger(props, kids) {
  const attrs = { "data-slot": "attachment-trigger", class: cn("absolute inset-0 z-10 outline-none", "top-0 left-0 size-full bg-transparent border-0 p-0", props.class), ...rest(props, "render", "asChild") };
  if (isVNode(props.render)) return renderAs(props.render, attrs, kids);
  if (on(props.asChild)) return slot(kids, attrs, "button");
  return <button type={props.type || "button"} {...attrs}>{kids}</button>;
}

export function AttachmentGroup(props, kids) {
  return <div data-slot="attachment-group"
    class={cn("gap-3 scroll-px-1 py-1 flex min-w-0 scroll-fade-x snap-x snap-mandatory scrollbar-none overflow-x-auto overscroll-x-contain *:data-[slot=attachment]:flex-none *:data-[slot=attachment]:snap-start", props.class)}
    {...rest(props)}>{kids}</div>;
}
