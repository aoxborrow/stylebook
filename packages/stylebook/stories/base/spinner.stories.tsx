import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

/** A turning icon that shows something is loading. */
const meta = {
  title: 'Feedback/Spinner',
  component: Spinner,
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// its size and color are the text's, set with a class
export const Sizes: Story = {
  render: args => (
    <div className="flex items-center gap-4">
      <Spinner {...args} className="size-3" />
      <Spinner {...args} />
      <Spinner {...args} className="size-6" />
      <Spinner {...args} className="size-8 text-primary" />
    </div>
  ),
};

export const InButton: Story = {
  render: args => (
    <Button disabled>
      <Spinner {...args} data-icon="inline-start" />
      Loading
    </Button>
  ),
};

export const WithText: Story = {
  render: args => (
    <p className="flex items-center gap-2 text-sm text-muted-foreground">
      <Spinner {...args} />
      Syncing 12 files
    </p>
  ),
};
