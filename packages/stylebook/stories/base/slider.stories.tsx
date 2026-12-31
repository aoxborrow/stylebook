import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Slider } from '@/components/ui/slider';

/** A handle dragged along a track to pick a value or a range. */
const meta = {
  title: 'Actions and forms/Slider',
  component: Slider,
  args: {
    'defaultValue': [40],
    'min': 0,
    'max': 100,
    'step': 1,
    'disabled': false,
    'aria-label': 'Volume',
    'className': 'w-72',
  },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

// a value is an array with one number for each thumb: with a bare number the stock slider draws
// two thumbs, at the ends
export const Default: Story = {};

// two values make a range, with a thumb at each end
export const Range: Story = { args: { defaultValue: [20, 70] } };

export const Steps: Story = { args: { defaultValue: [50], step: 25 } };

export const Disabled: Story = { args: { disabled: true } };

export const Vertical: Story = {
  args: { orientation: 'vertical', className: 'h-40' },
};
