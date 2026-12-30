import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import type { NavSection } from './nav.ts';
import { RouterProvider } from './router.tsx';
import { Shell } from './Shell.tsx';

const sections: NavSection[] = [
  {
    label: 'Components',
    href: '/',
    items: [
      {
        label: 'Layout',
        href: '/components/layout',
        items: [{ label: 'Card', href: '/components/layout#layout-card' }],
      },
      {
        label: 'Labels',
        href: '/components/labels',
        items: [{ label: 'Badge', href: '/components/labels#labels-badge' }],
      },
    ],
  },
  {
    label: 'Typography',
    href: '/typography',
    closed: true,
    items: [{ label: 'Type scale', href: '/typography#type-scale' }],
  },
];

// the panel with a router that goes where its links say
function Panel({ start = '/' }: { start?: string }) {
  const [path, setPath] = useState(start);
  return (
    <RouterProvider value={{ path, base: '', navigate: href => setPath(href.split('#')[0]) }}>
      <Shell title="Showcase" sections={sections} search={[]} onToggleTheme={() => {}}>
        <div data-testid="page">{path}</div>
      </Shell>
    </RouterProvider>
  );
}

const page = () => screen.getByTestId('page').textContent;
const link = (name: string) => screen.queryByRole('link', { name });
const arrow = (name: RegExp) => screen.getByRole('button', { name });

beforeEach(() => {
  Element.prototype.scrollIntoView ??= () => {};
});

describe('the panel', () => {
  test('a category starts closed, and a section open unless it says closed', () => {
    render(<Panel />);
    expect(link('Layout')).toBeInTheDocument();
    expect(link('Card')).not.toBeInTheDocument();
    expect(link('Type scale')).not.toBeInTheDocument();
  });

  test("a category's name opens its page and its list", () => {
    render(<Panel />);
    fireEvent.click(screen.getByRole('link', { name: 'Layout' }));
    expect(page()).toBe('/components/layout');
    expect(link('Card')).toBeInTheDocument();
    // another category's name leaves the first one's list open
    fireEvent.click(screen.getByRole('link', { name: 'Labels' }));
    expect(page()).toBe('/components/labels');
    expect(link('Badge')).toBeInTheDocument();
    expect(link('Card')).toBeInTheDocument();
  });

  test('its arrow closes and opens the list without leaving the page', () => {
    render(<Panel />);
    fireEvent.click(screen.getByRole('link', { name: 'Layout' }));
    fireEvent.click(arrow(/Close the list of Layout/));
    expect(link('Card')).not.toBeInTheDocument();
    expect(page()).toBe('/components/layout');
    // the name opens it again, on the page that is already open
    fireEvent.click(screen.getByRole('link', { name: 'Layout' }));
    expect(link('Card')).toBeInTheDocument();
    // and the arrow opens a category whose page isn't
    fireEvent.click(arrow(/List what is in Labels/));
    expect(link('Badge')).toBeInTheDocument();
    expect(page()).toBe('/components/layout');
  });

  test("a section's name opens its page and its list, and its arrow closes it", () => {
    render(<Panel />);
    fireEvent.click(screen.getByRole('link', { name: 'Typography' }));
    expect(page()).toBe('/typography');
    expect(link('Type scale')).toBeInTheDocument();
    fireEvent.click(arrow(/Close the list of Typography/));
    expect(link('Type scale')).not.toBeInTheDocument();
    expect(page()).toBe('/typography');
  });

  test('a page opened by its address has its list open from the start', () => {
    render(<Panel start="/components/labels" />);
    expect(link('Badge')).toBeInTheDocument();
    expect(link('Card')).not.toBeInTheDocument();
  });
});
