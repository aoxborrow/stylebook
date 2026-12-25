import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { Input } from '@/components/ui/input';

const TYPES = ['text', 'email', 'url', 'search', 'number', 'password', 'file'] as const;

// a sample value for each input type that takes one
const SAMPLES: Partial<Record<(typeof TYPES)[number], string>> = {
  text: 'example.com',
  email: 'security@example.com',
  url: 'https://example.com/',
  search: 'open redirect',
  number: '443',
  password: 'vis_test_4f9a2c',
};

const meta = {
  title: 'Actions and forms/Input',
  component: Input,
  args: {
    'type': 'text',
    'placeholder': 'example.com',
    'aria-label': 'Site',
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

export const WithValue: Story = { args: { defaultValue: 'example.com' } };

export const Disabled: Story = { args: { disabled: true, defaultValue: 'example.com' } };

export const ReadOnly: Story = { args: { readOnly: true, defaultValue: 'site-verify=4f9a2c' } };

export const Invalid: Story = { args: { 'aria-invalid': true, 'defaultValue': 'example..com' } };

export const File: Story = {
  args: { 'type': 'file', 'placeholder': undefined, 'aria-label': 'Site list' },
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
