import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import Callout from './Callout.astro';

// stories of an Astro component: the component, its props as args, and the markup that goes
// inside it as slot. The site's dev server draws them, since a browser can't run the component
const meta = {
  title: 'Feedback/Callout',
  component: Callout,
  parameters: {
    docs: { description: { component: 'A note set apart from the text around it.' } },
  },
  args: { title: 'Heads up' },
  slot: 'The stylebook is served by <code>astro dev</code> only.',
} satisfies Meta<typeof Callout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Note: Story = {};

export const Warning: Story = {
  args: { title: 'Careful', tone: 'warning' },
  slot: 'A build has <strong>none</strong> of it.',
};

// a named slot, by its name
export const WithAction: Story = {
  slots: { action: '<a href="/stylebook">Open the stylebook</a>' },
};
