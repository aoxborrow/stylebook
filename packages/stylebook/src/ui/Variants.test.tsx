import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { VariantSet } from '../manifest.ts';
import { Variants } from './Variants.tsx';

const set: VariantSet = {
  component: 'Button',
  name: 'buttonVariants',
  source: 'components/ui/button.tsx:5',
  dimensions: [
    { prop: 'variant', values: ['default', 'outline'], default: 'default' },
    { prop: 'size', values: ['sm', 'icon', 'lg'], default: 'sm' },
    { prop: 'pressed', values: ['true', 'false'] },
  ],
};

function Button({
  variant,
  size,
  pressed,
  children,
}: {
  variant?: string;
  size?: string;
  pressed?: boolean;
  children?: ReactNode;
}) {
  return (
    <button data-variant={variant} data-size={size} data-pressed={String(pressed)}>
      {children}
    </button>
  );
}

// the component as the story draws it, and not the caption's copy button
const cells = (selector: string) =>
  document.querySelectorAll(`[data-stylebook-cell] ${selector}`).length;

describe('Variants', () => {
  test('draws each value of each dimension, and every pair of the first two', () => {
    render(<Variants set={set} Component={Button} id="button--variants" />);
    // a row for each dimension: 2 + 3 + 2, then the grid: 2 x 3
    expect(cells('button')).toBe(7 + 6);
    // a row changes one prop and leaves the others to the component
    expect(cells('button[data-variant="outline"][data-size="undefined"]')).toBe(0);
    expect(cells('button[data-variant="outline"]:not([data-size])')).toBe(1);
    expect(cells('button[data-variant="outline"][data-size="lg"]')).toBe(1);
    // cva's true and false keys are the booleans
    expect(cells('button[data-pressed="true"]')).toBe(1);
    expect(cells('button[data-pressed="false"]')).toBe(1);
  });

  test('names the story, says where it is read from and marks a default', () => {
    render(<Variants set={set} Component={Button} id="button--variants" />);
    expect(screen.getByText('Button variants')).toBeInTheDocument();
    expect(screen.getByText('components/ui/button.tsx:5')).toBeInTheDocument();
    expect(screen.getByText('sm · default')).toBeInTheDocument();
    expect(document.getElementById('button--variants')).toBeInTheDocument();
  });

  test("puts the component's name inside it, the file's sample, or a mark in an icon size", () => {
    const { unmount } = render(<Variants set={set} Component={Button} id="a" />);
    expect(document.querySelector('button[data-variant="outline"]')).toHaveTextContent('Button');
    expect(document.querySelector('button[data-size="icon"]')).toHaveTextContent('+');
    unmount();
    render(<Variants set={{ ...set, sample: 'Save' }} Component={Button} id="b" />);
    expect(document.querySelector('button[data-variant="outline"]')).toHaveTextContent('Save');
  });

  test('a set with no dimensions is the component drawn once', () => {
    render(<Variants set={{ ...set, name: '', dimensions: [] }} Component={Button} id="c" />);
    expect(cells('button')).toBe(1);
    expect(screen.getByText('Button', { selector: 'div' })).toBeInTheDocument();
  });

  describe('a component that throws', () => {
    const Broken = () => {
      throw new Error('needs its parent');
    };
    beforeEach(() => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
    });
    afterEach(() => {
      vi.restoreAllMocks();
    });

    test('is left off the page', () => {
      const { container } = render(<Variants set={set} Component={Broken} id="d" />);
      expect(container).toBeEmptyDOMElement();
    });

    test('shows its error where its own file asked for it', () => {
      render(<Variants set={set} Component={Broken} id="e" strict />);
      expect(screen.getByText('Button variants: needs its parent')).toBeInTheDocument();
    });
  });
});
