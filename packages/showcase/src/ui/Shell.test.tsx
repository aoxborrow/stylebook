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
  localStorage.clear();
  delete document.documentElement.dataset.showcaseNav;
});

const panelIsOpen = () => document.documentElement.dataset.showcaseNav === 'open';

describe('the rail', () => {
  test("opens the panel, and the panel's edge closes it", () => {
    render(<Panel />);
    expect(panelIsOpen()).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Open the Showcase panel' }));
    expect(panelIsOpen()).toBe(true);
    // the edge of the panel, and the button in its head
    const closers = screen.getAllByRole('button', { name: 'Close the Showcase panel' });
    expect(closers).toHaveLength(2);
    fireEvent.click(closers[0]);
    expect(panelIsOpen()).toBe(false);
    // and it is remembered
    expect(localStorage.getItem('showcase-nav-open')).toBe('false');
  });

  test('Ctrl+B and Command+B open and close it from the keyboard', () => {
    render(<Panel />);
    fireEvent.keyDown(window, { key: 'b', ctrlKey: true });
    expect(panelIsOpen()).toBe(true);
    fireEvent.keyDown(window, { key: 'B', metaKey: true });
    expect(panelIsOpen()).toBe(false);
    // a plain b is a letter, and with Shift or Alt it is another shortcut
    fireEvent.keyDown(window, { key: 'b' });
    fireEvent.keyDown(window, { key: 'b', ctrlKey: true, shiftKey: true });
    expect(panelIsOpen()).toBe(false);
  });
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
