import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from "../components/ui/card.js";
import { Button } from "../components/ui/button.js";
import { Input } from "../components/ui/input.js";
import { Label } from "../components/ui/label.js";

export default [
  { title: "Login card", render: () => <Card class="w-full max-w-sm">
    <CardHeader>
      <CardTitle>Login to your account</CardTitle>
      <CardDescription>Enter your email below to login to your account</CardDescription>
      <CardAction><Button variant="link">Sign Up</Button></CardAction>
    </CardHeader>
    <CardContent class="flex flex-col gap-6">
      <div class="flex flex-col gap-2"><Label for="card-email">Email</Label><Input id="card-email" placeholder="m@example.com" /></div>
      <div class="flex flex-col gap-2"><div class="flex items-center"><Label for="card-pw">Password</Label><a class="ml-auto text-sm underline-offset-4 hover:underline">Forgot your password?</a></div><Input id="card-pw" type="password" /></div>
    </CardContent>
    <CardFooter class="flex-col gap-2"><Button class="w-full">Login</Button><Button variant="outline" class="w-full">Login with Google</Button></CardFooter>
  </Card> },
  { title: "Small size", render: () => <Card size="sm" class="w-full max-w-xs">
    <CardHeader><CardTitle>Notifications</CardTitle><CardDescription>You have 3 unread messages.</CardDescription></CardHeader>
    <CardContent class="text-sm text-muted-foreground">Cards accept size="sm" for denser layouts.</CardContent>
  </Card> },
];
