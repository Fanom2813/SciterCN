import { Icon } from "@/lib/icons.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field.js";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group.js";

export function SocialLinks() {
  return <Card>
    <CardHeader>
      <CardTitle>Social Links</CardTitle>
    </CardHeader>
    <CardContent>
      <FieldGroup>
        <Field>
          <FieldLabel for="spotify-url">Spotify Artist URL</FieldLabel>
          <InputGroup>
            <InputGroupAddon><Icon name="circle-plus" /></InputGroupAddon>
            <InputGroupInput id="spotify-url" value="spotify.com/artist/3j...2k" />
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="instagram-handle">Instagram Handle</FieldLabel>
          <InputGroup>
            <InputGroupAddon><Icon name="camera" /></InputGroupAddon>
            <InputGroupInput id="instagram-handle" value="@julianduryea_music" />
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="soundcloud-url">SoundCloud URL</FieldLabel>
          <InputGroup>
            <InputGroupAddon><Icon name="cloud" /></InputGroupAddon>
            <InputGroupInput id="soundcloud-url" placeholder="soundcloud.com/username" />
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="website-url">Website</FieldLabel>
          <InputGroup>
            <InputGroupAddon><Icon name="globe" /></InputGroupAddon>
            <InputGroupInput id="website-url" placeholder="https://yoursite.com" />
          </InputGroup>
        </Field>
      </FieldGroup>
    </CardContent>
    <CardFooter class="justify-end gap-2 style-sera:justify-center">
      <Button variant="secondary" class="style-sera:flex-1">Discard</Button>
      <Button class="style-sera:flex-1">Save Changes</Button>
    </CardFooter>
  </Card>;
}
