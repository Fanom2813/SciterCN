// Scripted replies for the offline demo agent. Each reply is what a model prompted with the catalog
// would emit: a sentence of text, then a ```spec fence of JSONL patches (built here from nested trees).
import { nestedToFlat, specToPatches } from "./components/agent/json-render.js";

const el = (type, props = {}, children = [], extra = {}) => ({ type, props, children, ...extra });
const reply = (text, tree, after = "") => `${text}\n\`\`\`spec\n${specToPatches(nestedToFlat(tree))}\n\`\`\`\n${after}`;

const dashboard = () => reply("Here is a sales overview for this quarter. The table is live data from state, and the progress bars track the targets.",
  el("Stack", { direction: "vertical", gap: "lg" }, [
    el("Grid", { columns: 3, gap: "md" }, [
      el("Card", { title: "Revenue", description: "+20.1% from last month" }, [el("Heading", { text: "$45,231.89", level: "h2" })]),
      el("Card", { title: "Subscriptions", description: "+180.1% from last month" }, [el("Heading", { text: "+2,350", level: "h2" })]),
      el("Card", { title: "Active now", description: "+201 since last hour" }, [el("Heading", { text: "+573", level: "h2" })]),
    ]),
    el("Card", { title: "Recent sales", description: "You made 265 sales this month." }, [
      el("Table", { columns: ["Customer", "Plan", "Status", "Amount"], rows: { $state: "/sales" }, caption: "Last 5 transactions" }),
    ]),
    el("Card", { title: "Targets" }, [
      el("Stack", { direction: "vertical", gap: "md" }, [
        el("Progress", { value: 72, label: "Quarterly revenue (72%)" }),
        el("Progress", { value: 45, label: "New customers (45%)" }),
      ]),
    ]),
  ], { state: { sales: [["Olivia Martin", "Pro", "Paid", "$1,999.00"], ["Jackson Lee", "Team", "Paid", "$39.00"], ["Isabella Nguyen", "Pro", "Pending", "$299.00"], ["William Kim", "Starter", "Paid", "$99.00"], ["Sofia Davis", "Team", "Refunded", "$39.00"]] } }),
  "Want me to break revenue down by region?");

const signup = () => reply("Here's a sign-up form. Fields are bound to state, and the alert appears when you submit.",
  el("Card", { title: "Create an account", description: "Enter your details below to create your account.", maxWidth: "md", centered: true }, [
    el("Stack", { direction: "vertical", gap: "md" }, [
      el("Input", { label: "Name", name: "name", placeholder: "Ada Lovelace", value: { $bindState: "/form/name" } }),
      el("Input", { label: "Email", name: "email", type: "email", placeholder: "ada@example.com", value: { $bindState: "/form/email" }, checks: [{ type: "required", message: "Email is required" }, { type: "email", message: "Enter a valid email" }] }),
      el("Select", { label: "Role", name: "role", options: ["Engineer", "Designer", "Product", "Other"], placeholder: "Select a role", value: { $bindState: "/form/role" } }),
      el("Checkbox", { label: "I agree to the terms", name: "terms", checked: { $bindState: "/form/terms" } }),
      el("Button", { label: "Create account", disabled: { $cond: { $state: "/form/terms", not: true }, $then: true, $else: false } }, [], { on: { press: { action: "setState", params: { statePath: "/submitted", value: true } } } }),
      el("Alert", { title: "Account created", message: { $template: "Welcome, ${/form/name}! We sent a confirmation to ${/form/email}." }, type: "success" }, [], { visible: { $state: "/submitted", eq: true } }),
    ]),
  ], { state: { form: { name: "", email: "", role: "", terms: false }, submitted: false } }));

const todo = () => reply("A small todo list: type a task and press Add. Items live in state, so the list updates instantly.",
  el("Card", { title: "Today", description: { $template: "${/todos/length} tasks" }, maxWidth: "md" }, [
    el("Stack", { direction: "vertical", gap: "md" }, [
      el("Stack", { direction: "horizontal", gap: "sm", align: "end" }, [
        el("Input", { label: "New task", name: "task", placeholder: "Write the README", value: { $bindState: "/draft" } }),
        el("Button", { label: "Add" }, [], { on: { press: { action: "pushState", params: { statePath: "/todos", value: { title: { $state: "/draft" }, done: false }, clearStatePath: "/draft" } } } }),
      ]),
      el("Separator"),
      el("Stack", { direction: "vertical", gap: "sm" }, [el("Checkbox", { label: { $item: "title" }, name: "todo", checked: { $bindItem: "done" } })], { repeat: { statePath: "/todos" } }),
    ]),
  ], { state: { draft: "", todos: [{ title: "Port shadcn to Sciter", done: true }, { title: "Ship the demo", done: false }, { title: "Write docs", done: false }] } }));

const settings = () => reply("Here are your settings, grouped in tabs.",
  el("Card", { title: "Settings", maxWidth: "lg" }, [
    el("Tabs", { tabs: [{ label: "General", value: "general" }, { label: "Notifications", value: "notifications" }], value: { $bindState: "/tab" } }, [
      el("Stack", { direction: "vertical", gap: "md" }, [
        el("Select", { label: "Language", name: "lang", options: ["English", "Français", "Deutsch", "العربية"], value: { $bindState: "/lang" } }),
        el("Slider", { label: "Text size", min: 12, max: 24, step: 1, value: { $bindState: "/size" } }),
        el("Text", { text: { $template: "Text size: ${/size}px" }, variant: "muted" }),
      ], { visible: { $state: "/tab", eq: "general" } }),
      el("Stack", { direction: "vertical", gap: "md" }, [
        el("Switch", { label: "Email notifications", name: "email", checked: { $bindState: "/notify/email" } }),
        el("Switch", { label: "Push notifications", name: "push", checked: { $bindState: "/notify/push" } }),
        el("Switch", { label: "Weekly digest", name: "digest", checked: { $bindState: "/notify/digest" } }),
      ], { visible: { $state: "/tab", eq: "notifications" } }),
    ]),
  ], { state: { tab: "general", lang: "English", size: 16, notify: { email: true, push: false, digest: true } } }));

const team = () => reply("Your team, with roles and an FAQ.",
  el("Stack", { direction: "vertical", gap: "lg" }, [
    el("Card", { title: "Team members", description: "Invite your team members to collaborate." }, [
      el("Stack", { direction: "vertical", gap: "md" }, [
        el("Stack", { direction: "horizontal", gap: "md", align: "center" }, [el("Avatar", { name: { $item: "name" } }), el("Text", { text: { $item: "name" } }), el("Badge", { text: { $item: "role" }, variant: "secondary" })], { repeat: { statePath: "/people", key: "name" } }),
      ]),
    ]),
    el("Accordion", { items: [{ title: "Is it accessible?", content: "Yes. Components have roles, labels and keyboard support." }, { title: "Is it styled?", content: "Yes. It uses the same 8 styles as shadcn/ui, compiled to Sciter CSS." }, { title: "Is it fast?", content: "Native Sciter popups, static CSS and Reactor patching keep it light." }] }),
  ], { state: { people: [{ name: "Sofia Davis", role: "Owner" }, { name: "Jackson Lee", role: "Developer" }, { name: "Isabella Nguyen", role: "Designer" }] } }));

export const SUGGESTIONS = [
  { label: "Sales dashboard", prompt: "Show me a sales dashboard" },
  { label: "Sign-up form", prompt: "Build a sign up form" },
  { label: "Todo list", prompt: "Make me a todo list" },
  { label: "Settings panel", prompt: "Show my settings" },
  { label: "Team page", prompt: "Show the team" },
];

export const SCRIPTS = [
  { match: /dashboard|sales|revenue|metric/i, reply: dashboard },
  { match: /sign ?up|register|form|account/i, reply: signup },
  { match: /todo|task|list/i, reply: todo },
  { match: /setting|preference|notification/i, reply: settings },
  { match: /team|people|member|faq/i, reply: team },
  { match: /^(hi|hello|hey)\b/i, reply: "Hi! I'm a demo agent running offline inside Sciter. Ask me for a dashboard, a sign-up form, a todo list, your settings or the team page, and I'll build it from SciterCN components. Add an Anthropic API key in Settings to talk to Claude instead." },
];

export const FALLBACK = (t) => `I'm the offline demo agent, so I only know a few UIs. Try one of these: **sales dashboard**, **sign-up form**, **todo list**, **settings**, **team page**.\n\nWith an Anthropic API key (Settings), Claude builds any UI from the catalog: "${t.slice(0, 60)}".`;
