import { Badge } from "../components/ui/badge.js";
import { Icon } from "../lib/icons.js";

export default [
  { title: "Variants", render: () => <>
    <Badge>Badge</Badge><Badge variant="secondary">Secondary</Badge><Badge variant="destructive">Destructive</Badge>
    <Badge variant="outline">Outline</Badge><Badge variant="ghost">Ghost</Badge><Badge variant="link">Link</Badge>
  </> },
  { title: "With icon and counters", render: () => <>
    <Badge variant="secondary" class="bg-blue-500 text-white dark:bg-blue-600"><Icon name="badge-check" />Verified</Badge>
    <Badge class="h-5 min-w-5 rounded-full px-1 font-mono tabular-nums">8</Badge>
    <Badge class="h-5 min-w-5 rounded-full px-1 font-mono tabular-nums" variant="destructive">99</Badge>
    <Badge class="h-5 min-w-5 rounded-full px-1 font-mono tabular-nums" variant="outline">20+</Badge>
  </> },
];
