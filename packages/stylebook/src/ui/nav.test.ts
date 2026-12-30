import type { Manifest } from '../manifest.ts';
import { buildNav, buildSearch } from './nav.ts';

const manifest: Manifest = {
  title: 'Stylebook',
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
    prose: [],
    sections: [{ id: 'type-scale', label: 'Type scale', specimens: [] }],
  },
  pages: [],
};

const withPages: Manifest = {
  ...manifest,
  typography: {
    ...manifest.typography,
    prose: [{ id: 'prose', label: 'Prose', className: 'prose' }],
  },
  pages: [
    { slug: 'tools', label: 'Tools', file: 'stylebook/ToolColors.tsx', section: 'colors' },
    { slug: 'voice', label: 'Voice', file: 'stylebook/Voice.tsx' },
  ],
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

describe("the project's own pages", () => {
  test('one that names a section is listed at the end of it', () => {
    const colors = buildNav(withPages).find(section => section.label === 'Colors');
    expect(colors?.items.map(item => [item.label, item.href])).toEqual([
      ['Tokens', '/colors/tokens'],
      ['Tools', '/pages/tools'],
    ]);
  });

  test('the rest are under Pages, the last section, whose name opens the first', () => {
    const sections = buildNav(withPages);
    expect(sections[sections.length - 1]).toEqual({
      label: 'Pages',
      href: '/pages/voice',
      items: [{ label: 'Voice', href: '/pages/voice' }],
    });
    expect(buildNav(manifest).map(section => section.label)).not.toContain('Pages');
  });

  test('one that names a section the project has nothing in is under Pages too', () => {
    const sections = buildNav({ ...withPages, colors: [] });
    expect(sections.map(section => section.label)).not.toContain('Colors');
    expect(sections[sections.length - 1].items.map(item => item.label)).toEqual(['Tools', 'Voice']);
  });

  test('the search finds them, by the file each is written in', () => {
    expect(buildSearch(withPages).filter(entry => entry.kind === 'page')).toEqual([
      { kind: 'page', label: 'Tools', href: '/pages/tools', path: 'stylebook/ToolColors.tsx' },
      { kind: 'page', label: 'Voice', href: '/pages/voice', path: 'stylebook/Voice.tsx' },
    ]);
  });
});

describe('the prose classes', () => {
  test('come first on the typography page', () => {
    const typography = buildNav(withPages).find(section => section.label === 'Typography');
    expect(typography?.items).toEqual([
      { label: 'Prose', href: '/typography#prose' },
      { label: 'Type scale', href: '/typography#type-scale' },
    ]);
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
