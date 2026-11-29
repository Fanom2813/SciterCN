import { Progress, ProgressLabel, ProgressValue } from "../components/ui/progress.js";
import { Button } from "../components/ui/button.js";

class ProgressDemo extends Element {
  value = 13;
  componentDidMount() { this.timer(500, () => { this.value = 66; this.componentUpdate(); }); }
  render() { return <div class="w-full"><Progress value={this.value} class="w-[60%]" id="ex-progress" /></div>; }
}

class ProgressControlled extends Element {
  value = 50;
  render() {
    return <div class="flex w-full max-w-sm flex-col gap-4">
      <Progress value={this.value}><ProgressLabel>Volume</ProgressLabel><ProgressValue /></Progress>
      <div class="flex gap-2">
        <Button size="sm" variant="outline" id="ex-progress-dec">-10</Button>
        <Button size="sm" variant="outline" id="ex-progress-inc">+10</Button>
      </div>
    </div>;
  }
  ["on click at #ex-progress-dec"]() { this.value = Math.max(0, this.value - 10); this.componentUpdate(); }
  ["on click at #ex-progress-inc"]() { this.value = Math.min(100, this.value + 10); this.componentUpdate(); }
}

export default [
  { title: "Demo", render: () => <ProgressDemo /> },
  { title: "Label", render: () => <Progress value={56} class="w-full max-w-sm"><ProgressLabel>Upload progress</ProgressLabel><ProgressValue /></Progress> },
  { title: "Controlled", render: () => <ProgressControlled /> },
];
