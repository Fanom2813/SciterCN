import { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader } from "../components/ui/message.js";
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from "../components/ui/bubble.js";
import { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle } from "../components/ui/attachment.js";
import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";

const wrap = (kids, gap = "gap-10") => <div class={"flex w-full max-w-md min-w-0 flex-col " + gap}>{kids}</div>;
// Avatar is not part of this port yet: a plain initials circle stands in.
const avatar = (initials) => <div class="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-medium">{initials}</div>;

export default [
  { title: "Message", render: () => wrap(<>
    <Message align="end"><MessageContent><Bubble><BubbleContent>Deploying to prod real quick.</BubbleContent></Bubble></MessageContent></Message>
    <Message><MessageContent><Bubble variant="muted"><BubbleContent>It's 4:55 PM. On a Friday.</BubbleContent></Bubble></MessageContent></Message>
    <Message align="end"><MessageContent><Bubble><BubbleContent>It's a one-line change.</BubbleContent></Bubble></MessageContent></Message>
    <Message><MessageContent><BubbleGroup>
      <Bubble variant="muted"><BubbleContent>It's always a one-line change 😭. Make sure to run the tests this time.</BubbleContent></Bubble>
      <Bubble variant="muted"><BubbleContent>Alright, go for it.</BubbleContent></Bubble>
    </BubbleGroup></MessageContent></Message>
  </>) },
  { title: "Avatar", render: () => wrap(<>
    <Message><MessageAvatar>{avatar("CN")}</MessageAvatar><MessageContent><Bubble variant="muted"><BubbleContent>Something went wrong. Any idea?</BubbleContent></Bubble></MessageContent></Message>
    <Message><MessageAvatar>{avatar("ER")}</MessageAvatar><MessageContent><Bubble variant="muted"><BubbleContent>I checked the latest deployment and found the build failed during dependency installation.</BubbleContent></Bubble></MessageContent></Message>
    <Message align="end"><MessageAvatar>{avatar("ER")}</MessageAvatar><MessageContent><Bubble variant="muted"><BubbleContent>Something went wrong. Any idea?</BubbleContent></Bubble></MessageContent></Message>
    <Message><MessageAvatar>{avatar("CN")}</MessageAvatar><MessageContent><Bubble variant="destructive"><BubbleContent>Something went wrong. Any idea?</BubbleContent></Bubble></MessageContent></Message>
  </>) },
  { title: "Group", render: () => wrap(<>
    <MessageGroup>
      <Message><MessageContent><Bubble variant="muted"><BubbleContent>I checked the registry addresses.</BubbleContent></Bubble></MessageContent></Message>
      <Message><MessageContent><Bubble variant="muted"><BubbleContent>The component and example JSON now live under the UI registry.</BubbleContent></Bubble></MessageContent></Message>
    </MessageGroup>
    <MessageGroup>
      <Message align="end"><MessageAvatar /><MessageContent><Bubble variant="muted"><BubbleContent>I checked the registry addresses.</BubbleContent></Bubble></MessageContent></Message>
      <Message align="end"><MessageAvatar>{avatar("CN")}</MessageAvatar><MessageContent><Bubble variant="muted"><BubbleContent>The component and example JSON now live under the UI registry.</BubbleContent></Bubble></MessageContent></Message>
    </MessageGroup>
  </>) },
  { title: "Header and Footer", render: () => wrap(<>
    <Message align="end"><MessageContent>
      <MessageHeader class="justify-end">You</MessageHeader>
      <Bubble><BubbleContent>Can we keep this style quiet and send the update today?</BubbleContent></Bubble>
      <MessageFooter class="gap-2"><span>Delivered</span><Button variant="ghost" size="xs">Undo</Button></MessageFooter>
    </MessageContent></Message>
    <Message align="start"><MessageContent>
      <MessageHeader><span>Olivia</span><span class="ml-auto font-normal">1m ago</span></MessageHeader>
      <Bubble variant="muted"><BubbleContent>I checked the logs. The retry finished and the missing invoices are included now.</BubbleContent>
        <BubbleReactions><Button variant="ghost" size="xs">Thanks</Button></BubbleReactions></Bubble>
      <MessageFooter class="gap-2"><span>From Support queue</span><Button variant="ghost" size="xs">Copy</Button></MessageFooter>
    </MessageContent></Message>
    <Message align="end"><MessageContent>
      <MessageHeader>Marina</MessageHeader>
      <Bubble variant="outline"><BubbleContent>I drafted the reply with the exact filter path and a link to the export history.</BubbleContent></Bubble>
      <MessageFooter class="gap-2"><span>Draft ready</span><Button variant="outline" size="xs">Review</Button><Button size="xs">Send</Button></MessageFooter>
    </MessageContent></Message>
    <Message align="start"><MessageContent>
      <MessageHeader>Assistant note</MessageHeader>
      <Bubble variant="ghost"><BubbleContent>Ghost messages keep long-form assistant notes aligned with the surrounding text instead of adding a frame.</BubbleContent></Bubble>
      <MessageFooter class="gap-2"><span>Internal only</span><Button variant="ghost" size="xs">Pin</Button></MessageFooter>
    </MessageContent></Message>
  </>, "gap-12") },
  { title: "Attachment", render: () => wrap(<>
    <Message align="end"><MessageContent>
      <Attachment orientation="vertical"><AttachmentMedia variant="image"><img src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=400&auto=format&fit=crop&q=60" alt="Workspace" /></AttachmentMedia></Attachment>
      <Bubble><BubbleContent>Here's the image. Can you add it to the PDF? Use it for the cover page.</BubbleContent></Bubble>
    </MessageContent></Message>
    <Message><MessageContent>
      <Bubble variant="muted"><BubbleContent>Done. Here's the PDF with the image added as the cover page.</BubbleContent></Bubble>
      <Attachment><AttachmentMedia><Icon name="file-text" /></AttachmentMedia>
        <AttachmentContent><AttachmentTitle>sales-dashboard.pdf</AttachmentTitle><AttachmentDescription>PDF · 2.4 MB</AttachmentDescription></AttachmentContent>
        <AttachmentActions><AttachmentAction title="Download" aria-label="Download" size="icon-sm" variant="secondary"><Icon name="download" /></AttachmentAction></AttachmentActions>
      </Attachment>
    </MessageContent></Message>
  </>, "gap-8") },
  { title: "Actions", render: () => wrap(<>
    <Message align="end"><MessageContent>
      <Bubble><BubbleContent>What is the status of the deployment?</BubbleContent></Bubble>
      <MessageFooter>
        <Button variant="ghost" size="icon" aria-label="Copy" title="Copy"><Icon name="copy" /></Button>
        <Button variant="ghost" size="icon" aria-label="Retry" title="Retry"><Icon name="refresh-ccw" /></Button>
      </MessageFooter>
    </MessageContent></Message>
    <Message><MessageAvatar>{avatar("ER")}</MessageAvatar><MessageContent>
      <Bubble variant="muted"><BubbleContent>The install failure is coming from the workspace package. I can open the exact log line or retry the deployment.</BubbleContent></Bubble>
      <MessageFooter>
        <Button variant="ghost" size="icon" aria-label="Copy" title="Copy"><Icon name="copy" /></Button>
        <Button variant="ghost" size="icon" aria-label="Like: thumbs up" title="Like: thumbs up"><Icon name="thumbs-up" /></Button>
        <Button variant="ghost" size="icon" aria-label="Like: thumbs down" title="Like: thumbs down"><Icon name="thumbs-down" /></Button>
      </MessageFooter>
    </MessageContent></Message>
    <Message align="end"><MessageContent>
      <Bubble><BubbleContent>Okay drop me a link. I'll check it out.</BubbleContent></Bubble>
      <MessageFooter class="gap-2"><span class="font-normal text-destructive">Failed to send</span><Button variant="secondary" size="xs">Retry</Button></MessageFooter>
    </MessageContent></Message>
  </>) },
];
