import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { InfoIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;
const ALIGNS = ['start', 'center', 'end'] as const;

// side and align are props of the content, so the content is the component the controls edit
const meta = {
  title: 'Overlays/Tooltip',
  component: TooltipContent,
  args: { side: 'top', align: 'center', children: 'A finding to fix this week' },
  argTypes: {
    side: { control: 'select', options: SIDES },
    align: { control: 'select', options: ALIGNS },
  },
  render: args => (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" />}>High</TooltipTrigger>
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
      <TooltipTrigger render={<Button variant="ghost" size="icon" aria-label="About this label" />}>
        <InfoIcon />
      </TooltipTrigger>
      <TooltipContent {...args}>Proven by the agent</TooltipContent>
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
        203.0.113.10
      </TooltipTrigger>
      <TooltipContent {...args}>An address the scanner sends from</TooltipContent>
    </Tooltip>
  ),
};

// long text wraps at the tooltip’s widest
export const LongText: Story = {
  args: {
    children:
      'How much damage this finding could do if someone used it, from critical down to info. A high finding is one to fix this week, before the next scan.',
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
