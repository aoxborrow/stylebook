import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { PlanCard } from '@/components/PlanCard';

const meta = {
  title: 'Layout/PlanCard',
  component: PlanCard,
  args: { name: 'Team', price: '$20' },
  decorators: [
    Story => (
      <div className="w-[263px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PlanCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {};

export const Featured: Story = { args: { tone: 'featured', name: 'Business', price: '$80' } };
