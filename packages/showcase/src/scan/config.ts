import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { TypeSpecimen } from '../manifest.ts';

export interface IconFamily {
  id: string;
  label: string;
  // what an import of one is written from: 'lucide-react'
  package: string;
  // exports of the package that are not icons
  skip?: string[];
}

// a project's showcase.config.ts. Every part has a default, and a project made with shadcn
// (one with a components.json) needs no config at all
export interface ShowcaseConfig {
  // the name on the panel and the page
  title?: string;
  // the folders searched for stories files (<Component>.stories.tsx). Default: components
  stories?: string[];
  // the folders searched for patterns (<Name>.pattern.tsx). Default: patterns
  patterns?: string[];
  // the stock components' folder: each needs a stories file, and none counts as an orphan.
  // Default: components.json's ui alias, or components/ui
  stock?: string;
  // the categories in the order they are listed. A stories file's title names its category
  // ('Actions and forms/Button'), and one not listed here comes after, in alphabetical order
  categories?: string[];
  // how an import names a file from the project's root: '@/' in '@/components/ui/button'
  alias?: string;
  // draw each component's cva variants as a generated story. Default: true
  variants?: boolean;
  icons?: {
    // the project's own icons, a component a file. Default: components/icons
    dir?: string;
    // the icon packages the project draws from. Default: lucide-react, if it is installed
    families?: IconFamily[];
  };
  colors?: {
    // the CSS file with the theme's tokens. Default: components.json's tailwind.css, or the
    // first of a few usual names that exists
    theme?: string;
    // a module whose default export is the project's palettes ({ grape: { 50: '#efedff' } }),
    // for a project that keeps them in JavaScript: tailwind.colors.js
    palettes?: string;
  };
  typography?: {
    // the text every line of the page is set in
    sample?: string;
    // sizes the theme adds to Tailwind's (text-display), shown after the scale
    sizes?: TypeSpecimen[];
    // the project's font families beside sans and mono (font-heading)
    families?: TypeSpecimen[];
    // the text colors, in place of the ones read from the theme's tokens
    colors?: TypeSpecimen[];
  };
  // the standalone server: the CSS files to load, the project's own styles first
  css?: string[];
  // the standalone server: a module that exports Wrapper, a component around everything shown,
  // for the providers the components need
  setup?: string;
  // the standalone server: the theme a first visit opens in
  theme?: 'light' | 'dark';
}

export const defineConfig = (config: ShowcaseConfig) => config;

export interface ResolvedConfig {
  root: string;
  title: string;
  stories: string[];
  patterns: string[];
  stock: string;
  categories: string[];
  alias: string;
  variants: boolean;
  icons: { dir: string; families: IconFamily[] };
  colors: { theme?: string; palettes?: string };
  typography: NonNullable<ShowcaseConfig['typography']>;
  css: string[];
  setup?: string;
  theme: 'light' | 'dark';
}

export const DEFAULT_CATEGORIES = [
  'Layout',
  'Content',
  'Data display',
  'Labels',
  'Navigation',
  'Feedback',
  'Disclosure',
  'Actions and forms',
  'Conversation',
  'Overlays',
];

const LUCIDE: IconFamily = {
  id: 'lucide',
  label: 'Lucide',
  package: 'lucide-react',
  skip: ['Icon', 'LucideIcon', 'LucideProps', 'IconNode', 'LucideProvider'],
};

const THEME_FILES = [
  'app/theme.css',
  'app/globals.css',
  'src/app/globals.css',
  'src/index.css',
  'src/styles/globals.css',
  'styles/globals.css',
  'app.css',
];

const CONFIG_FILES = [
  'showcase.config.ts',
  'showcase.config.mts',
  'showcase.config.mjs',
  'showcase.config.js',
];

const readJson = (file: string): Record<string, unknown> | undefined => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, unknown>;
  } catch {
    return undefined;
  }
};

// '@/components/ui' is components/ui, under the alias '@/'
const fromAlias = (specifier: unknown, alias: string) =>
  typeof specifier === 'string' && specifier.startsWith(alias)
    ? specifier.slice(alias.length)
    : undefined;

// the config with everything left out filled in, from the project's components.json and
// package.json where they say, and from the usual names where they don't
export function resolveConfig(folder: string, config: ShowcaseConfig = {}): ResolvedConfig {
  const root = path.resolve(folder);
  const exists = (file: string) => fs.existsSync(path.join(root, file));
  const shadcn = readJson(path.join(root, 'components.json'));
  const aliases = (shadcn?.aliases ?? {}) as Record<string, unknown>;
  const tailwind = (shadcn?.tailwind ?? {}) as Record<string, unknown>;
  const pkg = readJson(path.join(root, 'package.json')) ?? {};
  const installed = {
    ...(pkg.dependencies as Record<string, string> | undefined),
    ...(pkg.devDependencies as Record<string, string> | undefined),
  };
  const alias = config.alias ?? '@/';
  const shadcnCss = typeof tailwind.css === 'string' && tailwind.css ? tailwind.css : undefined;
  const theme = config.colors?.theme ?? shadcnCss ?? THEME_FILES.find(exists);
  return {
    root,
    title: config.title ?? 'Showcase',
    stories: config.stories ?? ['components'],
    patterns: config.patterns ?? ['patterns'],
    stock: config.stock ?? fromAlias(aliases.ui, alias) ?? 'components/ui',
    categories: config.categories ?? DEFAULT_CATEGORIES,
    alias,
    variants: config.variants ?? true,
    icons: {
      dir: config.icons?.dir ?? 'components/icons',
      families: config.icons?.families ?? ('lucide-react' in installed ? [LUCIDE] : []),
    },
    colors: { theme, palettes: config.colors?.palettes },
    typography: config.typography ?? {},
    css: config.css ?? (theme ? [theme] : []),
    setup: config.setup,
    theme: config.theme ?? 'light',
  };
}

// a module of the project, loaded fresh: Node keeps a module by its address, so a file that has
// changed since it was last loaded gets a new one. The first load has the plain address, which
// is the one a test runner or a bundler standing in for Node knows how to read
const loadedAt = new Map<string, number>();
export async function importFresh<T>(file: string): Promise<T> {
  const changed = fs.statSync(file).mtimeMs;
  const first = loadedAt.get(file) ?? changed;
  loadedAt.set(file, first);
  const href = pathToFileURL(file).href;
  // a bundler that packs this file for a server (Next's) is told to leave the import to Node
  return (await import(
    /* webpackIgnore: true */ /* turbopackIgnore: true */ /* @vite-ignore */ changed === first
      ? href
      : `${href}?t=${String(changed)}`
  )) as T;
}

// a project's config file, if it has one. Node reads a .ts file by leaving out its types, so the
// file can import types and nothing that needs a build
export async function loadConfig(root: string): Promise<ShowcaseConfig> {
  const file = CONFIG_FILES.map(name => path.resolve(root, name)).find(candidate =>
    fs.existsSync(candidate)
  );
  if (!file) return {};
  return (await importFresh<{ default?: ShowcaseConfig }>(file)).default ?? {};
}
