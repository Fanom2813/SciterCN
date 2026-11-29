import { Icon } from "../../../lib/icons.js";
import { Button } from "../../ui/button.js";
import { Card, CardContent } from "../../ui/card.js";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "../../ui/empty.js";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../../ui/input-group.js";
import { Kbd } from "../../ui/kbd.js";

export function NotFound() {
  return <Card>
    <CardContent>
      <Empty class="h-72">
        <EmptyHeader>
          <EmptyTitle>404 - Not Found</EmptyTitle>
          <EmptyDescription>The page you're looking for doesn't exist. Try searching for what you need below.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <InputGroup class="w-3/4">
            <InputGroupInput placeholder="Try searching for pages..." />
            <InputGroupAddon><Icon name="search" /></InputGroupAddon>
            <InputGroupAddon align="inline-end"><Kbd>/</Kbd></InputGroupAddon>
          </InputGroup>
          <Button variant="link">Go to homepage</Button>
        </EmptyContent>
      </Empty>
    </CardContent>
  </Card>;
}
