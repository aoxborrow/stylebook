import { useState } from 'react';
import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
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
  { id: 'trip', from: 'person', text: 'Plan a weekend in Lisbon.' },
  {
    id: 'search',
    from: 'assistant',
    text: 'Sure. I found 3 flights and 12 hotels for those dates.',
  },
  { id: 'which', from: 'person', text: 'Which flight is best?' },
  {
    id: 'flight',
    from: 'assistant',
    text: 'The Friday flight at 7:40 is the best one: it is direct, and it lands before 11.',
  },
  { id: 'refund', from: 'person', text: 'Is it refundable?' },
  {
    id: 'terms',
    from: 'assistant',
    text: 'Yes. You can cancel up to a day before, and get all of it back.',
  },
  { id: 'rest', from: 'person', text: 'What about the hotels?' },
  {
    id: 'hotels',
    from: 'assistant',
    text: 'Three are near the old town: one by the river, one with a roof terrace, and one by a tram stop.',
  },
];

// the same conversation, ending in an answer taller than the scroller
const WITH_LONG_ANSWER = [
  ...MESSAGES.slice(0, -1),
  {
    id: 'hotels',
    from: 'assistant',
    text: 'Three stand out. The first is by the river, ten minutes on foot from the old town, and it has the largest rooms. The second has a roof terrace and includes breakfast, but its rooms face a busy street. The third is by a tram stop, which helps on the hills, and it is the cheapest of the three by some way. All of them are close to the airport train, so take the one by the river if quiet matters most.',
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

function JumpToFlight() {
  const { scrollToMessage } = useMessageScroller();
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => scrollToMessage('flight', { behavior: 'smooth' })}
    >
      Go to the best flight
    </Button>
  );
}

/** A scrolling list of messages that keeps its place as new ones arrive. */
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
      <JumpToFlight />
    </Scroller>
  ),
};
