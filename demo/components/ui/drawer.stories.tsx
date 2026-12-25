import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';

// the edge a drawer leaves by is the edge it sits on
const DIRECTIONS = ['up', 'right', 'down', 'left'] as const;

const CHECKS = [
  'TLS certificate',
  'Security headers',
  'Open ports',
  'Exposed files',
  'Login limit',
  'File upload',
  'Admin pages',
  'Cookies',
  'Known flaws',
  'Email records',
  'Redirects',
  'Forms',
];

// the first stop shows the top of the drawer, and the second (1) all of it
const SNAP_POINTS = ['16rem', 1];

const header = (
  <DrawerHeader>
    <DrawerTitle>Scan example.com</DrawerTitle>
    <DrawerDescription>A pentest takes up to 4 hours of agent time.</DrawerDescription>
  </DrawerHeader>
);

const footer = (
  <DrawerFooter>
    <Button onClick={() => {}}>Start scan</Button>
    <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
  </DrawerFooter>
);

const checks = (
  <ul className="flex-1 overflow-y-auto p-4">
    {CHECKS.map(check => (
      <li key={check} className="border-b py-2 last:border-b-0">
        {check}
      </li>
    ))}
  </ul>
);

const meta = {
  title: 'Overlays/Drawer',
  component: Drawer,
  args: { swipeDirection: 'down', showSwipeHandle: false, modal: true },
  argTypes: {
    swipeDirection: { control: 'inline-radio', options: DIRECTIONS },
  },
  render: args => (
    <Drawer {...args}>
      <DrawerTrigger render={<Button variant="outline" />}>Scan now</DrawerTrigger>
      <DrawerContent>
        {header}
        {footer}
      </DrawerContent>
    </Drawer>
  ),
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Top: Story = { args: { swipeDirection: 'up' } };

export const Right: Story = { args: { swipeDirection: 'right' } };

export const Left: Story = { args: { swipeDirection: 'left' } };

// a bar on the edge the drawer is dragged from
export const SwipeHandle: Story = { args: { showSwipeHandle: true } };

// a body that scrolls between the header and the footer
export const Scrollable: Story = {
  render: args => (
    <Drawer {...args}>
      <DrawerTrigger render={<Button variant="outline" />}>See the checks</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Checks</DrawerTitle>
          <DrawerDescription>What a weekly scan looks at.</DrawerDescription>
        </DrawerHeader>
        {checks}
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

// the drawer opens part of the way, and a drag takes it to its full height
export const SnapPoints: Story = {
  args: { snapPoints: SNAP_POINTS, showSwipeHandle: true },
  render: args => (
    <Drawer {...args}>
      <DrawerTrigger render={<Button variant="outline" />}>See the checks</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Checks</DrawerTitle>
          <DrawerDescription>Drag up to see them all.</DrawerDescription>
        </DrawerHeader>
        {checks}
      </DrawerContent>
    </Drawer>
  ),
};

// no backdrop, and the page behind stays in use: a press outside does not close it
export const NonModal: Story = {
  args: { modal: false, disablePointerDismissal: true, swipeDirection: 'right' },
  render: args => (
    <Drawer {...args}>
      <DrawerTrigger render={<Button variant="outline" />}>Scan progress</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Scanning example.com</DrawerTitle>
          <DrawerDescription>7 of 12 checks finished.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

// a drawer opened from a drawer: the first stays behind, scaled down
export const Nested: Story = {
  render: args => (
    <Drawer {...args}>
      <DrawerTrigger render={<Button variant="outline" />}>Remove site</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Remove example.com</DrawerTitle>
          <DrawerDescription>Its scans stop, and its reports are kept.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <Drawer {...args}>
            <DrawerTrigger render={<Button variant="destructive" />}>Remove</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Delete its reports too?</DrawerTitle>
                <DrawerDescription>A deleted report can’t be brought back.</DrawerDescription>
              </DrawerHeader>
              <DrawerFooter>
                <Button variant="destructive" onClick={() => {}}>
                  Delete reports
                </Button>
                <DrawerClose render={<Button variant="outline" />}>Keep reports</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
          <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};
