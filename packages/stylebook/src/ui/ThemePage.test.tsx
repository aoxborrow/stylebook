import { render, screen } from '@testing-library/react';
import type { Manifest, ThemeScale } from '../manifest.ts';
import { StylebookProvider } from './context.ts';
import { ThemePage } from './ThemePage.tsx';

const scales: ThemeScale[] = [
  {
    slug: 'radius',
    label: 'Radius',
    base: {
      name: 'radius',
      id: 'radius-radius',
      variable: '--radius',
      value: '0.625rem',
      source: 'app.css:60',
    },
    tokens: [
      {
        name: 'sm',
        id: 'radius-sm',
        className: 'rounded-sm',
        variable: '--radius-sm',
        value: 'calc(var(--radius) * 0.6)',
        source: 'app.css:40',
      },
      { name: 'xs', id: 'radius-xs', className: 'rounded-xs', variable: '--radius-xs' },
      {
        name: 'card',
        id: 'radius-card',
        variable: '--radius-card',
        value: '1.25rem',
        dark: '1rem',
        source: 'app.css:44',
      },
    ],
  },
  {
    slug: 'shadows',
    label: 'Shadows',
    tokens: [{ name: 'md', id: 'shadows-md', className: 'shadow-md', variable: '--shadow-md' }],
  },
  {
    slug: 'spacing',
    label: 'Spacing',
    tokens: [
      { name: '1', id: 'spacing-1', variable: '--spacing' },
      { name: '4', id: 'spacing-4', variable: '--spacing' },
    ],
  },
];

const manifest = { scales } as Manifest;
const loaders = {
  stories: () => Promise.reject(new Error()),
  pattern: () => Promise.reject(new Error()),
};

const page = () =>
  render(
    <StylebookProvider value={{ manifest, loaders }}>
      <ThemePage />
    </StylebookProvider>
  );

const token = (id: string) => document.querySelector<HTMLElement>(`[data-stylebook-token="${id}"]`);

describe('ThemePage', () => {
  test('has a place for each scale, and for its base value', () => {
    page();
    for (const id of ['radius', 'shadows', 'spacing', 'radius-radius', 'radius-sm', 'spacing-4']) {
      expect(document.getElementById(id)).toBeInTheDocument();
    }
    expect(screen.getByText('--radius')).toBeInTheDocument();
    expect(screen.getByText('0.625rem')).toBeInTheDocument();
    expect(screen.getByText('app.css:60')).toBeInTheDocument();
  });

  test('draws a step with the class that uses it, and says what the theme file writes', () => {
    page();
    expect(token('radius-sm')).toHaveClass('rounded-sm');
    expect(token('shadows-md')).toHaveClass('shadow-md');
    expect(screen.getByText('calc(var(--radius) * 0.6)')).toBeInTheDocument();
    // the steps the theme leaves alone say so
    expect(screen.getAllByText("Tailwind's default")).toHaveLength(2);
    // one the theme adds is drawn from its variable, and shows its dark value
    expect(token('radius-card')?.style.borderRadius).toBe('var(--radius-card)');
    expect(screen.getByText('dark: 1rem')).toBeInTheDocument();
  });

  test('draws a space as a bar, a multiple of the one unit', () => {
    page();
    expect(token('spacing-4')?.style.width).toBe('calc(var(--spacing, 0.25rem) * 4)');
  });

  test('each scale has an example made of plain boxes, drawn with the classes the parts use', () => {
    page();
    // the radius example: a card, a badge, a field and two buttons
    expect(screen.getByText('New project').closest('.rounded-xl')).toBeInTheDocument();
    expect(screen.getByText('Draft')).toHaveClass('rounded-4xl');
    expect(screen.getByText('Create')).toHaveClass('rounded-md');
    // the shadows example: a card, a menu and a dialog at three heights
    expect(screen.getByText('Card').closest('.shadow-xs')).toBeInTheDocument();
    expect(screen.getByText('Rename').closest('.shadow-md')).toBeInTheDocument();
    expect(screen.getByText('Dialog').closest('.shadow-lg')).toBeInTheDocument();
    // and each says which class a part is drawn with
    expect(screen.getByText('field, button')).toBeInTheDocument();
    expect(screen.getByText('card padding')).toBeInTheDocument();
  });
});
