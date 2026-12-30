import type { Manifest } from '../manifest.ts';
import { scanColors } from './colors.ts';
import { loadConfig, resolveConfig, type ResolvedConfig, type StylebookConfig } from './config.ts';
import { scanIcons } from './icons.ts';
import { scanPages } from './pages.ts';
import { scanScales } from './theme.ts';
import { scanPatterns } from './patterns.ts';
import { scanCategories } from './stories.ts';
import { scanTypography } from './typography.ts';

export { defineConfig, loadConfig, resolveConfig } from './config.ts';
export type { IconFamily, ResolvedConfig, StylebookConfig } from './config.ts';
export type * from '../manifest.ts';
export { pageTitle } from '../title.ts';

// everything the stylebook shows of a project, read from its files: the components that have
// stories, the patterns, the icons the code imports, the palettes and the theme's tokens
// (colors, radii, shadows, spacing).
// Nothing is run and no component is loaded, so it is quick, and safe on a server.
//
// root is the project's folder. The config is the one given, or else the project's
// stylebook.config.ts, or else the defaults
export async function scan(root: string, config?: StylebookConfig): Promise<Manifest> {
  return scanResolved(resolveConfig(root, config ?? (await loadConfig(root))));
}

export async function scanResolved(config: ResolvedConfig): Promise<Manifest> {
  const colors = await scanColors(config);
  return {
    title: config.title,
    categories: scanCategories(config),
    patterns: scanPatterns(config),
    icons: scanIcons(config),
    colors,
    scales: scanScales(config),
    typography: scanTypography(config, colors),
    pages: scanPages(config),
  };
}
