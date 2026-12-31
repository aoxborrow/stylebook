import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const CHOICES = [
  { value: 'direct', label: 'Direct messages only' },
  { value: 'mentions', label: 'Direct and mentions' },
  { value: 'every', label: 'Every new message' },
];

/** A set of options where only one can be chosen. */
const meta = {
  title: 'Actions and forms/Radio group',
  component: RadioGroup,
  args: { 'defaultValue': 'direct', 'disabled': false, 'aria-label': 'Notify me about' },
  render: args => (
    <RadioGroup {...args}>
      {CHOICES.map(choice => (
        <Label key={choice.value}>
          <RadioGroupItem value={choice.value} />
          {choice.label}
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
      {CHOICES.map(choice => (
        <Label key={choice.value}>
          <RadioGroupItem value={choice.value} disabled={choice.value === 'every'} />
          {choice.label}
        </Label>
      ))}
    </RadioGroup>
  ),
};

export const Invalid: Story = {
  args: { defaultValue: undefined },
  render: args => (
    <RadioGroup {...args}>
      {CHOICES.map(choice => (
        <Label key={choice.value}>
          <RadioGroupItem value={choice.value} aria-invalid />
          {choice.label}
        </Label>
      ))}
    </RadioGroup>
  ),
};

export const Row: Story = { args: { className: 'flex flex-wrap gap-5' } };
