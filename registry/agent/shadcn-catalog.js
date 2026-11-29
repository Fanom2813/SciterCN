// @name shadcn-catalog
// @title shadcn catalog (json-render)
// @description The 36 json-render shadcn component definitions (props, descriptions, examples) for agent-generated UI.
// @shadcn -
// Ported from @json-render/shadcn's catalog (Apache-2.0) with a zod-compatible schema builder, so the
// same specs validate and the same prompts describe them. Implementations: shadcn-components.js.
import { s, defineCatalog } from "@/components/agent/json-render.js";

const validationChecks = s.array(s.object({ type: s.string(), message: s.string(), args: s.record(s.any()).optional() })).nullable();
const validateOn = s.enum(["change", "blur", "submit"]).nullable();

export const shadcnComponentDefinitions = {
  // ==========================================================================
  // Layout Components
  // ==========================================================================

  Card: {
    props: s.object({
      title: s.string().nullable(),
      description: s.string().nullable(),
      maxWidth: s.enum(["sm", "md", "lg", "full"]).nullable(),
      centered: s.boolean().nullable(),
      className: s.string().nullable().describe("Additional CSS classes"),
    }),
    slots: ["default"],
    description:
      "Container card for content sections. Use for forms/content boxes, NOT for page headers.",
    example: { title: "Overview", description: "Your account summary" },
  },

  Stack: {
    props: s.object({
      direction: s.enum(["horizontal", "vertical"]).nullable(),
      gap: s.enum(["none", "sm", "md", "lg", "xl"]).nullable(),
      align: s.enum(["start", "center", "end", "stretch"]).nullable(),
      justify: s
        .enum(["start", "center", "end", "between", "around"])
        .nullable(),
      className: s.string().nullable().describe("Additional CSS classes"),
    }),
    slots: ["default"],
    description: "Flex container for layouts",
    example: { direction: "vertical", gap: "md" },
  },

  Grid: {
    props: s.object({
      columns: s.number().nullable(),
      gap: s.enum(["sm", "md", "lg", "xl"]).nullable(),
      className: s.string().nullable().describe("Additional CSS classes"),
    }),
    slots: ["default"],
    description: "Grid layout (1-6 columns)",
    example: { columns: 3, gap: "md" },
  },

  Separator: {
    props: s.object({
      orientation: s.enum(["horizontal", "vertical"]).nullable(),
    }),
    description: "Visual separator line",
  },

  Tabs: {
    props: s.object({
      tabs: s.array(
        s.object({
          label: s.string(),
          value: s.string(),
        }),
      ),
      defaultValue: s.string().nullable(),
      value: s.string().nullable(),
    }),
    slots: ["default"],
    events: ["change"],
    description:
      "Tab navigation. Use { $bindState } on value for active tab binding.",
  },

  Accordion: {
    props: s.object({
      items: s.array(
        s.object({
          title: s.string(),
          content: s.string(),
        }),
      ),
      type: s.enum(["single", "multiple"]).nullable(),
    }),
    description:
      "Collapsible sections. Items as [{title, content}]. Type 'single' (default) or 'multiple'.",
  },

  Collapsible: {
    props: s.object({
      title: s.string(),
      defaultOpen: s.boolean().nullable(),
    }),
    slots: ["default"],
    description: "Collapsible section with trigger. Children render inside.",
  },

  Dialog: {
    props: s.object({
      title: s.string(),
      description: s.string().nullable(),
      openPath: s.string(),
    }),
    slots: ["default"],
    description:
      "Modal dialog. Set openPath to a boolean state path. Use setState to toggle.",
  },

  Drawer: {
    props: s.object({
      title: s.string(),
      description: s.string().nullable(),
      openPath: s.string(),
    }),
    slots: ["default"],
    description:
      "Bottom sheet drawer. Set openPath to a boolean state path. Use setState to toggle.",
  },

  Carousel: {
    props: s.object({
      items: s.array(
        s.object({
          title: s.string().nullable(),
          description: s.string().nullable(),
        }),
      ),
    }),
    description: "Horizontally scrollable carousel of cards.",
  },

  // ==========================================================================
  // Data Display Components
  // ==========================================================================

  Table: {
    props: s.object({
      columns: s.array(s.string()),
      rows: s.array(s.array(s.string())),
      caption: s.string().nullable(),
    }),
    description:
      'Data table. columns: header labels. rows: 2D array of cell strings, e.g. [["Alice","admin"],["Bob","user"]].',
    example: {
      columns: ["Name", "Role"],
      rows: [
        ["Alice", "Admin"],
        ["Bob", "User"],
      ],
    },
  },

  Heading: {
    props: s.object({
      text: s.string(),
      level: s.enum(["h1", "h2", "h3", "h4"]).nullable(),
    }),
    description: "Heading text (h1-h4)",
    example: { text: "Welcome", level: "h1" },
  },

  Text: {
    props: s.object({
      text: s.string(),
      variant: s.enum(["body", "caption", "muted", "lead", "code"]).nullable(),
    }),
    description: "Paragraph text",
    example: { text: "Hello, world!" },
  },

  Image: {
    props: s.object({
      src: s.string().nullable(),
      alt: s.string(),
      width: s.number().nullable(),
      height: s.number().nullable(),
    }),
    description:
      "Image component. Renders an img tag when src is provided, otherwise a placeholder.",
  },

  Avatar: {
    props: s.object({
      src: s.string().nullable(),
      name: s.string(),
      size: s.enum(["sm", "md", "lg"]).nullable(),
    }),
    description: "User avatar with fallback initials",
    example: { name: "Jane Doe", size: "md" },
  },

  Badge: {
    props: s.object({
      text: s.string(),
      variant: s
        .enum(["default", "secondary", "destructive", "outline"])
        .nullable(),
    }),
    description: "Status badge",
    example: { text: "Active", variant: "default" },
  },

  Alert: {
    props: s.object({
      title: s.string(),
      message: s.string().nullable(),
      type: s.enum(["info", "success", "warning", "error"]).nullable(),
    }),
    description: "Alert banner",
    example: {
      title: "Note",
      message: "Your changes have been saved.",
      type: "success",
    },
  },

  Progress: {
    props: s.object({
      value: s.number(),
      max: s.number().nullable(),
      label: s.string().nullable(),
    }),
    description: "Progress bar (value 0-100)",
    example: { value: 65, max: 100, label: "Upload progress" },
  },

  Skeleton: {
    props: s.object({
      width: s.string().nullable(),
      height: s.string().nullable(),
      rounded: s.boolean().nullable(),
    }),
    description: "Loading placeholder skeleton",
  },

  Spinner: {
    props: s.object({
      size: s.enum(["sm", "md", "lg"]).nullable(),
      label: s.string().nullable(),
    }),
    description: "Loading spinner indicator",
  },

  Tooltip: {
    props: s.object({
      content: s.string(),
      text: s.string(),
    }),
    description: "Hover tooltip. Shows content on hover over text.",
  },

  Popover: {
    props: s.object({
      trigger: s.string(),
      content: s.string(),
    }),
    description: "Popover that appears on click of trigger.",
  },

  // ==========================================================================
  // Form Input Components
  // ==========================================================================

  Input: {
    props: s.object({
      label: s.string(),
      name: s.string(),
      type: s.enum(["text", "email", "password", "number"]).nullable(),
      placeholder: s.string().nullable(),
      value: s.string().nullable(),
      checks: validationChecks,
      validateOn: validateOn,
    }),
    events: ["submit", "focus", "blur"],
    description:
      "Text input field. Use { $bindState } on value for two-way binding. Use checks for validation (e.g. required, email, minLength). validateOn controls timing (default: blur).",
    example: {
      label: "Email",
      name: "email",
      type: "email",
      placeholder: "you@example.com",
    },
  },

  Textarea: {
    props: s.object({
      label: s.string(),
      name: s.string(),
      placeholder: s.string().nullable(),
      rows: s.number().nullable(),
      value: s.string().nullable(),
      checks: validationChecks,
      validateOn: validateOn,
    }),
    description:
      "Multi-line text input. Use { $bindState } on value for binding. Use checks for validation. validateOn controls timing (default: blur).",
  },

  Select: {
    props: s.object({
      label: s.string(),
      name: s.string(),
      options: s.array(s.string()),
      placeholder: s.string().nullable(),
      value: s.string().nullable(),
      checks: validationChecks,
      validateOn: validateOn,
    }),
    events: ["change"],
    description:
      "Dropdown select input. Use { $bindState } on value for binding. Use checks for validation. validateOn controls timing (default: change).",
  },

  Checkbox: {
    props: s.object({
      label: s.string(),
      name: s.string(),
      checked: s.boolean().nullable(),
      checks: validationChecks,
      validateOn: validateOn,
    }),
    events: ["change"],
    description:
      "Checkbox input. Use { $bindState } on checked for binding. Use checks for validation. validateOn controls timing (default: change).",
  },

  Radio: {
    props: s.object({
      label: s.string(),
      name: s.string(),
      options: s.array(s.string()),
      value: s.string().nullable(),
      checks: validationChecks,
      validateOn: validateOn,
    }),
    events: ["change"],
    description:
      "Radio button group. Use { $bindState } on value for binding. Use checks for validation. validateOn controls timing (default: change).",
  },

  Switch: {
    props: s.object({
      label: s.string(),
      name: s.string(),
      checked: s.boolean().nullable(),
      checks: validationChecks,
      validateOn: validateOn,
    }),
    events: ["change"],
    description:
      "Toggle switch. Use { $bindState } on checked for binding. Use checks for validation. validateOn controls timing (default: change).",
  },

  Slider: {
    props: s.object({
      label: s.string().nullable(),
      min: s.number().nullable(),
      max: s.number().nullable(),
      step: s.number().nullable(),
      value: s.number().nullable(),
    }),
    events: ["change"],
    description: "Range slider input. Use { $bindState } on value for binding.",
  },

  // ==========================================================================
  // Action Components
  // ==========================================================================

  Button: {
    props: s.object({
      label: s.string(),
      variant: s.enum(["primary", "secondary", "danger"]).nullable(),
      disabled: s.boolean().nullable(),
    }),
    events: ["press"],
    description: "Clickable button. Bind on.press for handler.",
    example: { label: "Submit", variant: "primary" },
  },

  Link: {
    props: s.object({
      label: s.string(),
      href: s.string(),
    }),
    events: ["press"],
    description: "Anchor link. Bind on.press for click handler.",
  },

  DropdownMenu: {
    props: s.object({
      label: s.string(),
      items: s.array(
        s.object({
          label: s.string(),
          value: s.string(),
        }),
      ),
      value: s.string().nullable(),
    }),
    events: ["select"],
    description:
      "Dropdown menu with trigger button and selectable items. Use { $bindState } on value for selected item binding.",
  },

  Toggle: {
    props: s.object({
      label: s.string(),
      pressed: s.boolean().nullable(),
      variant: s.enum(["default", "outline"]).nullable(),
    }),
    events: ["change"],
    description:
      "Toggle button. Use { $bindState } on pressed for state binding.",
  },

  ToggleGroup: {
    props: s.object({
      items: s.array(
        s.object({
          label: s.string(),
          value: s.string(),
        }),
      ),
      type: s.enum(["single", "multiple"]).nullable(),
      value: s.string().nullable(),
    }),
    events: ["change"],
    description:
      "Group of toggle buttons. Type 'single' (default) or 'multiple'. Use { $bindState } on value.",
  },

  ButtonGroup: {
    props: s.object({
      buttons: s.array(
        s.object({
          label: s.string(),
          value: s.string(),
        }),
      ),
      selected: s.string().nullable(),
    }),
    events: ["change"],
    description:
      "Segmented button group. Use { $bindState } on selected for selected value.",
  },

  Pagination: {
    props: s.object({
      totalPages: s.number(),
      page: s.number().nullable(),
    }),
    events: ["change"],
    description:
      "Page navigation. Use { $bindState } on page for current page number.",
  },
};

/** Catalog with every shadcn definition (pick a subset with defineCatalog({ components: { Card: shadcnComponentDefinitions.Card, … } })). */
export const shadcnCatalog = defineCatalog({ components: shadcnComponentDefinitions });
