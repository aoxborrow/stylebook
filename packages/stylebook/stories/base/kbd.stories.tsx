import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { CommandIcon } from 'lucide-react';
import { Kbd, KbdGroup } from '@/components/ui/kbd';

/** A key or a keyboard shortcut, drawn as keys. */
const meta = {
  title: 'Data display/Kbd',
  component: Kbd,
  args: { children: 'K' },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Word: Story = { args: { children: 'Enter' } };

export const WithIcon: Story = {
  render: args => (
    <Kbd {...args}>
      <CommandIcon />
    </Kbd>
  ),
};

// the keys of one shortcut, side by side
export const Group: Story = {
  render: args => (
    <KbdGroup>
      <Kbd {...args}>⌘</Kbd>
      <Kbd {...args}>K</Kbd>
    </KbdGroup>
  ),
};

export const InText: Story = {
  render: args => (
    <p className="text-sm text-muted-foreground">
      Press <Kbd {...args}>/</Kbd> to search the files
    </p>
  ),
};
