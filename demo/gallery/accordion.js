import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "../components/ui/accordion.js";

const faq = [
  ["shipping", "What are your shipping options?", "We offer standard (5-7 days), express (2-3 days), and overnight shipping. Free shipping on international orders."],
  ["returns", "What is your return policy?", "Returns accepted within 30 days. Items must be unused and in original packaging. Refunds processed within 5-7 business days."],
  ["support", "How can I contact customer support?", "Reach us via email, live chat, or phone. We respond within 24 hours during business days."],
];
const prefs = [
  ["notifications", "Notification Settings", "Manage how you receive notifications. You can enable email alerts for updates or push notifications for mobile devices."],
  ["privacy", "Privacy & Security", "Control your privacy settings and security preferences. Enable two-factor authentication, manage connected devices, and review active sessions."],
  ["billing", "Billing & Subscription", "View and manage your subscription plan, payment methods, and billing history. Download invoices and update your payment information."],
];
const items = (list, cls, prefix) => list.map(([v, t, c]) => <AccordionItem value={v} class={cls}>
  <AccordionTrigger id={`${prefix}-${v}`}>{t}</AccordionTrigger><AccordionContent>{c}</AccordionContent>
</AccordionItem>);

export default [
  { title: "Demo", render: () => <Accordion defaultValue={["shipping"]} class="max-w-lg" id="ex-accordion">{items(faq, undefined, "acc")}</Accordion> },
  { title: "Multiple", render: () => <Accordion multiple class="max-w-lg" defaultValue={["notifications"]} id="ex-accordion-multi">{items(prefs, undefined, "accm")}</Accordion> },
  { title: "Radix API: type=single collapsible", render: () => <Accordion type="single" collapsible defaultValue="returns" class="max-w-lg">{items(faq, undefined, "accr")}</Accordion> },
  { title: "Disabled", render: () => <Accordion class="w-full max-w-lg">
    <AccordionItem value="item-1"><AccordionTrigger>Can I access my account history?</AccordionTrigger>
      <AccordionContent>Yes, you can view your complete account history including all transactions, plan changes, and support tickets in the Account History section of your dashboard.</AccordionContent></AccordionItem>
    <AccordionItem value="item-2" disabled><AccordionTrigger id="acc-disabled">Premium feature information</AccordionTrigger>
      <AccordionContent>This section contains information about premium features. Upgrade your plan to access this content.</AccordionContent></AccordionItem>
    <AccordionItem value="item-3"><AccordionTrigger>How do I update my email address?</AccordionTrigger>
      <AccordionContent>You can update your email address in your account settings. You'll receive a verification email at your new address to confirm the change.</AccordionContent></AccordionItem>
  </Accordion> },
  { title: "Borders", render: () => <Accordion class="max-w-lg rounded-lg border" defaultValue={["billing"]}>{items(prefs, "border-b px-4 last:border-b-0", "accb")}</Accordion> },
];
