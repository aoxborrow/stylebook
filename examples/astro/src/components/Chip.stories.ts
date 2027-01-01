import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import './Chip.css';

// a component that is only a CSS class: each story is the markup it is used with
const meta = {
  title: 'Data display/Chip',
  parameters: { docs: { description: { component: 'A small rounded label, as a CSS class.' } } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => '<span class="chip">Draft</span>' };

export const Accent: Story = { render: () => '<span class="chip chip-accent">Published</span>' };

export const Row: Story = {
  render: () =>
    '<div class="flex gap-2"><span class="chip">Astro</span><span class="chip">Preact</span><span class="chip chip-accent">New</span></div>',
};
