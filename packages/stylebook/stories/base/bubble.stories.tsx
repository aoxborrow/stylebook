import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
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

/** The frame around a message's text in a conversation. */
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
        <BubbleContent>Can you tell me what changed since yesterday?</BubbleContent>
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
          Ghost bubbles work well when assistant messages should read like regular text instead of
          framed chat surfaces.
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
        <BubbleContent>Failed to send. Check your connection and try again.</BubbleContent>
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
          Show me the changes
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
        <BubbleContent>Tests passed on the first try. Looking good.</BubbleContent>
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
        <BubbleContent>Tests passed on the first try. Looking good.</BubbleContent>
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
        <BubbleContent>The review of your draft is done.</BubbleContent>
      </Bubble>
      <Bubble {...args}>
        <BubbleContent>It has 7 comments, and 2 of them need a reply.</BubbleContent>
      </Bubble>
      <Bubble {...args}>
        <BubbleContent>Start with the first one.</BubbleContent>
      </Bubble>
    </BubbleGroup>
  ),
};
