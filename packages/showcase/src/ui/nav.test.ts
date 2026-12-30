import type { Manifest } from '../manifest.ts';
import { buildNav, buildSearch } from './nav.ts';

const manifest: Manifest = {
  title: 'Showcase',
  categories: [
    {
      name: 'Labels',
      slug: 'labels',
      components: [
        {
          slug: 'labels-badge',
          name: 'Badge',
          title: 'Labels/Badge',
          category: 'Labels',
          path: 'components/ui/badge.stories.tsx',
          file: 'components/ui/badge.tsx',
          stories: [
            { exportName: 'Default', name: 'Default', id: 'labels-badge--default', line: 9 },
          ],
          variants: [],
        },
      ],
    },
  ],
  patterns: [{ id: 'board', name: 'Board', file: 'patterns/Board.pattern.tsx' }],
  icons: [{ id: 'custom', label: 'Custom', source: 'components/icons', custom: true, icons: [] }],
  colors: [{ slug: 'tokens', label: 'Tokens', palettes: [], tokens: [] }],
  scales: [
    {
      slug: 'radius',
      label: 'Radius',
      tokens: [{ name: 'lg', id: 'radius-lg', className: 'rounded-lg', variable: '--radius-lg' }],
    },
  ],
  typography: {
    sample: 'Sample',
    sections: [{ id: 'type-scale', label: 'Type scale', specimens: [] }],
  },
};

describe('buildNav', () => {
  test('lists the six sections, the reference ones closed until they are opened', () => {
    expect(
      buildNav(manifest).map(section => [section.label, section.href, section.closed ?? false])
    ).toEqual([
      ['Components', '/', false],
      ['Patterns', '/patterns', false],
      ['Typography', '/typography', true],
      ['Icons', '/icons', true],
      ['Colors', '/colors', true],
      ['Theme', '/theme', true],
    ]);
  });

  test("the theme's scales are places on its one page", () => {
    const theme = buildNav(manifest).find(section => section.label === 'Theme');
    expect(theme?.items).toEqual([{ label: 'Radius', href: '/theme#radius', count: 1 }]);
  });
});

describe('buildSearch', () => {
  test('has a step of the theme by the class that uses it', () => {
    expect(buildSearch(manifest).find(entry => entry.kind === 'token')).toEqual({
      kind: 'token',
      label: 'rounded-lg',
      href: '/theme#radius-lg',
      path: 'Theme / Radius',
    });
  });
});
