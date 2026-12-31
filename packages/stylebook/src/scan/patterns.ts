import path from 'node:path';
import { slug, storyNameFromExport } from '../csf.tsx';
import type { ManifestPattern } from '../manifest.ts';
import type { ResolvedConfig } from './config.ts';
import { patternDescription } from './describe.ts';
import { PATTERN_FILE, read, walk } from './files.ts';

// a pattern is a file, anywhere under a patterns folder, named <Name>.pattern.tsx, whose
// default export is the component. The stylebook finds them on disk, so a new one shows up by
// itself: there is no list to add it to.
//
// The patterns among a list of files (paths from the project's root), in the order of their
// paths. Two files of one name in different folders keep ids of their own
export function patternsFrom(files: string[]): ManifestPattern[] {
  const ids = new Set<string>();
  return files
    .filter(file => PATTERN_FILE.test(file))
    .sort()
    .map(file => {
      const name = storyNameFromExport(path.posix.basename(file).replace(PATTERN_FILE, ''));
      const base = slug(name);
      let id = base;
      for (let n = 2; ids.has(id); n++) id = `${base}-${String(n)}`;
      ids.add(id);
      return { id, name, file };
    });
}

// each with what its file says of it, in a comment
export const scanPatterns = (config: ResolvedConfig): ManifestPattern[] =>
  patternsFrom([...new Set(config.patterns.flatMap(dir => walk(config.root, dir)))]).map(
    pattern => {
      const description = patternDescription(read(config.root, pattern.file), pattern.name);
      return { ...pattern, ...(description && { description }) };
    }
  );
