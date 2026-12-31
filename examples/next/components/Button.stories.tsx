import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Button } from '@/components/Button';

const meta = {
  title: 'Actions and forms/Button',
  component: Button,
  // what the stylebook shows under the component's name, and Storybook in its docs
  parameters: { docs: { description: { component: 'Something to press, filled or outlined.' } } },
  args: { children: 'Save' },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Outline: Story = { args: { variant: 'outline' } };

export const Disabled: Story = { args: { disabled: true } };
