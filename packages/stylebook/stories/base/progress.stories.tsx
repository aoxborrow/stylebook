import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Progress, ProgressLabel, ProgressValue } from '@/components/ui/progress';

/** A bar showing how much of a task is done. */
const meta = {
  title: 'Feedback/Progress',
  component: Progress,
  args: { 'value': 62, 'aria-label': 'Files uploaded', 'className': 'w-80' },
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
      <ProgressLabel>Upload progress</ProgressLabel>
      <ProgressValue />
    </Progress>
  ),
};

export const Empty: Story = { args: { value: 0 } };

export const Complete: Story = {
  args: { value: 100 },
  render: args => (
    <Progress {...args}>
      <ProgressLabel>Upload progress</ProgressLabel>
      <ProgressValue />
    </Progress>
  ),
};

// a null value is indeterminate: the bar has no fill and the value reads nothing
export const Indeterminate: Story = {
  args: { value: null },
  render: args => (
    <Progress {...args}>
      <ProgressLabel>Waiting to upload</ProgressLabel>
    </Progress>
  ),
};

// a count against a limit, with the value written by the caller
export const CustomRange: Story = {
  args: { 'value': 7, 'min': 0, 'max': 10, 'aria-label': 'Projects used' },
  render: args => (
    <Progress {...args}>
      <ProgressLabel>Projects</ProgressLabel>
      <ProgressValue>{(_formatted, value) => `${value ?? 0} of 10`}</ProgressValue>
    </Progress>
  ),
};

// the indicator takes another color by class, as a usage meter might past its limit
export const OverLimit: Story = {
  args: {
    'value': 96,
    'aria-label': 'Storage used',
    'className': 'w-80 **:data-[slot=progress-indicator]:bg-destructive',
  },
  render: args => (
    <Progress {...args}>
      <ProgressLabel>Storage</ProgressLabel>
      <ProgressValue />
    </Progress>
  ),
};

// the track’s height is set from the root
export const Thin: Story = {
  args: { className: 'w-80 **:data-[slot=progress-track]:h-1' },
};
