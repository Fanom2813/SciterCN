import { Combobox, ComboboxInput, ComboboxContent, ComboboxEmpty, ComboboxList, ComboboxItem, ComboboxGroup, ComboboxLabel, ComboboxCollection, ComboboxSeparator, ComboboxChips, ComboboxChip, ComboboxChipsInput, ComboboxValue } from "../components/ui/combobox.js";

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"];
const timezones = [
  { value: "Americas", items: ["(GMT-5) New York", "(GMT-8) Los Angeles", "(GMT-6) Chicago", "(GMT-5) Toronto"] },
  { value: "Europe", items: ["(GMT+0) London", "(GMT+1) Paris", "(GMT+1) Berlin", "(GMT+1) Rome"] },
  { value: "Asia/Pacific", items: ["(GMT+9) Tokyo", "(GMT+8) Shanghai", "(GMT+8) Singapore", "(GMT+4) Dubai"] },
];

const packages = Array.from({ length: 5000 }, (_, i) => `package-${String(i).padStart(4, "0")}`);

export default [
  { title: "Basic", render: () => <Combobox items={frameworks}>
    <ComboboxInput placeholder="Select a framework" id="ex-combobox" />
    <ComboboxContent>
      <ComboboxEmpty>No items found.</ComboboxEmpty>
      <ComboboxList>{(item) => <ComboboxItem value={item}>{item}</ComboboxItem>}</ComboboxList>
    </ComboboxContent>
  </Combobox> },
  { title: "Groups, clear button", render: () => <>
    <Combobox items={timezones}>
      <ComboboxInput placeholder="Select a timezone" id="ex-combobox-groups" />
      <ComboboxContent>
        <ComboboxEmpty>No timezones found.</ComboboxEmpty>
        <ComboboxList>
          {(group, index) => <ComboboxGroup items={group.items}>
            <ComboboxLabel>{group.value}</ComboboxLabel>
            <ComboboxCollection>{(item) => <ComboboxItem value={item}>{item}</ComboboxItem>}</ComboboxCollection>
            {index < timezones.length - 1 ? <ComboboxSeparator /> : null}
          </ComboboxGroup>}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
    <Combobox items={frameworks} defaultValue="Remix">
      <ComboboxInput placeholder="Select a framework" showClear id="ex-combobox-clear" value="Remix" />
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>{(item) => <ComboboxItem value={item}>{item}</ComboboxItem>}</ComboboxList>
      </ComboboxContent>
    </Combobox>
  </> },
  { title: "Virtualized (5,000 items)", render: () => <Combobox items={packages} virtualized>
    <ComboboxInput placeholder="Search 5,000 packages" id="ex-combobox-virtual" />
    <ComboboxContent>
      <ComboboxEmpty>No packages found.</ComboboxEmpty>
      <ComboboxList>{(item) => <ComboboxItem value={item}>{item}</ComboboxItem>}</ComboboxList>
    </ComboboxContent>
  </Combobox> },
  { title: "Multiple (chips)", render: () => <Combobox multiple autoHighlight items={frameworks} defaultValue={["Next.js"]}>
    <ComboboxChips class="w-full max-w-xs" id="ex-combobox-chips">
      <ComboboxValue>{(values) => <>{values.map((v) => <ComboboxChip>{v}</ComboboxChip>)}<ComboboxChipsInput placeholder="Add framework" /></>}</ComboboxValue>
    </ComboboxChips>
    <ComboboxContent>
      <ComboboxEmpty>No items found.</ComboboxEmpty>
      <ComboboxList>{(item) => <ComboboxItem value={item}>{item}</ComboboxItem>}</ComboboxList>
    </ComboboxContent>
  </Combobox> },
  { title: "Content (inline)", render: () => <>
    <ComboboxContent inline class="w-56">
      <ComboboxList>
        <ComboboxGroup>
          <ComboboxLabel>Europe</ComboboxLabel>
          <ComboboxItem class="data-highlighted:bg-accent" data-highlighted>(GMT+0) London</ComboboxItem>
          <ComboboxItem selected={true}>(GMT+1) Paris</ComboboxItem>
          <ComboboxItem>(GMT+1) Berlin</ComboboxItem>
          <ComboboxSeparator />
        </ComboboxGroup>
        <ComboboxItem disabled>(GMT+9) Tokyo</ComboboxItem>
      </ComboboxList>
    </ComboboxContent>
    <ComboboxContent inline empty={true} class="w-56">
      <ComboboxEmpty>No items found.</ComboboxEmpty>
      <ComboboxList empty={true} />
    </ComboboxContent>
  </> },
];
