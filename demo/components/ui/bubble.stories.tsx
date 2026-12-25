import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { ThumbsDownIcon, ThumbsUpIcon } from 'lucide-react';
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from '@/components/ui/bubble';
import { Button } from '@/components/ui/button';

const VARIANTS = [
  'default',
  'secondary',
  'muted',
  'tinted',
  'outline',
  'ghost',
  'destructive',
] as const;
const ALIGNS = ['start', 'end'] as const;

// a bubble is as wide as its text, up to 80% of its row, and one aligned to the end moves
// along a column, so every story stands in one
const ROW = 'flex w-80 flex-col';

const meta = {
  title: 'Conversation/Bubble',
  component: Bubble,
  args: { variant: 'default', align: 'start' },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    align: { control: 'select', options: ALIGNS },
  },
  render: args => (
    <div className={ROW}>
      <Bubble {...args}>
        <BubbleContent>Which finding on example.com should I fix first?</BubbleContent>
      </Bubble>
    </div>
  ),
} satisfies Meta<typeof Bubble>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = { args: { variant: 'secondary' } };

export const Muted: Story = { args: { variant: 'muted' } };

export const Tinted: Story = { args: { variant: 'tinted' } };

export const Outline: Story = { args: { variant: 'outline' } };

// no frame and the whole row, for an answer that reads as text
export const Ghost: Story = {
  args: { variant: 'ghost' },
  render: args => (
    <div className={ROW}>
      <Bubble {...args}>
        <BubbleContent>
          Fix the exposed backup file first. Anyone can download /old/backup.zip, and the scan
          proved it with one request.
        </BubbleContent>
      </Bubble>
    </div>
  ),
};

export const Destructive: Story = {
  args: { variant: 'destructive' },
  render: args => (
    <div className={ROW}>
      <Bubble {...args}>
        <BubbleContent>The scan stopped because www.example.com did not answer.</BubbleContent>
      </Bubble>
    </div>
  ),
};

export const AlignEnd: Story = { args: { align: 'end' } };

// the content as a button, here a suggested reply, which gives it a hover fill. A link works
// the same way
export const AsButton: Story = {
  args: { variant: 'outline', align: 'end' },
  render: args => (
    <div className={ROW}>
      <Bubble {...args}>
        <BubbleContent render={<button type="button" onClick={() => {}} />}>
          Show me the proof
        </BubbleContent>
      </Bubble>
    </div>
  ),
};

// reactions sit on the bubble's bottom edge, at its end
export const WithReactions: Story = {
  args: { variant: 'muted' },
  render: args => (
    <div className={`${ROW} pb-4`}>
      <Bubble {...args}>
        <BubbleContent>The backup file is gone. The fix check passed.</BubbleContent>
        <BubbleReactions role="img" aria-label="Reactions: 2 thumbs up">
          <ThumbsUpIcon className="size-3.5" />
          <span className="text-xs tabular-nums">2</span>
        </BubbleReactions>
      </Bubble>
    </div>
  ),
};

// reactions on the top edge at the start, as buttons
export const ReactionsOnTop: Story = {
  args: { variant: 'muted' },
  render: args => (
    <div className={`${ROW} pt-4`}>
      <Bubble {...args}>
        <BubbleContent>The backup file is gone. The fix check passed.</BubbleContent>
        <BubbleReactions side="top" align="start">
          <Button variant="ghost" size="icon-xs" aria-label="Helpful" onClick={() => {}}>
            <ThumbsUpIcon />
          </Button>
          <Button variant="ghost" size="icon-xs" aria-label="Not helpful" onClick={() => {}}>
            <ThumbsDownIcon />
          </Button>
        </BubbleReactions>
      </Bubble>
    </div>
  ),
};

// several bubbles from one sender, closer together than separate messages
export const Group: Story = {
  args: { variant: 'muted' },
  render: args => (
    <BubbleGroup className="w-80">
      <Bubble {...args}>
        <BubbleContent>The scan of example.com finished.</BubbleContent>
      </Bubble>
      <Bubble {...args}>
        <BubbleContent>It found 7 findings, and 2 of them are proven.</BubbleContent>
      </Bubble>
      <Bubble {...args}>
        <BubbleContent>Start with the critical one.</BubbleContent>
      </Bubble>
    </BubbleGroup>
  ),
};
