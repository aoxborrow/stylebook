import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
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
  'Fix the exposed backup file first. Anyone can download /old/backup.zip, and the scan proved it.';

const agent = (
  <Avatar>
    <AvatarFallback>
      <BotIcon className="size-4" />
    </AvatarFallback>
  </Avatar>
);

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
          <BubbleContent>Which finding on example.com should I fix first?</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  ),
};

export const WithAvatar: Story = {
  render: args => (
    <Message {...args}>
      <MessageAvatar>{agent}</MessageAvatar>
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
          <span>Agent</span>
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
      <MessageAvatar>{agent}</MessageAvatar>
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
        <MessageHeader>Agent</MessageHeader>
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
          <BubbleContent>Scan it again once the file is gone.</BubbleContent>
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
            <BubbleContent>The scan of example.com finished.</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message {...args} className="">
        <MessageAvatar>{agent}</MessageAvatar>
        <MessageContent>
          <Bubble variant="muted">
            <BubbleContent>It found 7 findings, and 2 of them are proven.</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    </MessageGroup>
  ),
};
