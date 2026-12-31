import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Button } from '@/components/ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;
const ALIGNS = ['start', 'center', 'end'] as const;

const LINK = 'font-medium underline underline-offset-4';

const profile = (
  <div className="flex flex-col gap-1">
    <span className="font-medium">@nextjs</span>
    <span className="text-muted-foreground">
      The React Framework - created and maintained by @vercel.
    </span>
    <span className="text-xs text-muted-foreground">Joined December 2021</span>
  </div>
);

// the card opens when the pointer rests on its trigger, a link unless the caller renders
// another element. side and align are props of the content, so the content is the component
// the controls edit
/** A card that appears while the pointer rests on a link. */
const meta = {
  title: 'Overlays/Hover card',
  component: HoverCardContent,
  args: { side: 'bottom', align: 'center' },
  argTypes: {
    side: { control: 'select', options: SIDES },
    align: { control: 'select', options: ALIGNS },
  },
  render: args => (
    <HoverCard>
      <HoverCardTrigger href="https://nextjs.org/" className={LINK}>
        @nextjs
      </HoverCardTrigger>
      <HoverCardContent {...args}>{profile}</HoverCardContent>
    </HoverCard>
  ),
} satisfies Meta<typeof HoverCardContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// open from the start, in a box with room for the card
export const Open: Story = {
  render: args => (
    <div className="flex h-36 w-64 items-start justify-center">
      <HoverCard defaultOpen>
        <HoverCardTrigger href="https://nextjs.org/" className={LINK}>
          @nextjs
        </HoverCardTrigger>
        <HoverCardContent {...args}>{profile}</HoverCardContent>
      </HoverCard>
    </div>
  ),
};

// one card on each side of its trigger
export const Sides: Story = {
  args: { className: 'w-48' },
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      {SIDES.map(side => (
        <HoverCard key={side}>
          <HoverCardTrigger render={<Button variant="outline" />}>{side}</HoverCardTrigger>
          <HoverCardContent {...args} side={side}>
            Opens on the {side}
          </HoverCardContent>
        </HoverCard>
      ))}
    </div>
  ),
};

export const Alignments: Story = {
  args: { className: 'w-40' },
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      {ALIGNS.map(align => (
        <HoverCard key={align}>
          <HoverCardTrigger render={<Button variant="outline" />}>
            Aligned to the {align}
          </HoverCardTrigger>
          <HoverCardContent {...args} align={align}>
            {align}
          </HoverCardContent>
        </HoverCard>
      ))}
    </div>
  ),
};

// the waits before the card opens and closes are props of the trigger
export const NoDelay: Story = {
  render: args => (
    <HoverCard>
      <HoverCardTrigger href="https://nextjs.org/" className={LINK} delay={0} closeDelay={0}>
        @nextjs
      </HoverCardTrigger>
      <HoverCardContent {...args}>{profile}</HoverCardContent>
    </HoverCard>
  ),
};

export const ButtonTrigger: Story = {
  render: args => (
    <HoverCard>
      <HoverCardTrigger render={<Button variant="link" />}>Order 1042</HoverCardTrigger>
      <HoverCardContent {...args}>
        <div className="flex flex-col gap-1">
          <span className="font-medium">Order 1042</span>
          <span className="text-muted-foreground">
            Placed on 14 December and sent in 2 parcels. It arrives on Friday.
          </span>
        </div>
      </HoverCardContent>
    </HoverCard>
  ),
};
