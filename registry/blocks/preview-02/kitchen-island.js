import { takeClass } from "@/lib/utils.js";
import { Icon } from "@/lib/icons.js";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Item, ItemActions, ItemContent, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item.js";
import { Slider } from "@/components/ui/slider.js";
import { Switch } from "@/components/ui/switch.js";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.js";

const SCENES = {
  cooking: { brightness: [90], colorTemp: [70], volume: [30], fade: [0] },
  dining: { brightness: [50], colorTemp: [40], volume: [20], fade: [60] },
  nightlight: { brightness: [15], colorTemp: [20], volume: [0], fade: [80] },
  focus: { brightness: [100], colorTemp: [85], volume: [0], fade: [0] },
};

export class KitchenIsland extends Element {
  enabled = true;
  scene = "cooking";
  values = { ...SCENES.cooking };
  this(props = {}) { takeClass(this, props); this.props = props; }
  setEnabled(v) { this.enabled = !!v; this.componentUpdate(); }
  handleSceneChange(value) {
    if (!value) return;
    this.scene = value;
    this.values = { ...SCENES[value] };
    this.componentUpdate();
  }
  setValue(key, value) { this.values = { ...this.values, [key]: Array.isArray(value) ? [...value] : [value] }; this.componentUpdate(); }
  render() {
    const disabled = !this.enabled ? true : undefined;
    const v = this.values;
    return <div class={this.userClass}>
      <Card>
        <CardHeader>
          <CardTitle>Kitchen Island</CardTitle>
          <CardDescription>Hue Color Ambient</CardDescription>
          <CardAction>
            <Switch checked={this.enabled} onCheckedChange={(c) => this.setEnabled(c)} />
          </CardAction>
        </CardHeader>
        <CardContent class="flex flex-col gap-4">
          <div class="flex flex-col gap-2">
            <span class="sr-only">Scenes</span>
            <ToggleGroup value={[this.scene]} onValueChange={(value) => this.handleSceneChange(value[0] ?? "cooking")} variant="outline" spacing={1} class="flex-wrap">
              <ToggleGroupItem value="cooking" disabled={disabled}>Cooking</ToggleGroupItem>
              <ToggleGroupItem value="dining" disabled={disabled}>Dining</ToggleGroupItem>
              <ToggleGroupItem value="nightlight" disabled={disabled}>Nightlight</ToggleGroupItem>
              <ToggleGroupItem value="focus" disabled={disabled}>Focus</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <ItemGroup>
            <Item size="sm" variant="outline">
              <ItemMedia variant="icon"><Icon name="sun" /></ItemMedia>
              <ItemContent class="flex-row items-center gap-3"><ItemTitle class="shrink-0">Brightness</ItemTitle></ItemContent>
              <ItemActions class="flex-1">
                <Slider value={v.brightness} onValueChange={(x) => this.setValue("brightness", x)} max={100} disabled={disabled} class="w-full" />
              </ItemActions>
            </Item>
            <Item size="sm" variant="outline">
              <ItemMedia variant="icon"><Icon name="thermometer" /></ItemMedia>
              <ItemContent class="flex-row items-center gap-3"><ItemTitle class="shrink-0">Color Temp</ItemTitle></ItemContent>
              <ItemActions class="flex-1">
                <Slider value={v.colorTemp} onValueChange={(x) => this.setValue("colorTemp", x)} max={100} disabled={disabled} />
              </ItemActions>
            </Item>
            <Item size="sm" variant="outline">
              <ItemMedia variant="icon"><Icon name="volume-2" /></ItemMedia>
              <ItemContent class="flex-row items-center gap-3"><ItemTitle class="shrink-0">Volume</ItemTitle></ItemContent>
              <ItemActions class="flex-1">
                <Slider value={v.volume} onValueChange={(x) => this.setValue("volume", x)} max={100} disabled={disabled} />
              </ItemActions>
            </Item>
            <Item size="sm" variant="outline">
              <ItemMedia variant="icon"><Icon name="timer" /></ItemMedia>
              <ItemContent class="flex-row items-center gap-3"><ItemTitle class="shrink-0">Fade</ItemTitle></ItemContent>
              <ItemActions class="flex-1">
                <Slider value={v.fade} onValueChange={(x) => this.setValue("fade", x)} max={100} disabled={disabled} />
              </ItemActions>
            </Item>
          </ItemGroup>
        </CardContent>
      </Card>
    </div>;
  }
}
