import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from "../components/ui/breadcrumb.js";
import { Icon } from "../lib/icons.js";

export default [
  { title: "Demo", render: () => <Breadcrumb><BreadcrumbList>
    <BreadcrumbItem><BreadcrumbLink href="#" id="ex-bc-home">Home</BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbLink href="#">Components</BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
  </BreadcrumbList></Breadcrumb> },
  { title: "Custom separator", render: () => <Breadcrumb><BreadcrumbList>
    <BreadcrumbItem><BreadcrumbLink asChild><a href="#">Home</a></BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator><Icon name="dot" /></BreadcrumbSeparator>
    <BreadcrumbItem><BreadcrumbLink asChild><a href="#">Components</a></BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator><Icon name="dot" /></BreadcrumbSeparator>
    <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
  </BreadcrumbList></Breadcrumb> },
];
