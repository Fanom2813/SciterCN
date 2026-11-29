// @name spinner
// @description An indicator that can be used to show a loading state.
// Sciter: the lucide loader-circle icon (the Loader2 icon) rotated with animate-spin.
import { cn, rest } from "../../lib/utils.js";
import { Icon } from "../../lib/icons.js";

export function Spinner(props) {
  const v = Icon({ name: SPINNER.icon, label: "Loading", class: cn("size-4 animate-spin", props.class), ...rest(props) });
  return JSX(v[0], { ...v[1], "data-slot": "spinner", role: "status" }, v[2]);
}
const SPINNER = { icon: "loader-circle" }; // literal so the icon scanner picks it up
