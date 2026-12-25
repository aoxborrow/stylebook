import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { Progress, ProgressLabel, ProgressValue } from '@/components/ui/progress';

const meta = {
  title: 'Data display/Progress',
  component: Progress,
  args: { 'value': 62, 'aria-label': 'Checks finished', 'className': 'w-80' },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
  },
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithLabelAndValue: Story = {
  render: args => (
    <Progress {...args}>
      <ProgressLabel>Scan progress</ProgressLabel>
      <ProgressValue />
    </Progress>
  ),
};

export const Empty: Story = { args: { value: 0 } };

export const Complete: Story = {
  args: { value: 100 },
  render: args => (
    <Progress {...args}>
      <ProgressLabel>Scan progress</ProgressLabel>
      <ProgressValue />
    </Progress>
  ),
};

// a null value is indeterminate: the bar has no fill and the value reads nothing
export const Indeterminate: Story = {
  args: { value: null },
  render: args => (
    <Progress {...args}>
      <ProgressLabel>Waiting for a scanner</ProgressLabel>
    </Progress>
  ),
};

// a count against a limit, with the value written by the caller
export const CustomRange: Story = {
  args: { 'value': 7, 'min': 0, 'max': 10, 'aria-label': 'Sites used' },
  render: args => (
    <Progress {...args}>
      <ProgressLabel>Sites</ProgressLabel>
      <ProgressValue>{(_formatted, value) => `${value ?? 0} of 10`}</ProgressValue>
    </Progress>
  ),
};

// the indicator takes another color by class, as the account meters do past their limit
export const OverLimit: Story = {
  args: {
    'value': 96,
    'aria-label': 'Agent hours used',
    'className': 'w-80 **:data-[slot=progress-indicator]:bg-destructive',
  },
  render: args => (
    <Progress {...args}>
      <ProgressLabel>Agent hours</ProgressLabel>
      <ProgressValue />
    </Progress>
  ),
};

// the track’s height is set from the root
export const Thin: Story = {
  args: { className: 'w-80 **:data-[slot=progress-track]:h-1' },
};
