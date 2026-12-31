import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

const SIZES = ['default', 'sm'] as const;

/** A toggle for a setting that is on or off. */
const meta = {
  title: 'Actions and forms/Switch',
  component: Switch,
  args: {
    'size': 'default',
    'aria-label': 'Airplane mode',
    'defaultChecked': false,
    'disabled': false,
  },
  argTypes: {
    size: { control: 'select', options: SIZES },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Checked: Story = { args: { defaultChecked: true } };

export const Small: Story = { args: { size: 'sm', defaultChecked: true } };

export const Disabled: Story = { args: { disabled: true } };

export const DisabledChecked: Story = { args: { disabled: true, defaultChecked: true } };

export const Invalid: Story = { args: { 'aria-invalid': true } };

// each size, off and on
export const Sizes: Story = {
  render: args => (
    <div className="grid grid-cols-[auto_auto_auto] items-center gap-3">
      {SIZES.flatMap(size => [
        <span key={size} className="text-xs text-muted-foreground">
          {size}
        </span>,
        <Switch key={`${size}-off`} {...args} size={size} defaultChecked={false} />,
        <Switch key={`${size}-on`} {...args} size={size} defaultChecked />,
      ])}
    </div>
  ),
};

// the label wraps the switch, so a click on its text turns it
export const WithLabel: Story = {
  render: args => (
    <Label>
      <Switch {...args} aria-label={undefined} />
      Airplane mode
    </Label>
  ),
};
