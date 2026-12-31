import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { CheckIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const VARIANTS = ['default', 'secondary', 'destructive', 'outline', 'ghost', 'link'] as const;

/** A small label for a status, a count or a category. */
const meta = {
  title: 'Data display/Badge',
  component: Badge,
  args: { children: 'Badge', variant: 'default' },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { children: 'New' } };

export const Secondary: Story = { args: { variant: 'secondary', children: 'Draft' } };

export const Destructive: Story = { args: { variant: 'destructive', children: 'Overdue' } };

export const Outline: Story = { args: { variant: 'outline', children: 'Archived' } };

export const Ghost: Story = { args: { variant: 'ghost', children: 'Optional' } };

export const Link: Story = { args: { variant: 'link', children: 'INV-1234' } };

export const AllVariants: Story = {
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      {VARIANTS.map(variant => (
        <Badge key={variant} {...args} variant={variant}>
          {variant}
        </Badge>
      ))}
    </div>
  ),
};

// an icon is a child, as in shadcn's badge
export const WithIcon: Story = {
  args: { variant: 'secondary' },
  render: args => (
    <Badge {...args}>
      <CheckIcon data-icon="inline-start" />
      Verified
    </Badge>
  ),
};

// the render prop draws the badge on another element, here a link, with the hover its variant has
export const AsLink: Story = {
  args: { children: '12 comments', render: <a href="#comments" /> },
};
