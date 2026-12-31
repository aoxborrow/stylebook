import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Skeleton } from '@/components/ui/skeleton';

/** A gray placeholder in the shape of content that is still loading. */
const meta = {
  title: 'Feedback/Skeleton',
  component: Skeleton,
  args: { className: 'h-4 w-48' },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// lines of text, the last one short
export const Text: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-2">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  ),
};

export const Circle: Story = { args: { className: 'size-10 rounded-full' } };

export const Block: Story = { args: { className: 'h-32 w-80 rounded-lg' } };

// a row with an icon, a title and a line under it
export const Row: Story = {
  render: () => (
    <div className="flex w-80 items-center gap-3">
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  ),
};

// the rows of a table while its data loads
export const TableRows: Story = {
  render: () => (
    <div className="flex w-96 flex-col gap-3">
      {['w-24', 'w-32', 'w-20', 'w-28'].map((width, index) => (
        <div key={index} className="flex items-center gap-4">
          <Skeleton className="h-4 w-10" />
          <Skeleton className={`h-4 ${width}`} />
          <Skeleton className="ml-auto h-4 w-12" />
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-3">
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-9 w-full" />
    </div>
  ),
};
