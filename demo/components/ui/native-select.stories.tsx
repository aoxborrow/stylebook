import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from '@/components/ui/native-select';

const SIZES = ['default', 'sm'] as const;

const CHECKS = ['Cookies', 'CORS', 'Forms', 'Headers', 'Redirects', 'TLS'];

const CHECK_GROUPS = [
  { label: 'Responses', checks: ['Cookies', 'CORS'] },
  { label: 'Content', checks: ['Forms', 'Redirects', 'Exposed files'] },
  { label: 'Server', checks: ['Headers', 'TLS'] },
  { label: 'Software', checks: ['Known flaws', 'Plugins', 'Versions'] },
];

const meta = {
  title: 'Actions and forms/Native select',
  component: NativeSelect,
  args: {
    'size': 'default',
    'disabled': false,
    'aria-label': 'Check',
    'defaultValue': 'Cookies',
    'children': CHECKS.map(check => (
      <NativeSelectOption key={check} value={check}>
        {check}
      </NativeSelectOption>
    )),
  },
  argTypes: {
    size: { control: 'select', options: SIZES },
    children: { control: false },
  },
} satisfies Meta<typeof NativeSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = { args: { size: 'sm' } };

export const Disabled: Story = { args: { disabled: true } };

export const Invalid: Story = { args: { 'aria-invalid': true } };

// an empty first option stands in for a placeholder
export const WithPlaceholder: Story = {
  args: {
    defaultValue: '',
    children: [
      <NativeSelectOption key="" value="" disabled>
        Check
      </NativeSelectOption>,
      ...CHECKS.map(check => (
        <NativeSelectOption key={check} value={check}>
          {check}
        </NativeSelectOption>
      )),
    ],
  },
};

export const WithGroups: Story = {
  args: {
    children: CHECK_GROUPS.map(group => (
      <NativeSelectOptGroup key={group.label} label={group.label}>
        {group.checks.map(check => (
          <NativeSelectOption key={check} value={check} disabled={check === 'Versions'}>
            {check}
          </NativeSelectOption>
        ))}
      </NativeSelectOptGroup>
    )),
  },
};

// the wrapper takes the className, so a width goes there
export const FullWidth: Story = {
  args: { className: 'w-full' },
  decorators: [
    Story => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
};
