import './Chip.css';

// a component that is only a CSS class: each story is the markup it is used with
export default {
  title: 'Data display/Chip',
  parameters: { docs: { description: { component: 'A small rounded label, as a CSS class.' } } },
};

export const Default = { render: () => '<span class="chip">Draft</span>' };

export const Accent = { render: () => '<span class="chip chip-accent">Published</span>' };

export const Row = {
  render: () =>
    '<div class="flex gap-2"><span class="chip">Astro</span><span class="chip">Preact</span><span class="chip chip-accent">New</span></div>',
};
