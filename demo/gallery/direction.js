import { DirectionProvider } from "../components/ui/direction.js";
import { Button } from "../components/ui/button.js";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "../components/ui/card.js";
import { Input } from "../components/ui/input.js";
import { Icon } from "../lib/icons.js";

const card = (title, desc, cta) => <Card class="w-80">
  <CardHeader><CardTitle>{title}</CardTitle><CardDescription>{desc}</CardDescription></CardHeader>
  <CardContent class="flex flex-col gap-3"><Input placeholder="name@example.com" />
    <div class="flex items-center gap-2"><Icon name="chevron-right" class="cn-rtl-flip rtl:rotate-180" /><span>1</span><span>2</span><span>3</span></div></CardContent>
  <CardFooter class="flex gap-2"><Button>{cta}</Button><Button variant="outline" size="icon"><Icon name="x" /></Button></CardFooter>
</Card>;

export default [
  { title: "RTL", render: () => <DirectionProvider direction="rtl">{card("تسجيل الدخول", "أدخل بريدك الإلكتروني أدناه لتسجيل الدخول إلى حسابك", "تسجيل الدخول")}</DirectionProvider> },
  { title: "LTR", render: () => <DirectionProvider direction="ltr">{card("Login", "Enter your email below to login to your account", "Login")}</DirectionProvider> },
];
