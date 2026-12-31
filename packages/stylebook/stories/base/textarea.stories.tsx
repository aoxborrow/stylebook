import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Textarea } from '@/components/ui/textarea';

const MESSAGE = 'Hi Maya,\nThe invoice for March is attached.\nThanks, Sam';

const NOTE =
  'Order 1042 shipped on 14 December and was left at the front desk two days later, signed for by Sam';

/** Several lines of text to type. */
const meta = {
  title: 'Actions and forms/Textarea',
  component: Textarea,
  args: {
    'placeholder': 'Type your message here.',
    'aria-label': 'Your message',
    'disabled': false,
    'readOnly': false,
  },
  decorators: [
    Story => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// the textarea grows with its content
export const WithValue: Story = { args: { defaultValue: MESSAGE } };

export const Disabled: Story = { args: { disabled: true, defaultValue: MESSAGE } };

export const ReadOnly: Story = {
  args: { 'readOnly': true, 'defaultValue': NOTE, 'aria-label': 'Delivery note' },
};

export const Invalid: Story = {
  args: { 'aria-invalid': true, 'defaultValue': 'Hi' },
};
