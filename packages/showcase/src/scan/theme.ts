import fs from 'node:fs';
import path from 'node:path';
import type { ThemeScale, ThemeToken } from '../manifest.ts';
import { block, DARK_BLOCK, declarations, ROOT_BLOCK, withoutComments } from './colors.ts';
import type { ResolvedConfig } from './config.ts';
import { lineAt } from './files.ts';

// the theme's scales other than color: the radii, the shadows and the spacing. Tailwind has a
// set of steps for each, and a theme changes them in its CSS file: shadcn's works every radius
// out from one --radius, and a theme made in a theme editor sets each shadow for light and dark.
// The steps are Tailwind's, and what the theme file says about each is read from its text

const RADII = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'];
const SHADOWS = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'];
// the multiples of --spacing worth seeing: a padding, a gap, a size
const SPACES = ['0.5', '1', '1.5', '2', '3', '4', '5', '6', '8', '10', '12', '16', '20', '24'];

interface Set {
  value: string;
  line: number;
}

// every variable the theme file sets, by its name without the dashes: under :root (or @theme,
// where that is all the file has) and under .dark. A variable that only passes another along
// (--shadow-md: var(--shadow-md), as @theme inline writes it) says nothing, and is left to the
// place that sets the value
function readSets(css: string) {
  const light = new Map<string, Set>();
  const dark = new Map<string, Set>();
  const add = (into: Map<string, Set>, found: ReturnType<typeof block>) => {
    if (!found) return;
    for (const { name, value, index } of declarations(found.text)) {
      if (value === `var(--${name})` || into.has(name)) continue;
      into.set(name, { value, line: lineAt(css, found.start + index) });
    }
  };
  add(light, block(css, ROOT_BLOCK));
  // every @theme block, whichever kind: @theme, @theme inline, @theme static
  for (const match of css.matchAll(/@theme[^{;]*\{/g))
    add(light, block(css, /@theme[^{;]*\{/, match.index));
  add(dark, block(css, DARK_BLOCK));
  return { light, dark };
}

export function readScales(source: string, file: string): ThemeScale[] {
  const { light, dark } = readSets(withoutComments(source));
  const token = (
    slug: string,
    name: string,
    variable: string,
    className: string | undefined
  ): ThemeToken => {
    const key = variable.slice(2);
    const set = light.get(key);
    const inDark = dark.get(key)?.value;
    return {
      name,
      id: `${slug}-${name.replace(/[^a-z0-9]+/gi, '-')}`,
      className,
      variable,
      value: set?.value,
      dark: inDark === undefined || inDark === set?.value ? undefined : inDark,
      source: set ? `${file}:${String(set.line)}` : undefined,
    };
  };
  // Tailwind's steps, then any the theme adds to them (--radius-card), in the order it writes
  const steps = (slug: string, prefix: string, known: string[], utility: string) => {
    const added = [...light.keys()]
      .filter(key => key.startsWith(`${prefix}-`))
      .map(key => key.slice(prefix.length + 1))
      .filter(step => !known.includes(step));
    return [
      ...known.map(step => token(slug, step, `--${prefix}-${step}`, `${utility}-${step}`)),
      ...added.map(step => token(slug, step, `--${prefix}-${step}`, undefined)),
    ];
  };
  const base = (slug: string, variable: string) =>
    light.has(variable.slice(2)) ? token(slug, variable.slice(2), variable, undefined) : undefined;
  return [
    {
      slug: 'radius',
      label: 'Radius',
      base: base('radius', '--radius'),
      tokens: steps('radius', 'radius', RADII, 'rounded'),
    },
    { slug: 'shadows', label: 'Shadows', tokens: steps('shadows', 'shadow', SHADOWS, 'shadow') },
    {
      slug: 'spacing',
      label: 'Spacing',
      base: base('spacing', '--spacing'),
      // a space is a multiple of --spacing, which the page works out: there is no variable a step
      tokens: SPACES.map(step => ({
        name: step,
        id: `spacing-${step.replace('.', '-')}`,
        variable: '--spacing',
      })),
    },
  ];
}

// the scales of the project's theme. A project with no theme file still has Tailwind's own
export function scanScales(config: ResolvedConfig): ThemeScale[] {
  const file = config.colors.theme;
  const full = file ? path.join(config.root, file) : undefined;
  return readScales(full && fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : '', file ?? '');
}
