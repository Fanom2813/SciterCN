// @name render-prop
// @description Base UI style `render` prop: render a component's attributes and children into another element.
// <BubbleContent render={<button />}> → the button gets the bubble-content attrs and the children.
import { cn } from "@/lib/utils.js";

/** Merge `attrs` (class merged with cn) into the `render` vnode's element and give it `kids`. */
export function renderAs(render, attrs, kids) {
  const p = render[1] || {};
  const merged = { ...p, ...attrs };
  if (p.class && attrs.class) merged.class = cn(attrs.class, p.class);
  if (render[0] === "button" && !merged.type) merged.type = "button";
  return JSX(render[0], merged, kids?.length ? kids : render[2] || []);
}
