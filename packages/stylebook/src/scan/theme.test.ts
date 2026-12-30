import { readScales } from './theme.ts';

const scale = (source: string, slug: string) =>
  readScales(source, 'app.css').find(found => found.slug === slug)!;

describe('readScales', () => {
  test("reads shadcn's radii: one --radius under :root, and the steps worked out from it", () => {
    const css = `@theme inline {
  --color-primary: var(--primary);
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-lg: var(--radius);
  /* --radius-xl: not this one; */
  --radius-card: 1.25rem;
}

:root {
  --radius: 0.625rem;
  --primary: black;
}
`;
    const radius = scale(css, 'radius');
    expect(radius.base).toEqual({
      name: 'radius',
      id: 'radius-radius',
      className: undefined,
      variable: '--radius',
      value: '0.625rem',
      dark: undefined,
      source: 'app.css:10',
    });
    expect(
      radius.tokens.map(token => [token.name, token.className, token.value, token.source])
    ).toEqual([
      ['xs', 'rounded-xs', undefined, undefined],
      ['sm', 'rounded-sm', 'calc(var(--radius) * 0.6)', 'app.css:3'],
      ['md', 'rounded-md', undefined, undefined],
      ['lg', 'rounded-lg', 'var(--radius)', 'app.css:4'],
      ['xl', 'rounded-xl', undefined, undefined],
      ['2xl', 'rounded-2xl', undefined, undefined],
      ['3xl', 'rounded-3xl', undefined, undefined],
      ['4xl', 'rounded-4xl', undefined, undefined],
      // a step the theme adds has no Tailwind class to count on
      ['card', undefined, '1.25rem', 'app.css:6'],
    ]);
  });

  test('reads shadows a theme sets for light and dark, past the line that only passes them on', () => {
    const css = `:root {
  --shadow-sm: 0 1px 3px 0px hsl(0 0% 0% / 0.1);
  --spacing: 0.3rem;
}

.dark {
  --shadow-sm: 0 1px 3px 0px hsl(0 0% 0% / 0.4);
}

@theme inline {
  --shadow-sm: var(--shadow-sm);
}
`;
    const small = scale(css, 'shadows').tokens.find(token => token.name === 'sm');
    expect(small).toEqual({
      name: 'sm',
      id: 'shadows-sm',
      className: 'shadow-sm',
      variable: '--shadow-sm',
      value: '0 1px 3px 0px hsl(0 0% 0% / 0.1)',
      dark: '0 1px 3px 0px hsl(0 0% 0% / 0.4)',
      source: 'app.css:2',
    });
    expect(scale(css, 'spacing').base).toMatchObject({ value: '0.3rem', source: 'app.css:3' });
  });

  test("a project with no theme file has Tailwind's own steps, with nothing written for them", () => {
    const scales = readScales('', '');
    expect(scales.map(found => [found.slug, found.tokens.length, found.base])).toEqual([
      ['radius', 8, undefined],
      ['shadows', 7, undefined],
      ['spacing', 14, undefined],
    ]);
    expect(scales[2].tokens[0]).toEqual({ name: '0.5', id: 'spacing-0-5', variable: '--spacing' });
  });
});
