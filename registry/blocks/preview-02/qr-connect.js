import { Button } from "@/components/ui/button.js";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";

// react-qr-code is replaced by a deterministic 25×25 module pattern drawn as SVG rects
// (finder squares in three corners, pseudo-random data modules). It is decorative, not scannable.
const N = 25;
function qrModules() {
  const rects = [];
  let s = 4829;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const inFinder = (x, y) => (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
  const finder = (ox, oy) => {
    rects.push(<rect x={ox} y={oy} width="7" height="7" />);
    rects.push(<rect x={ox + 1} y={oy + 1} width="5" height="5" style="fill: #fff" />);
    rects.push(<rect x={ox + 2} y={oy + 2} width="3" height="3" />);
  };
  finder(0, 0); finder(N - 7, 0); finder(0, N - 7);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (inFinder(x, y)) continue;
    if (rnd() < 0.5) rects.push(<rect x={x} y={y} width="1" height="1" />);
  }
  return rects;
}
const MODULES = qrModules();

export function QrConnect() {
  return <Card>
    <CardContent class="flex justify-center pt-6">
      <div class="rounded-xl border bg-white p-4">
        <svg viewBox={`0 0 ${N} ${N}`} width="160" height="160" style="fill: #000">{MODULES}</svg>
      </div>
    </CardContent>
    <CardHeader class="text-center">
      <CardTitle>Scan to connect your mobile device</CardTitle>
      <CardDescription>Open the Ledger mobile app and scan this code to link your device.</CardDescription>
    </CardHeader>
    <CardFooter>
      <Button variant="secondary" class="w-full">Got it</Button>
    </CardFooter>
  </Card>;
}
