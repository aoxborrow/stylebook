import { useState } from 'react';
import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { Bubble, BubbleContent } from '@/components/ui/bubble';
import { Button } from '@/components/ui/button';
import { Message, MessageContent } from '@/components/ui/message';
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
} from '@/components/ui/message-scroller';

const MESSAGES = [
  { id: 'scan', from: 'person', text: 'Scan example.com.' },
  { id: 'crawl', from: 'agent', text: 'Started. The crawl found 214 pages on 2 hosts.' },
  { id: 'serious', from: 'person', text: 'Anything serious yet?' },
  {
    id: 'critical',
    from: 'agent',
    text: 'One critical finding: the upload form at /upload accepts a script and runs it.',
  },
  { id: 'proven', from: 'person', text: 'Is it proven?' },
  {
    id: 'proof',
    from: 'agent',
    text: 'Yes. The proof is one request, and a second check confirmed it.',
  },
  { id: 'rest', from: 'person', text: 'What else did it find?' },
  {
    id: 'others',
    from: 'agent',
    text: 'A backup file anyone can download, a login with no limit on attempts, and 4 missing headers.',
  },
];

// the same conversation, ending in an answer taller than the scroller
const WITH_LONG_ANSWER = [
  ...MESSAGES.slice(0, -1),
  {
    id: 'others',
    from: 'agent',
    text: 'Three more. A backup file anyone can download at /old/backup.zip, which is proven. A login that never refuses an attempt, so a password can be guessed: 40 attempts in a row all got an answer. And 4 security headers missing from every page, which the report lists with the line to add for each. None of them is as serious as the upload form, so fix that one first.',
  },
];

type ScrollerProps = Omit<React.ComponentProps<typeof MessageScrollerProvider>, 'children'> & {
  messages?: typeof MESSAGES;
  // a button to the first message too
  startButton?: boolean;
  // anything else that uses the scroller, shown under it
  children?: React.ReactNode;
};

// the scroller fills its parent, so the stories give it a size. Each message is an item, and
// the person's messages are the anchors a scroll can stop at
function Scroller({
  messages = MESSAGES,
  startButton = false,
  children,
  ...provider
}: ScrollerProps) {
  return (
    <MessageScrollerProvider {...provider}>
      <div className="flex flex-col items-start gap-3">
        <div className="h-64 w-80 rounded-lg border">
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent className="p-3">
                {messages.map(message => (
                  <MessageScrollerItem
                    key={message.id}
                    messageId={message.id}
                    scrollAnchor={message.from === 'person'}
                  >
                    <Message align={message.from === 'person' ? 'end' : 'start'}>
                      <MessageContent>
                        <Bubble variant={message.from === 'person' ? 'default' : 'muted'}>
                          <BubbleContent>{message.text}</BubbleContent>
                        </Bubble>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            {startButton ? <MessageScrollerButton direction="start" /> : null}
            <MessageScrollerButton />
          </MessageScroller>
        </div>
        {children}
      </div>
    </MessageScrollerProvider>
  );
}

// the conversation grows by a message at a time, as it does while an answer arrives
function Growing() {
  const [count, setCount] = useState(4);
  const full = count >= MESSAGES.length;
  return (
    <Scroller autoScroll messages={MESSAGES.slice(0, count)}>
      <Button variant="outline" size="sm" onClick={() => setCount(full ? 4 : count + 1)}>
        {full ? 'Start over' : 'Add a message'}
      </Button>
    </Scroller>
  );
}

function JumpToFinding() {
  const { scrollToMessage } = useMessageScroller();
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => scrollToMessage('critical', { behavior: 'smooth' })}
    >
      Go to the critical finding
    </Button>
  );
}

const meta = {
  title: 'Conversation/Message scroller',
  component: MessageScroller,
  render: () => <Scroller />,
} satisfies Meta<typeof MessageScroller>;

export default meta;
type Story = StoryObj<typeof meta>;

// opens at the last message. Scrolling up shows the button back to the end
export const Default: Story = {};

export const FromStart: Story = {
  render: () => <Scroller defaultScrollPosition="start" />,
};

// opens with the person's last message near the top, so a long answer is read from its
// start. Opening at the end would show the end of the answer
export const FromLastAnchor: Story = {
  render: () => <Scroller defaultScrollPosition="last-anchor" messages={WITH_LONG_ANSWER} />,
};

// a button to the first message as well, shown once the conversation is scrolled down
export const BothButtons: Story = {
  render: () => <Scroller startButton />,
};

// with autoScroll the view follows new messages, until the person scrolls away
export const AutoScroll: Story = {
  render: () => <Growing />,
};

// useMessageScroller scrolls to a message by its id, from anywhere inside the provider
export const ScrollToMessage: Story = {
  render: () => (
    <Scroller>
      <JumpToFinding />
    </Scroller>
  ),
};
