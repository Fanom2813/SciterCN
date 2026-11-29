import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "../components/ui/button-group.js";
import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";

export default [
  { title: "Demo", render: () => <ButtonGroup>
    <ButtonGroup class="hidden sm:flex"><Button variant="outline" size="icon" aria-label="Go Back"><Icon name="arrow-left" /></Button></ButtonGroup>
    <ButtonGroup><Button variant="outline" id="ex-bg-archive">Archive</Button><Button variant="outline">Report</Button></ButtonGroup>
    <ButtonGroup><Button variant="outline">Snooze</Button><Button variant="outline" size="icon" aria-label="More Options"><Icon name="ellipsis" /></Button></ButtonGroup>
  </ButtonGroup> },
  { title: "Orientation", render: () => <ButtonGroup orientation="vertical" aria-label="Media controls" class="h-fit">
    <Button variant="outline" size="icon"><Icon name="plus" /></Button><Button variant="outline" size="icon"><Icon name="minus" /></Button>
  </ButtonGroup> },
  { title: "Size", render: () => <div class="flex flex-col items-start gap-8">
    <ButtonGroup><Button variant="outline" size="sm">Small</Button><Button variant="outline" size="sm">Button</Button><Button variant="outline" size="sm">Group</Button><Button variant="outline" size="icon-sm"><Icon name="plus" /></Button></ButtonGroup>
    <ButtonGroup><Button variant="outline">Default</Button><Button variant="outline">Button</Button><Button variant="outline">Group</Button><Button variant="outline" size="icon"><Icon name="plus" /></Button></ButtonGroup>
    <ButtonGroup><Button variant="outline" size="lg">Large</Button><Button variant="outline" size="lg">Button</Button><Button variant="outline" size="lg">Group</Button><Button variant="outline" size="icon-lg"><Icon name="plus" /></Button></ButtonGroup>
  </div> },
  { title: "Separator / split", render: () => <>
    <ButtonGroup><Button variant="secondary" size="sm">Copy</Button><ButtonGroupSeparator /><Button variant="secondary" size="sm">Paste</Button></ButtonGroup>
    <ButtonGroup><Button variant="secondary">Button</Button><ButtonGroupSeparator /><Button size="icon" variant="secondary"><Icon name="plus" /></Button></ButtonGroup>
  </> },
  { title: "Text", render: () => <ButtonGroup><ButtonGroupText>https://</ButtonGroupText><Button variant="outline">example.com</Button></ButtonGroup> },
];
