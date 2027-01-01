import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { SectionName, TypeSpecimen } from '../manifest.ts';

export interface IconFamily {
  id: string;
  label: string;
  // what an import of one is written from: 'lucide-react'
  package: string;
  // exports of the package that are not icons
  skip?: string[];
}

// a project's stylebook.config.ts. Every part has a default, and a project made with shadcn
// (one with a components.json) needs no config at all
export interface StylebookConfig {
  // the name on the panel and the page
  title?: string;
  // the folders searched for stories files (<Component>.stories.tsx). Default: components
  stories?: string[];
  // the folders searched for patterns (<Name>.pattern.tsx). Default: patterns, and the patterns
  // folder the alias reaches (src/patterns, where '@/*' is './src/*')
  patterns?: string[];
  // the stock components' folder: each needs a stories file, and none counts as an orphan.
  // Default: components.json's ui alias, or components/ui
  stock?: string;
  // the folder of examples of Astro components, one folder a component and one .astro file an
  // example (examples/dialog/dialog-demo.astro): each is a story of a component that has no
  // stories file. Default: the examples folder in components, where fulldev/ui installs its own
  examples?: string;
  // the categories that come first, in this order. A stories file's title names its category
  // ('Actions and forms/Button'), and one not listed here comes after, in alphabetical order.
  // Default: none, so all of them are in alphabetical order
  categories?: string[];
  // how an import names a file from the project's root: '@/' in '@/components/ui/button'
  alias?: string;
  // draw each component's cva variants as a generated story. Default: true
  variants?: boolean;
  // show a stock component that has no stories of its own with the stories the package ships
  // for it. Default: true, where the project's components are the kind the package has stories
  // for (shadcn's Base UI components)
  stockStories?: boolean;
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
    // the project's prose classes, each shown on the same article: { name: 'Prose, small',
    // className: 'site-prose-sm', short: true }. short shows the start of the article only.
    // Default: prose, if the project has @tailwindcss/typography
    prose?: { name: string; className: string; short?: boolean }[];
  };
  // pages of the project's own, listed in the panel: a file whose default export is the page
  // (or the export named as the file is). section puts it in one of the panel's sections
  // ('colors'), and without one it is under Pages
  pages?: { label: string; file: string; section?: SectionName }[];
  // the standalone server: the CSS files to load, the project's own styles first
  css?: string[];
  // the standalone server: a module that exports Wrapper, a component around everything shown,
  // for the providers the components need
  setup?: string;
  // the standalone server: the theme a first visit opens in. Default: dark
  theme?: 'light' | 'dark';
}

export const defineConfig = (config: StylebookConfig) => config;

export interface ResolvedConfig {
  root: string;
  title: string;
  stories: string[];
  patterns: string[];
  stock: string;
  examples: string;
  categories: string[];
  alias: string;
  // the folder the alias stands for, from the project's root: '' for '@/*' -> './*', and src for
  // './src/*'
  aliasDir: string;
  variants: boolean;
  // the package's own stories for the stock components, where the project can use them: the
  // folder they are in, and how an import names it
  stockStories?: { dir: string; specifier: string };
  icons: { dir: string; families: IconFamily[] };
  colors: { theme?: string; palettes?: string };
  typography: NonNullable<StylebookConfig['typography']>;
  pages: NonNullable<StylebookConfig['pages']>;
  css: string[];
  setup?: string;
  theme: 'light' | 'dark';
}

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
  'stylebook.config.ts',
  'stylebook.config.mts',
  'stylebook.config.mjs',
  'stylebook.config.js',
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

// the folder an alias stands for, read from the project's tsconfig.json: its paths give
// '@/*' as './*' or './src/*'. A config that says nothing, or can't be read, means the root
function aliasFolder(root: string, alias: string): string {
  try {
    const text = fs
      .readFileSync(path.join(root, 'tsconfig.json'), 'utf8')
      // a tsconfig may have comments and trailing commas, which JSON doesn't. A string is
      // kept whole: "**/*", which Astro's own tsconfig includes, is no comment's start
      .replace(/("(?:[^"\\\n]|\\.)*")|\/\*[\s\S]*?\*\/|\/\/.*$/gm, (_, text?: string) => text ?? '')
      .replace(/,(\s*[}\]])/g, '$1');
    const options = (JSON.parse(text) as { compilerOptions?: Record<string, unknown> })
      .compilerOptions;
    const target = (options?.paths as Record<string, string[]> | undefined)?.[`${alias}*`]?.[0];
    if (typeof target !== 'string') return '';
    const base = typeof options?.baseUrl === 'string' ? options.baseUrl : '.';
    return path.posix
      .normalize(path.posix.join(base, target.replace(/\*$/, '')))
      .replace(/^\.\/?|\/$/g, '');
  } catch {
    return '';
  }
}

// the package's own folder, which holds the stories it ships: beside this file, or else where
// the project resolves the package (a bundler may have packed this file somewhere else)
function packageFolder(root: string): string | undefined {
  const beside = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  if (fs.existsSync(path.join(beside, 'stories'))) return beside;
  try {
    const require = createRequire(path.join(root, 'package.json'));
    return path.dirname(require.resolve(`${PACKAGE}/package.json`));
  } catch {
    return undefined;
  }
}

const PACKAGE = '@aoxborrow/stylebook';

// the stories the package has for the project's stock components: shadcn's components come in
// more than one kind, and the stories are written for the ones built on Base UI, which a
// components.json names by a style that starts 'base-'
function stockStoriesFor(root: string, style: unknown) {
  const kind = typeof style === 'string' && style.startsWith('base-') ? 'base' : undefined;
  const dir = kind && shippedStories(root, kind);
  return dir ? { dir, specifier: `${PACKAGE}/stories/${kind}` } : undefined;
}

// the folder of the stories the package ships for a kind of component
export function shippedStories(root: string, kind = 'base'): string | undefined {
  const folder = packageFolder(root);
  const dir = folder && path.join(folder, 'stories', kind);
  return dir && fs.existsSync(dir) ? dir : undefined;
}

// the config with everything left out filled in, from the project's components.json and
// package.json where they say, and from the usual names where they don't
export function resolveConfig(folder: string, config: StylebookConfig = {}): ResolvedConfig {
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
  const aliasDir = aliasFolder(root, alias);
  // a path the alias names, from the project's root
  const within = (dir: string) => path.posix.join(aliasDir, dir);
  const ui = fromAlias(aliases.ui, alias);
  const shadcnCss = typeof tailwind.css === 'string' && tailwind.css ? tailwind.css : undefined;
  const theme = config.colors?.theme ?? shadcnCss ?? THEME_FILES.find(exists);
  return {
    root,
    title: config.title ?? 'Stylebook',
    stories: config.stories ?? [within('components')],
    patterns: config.patterns ?? [...new Set(['patterns', within('patterns')])],
    stock: config.stock ?? within(ui ?? 'components/ui'),
    examples:
      config.examples ??
      within(path.posix.join(fromAlias(aliases.components, alias) ?? 'components', 'examples')),
    categories: config.categories ?? [],
    alias,
    aliasDir,
    variants: config.variants ?? true,
    stockStories: config.stockStories === false ? undefined : stockStoriesFor(root, shadcn?.style),
    icons: {
      dir: config.icons?.dir ?? within('components/icons'),
      families: config.icons?.families ?? ('lucide-react' in installed ? [LUCIDE] : []),
    },
    colors: { theme, palettes: config.colors?.palettes },
    typography: {
      ...config.typography,
      prose:
        config.typography?.prose ??
        ('@tailwindcss/typography' in installed
          ? [{ name: 'Prose', className: 'prose dark:prose-invert' }]
          : []),
    },
    pages: config.pages ?? [],
    css: config.css ?? (theme ? [theme] : []),
    setup: config.setup,
    theme: config.theme ?? 'dark',
  };
}

// Node's own import(), out of a bundler's sight. One that packs this file for a server (Next's)
// can't follow an import of a path worked out as it runs, and a comment telling it to leave the
// import alone doesn't survive the build, which wraps the import's argument in a helper
// eslint-disable-next-line @typescript-eslint/no-implied-eval -- the point: a bundler can't read it
const nodeImport = new Function('specifier', 'return import(specifier)') as (
  specifier: string
) => Promise<unknown>;

// a module of the project, loaded fresh: Node keeps a module by its address, so a file that has
// changed since it was last loaded gets a new one
const loadedAt = new Map<string, number>();
async function importFresh<T>(file: string): Promise<T> {
  const changed = fs.statSync(file).mtimeMs;
  const first = loadedAt.get(file) ?? changed;
  loadedAt.set(file, first);
  const href = pathToFileURL(file).href;
  const specifier = changed === first ? href : `${href}?t=${String(changed)}`;
  try {
    return (await nodeImport(specifier)) as T;
  } catch (error) {
    // a test runner that runs this file in a context of its own gives that context no import
    // of Node's: there the runner's import, written plainly, is the one that works
    if (!(error instanceof TypeError && error.message.includes('dynamic import callback'))) {
      throw error;
    }
    return (await import(/* @vite-ignore */ specifier)) as T;
  }
}

// a module's default export. A loader that turns a module into CommonJS on the way in (tsx,
// for a file in a package that isn't "type": "module") hands the exports back wrapped once more
export async function importDefault<T>(file: string): Promise<T | undefined> {
  const loaded = (await importFresh<{ default?: unknown }>(file)).default;
  const wrapped =
    typeof loaded === 'object' &&
    loaded !== null &&
    'default' in loaded &&
    ('__esModule' in loaded || Object.keys(loaded).length === 1);
  return (wrapped ? loaded.default : loaded) as T | undefined;
}

// a project's config file, if it has one. Node reads a .ts file by leaving out its types, so the
// file can import types and nothing that needs a build
export async function loadConfig(root: string): Promise<StylebookConfig> {
  const file = CONFIG_FILES.map(name => path.resolve(root, name)).find(candidate =>
    fs.existsSync(candidate)
  );
  if (!file) return {};
  try {
    return (await importDefault<StylebookConfig>(file)) ?? {};
  } catch (error) {
    // Node reads a .ts or .js file as its package says, and one that isn't "type": "module"
    // has no export statement
    if (error instanceof SyntaxError && /\.(ts|js)$/.test(file)) {
      const name = path.basename(file);
      throw new Error(
        `${name} was read as CommonJS, since its package.json isn't "type": "module". ` +
          `Name it ${name.replace(/\.(ts|js)$/, match => (match === '.ts' ? '.mts' : '.mjs'))}.`,
        { cause: error }
      );
    }
    throw error;
  }
}
