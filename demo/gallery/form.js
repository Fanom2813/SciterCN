import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../components/ui/form.js";
import { Input } from "../components/ui/input.js";
import { Textarea } from "../components/ui/textarea.js";
import { Button } from "../components/ui/button.js";
import { Checkbox } from "../components/ui/checkbox.js";
import { Switch } from "../components/ui/switch.js";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group.js";
import { NativeSelect, NativeSelectOption } from "../components/ui/native-select.js";
import { Label } from "../components/ui/label.js";

const show = (id, values) => { const el = document.$(id); if (el) el.textContent = "Submitted: " + JSON.stringify(values); };

export default [
  { title: "Profile (input + validation)", render: () => <div class="flex w-full max-w-sm flex-col gap-4"><Form id="form-profile" defaultValues={{ username: "" }} class="w-full max-w-sm space-y-6"
    onSubmit={(v) => show("#form-profile-out", v)}>
    <FormField name="username" rules={{ required: "Username must be at least 2 characters.", minLength: { value: 2, message: "Username must be at least 2 characters." } }}
      render={({ field }) => <FormItem>
        <FormLabel>Username</FormLabel>
        <FormControl><Input id="form-username" placeholder="shadcn" {...field} /></FormControl>
        <FormDescription>This is your public display name.</FormDescription>
        <FormMessage />
      </FormItem>} />
    <Button id="form-profile-submit" type="submit">Submit</Button>
  </Form>
  {/* outside the Form: the form re-renders its own children */}
  <p id="form-profile-out" class="text-sm text-muted-foreground"></p></div> },
  { title: "Controls (select, textarea, radio, switch, checkbox)", render: () => <div class="flex w-full max-w-sm flex-col gap-4"><Form id="form-complex" class="w-full max-w-sm space-y-6"
    defaultValues={{ email: "", bio: "", type: "", marketing: false, terms: false }}
    onSubmit={(v) => show("#form-complex-out", v)}>
    <FormField name="email" rules={{ required: "Please select an email to display." }} render={({ field }) => <FormItem>
      <FormLabel>Email</FormLabel>
      <FormControl><NativeSelect class="w-full" {...field}>
        <NativeSelectOption value="">Select a verified email to display</NativeSelectOption>
        <NativeSelectOption value="m@example.com">m@example.com</NativeSelectOption>
        <NativeSelectOption value="m@google.com">m@google.com</NativeSelectOption>
      </NativeSelect></FormControl>
      <FormDescription>You can manage email addresses in your email settings.</FormDescription>
      <FormMessage />
    </FormItem>} />
    <FormField name="bio" rules={{ maxLength: { value: 160, message: "Bio must not be longer than 160 characters." } }} render={({ field }) => <FormItem>
      <FormLabel>Bio</FormLabel>
      <FormControl><Textarea placeholder="Tell us a little bit about yourself" class="resize-none" {...field} /></FormControl>
      <FormMessage />
    </FormItem>} />
    <FormField name="type" rules={{ required: "You need to select a notification type." }} render={({ field }) => <FormItem class="space-y-3">
      <FormLabel>Notify me about...</FormLabel>
      <FormControl><RadioGroup value={field.value} onValueChange={field.onChange} class="flex flex-col">
        <div class="flex items-center gap-3"><RadioGroupItem value="all" id="notify-all" /><Label for="notify-all" class="font-normal">All new messages</Label></div>
        <div class="flex items-center gap-3"><RadioGroupItem value="mentions" id="notify-mentions" /><Label for="notify-mentions" class="font-normal">Direct messages and mentions</Label></div>
        <div class="flex items-center gap-3"><RadioGroupItem value="none" id="notify-none" /><Label for="notify-none" class="font-normal">Nothing</Label></div>
      </RadioGroup></FormControl>
      <FormMessage />
    </FormItem>} />
    <FormField name="marketing" render={({ field }) => <FormItem class="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
      <div class="space-y-0.5"><FormLabel>Marketing emails</FormLabel><FormDescription>Receive emails about new products, features, and more.</FormDescription></div>
      <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
    </FormItem>} />
    <FormField name="terms" rules={{ required: "You must accept the terms." }} render={({ field }) => <FormItem class="flex flex-row items-start gap-3">
      <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
      <div class="flex flex-col gap-1.5 leading-none"><FormLabel>Accept terms and conditions</FormLabel><FormMessage /></div>
    </FormItem>} />
    <div class="flex gap-2"><Button id="form-complex-submit" type="submit">Submit</Button><Button type="reset" variant="outline">Reset</Button></div>
  </Form>
  <p id="form-complex-out" class="text-sm text-muted-foreground"></p></div> },
];
