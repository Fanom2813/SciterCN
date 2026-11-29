import { Badge } from "@/components/ui/badge.js";
import { Button } from "@/components/ui/button.js";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.js";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.js";

const INVOICE_ITEMS = [
  { item: "Design System License", qty: 1, unitPrice: 499 },
  { item: "Priority Support", qty: 12, unitPrice: 99 },
  { item: "Custom Components", qty: 3, unitPrice: 250 },
];

const subtotal = INVOICE_ITEMS.reduce((sum, row) => sum + row.qty * row.unitPrice, 0);
const tax = 0;
const totalDue = subtotal + tax;

// The Item head takes the free width (w-[*]): Sciter's auto table layout (with the colspan rows) left it too narrow.
// Intl.NumberFormat is not available in QuickJS: format USD by hand.
function formatCurrency(value) {
  const [int, dec] = value.toFixed(2).split(".");
  return "$" + int.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "." + dec;
}

export function Invoice() {
  return <Card>
    <CardHeader>
      <CardTitle>Invoice #INV-2847</CardTitle>
      <CardDescription>Due March 30, 2026</CardDescription>
      <CardAction><Badge variant="secondary">Pending</Badge></CardAction>
    </CardHeader>
    <CardContent>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead class="w-[*]">Item</TableHead>
            <TableHead class="text-right">Qty</TableHead>
            <TableHead class="text-right">Rate</TableHead>
            <TableHead class="text-right">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {INVOICE_ITEMS.map((row) => <TableRow key={row.item}>
            <TableCell>{row.item}</TableCell>
            <TableCell class="text-right tabular-nums">{row.qty}</TableCell>
            <TableCell class="text-right tabular-nums">{formatCurrency(row.unitPrice)}</TableCell>
            <TableCell class="text-right tabular-nums">{formatCurrency(row.qty * row.unitPrice)}</TableCell>
          </TableRow>)}
          <TableRow>
            <TableCell colspan={3} class="text-right">Subtotal</TableCell>
            <TableCell class="text-right tabular-nums">{formatCurrency(subtotal)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell colspan={3} class="text-right">Tax</TableCell>
            <TableCell class="text-right tabular-nums">$0.00</TableCell>
          </TableRow>
          <TableRow>
            <TableCell colspan={3} class="text-right">Total Due</TableCell>
            <TableCell class="text-right tabular-nums">{formatCurrency(totalDue)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </CardContent>
    <CardFooter>
      <Button variant="outline" size="sm">Download PDF</Button>
      <Button size="sm" class="ml-auto">Pay Now</Button>
    </CardFooter>
  </Card>;
}
