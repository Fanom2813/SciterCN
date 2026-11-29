import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";

export default [
  { title: "Variants", render: () => <>
    <Button>Default</Button><Button variant="secondary">Secondary</Button><Button variant="outline">Outline</Button>
    <Button variant="ghost">Ghost</Button><Button variant="destructive">Destructive</Button><Button variant="link">Link</Button>
  </> },
  { title: "Sizes", render: () => <>
    <Button size="xs">Extra small</Button><Button size="sm">Small</Button><Button>Default</Button><Button size="lg">Large</Button>
    <Button size="icon-xs" variant="outline"><Icon name="plus" /></Button><Button size="icon-sm" variant="outline"><Icon name="plus" /></Button>
    <Button size="icon" variant="outline"><Icon name="plus" /></Button><Button size="icon-lg" variant="outline"><Icon name="plus" /></Button>
  </> },
  { title: "With icon / loading / disabled", render: () => <>
    <Button><Icon name="mail" data-icon="inline-start" />Login with Email</Button>
    <Button variant="outline">Next<Icon name="arrow-right" data-icon="inline-end" /></Button>
    <Button disabled><Icon name="loader-circle" class="animate-spin" />Please wait</Button>
    <Button disabled variant="outline">Disabled</Button>
  </> },
];
