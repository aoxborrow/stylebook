import fs from 'node:fs';
import path from 'node:path';
import {
  loadConfig,
  resolveConfig,
  type ResolvedConfig,
  type ShowcaseConfig,
} from './scan/config.ts';
import { PATTERN_FILE, readSources, STORIES_FILE, walk, type Source } from './scan/files.ts';
import { scanComponents } from './scan/stories.ts';

// the rules a project's stories keep, checked from its files: for a test, or `showcase check`

export interface Problem {
  rule: 'orphan' | 'missing-stories' | 'storybook-runtime' | 'duplicate-title' | 'no-category';
  // the file it is about, from the project's root
  file: string;
  message: string;
}

const withoutEnding = (file: string) => file.replace(/\.(tsx|jsx|ts|js|mts|mjs)$/, '');

// the files a source imports from the project, by their paths from its root without endings:
// '@/components/Card' under the alias '@/', and './Card' beside the file itself
export function projectImports(source: Source, alias: string): string[] {
  const specifiers = [...source.source.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].map(
    match => match[1]
  );
  return specifiers.flatMap(specifier => {
    if (specifier.startsWith(alias)) return [withoutEnding(specifier.slice(alias.length))];
    if (specifier.startsWith('.')) {
      return [withoutEnding(path.posix.join(path.posix.dirname(source.file), specifier))];
    }
    return [];
  });
}

// a file that is no part of the site: a story, a pattern, a file of the showcase's own
const isShowcases = (file: string, config: ResolvedConfig) =>
  STORIES_FILE.test(file) ||
  PATTERN_FILE.test(file) ||
  config.patterns.some(dir => file.startsWith(`${dir}/`));

// a component with stories is one the site uses: a file only its own stories, tests and
// patterns import shouldn't exist. The stock components are exempt, since one can be installed
// ahead of its first use
export function findOrphans(config: ResolvedConfig, sources = readSources(config.root)): string[] {
  const site = sources.filter(source => !isShowcases(source.file, config));
  const imported = new Set(
    site.flatMap(source =>
      projectImports(source, config.alias).filter(file => file !== withoutEnding(source.file))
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

// every stock component has a stories file, so the showcase shows the whole kit
export function missingStories(config: ResolvedConfig): string[] {
  return walk(config.root, config.stock)
    .filter(file => path.posix.dirname(file) === config.stock)
    .filter(file => /\.(tsx|jsx)$/.test(file) && !/\.(test|spec|stories)\.[jt]sx$/.test(file))
    .filter(file =>
      ['.stories.tsx', '.stories.jsx'].every(
        ending => !fs.existsSync(path.join(config.root, withoutEnding(file) + ending))
      )
    );
}

// a stories file is bundled into the showcase, a page in a browser, so it takes only
// Storybook's types: nothing of Storybook runs there
export const storybookRuntimeImports = (source: string): string[] =>
  source
    .split('\n')
    .filter(line => /from ['"](@storybook\/|storybook[/'"])/.test(line))
    .filter(line => !/^import type /.test(line));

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
      message: 'the showcase lists it, and only its stories, tests and patterns import it',
    })),
    ...missingStories(config).map(file => ({
      rule: 'missing-stories' as const,
      file,
      message: 'a stock component with no stories file',
    })),
    ...sources
      .filter(source => STORIES_FILE.test(source.file))
      .flatMap(source =>
        storybookRuntimeImports(source.source).map(line => ({
          rule: 'storybook-runtime' as const,
          file: source.file,
          message: `imports more than types from Storybook: ${line.trim()}`,
        }))
      ),
    // the showcase links to a component by its title as Storybook writes it in an id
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

export async function check(root: string, config?: ShowcaseConfig): Promise<Problem[]> {
  return checkResolved(resolveConfig(root, config ?? (await loadConfig(root))));
}
