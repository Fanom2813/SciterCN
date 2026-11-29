// @name avatar
// @description An image element with a fallback for representing the user.
// Sciter: the Avatar root preloads the AvatarImage src with Graphics.Image.load(); the <img> is
// rendered once it loaded, AvatarFallback is shown while loading and when loading fails.
// Results are cached per URL, so re-renders and repeated avatars do not flash the fallback.
import { cn, rest, takeClass } from "@/lib/utils.js";
import { mapTree, isOf } from "@/lib/primitives.js";

const status = new Map(); // src → "loaded" | "error" | Promise

function imageSrc(kids) {
  let src;
  mapTree(kids, (k) => { if (src === undefined && isOf(k, AvatarImage)) src = k[1]?.src ?? null; return undefined; });
  return src || null;
}

export class Avatar extends Element {
  #src = null;
  this(props = {}, kids = []) {
    takeClass(this, props);
    this.props = props;
    this.kids = kids;
    const src = imageSrc(kids);
    if (src !== this.#src) { this.#src = src; this.#load(src); }
  }
  /** "idle" (no image) | "loading" | "loaded" | "error" */
  get status() {
    const s = this.#src ? status.get(this.#src) : "idle";
    return typeof s === "string" ? s : "loading";
  }
  #load(src) {
    if (!src || typeof status.get(src) === "string") return;
    // relative paths are local files: let the <img> load them directly
    if (!/^[a-z][a-z0-9+.-]*:/i.test(src) || typeof Graphics === "undefined" || !Graphics.Image?.load) { status.set(src, "loaded"); return; }
    let p = status.get(src);
    if (!p) {
      p = Graphics.Image.load(src).then(() => status.set(src, "loaded"), () => status.set(src, "error"));
      status.set(src, p);
    }
    p.then(() => { if (this.#src === src && this.isConnected !== false) this.componentUpdate(); });
  }
  render() {
    const { size = "default" } = this.props;
    const st = this.status;
    const kids = mapTree(this.kids, (k) => (isOf(k, AvatarImage, AvatarFallback) ? Reactor.cloneOf(k, { status: st }) : undefined));
    return <span data-slot="avatar" data-size={size} data-status={st}
      class={cn("cn-avatar group/avatar relative flex shrink-0 select-none after:absolute after:inset-0 after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten", this.userClass)}
      {...rest(this.props, "size")}>{kids}</span>;
  }
}

export function AvatarImage(props) {
  if (props.status !== "loaded") return null;
  return <img data-slot="avatar-image" class={cn("cn-avatar-image aspect-square size-full object-cover", props.class)} {...rest(props, "status")} />;
}

export function AvatarFallback(props, kids) {
  if (props.status === "loaded") return null;
  return <span data-slot="avatar-fallback" class={cn("cn-avatar-fallback flex size-full items-center justify-center text-sm group-data-[size=sm]/avatar:text-xs", props.class)} {...rest(props, "status")}>{kids}</span>;
}

export function AvatarBadge(props, kids) {
  return <span data-slot="avatar-badge" class={cn(
    "cn-avatar-badge absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-blend-color ring-2 select-none",
    "group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden",
    "group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2",
    "group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2",
    props.class
  )} {...rest(props)}>{kids}</span>;
}

export function AvatarGroup(props, kids) {
  return <div data-slot="avatar-group" class={cn("cn-avatar-group group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background", props.class)} {...rest(props)}>{kids}</div>;
}

export function AvatarGroupCount(props, kids) {
  return <div data-slot="avatar-group-count" class={cn("cn-avatar-group-count relative flex shrink-0 items-center justify-center ring-2 ring-background", props.class)} {...rest(props)}>{kids}</div>;
}
