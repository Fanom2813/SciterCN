import { Icon } from "../../../lib/icons.js";
import { SignupForm } from "./signup-form.js";

// shadcn's /placeholder.svg redrawn inline with theme tokens: Sciter has no object-fit (slice = cover)
// and no CSS filters (the token colours replace dark:brightness-[0.2] dark:grayscale).
function PlaceholderImage(props) {
  return <svg class={props.class} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200" preserveAspectRatio="xMidYMid slice">
    <rect width="1200" height="1200" style="fill: var(--muted)" />
    <circle cx="600" cy="600" r="137" style="fill: var(--background); fill-opacity: 0.35; stroke: var(--border); stroke-width: 2.4" />
    <line x1="404" y1="404" x2="796" y2="796" style="stroke: var(--border); stroke-width: 2.4" />
    <line x1="404" y1="796" x2="796" y2="404" style="stroke: var(--border); stroke-width: 2.4" />
    <line x1="405" y1="600" x2="797" y2="600" style="stroke: var(--border); stroke-width: 2.4" />
    <line x1="600" y1="404" x2="600" y2="796" style="stroke: var(--border); stroke-width: 2.4" />
    <circle cx="600" cy="600" r="57" style="fill: var(--background); stroke: var(--border); stroke-width: 2.4" />
    <rect x="583" y="585" width="34" height="30" rx="5" style="fill: none; stroke: var(--muted-foreground); stroke-width: 3.6" />
    <polyline points="584,608 594,598 604,607 610,601 617,608" style="fill: none; stroke: var(--muted-foreground); stroke-width: 3.6" />
  </svg>;
}

export default function Page() {
  // grid-cols-1: in Sciter an implicit grid track sizes to its content (the column would not fill)
  return <div class="grid min-h-svh grid-cols-1 lg:grid-cols-2">
    <div class="flex flex-col gap-4 p-6 md:p-10">
      <div class="flex justify-center gap-2 md:justify-start">
        <a href="#" class="flex items-center gap-2 font-medium">
          <div class="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Icon name="gallery-vertical-end" class="size-4" />
          </div>
          Acme Inc.
        </a>
      </div>
      <div class="flex flex-1 items-center justify-center">
        <div class="w-full max-w-xs">
          <SignupForm />
        </div>
      </div>
    </div>
    <div class="relative hidden bg-muted lg:block">
      <PlaceholderImage class="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale" />
    </div>
  </div>;
}
