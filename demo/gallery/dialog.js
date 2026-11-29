import { Button } from "../components/ui/button.js";
import { Input } from "../components/ui/input.js";
import { Label } from "../components/ui/label.js";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "../components/ui/dialog.js";

const profile = (props = {}) => <DialogContent {...props}>
  <DialogHeader><DialogTitle>Edit profile</DialogTitle><DialogDescription>Make changes to your profile here. Click save when you're done.</DialogDescription></DialogHeader>
  <div class="grid gap-4">
    <div class="grid gap-2"><Label for="dlg-name">Name</Label><Input id="dlg-name" value="Pedro Duarte" /></div>
    <div class="grid gap-2"><Label for="dlg-user">Username</Label><Input id="dlg-user" value="@peduarte" /></div>
  </div>
  <DialogFooter><DialogClose><Button variant="outline">Cancel</Button></DialogClose><Button type="submit">Save changes</Button></DialogFooter>
</DialogContent>;

export default [
  { title: "Dialog", render: () => <Dialog><DialogTrigger><Button variant="outline" id="ex-dialog">Edit profile</Button></DialogTrigger>{profile()}</Dialog> },
  { title: "No close button", render: () => <Dialog><DialogTrigger><Button variant="outline">Share link</Button></DialogTrigger>
    <DialogContent showCloseButton={false}><DialogHeader><DialogTitle>Share link</DialogTitle><DialogDescription>Anyone who has this link will be able to view this.</DialogDescription></DialogHeader>
      <Input value="https://ui.shadcn.com/docs/installation" readonly /><DialogFooter><DialogClose><Button variant="secondary">Close</Button></DialogClose></DialogFooter></DialogContent></Dialog> },
];
