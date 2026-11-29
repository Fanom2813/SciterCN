import { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentGroup, AttachmentMedia, AttachmentTitle, AttachmentTrigger } from "../components/ui/attachment.js";
import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";

const IMG = {
  workspace: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=400&auto=format&fit=crop&q=60",
  desk: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=400&auto=format&fit=crop&q=60",
  office: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=400&auto=format&fit=crop&q=60",
};

const col = (kids, cls = "gap-3") => <div class={"flex w-full max-w-md flex-col " + cls}>{kids}</div>;
const label = (t) => <div class="px-1 text-xs font-medium text-muted-foreground">{t}</div>;
const remove = (name) => <AttachmentActions><AttachmentAction aria-label={"Remove " + name}><Icon name="x" /></AttachmentAction></AttachmentActions>;

/** Upload with live progress: idle → uploading n% → processing → done. */
class UploadDemo extends Element {
  progress = 0;
  state = "idle";
  componentDidMount() { this.start(); }
  start() {
    this.progress = 0; this.state = "uploading"; this.componentUpdate();
    this.timer(120, () => {
      if (this.state !== "uploading") return false;
      this.progress = Math.min(100, this.progress + 7);
      if (this.progress >= 100) { this.state = "processing"; this.timer(1200, () => { this.state = "done"; this.componentUpdate(); }); }
      this.componentUpdate();
      return this.state === "uploading";
    });
  }
  render() {
    const { state, progress } = this;
    const desc = state === "uploading" ? `Uploading · ${progress}%` : state === "processing" ? "Processing document" : state === "done" ? "ZIP · 4.8 MB" : "Ready to upload";
    return <div class="flex w-full flex-col gap-2">
      <Attachment state={state} class="w-full">
        <AttachmentMedia>{state === "uploading" ? <Icon name="loader-circle" class="animate-spin" /> : state === "done" ? <Icon name="check" /> : <Icon name="file-archive" />}</AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>design-system.zip</AttachmentTitle>
          <AttachmentDescription>{desc}</AttachmentDescription>
          {state === "uploading" ? <div class="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-muted"><div class="h-full rounded-full bg-primary" style={`width: ${progress}%`} /></div> : null}
        </AttachmentContent>
        <AttachmentActions>
          {state === "done" ? <AttachmentAction aria-label="Upload again" id="att-restart"><Icon name="refresh-cw" /></AttachmentAction> : null}
          <AttachmentAction aria-label="Remove design-system.zip"><Icon name="x" /></AttachmentAction>
        </AttachmentActions>
      </Attachment>
    </div>;
  }
  ["on click at #att-restart"]() { this.start(); }
}

/** Remove button really removes; restore brings it back. */
class TriggerDemo extends Element {
  visible = true;
  render() {
    return <div class="flex w-full flex-col gap-3">
      {this.visible ? <Attachment class="w-full">
        <AttachmentMedia><Icon name="file-text" /></AttachmentMedia>
        <AttachmentContent><AttachmentTitle>contract-review.pdf</AttachmentTitle><AttachmentDescription>PDF · 820 KB</AttachmentDescription></AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="Download attachment"><Icon name="download" /></AttachmentAction>
          <AttachmentAction aria-label="Remove attachment" id="att-remove"><Icon name="x" /></AttachmentAction>
        </AttachmentActions>
        <AttachmentTrigger aria-label="Open contract-review.pdf" id="att-open" />
      </Attachment> : <Button variant="outline" id="att-restore">Restore attachment</Button>}
    </div>;
  }
  ["on click at #att-remove"]() { this.visible = false; this.componentUpdate(); return true; }
  ["on click at #att-restore"]() { this.visible = true; this.componentUpdate(); }
}

export default [
  { title: "Files", render: () => col(<>
    {label("Horizontal")}
    <Attachment class="w-full"><AttachmentMedia><Icon name="file-text" /></AttachmentMedia>
      <AttachmentContent><AttachmentTitle>sales-dashboard.pdf</AttachmentTitle><AttachmentDescription>PDF · 2.4 MB</AttachmentDescription></AttachmentContent>{remove("sales-dashboard.pdf")}</Attachment>
    <Attachment class="w-full"><AttachmentMedia><Icon name="table" /></AttachmentMedia>
      <AttachmentContent><AttachmentTitle>customer-import.csv</AttachmentTitle><AttachmentDescription>CSV · 18 KB</AttachmentDescription></AttachmentContent>{remove("customer-import.csv")}</Attachment>
    <Attachment class="w-full"><AttachmentMedia><Icon name="file-code" /></AttachmentMedia>
      <AttachmentContent><AttachmentTitle>message-renderer.tsx</AttachmentTitle><AttachmentDescription>TypeScript · 12 KB</AttachmentDescription></AttachmentContent>{remove("message-renderer.tsx")}</Attachment>
    {label("Vertical")}
    <div class="flex flex-wrap items-start gap-3">
      <Attachment orientation="vertical"><AttachmentMedia><Icon name="file-text" /></AttachmentMedia>
        <AttachmentContent><AttachmentTitle>brief.pdf</AttachmentTitle><AttachmentDescription>PDF · 1.1 MB</AttachmentDescription></AttachmentContent>{remove("brief.pdf")}</Attachment>
      <Attachment orientation="vertical"><AttachmentMedia><Icon name="file-music" /></AttachmentMedia>
        <AttachmentContent><AttachmentTitle>voice-note.m4a</AttachmentTitle><AttachmentDescription>Audio · 0:42</AttachmentDescription></AttachmentContent>{remove("voice-note.m4a")}</Attachment>
    </div>
  </>) },
  { title: "States", render: () => col(<>
    <Attachment state="idle" class="w-full"><AttachmentMedia><Icon name="clock" /></AttachmentMedia>
      <AttachmentContent><AttachmentTitle>selected-file.pdf</AttachmentTitle><AttachmentDescription>Ready to upload</AttachmentDescription></AttachmentContent>{remove("selected-file.pdf")}</Attachment>
    <Attachment state="uploading" class="w-full"><AttachmentMedia><Icon name="loader-circle" class="animate-spin" /></AttachmentMedia>
      <AttachmentContent><AttachmentTitle>design-system.zip</AttachmentTitle><AttachmentDescription>Uploading · 64%</AttachmentDescription></AttachmentContent>{remove("design-system.zip")}</Attachment>
    <Attachment state="processing" class="w-full"><AttachmentMedia><Icon name="file-text" /></AttachmentMedia>
      <AttachmentContent><AttachmentTitle>market-research.pdf</AttachmentTitle><AttachmentDescription>Processing document</AttachmentDescription></AttachmentContent>{remove("market-research.pdf")}</Attachment>
    <Attachment state="error" class="w-full"><AttachmentMedia><Icon name="file-exclamation-point" /></AttachmentMedia>
      <AttachmentContent><AttachmentTitle>financial-model.xlsx</AttachmentTitle><AttachmentDescription>Upload failed. Try again.</AttachmentDescription></AttachmentContent>
      <AttachmentActions><AttachmentAction aria-label="Retry upload"><Icon name="refresh-cw" /></AttachmentAction><AttachmentAction aria-label="Remove attachment"><Icon name="x" /></AttachmentAction></AttachmentActions></Attachment>
    <Attachment state="done" class="w-full"><AttachmentMedia><Icon name="check" /></AttachmentMedia>
      <AttachmentContent><AttachmentTitle>roadmap.pdf</AttachmentTitle><AttachmentDescription>Uploaded</AttachmentDescription></AttachmentContent>{remove("roadmap.pdf")}</Attachment>
  </>, "gap-2") },
  { title: "Upload progress", render: () => col(<UploadDemo />) },
  { title: "Images", render: () => col(<>
    <div class="flex flex-wrap items-start gap-3">
      <Attachment orientation="vertical"><AttachmentMedia variant="image"><img src={IMG.workspace} alt="Workspace" /></AttachmentMedia>{remove("workspace.jpg")}</Attachment>
      <Attachment orientation="vertical"><AttachmentMedia variant="image"><img src={IMG.desk} alt="Desk" /></AttachmentMedia>
        <AttachmentContent><AttachmentTitle>desk.jpg</AttachmentTitle><AttachmentDescription>JPG · 820 KB</AttachmentDescription></AttachmentContent></Attachment>
      <Attachment orientation="vertical" state="uploading"><AttachmentMedia variant="image"><img src={IMG.office} alt="Office" /></AttachmentMedia>
        <AttachmentContent><AttachmentTitle>office.jpg</AttachmentTitle><AttachmentDescription>Uploading · 40%</AttachmentDescription></AttachmentContent></Attachment>
    </div>
    <Attachment class="w-full"><AttachmentMedia variant="image"><img src={IMG.workspace} alt="Workspace" /></AttachmentMedia>
      <AttachmentContent><AttachmentTitle>workspace.jpg</AttachmentTitle><AttachmentDescription>JPG · 1.8 MB</AttachmentDescription></AttachmentContent>{remove("workspace.jpg")}</Attachment>
  </>) },
  { title: "Sizes", render: () => col(<>
    <Attachment size="default" class="w-full"><AttachmentMedia><Icon name="file-text" /></AttachmentMedia><AttachmentContent><AttachmentTitle>Default attachment</AttachmentTitle><AttachmentDescription>PDF · 2.4 MB</AttachmentDescription></AttachmentContent></Attachment>
    <Attachment size="sm" class="w-full"><AttachmentMedia><Icon name="file-text" /></AttachmentMedia><AttachmentContent><AttachmentTitle>Small attachment</AttachmentTitle><AttachmentDescription>PDF · 2.4 MB</AttachmentDescription></AttachmentContent></Attachment>
    <Attachment size="xs" class="w-full"><AttachmentMedia><Icon name="file-text" /></AttachmentMedia><AttachmentContent><AttachmentTitle>Extra small attachment</AttachmentTitle></AttachmentContent></Attachment>
  </>) },
  { title: "Scrollable Group", render: () => col(<AttachmentGroup class="w-full">
    {["sales-dashboard.pdf", "customer-import.csv", "message-renderer.tsx", "roadmap-q3.key"].map((n) =>
      <Attachment class="w-64"><AttachmentMedia><Icon name="file-text" /></AttachmentMedia><AttachmentContent><AttachmentTitle>{n}</AttachmentTitle><AttachmentDescription>Shared file</AttachmentDescription></AttachmentContent>{remove(n)}</Attachment>)}
  </AttachmentGroup>) },
  { title: "Triggers", render: () => col(<TriggerDemo />) },
];
