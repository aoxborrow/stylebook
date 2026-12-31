import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const INVOICES = [
  { invoice: 'INV001', status: 'Paid', customer: 'ken99@example.com', amount: '$250.00' },
  { invoice: 'INV002', status: 'Pending', customer: 'abe45@example.com', amount: '$150.00' },
  { invoice: 'INV003', status: 'Unpaid', customer: 'monserrat44@example.com', amount: '$350.00' },
  { invoice: 'INV004', status: 'Paid', customer: 'silas22@example.com', amount: '$450.00' },
  { invoice: 'INV005', status: 'Paid', customer: 'carmella@example.com', amount: '$550.00' },
];

// the sum of the amounts above
const TOTAL = '$1,750.00';

const head = (
  <TableHeader>
    <TableRow>
      <TableHead>Invoice</TableHead>
      <TableHead>Status</TableHead>
      <TableHead>Customer</TableHead>
      <TableHead className="text-right">Amount</TableHead>
    </TableRow>
  </TableHeader>
);

const rows = (selected?: string) =>
  INVOICES.map(invoice => (
    <TableRow
      key={invoice.invoice}
      data-state={invoice.invoice === selected ? 'selected' : undefined}
    >
      <TableCell className="font-medium">{invoice.invoice}</TableCell>
      <TableCell>{invoice.status}</TableCell>
      <TableCell className="font-mono text-xs">{invoice.customer}</TableCell>
      <TableCell className="text-right tabular-nums">{invoice.amount}</TableCell>
    </TableRow>
  ));

/** Rows and columns of data under headers. */
const meta = {
  title: 'Data display/Table',
  component: Table,
  parameters: { layout: 'padded' },
  render: args => (
    <Table {...args}>
      {head}
      <TableBody>{rows()}</TableBody>
    </Table>
  ),
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithCaption: Story = {
  render: args => (
    <Table {...args}>
      <TableCaption>A list of your recent invoices.</TableCaption>
      {head}
      <TableBody>{rows()}</TableBody>
    </Table>
  ),
};

export const WithFooter: Story = {
  render: args => (
    <Table {...args}>
      {head}
      <TableBody>{rows()}</TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className="text-right tabular-nums">{TOTAL}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};

// a row marked data-state="selected" keeps the fill a hovered row gets
export const SelectedRow: Story = {
  render: args => (
    <Table {...args}>
      {head}
      <TableBody>{rows('INV003')}</TableBody>
    </Table>
  ),
};

export const NoRows: Story = {
  render: args => (
    <Table {...args}>
      {head}
      <TableBody>
        <TableRow>
          <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
            No invoices yet
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};

// a table wider than its container scrolls sideways inside it
export const Overflowing: Story = {
  render: args => (
    <div className="w-72">
      <Table {...args}>
        {head}
        <TableBody>{rows()}</TableBody>
      </Table>
    </div>
  ),
};
