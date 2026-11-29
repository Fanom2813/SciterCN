import { Avatar, AvatarImage, AvatarFallback, AvatarBadge, AvatarGroup, AvatarGroupCount } from "../components/ui/avatar.js";
import { Icon } from "../lib/icons.js";

const av = (user, fb, props = {}) => <Avatar {...props}><AvatarImage src={`https://github.com/${user}.png`} alt={`@${user}`} /><AvatarFallback>{fb}</AvatarFallback></Avatar>;

export default [
  { title: "Demo", render: () => <div class="flex flex-row flex-wrap items-center gap-6 md:gap-12">
    {av("shadcn", "CN", { id: "ex-avatar" })}
    <Avatar><AvatarImage src="https://github.com/evilrabbit.png" alt="@evilrabbit" /><AvatarFallback>ER</AvatarFallback><AvatarBadge class="bg-green-600 dark:bg-green-800" /></Avatar>
    <AvatarGroup>{av("shadcn", "CN")}{av("maxleiter", "LR")}{av("evilrabbit", "ER")}<AvatarGroupCount>+3</AvatarGroupCount></AvatarGroup>
  </div> },
  { title: "Fallback (image fails to load)", render: () => <div class="flex items-center gap-4">
    <Avatar id="ex-avatar-broken"><AvatarImage src="https://github.com/this-user-does-not-exist-sciter-cn-zz.png" alt="broken" /><AvatarFallback>SC</AvatarFallback></Avatar>
    <Avatar><AvatarFallback>JD</AvatarFallback></Avatar>
  </div> },
  { title: "Size", render: () => <div class="flex flex-wrap items-center gap-2">{av("shadcn", "CN", { size: "sm" })}{av("shadcn", "CN")}{av("shadcn", "CN", { size: "lg" })}</div> },
  { title: "Badge with icon / group count icon", render: () => <div class="flex items-center gap-6">
    <Avatar><AvatarImage src="https://github.com/pranathip.png" alt="@pranathip" /><AvatarFallback>PP</AvatarFallback><AvatarBadge><Icon name="plus" /></AvatarBadge></Avatar>
    <AvatarGroup>{av("shadcn", "CN", { size: "lg" })}{av("maxleiter", "LR", { size: "lg" })}{av("evilrabbit", "ER", { size: "lg" })}<AvatarGroupCount><Icon name="plus" /></AvatarGroupCount></AvatarGroup>
  </div> },
];
