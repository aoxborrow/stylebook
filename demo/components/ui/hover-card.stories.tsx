import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { Button } from '@/components/ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;
const ALIGNS = ['start', 'center', 'end'] as const;

const LINK = 'font-medium underline underline-offset-4';

const site = (
  <div className="flex flex-col gap-1">
    <span className="font-medium">example.com</span>
    <span className="text-muted-foreground">Grade C, with 7 findings.</span>
    <span className="text-xs text-muted-foreground">Last scanned on 14 December</span>
  </div>
);

// the card opens when the pointer rests on its trigger, a link unless the caller renders
// another element. side and align are props of the content, so the content is the component
// the controls edit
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
      <HoverCardTrigger href="/sites/example.com" className={LINK}>
        example.com
      </HoverCardTrigger>
      <HoverCardContent {...args}>{site}</HoverCardContent>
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
        <HoverCardTrigger href="/sites/example.com" className={LINK}>
          example.com
        </HoverCardTrigger>
        <HoverCardContent {...args}>{site}</HoverCardContent>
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
      <HoverCardTrigger href="/sites/example.com" className={LINK} delay={0} closeDelay={0}>
        example.com
      </HoverCardTrigger>
      <HoverCardContent {...args}>{site}</HoverCardContent>
    </HoverCard>
  ),
};

export const ButtonTrigger: Story = {
  render: args => (
    <HoverCard>
      <HoverCardTrigger render={<Button variant="link" />}>CVE-2026-1234</HoverCardTrigger>
      <HoverCardContent {...args}>
        <div className="flex flex-col gap-1">
          <span className="font-medium">CVE-2026-1234</span>
          <span className="text-muted-foreground">
            A known flaw in the site’s web server. It affects 2 of your sites.
          </span>
        </div>
      </HoverCardContent>
    </HoverCard>
  ),
};
