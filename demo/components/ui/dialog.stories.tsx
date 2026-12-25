import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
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

const FINDING = [
  { label: 'Site', value: 'example.com' },
  { label: 'Severity', value: 'high' },
  { label: 'Request', value: 'GET /site-backup.zip' },
  { label: 'Response', value: '200' },
];

// showCloseButton is a prop of the content, so the content is the component the controls edit
const meta = {
  title: 'Overlays/Dialog',
  component: DialogContent,
  args: { showCloseButton: true },
  render: args => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Add a site</DialogTrigger>
      <DialogContent {...args}>
        <DialogHeader>
          <DialogTitle>You’re using every site on your plan</DialogTitle>
          <DialogDescription>
            Your plan includes 3 sites. Remove one or move to a larger plan to scan example.com.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button onClick={() => {}}>See plans</Button>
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
      <DialogTrigger render={<Button variant="outline" />}>View finding</DialogTrigger>
      <DialogContent {...args}>
        <DialogHeader>
          <DialogTitle>Exposed backup file</DialogTitle>
          <DialogDescription>As proven by the scan on 14 December.</DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          {FINDING.map(row => [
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
      <DialogTrigger render={<Button variant="outline" />}>What is a CVE?</DialogTrigger>
      <DialogContent {...args}>
        <DialogHeader>
          <DialogTitle>CVE identifier</DialogTitle>
          <DialogDescription>
            The public name of a known flaw, such as CVE-2026-1234. A finding lists each one that
            applies to it. See <a href="https://www.cve.org/">cve.org</a>.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  ),
};
