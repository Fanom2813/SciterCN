import { Toggle } from "../components/ui/toggle.js";
import { Icon } from "../lib/icons.js";

export default [
  { title: "Default", render: () => <Toggle id="toggle-bookmark" aria-label="Toggle bookmark" size="sm" variant="outline">
    <Icon name="bookmark" class="group-aria-pressed/toggle:fill-foreground" />Bookmark
  </Toggle> },
  { title: "Variants", render: () => <>
    <Toggle id="toggle-italic" aria-label="Toggle italic"><Icon name="italic" /></Toggle>
    <Toggle aria-label="Toggle italic" variant="outline"><Icon name="italic" /></Toggle>
    <Toggle aria-label="Toggle italic" defaultPressed><Icon name="italic" />Italic</Toggle>
    <Toggle aria-label="Toggle italic" variant="outline" defaultPressed><Icon name="italic" />Italic</Toggle>
  </> },
  { title: "Sizes", render: () => <>
    <Toggle variant="outline" aria-label="Toggle sm" size="sm"><Icon name="italic" /></Toggle>
    <Toggle variant="outline" aria-label="Toggle default"><Icon name="italic" /></Toggle>
    <Toggle variant="outline" aria-label="Toggle lg" size="lg"><Icon name="italic" /></Toggle>
  </> },
  { title: "Disabled", render: () => <>
    <Toggle aria-label="Toggle underline" disabled><Icon name="underline" /></Toggle>
    <Toggle aria-label="Toggle underline" variant="outline" disabled defaultPressed><Icon name="underline" />Underline</Toggle>
  </> },
];
