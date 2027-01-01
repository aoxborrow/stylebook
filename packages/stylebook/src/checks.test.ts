import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkResolved, projectImports } from './checks.ts';
import { resolveConfig } from './scan/config.ts';

const story = (title: string, extra = '') =>
  `${extra}export default { title: '${title}' };\nexport const Default = {};\n`;

function project(files: Record<string, string>) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'checks-'));
  for (const [file, source] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), source);
  }
  return root;
}

describe('projectImports', () => {
  test('reads the project files a source imports, by alias and beside it', () => {
    const source = {
      file: 'components/Header.tsx',
      source: `import { Card } from '@/components/Card';
import { Logo } from './icons/Logo';
import Menu from "../components/Menu.tsx";
const Lazy = import('./Lazy');
import React from 'react';`,
    };
    expect(projectImports(source, '@/')).toEqual([
      'components/Card',
      'components/icons/Logo',
      'components/Menu',
      'components/Lazy',
    ]);
  });
});

describe('check', () => {
  test('a project that keeps the rules has no problems', () => {
    const root = project({
      'components/ui/button.tsx': '',
      'components/ui/button.stories.tsx': story('Actions and forms/Button'),
      'components/Card.tsx': '',
      'components/Card.stories.tsx': story('Layout/Card'),
      'app/page.tsx': `import { Card } from '@/components/Card';`,
    });
    expect(checkResolved(resolveConfig(root))).toEqual([]);
    fs.rmSync(root, { recursive: true });
  });

  test('a component an Astro page or an MDX page imports is in use', () => {
    const root = project({
      'components/Card.tsx': '',
      'components/Card.stories.tsx': story('Layout/Card'),
      'components/Note.tsx': '',
      'components/Note.stories.tsx': story('Layout/Note'),
      'pages/index.astro': `---\nimport { Card } from '@/components/Card';\n---\n<Card />\n`,
      'pages/about.mdx': `import { Note } from '@/components/Note';\n\n# About\n\n<Note />\n`,
    });
    expect(checkResolved(resolveConfig(root))).toEqual([]);
    fs.rmSync(root, { recursive: true });
  });

  test('finds each kind of problem', () => {
    const root = project({
      // a stock component with no stories
      'components/ui/input.tsx': '',
      // a component only its stories, a test and a pattern import
      'components/Orphan.tsx': '',
      'components/Orphan.stories.tsx': story('Layout/Orphan', `import './Orphan';\n`),
      'components/Orphan.test.tsx': `import './Orphan';`,
      'patterns/Board.pattern.tsx': `import '@/components/Orphan';`,
      // two files with one title, and one with no category
      'components/A.stories.tsx': story('Layout/Same'),
      'components/B.stories.tsx': story('Layout/Same'),
      'components/C.stories.tsx': story('Bare'),
      // Storybook's helpers are fine
      'components/D.stories.tsx': story('Layout/D', `import { fn } from 'storybook/test';\n`),
    });
    const problems = checkResolved(resolveConfig(root)).map(problem => [
      problem.rule,
      problem.file,
    ]);
    expect(problems).toEqual([
      ['orphan', 'components/Orphan.tsx'],
      ['missing-stories', 'components/ui/input.tsx'],
      ['duplicate-title', 'components/A.stories.tsx'],
      ['duplicate-title', 'components/B.stories.tsx'],
      ['no-category', 'components/C.stories.tsx'],
    ]);
    fs.rmSync(root, { recursive: true });
  });

  test('a component that is a folder is in use where its folder is imported', () => {
    const files = {
      'components/icons/index.ts': `export const Logo = '';\n`,
      'components/icons.stories.tsx': story('Layout/Icons', `import './icons';\n`),
      'components/steps/index.ts': `export { default as Steps } from './steps.astro';\n`,
      'components/steps/steps.astro': '---\n// @stylebook Layout\n---\n<ol><slot /></ol>\n',
      'components/steps/step.astro': '<li><slot /></li>\n',
      'components/examples/steps/steps-demo.astro': `---\nimport { Steps } from '@/components/steps';\n---\n<Steps />\n`,
    };
    const unused = project(files);
    expect(checkResolved(resolveConfig(unused)).map(({ rule, file }) => [rule, file])).toEqual([
      ['orphan', 'components/icons/index.ts'],
      ['orphan', 'components/steps/steps.astro'],
    ]);
    const used = project({
      ...files,
      'pages/index.astro': `---\nimport { Logo } from '@/components/icons';\nimport { Steps } from '@/components/steps';\n---\n<Steps />\n`,
    });
    expect(checkResolved(resolveConfig(used))).toEqual([]);
    // by a part of the same folder, which the site uses
    const beside = project({
      ...files,
      'components/steps/wizard.astro': `---\nimport Steps from './steps.astro';\n---\n<Steps />\n`,
      'pages/index.astro': `---\nimport { Logo } from '@/components/icons';\nimport Wizard from '@/components/steps/wizard.astro';\n---\n<Wizard />\n`,
    });
    expect(checkResolved(resolveConfig(beside))).toEqual([]);
    for (const root of [unused, used, beside]) fs.rmSync(root, { recursive: true });
  });

  test('a stock component in a folder needs stories or examples, and a category', () => {
    const root = project({
      'components/ui/badge/index.ts': `export { default as Badge } from './badge.astro';\n`,
      'components/ui/badge/badge.astro': '<span><slot /></span>\n',
      'components/ui/fancy/index.ts': `export { default as Fancy } from './fancy.astro';\n`,
      'components/ui/fancy/fancy.astro': '<b><slot /></b>\n',
      'components/examples/fancy/fancy-demo.astro': '<b>Demo</b>\n',
    });
    expect(checkResolved(resolveConfig(root)).map(({ rule, file }) => [rule, file])).toEqual([
      ['missing-stories', 'components/ui/badge/badge.astro'],
      ['no-category', 'components/ui/fancy/fancy.astro'],
    ]);
    fs.rmSync(root, { recursive: true });
  });
});
