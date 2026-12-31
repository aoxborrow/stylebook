import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { InfoIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;
const ALIGNS = ['start', 'center', 'end'] as const;

// side and align are props of the content, so the content is the component the controls edit
/** A short label that appears on hover or focus. */
const meta = {
  title: 'Overlays/Tooltip',
  component: TooltipContent,
  args: { side: 'top', align: 'center', children: 'Add to library' },
  argTypes: {
    side: { control: 'select', options: SIDES },
    align: { control: 'select', options: ALIGNS },
  },
  render: args => (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" />}>Hover</TooltipTrigger>
      <TooltipContent {...args} />
    </Tooltip>
  ),
} satisfies Meta<typeof TooltipContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// one tooltip on each side of its trigger
export const Sides: Story = {
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      {SIDES.map(side => (
        <Tooltip key={side}>
          <TooltipTrigger render={<Button variant="outline" />}>{side}</TooltipTrigger>
          <TooltipContent {...args} side={side}>
            Opens on the {side}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  ),
};

export const Alignments: Story = {
  args: { side: 'bottom' },
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      {ALIGNS.map(align => (
        <Tooltip key={align}>
          <TooltipTrigger render={<Button variant="outline" />}>
            Aligned to the {align}
          </TooltipTrigger>
          <TooltipContent {...args} align={align}>
            {align}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  ),
};

export const OnAnIcon: Story = {
  render: args => (
    <Tooltip>
      <TooltipTrigger render={<Button variant="ghost" size="icon" aria-label="About this field" />}>
        <InfoIcon />
      </TooltipTrigger>
      <TooltipContent {...args}>Shown on your profile</TooltipContent>
    </Tooltip>
  ),
};

// a trigger that is not a button: the text itself, with a dotted underline
export const OnText: Story = {
  render: args => (
    <Tooltip>
      <TooltipTrigger
        render={
          <span className="cursor-help text-sm underline decoration-dotted underline-offset-4" />
        }
      >
        3 days ago
      </TooltipTrigger>
      <TooltipContent {...args}>Saturday, 26 December at 9:41 AM</TooltipContent>
    </Tooltip>
  ),
};

// long text wraps at the tooltip’s widest
export const LongText: Story = {
  args: {
    children:
      'Members can view and comment on every file in this project. Only an owner can invite people, change the plan or delete the project for good.',
  },
};

// a disabled tooltip never opens
export const Disabled: Story = {
  render: args => (
    <Tooltip disabled>
      <TooltipTrigger render={<Button variant="outline" />}>No tooltip</TooltipTrigger>
      <TooltipContent {...args} />
    </Tooltip>
  ),
};
