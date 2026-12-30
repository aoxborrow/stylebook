import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { formatHex } from 'culori';
import type { ColorPage, Palette, Token } from '../manifest.ts';
import { importDefault, type ResolvedConfig } from './config.ts';
import { lineAt } from './files.ts';

type Families = Record<string, string | Record<string, string>>;

const hex = (value: string) => {
  try {
    return formatHex(value) ?? value;
  } catch {
    return value;
  }
};

// Tailwind's own palettes, from the copy the project has installed. A project without Tailwind
// has none. It is read with a require made here, which a bundler leaves to Node
function tailwindFamilies(root: string): Families {
  try {
    const require = createRequire(path.join(root, 'package.json'));
    const loaded = require(require.resolve('tailwindcss/colors')) as Families & {
      default?: Families;
    };
    return loaded.default ?? loaded;
  } catch {
    return {};
  }
}

// the families with shades, leaving out the single colors (black, white, transparent)
const palettesOf = (families: Families, sourceOf: (name: string) => string): Palette[] =>
  Object.entries(families).flatMap(([name, shades]) =>
    typeof shades === 'string' || typeof shades !== 'object' || shades === null
      ? []
      : [
          {
            name,
            id: `color-${name}`,
            source: sourceOf(name),
            shades: Object.entries(shades).map(([shade, value]) => ({
              shade,
              value,
              hex: hex(value),
            })),
          },
        ]
  );

// the project's palettes where it keeps them in a module of its own (tailwind.colors.js): its
// default export, with the line each family is written on as a key
async function modulePalettes(root: string, file: string): Promise<Palette[]> {
  const full = path.join(root, file);
  const source = fs.readFileSync(full, 'utf8');
  const families = (await importDefault<Families>(full)) ?? {};
  return palettesOf(families, name => {
    const at = new RegExp(`^\\s*['"]?${name}['"]?: `, 'm').exec(source)?.index;
    return at === undefined ? file : `${file}:${String(lineAt(source, at))}`;
  });
}

// a block's text, from the brace after its opening to the one that closes it
export function block(
  css: string,
  opening: RegExp,
  from = 0
): { text: string; start: number } | undefined {
  const match = new RegExp(opening.source, opening.flags.replace('g', '')).exec(css.slice(from));
  if (!match) return undefined;
  const open = css.indexOf('{', from + match.index);
  let depth = 0;
  for (let index = open; index < css.length; index++) {
    if (css[index] === '{') depth++;
    else if (css[index] === '}' && --depth === 0) {
      return { text: css.slice(open + 1, index), start: open + 1 };
    }
  }
  return undefined;
}

export interface Declaration {
  name: string;
  value: string;
  // where it is in the block's text
  index: number;
}

export const declarations = (css: string): Declaration[] =>
  [...css.matchAll(/(?:^|[\s;{])--([a-z0-9-]+):\s*([^;]+);/g)].map(match => ({
    name: match[1],
    value: match[2].replace(/\s+/g, ' ').trim(),
    index: match.index + match[0].indexOf('--'),
  }));

// var(--color-grape-600) reads grape-600, and any other value stays as written
const short = (value: string) => value.replace(/^(?:var|--theme)\(--color-([a-z0-9-]+)\)$/, '$1');

export const ROOT_BLOCK = /(^|\n)[^\n{}@]*:root[^{]*\{/;
export const DARK_BLOCK = /(^|\n)\s*\.dark\b[^{]*\{/;
const THEME_INLINE = /@theme\s+inline\s*\{/;
const THEME_BLOCK = /@theme\s*(static\s*)?\{/;

// a theme file's text with its comments blanked, not cut, so every declaration keeps its line
export const withoutComments = (source: string) =>
  source.replace(/\/\*[\s\S]*?\*\//g, comment => comment.replace(/[^\n]/g, ' '));

// the theme's color tokens, read from the project's theme file as text. Two shapes are known.
//
// shadcn's: a token is a variable (--primary) that :root sets for the light theme and .dark
// for the dark one, and @theme inline makes a color of it (--color-primary, so bg-primary).
//
// Tailwind's own: every --color-* variable of the @theme block, with what it is set to there
// and what .dark sets it to
export function readTokens(source: string, file: string): Token[] {
  const css = withoutComments(source);
  const dark = new Map(
    declarations(block(css, DARK_BLOCK)?.text ?? '').map(({ name, value }) => [name, value])
  );
  const inline = block(css, THEME_INLINE);
  // the variables @theme inline makes colors of: --color-primary: var(--primary)
  const colors = new Map(
    declarations(inline?.text ?? '').flatMap(({ name, value }) => {
      const variable = /^var\(--([a-z0-9-]+)\)$/.exec(value)?.[1];
      return name.startsWith('color-') && variable ? [[variable, name.slice(6)] as const] : [];
    })
  );
  // the two ways a theme names its colors, and a file may use both (a Tailwind theme that
  // also makes a few colors of variables set elsewhere): shadcn's first, in the order :root
  // sets them, then the --color-* variables @theme sets itself
  const root = block(css, ROOT_BLOCK);
  const fromRoot: Token[] =
    colors.size > 0 && root
      ? declarations(root.text).flatMap(({ name: variable, value: light, index }) => {
          const name = colors.get(variable);
          if (name === undefined) return [];
          const inDark = dark.get(variable);
          return [
            {
              name,
              id: `token-${name}`,
              light: short(light),
              dark: inDark === undefined || inDark === light ? undefined : short(inDark),
              source: `${file}:${String(lineAt(css, root.start + index))}`,
              paint: `var(--${variable})`,
            },
          ];
        })
      : [];
  const theme = block(css, THEME_BLOCK);
  const named = new Set(fromRoot.map(token => token.name));
  const fromTheme: Token[] = theme
    ? declarations(theme.text)
        .filter(({ name }) => name.startsWith('color-') && !named.has(name.slice(6)))
        .map(({ name: variable, value: light, index }) => {
          const name = variable.slice(6);
          const inDark = dark.get(variable);
          return {
            name,
            id: `token-${name}`,
            light: short(light),
            dark: inDark === undefined || inDark === light ? undefined : short(inDark),
            source: `${file}:${String(lineAt(css, theme.start + index))}`,
            // --theme(--color-fire-300), which only a theme file can say, is var() in a
            // style. Tailwind leaves a token no class uses out of the CSS, so the value is
            // the fallback
            paint: `var(--${variable}, ${light.replace(/--theme\(/g, 'var(')})`,
          };
        })
    : [];
  return [...fromRoot, ...fromTheme];
}

const SCALE_STEP = /^(.+)-(\d{2,3})$/;

// a token that is one step of a scale (gray-50 to gray-950), by the scale's name: three or more
// tokens that differ only in a shade number
const scaleOf = (token: Token, all: Token[]) => {
  const name = SCALE_STEP.exec(token.name)?.[1];
  const steps = all.filter(other => SCALE_STEP.exec(other.name)?.[1] === name);
  return name !== undefined && steps.length >= 3 ? name : undefined;
};

// the tokens apart: the single ones, in the order the theme writes them, and the scales among
// them, each as a palette whose swatches read the token, so they follow the theme
export function splitTokens(all: Token[], file: string): { tokens: Token[]; scales: Palette[] } {
  return {
    tokens: all.filter(token => scaleOf(token, all) === undefined),
    scales: [...new Set(all.flatMap(token => scaleOf(token, all) ?? []))].map(name => ({
      name,
      id: `token-${name}`,
      source: all.find(token => scaleOf(token, all) === name)?.source ?? file,
      shades: all
        .filter(token => scaleOf(token, all) === name)
        .map(token => ({
          shade: SCALE_STEP.exec(token.name)?.[2] ?? '',
          value: token.paint,
          hex: hex(token.light),
        })),
    })),
  };
}

// the colors, on up to three pages: Tailwind's palettes, the project's own, and the theme's
// tokens. A page with nothing on it is left out
export async function scanColors(config: ResolvedConfig): Promise<ColorPage[]> {
  const tailwind = tailwindFamilies(config.root);
  const themeFile = config.colors.theme;
  const themeSource =
    themeFile && fs.existsSync(path.join(config.root, themeFile))
      ? fs.readFileSync(path.join(config.root, themeFile), 'utf8')
      : undefined;
  const all = themeSource && themeFile ? readTokens(themeSource, themeFile) : [];
  const { tokens, scales } = splitTokens(all, themeFile ?? '');

  // a project that keeps its palettes in a module lists Tailwind's there too, the ones it
  // uses. Without one, Tailwind's are all of them and the project's own are the theme's scales
  const fromModule = config.colors.palettes
    ? await modulePalettes(config.root, config.colors.palettes)
    : undefined;
  const isTailwinds = (palette: Palette) => palette.name in tailwind;
  const tailwinds = fromModule
    ? fromModule.filter(isTailwinds)
    : palettesOf(tailwind, () => 'tailwindcss/colors');
  const custom = fromModule
    ? fromModule.filter(palette => !isTailwinds(palette))
    : scales.filter(scale => !(scale.name in tailwind));
  const tokenScales = fromModule ? scales : [];

  return [
    { slug: 'tailwind', label: 'Tailwind', palettes: tailwinds, tokens: [] },
    { slug: 'custom', label: 'Custom', palettes: custom, tokens: [] },
    { slug: 'tokens', label: 'Tokens', palettes: tokenScales, tokens },
  ].filter(page => page.palettes.length + page.tokens.length > 0);
}
