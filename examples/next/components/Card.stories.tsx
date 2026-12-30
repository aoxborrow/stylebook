import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Card } from '@/components/Card';

const meta = {
  title: 'Layout/Card',
  component: Card,
  args: { title: 'Billing', children: 'Your plan renews on 1 March.' },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongTitle: Story = {
  args: { title: 'A title long enough to wrap onto a second line on a narrow screen' },
};
