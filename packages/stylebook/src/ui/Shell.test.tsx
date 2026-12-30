import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import type { NavSection } from './nav.ts';
import { rememberLists } from './panel.ts';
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
      <Shell title="Stylebook" sections={sections} search={[]} onToggleTheme={() => {}}>
        <div data-testid="page">{path}</div>
      </Shell>
    </RouterProvider>
  );
}

const page = () => screen.getByTestId('page').textContent;
const link = (name: string) => screen.queryByRole('link', { name });
const arrow = (name: RegExp) => screen.getByRole('button', { name });

beforeEach(() => {
  if (!('scrollIntoView' in Element.prototype)) {
    Object.assign(Element.prototype, { scrollIntoView: () => {} });
  }
  localStorage.clear();
  rememberLists(new Map());
  delete document.documentElement.dataset.stylebookNav;
});

const panelIsOpen = () => document.documentElement.dataset.stylebookNav === 'open';

describe('the rail', () => {
  test("opens the panel, and the panel's edge closes it", () => {
    render(<Panel />);
    expect(panelIsOpen()).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Open the Stylebook panel' }));
    expect(panelIsOpen()).toBe(true);
    // the edge of the panel, and the button in its head
    const closers = screen.getAllByRole('button', { name: 'Close the Stylebook panel' });
    expect(closers).toHaveLength(2);
    fireEvent.click(closers[0]);
    expect(panelIsOpen()).toBe(false);
    // and it is remembered
    expect(localStorage.getItem('stylebook-nav-open')).toBe('false');
  });

  test('Ctrl+B or Command+B opens and closes it from the keyboard', () => {
    render(<Panel />);
    fireEvent.keyDown(document.body, { key: 'b', ctrlKey: true });
    expect(panelIsOpen()).toBe(true);
    fireEvent.keyDown(document.body, { key: 'b', metaKey: true });
    expect(panelIsOpen()).toBe(false);
    // from a field too, as an editor's side bar does
    fireEvent.keyDown(screen.getByRole('textbox', { name: /Find a component/ }), {
      key: 'b',
      metaKey: true,
    });
    expect(panelIsOpen()).toBe(true);
    // a B alone is a letter, and with Shift it is the browser's
    fireEvent.keyDown(document.body, { key: 'b' });
    fireEvent.keyDown(document.body, { key: 'B', metaKey: true, shiftKey: true });
    expect(panelIsOpen()).toBe(true);
  });

  test('a component that listens for the same keys does not hear them', () => {
    render(<Panel />);
    const heard = vi.fn();
    window.addEventListener('keydown', heard);
    fireEvent.keyDown(document.body, { key: 'b', metaKey: true });
    fireEvent.keyDown(document.body, { key: 'a', metaKey: true });
    window.removeEventListener('keydown', heard);
    expect(heard).toHaveBeenCalledTimes(1);
  });

  test('a letter typed in a field, or in a menu, is left alone', () => {
    render(
      <>
        <Panel />
        <input aria-label="A field" />
        <div role="menu">
          <button role="menuitem">Paste</button>
        </div>
      </>
    );
    fireEvent.keyDown(screen.getByLabelText('A field'), { key: 'p' });
    fireEvent.keyDown(screen.getByRole('menuitem'), { key: 'p' });
    expect(panelIsOpen()).toBe(false);
  });

  test('a slash, and Ctrl+K or Command+K, open the panel at its search box', () => {
    render(<Panel />);
    const box = screen.getByRole('textbox', { name: /Find a component/ });
    fireEvent.keyDown(window, { key: '/' });
    expect(panelIsOpen()).toBe(true);
    expect(box).toHaveFocus();
    // from the box, the palette's keys close it again
    fireEvent.keyDown(box, { key: 'k', metaKey: true });
    expect(panelIsOpen()).toBe(false);
    expect(box).not.toHaveFocus();
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(panelIsOpen()).toBe(true);
    expect(box).toHaveFocus();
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

  test('a section that closes takes its lists with it', () => {
    render(<Panel />);
    fireEvent.click(arrow(/List what is in Layout/));
    fireEvent.click(arrow(/Close the list of Components/));
    expect(link('Layout')).not.toBeInTheDocument();
    fireEvent.click(arrow(/List what is in Components/));
    expect(link('Layout')).toBeInTheDocument();
    expect(link('Card')).not.toBeInTheDocument();
  });

  test('with Option held, an arrow opens and closes every list beside it', () => {
    render(<Panel />);
    fireEvent.click(arrow(/List what is in Layout/), { altKey: true });
    expect(link('Card')).toBeInTheDocument();
    expect(link('Badge')).toBeInTheDocument();
    // not the other sections
    expect(link('Type scale')).not.toBeInTheDocument();
    fireEvent.click(arrow(/Close the list of Labels/), { altKey: true });
    expect(link('Card')).not.toBeInTheDocument();
    expect(link('Badge')).not.toBeInTheDocument();
  });

  test("with Option held, a section's arrow opens and closes every list in it", () => {
    render(<Panel />);
    fireEvent.click(arrow(/Close the list of Components/));
    fireEvent.click(arrow(/List what is in Components/), { altKey: true });
    expect(link('Card')).toBeInTheDocument();
    expect(link('Badge')).toBeInTheDocument();
    fireEvent.click(arrow(/Close the list of Components/), { altKey: true });
    fireEvent.click(arrow(/List what is in Components/));
    expect(link('Card')).not.toBeInTheDocument();
  });

  test('what was open is still open when the panel is mounted again, as a router may', () => {
    const first = render(<Panel />);
    fireEvent.click(arrow(/List what is in Layout/));
    fireEvent.click(arrow(/Close the list of Components/));
    fireEvent.click(arrow(/List what is in Components/));
    fireEvent.click(arrow(/List what is in Labels/));
    first.unmount();
    // on another page: its own list opens, and the one opened by hand is as it was left
    render(<Panel start="/typography" />);
    expect(link('Badge')).toBeInTheDocument();
    expect(link('Card')).not.toBeInTheDocument();
    expect(link('Type scale')).toBeInTheDocument();
  });

  test('a page opened by its address has its list open from the start', () => {
    render(<Panel start="/components/labels" />);
    expect(link('Badge')).toBeInTheDocument();
    expect(link('Card')).not.toBeInTheDocument();
  });
});
