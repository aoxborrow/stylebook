import fs from 'node:fs';
import path from 'node:path';
import {
  loadConfig,
  resolveConfig,
  type ResolvedConfig,
  type StylebookConfig,
} from './scan/config.ts';
import { PATTERN_FILE, readSources, STORIES_FILE, walk, type Source } from './scan/files.ts';
import { scanComponents } from './scan/stories.ts';

// the rules a project's stories keep, checked from its files: for a test, or `stylebook check`

export interface Problem {
  rule: 'orphan' | 'missing-stories' | 'duplicate-title' | 'no-category';
  // the file it is about, from the project's root
  file: string;
  message: string;
}

const withoutEnding = (file: string) => file.replace(/\.(tsx|jsx|ts|js|mts|mjs)$/, '');

// the files a source imports from the project, by their paths from its root without endings:
// '@/components/Card' under the alias '@/', and './Card' beside the file itself
export function projectImports(source: Source, alias: string, aliasDir = ''): string[] {
  const specifiers = [...source.source.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].map(
    match => match[1]
  );
  return specifiers.flatMap(specifier => {
    if (specifier.startsWith(alias)) {
      return [withoutEnding(path.posix.join(aliasDir, specifier.slice(alias.length)))];
    }
    if (specifier.startsWith('.')) {
      return [withoutEnding(path.posix.join(path.posix.dirname(source.file), specifier))];
    }
    return [];
  });
}

// a file that is no part of the site: a story, a pattern, a file of the stylebook's own, a
// page the stylebook lists
const isStylebooks = (file: string, config: ResolvedConfig) =>
  STORIES_FILE.test(file) ||
  PATTERN_FILE.test(file) ||
  config.patterns.some(dir => file.startsWith(`${dir}/`)) ||
  config.pages.some(page => page.file === file);

// a component with stories is one the site uses: a file only its own stories, tests and
// patterns import shouldn't exist. The stock components are exempt, since one can be installed
// ahead of its first use
export function findOrphans(config: ResolvedConfig, sources = readSources(config.root)): string[] {
  const site = sources.filter(source => !isStylebooks(source.file, config));
  const imported = new Set(
    site.flatMap(source =>
      projectImports(source, config.alias, config.aliasDir).filter(
        file => file !== withoutEnding(source.file)
      )
    )
  );
  return scanComponents(config)
    .filter(component => component.file !== component.path)
    .filter(component => !component.file.startsWith(`${config.stock}/`))
    .map(component => component.file)
    .filter(
      file => !imported.has(withoutEnding(file)) && !imported.has(`${withoutEnding(file)}/index`)
    );
}

// every stock component has stories, so the stylebook shows the whole kit: its own, beside it,
// or the ones the package ships for it
export function missingStories(config: ResolvedConfig): string[] {
  const shown = new Set(scanComponents(config).map(component => component.file));
  return walk(config.root, config.stock)
    .filter(file => path.posix.dirname(file) === config.stock)
    .filter(file => /\.(tsx|jsx)$/.test(file) && !/\.(test|spec|stories)\.[jt]sx$/.test(file))
    .filter(file => !shown.has(file));
}

export function checkResolved(config: ResolvedConfig): Problem[] {
  const sources = readSources(config.root);
  const components = scanComponents(config);
  const bySlug = new Map<string, string[]>();
  for (const component of components) {
    const file = component.path ?? component.file;
    bySlug.set(component.slug, [...(bySlug.get(component.slug) ?? []), file]);
  }
  return [
    ...findOrphans(config, sources).map(file => ({
      rule: 'orphan' as const,
      file,
      message: 'the stylebook lists it, and only its stories, tests and patterns import it',
    })),
    ...missingStories(config).map(file => ({
      rule: 'missing-stories' as const,
      file,
      message: "a stock component with no stories, its own or the package's",
    })),
    // the stylebook links to a component by its title as Storybook writes it in an id
    // ("Layout/AccountCard" is #layout-accountcard), so two files can't share one
    ...[...bySlug.values()]
      .filter(files => files.length > 1)
      .flatMap(files =>
        files.map(file => ({
          rule: 'duplicate-title' as const,
          file,
          message: `shares its title with ${files.filter(other => other !== file).join(', ')}`,
        }))
      ),
    ...components
      .filter(component => !component.title.includes('/'))
      .map(component => ({
        rule: 'no-category' as const,
        file: component.path ?? component.file,
        message: `its title has no category: write it "Category/${component.name}"`,
      })),
  ];
}

export async function check(root: string, config?: StylebookConfig): Promise<Problem[]> {
  return checkResolved(resolveConfig(root, config ?? (await loadConfig(root))));
}
