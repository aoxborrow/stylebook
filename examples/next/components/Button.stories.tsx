import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Button } from '@/components/Button';

const meta = {
  title: 'Actions and forms/Button',
  component: Button,
  args: { children: 'Save' },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Outline: Story = { args: { variant: 'outline' } };

export const Disabled: Story = { args: { disabled: true } };
