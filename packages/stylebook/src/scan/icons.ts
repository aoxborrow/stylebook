import path from 'node:path';
import type { IconGroup, IconUse } from '../manifest.ts';
import type { IconFamily, ResolvedConfig } from './config.ts';
import { PATTERN_FILE, readSources, STORIES_FILE, type Source } from './files.ts';

// which icons the code uses, read from its imports: the icons page shows these, so a family's
// group is the few icons the site draws with and not the thousands its package has

// a file that is no part of the site: a story, a pattern, a dev-only page, a script, a config
// file at the root. An icon only these import is one the site doesn't use
export const isAside = (file: string, config: Pick<ResolvedConfig, 'patterns'>) =>
  STORIES_FILE.test(file) ||
  PATTERN_FILE.test(file) ||
  /\.dev\.[jt]sx?$/.test(file) ||
  /^(scripts|\.storybook)\//.test(file) ||
  // a site's own folder for its stylebook route, under either name
  /(^|\/)(stylebook|showcase)\//.test(file) ||
  config.patterns.some(dir => file.startsWith(`${dir}/`)) ||
  !file.includes('/');

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

// the names a source imports from a package, as the package exports them: 'X as Y' is X, and
// a type is no icon
export function importedNames(source: string, from: string): string[] {
  const imports = new RegExp(
    `import\\s+(type\\s+)?\\{([^}]*)\\}\\s*from\\s*['"]${escape(from)}['"]`,
    'g'
  );
  return [...source.matchAll(imports)].flatMap(([, typeOnly, names]) =>
    typeOnly
      ? []
      : names
          .split(',')
          .map(name => name.trim())
          .filter(name => name && !name.startsWith('type '))
          .map(name => name.split(/\s+as\s+/)[0])
  );
}

const byUse = (
  files: Map<string, Set<string>>,
  config: Pick<ResolvedConfig, 'patterns'>
): IconUse[] =>
  [...files]
    .map(([name, set]) => {
      const all = [...set].sort();
      const site = all.filter(file => !isAside(file, config));
      return {
        name,
        files: [...site, ...all.filter(file => isAside(file, config))],
        siteFiles: site.length,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

// the icons of a family that the code imports
export function familyIcons(
  family: IconFamily,
  sources: Source[],
  config: Pick<ResolvedConfig, 'patterns'>
): IconUse[] {
  const files = new Map<string, Set<string>>();
  for (const { file, source } of sources) {
    for (const name of importedNames(source, family.package)) {
      if (!/^[A-Z]/.test(name) || family.skip?.includes(name)) continue;
      if (!files.has(name)) files.set(name, new Set());
      files.get(name)?.add(file);
    }
  }
  return byUse(files, config);
}

// the project's own icons: every component file in its icons folder, with the files that
// import it. An import names the file by the end of its path ('@/components/icons/Logo' or
// '../icons/Logo'), whatever comes before
export function customIcons(
  sources: Source[],
  config: Pick<ResolvedConfig, 'patterns' | 'icons'>
): IconUse[] {
  const dir = config.icons.dir;
  const folder = path.posix.basename(dir);
  const files = new Map<string, Set<string>>();
  for (const { file } of sources) {
    if (path.posix.dirname(file) !== dir) continue;
    if (!/\.[jt]sx$/.test(file) || STORIES_FILE.test(file)) continue;
    const name = path.posix.basename(file).replace(/\.[jt]sx$/, '');
    const imported = new RegExp(`['"](?:[^'"]*/)?${escape(folder)}/${escape(name)}['"]`);
    files.set(
      name,
      new Set(
        sources
          .filter(other => other.file !== file && imported.test(other.source))
          .map(other => other.file)
      )
    );
  }
  return byUse(files, config);
}

// the groups of the icons page: the project's own first, then each family
export function scanIcons(config: ResolvedConfig, sources = readSources(config.root)): IconGroup[] {
  return [
    {
      id: 'custom',
      label: 'Custom',
      source: config.icons.dir,
      custom: true,
      icons: customIcons(sources, config),
    },
    ...config.icons.families.map(family => ({
      id: family.id,
      label: family.label,
      source: family.package,
      custom: false,
      icons: familyIcons(family, sources, config),
    })),
  ];
}
