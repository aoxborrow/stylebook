import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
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

const MEMBERS = [
  'Olivia Martin',
  'Jackson Lee',
  'Isabella Nguyen',
  'William Kim',
  'Sofia Davis',
  'Liam Johnson',
  'Emma Brown',
  'Noah Williams',
  'Ava Jones',
  'Lucas Garcia',
  'Mia Miller',
  'Ethan Wilson',
];

// the first stop shows the top of the drawer, and the second (1) all of it
const SNAP_POINTS = ['16rem', 1];

const header = (
  <DrawerHeader>
    <DrawerTitle>Are you absolutely sure?</DrawerTitle>
    <DrawerDescription>This action cannot be undone.</DrawerDescription>
  </DrawerHeader>
);

const footer = (
  <DrawerFooter>
    <Button onClick={() => {}}>Submit</Button>
    <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
  </DrawerFooter>
);

const members = (
  <ul className="flex-1 overflow-y-auto p-4">
    {MEMBERS.map(member => (
      <li key={member} className="border-b py-2 last:border-b-0">
        {member}
      </li>
    ))}
  </ul>
);

/** A panel that slides in from an edge of the screen, made for touch. */
const meta = {
  title: 'Overlays/Drawer',
  component: Drawer,
  args: { swipeDirection: 'down', showSwipeHandle: false, modal: true },
  argTypes: {
    swipeDirection: { control: 'inline-radio', options: DIRECTIONS },
  },
  render: args => (
    <Drawer {...args}>
      <DrawerTrigger render={<Button variant="outline" />}>Open</DrawerTrigger>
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
      <DrawerTrigger render={<Button variant="outline" />}>See the team</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Team</DrawerTitle>
          <DrawerDescription>Everyone who can open this project.</DrawerDescription>
        </DrawerHeader>
        {members}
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
      <DrawerTrigger render={<Button variant="outline" />}>See the team</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Team</DrawerTitle>
          <DrawerDescription>Drag up to see them all.</DrawerDescription>
        </DrawerHeader>
        {members}
      </DrawerContent>
    </Drawer>
  ),
};

// no backdrop, and the page behind stays in use: a press outside does not close it
export const NonModal: Story = {
  args: { modal: false, disablePointerDismissal: true, swipeDirection: 'right' },
  render: args => (
    <Drawer {...args}>
      <DrawerTrigger render={<Button variant="outline" />}>Upload progress</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Uploading photos.zip</DrawerTitle>
          <DrawerDescription>7 of 12 files finished.</DrawerDescription>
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
      <DrawerTrigger render={<Button variant="outline" />}>Remove project</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Remove Website redesign</DrawerTitle>
          <DrawerDescription>Its members lose access, and its files are kept.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <Drawer {...args}>
            <DrawerTrigger render={<Button variant="destructive" />}>Remove</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Delete its files too?</DrawerTitle>
                <DrawerDescription>A deleted file can’t be brought back.</DrawerDescription>
              </DrawerHeader>
              <DrawerFooter>
                <Button variant="destructive" onClick={() => {}}>
                  Delete files
                </Button>
                <DrawerClose render={<Button variant="outline" />}>Keep files</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
          <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};
