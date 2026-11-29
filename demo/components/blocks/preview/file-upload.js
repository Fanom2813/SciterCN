import { Icon } from "../../../lib/icons.js";
import { Button } from "../../ui/button.js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card.js";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../../ui/empty.js";

export function FileUpload() {
  return <Card>
    <CardHeader>
      <CardTitle>File Upload</CardTitle>
      <CardDescription>Drag and drop or browse</CardDescription>
    </CardHeader>
    <CardContent>
      <Empty class="border">
        <EmptyHeader>
          <EmptyMedia variant="icon"><Icon name="upload" /></EmptyMedia>
          <EmptyTitle>Upload files</EmptyTitle>
          <EmptyDescription>PNG, JPG, PDF up to 10MB</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button>Browse Files</Button>
        </EmptyContent>
      </Empty>
    </CardContent>
  </Card>;
}
