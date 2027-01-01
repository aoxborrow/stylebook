import fs from 'node:fs';
import path from 'node:path';
import { resolveConfig, type ResolvedConfig, type StylebookConfig } from './config.ts';
import { scanComponents } from './stories.ts';

// copies one of the package's stories into the project, beside its component, where the project
// owns it: a story there is used in place of the package's, so this is how to change one

export interface Copied {
  // the component: button
  name: string;
  // where its stories were to go, from the project's root
  file: string;
  status:
    | 'copied'
    // the project has no such stock component
    | 'no-component'
    // the package has no stories for it
    | 'no-stories'
    // the project already has stories there, which are left alone without force
    | 'exists';
}

// the package's story as the project keeps it: the one helper it takes from the package is
// written into the file, and the alias is the project's own
export function forProject(source: string, alias: string): string {
  let text = source;
  if (/^import \{ Link \} from '\.\.\/link';$/m.test(text)) {
    text = text.replace(
      /^import \{ Link \} from '\.\.\/link';$/m,
      "import type { ComponentProps } from 'react';"
    );
    // after the last import, which may be written over several lines
    const imports = [...text.matchAll(/^(?:import .*|\} from .*);$/gm)];
    const last = imports.at(-1);
    const at = last ? last.index + last[0].length : 0;
    text = `${text.slice(0, at)}

// a router's link, for the stories that show a component rendered as one: here a plain <a>
const Link = (props: ComponentProps<'a'>) => <a {...props} />;${text.slice(at)}`;
  }
  return alias === '@/' ? text : text.replaceAll("from '@/", `from '${alias}`);
}

// the config `stylebook copy` works from: the project's, with the package's stories on whatever
// the project says. A project turns them off where they can't stand in (on a Next.js route),
// and that is the project that has to copy them
export const copyConfig = (root: string, config: StylebookConfig = {}): ResolvedConfig =>
  resolveConfig(root, { ...config, stockStories: true });

const COMPONENT_ENDINGS = ['.tsx', '.jsx'];

// the stock components the stylebook shows with the package's stories: what `all` copies
export const copyable = (config: ResolvedConfig): string[] =>
  scanComponents(config)
    .filter(component => component.stock)
    .map(component => path.posix.basename(component.file).replace(/\.(tsx|jsx)$/, ''))
    .sort();

export function copyStories(config: ResolvedConfig, names: string[], force = false): Copied[] {
  return names.map(name => {
    const file = `${config.stock}/${name}.stories.tsx`;
    const component = COMPONENT_ENDINGS.some(ending =>
      fs.existsSync(path.join(config.root, config.stock, name + ending))
    );
    if (!component) return { name, file, status: 'no-component' };
    const from = config.stockStories && path.join(config.stockStories.dir, `${name}.stories.tsx`);
    if (!from || !fs.existsSync(from)) return { name, file, status: 'no-stories' };
    const to = path.join(config.root, file);
    if (fs.existsSync(to) && !force) return { name, file, status: 'exists' };
    fs.writeFileSync(to, forProject(fs.readFileSync(from, 'utf8'), config.alias));
    return { name, file, status: 'copied' };
  });
}
