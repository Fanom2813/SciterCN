import { Avatar, AvatarFallback } from "@/components/ui/avatar.js";
import { Badge } from "@/components/ui/badge.js";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";

// GitHub usernames displayed as contributor avatars (initials only: no network images).
const usernames = [
  "shadcn", "vercel", "nextjs", "tailwindlabs", "typescript-lang", "eslint", "prettier", "babel",
  "webpack", "rollup", "parcel", "vite", "react", "vue", "angular", "solid",
];

export function Contributors() {
  return <Card class="max-w-sm">
    <CardHeader>
      <CardTitle>Contributors <Badge variant="secondary">312</Badge></CardTitle>
    </CardHeader>
    <CardContent>
      <div class="flex flex-wrap gap-2">
        {usernames.map((username) => <Avatar key={username} class="grayscale">
          <AvatarFallback>{username.charAt(0)}</AvatarFallback>
        </Avatar>)}
      </div>
    </CardContent>
    <CardFooter>
      <a href="#" class="text-sm underline underline-offset-4">+ 810 contributors</a>
    </CardFooter>
  </Card>;
}
