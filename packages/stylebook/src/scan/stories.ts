import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { isHidden, slug, storyId, storyNameFromExport } from '../csf.tsx';
import type { ManifestCategory, ManifestComponent, ManifestStory } from '../manifest.ts';
import { shippedStories, type ResolvedConfig } from './config.ts';
import { componentDescription, storiesComponent, storiesDescription } from './describe.ts';
import { lineAt, read, SOURCE_FILE, STORIES_FILE, TEST_FILE, walk } from './files.ts';
import { declaredComponents, exportedNames, readTags, readVariantSets } from './variants.ts';

export const UNCATEGORIZED = 'Uncategorized';

// the categories in the config's order, then any others in alphabetical order
export const compareCategories = (order: string[]) => {
  const rank = (category: string) => {
    const index = order.indexOf(category);
    return index === -1 ? order.length : index;
  };
  return (a: string, b: string) => rank(a) - rank(b) || a.localeCompare(b);
};

// a story's name where its file gives it one ({ name: 'Promise' } first in the story), which
// the page shows in place of the name made from its export
const storyNames = (source: string) =>
  new Map(
    [...source.matchAll(/^export const (\w+)[^\n]*\{\n\s+name: (['"`])([^\n]+?)\2/gm)].map(
      match => [match[1], match[3]]
    )
  );

// the tags a piece of a stories file sets: tags: ['autodocs', '!dev']
const tagsIn = (text: string): string[] =>
  [...(/\btags:\s*\[([^\]]*)\]/.exec(text)?.[1].matchAll(/['"`]([^'"`]+)['"`]/g) ?? [])].map(
    match => match[1]
  );

const letters = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

// what is directly in a folder of the project. One that isn't there has nothing
export const entries = (root: string, dir: string) => {
  const full = path.join(root, dir);
  return fs.existsSync(full) && fs.statSync(full).isDirectory()
    ? fs.readdirSync(full, { withFileTypes: true })
    : [];
};

// the file of a component that is a folder, as an Astro component of several parts is, since a
// .astro file holds one: the part named as the folder is (dialog/dialog.astro, or
// dialog/Dialog.astro), or else its index
export function folderFile(root: string, dir: string): string | undefined {
  const files = entries(root, dir)
    .filter(entry => entry.isFile())
    .map(entry => entry.name);
  const name = letters(path.posix.basename(dir));
  const found =
    files.find(file => file.endsWith('.astro') && letters(file.slice(0, -6)) === name) ??
    files.find(file => /^index\.[jt]sx?$/.test(file));
  return found && path.posix.join(dir, found);
}

// the component at a place in the project: a file of that name, or a folder of its parts
function fileAt(root: string, base: string): string | undefined {
  const ending = ['.tsx', '.jsx', '.ts', '.js', '.astro', '.css'].find(candidate =>
    fs.existsSync(path.join(root, base + candidate))
  );
  return ending ? base + ending : folderFile(root, base);
}

// the component a stories file is for: the one beside it, by its name without .stories, or the
// stories file itself where there is none
const componentFile = (root: string, stories: string) =>
  fileAt(root, stories.replace(STORIES_FILE, '')) ?? stories;

// what a source imports, or passes on: the names after from, a line each or over several
const importsOf = (source: string) =>
  [...source.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g)].map(match => match[1]);

interface Brought {
  specifier: string;
  // each name as the module it comes from has it, and as this file does. '*' is all of them
  names: { from: string; as: string }[];
}

// what a source imports or passes on by name, without what is only a type, which is gone by the
// time anything runs
function broughtIn(source: string): Brought[] {
  const clauses = source.matchAll(
    /^\s*(?:import|export)\s+(?!type\s+[\w$*{])([^;'"]*?)\s*\bfrom\s+['"]([^'"]+)['"]/gm
  );
  return [...clauses].flatMap(([, clause, specifier]) => {
    const named = /\{([^}]*)\}/.exec(clause)?.[1] ?? '';
    const names = named
      .split(',')
      .map(name => name.trim())
      .filter(name => name && !/^type\s/.test(name))
      .map(name => name.split(/\s+as\s+/))
      .map(([from, as = from]) => ({ from, as }));
    for (const part of clause.replace(/\{[^}]*\}/, '').split(',')) {
      const name = part.trim();
      if (name.startsWith('*')) names.push({ from: '*', as: name.split(/\s+as\s+/)[1] ?? '*' });
      else if (name) names.push({ from: 'default', as: name });
    }
    return names.length > 0 ? [{ specifier, names }] : [];
  });
}

type Aliases = Pick<ResolvedConfig, 'alias' | 'aliasDir'>;

// whether a file imports an Astro component: a .astro file by its own name, or a component that
// a module of the project passes on from one, as the index of a folder of parts does
// ('@/components/ui/dialog'). An index can pass on React components beside it
function importsAstro(root: string, file: string, source: string, aliases: Aliases): boolean {
  return broughtIn(source).some(({ specifier, names }) => {
    if (specifier.endsWith('.astro')) return true;
    const base = specifier.startsWith(aliases.alias)
      ? path.posix.join(aliases.aliasDir, specifier.slice(aliases.alias.length))
      : specifier.startsWith('.')
        ? path.posix.join(path.posix.dirname(file), specifier)
        : undefined;
    if (base === undefined) return false;
    const module = ['.ts', '.js', '/index.ts', '/index.js']
      .map(ending => base + ending)
      .find(candidate => fs.existsSync(path.join(root, candidate)));
    if (module === undefined) return false;
    const index = read(root, module);
    const astro = new Set(
      broughtIn(index)
        .filter(brought => brought.specifier.endsWith('.astro'))
        .flatMap(brought => brought.names.map(name => name.as))
    );
    const main = /^\s*export\s+default\s+([\w$]+)/m.exec(index)?.[1];
    if (main && astro.has(main)) astro.add('default');
    return names.some(({ from }) => (from === '*' ? astro.size > 0 : astro.has(from)));
  });
}

// a stories file as a component of the stylebook, read from its text: the page loads the module
// itself only when it shows it. Its variants are read from the component's own file, unless
// the config turns them off
export function readComponent(
  root: string,
  file: string,
  source: string,
  variants = true,
  // the component's file, where it isn't the one beside the stories file
  component?: string,
  aliases: Aliases = { alias: '@/', aliasDir: '' }
): ManifestComponent {
  // the file's title is the one title in it with a slash ('Layout/AccountCard'), or else the
  // first title, or else the file's name
  const title =
    /title: (['"`])([^'"`/\n]+\/[^'"`\n]+)\1/.exec(source)?.[2] ??
    /^\s*title: (['"`])([^'"`\n]+)\1/m.exec(source)?.[2] ??
    path.posix.basename(file).replace(STORIES_FILE, '');
  const parts = title.split('/');
  const names = storyNames(source);
  const exports = [...source.matchAll(/^export const (\w+)/gm)];
  // the tags written before the first story are the file's, and the ones in a story's own
  // text are its own: one left with '!dev' is kept out, as Storybook keeps it out of its sidebar
  const fileTags = tagsIn(source.slice(0, exports[0]?.index ?? source.length));
  const stories: ManifestStory[] = exports.flatMap((match, index) => {
    const own = tagsIn(source.slice(match.index, exports[index + 1]?.index ?? source.length));
    if (isHidden([...fileTags, ...own])) return [];
    return [
      {
        exportName: match[1],
        name: names.get(match[1]) ?? storyNameFromExport(match[1]),
        id: storyId(title, match[1]),
        line: lineAt(source, match.index),
      },
    ];
  });
  const own = component ?? componentFile(root, file);
  const name = parts.at(-1) ?? title;
  const ownSource = own === file ? undefined : read(root, own);
  // what the stories file says of the component, or else what the component says of itself
  const description =
    storiesDescription(source) ??
    (ownSource && componentDescription(ownSource, storiesComponent(source) ?? name));
  // a stories file that imports an Astro component is for the server to draw
  const astro = importsAstro(root, file, source, aliases);
  return {
    slug: slug(title),
    name,
    title,
    ...(description && { description }),
    ...(astro && { renderer: 'astro' as const }),
    category: parts.length > 1 ? parts[0] : UNCATEGORIZED,
    path: file,
    file: own,
    stories,
    variants:
      variants && ownSource !== undefined && /\.[jt]sx?$/.test(own)
        ? readVariantSets(ownSource, own)
        : [],
  };
}

// a component listed by a tag in its own file (@stylebook), with no stories file: its variants
// if it has any, or else the component drawn once
export function readTagged(file: string, source: string): ManifestComponent | undefined {
  const { title: tagged, sample } = readTags(source);
  if (tagged === undefined) return undefined;
  const sets = readVariantSets(source, file, true);
  const exported = exportedNames(source);
  const main =
    sets[0]?.component ??
    declaredComponents(source).find(component => exported.has(component.name))?.name;
  if (main === undefined) return undefined;
  // the tag is a whole title ('Data display/Status badge'), or a category alone
  const title = tagged.includes('/') ? tagged : `${tagged}/${main}`;
  const parts = title.split('/');
  const description = componentDescription(source, main);
  return {
    slug: slug(title),
    name: parts.at(-1) ?? title,
    title,
    ...(description && { description }),
    category: parts[0],
    file,
    stories: [],
    variants:
      sets.length > 0
        ? sets
        : [{ component: main, name: '', source: file, dimensions: [], sample }],
  };
}

const ENDINGS = ['.tsx', '.ts', '.jsx', '.js', '/index.tsx', '/index.ts'];

// whether the project has everything one of the package's stories imports: the other
// components and files it names by the alias, and the packages. A story that would fail to
// load is no use as a stand-in
function hasImports(config: ResolvedConfig, source: string): boolean {
  const require = createRequire(path.join(config.root, 'package.json'));
  return importsOf(source).every(specifier => {
    if (specifier.startsWith('.') || specifier.startsWith('@aoxborrow/stylebook')) return true;
    if (specifier.startsWith(config.alias)) {
      const file = path.join(config.root, config.aliasDir, specifier.slice(config.alias.length));
      return ENDINGS.some(ending => fs.existsSync(file + ending));
    }
    try {
      require.resolve(specifier);
      return true;
    } catch {
      return false;
    }
  });
}

// the stock components that nothing lists yet, each with the stories the package ships for it:
// a project's own stories come first, and these stand in where there are none, so a project
// that has only installed its components already has every one of them to look at. A story is
// used only where the project has all it imports
export function stockComponents(
  config: ResolvedConfig,
  listed: ManifestComponent[]
): ManifestComponent[] {
  const stock = config.stockStories;
  if (!stock) return [];
  const taken = new Set(listed.map(component => component.file));
  return walk(config.root, config.stock)
    .filter(file => path.posix.dirname(file) === config.stock && /\.(tsx|jsx)$/.test(file))
    .filter(file => !STORIES_FILE.test(file) && !TEST_FILE.test(file) && !taken.has(file))
    .flatMap(file => {
      const name = `${path.posix.basename(file).replace(/\.(tsx|jsx)$/, '')}.stories.tsx`;
      const full = path.join(stock.dir, name);
      if (!fs.existsSync(full)) return [];
      const source = fs.readFileSync(full, 'utf8');
      if (!hasImports(config, source)) return [];
      const component = readComponent(
        config.root,
        `${stock.specifier}/${name}`,
        source,
        config.variants,
        file
      );
      return component.stories.length > 0 ? [{ ...component, stock: true }] : [];
    });
}

// the components of a folder of examples, each with its examples as its stories. An Astro
// component of several parts is put together in markup, so an example of one is a .astro file,
// and a library can hand out its own: fulldev/ui installs examples/dialog/dialog-demo.astro.
// A component with a stories file has said what to show, and its examples are left out.
// An example has no title to read. The component's own file can give one (@stylebook), and a
// description (@description), and a component of shadcn's otherwise takes the title and the description the package's stories give
// the one of that name
export function exampleComponents(
  config: ResolvedConfig,
  listed: ManifestComponent[]
): ManifestComponent[] {
  const { root, examples, stock } = config;
  const taken = new Set(listed.map(component => component.file));
  const shipped = shippedStories(root);
  return entries(root, examples)
    .filter(entry => entry.isDirectory())
    .flatMap(({ name }) => {
      const files = walk(root, path.posix.join(examples, name))
        .filter(file => file.endsWith('.astro'))
        .sort();
      if (files.length === 0) return [];
      const file =
        fileAt(root, path.posix.join(stock, name)) ??
        fileAt(root, path.posix.join(path.posix.dirname(examples), name)) ??
        files[0];
      if (taken.has(file)) return [];
      const known = shipped && path.join(shipped, `${name}.stories.tsx`);
      const source = known && fs.existsSync(known) ? fs.readFileSync(known, 'utf8') : undefined;
      const model = source ? readComponent(root, `${name}.stories.tsx`, source, false) : undefined;
      // the package's stories say which of them are to have the page's width, as a table is. One
      // they give it and then a max-w- to, as an accordion, isn't wide itself. A component they
      // don't know may be a whole section of a page
      const wide = /\blayout:\s*['"](?:padded|fullscreen)['"]/;
      const centered = source && (!wide.test(source) || /\bmax-w-/.test(source));
      const label = (text: string) => storyNameFromExport(text.replace(/[-_]+(.)/g, upper));
      const { title: tagged, description: own } = readTags(read(root, file));
      const description = model?.description ?? own;
      const title =
        (tagged?.includes('/') === false ? `${tagged}/${label(name)}` : tagged) ??
        model?.title ??
        label(name);
      const parts = title.split('/');
      return [
        {
          slug: slug(title),
          name: parts.at(-1) ?? title,
          title,
          ...(description && { description }),
          renderer: 'astro' as const,
          ...(centered && { layout: 'centered' as const }),
          category: parts.length > 1 ? parts[0] : UNCATEGORIZED,
          file,
          stories: files.map(example => {
            // dialog-demo.astro, of the folder dialog, is Demo
            const own = path.posix.basename(example, '.astro');
            const short = own.startsWith(`${name}-`) ? own.slice(name.length + 1) : own;
            return {
              exportName: 'default',
              name: label(short),
              id: storyId(title, label(short)),
              line: 1,
              file: example,
            };
          }),
          variants: [],
        },
      ];
    });
}

const upper = (_: string, letter: string) => letter.toUpperCase();

export const storiesFiles = (config: ResolvedConfig) =>
  [...new Set(config.stories.flatMap(dir => walk(config.root, dir)))]
    .filter(file => STORIES_FILE.test(file))
    .sort();

// every component with stories, by category and then by name: the order of the first view and
// the side panel
export function scanComponents(config: ResolvedConfig): ManifestComponent[] {
  const compare = compareCategories(config.categories);
  const withStories = storiesFiles(config)
    .map(file =>
      readComponent(config.root, file, read(config.root, file), config.variants, undefined, config)
    )
    .filter(component => component.stories.length > 0);
  // a file with stories is listed by them, whatever tag it carries
  const listed = new Set(withStories.map(component => component.file));
  const tagged = [...new Set(config.stories.flatMap(dir => walk(config.root, dir)))]
    .filter(file => SOURCE_FILE.test(file) && !STORIES_FILE.test(file) && !TEST_FILE.test(file))
    .filter(file => !listed.has(file))
    .flatMap(file => readTagged(file, read(config.root, file)) ?? []);
  const own = [...withStories, ...tagged];
  // one shown by its examples needs none of the package's stories
  const shown = [...own, ...exampleComponents(config, own)];
  return [...shown, ...stockComponents(config, shown)].sort(
    (a, b) => compare(a.category, b.category) || a.name.localeCompare(b.name)
  );
}

export function scanCategories(config: ResolvedConfig): ManifestCategory[] {
  const components = scanComponents(config);
  return [...new Set(components.map(component => component.category))].map(name => ({
    name,
    slug: slug(name),
    components: components.filter(component => component.category === name),
  }));
}
