import { readTokens, splitTokens } from './colors.ts';

describe('readTokens', () => {
  test("reads shadcn's theme: variables under :root and .dark, made colors by @theme inline", () => {
    const css = `@import 'tailwindcss';

@theme inline {
  --color-background: var(--background);
  --color-primary: var(--primary);
  --color-gray-50: var(--gray-50);
  --radius-lg: var(--radius);
}

/* --primary: not this one; */
:root,
.light {
  --radius: 0.625rem;
  --background: oklch(1 0 0);
  --primary: var(--color-grape-600);
  --gray-50: #fafafa;
}

.dark {
  --background: oklch(0.145 0 0);
  --gray-50: #fafafa;
}
`;
    expect(readTokens(css, 'app/theme.css')).toEqual([
      {
        name: 'background',
        id: 'token-background',
        light: 'oklch(1 0 0)',
        dark: 'oklch(0.145 0 0)',
        source: 'app/theme.css:14',
        paint: 'var(--background)',
      },
      {
        name: 'primary',
        id: 'token-primary',
        light: 'grape-600',
        dark: undefined,
        source: 'app/theme.css:15',
        paint: 'var(--primary)',
      },
      {
        name: 'gray-50',
        id: 'token-gray-50',
        light: '#fafafa',
        dark: undefined,
        source: 'app/theme.css:16',
        paint: 'var(--gray-50)',
      },
    ]);
  });

  test('reads a Tailwind theme: the --color-* variables of @theme, and what .dark sets', () => {
    const css = `@theme {
  --font-sans: Inter, sans-serif;
  --color-page: #ffffff;
  --color-accent: --theme(--color-fire-300);
}

@layer base {
  .dark {
    --color-page: #101014;
  }
}
`;
    expect(readTokens(css, 'app/theme.css')).toEqual([
      {
        name: 'page',
        id: 'token-page',
        light: '#ffffff',
        dark: '#101014',
        source: 'app/theme.css:3',
        paint: 'var(--color-page, #ffffff)',
      },
      {
        name: 'accent',
        id: 'token-accent',
        light: 'fire-300',
        dark: undefined,
        source: 'app/theme.css:4',
        paint: 'var(--color-accent, var(--color-fire-300))',
      },
    ]);
  });

  test('reads both from a Tailwind theme that also makes a color of a variable', () => {
    const css = `@theme {
  --color-page: #ffffff;
}

@theme inline {
  --color-tool: var(--tool);
}

:root {
  --radius: 0.375rem;
}
`;
    expect(readTokens(css, 'app/theme.css').map(token => token.name)).toEqual(['page']);
    expect(
      readTokens(`${css}\n:root {\n  --tool: #2563eb;\n}\n`, 'app/theme.css').map(
        token => token.name
      )
    ).toEqual(['page']);
    expect(
      readTokens(css.replace('--radius: 0.375rem;', '--tool: #2563eb;'), 'app/theme.css').map(
        token => token.name
      )
    ).toEqual(['tool', 'page']);
  });

  test('a file with no theme has no tokens', () => {
    expect(readTokens('body { color: red; }', 'app.css')).toEqual([]);
  });
});

describe('splitTokens', () => {
  test('three or more tokens that differ only in a shade number are a scale', () => {
    const token = (name: string) => ({
      name,
      id: `token-${name}`,
      light: '#808080',
      source: 'theme.css:1',
      paint: `var(--${name})`,
    });
    const { tokens, scales } = splitTokens(
      ['background', 'ui-50', 'ui-100', 'ui-200', 'chart-1', 'chart-2'].map(token),
      'theme.css'
    );
    expect(tokens.map(({ name }) => name)).toEqual(['background', 'chart-1', 'chart-2']);
    expect(scales).toEqual([
      {
        name: 'ui',
        id: 'token-ui',
        source: 'theme.css:1',
        shades: ['50', '100', '200'].map(shade => ({
          shade,
          value: `var(--ui-${shade})`,
          hex: '#808080',
        })),
      },
    ]);
  });
});
