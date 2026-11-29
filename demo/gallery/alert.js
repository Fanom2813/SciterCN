import { Alert, AlertTitle, AlertDescription, AlertAction } from "../components/ui/alert.js";
import { Button } from "../components/ui/button.js";
import { Icon } from "../lib/icons.js";

export default [
  { title: "Demo", render: () => <div class="flex w-full max-w-md flex-col gap-4">
    <Alert><Icon name="circle-check" /><AlertTitle>Payment successful</AlertTitle>
      <AlertDescription>Your payment of $29.99 has been processed. A receipt has been sent to your email address.</AlertDescription></Alert>
    <Alert><Icon name="info" /><AlertTitle>New feature available</AlertTitle>
      <AlertDescription>We've added dark mode support. You can enable it in your account settings.</AlertDescription></Alert>
  </div> },
  { title: "Destructive", render: () => <Alert variant="destructive" class="max-w-md"><Icon name="circle-exclamation-point" /><AlertTitle>Payment failed</AlertTitle>
    <AlertDescription>Your payment could not be processed. Please check your payment method and try again.</AlertDescription></Alert> },
  { title: "Action", render: () => <Alert class="max-w-md"><AlertTitle>Dark mode is now available</AlertTitle>
    <AlertDescription>Enable it under your profile settings to get started.</AlertDescription>
    <AlertAction><Button size="xs" variant="default" id="ex-alert-enable">Enable</Button></AlertAction></Alert> },
];
