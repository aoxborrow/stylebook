import { useState } from 'react';
import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp';

// a group of slots, from one index up to another, drawn as one joined box
const group = (from: number, to: number, invalid = false) => (
  <InputOTPGroup>
    {Array.from({ length: to - from }, (_, offset) => (
      <InputOTPSlot key={from + offset} index={from + offset} aria-invalid={invalid || undefined} />
    ))}
  </InputOTPGroup>
);

// the code is held in state, starting from the story's value. The stock input hands a
// defaultValue on to its <input> beside the value it sets, which React warns about
function Code({ value: start = '', ...props }: React.ComponentProps<typeof InputOTP>) {
  const [value, setValue] = useState(start);
  return <InputOTP {...props} value={value} onChange={setValue} />;
}

// maxLength is the length of the code, and the slots drawn (the children) must add up to it
/** Separate boxes for the digits of a one-time code. */
const meta = {
  title: 'Actions and forms/Input OTP',
  component: InputOTP,
  args: {
    'maxLength': 6,
    'disabled': false,
    'aria-label': 'Sign-in code',
    'children': group(0, 6),
  },
  render: args => <Code {...args} />,
} satisfies Meta<typeof InputOTP>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithValue: Story = { args: { value: '4821' } };

export const WithSeparator: Story = {
  args: {
    value: '482',
    children: (
      <>
        {group(0, 3)}
        <InputOTPSeparator />
        {group(3, 6)}
      </>
    ),
  },
};

export const ThreeGroups: Story = {
  args: {
    children: (
      <>
        {group(0, 2)}
        <InputOTPSeparator />
        {group(2, 4)}
        <InputOTPSeparator />
        {group(4, 6)}
      </>
    ),
  },
};

export const FourDigits: Story = { args: { maxLength: 4, children: group(0, 4) } };

// a pattern refuses the keys it does not match: here, anything but a digit
export const DigitsOnly: Story = { args: { pattern: REGEXP_ONLY_DIGITS, inputMode: 'numeric' } };

export const Disabled: Story = { args: { disabled: true, value: '482193' } };

// aria-invalid goes on each slot
export const Invalid: Story = {
  args: {
    value: '482193',
    children: (
      <>
        {group(0, 3, true)}
        <InputOTPSeparator />
        {group(3, 6, true)}
      </>
    ),
  },
};
