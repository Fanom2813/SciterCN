import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from "../components/ui/empty.js";
import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";

export default [
  { title: "Demo", render: () => <Empty>
    <EmptyHeader>
      <EmptyMedia variant="icon"><Icon name="folder-code" /></EmptyMedia>
      <EmptyTitle>No Projects Yet</EmptyTitle>
      <EmptyDescription>You haven't created any projects yet. Get started by creating your first project.</EmptyDescription>
    </EmptyHeader>
    <EmptyContent class="flex-row justify-center gap-2">
      <Button id="ex-empty-create">Create Project</Button>
      <Button variant="outline">Import Project</Button>
    </EmptyContent>
    <Button variant="link" asChild class="text-muted-foreground" size="sm"><a href="#">Learn More <Icon name="arrow-up-right" /></a></Button>
  </Empty> },
  { title: "Outline", render: () => <Empty class="border border-dashed">
    <EmptyHeader>
      <EmptyMedia variant="icon"><Icon name="cloud" /></EmptyMedia>
      <EmptyTitle>Cloud Storage Empty</EmptyTitle>
      <EmptyDescription>Upload files to your cloud storage to access them anywhere.</EmptyDescription>
    </EmptyHeader>
    <EmptyContent><Button variant="outline" size="sm">Upload Files</Button></EmptyContent>
  </Empty> },
];
