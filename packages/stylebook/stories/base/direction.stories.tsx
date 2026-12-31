import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { DirectionProvider, useDirection } from '@/components/ui/direction';
import { Slider } from '@/components/ui/slider';

const DIRECTIONS = ['ltr', 'rtl'] as const;

// what a component inside the provider reads
function Reading() {
  const direction = useDirection();
  return <span className="font-mono text-xs text-muted-foreground">useDirection: {direction}</span>;
}

// the provider tells the components inside it which way the text runs, and draws nothing. The
// dir attribute is the caller's to set, so the slider's wrapper has it
/** Sets whether the components inside it read left to right or right to left. */
const meta = {
  title: 'Layout/Direction',
  component: DirectionProvider,
  args: { direction: 'ltr' },
  argTypes: {
    direction: { control: 'inline-radio', options: DIRECTIONS },
  },
  render: args => (
    <DirectionProvider {...args}>
      <div dir={args.direction} className="flex w-64 flex-col gap-3">
        <Slider defaultValue={[25]} aria-label="Volume" />
        <Reading />
      </div>
    </DirectionProvider>
  ),
} satisfies Meta<typeof DirectionProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// the slider fills from the right, and its arrow keys swap
export const RightToLeft: Story = { args: { direction: 'rtl' } };
