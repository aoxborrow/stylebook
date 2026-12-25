import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const THRESHOLDS = [
  { value: 'critical', label: 'Critical findings only' },
  { value: 'high', label: 'High and critical' },
  { value: 'every', label: 'Every new finding' },
];

const meta = {
  title: 'Actions and forms/Radio group',
  component: RadioGroup,
  args: { 'defaultValue': 'critical', 'disabled': false, 'aria-label': 'Alert me about' },
  render: args => (
    <RadioGroup {...args}>
      {THRESHOLDS.map(threshold => (
        <Label key={threshold.value}>
          <RadioGroupItem value={threshold.value} />
          {threshold.label}
        </Label>
      ))}
    </RadioGroup>
  ),
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoneChosen: Story = { args: { defaultValue: undefined } };

export const Disabled: Story = { args: { disabled: true } };

// one choice that can't be picked, among ones that can
export const OneDisabled: Story = {
  render: args => (
    <RadioGroup {...args}>
      {THRESHOLDS.map(threshold => (
        <Label key={threshold.value}>
          <RadioGroupItem value={threshold.value} disabled={threshold.value === 'every'} />
          {threshold.label}
        </Label>
      ))}
    </RadioGroup>
  ),
};

export const Invalid: Story = {
  args: { defaultValue: undefined },
  render: args => (
    <RadioGroup {...args}>
      {THRESHOLDS.map(threshold => (
        <Label key={threshold.value}>
          <RadioGroupItem value={threshold.value} aria-invalid />
          {threshold.label}
        </Label>
      ))}
    </RadioGroup>
  ),
};

export const Row: Story = { args: { className: 'flex flex-wrap gap-5' } };
