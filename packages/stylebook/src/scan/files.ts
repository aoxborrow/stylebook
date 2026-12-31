import fs from 'node:fs';
import path from 'node:path';

const SKIPPED_DIRS = new Set([
  'node_modules',
  'generated',
  'public',
  'dist',
  'build',
  'out',
  'coverage',
  'storybook-static',
]);

// every file under a folder of the project, as paths from the project's root with forward
// slashes. Folders that hold no source (node_modules, build output, dot folders) are left out,
// and a folder that isn't there has no files
export function walk(root: string, dir = ''): string[] {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full, { withFileTypes: true }).flatMap(entry => {
    const file = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) {
      return SKIPPED_DIRS.has(entry.name) || entry.name.startsWith('.') ? [] : walk(root, file);
    }
    return [file];
  });
}

export const read = (root: string, file: string) => fs.readFileSync(path.join(root, file), 'utf8');

export const lineAt = (source: string, index: number) => source.slice(0, index).split('\n').length;

export const STORIES_FILE = /\.stories\.(tsx|jsx|ts|js)$/;
export const PATTERN_FILE = /\.pattern\.(tsx|jsx)$/;
export const SOURCE_FILE = /\.(tsx|jsx|ts|js|mts|mjs)$/;
export const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/;

export interface Source {
  // from the project's root: components/BackendStatus.tsx
  file: string;
  source: string;
}

// a page written in a format of its own, which imports components as a module does: an Astro
// page in its front matter, an MDX page at its top
const PAGE_FILE = /\.(astro|mdx)$/;

// the project's source files, and its pages that import them: what the site itself uses is
// read from these. Tests and type declarations are left out: what a test imports says nothing
// of the site, and its sample text can read as an import
export const readSources = (root: string): Source[] =>
  walk(root)
    .filter(
      file =>
        (SOURCE_FILE.test(file) || PAGE_FILE.test(file)) &&
        !TEST_FILE.test(file) &&
        !/\.d\.[cm]?ts$/.test(file)
    )
    .map(file => ({ file, source: read(root, file) }));
