import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resolveConfig } from './config.ts';
import { copyable, copyConfig, copyStories, forProject } from './copy.ts';
import { scanComponents } from './stories.ts';

function project(files: Record<string, string>) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'copy-'));
  const all = {
    'components.json': JSON.stringify({ style: 'base-vega', aliases: { ui: '@/components/ui' } }),
    'package.json': '{}',
    ...files,
  };
  for (const [file, source] of Object.entries(all)) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), source);
  }
  return root;
}

describe('copyConfig', () => {
  test("copies for a project that has turned the package's stories off", () => {
    const root = project({ 'components/ui/separator.tsx': '' });
    // as the stylebook reads it, nothing is shown with the package's stories
    expect(copyable(resolveConfig(root, { stockStories: false }))).toEqual([]);
    // and to copy, they are all there to take
    const config = copyConfig(root, { stockStories: false });
    expect(copyable(config)).toEqual(['separator']);
    expect(copyStories(config, ['separator'])[0].status).toBe('copied');
    fs.rmSync(root, { recursive: true });
  });
});

describe('copyStories', () => {
  test("copies the package's stories beside the component, where they take over", () => {
    const root = project({ 'components/ui/separator.tsx': '', 'components/ui/skeleton.tsx': '' });
    const config = resolveConfig(root);
    expect(copyable(config)).toEqual(['separator', 'skeleton']);

    expect(copyStories(config, ['separator'])).toEqual([
      { name: 'separator', file: 'components/ui/separator.stories.tsx', status: 'copied' },
    ]);
    const copied = fs.readFileSync(path.join(root, 'components/ui/separator.stories.tsx'), 'utf8');
    expect(copied).toContain("title: 'Layout/Separator'");

    // the project's own file is the one the stylebook reads now
    const shown = scanComponents(config).map(component => [component.name, component.path]);
    expect(shown).toEqual([
      ['Skeleton', '@aoxborrow/stylebook/stories/base/skeleton.stories.tsx'],
      ['Separator', 'components/ui/separator.stories.tsx'],
    ]);
    expect(copyable(config)).toEqual(['skeleton']);
    fs.rmSync(root, { recursive: true });
  });

  test("leaves the project's own stories alone, unless told to replace them", () => {
    const root = project({
      'components/ui/separator.tsx': '',
      'components/ui/separator.stories.tsx': 'mine',
    });
    const config = resolveConfig(root);
    const file = path.join(root, 'components/ui/separator.stories.tsx');
    expect(copyStories(config, ['separator'])[0].status).toBe('exists');
    expect(fs.readFileSync(file, 'utf8')).toBe('mine');
    expect(copyStories(config, ['separator'], true)[0].status).toBe('copied');
    expect(fs.readFileSync(file, 'utf8')).toContain("title: 'Layout/Separator'");
    fs.rmSync(root, { recursive: true });
  });

  test('says when there is nothing to copy', () => {
    const root = project({ 'components/ui/widget.tsx': '' });
    const config = resolveConfig(root);
    expect(copyStories(config, ['widget', 'button']).map(copied => copied.status)).toEqual([
      // a component the package has no stories for, and one the project doesn't have
      'no-stories',
      'no-component',
    ]);
    fs.rmSync(root, { recursive: true });
  });
});

describe('forProject', () => {
  const story = `import type { Meta } from '@aoxborrow/stylebook/csf';
import { Link } from '../link';
import {
  Breadcrumb,
  BreadcrumbLink,
} from '@/components/ui/breadcrumb';

export const AsLink = { render: () => <BreadcrumbLink render={<Link href="/" />} /> };
`;

  test("writes the package's link helper into the file", () => {
    expect(forProject(story, '@/')).toBe(`import type { Meta } from '@aoxborrow/stylebook/csf';
import type { ComponentProps } from 'react';
import {
  Breadcrumb,
  BreadcrumbLink,
} from '@/components/ui/breadcrumb';

// a router's link, for the stories that show a component rendered as one: here a plain <a>
const Link = (props: ComponentProps<'a'>) => <a {...props} />;

export const AsLink = { render: () => <BreadcrumbLink render={<Link href="/" />} /> };
`);
  });

  test("names the project's files by the project's alias", () => {
    expect(forProject(story, '~/')).toContain("} from '~/components/ui/breadcrumb';");
    expect(forProject(story, '~/')).toContain("from '@aoxborrow/stylebook/csf'");
  });
});
