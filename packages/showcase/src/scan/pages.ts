import { slug } from '../csf.tsx';
import type { ManifestPage } from '../manifest.ts';
import type { ResolvedConfig } from './config.ts';

// the pages of the project's own that the config lists, each with an address from its label.
// Two of one label keep addresses of their own
export function scanPages(config: ResolvedConfig): ManifestPage[] {
  const slugs = new Set<string>();
  return config.pages.map(({ label, file, section }) => {
    const base = slug(label) || 'page';
    let unique = base;
    for (let n = 2; slugs.has(unique); n++) unique = `${base}-${String(n)}`;
    slugs.add(unique);
    return { slug: unique, label, file, section };
  });
}
