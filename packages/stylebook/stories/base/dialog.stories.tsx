import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

const INVOICE = [
  { label: 'Customer', value: 'Acme Inc.' },
  { label: 'Plan', value: 'pro, yearly' },
  { label: 'Amount', value: '$250.00' },
  { label: 'Status', value: 'paid' },
];

// showCloseButton is a prop of the content, so the content is the component the controls edit
/** A window over the page that holds a task until it is closed. */
const meta = {
  title: 'Overlays/Dialog',
  component: DialogContent,
  args: { showCloseButton: true },
  render: args => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger>
      <DialogContent {...args}>
        <DialogHeader>
          <DialogTitle>Are you absolutely sure?</DialogTitle>
          <DialogDescription>
            This action cannot be undone. This will permanently delete your account and remove your
            data from our servers.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button onClick={() => {}}>Continue</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
} satisfies Meta<typeof DialogContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutCloseButton: Story = { args: { showCloseButton: false } };

// the footer draws its own Close button
export const FooterCloseButton: Story = {
  render: args => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>View invoice</DialogTrigger>
      <DialogContent {...args}>
        <DialogHeader>
          <DialogTitle>Invoice INV-1042</DialogTitle>
          <DialogDescription>Paid by bank transfer on 14 December.</DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          {INVOICE.map(row => [
            <dt key={`${row.label}-label`} className="text-muted-foreground">
              {row.label}
            </dt>,
            <dd key={row.label} className="font-mono text-xs">
              {row.value}
            </dd>,
          ])}
        </dl>
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  ),
};

export const HeaderOnly: Story = {
  render: args => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        What is an invoice number?
      </DialogTrigger>
      <DialogContent {...args}>
        <DialogHeader>
          <DialogTitle>Invoice number</DialogTitle>
          <DialogDescription>
            The name of one invoice, such as INV-1042. Quote it when you write to us about a
            payment. See <a href="https://example.com/docs/billing">the billing guide</a>.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  ),
};
