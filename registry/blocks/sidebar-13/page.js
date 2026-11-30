import { SettingsDialog } from "./settings-dialog.js";

// Sciter: h-full (the page fills its container) instead of the full viewport height.
export default function Page() {
  return <div class="flex h-full items-center justify-center">
    <SettingsDialog />
  </div>;
}
