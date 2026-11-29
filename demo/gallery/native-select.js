import { NativeSelect, NativeSelectOption, NativeSelectOptGroup } from "../components/ui/native-select.js";

export default [
  { title: "Default", render: () => <NativeSelect id="native-select-demo">
    <NativeSelectOption value="">Select status</NativeSelectOption>
    <NativeSelectOption value="todo">Todo</NativeSelectOption>
    <NativeSelectOption value="in-progress">In Progress</NativeSelectOption>
    <NativeSelectOption value="done">Done</NativeSelectOption>
    <NativeSelectOption value="cancelled">Cancelled</NativeSelectOption>
  </NativeSelect> },
  { title: "Groups", render: () => <NativeSelect id="native-select-groups">
    <NativeSelectOption value="">Select department</NativeSelectOption>
    <NativeSelectOptGroup label="Engineering">
      <NativeSelectOption value="frontend">Frontend</NativeSelectOption>
      <NativeSelectOption value="backend">Backend</NativeSelectOption>
      <NativeSelectOption value="devops">DevOps</NativeSelectOption>
    </NativeSelectOptGroup>
    <NativeSelectOptGroup label="Sales">
      <NativeSelectOption value="sales-rep">Sales Rep</NativeSelectOption>
      <NativeSelectOption value="account-manager">Account Manager</NativeSelectOption>
    </NativeSelectOptGroup>
  </NativeSelect> },
  { title: "Small / disabled / invalid", render: () => <>
    <NativeSelect size="sm"><NativeSelectOption value="">Small</NativeSelectOption><NativeSelectOption value="a">Apple</NativeSelectOption></NativeSelect>
    <NativeSelect disabled><NativeSelectOption value="">Disabled</NativeSelectOption><NativeSelectOption value="a">Apple</NativeSelectOption></NativeSelect>
    <NativeSelect aria-invalid="true"><NativeSelectOption value="">Select role</NativeSelectOption><NativeSelectOption value="admin">Admin</NativeSelectOption></NativeSelect>
  </> },
];
