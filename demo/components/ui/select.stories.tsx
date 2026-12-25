import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const SIZES = ['default', 'sm'] as const;

// the root takes the items too, so the trigger shows a value's label
const SCAN_TYPES = [
  { value: 'pentest', label: 'Pentest (agent)' },
  { value: 'weekly', label: 'Weekly scan (active)' },
  { value: 'quick', label: 'Quick check (passive)' },
  { value: 'fix', label: 'Fix check (one finding)' },
];

const CHECK_GROUPS = [
  { label: 'Server', checks: ['TLS', 'Ports'] },
  { label: 'Responses', checks: ['Cookies', 'CORS', 'Headers'] },
  { label: 'Content', checks: ['Forms', 'Redirects'] },
];

const scanTypeItems = SCAN_TYPES.map(type => (
  <SelectItem key={type.value} value={type.value}>
    {type.label}
  </SelectItem>
));

// every story is closed: click its trigger to open the list
const meta = {
  title: 'Actions and forms/Select',
  component: Select,
  args: { disabled: false, items: SCAN_TYPES },
  render: args => (
    <Select {...args}>
      <SelectTrigger className="w-64" aria-label="Scan type">
        <SelectValue placeholder="Choose a scan type" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>{scanTypeItems}</SelectGroup>
      </SelectContent>
    </Select>
  ),
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

// nothing chosen, so the trigger shows the placeholder
export const Default: Story = {};

export const WithValue: Story = { args: { defaultValue: 'pentest' } };

export const Disabled: Story = { args: { disabled: true, defaultValue: 'pentest' } };

export const Invalid: Story = {
  render: args => (
    <Select {...args}>
      <SelectTrigger className="w-64" aria-label="Scan type" aria-invalid>
        <SelectValue placeholder="Choose a scan type" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>{scanTypeItems}</SelectGroup>
      </SelectContent>
    </Select>
  ),
};

export const Sizes: Story = {
  args: { defaultValue: 'weekly' },
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      {SIZES.map(size => (
        <Select key={size} {...args}>
          <SelectTrigger size={size} aria-label={`Scan type, ${size}`}>
            <SelectValue placeholder="Choose a scan type" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>{scanTypeItems}</SelectGroup>
          </SelectContent>
        </Select>
      ))}
    </div>
  ),
};

// groups with their labels, a separator between them and an item that can't be chosen
export const Groups: Story = {
  args: { items: undefined, defaultValue: 'TLS' },
  render: args => (
    <Select {...args}>
      <SelectTrigger className="w-40" aria-label="Check">
        <SelectValue placeholder="Check" />
      </SelectTrigger>
      <SelectContent>
        {CHECK_GROUPS.flatMap((group, index) => [
          index > 0 && <SelectSeparator key={`${group.label}-separator`} />,
          <SelectGroup key={group.label}>
            <SelectLabel>{group.label}</SelectLabel>
            {group.checks.map(check => (
              <SelectItem key={check} value={check} disabled={check === 'Headers'}>
                {check}
              </SelectItem>
            ))}
          </SelectGroup>,
        ])}
      </SelectContent>
    </Select>
  ),
};

// the list under the trigger at its start edge, rather than over it with the chosen item aligned
export const BelowTrigger: Story = {
  args: { defaultValue: 'quick' },
  render: args => (
    <Select {...args}>
      <SelectTrigger className="w-64" aria-label="Scan type">
        <SelectValue placeholder="Choose a scan type" />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start">
        <SelectGroup>{scanTypeItems}</SelectGroup>
      </SelectContent>
    </Select>
  ),
};
