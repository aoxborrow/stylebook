import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { LayoutGridIcon, ListIcon, TableIcon } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const VARIANTS = ['default', 'outline'] as const;
const SIZES = ['sm', 'default', 'lg'] as const;
const ORIENTATIONS = ['horizontal', 'vertical'] as const;

const SEVERITIES = ['High', 'Medium', 'Low', 'Info'];

const VIEWS = [
  { value: 'list', label: 'List', icon: ListIcon },
  { value: 'grid', label: 'Grid', icon: LayoutGridIcon },
  { value: 'table', label: 'Table', icon: TableIcon },
];

const severityItems = SEVERITIES.map(severity => (
  <ToggleGroupItem key={severity} value={severity}>
    {severity}
  </ToggleGroupItem>
));

const meta = {
  title: 'Actions and forms/Toggle group',
  component: ToggleGroup,
  args: {
    'aria-label': 'Severity',
    'variant': 'default',
    'size': 'default',
    'spacing': 2,
    'orientation': 'horizontal',
    'multiple': false,
    'disabled': false,
    'defaultValue': ['High'],
    'children': severityItems,
  },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    size: { control: 'select', options: SIZES },
    orientation: { control: 'select', options: ORIENTATIONS },
    spacing: { control: 'number' },
    children: { control: false },
  },
} satisfies Meta<typeof ToggleGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

// one item at a time
export const Default: Story = {};

export const Outline: Story = { args: { variant: 'outline' } };

// no spacing joins the items into one control
export const Joined: Story = { args: { variant: 'outline', spacing: 0 } };

export const Multiple: Story = {
  args: { variant: 'outline', multiple: true, defaultValue: ['High', 'Low'] },
};

export const Disabled: Story = { args: { variant: 'outline', disabled: true } };

export const DisabledItem: Story = {
  args: {
    variant: 'outline',
    spacing: 0,
    children: SEVERITIES.map(severity => (
      <ToggleGroupItem key={severity} value={severity} disabled={severity === 'Info'}>
        {severity}
      </ToggleGroupItem>
    )),
  },
};

export const Vertical: Story = {
  args: { variant: 'outline', orientation: 'vertical' },
};

export const Sizes: Story = {
  render: args => (
    <div className="flex flex-col items-start gap-3">
      {SIZES.map(size => (
        <ToggleGroup key={size} {...args} variant="outline" spacing={0} size={size} />
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  args: {
    'aria-label': 'View',
    'variant': 'outline',
    'spacing': 0,
    'defaultValue': ['list'],
    'children': VIEWS.map(view => (
      <ToggleGroupItem key={view.value} value={view.value}>
        <view.icon data-icon="inline-start" />
        {view.label}
      </ToggleGroupItem>
    )),
  },
};

export const IconOnly: Story = {
  args: {
    'aria-label': 'View',
    'defaultValue': ['grid'],
    'children': VIEWS.map(view => (
      <ToggleGroupItem key={view.value} value={view.value} aria-label={view.label}>
        <view.icon />
      </ToggleGroupItem>
    )),
  },
};
