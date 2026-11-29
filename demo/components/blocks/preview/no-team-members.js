import { Avatar, AvatarFallback, AvatarGroup } from "../../ui/avatar.js";
import { Button } from "../../ui/button.js";
import { Card, CardContent } from "../../ui/card.js";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../../ui/empty.js";

export function NoTeamMembers() {
  return <Card>
    <CardContent>
      <Empty class="h-56 border">
        <EmptyHeader>
          <EmptyMedia>
            <AvatarGroup class="grayscale">
              <Avatar size="lg"><AvatarFallback>CN</AvatarFallback></Avatar>
              <Avatar size="lg"><AvatarFallback>LR</AvatarFallback></Avatar>
              <Avatar size="lg"><AvatarFallback>ER</AvatarFallback></Avatar>
            </AvatarGroup>
          </EmptyMedia>
          <EmptyTitle>No Team Members</EmptyTitle>
          <EmptyDescription>Invite your team to collaborate on this project.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="sm">Invite Members</Button>
        </EmptyContent>
      </Empty>
    </CardContent>
  </Card>;
}
