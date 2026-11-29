import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "../components/ui/carousel.js";
import { Card, CardContent } from "../components/ui/card.js";

// Sciter has no aspect-*: a square is height: width(100%).
const slide = (i, text = "text-4xl") => <div class="p-1"><Card><CardContent class="flex items-center justify-center p-6" style="height: width(100%)"><span class={cn(text)}>{i + 1}</span></CardContent></Card></div>;
const cn = (t) => t + " font-semibold";
const five = (cls, text) => Array.from({ length: 5 }, (_, i) => <CarouselItem class={cls}>{slide(i, text)}</CarouselItem>);

class ApiDemo extends Element {
  current = 0; count = 0;
  render() {
    return <div class="mx-auto flex w-full max-w-xs flex-col gap-2">
      <Carousel id="carousel-api" class="w-full max-w-xs" setApi={(api) => {
        const sync = () => { this.current = api.selectedScrollSnap() + 1; this.count = api.scrollSnapList().length; this.componentUpdate(); };
        sync(); api.on("select", sync).on("reInit", sync);
      }}>
        <CarouselContent>{five("", "text-4xl")}</CarouselContent>
        <CarouselPrevious id="carousel-api-prev" /><CarouselNext id="carousel-api-next" />
      </Carousel>
      <div class="py-2 text-center text-sm text-muted-foreground" id="carousel-api-status">Slide {this.current} of {this.count}</div>
    </div>;
  }
}

export default [
  { title: "Basic", render: () => <div class="w-full px-14"><Carousel id="carousel-basic" class="mx-auto max-w-xs sm:max-w-sm">
    <CarouselContent>{five("", "text-4xl")}</CarouselContent>
    <CarouselPrevious id="carousel-basic-prev" class="hidden sm:inline-flex" /><CarouselNext id="carousel-basic-next" class="hidden sm:inline-flex" />
  </Carousel></div> },
  { title: "Multiple", render: () => <div class="w-full px-14"><Carousel class="mx-auto max-w-xs sm:max-w-sm" opts={{ align: "start" }}>
    <CarouselContent>{five("sm:basis-1/2 lg:basis-1/3", "text-3xl")}</CarouselContent>
    <CarouselPrevious class="hidden sm:inline-flex" /><CarouselNext id="carousel-multi-next" class="hidden sm:inline-flex" />
  </Carousel></div> },
  { title: "With Gap", render: () => <div class="w-full px-14"><Carousel class="mx-auto max-w-xs sm:max-w-sm">
    <CarouselContent class="-ml-1">{five("pl-1 md:basis-1/2", "text-2xl")}</CarouselContent>
    <CarouselPrevious class="hidden sm:inline-flex" /><CarouselNext class="hidden sm:inline-flex" />
  </Carousel></div> },
  { title: "Vertical", render: () => <div class="w-full py-14"><Carousel id="carousel-vertical" orientation="vertical" opts={{ align: "start" }} class="mx-auto w-full max-w-xs">
    <CarouselContent class="-mt-1 h-[200px]">{Array.from({ length: 5 }, (_, i) => <CarouselItem class="pt-1 md:basis-1/2"><div class="p-1"><Card><CardContent class="flex items-center justify-center p-6"><span class="text-3xl font-semibold">{i + 1}</span></CardContent></Card></div></CarouselItem>)}</CarouselContent>
    <CarouselPrevious /><CarouselNext id="carousel-vertical-next" />
  </Carousel></div> },
  { title: "API", render: () => <div class="w-full px-14"><ApiDemo /></div> },
  { title: "Loop", render: () => <div class="w-full px-14"><Carousel class="mx-auto max-w-xs" opts={{ loop: true }}>
    <CarouselContent>{five("", "text-4xl")}</CarouselContent><CarouselPrevious /><CarouselNext id="carousel-loop-next" />
  </Carousel></div> },
];
