import { Input } from "../components/ui/input.js";
import { Label } from "../components/ui/label.js";
import { Button } from "../components/ui/button.js";

export default [
  { title: "Input", render: () => <Input class="max-w-sm" placeholder="Email" /> },
  { title: "With label, disabled, password, number", render: () => <div class="flex w-full max-w-sm flex-col gap-4">
    <div class="flex flex-col gap-2"><Label for="in-email">Email</Label><Input id="in-email" placeholder="Email" /></div>
    <Input disabled placeholder="Disabled" />
    <Input type="password" placeholder="Password" />
    <Input type="number" placeholder="Number (Sciter number behaviour)" />
  </div> },
  { title: "With button", render: () => <div class="flex w-full max-w-sm items-center gap-2"><Input placeholder="Email" /><Button variant="outline">Subscribe</Button></div> },
];
