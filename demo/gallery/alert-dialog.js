import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription,
  AlertDialogFooter, AlertDialogCancel, AlertDialogAction, AlertDialogMedia,
} from "../components/ui/alert-dialog.js";

// Inline rendering of the content panel (layers render into a fixed portal; `inline` shows the styling in place).
const Panel = ({ size = "default", media, destructive }) => <AlertDialogContent inline size={size}>
  <AlertDialogHeader>
    {media ? <AlertDialogMedia><Icon name="circle-fading-plus" /></AlertDialogMedia> : null}
    <AlertDialogTitle>{media ? "Share this project?" : "Are you absolutely sure?"}</AlertDialogTitle>
    <AlertDialogDescription>{media ? "Anyone with the link will be able to view and edit this project." : "This action cannot be undone. This will permanently delete your account from our servers."}</AlertDialogDescription>
  </AlertDialogHeader>
  <AlertDialogFooter>
    <AlertDialogCancel>Cancel</AlertDialogCancel>
    <AlertDialogAction variant={destructive ? "destructive" : "default"}>{media ? "Share" : "Continue"}</AlertDialogAction>
  </AlertDialogFooter>
</AlertDialogContent>;

export default [
  { title: "Demo", render: () => <AlertDialog>
    <AlertDialogTrigger><Button variant="outline" id="ex-alert-dialog">Show Dialog</Button></AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
        <AlertDialogDescription>This action cannot be undone. This will permanently delete your account from our servers.</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction>Continue</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog> },
  { title: "Small with media / destructive", render: () => <>
    <AlertDialog>
      <AlertDialogTrigger><Button variant="outline" id="ex-alert-dialog-media">Share Project</Button></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia><Icon name="circle-fading-plus" /></AlertDialogMedia>
          <AlertDialogTitle>Share this project?</AlertDialogTitle>
          <AlertDialogDescription>Anyone with the link will be able to view and edit this project.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction>Share</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <AlertDialog>
      <AlertDialogTrigger><Button variant="destructive" id="ex-alert-dialog-small">Delete Chat</Button></AlertDialogTrigger>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogMedia class="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive"><Icon name="trash-2" /></AlertDialogMedia>
          <AlertDialogTitle>Delete chat?</AlertDialogTitle>
          <AlertDialogDescription>This will permanently delete this chat conversation. View <a href="#">Settings</a> delete any memories saved during this chat.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel variant="ghost">Cancel</AlertDialogCancel><AlertDialogAction variant="destructive">Delete</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </> },
  { title: "Content (inline)", render: () => <><Panel /><Panel size="sm" media={true} /></> },
];
