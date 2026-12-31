import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { CheckIcon } from 'lucide-react';
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@/components/ui/avatar';

const SIZES = ['sm', 'default', 'lg'] as const;

// a picture with no request to make: a plain square as a data URL
const PICTURE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Crect width='8' height='8' fill='%233c7eb7'/%3E%3Ccircle cx='4' cy='3' r='1.5' fill='white'/%3E%3Cpath d='M1 8a3 3 0 0 1 6 0' fill='white'/%3E%3C/svg%3E";

/** A person's picture, or their initials where there is none. */
const meta = {
  title: 'Data display/Avatar',
  component: Avatar,
  args: { size: 'default' },
  argTypes: {
    size: { control: 'select', options: SIZES },
  },
  render: args => (
    <Avatar {...args}>
      <AvatarImage src={PICTURE} alt="Ana" />
      <AvatarFallback>AN</AvatarFallback>
    </Avatar>
  ),
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// with no picture, or one that fails to load, the initials show
export const Fallback: Story = {
  render: args => (
    <Avatar {...args}>
      <AvatarFallback>AN</AvatarFallback>
    </Avatar>
  ),
};

export const Sizes: Story = {
  render: args => (
    <div className="flex items-center gap-3">
      {SIZES.map(size => (
        <Avatar key={size} {...args} size={size}>
          <AvatarImage src={PICTURE} alt="Ana" />
          <AvatarFallback>AN</AvatarFallback>
        </Avatar>
      ))}
    </div>
  ),
};

// a badge sits on the corner, and holds an icon at the default and large sizes
export const WithBadge: Story = {
  render: args => (
    <div className="flex items-center gap-3">
      {SIZES.map(size => (
        <Avatar key={size} {...args} size={size}>
          <AvatarFallback>AN</AvatarFallback>
          <AvatarBadge>
            <CheckIcon />
          </AvatarBadge>
        </Avatar>
      ))}
    </div>
  ),
};

export const Group: Story = {
  render: args => (
    <AvatarGroup>
      {['AN', 'BE', 'CH'].map(initials => (
        <Avatar key={initials} {...args}>
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      ))}
      <AvatarGroupCount>+4</AvatarGroupCount>
    </AvatarGroup>
  ),
};
