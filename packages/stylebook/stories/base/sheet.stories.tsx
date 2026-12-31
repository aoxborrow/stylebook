import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;

// side and showCloseButton are props of the content, so the content is the component the
// controls edit
/** A panel that slides in from an edge of the screen, over the page. */
const meta = {
  title: 'Overlays/Sheet',
  component: SheetContent,
  args: { side: 'right', showCloseButton: true },
  argTypes: {
    side: { control: 'inline-radio', options: SIDES },
  },
  render: args => (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Edit profile</SheetTrigger>
      <SheetContent {...args}>
        <SheetHeader>
          <SheetTitle>Edit profile</SheetTitle>
          <SheetDescription>
            Make changes to your profile here. Click save when you're done.
          </SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <Button onClick={() => {}}>Save</Button>
          <SheetClose render={<Button variant="outline" />}>Cancel</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
} satisfies Meta<typeof SheetContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Left: Story = { args: { side: 'left' } };

export const Top: Story = { args: { side: 'top' } };

export const Bottom: Story = { args: { side: 'bottom' } };

export const WithoutCloseButton: Story = { args: { showCloseButton: false } };
