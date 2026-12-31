import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { BotIcon, CopyIcon, ThumbsUpIcon } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bubble, BubbleContent } from '@/components/ui/bubble';
import { Button } from '@/components/ui/button';
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from '@/components/ui/message';

const ALIGNS = ['start', 'end'] as const;

const ANSWER =
  'The total in row 14 is off because its formula skips March. Change the range to B2:B13 to fix it.';

const assistant = (
  <Avatar>
    <AvatarFallback>
      <BotIcon className="size-4" />
    </AvatarFallback>
  </Avatar>
);

/** One message of a conversation, with an optional avatar, header and footer. */
const meta = {
  title: 'Conversation/Message',
  component: Message,
  args: { align: 'start', className: 'w-96' },
  argTypes: {
    align: { control: 'select', options: ALIGNS },
  },
  render: args => (
    <Message {...args}>
      <MessageContent>
        <Bubble variant="muted">
          <BubbleContent>{ANSWER}</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  ),
} satisfies Meta<typeof Message>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// the person's own message, at the end of the row
export const AlignEnd: Story = {
  args: { align: 'end' },
  render: args => (
    <Message {...args}>
      <MessageContent>
        <Bubble>
          <BubbleContent>Why is the total in my budget sheet wrong?</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  ),
};

export const WithAvatar: Story = {
  render: args => (
    <Message {...args}>
      <MessageAvatar>{assistant}</MessageAvatar>
      <MessageContent>
        <Bubble variant="muted">
          <BubbleContent>{ANSWER}</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  ),
};

export const WithHeader: Story = {
  render: args => (
    <Message {...args}>
      <MessageContent>
        <MessageHeader>
          <span>Assistant</span>
          <span className="ml-auto font-normal">2 min ago</span>
        </MessageHeader>
        <Bubble variant="muted">
          <BubbleContent>{ANSWER}</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  ),
};

// a footer holds the message's actions, and the avatar moves up to stay beside the bubble
export const WithFooter: Story = {
  render: args => (
    <Message {...args}>
      <MessageAvatar>{assistant}</MessageAvatar>
      <MessageContent>
        <Bubble variant="muted">
          <BubbleContent>{ANSWER}</BubbleContent>
        </Bubble>
        <MessageFooter>
          <Button variant="ghost" size="icon-sm" aria-label="Copy" onClick={() => {}}>
            <CopyIcon />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Helpful" onClick={() => {}}>
            <ThumbsUpIcon />
          </Button>
        </MessageFooter>
      </MessageContent>
    </Message>
  ),
};

// around a ghost bubble the header and footer lose their inset, to line up with the text
export const Unframed: Story = {
  render: args => (
    <Message {...args}>
      <MessageContent>
        <MessageHeader>Assistant</MessageHeader>
        <Bubble variant="ghost">
          <BubbleContent>{ANSWER}</BubbleContent>
        </Bubble>
        <MessageFooter>Checked 2 minutes ago</MessageFooter>
      </MessageContent>
    </Message>
  ),
};

export const NotSent: Story = {
  args: { align: 'end' },
  render: args => (
    <Message {...args}>
      <MessageContent>
        <Bubble>
          <BubbleContent>Check it again once the range is fixed.</BubbleContent>
        </Bubble>
        <MessageFooter className="gap-2">
          <span className="font-normal text-destructive">Not sent</span>
          <Button variant="secondary" size="xs" onClick={() => {}}>
            Try again
          </Button>
        </MessageFooter>
      </MessageContent>
    </Message>
  ),
};

// messages from one sender in a row: only the last has the avatar, and an empty one keeps
// the others in line
export const Group: Story = {
  render: args => (
    <MessageGroup className="w-96">
      <Message {...args} className="">
        <MessageAvatar />
        <MessageContent>
          <Bubble variant="muted">
            <BubbleContent>I checked the whole budget sheet.</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message {...args} className="">
        <MessageAvatar>{assistant}</MessageAvatar>
        <MessageContent>
          <Bubble variant="muted">
            <BubbleContent>It has 7 formulas, and 2 of them skip a month.</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    </MessageGroup>
  ),
};
