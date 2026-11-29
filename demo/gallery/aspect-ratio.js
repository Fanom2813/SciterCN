import { AspectRatio } from "../components/ui/aspect-ratio.js";

const photo = <img src="https://avatar.vercel.sh/shadcn1" alt="Photo" class="absolute inset-0 size-full rounded-lg object-cover" />;

export default [
  { title: "Demo (16 / 9)", render: () => <AspectRatio ratio={16 / 9} class="w-full max-w-sm rounded-lg bg-muted" id="ex-aspect">{photo}</AspectRatio> },
  { title: "Square (1 / 1)", render: () => <AspectRatio ratio={1 / 1} class="w-full max-w-[12rem] rounded-lg bg-muted" id="ex-aspect-square">{photo}</AspectRatio> },
  { title: "Portrait (9 / 16)", render: () => <AspectRatio ratio="9/16" class="w-full max-w-[10rem] rounded-lg bg-muted" id="ex-aspect-portrait">{photo}</AspectRatio> },
];
