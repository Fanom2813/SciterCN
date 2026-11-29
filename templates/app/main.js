// Your app. Components live in components/ui (added with `sciter-cn add <name>`), styled with
// Tailwind classes compiled by SciterWind (`sciter-cn build`, or `sciter-cn build -w` while editing).
import { Button } from "./components/ui/button.js";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "./components/ui/card.js";
import { Icon } from "./lib/icons.js";
import { followSystemTheme, setDark, isDark } from "./lib/theme.js";

followSystemTheme();

function App() {
  return <main class="flex min-h-screen items-center justify-center bg-background p-6">
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle>{{name}}</CardTitle>
        <CardDescription>A Sciter app with SciterCN components.</CardDescription>
      </CardHeader>
      <CardContent class="text-sm text-muted-foreground">
        Edit <code class="font-mono">main.js</code>, then run <code class="font-mono">sciter-cn add dialog</code> to add more components.
      </CardContent>
      <CardFooter class="gap-2">
        <Button onClick={() => setDark(!isDark())}><Icon name="moon" /> Toggle theme</Button>
        <Button variant="outline">Docs</Button>
      </CardFooter>
    </Card>
  </main>;
}

document.body.content(<App />);
