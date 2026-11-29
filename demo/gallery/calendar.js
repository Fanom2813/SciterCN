import { Calendar } from "../components/ui/calendar.js";
import { Card, CardContent } from "../components/ui/card.js";
import { Button } from "../components/ui/button.js";
import { Popover, PopoverTrigger, PopoverContent } from "../components/ui/popover.js";
import { Icon } from "../lib/icons.js";

const Y = new Date().getFullYear(), M = new Date().getMonth();
const inCard = (cal) => <Card class="mx-auto w-fit p-0"><CardContent class="p-0">{cal}</CardContent></Card>;
const bookedDates = Array.from({ length: 12 }, (_, i) => new Date(Y, 1, 12 + i));

class DatePicker extends Element {
  date = undefined;
  render() {
    const label = this.date ? this.date.toDateString() : "Pick a date";
    return <Popover>
      <PopoverTrigger><Button id="calendar-picker" variant="outline" class="w-[240px] justify-start px-2.5 font-normal"><Icon name="calendar" data-icon="inline-start" />{label}</Button></PopoverTrigger>
      <PopoverContent class="w-auto p-0" align="start"><Calendar mode="single" selected={this.date} onSelect={(d) => { this.date = d; this.componentUpdate(); }} /></PopoverContent>
    </Popover>;
  }
}

export default [
  { title: "Single", render: () => inCard(<Calendar id="calendar-single" mode="single" defaultSelected={new Date(Y, M, 12)} captionLayout="dropdown" />) },
  { title: "Multiple", render: () => inCard(<Calendar id="calendar-multiple" mode="multiple" />) },
  { title: "Week Numbers", render: () => inCard(<Calendar mode="single" showWeekNumber defaultSelected={new Date(Y, 1, 3)} defaultMonth={new Date(Y, 1, 3)} />) },
  { title: "Booked Dates", render: () => inCard(<Calendar mode="single" defaultMonth={new Date(Y, 1, 3)} defaultSelected={new Date(Y, 1, 3)} disabled={bookedDates}
    modifiers={{ booked: bookedDates }} modifiersClassNames={{ booked: "[&>button]:line-through opacity-100" }} />) },
  { title: "Range", render: () => inCard(<Calendar id="calendar-range" mode="range" defaultMonth={new Date(Y, 0, 12)} defaultSelected={{ from: new Date(Y, 0, 12), to: new Date(Y, 1, 11) }}
    numberOfMonths={2} disabled={(date) => date > new Date() || date < new Date(1900, 0, 1)} />) },
  { title: "Range Multiple Months (Monday first, fixed weeks)", render: () => inCard(<Calendar mode="range" defaultMonth={new Date(Y, 3, 12)}
    defaultSelected={{ from: new Date(Y, 3, 12), to: new Date(Y, 4, 3) }} numberOfMonths={3} weekStartsOn={1} fixedWeeks />) },
  { title: "Month and Year Selector", render: () => inCard(<Calendar mode="single" captionLayout="dropdown" startMonth={new Date(1990, 0)} endMonth={new Date(Y + 5, 11)} />) },
  { title: "Custom Days", render: () => inCard(<Calendar mode="single" class="[--cell-size:--spacing(11)] md:[--cell-size:--spacing(12)]"
    formatters={{ formatDay: (d) => [String(d.getDate()), <span>{d.getDay() === 0 || d.getDay() === 6 ? "$120" : "$100"}</span>] }} />) },
  { title: "In Popover", render: () => <DatePicker /> },
];
