import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

/** A box to tick, for a choice that is on or off. */
const meta = {
  title: 'Actions and forms/Checkbox',
  component: Checkbox,
  args: { 'aria-label': 'Accept terms and conditions', 'defaultChecked': false, 'disabled': false },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Checked: Story = { args: { defaultChecked: true } };

export const Disabled: Story = { args: { disabled: true } };

export const DisabledChecked: Story = { args: { disabled: true, defaultChecked: true } };

export const Invalid: Story = { args: { 'aria-invalid': true } };

export const InvalidChecked: Story = { args: { 'aria-invalid': true, 'defaultChecked': true } };

// the label wraps the checkbox, so a click on its text checks it
export const WithLabel: Story = {
  render: args => (
    <Label>
      <Checkbox {...args} aria-label={undefined} />
      Accept terms and conditions
    </Label>
  ),
};
