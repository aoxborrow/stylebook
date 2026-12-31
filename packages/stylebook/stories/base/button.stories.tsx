import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { ArrowRightIcon, PlusIcon, SearchIcon, Trash2Icon } from 'lucide-react';
import { Button } from '@/components/ui/button';

const VARIANTS = ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'] as const;
const SIZES = ['xs', 'sm', 'default', 'lg'] as const;
const ICON_SIZES = ['icon-xs', 'icon-sm', 'icon', 'icon-lg'] as const;

/** Something to press, in several weights and sizes. */
const meta = {
  title: 'Actions and forms/Button',
  component: Button,
  args: { children: 'Button', variant: 'default', size: 'default', disabled: false },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    size: { control: 'select', options: [...SIZES, ...ICON_SIZES] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Outline: Story = { args: { variant: 'outline' } };

export const Secondary: Story = { args: { variant: 'secondary' } };

export const Ghost: Story = { args: { variant: 'ghost' } };

export const Destructive: Story = { args: { variant: 'destructive', children: 'Delete' } };

export const LinkVariant: Story = { name: 'Link', args: { variant: 'link' } };

export const Disabled: Story = { args: { disabled: true } };

export const Sizes: Story = {
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      {SIZES.map(size => (
        <Button key={size} {...args} size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
};

export const WithIcon: Story = {
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args}>
        <SearchIcon data-icon="inline-start" />
        Search
      </Button>
      <Button {...args} variant="outline">
        Continue
        <ArrowRightIcon data-icon="inline-end" />
      </Button>
    </div>
  ),
};

export const IconOnly: Story = {
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      {ICON_SIZES.map(size => (
        <Button key={size} {...args} variant="outline" size={size} aria-label="Add">
          <PlusIcon />
        </Button>
      ))}
      <Button {...args} variant="destructive" size="icon" aria-label="Delete">
        <Trash2Icon />
      </Button>
    </div>
  ),
};

export const AllVariants: Story = {
  render: args => (
    <div className="grid grid-cols-[auto_repeat(4,auto)] items-center gap-3">
      {VARIANTS.map(variant =>
        [
          <span key={variant} className="text-xs text-muted-foreground">
            {variant}
          </span>,
          ...SIZES.map(size => (
            <Button key={`${variant}-${size}`} {...args} variant={variant} size={size} />
          )),
        ].flat()
      )}
    </div>
  ),
};
