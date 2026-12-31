import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Separator } from '@/components/ui/separator';

const ORIENTATIONS = ['horizontal', 'vertical'] as const;

// the stock separator takes its thickness from data-horizontal: and data-vertical: classes,
// which this demo does not define, so a caller sets it without the variant (as these stories do)
const THICKNESS = { horizontal: 'h-px w-full', vertical: 'w-px self-stretch' };

/** A thin line that divides content. */
const meta = {
  title: 'Layout/Separator',
  component: Separator,
  args: { orientation: 'horizontal' },
  argTypes: {
    orientation: { control: 'select', options: ORIENTATIONS },
  },
  render: ({ orientation = 'horizontal', ...args }) => (
    <div className="flex h-10 w-64 items-center justify-center">
      <Separator {...args} orientation={orientation} className={THICKNESS[orientation]} />
    </div>
  ),
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Vertical: Story = { args: { orientation: 'vertical' } };

export const BetweenBlocks: Story = {
  render: args => (
    <div className="flex w-64 flex-col gap-3 text-sm">
      <span>Quarterly report</span>
      <Separator {...args} orientation="horizontal" className={THICKNESS.horizontal} />
      <span className="text-muted-foreground">Last edited on 14 December</span>
    </div>
  ),
};

export const BetweenInlineItems: Story = {
  render: args => (
    <div className="flex h-5 items-center gap-3 text-sm">
      <span>Blog</span>
      <Separator {...args} orientation="vertical" className={THICKNESS.vertical} />
      <span>Docs</span>
      <Separator {...args} orientation="vertical" className={THICKNESS.vertical} />
      <span>Source</span>
    </div>
  ),
};

// another color or weight by class
export const Styled: Story = {
  render: args => (
    <div className="flex w-64 flex-col gap-4">
      <Separator {...args} orientation="horizontal" className="h-px w-full bg-foreground/40" />
      <Separator {...args} orientation="horizontal" className="h-0.5 w-full" />
    </div>
  ),
};
