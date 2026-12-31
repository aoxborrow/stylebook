import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { BellIcon, BookmarkIcon, StarIcon } from 'lucide-react';
import { Toggle } from '@/components/ui/toggle';

const VARIANTS = ['default', 'outline'] as const;
const SIZES = ['sm', 'default', 'lg'] as const;

/** A button that stays pressed while it is on. */
const meta = {
  title: 'Actions and forms/Toggle',
  component: Toggle,
  args: {
    children: 'Bookmark',
    variant: 'default',
    size: 'default',
    defaultPressed: false,
    disabled: false,
  },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    size: { control: 'select', options: SIZES },
  },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Outline: Story = { args: { variant: 'outline' } };

export const Pressed: Story = { args: { defaultPressed: true } };

export const Disabled: Story = { args: { disabled: true } };

export const DisabledPressed: Story = { args: { disabled: true, defaultPressed: true } };

export const Sizes: Story = {
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      {SIZES.map(size => (
        <Toggle key={size} {...args} variant="outline" size={size}>
          {size}
        </Toggle>
      ))}
    </div>
  ),
};

export const WithIcon: Story = {
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle {...args}>
        <BookmarkIcon data-icon="inline-start" />
        Bookmark
      </Toggle>
      <Toggle {...args} variant="outline" defaultPressed>
        <BellIcon data-icon="inline-start" />
        Alerts
      </Toggle>
    </div>
  ),
};

export const IconOnly: Story = {
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      {SIZES.map(size => (
        <Toggle key={size} {...args} variant="outline" size={size} aria-label="Add to favorites">
          <StarIcon />
        </Toggle>
      ))}
    </div>
  ),
};

// each variant at each size, off and on
export const AllVariants: Story = {
  render: args => (
    <div className="grid grid-cols-[auto_repeat(6,auto)] items-center gap-3">
      {VARIANTS.flatMap(variant => [
        <span key={variant} className="text-xs text-muted-foreground">
          {variant}
        </span>,
        ...SIZES.flatMap(size => [
          <Toggle key={`${variant}-${size}-off`} {...args} variant={variant} size={size} />,
          <Toggle
            key={`${variant}-${size}-on`}
            {...args}
            variant={variant}
            size={size}
            defaultPressed
          />,
        ]),
      ])}
    </div>
  ),
};
