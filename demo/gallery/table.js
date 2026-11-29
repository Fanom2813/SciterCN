import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption } from "../components/ui/table.js";

const invoices = [
  ["INV001", "Paid", "$250.00", "Credit Card"], ["INV002", "Pending", "$150.00", "PayPal"], ["INV003", "Unpaid", "$350.00", "Bank Transfer"],
  ["INV004", "Paid", "$450.00", "Credit Card"], ["INV005", "Paid", "$550.00", "PayPal"], ["INV006", "Pending", "$200.00", "Bank Transfer"],
  ["INV007", "Unpaid", "$300.00", "Credit Card"],
];

export default [
  { title: "Demo", render: () => <div class="w-[*]"><Table>
    <TableCaption>A list of your recent invoices.</TableCaption>
    <TableHeader><TableRow>
      <TableHead class="w-[100px]">Invoice</TableHead><TableHead>Status</TableHead><TableHead>Method</TableHead><TableHead class="text-right">Amount</TableHead>
    </TableRow></TableHeader>
    <TableBody>{invoices.map(([inv, status, total, method]) => <TableRow>
      <TableCell class="font-medium">{inv}</TableCell><TableCell>{status}</TableCell><TableCell>{method}</TableCell><TableCell class="text-right">{total}</TableCell>
    </TableRow>)}</TableBody>
    <TableFooter><TableRow><TableCell colspan="3">Total</TableCell><TableCell class="text-right">$2,500.00</TableCell></TableRow></TableFooter>
  </Table></div> },
];
