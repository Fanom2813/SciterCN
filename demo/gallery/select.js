import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectLabel, SelectItem, SelectSeparator } from "../components/ui/select.js";

const fruits = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Blueberry", value: "blueberry" },
  { label: "Grapes", value: "grapes" },
  { label: "Pineapple", value: "pineapple" },
];
const vegetables = [
  { label: "Carrot", value: "carrot" },
  { label: "Broccoli", value: "broccoli" },
  { label: "Spinach", value: "spinach" },
];
const items = [{ label: "Select a fruit", value: null }, ...fruits];

const fruitList = (selected) => <SelectGroup>
  <SelectLabel>Fruits</SelectLabel>
  {fruits.map((f) => <SelectItem value={f.value} selected={f.value === selected}>{f.label}</SelectItem>)}
</SelectGroup>;

export default [
  { title: "Demo", render: () => <Select items={items}>
    <SelectTrigger class="w-full max-w-48" id="ex-select"><SelectValue /></SelectTrigger>
    <SelectContent>
      <SelectGroup>
        <SelectLabel>Fruits</SelectLabel>
        {items.map((item) => <SelectItem value={item.value}>{item.label}</SelectItem>)}
      </SelectGroup>
    </SelectContent>
  </Select> },
  { title: "Groups / default value / disabled item", render: () => <>
    <Select defaultValue="banana">
      <SelectTrigger class="w-48" id="ex-select-groups"><SelectValue placeholder="Select a food" /></SelectTrigger>
      <SelectContent>
        {fruitList()}
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Vegetables</SelectLabel>
          {vegetables.map((v) => <SelectItem value={v.value} disabled={v.value === "broccoli"}>{v.label}</SelectItem>)}
        </SelectGroup>
      </SelectContent>
    </Select>
    <Select>
      <SelectTrigger size="sm" class="w-36" id="ex-select-sm"><SelectValue placeholder="Theme" /></SelectTrigger>
      <SelectContent>
        <SelectItem value="light">Light</SelectItem>
        <SelectItem value="dark">Dark</SelectItem>
        <SelectItem value="system">System</SelectItem>
      </SelectContent>
    </Select>
    <Select disabled>
      <SelectTrigger class="w-36"><SelectValue placeholder="Disabled" /></SelectTrigger>
      <SelectContent><SelectItem value="a">A</SelectItem></SelectContent>
    </Select>
    <Select>
      <SelectTrigger class="w-36" aria-invalid="true"><SelectValue placeholder="Invalid" /></SelectTrigger>
      <SelectContent><SelectItem value="a">A</SelectItem></SelectContent>
    </Select>
  </> },
  { title: "Content (inline)", render: () => <SelectContent inline class="w-48">
    {fruitList("banana")}
    <SelectSeparator />
    <SelectGroup>
      <SelectLabel>Vegetables</SelectLabel>
      <SelectItem value="carrot" class="data-highlighted:bg-accent" data-highlighted>Carrot</SelectItem>
      <SelectItem value="broccoli" disabled>Broccoli</SelectItem>
    </SelectGroup>
  </SelectContent> },
];
