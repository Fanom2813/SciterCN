import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs.js";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "../components/ui/card.js";
import { Button } from "../components/ui/button.js";
import { Input } from "../components/ui/input.js";
import { Label } from "../components/ui/label.js";

export default [
  { title: "Tabs", render: () => <Tabs defaultValue="account" class="w-full max-w-sm">
    <TabsList><TabsTrigger value="account" id="tab-account">Account</TabsTrigger><TabsTrigger value="password" id="tab-password">Password</TabsTrigger></TabsList>
    <TabsContent value="account"><Card><CardHeader><CardTitle>Account</CardTitle><CardDescription>Make changes to your account here. Click save when you're done.</CardDescription></CardHeader>
      <CardContent class="flex flex-col gap-4"><div class="flex flex-col gap-2"><Label for="tabs-name">Name</Label><Input id="tabs-name" value="Pedro Duarte" /></div><div class="flex flex-col gap-2"><Label for="tabs-user">Username</Label><Input id="tabs-user" value="@peduarte" /></div></CardContent>
      <CardFooter><Button>Save changes</Button></CardFooter></Card></TabsContent>
    <TabsContent value="password"><Card><CardHeader><CardTitle>Password</CardTitle><CardDescription>Change your password here. After saving, you'll be logged out.</CardDescription></CardHeader>
      <CardContent class="flex flex-col gap-4"><div class="flex flex-col gap-2"><Label for="tabs-cur">Current password</Label><Input id="tabs-cur" type="password" /></div><div class="flex flex-col gap-2"><Label for="tabs-new">New password</Label><Input id="tabs-new" type="password" /></div></CardContent>
      <CardFooter><Button>Save password</Button></CardFooter></Card></TabsContent>
  </Tabs> },
  { title: "Line variant", render: () => <Tabs defaultValue="overview"><TabsList variant="line"><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="analytics">Analytics</TabsTrigger><TabsTrigger value="reports">Reports</TabsTrigger></TabsList></Tabs> },
];
