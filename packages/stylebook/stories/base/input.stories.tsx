import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Input } from '@/components/ui/input';

const TYPES = ['text', 'email', 'url', 'search', 'number', 'password', 'file'] as const;

// a sample value for each input type that takes one
const SAMPLES: Partial<Record<(typeof TYPES)[number], string>> = {
  text: 'Jane Doe',
  email: 'm@example.com',
  url: 'https://example.com/',
  search: 'annual report',
  number: '42',
  password: 'test_4f9a2c',
};

/** A single line of text to type. */
const meta = {
  title: 'Actions and forms/Input',
  component: Input,
  args: {
    'type': 'text',
    'placeholder': 'm@example.com',
    'aria-label': 'Email',
    'disabled': false,
    'readOnly': false,
  },
  argTypes: {
    type: { control: 'select', options: TYPES },
  },
  decorators: [
    Story => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithValue: Story = { args: { defaultValue: 'jane@example.com' } };

export const Disabled: Story = { args: { disabled: true, defaultValue: 'jane@example.com' } };

export const ReadOnly: Story = { args: { readOnly: true, defaultValue: 'jane@example.com' } };

export const Invalid: Story = { args: { 'aria-invalid': true, 'defaultValue': 'jane@example' } };

export const File: Story = {
  args: { 'type': 'file', 'placeholder': undefined, 'aria-label': 'Attachment' },
};

export const Types: Story = {
  render: args => (
    <div className="grid gap-3">
      {TYPES.map(type => (
        <Input
          key={type}
          {...args}
          type={type}
          placeholder={type}
          aria-label={type}
          defaultValue={SAMPLES[type]}
        />
      ))}
    </div>
  ),
};
