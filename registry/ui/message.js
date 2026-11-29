// @name message
// @description A chat message row: avatar, content column, header and footer.
// Sciter: no `flex-row-reverse` in the engine, so align="end" renders the children in reverse
// order (avatar last) instead. MessageContent fills the row with `width: *` (flex items never shrink
// in Sciter, so w-full next to an avatar would overflow).
import { cn, rest } from "@/lib/utils.js";
import { flatKids } from "@/lib/primitives.js";

export function MessageGroup(props, kids) {
  return <div data-slot="message-group" class={cn("cn-message-group flex min-w-0 flex-col", props.class)} {...rest(props)}>{kids}</div>;
}

export function Message(props, kids) {
  const { align = "start" } = props;
  // data-[align=end]:flex-row-reverse is kept for parity; Sciter ignores it, so reverse here.
  const list = align === "end" ? flatKids(kids).filter((k) => !(typeof k === "string" && !k.trim())).reverse() : kids;
  return <div data-slot="message" data-align={align}
    class={cn("cn-message group/message relative flex w-full min-w-0 data-[align=end]:flex-row-reverse", props.class)}
    {...rest(props, "align")}>{list}</div>;
}

export function MessageAvatar(props, kids) {
  return <div data-slot="message-avatar"
    class={cn("cn-message-avatar flex w-fit shrink-0 items-center justify-center self-end overflow-hidden rounded-full bg-muted", props.class)}
    {...rest(props)}>{kids}</div>;
}

export function MessageContent(props, kids) {
  return <div data-slot="message-content"
    class={cn("cn-message-content flex w-full min-w-0 flex-col wrap-break-word", "w-[*]", props.class)}
    {...rest(props)}>{kids}</div>;
}

export function MessageHeader(props, kids) {
  return <div data-slot="message-header" class={cn("cn-message-header flex max-w-full min-w-0 items-center", props.class)} {...rest(props)}>{kids}</div>;
}

export function MessageFooter(props, kids) {
  return <div data-slot="message-footer"
    class={cn("cn-message-footer flex max-w-full min-w-0 items-center group-data-[align=end]/message:justify-end", props.class)}
    {...rest(props)}>{kids}</div>;
}
