import { Icon } from "@/lib/icons.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardFooter } from "@/components/ui/card.js";
import { Item } from "@/components/ui/item.js";
import { Label } from "@/components/ui/label.js";

// Sciter: no <input type="file" class="sr-only"> label target; the drop area and "Upload Artwork"
// button open a native file dialog instead (Window.this.selectFile). aspect-square → height: width(100%).
export function CoverArt() {
  const pick = () => { try { Window.this.selectFile({ mode: "open", filter: "Images (*.jpg,*.png)|*.jpg;*.jpeg;*.png" }); } catch (e) {} };
  return <Card>
    <CardContent class="flex flex-col gap-3">
      <Label class="text-center text-xs font-normal tracking-wider text-muted-foreground uppercase justify-center">Cover Art</Label>
      <Item class="aspect-square" variant="outline" style="height: width(100%)">
        <div class="flex size-full cursor-pointer items-center justify-center" onClick={pick}>
          <Icon name="image" class="size-10 text-muted-foreground/50" />
        </div>
      </Item>
    </CardContent>
    <CardFooter class="flex-col gap-2">
      <Button variant="secondary" class="w-full cursor-pointer" onClick={pick}>Upload Artwork</Button>
      <CardDescription class="text-center text-xs">
        Minimum 3000 × 3000px
        <br />
        JPEG or PNG only
      </CardDescription>
    </CardFooter>
  </Card>;
}
